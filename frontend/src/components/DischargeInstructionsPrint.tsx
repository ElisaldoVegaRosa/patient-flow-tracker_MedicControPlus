import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal, flushSync } from "react-dom";
import { api, getSessionRevision, getUncertainWrites, isSessionInterruption, WRITE_RESULTS_EVENT } from "../api/client";
import { usePendingOperations } from "../hooks/usePendingOperations";
import type { PendingOperations } from "../hooks/usePendingOperations";
import type { DischargeInstructionsData, Episode, User } from "../types/clinical";
import DischargeInstructionsContent from "./DischargeInstructionsContent";
import "./EpisodeSummaryPrint.css";

type Props = { episode: Episode; user: User; operations?: PendingOperations };
export default function DischargeInstructionsPrint(props: Props) {
  if (!["DOCTOR", "NURSE", "SUPERVISOR"].includes(props.user.role)) return null;
  return <InstructionsPreview key={`${props.user.username}:${props.user.role}:${props.episode.id}`} {...props} />;
}

function InstructionsPreview({ episode, operations: sharedOperations }: Props) {
  const [preview, setPreview] = useState<{ data: DischargeInstructionsData; at: string } | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const request = useRef<AbortController | null>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const ownOperations = usePendingOperations();
  const operations = sharedOperations ?? ownOperations;
  const [uncertain, setUncertain] = useState(() => getUncertainWrites().length > 0);
  const pending = operations.isPending("summary-preview");
  const open = preview !== null;

  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    const changed = () => setUncertain(getUncertainWrites().length > 0);
    window.addEventListener(WRITE_RESULTS_EVENT, changed);
    return () => window.removeEventListener(WRITE_RESULTS_EVENT, changed);
  }, []);
  const latestEpisode = useRef(episode);
  useLayoutEffect(() => { latestEpisode.current = episode; }, [episode]);
  useEffect(() => {
    if (!open) return;
    const root = document.getElementById("root");
    const trigger = opener.current;
    const wasInert = root?.inert ?? false;
    if (root) root.inert = true;
    closeButton.current?.focus();
    const keydown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        request.current?.abort();
        setPreview(null);
      }
      if (event.key === "Tab") {
        const buttons = [...(dialog.current?.querySelectorAll<HTMLButtonElement>("button:not(:disabled)") ?? [])];
        const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
        event.preventDefault();
        buttons[(index + (event.shiftKey ? -1 : 1) + buttons.length) % buttons.length]?.focus();
      }
    };
    document.addEventListener("keydown", keydown);
    return () => {
      if (root) root.inert = wasInert;
      document.removeEventListener("keydown", keydown);
      trigger?.focus();
    };
  }, [open]);

  async function prepare(print: boolean) {
    if (operations.hasPending() || getUncertainWrites().length) return;
    const release = operations.start("summary-preview");
    if (!release) return;
    const controller = new AbortController();
    request.current = controller;
    const revision = getSessionRevision();
    setError(""); setMessage("");
    try {
      const latest = await api<DischargeInstructionsData>(`/episodes/${episode.id}/discharge-instructions`, { signal: controller.signal });
      if (controller.signal.aborted || revision !== getSessionRevision() || episode !== latestEpisode.current) return;
      if (latest.episode_id !== episode.id) throw new Error("El episodio recibido no corresponde al solicitado. Vuelve a abrirlo.");
      if (!latest.current || !latest.identity_matches || !["ACTIVE", "CLOSED"].includes(latest.status)) throw new Error("Revisa las indicaciones y la identidad actuales antes de imprimir.");
      const data = latest;
      const changed = print && preview && JSON.stringify(preview.data) !== JSON.stringify(data);
      flushSync(() => setPreview({ data, at: new Date().toISOString() }));
      if (changed) setMessage("Los datos cambiaron. Revisa las indicaciones actualizadas y vuelve a pulsar Imprimir / guardar PDF.");
      else if (print) window.print();
    } catch (exception) {
      if (!controller.signal.aborted && revision === getSessionRevision()) {
        setPreview(null);
        if (!isSessionInterruption(exception)) setError((exception as Error).message);
      }
    } finally { release(); }
  }

  return <section className="panel" aria-label="Indicaciones imprimibles para el paciente">
    <h3>Documento para el paciente</h3>
    <p>Solo se incluyen las indicaciones guardadas. Imprimir no confirma su entrega al paciente.</p>
    <button ref={opener} type="button" disabled={operations.hasPending() || uncertain} onClick={() => void prepare(false)}>{pending && !open ? "Consultando indicaciones…" : "Preparar indicaciones / PDF"}</button>
    {error && <p role="alert">{error}</p>}
    {preview && createPortal(<div ref={dialog} className="episode-summary-print-root" role="dialog" aria-modal="true" aria-labelledby="discharge-instructions-title">
      <div className="episode-summary-preview">
        <div className="episode-summary-controls">
          <h2 id="discharge-instructions-title">Vista previa de indicaciones · EP-{preview.data.episode_id}</h2>
          <p>Revisa los datos. Para guardar un archivo, elige Guardar como PDF en el diálogo de impresión.</p>
          {message && <p role="status">{message}</p>}
          <button type="button" disabled={operations.hasPending() || uncertain} onClick={() => void prepare(true)}>{pending ? "Comprobando datos…" : "Imprimir / guardar PDF"}</button>{" "}
          <button ref={closeButton} type="button" onClick={() => { request.current?.abort(); setPreview(null); }}>Cerrar vista previa</button>
        </div>
        <DischargeInstructionsContent data={preview.data} consultedAt={preview.at} />
      </div>
    </div>, document.body)}
  </section>;
}
