"""Audited home-medication list; confirmed responsible doctor writes."""
import json
from typing import Annotated,Literal
from fastapi import APIRouter,Depends,Header,HTTPException,Path,Query
from pydantic import BaseModel,ConfigDict,Field,model_validator
from .. import patient_medications as medications
from ..input_validation import ClinicalNote
from ..write_operations import atomic_write,transaction_factory


class MedicationItem(BaseModel):
    model_config=ConfigDict(extra='forbid',str_strip_whitespace=True)
    name: Annotated[str,Field(min_length=1,max_length=200)]
    amount: Annotated[str,Field(max_length=100)]=''
    frequency: Annotated[str,Field(max_length=100)]=''
    note: Annotated[str,Field(max_length=1000)]=''


class MedicationRecord(BaseModel):
    model_config=ConfigDict(extra='forbid',str_strip_whitespace=True)
    status: Literal['UNKNOWN','NONE_REPORTED','REPORTED']
    items: Annotated[list[MedicationItem],Field(max_length=50)]=Field(default_factory=list)
    source: ClinicalNote
    reason: ClinicalNote

    @model_validator(mode='after')
    def compatible_items(self):
        if self.status=='REPORTED' and not self.items:
            raise ValueError('Agrega al menos un medicamento para registrar medicacion habitual')
        if self.status!='REPORTED' and self.items:
            raise ValueError('Retira los medicamentos para registrar sin informacion o no refiere; la lista anterior permanece en el historial')
        return self


def create_router(connection_factory,timestamp,detail,add_event,require_roles):
    factory=transaction_factory(connection_factory);router=APIRouter()

    @router.get('/episodes/{episode_id}/medications')
    def read(episode_id:int=Path(ge=1,le=2**63-1),limit:int=Query(10,ge=1,le=50),offset:int=Query(0,ge=0,le=2**31-1),user:dict=Depends(require_roles('DOCTOR','NURSE'))):
        connection=factory()
        try:
            connection.execute('BEGIN')
            return medications.read(connection,episode_id,user,limit,offset)
        finally:connection.close()

    @router.patch('/episodes/{episode_id}/medications')
    @atomic_write(connection_factory,detail,require_key=True)
    def save(data:MedicationRecord,episode_id:int=Path(ge=1,le=2**63-1),expected:str|None=Header(None,alias='If-Match'),user:dict=Depends(require_roles('DOCTOR'))):
        connection=factory();current=medications.context(connection,episode_id)
        if current['status']!='ACTIVE':raise HTTPException(409,'Esta visita esta cerrada; consulta la medicacion sin editarla desde este episodio')
        if not medications.owns(current,user):raise HTTPException(403,'Solo el medico responsable confirmado puede registrar o corregir medicacion habitual; acepta el relevo antes de sustituirlo')
        if not expected:raise HTTPException(428,'Consulta la medicacion actual antes de guardar')
        before=medications.profile(connection,current['patient_id'])
        if expected!=medications.version(connection,current,before):
            raise HTTPException(409,{'code':'version_conflict','message':'Cambio la medicacion, la identidad o el responsable. Revisa los datos actuales antes de guardar.'})
        after=dict(status=data.status,items=[item.model_dump() for item in data.items],source=data.source);at=timestamp()
        connection.execute("""INSERT INTO patient_medication_profiles(patient_id,status,items,source,reviewed_by,reviewed_at,episode_id,revision)
            VALUES (?,?,?,?,?,?,?,?) ON CONFLICT(patient_id) DO UPDATE SET status=excluded.status,items=excluded.items,
            source=excluded.source,reviewed_by=excluded.reviewed_by,reviewed_at=excluded.reviewed_at,episode_id=excluded.episode_id,revision=excluded.revision""",
            (current['patient_id'],data.status,json.dumps(after['items'],ensure_ascii=False),data.source,user['username'],at,episode_id,before['revision']+1))
        connection.execute('INSERT INTO patient_medication_changes(patient_id,episode_id,username,created_at,reason,old_value,new_value) VALUES (?,?,?,?,?,?,?)',
            (current['patient_id'],episode_id,user['username'],at,data.reason,json.dumps(medications.snapshot(before),ensure_ascii=False),json.dumps(after,ensure_ascii=False)))
        add_event(connection,episode_id,'PATIENT_MEDICATIONS_UPDATED',user['username'],'Registro de medicacion habitual revisado por el responsable.')
        return detail(connection,episode_id)
    return router
