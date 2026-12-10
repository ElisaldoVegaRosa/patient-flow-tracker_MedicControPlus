import { useState } from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import IdentityCorrectionForm from "./IdentityCorrectionForm";
import { usePendingOperations } from "../hooks/usePendingOperations";
import { readSpecimenDraft, saveSpecimenDraft } from "../session/specimenDrafts";
import type { Episode, User } from "../types/clinical";

const episode: Episode = { id: 42, patient_id: 8, name: "Persona ficticia", birth_date: "1990-01-01", document: "DOC-FICTICIO",
  identity_status: "VERIFIED", identity_version: '"id-v1"', qr_token: "qr-ficticio", status: "ACTIVE", priority: 3,
  location: "Consulta", started_at: "2026-12-09T12:00:00Z", vitals: [], alerts: [], tasks: [], events: [] };
const archive = { username: "archivo", role: "ADMISSION", access_token: "ficticio" } as User;
const response = (body: unknown, status = 200) => ({ ok: status < 400, status, json: async () => body }) as Response;
function Harness({ initial = episode, user = archive }: { initial?: Episode; user?: User }) {
  const [current, setCurrent] = useState(initial);
  const operations = usePendingOperations();
  return <><p>Identidad actual: {current.name}</p><IdentityCorrectionForm episode={current} user={user} operations={operations} onUpdated={setCurrent} /></>;
}
function openAndFill() {
  fireEvent.click(screen.getByText("Rectificar datos de identidad"));
  fireEvent.change(screen.getByLabelText("Nombre corregido"), { target: { value: "Nombre ficticio corregido" } });
  fireEvent.change(screen.getByLabelText("Fuente de comprobación"), { target: { value: "Documento ficticio cotejado" } });
  fireEvent.change(screen.getByLabelText("Motivo de la rectificación"), { target: { value: "Error ficticio de tipeo" } });
}
const submit = () => fireEvent.click(screen.getByRole("button", { name: "Guardar rectificación de identidad" }));
afterEach(() => vi.unstubAllGlobals());

it.each(["RECEPTION", "NURSE", "DOCTOR", "LAB", "SUPERVISOR", "ACCOUNT_ADMIN"])("no permite rectificar al perfil %s", role => {
  render(<Harness user={{ ...archive, role }} />);
  expect(screen.queryByText("Rectificar datos de identidad")).not.toBeInTheDocument();
});
it("reserva la confirmación provisional a su formulario original", () => {
  render(<Harness initial={{ ...episode, identity_status: "PROVISIONAL" }} />);
  expect(screen.queryByText("Rectificar datos de identidad")).not.toBeInTheDocument();
});
it.each(["ACTIVE", "CLOSED", "ANNULLED"])("rectifica episodio %s sin modificar su estado y sin doble envío", async status => {
  const corrected = { ...episode, status, name: "Nombre ficticio corregido", identity_version: '"id-v2"' };
  let finish!: (value: Response) => void;
  const fetchMock = vi.fn(() => new Promise<Response>(done => { finish = done; })); vi.stubGlobal("fetch", fetchMock);
  render(<Harness initial={{ ...episode, status }} />); openAndFill();
  const button = screen.getByRole("button", { name: "Guardar rectificación de identidad" });
  fireEvent.click(button); fireEvent.click(button);
  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("button", { name: "Guardando…" })).toBeDisabled();
  const [url, init] = (fetchMock.mock.calls as unknown as [string, RequestInit][])[0];
  expect(url).toContain("/episodes/42/identity-correction"); expect(init.method).toBe("PATCH");
  expect(new Headers(init.headers).get("If-Match")).toBe(episode.identity_version);
  expect(new Headers(init.headers).get("Idempotency-Key")).toBeTruthy();
  expect(JSON.parse(String(init.body))).toEqual({ name: corrected.name, document: episode.document, birth_date: episode.birth_date,
    verification_source: "Documento ficticio cotejado", reason: "Error ficticio de tipeo" });
  await act(async () => finish(response(corrected)));
  expect(await screen.findByText("Rectificación de identidad guardada.")).toBeInTheDocument();
  expect(screen.getByText(`Identidad actual: ${corrected.name}`)).toBeInTheDocument();
  expect(screen.getByLabelText("Motivo de la rectificación")).toHaveValue("");
});
it("conserva el borrador ante coincidencia con otra ficha sin reintentar", async () => {
  const fetchMock = vi.fn(async (_input, init) => init?.method === "PATCH" ? response({ detail: { code: "identity_requires_review", message: "Otra ficha requiere revisión" } }, 409) : response(episode));
  vi.stubGlobal("fetch", fetchMock); render(<Harness />); openAndFill(); submit();
  expect(await screen.findByRole("alert")).toHaveTextContent("Otra ficha requiere revisión");
  await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
  expect(screen.getByLabelText("Nombre corregido")).toHaveValue("Nombre ficticio corregido");
  expect(screen.getByLabelText("Motivo de la rectificación")).toHaveValue("Error ficticio de tipeo");
});
it("consulta el conflicto y exige revisar la nueva identidad antes de usar su versión", async () => {
  const current = { ...episode, name: "Nombre de otra sesión", identity_version: '"id-v2"' };
  const fetchMock = vi.fn(async (_input, init) => init?.method === "PATCH" ? response({ detail: { code: "version_conflict", message: "Datos modificados" } }, 409) : response(current));
  vi.stubGlobal("fetch", fetchMock); render(<Harness />); openAndFill(); submit();
  expect(await screen.findByText(/Identidad actual: Nombre de otra sesión/)).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Guardar rectificación de identidad" })).toBeDisabled();
  expect(screen.getByLabelText("Nombre corregido")).toHaveValue("Nombre ficticio corregido");
  fireEvent.click(screen.getByRole("button", { name: "He revisado los cambios; usar versión actual" }));
  expect(screen.getByRole("button", { name: "Guardar rectificación de identidad" })).toBeEnabled();
});
it("mantiene los campos y bloquea guardar si no logra consultar datos actuales", async () => {
  const fetchMock = vi.fn(async (_input, init) => {
    if (init?.method === "PATCH") return response({ detail: { code: "version_conflict", message: "Datos modificados" } }, 409);
    throw new TypeError("Failed to fetch");
  });
  vi.stubGlobal("fetch", fetchMock); render(<Harness />); openAndFill(); submit();
  expect(await screen.findByText(/No se pudieron consultar los datos actuales/)).toBeInTheDocument();
  expect(screen.getByLabelText("Nombre corregido")).toHaveValue("Nombre ficticio corregido");
  expect(screen.getByRole("button", { name: "Guardar rectificación de identidad" })).toBeDisabled();
});
it("restaura borrador solo para cuenta, episodio y acción correspondientes", async () => {
  saveSpecimenDraft(archive, "/episodes/42/identity-correction", episode.identity_version!, {
    name: "Borrador ficticio", birth_date: "1990-01-02", document: "DOC-CORRECTED", verification_source: "Fuente ficticia", reason: "Motivo ficticio",
  }, true);
  render(<Harness />); fireEvent.click(screen.getByText("Rectificar datos de identidad"));
  await waitFor(() => expect(screen.getByLabelText("Nombre corregido")).toHaveValue("Borrador ficticio"));
  expect(readSpecimenDraft(archive, "/episodes/43/identity-correction").draft).toBeUndefined();
  expect(readSpecimenDraft(archive, "/episodes/42/identity").draft).toBeUndefined();
  expect(readSpecimenDraft({ ...archive, username: "otra.cuenta" }, "/episodes/42/identity-correction").draft).toBeUndefined();
});
it("no aplica una respuesta tardía después de cambiar de episodio", async () => {
  let finish!: (value: Response) => void;
  vi.stubGlobal("fetch", vi.fn(() => new Promise<Response>(done => { finish = done; })));
  const updated = vi.fn();
  function Bound({ value }: { value: Episode }) { const operations = usePendingOperations(); return <IdentityCorrectionForm episode={value} user={archive} operations={operations} onUpdated={updated} />; }
  const view = render(<Bound value={episode} />); openAndFill(); submit();
  view.rerender(<Bound value={{ ...episode, id: 43 }} />);
  await act(async () => finish(response({ ...episode, name: "Respuesta tardía ficticia" })));
  expect(updated).not.toHaveBeenCalled();
});
