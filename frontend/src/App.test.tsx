import { enterEpisodeSection } from "./test/episodeNavigation";
    import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
    import userEvent from "@testing-library/user-event";
    import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi,
    } from "vitest";

    import App from "./App";

describe("Nuevo ingreso", () => {
  beforeEach(() => localStorage.setItem("token", "token-de-prueba"));
  afterEach(() => {
    localStorage.clear();
    vi.unstubAllGlobals();
  });

  async function prepareAdmission(rejected = false) {
    const episode: import("./types/clinical").Episode = {
      id: 74, name: "Paciente de prueba", birth_date: "1990-01-15",
      document: "QA-INGRESO", qr_token: "qr-ingreso", status: "ACTIVE",
      priority: 3, location: "Recepción", started_at: "2026-10-07T12:00:00Z",
      vitals: [], alerts: [], tasks: [], events: [],
    };
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const path = new URL(String(input)).pathname;
      if (path === "/episodes" && init?.method === "POST") {
        return { ok: !rejected, status: rejected ? 409 : 201,
          json: async () => rejected ? { detail: "Ingreso rechazado" } : episode } as Response;
      }
      if (init?.method && init.method !== "GET") throw new Error("Mutación inesperada");
      const responses: Record<string, unknown> = {
        "/auth/me": { username: "recepcion", role: "RECEPTION" },
        "/dashboard": { active: 0, open_alerts: 0, patients: [], requested_by: "recepcion" },
      };
      if (!(path in responses)) throw new Error(`Petición inesperada: ${path}`);
      return { ok: true, status: 200, json: async () => responses[path] } as Response;
    });
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    render(<App />);
    await user.click(await screen.findByRole("button", { name: "Nuevo ingreso" }));
    for (const label of ["Nombre completo", "Fecha de nacimiento", "Documento"]) {
      expect(screen.getByLabelText(label)).toBeRequired();
    }
    expect(screen.getByLabelText("Prioridad inicial")).toHaveValue("3");
    expect(screen.getByLabelText("Ubicación")).toHaveValue("Recepción");
    fireEvent.change(screen.getByLabelText("Nombre completo"), { target: { value: episode.name } });
    fireEvent.change(screen.getByLabelText("Fecha de nacimiento"), { target: { value: episode.birth_date } });
    fireEvent.change(screen.getByLabelText("Documento"), { target: { value: episode.document } });
    return { user, fetchMock, episode };
  }

  it("coteja la ficha sin reenviar automáticamente y envía la selección confirmada", async () => {
    const { user, fetchMock, episode } = await prepareAdmission();
    fetchMock.mockResolvedValueOnce({ ok: false, status: 409, json: async () => ({ detail: {
      code: "patient_identity_review", message: "Revisa la identidad",
      candidates: [{ id: 52, name: episode.name, document: episode.document,
        birth_date: episode.birth_date, matches: true, active_episode_ids: [] }],
    } }) } as Response);
    await user.click(screen.getByRole("button", { name: "Crear episodio y pulsera" }));
    await user.click(await screen.findByRole("radio"));
    expect(fetchMock.mock.calls.filter(([, init]) => init?.method === "POST")).toHaveLength(1);
    await user.click(screen.getByRole("button", { name: "Crear episodio y pulsera" }));
    expect(await screen.findByRole("heading", { name: episode.name })).toBeVisible();
    const posts = fetchMock.mock.calls.filter(([, init]) => init?.method === "POST");
    expect(JSON.parse(String(posts[1][1]?.body))).toEqual({ patient_id: 52, name: episode.name,
      birth_date: episode.birth_date, document: episode.document, priority: 3, location: "Recepción" });
    expect(new Headers(posts[1][1]?.headers).get("Idempotency-Key")).not.toBe(new Headers(posts[0][1]?.headers).get("Idempotency-Key"));
  });

  it("rechaza espacios sin enviar ni borrar y permite corregir el ingreso", async () => {
    const { fetchMock, episode } = await prepareAdmission();
    const field = screen.getByLabelText("Nombre completo");
    fireEvent.input(field, { target: { value: "   " } });
    const form = field.closest("form")!;
    const before = fetchMock.mock.calls.length;
    fireEvent.submit(form);
    expect(fetchMock.mock.calls.length).toBe(before);
    expect(field).toHaveValue("   ");
    expect(field).toBeInvalid();
    fireEvent.input(field, { target: { value: episode.name } });
    fireEvent.submit(form);
    expect(await screen.findByRole("heading", { name: episode.name })).toBeVisible();
    expect(fetchMock.mock.calls.filter(([, init]) => init?.method === "POST")).toHaveLength(1);
  });

  it("envía el ingreso con sus valores iniciales y abre el episodio creado", async () => {
    const { user, fetchMock, episode } = await prepareAdmission();
    const beforeSubmit = fetchMock.mock.calls.length;
    await user.click(screen.getByRole("button", { name: "Crear episodio y pulsera" }));
    expect(await screen.findByRole("heading", { name: episode.name })).toBeVisible();
    expect(screen.queryByRole("heading", { name: "Registrar llegada" })).not.toBeInTheDocument();
    expect(fetchMock.mock.calls.slice(beforeSubmit)).toEqual([
      ["http://localhost:8000/episodes", expect.objectContaining({
        method: "POST", body: JSON.stringify({ name: episode.name,
          birth_date: episode.birth_date, document: episode.document,
          priority: 3, location: "Recepción" }),
      })],
      ["http://localhost:8000/dashboard", expect.any(Object)],
    ]);
  });

  it("muestra el rechazo de la API y conserva los datos del ingreso", async () => {
    const { user, fetchMock, episode } = await prepareAdmission(true);
    const beforeSubmit = fetchMock.mock.calls.length;
    await user.click(screen.getByRole("button", { name: "Crear episodio y pulsera" }));
    expect(await screen.findByText(/Ingreso rechazado/)).toBeVisible();
    expect(screen.getByRole("heading", { name: "Registrar llegada" })).toBeVisible();
    expect(screen.getByLabelText("Nombre completo")).toHaveValue(episode.name);
    expect(screen.getByLabelText("Fecha de nacimiento")).toHaveValue(episode.birth_date);
    expect(screen.getByLabelText("Documento")).toHaveValue(episode.document);
    expect(fetchMock.mock.calls.slice(beforeSubmit)).toEqual([
      ["http://localhost:8000/episodes", expect.objectContaining({ method: "POST" })],
    ]);
  });
});

describe("Escaneo de pulsera", () => {
  beforeEach(() => localStorage.setItem("token", "token-de-prueba"));
  afterEach(() => {
    localStorage.clear();
    vi.unstubAllGlobals();
  });

  it("muestra el rechazo de la consulta y conserva el formulario de escaneo", async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const path = new URL(String(input)).pathname;
      if (init?.method && init.method !== "GET") throw new Error("Mutación inesperada");
      if (path === "/scan/qr-inexistente") {
        return { ok: false, status: 404,
          json: async () => ({ detail: "Pulsera no encontrada" }) } as Response;
      }
      const responses: Record<string, unknown> = {
        "/auth/me": { username: "recepcion", role: "RECEPTION" },
        "/dashboard": { active: 0, open_alerts: 0, patients: [], requested_by: "recepcion" },
      };
      if (!(path in responses)) throw new Error(`Petición inesperada: ${path}`);
      return { ok: true, status: 200, json: async () => responses[path] } as Response;
    });
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    render(<App />);
    await user.click(await screen.findByRole("button", { name: "Escanear pulsera" }));
    const input = screen.getByPlaceholderText("Token de la pulsera");
    expect(input).toBeRequired();
    await user.type(input, "qr-inexistente");
    const callsBeforeSubmit = fetchMock.mock.calls.length;
    await user.click(screen.getByRole("button", { name: "Identificar paciente" }));
    expect(await screen.findByText(/Pulsera no encontrada/)).toBeVisible();
    expect(screen.getByRole("heading", { name: "Escanear pulsera" })).toBeVisible();
    expect(input).toHaveValue("qr-inexistente");
    expect(fetchMock.mock.calls.slice(callsBeforeSubmit)).toEqual([
      ["http://localhost:8000/scan/qr-inexistente", expect.objectContaining({
        headers: expect.objectContaining({ Authorization: "Bearer token-de-prueba" }),
      })],
    ]);
  });
});

describe("Historial de episodios", () => {
  beforeEach(() => localStorage.setItem("token", "token-de-prueba"));
  afterEach(() => {
    localStorage.clear();
    vi.unstubAllGlobals();
  });

  async function openHistory() {
    const historyResponse = vi.fn().mockResolvedValue({
      total: 0, episodes: [], requested_by: "medico", limit: 20, offset: 0,
    });
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const path = new URL(String(input)).pathname;
      if (init?.method && init.method !== "GET") throw new Error("Mutación inesperada");
      const responses: Record<string, unknown> = {
        "/auth/me": { username: "medico", role: "DOCTOR" },
        "/dashboard": { active: 0, open_alerts: 0, patients: [], requested_by: "medico" },
      };
      if (path === "/episodes/history") {
        const data = await historyResponse();
        return { ok: true, status: 200, json: async () => data } as Response;
      }
      if (!(path in responses)) throw new Error(`Petición inesperada: ${path}`);
      return { ok: true, status: 200, json: async () => responses[path] } as Response;
    });
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    render(<App />);
    await user.click(await screen.findByRole("button", { name: "Historial de episodios" }));
    await screen.findByRole("heading", { name: "Episodios cerrados y anulados" });
    return { user, fetchMock, historyResponse };
  }

  it("muestra el estado vacío del historial", async () => {
    const { historyResponse } = await openHistory();
    expect(screen.getByRole("heading", { name: "No existen episodios históricos" })).toBeVisible();
    expect(screen.getByText("Los pacientes dados de alta aparecerán aquí.")).toBeVisible();
    expect(screen.getByText("0", { selector: "strong" })).toBeVisible();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Ver línea de tiempo" })).not.toBeInTheDocument();
    expect(historyResponse).toHaveBeenCalledTimes(1);
  });

  it("Actualizar historial consulta de nuevo y muestra los datos actualizados", async () => {
    const { user, fetchMock, historyResponse } = await openHistory();
    const updated: import("./types/clinical").HistoryData = {
      total: 1, requested_by: "medico", limit: 20, offset: 0, episodes: [{
        id: 73, name: "Paciente actualizado", document: "QA-HISTORY",
        status: "CLOSED", priority: 2, location: "Observación",
        assigned_to: null, started_at: "2026-10-03T12:00:00Z", closed_at: null,
        event_count: 3, alert_count: 1, task_count: 2,
      }],
    };
    historyResponse.mockResolvedValueOnce(updated);
    const callsBeforeRefresh = fetchMock.mock.calls.length;
    await user.click(screen.getByRole("button", { name: "Actualizar historial" }));
    expect(await screen.findByText("Paciente actualizado")).toBeVisible();
    expect(fetchMock.mock.calls.slice(callsBeforeRefresh)).toEqual([
      ["http://localhost:8000/episodes/history?limit=20&offset=0", expect.objectContaining({
        headers: expect.objectContaining({ Authorization: "Bearer token-de-prueba" }),
      })],
    ]);
    expect(historyResponse).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole("heading", { name: "No existen episodios históricos" })).not.toBeInTheDocument();
    expect(screen.getByRole("table")).toBeVisible();
    expect(screen.getByText("1", { selector: "strong" })).toBeVisible();
    expect(screen.getByText("QA-HISTORY")).toBeVisible();
    expect(screen.getByText("Sin asignar")).toBeVisible();
    expect(screen.getByText("Sin fecha")).toBeVisible();
    expect(screen.getByText("3 eventos")).toBeVisible();
    expect(screen.getByText("1 alertas")).toBeVisible();
    expect(screen.getByText("2 tareas")).toBeVisible();
    expect(screen.getByRole("button", { name: "Ver línea de tiempo" })).toBeVisible();
  });
});

    describe("Inicio de sesión de MedicControl+", () => {
    beforeEach(() => {
        localStorage.clear();
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it("muestra el formulario y los cinco roles", async () => {
        render(<App />);

        expect(
        await screen.findByRole("heading", {
            name: /seguimiento clínico/i,
        }),
        ).toBeInTheDocument();

        const roleSelector = screen.getByRole("combobox", {
        name: /usuario/i,
        });

        expect(roleSelector).toHaveTextContent("Recepción");
        expect(roleSelector).toHaveTextContent("Enfermería");
        expect(roleSelector).toHaveTextContent("Médico");
        expect(roleSelector).toHaveTextContent("Laboratorio");
        expect(roleSelector).toHaveTextContent("Supervisor");

        expect(
        screen.getByRole("button", {
            name: /entrar/i,
        }),
        ).toBeInTheDocument();
    });

    it("muestra el error enviado por el backend", async () => {
        const fetchMock = vi.fn().mockResolvedValue({
        ok: false,
        status: 401,
        json: async () => ({
            detail: "Credenciales inválidas",
        }),
        });

        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();

        render(<App />);

        const passwordInput = await screen.findByLabelText(
        /contraseña/i,
        );

        await user.clear(passwordInput);
        await user.type(passwordInput, "incorrecta");

        await user.click(
        screen.getByRole("button", {
            name: /entrar/i,
        }),
        );

        expect(
        await screen.findByText("Credenciales inválidas"),
        ).toBeInTheDocument();

        expect(fetchMock).toHaveBeenCalledWith(
        "http://localhost:8000/auth/login",
        expect.objectContaining({
            method: "POST",
        }),
        );
    });

    it("permite evaluar reglas temporales desde una accion explicita", async () => {
        localStorage.setItem("token", "token-de-prueba");

        const dashboardResponse = {
        active: 0,
        open_alerts: 0,
        patients: [],
        requested_by: "supervisor",
        };

        const supervisorResponse = {
        metrics: {
            active_patients: 0,
            high_priority_patients: 0,
            patients_at_risk: 0,
            open_alerts: 0,
            pending_tasks: 0,
        },
        rules: {
            evaluated_episodes: 0,
            generated_alerts: 0,
        },
        patients: [],
        generated_at: "2026-09-27T00:00:00+00:00",
        requested_by: "supervisor",
        };

        const evaluationResponse = {
        evaluated_episodes: 4,
        generated_alerts: 2,
        evaluated_at: "2026-09-27T00:01:00+00:00",
        requested_by: "supervisor",
        };

        const fetchMock = vi.fn(
        async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            const method = init?.method ?? "GET";

            if (url.endsWith("/auth/me")) {
            return {
                ok: true,
                status: 200,
                json: async () => ({
                username: "supervisor",
                role: "SUPERVISOR",
                }),
            } as Response;
            }

            if (
            url.endsWith("/supervisor/dashboard") &&
            method === "GET"
            ) {
            return {
                ok: true,
                status: 200,
                json: async () => supervisorResponse,
            } as Response;
            }

            if (url.endsWith("/dashboard")) {
            return {
                ok: true,
                status: 200,
                json: async () => dashboardResponse,
            } as Response;
            }

            if (
            url.endsWith("/rules/evaluate") &&
            method === "POST"
            ) {
            return {
                ok: true,
                status: 200,
                json: async () => evaluationResponse,
            } as Response;
            }

            throw new Error(`Peticion inesperada: ${method} ${url}`);
        },
        );

        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();

        render(<App />);

        await user.click(
        await screen.findByRole("button", {
            name: /panel de supervisor/i,
        }),
        );

        const evaluateButton = await screen.findByRole("button", {
        name: /evaluar reglas temporales/i,
        });

        const refreshButton = screen.getByRole("button", {
        name: /actualizar indicadores/i,
        });

        await user.click(refreshButton);

        expect(
        fetchMock.mock.calls.some(
            ([url, init]) =>
            String(url).endsWith("/rules/evaluate") &&
            init?.method === "POST",
        ),
        ).toBe(false);

        await user.click(evaluateButton);

        expect(fetchMock).toHaveBeenCalledWith(
        "http://localhost:8000/rules/evaluate",
        expect.objectContaining({
            method: "POST",
        }),
        );

        expect(
        fetchMock.mock.calls.some(
            ([url, init]) =>
            String(url).endsWith("/supervisor/dashboard") &&
            init?.method === undefined,
        ),
        ).toBe(true);

        expect(
        await screen.findByText(/2 alertas generadas/i),
        ).toBeInTheDocument();
    });

    it("muestra errores al evaluar reglas temporales", async () => {
        localStorage.setItem("token", "token-de-prueba");

        const dashboardResponse = {
        active: 0,
        open_alerts: 0,
        patients: [],
        requested_by: "supervisor",
        };

        const supervisorResponse = {
        metrics: {
            active_patients: 0,
            high_priority_patients: 0,
            patients_at_risk: 0,
            open_alerts: 0,
            pending_tasks: 0,
        },
        rules: {
            evaluated_episodes: 0,
            generated_alerts: 0,
        },
        patients: [],
        generated_at: "2026-09-27T00:00:00+00:00",
        requested_by: "supervisor",
        };

        const fetchMock = vi.fn(
        async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            const method = init?.method ?? "GET";

            if (url.endsWith("/auth/me")) {
            return {
                ok: true,
                status: 200,
                json: async () => ({
                username: "supervisor",
                role: "SUPERVISOR",
                }),
            } as Response;
            }

            if (
            url.endsWith("/supervisor/dashboard") &&
            method === "GET"
            ) {
            return {
                ok: true,
                status: 200,
                json: async () => supervisorResponse,
            } as Response;
            }

            if (url.endsWith("/dashboard")) {
            return {
                ok: true,
                status: 200,
                json: async () => dashboardResponse,
            } as Response;
            }

            if (
            url.endsWith("/rules/evaluate") &&
            method === "POST"
            ) {
            return {
                ok: false,
                status: 500,
                json: async () => ({
                detail: "No fue posible evaluar reglas",
                }),
            } as Response;
            }

            throw new Error(`Peticion inesperada: ${method} ${url}`);
        },
        );

        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();

        render(<App />);

        await user.click(
        await screen.findByRole("button", {
            name: /panel de supervisor/i,
        }),
        );

        await user.click(
        await screen.findByRole("button", {
            name: /evaluar reglas temporales/i,
        }),
        );

        for (const message of await screen.findAllByText(/no fue posible evaluar reglas/i)) expect(message).toBeVisible();
    });
    });


describe("EpisodePage: solo lectura y permisos por rol", () => {
  const roles = ["RECEPTION", "NURSE", "DOCTOR", "LAB", "SUPERVISOR"];
  const writeButtons = [
    "Guardar triaje y asignación", "Guardar y evaluar reglas",
    "Guardar evaluación médica", "Crear y asignar orden", "Guardar realización",
    "Reconocer", "Escalar", "Resolver", "Cerrar episodio · Alta médica",
  ];

  beforeEach(() => localStorage.setItem("token", "token-de-prueba"));
  afterEach(() => {
    localStorage.clear();
    vi.unstubAllGlobals();
  });

  async function openEpisode(role: string, status: string) {
    const date = "2026-10-03T12:00:00Z";
    const episode: import("./types/clinical").Episode = {
      id: 42, name: "Paciente ficticio", document: "QA-READONLY",
      birth_date: "1990-01-01", qr_token: "qr-ficticio", status,
      priority: 2, location: "Observación", started_at: date,
      closed_at: status === "CLOSED" ? date : null,
      vitals: [{ id: 1, episode_id: 42, temperature: 38.2,
        heart_rate: 104, systolic: 120, diastolic: 80, spo2: 96,
        respiratory_rate: 18, created_at: date }],
      alerts: ["ACTIVE", "ACKNOWLEDGED", "ESCALATED", "RESOLVED"].map(
        (alertStatus, index) => ({
          id: index + 1, episode_id: 42, reason: `Alerta ${alertStatus}`,
          severity: "HIGH", status: alertStatus, responsible: "medico",
          created_at: date, updated_at: date,
          history: [{ id: index + 1, alert_id: index + 1,
            old_status: "ACTIVE", new_status: alertStatus,
            username: "auditor-ficticio", created_at: date }],
        }),
      ),
      tasks: [
        { id: 1, episode_id: 42, title: "Tarea pendiente ficticia",
          service: "NURSING", status: "PENDING", result: null,
          completion: { version: '"realizacion-v1"', owner_username: "usuario-ficticio", owner_name: "Responsable ficticio",
            owner_active: true, owner_role: "NURSE", completed_by: null, completed_at: null } },
        { id: 2, episode_id: 42, title: "Hemograma ficticio",
          service: "LAB", status: "COMPLETED", result: "Resultado simulado" },
      ],
      events: [
        { id: 1, episode_id: 42, type: "TASK_COMPLETED", username: "laboratorio",
          note: "Hemograma ficticio: Resultado simulado", created_at: date },
        { id: 2, episode_id: 42, type: "VITALS_RECORDED", username: "enfermeria",
          note: "Vitales históricos ficticios", created_at: date },
      ],
    };
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const path = new URL(String(input)).pathname;
      if (init?.method && init.method !== "GET") throw new Error("Mutación inesperada");
      const responses: Record<string, unknown> = {
        "/auth/me": { username: "usuario-ficticio", role },
        "/dashboard": { active: 0, open_alerts: 0, patients: [], requested_by: role },
        "/scan/qr-ficticio": episode,
      };
      if (!(path in responses)) throw new Error(`Petición inesperada: ${path}`);
      return { ok: true, status: 200, json: async () => responses[path] } as Response;
    });
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    render(<App />);
    await user.click(await screen.findByRole("button", { name: "Escanear pulsera" }));
    await user.type(screen.getByRole("textbox"), "qr-ficticio");
    await user.click(screen.getByRole("button", { name: "Identificar paciente" }));
    await screen.findByRole("heading", { name: episode.name });
    return { user, fetchMock, episode };
  }

  it.each(roles)("CLOSED impide acciones operativas para %s y conserva la auditoría", async (role) => {
    const { user, fetchMock } = await openEpisode(role, "CLOSED");
    // Incluye controles dentro de details cerrados: tampoco deben existir en el DOM.
    expect.soft(screen.queryByText("Registrar nuevos signos")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Nota de alta")).not.toBeInTheDocument();
    for (const name of writeButtons) {
      expect.soft(screen.queryAllByRole("button", { name, hidden: true })).toHaveLength(0);
    }
    if (["DOCTOR", "SUPERVISOR"].includes(role)) { await enterEpisodeSection("Alta y estado del episodio"); expect(screen.getByRole("button", { name: "Reabrir este episodio" })).toBeVisible(); }
    else expect(document.querySelectorAll("main form, main input, main select, main textarea")).toHaveLength(0);
    expect.soft(screen.queryByRole("status")).toHaveTextContent("Episodio cerrado; las correcciones se agregan al historial");
    expect(screen.getByText("Episodio EP-42 · Cerrado")).toBeVisible();
    await enterEpisodeSection("Historial del episodio");
    expect(screen.getByRole("heading", { name: "Línea de tiempo auditable" })).toBeVisible();
    await enterEpisodeSection("Signos vitales");
    expect(screen.getByText("38.2 °C")).toBeVisible();
    expect(screen.getByText("104 lpm")).toBeVisible();
    await enterEpisodeSection("Historial del episodio");
    expect(screen.getByText("Vitales históricos ficticios")).toBeVisible();
    await enterEpisodeSection("Órdenes y tareas");
    expect(screen.getByText("Tarea pendiente ficticia")).toBeVisible();
    await enterEpisodeSection("Laboratorio");
    expect(screen.getByText("Resultado: Resultado simulado")).toBeVisible();
    await enterEpisodeSection("Alertas");
    await user.click(screen.getByText(/Alertas resueltas/));
    for (const status of ["ACTIVE", "ACKNOWLEDGED", "ESCALATED", "RESOLVED"]) {
      expect(screen.getByText(`Alta · Alerta ${status}`)).toBeVisible();
    }
    for (const summary of screen.getAllByText(/Ver historial/)) await user.click(summary);
    for (const entry of screen.getAllByText(/auditor-ficticio/)) expect(entry).toBeVisible();
    expect(fetchMock.mock.calls.map(([url]) => new URL(String(url)).pathname)).toEqual([
      "/auth/me", "/dashboard", "/scan/qr-ficticio",
    ]);
  });

  it.each(roles)("ACTIVE permite realizacion solo al responsable de la disciplina y conserva otros controles para %s", async (role) => {
    const { user } = await openEpisode(role, "ACTIVE");
    const allowed = [role === "NURSE" || role === "SUPERVISOR", role === "NURSE" || role === "DOCTOR", role === "DOCTOR", role === "DOCTOR", role === "NURSE", ["NURSE","DOCTOR","SUPERVISOR"].includes(role), ["NURSE","DOCTOR","SUPERVISOR"].includes(role), role === "DOCTOR" || role === "SUPERVISOR", role === "DOCTOR"];
    const sections = ["Triaje y asignación", "Signos vitales", "Evaluación médica", "Órdenes y tareas", "Órdenes y tareas", "Alertas", "Alertas", "Alertas", "Alta y estado del episodio"];
    for (const [index, name] of writeButtons.entries()) {
      if (allowed[index]) {
        await enterEpisodeSection(sections[index]);
        const summary = index === 1 ? screen.getByText("Registrar nuevos signos") : index === 4 ? screen.getByText("Registrar realización") : null;
        if (summary && !summary.closest("details")!.open) await user.click(summary);
        const buttons = screen.getAllByRole("button", { name });
        expect(buttons.length).toBeGreaterThan(0); buttons.forEach(button => expect(button).toBeEnabled());
      } else expect(screen.queryAllByRole("button", { name, hidden: true })).toHaveLength(0);
    }
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it.each(["", "   \n  "])("rechaza nota de alta vacía tras trim: %j", async (note) => {
    const { user, fetchMock } = await openEpisode("DOCTOR", "ACTIVE");
    await enterEpisodeSection("Alta y estado del episodio");
    fireEvent.change(screen.getByLabelText("Nota de alta"), { target: { value: note } });
    await enterEpisodeSection("Alta y estado del episodio");
    await user.click(screen.getByRole("button", { name: "Cerrar episodio · Alta médica" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Escribe una nota de alta");
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(screen.getByLabelText("Nota de alta")).toHaveValue(note);
  });

  it("envía la nota escrita y permite consultarla en el historial tras el alta", async () => {
    const { user, fetchMock, episode } = await openEpisode("DOCTOR", "ACTIVE");
    const note = "Seguimiento ambulatorio indicado.\nControl en consulta.";
    const closed = { ...episode, status: "CLOSED", closed_at: "2026-10-04T12:00:00Z",
      events: [...episode.events, { id: 3, episode_id: 42, type: "DISCHARGE",
        username: "medico", note, created_at: "2026-10-04T12:00:00Z" }] };
    fetchMock.mockResolvedValueOnce({ ok: true, status: 200, json: async () => closed } as Response);
    await enterEpisodeSection("Alta y estado del episodio");
    const field = screen.getByLabelText("Nota de alta");
    // This case verifies multiline persistence/trim; keyboard entry is covered elsewhere.
    await user.click(field);
    await user.paste(`  ${note}  `);
    expect(field).toHaveValue(`  ${note}  `);
    await enterEpisodeSection("Alta y estado del episodio");
    await user.click(screen.getByRole("button", { name: "Cerrar episodio · Alta médica" }));
    expect(fetchMock).toHaveBeenLastCalledWith("http://localhost:8000/episodes/42/discharge",
      expect.objectContaining({ method: "POST", body: JSON.stringify({ note }) }));
    expect(await screen.findByRole("status")).toHaveTextContent("Episodio cerrado");
    await enterEpisodeSection("Historial del episodio");
    expect(screen.getByText("Alta médica")).toBeVisible();
    expect(screen.getByText(/Seguimiento ambulatorio indicado/)).toHaveTextContent("Control en consulta.");
    expect(screen.queryByLabelText("Nota de alta")).not.toBeInTheDocument();
    fetchMock.mockResolvedValueOnce({ ok: true, status: 200,
      json: async () => ({ total: 1, limit: 20, offset: 0, episodes: [closed], requested_by: "medico" }) } as Response);
    await user.click(screen.getByRole("button", { name: "Historial de episodios" }));
    fetchMock.mockResolvedValueOnce({ ok: true, status: 200, json: async () => closed } as Response);
    await user.click(await screen.findByRole("button", { name: "Ver línea de tiempo" }));
    expect(await screen.findByText(/Seguimiento ambulatorio indicado/)).toBeVisible();
    expect(screen.queryByRole("button", { name: "Cerrar episodio · Alta médica" })).not.toBeInTheDocument();
  });

  it("evita envíos duplicados y conserva la nota ante un error para reintentar", async () => {
    const { user, fetchMock } = await openEpisode("DOCTOR", "ACTIVE");
    let finish!: (response: Response) => void;
    fetchMock.mockImplementationOnce(() => new Promise<Response>((resolve) => { finish = resolve; }));
    await enterEpisodeSection("Alta y estado del episodio");
    const field = screen.getByLabelText("Nota de alta");
    const note = "  Indicaciones de seguimiento pendientes de revisión.  ";
    // Verify duplicate/retry semantics without spending the time budget on every keystroke.
    await user.click(field);
    await user.paste(note);
    expect(field).toHaveValue(note);
    await enterEpisodeSection("Alta y estado del episodio");
    const button = screen.getByRole("button", { name: "Cerrar episodio · Alta médica" });
    const form = field.closest("form")!;
    await user.dblClick(button);
    expect(button).toBeDisabled();
    expect(field).toBeDisabled();
    fireEvent.submit(form);
    expect(fetchMock).toHaveBeenCalledTimes(4);
    await act(async () => finish({ ok: false, status: 409,
      json: async () => ({ detail: "No fue posible cerrar el episodio" }) } as Response));
    expect(await screen.findByRole("alert")).toHaveTextContent("No fue posible cerrar el episodio");
    expect(field).toHaveValue(note);
    expect(button).toBeEnabled();
    fetchMock.mockRejectedValueOnce(new Error("Error de red"));
    await user.click(button);
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Error de red"));
    expect(fetchMock).toHaveBeenCalledTimes(5);
    expect(field).toHaveValue(note);
    expect(button).toBeEnabled();
  });
});

// Isolate existing clinical flows; presence composition has its own integration tests.
vi.mock("./components/EpisodePresence", () => ({ default: () => null }));
