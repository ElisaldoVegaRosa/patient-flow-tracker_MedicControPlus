import type { DischargeInstruction, DischargeInstructionsData, Episode, User } from "../types/clinical";
import { nursingEpisode } from "./nursingNotesFixtures";

export const instructionsUser: User = { username: "medico", role: "DOCTOR", access_token: "sesion-ficticia" };
export const instructionsEpisode: Episode = { ...nursingEpisode, qr_token: "PRIVATE-QR-DO-NOT-PRINT", discharge_instruction_count: 0 };
export const instruction: DischargeInstruction = { id: 1, episode_id: 42, cycle_id: 0, previous_id: null,
  care_instructions: "Cuidados ficticios para la prueba", followup_instructions: "Seguimiento ficticio en el centro", return_instructions: "Regreso ficticio indicado por medicina",
  patient: { patient_id: 7, name: "Paciente ficticio", birth_date: "1990-01-01", document: "DEMO" },
  username: "medico", author_name: "Medico ficticio", created_at: "2026-12-23T12:00:00Z", reason: null, after_discharge: false };
export function instructionsData(current: DischargeInstruction | null = instruction): DischargeInstructionsData {
  return { episode_id: 42, status: "ACTIVE", version: '"v1"', can_write: true, current,
    history: current ? [current] : [], identity_matches: !!current, owner: "Medico ficticio", issue: null };
}
