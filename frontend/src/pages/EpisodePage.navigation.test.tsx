import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import EpisodePage from "./EpisodePage";
import type { Episode } from "../types/clinical";
import { establishSession } from "../api/client";
import { openEpisodeSection } from "../test/episodeNavigation";

const episode: Episode = { id: 42, patient_id: 7, name: "Paciente ficticio", birth_date: null, document: null, status: "ACTIVE", priority: 3, location: "Consulta", qr_token: "ficticio", started_at: "2026-11-25T12:00:00Z", events: [{ id: 1, episode_id: 42, type: "MEDICAL_EVALUATION", username: "medico", note: "Evaluacion ficticia", created_at: "2026-11-25T13:00:00Z" }], vitals: [], tasks: [], alerts: [], laboratory: { orders: [] }, reevaluations: [], medication_orders: { context: { doctor: null, nurse: null }, version: '"medications"', orders: [], pending: 2, review_required: 1, overdue: 0, next_due_at: null, history: { changes: [], total: 0, limit: 20, offset: 0 } } };
const response = (value: unknown) => ({ ok: true, status: 200, json: async () => value }) as Response;
function show(role = "DOCTOR", source = episode) {
  return render(<EpisodePage episode={source} user={{ access_token: "sesion-ficticia", username: "medico", role }} updateEpisode={vi.fn()} showError={vi.fn()} />);
}
const directory = () => screen.getByRole("region", { name: "Atención del episodio" });
const card = (name: string) => within(directory()).getByRole("button", { name: value => value.startsWith(name) });
const back = () => fireEvent.click(screen.getByRole("button", { name: "Volver al episodio" }));
beforeEach(() => { establishSession("sesion-ficticia"); vi.stubGlobal("fetch", vi.fn(async () => response(episode))); });
afterEach(() => vi.unstubAllGlobals());

it("presenta un directorio sin desplegar formularios ni historiales", () => {
  show(); expect(directory()).toBeVisible();
  expect(screen.queryByRole("heading", { name: "Evaluación médica" })).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Guardar evaluación médica" })).not.toBeInTheDocument();
  expect(screen.queryByRole("heading", { name: "Línea de tiempo auditable" })).not.toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Paciente ficticio" })).toBeVisible();
  expect(screen.getByLabelText("Contexto del episodio")).toHaveTextContent("Ubicación: Consulta");
  expect(fetch).not.toHaveBeenCalled();
});

it.each(["DOCTOR", "NURSE", "LAB", "SUPERVISOR", "RECEPTION", "ADMISSION"])("%s recibe tarjetas acordes a sus permisos", role => {
  show(role);
  expect(!!within(directory()).queryByRole("button", { name: /^Evaluación médica/ })).toBe(role === "DOCTOR");
  expect(!!within(directory()).queryByRole("button", { name: /^Triaje y asignación/ })).toBe(["NURSE", "SUPERVISOR"].includes(role));
  expect(!!within(directory()).queryByRole("button", { name: /^Laboratorio/ })).toBe(["DOCTOR", "NURSE", "LAB", "SUPERVISOR"].includes(role));
  expect(!!screen.queryByRole("region", { name: "Ficha clínica del paciente" })).toBe(["DOCTOR", "NURSE"].includes(role));
});

it.each(["Identidad y ubicación", "Signos vitales", "Evaluación médica", "Medicamentos y administración", "Órdenes y tareas", "Reevaluaciones", "Laboratorio", "Alertas", "Historial del episodio", "Alta y estado del episodio"])("%s tiene pantalla propia y regreso con foco", title => {
  show(); openEpisodeSection(title);
  const view = screen.getByRole("region", { name: title });
  expect(view).toBeVisible(); expect(within(view).getAllByRole("heading")[0]).toHaveFocus();
  expect(screen.queryByRole("region", { name: "Atención del episodio" })).not.toBeInTheDocument();
  back(); expect(card(title)).toHaveFocus();
});

it("enfermería entra a triaje y conserva la ubicación pendiente al visitar signos", () => {
  show("NURSE"); openEpisodeSection("Triaje y asignación");
  fireEvent.change(screen.getByLabelText("Área o ubicación"), { target: { value: "Observación" } });
  openEpisodeSection("Signos vitales"); openEpisodeSection("Triaje y asignación");
  expect(screen.getByLabelText("Área o ubicación")).toHaveValue("Observación");
});

it("conserva borradores de evaluación y órdenes sin montar otra vez sus formularios", () => {
  show(); openEpisodeSection("Evaluación médica");
  fireEvent.change(screen.getByLabelText("Diagnóstico o impresión clínica"), { target: { value: "Diagnostico local ficticio" } });
  openEpisodeSection("Órdenes y tareas");
  fireEvent.change(screen.getByLabelText("Orden o procedimiento solicitado"), { target: { value: "Orden local ficticia" } });
  openEpisodeSection("Evaluación médica");
  expect(screen.getByLabelText("Diagnóstico o impresión clínica")).toHaveValue("Diagnostico local ficticio");
  openEpisodeSection("Órdenes y tareas"); expect(screen.getByLabelText("Orden o procedimiento solicitado")).toHaveValue("Orden local ficticia");
});

it("un envío bloquea el regreso y recupera la navegación al confirmar", async () => {
  let finish!: (value: Response) => void;
  vi.stubGlobal("fetch", vi.fn(() => new Promise<Response>(resolve => { finish = resolve; })));
  show(); openEpisodeSection("Evaluación médica");
  fireEvent.change(screen.getByLabelText("Diagnóstico o impresión clínica"), { target: { value: "Diagnostico ficticio" } });
  fireEvent.change(screen.getByLabelText("Nota de evaluación"), { target: { value: "Nota ficticia" } });
  fireEvent.click(screen.getByRole("button", { name: "Guardar evaluación médica" }));
  expect(screen.getByRole("button", { name: "Volver al episodio" })).toBeDisabled();
  await act(async () => finish(response(episode)));
  await waitFor(() => expect(screen.getByRole("button", { name: "Volver al episodio" })).toBeEnabled());
  back(); expect(directory()).toBeVisible();
});

it("mantiene acceso directo a alertas desde cualquier pantalla", () => {
  const source = { ...episode, alerts: [{ id: 1, episode_id: 42, severity: "HIGH", reason: "Alerta ficticia", status: "ACTIVE", responsible: null, created_at: episode.started_at, updated_at: episode.started_at }] };
  show("DOCTOR", source); openEpisodeSection("Signos vitales");
  fireEvent.click(screen.getByRole("button", { name: "Alertas abiertas: 1" }));
  expect(screen.getByRole("region", { name: "Alertas" })).toBeVisible();
  expect(screen.getByText("Alta · Alerta ficticia")).toBeVisible();
});

it("muestra dosis pendientes sin mezclarlas con las tareas generales y mantiene el bloqueo de alta", () => {
  show(); expect(card("Medicamentos y administración")).toHaveTextContent("2 dosis pendientes · 1 por resolver");
  expect(card("Órdenes y tareas")).toHaveTextContent("0 pendientes");
  openEpisodeSection("Alta y estado del episodio");
  expect(screen.getByRole("button", { name: "Cerrar episodio · Alta médica" })).toBeDisabled();
  expect(screen.getByText("Resuelve las dosis de medicamentos pendientes antes del alta.")).toBeVisible();
});

it("al cerrarse el episodio retira el formulario activo sin dejar una pantalla vacía", () => {
  const view = show(); openEpisodeSection("Evaluación médica");
  view.rerender(<EpisodePage episode={{ ...episode, status: "CLOSED" }} user={{ access_token: "sesion-ficticia", username: "medico", role: "DOCTOR" }} updateEpisode={vi.fn()} showError={vi.fn()} />);
  expect(directory()).toBeVisible();
  expect(within(directory()).queryByRole("button", { name: /^Evaluación médica/ })).not.toBeInTheDocument();
  openEpisodeSection("Alta y estado del episodio"); expect(screen.getByRole("button", { name: "Reabrir este episodio" })).toBeVisible();
});

it("abre el destino solicitado sin desplegar el directorio", () => {
  render(<EpisodePage initialSection="episode-history" episode={episode} user={{ access_token: "sesion-ficticia", username: "medico", role: "DOCTOR" }} updateEpisode={vi.fn()} showError={vi.fn()} />);
  expect(screen.getByRole("region", { name: "Historial del episodio" })).toBeVisible();
  expect(screen.getByRole("heading", { name: "Historial del paciente" })).toHaveFocus();
  back(); expect(directory()).toBeVisible();
});
it("descarta un destino inicial que el rol no puede consultar", () => {
  render(<EpisodePage initialSection="episode-evaluation" episode={episode} user={{ access_token: "sesion-ficticia", username: "enfermeria", role: "NURSE" }} updateEpisode={vi.fn()} showError={vi.fn()} />);
  expect(directory()).toBeVisible();
  expect(screen.queryByRole("region", { name: "Evaluación médica" })).not.toBeInTheDocument();
});
