import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { api, ApiError, IdentityReviewError, isSessionInterruption } from "../api/client";
import type { PendingOperations } from "../hooks/usePendingOperations";
import type { Episode, IdentityReview, User } from "../types/clinical";
import { readSpecimenDraft, saveSpecimenDraft } from "../session/specimenDrafts";
import { notifyOperationalConfirmation } from "../session/operationalWrites";
import IdentityComparison from "./IdentityComparison";
import { identityPayload } from "./identityReviewPayload";
import OperationalWriteForm from "./OperationalWriteForm";

type Props = { episode: Episode; user: User; operations: PendingOperations; onUpdated: (episode: Episode) => void };
export default function IdentityCorrectionForm(props: Props) {
  if (props.user.role !== "ADMISSION") return null;
  return <Correction key={`${props.user.username}:${props.user.role}:${props.episode.id}`} {...props} />;
}
function Correction({ episode, user, operations, onUpdated }: Props) {
  const path = `/episodes/${episode.id}/identity-correction`;
  const [saved] = useState(() => readSpecimenDraft(user, path));
  const [dirty, setDirty] = useState(Boolean(saved.draft));
  const [warning, setWarning] = useState(saved.warning.replace("de laboratorio", "de identidad"));
  const [refreshError, setRefreshError] = useState("");
  const [review, setReview] = useState<IdentityReview | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const mounted = useRef(true);
  const latest = useRef(episode);
  useLayoutEffect(() => { latest.current = episode; }, [episode]);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  const eligible = ["REGISTERED", "VERIFIED"].includes(episode.identity_status ?? "");
  async function refresh() {
    const target = latest.current;
    try {
      const value = await api<Episode>(`/episodes/${episode.id}`);
      if (mounted.current && latest.current === target && value.id === episode.id) { setRefreshError(""); onUpdated(value); }
    } catch (error) {
      if (mounted.current && latest.current === target && !isSessionInterruption(error)) setRefreshError("No se pudieron consultar los datos actuales. Consulta la identidad antes de guardar.");
    }
  }
  if (!eligible && !dirty) return null;
  return <details><summary>Rectificar datos de identidad</summary>
    <p>Corrige datos de la misma persona. La ficha se actualizará al consultar todos sus episodios; se conservarán los valores anteriores, la fuente y el motivo. No cambia el estado de verificación ni se fusionan fichas.</p>
    {warning && <p role="alert">{warning}</p>}
    {refreshError && <p role="alert">{refreshError}</p>}
    {confirmed && <p role="status">Rectificación de identidad guardada.</p>}
    <button type="button" disabled={operations.hasPending()} onClick={() => void refresh()}>Consultar identidad actual</button>
    <OperationalWriteForm path={path} method="PATCH" transform={identityPayload} version={episode.identity_version} operations={operations}
      blocked={!eligible || !episode.identity_version || !!refreshError} conflictNoun="identidad"
      label="Guardar rectificación de identidad" reasonLabel="Motivo de la rectificación" initialDraft={saved.draft} onDirty={() => {}}
      onDraft={(baseline, fields, changed) => { setDirty(changed); setWarning(saveSpecimenDraft(user, path, baseline, fields, changed)); if (changed) setConfirmed(false); }}
      onConflict={() => { void refresh(); }} onRejected={error => { if (error instanceof IdentityReviewError) { setReview(error.review); return; } if (error instanceof ApiError && [403,409].includes(error.status)) void refresh(); }}
      onApplied={(confirmedPath, result, body) => {
        if (!mounted.current) return;
        notifyOperationalConfirmation(confirmedPath, body); setConfirmed(true); setReview(null);
        if (latest.current === episode && (result as Episode).id === episode.id) onUpdated(result as Episode); else void refresh();
      }}>
      <label>Nombre corregido<input name="name" required maxLength={200} defaultValue={episode.name} /></label>
      <label>Nacimiento corregido<input name="birth_date" type="date" required defaultValue={episode.birth_date ?? ""} /></label>
      <label>Documento corregido<input name="document" required maxLength={100} defaultValue={episode.document ?? ""} /></label>
      <label>Fuente de comprobación<textarea name="verification_source" required minLength={3} maxLength={2000} /></label>
      {review && <IdentityComparison key={review.review_version} review={review} inline />}
    </OperationalWriteForm>
  </details>;
}
