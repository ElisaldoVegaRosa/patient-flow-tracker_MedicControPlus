import userEvent from "@testing-library/user-event";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { useState } from "react";
import { establishSession, invalidateSession, acknowledgeInterruptedWrites } from "../api/client";
import { usePendingOperations } from "../hooks/usePendingOperations";
import type { Episode } from "../types/clinical";
import PatientRecordWorkspace from "./PatientRecordWorkspace";

const episode: Episode = { id: 42, patient_id: 7, name: "Paciente ficticio", birth_date: null, document: null, status: "ACTIVE", priority: 3, location: "Consulta", qr_token: "ficticio", started_at: "2026-11-25T12:00:00Z", events: [], vitals: [], tasks: [], alerts: [] };
const response = (value: unknown, status = 200) => ({ ok: status < 400, status, json: async () => value }) as Response;
function data(path: string, status = "UNKNOWN") {
  return { episode_id: 42, patient_id: 7, category: path.endsWith("MEDICAL") ? "MEDICAL" : path.endsWith("SURGICAL") ? "SURGICAL" : undefined,
    version: '"v1"', can_edit: true, responsible: "Medico ficticio", profile: { status, description: status === "REPORTED" ? "Antecedente ficticio" : "", items: [], source: "", reviewed_by: null, reviewed_at: null, episode_id: null, revision: 0 }, history: [], total: 0, limit: 10, offset: 0 };
}
function View({ source = episode, role = "DOCTOR", username = "medico" }: { source?: Episode; role?: string; username?: string }) {
  const [current, setCurrent] = useState(source);
  const operations = usePendingOperations();
  return <PatientRecordWorkspace episode={{ ...current, id: source.id, patient_id: source.patient_id, status: source.status }} user={{ username, role }} operations={operations} onUpdated={setCurrent}>
    <section aria-label="Vista del episodio"><label>Nota del episodio<input defaultValue="" /></label></section>
  </PatientRecordWorkspace>;
}
const card = (title: string) => screen.getByRole("button", { name: new RegExp(`^${title}`) });
const back = () => fireEvent.click(screen.getByRole("button", { name: "Volver al episodio" }));
async function open(title: string) {
  await act(async () => { fireEvent.click(card(title)); });
  await within(screen.getByRole("region", { name: title })).findByText(/Registro vigente de la ficha/);
}
function editAllergies() {
  fireEvent.click(screen.getByText("Registrar o corregir alergias"));
  for (const [label, value] of [["Estado de alergias", "REPORTED"], ["Alergias y reacciones informadas", "Reaccion ficticia"], ["Fuente de la información", "Paciente ficticio"], ["Motivo del registro o corrección", "Revision ficticia"]]) fireEvent.change(screen.getByLabelText(label), { target: { value } });
}
beforeEach(() => {
  establishSession("sesion-ficticia");
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  vi.stubGlobal("fetch", vi.fn(async input => response(data(new URL(String(input)).pathname))));
});
afterEach(() => { vi.unstubAllGlobals(); invalidateSession(); acknowledgeInterruptedWrites(); });

it("muestra cuatro tarjetas sin descargar registros ni interpretar cero como ausencia", () => {
  render(<View />);
  const directory = screen.getByRole("region", { name: "Ficha clínica del paciente" });
  expect(within(directory).getAllByRole("button")).toHaveLength(4);
  expect(within(directory).getAllByText("Sin consultar")).toHaveLength(4);
  expect(screen.queryByText(/El registro de esta ficha/)).not.toBeInTheDocument();
  expect(fetch).not.toHaveBeenCalled();
});

it.each(["RECEPTION", "SUPERVISOR", "LAB", "ADMISSION", "ACCOUNT_ADMIN"])("%s conserva la vista del episodio sin tarjetas ni consultas privadas", role => {
  render(<View role={role} />);
  expect(screen.getByRole("region", { name: "Vista del episodio" })).toBeVisible();
  expect(screen.queryByRole("region", { name: "Ficha clínica del paciente" })).not.toBeInTheDocument();
  expect(fetch).not.toHaveBeenCalled();
});

it.each([["Alergias del paciente", "/allergies"], ["Enfermedades relevantes", "/background/MEDICAL"], ["Cirugías previas", "/background/SURGICAL"], ["Medicación habitual", "/medications"]])("%s abre solo su pantalla y devuelve el foco a su tarjeta", async (title, suffix) => {
  render(<View />);
  await open(title);
  expect(screen.getByRole("heading", { name: title })).toHaveFocus();
  expect(screen.queryByRole("region", { name: "Vista del episodio" })).not.toBeInTheDocument();
  expect(vi.mocked(fetch).mock.calls.every(([input]) => new URL(String(input)).pathname.endsWith(suffix))).toBe(true);
  back();
  expect(card(title)).toHaveFocus();
  expect(screen.getByRole("region", { name: "Vista del episodio" })).toBeVisible();
});

it("conserva borradores en ambas pantallas incluso si falla el almacenamiento", async () => {
  render(<View />);
  fireEvent.change(screen.getByLabelText("Nota del episodio"), { target: { value: "Nota sin guardar" } });
  await open("Alergias del paciente");
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("Almacenamiento no disponible"); });
  editAllergies();
  expect(screen.getByRole("alert")).toHaveTextContent("No se pudo conservar este borrador");
  back();
  expect(screen.getByLabelText("Nota del episodio")).toHaveValue("Nota sin guardar");
  await open("Cirugías previas"); back();
  await open("Alergias del paciente");
  expect(screen.getByLabelText("Alergias y reacciones informadas")).toHaveValue("Reaccion ficticia");
  expect(within(screen.getByRole("region", { name: "Alergias del paciente" })).getByLabelText("Motivo del registro o corrección")).toHaveValue("Revision ficticia");
});

it("cuenta medicamentos guardados y conserva las filas editadas al volver", async () => {
  vi.stubGlobal("fetch", vi.fn(async input => response({ ...data(new URL(String(input)).pathname, "REPORTED"), profile: { ...data("").profile, status: "REPORTED", items: [{ name: "Medicamento ficticio", amount: "", frequency: "", note: "" }] }, total: 7 })));
  render(<View />); await open("Medicación habitual");
  fireEvent.click(screen.getByText("Registrar o corregir medicación habitual"));
  fireEvent.change(screen.getByLabelText("Nombre y presentación 1"), { target: { value: "Edicion sin guardar" } });
  fireEvent.click(screen.getByRole("button", { name: "Añadir medicamento" }));
  fireEvent.change(screen.getByLabelText("Nombre y presentación 2"), { target: { value: "Segunda fila sin guardar" } });
  back(); expect(card("Medicación habitual")).toHaveTextContent("1 medicamento");
  expect(card("Medicación habitual")).not.toHaveTextContent("7");
  await open("Medicación habitual");
  expect(screen.getByLabelText("Nombre y presentación 1")).toHaveValue("Edicion sin guardar");
  expect(screen.getByLabelText("Nombre y presentación 2")).toHaveValue("Segunda fila sin guardar");
});

it("bloquea el regreso mientras se envía y conserva campos ante resultado incierto", async () => {
  let fail!: (error: Error) => void;
  vi.stubGlobal("fetch", vi.fn((input, init) => init?.method === "PATCH" ? new Promise<Response>((_, reject) => { fail = reject; }) : Promise.resolve(response(data(new URL(String(input)).pathname)))));
  render(<View />); await open("Alergias del paciente"); editAllergies();
  fireEvent.click(screen.getByRole("button", { name: "Guardar registro de alergias" }));
  expect(screen.getByRole("button", { name: "Volver al episodio" })).toBeDisabled();
  await act(async () => { fail(new TypeError("Failed to fetch")); });
  expect(screen.getByRole("button", { name: "Volver al episodio" })).toBeDisabled();
  expect(screen.getByLabelText("Alergias y reacciones informadas")).toHaveValue("Reaccion ficticia");
  expect(screen.getByText("Resuelve el envío pendiente antes de cambiar de sección.")).toBeVisible();
});

it("descarta lecturas tardías de otra ficha y reinicia la navegación al cambiar de episodio", async () => {
  let finish!: (value: Response) => void;
  let signal: AbortSignal | undefined;
  vi.stubGlobal("fetch", vi.fn((_input, init) => { signal = init?.signal as AbortSignal; return new Promise<Response>(resolve => { finish = resolve; }); }));
  const view = render(<View />); fireEvent.click(card("Alergias del paciente"));
  await waitFor(() => expect(fetch).toHaveBeenCalled());
  view.rerender(<View source={{ ...episode, id: 43, patient_id: 8 }} />);
  expect(signal?.aborted).toBe(true);
  await act(async () => finish(response(data("/allergies", "REPORTED"))));
  expect(card("Alergias del paciente")).toHaveTextContent("Sin consultar");
  expect(screen.queryByRole("button", { name: "Volver al episodio" })).not.toBeInTheDocument();
});

it.each(["NURSE", "DOCTOR"])("%s consulta un episodio cerrado con los controles de edición bloqueados", async role => {
  render(<View role={role} source={{ ...episode, status: "CLOSED" }} />); await open("Alergias del paciente");
  expect(screen.getByText(/revisiones posteriores/)).toBeVisible();
  if (role === "DOCTOR") { fireEvent.click(screen.getByText("Registrar o corregir alergias")); expect(screen.getByRole("button", { name: "Guardar registro de alergias" })).toBeDisabled(); }
  else expect(screen.queryByText("Registrar o corregir alergias")).not.toBeInTheDocument();
});

it("mantiene el aviso de alergias conocidas si falla la actualización", async () => {
  let broken = false;
  vi.stubGlobal("fetch", vi.fn(async input => {
    if (broken) throw new TypeError("Failed to fetch");
    return response(data(new URL(String(input)).pathname, "REPORTED"));
  }));
  render(<View />); await open("Alergias del paciente"); broken = true;
  fireEvent.click(screen.getByRole("button", { name: "Actualizar alergias" }));
  await screen.findByRole("alert"); back();
  await waitFor(() => expect(card("Alergias del paciente")).toHaveTextContent("Registradas · No actualizado"));
  expect(screen.getByRole("button", { name: "Alergias: Registradas · No actualizado" })).toBeVisible();
});

it("permite entrar con teclado y restaura la posición y el foco al regresar", async () => {
  const original = Object.getOwnPropertyDescriptor(window, "scrollY")!;
  Object.defineProperty(window, "scrollY", { configurable: true, value: 240 });
  try {
    const user = userEvent.setup(); render(<View />);
    card("Enfermedades relevantes").focus(); await user.keyboard("{Enter}");
    await within(screen.getByRole("region", { name: "Enfermedades relevantes" })).findByText(/Registro vigente/);
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "instant" });
    back();
    expect(window.scrollTo).toHaveBeenLastCalledWith({ top: 240, behavior: "instant" });
    expect(card("Enfermedades relevantes")).toHaveFocus();
  } finally { Object.defineProperty(window, "scrollY", original); }
});

it.each(["renovada", "interrumpida"])("conserva la pantalla y los campos del mismo usuario ante sesión %s", async kind => {
  const view = render(<View />);
  fireEvent.change(screen.getByLabelText("Nota del episodio"), { target: { value: "Nota pendiente del episodio" } });
  await open("Alergias del paciente"); editAllergies();
  if (kind === "renovada") establishSession("sesion-renovada-ficticia"); else invalidateSession();
  view.rerender(<View />);
  expect(screen.getByRole("region", { name: "Alergias del paciente" })).toBeVisible();
  expect(screen.getByLabelText("Alergias y reacciones informadas")).toHaveValue("Reaccion ficticia");
  back();
  expect(screen.getByLabelText("Nota del episodio")).toHaveValue("Nota pendiente del episodio");
});

it.each(["usuario", "rol"])("aísla los borradores al cambiar de %s", async kind => {
  const view = render(<View />); await open("Alergias del paciente"); editAllergies();
  view.rerender(<View username={kind === "usuario" ? "otro-medico" : "medico"} role={kind === "rol" ? "NURSE" : "DOCTOR"} />);
  expect(card("Alergias del paciente")).toHaveTextContent("Sin consultar");
  expect(screen.queryByLabelText("Alergias y reacciones informadas")).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Volver al episodio" })).not.toBeInTheDocument();
});
