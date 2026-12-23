import type { episodeSummaryData } from "../presentation/episodeSummary";
import { medicationStates } from "../presentation/medicationOrders";
import { clinicalLabel } from "../presentation/clinicalLabels";
import { staffingAuditDate } from "./staffingAuditDate";

function date(value?: string | null) {
  return value && !Number.isNaN(new Date(value).getTime()) ? staffingAuditDate(value) : "No registrada";
}


export default function EpisodeSummaryContent({ data, consultedAt }: { data: ReturnType<typeof episodeSummaryData>; consultedAt: string }) {
  return <article className="episode-summary-sheet" aria-label="Contenido del resumen">
    <header>
      <p>MedicControl+ · Resumen del episodio EP-{data.id}</p>
      <h1>{data.name}</h1>
      <p><strong>Estado: {clinicalLabel("episodeStatus", data.status)}</strong> · Prioridad {data.priority}</p>
      {data.status === "ACTIVE" && <p><strong>Episodio en curso: este resumen es parcial y no constituye un alta.</strong></p>}
      {data.status === "ANNULLED" && <p><strong>Ingreso anulado. Registro conservado para consulta.</strong></p>}
      <p>Datos consultados: {date(consultedAt)} · Hora dominicana en todo el resumen.</p>
    </header>
    <section><h2>Identidad e ingreso</h2>
      <p>{data.identity === "VERIFIED" ? "Identidad verificada por admisión/archivo" : data.identity === "PROVISIONAL" ? "Identidad provisional · por verificar" : "Datos registrados · sin constancia de verificación por archivo"}</p>
      <p>Documento: {data.document || "No registrado"} · Nacimiento: {data.birth?.split("-").reverse().join("/") || "No registrado"}</p>
      <p>Ingreso: {date(data.started)}{data.closed && ` · Cierre: ${date(data.closed)}`}</p>
      <p>Ubicación registrada: {data.location} · Área de seguimiento: {data.area || "Sin área confirmada"}</p>
      <p>Motivo de consulta: {data.reason || "No registrado"}</p>
      {data.owners.length ? data.owners.map(owner => <p key={owner.discipline}>
        {owner.discipline === "DOCTOR" ? "Medicina" : "Enfermería"}: {owner.name || "Sin responsable confirmado"}.
        {owner.coverage && " Cobertura pendiente."}{owner.proposed && ` Relevo propuesto a ${owner.proposed}; aún no aceptado.`}
      </p>) : <p>Sin responsables confirmados registrados.</p>}
    </section>
    <section><h2>Evaluaciones y notas de alta registradas</h2>
      <p>Se muestran las notas vigentes. El historial completo conserva los originales y sus cambios.</p>
      {!data.notes.length && <p>Sin evaluaciones ni notas de alta registradas.</p>}
      {data.notes.map(note => <div className="episode-summary-entry" key={note.id}>
        <h3>{clinicalLabel("eventType", note.type)}{note.annulled ? " · Nota anulada" : note.corrected ? " · Texto corregido" : ""}</h3>
        <p>Registro original: {date(note.at)} · {note.author}</p>
        <p>{note.annulled ? "Esta nota fue anulada y no se presenta como vigente." : note.note || "Sin texto registrado"}</p>
      </div>)}
    </section>
    <section><h2>Signos vitales registrados</h2>
      {!data.vitals.length && <p>Sin signos vitales registrados.</p>}
      {data.vitals.map(v => <div className="episode-summary-entry" key={v.id}>
        <p>{date(v.at)}</p><p>Temperatura: {v.temperature} °C · Pulso: {v.pulse} lpm · Presión arterial: {v.systolic}/{v.diastolic} mmHg · Saturación: {v.spo2} % · Frecuencia respiratoria: {v.respiratory} rpm</p>
      </div>)}
    </section>
    <section><h2>Órdenes y acciones</h2>
      {!data.tasks.length && <p>Sin órdenes generales ni acciones registradas.</p>}
      {data.tasks.map(task => <div className="episode-summary-entry" key={task.id}>
        <h3>{task.reevaluation ? "Reevaluación" : "Orden"} #{task.id} · {task.title}</h3>
        <p>{clinicalLabel("service", task.service)} · {clinicalLabel("taskStatus", task.status)}{task.due && ` · Programada: ${date(task.due)}`}</p>
        {task.service === "LAB" && <p>Orden de laboratorio anterior al registro por analíticas.</p>}
        {task.result && <p>{task.corrected ? "Nota rectificada" : "Lo realizado"}: {task.result}</p>}
        {task.status === "CANCELLED" && task.cancellation && <p>Motivo de cancelación: {task.cancellation}</p>}
        {task.status === "COMPLETED" && <p>Realización: {task.author || "Autor no disponible en este resumen"} · {date(task.at)}</p>}
      </div>)}
    </section>
    <section><h2>Indicaciones y administraciones de medicamentos</h2>
      {!data.medications.length && <p>Sin indicaciones de medicamentos registradas.</p>}
      {data.medications.map(order => <div className="episode-summary-entry" key={order.id}>
        <h3>{order.medication} · {order.dose} · {order.route}</h3>
        <p>Indicado por {order.created_by} · {date(order.created_at)}. {order.instructions}</p>
        {order.stopped_at && <p>Indicación finalizada: {order.stopped_by} · {date(order.stopped_at)}. {order.stop_reason}</p>}
        {order.doses.map(dose => <div key={dose.position}>
          <p>Dosis {dose.position}: {medicationStates[dose.state]} · Programada: {date(dose.due_at)}.</p>
          {dose.actual_at && <p>{dose.state === "ADMINISTERED" ? "Administración" : "No administración"}: {date(dose.actual_at)}. Registrado por {dose.recorded_by} · {date(dose.recorded_at)}.</p>}
          {dose.note && <p>{dose.note}</p>}
          {dose.resolution && <p>Resolución: {dose.resolution.reason} · {dose.resolution.actor} · {date(dose.resolution.created_at)}.</p>}
        </div>)}
      </div>)}
    </section>
    <section><h2>Laboratorio por analíticas</h2>
      {!data.labs.length && <p>Sin órdenes por analíticas registradas.</p>}
      {data.labs.map(order => <div key={order.id}>
        <h3>Orden #{order.id} · {order.title || "Laboratorio"} · {clinicalLabel("taskStatus", order.status)}</h3>
        {!order.results.length && <p>Sin analíticas disponibles para este resumen.</p>}
        {order.results.map(result => <div className="episode-summary-entry" key={result.id}>
          <h4>{result.title}</h4>
          {result.cancelled ? <p>Analítica cancelada: {result.reason || "Consultar historial"}</p> : result.result != null ? <>
            <p>Resultado vigente: {result.result}</p><p>Publicado: {date(result.at)}.</p>
            <p>{result.pendingReview ? "Revisión médica: Pendiente" : result.reviewed ? `Revisión médica registrada: ${date(result.reviewed)}` : "Sin revisión médica registrada"}</p>
          </> : <p>{result.annulled ? "Resultado anulado · pendiente de resultado vigente." : result.previous ? "Resultado previo sin vigencia para las muestras actuales · pendiente de resultado vigente." : "Sin resultado publicado · pendiente."}</p>}
        </div>)}
      </div>)}
    </section>
    <section><h2>Alertas</h2>
      {!data.alerts.length && <p>Sin alertas registradas.</p>}
      {data.alerts.map(alert => <p key={alert.id}>{alert.reason} · {clinicalLabel("severity", alert.severity)} · {clinicalLabel("alertStatus", alert.status)}</p>)}
    </section>
    <section><h2>Seguimiento de laboratorio tras el alta</h2>
      {!data.followups.length && <p>Sin plan vigente registrado.</p>}
      {data.followups.map(f => <div className="episode-summary-entry" key={f.id}>
        <p>Responsable: {f.owner || "Sin responsable confirmado"}.{f.coverage && " Cobertura pendiente."}</p>
        <p>Revisión prevista: {date(f.due)}.</p>
        <p>Resultados pendientes: {f.results ?? "Sin dato"} · Revisiones pendientes: {f.reviews ?? "Sin dato"}</p>
        <p>Comunicación al paciente: {f.plan || "Sin plan registrado"}</p>
      </div>)}
    </section>
    <footer>Resumen de información guardada. No incorpora borradores ni acredita entrega al paciente. Consulte el episodio para el historial y las actualizaciones posteriores.</footer>
  </article>;
}
