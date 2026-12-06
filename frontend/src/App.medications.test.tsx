import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, expect, it, vi } from "vitest";
import App from "./App";
import type { Episode, PatientMedicationData } from "./types/clinical";
vi.mock("./components/EpisodePresence",()=>({default:()=>null}));
const episode:Episode={id:42,patient_id:7,name:"Paciente alergias ficticio",birth_date:"1990-01-01",document:"ALLERGY-APP",status:"ACTIVE",priority:3,location:"Consulta",qr_token:"allergy-qr",started_at:"2026-11-25T12:00:00Z",events:[],vitals:[],tasks:[],alerts:[]};
const initial:PatientMedicationData={episode_id:42,patient_id:7,version:'"v1"',can_edit:true,responsible:"Medico ficticio",profile:{status:"UNKNOWN",items:[],source:"",reviewed_by:null,reviewed_at:null,episode_id:null,revision:0},history:[],total:0,limit:10,offset:0};
const stored:PatientMedicationData={...initial,version:'"v2"',profile:{status:"REPORTED",items:[{name:"Ficticio uno",amount:"",frequency:"",note:""},{name:"Ficticio dos",amount:"",frequency:"",note:""}],source:"Paciente ficticio",reviewed_by:"medico",reviewed_at:"2026-11-25T14:00:00Z",episode_id:42,revision:1}};
const response=(data:unknown,status=200)=>({ok:status<400,status,json:async()=>data}) as Response;
// Recovery assertions start after the lazy screens are loaded; module loading is not the operation under test.
beforeAll(async()=>{await Promise.all([import("./pages/DashboardPage"),import("./pages/EpisodePage")]);});

afterEach(()=>{localStorage.clear();sessionStorage.clear();vi.unstubAllGlobals();});

it.each([["Consultar resultado","none",false],["Consultar resultado","modify",false],["Consultar resultado","add",false],["Consultar resultado","remove",false],["Reintentar operación original","none",false],["Reintentar operación original","modify",false],["Reintentar operación original","add",false],["Reintentar operación original","remove",false],["Reintentar operación original","none",true]])("%s confirma medicacion y conserva edicion %s",async(action,editMode,rejected)=>{
 localStorage.setItem("token","allergy-app-ficticio");let attempts=0;let confirmed=false;
 const fetchMock=vi.fn(async(input:RequestInfo|URL,init?:RequestInit)=>{
  const path=new URL(String(input)).pathname;
  if(path==="/auth/me")return response({username:"medico",role:"DOCTOR"});
  if(path==="/dashboard")return response({active:1,open_alerts:0,patients:[{...episode,pending_task_count:0,open_alert_count:0}],requested_by:"medico"});
  if(path==="/episodes/42")return response(episode);
  if(path==="/episodes/42/medications"){
   if(init?.method==="PATCH"){if(++attempts===1)throw new TypeError("Failed to fetch");confirmed=true;if(rejected)return response({detail:{code:"version_conflict",message:"Cambio el registro"}},409);return response(episode);}
   return response(confirmed?stored:initial);
  }
  if(path==="/write-result"){confirmed=true;return response({status:"confirmed",result:episode});}
  throw new Error(`Peticion inesperada: ${path}`);
 });vi.stubGlobal("fetch",fetchMock);const user=userEvent.setup();render(<App/>);
 await user.click(await screen.findByRole("button",{name:"Abrir"}));
 await user.click(await screen.findByRole("button",{name:"Consultar medicación habitual"}));
 await user.click(await screen.findByText("Registrar o corregir medicación habitual"));
 fireEvent.change(screen.getByLabelText("Estado de medicación habitual"),{target:{value:"REPORTED"}});
 fireEvent.change(screen.getByLabelText("Nombre y presentación 1"),{target:{value:"Ficticio uno"}});
 fireEvent.click(screen.getByRole("button",{name:"Añadir medicamento"}));
 fireEvent.change(screen.getByLabelText("Nombre y presentación 2"),{target:{value:"Ficticio dos"}});
 fireEvent.change(screen.getByLabelText("Fuente de la información"),{target:{value:"Paciente ficticio"}});
 fireEvent.change(screen.getByLabelText("Motivo del registro o corrección"),{target:{value:"Revision ficticia"}});
 await user.click(screen.getByRole("button",{name:"Guardar registro de medicación habitual"}));
 await screen.findByRole("region",{name:"Guardados por confirmar"});
 expect(screen.getByRole("heading",{name:"EP-42 · Medicación habitual"})).toBeVisible();
 if(editMode==="modify")fireEvent.change(screen.getByLabelText("Nombre y presentación 1"),{target:{value:"Edicion posterior ficticia"}});
 if(editMode==="add"){fireEvent.click(screen.getByRole("button",{name:"Añadir medicamento"}));fireEvent.change(screen.getByLabelText("Nombre y presentación 3"),{target:{value:"Ficticio tres"}});}
 if(editMode==="remove")fireEvent.click(screen.getByRole("button",{name:"Quitar medicamento 1"}));
 await user.click(screen.getByRole("button",{name:action}));
 if(rejected){
  await screen.findByText(/Estos datos cambiaron/);
  expect(screen.getByRole("button",{name:"Guardar registro de medicación habitual"})).toBeDisabled();
  expect(screen.getByLabelText("Motivo del registro o corrección")).toHaveValue("Revision ficticia");
  expect(screen.queryByRole("region",{name:"Guardados por confirmar"})).not.toBeInTheDocument();
  expect(attempts).toBe(2);return;
 }
 await screen.findByText("Medicación habitual confirmada por el servidor.");
 await within(screen.getByRole("region",{name:"Medicación habitual"})).findByText("Medicación habitual registrada",{selector:"p"});
 expect(screen.getByLabelText("Nombre y presentación 1")).toHaveValue(editMode==="modify"?"Edicion posterior ficticia":editMode==="remove"?"Ficticio dos":"Ficticio uno");
 if(editMode==="add")expect(screen.getByLabelText("Nombre y presentación 3")).toHaveValue("Ficticio tres");
 if(editMode==="remove")expect(screen.queryByLabelText("Nombre y presentación 2")).not.toBeInTheDocument();
 expect(screen.getByLabelText("Motivo del registro o corrección")).toHaveValue(editMode==="none"?"":"Revision ficticia");
 expect(screen.queryByRole("region",{name:"Guardados por confirmar"})).not.toBeInTheDocument();
 expect(attempts).toBe(action==="Consultar resultado"?1:2);
 const writes=fetchMock.mock.calls.filter(([,init])=>init?.method==="PATCH");
 if(writes.length===2){expect(writes[0][1]?.body).toEqual(writes[1][1]?.body);expect(new Headers(writes[0][1]?.headers).get("Idempotency-Key")).toBe(new Headers(writes[1][1]?.headers).get("Idempotency-Key"));}
 await waitFor(()=>expect(screen.getByLabelText("Estado de medicación habitual")).toHaveValue("REPORTED"));
});
