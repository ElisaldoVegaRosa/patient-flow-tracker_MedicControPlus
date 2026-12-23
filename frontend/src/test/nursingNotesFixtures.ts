import type { Episode, NursingNote, NursingNotesData, User } from "../types/clinical";

export const nursingUser: User = { username: "enfermeria", role: "NURSE", access_token: "sesion-ficticia" };
export const nursingEpisode: Episode = { id: 42, patient_id: 7, name: "Paciente ficticio de evolución", birth_date: null, document: null,
  status: "ACTIVE", priority: 3, location: "Consulta", qr_token: "ficticio", started_at: "2026-12-01T12:00:00Z",
  nursing_note_count: 1, tasks: [], alerts: [], events: [], vitals: [] };
export const originalNursingNote: NursingNote = { id: 1, episode_id: 42, note: "Observación original ficticia", current_note: "Observación original ficticia",
  username: "enfermeria", created_at: "2026-12-23T12:00:00Z", version: '"nota-v1"', can_rectify: true, changes: [] };
export function nursingData(items: NursingNote[] = [originalNursingNote]): NursingNotesData {
  return { episode_id: 42, version: '"crear-v1"', can_create: true, owner: { username: "enfermeria", display_name: "Enfermería ficticia", active: true, role: "NURSE" }, items, total: items.length, limit: 20, offset: 0 };
}
