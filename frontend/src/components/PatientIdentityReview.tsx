import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { api, IdentityReviewError, isSessionInterruption } from "../api/client";
import type { Episode, IdentityReview, User } from "../types/clinical";
import type { PendingOperations } from "../hooks/usePendingOperations";
import { notifyOperationalConfirmation } from "../session/operationalWrites";
import { OPERATION_CONFIRMED_EVENT } from "../session/operationalWrites";
import { readSpecimenDraft, saveSpecimenDraft } from "../session/specimenDrafts";
import OperationalWriteForm from "./OperationalWriteForm";
import IdentityComparison from "./IdentityComparison";
import { reviewPayload } from "./identityReviewPayload";
import { staffingAuditDate } from "./staffingAuditDate";

export default function PatientIdentityReview({ episode, user, operations, onUpdated }: {
  episode: Episode; user: User; operations: PendingOperations; onUpdated: (episode: Episode) => void;
}) {
  const path = `/episodes/${episode.id}/identity-review`;
  const [review, setReview] = useState<IdentityReview | null>(null);
  const [previousReview, setPreviousReview] = useState<IdentityReview | null>(null);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [saved] = useState(() => readSpecimenDraft(user, path));
  const [warning, setWarning] = useState(saved.warning.replace("de laboratorio", "del cotejo"));
  const generation = useRef(0);
  const mounted = useRef(true);
  const latestVersion = useRef(episode.identity_version);
  useLayoutEffect(() => { latestVersion.current = episode.identity_version; }, [episode.identity_version]);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  useEffect(() => {
    const confirmed = (event: Event) => {
      if ((event as CustomEvent<{ path: string }>).detail.path === path) { setConfirmed(true); void refresh(); }
    };
    window.addEventListener(OPERATION_CONFIRMED_EVENT, confirmed);
    return () => window.removeEventListener(OPERATION_CONFIRMED_EVENT, confirmed);
    // Only mounted review screens receive confirmation events; refresh protects late reads.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);
  if (!["ADMISSION", "SUPERVISOR"].includes(user.role)) return null;
  async function refresh() {
    const current = ++generation.current;
    const version = latestVersion.current;
    setLoading(true); setError("");
    try {
      const result = await api<IdentityReview>(path);
      if (mounted.current && generation.current === current && latestVersion.current === version) {
        setReview(result);
        if (result.candidates.some(item => !item.resolved)) setPreviousReview(result);
        if (result.identity_version !== version) {
          const value = await api<Episode>(`/episodes/${episode.id}`);
          if (mounted.current && generation.current === current && latestVersion.current === version && value.id === episode.id) onUpdated(value);
        }
      }
    } catch (exception) {
      if (mounted.current && generation.current === current && !isSessionInterruption(exception)) setError((exception as Error).message);
    } finally { if (mounted.current && generation.current === current) setLoading(false); }
  }
  const pending = review?.candidates.filter(item => !item.resolved) ?? [];
  const formReview = pending.length ? review : previousReview;
  return <details><summary>Coincidencias entre fichas e historial del cotejo</summary>
    <p>Admisión/archivo coteja las identidades y conserva ambas fichas separadas. Una decisión deja de estar vigente si cambia cualquiera de las identidades.</p>
    <button type="button" disabled={loading || operations.hasPending()} onClick={() => void refresh()}>{loading ? "Consultando coincidencias…" : "Consultar coincidencias actuales"}</button>
    {error && <p role="alert">{error}</p>}
    {warning && <p role="alert">{warning}</p>}
    {confirmed && <p role="status">Cotejo guardado: personas distintas. Las fichas se conservan separadas.</p>}
    {review && <>
      {review.identity_version !== episode.identity_version && <p role="alert">La identidad cambió. Consulta de nuevo las fichas antes de confirmar.</p>}
      {!pending.length && <p>No hay coincidencias pendientes de cotejo con los datos actuales.</p>}
      {(!!pending.length || dirty) && formReview && (user.role === "ADMISSION" && episode.identity_status !== "PROVISIONAL" ?
        <OperationalWriteForm path={path} version={episode.identity_version} operations={operations}
          blocked={loading || !pending.length || review.identity_version !== episode.identity_version || pending.some(item => !item.can_confirm_distinct)}
          transform={reviewPayload} conflictNoun="identidad" label="Confirmar personas distintas" reasonLabel="Motivo para distinguir las fichas"
          initialDraft={saved.draft} onDraft={(baseline, fields, dirty) => {
            setDirty(dirty);
            setWarning(saveSpecimenDraft(user, path, baseline, fields, dirty));
          }}
          onDirty={() => {}} onConflict={() => { void refresh(); }}
          onRejected={exception => { if (exception instanceof IdentityReviewError) setReview(exception.review); }}
          onApplied={(confirmedPath, _result, body) => {
            if (!mounted.current) return;
            notifyOperationalConfirmation(confirmedPath, body);
            const version = latestVersion.current;
            void api<Episode>(`/episodes/${episode.id}`).then(value => {
              if (mounted.current && latestVersion.current === version && value.id === episode.id) onUpdated(value);
            }).catch(exception => { if (mounted.current && !isSessionInterruption(exception)) setError((exception as Error).message); });
          }}>
          <IdentityComparison key={formReview.review_version} review={formReview} />
          <label>Fuente del cotejo de ambas identidades<textarea name="verification_source" required minLength={3} maxLength={2000} /></label>
        </OperationalWriteForm> : <>
          <ul>{pending.map(person => <li key={person.id}>{person.name} · {person.document ?? "Sin documento"} · {person.birth_date ?? "Nacimiento sin registrar"}</li>)}</ul>
          <p>{episode.identity_status === "PROVISIONAL" ? "Completa los datos y el cotejo en Confirmar identidad verificada." : "Solo Admisión/archivo puede confirmar el cotejo."}</p>
        </>)}
      {!!review.history?.length && <section aria-label="Historial del cotejo"><h3>Historial del cotejo</h3>
        {review.history.map(item => <article key={item.id}>
          <p><strong>Personas distintas · {item.current ? "Vigente" : "Requiere nuevo cotejo: cambiaron los datos"}</strong></p>
          {item.identities.map(person => <p key={person.patient_id}>{person.name} · {person.document ?? "Sin documento"} · {person.birth_date ?? "Nacimiento sin registrar"}</p>)}
          <p>Motivo: {item.reason}</p><p>Fuente: {item.verification_source}</p>
          <p>{item.username} · {staffingAuditDate(item.created_at)} · EP-{item.episode_id}</p>
        </article>)}
      </section>}
    </>}
  </details>;
}
