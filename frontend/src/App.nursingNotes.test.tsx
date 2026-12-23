import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import App from "./App";
import { enterEpisodeSection } from "./test/episodeNavigation";
import { nursingData, nursingEpisode, originalNursingNote } from "./test/nursingNotesFixtures";
import type { NursingNote } from "./types/clinical";

vi.mock("./components/EpisodePresence", () => ({ default: () => null }));
const response = (value: unknown, status = 200) => ({ ok: status < 400, status, json: async () => value }) as Response;
afterEach(() => { localStorage.clear(); sessionStorage.clear(); vi.unstubAllGlobals(); });

it.each(["create", "correct"] as const)("%s recupera el envío original sin perder ediciones posteriores", async kind => {
  await run(kind, "Consultar resultado", true);
});

it.each([
  ["create", "Consultar resultado", false], ["correct", "Consultar resultado", false],
  ["create", "Reintentar operación original", false], ["correct", "Reintentar operación original", false],
  ["create", "Reintentar operación original", true], ["correct", "Reintentar operación original", true],
] as const)("%s · %s · edición posterior=%s conserva identidad y payload", run);

async function run(kind: "create" | "correct", action: string, edited: boolean) {
  localStorage.setItem("token", "sesion-enfermeria-ficticia");
  let attempts = 0; let confirmed = false;
  const path = kind === "create" ? "/episodes/42/nursing-notes" : "/nursing-notes/1";
  const initial = kind === "create" ? nursingData([]) : nursingData();
  const stored: NursingNote = { ...originalNursingNote, note: kind === "create" ? "Texto original enviado ficticio" : originalNursingNote.note,
    current_note: "Texto original enviado ficticio", version: '"nota-v2"', changes: kind === "correct" ? [{ id: 1, note_id: 1, old_value: originalNursingNote.note, new_value: "Texto original enviado ficticio", reason: "Motivo original ficticio", username: "enfermeria", created_at: "2026-12-23T13:00:00Z" }] : [] };
  const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(String(input)).pathname;
    if (url === "/auth/me") return response({ username: "enfermeria", role: "NURSE" });
    if (url === "/dashboard") return response({ active: 1, open_alerts: 0, patients: [{ ...nursingEpisode, pending_task_count: 0, open_alert_count: 0 }], requested_by: "enfermeria" });
    if (url === "/episodes/42") return response({ ...nursingEpisode });
    if (url === path && ["POST", "PATCH"].includes(init?.method ?? "")) {
      if (++attempts === 1) throw new TypeError("Failed to fetch"); confirmed = true; return response({ ...nursingEpisode });
    }
    if (url === "/episodes/42/nursing-notes") return response(confirmed ? nursingData([stored]) : initial);
    if (url === "/write-result") { confirmed = true; return response({ status: "confirmed", result: { ...nursingEpisode } }); }
    throw new Error(`Petición inesperada: ${url}`);
  });
  vi.stubGlobal("fetch", fetchMock); render(<App />);
  await screen.findByRole("button", { name: "Centro de control" });
  fireEvent.click(await screen.findByRole("button", { name: "Abrir" })); await enterEpisodeSection("Evolución de enfermería");
  const region = within(await screen.findByRole("region", { name: "Notas de evolución de enfermería" }));
  const field = kind === "create" ? "Nota de evolución" : "Nota de evolución rectificada";
  if (kind === "correct") fireEvent.click(await region.findByText("Rectificar mi nota de evolución"));
  fireEvent.change(await region.findByLabelText(field), { target: { value: "Texto original enviado ficticio" } });
  if (kind === "correct") fireEvent.change(region.getByLabelText("Motivo de la rectificación"), { target: { value: "Motivo original ficticio" } });
  fireEvent.click(region.getByRole("button", { name: kind === "create" ? "Guardar evolución de enfermería" : "Guardar rectificación de evolución" }));
  await screen.findByRole("region", { name: "Guardados por confirmar" });
  expect(screen.getByRole("button", { name: "Volver al episodio" })).toBeDisabled();
  if (edited) fireEvent.change(region.getByLabelText(field), { target: { value: "Edición posterior ficticia" } });
  fireEvent.click(screen.getByRole("button", { name: action }));
  await screen.findByText("Evolución de enfermería confirmada por el servidor.");
  await region.findByText("Texto original enviado ficticio", { selector: "p" });
  expect(region.getByLabelText(field)).toHaveValue(edited ? "Edición posterior ficticia" : kind === "create" ? "" : "Texto original enviado ficticio");
  if (kind === "correct") expect(region.getByLabelText("Motivo de la rectificación")).toHaveValue(edited ? "Motivo original ficticio" : "");
  expect(screen.queryByRole("region", { name: "Guardados por confirmar" })).not.toBeInTheDocument();
  expect(attempts).toBe(action === "Consultar resultado" ? 1 : 2);
  const writes = fetchMock.mock.calls.filter(([input, init]) => new URL(String(input)).pathname === path && ["POST", "PATCH"].includes(init?.method ?? ""));
  if (writes.length === 2) {
    expect(writes[0][1]?.body).toBe(writes[1][1]?.body);
    expect(new Headers(writes[0][1]?.headers).get("Idempotency-Key")).toBe(new Headers(writes[1][1]?.headers).get("Idempotency-Key"));
  }
}
