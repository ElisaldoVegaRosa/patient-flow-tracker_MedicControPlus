import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { api, ApiError } from "../api/client";
import type { ClinicalTask, Episode, User } from "../types/clinical";
import type { PendingOperations } from "../hooks/usePendingOperations";
import { readSpecimenDraft, saveSpecimenDraft } from "../session/specimenDrafts";
import { notifyOperationalConfirmation } from "../session/operationalWrites";
import OperationalWriteForm from "./OperationalWriteForm";
import { staffingAuditDate } from "./staffingAuditDate";

const payload = (fields: FormData) => ({ result: fields.get("reason") });
type Props = { task: ClinicalTask; episode: Episode; user: User; operations: PendingOperations; updateEpisode: (value: Episode) => void };
export default function GeneralTaskCompletion(props: Props) {
 const {task}=props;const info=task.completion;
 return <>
  {task.status==="COMPLETED" && <p>{info?.completed_by && info.completed_at ? `Realización registrada por ${info.completed_by} · ${staffingAuditDate(info.completed_at)}.` : "Autor y fecha de realización: sin dato fiable en este registro antiguo."}</p>}
  {task.status==="PENDING" && <p>Responsable confirmado: {info?.owner_name||info?.owner_username||"Sin responsable confirmado"}.</p>}
  {["DOCTOR","NURSE"].includes(props.user.role)?<Completion {...props}/>:task.status==="PENDING"&&<p>La realización corresponde al responsable confirmado de la disciplina.</p>}
 </>;
}
function Completion({task,episode,user,operations,updateEpisode}:Props) {
 const path=`/tasks/${task.id}/complete`;
 const [saved]=useState(()=>readSpecimenDraft(user,path));
 const [dirty,setDirty]=useState(Boolean(saved.draft));
 const [warning,setWarning]=useState(saved.warning.replace("de laboratorio","de realización de órdenes"));
 const [refreshError,setRefreshError]=useState("");
 const latest=useRef({episode,task});
 useLayoutEffect(()=>{latest.current={episode,task};},[episode,task]);
 const mounted=useRef(true);
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;};},[]);
 const completion=task.completion;
 const role=task.service==="MEDICAL"?"DOCTOR":"NURSE";
 const owns=completion?.owner_active && completion.owner_role===role && completion.owner_username===user.username && user.role===role;
 const pending=task.status==="PENDING";
 const available=episode.status==="ACTIVE" && pending && owns && Boolean(completion?.version) && !refreshError;
 async function refresh() {
  const target=latest.current;
  try {
   const value=await api<Episode>(`/episodes/${episode.id}`);
   if(mounted.current && latest.current===target){setRefreshError("");updateEpisode(value);}
  } catch {if(mounted.current)setRefreshError("No se pudieron consultar los datos actuales. Actualiza el episodio antes de guardar.");}
 }
 return <>
  {pending && !owns && <p>Solo el responsable confirmado de {task.service==="MEDICAL"?"medicina":"enfermería"} puede registrar lo realizado. Quien lo sustituya debe aceptar primero el relevo.</p>}
  {pending && !completion?.version && <p>Actualiza el episodio para verificar el responsable y la versión de esta orden.</p>}
  {(pending && owns && episode.status==="ACTIVE" || dirty) && <details><summary>Registrar realización</summary>
   {warning && <p role="alert">{warning}</p>}
   {refreshError && <div role="alert"><p>{refreshError}</p><button type="button" onClick={()=>void refresh()}>Consultar orden actual</button></div>}
   {!pending && dirty && <p>La orden ya no está pendiente. Esta nota posterior sin guardar se conserva; puedes consultarla o descartarla.</p>}
   <OperationalWriteForm path={path} method="PATCH" version={completion?.version} transform={payload}
    operations={operations} blocked={!available} label="Guardar realización" reasonLabel="Lo realizado" conflictNoun="orden"
    initialDraft={saved.draft} onDirty={()=>{}} onConflict={()=>void refresh()} onRejected={error=>{if(error instanceof ApiError && [403,409].includes(error.status))void refresh();}}
    onDraft={(baseline,fields,changed)=>{setDirty(changed);setWarning(saveSpecimenDraft(user,path,baseline,fields,changed));}}
    onApplied={(confirmedPath,result,body)=>{if(!mounted.current)return;notifyOperationalConfirmation(confirmedPath,body);if(latest.current.episode===episode && latest.current.task===task)updateEpisode(result as Episode);else void refresh();}}>
    <p>Describe lo que efectivamente realizaste y las observaciones necesarias. Se registrarán tu usuario y la fecha de guardado.</p>
   </OperationalWriteForm>
  </details>}
 </>;
}
