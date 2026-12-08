from pathlib import Path
from datetime import datetime, timedelta, timezone

from fastapi.testclient import TestClient

from app import main


def login(client: TestClient, username: str) -> dict[str, str]:
    response = client.post(
        "/auth/login",
        json={
            "username": username,
            "password": "demo123",
        },
    )

    assert response.status_code == 200

    token = response.json()["access_token"]

    return {
        "Authorization": f"Bearer {token}",
    }


def test_complete_clinical_flow(tmp_path: Path) -> None:
    main.DATABASE_PATH = tmp_path / "clinical-test.db"
    main.initialize_database()

    with TestClient(main.app) as client:
        reception_headers = login(client, "recepcion")

        create_response = client.post(
            "/episodes",
            headers=reception_headers,
            json={
                "name": "Paciente Automatizado",
                "birth_date": "1990-01-01",
                "document": "TEST-001",
                "priority": 2,
                "location": "Recepción",
            },
        )

        assert create_response.status_code == 201

        episode = create_response.json()

        assert episode["name"] == "Paciente Automatizado"
        assert episode["status"] == "ACTIVE"
        assert episode["priority"] == 2
        assert episode["qr_token"]

        scan_response = client.get(
            f"/scan/{episode['qr_token']}",
            headers=reception_headers,
        )

        assert scan_response.status_code == 200
        assert scan_response.json()["id"] == episode["id"]

        nurse_headers = login(client, "enfermeria")

        triage_response = client.post(
            f"/episodes/{episode['id']}/triage",
            headers=nurse_headers,
            json={
                "priority": 1,
                "location": "Área de choque",
                "assigned_to": "Enfermería A",
            },
        )

        assert triage_response.status_code == 200
        assert triage_response.json()["priority"] == 1
        assert triage_response.json()["location"] == "Área de choque"

        vitals_response = client.post(
            f"/episodes/{episode['id']}/vitals",
            headers=nurse_headers,
            json={
                "temperature": 39.2,
                "heart_rate": 130,
                "systolic": 100,
                "diastolic": 60,
                "spo2": 88,
                "respiratory_rate": 28,
            },
        )

        assert vitals_response.status_code == 201

        episode_with_alerts = vitals_response.json()

        assert len(episode_with_alerts["alerts"]) == 3

        alert_id = episode_with_alerts["alerts"][0]["id"]

        acknowledge_response = client.patch(
            f"/alerts/{alert_id}",
            headers=nurse_headers,
            json={
                "status": "ACKNOWLEDGED",
            },
        )

        assert acknowledge_response.status_code == 200

        acknowledged_alert = next(
            alert
            for alert in acknowledge_response.json()["alerts"]
            if alert["id"] == alert_id
        )

        assert acknowledged_alert["status"] == "ACKNOWLEDGED"
        
        assert len(acknowledged_alert["history"]) == 1
        assert (
            acknowledged_alert["history"][0]["old_status"]
            == "ACTIVE"
        )
        assert (
            acknowledged_alert["history"][0]["new_status"]
            == "ACKNOWLEDGED"
        )
        assert (
            acknowledged_alert["history"][0]["username"]
            == "enfermeria"
        )

        doctor_headers = login(client, "medico")
                # El médico registra una evaluación clínica sobre el episodio activo.
        evaluation_response = client.post(
            f"/episodes/{episode['id']}/medical-evaluation",
            headers=doctor_headers,
            json={
                "clinical_note": (
                    "Paciente evaluado, consciente y orientado"
                ),
                "diagnosis": "Síndrome febril en estudio",
                "disposition": "ORDER_TESTS",
            },
        )

        assert evaluation_response.status_code == 200

        # La evaluación debe quedar registrada en el timeline auditable.
        evaluation_events = {
            event["type"]
            for event in evaluation_response.json()["events"]
        }

        assert "MEDICAL_EVALUATION" in evaluation_events
        
                # El médico crea una orden de laboratorio.
        order_response = client.post(
            f"/episodes/{episode['id']}/tasks",
            headers=doctor_headers,
            json={
                "title": "Hemograma completo",
                "service": "LAB",
            },
        )

        assert order_response.status_code == 201

        laboratory_tasks = [
            task
            for task in order_response.json()["tasks"]
            if task["service"] == "LAB"
        ]

        assert len(laboratory_tasks) == 1
        assert laboratory_tasks[0]["title"] == "Hemograma completo"
        assert laboratory_tasks[0]["status"] == "PENDING"

        laboratory_headers = login(client, "laboratorio")
        
                # Laboratorio consulta su bandeja de órdenes pendientes.
        queue_response = client.get(
            "/lab/orders?status=PENDING",
            headers=laboratory_headers,
        )

        assert queue_response.status_code == 200
        assert queue_response.json()["total"] == 1

        queued_order = queue_response.json()["orders"][0]

        assert queued_order["title"] == "Hemograma completo"
        assert queued_order["patient_name"] == "Paciente Automatizado"
        assert queued_order["status"] == "PENDING"
        assert queued_order["episode_status"] == "ACTIVE"

        # Laboratorio completa la orden y publica un resultado simulado.
        completion_response = client.patch(
            f"/tasks/{laboratory_tasks[0]['id']}/complete",
            headers=laboratory_headers,
            json={
                "result": (
                    "Hemoglobina 13.8 g/dL; "
                    "leucocitos 8,400/mm3; "
                    "plaquetas 245,000/mm3"
                ),
            },
        )

        assert completion_response.status_code == 200

        completed_task = next(
            task
            for task in completion_response.json()["tasks"]
            if task["id"] == laboratory_tasks[0]["id"]
        )

        assert completed_task["status"] == "COMPLETED"
        assert "Hemoglobina" in completed_task["result"]


        resolve_response = client.patch(
            f"/alerts/{alert_id}",
            headers=doctor_headers,
            json={
                "status": "RESOLVED",
            },
        )

        assert resolve_response.status_code == 200
        
        resolved_alert = next(
            alert
            for alert in resolve_response.json()["alerts"]
            if alert["id"] == alert_id
        )
        
        

        assert resolved_alert["status"] == "RESOLVED"
        assert len(resolved_alert["history"]) == 2
        assert (
            resolved_alert["history"][1]["new_status"]
            == "RESOLVED"
        )
        assert (
            resolved_alert["history"][1]["username"]
            == "medico"
        )
        
        history_count_before_invalid_transition = len(
            resolved_alert["history"]
        )
        events_count_before_invalid_transition = len(
            resolve_response.json()["events"]
        )

        invalid_transition_response = client.patch(
            f"/alerts/{alert_id}",
            headers=doctor_headers,
            json={
                "status": "ESCALATED",
            },
        )

        assert invalid_transition_response.status_code == 409
        assert invalid_transition_response.json()["detail"] == (
            "Transición de alerta no permitida: "
            "RESOLVED → ESCALATED"
        )

        state_after_invalid_transition = client.get(
            f"/episodes/{episode['id']}",
            headers=doctor_headers,
        )

        assert state_after_invalid_transition.status_code == 200

        alert_after_invalid_transition = next(
            alert
            for alert in state_after_invalid_transition.json()[
                "alerts"
            ]
            if alert["id"] == alert_id
        )

        assert (
            alert_after_invalid_transition["status"]
            == "RESOLVED"
        )
        assert len(
            alert_after_invalid_transition["history"]
        ) == history_count_before_invalid_transition
        assert len(
            state_after_invalid_transition.json()["events"]
        ) == events_count_before_invalid_transition

        discharge_note = "Seguimiento en consulta.\nIndicaciones entregadas al paciente."
        discharge_response = client.post(
            f"/episodes/{episode['id']}/discharge",
            headers=doctor_headers,
            json={
                "note": discharge_note,
            },
        )

        assert discharge_response.status_code == 200

        closed_episode = discharge_response.json()

        assert closed_episode["status"] == "CLOSED"
        assert closed_episode["closed_at"] is not None

        event_types = {
            event["type"]
            for event in closed_episode["events"]
        }

        assert "EPISODE_CREATED" in event_types
        assert "QR_SCANNED" in event_types
        assert "TRIAGE" in event_types
        assert "VITALS_RECORDED" in event_types
        assert "ALERT_ACKNOWLEDGED" in event_types
        assert "MEDICAL_EVALUATION" in event_types
        assert "TASK_CREATED" in event_types
        assert "TASK_COMPLETED" in event_types
        assert "DISCHARGE" in event_types

        # La nota enviada se conserva en auditoría y en consultas posteriores.
        detail_response = client.get(
            f"/episodes/{episode['id']}", headers=doctor_headers,
        )
        assert detail_response.status_code == 200
        for detail in (closed_episode, detail_response.json()):
            discharge_events = [
                event for event in detail["events"]
                if event["type"] == "DISCHARGE"
            ]
            assert len(discharge_events) == 1
            assert discharge_events[0]["note"] == discharge_note
            assert discharge_events[0]["username"] == "medico"


def test_reception_cannot_register_vitals(tmp_path: Path) -> None:
    main.DATABASE_PATH = tmp_path / "permissions-test.db"
    main.initialize_database()

    with TestClient(main.app) as client:
        reception_headers = login(client, "recepcion")

        create_response = client.post(
            "/episodes",
            headers=reception_headers,
            json={
                "name": "Prueba de permisos",
                "birth_date": "1985-06-15",
                "document": "TEST-002",
                "priority": 3,
                "location": "Recepción",
            },
        )

        episode_id = create_response.json()["id"]

        response = client.post(
            f"/episodes/{episode_id}/vitals",
            headers=reception_headers,
            json={
                "temperature": 37,
                "heart_rate": 80,
                "systolic": 120,
                "diastolic": 80,
                "spo2": 98,
                "respiratory_rate": 16,
            },
        )

        assert response.status_code == 403
        
def test_reception_cannot_access_laboratory_queue(
    tmp_path: Path,
) -> None:
    """Comprueba que recepción no acceda a órdenes de laboratorio."""

    main.DATABASE_PATH = tmp_path / "laboratory-permissions.db"
    main.initialize_database()

    with TestClient(main.app) as client:
        reception_headers = login(client, "recepcion")

        response = client.get(
            "/lab/orders",
            headers=reception_headers,
        )

        assert response.status_code == 403
        
def test_supervisor_dashboard_and_permissions(
    tmp_path: Path,
) -> None:
    """Valida indicadores y acceso exclusivo del supervisor."""

    main.DATABASE_PATH = tmp_path / "supervisor-dashboard.db"
    main.initialize_database()

    with TestClient(main.app) as client:
        reception_headers = login(client, "recepcion")

        create_response = client.post(
            "/episodes",
            headers=reception_headers,
            json={
                "name": "Paciente supervisado",
                "birth_date": "1975-03-10",
                "document": "SUP-001",
                "priority": 1,
                "location": "Área de choque",
            },
        )

        assert create_response.status_code == 201

        supervisor_headers = login(client, "supervisor")

        dashboard_response = client.get(
            "/supervisor/dashboard",
            headers=supervisor_headers,
        )

        assert dashboard_response.status_code == 200

        dashboard = dashboard_response.json()

        assert dashboard["metrics"]["active_patients"] == 1
        assert dashboard["metrics"]["high_priority_patients"] == 1
        assert dashboard["metrics"]["patients_at_risk"] == 1
        assert len(dashboard["patients"]) == 1
        assert dashboard["patients"][0]["at_risk"] is True
        assert dashboard["patients"][0]["waiting_minutes"] >= 0

        forbidden_response = client.get(
            "/supervisor/dashboard",
            headers=reception_headers,
        )

        assert forbidden_response.status_code == 403
        
def test_supervisor_dashboard_does_not_evaluate_time_rules(
    tmp_path: Path,
) -> None:
    """
    El dashboard supervisor debe ser una consulta sin efectos secundarios.

    La evaluacion temporal queda reservada para POST /rules/evaluate.
    """

    main.DATABASE_PATH = tmp_path / "supervisor-dashboard-readonly.db"
    main.initialize_database()

    with TestClient(main.app) as client:
        reception_headers = login(client, "recepcion")

        create_response = client.post(
            "/episodes",
            headers=reception_headers,
            json={
                "name": "Paciente Reglas Explicitas",
                "birth_date": "1988-08-08",
                "document": "RULES-GET-001",
                "priority": 3,
                "location": "Recepcion",
            },
        )

        assert create_response.status_code == 201

        episode_id = create_response.json()["id"]

        nurse_headers = login(client, "enfermeria")

        triage_response = client.post(
            f"/episodes/{episode_id}/triage",
            headers=nurse_headers,
            json={
                "priority": 3,
                "location": "Observacion",
                "assigned_to": "Enfermeria A",
            },
        )

        assert triage_response.status_code == 200

        doctor_headers = login(client, "medico")

        task_response = client.post(
            f"/episodes/{episode_id}/tasks",
            headers=doctor_headers,
            json={
                "title": "Estudio pendiente",
                "service": "LAB",
            },
        )

        assert task_response.status_code == 201

        old_time = (
            datetime.now(timezone.utc) - timedelta(minutes=90)
        ).isoformat()

        connection = main.get_connection()

        connection.execute(
            """
            UPDATE tasks
            SET created_at = ?
            WHERE episode_id = ?
            """,
            (
                old_time,
                episode_id,
            ),
        )

        initial_alert_count = connection.execute(
            """
            SELECT COUNT(*) AS total
            FROM alerts
            """
        ).fetchone()["total"]

        initial_event_count = connection.execute(
            """
            SELECT COUNT(*) AS total
            FROM events
            """
        ).fetchone()["total"]

        connection.commit()
        connection.close()

        supervisor_headers = login(client, "supervisor")

        first_dashboard = client.get(
            "/supervisor/dashboard",
            headers=supervisor_headers,
        )

        assert first_dashboard.status_code == 200

        second_dashboard = client.get(
            "/supervisor/dashboard",
            headers=supervisor_headers,
        )

        assert second_dashboard.status_code == 200

        readonly_connection = main.get_connection()

        alerts_after_dashboard = readonly_connection.execute(
            """
            SELECT COUNT(*) AS total
            FROM alerts
            """
        ).fetchone()["total"]

        events_after_dashboard = readonly_connection.execute(
            """
            SELECT COUNT(*) AS total
            FROM events
            """
        ).fetchone()["total"]

        readonly_connection.close()

        assert alerts_after_dashboard == initial_alert_count
        assert events_after_dashboard == initial_event_count

        first_evaluation = client.post(
            "/rules/evaluate",
            headers=supervisor_headers,
        )

        assert first_evaluation.status_code == 200
        assert first_evaluation.json()["generated_alerts"] == 1

        evaluated_connection = main.get_connection()

        task_alerts = evaluated_connection.execute(
            """
            SELECT COUNT(*) AS total
            FROM alerts
            WHERE episode_id = ?
            AND reason = 'Tarea pendiente con tiempo excedido'
            AND status != 'RESOLVED'
            """,
            (episode_id,),
        ).fetchone()["total"]

        alert_events = evaluated_connection.execute(
            """
            SELECT COUNT(*) AS total
            FROM events
            WHERE episode_id = ?
            AND type = 'ALERT_CREATED'
            AND note = 'Tarea pendiente con tiempo excedido'
            """,
            (episode_id,),
        ).fetchone()["total"]

        evaluated_connection.close()

        assert task_alerts == 1
        assert alert_events == 1

        second_evaluation = client.post(
            "/rules/evaluate",
            headers=supervisor_headers,
        )

        assert second_evaluation.status_code == 200
        assert second_evaluation.json()["generated_alerts"] == 0

        final_connection = main.get_connection()

        final_task_alerts = final_connection.execute(
            """
            SELECT COUNT(*) AS total
            FROM alerts
            WHERE episode_id = ?
            AND reason = 'Tarea pendiente con tiempo excedido'
            AND status != 'RESOLVED'
            """,
            (episode_id,),
        ).fetchone()["total"]

        final_alert_events = final_connection.execute(
            """
            SELECT COUNT(*) AS total
            FROM events
            WHERE episode_id = ?
            AND type = 'ALERT_CREATED'
            AND note = 'Tarea pendiente con tiempo excedido'
            """,
            (episode_id,),
        ).fetchone()["total"]

        final_connection.close()

        assert final_task_alerts == 1
        assert final_alert_events == 1

def test_time_rules_generate_alerts_without_duplicates(
    tmp_path: Path,
) -> None:
    """
    Simula el paso del tiempo y valida las tres reglas temporales.

    También ejecuta el motor dos veces para comprobar que no se
    creen alertas duplicadas.
    """

    main.DATABASE_PATH = tmp_path / "time-rules.db"
    main.initialize_database()

    with TestClient(main.app) as client:
        reception_headers = login(client, "recepcion")

        create_response = client.post(
            "/episodes",
            headers=reception_headers,
            json={
                "name": "Paciente con demora",
                "birth_date": "1968-11-05",
                "document": "TIME-001",
                "priority": 1,
                "location": "Sala de espera",
            },
        )

        assert create_response.status_code == 201

        episode_id = create_response.json()["id"]

        doctor_headers = login(client, "medico")

        task_response = client.post(
            f"/episodes/{episode_id}/tasks",
            headers=doctor_headers,
            json={
                "title": "Estudio pendiente",
                "service": "LAB",
            },
        )

        assert task_response.status_code == 201

        # Se simula un ingreso ocurrido hace 90 minutos.
        old_time = (
            datetime.now(timezone.utc) - timedelta(minutes=90)
        ).isoformat()

        connection = main.get_connection()

        connection.execute(
            """
            UPDATE episodes
            SET started_at = ?
            WHERE id = ?
            """,
            (
                old_time,
                episode_id,
            ),
        )

        connection.execute(
            """
            UPDATE events
            SET created_at = ?
            WHERE episode_id = ?
            """,
            (
                old_time,
                episode_id,
            ),
        )

        connection.execute(
            """
            UPDATE tasks
            SET created_at = ?
            WHERE episode_id = ?
            """,
            (
                old_time,
                episode_id,
            ),
        )

        connection.commit()
        connection.close()

        supervisor_headers = login(client, "supervisor")

        first_evaluation = client.post(
            "/rules/evaluate",
            headers=supervisor_headers,
        )

        assert first_evaluation.status_code == 200
        assert first_evaluation.json()["evaluated_episodes"] == 1
        assert first_evaluation.json()["generated_alerts"] == 3

        episode_response = client.get(
            f"/episodes/{episode_id}",
            headers=supervisor_headers,
        )

        assert episode_response.status_code == 200

        alert_reasons = {
            alert["reason"]
            for alert in episode_response.json()["alerts"]
        }

        assert "Tiempo de espera de triaje excedido" in alert_reasons
        assert "Tarea pendiente con tiempo excedido" in alert_reasons
        assert (
            "Paciente prioritario sin actualización reciente"
            in alert_reasons
        )

        # Una segunda ejecución no debe duplicar alertas abiertas.
        second_evaluation = client.post(
            "/rules/evaluate",
            headers=supervisor_headers,
        )

        assert second_evaluation.status_code == 200
        assert second_evaluation.json()["generated_alerts"] == 0

        second_episode_response = client.get(
            f"/episodes/{episode_id}",
            headers=supervisor_headers,
        )

        assert len(second_episode_response.json()["alerts"]) == 3
        
def test_demo_seed_is_additive_idempotent_and_restricted(
    tmp_path: Path,
) -> None:
    """
    Comprueba que los datos demo:

    - se agregan sin borrar pacientes existentes;
    - crean exactamente doce pacientes ficticios;
    - no se duplican al ejecutar el endpoint nuevamente;
    - solamente pueden ser creados por el supervisor.
    """

    main.DATABASE_PATH = tmp_path / "demo-seed.db"
    main.initialize_database()

    with TestClient(main.app) as client:
        reception_headers = login(client, "recepcion")

        # Se crea primero un paciente manual que debe conservarse.
        manual_response = client.post(
            "/episodes",
            headers=reception_headers,
            json={
                "name": "Paciente Manual",
                "birth_date": "1980-01-01",
                "document": "MANUAL-001",
                "priority": 3,
                "location": "Recepción",
            },
        )

        assert manual_response.status_code == 201

        # Recepción no puede generar datos de demostración.
        forbidden_response = client.post(
            "/demo/seed",
            headers=reception_headers,
        )

        assert forbidden_response.status_code == 403

        supervisor_headers = login(client, "supervisor")

        first_seed_response = client.post(
            "/demo/seed",
            headers=supervisor_headers,
        )

        assert first_seed_response.status_code == 200
        assert first_seed_response.json()["created"] == 12
        assert first_seed_response.json()["existing"] == 0

        connection = main.get_connection()

        total_patients = connection.execute(
            """
            SELECT COUNT(*) AS total
            FROM patients
            """
        ).fetchone()["total"]

        manual_patient = connection.execute(
            """
            SELECT id
            FROM patients
            WHERE document = 'MANUAL-001'
            """
        ).fetchone()

        demo_patients = connection.execute(
            """
            SELECT COUNT(*) AS total
            FROM patients
            WHERE document LIKE 'DEMO-SEED-%'
            """
        ).fetchone()["total"]

        closed_demo_episodes = connection.execute(
            """
            SELECT COUNT(*) AS total
            FROM episodes
            JOIN patients ON patients.id = episodes.patient_id
            WHERE patients.document LIKE 'DEMO-SEED-%'
            AND episodes.status = 'CLOSED'
            """
        ).fetchone()["total"]

        connection.close()

        assert total_patients == 13
        assert manual_patient is not None
        assert demo_patients == 12
        assert closed_demo_episodes == 2

        # Una segunda ejecución no debe crear duplicados.
        second_seed_response = client.post(
            "/demo/seed",
            headers=supervisor_headers,
        )

        assert second_seed_response.status_code == 200
        assert second_seed_response.json()["created"] == 0
        assert second_seed_response.json()["existing"] == 12

        verification_connection = main.get_connection()

        final_total = verification_connection.execute(
            """
            SELECT COUNT(*) AS total
            FROM patients
            """
        ).fetchone()["total"]

        verification_connection.close()

        assert final_total == 13
        
def test_closed_episode_history_and_permissions(
    tmp_path: Path,
) -> None:
    """Valida consulta de episodios cerrados y permisos por rol."""

    main.DATABASE_PATH = tmp_path / "episode-history.db"
    main.initialize_database()

    with TestClient(main.app) as client:
        reception_headers = login(client, "recepcion")

        create_response = client.post(
            "/episodes",
            headers=reception_headers,
            json={
                "name": "Paciente Histórico",
                "birth_date": "1970-07-07",
                "document": "HISTORY-001",
                "priority": 3,
                "location": "Consultorio 1",
            },
        )

        assert create_response.status_code == 201

        episode_id = create_response.json()["id"]

        doctor_headers = login(client, "medico")

        discharge_response = client.post(
            f"/episodes/{episode_id}/discharge",
            headers=doctor_headers,
            json={
                "note": "Alta médica de prueba",
            },
        )

        assert discharge_response.status_code == 200

        supervisor_headers = login(client, "supervisor")

        history_response = client.get(
            "/episodes/history",
            headers=supervisor_headers,
        )

        assert history_response.status_code == 200
        assert history_response.json()["total"] == 1

        closed_episode = history_response.json()["episodes"][0]

        assert closed_episode["id"] == episode_id
        assert closed_episode["name"] == "Paciente Histórico"
        assert closed_episode["status"] == "CLOSED"
        assert closed_episode["closed_at"] is not None
        assert closed_episode["event_count"] >= 2

        # Enfermería no tiene acceso al historial administrativo.
        nurse_headers = login(client, "enfermeria")

        forbidden_response = client.get(
            "/episodes/history",
            headers=nurse_headers,
        )

        assert forbidden_response.status_code == 403
        
def test_alert_status_transition_matrix() -> None:
    """Documenta las transiciones de alerta permitidas."""

assert main.ALLOWED_ALERT_TRANSITIONS == {
"ACTIVE": {
    "ACKNOWLEDGED",
    "ESCALATED",
},
"ACKNOWLEDGED": {
    "ESCALATED",
    "RESOLVED",
},
"ESCALATED": {
    "RESOLVED",
},
"RESOLVED": set(),
}

def test_session_restore_and_logout(tmp_path: Path) -> None:
    """Valida restauración, cierre e invalidación de la sesión."""

    main.DATABASE_PATH = tmp_path / "session-test.db"
    main.initialize_database()

    with TestClient(main.app) as client:
        headers = login(client, "medico")

        session_response = client.get(
            "/auth/me",
            headers=headers,
        )

        assert session_response.status_code == 200
        assert session_response.json() == {
            "username": "medico",
            "role": "DOCTOR",
        }

        logout_response = client.post(
            "/auth/logout",
            headers=headers,
        )

        assert logout_response.status_code == 200
        assert logout_response.json() == {
            "message": "Sesión cerrada correctamente",
            "username": "medico",
        }

        expired_session_response = client.get(
            "/auth/me",
            headers=headers,
        )

        assert expired_session_response.status_code == 401
        assert expired_session_response.json()["detail"] == (
            "Sesión requerida"
        )
        
def test_demo_users_are_stored_with_password_hashes(
    tmp_path: Path,
) -> None:
    """Valida el almacenamiento protegido de los usuarios demo."""

    main.DATABASE_PATH = tmp_path / "users-test.db"
    main.initialize_database()

    connection = main.get_connection()

    users = connection.execute(
        """
        SELECT
            username,
            password_hash,
            password_salt,
            role,
            active
        FROM users
        ORDER BY username
        """
    ).fetchall()

    connection.close()

    assert len(users) == 6

    expected_usernames = {
        "archivo",
        "recepcion",
        "enfermeria",
        "medico",
        "laboratorio",
        "supervisor",
    }

    assert {
        user["username"]
        for user in users
    } == expected_usernames
    assert next(user for user in users if user["username"] == "archivo")["role"] == "ADMISSION"

    for user in users:
        assert user["password_hash"] != "demo123"
        assert user["password_salt"]
        assert user["active"] == 1

        assert main.verify_password(
            "demo123",
            user["password_salt"],
            user["password_hash"],
        )

        assert not main.verify_password(
            "contraseña-incorrecta",
            user["password_salt"],
            user["password_hash"],
        )

    # Ejecutar nuevamente la inicialización no debe duplicar usuarios.
    main.initialize_database()

    verification_connection = main.get_connection()

    final_user_count = verification_connection.execute(
        """
        SELECT COUNT(*) AS total
        FROM users
        """
    ).fetchone()["total"]

    verification_connection.close()

    assert final_user_count == 6
    
def test_persistent_session_storage_and_expiration(
    tmp_path: Path,
) -> None:
    """Valida almacenamiento, persistencia y expiración de sesiones."""

    main.DATABASE_PATH = tmp_path / "persistent-session.db"
    main.initialize_database()

    with TestClient(main.app) as client:
        headers = login(client, "supervisor")

        raw_token = headers["Authorization"].removeprefix(
            "Bearer "
        )

        connection = main.get_connection()

        stored_session = connection.execute(
            """
            SELECT
                token_hash,
                created_at,
                expires_at,
                revoked_at
            FROM sessions
            ORDER BY id DESC
            LIMIT 1
            """
        ).fetchone()

        connection.close()

        assert stored_session is not None
        assert stored_session["token_hash"] != raw_token
        assert stored_session["token_hash"] == (
            main.hash_session_token(raw_token)
        )
        assert stored_session["revoked_at"] is None

        created_at = datetime.fromisoformat(
            stored_session["created_at"]
        )
        expires_at = datetime.fromisoformat(
            stored_session["expires_at"]
        )

        assert expires_at > created_at
        assert expires_at - created_at == timedelta(
            hours=main.SESSION_DURATION_HOURS
        )

        # Simula una nueva inicialización del backend.
        main.initialize_database()

        restored_response = client.get(
            "/auth/me",
            headers=headers,
        )

        assert restored_response.status_code == 200
        assert restored_response.json() == {
            "username": "supervisor",
            "role": "SUPERVISOR",
        }

        # Fuerza la expiración de la sesión.
        expired_at = (
            datetime.now(timezone.utc) - timedelta(minutes=1)
        ).isoformat()

        expiration_connection = main.get_connection()

        expiration_connection.execute(
            """
            UPDATE sessions
            SET expires_at = ?
            WHERE token_hash = ?
            """,
            (
                expired_at,
                main.hash_session_token(raw_token),
            ),
        )

        expiration_connection.commit()
        expiration_connection.close()

        expired_response = client.get(
            "/auth/me",
            headers=headers,
        )

        assert expired_response.status_code == 401
        assert expired_response.json()["detail"] == (
            "Sesión expirada"
        )

        verification_connection = main.get_connection()

        revoked_session = verification_connection.execute(
            """
            SELECT revoked_at
            FROM sessions
            WHERE token_hash = ?
            """,
            (main.hash_session_token(raw_token),),
        ).fetchone()

        verification_connection.close()

        assert revoked_session is not None
        assert revoked_session["revoked_at"] is not None
        
def test_episode_integrity_and_vital_ranges(
    tmp_path: Path,
) -> None:
    """
    Valida rangos clínicos básicos y bloquea cambios posteriores al alta.
    """

    main.DATABASE_PATH = tmp_path / "episode-integrity.db"
    main.initialize_database()

    with TestClient(main.app) as client:
        reception_headers = login(client, "recepcion")
        nurse_headers = login(client, "enfermeria")
        doctor_headers = login(client, "medico")

        create_response = client.post(
            "/episodes",
            headers=reception_headers,
            json={
                "name": "Paciente Integridad",
                "birth_date": "1984-04-18",
                "document": "INTEGRITY-001",
                "priority": 3,
                "location": "Recepción",
            },
        )

        assert create_response.status_code == 201

        episode_id = create_response.json()["id"]

        # Un valor imposible debe ser rechazado antes de llegar al endpoint.
        invalid_vitals_response = client.post(
            f"/episodes/{episode_id}/vitals",
            headers=nurse_headers,
            json={
                "temperature": 70,
                "heart_rate": 80,
                "systolic": 120,
                "diastolic": 80,
                "spo2": 98,
                "respiratory_rate": 16,
            },
        )

        assert invalid_vitals_response.status_code == 422

        # General tasks require an explicitly confirmed responsible doctor.
        with main.get_connection() as ownership:
            doctor_id=ownership.execute("SELECT id FROM users WHERE username='medico'").fetchone()[0]
            ownership.execute('INSERT OR IGNORE INTO care_episodes(episode_id,ready_at) VALUES (?,?)',(episode_id,'2026-12-07T12:00:00Z'))
            ownership.execute("INSERT INTO care_slots(episode_id,discipline,user_id) VALUES (?,'DOCTOR',?) ON CONFLICT(episode_id,discipline) DO UPDATE SET user_id=excluded.user_id,revision=revision+1",(episode_id,doctor_id))
        ownership.close()
        # El médico crea una tarea que se completa una sola vez.
        task_response = client.post(
            f"/episodes/{episode_id}/tasks",
            headers=doctor_headers,
            json={
                "title": "Reevaluación médica",
                "service": "MEDICAL",
            },
        )

        assert task_response.status_code == 201

        task_id = task_response.json()["tasks"][0]["id"]

        completion_response = client.patch(
            f"/tasks/{task_id}/complete",
            headers=doctor_headers,
            json={
                "result": "Reevaluación completada",
            },
        )

        assert completion_response.status_code == 200

        duplicate_completion_response = client.patch(
            f"/tasks/{task_id}/complete",
            headers=doctor_headers,
            json={
                "result": "Resultado duplicado",
            },
        )

        assert duplicate_completion_response.status_code == 409
        assert duplicate_completion_response.json()["detail"] == (
            "La tarea ya está completada"
        )

        missing_task_response = client.patch(
            "/tasks/999999/complete",
            headers=doctor_headers,
            json={
                "result": "Resultado inexistente",
            },
        )

        assert missing_task_response.status_code == 404
        assert missing_task_response.json()["detail"] == (
            "Tarea no encontrada"
        )

        unauthorized_completion_response = client.patch(
            f"/tasks/{task_id}/complete",
            headers=reception_headers,
            json={
                "result": "Resultado no autorizado",
            },
        )

        assert unauthorized_completion_response.status_code == 403
        assert unauthorized_completion_response.json()["detail"] == (
            "Su rol no tiene permiso para esta acción"
        )

        discharge_response = client.post(
            f"/episodes/{episode_id}/discharge",
            headers=doctor_headers,
            json={
                "note": "Alta de prueba de integridad",
            },
        )

        assert discharge_response.status_code == 200
        assert discharge_response.json()["status"] == "CLOSED"

        # Un episodio cerrado no acepta un segundo alta.
        duplicate_discharge_response = client.post(
            f"/episodes/{episode_id}/discharge",
            headers=doctor_headers,
            json={
                "note": "Alta repetida",
            },
        )

        assert duplicate_discharge_response.status_code == 409

        # Enfermería no puede modificar el triaje después del alta.
        closed_triage_response = client.post(
            f"/episodes/{episode_id}/triage",
            headers=nurse_headers,
            json={
                "priority": 1,
                "location": "Área de choque",
                "assigned_to": "Enfermería A",
            },
        )

        assert closed_triage_response.status_code == 409

        # No se pueden registrar signos después del alta.
        closed_vitals_response = client.post(
            f"/episodes/{episode_id}/vitals",
            headers=nurse_headers,
            json={
                "temperature": 37,
                "heart_rate": 80,
                "systolic": 120,
                "diastolic": 80,
                "spo2": 98,
                "respiratory_rate": 16,
            },
        )

        assert closed_vitals_response.status_code == 409

        # El médico no puede crear órdenes sobre episodios cerrados.
        closed_task_response = client.post(
            f"/episodes/{episode_id}/tasks",
            headers=doctor_headers,
            json={
                "title": "Orden posterior al alta",
                "service": "LAB",
            },
        )

        assert closed_task_response.status_code == 409

        # Tampoco puede registrar otra evaluación médica.
        closed_evaluation_response = client.post(
            f"/episodes/{episode_id}/medical-evaluation",
            headers=doctor_headers,
            json={
                "clinical_note": "Evaluación posterior al alta",
                "diagnosis": "No corresponde",
                "disposition": "CONTINUE_OBSERVATION",
            },
        )

        assert closed_evaluation_response.status_code == 409

        final_response = client.get(
            f"/episodes/{episode_id}",
            headers=doctor_headers,
        )

        assert final_response.status_code == 200

        discharge_events = [
            event
            for event in final_response.json()["events"]
            if event["type"] == "DISCHARGE"
        ]

        assert len(discharge_events) == 1


def test_complete_task_rejects_closed_episode_without_mutation(
    tmp_path: Path,
) -> None:
    """
    Una tarea pendiente no puede completarse si su episodio ya fue cerrado.
    """

    main.DATABASE_PATH = tmp_path / "task-closed-episode.db"
    main.initialize_database()

    with TestClient(main.app) as client:
        reception_headers = login(client, "recepcion")
        doctor_headers = login(client, "medico")

        create_response = client.post(
            "/episodes",
            headers=reception_headers,
            json={
                "name": "Paciente Tarea Cerrada",
                "birth_date": "1991-09-09",
                "document": "TASK-CLOSED-001",
                "priority": 3,
                "location": "Recepcion",
            },
        )

        assert create_response.status_code == 201

        episode_id = create_response.json()["id"]

        task_response = client.post(
            f"/episodes/{episode_id}/tasks",
            headers=doctor_headers,
            json={
                "title": "Seguimiento posterior",
                "service": "MEDICAL",
            },
        )

        assert task_response.status_code == 201

        task_id = task_response.json()["tasks"][0]["id"]

        discharge_response = client.post(
            f"/episodes/{episode_id}/discharge",
            headers=doctor_headers,
            json={
                "note": "Alta previa a completar tarea",
            },
        )

        assert discharge_response.status_code == 200

        closed_episode = discharge_response.json()
        closed_at = closed_episode["closed_at"]
        initial_event_count = len(closed_episode["events"])

        completion_response = client.patch(
            f"/tasks/{task_id}/complete",
            headers=doctor_headers,
            json={
                "result": "Resultado no permitido",
            },
        )

        assert completion_response.status_code == 409
        assert completion_response.json()["detail"] == (
            "El episodio está cerrado"
        )

        connection = main.get_connection()

        task = connection.execute(
            """
            SELECT status, result
            FROM tasks
            WHERE id = ?
            """,
            (task_id,),
        ).fetchone()

        episode = connection.execute(
            """
            SELECT status, closed_at
            FROM episodes
            WHERE id = ?
            """,
            (episode_id,),
        ).fetchone()

        completed_event_count = connection.execute(
            """
            SELECT COUNT(*) AS total
            FROM events
            WHERE episode_id = ?
            AND type = 'TASK_COMPLETED'
            """,
            (episode_id,),
        ).fetchone()["total"]

        total_event_count = connection.execute(
            """
            SELECT COUNT(*) AS total
            FROM events
            WHERE episode_id = ?
            """,
            (episode_id,),
        ).fetchone()["total"]

        connection.close()

        assert task["status"] == "PENDING"
        assert task["result"] is None
        assert episode["status"] == "CLOSED"
        assert episode["closed_at"] == closed_at
        assert completed_event_count == 0
        assert total_event_count == initial_event_count
