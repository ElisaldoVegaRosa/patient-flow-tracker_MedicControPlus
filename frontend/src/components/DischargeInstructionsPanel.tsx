import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { api, ApiError, isSessionInterruption } from "../api/client";
import type { DischargeInstructionsData, Episode, User } from "../types/clinical";
import type { PendingOperations } from "../hooks/usePendingOperations";
import { readSpecimenDraft, saveSpecimenDraft } from "../session/specimenDrafts";
import { notifyOperationalConfirmation, OPERATION_CONFIRMED_EVENT, OPERATION_CONFLICT_EVENT } from "../session/operationalWrites";
import OperationalWriteForm from "./OperationalWriteForm";
import DischargeInstructionsPrint from "./DischargeInstructionsPrint";
import { dischargeInstructionPayload, instructionFields } from "../presentation/dischargeInstructions";
import { staffingAuditDate } from "./staffingAuditDate";

type Props = { episode: Episode; user: User; operations: PendingOperations; onUpdated: (episode: Episode) => void; autoLoad: boolean };

export default function DischargeInstructionsPanel(props: Props) {
  if (!["DOCTOR", "NURSE", "SUPERVISOR"].includes(props.user.role)) return null;
  return <Panel key={`${props.user.username}:${props.user.role}:${props.episode.id}`} {...props} />;
}

function Panel({ episode, user, operations, onUpdated, autoLoad }: Props) {
  const path = `/episodes/${episode.id}/discharge-instructions`;
  const [data, setData] = useState<DischargeInstructionsData | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [saved] = useState(() => readSpecimenDraft(user, path));
  const [dirty, setDirty] = useState(Boolean(saved.draft));
  const [warning, setWarning] = useState(saved.warning);
  const latest = useRef(episode);
  const fetchedFor = useRef<Episode | null>(null);
  const generation = useRef(0);
  const mounted = useRef(true);
  const visited = useRef(false);
  useLayoutEffect(() => { latest.current = episode; }, [episode]);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  const load = useCallback(async () => {
    const request = ++generation.current;
    const target = latest.current;
    setLoading(true);
    try {
      const value = await api<DischargeInstructionsData>(`/episodes/${target.id}/discharge-instructions`);
      if (mounted.current && request === generation.current && target === latest.current) { setData(value); setError(""); }
    } catch (exception) {
      if (mounted.current && request === generation.current && target === latest.current && !isSessionInterruption(exception)) setError("No se pudieron actualizar las indicaciones. Tus campos se conservan; consulta la versión actual antes de guardar.");
    } finally { if (mounted.current && request === generation.current) setLoading(false); }
  }, []);
  useEffect(() => {
    if ((!autoLoad && !visited.current) || fetchedFor.current === episode) return;
    visited.current = true; fetchedFor.current = episode; void load();
  }, [autoLoad, episode, load]);
  useEffect(() => {
    const result = (event: Event) => {
      const detail = (event as CustomEvent<{ path: string } | string>).detail;
      if ((typeof detail === "string" ? detail : detail.path) === path) void load();
    };
    window.addEventListener(OPERATION_CONFIRMED_EVENT, result);
    window.addEventListener(OPERATION_CONFLICT_EVENT, result);
    return () => { window.removeEventListener(OPERATION_CONFIRMED_EVENT, result); window.removeEventListener(OPERATION_CONFLICT_EVENT, result); };
  }, [path, load]);
  return <section className="panel" aria-label="Indicaciones de alta para el paciente">
    <h2>Indicaciones de alta</h2>
    <button type="button" disabled={loading || operations.hasPending()} onClick={() => void load()}>Actualizar indicaciones</button>
    {loading && <p role="status">Consultando indicaciones…</p>}
    {error && <p role="alert">{error}</p>}
    {data && <>
      <p>Médico responsable: {data.owner || "Sin responsable confirmado"}.</p>
      {episode.status === "ACTIVE" && <p>Borrador para el alta. Estas indicaciones son opcionales y no sustituyen el cierre del episodio.</p>}
      {!data.current && <p>No hay indicaciones registradas para esta etapa del episodio.</p>}
      {data.current && <article>
        <h3>Versión vigente #{data.current.id}</h3>
        {data.current.after_discharge && <p>Registrada después del alta.</p>}
        {instructionFields.map(([field, title]) => <section key={field}><h4>{title}</h4><p className="nursing-evolution-text">{data.current![field]}</p></section>)}
        <small>{staffingAuditDate(data.current.created_at)} · {data.current.author_name} ({data.current.username})</small>
        {!data.identity_matches && <p role="alert">La identidad cambió. Estas indicaciones no se incluyen en el documento del alta. El médico responsable debe revisarlas y guardar una nueva versión antes de imprimir.</p>}
      </article>}
      {user.role === "DOCTOR" && (data.can_write || dirty) && <>
        {warning && <p role="alert">{warning}</p>}
        <OperationalWriteForm path={path} version={data.version} label={data.current ? "Guardar nueva versión de indicaciones" : "Guardar indicaciones de alta"}
          transform={dischargeInstructionPayload}
          conflictNoun="indicaciones de alta" operations={operations} blocked={!data.can_write || loading || !!error}
          showReason={!!data.current || data.status === "CLOSED"} reasonLabel="Motivo de la nueva versión" initialDraft={saved.draft}
          onDirty={() => {}} onDraft={(version, fields, changed) => { setDirty(changed); setWarning(saveSpecimenDraft(user, path, version, fields, changed)); }}
          onConflict={() => void load()} onRejected={exception => { if (exception instanceof ApiError && [403, 409].includes(exception.status)) void load(); }}
          onApplied={(confirmedPath, result, body) => {
            if (!mounted.current) return;
            notifyOperationalConfirmation(confirmedPath, body);
            if (latest.current === episode && (result as Episode).id === episode.id) onUpdated(result as Episode); else void load();
          }}>
          {instructionFields.map(([field, title]) => <label key={field}>{title}<textarea name={field} defaultValue={data.current?.[field] ?? ""} required minLength={3} maxLength={2000} rows={4} /></label>)}
        </OperationalWriteForm>
      </>}
      {data.current && data.identity_matches && ["ACTIVE", "CLOSED"].includes(data.status) && <DischargeInstructionsPrint episode={episode} user={user} operations={operations} />}
      {!!data.history.length && <details><summary>Versiones anteriores y auditoría ({data.history.length})</summary>
        {data.history.map(value => <article key={value.id}><h3>Versión #{value.id}{data.issue?.version_id === value.id ? " · Vinculada al alta" : ""}</h3>
          <p>{value.patient.name} · {value.patient.document || "Sin documento"}</p>
          {instructionFields.map(([field, title]) => <p className="nursing-evolution-text" key={field}><strong>{title}:</strong> {value[field]}</p>)}
          {value.reason && <p>Motivo: {value.reason}</p>}
          <small>{staffingAuditDate(value.created_at)} · {value.author_name} ({value.username}){value.after_discharge ? " · Después del alta" : ""}</small>
        </article>)}
      </details>}
    </>}
  </section>;
}
