import { useState } from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import PatientIdentityReview from "./PatientIdentityReview";
import IdentityCorrectionForm from "./IdentityCorrectionForm";
import PatientIdentity from "./PatientIdentity";
import { usePendingOperations } from "../hooks/usePendingOperations";
import { useVersionedWrites } from "../hooks/useVersionedWrites";
import type { Episode, IdentityReview } from "../types/clinical";

const episode: Episode = { id: 42, patient_id: 8, name: "Persona ficticia", birth_date: "1990-01-01", document: "DOC-FICTICIO",
  identity_status: "VERIFIED", identity_version: '"id-v1"', qr_token: "qr-ficticio", status: "ACTIVE", priority: 3,
  location: "Consulta", started_at: "2026-12-09T12:00:00Z", vitals: [], alerts: [], tasks: [], events: [] };
const review: IdentityReview = { patient_id: 8, identity_version: episode.identity_version!, review_version: '"review-v1"',
  proposed: { name: episode.name, birth_date: episode.birth_date!, document: episode.document! },
  candidates: [{ id: 9, name: episode.name, birth_date: episode.birth_date!, document: "OTHER-DOC", can_confirm_distinct: true, resolved: false }], history: [] };
const response = (data: unknown, status = 200) => ({ ok: status < 400, status, json: async () => data }) as Response;
function Harness({ role = "ADMISSION", mode = "review", initial = episode }: { role?: string; mode?: string; initial?: Episode }) {
  const [current, update] = useState(initial);
  const operations = usePendingOperations(); const writes = useVersionedWrites();
  const props = { episode: current, user: { username: "archivo", role, access_token: "ficticio" }, operations, onUpdated: update };
  return mode === "correction" ? <IdentityCorrectionForm {...props} /> : mode === "provisional" ?
    <PatientIdentity {...props} writes={writes} onSaved={() => {}} /> : <PatientIdentityReview {...props} />;
}
async function consult() {
  fireEvent.click(screen.getByText("Coincidencias entre fichas e historial del cotejo"));
  fireEvent.click(screen.getByRole("button", { name: "Consultar coincidencias actuales" }));
  await screen.findByText("Otra ficha: Persona ficticia");
}
function approve() {
  fireEvent.click(screen.getByRole("checkbox", { name: /Cotejé ambas identidades/ }));
  fireEvent.change(screen.getByLabelText("Fuente del cotejo de ambas identidades"), { target: { value: "Documentos ficticios cotejados" } });
  fireEvent.change(screen.getByLabelText("Motivo para distinguir las fichas"), { target: { value: "Son dos personas ficticias diferentes" } });
}
afterEach(() => vi.unstubAllGlobals());

it.each(["RECEPTION", "DOCTOR", "NURSE", "LAB", "ACCOUNT_ADMIN"])("oculta el cotejo a %s", role => {
  render(<Harness role={role} />);
  expect(screen.queryByText("Coincidencias entre fichas e historial del cotejo")).not.toBeInTheDocument();
});
it("supervisor consulta sin confirmar", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => response(review))); render(<Harness role="SUPERVISOR" />);
  fireEvent.click(screen.getByText("Coincidencias entre fichas e historial del cotejo"));
  fireEvent.click(screen.getByRole("button", { name: "Consultar coincidencias actuales" }));
  expect(await screen.findByText(/Solo Admisión\/archivo puede confirmar/)).toBeVisible();
  expect(screen.queryByRole("button", { name: "Confirmar personas distintas" })).not.toBeInTheDocument();
});
it("compara documentos, exige cotejo y confirma con versión y clave", async () => {
  let saved = false;
  const fetchMock = vi.fn(async (input, init) => {
    if (init?.method === "POST") { saved = true; return response(episode); }
    if (String(input).endsWith("identity-review")) return response(saved ? { ...review, candidates: [{ ...review.candidates[0], resolved: true }] } : review);
    return response(episode);
  });
  vi.stubGlobal("fetch", fetchMock); render(<Harness />); await consult();
  expect(screen.getByText(/Documento: OTHER-DOC/)).toBeVisible();
  expect(screen.getByRole("checkbox")).toBeRequired();
  approve(); fireEvent.click(screen.getByRole("button", { name: "Confirmar personas distintas" }));
  expect(await screen.findByText(/Cotejo guardado: personas distintas/)).toBeVisible();
  const [, init] = fetchMock.mock.calls.find(([, init]) => init?.method === "POST")!;
  expect(JSON.parse(init.body)).toEqual({ review_version: review.review_version, patient_ids: [9],
    reason: "Son dos personas ficticias diferentes", verification_source: "Documentos ficticios cotejados" });
  expect(new Headers(init.headers).get("If-Match")).toBe(episode.identity_version);
  expect(new Headers(init.headers).get("Idempotency-Key")).toBeTruthy();
});
it("bloquea documentos coincidentes y muestra decisiones antiguas sin ocultarlas", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => response({ ...review,
    candidates: [{ ...review.candidates[0], document: episode.document, can_confirm_distinct: false }],
    history: [{ id: 1, current: false, episode_id: 42, username: "archivo", created_at: "2026-12-21T16:00:00Z",
      reason: "Cotejo anterior ficticio", verification_source: "Fuente anterior ficticia", identities: [{ patient_id: 9, ...review.proposed }] }],
  }))); render(<Harness />); await consult();
  expect(screen.getByRole("button", { name: "Confirmar personas distintas" })).toBeDisabled();
  expect(screen.getByText(/Requiere nuevo cotejo: cambiaron los datos/)).toBeVisible();
  expect(screen.getByText("Fuente: Fuente anterior ficticia")).toBeVisible();
});
it.each(["correction", "provisional"])("%s conserva los campos y coteja antes de reenviar", async mode => {
  const fetchMock = vi.fn<(input: RequestInfo | URL, init?: RequestInit) => Promise<Response>>(async () => response({ detail: { code: "identity_requires_review", message: "Coteja ambas fichas", review } }, 409));
  vi.stubGlobal("fetch", fetchMock); render(<Harness mode={mode} initial={{ ...episode, identity_status: mode === "provisional" ? "PROVISIONAL" : "VERIFIED" }} />);
  if (mode === "correction") fireEvent.click(screen.getByText("Rectificar datos de identidad"));
  fireEvent.change(screen.getByLabelText(mode === "correction" ? "Fuente de comprobación" : "Fuente de verificación"), { target: { value: "Fuente ficticia de identidad" } });
  fireEvent.change(screen.getByLabelText(mode === "correction" ? "Motivo de la rectificación" : "Motivo de la confirmación"), { target: { value: "Motivo ficticio de identidad" } });
  const button = screen.getByRole("button", { name: mode === "correction" ? "Guardar rectificación de identidad" : "Confirmar identidad verificada" });
  fireEvent.click(button); await screen.findByRole("checkbox"); approve();
  fireEvent.click(button);
  await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
  expect(JSON.parse(String(fetchMock.mock.calls[1][1]!.body)).distinct_review.patient_ids).toEqual([9]);
  expect(JSON.parse(String(fetchMock.mock.calls[1][1]!.body)).reason).toBe("Motivo ficticio de identidad");
  expect(new Headers(fetchMock.mock.calls[0][1]!.headers).get("Idempotency-Key")).not.toBe(new Headers(fetchMock.mock.calls[1][1]!.headers).get("Idempotency-Key"));
});
it("cambiar los datos propuestos retira la aprobación anterior", async () => {
  vi.stubGlobal("fetch", vi.fn<(input: RequestInfo | URL, init?: RequestInit) => Promise<Response>>(async () => response({ detail: { code: "identity_requires_review", message: "Coteja ambas fichas", review } }, 409)));
  render(<Harness mode="correction" />); fireEvent.click(screen.getByText("Rectificar datos de identidad"));
  fireEvent.change(screen.getByLabelText("Fuente de comprobación"), { target: { value: "Fuente ficticia" } });
  fireEvent.change(screen.getByLabelText("Motivo de la rectificación"), { target: { value: "Motivo ficticio" } });
  fireEvent.click(screen.getByRole("button", { name: "Guardar rectificación de identidad" }));
  await screen.findByRole("checkbox"); approve();
  fireEvent.input(screen.getByLabelText("Documento corregido"), { target: { value: "DOC-DIFERENTE" } });
  expect(screen.getByText(/Cambiaste los datos cotejados/)).toBeVisible();
  expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
});
it("ignora una consulta que llega después de desmontar", async () => {
  let finish!: (value: Response) => void;
  vi.stubGlobal("fetch", vi.fn(() => new Promise<Response>(done => { finish = done; })));
  const view = render(<Harness />); fireEvent.click(screen.getByText("Coincidencias entre fichas e historial del cotejo"));
  fireEvent.click(screen.getByRole("button", { name: "Consultar coincidencias actuales" })); view.unmount();
  await act(async () => finish(response(review)));
  expect(screen.queryByText(/Otra ficha:/)).not.toBeInTheDocument();
});
