# Plan de MedicControl+

## Decisiones pendientes (leer primero)

- Completado: ensayo manual guiado de indicaciones de alta en EP-22, copia
  demo y textos ficticios. Tres campos conservados al volver; primera version
  con medico.demo1 y fecha legible. PDF guardado y abierto por el usuario:
  textos completos, sin cortes/superposiciones y marca BORRADOR.
- Rectificacion: version 2 vigente, original y motivo conservados. Enfermeria
  consulta ambas versiones y ve el acceso PDF, sin controles de edicion. SQLite de
  solo lectura confirma dos versiones, cadena y motivo exactos, eventos generales
  sin textos privados e integridad/FK correctas. EP-22 sigue activo, sin alta.
  Evidencia: `.tmp/discharge-instructions-manual-ep22.json` y
  `.tmp/discharge-instructions-manual-ep22-readonly.json`.

- Activado y verificado en PC: indicaciones de alta para el paciente.
  Medico responsable confirmado registra cuidados, seguimiento y cuando regresar;
  tarjeta compacta, pantalla propia, borradores y versiones auditadas con motivo.
- Opcionales: no anaden bloqueos al alta. Si cambia la identidad, el texto
  anterior permanece en historial y no se vincula como documento vigente;
  el medico debe revisar y guardar una version nueva antes de imprimir.
- Impresion/PDF de textos guardados, comprobados nuevamente antes de imprimir;
  BORRADOR en episodio activo y cambios posteriores al alta diferenciados.
  Espera mientras haya guardados pendientes o por confirmar. No registra entrega.
- Backend por etapas: suite completa congelada 963 aprobadas (una advertencia
  existente); ajuste final 50/50 en copia, aplicado identico; dos casos criticos
  de alta habitual/LAB tambien aprobados en el proyecto final.
- Frontend: suite 1116/1120; tres limites de 5 segundos en App y un EPERM de
  junction en sandbox. Sin cambiar fuentes/limites: App 25/25 aisladas y LAN
  8/8 en host. Ajustes finales de borrador/impresion 28/28; lint/build aprobados
  con la advertencia de bundle existente. Sin cambios de runner ni de tiempos.
- Migracion completa inicializada dos veces en copia, sin resembra de cuentas:
  54 tablas y secuencias anteriores preservadas, dos nuevas vacias, integridad,
  referencias y respaldo correctos. Vista sintetica PC/390px sin desbordamiento;
  borrador conservado y solo textos guardados en la vista de impresion.
- Activacion autorizada: respaldo `clinical-20261224T004931Z-699a9451.sqlite3`
  verificado y restaurado; arranque completo con cuentas demo repetido dos veces
  en copia sin alterar tablas previas. Misma base activa, 25 pacientes y 26
  episodios; filas/secuencias previas identicas antes de la sesion de comprobacion.
  Integridad/FK correctas, dos tablas nuevas vacias. API anonima 401 y consulta
  clinica autenticada 200; responsable confirmado contrastado. Sesion temporal
  creada/revocada; sin escrituras clinicas. Frontend y modulos actuales responden.
- Entrega publicada en origin/main: funcionalidad `d4338c2`, con migracion y
  pruebas; documentacion de activacion y ensayo incluida en esta entrega.
  Estado remoto: [GitHub Actions de main](https://github.com/ElisaldoVegaRosa/patient-flow-tracker_MedicControPlus/actions/workflows/ci.yml?query=branch%3Amain).
  Respecto al codigo validado solo se elimina un blanco final, sin cambios de comportamiento;
  las validaciones anteriores se conservan. CI verifica la entrega publicada.
- Siguiente accion: elegir el proximo bloque funcional. Ensayo de indicaciones
  de alta cerrado; no repetir el recorrido general.
  Evidencia: `.tmp/discharge-instructions-activation-7e8870c9/report.json` y
  `.tmp/discharge-instructions-validation.json`. Base: 80274c0. Acceso movil
  no activado en este reinicio; PC: `http://localhost:5173/`.

## Entregas anteriores

- Completado: ensayo manual guiado de evolucion de enfermeria en EP-22,
  copia demo y datos ficticios. Borrador conservado al volver; registro deja
  una nota, autor/fecha legibles y campo vacio. Rectificacion propia con motivo
  mantiene una nota y conserva original, anterior, vigente y autoria/fecha.
- Medicina consulta texto e historial sin campo de registro ni rectificacion.
  SQLite de solo lectura confirma una nota, una rectificacion y eventos generales
  sin contenido privado. EP-22 sigue activo. Evidencia local:
  `.tmp/nursing-notes-manual-ep22.json` y `.tmp/nursing-notes-manual-ep22-readonly.json`.
- Siguiente accion: elegir otra necesidad funcional concreta. Bloque de
  enfermeria cerrado; documentacion del ensayo incorporada en esta entrega.

- Activado y verificado en PC: evolucion de enfermeria en tarjeta
  compacta y pantalla propia. Un texto con autor/fecha del servidor; crea
  enfermeria responsable confirmada en episodio activo. La autora rectifica
  con motivo, tambien despues del relevo; originales y cadena conservados.
- Medicina, enfermeria y supervision consultan. Dos tablas privadas y eventos
  generales sin texto clinico; borradores por cuenta/rol/API/episodio y recuperacion
  del envio original sin borrar ediciones posteriores. Sin nuevas reglas de alta.
- Validacion local completa: backend 937 aprobadas (una advertencia existente);
  frontend 1094/1094 en 112 archivos, lint sin advertencias y build aprobado
  con aviso de bundle ya existente. Fuentes sin cambios durante las suites.
- Migracion repetida en copia: 52 tablas anteriores preservadas, dos nuevas
  vacias, integridad/FK correctas. Revision ficticia de escritorio y 390 px
  sin desbordamiento; borrador conservado al volver. Sin escrituras clinicas.
- Activacion autorizada y completada con la misma copia: respaldo
  `clinical-20261223T164620Z-c87f39b4.sqlite3` verificado y restaurado; arranque
  completo repetido dos veces en copia y base activa comprobada. 25 pacientes,
  26 episodios; filas/secuencias anteriores identicas antes del smoke y dos
  tablas nuevas vacias. Integridad/FK correctas. API/HTML/modulos actuales
  responden; notas anonimas 401 y consulta autenticada 200. Sesion demo temporal
  creada y revocada, sin registrar notas ni modificar datos clinicos anteriores.
  Evidencia de activacion: `.tmp/nursing-notes-activation-48d0a5fc/report.json`.
- Entrega publicada en origin/main: evolucion de enfermeria `d9c5271`,
  con su migracion, pruebas y documentacion de activacion. La nota documental
  de publicacion no cambia las fuentes validadas ni los datos del demo.
  Comprobacion remota: [GitHub Actions de main](https://github.com/ElisaldoVegaRosa/patient-flow-tracker_MedicControPlus/actions/workflows/ci.yml?query=branch%3Amain).
- Siguiente accion: elegir otra necesidad funcional concreta; bloque disponible
  en PC. No hay una nueva implementacion aprobada.
  Evidencia local: `.tmp/nursing-notes-validation.json`.

- Completado: ensayo manual de medicamentos en EP-22, copia demo, con datos
  ficticios. Dos dosis: una administrada por enfermeria y otra no administrada,
  pendiente de resolucion; el alta quedo bloqueada. Medicina cancelo la segunda,
  quedaron cero pendientes y el alta se habilito sin cerrar el episodio.
  Historial de cuatro acciones conservado; contraste SQLite de solo lectura
  confirma estados, autores, nota original y episodio activo. Evidencia local:
  `.tmp/medication-manual-ep22.json` y `.tmp/medication-manual-ep22-readonly.json`.
- CI publicada aprobada para `fef2411`: backend 908 aprobadas, 3 exclusivas
  de Windows omitidas en Linux; frontend 1068/1068 en 110 archivos, lint/build.
  [Ejecucion final 228](https://github.com/ElisaldoVegaRosa/patient-flow-tracker_MedicControPlus/actions/runs/51223945609). Sin cambios de aplicacion tras esa validacion.
- Ensayo de medicamentos cerrado; el siguiente bloque aprobado es evolucion
  de enfermeria, descrito al inicio.

- Completado y disponible en PC: directorio compacto para las once funciones del episodio,
  con una sola pantalla visible y regreso que conserva campos, foco y posicion.
  Contexto y acceso a alertas permanecen disponibles; permisos anteriores.
  Historial e identidad abren directamente desde sus accesos; recuperacion
  de formularios abre la funcion correspondiente. Sin cambios de API/base.
- Validacion cerrada por etapas: suite completa 1051 aprobadas/17 fallidas de
  1068 en 110 archivos; fallos por navegacion antigua/espera de apertura.
  Tras adaptar solo pruebas: 46/49 y luego 11/11 del archivo restante.
  Todos los casos afectados aprobados; codigo de producto sin cambios desde
  la suite completa. Lint/build aprobados; revision visual escritorio/movil
  correcta. Evidencia:
  `.tmp/episode-sections-validation.json`.
- Publicado en origin/main: API/migracion de medicamentos `2c14a01` y
  pantallas del episodio/interfaz de medicamentos `4cfd4f0`.
  GitHub Actions del codigo publicado: [ejecucion 227](https://github.com/ElisaldoVegaRosa/patient-flow-tracker_MedicControPlus/actions/runs/51223486044).
  Esta nota de publicacion solo modifica documentacion; las fuentes y pruebas
  corresponden al SHA enlazado. Acceso movil pendiente de red/IP/TLS vigentes.

- Completado y activado en PC (22/12): cotejo de coincidencias por
  Admision/archivo, integrado en verificar/rectificar identidad y disponible
  desde el episodio. Documentos presentes y diferentes, confirmacion expresa,
  motivo/fuente obligatorios; supervisor consulta. Las fichas quedan separadas.
- Auditoria ligada a ambas identidades; cambiarlas exige nuevo cotejo.
  Escritura atomica y reintentos originales protegidos; conserva ediciones
  posteriores. Documento coincidente o ausente sigue requiriendo revision.
- Validacion remota del cotejo en `f1ec7f3`: [CI 51093375303](https://github.com/ElisaldoVegaRosa/patient-flow-tracker_MedicControPlus/actions/runs/51093375303)
  aprobada: backend 873, 3 exclusivas de Windows omitidas en Linux, una
  advertencia, 349,76 s; frontend 1004/1004 en 105 archivos, lint y build.
  Validacion local anterior conservada: backend 876 en dos tramos y frontend
  dirigido 48; incidencias locales/limites en `.tmp/identity-reviews-validation.json`.
  La corrida remota completa aprobo todas las pruebas frontend sin reintentos.
- Activacion autorizada: respaldo 1cd5cb2f restaurado y migrado en 6d5d230d;
  tambien se verifico la base activa despues del arranque. 25 pacientes y
  26 episodios, todas las filas/secuencias anteriores identicas, tabla de cotejo
  nueva vacia, integridad/FK correctas. API/rutas/pantalla actuales verificadas;
  consulta anonima rechazada. Sin registrar decisiones ni pacientes de prueba.
  Evidencia: `.tmp/identity-reviews-activation-6d5d230d/report.json`.
- Acceso PC: http://localhost:5173/. Movil pendiente: Wi-Fi apagada;
  verificar HOME-WIFI, direccion vigente y certificado antes de activar LAN.
  No utilizar direcciones historicas sin esa comprobacion.
- Publicado en origin/main (22/12): cotejo `f1ec7f3`, con CI aprobada para
  ese SHA. Nota documental final de validacion incluida en esta misma entrega;
  no cambia fuentes de aplicacion, pruebas ni configuracion de ejecucion.
- Activado en PC (22/12): indicaciones y registro de administracion
  de medicamentos. Revision tecnica y alcance inicial preparados en
  [plan del bloque](MEDICATION_ADMINISTRATION_PLAN.md). Criterios confirmados:
  dosis unicas/repetidas y no administrado pendiente de resolucion medica.
  API, migracion aditiva y panel implementados localmente; integracion de alta,
  relevos, resumen, colas, demoras y reintentos validados. Activado con la
  misma base; publicado en los commits indicados arriba. Acceso movil pendiente.
- Medicacion validada localmente: backend completo 911 aprobadas (una advertencia); frontend
  completo 1021/1021 en 108 archivos, lint y build aprobados. Fuentes
  sin cambios durante sus respectivas corridas. Se conserva el fallo inicial
  frontend (1019 aprobadas/2 fallidas) y el diagnostico en la evidencia.
- Dos pruebas existentes sincronizadas: esperar la sesion antes del panel y
  completar la consulta asincrona antes de comprobar el borrador restaurado.
  Sus 21 pruebas pasan con ocho repeticiones adicionales. No se reprodujeron
  aisladamente los fallos iniciales; no se demostro una regresion de aplicacion.
  Sin aumentar tiempos, omitir pruebas ni cambiar runner o reglas clinicas.
- Reinicio autorizado y completado con la misma base LAB: respaldo
  `clinical-20261222T211107Z-d8d15aa8.sqlite3` restaurado y migrado dos veces en copia;
  tambien se verifico la base activa. 25 pacientes y 26 episodios, filas y
  secuencias anteriores identicas, tres tablas de medicamentos nuevas vacias,
  integridad/FK correctas. Evidencia: `.tmp/medication-orders-activation-d56588a0/report.json`.
- API y frontend activos comprobados: ocho rutas nuevas, consulta autenticada
  del episodio/historial y rechazo anonimo 401. Sesion demo temporal creada y
  revocada; sin registrar indicaciones, administraciones ni otros datos clinicos.
- Completado y disponible en PC: cuatro tarjetas para alergias, enfermedades
  relevantes, cirugias y medicacion habitual. Cada una abre su propia pantalla;
  Volver al episodio conserva textos, filas, foco y posicion. Formularios
  montados durante la navegacion, incluso si falla el almacenamiento.
- Estados sin consultar/sin informacion/no refiere diferenciados; solo se
  cuentan medicamentos guardados. Aviso de alergias conservado ante errores
  de actualizacion. Envios activos/inciertos bloquean el cambio de seccion.
  Aislamiento por usuario, rol, paciente y episodio; renovacion/interrupcion
  de sesion del mismo usuario no recrea formularios ni vacia campos.
- Validacion anterior (cuatro tarjetas): 1043/1043 pruebas en 109 archivos, lint y build
  aprobados. 22 casos nuevos de navegacion; correccion comun comprobada en
  91 pruebas dirigidas. Vista ficticia revisada en PC y viewport movil de
  390 px, sin desbordamiento y con borrador conservado al volver. Backend y
  scripts sin cambios: se conserva la validacion previa de 911 pruebas.
  Evidencia: `.tmp/clinical-record-cards-validation.json`. Sin escrituras clinicas.
- Completado: tarjetas para el resto del episodio por funcion y rol.
  Alcance: identidad, triaje, signos, evaluacion, medicamentos, ordenes,
  reevaluaciones, LAB, alertas, historial y alta. Sin cambios de API ni reglas.
  Aceptacion: una pantalla visible, regreso con campos/foco/posicion conservados,
  acceso directo a alertas, contexto visible, permisos y contadores veraces.
- Siguiente: elegir otra necesidad funcional concreta; no hay otra nueva
  implementacion aprobada. Evidencia local previa: `.tmp/medication-orders-validation.json`.

## Prioridades vigentes

Nivel actual: demo funcional avanzado, validado localmente y previo a un piloto
institucional. No hay un alcance total cerrado que permita un porcentaje global.
La capacidad sintetica previa de 30 sesiones no acredita 30 equipos reales ni
carga mixta sostenida con la version actual. Medicacion habitual ya funciona;
indicaciones de tratamiento y administracion son un bloque distinto.

| Momento | Bloque | Pendiente concreto / criterio de cierre |
|---|---|---|
| Completado | Publicacion del cotejo | `f1ec7f3` en origin/main, [CI aprobada](https://github.com/ElisaldoVegaRosa/patient-flow-tracker_MedicControPlus/actions/runs/51093375303); confirmacion documental final dentro de la misma entrega. |
| Si se retoma el movil | Conexion PC-movil | Encender HOME-WIFI en la PC, verificar red e IP, preparar compilacion LAN vigente y comprobar certificado. Verificar acceso desde el movil antes de declararlo restablecido. |
| Publicado y activado en PC | Evolucion de enfermeria | Notas por responsable confirmado, rectificacion propia y contenido privado. Backend 937, frontend 1094, lint/build; migracion y respaldo verificados. Misma copia, datos anteriores conservados, API autenticada y anonimato comprobados. Ensayo manual EP-22 aprobado: borrador, registro, rectificacion auditada y consulta medica sin escritura. |
| Publicado y disponible en PC | Funciones del episodio compactas | Once tarjetas segun rol/estado, pantallas individuales y regreso sin perder borradores. Accesos directos y recuperacion conservan destino. 1068 casos verificados por etapas; evidencia local. |
| Publicado y disponible en PC | Ficha clinica compacta | Cuatro tarjetas y pantallas individuales con regreso; borradores, foco y posicion conservados. Frontend 1043 aprobadas, lint/build. Sin cambios backend ni migraciones. |
| Publicado y activado en PC | Indicaciones y administracion de medicamentos | [Plan confirmado](MEDICATION_ADMINISTRATION_PLAN.md): dosis unicas/repetidas y no administrado con resolucion medica. Backend 911 y frontend 1021 aprobadas, lint/build. Misma base, respaldo y migracion verificados. Ensayo manual EP-22 aprobado: administracion, no administracion, resolucion, auditoria y bloqueo/liberacion del alta, sin cerrar el episodio. Publicado en `2c14a01`/`4cfd4f0`; CI enlazada arriba. |
| Segun necesidad real | Dos fichas de la misma persona | Acordar consolidacion autorizada, episodios activos, trazabilidad y correccion de una union errada. El cotejo actual distingue personas diferentes; no consolida registros. |
| Antes del piloto | Operacion y recuperacion | Definir servidor, red/HTTPS, disponibilidad, copias fuera del equipo, restauracion y soporte. Comprobar recuperacion en el entorno elegido. |
| Antes de ampliar usuarios | Equipos y carga reales | Validar pulseras/impresion/tabletas si forman parte del piloto; ensayar concurrencia representativa, red y continuidad con criterios acordados. |
| Antes de usar datos reales | Acuerdo con el centro | Delimitar fuente oficial, responsables, permisos y politicas de custodia/contingencia con la institucion. La app mantiene su alcance de apoyo operacional. |
| Posterior y opcional | Integraciones externas | Identificar programa LAB y acceso autorizado; decidir si se requiere mensajeria institucional o integracion con otros registros. Sin dependencia de estas integraciones para el demo actual. |

Recomendacion: priorizar un circuito funcional
completo con utilidad diaria. Evitar rehacer la arquitectura o sumar integraciones
hasta que exista un problema observado y un criterio de aceptacion concreto.
Los siguientes bloques requieren acordar alcance antes de implementar.

## Antecedentes de entregas recientes

- Implementado, validado y activado (09/12): resumen del episodio para consulta, impresion o PDF,
  autorizado al retomar. Vista de solo lectura para medicina, enfermeria y
  supervision, con GET del episodio antes de abrir y antes de imprimir.
  Incluye identidad/estado, responsables, evaluaciones/notas vigentes, signos,
  ordenes/reevaluaciones, laboratorio y plan vigente tras alta. Fechas dominicanas
  en 12 h; anulaciones y pendientes explicitos; no imprime QR ni datos internos.
  No modifica notas, estados, permisos de API ni reglas de alta.
- Validacion de esta entrega: 43 pruebas dirigidas aprobadas (resumen,
  pulsera y ciclo del episodio), revision visual con datos ficticios correcta
  en escritorio y ancho movil 390 px; sin desbordamiento horizontal incluso
  con texto largo sin espacios. Usuario confirmo en PC, EP-22, apertura del
  resumen y vista de impresion legible, sin cortes laterales. No se declara
  impresion fisica, archivo PDF guardado ni prueba manual de impresion movil.
  Lint y compilaciones finales PC/LAN aprobados; advertencia de chunk conocida
  (PC 542,65 kB/154,94 kB gzip; LAN 542,60 kB/154,90 kB gzip).
  Primera completa: 963/965; una prueba uso el resumen anterior precargado
  mientras se ajustaban fuentes y otra tuvo EPERM por junction Windows.
  Completa final: 965/965, 101 archivos, 378,52 s, fuera del aislamiento
  para junctions; fuentes estables e identicas a la compilacion LAN preparada.
  Evidencia: .tmp/episode-summary-frontend-full-final.log. Sin ampliar tiempos
  ni modificar runners; ambas incidencias iniciales resueltas.
  Sin cambios backend: no se repite su suite anterior.
- Preparada LAN .tmp/demo-lan/episode-summary-20261209/network.json con la
  misma CA/certificado vigente. Respaldo local c8b2beca restaurado en ce54a67a:
  integridad/FK correctas, todas las filas/secuencias conservadas, 25 pacientes y
  26 episodios. Evidencia: .tmp/episode-summary-preparation.json y
  .tmp/episode-summary-validation.json. No cambia la base en uso.
- Activacion autorizada y verificada: misma base/certificado, respaldo c9856358
  restaurado en c2720764; integridad/FK correctas y todas las filas/secuencias
  anteriores conservadas sin diferencias. Salud PC/API/HTTPS y HTML/JS del
  resumen servidos identicos a la compilacion preparada. LAN activa:
  .tmp/demo-lan/episode-summary-20261209/network.json.
- Validacion manual de vista/impresion cerrada con confirmacion del usuario.
  Entrega del resumen en origin/main autorizada por el usuario. La validacion
  remota se consulta en [GitHub Actions de main](https://github.com/ElisaldoVegaRosa/patient-flow-tracker_MedicControPlus/actions/workflows/ci.yml?query=branch%3Amain).
  Publicado como 8a944db, [CI 48435190396](https://github.com/ElisaldoVegaRosa/patient-flow-tracker_MedicControPlus/actions/runs/48435190396)
  aprobada: backend Linux 833/3 omitidas Windows; frontend 965/965, lint/build.
  Resolucion de duplicados sigue pendiente; rectificacion en curso arriba.

- Completado, activado y publicado (08/12):
  cancelacion de ordenes generales pendientes solo por medico responsable
  confirmado; rectificacion de nota solo por su autor. Episodios activos,
  motivo obligatorio, realizacion/original/auditoria conservados. Un relevo
  no transfiere autoria. No se borra una realizacion ni se devuelve a pendiente.
  Laboratorio, reevaluaciones y reglas de alta conservan sus flujos propios.
- Funcional 1b928d0 publicado en origin/main. CI
  [48187838771](https://github.com/ElisaldoVegaRosa/patient-flow-tracker_MedicControPlus/actions/runs/48187838771)
  aprobada para ese SHA: backend Linux 833 aprobadas/3 omitidas por ser pruebas
  exclusivas Windows; frontend completo 942/942, 100 archivos, lint/build
  aprobados. Los tres casos Windows aprobaron en la completa local.
- Validacion local sobre aa06731 con cambios de 1b928d0: backend completo 836/836,
  una advertencia, 2919,69 s; frontend final 942/942, 100 archivos, dos workers,
  460,02 s; lint/build aprobados, 530,55 kB/152,37 kB gzip. Advertencia conocida
  por tamano de chunk, sin cambiar limites del compilador.
  Evidencia: .tmp/task-management-backend-full.log,
  .tmp/task-management-frontend-full-terminal.log,
  .tmp/task-management-lint-terminal.log y .tmp/task-management-build-terminal.log.
  La dirigida final 68/68 cubre 403 por cambio de responsable y 409 ordinarios
  por realizacion concurrente/cierre; la completa se repitio tras estos tres
  casos (la anterior aprobo 939/939). Sin ampliar tiempos ni alterar runners.
  Frontend completo fuera del aislamiento por prueba LAN de junctions Windows.
- Respaldo local 00590d6b restaurado en ce3d7c93: 25 pacientes/26 episodios;
  integridad/FK correctas, esquema y todas las filas/secuencias conservados.
  Auditoria en tablas existentes; no requiere migracion nueva. LAN preparada:
  .tmp/demo-lan/task-management-20261208/network.json, mismo certificado vigente.
  Evidencia: .tmp/task-management-preparation.json y .tmp/task-management-validation.json.
- Activacion autorizada y verificada el 08/12: misma base/certificado;
  respaldo 94ff1495 restaurado en 57a9bef2. Integridad/FK y todas las filas/
  secuencias anteriores conservadas, 25 pacientes/26 episodios. Salud PC/API y
  HTTPS, HTML de LAN y rutas cancel/completion-note verificados. LAN activa:
  .tmp/demo-lan/task-management-20261208/network.json. Sin escrituras clinicas
  de prueba durante la activacion.
- Validacion manual confirmada por el usuario: EP-22, orden ficticia #25;
  medico.demo1 cancelo con borrador abierto de enfermeria.observacion. El intento
  posterior de guardar fue rechazado, la orden quedo Cancelada, el borrador se
  conservo y no se registro realizacion; guardar quedo deshabilitado.
  Prueba manual de rectificacion omitida por solicitud del usuario; no se declara
  ejecutada. Se conserva la validacion automatica anterior, sin repetir suites.
  Usuario solicita pruebas manuales guiadas cuando sean necesarias para verificar
  funcionalidad real; no recorridos de familiarizacion.
- Completado, activado y publicado (07/12): realizacion
  de ordenes generales de medicina/enfermeria.
  Implementada nota obligatoria de lo realizado, responsable confirmado de la
  disciplina, version ante cambios de responsable/identidad/cierre, autor/fecha
  y evidencia atomica. Reintentos conservan operacion original y notas posteriores;
  respuestas tardias no sustituyen un episodio diferente o ya cerrado.
  Laboratorio y reevaluaciones conservan sus flujos propios. No incluye aun
  anulacion ni correccion de estas ordenes, ni cambios en las reglas de alta.
- Publicado en origin/main: funcional 1d12b12. CI
  [47958257147](https://github.com/ElisaldoVegaRosa/patient-flow-tracker_MedicControPlus/actions/runs/47958257147)
  aprobada para ese SHA: backend Linux 803 aprobadas/3 omitidas (pruebas exclusivas
  de Windows), una advertencia; frontend completo 907/907, 98 archivos; lint y
  compilacion aprobados. Los tres casos Windows aprobaron en la completa local.
- Ajuste de cierre: la CI de cd1ee12 (47959683091) tuvo 906/907 frontend;
  fallo la comprobacion inmediata del campo restaurado en App.samples.test.tsx.
  La prueba ahora verifica el borrador guardado antes/despues de expirar sesion
  y espera su restauracion por efecto, sin ampliar tiempos ni cambiar runner.
  Revalidacion: muestras/cache 18/18; sincronizacion de formulario 4/4; lint y
  compilacion aprobados. Artefactos vigentes identicos byte a byte a los activos;
  sin cambios de codigo de aplicacion. Ajuste aa06731: CI
  [47977526346](https://github.com/ElisaldoVegaRosa/patient-flow-tracker_MedicControPlus/actions/runs/47977526346)
  aprobada: backend 803/3 omitidas Windows; frontend 907/907, lint/build correctos.
- Validacion local de esta entrega, sobre f2f025d con cambios de 1d12b12: 75 pruebas
  dirigidas backend aprobadas; completa 806/806, una advertencia, 2365,39 s.
  Evidencia: .tmp/general-tasks-backend-full-final.log. Interfaz: completa
  901/907; cinco expectativas del antiguo boton Completar actualizadas y una
  prueba LAN bloqueada por EPERM al crear junction en el aislamiento de Windows.
  Revalidacion de los dos archivos afectados fuera del aislamiento: 33/33;
  los otros 96 archivos aprobaron en la completa. Sin cambios de aplicacion entre
  ambas ejecuciones. Ajuste posterior: disposicion vertical exclusiva de estas
  tarjetas para evitar compresion del formulario; revalidacion de aplicacion y
  ordenes 51/51. Lint y compilaciones PC/LAN finales aprobados.
  Evidencia: .tmp/general-tasks-frontend-full.log y
  .tmp/general-tasks-frontend-affected.log y .tmp/general-tasks-frontend-layout.log;
  build PC 525,69 kB/151,31 kB gzip,
  advertencia conocida de tamano de chunk, sin cambiar limites del compilador.
- Activado el 07/12 con misma base LAB, 25 pacientes/26 episodios. Respaldo
  previo 9993b9e6 restaurado en 5cedee74; integridad/FK correctas. Todas las filas
  y secuencias anteriores conservadas; task_completions nueva y vacia. Sin
  escrituras clinicas de prueba. Dos ordenes antiguas conservan autoria desconocida.
  Salud PC/API y HTTPS verificados; pagina LAN coincide con compilacion preparada.
  PC http://localhost:5173/; movil https://192.168.100.40:5443/.
  LAN activa: .tmp/demo-lan/general-tasks-ci-20261207/network.json; certificado
  vigente reutilizado. Evidencia: .tmp/general-tasks-preparation.json y
  .tmp/general-tasks-validation.json. Sin diferencias de datos anteriores.
- Pendientes funcionales por priorizar (no aprobados como entregas):
  1. Resolucion de fichas posiblemente duplicadas. Deteccion conservadora
     disponible; fusion requiere reglas. Rectificacion de la misma ficha en curso arriba.
- Ampliaciones opcionales, por acordar: indicaciones estructuradas de medicamentos
  durante el episodio y registro de administracion; integracion con LAB externo
  o WhatsApp institucional. Medicacion habitual y gestiones manuales ya operan.
- Para una futura operacion en centro: delimitar entorno/equipos/cuentas reales
  y metas de carga/recuperacion. Esta preparacion se planifica para esa etapa.
- Orden actual: cerrar rectificacion auditada de identidad y despues decidir
  resolucion de duplicados. Pruebas, documentacion y publicacion
  se agrupan con cada entrega. No hay una estimacion global cerrada del producto.

- Completado y publicado: alergias, antecedentes medicos/quirurgicos y medicacion
  habitual por ficha. Funcional f4bf695 en origin/main; CI
  [47676395621](https://github.com/ElisaldoVegaRosa/patient-flow-tracker_MedicControPlus/actions/runs/47676395621)
  aprobada para ese SHA: backend, frontend, analisis y compilacion.
- Activado y validado el 06/12: medicacion habitual por ficha.
  Nombre obligatorio; presentacion si se conoce; cantidad, frecuencia y observacion
  opcionales; fuente comun. Distingue desconocido, no refiere y registrado.
  Medico responsable confirmado edita; enfermeria consulta; autor/fecha e
  historial. Sin prescripcion, calculos de dosis, interacciones ni administracion.
- Implementado: lista estructurada, version propia, guardado atomico e idempotente,
  reintentos originales y borradores con filas anadidas/retiradas. Cambios
  remotos conservan ediciones; descartar recupera la lista vigente del servidor.
- Validacion de la entrega del 06/12, sobre afc8d20: dirigidas backend/respaldo 59 aprobadas;
  interfaz estable 44 aprobadas; completa frontend 902/902, 97 archivos,
  dos workers, 593,84 s. Lint y build aprobados: 522,70 kB/150,41 kB gzip.
  Backend completo: 783/783, una advertencia, 3126,99 s; evidencia en
  .tmp/medications-backend-full.log.
  Primera completa frontend 899/902; sincronizacion de pruebas ajustada sin
  ampliar tiempos. Completa vigente: .tmp/medications-frontend-full-stable.log.
- Demo: misma base .tmp/communication-rollout-20261030/clinical-communication-working.sqlite3.
  PC http://localhost:5173/; movil https://192.168.100.40:5443/ (CA renovada el 07/12).
  Backend/gateway con medicacion habitual activada y rutas GET/PATCH verificadas.
  LAN actual: .tmp/demo-lan/general-tasks-ci-20261207/network.json.
- Respaldo final 5af02bf3 y restauracion e01e094b verificados. Filas clinicas y
  secuencias anteriores conservadas; integridad/FK correctas, 25 pacientes/26
  episodios. Unica diferencia: renovacion automatica de episode_presence
  (contador/vencimiento) por pestana abierta. Sin escrituras clinicas de prueba.
  Evidencia: .tmp/medications-preparation.json; dos tablas nuevas vacias.
- Reanudado el 07/12: PC/API/LAN disponibles con misma base. HOME-WIFI estaba
  desconectada; reconectada mediante el perfil guardado y recuperada .40.
  Integridad/FK correctas, 25 pacientes/26 episodios. Sin cambios de codigo.
- Renovacion completada el 07/12: usuario confirmo CA nueva instalada en el
  movil; gateway cambiado a .tmp/demo-lan/cert-renewal-20261207/network.json.
  Certificado remoto verificado con la CA nueva y comparado con el preparado;
  vigente hasta 06/01/2027. Backend y frontend conservaron sus mismos procesos.
  Compilacion validada reutilizada y comparada byte a byte. Salud PC/API/HTTPS e
  integridad/FK correctas; misma base, 25 pacientes/26 episodios.
  Evidencia/huella: .tmp/certificate-renewal-20261207.json.
- Cierre: activacion, respaldo/restauracion y validacion documentados. Publicacion
  funcional verificada; nota final incluida en la autorizacion de esta entrega.
- Renovacion cerrada: usuario confirmo acceso desde PC y movil. Politica de
  cumplimiento de ordenes generales confirmada. Siguiente: implementar ese bloque
  tras presentar el recuento solicitado; sin nuevas preguntas sobre esa politica.
  Recuento: revision de codigo/documentacion, sin escrituras clinicas ni suites.

### Acciones funcionales prioritarias (24/11)

- Completado, activo y publicado (24/11): busqueda y filtros del Historial general.
  Problema resuelto: descargaba todos los episodios y filtraba solo en navegador.
  Alcance: nombre/documento/EP, estado cerrado/anulado, fechas de cierre en hora
  dominicana y paginas de 20 desde API (maximo 50). Sin escrituras clinicas,
  fusion de fichas ni ampliacion de permisos. Cierre: filtros combinados,
  limites, fechas, permisos, errores y respuestas tardias cubiertos por pruebas.
- Completado: historial por ficha activo y publicado; cierre 083b71f, CI
  45516916565 aprobada.
- Validacion de la mejora general: dirigidas backend 27/27 y frontend 45/45.
  Frontend completo 836/837; unico fallo en prueba de presentacion antigua,
  adaptada al nuevo contrato y repetida junto al historial: 15/15 aprobadas.
  Sin cambios de aplicacion despues de iniciar las suites completas.
  Lint limpio y build aprobado (advertencia Vite 503,77 kB/146,24 kB gzip,
  limites sin cambios). LAN general-history-20261124 compilada y TLS verificado
  con la misma CA. Respaldo local 72d3391d verificado y restaurado
  en copia aislada f3868d67: 25 pacientes/26 episodios. Detalle en
  .tmp/general-history-preparation.json. No sustituye la base activa ni copia USB.
- Completado: backend completo 687/687 (2.382,31 s), una advertencia existente.
  Diff revisado, UTF-8 y enlaces locales correctos. Base de trabajo 083b71f;
  entrega funcional 3d6ffae publicada en origin/main.
- Autorizado por el usuario: activar API/movil con la misma base/CA, commits,
  push a origin/main, nota final y comprobacion de CI. No pedir otra vez esa
  autorizacion para esta entrega.
- Activado: servicios propios reiniciados con la misma base y certificado;
  LAN vigente .tmp/demo-lan/general-history-20261124/network.json (.40:5443).
  Respaldo final 747372b0 con servicios detenidos, mismo hash que 72d3391d;
  restauracion aislada 3d7ee97f verificada. API con nuevos filtros protegida
  (401 sin sesion), seis archivos HTTPS identicos a la compilacion; datos
  clinicos/auditoria identicos al respaldo, excluidas sesiones/presencia efimeras.
  Integridad/FK correctas, 25 pacientes/26 episodios. Sin nuevas escrituras
  clinicas ni ensayos manuales del asistente.
- Publicacion funcional verificada: 3d6ffae, con
  [CI 45525716520](https://github.com/ElisaldoVegaRosa/patient-flow-tracker_MedicControPlus/actions/runs/45525716520)
  aprobada para backend, frontend, analisis y compilacion. Nota final autorizada,
  exclusivamente documental; no repite suites locales ni reinicia el demo.
- Siguiente decision: elegir otra necesidad funcional; ninguna nueva aprobada.


- Completado: ingreso y correccion auditable del motivo, activos en PC/movil;
  entrega funcional 19b5714 y cierre f9b3c72 publicados, ambas CI aprobadas.
- Completado y activo: historial del paciente desde su episodio. Consulta
  otros episodios cerrados/anulados de la misma ficha; conserva permisos de
  Historial y los avisos de formularios sin guardar al abrir otra visita.
- Cierre: no cruza fichas con igual nombre/documento, excluye el episodio
  consultado y otros activos, pagina sin cargar historias completas, no escribe
  datos clinicos y descarta respuestas tardias de otro contexto.
- Validacion: dirigidas backend 22/22 y frontend final 23/23;
  backend completo 667/667 y frontend completo 832/832. Dos regresiones de
  respuesta tardia reproducidas y corregidas en la apertura comun por seleccion.
  Apertura bloqueada mientras hay un guardado pendiente, conservando la lectura.
  Lint/build finales aprobados; advertencia de tamano (500,61 kB), sin ampliar
  limite. Respaldo c86499ab y migracion aislada a5a39980 verificados: registros,
  secuencias e integridad conservados, 25 pacientes/26 episodios.
  LAN patient-history-20261124 preparada con .40/HOME-WIFI y misma CA.
  Indice aditivo 014, sin fusion ni
  ampliacion de permisos. Activado tras autorizacion expresa: misma base/CA,
  servicios propios responden y seis archivos HTTPS coinciden con la compilacion.
  Respaldo final 85df63ef verificado/restaurado; indice 014 instalado sin cambios
  de datos clinicos/auditoria, 25 pacientes/26 episodios conservados.
- Publicado: 27fa2ba en origin/main, con
  [CI 45515457290](https://github.com/ElisaldoVegaRosa/patient-flow-tracker_MedicControPlus/actions/runs/45515457290)
  aprobada para backend, frontend, analisis y compilacion. Nota final de
  validacion autorizada; cierre documental sin repetir suites locales.
- Siguiente decision: elegir otra necesidad funcional; ninguna nueva aprobada.
  Sin nuevos ensayos manuales ni escrituras clinicas.

### Acciones funcionales prioritarias (23/11)

- Entrega previa completada: circuitos integrales, recuperacion de envios, arranque con PID
  reutilizado, respaldo USB y guias. Publicado c373ac1, CI 45081866848 aprobada.
- Completado local: motivo de consulta opcional al registrar llegada, guardado
  por episodio, visible tras el alta y recuperable con el borrador. Permisos,
  migracion de episodios antiguos y reintentos comprobados en bases temporales.
- Completado: activacion autorizada en PC y LAN .40:5443, misma base y CA.
  Respaldo previo 4b0bc800 verificado, migracion aislada y activa comprobadas:
  registros anteriores identicos, 25 pacientes/26 episodios. Servicios propios
  responden y seis archivos HTTPS coinciden con la compilacion preparada.
  Configuracion .tmp/demo-lan/consultation-reason-20261123/network.json.
  Lint/build finales aprobados.
  Backend 649/649; frontend 792/793 y archivo de la unica asercion corregida
  repetido 4/4. Sin fallos de pruebas pendientes ni pruebas nuevas de app.
- Usuario confirma acceso PC y movil tras activar el campo. Completado:
  correccion auditable del motivo por Recepcion/Supervisor en episodios activos,
  con justificacion, historial, version propia y recuperacion de envios/borrador.
  Cierre: permisos y estados, auditoria atomica, concurrencia sin sobrescrituras,
  reintentos sin duplicados y preservacion de ediciones posteriores verificados.
  Backend completo 655/655 y frontend completo 809/809, lint/build aprobados.
  Sin fallos pendientes. Respaldo local/restauracion aislada
  5f005841 y compilacion LAN consultation-correction-20261123 verificados.
  Activacion autorizada expresamente: servicios propios reiniciados, misma base,
  direccion Wi-Fi y CA. Copia final a35a5032 con restauracion aislada aprobada;
  25 pacientes/26 episodios, registros clinicos y auditoria conservados.
  API de correccion activa, seis archivos HTTPS identicos a la compilacion.
  Excluye eliminar texto, corregir episodios cerrados/anulados y fusionar fichas.
  Publicado en origin/main: 19b5714, CI 45297509066 aprobada para backend,
  frontend, analisis y compilacion. Nota de cierre exclusivamente documental;
  sin repetir suites locales ni reiniciar el demo por documentacion.
  Siguiente: seleccionar otra necesidad funcional concreta.
  El asistente no ha ejecutado correcciones ni nuevas pruebas manuales sobre
  el demo. Publicacion y nota de cierre expresamente autorizadas por el usuario.
- Descartado: demostracion/recorrido para el usuario; conoce el flujo. Cada
  siguiente tarea debe resolver un problema funcional y tener criterio de cierre.

- Cierre del 22/11: nueva copia USB verificada en
  D:/MedicControlPlus-demo-20261122-574f8a1e, respaldo
  clinical-20261122T225307Z-574f8a1e.sqlite3, 25 pacientes/26 episodios.
  Restauracion .tmp/usb-restore-20261122-574f8a1e.sqlite3 aprobada, mismo hash
  que la copia anterior. Anterior conservada; base activa sin sustituir.
  Status previo: backend/frontend responden; gateway propio sin respuesta HTTPS.
  No se interviene en la red ni se reinicia el demo durante este respaldo.

- 22/11: inventario actualizado en DEMO_READINESS.md sobre 1f65d6d y evidencia
  EP-24/25/26; elimina pendientes ya completados y distingue condiciones de campo.
  Guia DEMO_QUICK_START.md preparada con arranque de la copia correcta, LAN,
  envios pendientes, parada y respaldo USB. Enlace desde DEMO_OPERATIONS.md;
  ejemplo LAN actualizado a consult-result-20261122. Revision solo documental,
  sin ejecucion de comandos operativos ni nuevas pruebas de app.
  Rutina manual acordada: al terminar cada sesion y antes de cambios importantes.
  Usuario conecta/guarda USB; asistente prepara, verifica y restaura copia aislada
  cuando se lo pida. Conserva copias anteriores, sin programacion automatica.
  Siguiente decision sustituida por las prioridades funcionales del 23/11.
  Entrega documental revisada; usuario autoriza commit, push a origin/main y CI.

- 22/11: respaldo externo verificado en Kingston DataTraveler USB, disco 1,
  D: FAT32, separado del disco NVMe de Windows. Carpeta nueva
  D:/MedicControlPlus-demo-20261122-2311eb7d con SQLite, SHA-256 y LEEME.
  Respaldo clinical-20261122T222347Z-2311eb7d.sqlite3: 25 pacientes/26 episodios.
  Verificacion desde USB y restauracion aislada en
  .tmp/usb-restore-20261122-2311eb7d.sqlite3 aprobadas, hash coincidente.
  Base activa conservada; no se inicia app con la restaurada. Documentacion
  nueva local; inventario y guia consolidados en la revision descrita arriba.
  Ensayos de app se coordinan antes.
- Controlador publicado como 1f65d6d en origin/main; CI 45072785037 aprobada
  para backend, frontend, lint y build. Repositorio limpio antes de estas notas.

- 22/11: correccion local del controlador tras reiniciar Windows. Compara
  primero la fecha de creacion del PID registrado; si es distinta, descarta
  su identidad sin consultar el ejecutable del proceso ajeno. Si no puede
  verificar fecha o ejecutable con fecha coincidente, conserva el bloqueo.
  Regresion reproduce el fallo anterior; controlador y LAN 50/50 aprobadas,
  incluida comprobacion nativa del proceso de pytest. Sin arranque ni parada
  de servidores en estas pruebas. Entrega revisada; commit/push y CI autorizados.
- Entrega anterior 7f97717 publicada en origin/main; CI 45070973667 aprobada
  para backend, frontend, lint y build. Pruebas moviles EP-24 cerradas.

- 22/11: ensayo EP-24 de envio sin conexion confirmado por el usuario:
  consulta sin confirmacion, reintento original tras reconectar, una entrada
  del diagnostico numero 3 y retirada del aviso pendiente. Formulario conservaba
  textos sin editar: fallo reproducido en consulta y reintento tras refresco.
  Correccion local usa lectura de campos incluso deshabilitados para reconocer
  el borrador confirmado; conserva ediciones posteriores y otros formularios.
  Dirigidas 70/70 aprobadas. Suite frontend: 780/786; seis fallos EACCES
  del gateway aislado. Gateway fuera del aislamiento 8/8; lint/build aprobados.
  Compilacion corregida activada con autorizacion en HTTPS .40, misma base y
  certificado. Configuracion .tmp/demo-lan/recovery-cleanup-20261122/network.json.
  Servicios propios responden; index y JavaScript servidos coinciden por hash.
  Usuario confirma prueba numero 4: tras reintento, campos vacios, una sola
  entrada en historial y panel pendiente retirado. Limpieza manual aprobada.
  Consulta: regresion reproduce que una actualizacion de referencias borra
  su resultado y revive el error del guardado original. Correccion local
  conserva el ultimo resultado por clave, muestra consulta/reintento en curso
  y distingue el error de consulta del error original. Dirigidas 49/49;
  frontend completo 788/788 (86 archivos, 264,33 s) fuera del aislamiento,
  lint/build aprobados. Esto no demuestra una causa de red en Android.
  Panel actualizado en LAN con autorizacion: configuracion activa
  .tmp/demo-lan/consult-result-20261122/network.json, misma base y CA.
  Tres servicios propios responden; index y JavaScript verificados por hash.
  Usuario confirma prueba numero 5: consulta devuelve y conserva Todavia
  no hay confirmacion. El Failed to fetch visible era el error original junto
  al formulario; no demuestra un fallo de consulta. Reintento: campos vacios,
  una entrada y panel retirado. Prueba manual cerrada; usuario autoriza crear
  commit, publicar en origin/main y comprobar CI para esta entrega revisada.

- Ensayo manual de desconexion movil EP-24 confirmado por el usuario:
  borrador numero 2 conservado en la misma pestana sin recargar, con Wi-Fi y
  datos moviles desactivados. Tras reconectar HOME-WIFI, un solo guardado
  confirmado y una sola entrada del segundo diagnostico en el historial.
  El primer guardado accidental corresponde a otro registro ficticio.
  Evidencia de la prueba previa; ensayo de envio posterior registrado arriba.

- 11/11: reinicio LAN autorizado completado en servicios propios. PC estaba
  en HOME WIFI2; reconectada a HOME-WIFI, .40, Private. Respaldo previo
  clinical-20261111T131230Z-55065b59.sqlite3 verificado (25 pacientes/26 episodios).
  Parada de procesos vivos y arranque posterior aprobados; tres servicios
  responden. Usuario confirma EP-24 y la evaluacion previa en PC y Redmi.
  Prueba de recuperacion publicada como 48b6cb0; CI 43029663568 aprobada.

- Demo HTTPS LAN comprobado por el usuario desde Redmi Note 11 por Wi-Fi,
  https://192.168.100.40:5443. CA instalada, acceso y sesion medico.demo1
  confirmados. Camara lee QR de EP-24, identifica el episodio correcto y permite
  guardar evaluacion ficticia, confirmada despues en la PC con su autor.
- Configuracion activa .tmp/demo-lan/consult-result-20261122/network.json.
  Certificado publico del ensayo mediccontrol-demo-ca-wifi.cer. Perfil Wi-Fi
  Private; regla propia Node/TCP5443, IP local .40 y origen 192.168.100.0/24.
  Ethernet 2 tambien quedo Private durante la activacion inicial autorizada.
- Comparacion fisica completada por el usuario: RJ45 de laptop .12 alcanza
  al movil .2 (2/2). Al devolver el mismo cable al dock, Ethernet 2 recibe .14
  y alcanza al movil (3/3), con puerta de enlace coincidente con Wi-Fi.
  Usuario confirma causa inicial: dos servicios y routers distintos, PC por
  cable en HOME WIFI2 y Wi-Fi de PC y movil en HOME-WIFI. Ambas conexiones
  de PC usaban 192.168.100.0/24, con puertas de enlace fisicas distintas.
  Ensayo de app por HOME-WIFI. Detalle en LOCAL_VALIDATION. Documentacion local.
- Backend completo 642 aprobado, con 48 dirigidas posteriores; frontend completo
  782/782 y gateway dirigido posterior 8/8 aprobados. Lint, build y TLS aprobados.
  Primer backend aislado incompleto; repeticion fuera del aislamiento aprobada.
- Respaldo posterior al ensayo verificado, 25 pacientes y 26 episodios, en
  backups/clinical-20261109T000742Z-69cf0ced.sqlite3; restauracion aislada
  .tmp/lan-demo-final-restored-69cf0ced.sqlite3, SHA-256 coincidente.
- Guia vigente [DEMO_LAN_HTTPS](DEMO_LAN_HTTPS.md). Modo LAN publicado como
  519c558 en origin/main, CI 42539476679 aprobada para backend, frontend, lint
  y build. La comparacion fisica posterior agrega solo evidencia documental.

- Publicado `f7c9435` en `origin/main`, con CI aprobada (backend, frontend, lint y build).
- CI: https://github.com/ElisaldoVegaRosa/patient-flow-tracker_MedicControPlus/actions/runs/42523463033
- Relevo y correccion del aviso falso de campos sin guardar completados.
- Inventario y guion integral consolidados. EP-25 y EP-26 completados por el
  usuario, con resultados registrados y correccion visual comprobada.
- Nuevas pruebas directas se coordinan con el usuario; nuevos commits y push
  requieren autorizacion expresa.

- Inventario documental consolidado el 08/11/2026 en [DEMO_READINESS](DEMO_READINESS.md).
  Guion preparado en [DEMO_INTEGRAL_GUIDE](DEMO_INTEGRAL_GUIDE.md).
  Circuito principal EP-25 confirmado completo por el usuario, incluido relevo
  con pendientes conservados, resultados revisados, alta e historial. Respaldo
  y restauracion aislada previos verificados. Variante EP-26 confirmada: alta
  con plan, publicacion posterior, revision medica y seguimiento con cero
  pendientes, responsable y plan conservados. Contacto y explicacion clinica
  confirmados por el usuario, con ambos hechos conservados en historial.

- EP-26: aviso autorizado y gestion ficticia de contacto confirmada por el
  usuario. Explicacion clinica e historial confirmados. Casillas desalineadas
  corregidas localmente. Pruebas dirigidas 11/11 y frontend completo 774/774
  (85 archivos, 443,36 s, dos trabajadores) aprobados. Build aprobado tras
  declarar tipos Node usados solo por la prueba de CSS. Lint final aprobado.
  Usuario confirma casillas junto a sus textos y bien alineadas. Entrega local
  revisada y publicada como f7c9435, con CI aprobada. La preparacion LAN
  posterior permanece local, pendiente de ensayo y nueva autorizacion de commit.

### Evidencia previa de la entrega (anterior a publicacion)

- Comprobacion UI autorizada de la correccion: extension ficticia guardada de
  06/11/2026 08:00 a 09:00 hora dominicana; confirmacion visible del servidor.
  Navegacion a Resumen de relevo completada sin aviso de campos sin guardar;
  getJsDialog confirma ausencia de dialogo. No se modifica EP-24 en esta prueba.
- Captura de evidencia falla por timeout Page.captureScreenshot (dos mecanismos
  con mismo backend); no afirmar captura guardada. Verificacion por arbol UI
  y estado de dialogo, no inferida por simple clic. Sin cambio de codigo posterior.
- Correccion validada localmente (773 frontend, lint/build y prueba directa).
  Entrega revisada y preparada; pendiente autorizacion de commit/push y CI.

- Aviso tras extension reproducido con test antes de corregir: formulario hermano
  /staff/shifts/1 (Editar planificacion deshabilitado) recibe defaultValue nuevo
  al refrescar mientras conserva valor previo. operationalFormDirty marca pendiente.
- Correccion comun OperationalWriteForm: al cambiar version servidor sincroniza
  valores nativos solo si no existe borrador. Borradores conservan campos y baseline
  anterior, con bloqueo/revision de conflicto habitual. Sin cambios de backend.
- Dirigidas 13 + 2 aprobadas, lint/build correctos tras ajustar tipos de tests.
  Frontend completo 773/773 (85 archivos, 254,09 s, dos trabajadores)
  aprobado. Sin nueva prueba directa, reinicio, commit ni push.

- Prueba UI de relevo EP-24 completada por agente con autorizacion del usuario.
  Consulta retenida durante propuesta a Observacion; tras aceptar con cuenta
  enfermeria.observacion cambia responsable y se conserva tarea #20 pendiente.
  Resumen contrastado en coordinacion (actualizacion manual) y receptora; historial
  PROPOSE por medico.demo1 / ACCEPT por enfermeria.observacion verificados.
- Preparacion: demo iniciado con misma copia, turno ficticio extendido a
  06/11/2026 08:00 hora dominicana, triaje P3/Sala de espera por enfermeria demo,
  area Consulta -> Observacion y asignacion inicial enfermeria.consulta.
  Usuario inicio sesiones personales; agente no obtuvo contrasenas/tokens.
- Estado final EP-24 ACTIVE, responsable enfermeria.observacion, inicio sin
  confirmar, tarea #20 pendiente. No se completan pendientes ni se cierra episodio.
- Incidencia aparte: aviso de campos sin guardar al salir de extension ya
  confirmada; bloqueo del control Chrome resuelto mediante intervencion del usuario.
  Incidencia posteriormente reproducida y corregida; ver bloque inicial.
  No cambios de codigo, nuevas suites, commit ni push durante este ensayo.

- Publicacion confirmada: 748f342f2bc2b4e90266c54d1f403ff497e51dd8 en origin/main.
  CI 41947576444 SUCCESS: backend/frontend/lint/build. Resumen activo en demo,
  comprobacion visual confirmada. Repositorio limpio al completar publicacion.
- Ensayo posterior completado; evidencia y estado final en bloque inicial.


### Contexto publicado anterior (referencia)

- Resumen automatico de relevo implementado localmente: GET /care/handover,
  vista Resumen de relevo para medicina/enfermeria y permiso de coordinacion.
  Pendientes agregados por lotes, responsables/propuestas, filtros y apertura.
  Sin notas manuales ni transferencias/completados al consultar.
- Alcance de cobertura: muestra responsables ausentes/cuentas inactivas;
  disponibilidad y cobertura efectiva siguen en Colas y responsables.
  Seguimiento tras alta conserva sus bandejas; solo activos en el resumen.
- Validacion: 35 backend relacionadas y test adicional de responsables aprobado;
  18 frontend dirigidas, lint/build aprobados; frontend completo 770/770
  (84 archivos, 266,46 s, dos trabajadores). Comprobacion manual guiada confirmada por usuario.
  Fallos de fixtures corregidos (conexion por hilo y precondiciones care_episodes),
  sin cambio de reglas de app. Reinicio autorizado completado con misma base;
  usuario confirma filtros, apertura, actualizacion y busqueda conservada.
  Entrega revisada y preparada; alcance en SHIFT_HANDOVER_PLAN.md.
  Pendiente autorizacion de commit/push a origin/main y comprobar CI.

- Publicado 9b3a7efdb9cffd31c08132d8b896d37713ce8896; CI 41353510385 SUCCESS,
  backend/frontend/lint/build verificados en sesion previa. Demo retomado tras
  reinicio con misma base; usuario confirma acceso.
- Bloque elegido para evaluar: resumen de cambio de turno. Analisis encuentra
  datos existentes en colas/demoras/seguimientos, sin vista compacta de entrega.
  [Propuesta de alcance](SHIFT_HANDOVER_PLAN.md): consulta de pendientes sin
  transferencias implicitas; usuario elige resumen automatico, implementacion descrita arriba.
  Sin carga real, commit ni push nuevos.

- Ensayo sostenido autorizado y completado: 30 sesiones, 41 rondas/600 s,
  3799 operaciones en 625,672 s; cero errores inesperados. 30 logins correctos,
  3690 lecturas; 24 escrituras finales y replay sin duplicados, conflicto protegido.
  Integridad/FK correctas, 67 pacientes/episodios sinteticos finales.
- Panel p95 180,565 ms/max 263,487 ms; colas p95 697,987 ms, episodio 113,543 ms.
  Informe .tmp/capacity-runs/capacity-30-cg_w_clb/report.json. Puerto privado
  cerrado; demo propio responde con misma copia. Sin reinicio del demo.
- Alcance: consultas sostenidas y guardados al final; no memoria/CPU ni escrituras
  distribuidas. Percentiles globales no prueban tendencia temporal ni capacidad
  en campo. Sin nueva carga, commit o push autorizados para esta ampliacion.

- Ensayo sostenido priorizado por usuario y preparado: --steady-minutes 10,
  30 sesiones, 41 rondas cada 15 s, ventana de consultas 600 s, 3799 operaciones.
  Misma base sintetica inicial, timeout 10 s y escrituras/replay/conflicto al final.
- Preparacion validada: 27 pruebas del controlador aprobadas (12,73 s), una
  advertencia; modo descriptivo confirma plan sin abrir servidor. Sin carga real.
- Ejecucion posterior completada, resultado en bloque inicial. Sin nuevos
  commits/push autorizados. Duracion total sera algo mayor de diez minutos por
  preparacion/login/guardados. No mide memoria ni escrituras sostenidas.

- Publicacion verificada: 2a59902fb7a4913cde671da63bb27eb8a65b0b85 en origin/main.
  CI 41332475264 SUCCESS: backend, frontend, lint y build (9:05).
  https://github.com/ElisaldoVegaRosa/patient-flow-tracker_MedicControPlus/actions/runs/41332475264
- Siguiente decision: elegir continuidad operacional del demo. Recomendacion:
  planificar ensayo sostenido con duracion y carga acordadas, porque los ensayos
  anteriores son cortos. No nueva carga autorizada ni nuevos compromisos de campo.
  Esta actualizacion documental queda local; sin nuevo commit/push autorizado.

- Revision de restauracion completada: frontend completo con maxWorkers=2,
  83 archivos/767 pruebas aprobados en 209,27 s, sin otras suites simultaneas.
  Sin cambios de app, esperas, configuracion del runner ni dependencias.
- Resultado compatible con sensibilidad a carga del fallo anterior, no prueba
  causal definitiva. Se conservan ambos informes: fallo 766/767 por defecto bajo
  concurrencia y aprobacion actual con dos trabajadores. No declarar curado un
  defecto de produccion no reproducido. Detalle en LOCAL_VALIDATION.md.
- Entrega preparada y revisada: [alcance y validaciones](PERFORMANCE_RELEASE.md).
  Publicacion finalizada; SHA y CI verificados constan en bloque inicial.
  Sin mas carga ni reinicios necesarios.

- Ultima comprobacion 01/11/2026: reinicio autorizado completado con misma base
  .tmp/communication-rollout-20261030/clinical-communication-working.sqlite3.
  Backend/frontend propios y respondiendo; no se sustituyo la base.
- Ensayo aislado autorizado con resumen: 30 sesiones, 649 operaciones/101,235 s,
  cero errores inesperados. Integridad/FK, 24 escrituras y reintentos sin duplicados;
  conflicto compartido 1 HTTP 200 y 11 HTTP 409 esperados. Puerto privado cerrado.
- Panel p95 6180,726 -> 390,208 ms; max 6541,905 -> 514,247 ms. Mismo plan y
  controlador; medicion local sintetica breve, sin certificar capacidad en campo.
  Informe .tmp/capacity-runs/capacity-30-70k9j_lc/report.json.
- Comprobacion visual guiada confirmada por usuario: indicadores, busqueda,
  limpieza y apertura del episodio correctos. EP-23 cerrado queda fuera del listado
  activo; se corrigio el ejemplo de prueba sin modificar codigo.
- Revision posterior de intermitencia: resultado vigente en bloque inicial.
  Sigue registrada intermitencia frontend: suite 766/767, archivo aislado 2/2;
  no afirmar suite completa verde. Sin commit/push ni otra carga autorizados.

### Antecedentes y validacion del cambio

- Correccion del bloqueo de autenticacion implementada localmente y validada.
  PBKDF2 fuera del bloqueo; relectura atomica de cuenta, credenciales, permisos y
  revision antes de insertar sesion. Cambios concurrentes rechazan el intento.
  SQLite ocupado devuelve 503 controlado; sin ampliar esperas ni reducir hash.
- Validacion consultada el 01/11/2026: dirigidas 40/40 (58,16 s); backend completo
  608/608 (1283,88 s), una advertencia. Frontend sin cambios, no repetido.
  Registro y comandos en LOCAL_VALIDATION.md. Sin nuevo commit/push.
- Ensayos anteriores con backend 729b8b3: cinco y quince sesiones completados
  (109/325 operaciones); treinta detenido en login, 25 HTTP 200 y cinco HTTP 500
  por bloqueo SQLite. No alcanzo lecturas/escrituras de treinta sesiones.
  [Plan y resultados historicos](CAPACITY_OBSERVATION.md).
- Repeticion autorizada 01/11/2026 con correccion local: treinta sesiones,
  649 operaciones/114,204 s, 30 logins HTTP 200, cero errores inesperados.
  24 guardados independientes y sus reintentos sin duplicados; conflicto compartido
  1 HTTP 200/11 HTTP 409 esperados. Integridad/FK/autorias correctas.
- Login p95 2480,300 ms; panel p95 6180,726 ms y max 6541,905 ms.
  El bloqueo de acceso no se reproduce; queda demora relevante en panel bajo carga.
  Ensayo sintetico local corto, no certifica uso real, red o duracion sostenida.
- Informe .tmp/capacity-runs/capacity-30-y2c1dc65/report.json. Proceso privado
  detenido/puerto cerrado; demo propio responde con misma copia de comunicacion.
  Sin reinicio del demo ni commit/push. Fuente es 729b8b3 MAS correccion local;
  huellas exactas e informe anterior conservados en CAPACITY_OBSERVATION.md.
- Diagnostico del panel completado 01/11: lectura offline de 67 episodios
  sinteticos ejecuta 1630 sentencias, 136 comprobaciones de esquema y prepara
  192567 bytes de detalle. Base intacta; no prueba de carga ni cambio de app.
- Resumen de /dashboard implementado localmente: consulta agregada y tipo propio,
  sin historiales. Permisos, orden y detalle al abrir episodio conservados.
- Lectura offline posterior: 67 episodios, 3 consultas (antes 1630), JSON pacientes
  11705 bytes (antes 192567), base sintetica intacta. No equivale a carga HTTP.
  Plan SQLite: barrido unico de tareas/alertas y agrupacion; sin nuevos indices.
- Validacion: backend relacionado 53/53; interfaz dirigida 11/11; lint/build
  aprobados. Frontend completo 766/767: un timeout al restaurar sesion; archivo
  aislado posterior 2/2 sin cambios de codigo/tiempos. No llamar verde a la suite
  completa. Detalle y limites en LOCAL_VALIDATION.md.
- Reinicio y ensayo posteriores completados: resultado vigente en bloque inicial.
  [Alcance](DASHBOARD_PERFORMANCE_PLAN.md). Sin nuevo commit/push.

## Ultima entrega publicada: comunicacion tras alta

- Comunicacion tras alta implementada localmente con reglas aceptadas el 30/10.
  Usuario elige registrar gestiones y consultar telefono fuera de la app.
  Recepcion contacta, medico autoriza; WhatsApp institucional solo avisos.
  Explicacion clinica separada, historial y rectificacion propia; sin envios.
  [Alcance](PATIENT_COMMUNICATION_PLAN.md).
- Validacion automatica aprobada: suites completas backend 573/573, frontend
  766/766; ajuste final historico 17 backend + 13 frontend, lint/build correctos.
- Ensayo manual basico confirmado en EP-23: autorizacion, dos intentos sin
  respuesta pendientes, contacto confirmado separado de explicacion, explicacion
  registrada y filtro de completados. Rectificacion con original conservado,
  explicacion pendiente y posterior nueva explicacion confirmadas. Sin contacto real.
- Etiqueta del responsable corregida sin cambiar cuenta/asignacion: username
  si display_name vacio; usuario confirma. 19 backend + 14 frontend y lint/build.
- Copia activa: .tmp/communication-rollout-20261030/clinical-communication-working.sqlite3.
  Respaldo posterior y restauracion a archivo nuevo verificados: 22 pacientes,
  23 episodios. Original y copia LAB siguen separados; no reemplazar copia activa
  por snapshot inicial. Agente no opero interfaz.
- Publicado 729b8b3 en origin/main; CI 41161791602 aprobada para ese SHA
  (backend/frontend/lint/build, 6:44), con autorizacion expresa.
- Preparacion del bloque posterior elegida: capacidad multiusuario; estado arriba.

## Ultimo bloque publicado: esperas y demoras

- Prioridad resuelta por usuario: tablero de esperas y demoras por etapa.
  Acceso resuelto: Supervisor y cuentas con permiso de coordinacion.
  Implementacion local aprobada: backend completo 556/556, frontend completo
  753/753, lint/build. Sin limites clinicos, alertas, migraciones o escrituras.
  Proyeccion de hechos existentes; no inferir procesos.
  Ensayo manual autorizado; reinicio gestionado y Status correctos sobre misma
  copia LAB. Usuario confirma vista Supervisor, filtros, exclusion de EP-23
  cerrado, refresco automatico, apertura de EP-2 y acceso con medico.demo1
  coordinador (retoma 30/10). Recepcion sin opcion en menu, confirmado por
  usuario. Ensayo manual acordado completado; interfaz no operada por agente.
  Publicado 589f93d en origin/main con autorizacion expresa el 30/10.
  CI 41146977296 aprobada para ese SHA: backend/frontend/lint/build.
  Bloque posterior elegido: registro de comunicacion tras alta; decisiones arriba.
  No se ha contactado pacientes. Red local sigue fuera.

## Ultima entrega publicada (referencia)

- Prueba manual EP-23 confirmada: orden #19 parcial/completada, sangre compartida,
  orina rechazada y reemplazada, correccion/nueva revision y anulacion auditadas.
  Alta con plan, publicacion posterior y revision completadas; filtros muestran
  resuelto solo al incluir sin pendientes (0 resultados/0 revisiones).
  Relevo tras alta confirmado el 29/10: propuesta/aceptacion a medico, retorno
  propuesto a medico.demo1 y rechazado; medico conserva custodia. Historial con
  motivos y actores confirmado por usuario. Sin cuentas nuevas.
  Revision integral 29/10: tres expectativas 404 del prototipo corregidas con
  paridad de rutas principales; produccion intacta. Backend 541/541 en tramos,
  frontend 742/742 completo, lint/build aprobados; detalle en LOCAL_VALIDATION.md.
  Publicado 82810c6 en origin/main; CI 40983611174 completada con success
  para ese SHA (backend, frontend, lint/build). Respaldo posterior y restauracion
  en archivo nuevo verificados: 22 pacientes/23 episodios, original sin sustituir.
  Siguiente bloque elegido: demoras por etapa. Su acceso tambien fue confirmado.
  Supervisor ya muestra metricas; la nueva vista distingue estancia y espera.
  Comunicacion real al paciente no probada (plan simulado).
  Copia de trabajo contiene cambios de usuario; no reemplazar por snapshot inicial.



## Decisiones y avances anteriores (consulta por demanda)

- Usuario autorizo prueba manual guiada con copia LAB. Iniciada y Status confirma
  ambos servicios propios/respondiendo y base de trabajo correcta. No fue preciso
  detener servicios: ya estaban apagados. Pendiente login manual del usuario y
  validacion guiada; interfaz no operada por agente, original no sustituido.



- Arranque y preparacion listos (28/10). Rutas principales con guarda de esquema,
  sin migracion implicita ni POST de alta alternativo. CLI crea snapshot/respaldo
  verificados y copia de trabajo, sin conversion de ordenes; Start -Database
  selecciona copia y bloquea reutilizacion de otra base. 102 backend + ultimas
  12 del preparador aprobadas; PowerShell correcto; frontend intacto no repetido.
- Pendiente confirmacion del usuario para ensayo guiado y cambio de servicios.
  Copia real: .tmp/laboratory-rollout-20261028/clinical-lab-working.sqlite3.
  Conservar snapshot/respaldo; original sin LAB. [Pasos](LABORATORY_ACTIVATION.md).



- Seguimiento UI listo (28/10): bandeja transversal/personal/resueltos, version,
  plan por responsable y relevo con aceptacion/rechazo, historial legible. Cuentas
  receptoras activas acotadas y capacidad LAB visible por esquema completo.
  35 backend + dashboard reconfirmado 6; frontend afectadas 131 seriales aprobadas,
  lint/build correctos. Ampliada 190/193, esperas iniciales variables bajo carga;
  no cambiar tiempos ni declararla aprobada. Pendiente: arranque/rutas, activacion
  con respaldo y prueba manual previamente coordinada. Sin migrar original.



- Decision resuelta 28/10: alta mixta con ordenes antiguas resueltas y revision
  expresa del medico confirmado, version exacta y snapshot atomico al alta.
  Pendientes antiguos no pasan a plan; anular su resultado activo reabre pendiente.
  UI de alta/plan inicial y vista antigua listas. Validacion 42 backend + 164 UI,
  lint/build aprobados. Siguiente: gestion de seguimiento tras alta y arranque
  controlado; sin migrar ni operar demo, sin nueva publicacion.



- Repeticiones/cancelaciones UI listas (28/10): LAB selecciona analiticas de
  muestra no apta; medico confirmado cancela/restituye, con motivo, revision y
  plan tras alta cuando corresponda. Linaje consultable por roles asistenciales.
  Conflictos de bandeja consultan version preservando borradores. Validacion
  49 backend + 127 frontend afectadas, lint/build aprobados. Siguiente: mixtas,
  seguimiento/alta en UI e integracion de arranque. Sin activar/migrar demo.


- Ordenes UI preparadas (28/10): analiticas/muestras vinculadas, motivo, version,
  borradores y recuperacion de conflictos/confirmaciones inciertas. Regresion
  17 backend y 123 frontend aprobadas; fixture corregido 15/15, lint/build final
  aprobados. Siguiente: repeticiones/cancelaciones UI, mixtas y activacion.
  No se migra original ni se prueba interfaz sin coordinar con usuario.


- Resultados UI preparados (28/10): publicar/corregir/anular por LAB y revisar
  version exacta por medico confirmado, fuentes explicitas, historia y borradores
  por accion. Backend 13/13; frontend 75/75 + consumidores compartidos 11/11;
  lint/build aprobados. Siguiente: ingreso de ordenes, UI de repeticiones y
  cancelaciones, compatibilidad mixta y activacion coordinada. No migrar demo
  implicitamente; solicitar prueba manual antes de operar la interfaz.


- Formularios de hechos (28/10): roles/contexto/version, performer explicito,
  fecha RD, borradores por cuenta/rol/pestana 30 min y recuperacion sin reenvio;
  reintento incierto preserva intencion/campos nuevos. Catalogo acotado y version
  de muestra en resumen, sin nuevos roles de bandeja. Backend final 36/36;
  frontend 154/155 con timeout antiguo de escritura, ajustado con pegado y mismas
  aserciones; archivo 25/25. Ultimas afectadas por respuestas tardias 60/60,
  lint/build aprobados. Sin repetir completas/intactas o ampliar tiempos.
  Iniciales 17/22 UI y 10 backend; asercion de bloqueo heredado corregida.
  Faltan resultados/ordenes/arranque/mixtas; sin migrar ni operar interfaz.

- Bandeja (28/10): estado por analiticas sin alterar portadora, revision medica
  separada, workflow explicito, contexto de seguimiento y legado anulado en
  terminales. Vista de consulta en desplegables con labels y fechas RD 12h,
  sin acciones genericas en nuevas. Final 21 backend + 55 frontend afectadas
  aprobadas, lint/build correctos. Completa frontend inicial 605/609, cuatro
  fallos; acotadas 3 pasan y 1 timeout de nota medido/corregido en prueba mediante
  pegado con mismas aserciones. Cuatro pasan en final afectada; completa no
  repetida/no aprobada. Sin cambiar runner/tiempos. Base previa 109/486.
  Faltan escrituras por muestra/analitica, arranque y mixtas; sin migrar demo.

- Alta unificada (28/10): ruta habitual usa motor comun con custodia/plan y
  clave para ordenes estructuradas; mantiene version clinica, contrato legacy
  y huella anterior de recibos. Mixtas sin desglose siguen bloqueadas. Corregida
  conexion de autorizacion transaccional; regresion afectada 109/109 aprobada
  (938,76 s), incluidas 11 nuevas. Las 486 completas anteriores son base previa,
  no repetidas sin cambios en esquema/respaldos/frontend. Falta bandejas/cliente/UI/arranque;
  sin migrar demo ni probar interfaz automaticamente.

- Integracion LAB (28/10): guardas de rutas genericas/alta antigua implementadas
  para ordenes estructuradas; anteriores conservan circuito. Detalle/recibos
  globales y version clinica incluyen datos LAB/custodia sin caducar por reloj.
  Esquema incompleto/incompatible falla con conflicto. Validacion dirigida 11/11;
  prueba de ciclo adaptada al alta con responsable/plan, 1/1. Regresion final
  backend completa 486/486 aprobada (2187,98 s), tras interrumpir primera
  ejecucion para esa adaptacion.
  Alta unificada posteriormente con motor comun; faltan bandejas/inicializacion/UI
  y compatibilidad de episodios mixtos antes de activar.
  No migrar demo ni operar interfaz automaticamente.

- Circuito de muestras confirmado por el usuario: sangre y saliva se obtienen
  en laboratorio cuando el paciente puede trasladarse; si su condicion o una
  indicacion medica impide moverlo, laboratorio o enfermeria las obtiene donde
  esta. Heces y orina son tipos separados: el paciente recoge y entrega su
  muestra cuando puede; si necesita asistencia, se obtiene donde esta.
  El traslado puede hacerlo enfermeria, laboratorio o el paciente segun quien
  la obtenga y la movilidad. No asignar automaticamente un transportista fijo.
  Usuario confirma que solo laboratorio registra recepcion y aptitud para
  procesamiento. Una orden puede contener varias analiticas y requerir muestras
  distintas que llegan en momentos diferentes: seguimiento por muestra dentro
  de la orden, sin inferir que todas llegaron por recibir una de ellas.
  Usuario autoriza publicar resultados parciales: disponibles para consulta
  medica, mostrando cuales faltan y sin completar toda la orden.
  Revision medica por cada resultado publicado y por version, con autor y fecha.
  Una correccion posterior queda pendiente de nueva revision; se conserva la
  revision anterior vinculada al texto que se reviso. Publicacion y revision
  son hechos separados.
  Usuario autoriza a laboratorio a solicitar directamente otra muestra para
  la misma analitica, sin autorizacion medica previa y con motivo; no habilita
  nuevas analiticas. Conservar muestra anterior y vincular la nueva toma a
  la misma orden, con pendiente visible para medicina y enfermeria.
  Reparto confirmado: laboratorio coordina la nueva toma si el paciente puede
  desplazarse; si no puede, laboratorio y enfermeria confirman quien la obtiene.
  Usuario confirma que solo el medico responsable confirmado del episodio
  marca resultados revisados; un sustituto debe aceptar primero el relevo.
  Otros profesionales con permiso pueden consultar sin marcar revision.
  Mostrar por separado laboratorio completado y revision medica pendiente.
  Usuario confirma: solo el medico responsable confirmado puede cancelar una
  analitica, con motivo e historial. Laboratorio conserva permisos de incidencia
  y repeticion de muestra; repetir no agrega ni cancela analiticas.
  El 28/10/2026 confirma estados: Finalizada con cancelaciones si el resto esta
  completado, Cancelada si todas se cancelan, conservando motivos e historial.
  Implementados cancelacion/restitucion por responsable confirmado y revisiones
  de informes conservadas aunque se cancele el trabajo. Base LAB anterior:
  159/159 aprobadas (15 cancelaciones, 25 seguimiento, 33 resultados, 26 muestras,
  19 repeticion y 41 esquema); las 144 previas son base anterior.
  Alta acordada: exigir revision de resultados publicados. Si faltan resultados,
  permitir decision medica explicita con motivo, responsable, fecha de revision
  y como informar al paciente; sin plan o responsable, bloquear. Conservar
  pendientes tras alta, permitir publicacion y seguimiento hasta revision, con
  relevo aceptado y auditado. No altera pendientes de reevaluacion.
  Usuario confirma que el alta con resultados pendientes la registra el medico
  responsable confirmado y conserva seguimiento hasta que otro acepte el relevo.
  Alcance y estimacion preliminar: [plan de laboratorio](LABORATORY_TRACKING_PLAN.md),
  90-150 horas tecnicas en cinco etapas. Nucleo aislado implementado, incluidas
  cancelaciones y seguimiento; integracion con rutas existentes y UI pendientes.
  [Modelo y contratos](LABORATORY_DATA_MODEL.md) preparados sobre rutas reales;
  esquema ejecutable 011 y modulo laboratory_schema, sin registro en arranque.
  Ensayo doble en copia: 26 tablas previas conservadas, integridad/FKs y
  restauracion SQLite verificadas; 37 pruebas de esquema y 1 de restauracion
  aprobadas. Sin cambios en la base original. Cierre/seguimiento y cancelacion
  implementados; familia de 12 tablas integrada en respaldos el 28/10/2026:
  marcador unico v2, rechazo de conjuntos incompletos/versiones incompatibles,
  restauracion con filas/esquema/guardas conservados y compatibilidad sin LAB.
  Validacion afectada 36/36 aprobadas (18 nuevas LAB + 18 respaldo existentes);
  las 159 anteriores siguen como base de API/esquema. Sin activacion ni migracion. API aislada de toma/entrega/recepcion/aptitud implementada,
  con permisos por rol, version, idempotencia y auditoria; no montada en main.
  Base previa a repeticion: backend completo 362/362 aprobado (38 esquema +
  26 API nuevas incluidas). Repeticion selectiva implementada en API aislada:
  solo LAB y muestra no apta, conserva linaje y otras analiticas, sin duplicar
  muestras por reintentos. Suites afectadas: 83/83 aprobadas (26 muestras,
  19 repeticion, 38 esquema); 362 completas corresponden a la base anterior.
  Resultados parciales, correccion/anulacion versionada y revision solo por medico
  confirmado implementados en API aislada; separa LAB completado de revision.
  Protege recibos tras relevo y versiones tras cierre/reapertura. Regresion final
  116/116 aprobada (33 resultados, 26 muestras, 19 repeticion, 38 esquema).
  No presentar las 362 completas anteriores como nueva ejecucion de backend.
  Alta/seguimiento implementados en API aislada: responsable confirmado,
  plan explicito, custodia y snapshot al alta, revision/publicacion posteriores
  limitadas al scope del ciclo y relevo aceptado. Prototipo v2 ensayado en copia;
  original sin LAB, copias v1 rechazadas sin cambios. Regresion final 144/144
  aprobada: 25 seguimiento, 33 resultados, 26 muestras, 19 repeticion, 41 esquema.
  Las 116 previas no se presentan como nueva validacion posterior al alta.
  En esa etapa faltaban alta existente, detalle/recibos, guardas y respaldos.
  Integrados posteriormente; siguen pendientes bandejas y pantallas para activar.
  Obtencion, entrega y recepcion separadas en API, distinguiendo autor del
  registro de quien realiza o transporta la muestra; sin asignaciones inferidas.

- Reevaluaciones autorizadas: hora exacta y dentro de X minutos con vista previa;
  dos acciones independientes si participan medicina y enfermeria. Usuario
  confirma que el alta exige completarlas o cancelarlas con motivo y que solo
  completa el responsable actual por disciplina tras aceptar un eventual relevo.
  Implementacion local: backend 298/298; frontend 595/600 antes del ajuste
  de avisos, despues 82/82 afectadas aprobadas, incluidos cinco casos corregidos.
  Lint y build finales aprobados. Ensayo aditivo en copia verificado. Usuario
  autoriza prueba guiada; demo reiniciado y migracion aplicada conservando las
  22 tablas previas, integridad y referencias. EP-22 ACTIVE con sus responsables.
  Prueba guiada confirmada: pendientes independientes, realizacion por ambos
  responsables, reprogramacion, cancelacion con motivo, bloqueo/desbloqueo de
  alta e historial; ajustes visuales confirmados. EP-22 queda ACTIVE.
  Publicado en `69f9d15`, CI
  [40438711911](https://github.com/ElisaldoVegaRosa/patient-flow-tracker_MedicControPlus/actions/runs/40438711911)
  aprobada en backend, frontend completo, lint y build.
  Siguiente propuesta: seguimiento manual del laboratorio, sin integracion con
  el programa externo desconocido. Definir donde se toman muestras y quien
  confirma su recepcion antes de acordar estados y permisos nuevos.
  [Detalle](REEVALUATIONS.md).

- Historial autorizado: opcion 3, eventos de otras personas y sesiones dentro
  del permiso vigente. Implementacion local de ultimos siete dias (168 horas,
  hasta 50 recientes), linea continua y pagina de registros completos con
  filtros/paginacion; acciones legibles y horarios de 12 horas con AM/PM.
  Alcance: personal, areas y turnos; no amplia permisos de Mi turno ni crea
  una auditoria transversal clinica. Backend 289/289, frontend 594/594, lint y
  build aprobados. Usuario confirma historial reciente/completo, filtro y
  limpieza, y campos AM/PM de inicio/fin. Publicado en `0791385`;
  CI [40424912604](https://github.com/ElisaldoVegaRosa/patient-flow-tracker_MedicControPlus/actions/runs/40424912604) aprobada.

- Politica acordada para el fin programado del turno: contador negativo y
  aviso, sin bloqueo automatico de tareas ni nuevas asignaciones. Coordinacion
  puede registrar extension motivada y auditada; el relevo y el cierre siguen
  explicitos. Implementacion local validada: suite backend 287/287, refuerzo
  posterior 2/2 afectadas, frontend 585/585, lint y build aprobados. Prueba
  guiada del contador, extension e historial completada. Mejora visual del
  historial autorizada: tabla Antes/Despues sin detalles tecnicos visibles. No se ha definido
  tiempo extra individual ni aprobacion administrativa de horas laborales.

- Colas, responsables y relevo publicados en `2accbe0`; CI
  [39894081075](https://github.com/ElisaldoVegaRosa/patient-flow-tracker_MedicControPlus/actions/runs/39894081075)
  aprobada. Prueba guiada EP-22 completada hasta aceptacion e inicio del relevo.
  La decision sobre la hora programada de un turno ACTIVE se recoge arriba.

- Personal/areas/turnos publicados en `1dff835`, CI
  [39532858950](https://github.com/ElisaldoVegaRosa/patient-flow-tracker_MedicControPlus/actions/runs/39532858950)
  aprobada. [Alcance de colas y asignacion](PATIENT_QUEUES_ASSIGNMENT_PLAN.md):
  dos responsables por episodio, colas por area/profesional, recomendacion
  explicable y confirmacion/relevo auditados. Usuario confirma cambio a
  enfermeria de Observacion con relevo aceptado y anterior responsable hasta
  aceptar; medico normalmente se conserva. Criterio acordado:
  ordenar pacientes por prioridad y espera; comparar candidatos disponibles por
  P1/P2 asignados, pendientes de su disciplina, total activo y rotacion en empate.
  Separar dependencias LAB y tiempo desde ingreso de espera desde triaje.
  No hay pesos ni tiempos clinicos nuevos. Usuario confirma el criterio y
  autoriza implementar el bloque con "Si, cont". Desarrollo y validacion
  completados localmente: backend suite 284/284 mas refuerzo final y rutas
  afectadas 44/44 (cobertura acumulada 285); frontend 577/577, 8 afectados y
  lint/build finales aprobados. Migracion ensayada
  dos veces en copia: 18 tablas anteriores preservadas, 20 pacientes y 21
  episodios; sin inferir responsables. [Guia local](PATIENT_QUEUES_ASSIGNMENT.md).
  Respaldo previo verificado. Usuario autoriza prueba guiada con "Si, cont":
  demo iniciado y migracion aplicada conservando 18 tablas previas, 20 pacientes
  y 21 episodios e integridad/referencias correctas. Usuario confirma cuentas
  de enfermeria, tres participaciones y turno #2 iniciado. Ajuste visual pedido:
  planificacion, turnos, profesionales y colas desplegables; 16 pruebas frontend
  afectadas y lint/build aprobados. Tres disponibilidades confirmadas;
  EP-22 ficticio activo, con triaje, Consulta y responsables medico/enfermeria
  confirmados. Antes de confirmar inicio, una lectura anterior de enfermeria
  con campos locales produjo aviso generico al quedar deshabilitada la antigua
  asignacion. Correccion local de identificacion y descarte de ese borrador:
  18 casos afectados y lint/build aprobados, suite frontend completa 581/581 en 58 archivos aprobada.
  Prueba guiada de EP-22 completa hasta relevo: Consulta a Observacion,
  medico conservado, enfermeria de Consulta retenida hasta aceptacion por
  enfermeria de Observacion, e inicios propios separados. Auditoria e integridad
  comprobadas en SQLite y PROPOSE/ACCEPT/START visibles confirmados en UI.
  Aviso y descarte de borrador sin envio confirmados en UI; caso de formulario
  deshabilitado cubierto por prueba automatizada tras expirar ventana original.
  Siguiente decision operativa: turno #2 siguio ACTIVE mas alla de su fin
  programado; hoy el cierre es manual y la disponibilidad depende del estado.
  Definir aviso/bloqueo o cierre supervisado antes de pruebas de campo.
  Bloque publicado en `2accbe0` con CI aprobada. Cambios posteriores requieren
  autorizacion de commit/push.

- Areas, turnos y coordinacion implementados localmente, autorizados con
  "Si, cont"; backend 270/270, frontend 568/568, lint y build aprobados.
  [Guia](STAFF_AREAS_SHIFTS.md).
  Ensayo de migracion en copia conserva todos los datos previos (20 pacientes,
  21 episodios). Usuario autorizo prueba manual: demo iniciado, migracion
  aplicada y filas previas conservadas; integridad/referencias correctas.
  Usuario confirma concesion y acceso; turno #1 cerrado y participacion #1
  finalizada, con recorrido completo auditado. Retirada auditada, sesion
  anterior invalidada y nuevo acceso con Mi turno propio sin controles de
  edicion confirmados. Nueve tablas clinicas conservadas e integridad correcta.
  Conflicto entre sesiones cubierto automaticamente; sin prueba manual
  especifica. Usuario autoriza commit/push a origin/main y comprobacion CI con
  "Si, cont". Publicacion en preparacion al redactar; al retomar consultar Git
  y CI del SHA publicado. Despues se decidira alcance de colas por profesional
  y sugerencias de asignacion; no estan incluidos en este bloque.

- Cuentas personales publicadas en `b2265c2`, CI [39360417857](https://github.com/ElisaldoVegaRosa/patient-flow-tracker_MedicControPlus/actions/runs/39360417857)
  aprobada. [Guia](PERSONAL_ACCOUNTS.md).
  Administrador exclusivo sin consulta clinica, alta inicial local, auditoria,
  revocacion, versiones y recibos compartidos. Turnos/areas/colas excluidos.
  Cobertura backend 252, frontend 560/560, lint/build aprobados; 21 dirigidas
  posteriores por diagnostico del alta inicial, incluidas 5 nuevas de CLI.
  Migracion aplicada y admin.demo creado una sola vez durante prueba autorizada.
  Usuario confirma alta medico.demo1, acceso por perfil, baja con revocacion,
  reactivacion sin recuperar sesion y restablecimiento (revoca, clave antigua
  rechazada, nueva aceptada). Demo iniciado, prueba manual completada.
  Siguiente alcance autorizado: [areas, turnos y coordinacion](STAFF_AREAS_SHIFTS_PLAN.md).
  Usuario eligio coordinacion para asignar area/turno; administrador solo
  concede/retira permiso. Planificacion y disponibilidad explicitas, con
  auditoria; colas y asignacion de pacientes quedan despues. Sin nueva
  prueba directa acordada ni commit/push nuevos; implementacion autorizada.

- Vista imprimible publicada en `ce16ed8`, CI [39354682995](https://github.com/ElisaldoVegaRosa/patient-flow-tracker_MedicControPlus/actions/runs/39354682995)
  aprobada. [Guia](WRISTBAND_PDF_DEMO.md). Solo enfermeria/supervisor despues
  de triaje guardado, con detalle vigente y revision ante cambios. Sin entrega,
  cambio de QR ni estados clinicos. 37 dirigidas, frontend 553/553 en 53
  archivos, 18 casos tras ajuste final, lint y build aprobados. Usuario
  confirmo vista previa EP-21 y aporto PDF abierto en captura, completo
  y legible; encabezado de navegador aun visible. Usuario confirma lectura
  QR desde PDF en Android y apertura de Paciente Identidad Demo 21 / EP-21.
  Impresion fisica pendiente; sin nuevas pruebas automaticas directas.
  Siguiente alcance propuesto: [cuentas personales](PERSONAL_ACCOUNTS_PLAN.md),
  administrador separado con permiso propio elegido por usuario. Crear cuentas,
  activar/desactivar, restablecer y auditar sin privilegios clinicos implicitos.
  Turnos, areas, coordinacion y colas se implementarian despues de esa base.
  Implementacion autorizada posteriormente; estado local y validacion en el
  bloque inicial. Sin autorizacion nueva de commit ni push.

- Identidad provisional publicada en `e04be5f`, CI [39349014853](https://github.com/ElisaldoVegaRosa/patient-flow-tracker_MedicControPlus/actions/runs/39349014853)
  aprobada. [Detalle](PROVISIONAL_IDENTITY.md).
  Confirma solo archivo/ADMISSION; supervisor consulta pendientes. Conserva
  episodio e historial, bloquea coincidencias y no fusiona. Borradores y
  recibos integrados en controles compartidos. Cobertura completa aprobada:
  235 backend entre tramo inicial y pendientes; 535 frontend tras corregir
  el unico fallo y aprobar los 11 casos afectados. Lint/build aprobados.
  Dirigidas 33 backend/67 frontend aprobadas. Migracion comprobada en copia
  aislada de respaldo verificado. Usuario autorizo prueba manual: demo
  iniciado y base migrada conservando 19 pacientes/20 episodios; integridad
  y referencias correctas, perfil archivo disponible. Usuario confirma prueba
  completa en EP-21: ingreso provisional, verificacion, auditoria, mismo
  episodio activo y salida de pendientes. Siguiente decision: alcance inicial
  de vista imprimible de pulsera para demo y vista previa/PDF; impresora,
  consumibles, entrega fisica e invalidacion requieren diseno y equipo.
  No hay autorizacion de nuevos commit/push ni de nuevas pruebas directas.

- Lector publicado en `46a18b8`, CI `39195510597` aprobada;
  [detalle](QR_CAMERA_DEMO.md). Camara solo por solicitud, captura sin consulta
  automatica y confirmacion unica mientras espera API. Entrada manual preservada.
  Frontend 521/521, lint y build aprobados. Prueba guiada confirmada por usuario
  en Android/Chrome con QR en pantalla, camara/cancelacion/captura y consulta
  del episodio correcto. Acceso temporal por ADB reverse; sin exponer el
  servidor a LAN. Retoma del 19 de octubre: demo detenido tras reinicio.
  Siguiente propuesta: identidad provisional y confirmacion auditable por
  admision/archivo; inspeccion confirma identidad obligatoria en API/esquema
  y ausencia de ese perfil. Sin fusion ni nuevas pruebas directas. Tableta,
  pulsera impresa y configuracion de campo siguen pendientes.

- [Plan de urgencias](URGENCIAS_PILOT_PLAN.md): demo ficticio con una tableta,
  piloto local de cinco y ampliacion gradual hasta treinta. Inspeccion tecnica
  separa operacion PC, camara/HTTPS, identidad provisional sin fusion y emision.
  Circuito completo 84-168 h preliminares, sujeto a equipos y diseno detallado;
  sustituye las 36-72 h iniciales.
- Subpaquete A autorizado con cont e implementado localmente: operacion
  del demo en PC mediante [guia y tareas visibles](DEMO_OPERATIONS.md).
  23 pruebas dirigidas aprobadas; suite backend 216/216 aprobada (439,95 s).
  prueba guiada completada por el usuario: arranque, estado, parada, puertos
  libres y nuevo arranque con acceso visible. Cierre y publicacion
  completado en `361d33c`, CI `39164657470` aprobada. Consultar antes de nuevas
  pruebas directas. Usuario sin tableta; siguiente alcance de lector separado
  en preparacion de software y ensayo fisico pendiente de equipo.
  Camara preparada localmente en la entrega posterior; ensayo de tableta,
  identidad provisional e impresion siguen pendientes.
  No hay autorizacion nueva de commit ni push.

- Bloque priorizado y autorizado: buscador comun por nombre o EP para las
  cuatro bandejas. Implementado y validado: combina filtros, mantiene metricas
  generales y conserva campos sin guardar de laboratorio al ocultar ordenes.
  No cambia API, permisos, datos, comparacion de identidad ni busqueda servidor.
  Validacion: 35 pruebas dirigidas y suite frontend 487/487 en 47 archivos
  aprobadas. Ajuste posterior del estado vacio de Supervisor: 15 pruebas
  afectadas (incluido un caso nuevo), lint y build aprobados.
  Usuario confirmo prueba guiada en las cuatro pantallas con EP-20, EP-16 y
  EP-18/orden #15; busquedas, filtros, limpieza y metricas conservadas, sin
  crear registros. [Resultados](LOCAL_DEMO_CHECK.md). Commit/publicacion
  autorizados el 17 de octubre; resultado remoto en la [CI de main](https://github.com/ElisaldoVegaRosa/patient-flow-tracker_MedicControPlus/actions/workflows/ci.yml?query=branch%3Amain).
  Consultar antes de nuevas pruebas directas. Tras cerrar la entrega, acordar
  la siguiente necesidad concreta del demo.
- Ciclo de alertas comprobado manualmente en EP-20: generacion, reconocimiento
  y escalamiento por Enfermeria, resolucion por Medico, consulta por Supervisor
  y cierre final del caso ficticio. Historial y autores conservados; permisos
  confirmados. [Resultados](LOCAL_DEMO_CHECK.md). Cierre publicado en `ebc433b`;
  CI [39076266889](https://github.com/ElisaldoVegaRosa/patient-flow-tracker_MedicControPlus/actions/runs/39076266889)
  aprobada. Conservar sus validaciones sin repetirlas por documentacion.
- Lenguaje de interfaz publicado en `07050fc`; CI
  [39064241240](https://github.com/ElisaldoVegaRosa/patient-flow-tracker_MedicControPlus/actions/runs/39064241240)
  aprobada: backend, frontend, lint y build. Catalogo compartido de etiquetas sin
  cambios de API, permisos ni notas originales. Consulta manual de EP-18 y orden
  LAB #15 confirmada por el usuario; frontend 471 pruebas en 45 archivos.
- Respaldo/restauracion publicados en `dcf2d7a`; CI
  [39062489007](https://github.com/ElisaldoVegaRosa/patient-flow-tracker_MedicControPlus/actions/runs/39062489007)
  aprobada. Copia y ensayo verificados con 18 pacientes y 19 episodios; copia
  externa y SHA-256 verificados en `D:\MedicControlPlus\backups` sin sustituir la
  base activa. [Procedimiento](DEMO_DATABASE_BACKUP.md) y
  [diagnostico del ejecutor Windows](LOCAL_VALIDATION.md).
- Bloque LAB y ciclo de vida publicado en
  `9a5bc84b3bcb12c6e63de7faeb6202ea255d09d3`; CI
  [39060204711](https://github.com/ElisaldoVegaRosa/patient-flow-tracker_MedicControPlus/actions/runs/39060204711)
  aprobada. Cierre documental en `1b70ee0`, CI `39060586831` aprobada.

- Etapas 30-65 publicadas y cerradas. Ultima etapa numerada: 65, commit
  `bb02208`, CI `39000263862`
  aprobada. Estado y validaciones en [PROJECT_STATUS](PROJECT_STATUS.md).
- Identidad del paciente (64) y recuperacion de borradores tras recarga (65)
  resueltas dentro de su alcance acordado. El borrador temporal de la pestana
  caduca tras 30 minutos desde ultima edicion y requiere restauracion explicita;
  se conserva la proteccion por versiones y la separacion de envios por confirmar.
- Recibos: evaluacion del 17 de octubre completada sin modificar la base. Hay 14
  recibos locales, 12 vencidos; consulta por indice compuesto. Recomendacion:
  posponer archivo/limpieza mientras no haya evidencia de crecimiento o impacto
  medido que lo justifique. Mantener reservas de claves y consulta de resultados,
  aun vencidos. Un futuro archivo necesita politica de plazo/volumen, estrategia
  de reserva, compatibilidad de consulta y pruebas de concurrencia; no ejecutar
  borrados de recibos como mantenimiento. Detalle en [WRITE_OPERATIONS](WRITE_OPERATIONS.md).
- Objetivo elegido el 17 de octubre: seguir probando el demo en esta PC.
  Circuito EP-17 y pruebas guiadas EP-18/EP-19 completados; [guia y resultados](LOCAL_DEMO_CHECK.md).
  El procedimiento de respaldo/restauracion se preparo localmente tras acordarlo
  con el usuario; validacion backend completa aprobada y publicacion autorizada.
  Despliegue, TLS y cuentas reales quedan fuera del objetivo inmediato.
- Correccion LAB autorizada y publicada en el bloque conjunto: reemplazar finalizacion
  generica LAB en episodio por acceso a bandeja; Laboratorio escribe/publica,
  Supervisor consulta y otros roles reciben indicacion sin publicar. Conservar
  NURSING/MEDICAL, permisos API, versiones y bloqueo compartido. En esta
  correccion inicial no se modifico la orden ya completada de EP-17. Pruebas
  dirigidas 55/55; suite frontend 454 en
  41 archivos, lint/build y prueba directa aprobados. Integrada en el commit
  publicado del bloque conjunto.
- Bloque conjunto de consulta/correcciones aprobado y publicado;
  [politica y criterios](RECORD_LIFECYCLE_DESIGN.md). Incluye historial visible
  de ordenes completadas, rectificacion/anulacion de resultados y notas, alta
  reabierta e ingreso sin actividad anulado logicamente. Backend 191/191,
  frontend 457/457, lint/build y compatibilidad dirigida 14/14 aprobados.
  Aviso posterior de recarga/salida: 53 pruebas dirigidas y lint/build aprobados.
  Circuito de EP-17 confirmado: consulta LAB y supervision, alta CLOSED, evento
  DISCHARGE, listado historico y ambas ordenes LAB conservadas en el detalle.
  Pruebas manuales guiadas completadas: EP-18 cubrio correccion de evaluacion,
  resultado LAB y alta, anulacion/republicacion LAB, reapertura y cierre final;
  EP-19 cubrio anulacion de ingreso sin actividad y conservacion del motivo en
  la linea de tiempo y su presencia ANNULLED en Historial de episodios.
  EP-17 conserva su circuito cerrado. Consultar al usuario
  antes de abrir la app para nuevas pruebas directas. No hay autorizacion de
  borrado definitivo ni de una nueva entrega.
- Cierre documental de 65 y evaluacion de recibos publicados en `797678e`,
  CI `39035455474` aprobada. Guia y resultados incluidos en el bloque publicado.
  Conservar validaciones aprobadas sin repetir suites por cambios documentales.
- Fuente historica: [revision integral](OPERATIONAL_FLOW_REVIEW.md); sus hallazgos
  de entradas, laboratorio, identidad y borradores ya fueron abordados en 62-65.
  Consultar etapas antiguas por busqueda dirigida, sin tratarlas como pendientes.

## Plan e historial de etapas (consulta por demanda)

Plan reconstruido propuesto; no recuperado del chat original

## Estado y autorización

- Etapa 28 cerrada: validación funcional completada y episodios CLOSED de
  solo lectura.
- Etapa 29 cerrada y publicada: nota de alta editable para DOCTOR en ACTIVE.
  Commit `f35770638a7482a363c38e253ba33c86e5abb28c`; CI aprobada,
  ejecución `37244485263`. Resultados confirmados del cierre: backend,
  14 pruebas; frontend, 18 pruebas; lint y build aprobados.
- Este documento registra una propuesta. La implementación de cada tarea
  queda pendiente de aprobación explícita; documentar el plan no la autoriza.
- Las etapas 30–33 son refactorizaciones que deben conservar el comportamiento.
  Las nuevas funcionalidades y los cambios de comportamiento se tratarán en
  tareas separadas, con alcance y aprobación propios.
- Etapa 30 cerrada tras 30A–30I; cierre documental publicado en `9ed4dbf`,
  CI `37726240159` aprobada. Validación vigente: 46 pruebas frontend,
  lint y build aprobados; CI `37725349264` y `37725456535` aprobadas.
- Etapa 31 cerrada tras 31A–31C: 19 pruebas backend aprobadas;
  CI `37857021915` y `37857173485` aprobadas.
- Los criterios de las etapas 32–37 son requisitos futuros; esta revisión
  no ejecuta pruebas nuevas ni autoriza su implementación.

## Cierre de la Etapa 53

- 53A y 53B publicadas: protección común en el frontend y transacciones/
  idempotencia compartidas en el servidor para las escrituras operacionales.
- Criterios verificados: bloqueo inmediato por recurso, operaciones independientes,
  concurrencia entre conexiones, reintento con la misma clave sin repetir efectos,
  rollback, permisos/sesiones actuales y evaluaciones nuevas intencionales.
- Evidencia vigente: 132 pruebas backend, 230 frontend, lint y build aprobados;
  CI de 53A `38183333079` y de 53B `38184736932` aprobadas.
- Prueba funcional directa de evaluaciones realizada por el usuario y confirmada
  satisfactoria. Confirmación manual; no constituye una nueva prueba automatizada.
- Etapa 53 cerrada dentro del alcance acordado. Límites: recuperar una intención
  ambigua después de recargar/cambiar de sesión y archivar recibos conservando
  la reserva de claves requieren un diseño posterior. Las intenciones distintas
  entre dispositivos no se deduplican por contenido clínico.
- Cierre documental publicado en `94bc0800611cb54cec05f873a06a97d24217a987`;
  CI `38185005967` aprobada. Conserva las validaciones previas.
  Siguiente propuesta: Etapa 54, recuperación común de borradores tras HTTP 401.

## Entrega 53B: escrituras atómicas e idempotencia compartida

- Alcance transversal autorizado, implementado y publicado.
- Validación: 132 pruebas backend (26 nuevas, una advertencia existente),
  230 frontend (ocho nuevas), lint y build aprobados.
  Backend con Python de `.venv` y `--basetemp .tmp/pytest-53b-full`; ejecutado
  fuera del aislamiento que bloquea el socket interno de TestClient en Windows.
  Frontend con `--maxWorkers=1` y temporales locales, como en 53A.
- `atomic_write` reserva la escritura SQLite antes de comprobar estados y confirma
  juntos cambios, eventos y recibo. Aplica a ingreso, evaluaciones, órdenes, signos,
  triaje, tareas, alertas, alta, demo, reglas y escaneo (que registra un evento).
- `Idempotency-Key` distingue intenciones por identidad, rol, ruta y huella del
  payload. Misma clave no repite efectos; otra clave permite otra evaluación.
  Comprueba sesión/permisos actuales, conflictos y vigencia de 24 horas.
- Recibos con referencias al episodio; no guarda copias de notas clínicas.
  Las claves vencidas siguen reservadas. Detalle clínico reconstruido al reintentar.
- El cliente HTTP reutiliza la clave ante red/5xx, sin reenvío automático; un éxito
  consume la intención. Metadatos/payload permanecen solo en memoria de la sesión,
  con límite de 256 intenciones ambiguas. Recargar o cambiar de sesión pierde esa
  asociación y exige revisar un resultado incierto antes de una nueva intención.
- Pruebas incluyen concurrencia entre conexiones, respuesta perdida, rollback,
  bloqueo SQL, claves distintas/conflictivas/vencidas, permisos y sesiones.
- Migración aditiva documentada en `backend/migrations/003_write_receipts.sql`;
  datos clínicos existentes preservados. Política completa: [escrituras](WRITE_OPERATIONS.md).
- Publicada en `3037eb4a35475138f0a4c1925db33409f7f04f6e`;
  CI `38184736932` aprobada: backend, frontend, lint y build.

## Entrega 53A: protección común de envíos pendientes

- Alcance transversal autorizado: mecanismo único `usePendingOperations`,
  compartido por App y EpisodePage, para acceso, salida, ingreso, laboratorio,
  demo, reglas, alta, evaluaciones, órdenes, signos, triaje, tareas y alertas.
- Adquiere el bloqueo antes del siguiente render; identifica la operación y
  el recurso, y permite operaciones independientes. Laboratorio y episodio
  comparten el bloqueo de una misma tarea incluso al cambiar de pantalla.
- Sustituye los bloqueos anteriores; conserva permisos, estados, mensajes,
  campos ante errores y tratamiento de HTTP 401. Libera al finalizar o cancelar
  y exige una nueva acción explícita para reintentar; no reenvía automáticamente.
- Protege solicitudes simultáneas desde esta instancia del frontend. La
  idempotencia del servidor entre pestañas, dispositivos o reintentos tras una
  respuesta perdida queda fuera del alcance y requiere una decisión específica.
- Validación: 222 pruebas frontend (24 nuevas), lint y build aprobados.
  Ejecución local con `npm.cmd run test --prefix frontend -- --maxWorkers=1`;
  `TEMP` y `TMP` apuntaron a `.tmp\vitest` para evitar temporales ausentes
  del entorno aislado. La ejecución paralela tuvo cinco tiempos de espera;
  la suite completa con un trabajador pasa sin ampliar los tiempos.
- Publicada en `c5c32e28e93965db28fcdb3cb36f6a715e984f24`;
  CI `38183333079` aprobada: backend, frontend, lint y build.
  Backend, contratos de API y base local sin cambios.

## Entrega 30A

- Cerrada y publicada: extracción de `EpisodeHistoryPage`
  con `historyData`, `onRefresh` y `onOpenEpisode` como props.
- Conserva `HistoryData`, CSS y presentación; la lógica y las llamadas API
  permanecen en `App.tsx`.
- Cobertura añadida para historial vacío y actualización del historial;
  se conserva la prueba de consulta posterior al alta.
- Validaciones locales: 20 pruebas frontend, lint y build aprobados;
  `git diff --check` sin errores. Commit
  `a77970cfa653af7b72254573063f2d5445ed9ee3`; CI `37716248936` aprobada.
- Esta entrega no completa la Etapa 30. La siguiente entrega requiere definir
  su alcance y aprobar la tarea antes de implementarla.

## Entrega 30B

- Alcance aprobado: extraer la pantalla «Escanear pulsera» a `ScanPage`, sin
  estado propio; conservar formulario, textos, estilos y campo obligatorio.
- Cerrada y publicada. Consulta API, errores, permisos y navegación
  permanecen en `App.tsx`; sin cambios de comportamiento.
- Prueba añadida para el rechazo de la consulta, manteniendo el formulario;
  se conservan los casos existentes de apertura de episodios por token.
- Validaciones locales: 21 pruebas frontend, lint y build aprobados;
  `git diff --check` sin errores.
- Commit `37864c1a4dfd027c0796bb7aaaee846451c70b40`; CI `37717881092`
  aprobada. No completa la Etapa 30 ni autoriza la implementación de las
  siguientes entregas.

## Entrega 30C

- Entrega cerrada y publicada: extracción de «Registrar llegada»
  a `NewEpisodePage`, sin estado propio y con callback `onSubmit`.
- Campos, textos, valores iniciales y estilos conservados. Creación del episodio,
  API, errores, permisos y navegación permanecen en `App.tsx`.
- Pruebas añadidas de ingreso correcto y rechazo de la API.
- Validaciones: 23 pruebas frontend, lint y build aprobados; diff revisado y
  `git diff --check` sin errores.
- Commit `466cc5efc592106e576db305747593a3ec726df5`; CI `37718612913`
  aprobada. No completa la Etapa 30; las siguientes entregas requieren aprobación.

## Entrega 30D

- Entrega cerrada y publicada: extracción del centro de control
  general a `DashboardPage`, con datos y callbacks; sin estado propio.
- Indicadores, cálculos, tabla, estado vacío y acciones conservados. Carga, API,
  errores, permisos y navegación permanecen en `App.tsx`.
- Pruebas de integración para indicadores, apertura del paciente y actualización.
- Validaciones locales: 25 pruebas frontend, lint y build aprobados;
  `git diff --check` sin errores.
- Commit `3a4616125d3733168b60a8bafc1aacaf41b8b41d`; CI `37719496231`
  aprobada, según el resumen de continuidad.
- No completa la Etapa 30; las siguientes entregas requieren aprobación.

## Entrega 30E: LaboratoryPage

- Entrega cerrada y publicada: bandeja «Órdenes pendientes» extraída a
  `frontend/src/pages/LaboratoryPage.tsx`, sin estado propio.
- Props: `laboratoryQueue`, `onRefresh` y `onCompleteOrder`
  (evento del formulario e identificador de orden). Reutiliza `LaboratoryQueue`
  existente en `frontend/src/types/clinical.ts`.
- Conserva contador, estado vacío, tarjetas, textos, CSS y validación
  del resultado (`required` y `minLength`).
- Mantiene carga, API, errores, permisos, navegación y publicación en
  `App.tsx`, mediante los callbacks existentes.
- Siete casos nuevos de integración: bandeja vacía y actualización, presentación de órdenes,
  envío correcto, rechazo de publicación y acceso por los roles permitidos.
- Validación local: 32 pruebas frontend, lint y build aprobados.
- Commit `e0cc198ff117d118aee39bc2a9afe46b658412cb`; CI `37721355298`
  aprobada con pruebas backend, frontend, lint y build.
  La Etapa 30 permanece abierta; las siguientes entregas requieren aprobación.

## Entrega 30F: SupervisorPage

- Entrega cerrada y publicada: extracción del centro de
  control del supervisor a `frontend/src/pages/SupervisorPage.tsx`.
- Sin estado propio. Recibe `supervisorData`, `supervisorFilter`,
  `rulesMessage`, `evaluatingRules` y callbacks `onLoadDemo`,
  `onEvaluateRules`, `onRefresh`, `onFilterChange` y `onOpenEpisode`.
- Conserva indicadores, tabla, filtros, textos, acciones y CSS. Reutiliza
  `SupervisorData`; estado, API, errores, permisos y navegación siguen en `App.tsx`.
- Seis casos nuevos cubren filtros, indicadores, apertura, actualización
  y acceso por rol; conservadas las pruebas de reglas temporales.
- Validación local: 38 pruebas frontend, lint y build aprobados.
- Commit `d700a5aa0e7acb0a398eadc11b7a9efc54086ebf`; CI `37723480808` aprobada.
  La Etapa 30 continúa abierta.

## Entrega 30G: EpisodePage

- Entrega cerrada y publicada: traslado del componente
  existente a `frontend/src/pages/EpisodePage.tsx`.
- Conserva sus props `episode`, `user`, `updateEpisode` y `showError`,
  estado local, llamadas API, permisos, formularios y presentación.
- A diferencia de las pantallas anteriores, este componente ya contenía
  lógica propia: se conserva dentro de `EpisodePage` sin redistribuirla.
- `App.tsx` mantiene sesión, navegación y episodio seleccionado; importa la página.
- Validación local: 38 pruebas frontend, lint y build aprobados.
  Conservadas las pruebas ACTIVE/CLOSED por rol y de alta médica.
- Commit `7cf60c706131da9f9f0e9207639e609989010ec7`; CI `37724043270` aprobada.
  La Etapa 30 continúa abierta.

## Entrega 30H: LoginPage

- Entrega cerrada y publicada: extracción del formulario
  de acceso y de la vista «Restaurando sesión» a `frontend/src/pages/LoginPage.tsx`.
- Props `restoringSession`, `error` y `onSubmit`; sin estado propio.
- Conserva formulario, cinco usuarios demo, valores iniciales, textos y CSS.
- Autenticación, restauración, token y errores permanecen en `App.tsx`.
- Tres casos nuevos de integración: ingreso correcto, restauración correcta
  y fallo de restauración; se conserva la cobertura de credenciales rechazadas.
- Validación local: 41 pruebas frontend, lint y build aprobados.
- Commit `18841e97464e3aa38ab91a0b98d88a6661abb93f`; CI `37724737074` aprobada.
  La Etapa 30 continúa abierta.

## Entrega 30I: AppHeader

- Entrega cerrada y publicada: extracción de la cabecera
  a `frontend/src/components/AppHeader.tsx`, sin estado propio.
- Recibe `user` y callbacks `onDashboard`, `onSupervisor`, `onScan`,
  `onHistory`, `onLaboratory`, `onNewEpisode` y `onLogout`.
- Conserva botones, identidad, visibilidad por rol, textos y CSS.
  Navegación, sesión y API permanecen en `App.tsx`.
- Cinco casos nuevos cubren botones visibles y acciones de los cinco roles.
- Validación local: 46 pruebas frontend, lint y build aprobados.
- Commit `a80d42c5394930579f43491ff47bfd57b11cc2f9`; CI `37725349264` aprobada.
  La Etapa 30 continúa abierta; revisar sus criterios de cierre.

## Revisión de cierre de Etapa 30

- Ocho páginas extraídas y cabecera compartida separada.
- `App.tsx` conserva la composición general, sesión, navegación y datos.
- Comportamiento, permisos y pruebas conservados según las entregas aprobadas.
- Cliente HTTP en `frontend/src/api/client.ts` y tipos en
  `frontend/src/types/clinical.ts`. `EpisodePage` conserva su lógica existente.
- No se requiere otra extracción para cumplir este alcance. Cierre documental
  publicado en `9ed4dbf`, CI `37726240159` aprobada; las referencias anteriores a Etapa 30
  abierta describen el estado histórico de cada entrega.

## Entrega 31A: configuración del backend

- Entrega cerrada y publicada: `backend/app/config.py` con
  `DATABASE_PATH`, `DEMO_USERS`, `PASSWORD_HASH_ITERATIONS` y
  `SESSION_DURATION_HOURS`, conservando valores y ruta efectiva de SQLite.
- Importadas en `main.py`; se conserva `main.DATABASE_PATH` como punto
  de sustitución usado por las pruebas con SQLite temporal.
- Conexiones, inicialización, autenticación, CORS y rutas permanecen en
  `main.py`; sin cambios de endpoints, esquema ni datos.
- Validación: 16 pruebas backend aprobadas, con tres advertencias conocidas,
  usando Python local y SQLite temporal. Dos pruebas nuevas de ruta y sustitución.
- Constantes y funciones conservadas; sin acceso a la base demo durante la validación.
- Commit `26a6567758c4ad324d642307e86524e6f760b5e9`; CI `37727047490` aprobada.
  La Etapa 31 continúa abierta.

## Entrega 31B: conexiones SQLite

- Entrega cerrada y publicada: creación de conexiones en
  `backend/app/database.py`, mediante `get_connection(database_path)`.
- Conserva `sqlite3.Row` y `PRAGMA foreign_keys = ON`.
- Wrapper `main.get_connection()` pasa `main.DATABASE_PATH`, conservando
  la sustitución existente en pruebas; inicialización, consultas y rutas intactas.
- Dos pruebas nuevas de filas por nombre, integridad referencial y aislamiento
  entre bases. Conservada la cobertura del wrapper con ruta temporal.
- Validación: 18 pruebas backend aprobadas, tres advertencias conocidas.
- Commit `376d59d85143371af407139f8ec459ced3e6dec5`; CI `37727737285` aprobada.
  La Etapa 31 continúa abierta.

## Entrega 31C: inicialización SQLite

- Entrega cerrada y publicada: inicialización del esquema
  y usuarios demo en `database.initialize_database`.
- Recibe conexión, usuarios demo, función de hash y función de fecha;
  sin dependencias circulares. SQL, commit y cierre de conexión conservados.
- Wrapper `main.initialize_database()` y arranque FastAPI conservados.
- Prueba nueva de reinicialización sin duplicados ni pérdida de esquema,
  usuarios, sesiones o episodios.
- Validación: 19 pruebas backend aprobadas fuera del sandbox, una advertencia
  observada; temporal `.tmp/pytest-31c-verified` por problemas del temporal habitual.
- Commit `1838e5716892106d30ea6b40000c9e8c5a551b24`; CI `37857021915` aprobada.
  La Etapa 31 continúa abierta; revisar sus criterios de cierre.

## Revisión de cierre de Etapa 31

- Configuración en `config.py`; conexiones e inicialización en `database.py`.
- Wrappers y arranque en `main.py` conservados; ruta SQLite, esquema,
  datos y endpoints preservados según los alcances aprobados.
- Criterios cumplidos con las validaciones de 31C; sin nueva ejecución de pruebas.
- Referencias anteriores a Etapa 31 abierta conservadas como estado histórico.

## Entrega 32A: hash y verificación

- Entrega cerrada y publicada: `hash_session_token`, `hash_password` y `verify_password`
  a `backend/app/security.py`, conservando SHA-256, PBKDF2, sal aleatoria,
  iteraciones, comparación y formatos de retorno actuales.
- Usa la constante existente de `config.py`; mantiene las funciones
  accesibles desde `main.py` para consumidores y pruebas actuales.
- Validación de sesiones, dependencias de roles y endpoints permanecen en `main.py`.
- Tres pruebas nuevas de formatos, verificación correcta/incorrecta, sal aleatoria,
  compatibilidad con hashes existentes y acceso desde `main.py`.
- Validación: 22 pruebas backend aprobadas fuera del sandbox, una advertencia;
  SQLite temporal en `.tmp/pytest-32a-verified`.
- Commit `4c85e9c8e2abefdbc3b9e3adef9d98e8e22f8af9`; CI `37858667828` aprobada.
  La Etapa 32 continúa abierta.

## Entrega 32B: sesiones y autorización por rol

- Entrega cerrada y publicada: `auth.validate_session`
  y `auth.authorize_role` en `backend/app/auth.py`.
- Validación recibe cabecera, fábrica de conexiones y función de fecha.
  Conserva consulta, expiración, revocación, usuario activo y respuestas 401.
- Dependencias `authenticated_user` y `require_roles` en `main.py`
  conservan su interfaz FastAPI; autorización mantiene respuesta 403.
- Login, logout y `/auth/me` permanecen en `main.py`.
- Once casos nuevos cubren estados de sesión y autorización por rol.
- Validación: 33 pruebas backend aprobadas fuera del sandbox, una advertencia.
- Commit `e754f09f4c6b4e9d7dbab21aedaef9323579f418`; CI `37860358716` aprobada.
  La Etapa 32 continúa abierta.

## Entrega 32C: login, logout y consulta de usuario

- Entrega cerrada y publicada en
  `65e2b3cd21999971f1f96405ff282d085d7177e4`; CI `37862024711` aprobada.
- Lógica en `backend/app/auth.py`; rutas, modelos y dependencias en `main.py`.
- Token aleatorio, hash persistido, duración de ocho horas, respuestas y
  revocación conservados. Exportaciones de compatibilidad mantenidas.
- Cuatro casos nuevos cubren contraseña incorrecta, usuario desconocido,
  usuario inactivo y cierre de una sesión sin afectar otra.
- Validación: 37 pruebas backend aprobadas fuera del sandbox, una advertencia;
  temporal `.tmp/pytest-32c-final`. Diff revisado sin errores de whitespace.
- La Etapa 32 continúa abierta.

## Cierre de la Etapa 32

- 32A–32C completan las tres entregas previstas: hashes, validación y
  autorización, y lógica de inicio/cierre de sesión y usuario actual.
- Criterios cumplidos: hashes y formatos conservados, duración de ocho horas,
  persistencia y revocación independientes, permisos y contratos HTTP.
- Evidencia: `security.py`, `auth.py`, wrappers FastAPI en `main.py` y
  pruebas de seguridad, sesiones y roles. Exportaciones compatibles conservadas.
- Revisión del código de `5278fd7`; 37 pruebas backend y CI `37862024711`
  y `37862184127` ya aprobadas. Sin nuevas pruebas ni cambios funcionales.
- Etapa 32 cerrada. Las referencias anteriores a etapa abierta son históricas.
- Próximo paso: definir y aprobar 33A; este cierre no autoriza implementarla.

## Entrega 33A: router de autenticación

- Entrega cerrada y publicada en
  `f73e2c2261112464d7a77918f537c328bc756dbd`; CI `37864729924` aprobada.
- `/auth/login`, `/auth/me`, `/auth/logout` y `LoginRequest` en
  `backend/app/routes/auth.py`, con APIRouter y dependencias explícitas.
- Composición, conexión, fecha y autenticación conservadas en `main.py`.
  El router no importa `main.py`.
- Métodos, respuestas, permisos y sesiones conservados; OpenAPI completo
  idéntico antes y después.
- Dos pruebas nuevas verifican registro único, métodos y uso de la
  dependencia de autenticación suministrada.
- Validación: 39 pruebas backend aprobadas, una advertencia; fuera del sandbox
  con temporal `.tmp/pytest-33a-final` por el bloqueo previo de socketpair.
- Diff revisado sin errores de whitespace. Frontend sin cambios.
- La Etapa 33 continúa abierta.

## Entrega 33B: router de paneles

- Entrega cerrada y publicada en
  `0247346057a9b9e1dcda95ddf26515c4ccc1aaf6`; CI `37865415981` aprobada.
- `GET /dashboard` y `GET /supervisor/dashboard` en
  `backend/app/routes/dashboard.py`, mediante APIRouter.
- Conexión, detalle de episodio, fecha, autenticación y permisos recibidos
  explícitamente; composición conservada en `main.py`.
- Consultas, métricas, respuestas y permisos conservados; cuerpos comparados
  con el original y OpenAPI completo idéntico antes y después.
- Seis casos nuevos cubren registro único, métodos, acceso de los cinco roles
  y paneles vacíos. Pruebas existentes conservan métricas y consulta supervisor
  sin generación de alertas ni eventos.
- Validación: 45 pruebas backend aprobadas, una advertencia; fuera del sandbox
  con temporal `.tmp/pytest-33b-final` por el bloqueo previo de socketpair.
- Diff revisado sin errores de whitespace. Frontend sin cambios.
- La Etapa 33 continúa abierta.

## Entrega 33C: historial, detalle y escaneo

- Entrega cerrada y publicada en
  `ca41eb80512763b421d9e29b526b6439c3109440`; CI `37866233307` aprobada.
- `GET /episodes/history`, `GET /episodes/{episode_id}` y `GET /scan/{qr_token}`
  en `backend/app/routes/episode_queries.py`, mediante APIRouter.
- Conexión, detalle, registro de eventos y dependencias de autenticación y rol
  recibidos explícitamente; el router no importa `main.py`.
- Consultas, respuestas, permisos, orden de rutas y evento `QR_SCANNED`
  conservados. Cuerpos comparados y OpenAPI completo idéntico antes y después.
- Siete casos nuevos cubren registro y orden, cinco roles, episodios inexistentes,
  evento único del escaneo y rechazo de pulsera desconocida o episodio cerrado
  sin nuevos eventos. Se conserva la prueba existente de historial cerrado.
- Validación: 52 pruebas backend aprobadas, una advertencia; fuera del sandbox
  con temporal `.tmp/pytest-33c-final` por el bloqueo previo de socketpair.
- Diff revisado sin errores de whitespace. Frontend sin cambios.
- La Etapa 33 continúa abierta.

## Entrega 33D: tareas y laboratorio

- Entrega cerrada y publicada en
  `4d485ebd9d6790e5ebd447b888a05c62c6cec0c0`; CI `37867451079` aprobada.
- Creación de tareas, bandeja de laboratorio y finalización de tareas en
  `backend/app/routes/tasks.py`, junto a sus dos modelos de petición.
- Router con conexión, fecha, detalle, eventos, protección de episodio activo
  y permisos recibidos explícitamente; composición en `main.py`.
- Cuerpos comparados con el original y OpenAPI completo idéntico.
- Cuatro casos nuevos verifican registro y métodos, código 201, filtros
  PENDING/COMPLETED/ALL, servicio LAB, orden y ausencia de datos QR;
  filtro inválido devuelve 422. Pruebas existentes cubren permisos, resultados,
  duplicados y finalización rechazada en episodio cerrado sin mutación.
- Validación: 56 pruebas backend aprobadas, una advertencia; fuera del sandbox
  con temporal `.tmp/pytest-33d-final` por el bloqueo previo de socketpair.
- Diff revisado sin errores de whitespace. Frontend sin cambios.
- La Etapa 33 continúa abierta.

## Entrega 33E: actualización de alertas

- Entrega cerrada y publicada en
  `6af0bacfbc94a4f8e4c37e5a40416b719ad29f7c`; CI `37868893764` aprobada.
- `PATCH /alerts/{alert_id}`, modelo y matriz de transiciones en
  `backend/app/routes/alerts.py`; matriz importada en `main.py` por compatibilidad.
- Router recibe conexión, fecha, detalle, eventos, protección de episodio activo
  y permisos; composición conservada en `main.py`.
- Lógica comparada con el original y OpenAPI completo idéntico.
- Siete casos nuevos cubren registro único, compatibilidad de matriz, cinco roles,
  historial y eventos, y rechazo en episodio cerrado sin mutación.
  Se conservan pruebas existentes de transiciones y flujo clínico.
- Validación: 63 pruebas backend aprobadas, una advertencia; fuera del sandbox
  con temporal `.tmp/pytest-33e-final` por el bloqueo previo de socketpair.
- Diff revisado sin errores de whitespace. Frontend sin cambios.
- La Etapa 33 continúa abierta.

## Entrega 33F: triaje y signos vitales

- Entrega cerrada y publicada en
  `3ad17074b1d8cfeb3021c7293f88609ea6fd4dc7`; CI `37872644967` aprobada.
- Rutas de triaje y signos vitales, junto a sus modelos, extraídas a
  `backend/app/routes/nursing.py`, mediante APIRouter.
- Dependencias de conexión, fecha, detalle, eventos, episodio activo y permisos
  recibidas explícitamente; composición en `main.py`.
- Cuerpos comparados con el original y OpenAPI completo idéntico.
- Siete casos nuevos verifican registro, métodos, código 201, permisos distintos
  para los cinco roles, umbrales de alertas y ausencia de duplicados.
- Se conservan pruebas existentes de rangos inválidos y episodios cerrados.
- Validación: 70 pruebas backend aprobadas, una advertencia; fuera del sandbox
  con temporal `.tmp/pytest-33f-final` por el bloqueo previo de socketpair.
- Diff revisado sin errores de whitespace. Frontend sin cambios.
- La Etapa 33 continúa abierta.

## Entrega 33G: evaluación médica y alta

- Entrega cerrada y publicada en
  `ef92feff8054feab540cf9803776136eb19c0931`; CI `37873651116` aprobada.
- Rutas de evaluación médica y alta, junto a sus modelos, extraídas a
  `backend/app/routes/medical.py`, mediante APIRouter.
- Dependencias de conexión, fecha, detalle, eventos, episodio activo y permisos
  recibidas explícitamente; composición en `main.py`.
- Cuerpos comparados con el original y OpenAPI completo idéntico.
- Siete casos nuevos verifican registro, métodos, acceso exclusivo de médico,
  notas y eventos, cierre, rechazo posterior al cierre y validaciones de petición.
- Se conservan pruebas existentes de flujo clínico, historial y nota de alta.
- Validación: 77 pruebas backend aprobadas, una advertencia; fuera del sandbox
  con temporal `.tmp/pytest-33g-final` por el bloqueo previo de socketpair.
- Diff revisado sin errores de whitespace. Frontend sin cambios.
- La Etapa 33 continúa abierta.

## Entrega 33H: registro de episodios

- Entrega cerrada y publicada en
  `be42aed69e4229a1962aaf49dda26deaecccedde`; CI `37874720158` aprobada.
- `POST /episodes` y `EpisodeCreate` extraídos a
  `backend/app/routes/episode_registration.py`, mediante APIRouter.
- Conexión, fecha, detalle, eventos y permisos recibidos explícitamente;
  composición en `main.py`. Creación de paciente, episodio activo y QR conservada.
- Cuerpo comparado con el original y OpenAPI completo idéntico.
- Siete casos nuevos verifican registro único, código 201, cinco roles, valores
  iniciales, persistencia y vínculo paciente/episodio, evento, QR distintos y
  prioridades inválidas sin registros. Se conserva el flujo clínico existente.
- Validación: 84 pruebas backend aprobadas, una advertencia; fuera del sandbox
  con temporal `.tmp/pytest-33h-final` por el bloqueo previo de socketpair.
- Diff revisado sin errores de whitespace. Frontend sin cambios.
- La Etapa 33 continúa abierta.

## Entrega 33I: evaluación de reglas temporales

- Entrega cerrada y publicada en
  `e31529084eee07f7a819772621be0d65a18f659a`; CI `37876308581` aprobada.
- `POST /rules/evaluate` extraído a `backend/app/routes/rules.py`, mediante
  APIRouter; motor compartido `evaluate_time_rules` conservado en `main.py`.
- Conexión, fecha, motor y permisos recibidos explícitamente.
- Cuerpo comparado con el original y OpenAPI completo idéntico.
- Seis casos nuevos verifican registro único, método POST, cinco roles,
  evaluación vacía, identidad solicitante y fecha UTC.
- Se conservan pruebas existentes de generación temporal y ausencia de duplicados.
- Validación: 90 pruebas backend aprobadas, una advertencia; fuera del sandbox
  con temporal `.tmp/pytest-33i-final` por el bloqueo previo de socketpair.
- Diff revisado sin errores de whitespace. Frontend y datos locales conservados.
- La Etapa 33 continúa abierta.

## Entrega 33J: carga de datos demo

- Entrega cerrada y publicada en
  `f1ce279a9192de290ca48095532475d7ad624268`; CI `38012709436` aprobada.
- `POST /demo/seed` extraído a `backend/app/routes/demo.py`, mediante APIRouter.
- Conexión, fecha, eventos y permisos recibidos explícitamente; composición
  conservada en `main.py`. Acceso exclusivo de supervisor conservado.
- Cuerpo comparado con el original y OpenAPI completo idéntico.
- Seis casos nuevos verifican registro, método, cinco roles y conservación de
  pacientes, episodios, tareas, alertas y eventos ante una segunda carga.
- Se conserva la prueba de doce pacientes demo y protección de pacientes manuales.
- Validación: 96 pruebas backend aprobadas, una advertencia; fuera del sandbox
  con temporal `.tmp/pytest-33j-final` por el bloqueo previo de socketpair.
- Diff revisado sin errores de whitespace. Frontend y base local conservados.
- La Etapa 33 continúa abierta; resta revisar composición y criterios de cierre.

## Entrega 33K: composición final y revisión de cierre

- Entrega cerrada y publicada en
  `c7ddff2736eb25257f855a14cf81749dccc09b9d`; CI `38013558171` aprobada.
- Composición de los diez routers reunida en `backend/app/main.py`;
  retirados comentarios desubicados y espacios entre bloques.
- AST completo y OpenAPI idénticos: código ejecutable, orden de registro,
  dependencias, métodos, respuestas y permisos conservados.
- Validación: 96 pruebas backend aprobadas, una advertencia; fuera del sandbox
  con temporal `.tmp/pytest-33k-final` por el bloqueo conocido de socketpair.
- Sin comportamiento nuevo; no se requieren pruebas adicionales.
- Frontend y base local conservados. Diff revisado sin errores de whitespace.
- Revisión de cierre: rutas por área separadas, sin importaciones de main
  desde los routers. Servicios compartidos conservados en main, fuera del alcance.
- Etapa 33 cerrada tras 33A–33K: rutas separadas por área y composición
  revisada, con contratos y comportamiento conservados. Las referencias
  anteriores a etapa abierta describen el estado histórico de cada entrega.

## Entrega 34A: actualización de setup-python

- Cerrada y publicada: PR #1 de Dependabot integrada en
  `92c68d7684e95ac7af583bcb6425bcc7dab5da99`.
- `actions/setup-python` actualizado de v6 a v7 en el workflow de CI.
  Python 3.12, caché pip, dependencias y comandos de validación conservados.
- Diff de una línea revisado; parámetros utilizados disponibles en v7.
- PR actualizada con main antes de integrar: CI `38013945187` aprobada.
- CI posterior en main `38014058972` aprobada: backend, frontend, lint y build.
- Sin cambios en aplicación, esquema ni base local; no se repiten pruebas locales
  para este cambio exclusivo de GitHub Actions.
- Etapa 34 abierta: PR #2 de checkout pendiente de evaluación y autorización propias.

## Entrega 34B: actualización de checkout y cierre

- Cerrada y publicada: PR #2 de Dependabot integrada en
  `39b735496bc7e7a1742b6344172d426993757ad4`.
- `actions/checkout` actualizado de v5 a v7; resto del workflow conservado.
- Diff de una línea revisado y documentación oficial contrastada: la protección
  nueva para pull_request_target y workflow_run no afecta a los eventos usados.
- PR actualizada con main: CI `38014890914` aprobada.
- CI posterior en main `38014992716` aprobada: backend, frontend, lint y build.
- Sin cambios en aplicación, esquema ni base local; no se repiten pruebas locales
  para este cambio exclusivo de GitHub Actions.
- Etapa 34 cerrada tras evaluar y publicar las PRs #1 y #2 por separado.
  No quedan PRs abiertas al comprobar el cierre. Las referencias anteriores
  a etapa abierta corresponden al estado histórico de cada entrega.

## Entrega 35A: matriz de permisos y tareas

- Entrega cerrada y publicada en
  `919e5f85001cc612b035a1fc9d04d805e5cf88f2`; CI `38016047782` aprobada.
- Matriz de acciones por rol y estado documentada en `docs/PERMISSIONS_MATRIX.md`.
- Cinco casos nuevos recorren los cinco roles y los tres servicios de tareas:
  creación, finalización, sesión ausente, repetición y rechazo tras alta.
- Rechazos comparan pacientes, episodios, tareas, eventos, alertas, historial
  de alertas y signos para comprobar ausencia de mutaciones.
- Política existente conservada: LAB puede completar NURSING y MEDICAL.
  No se propone cambiarla sin un alcance y autorización independientes.
- Validación: 101 pruebas backend aprobadas, una advertencia; cinco casos
  nuevos aprobados tras ajustar el cierre de conexiones del comparador.
  Temporales `.tmp/pytest-35a-final` y `.tmp/pytest-35a-targeted`;
  fuera del sandbox por el bloqueo conocido de socketpair.
- No se encontraron discrepancias en el alcance probado. No cambia código
  de aplicación, frontend ni base local. Diff revisado sin errores de whitespace.
- Etapa 35 abierta: resta revisar cobertura de rechazos y criterios de cierre.

## Entrega 35B: rechazos en episodios cerrados

- Entrega cerrada y publicada en
  `e08f2a74bdbf7c47c02a04166354dd26126910b9`; CI `38016930642` aprobada.
- Cinco casos nuevos recorren todos los roles en episodios cerrados para triaje,
  signos, evaluación médica, alta repetida, acciones de alerta y escaneo.
- Tras cada rechazo se comparan siete tablas clínicas; se comprueban 401, 403,
  409 y 404 según sesión, rol y acción, y lectura de detalle CLOSED sin mutación.
- Matriz de permisos actualizada con la evidencia de 35B.
- Validación: 106 pruebas backend aprobadas, una advertencia; temporal
  `.tmp/pytest-35b-final`, fuera del sandbox por el bloqueo conocido de socketpair.
- Sin discrepancias en el alcance probado; política y código de aplicación
  conservados. Frontend y base local sin cambios. Diff sin errores de whitespace.
- Etapa 35 abierta: pendiente de revisión final de cierre.

## Revisión de cierre de Etapa 35

- Criterios revisados: matriz de acciones por rol y estado documentada,
  rechazos relevantes cubiertos y ausencia de discrepancias en el alcance probado.
- 35A cubre tareas por rol y servicio; 35B refuerza conservación de siete tablas
  clínicas tras rechazos en CLOSED. Las consultas permitidas conservan lectura.
- Evidencia vigente: 106 pruebas backend aprobadas, una advertencia;
  CI de 35B `38016930642` y documental `38017077021` aprobadas.
- No se repiten validaciones ni se modifica aplicación, frontend o base local.
- Política actual conservada; nuevas restricciones requerirían otro alcance.
- Etapa 35 cerrada tras 35A–35B y revisión final. Las referencias anteriores
  a etapa abierta corresponden al estado histórico de cada entrega.

## Etapa 36A: diseño de recuperación de nota de alta

- Diseño acordado y documentado en `docs/DRAFT_RECOVERY_DESIGN.md`.
- Alcance: recuperar solo nota de alta tras HTTP 401, en memoria durante
  un máximo de 30 minutos, sin persistencia del texto clínico.
- Restauración explícita para la misma identidad, rol DOCTOR y mismo episodio
  ACTIVE consultado nuevamente; sin reenvío automático del alta.
- Eliminación y casos de prueba definidos. Navegación, recarga y otros
  formularios fuera del primer alcance.
- Etapa 36 cerrada como evaluación de diseño. La recuperación continúa
  sin implementar y requiere autorización independiente. Se conserva la
  limitación actual de pérdida de borrador.
- Solo documentación; sin nuevas validaciones de aplicación ni cambios
  en frontend, backend o base local. Diff revisado sin errores de whitespace.

## Cierre de la Etapa 52

- Alcance acordado entregado en 52A: errores accesibles junto a la alerta
  cuya acción falló, con limpieza al reintentar una acción sobre esa alerta.
- Criterios contrastados con ocho casos nuevos y pruebas ampliadas: Reconocer,
  Escalar y Resolver ante errores de API/red, reintento, fallos simultáneos
  independientes y conservación del error de otra alerta tras resolver una.
- Se conservan estados ante fallos, permisos, transiciones y bloqueo de 49A.
  HTTP 401 durante un reintento no revive el error anterior ni genera uno ordinario.
- Evidencia: 198 pruebas frontend, lint y build aprobados; CI de implementación
  `38181398952` y documental `38181529431` aprobadas.
- Etapa 52 cerrada dentro del alcance. Cierre documental; aplicación, reglas
  clínicas, contratos de API y base local sin cambios adicionales.
  Validaciones aprobadas conservadas.

## Entrega 52A: errores junto a la alerta

- Entrega publicada en `e21c40752dbf7d6b6e4ae16c7ec07bc17368ce69`;
  CI `38181398952` aprobada.
- Los errores de Reconocer, Escalar y Resolver aparecen junto a la alerta
  correspondiente mediante un mensaje accesible de alerta.
- Reintentar una acción sobre esa alerta limpia únicamente su error.
  Los errores y bloqueos de las demás permanecen independientes.
- Conserva estados ante fallos, permisos, transiciones y bloqueo de 49A.
  HTTP 401 mantiene el manejo de sesión sin error ordinario.
- Ocho casos nuevos y pruebas ampliadas cubren las tres acciones ante errores
  de API/red, reintento, fallos simultáneos, independencia y HTTP 401.
- Validación: 198 pruebas frontend, lint y build aprobados.
- Backend, reglas clínicas, contratos de API y base local sin cambios.

## Cierre de la Etapa 51

- Alcance acordado entregado en 51A: errores accesibles junto a la tarea
  que falló al completarse, con limpieza únicamente al reintentar esa tarea.
- Criterios contrastados con cuatro casos nuevos y pruebas ampliadas: errores
  de API/red, fallos simultáneos independientes, reintento y conservación del
  error de otra tarea tras completar una con éxito.
- Se conserva la tarea pendiente ante fallos y el bloqueo de 50A.
  HTTP 401 durante un reintento no revive el error anterior ni genera uno ordinario.
- Evidencia: 190 pruebas frontend, lint y build aprobados; CI de implementación
  `38180567100` y documental `38180677073` aprobadas.
- Etapa 51 cerrada dentro del alcance. Cierre documental; aplicación, permisos,
  reglas clínicas, contratos de API y base local sin cambios adicionales.
  Validaciones aprobadas conservadas.

## Entrega 51A: errores junto a la tarea

- Entrega publicada en `a94a93ac3ffdb8a130eb03140609faf254474075`;
  CI `38180567100` aprobada.
- Los errores al completar tareas aparecen junto a la tarea correspondiente
  mediante un mensaje accesible de alerta, en lugar del error global.
- Reintentar limpia únicamente su error. Los errores y bloqueos de las demás
  tareas permanecen independientes, incluso ante fallos simultáneos.
- Conserva la tarea pendiente ante fallos y el bloqueo de 50A.
  HTTP 401 mantiene el manejo de sesión sin error ordinario.
- Cuatro casos nuevos y pruebas ampliadas cubren errores de API/red,
  reintento, independencia, éxito de otra tarea y HTTP 401 tras un fallo previo.
- Validación: 190 pruebas frontend, lint y build aprobados.
- Backend, permisos, reglas clínicas, contratos de API y base local sin cambios.

## Cierre de la Etapa 50

- Alcance acordado entregado en 50A: bloqueo del botón Completar por
  identificador de tarea mientras espera respuesta, con «Completando…».
- Criterios contrastados con nueve casos nuevos: una solicitud por tarea,
  desbloqueo tras éxito, error de API/red o HTTP 401, reintento explícito,
  solicitudes independientes y retirada de la tarea completada de pendientes.
- Se conserva el manejo actual de permisos, errores y estados;
  los episodios CLOSED mantienen las tareas de solo lectura.
- Evidencia: 186 pruebas frontend, lint y build aprobados; CI de implementación
  `38179803505` y documental `38179908014` aprobadas.
- Etapa 50 cerrada dentro del alcance. El bloqueo cubre solicitudes en curso
  en esta vista; no incorpora coordinación entre usuarios o navegadores.
- Cierre documental; aplicación, reglas clínicas, contratos de API y base local
  sin cambios adicionales. Validaciones aprobadas conservadas.

## Entrega 50A: bloqueo al completar tareas

- Entrega publicada en `37fcba446544aee5b842d5439fc2b7fa03baa089`;
  CI `38179803505` aprobada.
- Completar bloquea el botón por identificador de tarea mientras espera
  respuesta y muestra «Completando…»; las demás tareas permanecen disponibles.
- Impide envíos repetidos de la misma tarea y libera el bloqueo tras éxito,
  error de API/red o interrupción de sesión HTTP 401.
- Conserva manejo de permisos y errores, estados y reintento explícito.
  Los episodios CLOSED mantienen las tareas de solo lectura.
- Nueve casos nuevos cubren roles admitidos por API, payload, errores,
  sesión, solicitudes independientes y retirada de la tarea completada.
- Validación: 186 pruebas frontend, lint y build aprobados.
- Backend, reglas clínicas, contratos de API y base local sin cambios.

## Cierre de la Etapa 49

- Alcance acordado entregado en 49A: bloqueo de Reconocer, Escalar y Resolver
  por identificador de alerta mientras espera respuesta.
- Criterios contrastados con ocho casos nuevos: una solicitud por alerta,
  «Actualizando alerta…», desbloqueo tras éxito, error de API/red o HTTP 401,
  reintento explícito y solicitudes independientes sobre distintas alertas.
- Se conservan permisos y transiciones; la respuesta exitosa actualiza el
  episodio y permite presentar las acciones del nuevo estado.
- Evidencia: 177 pruebas frontend, lint y build aprobados; CI de implementación
  `38178969360` y documental `38179130975` aprobadas.
- Etapa 49 cerrada dentro del alcance. El bloqueo cubre solicitudes en curso
  en esta vista; no incorpora coordinación entre usuarios o navegadores.
- Cierre documental; aplicación, reglas clínicas, contratos de API y base local
  sin cambios adicionales. Validaciones aprobadas conservadas.

## Entrega 49A: bloqueo de acciones por alerta

- Entrega publicada en `2e2a21fdc9c56879db19bcbd6fe174b9aaa7a631`;
  CI `38178969360` aprobada.
- Reconocer, Escalar y Resolver comparten un bloqueo por identificador de alerta
  mientras esperan respuesta; muestra «Actualizando alerta…».
- Impide envíos repetidos o acciones simultáneas sobre esa alerta y mantiene
  disponibles las demás. Libera el bloqueo tras éxito, error de API/red o HTTP 401.
- Conserva permisos, transiciones, estado ante fallos y reintento explícito.
- Ocho casos nuevos cubren las tres acciones, payload, errores, sesión,
  solicitudes independientes y presentación de la transición exitosa.
- Validación: 177 pruebas frontend, lint y build aprobados.
- Backend, reglas clínicas, contratos de API y base local sin cambios.

## Cierre de la Etapa 48

- Alcance acordado entregado en 48A: confirmación accesible de triaje y
  asignación guardados solo tras éxito, y errores de API/red junto al formulario.
- Criterios contrastados con siete casos nuevos y pruebas ampliadas: espera
  sin confirmación, limpieza al editar o reenviar, ausencia de éxito ante fallos
  y mensajes independientes del registro de signos vitales.
- Se conservan valores, bloqueo de solicitudes y permisos de 47A.
  HTTP 401 mantiene el manejo de sesión sin éxito ni error ordinario.
- Evidencia: 169 pruebas frontend, lint y build aprobados; CI de implementación
  `38178157097` y documental `38178269547` aprobadas.
- Etapa 48 cerrada dentro del alcance. Cierre documental; aplicación, reglas
  clínicas, contratos de API y base local sin cambios adicionales.
  Validaciones aprobadas conservadas.

## Entrega 48A: mensajes de resultado en triaje y asignación

- Entrega publicada en `d5f3b06161138f71e8f5b9ed64d5232b6e30fcf3`;
  CI `38178157097` aprobada.
- Triaje muestra «Triaje y asignación guardados» mediante un estado accesible
  solo tras éxito; los errores de API/red aparecen junto al formulario.
- Editar o reenviar retira sus mensajes, independientes de signos vitales.
  HTTP 401 conserva el manejo de sesión sin éxito ni error ordinario.
- Conserva valores, bloqueo de solicitudes y permisos de 47A.
- Siete casos nuevos y pruebas ampliadas cubren espera, éxito, edición,
  reintento, errores de API/red, HTTP 401 e independencia.
- Validación: 169 pruebas frontend, lint y build aprobados.
- Backend, reglas clínicas, contratos de API y base local sin cambios.

## Cierre de la Etapa 47

- Alcance acordado entregado en 47A: bloqueo de prioridad, ubicación,
  responsable y envíos repetidos de triaje mientras espera respuesta.
- Criterios contrastados con diez casos nuevos: captura de los tres valores
  antes del bloqueo, «Guardando triaje…», desbloqueo tras éxito, error de
  API/red o HTTP 401, conservación de valores y reintento explícito.
- Se mantienen roles NURSE/SUPERVISOR, restricción de episodios CLOSED
  y bloqueo independiente del formulario de signos vitales.
- Evidencia: 162 pruebas frontend, lint y build aprobados; CI de implementación
  `38177407788` y documental `38177523136` aprobadas.
- Etapa 47 cerrada dentro del alcance. Un nuevo envío intencional tras
  terminar el anterior sigue permitido; el bloqueo cubre solicitudes en curso.
- Cierre documental; aplicación, reglas clínicas, contratos de API y base local
  sin cambios adicionales. Validaciones aprobadas conservadas.

## Entrega 47A: bloqueo de envío de triaje y asignación

- Entrega publicada en `da05f9878154018c76997594325d28e80623fff6`;
  CI `38177407788` aprobada.
- Triaje y asignación bloquea prioridad, ubicación, responsable y envíos
  repetidos mientras espera respuesta; muestra «Guardando triaje…».
- Captura los tres valores antes del bloqueo y habilita los campos tras éxito,
  error de API/red o interrupción de sesión HTTP 401.
- Conserva valores y permite un nuevo envío explícito. Mantiene roles
  NURSE/SUPERVISOR y la restricción de episodios CLOSED.
- Diez casos nuevos cubren duplicados, payload, desbloqueo, reintento,
  permisos y bloqueo independiente del formulario de signos vitales.
- Validación: 162 pruebas frontend, lint y build aprobados.
- Backend, reglas clínicas, contratos de API y base local sin cambios.

## Cierre de la Etapa 46

- Alcance acordado entregado en 46A: confirmación accesible de signos vitales
  guardados solo tras éxito y errores de API/red junto al formulario.
- Criterios contrastados con siete casos nuevos y pruebas ampliadas: espera
  sin confirmación, limpieza al editar o reenviar, ausencia de éxito ante fallos
  y mensajes independientes de los formularios médicos.
- Se conservan valores, bloqueo de solicitudes y permisos de 45A.
  HTTP 401 mantiene el manejo de sesión sin éxito ni error ordinario.
- Evidencia: 152 pruebas frontend, lint y build aprobados; CI de implementación
  `38175744173` y documental `38175895543` aprobadas.
- Los dos fallos iniciales del supervisor no se reprodujeron en la revisión
  dirigida ni en la repetición completa; antecedente conservado en 46A.
- Etapa 46 cerrada dentro del alcance. Cierre documental; aplicación, reglas
  clínicas, contratos de API y base local sin cambios adicionales.
  Validaciones aprobadas conservadas.

## Entrega 46A: mensajes de resultado en signos vitales

- Entrega publicada en `8772a8aadbf44106e3866b8596e62898f0543be4`;
  CI `38175744173` aprobada.
- Signos vitales muestra «Signos vitales guardados» mediante un estado accesible
  solo tras una respuesta exitosa; los errores de API/red aparecen en el formulario.
- Editar o reenviar retira los mensajes de signos, independientes de los
  formularios médicos. HTTP 401 no muestra éxito ni un error ordinario.
- Conserva valores, bloqueo de solicitudes en curso y permisos de 45A.
- Siete casos nuevos y pruebas ampliadas cubren espera, éxito, edición,
  reintento, errores de API/red, HTTP 401 e independencia.
- Validación: 152 pruebas frontend, lint y build aprobados.
- La primera ejecución tuvo dos fallos en pruebas del supervisor durante la
  carga/sesión; la revisión dirigida (21 pruebas) y la repetición completa
  aprobaron sin cambios adicionales de código.
- Backend, reglas clínicas, contratos de API y base local sin cambios.

## Cierre de la Etapa 45

- Alcance acordado entregado en 45A: bloqueo de campos y envíos repetidos
  de signos vitales mientras espera respuesta, con «Guardando signos…».
- Criterios contrastados con ocho casos nuevos: captura de los seis valores
  antes del bloqueo, desbloqueo tras éxito, error de API/red o HTTP 401,
  conservación de valores y nuevo envío explícito.
- Se mantienen los roles DOCTOR/NURSE, la restricción de episodios CLOSED
  y el bloqueo independiente de los formularios médicos.
- Evidencia: 145 pruebas frontend, lint y build aprobados; CI de implementación
  `38164479323` y documental `38164600153` aprobadas.
- Etapa 45 cerrada dentro del alcance. Un nuevo registro intencional tras
  terminar el anterior sigue permitido; el bloqueo cubre solicitudes en curso.
- Cierre documental; aplicación, reglas clínicas y base local sin cambios
  adicionales. Validaciones aprobadas conservadas.

## Entrega 45A: bloqueo de envío de signos vitales

- Entrega publicada en `b1df24ea00204164c9cb0b6adbcaaa418216a425`;
  CI `38164479323` aprobada.
- El registro de signos vitales bloquea campos, botón y envíos repetidos
  mientras espera respuesta; muestra «Guardando signos…».
- Captura los seis valores antes de deshabilitar los campos y libera el bloqueo
  tras éxito, error de API/red o interrupción de sesión HTTP 401.
- Conserva los valores y permite un nuevo envío explícito. Mantiene los roles
  DOCTOR/NURSE y la restricción de episodios CLOSED.
- Ocho casos nuevos cubren duplicados, payload, desbloqueo, reintento,
  permisos y bloqueo independiente de los formularios médicos.
- Validación: 145 pruebas frontend, lint y build aprobados.
- Backend, reglas clínicas, contratos de API y base local sin cambios.

## Cierre de la Etapa 44

- Alcance acordado entregado en 44A: errores accesibles junto al formulario
  de evaluación u orden que falló.
- Criterios contrastados con cinco casos nuevos y pruebas ampliadas: editar o
  reintentar retira el error correspondiente; ambos formularios conservan
  mensajes independientes y datos ante errores de API o red.
- Se conservan confirmaciones de éxito, bloqueos de envío y avisos de salida.
  HTTP 401 mantiene el manejo de interrupción de sesión.
- Evidencia: 137 pruebas frontend, lint y build aprobados; CI de implementación
  `38160358496` y documental `38160482207` aprobadas.
- Etapa 44 cerrada dentro del alcance. Sin cambios en permisos, persistencia,
  recuperación de borradores ni contratos de la API.
- Cierre documental; aplicación y base local sin cambios adicionales.
  Validaciones aprobadas conservadas.

## Entrega 44A: errores junto al formulario

- Entrega publicada en `4e0ecc322e891da9a7b8eb94c3ff67dd0a9f19ac`;
  CI `38160358496` aprobada.
- Los errores de API o red aparecen junto al formulario de evaluación u orden
  que falló, mediante un mensaje accesible de alerta.
- Editar o reintentar limpia el error correspondiente. Los errores y las
  confirmaciones de ambos formularios permanecen independientes.
- Se conservan datos ante fallos, bloqueos de envío y avisos de salida.
  HTTP 401 mantiene el manejo de interrupción de sesión sin error ordinario.
- Cinco casos nuevos y pruebas ampliadas: 137 pruebas frontend, lint y build aprobados.
- Backend, contratos de API y base local sin cambios.

## Cierre de la Etapa 43

- Alcance acordado entregado en 43A: confirmaciones accesibles de evaluación
  guardada y orden creada, únicamente tras una respuesta exitosa.
- Criterios contrastados con siete casos nuevos y pruebas ampliadas: nueva
  edición o envío retira el mensaje correspondiente; errores de API/red y
  HTTP 401 no muestran éxito. Las confirmaciones son independientes.
- Se conservan bloqueos de envío, datos ante errores y avisos de salida de 39A–42A.
- Evidencia: 132 pruebas frontend, lint y build aprobados; CI de implementación
  `38158257237` y documental `38158414456` aprobadas.
- Etapa 43 cerrada dentro del alcance. Las confirmaciones no cambian permisos,
  persistencia, recuperación de borradores ni contratos de la API.
- Cierre documental; aplicación y base local sin cambios adicionales.
  Validaciones aprobadas conservadas.

## Entrega 43A: confirmaciones de guardado médico

- Entrega publicada en `e908b785a63ca798c545981d9124fee713cccd50`;
  CI `38158257237` aprobada.
- Evaluación médica muestra «Evaluación guardada» y orden muestra «Orden creada»
  solo después de una respuesta exitosa, mediante un mensaje accesible de estado.
- Nueva edición o envío retira la confirmación del formulario correspondiente.
  Los mensajes son independientes y no confirman resultados pendientes o fallidos.
- Se conservan bloqueos de envío, datos tras errores y avisos de salida de 39A–42A.
  HTTP 401 no produce confirmación de éxito.
- Siete casos nuevos y ampliaciones de pruebas existentes cubren éxito, nueva
  edición/envío, errores de API/red, independencia y ausencia de éxito ante HTTP 401.
- Validación: 132 pruebas frontend, lint y build aprobados. Backend, API y base local sin cambios.

## Cierre de la Etapa 42

- Alcance acordado entregado en 42A: aviso ante cambios sin enviar en el
  procedimiento y servicio de una orden, al navegar, cerrar sesión o recargar.
- Criterios contrastados con catorce casos nuevos: cancelar conserva campos y
  sesión, descartar permite salir sin crear la orden, éxito retira su indicador
  y errores conservan la protección. Restaurar valores iniciales elimina el aviso.
- Los indicadores de orden, evaluación y nota de alta son independientes;
  guardar un formulario no retira la protección de otro pendiente.
- Evidencia: 125 pruebas frontend, lint y build aprobados; CI de implementación
  `38154061106` y documental `38154208473` aprobadas.
- Etapa 42 cerrada dentro del alcance. HTTP 401 conserva 37A sin recuperar ni
  reenviar órdenes; persistencia y recuperación adicional requieren otro alcance.
- Cierre documental; aplicación y base local sin cambios adicionales.
  Validaciones aprobadas conservadas.

## Entrega 42A: aviso de orden clínica sin enviar

- Entrega publicada en `54e7da4cd5681398994c1ab19d1dc730ccb9119b`;
  CI `38154061106` aprobada.
- Procedimiento solicitado y servicio responsable se comparan con sus valores
  iniciales. Cambios requieren confirmar navegación o logout mediante
  «Seguir editando» o «Descartar y salir»; cancelar conserva campos y sesión.
- Recarga y cierre de pestaña solicitan el aviso estándar del navegador.
  Restaurar valores iniciales o crear con éxito retira solo el indicador de orden.
- Errores conservan campos y protección. Los indicadores de evaluación y nota
  de alta siguen siendo independientes y no se borran al crear una orden.
- Solo indicadores en el guard; sin persistencia de texto ni cambios en API,
  backend o base local. HTTP 401 no recupera ni reenvía la orden y conserva 37A.
- Catorce casos nuevos cubren cambios, cancelación, descarte, éxito, errores,
  aviso de recarga, independencia de las tres protecciones y HTTP 401.
- Validación: 125 pruebas frontend, lint y build aprobados.
- Primera corrida local con dos workers: 124 aprobadas y timeout de 5 segundos
  en el primer caso existente de recuperación. Suite completa aprobada al repetir
  con `npm.cmd run test --prefix frontend -- --maxWorkers=1`, sin cambiar pruebas.
  CI mantiene su comando habitual.

## Cierre de la Etapa 41

- Alcance acordado entregado en 41A: aviso por cambios sin guardar en diagnóstico,
  nota de evaluación y decisión médica, al navegar, cerrar sesión o recargar.
- Criterios contrastados con doce casos nuevos: cancelar conserva los campos,
  descartar permite salir, éxito retira el aviso y errores conservan la protección.
  Volver a los valores iniciales elimina el indicador de evaluación.
- La protección de la nota de alta es independiente; guardar la evaluación no
  elimina su aviso. HTTP 401 mantiene 37A sin recuperar ni reenviar la evaluación.
- Evidencia: 111 pruebas frontend, lint y build aprobados; CI de implementación
  `38152974236` y documental `38153115671` aprobadas.
- Etapa 41 cerrada dentro del alcance. Recuperación de evaluación tras HTTP 401,
  persistencia y protección de órdenes sin enviar requieren un alcance propio.
- Cierre documental; aplicación y base local sin cambios adicionales.
  No se repiten las validaciones aprobadas.

## Entrega 41A: aviso de evaluación médica sin guardar

- Entrega publicada en `3c9220146b989e8ff4648b61cd7d300353eb01c9`;
  CI `38152974236` aprobada.
- Diagnóstico, nota de evaluación y decisión médica se comparan con los valores
  iniciales. Sus cambios requieren confirmar navegación o logout con
  «Seguir editando» o «Descartar y salir», sin ejecutar la salida al cancelar.
- Recarga y cierre de pestaña solicitan el aviso estándar del navegador.
  Volver a los valores iniciales o guardar con éxito retira el aviso de evaluación.
- Un error mantiene campos y protección. La nota de alta conserva un indicador
  independiente: guardar evaluación no elimina su aviso si sigue pendiente.
- Solo indicadores en el guard; texto en el formulario, sin persistencia clínica.
  HTTP 401 conserva 37A y no recupera la evaluación ni repite su envío.
- Doce casos nuevos cubren los tres campos, cancelación, descarte, éxito,
  errores de API/red, aviso de recarga, coexistencia con nota de alta y HTTP 401.
- Validación: 111 pruebas frontend, lint y build aprobados. Backend y base local sin cambios.

## Cierre de la Etapa 40

- Alcance 40A revisado: bloqueo independiente de evaluación y orden durante
  el envío, campos deshabilitados, indicador visible y rechazo de submits repetidos.
- Éxito, errores y HTTP 401 liberan los bloqueos según las pruebas; los errores
  conservan los campos y admiten reintento explícito conforme a 39A.
- Evidencia: 99 pruebas frontend, lint y build aprobados; CI de implementación
  `38151760565` y documental `38151913835` aprobadas.
- Prueba manual: el usuario creó dos evaluaciones, enviando la segunda tras
  finalizar la primera. Es un comportamiento válido; no es un envío concurrente.
  El bloqueo durante una petición pendiente se verifica mediante pruebas automatizadas.
- Etapa 40 cerrada dentro de su alcance. Envíos sucesivos intencionales siguen
  permitidos; la idempotencia entre pestañas o en backend requiere otro alcance.
- Cierre documental; sin cambios adicionales en la aplicación ni en los datos
  de demostración. Validaciones aprobadas conservadas.

## Entrega 40A: bloqueo de envíos médicos en curso

- Entrega publicada en `13c160c35dc5c4992ae0803fa4cc25acf405bf71`;
  CI `38151760565` aprobada.
- Evaluación médica y orden clínica tienen bloqueos independientes durante
  su petición: campos y botón deshabilitados, con «Guardando…» o «Creando orden…».
- Guards inmediatos impiden clics y submits repetidos en cada formulario.
  Se capturan los datos antes de deshabilitar sus campos.
- Al terminar se libera el bloqueo. Errores conservan los datos y permiten
  reintento explícito; éxito conserva el reinicio de formulario de 39A.
- Cinco casos nuevos verifican repeticiones, desbloqueo tras éxito o HTTP 401
  e independencia entre formularios; las pruebas 39A comprueban reintentos tras error.
- Protección limitada a esta instancia de la pantalla; no aporta idempotencia
  entre pestañas ni cambios en backend, API, esquema o base local.
- Validación: 99 pruebas frontend, lint y build aprobados.

## Cierre de la Etapa 39

- Alcance acordado entregado en 39A: conservar evaluación médica y orden
  clínica cuando falla su envío y vaciarlas solo tras una respuesta exitosa.
- Criterios contrastados con seis casos nuevos: error de API, fallo de red,
  campos conservados durante la espera y reintento explícito con los mismos datos.
- Evidencia: 94 pruebas frontend, lint y build aprobados; CI de implementación
  `38105192156` y documental `38105293438` aprobadas.
- Etapa 39 cerrada dentro del alcance acordado. Persistencia, recuperación de
  otros borradores y protección contra envíos duplicados no forman parte de 39A.
- Cierre documental; aplicación y base local sin cambios adicionales.
  Se conservan las validaciones aprobadas.

## Entrega 39A: conservar formularios ante envíos fallidos

- Entrega publicada en `e5840ad8404257d6e475c168155a7d73a3a57937`;
  CI `38105192156` aprobada.
- El helper de envío devuelve fallo tras errores de API o de red, en lugar de
  permitir que evaluación médica y orden clínica se reinicien sin guardarse.
- Ambos formularios conservan sus campos y muestran el error. Solo se vacían
  tras una respuesta exitosa; el reintento requiere una acción explícita.
- Seis casos nuevos cubren errores de API, fallos de red, reintento con los
  mismos datos y conservación durante una respuesta pendiente para ambos formularios.
- Interrupción por HTTP 401 conserva su tratamiento de 37A. No se añade
  persistencia, recuperación de otros borradores ni cambios en API o backend.
- Validación: 94 pruebas frontend, lint y build aprobados. Base local sin cambios.

## Cierre de la Etapa 38

- Alcance acordado entregado en 38A: aviso ante navegación o logout con nota
  de alta no vacía y solicitud de aviso estándar ante recarga o cierre de pestaña.
- Criterios revisados: cancelar conserva nota y sesión, descartar permite salir,
  alta exitosa elimina el aviso y restauración tras 401 reactiva la protección.
- Evidencia: diez casos nuevos, 88 pruebas frontend, lint y build aprobados;
  prueba manual satisfactoria confirmada por el usuario.
- CI de implementación `38099843479` y documental `38100001704` aprobadas.
- Etapa 38 cerrada dentro del alcance acordado. El aviso del navegador no
  garantiza recuperación tras salir; otros formularios siguen fuera de alcance.
- Cierre documental; sin cambios en aplicación ni base local y sin repetir
  validaciones aprobadas.

## Entrega 38A: aviso de nota de alta sin enviar

- Entrega publicada en `8fdedd90f55469af841c7601874930004822f075`;
  CI `38099843479` aprobada.
- Una nota no vacía en el formulario de alta requiere confirmar las salidas
  por navegación o logout: «Seguir editando» conserva texto y sesión;
  «Descartar y salir» ejecuta la salida elegida sin enviar el alta.
- Recarga y cierre de pestaña solicitan el aviso estándar mediante beforeunload.
  Su presentación depende del navegador; no garantiza recuperación tras salir.
- El guard de salida solo conserva un indicador y la acción pendiente en memoria.
  No persiste texto clínico ni modifica API, backend, esquema o base local.
- Alta exitosa y descarte retiran el aviso. Un HTTP 401 cancela la salida
  pendiente y mantiene la recuperación 37A; restaurar reactiva la protección.
  El borrador suspendido durante reautenticación conserva el alcance de 37A.
- Diez casos nuevos cubren cancelación, descarte, logout, aviso de recarga,
  limpieza del listener, alta exitosa y nota restaurada.
- Validación: 88 pruebas frontend, lint y build aprobados.
- Prueba manual realizada por el usuario y confirmada satisfactoria antes
  de publicar: conservación al cancelar, descarte y aviso de recarga.

## Cierre de la Etapa 37

- Mejora elegida: recuperación de nota de alta tras HTTP 401, entregada en 37A.
- Criterios del diseño 36A contrastados con la implementación y sus 32 casos
  nuevos: identidad, rol, episodio ACTIVE, plazo, eliminación, restauración
  explícita y ausencia de reenvío automático o persistencia del texto.
- Evidencia conservada: 78 pruebas frontend, lint y build aprobados; CI de
  implementación `38055045590` y documental `38055175333` aprobadas.
- Etapa 37 cerrada dentro del alcance acordado. Recuperación tras navegación,
  recarga o reinicio y otros formularios requieren una mejora independiente.
- Revisión documental; no se repiten validaciones aprobadas ni se modifica la
  aplicación, el backend o la base local.

## Entrega 37A: recuperación de nota de alta

- Entrega cerrada y publicada en
  `323094dc53d0d5f398b025ae5bbefbf0d291787c`; CI `38055045590` aprobada.
- Mejora elegida y autorizada para la Etapa 37: recuperación de nota de alta
  tras HTTP 401 según el diseño de 36A.
- Login sin recarga; borrador solo en memoria durante 30 minutos desde el
  primer 401, con eliminación automática y sin renovar el plazo.
- Misma identidad y rol DOCTOR; episodio ACTIVE consultado antes de ofertar
  y al confirmar. Restauración explícita o descarte, sin reenviar el alta.
- Consulta fallida admite reintento dentro del plazo. Logout, otra identidad,
  rol distinto, CLOSED, inexistencia, vencimiento y navegación eliminan la nota.
- Respuestas de sesiones anteriores rechazadas; 401 concurrentes agrupados.
  No se exponen texto ni datos del episodio durante el login.
- Estado local separado en `frontend/src/session/`; cliente HTTP centralizado.
  Formularios médicos detienen su continuación al interrumpirse la sesión.
- 32 casos nuevos cubren recuperación, controles de identidad y vigencia,
  eliminación, respuestas tardías y ausencia de persistencia del texto.
- Validación: 78 pruebas frontend, lint y build aprobados. Pruebas locales con
  `npm.cmd run test --prefix frontend -- --maxWorkers=2`, fuera del sandbox
  por timeout de inicio de workers; dos workers evitan los timeouts locales
  observados en la ejecución paralela inicial. CI conserva su comando habitual.
- Backend, esquema y base local sin cambios; se conservan sus 106 pruebas
  aprobadas, sin repetirlas para este cambio frontend.
- Navegación, recarga, cierre de pestaña y otros formularios siguen fuera del
  alcance de recuperación. Diff revisado sin errores de whitespace.

## Etapas propuestas

| Etapa | Objetivo | Criterio de cierre |
|---|---|---|
| 30 | Separar páginas y componentes del frontend, por partes. | `App.tsx` conserva la composición general; las pantallas extraídas mantienen comportamiento, permisos y pruebas. |
| 31 | Extraer configuración y acceso a SQLite del backend. | Módulos separados, sin cambios en endpoints, esquema ni datos; pruebas aprobadas. |
| 32 | Extraer autenticación y sesiones del backend. | Conservación de hashes, expiración, revocación y permisos; pruebas aprobadas. |
| 33 | Separar rutas del backend por área funcional. | Endpoints y respuestas compatibles; extracción gradual con validación por bloque. |
| 34 | Revisar las PRs Dependabot pendientes. | Cada actualización evaluada por separado y publicada únicamente si sus verificaciones pasan. |
| 35 | Revisar permisos y protección de episodios cerrados. | Matriz de acciones por rol, pruebas de rechazos relevantes y corrección de defectos encontrados. |
| 36 | Evaluar recuperación de borradores durante reautenticación. | Diseño acordado sobre identidad, vigencia del episodio, almacenamiento y eliminación antes de implementar. |
| 37 | Elegir la siguiente mejora funcional o de interfaz. | Necesidad concreta, alcance y criterio de aceptación definidos con el usuario. |

## Entregas pequeñas propuestas para las etapas 30–33

Esta subdivisión es una propuesta de trabajo por revisar. Cada entrega requiere
alcance concreto y aprobación antes de implementarse; el orden de las pantallas
y áreas por extraer se definirá al revisar la tarea correspondiente.

### Etapa 30: frontend

1. Extraer una primera pantalla y sus componentes propios; delimitar sus
   propiedades y conservar la composición general en `App.tsx`.
2. Extraer las demás pantallas, una por entrega, manteniendo los flujos de
   sesión, navegación y permisos existentes.
3. Extraer componentes compartidos identificados durante las entregas previas,
   en cambios pequeños e independientes.

Cada entrega conserva comportamiento y contratos TypeScript, mantiene el
cliente HTTP en `frontend/src/api/client.ts` y los tipos compartidos en
`frontend/src/types/clinical.ts`, y debe superar las validaciones aplicables.

### Etapa 31: configuración y SQLite

1. Extraer la configuración existente a un módulo, conservando sus valores y
   la ubicación efectiva de la base de datos.
2. Extraer la creación de conexiones SQLite, manteniendo las opciones actuales.
3. Extraer la inicialización de la base de datos y conectar el arranque existente
   con el módulo correspondiente.

Cada entrega mantiene endpoints, esquema y datos sin cambios y requiere las
pruebas aplicables aprobadas antes de su cierre.

### Etapa 32: autenticación y sesiones

1. Extraer las funciones de hash y verificación sin cambiar algoritmos ni formatos.
2. Extraer la validación de sesiones y las dependencias de permisos por rol.
3. Extraer la lógica de inicio y cierre de sesión y consulta del usuario actual,
   conservando los contratos HTTP existentes.

Cada entrega conserva persistencia, hashes, expiración, revocación y permisos.
Su cierre requiere las pruebas aplicables aprobadas.

### Etapa 33: rutas por área funcional

1. Extraer un primer bloque de rutas de un área acordada y conectarlo a la
   aplicación existente.
2. Repetir la extracción por área funcional, una por entrega, aprovechando los
   módulos ya separados de configuración, SQLite y autenticación.
3. Revisar la composición final de la aplicación y las dependencias entre los
   bloques extraídos.

Cada bloque conserva métodos, rutas, permisos, códigos de estado y respuestas;
debe validarse antes de continuar con la siguiente entrega.

## Condiciones de las etapas posteriores

- Etapa 34: revisar cada PR de Dependabot individualmente, incluidas las #1 y
  #2 si continúan pendientes. Comprobar su estado y diff al iniciar la revisión;
  no agrupar aprobaciones ni publicaciones. Publicar cada actualización solo
  tras sus verificaciones y la autorización correspondiente.
- Etapa 35: documentar la matriz de acciones por rol y estado del episodio.
  Cualquier defecto encontrado debe tener una tarea de corrección delimitada
  y aprobada; no se mezclará con las refactorizaciones.
- Etapa 36: la pérdida del borrador ante HTTP 401, navegación o recarga sigue
  siendo una limitación aceptada. Es obligatorio acordar primero el diseño
  sobre identidad, vigencia del episodio, almacenamiento y eliminación.
  Cerrar la evaluación de diseño no autoriza su implementación: recuperar
  borradores continúa pendiente de aprobación como tarea independiente.
- Etapa 37: seleccionar la necesidad concreta con el usuario y acordar alcance
  y criterio de aceptación antes de proponer una tarea de implementación.

## Próximo paso

Etapa 55 cerrada: implementación y cierre documental publicados; CI aprobada.
Etapa 56 implementada y publicada como una entrega transversal
para revisar resultados inciertos. Backend: 143 pruebas aprobadas; frontend:
suite de 290 y comprobaciones finales dirigidas aprobadas (293 casos distintos),
lint y build aprobados; CI `38276196805` aprobada. Prueba directa de
interrupción y reintento confirmada satisfactoria por el usuario. Etapa 56
cerrada dentro del alcance. Cierre documental autorizado para publicación.
Etapa 57 cerrada y publicada: actualización común entre sesiones; frontend
309 pruebas, lint y build aprobados. Prueba directa de conflicto confirmada por
el usuario. Commit `e51acdc3fdff70c07b58de183f0a5b9a78156948` y CI
`38284664050` aprobada. Etapa 58 cerrada y publicada para revisar envíos
tras recarga o reinicio. Frontend: 341 pruebas, lint y build aprobados;
prueba directa completada por el usuario. Commit
`498e5569bd06f0a342bd021a0b4259574eacb1c2` y CI `38292624235` aprobada.
Etapa 59 autorizada e implementada localmente: espera y cancelación comunes,
con plazo configurable de 30 segundos. Frontend: 362 pruebas, lint y build
aprobados, más el caso nuevo del ajuste de mensaje (363 distintos).
Prueba directa completa confirmada y CI `38303904910` aprobada. Etapa 59 cerrada.
Etapa 60 autorizada e implementada localmente: recuperación del registro dañado.
Prueba directa de 60 aprobada por el usuario.
Entrega de 60 publicada: `fe7f802`; CI `38310344158` aprobada. Etapa cerrada.
Etapa 61 autorizada e implementada localmente: presencia por episodio.
Validación de 61 aprobada: 160 backend, 386 frontend, lint/build.
Etapa 61 publicada: `45013fc`; CI `38325483200` aprobada.
Siguiente paso: acordar el alcance de la próxima mejora transversal.

## Etapa 54: recuperación común de borradores tras HTTP 401

- Commit `7e6c559b19043546a2e47269783d1f967e058b92`; CI `38257535035` aprobada.
- Implementada y publicada. Una entrega funcional transversal,
  con mecanismo compartido para ingreso, triaje, signos, evaluación, órdenes, resultado LAB y
  nota de alta; integra la recuperación de 37A conservando sus garantías.
- Conservar campos editados solo en memoria, ocultos durante el login, durante
  30 minutos desde la interrupción inicial. Nunca conservar contraseñas ni
  escribir datos clínicos en localStorage/sessionStorage o en el backend.
- Restauración explícita para la misma identidad y rol, después de consultar
  permisos/estado actual del episodio y de la tarea LAB. Revalidar al confirmar;
  rechazar episodios cerrados, tareas completadas, otra identidad y vencimiento.
- Limpiar al guardar con éxito, descartar, logout explícito o salir del contexto.
  Un guardado confirmado antes de fallar una consulta posterior no es un borrador.
  No reenviar solicitudes automáticamente ni confundir recuperación de campos
  con reintento de una escritura de resultado incierto.
- Criterios comunes: varios formularios editados en un episodio, HTTP 401
  concurrentes, respuestas tardías, reintento de consulta, cambios de identidad/
  rol/estado, vencimiento, limpieza y ausencia de escrituras al restaurar.
- Recarga, cierre de pestaña y reinicio quedan fuera de esta recuperación en
  memoria. Preservar borradores después de esos eventos requiere otro diseño
  sobre almacenamiento y privacidad; no se presenta como capacidad de 54.

## Etapa 55: conflictos entre sesiones

- Prueba directa entre dos sesiones confirmada satisfactoria por el usuario:
  conflicto visible, conservación de campos y revisión explícita sin guardar
  automáticamente. Confirmación manual; no es una nueva prueba automatizada.
- Etapa 55 cerrada dentro del alcance acordado.
- Implementada y publicada: 140 pruebas backend (ocho nuevas),
  271 frontend (12 nuevas), lint y build aprobados.
- Mantener lectura y trabajo simultáneos por los roles autorizados; no reservar
  un episodio completo para una única sesión.
- Mecanismo compartido de versiones y comprobación atómica para modificaciones
  del mismo recurso. Triaje es el caso confirmado de sustitución de datos:
  prioridad, ubicación y responsable pueden quedar sobrescritos por otra sesión.
- Diferenciar registros nuevos (signos, evaluaciones y órdenes) de modificaciones
  de triaje, tareas y alertas. Evitar conflictos por actividades independientes.
- Alta médica requiere revisar cambios clínicos relevantes ocurridos desde la
  versión que el médico consultó; excluir eventos meramente informativos como
  abrir/escanear el episodio de esa versión clínica.
- Conflicto visible: conservar los campos locales, consultar cambios actuales y
  exigir revisión explícita antes de otra acción. Sin sobrescritura forzada,
  fusión ni reenvío automático. Integrar recuperación de 54 con estas versiones.
- Preservar idempotencia de 53: una escritura confirmada con la misma clave debe
  reconocerse aunque una operación posterior haya cambiado la versión.
- Una entrega transversal con pruebas de dos conexiones/sesiones, permisos,
  estados, conflicto, actividades independientes, reintentos y rollback.
- Publicada en `bfa171b1a21f121fbd11cf322b7f767e991667b0`; CI `38268979298` aprobada. Presencia en tiempo real, edición
  colaborativa y bloqueos exclusivos no forman parte de esta propuesta.

## Etapa 56: revisión común de resultados inciertos

- Alcance transversal autorizado e implementado localmente para POST/PATCH
  operacionales. Red, HTTP 5xx o respuesta ilegible distinguen un resultado por
  confirmar de un rechazo definitivo; conservan campos e intención original.
- Panel compartido para ingreso, triaje, signos, evaluación, órdenes, tareas,
  alertas, alta, demo y reglas. Consultar usa un GET autenticado del recibo:
  no reenvía ni escribe. Ausencia significa desconocido, no fallo confirmado.
- Reintento explícito con contenido, clave y versión originales; bloquea una
  intención distinta para el mismo recurso mientras exista incertidumbre.
  Usa los bloqueos de 53A; recursos independientes continúan disponibles.
- Confirmación actualiza el contexto correspondiente, limpia solo el formulario
  original si sigue sin cambios y conserva ediciones posteriores y otros borradores.
  Los conflictos del reintento pasan al mecanismo de revisión de 55.
- Consulta de recibos restringida al usuario y rol actuales, incluso si venció
  el plazo de reintento. Sin esquema nuevo ni cambios en la base de demostración.
- Cambiar/expirar la sesión descarta contenido y claves; si había un envío
  incierto o en curso, bloquea nuevas escrituras hasta la revisión explícita de
  registros. Lecturas y autenticación siguen disponibles; confirmar revisión no
  escribe ni garantiza recuperar la intención anterior.
- Todo permanece en memoria. Recarga, cierre de pestaña y reinicio pierden esta
  información; recuperación durable y archivo de recibos siguen fuera del alcance.
- Validación backend: 143 pruebas aprobadas, una advertencia existente.
  Frontend: suite completa de 290 pruebas aprobada y comprobaciones finales
  dirigidas aprobadas (22 casos nuevos en total; 293 casos distintos cubiertos).
  Lint y build aprobados. No se repite backend tras cambios solo frontend.
- Publicada en `3a5d67c341f9cfebf06ca5d7b3a9e8f32d2231bb`;
  CI `38276196805` aprobada: backend, frontend, lint y build.
- Prueba directa de interrupción y reintento confirmada satisfactoria por el
  usuario: API detenida antes del envío, resultado por confirmar, consulta
  y reintento explícito; guardado confirmado sin otro registro.
  Confirmación manual de este flujo. La respuesta perdida después de guardar
  conserva su cobertura automatizada; no se atribuye a esta prueba manual.
- Etapa 56 cerrada dentro del alcance acordado.

## Etapa 57: actualización común entre sesiones

- Alcance autorizado y publicado: un mecanismo compartido actualiza dashboard,
  supervisor, bandeja LAB y episodio abierto cada 15 segundos tras finalizar la
  consulta anterior; solo consulta la pantalla activa y visible. Al regresar a
  la pestaña vuelve a consultar; no usa WebSocket ni bloquea otras sesiones.
- Consultas manuales y automáticas de la pantalla activa comparten el bloqueo.
  Pausa durante envíos y descarta respuestas tras navegación, cambio de sesión,
  pestaña oculta o una escritura iniciada después de la lectura.
- Conserva campos editados y sus versiones originales; actualiza triaje limpio
  y mantiene el filtro del supervisor. No acepta conflictos ni reenvía operaciones.
- Si otro usuario cierra el episodio o retira una orden pendiente, muestra el
  estado actualizado y conserva el texto local para copiarlo, sin botón de envío.
  El texto solo vive en memoria mientras se permanezca en esa pantalla.
- Un fallo conserva los datos anteriores, avisa que pueden estar desactualizados
  y permite reintentar. Historial, escaneo e ingreso quedan fuera del sondeo.
- Validación final: suite completa frontend de 309 pruebas aprobada (16 casos
  nuevos), comprobación dirigida final de 6 casos aprobada, lint y build aprobados.
  Backend sin cambios: 143 pruebas y CI de 56 aprobadas, sin repetirlas.
  Datos de demostración conservados; API y frontend responden HTTP 200.
- Prueba directa entre sesiones confirmada por el usuario: se mostró el aviso
  de datos modificados durante la edición y se conservaron los campos locales.
  Esta confirmación no acredita todavía aceptar los cambios y volver a guardar.
- Publicada en `e51acdc3fdff70c07b58de183f0a5b9a78156948`;
  CI `38284664050` aprobada: backend, frontend, lint y build.
- Etapa 57 cerrada dentro del alcance acordado. Cierre documental incluido
  en la publicación autorizada; la revisión explícita de conflictos sigue disponible.

## Etapa 58: revisión de envíos tras recarga o reinicio

- Alcance transversal autorizado e implementado localmente para POST/PATCH
  operacionales: registra antes del envío una referencia por clave y recupera
  las referencias anteriores al validar la identidad después de recargar o entrar.
- Solo persiste clave opaca, tipo de acción, fecha, estado de revisión y huella
  de usuario/rol/API. No guarda rutas, IDs de pacientes/episodios, texto clínico,
  contenido original, versiones, respuestas ni credenciales adicionales.
- Consulta los recibos existentes por GET, una vez por referencia y sesión,
  secuencialmente. Confirmación retira la referencia y permite refrescar la vista
  sin borrar formularios actuales ni atribuirles el contenido del envío anterior.
- Resultado desconocido o fallo conserva el aviso y bloquea nuevos envíos hasta
  confirmación o revisión manual explícita. La revisión no demuestra un fallo:
  habilita nuevas acciones, conserva el aviso y permite volver a consultar.
  Solo un aviso revisado puede retirarse manualmente. No hay reenvío automático
  ni reintento del contenido perdido; el reintento de 56 sigue en memoria.
- Una entrada por clave evita sobrescribir listas entre pestañas. Solo recupera
  las referencias existentes al entrar: las nuevas de otra pestaña no bloquean
  por sí solas una pantalla ya abierta. Detecta cambios del token antes de enviar
  y no elimina el token de la otra sesión. Las referencias se aíslan por identidad.
- No caduca ni desaloja referencias pendientes automáticamente. Límite de 256
  por propietario; fallo al persistir detiene el envío antes de fetch. Registro
  dañado o no disponible bloquea escrituras y ofrece reintentar su carga.
- Requiere conservar el almacenamiento del mismo navegador y perfil. Borrarlo,
  usar otro equipo o cerrar un perfil privado puede perder las referencias;
  no reconstruye claves antiguas que nunca fueron registradas. No cambia SQLite.
- Un primer rechazo 401 retira la referencia nueva; si hubo antes un intento
  de resultado incierto, conserva la clave para consultar tras reautenticarse.
- Validación final: suite completa frontend de 341 pruebas aprobada en 33
  archivos, incluidos 32 casos nuevos; lint y build aprobados.
  Backend sin cambios: conserva las 143
  pruebas y CI aprobada de 57, sin repetirlas localmente.
- Prueba directa completada por el usuario: intento sin conexión, recuperación
  del aviso tras recargar, resultado sin confirmación, revisión manual conservada
  tras otra recarga y retirada explícita del aviso revisado.
- Entrega publicada: commit `498e5569bd06f0a342bd021a0b4259574eacb1c2`;
  CI `38292624235` aprobada: backend, frontend, lint y build.
  Etapa 58 cerrada dentro de este alcance. Cierre documental incluido
  en la publicación autorizada; próximas implementaciones requieren autorización.

## Etapa 59: espera y cancelación comunes

- Alcance aprobado e implementado localmente para todas las solicitudes del
  cliente: plazo de 30 segundos configurable con VITE_REQUEST_TIMEOUT_MS.
- Escrituras vencidas mantienen intención y resultado incierto; consultas
  fallidas liberan bloqueos y permiten continuar sondeo/recibos. Sin reenvío.
- Cancelación por sesión y señales externas; respuestas antiguas descartadas.
  La petición de logout conserva su revocación remota y su propio plazo.
- Validación final: 362 pruebas frontend (35 archivos, 21 casos nuevos), lint
  y build aprobados. Un trabajador fuera del sandbox, sin ampliar tiempos;
  suites afectadas también aprobadas por separado (77 pruebas).
- Backend y datos intactos. Consulta de recibo confirmada por el usuario sin
  otro registro; en la repetición confirmó el aviso de tiempo agotado y la
  consulta posterior del mismo intento sin crear otro registro.
  Publicación autorizada y completada: implementación `099f4f3`, corrección
  `15c13d955c7413ba4b5b867dcb8ac34b0760230e`; CI `38303904910` aprobada
  con 143 pruebas backend (1 warning conocido), 363 frontend, lint/build.
  Etapa 59 cerrada dentro del alcance; cierre documental incluido.
- Panel corregido para mostrar la causa registrada del fallo. Validación final
  del ajuste: 12 pruebas dirigidas, incluido un caso nuevo; 363 casos distintos
  verificados (última suite completa: 362), lint/build aprobados.
  Aviso de plazo confirmado por el usuario tras el ajuste del panel.

## Etapa 60: recuperación del registro local dañado

- Implementación local autorizada: lectura separada de referencias válidas y
  dañadas, común a todos los envíos operacionales. Una entrada dañada deja de
  ocultar las referencias sanas y sus consultas de recibo.
- Consulta explícita por GET de daño con clave válida y propietario de la sesión
  verificado. Solo una confirmación del servidor retira esa entrada, comprobando
  antes que no cambió desde el comienzo de la consulta. Nunca reenvía el contenido.
- Sin confirmación, error, cambio de sesión o modificación en otra pestaña:
  conserva la referencia. Daño sin clave/propietario verificable conserva el
  bloqueo y ofrece orientación; no se atribuye al usuario ni se elimina.
- Revisar una referencia sana no habilita envíos mientras exista daño. No hay
  borrado masivo, migración de almacenamiento, persistencia clínica adicional,
  cambios backend ni modificación de datos locales.
- Validación final: 375 pruebas frontend (35 archivos, 12 casos nuevos), lint
  y build aprobados. Suite con un trabajador fuera del sandbox por un fallo de
  lectura de temporales. Una ejecución intermedia mezcló el panel cargado antes
  del ajuste de texto y su prueba posterior (374/375); la ejecución final pasó
  completa sin ampliar tiempos. Backend conserva la validación aprobada de 59.
- Prueba directa aprobada por el usuario: tras alterar solo createdAt de una
  referencia ficticia, la consulta confirmó el envío anterior; desapareció la
  referencia dañada y el historial mostró una sola evaluación de ese intento.
  La interfaz informó que conservó los campos actuales, sin reenviar.
- Entrega publicada: `fe7f802aa1888af67435f997d49f2a2259520386`.
  CI `38310344158` aprobada: 143 pruebas backend (1 warning conocido),
  375 frontend, lint y build. Etapa 60 cerrada dentro del alcance;
  cierre documental incluido en la publicación autorizada.

## Etapa 61: presencia compartida por episodio

- Implementación local autorizada: indicador de otras sesiones/pestañas en el
  episodio activo, agrupado por usuario y rol, con número de pestañas y sesiones.
  Distingue consulta y formularios con cambios sin guardar, sin transmitir campos.
- Renovación cada 15 segundos mientras la pestaña está visible; caducidad de
  45 segundos sin renovar. La pérdida de actualización muestra aviso de información
  posiblemente desactualizada, sin afirmar que el usuario trabaja a solas.
- Rutas GET/PUT/DELETE de presencia autenticadas y tabla aditiva episode_presence,
  documentada en backend/migrations/004_episode_presence.sql. PUT es renovación
  idempotente de metadatos; no entra en el diario de envíos clínicos.
- Solo NURSE/DOCTOR/SUPERVISOR pueden declarar EDIT; todos los roles autenticados
  pueden consultar. Sesiones revocadas, vencidas o usuarios inactivos se excluyen.
  No se exponen tokens, IDs de sesión ni identificadores de otras pestañas.
- Secuencia por pestaña evita que una renovación anterior sustituya un modo nuevo.
  Liberación al salir y pagehide, con marca temporal de cierre que impide renovar
  esa misma presencia durante 45 segundos. Restaurar desde bfcache usa otra clave.
  La salida es de mejor esfuerzo: una red fallida depende de la caducidad; esta
  presencia aproximada no reserva el episodio ni sustituye If-Match al guardar.
- Al cerrar el episodio se deja de renovar y se retira el panel. Se conserva el
  mecanismo existente para texto pendiente y conflictos. No se añade evento clínico
  ni recibo; las versiones clínicas y de triaje permanecen iguales.
- Validación final: 160 pruebas backend (17 nuevas, 1 warning conocido),
  386 frontend en 37 archivos (11 nuevas), lint y build aprobados. Suite frontend
  con un trabajador, sin ampliar tiempos; validación fuera del sandbox. Primer
  intento backend sin salida interrumpido. Pruebas dirigidas corrigieron el montaje
  del listener de edición y una comparación dependiente del orden de usuarios.
- Tras la suite completa se afinó solo la prueba de integración para comprobar
  If-Match del triaje: 2 pruebas de esa suite, lint del archivo y TypeScript pasan.
  Los flujos App anteriores aíslan el panel; App.presence.test.tsx prueba su
  integración real, campos conservados y retirada tras cierre remoto.
- Prueba directa confirmada por el usuario: presencia entre médico y enfermería,
  indicador de cambios sin guardar, retirada al salir del episodio, caducidad
  en Offline y recuperación al restablecer la conexión. El primer intento usaba
  un backend anterior sin las rutas nuevas; se reinició y se verificó su disponibilidad.
- Entrega publicada: `45013fc33a0310e88d07ad7e6c35eb6b0e4bb7ef`.
  CI `38325483200` aprobada. Prueba directa aprobada; Etapa 61 cerrada.
  Cierre documental incluido en la publicación autorizada.
  Datos clínicos locales conservados.

## Fuentes

Revisión transversal 53–58 completada: [cobertura, límites y propuesta 59](WRITE_FLOW_REVIEW.md).
La entrega común de espera y cancelación está autorizada como Etapa 59,
con plazo inicial de 30 segundos, publicada y con CI aprobada.

- Plan de etapas 30–37 aportado por el usuario en esta conversación.
- [Estado del proyecto](PROJECT_STATUS.md): cierre confirmado, capacidades y
  limitación aceptada de borradores.
- [Registro de evolución](CHANGELOG.md): antecedentes de las etapas 28 y 29.
- Las entregas pequeñas de este documento desarrollan el plan aportado como
  propuesta; no se presentan como contenido recuperado del chat original.


## Revisión integral posterior a 61

Revisión autorizada completada: [informe y propuesta transversal 62](OPERATIONAL_FLOW_REVIEW.md).
Prioridad propuesta: validación común de entradas en todos los formularios operacionales.
Segunda prioridad: coherencia de pendientes de laboratorio tras el cierre.
Revisión incluida en la publicación autorizada de la Etapa 62.


## Etapa 62: validación transversal de entradas

- Implementación autorizada: reglas comunes backend para ingreso, triaje,
  evaluación, orden, resultado y alta; rechazo de vacío/solo espacios y límites
  de texto. Fecha de nacimiento estricta AAAA-MM-DD, real y no futura.
- Límites: nombre/ubicación/responsable 1–200; documento 1–100;
  diagnóstico 2–500; evaluación y resultado 3–2000; orden 3–300;
  nota de alta 1–2000. La longitud se comprueba sobre el valor original.
  No se normaliza ni recorta texto en los nuevos validadores. El recorte de
  nota de alta ya existente en la interfaz se conserva.
- Los campos omitidos que tenían un valor predeterminado lo conservan.
  Sin nuevas reglas de identidad/documento nacional ni cambios históricos.
- Validación frontend central por formulario operacional antes del envío;
  conserva campos y bloquea el submit inválido. Mensajes HTTP 422 muestran
  el campo y motivo; un rechazo definitivo no se presenta como resultado incierto.
- Sin cambios en roles, versiones, recibos, reintentos originales o política
  de cierre. La coherencia de pendientes de laboratorio permanece fuera del alcance.
- Pruebas nuevas de modelos, fechas, límites y preservación, API sin efectos ni
  recibos ante rechazo, corrección/replay y formulario con corrección sin perder campos.
- Validación final: 173 pruebas backend (13 nuevas, 1 warning conocido),
  409 frontend (23 nuevas, 38 archivos), lint/build aprobados. Primer intento
  frontend: 405/409; se corrigieron fixtures vacíos y expectativas de recuperación
  múltiple, y una prueba agotó su tiempo bajo carga. Suite final completa aprobada
  sin ampliar tiempos. Recarga del backend local limitada a backend/app para
  reducir carga. Prueba directa de ingreso aprobada por el usuario: rechazo
  de nombre con espacios y nacimiento futuro, con campos conservados y sin crear
  episodio. Los demás flujos y límites cuentan con pruebas automatizadas.
  Entrega publicada: `99dac23ca7373a99fe5513e7bc2414d008baf4a9`;
  CI `38328571734` aprobada. Etapa 62 cerrada dentro del alcance.
  Cierre documental incluido en la publicación autorizada.


## Etapa 63: pendientes de laboratorio tras el cierre

- Implementación local autorizada al retomar el trabajo el 16 de octubre de 2026.
- La bandeja distingue órdenes ejecutables (PENDING + ACTIVE) y pendientes de
  episodios cerrados. Los segundos permanecen visibles para consulta sin ofrecer
  publicación. Supervisor consulta; únicamente LAB puede publicar.
- Se usa episode_status del contrato existente: sin cambios de API, migraciones,
  cancelación automática de tareas ni condiciones nuevas para dar el alta.
- Actualización automática, manual y consulta de conflictos comparten la captura
  del texto local: si deja de ser ejecutable se conserva para copiar en la pantalla.
  Al salir o cambiar de identidad se mantiene el descarte existente. No se persiste
  contenido clínico adicional. Una publicación exitosa no genera un falso borrador
  retenido al refrescar la bandeja.
- Pruebas nuevas de separación, consulta supervisor y cierre remoto con texto en
  actualizaciones manuales/automáticas; estos casos pasan. Lint/build aprobados.
  Suite frontend habitual: 409/413 (39 archivos), con cuatro fallos en arranque
  de sesión/espera de pantalla. Reintento de cuatro archivos: 14/16; persisten
  dos fallos de inicio anteriores a la bandeja. El pool VM produjo fallos
  adicionales y se interrumpió. Preparación experimental de WebCrypto: 15/16,
  sin eliminar el problema; ajuste retirado. No se ampliaron tiempos ni se
  modificaron pruebas de otros módulos. Backend conserva su aprobación previa
  de 173 pruebas, al no modificar código backend.
- Diagnóstico retomado tras reiniciar, actualizar Windows y cerrar programas,
  según confirmó el usuario. Sin cambiar código, configuración ni tiempos:
  cuatro archivos antes fallidos aprobados (16/16, 42 s); suite habitual completa
  aprobada después (413/413, 39 archivos, 153,66 s frente a 955,25 s del intento
  anterior). Esto respalda influencia de la carga local, sin identificar un
  proceso específico como causa. Lint/build previos siguen vigentes.
- Prueba directa aprobada por el usuario: separación de órdenes ejecutables
  y pendientes cerrados; cierre desde otra sesión mientras se escribe, con
  retirada del botón Publicar y resultado preservado en Texto local conservado.
- Entrega publicada: `6c739569e4815d4396dffe936dee727f0cef3aff`;
  CI `38993035968` aprobada. Etapa 63 cerrada dentro del alcance. La detención previa
  por AGENTS.md se levantó con la autorización del usuario para diagnosticar;
  validación completa aprobada tras el reinicio.
  Cierre documental incluido en la publicación autorizada.
