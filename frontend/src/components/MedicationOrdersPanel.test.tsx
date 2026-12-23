import { useState } from "react";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import MedicationOrdersPanel from "./MedicationOrdersPanel";
import { usePendingOperations } from "../hooks/usePendingOperations";
import type { Episode, User } from "../types/clinical";
import { medicationDoctor, medicationEpisode, medicationNurse } from "../test/medicationFixtures";
import { saveSpecimenDraft } from "../session/specimenDrafts";

const response = (data: unknown, status = 200) => ({ ok: status < 400, status, json: async () => data }) as Response;
function Harness({ user = medicationDoctor, initial = medicationEpisode() }: { user?: User; initial?: Episode }) {
  const [episode, update] = useState(initial); const operations = usePendingOperations();
  return <MedicationOrdersPanel episode={episode} user={user} operations={operations} onUpdated={update} />;
}
function date(label: string, day = "2026-12-22") {
  const group = within(screen.getByRole("group", { name: label }));
  fireEvent.change(group.getByLabelText("Fecha"), { target: { value: day } });
  fireEvent.change(group.getByLabelText("Hora (1–12)"), { target: { value: "10" } });
  fireEvent.change(group.getByLabelText("Minutos"), { target: { value: "30" } });
  fireEvent.change(group.getByLabelText("AM/PM"), { target: { value: "AM" } });
}
function fillCreate() {
  fireEvent.click(screen.getByText("Guardar indicación de medicamento", { selector: "summary" }));
  for (const [label, value] of [["Medicamento indicado", "Medicamento de prueba"], ["Dosis indicada", "Dosis de prueba"], ["Vía indicada", "Vía de prueba"],
    ["Motivo de la indicación", "Indicación ficticia para validar"]]) fireEvent.change(screen.getByLabelText(label), { target: { value } });
  date("Primera dosis · fecha y hora dominicana", "2030-01-01");
}
afterEach(() => vi.unstubAllGlobals());

it.each(["RECEPTION", "ADMISSION", "LAB", "ACCOUNT_ADMIN"])("no muestra el panel a %s", role => {
  render(<Harness user={{ ...medicationDoctor, role }} />);
  expect(screen.queryByRole("heading", { name: "Indicaciones y administración de medicamentos" })).not.toBeInTheDocument();
});
it("supervisor consulta sin acciones clínicas", () => {
  render(<Harness user={{ ...medicationDoctor, role: "SUPERVISOR" }} />);
  expect(screen.getByRole("heading", { name: "Medicamento ficticio" })).toBeVisible();
  expect(screen.queryByRole("button", { name: "Guardar indicación de medicamento" })).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Registrar administración" })).not.toBeInTheDocument();
});
it.each([false, true])("crea programación repetida=%s con campos y horarios explícitos", async repeated => {
  const fetchMock = vi.fn(async () => response(medicationEpisode())); vi.stubGlobal("fetch", fetchMock);
  render(<Harness />); fillCreate();
  if (repeated) {
    fireEvent.change(screen.getByLabelText("Programación"), { target: { value: "REPEATED" } });
    fireEvent.change(screen.getByLabelText("Cantidad de dosis"), { target: { value: "3" } });
    fireEvent.change(screen.getByLabelText("Intervalo entre dosis"), { target: { value: "2" } });
  }
  fireEvent.click(screen.getByRole("button", { name: "Guardar indicación de medicamento" }));
  await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
  const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
  expect(url).toContain("/episodes/42/medication-orders");
  expect(JSON.parse(String(init.body))).toEqual({ medication: "Medicamento de prueba", dose: "Dosis de prueba", route: "Vía de prueba", instructions: "",
    first_due_at: "2030-01-01T10:30:00-04:00", dose_count: repeated ? 3 : 1, interval_minutes: repeated ? 120 : null, reason: "Indicación ficticia para validar" });
  expect(new Headers(init.headers).get("If-Match")).toBe('"medication-0"');
  expect(new Headers(init.headers).get("Idempotency-Key")).toBeTruthy();
  await waitFor(() => expect(screen.getByLabelText("Medicamento indicado")).toHaveValue(""));
  expect(screen.getByLabelText("Programación")).toHaveValue("SINGLE");
});
it("enfermería registra no administración y muestra la resolución médica pendiente", async () => {
  const updated = medicationEpisode(); updated.medication_orders!.review_required = 1;
  Object.assign(updated.medication_orders!.orders[0].doses[0], { state: "REVIEW_REQUIRED", actual_at: "2026-12-22T14:30:00Z", recorded_by: "enfermeria", recorded_at: "2026-12-22T14:31:00Z", note: "Motivo ficticio no completado" });
  const fetchMock = vi.fn(async () => response(updated)); vi.stubGlobal("fetch", fetchMock);
  render(<Harness user={medicationNurse} />);
  fireEvent.click(screen.getByText("Registrar no administración", { selector: "summary" }));
  const form = screen.getByRole("group", { name: "Registrar no administración" });
  const scoped = within(form);
  const time = scoped.getByRole("group", { name: "Momento real de la actuación · hora dominicana" });
  fireEvent.change(within(time).getByLabelText("Fecha"), { target: { value: "2026-12-22" } });
  fireEvent.change(within(time).getByLabelText("Hora (1–12)"), { target: { value: "10" } });
  fireEvent.change(within(time).getByLabelText("Minutos"), { target: { value: "30" } });
  fireEvent.change(within(time).getByLabelText("AM/PM"), { target: { value: "AM" } });
  fireEvent.change(scoped.getByLabelText("Motivo de no administración"), { target: { value: "Motivo ficticio no completado" } });
  fireEvent.click(scoped.getByRole("button", { name: "Registrar no administración" }));
  await screen.findByRole("heading", { name: "Dosis 1 · Pendiente de resolución médica" });
  expect(screen.getByText(/Medicina debe resolver o reprogramar/)).toBeVisible();
  expect(screen.queryByRole("button", { name: "Registrar administración" })).not.toBeInTheDocument();
  const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
  expect(JSON.parse(String(init.body))).toEqual({ actual_at: "2026-12-22T10:30:00-04:00", reason: "Motivo ficticio no completado" });
});
it("no permite administrar mientras la dosis espera resolución médica", () => {
  const current = medicationEpisode(); current.medication_orders!.orders[0].doses[0].state = "REVIEW_REQUIRED";
  render(<Harness user={medicationNurse} initial={current} />);
  expect(screen.queryByRole("button", { name: "Registrar administración" })).not.toBeInTheDocument();
});
it("restaura los campos de la programación sin confirmar una administración automáticamente", async () => {
  saveSpecimenDraft(medicationDoctor, "/episodes/42/medication-orders", '"medication-0"', { medication: "Borrador ficticio", dose: "Dosis escrita", route: "Vía escrita", plan_kind: "REPEATED", dose_count: "4", interval_value: "3", interval_unit: "HOURS", reason: "Motivo guardado" }, true);
  render(<Harness />); fireEvent.click(screen.getByText("Guardar indicación de medicamento", { selector: "summary" }));
  await waitFor(() => expect(screen.getByLabelText("Medicamento indicado")).toHaveValue("Borrador ficticio"));
  expect(screen.getByLabelText("Cantidad de dosis")).toHaveValue(4);
  expect(screen.getByLabelText("Intervalo entre dosis")).toHaveValue(3);
});
it("ignora una respuesta tardía tras cambiar de episodio", async () => {
  let finish!: (value: Response) => void;
  vi.stubGlobal("fetch", vi.fn(() => new Promise<Response>(done => { finish = done; })));
  const updated = vi.fn();
  function Bound({ episode }: { episode: Episode }) { const operations = usePendingOperations(); return <MedicationOrdersPanel episode={episode} user={medicationDoctor} operations={operations} onUpdated={updated} />; }
  const view = render(<Bound episode={medicationEpisode()} />); fillCreate(); fireEvent.click(screen.getByRole("button", { name: "Guardar indicación de medicamento" }));
  view.rerender(<Bound episode={{ ...medicationEpisode(), id: 43 }} />);
  await act(async () => finish(response(medicationEpisode())));
  expect(updated).not.toHaveBeenCalled();
});
