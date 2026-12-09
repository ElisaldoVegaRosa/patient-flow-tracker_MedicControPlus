import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { Episode, LaboratoryAnalysisDetail, User } from "../types/clinical";
import EpisodeSummaryPrint from "./EpisodeSummaryPrint";

const mocks = vi.hoisted(() => ({ api: vi.fn(), revision: 0, interrupted: false }));
vi.mock("../api/client", () => ({ api: mocks.api, getSessionRevision: () => mocks.revision, isSessionInterruption: () => mocks.interrupted }));
const user = { username: "medico.demo", role: "DOCTOR" } as User;
const episode: Episode = {
  id: 22, name: "Paciente ficticio", birth_date: "1990-01-15", document: null,
  qr_token: "PRIVATE-QR-DO-NOT-PRINT", identity_status: "PROVISIONAL", status: "ACTIVE", priority: 3,
  location: "Observación", consultation_reason: "Consulta ficticia", started_at: "2026-12-09T01:00:00Z",
  vitals: [], tasks: [], alerts: [], events: [],
};
const analysis: LaboratoryAnalysisDetail = {
  id: 1, title: "Hemograma ficticio", version: "internal-version", cancelled_at: null, cancellation_reason: null,
  medical_owner: null, required_specimens: [], has_published_result: true, needs_medical_review: true,
  satisfies_current_samples: true, current_version: { id: 1, sequence: 2, action: "CORRECT", result: "Resultado vigente ficticio",
    published_at: "2026-12-09T02:00:00Z", review: null }, versions: [],
};
beforeEach(() => {
  mocks.api.mockReset().mockResolvedValue(episode); mocks.revision = 0; mocks.interrupted = false;
  vi.spyOn(window, "print").mockImplementation(() => {});
});
afterEach(() => vi.restoreAllMocks());
async function open() {
  fireEvent.click(screen.getByRole("button", { name: "Preparar resumen / PDF" }));
  const dialog = await screen.findByRole("dialog");
  await waitFor(() => expect(within(dialog).getByRole("button", { name: "Imprimir / guardar PDF" })).toBeEnabled());
  return dialog;
}
const print = () => fireEvent.click(screen.getByRole("button", { name: "Imprimir / guardar PDF" }));

it.each(["DOCTOR", "NURSE", "SUPERVISOR"])("ofrece resumen al perfil clínico %s sin escribir", async role => {
  render(<EpisodeSummaryPrint episode={episode} user={{ ...user, role }} />);
  const dialog = await open();
  expect(mocks.api).toHaveBeenCalledExactlyOnceWith("/episodes/22", { signal: expect.any(AbortSignal) });
  expect(within(dialog).getByText(episode.name)).toBeInTheDocument();
  expect(within(dialog).getByText(/resumen es parcial y no constituye un alta/)).toBeInTheDocument();
  expect(within(dialog).getByText(/Identidad provisional/)).toBeInTheDocument();
  expect(within(dialog).getByText(/Nacimiento: 15\/01\/1990/)).toBeInTheDocument();
  expect(within(dialog).getByText(/08\/12\/2026, 09:00 p/)).toBeInTheDocument();
  expect(dialog).not.toHaveTextContent(episode.qr_token);
  expect(window.print).not.toHaveBeenCalled();
});
it.each(["RECEPTION", "LAB", "ADMISSION", "ACCOUNT_ADMIN"])("no ofrece exportación al perfil %s", role => {
  render(<EpisodeSummaryPrint episode={episode} user={{ ...user, role }} />);
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
  expect(mocks.api).not.toHaveBeenCalled();
});
it.each(["CLOSED", "ANNULLED"])("consulta episodios %s sin presentarlos como activos", async status => {
  mocks.api.mockResolvedValue({ ...episode, status, closed_at: "2026-12-09T03:00:00Z" });
  render(<EpisodeSummaryPrint episode={episode} user={user} />);
  const dialog = await open();
  expect(within(dialog).getByText(/Estado:/)).toHaveTextContent(status === "CLOSED" ? "Cerrado" : "Anulado");
  expect(dialog).not.toHaveTextContent("Episodio en curso");
  expect(dialog).toHaveTextContent("Cierre:");
});
it("usa notas vigentes, marca correcciones y omite textos anulados y originales", async () => {
  mocks.api.mockResolvedValue({ ...episode, events: [
    { id: 1, episode_id: 22, type: "MEDICAL_EVALUATION", note: "ORIGINAL-OCULTO", current_note: "Nota corregida ficticia", username: "autor.original", created_at: episode.started_at },
    { id: 2, episode_id: 22, type: "DISCHARGE", note: "ALTA-ANULADA-OCULTA", annulled: true, username: "autor.alta", created_at: episode.started_at },
  ] });
  render(<EpisodeSummaryPrint episode={episode} user={user} />);
  const dialog = await open();
  expect(dialog).toHaveTextContent("Nota corregida ficticia");
  expect(dialog).toHaveTextContent("Texto corregido");
  expect(dialog).toHaveTextContent("Nota anulada");
  expect(dialog).not.toHaveTextContent("ORIGINAL-OCULTO");
  expect(dialog).not.toHaveTextContent("ALTA-ANULADA-OCULTA");
});
it("distingue órdenes pendientes, canceladas y realizadas con su autor original", async () => {
  mocks.api.mockResolvedValue({ ...episode, tasks: [
    { id: 1, episode_id: 22, title: "Orden pendiente ficticia", service: "NURSING", status: "PENDING", result: null, due_at: episode.started_at },
    { id: 2, episode_id: 22, title: "Orden cancelada ficticia", service: "MEDICAL", status: "CANCELLED", result: "NO-REALIZADO" },
    { id: 3, episode_id: 22, title: "Orden realizada ficticia", service: "NURSING", status: "COMPLETED", result: "Nota rectificada ficticia",
      completion: { completed_by: "enfermeria.autora", completed_at: episode.started_at } },
  ] });
  render(<EpisodeSummaryPrint episode={episode} user={user} />);
  const dialog = await open();
  expect(dialog).toHaveTextContent("Pendiente"); expect(dialog).toHaveTextContent("Cancelada");
  expect(dialog).toHaveTextContent("Completada"); expect(dialog).toHaveTextContent("enfermeria.autora");
  expect(dialog).not.toHaveTextContent("NO-REALIZADO");
});
it("incluye laboratorio parcial sin duplicar la orden ni presentar resultados antiguos como vigentes", async () => {
  mocks.api.mockResolvedValue({ ...episode,
    tasks: [{ id: 8, episode_id: 22, title: "Orden LAB ficticia", service: "LAB", status: "PENDING", result: null }],
    laboratory: { orders: [{ task_id: 8, task_status: "PENDING", specimens: [], results: [analysis,
      { ...analysis, id: 2, title: "Orina ficticia", satisfies_current_samples: false, current_version: { ...analysis.current_version!, result: "RESULTADO-ANTIGUO-OCULTO" } },
      { ...analysis, id: 3, title: "Analítica anulada", has_published_result: false, current_version: { ...analysis.current_version!, action: "ANNUL", result: "RESULTADO-ANULADO-OCULTO" } },
      { ...analysis, id: 4, title: "Analítica cancelada", cancelled_at: episode.started_at, cancellation_reason: "Motivo ficticio" },
    ] }] },
    lab_followups: [{ id: 1, current_cycle: true, review_due_at: episode.started_at, communication_plan: "Llamada ficticia", pending_results: 2, pending_reviews: 1,
      owner: { username: "medico.seguimiento", display_name: "Médico de seguimiento" } },
      { id: 2, current_cycle: false, communication_plan: "PLAN-ANTIGUO-OCULTO" }],
  });
  render(<EpisodeSummaryPrint episode={episode} user={user} />);
  const dialog = await open();
  expect(within(dialog).getAllByText(/Orden #8/)).toHaveLength(1);
  expect(dialog).toHaveTextContent("Resultado vigente ficticio");
  expect(dialog).toHaveTextContent("Revisión médica: Pendiente");
  expect(dialog).toHaveTextContent("sin vigencia para las muestras actuales");
  expect(dialog).toHaveTextContent("Resultado anulado");
  expect(dialog).toHaveTextContent("Motivo ficticio");
  expect(dialog).toHaveTextContent("Llamada ficticia");
  expect(dialog).not.toHaveTextContent("RESULTADO-ANTIGUO-OCULTO");
  expect(dialog).not.toHaveTextContent("RESULTADO-ANULADO-OCULTO");
  expect(dialog).not.toHaveTextContent("PLAN-ANTIGUO-OCULTO");
});
it("mantiene la autoría de reevaluación y el motivo de cancelación sin atribuirlos al responsable actual", async () => {
  mocks.api.mockResolvedValue({ ...episode, tasks: [
    { id: 10, episode_id: 22, reevaluation_group_id: 1, title: "Reevaluación ficticia", service: "NURSING", status: "COMPLETED", result: "Nota ficticia de reevaluación" },
    { id: 11, episode_id: 22, title: "Orden ficticia cancelada", service: "MEDICAL", status: "CANCELLED", result: null },
  ], reevaluation_changes: [{ task_id: 10, action: "COMPLETE", actor: "enfermeria.autora.original", created_at: episode.started_at }],
  record_changes: [{ target_type: "TASK", target_id: 11, action: "CANCEL_GENERAL_TASK", reason: "Motivo ficticio de cancelación" }] });
  render(<EpisodeSummaryPrint episode={episode} user={user} />);
  const dialog = await open();
  expect(dialog).toHaveTextContent("Reevaluación #10");
  expect(dialog).toHaveTextContent("enfermeria.autora.original");
  expect(dialog).toHaveTextContent("Motivo ficticio de cancelación");
});
it("consulta nuevamente antes de imprimir y no usa una respuesta desactualizada", async () => {
  render(<EpisodeSummaryPrint episode={episode} user={user} />);
  await open();
  mocks.api.mockResolvedValue({ ...episode, status: "CLOSED", events: [{ id: 4, episode_id: 22, type: "DISCHARGE", note: "Alta recién guardada", username: user.username, created_at: episode.started_at }] });
  print();
  expect(await screen.findByRole("status")).toHaveTextContent("Los datos cambiaron");
  expect(screen.getByRole("dialog")).toHaveTextContent("Alta recién guardada");
  expect(window.print).not.toHaveBeenCalled();
  await waitFor(() => expect(screen.getByRole("button", { name: "Imprimir / guardar PDF" })).toBeEnabled());
  print();
  await waitFor(() => expect(window.print).toHaveBeenCalledTimes(1));
  expect(mocks.api).toHaveBeenCalledTimes(3);
});
it("ignora cambios internos no impresos al comparar versiones", async () => {
  render(<EpisodeSummaryPrint episode={episode} user={user} />);
  await open();
  mocks.api.mockResolvedValue({ ...episode, clinical_version: "otra-version" }); print();
  await waitFor(() => expect(window.print).toHaveBeenCalledTimes(1));
});
it.each(["Sin conexión", "Acceso denegado"])("retira vista anterior y no imprime al fallar con %s", async error => {
  render(<EpisodeSummaryPrint episode={episode} user={user} />);
  await open(); mocks.api.mockRejectedValue(new Error(error)); print();
  expect(await screen.findByRole("alert")).toHaveTextContent(error);
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(window.print).not.toHaveBeenCalled();
});
it("no muestra otro episodio ni dispara impresión si la respuesta es incoherente", async () => {
  mocks.api.mockResolvedValue({ ...episode, id: 99 });
  render(<EpisodeSummaryPrint episode={episode} user={user} />);
  fireEvent.click(screen.getByRole("button"));
  expect(await screen.findByRole("alert")).toHaveTextContent("no corresponde");
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});
it.each(["sesión", "episodio", "perfil", "cerrar"])("descarta respuesta tardía tras cambiar %s", async change => {
  const view = render(<EpisodeSummaryPrint episode={episode} user={user} />);
  await open();
  let resolve!: (value: Episode) => void;
  mocks.api.mockImplementation(() => new Promise<Episode>(done => { resolve = done; })); print();
  if (change === "sesión") mocks.revision++;
  else if (change === "episodio") view.rerender(<EpisodeSummaryPrint episode={{ ...episode, id: 23 }} user={user} />);
  else if (change === "perfil") view.rerender(<EpisodeSummaryPrint episode={episode} user={{ ...user, role: "RECEPTION" }} />);
  else fireEvent.click(screen.getByRole("button", { name: "Cerrar vista previa" }));
  await act(async () => resolve(episode));
  expect(window.print).not.toHaveBeenCalled();
  if (change !== "sesión") expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});
it("bloquea doble clic, cierra con Escape y devuelve el foco", async () => {
  render(<EpisodeSummaryPrint episode={episode} user={user} />);
  const trigger = screen.getByRole("button"); fireEvent.click(trigger); fireEvent.click(trigger);
  await screen.findByRole("dialog");
  expect(mocks.api).toHaveBeenCalledTimes(1);
  fireEvent.keyDown(document, { key: "Escape" });
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(trigger).toHaveFocus(); expect(window.print).not.toHaveBeenCalled();
});
