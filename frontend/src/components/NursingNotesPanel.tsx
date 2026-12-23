import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { api, ApiError, getUncertainWrites, isSessionInterruption, WRITE_RESULTS_EVENT } from "../api/client";
import type { Episode, NursingNote, NursingNotesData, User } from "../types/clinical";
import type { PendingOperations } from "../hooks/usePendingOperations";
import { readSpecimenDraft, saveSpecimenDraft } from "../session/specimenDrafts";
import { notifyOperationalConfirmation, OPERATION_CONFIRMED_EVENT, OPERATION_CONFLICT_EVENT } from "../session/operationalWrites";
import OperationalWriteForm from "./OperationalWriteForm";
import { staffingAuditDate } from "./staffingAuditDate";

type Props = { episode: Episode; user: User; operations: PendingOperations; onUpdated: (episode: Episode) => void; autoLoad: boolean };

export default function NursingNotesPanel(props: Props) {
  if (!["DOCTOR", "NURSE", "SUPERVISOR"].includes(props.user.role)) return null;
  return <Panel key={`${props.user.username}:${props.user.role}:${props.episode.id}`} {...props} />;
}

function Panel({ episode, user, operations, onUpdated, autoLoad }: Props) {
  const [data, setData] = useState<NursingNotesData | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [dirty, setDirty] = useState<Record<string, boolean>>({});
  const [retained, setRetained] = useState<NursingNote[]>([]);
  const [uncertain, setUncertain] = useState(() => getUncertainWrites().length > 0);
  const latest = useRef(episode);
  const dataRef = useRef(data);
  const draftRef = useRef(dirty);
  const retainedRef = useRef(retained);
  const fetchedFor = useRef<Episode | null>(null);
  const generation = useRef(0);
  const visited = useRef(false);
  const mounted = useRef(true);
  useLayoutEffect(() => { latest.current = episode; dataRef.current = data; draftRef.current = dirty; retainedRef.current = retained; }, [episode, data, dirty, retained]);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  const load = useCallback(async (offset = 0) => {
    const request = ++generation.current;
    const target = latest.current;
    setLoading(true);
    try {
      const value = await api<NursingNotesData>(`/episodes/${target.id}/nursing-notes?limit=20&offset=${offset}`);
      if (mounted.current && request === generation.current && target === latest.current) {
        const previous = [...(dataRef.current?.items ?? []), ...retainedRef.current];
        setRetained(previous.filter((note, index) => draftRef.current[`/nursing-notes/${note.id}`] &&
          !value.items.some(item => item.id === note.id) && previous.findIndex(item => item.id === note.id) === index));
        setData(value); setError("");
      }
    } catch (exception) {
      if (mounted.current && request === generation.current && target === latest.current && !isSessionInterruption(exception)) setError("No se pudo actualizar la evolución de enfermería. Tus campos se conservan; consulta los datos actuales antes de guardar.");
    } finally {
      if (mounted.current && request === generation.current) setLoading(false);
    }
  }, []);
  useEffect(() => {
    if ((!autoLoad && !visited.current) || fetchedFor.current === episode) return;
    visited.current = true; fetchedFor.current = episode;
    void load(dataRef.current?.offset ?? 0);
  }, [autoLoad, episode, load]);
  useEffect(() => {
    const result = (event: Event) => {
      const detail = (event as CustomEvent<{ path: string } | string>).detail;
      const path = typeof detail === "string" ? detail : detail.path;
      if (path === `/episodes/${episode.id}/nursing-notes` || dataRef.current?.items.some(note => path === `/nursing-notes/${note.id}`)) void load(dataRef.current?.offset ?? 0);
    };
    const writes = () => setUncertain(getUncertainWrites().length > 0);
    window.addEventListener(OPERATION_CONFIRMED_EVENT, result);
    window.addEventListener(OPERATION_CONFLICT_EVENT, result);
    window.addEventListener(WRITE_RESULTS_EVENT, writes);
    return () => {
      window.removeEventListener(OPERATION_CONFIRMED_EVENT, result);
      window.removeEventListener(OPERATION_CONFLICT_EVENT, result);
      window.removeEventListener(WRITE_RESULTS_EVENT, writes);
    };
  }, [episode.id, load]);
  const drafts = Object.values(dirty).some(Boolean);
  const pinned = retained.filter(note => dirty[`/nursing-notes/${note.id}`] && !data?.items.some(item => item.id === note.id));
  const onDirty = useCallback((path: string, value: boolean) => setDirty(previous => previous[path] === value ? previous : { ...previous, [path]: value }), []);
  const page = (offset: number) => {
    if (drafts || operations.hasPending() || getUncertainWrites().length || loading) return;
    void load(offset);
  };
  return <section className="panel" aria-label="Notas de evolución de enfermería">
    <h2>Evolución de enfermería</h2>
    <button type="button" disabled={loading || operations.hasPending()} onClick={() => void load(data?.offset ?? 0)}>Actualizar evoluciones</button>
    {loading && <p role="status">Consultando evoluciones…</p>}
    {error && <p role="alert">{error}</p>}
    {data && <>
      <p>Enfermería responsable: {data.owner.display_name || data.owner.username || "Sin responsable confirmado"}.</p>
      <p>{data.total} {data.total === 1 ? "nota registrada" : "notas registradas"}.</p>
      {user.role === "NURSE" && !data.can_create && episode.status === "ACTIVE" && <p>El registro corresponde a enfermería responsable confirmada. Acepta el relevo antes de sustituirla.</p>}
      {user.role === "NURSE" && <NoteForm {...{ episode, user, operations, onUpdated, data, onDirty }} blocked={loading || !!error} refresh={() => void load(data.offset)} />}
      {!data.items.length && <p>No hay evoluciones de enfermería registradas en este episodio.</p>}
      {[...data.items, ...pinned].map(note => <article className="nursing-evolution" key={note.id}>
        <h3>Evolución #{note.id}</h3>
        <p className="nursing-evolution-text">{note.current_note}</p>
        <small>{staffingAuditDate(note.created_at)} · {note.username}</small>
        {note.changes.length > 0 && <details><summary>Original y rectificaciones ({note.changes.length})</summary>
          <p className="nursing-evolution-text">Original: {note.note}</p>
          {note.changes.map(change => <article key={change.id}>
            <p>Motivo: {change.reason}</p><p className="nursing-evolution-text">Anterior: {change.old_value}</p><p className="nursing-evolution-text">Nuevo: {change.new_value}</p>
            <small>{staffingAuditDate(change.created_at)} · {change.username}</small>
          </article>)}
        </details>}
        {pinned.some(item => item.id === note.id) && <p role="status">Esta nota ya no aparece en la página actual. Tus campos se conservan; copia o descarta el borrador antes de cambiar de página.</p>}
        {user.role === "NURSE" && <NoteForm key={`note:${note.id}`} {...{ episode, user, operations, onUpdated, data, note, onDirty }} blocked={loading || !!error || pinned.some(item => item.id === note.id)} refresh={() => void load(data.offset)} />}
      </article>)}
      {data.total > data.limit && <nav aria-label="Páginas de evoluciones">
        {drafts && <p>Conserva o descarta los campos antes de cambiar de página.</p>}
        <button type="button" disabled={drafts || uncertain || loading || operations.hasPending() || data.offset === 0} onClick={() => page(Math.max(0, data.offset - data.limit))}>Página anterior de evoluciones</button>
        <button type="button" disabled={drafts || uncertain || loading || operations.hasPending() || data.offset + data.limit >= data.total} onClick={() => page(data.offset + data.limit)}>Página siguiente de evoluciones</button>
      </nav>}
    </>}
  </section>;
}

function NoteForm({ episode, user, operations, onUpdated, data, note, blocked, refresh, onDirty }: Omit<Props, "autoLoad"> & {
  data: NursingNotesData; note?: NursingNote; blocked: boolean; refresh: () => void; onDirty: (path: string, dirty: boolean) => void;
}) {
  const path = note ? `/nursing-notes/${note.id}` : `/episodes/${episode.id}/nursing-notes`;
  const [saved] = useState(() => readSpecimenDraft(user, path));
  const [dirty, setDirty] = useState(Boolean(saved.draft));
  const [warning, setWarning] = useState(saved.warning.replace("de laboratorio", "de evolución de enfermería"));
  const latest = useRef(episode);
  const mounted = useRef(true);
  useLayoutEffect(() => { latest.current = episode; }, [episode]);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  const allowed = (note ? note.can_rectify : data.can_create) && episode.status === "ACTIVE";
  if (!allowed && !dirty) return null;
  const label = note ? "Guardar rectificación de evolución" : "Guardar evolución de enfermería";
  const form = <>
    {warning && <p role="alert">{warning}</p>}
    <OperationalWriteForm path={path} method={note ? "PATCH" : "POST"} version={note?.version ?? data.version}
      label={label} reasonLabel="Motivo de la rectificación" showReason={!!note} conflictNoun="evolución de enfermería" operations={operations}
      blocked={blocked || !allowed} initialDraft={saved.draft} onDirty={() => {}} onDraft={(version, fields, changed) => {
        setDirty(changed); onDirty(path, changed); setWarning(saveSpecimenDraft(user, path, version, fields, changed));
      }} onConflict={refresh} onRejected={error => { if (error instanceof ApiError && [403, 409].includes(error.status)) refresh(); }}
      onApplied={(confirmedPath, result, body) => {
        if (!mounted.current) return;
        notifyOperationalConfirmation(confirmedPath, body);
        if (latest.current === episode && (result as Episode).id === episode.id) onUpdated(result as Episode); else refresh();
      }}>
      <label>{note ? "Nota de evolución rectificada" : "Nota de evolución"}<textarea name={note ? "value" : "note"} defaultValue={note?.current_note ?? ""} required minLength={3} maxLength={2000} rows={4} /></label>
    </OperationalWriteForm>
  </>;
  return note ? <details><summary>Rectificar mi nota de evolución</summary>{form}</details> : <section><h3>Registrar evolución de enfermería</h3>{form}</section>;
}
