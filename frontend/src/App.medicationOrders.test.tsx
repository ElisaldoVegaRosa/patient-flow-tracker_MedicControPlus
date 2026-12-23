import { enterEpisodeSection } from "./test/episodeNavigation";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import App from "./App";
import { medicationEpisode } from "./test/medicationFixtures";
vi.mock("./components/EpisodePresence", () => ({ default: () => null }));
const response = (data: unknown, status = 200) => ({ ok: status < 400, status, json: async () => data }) as Response;
afterEach(() => vi.unstubAllGlobals());

it.each([
  { operation: "administer", action: "Consultar resultado", later: false },
  { operation: "administer", action: "Reintentar operación original", later: true },
  { operation: "not-administered", action: "Consultar resultado", later: true },
  { operation: "not-administered", action: "Reintentar operación original", later: false },
])("resuelve $operation con $action y conserva edición posterior=$later", async ({ operation, action, later }) => {
  localStorage.setItem("token", "ficticio");
  const episode = medicationEpisode(); const updated = medicationEpisode();
  const dose = updated.medication_orders!.orders[0].doses[0];
  Object.assign(dose, { state: operation === "administer" ? "ADMINISTERED" : "REVIEW_REQUIRED", task_status: operation === "administer" ? "COMPLETED" : "PENDING",
    note: "Nota ficticia original", actual_at: "2026-12-22T14:30:00Z", recorded_at: "2026-12-22T14:31:00Z", recorded_by: "enfermeria", version: '"dose-1"' });
  updated.medication_orders!.pending = operation === "administer" ? 0 : 1;
  updated.medication_orders!.review_required = operation === "administer" ? 0 : 1;
  updated.medication_orders!.version = '"medication-1"';
  let saved = false; let attempts = 0;
  const path = `/medication-doses/90/${operation}`;
  const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(String(input)).pathname;
    if (url === "/auth/me") return response({ username: "enfermeria", role: "NURSE" });
    if (url === "/dashboard") return response({ active: 1, open_alerts: 0, patients: [{ ...episode, open_alert_count: 0, pending_task_count: 1 }], requested_by: "enfermeria" });
    if (url === "/episodes/42") return response(saved ? updated : episode);
    if (url === path) { if (++attempts === 1) throw new TypeError("Failed to fetch"); saved = true; return response(updated); }
    if (url === "/write-result") { saved = true; return response({ status: "confirmed", result: updated }); }
    throw new Error(`Petición inesperada: ${url} ${init?.method}`);
  });
  vi.stubGlobal("fetch", fetchMock);  render(<App />);
  await screen.findByRole("button", { name: "Centro de control" });
 fireEvent.click(await screen.findByRole("button", { name: "Abrir" }));
  await enterEpisodeSection("Medicamentos y administración");
  const label = operation === "administer" ? "Registrar administración" : "Registrar no administración";
  fireEvent.click(screen.getByText(label, { selector: "summary" }));
  const group = within(screen.getByRole("group", { name: label }));
  const time = within(group.getByRole("group", { name: "Momento real de la actuación · hora dominicana" }));
  for (const [name, value] of [["Fecha", "2026-12-22"], ["Hora (1–12)", "10"], ["Minutos", "30"], ["AM/PM", "AM"]])
    fireEvent.change(time.getByLabelText(name), { target: { value } });
  const noteLabel = operation === "administer" ? "Observaciones de la administración" : "Motivo de no administración";
  fireEvent.change(group.getByLabelText(noteLabel), { target: { value: "Nota ficticia original" } });
  if (operation === "administer") fireEvent.click(group.getByRole("checkbox", { name: /Confirmo la administración/ }));
  fireEvent.click(group.getByRole("button", { name: label }));
  await screen.findByRole("region", { name: "Guardados por confirmar" });
  expect(screen.getByRole("heading", { name: "Indicación o administración de medicamento" })).toBeVisible();
  const original = fetchMock.mock.calls.find(([input]) => new URL(String(input)).pathname === path)![1]!;
  if (later) fireEvent.change(group.getByLabelText(noteLabel), { target: { value: "Edición posterior ficticia" } });
  fireEvent.click(screen.getByRole("button", { name: action }));
  await screen.findByText("Registro de medicación confirmado por el servidor.");
  await waitFor(() => expect(screen.getByRole("heading", { name: operation === "administer" ? "Dosis 1 · Administrada" : "Dosis 1 · Pendiente de resolución médica" })).toBeVisible());
  if (later) {
    expect(screen.getByLabelText(noteLabel)).toHaveValue("Edición posterior ficticia");
    expect(screen.getByLabelText(noteLabel)).toBeDisabled();
  } else expect(screen.queryByLabelText(noteLabel)).not.toBeInTheDocument();
  expect(screen.queryByRole("region", { name: "Guardados por confirmar" })).not.toBeInTheDocument();
  const sends = fetchMock.mock.calls.filter(([input]) => new URL(String(input)).pathname === path);
  expect(sends).toHaveLength(action === "Consultar resultado" ? 1 : 2);
  for (const [, init] of sends) {
    expect(init!.body).toBe(original.body);
    expect(new Headers(init!.headers).get("Idempotency-Key")).toBe(new Headers(original.headers).get("Idempotency-Key"));
  }
});
