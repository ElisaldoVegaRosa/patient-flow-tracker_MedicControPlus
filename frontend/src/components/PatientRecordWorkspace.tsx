import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { getUncertainWrites, WRITE_RESULTS_EVENT } from "../api/client";
import PatientAllergies from "./PatientAllergies";
import { PatientBackgroundRecord } from "./PatientBackgrounds";
import PatientMedications from "./PatientMedications";
import type { ClinicalRecordProps, ClinicalRecordSummary } from "./PatientClinicalRecord";

const records = [
  { id: "allergies", title: "Alergias del paciente", mark: "AL", color: "amber" },
  { id: "medical", title: "Enfermedades relevantes", mark: "ER", color: "blue" },
  { id: "surgical", title: "Cirugías previas", mark: "CP", color: "violet" },
  { id: "medications", title: "Medicación habitual", mark: "MH", color: "teal" },
] as const;
type RecordId = typeof records[number]["id"];
export type EpisodeWorkspaceSection = { id: string; title: string; mark: string; color: "amber" | "blue" | "violet" | "teal"; summary: string; content: ReactNode | ((active: boolean) => ReactNode); visible?: boolean };
type Props = ClinicalRecordProps & { children?: ReactNode; sections?: EpisodeWorkspaceSection[]; initialSection?: string };
const isRecord = (id: string): id is RecordId => records.some(record => record.id === id);

function statusText(id: RecordId, summary?: ClinicalRecordSummary): string {
  if (!summary) return "Sin consultar";
  if (summary.stale) return `${statusText(id, { ...summary, stale: false })} · No actualizado`;
  if (summary.status === "UNAVAILABLE") return "No actualizado";
  if (summary.status === "UNKNOWN") return "Sin información";
  if (summary.status === "NONE_KNOWN") return "Sin alergias conocidas";
  if (summary.status === "NONE_REPORTED") return "No refiere";
  if (id === "medications" && summary.status === "REPORTED") return `${summary.itemCount} ${summary.itemCount === 1 ? "medicamento" : "medicamentos"}`;
  return "Registradas";
}

export default function PatientRecordWorkspace(props: Props) {
  if (!["DOCTOR", "NURSE"].includes(props.user.role) && props.sections === undefined) return props.children;
  return <Workspace key={`${props.user.username}:${props.user.role}:${props.episode.id}:${props.episode.patient_id}`} {...props} />;
}

function Workspace({ episode, user, operations, onUpdated, children, sections, initialSection }: Props) {
  const [requested, setRequested] = useState<string | null>(initialSection ?? null);
  const [visited, setVisited] = useState<RecordId[]>(() => initialSection && isRecord(initialSection) ? [initialSection] : []);
  const [summaries, setSummaries] = useState<Partial<Record<RecordId, ClinicalRecordSummary>>>({});
  const [uncertain, setUncertain] = useState(() => getUncertainWrites().length > 0);
  const cards = useRef<Record<string, HTMLButtonElement | null>>({});
  const screens = useRef<Record<string, HTMLDivElement | null>>({});
  const directory = useRef<HTMLHeadingElement>(null);
  const returnTarget = useRef<string | null>(null);
  const returnScroll = useRef(0);
  const changedView = useRef(false);
  const previousView = useRef<string | null>(null);
  const blocked = operations.hasPending() || uncertain;
  const privateAccess = ["DOCTOR", "NURSE"].includes(user.role);
  const workflows = (sections ?? []).filter(section => section.visible !== false);
  const allowed = (id: string) => privateAccess && isRecord(id) || workflows.some(section => section.id === id);
  const selected = requested && allowed(requested) ? requested : null;
  const callbacks = useMemo(() => {
    const forRecord = (id: RecordId) => (summary: ClinicalRecordSummary) => setSummaries(previous => ({ ...previous, [id]: summary.status === "UNAVAILABLE" && previous[id] && previous[id]?.status !== "UNAVAILABLE" ? { ...previous[id]!, stale: true } : summary }));
    return { allergies: forRecord("allergies"), medical: forRecord("medical"), surgical: forRecord("surgical"), medications: forRecord("medications") };
  }, []);
  useEffect(() => {
    const update = () => setUncertain(getUncertainWrites().length > 0);
    window.addEventListener(WRITE_RESULTS_EVENT, update); update();
    return () => window.removeEventListener(WRITE_RESULTS_EVENT, update);
  }, []);
  useLayoutEffect(() => {
    if (!changedView.current && previousView.current === selected) return;
    previousView.current = selected; changedView.current = false;
    if (selected) {
      const heading = screens.current[selected]?.querySelector("h2");
      if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
      window.scrollTo({ top: 0, behavior: "instant" });
    } else {
      window.scrollTo({ top: returnScroll.current, behavior: "instant" });
      const target = returnTarget.current ? cards.current[returnTarget.current] : null;
      (target ?? directory.current)?.focus({ preventScroll: true });
    }
  }, [selected]);
  function open(id: string) {
    if (!allowed(id) || operations.hasPending() || getUncertainWrites().length || selected === id) return;
    if (selected === null) returnScroll.current = window.scrollY;
    returnTarget.current = id; changedView.current = true;
    if (isRecord(id)) setVisited(previous => previous.includes(id) ? previous : [...previous, id]);
    setRequested(id);
  }
  function backButton() {
    return <nav aria-label="Navegación del episodio"><button type="button" disabled={blocked} onClick={() => {
      if (operations.hasPending() || getUncertainWrites().length) return;
      changedView.current = true; setRequested(null);
    }}><span aria-hidden="true">←</span> Volver al episodio</button></nav>;
  }
  function card(item: { id: string; title: string; mark: string; color: string }, summary: string) {
    return <button key={item.id} ref={node => { cards.current[item.id] = node; }} type="button" className={`patient-record-card patient-record-${item.color}`} disabled={blocked} onClick={() => open(item.id)}>
      <span className="patient-record-mark" aria-hidden="true">{item.mark}</span>
      <span className="patient-record-card-copy"><strong>{item.title}</strong><span>{summary}</span></span>
      <span aria-hidden="true">›</span>
    </button>;
  }
  const openAlerts = episode.alerts.filter(alert => alert.status !== "RESOLVED").length;
  const alertSection = workflows.find(section => section.id === "episode-alerts");
  const shared = { episode, user, operations, onUpdated, autoLoad: true };
  return <>
    {sections !== undefined && <div className="episode-care-context" aria-label="Contexto del episodio">
      <span>Ubicación: {episode.location}.</span>
      {episode.care && <><span>Área: {episode.care.area_name || "Sin confirmar"}.</span>{episode.care.slots.map(slot => <span key={slot.discipline}>{slot.discipline === "DOCTOR" ? "Medicina" : "Enfermería"}: {slot.owner?.display_name || slot.owner?.username || "Sin responsable confirmado"}.</span>)}</>}
    </div>}
    <div className="patient-record-context">
      {privateAccess && <button type="button" className="patient-allergy-status" disabled={blocked || selected === "allergies"} onClick={() => open("allergies")}>Alergias: {statusText("allergies", summaries.allergies)}</button>}
      {openAlerts > 0 && (alertSection ? <button type="button" className="episode-alert-shortcut" disabled={blocked || selected === alertSection.id} onClick={() => open(alertSection.id)}>Alertas abiertas: {openAlerts}</button> : selected && <span role="status">Alertas abiertas: {openAlerts} · Consúltalas al volver al episodio.</span>)}
    </div>
    {blocked && <p role="status">Resuelve el envío pendiente antes de cambiar de sección.</p>}
    <div className="episode-view" hidden={selected !== null}>
      {workflows.length > 0 && <section className="patient-record-directory episode-workflow-directory" aria-label="Atención del episodio">
        <h2 ref={directory} tabIndex={-1}>Atención del episodio</h2>
        <div className="patient-record-cards">{workflows.map(section => card(section, section.summary))}</div>
      </section>}
      {privateAccess && <section className={`patient-record-directory${sections ? " episode-workflow-directory" : ""}`} aria-label="Ficha clínica del paciente">
        <h2>Ficha clínica del paciente</h2>
        <div className="patient-record-cards">{records.map(record => card(record, statusText(record.id, summaries[record.id])))}</div>
      </section>}
      {children}
    </div>
    {workflows.map(section => <div key={section.id} ref={node => { screens.current[section.id] = node; }} className="patient-record-screen episode-workflow-screen" role="region" aria-label={section.title} hidden={selected !== section.id}>
      {backButton()}{typeof section.content === "function" ? section.content(selected === section.id) : section.content}
    </div>)}
    {privateAccess && visited.map(id => <div key={id} ref={node => { screens.current[id] = node; }} className="patient-record-screen" hidden={selected !== id}>
      {backButton()}
      {id === "allergies" && <PatientAllergies {...shared} onSummary={callbacks.allergies} />}
      {id === "medical" && <PatientBackgroundRecord {...shared} category="MEDICAL" onSummary={callbacks.medical} />}
      {id === "surgical" && <PatientBackgroundRecord {...shared} category="SURGICAL" onSummary={callbacks.surgical} />}
      {id === "medications" && <PatientMedications {...shared} onSummary={callbacks.medications} />}
    </div>)}
  </>;
}
