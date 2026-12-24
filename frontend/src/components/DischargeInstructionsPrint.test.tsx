import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { DischargeInstructionsData } from "../types/clinical";
import { instructionsData, instructionsEpisode, instructionsUser, instruction } from "../test/dischargeInstructionsFixtures";
import DischargeInstructionsPrint from "./DischargeInstructionsPrint";
import { usePendingOperations } from "../hooks/usePendingOperations";

const mocks = vi.hoisted(() => ({ api: vi.fn(), revision: 0, uncertain: false }));
vi.mock("../api/client", () => ({ api: mocks.api, getSessionRevision: () => mocks.revision, isSessionInterruption: () => false,
  getUncertainWrites: () => mocks.uncertain ? [{}] : [], WRITE_RESULTS_EVENT: "write-results-test" }));
beforeEach(() => { mocks.api.mockReset().mockResolvedValue(instructionsData()); mocks.revision = 0; mocks.uncertain = false; vi.spyOn(window, "print").mockImplementation(() => {}); });
afterEach(() => vi.restoreAllMocks());
async function open() {
  fireEvent.click(screen.getByRole("button", { name: "Preparar indicaciones / PDF" }));
  const dialog = await screen.findByRole("dialog");
  await waitFor(() => expect(within(dialog).getByRole("button", { name: "Imprimir / guardar PDF" })).toBeEnabled());
  return dialog;
}
const print = () => fireEvent.click(screen.getByRole("button", { name: "Imprimir / guardar PDF" }));

it.each(["DOCTOR", "NURSE", "SUPERVISOR"])("%s consulta una hoja limitada a indicaciones y comprueba antes de imprimir", async role => {
  render(<DischargeInstructionsPrint episode={instructionsEpisode} user={{ ...instructionsUser, role }} />);
  const dialog = await open(); expect(dialog).toHaveTextContent(instruction.care_instructions);
  expect(dialog).toHaveTextContent("BORRADOR"); expect(dialog).not.toHaveTextContent(instructionsEpisode.qr_token);
  expect(mocks.api).toHaveBeenCalledWith("/episodes/42/discharge-instructions", { signal: expect.any(AbortSignal) });
  expect(window.print).not.toHaveBeenCalled(); print(); await waitFor(() => expect(window.print).toHaveBeenCalledOnce());
  expect(mocks.api).toHaveBeenCalledTimes(2);
});

it.each(["RECEPTION", "LAB", "ADMISSION"])("%s no recibe exportacion", role => {
  render(<DischargeInstructionsPrint episode={instructionsEpisode} user={{ ...instructionsUser, role }} />);
  expect(screen.queryByRole("button")).not.toBeInTheDocument(); expect(mocks.api).not.toHaveBeenCalled();
});

it("muestra una version posterior al alta sin imprimir versiones ni motivos anteriores", async () => {
  mocks.api.mockResolvedValue({ ...instructionsData({ ...instruction, after_discharge: true }), status: "CLOSED",
    history: [{ ...instruction, care_instructions: "ORIGINAL PRIVADO", reason: "MOTIVO PRIVADO" }],
    issue: { discharge_event_id: 10, episode_id: 42, version_id: 1, discharged_at: instruction.created_at } });
  render(<DischargeInstructionsPrint episode={instructionsEpisode} user={instructionsUser} />);
  const dialog = await open(); expect(dialog).toHaveTextContent("Versión posterior al alta"); expect(dialog).toHaveTextContent("Alta registrada:");
  expect(dialog).not.toHaveTextContent("ORIGINAL PRIVADO"); expect(dialog).not.toHaveTextContent("MOTIVO PRIVADO"); expect(dialog).not.toHaveTextContent("BORRADOR");
});

it("si cambia el texto actualiza la vista y exige revisar antes de imprimir", async () => {
  render(<DischargeInstructionsPrint episode={instructionsEpisode} user={instructionsUser} />); await open();
  mocks.api.mockResolvedValue(instructionsData({ ...instruction, id: 2, care_instructions: "Cambio ficticio" }));
  print(); await screen.findByText(/Los datos cambiaron/); expect(window.print).not.toHaveBeenCalled();
  expect(screen.getByRole("dialog")).toHaveTextContent("Cambio ficticio"); print(); await waitFor(() => expect(window.print).toHaveBeenCalledOnce());
});

it.each([{ ...instructionsData(), identity_matches: false }, instructionsData(null), { ...instructionsData(), status: "ANNULLED" }])("no imprime un documento sin datos vigentes o identidad revisada", async data => {
  render(<DischargeInstructionsPrint episode={instructionsEpisode} user={instructionsUser} />); await open();
  mocks.api.mockResolvedValue(data); print(); await screen.findByRole("alert");
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument(); expect(window.print).not.toHaveBeenCalled();
});

it("un error al comprobar cierra la vista y no imprime datos anteriores", async () => {
  render(<DischargeInstructionsPrint episode={instructionsEpisode} user={instructionsUser} />); await open();
  mocks.api.mockRejectedValue(new Error("Sin conexion ficticia")); print(); await screen.findByText("Sin conexion ficticia");
  expect(window.print).not.toHaveBeenCalled(); expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

it("rechaza una respuesta de otra sesion", async () => {
  let resolve!: (value: DischargeInstructionsData) => void;
  mocks.api.mockReturnValue(new Promise<DischargeInstructionsData>(done => { resolve = done; }));
  render(<DischargeInstructionsPrint episode={instructionsEpisode} user={instructionsUser} />);
  fireEvent.click(screen.getByRole("button", { name: "Preparar indicaciones / PDF" })); mocks.revision++;
  await act(async () => resolve(instructionsData())); expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

it("encierra el foco y restaura el boton al cerrar con Escape", async () => {
  const root = document.createElement("div"); root.id = "root"; document.body.append(root);
  const view = render(<DischargeInstructionsPrint episode={instructionsEpisode} user={instructionsUser} />, { container: root });
  await open(); expect(root.inert).toBe(true); expect(screen.getByRole("button", { name: "Cerrar vista previa" })).toHaveFocus();
  fireEvent.keyDown(document, { key: "Tab" }); expect(screen.getByRole("button", { name: "Imprimir / guardar PDF" })).toHaveFocus();
  fireEvent.keyDown(document, { key: "Escape" }); expect(root.inert).toBe(false); expect(screen.getByRole("button", { name: "Preparar indicaciones / PDF" })).toHaveFocus();
  view.unmount(); root.remove();
});

it("espera a resolver operaciones con resultado incierto antes de imprimir", async () => {
  render(<DischargeInstructionsPrint episode={instructionsEpisode} user={instructionsUser} />); await open();
  act(() => { mocks.uncertain = true; window.dispatchEvent(new Event("write-results-test")); });
  expect(screen.getByRole("button", { name: "Imprimir / guardar PDF" })).toBeDisabled();
  print(); expect(mocks.api).toHaveBeenCalledTimes(1); expect(window.print).not.toHaveBeenCalled();
});

it("comparte el bloqueo con los guardados del episodio", () => {
  function Harness() {
    const operations = usePendingOperations();
    return <><button onClick={() => operations.start("guardado-ficticio")}>Simular guardado pendiente</button>
      <DischargeInstructionsPrint episode={instructionsEpisode} user={instructionsUser} operations={operations} /></>;
  }
  render(<Harness />); fireEvent.click(screen.getByRole("button", { name: "Simular guardado pendiente" }));
  expect(screen.getByRole("button", { name: "Preparar indicaciones / PDF" })).toBeDisabled(); expect(mocks.api).not.toHaveBeenCalled();
});
