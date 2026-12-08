import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { api, ApiError, isSessionInterruption } from "../api/client";
import type { ClinicalTask, Episode, User } from "../types/clinical";
import type { PendingOperations } from "../hooks/usePendingOperations";
import { readSpecimenDraft, saveSpecimenDraft } from "../session/specimenDrafts";
import { notifyOperationalConfirmation } from "../session/operationalWrites";
import { clinicalLabel } from "../presentation/clinicalLabels";
import OperationalWriteForm from "./OperationalWriteForm";
import { staffingAuditDate } from "./staffingAuditDate";

type Props = { task: ClinicalTask; episode: Episode; user: User; operations: PendingOperations; updateEpisode: (episode: Episode) => void };
type Action = "cancel" | "completion-note";
const cancelPayload = (fields: FormData) => ({ reason: fields.get("reason") });
const notePayload = (fields: FormData) => ({ reason: fields.get("reason"), value: fields.get("value") });
export default function GeneralTaskManagement(props: Props) {
  const {task,episode,user}=props;
  const history=(episode.record_changes??[]).filter(change=>change.target_type==="TASK" && change.target_id===task.id && ["CANCEL_GENERAL_TASK","CORRECT_TASK_NOTE"].includes(change.action));
  return <>
    {history.some(change=>change.action==="CORRECT_TASK_NOTE") && task.management?.original_result != null && <p style={{whiteSpace:"pre-wrap"}}>Nota original de la realización: {task.management.original_result}</p>}
    {["DOCTOR","NURSE"].includes(user.role) && <><ManagementForm {...props} action="cancel"/><ManagementForm {...props} action="completion-note"/></>}
    {history.length>0 && <details><summary>Historial de esta orden</summary>{history.map(change=><article key={change.id}>
      <strong>{clinicalLabel("changeAction",change.action)}</strong><p>Motivo: {change.reason}</p>
      <p style={{whiteSpace:"pre-wrap"}}>Anterior: {change.action==="CANCEL_GENERAL_TASK"?clinicalLabel("taskStatus",change.old_value??""):change.old_value}</p>
      <p style={{whiteSpace:"pre-wrap"}}>Nuevo: {change.action==="CANCEL_GENERAL_TASK"?clinicalLabel("taskStatus",change.new_value??""):change.new_value}</p>
      <small>{change.username} · {staffingAuditDate(change.created_at)}</small>
    </article>)}</details>}
  </>;
}
function ManagementForm({task,episode,user,operations,updateEpisode,action}: Props & {action: Action}) {
  const path=`/tasks/${task.id}/${action}`;
  const [saved]=useState(()=>readSpecimenDraft(user,path));
  const [dirty,setDirty]=useState(Boolean(saved.draft));
  const [warning,setWarning]=useState(saved.warning.replace("de laboratorio","de órdenes generales"));
  const [refreshError,setRefreshError]=useState("");
  const latest=useRef({episode,task});
  useLayoutEffect(()=>{latest.current={episode,task};},[episode,task]);
  const mounted=useRef(true);
  useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;};},[]);
  const management=task.management;
  const cancel=action==="cancel";
  const allowed=cancel ? task.status==="PENDING" && user.role==="DOCTOR" && management?.doctor_active && management.doctor_role==="DOCTOR" && management.doctor_username===user.username
    : task.status==="COMPLETED" && task.completion?.completed_by===user.username && user.role===(task.service==="MEDICAL"?"DOCTOR":"NURSE");
  const version=cancel?management?.cancel_version:management?.note_version;
  const available=Boolean(allowed && episode.status==="ACTIVE" && version && !refreshError);
  async function refresh() {
    const target=latest.current;
    try {
      const value=await api<Episode>(`/episodes/${episode.id}`);
      if(mounted.current && latest.current===target){setRefreshError("");updateEpisode(value);}
    } catch(error) {if(mounted.current && latest.current===target && !isSessionInterruption(error))setRefreshError("No se pudieron consultar los datos actuales. Consulta la orden antes de guardar.");}
  }
  if (!(allowed && episode.status==="ACTIVE" && version || dirty))return null;
  const label=cancel?"Confirmar cancelación de orden":"Guardar rectificación de nota";
  return <details><summary>{cancel?"Cancelar orden pendiente":"Rectificar mi nota de realización"}</summary>
    {warning && <p role="alert">{warning}</p>}
    {refreshError && <p role="alert">{refreshError}</p>}
    <button type="button" onClick={()=>void refresh()}>Consultar orden actual</button>
    <OperationalWriteForm path={path} method="PATCH" version={version} operations={operations} blocked={!available} label={label} conflictNoun="orden"
      transform={cancel?cancelPayload:notePayload} initialDraft={saved.draft} onDirty={()=>{}}
      onDraft={(baseline,fields,changed)=>{setDirty(changed);setWarning(saveSpecimenDraft(user,path,baseline,fields,changed));}}
      onConflict={()=>void refresh()} onRejected={error=>{if(error instanceof ApiError && [403,409].includes(error.status))void refresh();}}
      onApplied={(confirmedPath,result,body)=>{if(!mounted.current)return;notifyOperationalConfirmation(confirmedPath,body);if(latest.current.episode===episode && latest.current.task===task)updateEpisode(result as Episode);else void refresh();}}>
      <p>{cancel?"Indica por qué esta orden pendiente ya no debe realizarse.":"Rectifica tu nota. La realización, el texto original y el motivo de esta rectificación se conservarán en el historial."}</p>
      {!cancel && <label>Nota rectificada<textarea name="value" required minLength={3} maxLength={2000} defaultValue={task.result??""}/></label>}
    </OperationalWriteForm>
  </details>;
}
