# Indicaciones y registro de administracion

## Estado y problema

Bloque elegido por el usuario el 22/12/2026. Revision inicial sobre `18c3cd9`.
Criterios confirmados por el usuario: dosis unicas y repetidas; no administrado
con motivo permanece pendiente de resolucion medica. Implementacion local validada;
activado en PC con la misma base y respaldo verificado por autorizacion del
usuario. Publicacion pendiente de autorizacion.

Hoy las ordenes generales contienen titulo, servicio, estado y nota de
realizacion. La medicacion habitual pertenece a la ficha del paciente y ya
tiene control del medico responsable, versiones e historial. Ninguno de esos
registros representa por si mismo una indicacion de tratamiento y sus dosis.

Resultado buscado: distinguir lo indicado, lo programado y lo efectivamente
realizado durante un episodio activo, con responsabilidad e historial claros.

## Base de alcance propuesta

- El medico responsable confirmado registra las indicaciones del episodio.
- Enfermeria responsable confirmada registra su ejecucion. El relevo debe estar
  aceptado antes de sustituir al responsable, siguiendo los flujos existentes.
- Datos de la indicacion: medicamento, dosis indicada, via, programacion y
  observaciones del profesional. Horarios en formato de 12 h, hora dominicana.
- Separar hora programada, hora real declarada y fecha de registro. Conservar
  quien indico y quien registro cada realizacion.
- Mostrar alergias y medicacion habitual como contexto del mismo paciente.
  Los datos desconocidos siguen identificados como desconocidos.
- Conservar el original y la auditoria ante cambios, suspension o rectificacion.
  Una realizacion registrada no se borra ni vuelve a pendiente por editar texto.
- Reutilizar sesiones, responsables, versiones, recibos idempotentes y
  recuperacion de envios inciertos. La pantalla debe conservar ediciones locales.

## Reglas confirmadas y alcance de la primera entrega

1. Dosis unicas y repetidas, con horario y estado independiente por dosis.
2. No administrado exige motivo, hora real y autor; la dosis permanece pendiente
   de resolucion medica. No se cancela ni se completa por registrar ese intento.
3. Medicina responsable puede resolver/reprogramar o cancelar una dosis
   pendiente, o finalizar la indicacion cancelando sus pendientes. Las
   administraciones e intentos previos conservan sus originales e historial.
4. Reprogramar una dosis no desplaza automaticamente las siguientes. Cambiar
   medicamento, dosis o via requiere finalizar los pendientes de la indicacion
   anterior y registrar una nueva; no se reescribe lo ya administrado.
5. El alta requiere resolver las dosis pendientes, tambien cuando hay LAB.
   No se crea tratamiento ambulatorio ni se cancelan pendientes automaticamente.
6. Quien registro la administracion puede rectificar su nota con motivo en el
   episodio activo, sin alterar hora/autor originales ni el estado de la dosis.

Programacion finita: una primera fecha/hora, cantidad de dosis e intervalo
explicitamente indicados. Limite tecnico de 100 dosis por operacion y 1.000.000
minutos de intervalo; no son recomendaciones de tratamiento. Las horas se
normalizan a UTC y se muestran en hora dominicana de 12 h. Se rechaza hora real
futura y anterior al ingreso (con precision de minuto de la interfaz).

## Exclusiones iniciales

Calculadora o recomendacion de dosis, seleccion automatica de tratamientos,
motor de interacciones, inventario/farmacia, integraciones externas y receta
ambulatoria. Infusiones, titulaciones y otros esquemas especiales necesitan
alcance propio; no se representaran como soportados mediante texto ambiguo.

## Integracion que debe resolver la entrega

- Las vias genericas de completar/cancelar tareas no deben saltarse el registro
  propio de administracion ni su historial.
- Revisar el alta con y sin laboratorio: hoy sus comprobaciones de pendientes
  no son un unico flujo. Aplicar el mismo criterio aprobado para medicamentos
  en ambas vias, conservando las reglas anteriores de reevaluaciones y LAB.
- Los pendientes deben seguir al episodio durante el relevo; una propuesta de
  sustitucion no libera al responsable actual.
- Las vistas por rol, el resumen del episodio y las esperas deben distinguir
  lo programado, lo realizado y lo pendiente de resolucion.

## Criterios de aceptacion y validacion

- Roles y responsables verificados en el servidor; rechazo sin cambios ante
  sesion invalida, relevo no aceptado o episodio cerrado/anulado.
- Cada accion deja estado, autor y fecha fiables; rechazo de duplicados y
  versiones obsoletas, con auditoria y recibo dentro de la misma transaccion.
- Probar no administracion, cambios de indicacion, alta, relevo y recuperacion
  de envios, con las reglas confirmadas.
- Migracion aditiva comprobada en copia y preservacion de datos anteriores.
- Pruebas dirigidas durante desarrollo y validacion completa al estabilizar;
  activacion coordinada y prueba manual breve solo si aporta evidencia necesaria.

Fuentes de la revision: `backend/app/routes/tasks.py`,
`backend/app/general_tasks.py`, `backend/app/routes/patient_medications.py`,
`backend/app/clinical_profiles.py`, `backend/app/routes/medical.py` y
`backend/app/laboratory_discharge.py`.
