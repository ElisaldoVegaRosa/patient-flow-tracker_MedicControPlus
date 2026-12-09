import { useEffect, useRef, useState } from "react";
import { createPortal, flushSync } from "react-dom";
import { api, getSessionRevision, isSessionInterruption } from "../api/client";
import { usePendingOperations } from "../hooks/usePendingOperations";
import type { Episode, User } from "../types/clinical";
import EpisodeSummaryContent from "./EpisodeSummaryContent";
import { episodeSummaryData } from "../presentation/episodeSummary";
import "./EpisodeSummaryPrint.css";

export default function EpisodeSummaryPrint(props: { episode: Episode; user: User }) {
  if (!["DOCTOR", "NURSE", "SUPERVISOR"].includes(props.user.role)) return null;
  return <SummaryPreview key={`${props.user.username}:${props.user.role}:${props.episode.id}`} {...props} />;
}

function SummaryPreview({ episode }: { episode: Episode; user: User }) {
  const [preview, setPreview] = useState<{ data: ReturnType<typeof episodeSummaryData>; at: string } | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const request = useRef<AbortController | null>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const operations = usePendingOperations();
  const pending = operations.isPending("summary-preview");
  const open = preview !== null;

  useEffect(() => () => request.current?.abort(), []);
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
    const release = operations.start("summary-preview");
    if (!release) return;
    const controller = new AbortController();
    request.current = controller;
    const revision = getSessionRevision();
    setError(""); setMessage("");
    try {
      const latest = await api<Episode>(`/episodes/${episode.id}`, { signal: controller.signal });
      if (controller.signal.aborted || revision !== getSessionRevision()) return;
      if (latest.id !== episode.id) throw new Error("El episodio recibido no corresponde al solicitado. Vuelve a abrirlo.");
      const data = episodeSummaryData(latest);
      const changed = print && preview && JSON.stringify(preview.data) !== JSON.stringify(data);
      flushSync(() => setPreview({ data, at: new Date().toISOString() }));
      if (changed) setMessage("Los datos cambiaron. Revisa el resumen actualizado y vuelve a pulsar Imprimir / guardar PDF.");
      else if (print) window.print();
    } catch (exception) {
      if (!controller.signal.aborted && revision === getSessionRevision()) {
        setPreview(null);
        if (!isSessionInterruption(exception)) setError((exception as Error).message);
      }
    } finally { release(); }
  }

  return <section className="panel" aria-label="Resumen imprimible del episodio">
    <h2>Resumen del episodio</h2>
    <p>Consulta la atención registrada y sus pendientes. Los campos sin guardar no se incluyen.</p>
    <button ref={opener} type="button" disabled={pending} onClick={() => void prepare(false)}>{pending && !open ? "Consultando resumen…" : "Preparar resumen / PDF"}</button>
    {error && <p role="alert">{error}</p>}
    {preview && createPortal(<div ref={dialog} className="episode-summary-print-root" role="dialog" aria-modal="true" aria-labelledby="episode-summary-title">
      <div className="episode-summary-preview">
        <div className="episode-summary-controls">
          <h2 id="episode-summary-title">Vista previa del resumen · EP-{preview.data.id}</h2>
          <p>Revisa los datos. Para guardar un archivo, elige Guardar como PDF en el diálogo de impresión.</p>
          {message && <p role="status">{message}</p>}
          <button type="button" disabled={pending} onClick={() => void prepare(true)}>{pending ? "Comprobando datos…" : "Imprimir / guardar PDF"}</button>{" "}
          <button ref={closeButton} type="button" onClick={() => { request.current?.abort(); setPreview(null); }}>Cerrar vista previa</button>
        </div>
        <EpisodeSummaryContent data={preview.data} consultedAt={preview.at} />
      </div>
    </div>, document.body)}
  </section>;
}
