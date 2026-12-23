import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { api, getSessionRevision } from "../api/client";
import { useLiveRefresh } from "../hooks/useLiveRefresh";
import type { MedicationValues, Episode, PatientMedicationData } from "../types/clinical";
import { OPERATION_CONFIRMED_EVENT, OPERATION_CONFLICT_EVENT, notifyOperationalConfirmation } from "../session/operationalWrites";
import { readSpecimenDraft, saveSpecimenDraft } from "../session/specimenDrafts";
import OperationalWriteForm from "./OperationalWriteForm";
import { staffingAuditDate } from "./staffingAuditDate";

import type { ClinicalRecordProps } from "./PatientClinicalRecord";
import type { MedicationItem } from "../types/clinical";
const definition = {
 name: "medicación habitual", title: "Medicación habitual", suffix: "medications",
 labels: { UNKNOWN: "Sin información de medicación habitual", NONE_REPORTED: "No refiere medicación habitual", REPORTED: "Medicación habitual registrada" },
 noReviewMessage: "Sin una revisión registrada no se interpreta ausencia de medicación habitual.",
};
type Props = ClinicalRecordProps;
export default function PatientMedications(props: Props) {
 if (!["DOCTOR","NURSE"].includes(props.user.role)) return null;
 return <Panel key={`${props.user.username}:${props.user.role}:${props.episode.id}:${props.episode.patient_id}`} {...props}/>;
}
function Values({value}:{value:MedicationValues}) {
 return <><p>{definition.labels[value.status]}</p>{value.items.map((item,index)=><article key={index}>
  <h3>{item.name}</h3><p>Cantidad que toma: {item.amount || "No informado"}.</p><p>Frecuencia: {item.frequency || "No informado"}.</p>
  {item.note && <p className="allergy-text">Observación: {item.note}</p>}
 </article>)}{value.source && <p className="allergy-text">Fuente: {value.source}</p>}</>;
}

function Panel({ episode, user, operations, onUpdated, autoLoad = false, onSummary }: Props) {
  const path = `/episodes/${episode.id}/${definition.suffix}`;
  const [requested, setRequested] = useState(autoLoad);
  const [offset, setOffset] = useState(0);
  const [data, setData] = useState<PatientMedicationData | null>(null);
  const context = requested ? `${getSessionRevision()}:${user.username}:${user.role}:${path}:${offset}` : null;
  const { refresh, error, updated } = useLiveRefresh({ context, paused: operations.hasPending,
    load: async signal => {
      const result = await api<PatientMedicationData>(`${path}?limit=10&offset=${offset}`, { signal });
      if (result.episode_id !== episode.id || (episode.patient_id !== undefined && result.patient_id !== episode.patient_id) ||
          result.offset !== offset || result.limit !== 10 ||
          !Array.isArray(result.profile.items) || !Object.hasOwn(definition.labels, result.profile.status)) throw new Error("El registro recibido no corresponde a esta consulta.");
      return () => { setData(result); onSummary?.({ status: result.profile.status, itemCount: result.profile.items.length }); };
    },
  });
  useEffect(() => { if (requested) void refresh(); }, [requested, context, refresh]);
  useEffect(() => { if (error) onSummary?.({ status: "UNAVAILABLE" }); }, [error, onSummary]);
  useEffect(() => {
    const confirmed = (event: Event) => {
      const detail = (event as CustomEvent<{path: string}>).detail;
      if (detail.path !== path) return;
      if (offset) setOffset(0); else void refresh();
    };
    const conflict = (event: Event) => { if ((event as CustomEvent<string>).detail === path) void refresh(); };
    window.addEventListener(OPERATION_CONFIRMED_EVENT, confirmed);
    window.addEventListener(OPERATION_CONFLICT_EVENT, conflict);
    return () => { window.removeEventListener(OPERATION_CONFIRMED_EVENT, confirmed); window.removeEventListener(OPERATION_CONFLICT_EVENT, conflict); };
  }, [path, offset, refresh]);
  return <section className="panel" aria-label={definition.title}>
    <h2>{definition.title}</h2>
    {!requested && <p>El registro de esta ficha aún no se ha consultado. Esto no indica ausencia de {definition.name}.</p>}
    <button type="button" onClick={() => { if (!requested) setRequested(true); else void refresh(); }}>
      {`${requested ? "Actualizar" : "Consultar"} ${definition.name}`}</button>
    {requested && !data && !error && <p role="status">Consultando {definition.name}…</p>}
    {error && <p role="alert">No se pudo actualizar el registro de {definition.name}. {data ? "Se muestra la última consulta; actualiza antes de guardar." : "Vuelve a consultar."} {error}</p>}
    {data && <>
      <p>Registro vigente de la ficha del paciente. {episode.status !== "ACTIVE" && "Puede incluir revisiones posteriores a esta visita histórica."}</p>
      <Values value={data.profile} />
      {data.profile.reviewed_at ? <p>Revisado por {data.profile.reviewed_by} · {staffingAuditDate(data.profile.reviewed_at)} · EP-{data.profile.episode_id}.</p> :
        <p>{definition.noReviewMessage}</p>}
      {updated && <p>Última consulta: {staffingAuditDate(new Date(updated).toISOString())} · hora dominicana.</p>}
      <p>Medicamentos que el paciente refiere tomar habitualmente. Fuente común para esta lista.</p>
      {user.role === "DOCTOR" ? <Editor episode={episode} user={user} operations={operations} onUpdated={onUpdated}
        data={data} blocked={Boolean(error) || !updated} refresh={refresh} /> : <p>Enfermería: consulta del registro. La edición corresponde al médico responsable.</p>}
      <details><summary>Historial de {definition.name} ({data.total})</summary>
        {data.history.length === 0 && <p>{data.total ? "No hay cambios en esta página; vuelve a la anterior." : "Sin cambios registrados."}</p>}
        {data.history.map(change => <article key={change.id}>
          <h3>Revisión del registro · EP-{change.episode_id}</h3>
          <p>{change.username} · {staffingAuditDate(change.created_at)}</p>
          <p>Anterior:</p><Values value={change.before} /><p>Nuevo:</p><Values value={change.after} />
          <p className="allergy-text">Motivo: {change.reason}</p>
        </article>)}
        <nav className="patient-history-pagination" aria-label={`Páginas del historial de ${definition.name}`}>
          <button type="button" disabled={data.offset === 0 || data.offset !== offset} onClick={() => setOffset(Math.max(0, offset - 10))}>Página anterior de cambios</button>
          <button type="button" disabled={data.offset + 10 >= data.total || data.offset !== offset} onClick={() => setOffset(offset + 10)}>Más cambios de {definition.name}</button>
        </nav>
      </details>
    </>}
  </section>;
}

function ids(fields:Record<string,string>,fallback:string[]) {
 try { const value:unknown=JSON.parse(fields.medication_rows ?? "null");
  if(Array.isArray(value)&&value.length<=50&&value.every(x=>typeof x==="string"&&/^m\d+$/.test(x))&&new Set(value).size===value.length)return value as string[];
 } catch { /* A damaged structure uses the server list. */ }
 return fallback;
}
function payload(fields:FormData) {
 const order=ids(Object.fromEntries(fields) as Record<string,string>,[]);
 return {status:fields.get("medication_status"),source:fields.get("medication_source"),reason:fields.get("reason"),items:order.map(id=>({
  name:String(fields.get(`medication_name_${id}`)??""),amount:String(fields.get(`medication_amount_${id}`)??""),
  frequency:String(fields.get(`medication_frequency_${id}`)??""),note:String(fields.get(`medication_note_${id}`)??"")
 }))};
}
function Editor({episode,user,operations,onUpdated,data,blocked,refresh}:Props & {data:PatientMedicationData;blocked:boolean;refresh:()=>Promise<void>}) {
 const path=`/episodes/${episode.id}/medications`;
 const [saved]=useState(()=>readSpecimenDraft(user,path));
 const [warning,setWarning]=useState(saved.warning.replace("de laboratorio","de medicación habitual"));
 const [editorDefaults,setEditorDefaults]=useState(data.profile);
 const defaults:Record<string,MedicationItem>=Object.fromEntries(editorDefaults.items.map((item,index)=>[`m${index+1}`,item]));
 const baseIds=Object.keys(defaults);
 const [rows,setRows]=useState(()=>ids(saved.draft?.fields??{},baseIds));
 const next=useRef(Math.max(0,...rows.map(id=>Number(id.slice(1))),baseIds.length)+1);
 const [revision,setRevision]=useState(0);
 const structure=useRef<HTMLTextAreaElement>(null);
 const [confirmed,setConfirmed]=useState(false);
 const mounted=useRef(true);
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;};},[]);
 useLayoutEffect(()=>{if(structure.current)structure.current.value=JSON.stringify(rows);});
 function add(){const id=`m${next.current++}`;setRows(value=>[...value,id]);setRevision(value=>value+1);}
 const unavailable=blocked||!data.can_edit||episode.status!=="ACTIVE";
 return <details><summary>Registrar o corregir medicación habitual</summary>
  {!data.can_edit && <p>{episode.status==="ACTIVE"?`Solo el médico responsable confirmado puede editar. Responsable: ${data.responsible||"Sin responsable confirmado"}. Acepta el relevo antes de sustituirlo.`:"Esta visita está cerrada; el registro se consulta sin editar."}</p>}
  {warning&&<p role="alert">{warning}</p>}{confirmed&&<p role="status">Registro de medicación habitual guardado.</p>}
  <div onReset={()=>{setEditorDefaults(data.profile);setRows(data.profile.items.map((_,index)=>`m${index+1}`));next.current=Math.max(next.current,data.profile.items.length+1);setRevision(0);}}>
   <OperationalWriteForm path={path} method="PATCH" version={data.version} transform={payload} selectDefaults={{medication_status:data.profile.status}}
    blocked={unavailable} label="Guardar registro de medicación habitual" conflictNoun="registro de medicación habitual" reasonLabel="Motivo del registro o corrección"
    operations={operations} initialDraft={saved.draft} structureRevision={revision} onDirty={()=>{}} onConflict={()=>{void refresh();}}
    onDraft={(baseline,fields,dirty)=>{setWarning(saveSpecimenDraft(user,path,baseline,fields,dirty));if(dirty)setConfirmed(false);}}
    onApplied={(confirmedPath,result,body)=>{if(!mounted.current)return;notifyOperationalConfirmation(confirmedPath,body);setConfirmed(true);onUpdated(result as Episode);}}>
    <textarea ref={structure} hidden name="medication_rows" defaultValue={JSON.stringify(baseIds)}/>
    <label>Estado de medicación habitual<select name="medication_status" defaultValue={data.profile.status} onChange={event=>{if(event.target.value==="REPORTED"&&!rows.length)add();}}>
     {Object.entries(definition.labels).map(([value,label])=><option key={value} value={value}>{label}</option>)}
    </select></label>
    <p>Nombre obligatorio. Cantidad y frecuencia pueden quedar sin informar. Para registrar sin información o no refiere, retira los medicamentos de la lista; los registros anteriores permanecen en el historial.</p>
    {rows.map((id,index)=><fieldset key={id}><legend>Medicamento {index+1}</legend>
     <label>Nombre y presentación {index+1}<input name={`medication_name_${id}`} required maxLength={200} defaultValue={defaults[id]?.name??""}/></label>
     <label>Cantidad que toma {index+1}<input name={`medication_amount_${id}`} maxLength={100} placeholder="No informado" defaultValue={defaults[id]?.amount??""}/></label>
     <label>Frecuencia {index+1}<input name={`medication_frequency_${id}`} maxLength={100} placeholder="No informado" defaultValue={defaults[id]?.frequency??""}/></label>
     <details><summary>Observación opcional del medicamento {index+1}</summary><label>Observación del medicamento {index+1}<textarea name={`medication_note_${id}`} maxLength={1000} rows={2} defaultValue={defaults[id]?.note??""}/></label><p>Por ejemplo, vía, última toma o uso ocasional, si se conocen.</p></details>
     <button type="button" onClick={()=>{setRows(value=>value.filter(row=>row!==id));setRevision(value=>value+1);}}>Quitar medicamento {index+1}</button>
    </fieldset>)}
    <button type="button" disabled={rows.length>=50} onClick={add}>Añadir medicamento</button>
    <label>Fuente de la información<textarea name="medication_source" required minLength={3} maxLength={2000} defaultValue={editorDefaults.source} placeholder="Paciente, familiar o documento consultado"/></label>
   </OperationalWriteForm>
  </div>
 </details>;
}
