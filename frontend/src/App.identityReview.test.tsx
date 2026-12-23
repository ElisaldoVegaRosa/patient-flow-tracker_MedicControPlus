import { openEpisodeSection } from "./test/episodeNavigation";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import App from "./App";
import type { Episode, IdentityReview } from "./types/clinical";
vi.mock("./components/EpisodePresence", () => ({ default: () => null }));
const episode: Episode = { id: 42, patient_id: 8, name: "Persona ficticia", birth_date: "1990-01-01", document: "DOC-FICTICIO",
  identity_status: "VERIFIED", identity_version: '"id-v1"', qr_token: "qr-ficticio", status: "ACTIVE", priority: 3,
  location: "Consulta", started_at: "2026-12-21T12:00:00Z", vitals: [], alerts: [], tasks: [], events: [] };
const review: IdentityReview = { patient_id: 8, identity_version: episode.identity_version!, review_version: '"review-v1"',
  proposed: { name: episode.name, birth_date: episode.birth_date!, document: episode.document! },
  candidates: [{ id: 9, name: episode.name, birth_date: episode.birth_date!, document: "OTHER-DOC", can_confirm_distinct: true, resolved: false }], history: [] };
const response = (data: unknown, status = 200) => ({ ok: status < 400, status, json: async () => data }) as Response;
afterEach(() => vi.unstubAllGlobals());

it.each([false, true].flatMap(provisional => [false, true].flatMap(later =>
  ["Consultar resultado", "Reintentar operación original"].map(action => ({ provisional, later, action })))))(
  "cotejo incierto provisional=$provisional, edición posterior=$later, $action", async ({ provisional, later, action }) => {
    localStorage.setItem("token", "ficticio");
    const initial = { ...episode, identity_status: provisional ? "PROVISIONAL" : "VERIFIED" };
    const completed = { ...episode, identity_version: provisional ? '"id-v2"' : episode.identity_version };
    let saved = false; let attempts = 0;
    const path = `/episodes/42/${provisional ? "identity" : "identity-review"}`;
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = new URL(String(input)).pathname;
      if (url === "/auth/me") return response({ username: "archivo", role: "ADMISSION" });
      if (url === "/dashboard") return response({ active: 1, open_alerts: 0, patients: [{ ...initial, open_alert_count: 0, pending_task_count: 0 }], requested_by: "archivo" });
      if (url === "/episodes/42") return response(saved ? completed : initial);
      if (url === "/identity/pending") return response({ patients: [], total: 0, requested_by: "archivo" });
      if (url === path && init?.method) {
        const body = JSON.parse(String(init.body));
        if (provisional && !body.distinct_review) return response({ detail: { code: "identity_requires_review", message: "Coteja ambas fichas", review } }, 409);
        if (++attempts === 1) throw new TypeError("Failed to fetch");
        saved = true; return response(completed);
      }
      if (url === "/episodes/42/identity-review") return response(saved ? { ...review, candidates: [{ ...review.candidates[0], resolved: true }] } : review);
      if (url === "/write-result") { saved = true; return response({ status: "confirmed", result: completed }); }
      throw new Error(`Petición inesperada: ${url}`);
    });
    vi.stubGlobal("fetch", fetchMock); const user = userEvent.setup(); render(<App />);
    await user.click(await screen.findByRole("button", { name: "Abrir" }));
    openEpisodeSection("Identidad y ubicación");
    if (provisional) {
      fireEvent.change(screen.getByLabelText("Fuente de verificación"), { target: { value: "Fuente ficticia de identidad" } });
      fireEvent.change(screen.getByLabelText("Motivo de la confirmación"), { target: { value: "Motivo ficticio de identidad" } });
      await user.click(screen.getByRole("button", { name: "Confirmar identidad verificada" }));
    } else {
      await user.click(screen.getByText("Coincidencias entre fichas e historial del cotejo"));
      await user.click(screen.getByRole("button", { name: "Consultar coincidencias actuales" }));
    }
    await user.click(await screen.findByRole("checkbox", { name: /Cotejé ambas identidades/ }));
    fireEvent.change(screen.getByLabelText("Fuente del cotejo de ambas identidades"), { target: { value: "Dos documentos ficticios" } });
    fireEvent.change(screen.getByLabelText("Motivo para distinguir las fichas"), { target: { value: "Personas ficticias diferentes" } });
    await user.click(screen.getByRole("button", { name: provisional ? "Confirmar identidad verificada" : "Confirmar personas distintas" }));
    await screen.findByRole("region", { name: "Guardados por confirmar" });
    const original = fetchMock.mock.calls.filter(([input, init]) => new URL(String(input)).pathname === path && init?.method).at(-1)![1]!;
    const label = provisional ? "Motivo de la confirmación" : "Motivo para distinguir las fichas";
    if (later) fireEvent.change(screen.getByLabelText(label), { target: { value: "Edición posterior ficticia" } });
    await user.click(screen.getByRole("button", { name: action }));
    await waitFor(() => expect(screen.queryByRole("region", { name: "Guardados por confirmar" })).not.toBeInTheDocument());
    if (provisional) {
      if (later) expect(screen.getByRole("region", { name: "Texto local conservado" })).toHaveTextContent("Edición posterior ficticia");
      else expect(screen.queryByLabelText(label)).not.toBeInTheDocument();
    } else {
      await screen.findByText(/No hay coincidencias pendientes de cotejo/);
      if (later) expect(screen.getByLabelText(label)).toHaveValue("Edición posterior ficticia");
    }
    const sends = fetchMock.mock.calls.filter(([input, init]) => new URL(String(input)).pathname === path && init?.method &&
      (!provisional || JSON.parse(String(init.body)).distinct_review));
    expect(sends).toHaveLength(action === "Consultar resultado" ? 1 : 2);
    for (const [, init] of sends) {
      expect(init!.body).toBe(original.body);
      expect(new Headers(init!.headers).get("Idempotency-Key")).toBe(new Headers(original.headers).get("Idempotency-Key"));
    }
  });
