export const isDischargeInstructionWrite = (path: string) => /^\/episodes\/\d+\/discharge-instructions$/.test(path);

export const instructionFields = [
  ["care_instructions", "Cuidados e indicaciones tras el alta"],
  ["followup_instructions", "Seguimiento previsto"],
  ["return_instructions", "Cuándo regresar al centro"],
] as const;

export function dischargeInstructionPayload(fields: FormData): Record<string, unknown> {
  return { ...Object.fromEntries(instructionFields.map(([name]) => [name, String(fields.get(name) ?? "")])),
    reason: fields.get("reason") || null };
}
