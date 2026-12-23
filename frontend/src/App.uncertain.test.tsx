import { enterEpisodeSection } from "./test/episodeNavigation";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import App from "./App";
import { invalidateSession } from "./api/client";
import type { Episode } from "./types/clinical";

const initial: Episode = { id: 42, name: "Paciente ficticio 56", birth_date: "1990-01-01", document: "TEST56", qr_token: "qr56", status: "ACTIVE", priority: 3, location: "Observación", started_at: "2026-10-12", vitals: [], tasks: [], alerts: [], events: [], triage_version: '"old"', clinical_version: '"clinical-old"' };
const response = (data: unknown, status = 200) => ({ ok: status < 400, status, json: async () => data }) as Response;
afterEach(() => { invalidateSession(); vi.unstubAllGlobals(); });

it.each(["consultar", "reintentar", "consultar sin editar", "consultar cambios posteriores"])("%s confirma el triaje original y conserva campos modificados después", async mode => {
  localStorage.setItem("token", "ficticio");
  const identity = { username: "enfermeria", role: "NURSE" };
  let saved = initial;
  let lost = true;
  const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const path = new URL(String(input)).pathname;
    if (path === "/auth/me") return response(identity);
    if (path === "/dashboard") return response({ active: 1, open_alerts: 0, patients: [initial], requested_by: identity.username });
    if (path === "/scan/qr56") return response(initial);
    if (path === "/write-result") return response({ status: "confirmed", result: mode === "consultar cambios posteriores" ? { ...saved, assigned_to: "Responsable remoto", triage_version: '"remote"' } : saved });
    if (path === "/episodes/42/triage") {
      if (!lost && mode === "consultar cambios posteriores") return response({ detail: { code: "version_conflict", message: "Otro cambio requiere revisión" } }, 409);
      saved = { ...initial, ...JSON.parse(String(init?.body)), triage_version: '"saved"' };
      if (lost) { lost = false; throw new Error("Respuesta perdida"); }
      return response(saved);
    }
    throw new Error(`Petición inesperada: ${path}`);
  });
  vi.stubGlobal("fetch", fetchMock);
  const user = userEvent.setup();
  render(<App />);
  await user.click(await screen.findByRole("button", { name: "Escanear pulsera" }));
  fireEvent.change(screen.getByPlaceholderText("Token de la pulsera"), { target: { value: "qr56" } });
  await user.click(screen.getByRole("button", { name: "Identificar paciente" }));
  await enterEpisodeSection("Signos vitales");
  fireEvent.click(screen.getByText("Registrar nuevos signos"));
  fireEvent.change(screen.getByLabelText("Temperatura"), { target: { value: "38" } });
  await enterEpisodeSection("Triaje y asignación");
  fireEvent.change(await screen.findByLabelText("Personal responsable"), { target: { value: "Responsable original" } });
  await enterEpisodeSection("Triaje y asignación");
  fireEvent.click(screen.getByRole("button", { name: "Guardar triaje y asignación" }));
  await screen.findByRole("region", { name: "Guardados por confirmar" });
  expect(screen.getByLabelText("Personal responsable")).toHaveValue("Responsable original");
  if (mode !== "consultar sin editar") {
  await enterEpisodeSection("Triaje y asignación");
  fireEvent.change(screen.getByLabelText("Personal responsable"), { target: { value: "Edición posterior" } });
  await enterEpisodeSection("Triaje y asignación");
  fireEvent.click(screen.getByRole("button", { name: "Guardar triaje y asignación" }));
  await screen.findByText(/envío anterior por confirmar/);
  }
  await user.click(screen.getByRole("button", { name: mode === "reintentar" ? "Reintentar operación original" : "Consultar resultado" }));
  await waitFor(() => expect(screen.queryByRole("region", { name: "Guardados por confirmar" })).not.toBeInTheDocument());
  expect(screen.getByLabelText("Personal responsable")).toHaveValue(mode === "consultar sin editar" ? "Responsable original" : "Edición posterior");
  expect(screen.getByLabelText("Temperatura")).toHaveValue(38);
  const writes = fetchMock.mock.calls.filter(([url]) => String(url).endsWith("/triage"));
  expect(writes).toHaveLength(mode === "reintentar" ? 2 : 1);
  if (mode === "reintentar") {
    const { signal: originalSignal, ...originalRequest } = writes[0][1]!;
    const { signal: retrySignal, ...retryRequest } = writes[1][1]!;
    expect(retryRequest).toEqual(originalRequest);
    expect(retrySignal).not.toBe(originalSignal);
  }
  if (mode === "consultar sin editar") return;
  await enterEpisodeSection("Triaje y asignación");
  fireEvent.click(screen.getByRole("button", { name: "Guardar triaje y asignación" }));
  await waitFor(() => expect(fetchMock.mock.calls.filter(([url]) => String(url).endsWith("/triage"))).toHaveLength(writes.length + 1));
  const final = fetchMock.mock.calls.filter(([url]) => String(url).endsWith("/triage")).at(-1)![1];
  expect(new Headers(final?.headers).get("If-Match")).toBe(mode === "consultar cambios posteriores" ? '"old"' : '"saved"');
  expect(JSON.parse(String(final?.body)).assigned_to).toBe("Edición posterior");
  if (mode === "consultar cambios posteriores") expect(await screen.findByRole("region", { name: "Cambios de otra sesión" })).toBeInTheDocument();
});

// Isolate existing clinical flows; presence composition has its own integration tests.
vi.mock("./components/EpisodePresence", () => ({ default: () => null }));

it.each([
  ["consultar", false], ["reintentar", false],
  ["consultar", true], ["reintentar", true],
])("%s una evaluación tras refrescar respeta la edición posterior: %s", async (mode, edited) => {
  localStorage.setItem("token", "ficticio");
  const identity = { username: "medico", role: "DOCTOR" };
  let attempts = 0;
  const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const path = new URL(String(input)).pathname;
    if (path === "/auth/me") return response(identity);
    if (path === "/dashboard") return response({ active: 1, open_alerts: 0, patients: [initial], requested_by: identity.username });
    if (path === "/scan/qr56" || path === "/episodes/42") return response({ ...initial });
    if (path === "/write-result") return response({ status: "confirmed", result: { ...initial } });
    if (path === "/episodes/42/medical-evaluation") {
      attempts++;
      if (attempts === 1) throw new Error("Failed to fetch");
      return response({ ...initial });
    }
    throw new Error(`Petición inesperada: ${path} ${init?.method ?? "GET"}`);
  });
  vi.stubGlobal("fetch", fetchMock);
  const user = userEvent.setup();
  render(<App />);
  await user.click(await screen.findByRole("button", { name: "Escanear pulsera" }));
  fireEvent.change(screen.getByPlaceholderText("Token de la pulsera"), { target: { value: "qr56" } });
  await user.click(screen.getByRole("button", { name: "Identificar paciente" }));
  await enterEpisodeSection("Evaluación médica");
  fireEvent.change(await screen.findByLabelText("Diagnóstico o impresión clínica"), { target: { value: "Evaluación ficticia sin conexión" } });
  await enterEpisodeSection("Evaluación médica");
  fireEvent.change(screen.getByLabelText("Nota de evaluación"), { target: { value: "Texto original que debe limpiarse al confirmar" } });
  await enterEpisodeSection("Órdenes y tareas");
  fireEvent.change(screen.getByLabelText("Orden o procedimiento solicitado"), { target: { value: "Otro borrador que debe conservarse" } });
  await enterEpisodeSection("Evaluación médica");
  await user.click(screen.getByRole("button", { name: "Guardar evaluación médica" }));
  await screen.findByRole("region", { name: "Guardados por confirmar" });
  await act(async () => { window.dispatchEvent(new Event("focus")); });
  await waitFor(() => expect(fetchMock.mock.calls.some(([url]) => String(url).endsWith("/episodes/42"))).toBe(true));
  await enterEpisodeSection("Evaluación médica");
  const evaluationForm = screen.getByRole("button", { name: "Guardar evaluación médica" }).closest("form")!;
  expect(Object.fromEntries(new FormData(evaluationForm))).toEqual(JSON.parse(String(fetchMock.mock.calls.find(([url]) => String(url).endsWith("/medical-evaluation"))![1]?.body)));
  expect((screen.getByLabelText("Diagnóstico o impresión clínica") as HTMLInputElement).defaultValue).toBe("");
  if (edited) fireEvent.change(screen.getByLabelText("Nota de evaluación"), { target: { value: "Edición posterior que no fue enviada" } });
  await user.click(screen.getByRole("button", { name: mode === "reintentar" ? "Reintentar operación original" : "Consultar resultado" }));
  await waitFor(() => expect(screen.queryByRole("region", { name: "Guardados por confirmar" })).not.toBeInTheDocument());
  expect(screen.getByLabelText("Diagnóstico o impresión clínica")).toHaveValue(edited ? "Evaluación ficticia sin conexión" : "");
  expect(screen.getByLabelText("Nota de evaluación")).toHaveValue(edited ? "Edición posterior que no fue enviada" : "");
  expect(screen.getByLabelText("Orden o procedimiento solicitado")).toHaveValue("Otro borrador que debe conservarse");
  const writes = fetchMock.mock.calls.filter(([url]) => String(url).endsWith("/medical-evaluation"));
  expect(writes).toHaveLength(mode === "reintentar" ? 2 : 1);
  if (mode === "reintentar") {
    expect(writes[1][1]?.body).toBe(writes[0][1]?.body);
    expect(new Headers(writes[1][1]?.headers).get("Idempotency-Key")).toBe(new Headers(writes[0][1]?.headers).get("Idempotency-Key"));
  }
});
