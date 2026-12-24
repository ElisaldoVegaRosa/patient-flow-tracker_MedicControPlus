import type { DischargeInstructionsData } from "../types/clinical";
import { staffingAuditDate } from "./staffingAuditDate";

import { instructionFields } from "../presentation/dischargeInstructions";

export default function DischargeInstructionsContent({ data, consultedAt }: { data: DischargeInstructionsData; consultedAt: string }) {
  const value = data.current;
  if (!value) return null;
  return <article className="episode-summary-sheet">
    <header><h1>MedicControl+ · Indicaciones para el paciente</h1>
      {data.status === "ACTIVE" && <p><strong>BORRADOR · Episodio activo. Este documento no constituye un alta médica.</strong></p>}
      {value.after_discharge && <p><strong>Versión posterior al alta · La versión anterior se conserva en el historial.</strong></p>}
      <h2>{value.patient.name} · EP-{data.episode_id}</h2>
      <p>Documento: {value.patient.document || "Sin documento registrado"} · Nacimiento: {value.patient.birth_date?.split("-").reverse().join("/") || "No registrado"}</p>
      {data.issue && <p>Alta registrada: {staffingAuditDate(data.issue.discharged_at)}</p>}
    </header>
    {instructionFields.map(([field, title]) => <section key={field}><h2>{title}</h2><p>{value[field]}</p></section>)}
    <footer><p>Médico: {value.author_name} ({value.username})</p>
      <p>Versión #{value.id} · {staffingAuditDate(value.created_at)}</p>
      <p>Documento consultado: {staffingAuditDate(consultedAt)}</p>
    </footer>
  </article>;
}
