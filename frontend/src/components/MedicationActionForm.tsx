import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { api, ApiError, isSessionInterruption } from "../api/client";
import type { Episode, MedicationDose, MedicationOrder, User } from "../types/clinical";
import type { PendingOperations } from "../hooks/usePendingOperations";
import { readSpecimenDraft, saveSpecimenDraft } from "../session/specimenDrafts";
import { notifyOperationalConfirmation } from "../session/operationalWrites";
import { medicationLabels, medicationPayload } from "../presentation/medicationOrders";
import type { MedicationAction } from "../presentation/medicationOrders";
import OperationalWriteForm from "./OperationalWriteForm";
import StaffDateTimeInput from "./StaffDateTimeInput";

export default function MedicationActionForm({ action, episode, user, operations, order, dose, onUpdated }: {
  action: MedicationAction; episode: Episode; user: User; operations: PendingOperations;
  order?: MedicationOrder; dose?: MedicationDose; onUpdated: (episode: Episode) => void;
}) {
  const path = action === "create" ? `/episodes/${episode.id}/medication-orders` : action === "stop" ? `/medication-orders/${order!.id}/stop` : `/medication-doses/${dose!.task_id}/${action}`;
  const [saved] = useState(() => readSpecimenDraft(user, path));
  const [dirty, setDirty] = useState(Boolean(saved.draft));
  const [warning, setWarning] = useState(saved.warning.replace("de laboratorio", "de medicación"));
  const [refreshError, setRefreshError] = useState("");
  const [plan, setPlan] = useState(saved.draft?.fields.plan_kind ?? "SINGLE");
  const root = useRef<HTMLDetailsElement>(null);
  const latest = useRef(episode);
  const mounted = useRef(true);
  useLayoutEffect(() => { latest.current = episode; }, [episode]);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  useEffect(() => {
    const node = root.current;
    const reset = () => setPlan("SINGLE");
    node?.addEventListener("reset", reset);
    return () => node?.removeEventListener("reset", reset);
  });
  const context = episode.medication_orders?.context;
  const role = ["administer", "not-administered"].includes(action) ? "NURSE" : "DOCTOR";
  const owner = role === "DOCTOR" ? context?.doctor : context?.nurse;
  const owns = owner?.active === 1 && owner.role === role && user.role === role && owner.username === user.username;
  const pending = dose?.task_status === "PENDING" && !order?.stopped_at;
  const allowed = action === "note" ? user.role === "NURSE" && dose?.state === "ADMINISTERED" && dose.recorded_by === user.username :
    owns && (action === "create" || action === "stop" && !!order?.pending_count && !order.stopped_at ||
      pending && (!["administer", "not-administered"].includes(action) || dose?.state === "PENDING"));
  const version = action === "create" ? episode.medication_orders?.version : action === "stop" ? order?.version : dose?.version;
  async function refresh() {
    const target = latest.current;
    try {
      const value = await api<Episode>(`/episodes/${episode.id}`);
      if (mounted.current && latest.current === target) { setRefreshError(""); onUpdated(value); }
    } catch (error) {
      if (mounted.current && latest.current === target && !isSessionInterruption(error)) setRefreshError("No se pudieron consultar las indicaciones actuales. Actualiza el episodio antes de guardar.");
    }
  }
  if ((!allowed || episode.status !== "ACTIVE") && !dirty) return null;
  const label = medicationLabels[action];
  const transform = (fields: FormData) => medicationPayload(action, fields);
  return <details ref={root}><summary>{label}</summary>
    {warning && <p role="alert">{warning}</p>}
    {refreshError && <p role="alert">{refreshError}</p>}
    <button type="button" disabled={operations.hasPending()} onClick={() => void refresh()}>Consultar medicación actual</button>
    <OperationalWriteForm path={path} version={version} method="POST" operations={operations} transform={transform}
      blocked={!allowed || episode.status !== "ACTIVE" || !version || !!refreshError} conflictNoun="medicación" label={label}
      reasonLabel={action === "administer" ? "Observaciones de la administración" : action === "not-administered" ? "Motivo de no administración" : action === "create" ? "Motivo de la indicación" : "Motivo del cambio de medicación"}
      initialDraft={saved.draft} onDirty={() => {}} onDraft={(baseline, fields, changed) => {
        setDirty(changed); setWarning(saveSpecimenDraft(user, path, baseline, fields, changed));
      }} onConflict={() => void refresh()} onRejected={error => { if (error instanceof ApiError && [403,409].includes(error.status)) void refresh(); }}
      onApplied={(confirmedPath, result, body) => {
        if (!mounted.current) return;
        notifyOperationalConfirmation(confirmedPath, body);
        if (latest.current === episode && (result as Episode).id === episode.id) onUpdated(result as Episode); else void refresh();
      }}>
      {action === "create" && <>
        <label>Medicamento indicado<input name="medication" required maxLength={200} /></label>
        <label>Dosis indicada<input name="dose" required maxLength={100} /></label>
        <label>Vía indicada<input name="route" required maxLength={100} /></label>
        <label>Instrucciones adicionales<textarea name="instructions" maxLength={2000} /></label>
        <label>Programación<select name="plan_kind" defaultValue={plan} onChange={event => setPlan(event.target.value)}>
          <option value="SINGLE">Dosis única</option><option value="REPEATED">Dosis repetidas con cantidad definida</option>
        </select></label>
        <StaffDateTimeInput name="first_due_at" label="Primera dosis · fecha y hora dominicana" />
        {plan === "REPEATED" && <>
          <label>Cantidad de dosis<input name="dose_count" type="number" min={2} max={100} step={1} required /></label>
          <label>Intervalo entre dosis<input name="interval_value" type="number" min={1} max={1_000_000} step={1} required /></label>
          <label>Unidad del intervalo<select name="interval_unit" defaultValue="HOURS"><option value="HOURS">Horas</option><option value="MINUTES">Minutos</option></select></label>
          <p>Se programará esta cantidad de dosis. No se generan dosis adicionales automáticamente.</p>
        </>}
        <p>Esta indicación mantiene el mismo medicamento, dosis y vía en todas sus dosis. Comprueba los datos y horarios antes de guardar.</p>
      </>}
      {["administer", "not-administered"].includes(action) && <>
        <p>{order?.medication} · {order?.dose} · {order?.route}. Dosis {dose?.position}.</p>
        <StaffDateTimeInput name="actual_at" label="Momento real de la actuación · hora dominicana" />
        {action === "administer" ? <label className="checkbox-field"><input name="confirmed" type="checkbox" value="true" required />Confirmo la administración del medicamento, dosis y vía indicados</label> :
          <p>Registrar este motivo no cancela la dosis. Quedará pendiente hasta que medicina la resuelva o reprograme.</p>}
      </>}
      {action === "reschedule" && <StaffDateTimeInput name="due_at" label="Nueva programación de esta dosis · hora dominicana" value={dose?.due_at} />}
      {action === "stop" && <p>Finaliza esta indicación y cancela sus dosis pendientes. Las administraciones e intentos anteriores se conservan.</p>}
      {action === "note" && <label>Nota rectificada<textarea name="value" required minLength={3} maxLength={2000} defaultValue={dose?.note ?? ""} /></label>}
    </OperationalWriteForm>
  </details>;
}
