import { openEpisodeSection } from "./test/episodeNavigation";
import {fireEvent,render,screen,waitFor,within} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {afterEach,beforeAll,describe,expect,it,vi} from "vitest";
import App from "./App";
import type {Episode,ClinicalTask} from "./types/clinical";
vi.mock("./components/EpisodePresence",()=>({default:()=>null}));
const response=(value:unknown,status=200)=>({ok:status<400,status,json:async()=>value}) as Response;
beforeAll(async()=>{await Promise.all([import("./pages/DashboardPage"),import("./pages/EpisodePage")]);});
afterEach(()=>{localStorage.clear();sessionStorage.clear();vi.unstubAllGlobals();});
describe.each([["NURSING","NURSE","enfermeria"],["MEDICAL","DOCTOR","medico"]])("Realizacion incierta de %s",(service,role,username)=>{
 it.each([["Consultar resultado",false,false],["Consultar resultado",true,false],["Reintentar operación original",false,false],["Reintentar operación original",true,false],["Reintentar operación original",false,true]])("%s conserva nota posterior=%s",async(action,later,rejected)=>{
  localStorage.setItem("token","general-task-ficticio");let attempts=0;let confirmed=false;
  const task:ClinicalTask={id:71,episode_id:42,title:"Orden general ficticia",service,status:"PENDING",result:null,version:'"legacy"',completion:{version:'"v1"',owner_username:username,owner_name:"Responsable ficticio",owner_active:true,owner_role:role,completed_by:null,completed_at:null}};
  const episode:Episode={id:42,patient_id:7,name:"Paciente ficticio",birth_date:"1990-01-01",document:"GENERAL-42",qr_token:"general-qr",status:"ACTIVE",priority:3,location:"Consulta",started_at:"2026-12-07T12:00:00Z",tasks:[task],events:[],alerts:[],vitals:[]};
  const done:Episode={...episode,tasks:[{...task,status:rejected?"PENDING":"COMPLETED",result:rejected?null:"Nota original ficticia",completion:{...task.completion!,version:'"v2"',completed_by:rejected?null:username,completed_at:rejected?null:"2026-12-07T16:00:00Z"}}]};
  const fetchMock=vi.fn(async(input:RequestInfo|URL,...options:[RequestInit?])=>{
   void options;const path=new URL(String(input)).pathname;
   if(path==="/auth/me")return response({username,role});
   if(path==="/dashboard")return response({active:1,open_alerts:0,patients:[{...episode,pending_task_count:1,open_alert_count:0}],requested_by:username});
   if(path==="/episodes/42")return response(confirmed?done:episode);
   if(path==="/tasks/71/complete"){if(++attempts===1)throw new TypeError("Failed to fetch");confirmed=true;return rejected?response({detail:{code:"version_conflict",message:"Cambio la orden"}},409):response(done);}
   if(path==="/write-result"){confirmed=true;return response({status:"confirmed",result:done});}
   throw new Error(`Peticion inesperada: ${path}`);
  });vi.stubGlobal("fetch",fetchMock);const user=userEvent.setup();render(<App/>);
  await user.click(await screen.findByRole("button",{name:"Abrir"}));
  openEpisodeSection("Órdenes y tareas");
  await user.click(await screen.findByText("Registrar realización"));
  fireEvent.change(screen.getByLabelText("Lo realizado"),{target:{value:"Nota original ficticia"}});
  await user.click(screen.getByRole("button",{name:"Guardar realización"}));
  await screen.findByRole("region",{name:"Guardados por confirmar"});
  if(later)fireEvent.change(screen.getByLabelText("Lo realizado"),{target:{value:"Nota posterior ficticia"}});
  await user.click(screen.getByRole("button",{name:action}));
  if(rejected){await screen.findByText(/Estos datos cambiaron/);expect(screen.getByLabelText("Lo realizado")).toHaveValue("Nota original ficticia");expect(screen.getByRole("button",{name:"Guardar realización"})).toBeDisabled();}
  else{
   await screen.findByText("Realización de la orden confirmada por el servidor.");
   await screen.findByText(new RegExp(`Realización registrada por ${username}`));
   if(later){expect(screen.getByLabelText("Lo realizado")).toHaveValue("Nota posterior ficticia");expect(screen.getByRole("button",{name:"Guardar realización"})).toBeDisabled();fireEvent.click(screen.getByRole("button",{name:"Descartar campos de Guardar realización"}));}
   await waitFor(()=>expect(screen.queryByLabelText("Lo realizado")).not.toBeInTheDocument());
   expect(within(screen.getByText("Orden general ficticia").closest("article")!).getByText(/Lo realizado: Nota original ficticia/)).toBeVisible();
  }
  expect(screen.queryByRole("region",{name:"Guardados por confirmar"})).not.toBeInTheDocument();
  const writes=fetchMock.mock.calls.filter(([,init])=>init?.method==="PATCH");expect(writes).toHaveLength(action==="Consultar resultado"?1:2);
  expect(JSON.parse(String(writes[0][1]?.body))).toEqual({result:"Nota original ficticia"});
  if(writes.length===2){expect(writes[1][1]?.body).toBe(writes[0][1]?.body);expect(new Headers(writes[1][1]?.headers).get("Idempotency-Key")).toBe(new Headers(writes[0][1]?.headers).get("Idempotency-Key"));}
 });
});
