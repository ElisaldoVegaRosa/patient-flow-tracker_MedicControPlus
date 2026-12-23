import { staffingDatePayload } from "../components/staffingAuditDate";

export type MedicationAction = "create" | "administer" | "not-administered" | "reschedule" | "cancel" | "stop" | "note";
export const medicationLabels: Record<MedicationAction, string> = {
  create: "Guardar indicación de medicamento", administer: "Registrar administración",
  "not-administered": "Registrar no administración", reschedule: "Resolver o reprogramar dosis",
  cancel: "Cancelar dosis", stop: "Finalizar indicación y cancelar pendientes", note: "Rectificar nota de administración",
};
export const medicationStates: Record<string, string> = {
  PENDING: "Pendiente", REVIEW_REQUIRED: "Pendiente de resolución médica", ADMINISTERED: "Administrada", CANCELLED: "Cancelada por medicina",
};
export const medicationActions: Record<string, string> = {
  ORDER_CREATED: "Indicación registrada", ADMINISTERED: "Administración registrada", NOT_ADMINISTERED: "No administración registrada",
  RESCHEDULED: "Dosis resuelta o reprogramada", DOSE_CANCELLED: "Dosis cancelada", ORDER_STOPPED: "Indicación finalizada", NOTE_CORRECTED: "Nota rectificada",
};
export const isMedicationWrite = (path: string) => /^\/episodes\/\d+\/medication-orders$|^\/medication-doses\/\d+\/(?:administer|not-administered|reschedule|cancel|note)$|^\/medication-orders\/\d+\/stop$/.test(path);

export function medicationPayload(action: MedicationAction, fields: FormData): Record<string, unknown> {
  const dates = staffingDatePayload(fields);
  const reason = String(fields.get("reason") ?? "");
  if (action === "create") {
    const repeated = fields.get("plan_kind") === "REPEATED";
    return { medication: fields.get("medication"), dose: fields.get("dose"), route: fields.get("route"),
      instructions: fields.get("instructions") ?? "", first_due_at: dates.first_due_at, dose_count: repeated ? Number(fields.get("dose_count")) : 1,
      interval_minutes: repeated ? Number(fields.get("interval_value")) * (fields.get("interval_unit") === "HOURS" ? 60 : 1) : null, reason };
  }
  if (action === "administer" || action === "not-administered") return {
    actual_at: dates.actual_at, reason, ...(action === "administer" ? { confirmed: fields.get("confirmed") === "true" } : {}),
  };
  if (action === "reschedule") return { due_at: dates.due_at, reason };
  if (action === "note") return { value: fields.get("value"), reason };
  return { reason };
}
