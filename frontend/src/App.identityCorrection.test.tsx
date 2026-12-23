import { openEpisodeSection } from "./test/episodeNavigation";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import App from "./App";
import type { Episode } from "./types/clinical";
vi.mock("./components/EpisodePresence", () => ({ default: () => null }));
const episode: Episode = { id: 42, patient_id: 8, name: "Persona ficticia", birth_date: "1990-01-01", document: "DOC-FICTICIO",
  identity_status: "VERIFIED", identity_version: '"id-v1"', qr_token: "qr-ficticio", status: "ACTIVE", priority: 3,
  location: "Consulta", started_at: "2026-12-09T12:00:00Z", vitals: [], alerts: [], tasks: [], events: [] };
const response = (data: unknown, status = 200) => ({ ok: status < 400, status, json: async () => data }) as Response;
afterEach(() => vi.unstubAllGlobals());
it.each([
  ["Consultar resultado", false], ["Consultar resultado", true],
  ["Reintentar operación original", false], ["Reintentar operación original", true],
])("resuelve identidad incierta con %s, conservando edición posterior=%s", async (action, later) => {
  localStorage.setItem("token", "ficticio");
  const corrected = { ...episode, name: "Nombre ficticio corregido", identity_version: '"id-v2"' };
  let attempts = 0; let saved = false;
  const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const path = new URL(String(input)).pathname;
    if (path === "/auth/me") return response({ username: "archivo", role: "ADMISSION" });
    if (path === "/dashboard") return response({ active: 1, open_alerts: 0, patients: [{ ...episode, open_alert_count: 0, pending_task_count: 0 }], requested_by: "archivo" });
    if (path === "/episodes/42") return response(saved ? corrected : episode);
    if (path === "/identity/pending") return response({ patients: [], total: 0, requested_by: "archivo" });
    if (path === "/episodes/42/identity-correction") {
      if (++attempts === 1) throw new TypeError("Failed to fetch");
      saved = true; return response(corrected);
    }
    if (path === "/write-result") { saved = true; return response({ status: "confirmed", result: corrected }); }
    throw new Error(`Petición inesperada: ${path} ${init?.method}`);
  });
  vi.stubGlobal("fetch", fetchMock); const user = userEvent.setup(); render(<App />);
  await user.click(await screen.findByRole("button", { name: "Abrir" }));
  openEpisodeSection("Identidad y ubicación");
  await user.click(await screen.findByText("Rectificar datos de identidad"));
  fireEvent.change(screen.getByLabelText("Nombre corregido"), { target: { value: corrected.name } });
  fireEvent.change(screen.getByLabelText("Fuente de comprobación"), { target: { value: "Fuente ficticia" } });
  fireEvent.change(screen.getByLabelText("Motivo de la rectificación"), { target: { value: "Motivo ficticio" } });
  await user.click(screen.getByRole("button", { name: "Guardar rectificación de identidad" }));
  await screen.findByRole("region", { name: "Guardados por confirmar" });
  expect(screen.getByRole("heading", { name: "Rectificación de identidad · EP-42" })).toBeVisible();
  const original = fetchMock.mock.calls.find(([input]) => String(input).endsWith("/identity-correction"))![1]!;
  if (later) fireEvent.change(screen.getByLabelText("Nombre corregido"), { target: { value: "Edición posterior ficticia" } });
  await user.click(screen.getByRole("button", { name: action }));
  await screen.findByText("Rectificación de identidad confirmada por el servidor.");
  await waitFor(() => expect(screen.getByRole("heading", { level: 1, name: corrected.name })).toBeVisible());
  expect(screen.getByLabelText("Nombre corregido")).toHaveValue(later ? "Edición posterior ficticia" : corrected.name);
  expect(screen.getByLabelText("Motivo de la rectificación")).toHaveValue(later ? "Motivo ficticio" : "");
  expect(screen.queryByRole("region", { name: "Guardados por confirmar" })).not.toBeInTheDocument();
  const sends = fetchMock.mock.calls.filter(([input]) => String(input).endsWith("/identity-correction"));
  expect(sends).toHaveLength(action === "Consultar resultado" ? 1 : 2);
  for (const [, init] of sends) {
    expect(init!.body).toBe(original.body);
    expect(new Headers(init!.headers).get("Idempotency-Key")).toBe(new Headers(original.headers).get("Idempotency-Key"));
  }
});
