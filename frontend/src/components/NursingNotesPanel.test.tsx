import { useState } from "react";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { establishSession } from "../api/client";
import { usePendingOperations } from "../hooks/usePendingOperations";
import type { Episode, User } from "../types/clinical";
import { nursingData, nursingEpisode, nursingUser, originalNursingNote } from "../test/nursingNotesFixtures";
import { openEpisodeSection } from "../test/episodeNavigation";
import NursingNotesPanel from "./NursingNotesPanel";
import EpisodePage from "../pages/EpisodePage";

const response = (value: unknown, status = 200) => ({ ok: status < 400, status, json: async () => value }) as Response;
function Harness({ user = nursingUser, initial = nursingEpisode, active = true }: { user?: User; initial?: Episode; active?: boolean }) {
  const [episode, onUpdated] = useState(initial); const operations = usePendingOperations();
  return <NursingNotesPanel autoLoad={active} {...{ episode, user, operations, onUpdated }} />;
}
const panel = () => within(screen.getByRole("region", { name: "Notas de evolución de enfermería" }));
const fill = (text = "Nueva observación ficticia") => fireEvent.change(panel().getByLabelText("Nota de evolución"), { target: { value: text } });
beforeEach(() => { establishSession("sesion-ficticia"); vi.stubGlobal("fetch", vi.fn(async () => response(nursingData()))); });
afterEach(() => { vi.unstubAllGlobals(); sessionStorage.clear(); });

it("consulta solo al abrir la pantalla y mantiene lo consultado al volver", async () => {
  const view = render(<Harness active={false} />); expect(fetch).not.toHaveBeenCalled();
  view.rerender(<Harness active />); await screen.findByText(originalNursingNote.current_note, { selector: "p" });
  view.rerender(<Harness active={false} />); expect(fetch).toHaveBeenCalledTimes(1);
});

it.each(["RECEPTION", "LAB", "ADMISSION"])("%s no recibe notas ni realiza consultas", role => {
  render(<Harness user={{ ...nursingUser, role }} />); expect(fetch).not.toHaveBeenCalled(); expect(screen.queryByRole("heading")).not.toBeInTheDocument();
});

it.each(["DOCTOR", "SUPERVISOR"])("%s consulta sin controles de escritura", async role => {
  render(<Harness user={{ ...nursingUser, role }} />); await screen.findByText(originalNursingNote.current_note, { selector: "p" });
  expect(screen.queryByRole("textbox")).not.toBeInTheDocument(); expect(screen.queryByText("Rectificar mi nota de evolución")).not.toBeInTheDocument();
});

it("guarda una nota con un solo texto y conserva versión e identificador de operación", async () => {
  let data = nursingData([]);
  const fetchMock = vi.fn(async (_: RequestInfo | URL, init?: RequestInit) => {
    if (init?.method === "POST") { data = nursingData([{ ...originalNursingNote, note: "Nueva observación ficticia", current_note: "Nueva observación ficticia" }]); return response({ ...nursingEpisode }); }
    return response(data);
  }); vi.stubGlobal("fetch", fetchMock); render(<Harness />);
  await screen.findByLabelText("Nota de evolución"); fill();
  expect(panel().queryByLabelText("Motivo de la rectificación")).not.toBeInTheDocument();
  fireEvent.click(panel().getByRole("button", { name: "Guardar evolución de enfermería" }));
  await screen.findByText("Nueva observación ficticia", { selector: "p" });
  const writes = fetchMock.mock.calls.filter(([, init]) => init?.method === "POST"); expect(writes).toHaveLength(1);
  expect(JSON.parse(String(writes[0][1]?.body))).toEqual({ note: "Nueva observación ficticia" });
  expect(new Headers(writes[0][1]?.headers).get("If-Match")).toBe('"crear-v1"');
  expect(new Headers(writes[0][1]?.headers).get("Idempotency-Key")).toBeTruthy();
  expect(panel().getByLabelText("Nota de evolución")).toHaveValue("");
});

it("rectifica con motivo sin borrar el original ni la fecha o autora", async () => {
  let data = nursingData();
  const fetchMock = vi.fn(async (_: RequestInfo | URL, init?: RequestInit) => {
    if (init?.method === "PATCH") {
      data = nursingData([{ ...originalNursingNote, current_note: "Nota rectificada ficticia", version: '"nota-v2"', changes: [{ id: 1, note_id: 1, old_value: originalNursingNote.note, new_value: "Nota rectificada ficticia", reason: "Corrección ficticia", username: "enfermeria", created_at: "2026-12-23T13:00:00Z" }] }]);
      return response({ ...nursingEpisode });
    }
    return response(data);
  }); vi.stubGlobal("fetch", fetchMock); render(<Harness />); await screen.findByText(originalNursingNote.current_note, { selector: "p" });
  fireEvent.click(screen.getByText("Rectificar mi nota de evolución"));
  fireEvent.change(screen.getByLabelText("Nota de evolución rectificada"), { target: { value: "Nota rectificada ficticia" } });
  fireEvent.change(screen.getByLabelText("Motivo de la rectificación"), { target: { value: "Corrección ficticia" } });
  fireEvent.click(screen.getByRole("button", { name: "Guardar rectificación de evolución" }));
  await screen.findByText("Nota rectificada ficticia", { selector: "p" });
  fireEvent.click(screen.getByText("Original y rectificaciones (1)"));
  expect(screen.getByText(`Original: ${originalNursingNote.note}`)).toBeVisible();
  expect(screen.getByText("Motivo: Corrección ficticia")).toBeVisible();
  const write = fetchMock.mock.calls.find(([, init]) => init?.method === "PATCH")!;
  expect(JSON.parse(String(write[1]?.body))).toEqual({ value: "Nota rectificada ficticia", reason: "Corrección ficticia" });
  expect(new Headers(write[1]?.headers).get("If-Match")).toBe('"nota-v1"');
});

it("una enfermera distinta consulta pero no rectifica una nota ajena", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => response({ ...nursingData([{ ...originalNursingNote, can_rectify: false }]), can_create: false })));
  render(<Harness user={{ ...nursingUser, username: "otra.enfermeria" }} />); await screen.findByText(originalNursingNote.current_note, { selector: "p" });
  expect(screen.queryByRole("textbox")).not.toBeInTheDocument(); expect(screen.getByText(/Acepta el relevo/)).toBeVisible();
});

it.each(["CLOSED", "ANNULLED"])("%s conserva las notas sin permitir escritura", async status => {
  vi.stubGlobal("fetch", vi.fn(async () => response({ ...nursingData([{ ...originalNursingNote, can_rectify: false }]), can_create: false })));
  render(<Harness initial={{ ...nursingEpisode, status }} />); await screen.findByText(originalNursingNote.current_note, { selector: "p" });
  expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
});

it("conserva el borrador al desmontar y lo aísla por cuenta", async () => {
  const view = render(<Harness />); await screen.findByLabelText("Nota de evolución"); fill("Borrador ficticio conservado"); view.unmount();
  const restored = render(<Harness />); expect(await screen.findByLabelText("Nota de evolución")).toHaveValue("Borrador ficticio conservado"); restored.unmount();
  render(<Harness user={{ ...nursingUser, username: "otra.enfermeria" }} />); expect(await screen.findByLabelText("Nota de evolución")).toHaveValue("");
});

it("volver a las tarjetas conserva campos aunque falle el almacenamiento", async () => {
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("storage blocked"); });
  render(<EpisodePage episode={nursingEpisode} user={nursingUser} updateEpisode={vi.fn()} showError={vi.fn()} />);
  expect(fetch).not.toHaveBeenCalled(); openEpisodeSection("Evolución de enfermería"); await screen.findByLabelText("Nota de evolución"); fill("Borrador sin almacenamiento");
  fireEvent.click(screen.getByRole("button", { name: "Volver al episodio" })); openEpisodeSection("Signos vitales");
  fireEvent.click(screen.getByRole("button", { name: "Volver al episodio" })); openEpisodeSection("Evolución de enfermería");
  expect(screen.getByLabelText("Nota de evolución")).toHaveValue("Borrador sin almacenamiento"); expect(fetch).toHaveBeenCalledTimes(1);
  expect(screen.getByText(/No se pudo conservar este borrador/)).toBeVisible();
});

it("una actualización fallida conserva la nota y el borrador y bloquea guardar", async () => {
  const fetchMock = vi.fn().mockResolvedValueOnce(response(nursingData())).mockRejectedValue(new TypeError("Failed to fetch"));
  vi.stubGlobal("fetch", fetchMock); render(<Harness />); await screen.findByLabelText("Nota de evolución"); fill();
  fireEvent.click(screen.getByRole("button", { name: "Actualizar evoluciones" }));
  await screen.findByText(/No se pudo actualizar la evolución/);
  expect(screen.getByText(originalNursingNote.current_note, { selector: "p" })).toBeVisible(); expect(screen.getByLabelText("Nota de evolución")).toHaveValue("Nueva observación ficticia");
  expect(screen.getByRole("button", { name: "Guardar evolución de enfermería" })).toBeDisabled();
});

it("un cambio de responsable conserva el borrador y exige revisión antes de guardar", async () => {
  const fetchMock = vi.fn().mockResolvedValueOnce(response(nursingData())).mockResolvedValue(response({ ...nursingData(), version: '"crear-v2"', can_create: false }));
  vi.stubGlobal("fetch", fetchMock); render(<Harness />); await screen.findByLabelText("Nota de evolución"); fill();
  fireEvent.click(screen.getByRole("button", { name: "Actualizar evoluciones" })); await screen.findByText(/Estos datos cambiaron/);
  expect(screen.getByLabelText("Nota de evolución")).toHaveValue("Nueva observación ficticia"); expect(screen.getByRole("button", { name: "Guardar evolución de enfermería" })).toBeDisabled();
});

it("bloquea paginar cuando hay un borrador para conservarlo aun sin almacenamiento", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => response({ ...nursingData(), total: 21 })));
  render(<Harness />); await screen.findByLabelText("Nota de evolución"); fill();
  expect(screen.getByRole("button", { name: "Página siguiente de evoluciones" })).toBeDisabled();
});

it("conserva una rectificación si otra nota la desplaza de la página durante una actualización", async () => {
  const fetchMock = vi.fn().mockResolvedValueOnce(response(nursingData())).mockResolvedValue(response(nursingData([{ ...originalNursingNote, id: 2, current_note: "Otra evolución ficticia" }])));
  vi.stubGlobal("fetch", fetchMock); render(<Harness />); await screen.findByText(originalNursingNote.current_note, { selector: "p" });
  fireEvent.click(screen.getByText("Rectificar mi nota de evolución"));
  fireEvent.change(screen.getByLabelText("Nota de evolución rectificada"), { target: { value: "Borrador que debe conservarse" } });
  fireEvent.click(screen.getByRole("button", { name: "Actualizar evoluciones" }));
  await screen.findByText(/Esta nota ya no aparece en la página actual/);
  const original = within(screen.getByRole("heading", { name: "Evolución #1" }).closest("article")!);
  expect(original.getByLabelText("Nota de evolución rectificada")).toHaveValue("Borrador que debe conservarse");
  expect(original.getByRole("button", { name: "Guardar rectificación de evolución" })).toBeDisabled();
});

it("bloquea volver al episodio durante un guardado y conserva la nota hasta confirmarlo", async () => {
  let finish!: (value: Response) => void;
  vi.stubGlobal("fetch", vi.fn(async (_: RequestInfo | URL, init?: RequestInit) => init?.method === "POST" ? new Promise<Response>(resolve => { finish = resolve; }) : response(nursingData())));
  render(<EpisodePage episode={nursingEpisode} user={nursingUser} updateEpisode={vi.fn()} showError={vi.fn()} />);
  openEpisodeSection("Evolución de enfermería"); await screen.findByLabelText("Nota de evolución"); fill();
  fireEvent.click(screen.getByRole("button", { name: "Guardar evolución de enfermería" }));
  expect(screen.getByRole("button", { name: "Volver al episodio" })).toBeDisabled();
  await act(async () => finish(response(nursingEpisode)));
  await waitFor(() => expect(screen.getByRole("button", { name: "Volver al episodio" })).toBeEnabled());
});
