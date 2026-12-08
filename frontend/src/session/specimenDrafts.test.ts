import { describe, expect, it, vi } from "vitest";
import { clearSpecimenDrafts, readSpecimenDraft, saveSpecimenDraft } from "./specimenDrafts";
import { RECOVERY_DURATION_MS } from "./dischargeDraft";

const user = { username: "lab.demo", role: "LAB" };
const path = "/lab/specimens/1/receipt";

it("conserva el borrador de alergias solo para el mismo medico, episodio y rol", () => {
  const owner = { username: "medico", role: "DOCTOR" };
  const allergyPath = "/episodes/42/allergies";
  const fields = { allergy_status: "REPORTED", allergy_description: "Reaccion ficticia", allergy_source: "Paciente ficticio", reason: "Revision ficticia" };
  saveSpecimenDraft(owner, allergyPath, '"v1"', fields, true);
  expect(readSpecimenDraft(owner, allergyPath).draft).toMatchObject({ baseline: '"v1"', fields });
  expect(readSpecimenDraft(owner, "/episodes/43/allergies").draft).toBeUndefined();
  expect(readSpecimenDraft({ ...owner, role: "NURSE" }, allergyPath).draft).toBeUndefined();
  expect(readSpecimenDraft(owner, allergyPath).draft).toBeUndefined();
});

describe("borradores de muestras de esta pestaña", () => {
  it("recupera una corrección de motivo por episodio y elimina el borrador al cambiar de rol", () => {
    const reception = { username: "recepcion", role: "RECEPTION" };
    const correction = "/episodes/42/consultation-reason";
    saveSpecimenDraft(reception, correction, '"v1"', { value: "Motivo corregido", reason: "Error ficticio" }, true);
    expect(readSpecimenDraft(reception, correction).draft).toMatchObject({ baseline: '"v1"', fields: { value: "Motivo corregido", reason: "Error ficticio" } });
    expect(readSpecimenDraft(reception, "/episodes/43/consultation-reason").draft).toBeUndefined();
    expect(readSpecimenDraft({ ...reception, role: "SUPERVISOR" }, correction).draft).toBeUndefined();
    expect(readSpecimenDraft(reception, correction).draft).toBeUndefined();
  });
  it("recupera campos y versión solo para la misma cuenta y acción, sin tokens", () => {
    saveSpecimenDraft(user, path, '"v1"', { reason: "Motivo ficticio", password: "no conservar" }, true);
    expect(readSpecimenDraft(user, path).draft).toMatchObject({ baseline: '"v1"', fields: { reason: "Motivo ficticio" } });
    expect(readSpecimenDraft(user, "/lab/specimens/1/delivery").draft).toBeUndefined();
    expect(Object.values(sessionStorage).join(" ")).not.toContain("no conservar");
    expect(readSpecimenDraft({ ...user, username: "otra.cuenta" }, path).draft).toBeUndefined();
    expect(readSpecimenDraft(user, path).draft).toBeUndefined();
  });
  it("el cambio de rol impide recuperar el borrador", () => {
    saveSpecimenDraft(user, path, '"v1"', { reason: "Motivo ficticio" }, true);
    expect(readSpecimenDraft({ ...user, role: "NURSE" }, path).draft).toBeUndefined();
  });
  it("caduca sin renovar al leer y elimina los datos expirados", () => {
    const start = Date.now();
    vi.spyOn(Date, "now").mockReturnValue(start);
    saveSpecimenDraft(user, path, '"v1"', { reason: "Motivo ficticio" }, true);
    vi.spyOn(Date, "now").mockReturnValue(start + RECOVERY_DURATION_MS);
    expect(readSpecimenDraft(user, path).draft).toBeUndefined();
    expect(sessionStorage.length).toBe(0);
  });
  it("guardar, descartar o cerrar sesión elimina el borrador", () => {
    saveSpecimenDraft(user, path, '"v1"', { reason: "Motivo ficticio" }, true);
    saveSpecimenDraft(user, path, '"v1"', {}, false);
    expect(readSpecimenDraft(user, path).draft).toBeUndefined();
    saveSpecimenDraft(user, path, '"v1"', { reason: "Otro motivo" }, true);
    clearSpecimenDrafts();
    expect(sessionStorage.length).toBe(0);
  });
  it("informa almacenamiento inaccesible sin lanzar errores al formulario", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("Bloqueado"); });
    expect(saveSpecimenDraft(user, path, '"v1"', { reason: "Motivo" }, true)).toContain("No se pudo conservar");
  });

  it("separa borradores de publicación y corrección por analítica y versión de informe", () => {
    saveSpecimenDraft(user, "/lab/analyses/5/results", '"v1"', { result: "Texto ficticio", specimen_ids: "1,2", reason: "Motivo" }, true);
    saveSpecimenDraft(user, "/lab/results/41/corrections", '"v2"', { result: "Corrección ficticia", reason: "Motivo" }, true);
    expect(readSpecimenDraft(user, "/lab/analyses/5/results").draft?.fields.specimen_ids).toBe("1,2");
    expect(readSpecimenDraft(user, "/lab/results/42/corrections").draft).toBeUndefined();
    expect(readSpecimenDraft(user, "/lab/results/41/corrections").draft?.fields.result).toBe("Corrección ficticia");
  });

  it("recupera revisión solo para la cuenta y rol que la escribió", () => {
    const doctor = { username: "medico.demo", role: "DOCTOR" };
    saveSpecimenDraft(doctor, "/lab/results/41/review", '"v1"', { reason: "Revisión ficticia" }, true);
    expect(readSpecimenDraft(doctor, "/lab/results/41/review").draft?.fields.reason).toBe("Revisión ficticia");
    expect(readSpecimenDraft(user, "/lab/results/41/review").draft).toBeUndefined();
  });
});

it("conserva antecedentes separados por categoria sin mezclar con alergias", () => {
 const owner={username:"medico",role:"DOCTOR"};const medical="/episodes/42/background/MEDICAL";const surgical="/episodes/42/background/SURGICAL";
 saveSpecimenDraft(owner,medical,'"m1"',{background_status:"REPORTED",background_description:"Medico ficticio",background_source:"Paciente ficticio",reason:"Revision ficticia"},true);
 saveSpecimenDraft(owner,surgical,'"s1"',{background_status:"NONE_REPORTED",background_description:"",background_source:"Paciente ficticio",reason:"Revision quirurgica"},true);
 expect(readSpecimenDraft(owner,medical).draft?.fields.background_description).toBe("Medico ficticio");expect(readSpecimenDraft(owner,surgical).draft?.fields.background_status).toBe("NONE_REPORTED");expect(readSpecimenDraft(owner,"/episodes/42/allergies").draft).toBeUndefined();expect(readSpecimenDraft(owner,"/episodes/42/background/UNKNOWN").draft).toBeUndefined();
});

it("recupera lista de medicacion y estructura vacia sin mezclar antecedentes",()=>{
 const owner={username:"medico",role:"DOCTOR"};const path="/episodes/42/medications";
 saveSpecimenDraft(owner,path,'"v1"',{medication_status:"REPORTED",medication_source:"Paciente ficticio",medication_rows:'["m2"]',medication_name_m2:"Ficticio",medication_amount_m2:"",medication_frequency_m2:"",medication_note_m2:"Nota ficticia"},true);
 expect(readSpecimenDraft(owner,path).draft?.fields.medication_name_m2).toBe("Ficticio");expect(readSpecimenDraft(owner,"/episodes/42/background/MEDICAL").draft).toBeUndefined();
 saveSpecimenDraft(owner,path,'"v1"',{medication_status:"NONE_REPORTED",medication_rows:"[]",reason:"Revision ficticia"},true);
 expect(readSpecimenDraft(owner,path).draft?.fields.medication_rows).toBe("[]");
});

it("conserva notas de realizacion separadas por tarea y usuario",()=>{
 const owner={username:"enfermeria",role:"NURSE"};saveSpecimenDraft(owner,"/tasks/41/complete",'"v1"',{reason:"Nota ficticia primera"},true);saveSpecimenDraft(owner,"/tasks/42/complete",'"v2"',{reason:"Nota ficticia segunda"},true);
 expect(readSpecimenDraft(owner,"/tasks/41/complete").draft?.fields.reason).toBe("Nota ficticia primera");expect(readSpecimenDraft(owner,"/tasks/42/complete").draft?.fields.reason).toBe("Nota ficticia segunda");
 expect(readSpecimenDraft({username:"otro",role:"NURSE"},"/tasks/41/complete").draft).toBeUndefined();
});

it("separa borradores de cancelacion y rectificacion de la realizacion",()=>{
 const owner={username:"medico",role:"DOCTOR"};
 saveSpecimenDraft(owner,"/tasks/71/cancel",'"cancel1"',{reason:"Cancelar ficticiamente"},true);
 saveSpecimenDraft(owner,"/tasks/71/completion-note",'"note1"',{value:"Texto rectificado ficticio",reason:"Rectificar ficticiamente"},true);
 expect(readSpecimenDraft(owner,"/tasks/71/cancel").draft?.fields.reason).toBe("Cancelar ficticiamente");
 expect(readSpecimenDraft(owner,"/tasks/71/completion-note").draft?.fields.value).toBe("Texto rectificado ficticio");
 saveSpecimenDraft(owner,"/tasks/71/cancel",'"cancel1"',{},false);
 expect(readSpecimenDraft(owner,"/tasks/71/completion-note").draft?.baseline).toBe('"note1"');
});
