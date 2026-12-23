from datetime import datetime, timezone
from uuid import uuid4

from test_laboratory_followups import accounts,api,ready,assigned,staff,team,plan  # noqa: F401
from test_laboratory_unified_discharge import current,close


def test_medication_pending_blocks_lab_discharge_and_does_not_change_followup_rules(assigned):
    api=assigned;episode=current(api);eid=episode['id']
    body={'medication':'Medicamento ficticio','dose':'Dosis ficticia','route':'Via ficticia','reason':'Comprobar alta mixta ficticia',
          'first_due_at':datetime.now(timezone.utc).isoformat(),'dose_count':2,'interval_minutes':120}
    response=api.original.post(f'/episodes/{eid}/medication-orders',json=body,headers={**api.doctor,'If-Match':episode['medication_orders']['version'],'Idempotency-Key':uuid4().hex})
    assert response.status_code==201,response.text
    blocked=close(api);assert blocked.status_code==409 and 'dosis' in blocked.text
    order=current(api)['medication_orders']['orders'][0]
    stopped=api.original.post(f"/medication-orders/{order['id']}/stop",json={'reason':'Resolver dosis ficticias antes del alta'},headers={**api.doctor,'If-Match':order['version'],'Idempotency-Key':uuid4().hex})
    assert stopped.status_code==200,stopped.text
    result=close(api);assert result.status_code==200,result.text
    assert result.json()['medication_orders']['pending']==0
    assert result.json()['lab_followups'][0]['pending_results']==3
