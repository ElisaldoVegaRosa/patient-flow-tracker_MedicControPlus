import { useEffect, useRef, useState } from "react";
import { api, isSessionInterruption } from "../api/client";
import type { Episode, MedicationHistory, User } from "../types/clinical";
import type { PendingOperations } from "../hooks/usePendingOperations";
import type { MedicationAction } from "../presentation/medicationOrders";
import { medicationActions, medicationStates } from "../presentation/medicationOrders";
import MedicationActionForm from "./MedicationActionForm";
import { staffingAuditDate } from "./staffingAuditDate";

export default function MedicationOrdersPanel(props: { episode: Episode; user: User; operations: PendingOperations; onUpdated: (value: Episode) => void }) {
  if (!["DOCTOR", "NURSE", "SUPERVISOR"].includes(props.user.role)) return null;
  return <Panel key={`${props.user.username}:${props.user.role}:${props.episode.id}`} {...props} />;
}
function Panel({ episode, user, operations, onUpdated }: { episode: Episode; user: User; operations: PendingOperations; onUpdated: (value: Episode) => void }) {
  const data = episode.medication_orders;
  const [history, setHistory] = useState<{ version?: string; value: MedicationHistory } | null>(null);
  const [error, setError] = useState("");
  const generation = useRef(0);
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  async function load(offset: number) {
    const request = ++generation.current;
    try {
      const value = await api<MedicationHistory>(`/episodes/${episode.id}/medication-history?offset=${offset}&limit=20`);
      if (mounted.current && generation.current === request) { setHistory({ version: data?.version, value }); setError(""); }
    } catch (exception) {
      if (mounted.current && generation.current === request && !isSessionInterruption(exception)) setError((exception as Error).message);
    }
  }
  const audit = history && history.version === data?.version ? history.value : data?.history;
  return <section className="panel medication-orders-panel" aria-label="Indicaciones y administración de medicamentos">
    <h2>Indicaciones y administración de medicamentos</h2>
    {!data ? <p>Actualiza el episodio para consultar las indicaciones de medicamentos.</p> : <>
      <p>Dosis pendientes: {data.pending} · Pendientes de resolución médica: {data.review_required} · Con hora programada alcanzada: {data.overdue}.</p>
      <p>Medicina: {data.context.doctor?.display_name || data.context.doctor?.username || "Sin responsable confirmado"}. Enfermería: {data.context.nurse?.display_name || data.context.nurse?.username || "Sin responsable confirmado"}.</p>
      {["DOCTOR", "NURSE"].includes(user.role) && <p>Las actuaciones corresponden al responsable confirmado de cada disciplina. Quien lo sustituya debe aceptar primero el relevo.</p>}
      {["DOCTOR", "NURSE"].includes(user.role) && <p>Consulta los registros de alergias y medicación habitual de este episodio. Las indicaciones de tratamiento se registran por separado.</p>}
      {user.role === "DOCTOR" && <MedicationActionForm key={`create:${user.username}:${episode.id}`} action="create" {...{ episode, user, operations, onUpdated }} />}
      {!data.orders.length && <p>No hay indicaciones de medicamentos registradas en este episodio.</p>}
      {data.orders.map(order => <article className="medication-order" key={order.id}>
        <h3>{order.medication}</h3><p><strong>Dosis: {order.dose} · Vía: {order.route}</strong></p>
        {order.instructions && <p>{order.instructions}</p>}
        <p>Indicado por {order.created_by} · {staffingAuditDate(order.created_at)}. Dosis pendientes: {order.pending_count}.</p>
        {order.stopped_at && <p>Indicación finalizada por {order.stopped_by} · {staffingAuditDate(order.stopped_at)}. Motivo: {order.stop_reason}.</p>}
        {user.role === "DOCTOR" && <MedicationActionForm action="stop" {...{ episode, user, operations, onUpdated, order }} />}
        {order.doses.map(dose => <article className="medication-dose" key={dose.task_id}>
          <h4>Dosis {dose.position} · {medicationStates[dose.state]}</h4>
          <p>Programada: {staffingAuditDate(dose.due_at)} · hora dominicana.</p>
          {dose.task_status === "PENDING" && new Date(dose.due_at).getTime() <= Date.now() && <p>Hora programada alcanzada · continúa pendiente.</p>}
          {dose.actual_at && <p>{dose.state === "ADMINISTERED" ? "Administración declarada" : "No administración declarada"}: {staffingAuditDate(dose.actual_at)}.</p>}
          {dose.recorded_by && <p>Registrado por {dose.recorded_by} · {dose.recorded_at && staffingAuditDate(dose.recorded_at)}.</p>}
          {dose.note && <p>{dose.state !== "ADMINISTERED" && dose.actual_at ? "Motivo de no administración" : "Nota registrada"}: {dose.note}</p>}
          {dose.resolution && <p>Resolución: {dose.resolution.reason} · {dose.resolution.actor} · {staffingAuditDate(dose.resolution.created_at)}.</p>}
          {dose.state === "REVIEW_REQUIRED" && <p>Medicina debe resolver o reprogramar esta dosis. No se ha cancelado ni completado.</p>}
          {((user.role === "DOCTOR" ? ["reschedule", "cancel"] : user.role === "NURSE" ? ["administer", "not-administered", "note"] : []) as MedicationAction[]).map(action =>
            <MedicationActionForm key={`${dose.task_id}:${action}`} {...{ action, episode, user, operations, onUpdated, order, dose }} />)}
        </article>)}
      </article>)}
      <details><summary>Historial de indicaciones y administraciones</summary>
        <button type="button" disabled={operations.hasPending()} onClick={() => void load(0)}>Actualizar historial de medicación</button>
        {error && <p role="alert">{error}</p>}
        {audit?.changes.map(change => <article key={change.id}>
          <h3>{medicationActions[change.action] ?? "Cambio de medicación"}</h3>
          <p>{change.actor} · {staffingAuditDate(change.created_at)}</p><p>Motivo: {change.reason}</p>
          {change.old_value && <p>Anterior: {change.old_value.state ? medicationStates[change.old_value.state] : change.old_value.medication}{change.old_value.due_at && ` · ${staffingAuditDate(change.old_value.due_at)}`}{change.old_value.note && ` · ${change.old_value.note}`}</p>}
          {change.new_value.actual_at && <p>Momento real declarado: {staffingAuditDate(change.new_value.actual_at)}.</p>}
          <p>Registrado: {change.new_value.state ? medicationStates[change.new_value.state] : change.new_value.medication}{change.new_value.due_at && ` · ${staffingAuditDate(change.new_value.due_at)}`}{change.new_value.note && ` · ${change.new_value.note}`}</p>
        </article>)}
        {audit && <>
          <p>Mostrando {audit.changes.length} de {audit.total} cambios.</p>
          <button type="button" disabled={operations.hasPending() || audit.offset === 0} onClick={() => void load(Math.max(0, audit.offset - audit.limit))}>Cambios anteriores de esta página</button>
          <button type="button" disabled={operations.hasPending() || audit.offset + audit.limit >= audit.total} onClick={() => void load(audit.offset + audit.limit)}>Cambios más antiguos</button>
        </>}
      </details>
    </>}
  </section>;
}
