import { openEpisodeSection } from "./test/episodeNavigation";
import { fireEvent,render,screen,waitFor,within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach,beforeAll,describe,it,expect,vi } from "vitest";
import App from "./App";
import type { ClinicalTask,Episode } from "./types/clinical";
vi.mock("./components/EpisodePresence",()=>({default:()=>null}));
const response=(value:unknown,status=200)=>({ok:status<400,status,json:async()=>value}) as Response;
beforeAll(async()=>{await Promise.all([import("./pages/DashboardPage"),import("./pages/EpisodePage")]);});
afterEach(()=>{localStorage.clear();sessionStorage.clear();vi.unstubAllGlobals();});
describe.each([["cancel","DOCTOR","medico"],["completion-note","NURSE","enfermeria"]])("Envio incierto de %s",(action,role,username)=>{
 const cases:[string,boolean,boolean|"forbidden"|"terminal"][]=[["Consultar resultado",false,false],["Consultar resultado",true,false],["Reintentar operación original",false,false],["Reintentar operación original",true,false],["Reintentar operación original",false,true]];
 if(action==="cancel")cases.push(["Reintentar operación original",false,"forbidden"],["Reintentar operación original",false,"terminal"]);
 it.each(cases)("%s, borrador posterior=%s, rechazo=%s",async(resolve,later,rejected)=>{
  const cancel=action==="cancel";const terminal=rejected==="terminal";const summary=cancel?"Cancelar orden pendiente":"Rectificar mi nota de realización";const label=cancel?"Confirmar cancelación de orden":"Guardar rectificación de nota";
  localStorage.setItem("token","management-task-ficticio");let attempts=0;let confirmed=false;
  const task:ClinicalTask={id:71,episode_id:42,title:"Orden general ficticia",service:"NURSING",status:cancel?"PENDING":"COMPLETED",result:cancel?null:"Nota inicial registrada",version:'"legacy"',completion:{version:'"complete1"',owner_username:"enfermeria",owner_name:"Enfermera ficticia",owner_role:"NURSE",owner_active:true,completed_by:cancel?null:"enfermeria",completed_at:cancel?null:"2026-12-08T13:00:00Z"},management:{cancel_version:'"cancel1"',note_version:'"note1"',doctor_username:"medico",doctor_name:"Medico ficticio",doctor_role:"DOCTOR",doctor_active:true,original_result:cancel?null:"Nota inicial registrada"}};
  const episode:Episode={id:42,patient_id:7,name:"Paciente ficticio",document:"MGMT-42",birth_date:"1990-01-01",qr_token:"mgmt-qr",status:"ACTIVE",priority:3,location:"Consulta",started_at:"2026-12-08T12:00:00Z",tasks:[task],events:[],alerts:[],vitals:[]};
  const done:Episode={...episode,tasks:[{...task,status:terminal?"COMPLETED":cancel&&!rejected?"CANCELLED":task.status,result:terminal?"Realizacion ficticia de otra sesion":!cancel&&!rejected?"Nota rectificada original":task.result,completion:terminal?{...task.completion!,completed_by:"otra.enfermeria",completed_at:"2026-12-08T15:00:00Z"}:task.completion,management:{...task.management!,cancel_version:'"cancel2"',note_version:'"note2"',doctor_username:rejected&&cancel&&!terminal?"otro.medico":"medico"}}]};
  const fetchMock=vi.fn(async(input:RequestInfo|URL,...options:[RequestInit?])=>{
   void options;const path=new URL(String(input)).pathname;
   if(path==="/auth/me")return response({username,role});
   if(path==="/dashboard")return response({active:1,open_alerts:0,patients:[{...episode,pending_task_count:cancel?1:0,open_alert_count:0}],requested_by:username});
   if(path==="/episodes/42")return response(confirmed?done:episode);
   if(path===`/tasks/71/${action}`){if(++attempts===1)throw new TypeError("Failed to fetch");confirmed=true;return terminal?response({detail:"Solo puede cancelarse una orden pendiente"},409):rejected==="forbidden"?response({detail:"Cambio el medico responsable"},403):rejected?response({detail:{code:"version_conflict",message:"Cambio la orden"}},409):response(done);}
   if(path==="/write-result"){confirmed=true;return response({status:"confirmed",result:done});}
   throw new Error(`Peticion inesperada: ${path}`);
  });vi.stubGlobal("fetch",fetchMock);const user=userEvent.setup();render(<App/>);
  await user.click(await screen.findByRole("button",{name:"Abrir"}));openEpisodeSection("Órdenes y tareas");await user.click(await screen.findByText(summary));const f=within(screen.getByText(summary).closest("details")!);
  if(!cancel)fireEvent.change(f.getByLabelText("Nota rectificada"),{target:{value:"Nota rectificada original"}});
  fireEvent.change(f.getByLabelText("Motivo"),{target:{value:"Motivo original ficticio"}});await user.click(f.getByRole("button",{name:label}));await screen.findByRole("region",{name:"Guardados por confirmar"});
  if(later){fireEvent.change(f.getByLabelText("Motivo"),{target:{value:"Motivo posterior ficticio"}});if(!cancel)fireEvent.change(f.getByLabelText("Nota rectificada"),{target:{value:"Texto posterior ficticio"}});}
  await user.click(screen.getByRole("button",{name:resolve}));
  if(rejected){await f.findByText(/Estos datos cambiaron/);expect(f.getByLabelText("Motivo")).toHaveValue("Motivo original ficticio");expect(f.getByRole("button",{name:label})).toBeDisabled();}
  else{
   await screen.findByText(cancel?"Cancelación de la orden confirmada por el servidor.":"Rectificación de nota confirmada por el servidor.");
   if(cancel)await screen.findByText("Orden cancelada. No está pendiente de realización.");else await screen.findByText("Lo realizado: Nota rectificada original");
   if(later){expect(f.getByLabelText("Motivo")).toHaveValue("Motivo posterior ficticio");if(!cancel)expect(f.getByLabelText("Nota rectificada")).toHaveValue("Texto posterior ficticio");expect(f.getByRole("button",{name:label})).toBeDisabled();fireEvent.click(f.getByRole("button",{name:`Descartar campos de ${label}`}));}
   if(cancel)await waitFor(()=>expect(screen.queryByText(summary)).not.toBeInTheDocument());else await waitFor(()=>expect(f.getByLabelText("Motivo")).toHaveValue(""));
  }
  expect(screen.queryByRole("region",{name:"Guardados por confirmar"})).not.toBeInTheDocument();const writes=fetchMock.mock.calls.filter(([,init])=>init?.method==="PATCH");expect(writes).toHaveLength(resolve==="Consultar resultado"?1:2);
  expect(JSON.parse(String(writes[0][1]?.body))).toEqual({reason:"Motivo original ficticio",...(!cancel?{value:"Nota rectificada original"}:{})});
  if(writes.length===2){expect(writes[1][1]?.body).toBe(writes[0][1]?.body);expect(new Headers(writes[1][1]?.headers).get("Idempotency-Key")).toBe(new Headers(writes[0][1]?.headers).get("Idempotency-Key"));}
 });
});
