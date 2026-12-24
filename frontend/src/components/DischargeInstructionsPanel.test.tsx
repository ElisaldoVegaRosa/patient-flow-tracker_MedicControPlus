import { useState } from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { establishSession } from "../api/client";
import { usePendingOperations } from "../hooks/usePendingOperations";
import type { User } from "../types/clinical";
import { instructionsData, instructionsEpisode, instructionsUser, instruction } from "../test/dischargeInstructionsFixtures";
import { readSpecimenDraft } from "../session/specimenDrafts";
import { notifyOperationalConfirmation } from "../session/operationalWrites";
import DischargeInstructionsPanel from "./DischargeInstructionsPanel";

const response = (value: unknown, status = 200) => ({ ok: status < 400, status, json: async () => value }) as Response;
const path = "/episodes/42/discharge-instructions";
function Harness({ user = instructionsUser, active = true }: { user?: User; active?: boolean }) {
  const [episode, onUpdated] = useState(instructionsEpisode);
  const operations = usePendingOperations();
  return <DischargeInstructionsPanel {...{ episode, user, operations, onUpdated }} autoLoad={active} />;
}
const fields = ["Cuidados e indicaciones tras el alta", "Seguimiento previsto", "Cuándo regresar al centro"];
const fill = () => fields.forEach((label, index) => fireEvent.change(screen.getByLabelText(label), { target: { value: [instruction.care_instructions, instruction.followup_instructions, instruction.return_instructions][index] } }));
beforeEach(() => { establishSession("sesion-ficticia"); vi.stubGlobal("fetch", vi.fn(async () => response(instructionsData(null)))); });
afterEach(() => { vi.unstubAllGlobals(); sessionStorage.clear(); });

it("consulta solo al abrir y conserva el borrador al volver y al montar de nuevo", async () => {
  const view = render(<Harness active={false} />); expect(fetch).not.toHaveBeenCalled();
  view.rerender(<Harness />); await screen.findByLabelText(fields[0]); fill();
  view.rerender(<Harness active={false} />); expect(screen.getByLabelText(fields[0])).toHaveValue(instruction.care_instructions);
  expect(readSpecimenDraft(instructionsUser, path).draft?.fields.care_instructions).toBe(instruction.care_instructions);
  view.unmount(); render(<Harness />); await screen.findByLabelText(fields[0]);
  expect(screen.getByLabelText(fields[2])).toHaveValue(instruction.return_instructions);
});

it.each(["RECEPTION", "LAB", "ADMISSION"])("%s no consulta ni recibe la pantalla", role => {
  render(<Harness user={{ ...instructionsUser, role }} />); expect(fetch).not.toHaveBeenCalled(); expect(screen.queryByRole("heading")).not.toBeInTheDocument();
});

it.each(["NURSE", "SUPERVISOR", "DOCTOR"])("%s consulta sin editar si no tiene permiso", async role => {
  vi.stubGlobal("fetch", vi.fn(async () => response({ ...instructionsData(), can_write: false })));
  render(<Harness user={{ ...instructionsUser, role }} />); await screen.findByRole("heading", { name: "Versión vigente #1" });
  expect(screen.queryByRole("textbox")).not.toBeInTheDocument(); expect(screen.getByRole("button", { name: "Preparar indicaciones / PDF" })).toBeEnabled();
});

it("guarda tres textos con version e identificador y consulta la nueva version", async () => {
  let data = instructionsData(null);
  const fetchMock = vi.fn(async (_: RequestInfo | URL, init?: RequestInit) => {
    if (init?.method === "POST") { data = { ...instructionsData(), version: '"v2"' }; return response({ ...instructionsEpisode, discharge_instruction_count: 1 }); }
    return response(data);
  }); vi.stubGlobal("fetch", fetchMock); render(<Harness />);
  await screen.findByLabelText(fields[0]); fill();
  fireEvent.click(screen.getByRole("button", { name: "Guardar indicaciones de alta" }));
  await screen.findByRole("heading", { name: "Versión vigente #1" });
  const write = fetchMock.mock.calls.find(([, init]) => init?.method === "POST")![1]!;
  expect(JSON.parse(String(write.body))).toEqual({ care_instructions: instruction.care_instructions, followup_instructions: instruction.followup_instructions, return_instructions: instruction.return_instructions, reason: null });
  expect(new Headers(write.headers).get("If-Match")).toBe('"v1"'); expect(new Headers(write.headers).get("Idempotency-Key")).toBeTruthy();
  expect(readSpecimenDraft(instructionsUser, path).draft).toBeUndefined();
  expect(screen.getByLabelText("Motivo de la nueva versión")).toBeRequired();
});

it("conserva ediciones posteriores al confirmar la operacion original", async () => {
  render(<Harness />); await screen.findByLabelText(fields[0]); fill();
  const body = JSON.stringify(readSpecimenDraft(instructionsUser, path).draft!.fields);
  fireEvent.change(screen.getByLabelText(fields[0]), { target: { value: "Edicion posterior ficticia" } });
  act(() => notifyOperationalConfirmation(path, body));
  await waitFor(() => expect(screen.getByLabelText(fields[0])).toHaveValue("Edicion posterior ficticia"));
  expect(readSpecimenDraft(instructionsUser, path).draft?.fields.care_instructions).toBe("Edicion posterior ficticia");
});

it("confirmar la primera version conserva un motivo escrito para la siguiente", async () => {
  let data = instructionsData(null);
  vi.stubGlobal("fetch", vi.fn(async () => response(data)));
  render(<Harness />); await screen.findByLabelText(fields[0]); fill();
  const body = JSON.stringify({ ...readSpecimenDraft(instructionsUser, path).draft!.fields, reason: null });
  data = { ...instructionsData(), version: '"v2"' };
  fireEvent.click(screen.getByRole("button", { name: "Actualizar indicaciones" }));
  const reason = await screen.findByLabelText("Motivo de la nueva versión");
  fireEvent.change(reason, { target: { value: "Motivo posterior ficticio" } });
  act(() => notifyOperationalConfirmation(path, body));
  await waitFor(() => expect(reason).toHaveValue("Motivo posterior ficticio"));
  expect(readSpecimenDraft(instructionsUser, path).draft?.fields.reason).toBe("Motivo posterior ficticio");
});

it("actualizar con error conserva textos y bloquea el guardado hasta consultar", async () => {
  const fetchMock = vi.fn().mockResolvedValueOnce(response(instructionsData(null))).mockRejectedValue(new TypeError("Failed to fetch"));
  vi.stubGlobal("fetch", fetchMock); render(<Harness />); await screen.findByLabelText(fields[0]); fill();
  fireEvent.click(screen.getByRole("button", { name: "Actualizar indicaciones" }));
  await screen.findByRole("alert"); expect(screen.getByLabelText(fields[0])).toHaveValue(instruction.care_instructions);
  expect(screen.getByRole("button", { name: "Guardar indicaciones de alta" })).toBeDisabled();
});

it("una rectificacion posterior al alta exige motivo y conserva el original en auditoria", async () => {
  const corrected = { ...instruction, id: 2, previous_id: 1, reason: "Motivo ficticio", after_discharge: true, care_instructions: "Cuidados rectificados ficticios" };
  vi.stubGlobal("fetch", vi.fn(async () => response({ ...instructionsData(corrected), status: "CLOSED", history: [corrected, instruction], issue: { discharge_event_id: 10, episode_id: 42, version_id: 1, discharged_at: instruction.created_at } })));
  render(<Harness />); await screen.findByLabelText("Motivo de la nueva versión");
  fireEvent.click(screen.getByText("Versiones anteriores y auditoría (2)"));
  expect(screen.getByText("Versión #1 · Vinculada al alta")).toBeVisible(); expect(screen.getByText("Motivo: Motivo ficticio")).toBeVisible();
});
