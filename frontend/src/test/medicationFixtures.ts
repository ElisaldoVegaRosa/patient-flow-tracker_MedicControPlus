import type { Episode, MedicationDose, User } from "../types/clinical";

export const medicationDoctor: User = { username: "medico", role: "DOCTOR", access_token: "ficticio" };
export const medicationNurse: User = { username: "enfermeria", role: "NURSE", access_token: "ficticio" };
export const medicationDose: MedicationDose = { task_id: 90, order_id: 10, position: 1, due_at: "2030-01-01T12:00:00+00:00",
  state: "PENDING", task_status: "PENDING", actual_at: null, recorded_at: null, recorded_by: null, note: null, revision: 0, version: '"dose-0"' };
export function medicationEpisode(): Episode {
  return { id: 42, patient_id: 8, name: "Paciente ficticio", birth_date: "1990-01-01", document: "DOC-FICTICIO", identity_status: "VERIFIED",
    identity_version: '"identity-0"', clinical_version: '"clinical-0"', qr_token: "ficticio", status: "ACTIVE", priority: 3, location: "Consulta",
    started_at: "2026-11-25T12:00:00Z", tasks: [], events: [], alerts: [], vitals: [],
    medication_orders: { context: {
      doctor: { user_id: 1, username: "medico", display_name: "Médico ficticio", active: 1, role: "DOCTOR", revision: 0 },
      nurse: { user_id: 2, username: "enfermeria", display_name: "Enfermería ficticia", active: 1, role: "NURSE", revision: 0 },
    }, version: '"medication-0"', pending: 1, review_required: 0, overdue: 0, next_due_at: medicationDose.due_at,
    orders: [{ id: 10, episode_id: 42, medication: "Medicamento ficticio", dose: "Dosis ficticia", route: "Vía ficticia", instructions: "Prueba sin uso clínico",
      created_by: "medico", created_at: "2026-12-22T12:00:00Z", stopped_at: null, stopped_by: null, stop_reason: null,
      pending_count: 1, version: '"order-0"', doses: [{ ...medicationDose }] }], history: { changes: [], total: 0, offset: 0, limit: 20 } },
  };
}
