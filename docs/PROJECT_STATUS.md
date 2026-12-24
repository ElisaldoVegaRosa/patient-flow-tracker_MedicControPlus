# Estado del proyecto MedicControl+

## Estado actual (leer primero)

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

Prioridades y opciones actuales: [ROADMAP](ROADMAP.md#prioridades-vigentes).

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


- 24/11: historial del paciente desde su episodio implementado, validado y activo.
  Solo consulta: otros episodios CLOSED/ANNULLED de la misma patient_id, sin
  coincidencias por nombre/documento ni fusion. Permisos actuales de Historial:
  Recepcion, Medico y Supervisor. Lista paginada, motivo vigente y fechas en
  hora dominicana; apertura con los avisos existentes de campos sin guardar.
  Indice aditivo 014 para la consulta por ficha; no cambia datos clinicos.
  Dirigidas backend 22/22 y frontend final 23/23 aprobadas. La lista puede
  consultarse durante un guardado; abrir otra visita queda bloqueado hasta
  confirmarlo para evitar cambiar el contexto de una escritura pendiente.
  Dos regresiones reprodujeron respuestas tardias que cambiaban la visita
  elegida o regresaban tras salir al tablero; apertura comun por seleccion
  corregida con cancelacion y control de la ultima solicitud. Tambien protege
  al usuario que decide seguir editando. Backend completo 667/667 (2.135,99 s);
  frontend completo 832/832 en 90 archivos (291,77 s). Build aprobado con
  advertencia Vite por paquete principal
  de 500,61 kB (145,31 kB gzip), sin aumentar limites. Lint y build finales
  aprobados. Respaldo c86499ab y restauracion aislada a5a39980 verificados:
  25 pacientes/26 episodios. Indice 014 agregado en la copia; registros y
  secuencias identicos, integridad/FK correctas. LAN preparada y TLS verificado:
  .tmp/demo-lan/patient-history-20261124/network.json, HOME-WIFI privada .40,
  misma CA del movil. Preparacion detallada en .tmp/patient-history-preparation.json.
  Base de trabajo f9b3c72; entrega funcional publicada en 27fa2ba.
  Usuario autoriza activar y publicar la entrega:
  reinicio con la misma base/certificado, commits, push a origin/main y nota final
  de validacion/CI. Servicios propios reiniciados y respondiendo; LAN vigente
  .tmp/demo-lan/patient-history-20261124/network.json, HTTPS .40:5443.
  Copia final con servicios detenidos: backups/clinical-20261125T000328Z-85df63ef.sqlite3,
  mismo hash que c86499ab; restaurada en
  .tmp/patient-history-activation-restore-777c5132.sqlite3. API protegida y seis
  archivos HTTPS verificados; indice 014 activo e integridad/FK correctas.
  Datos clinicos y auditoria identicos al respaldo final (sesiones/presencia
  efimeras excluidas), 25 pacientes/26 episodios. Sin consultas clinicas
  autenticadas ni nuevos ensayos manuales del asistente sobre el demo.
  Misma base communication-rollout-20261030. Publicacion funcional verificada:
  [CI 45515457290](https://github.com/ElisaldoVegaRosa/patient-flow-tracker_MedicControPlus/actions/runs/45515457290)
  aprobada para 27fa2ba: backend, frontend, analisis y compilacion.
  Cierre documental sin cambios de codigo ni nuevas suites locales.
  Siguiente: elegir la proxima necesidad funcional; no hay decision nueva aprobada.

- 23/11: correccion auditable del motivo de consulta implementada y validada localmente,
  autorizada al continuar con la recomendacion. Recepcion/Supervisor, solo
  episodios activos; texto nuevo no vacio (3-1.000), justificacion obligatoria
  (3-2.000). Conserva evento original y agrega anterior/nuevo, autor y fecha a
  record_changes; sin nueva migracion ni borrado. Version propia, If-Match y
  clave de idempotencia protegen concurrencia y reintentos. Borrador temporal
  por cuenta/rol en esta pestana; consulta/reintento confirma solo el envio
  original y conserva ediciones posteriores. Backend completo 655/655 (2.087,04 s),
  frontend completo 809/809 en 88 archivos (371,07 s), lint/build aprobados.
  Sin fallos pendientes. Entrega funcional publicada en origin/main como
  19b5714d6662071bc95ef312758228a4b54586d4, sobre base c373ac1.
  CI [45297509066](https://github.com/ElisaldoVegaRosa/patient-flow-tracker_MedicControPlus/actions/runs/45297509066)
  aprobada para backend, frontend, analisis y compilacion; SHA remoto verificado.
  Publicacion y nota de cierre autorizadas. Esta revision de cierre solo cambia
  documentacion; conserva la validacion de aplicacion sin repetir suites locales.
  Respaldo local backups/clinical-20261124T000938Z-5f005841.sqlite3 verificado y
  restaurado en .tmp/consultation-correction-restore-20261123.sqlite3; 25 pacientes
  y 26 episodios, SHA-256 ade3573e95d530a6bdaed57bea435972b202ab9f1405d62d2c0da487b3f97bea.
  Usuario confirma "Si, reiniciar y activar ahora". Servicios propios reiniciados
  con la misma base y CA; activos backend, frontend y HTTPS .40:5443.
  LAN vigente .tmp/demo-lan/consultation-correction-20261123/network.json.
  Copia final con servicios detenidos: backups/clinical-20261124T002230Z-a35a5032.sqlite3,
  mismo hash que 5f005841; restaurada en
  .tmp/consultation-correction-activation-restore-52c6c19d.sqlite3.
  API PATCH de correccion activa; seis archivos HTTPS identicos a la compilacion.
  Base activa: integridad/FK correctas; pacientes, episodios, datos clinicos y
  auditoria identicos al respaldo final (sesiones/presencia efimeras excluidas).
  Sin nuevas pruebas manuales ni correcciones sobre el demo. Base activa sigue
  siendo communication-rollout-20261030; 25 pacientes/26 episodios conservados.
  Entrega funcional cerrada. Siguiente: elegir otra necesidad funcional concreta.

- 23/11: motivo de consulta opcional implementado y activado en el demo. Texto por
  episodio, conservado despues del alta y en la auditoria del ingreso. Los
  episodios anteriores mantienen NULL y muestran "No registrado". Limite de
  1.000 caracteres; no cambia triaje, permisos ni identidad. Recuperacion del
  borrador incluida. Backend completo: 649/649 (1.846,68 s). Frontend completo:
  792/793 (249,93 s); unico fallo por contar dos "No registrado" en identidad
  provisional cuando ahora hay un tercero. Asercion acotada a documento y
  nacimiento; archivo corregido 4/4 (11,29 s). Sin fallos pendientes de pruebas.
  Lint y build finales aprobados; sin cambios funcionales adicionales.
  Activacion autorizada con "Cont": respaldo local verificado
  backups/clinical-20261123T231545Z-4b0bc800.sqlite3 (25 pacientes/26 episodios).
  Restauracion y migracion aisladas aprobadas; registros anteriores identicos.
  Servicios propios reiniciados con la misma base communication-rollout-20261030;
  LAN .tmp/demo-lan/consultation-reason-20261123/network.json, HTTPS .40:5443.
  Mismo certificado/CA del movil. API actualizada y seis archivos servidos
  identicos a la compilacion. Base activa: integridad/FK correctas, registros
  anteriores identicos al respaldo, 26 episodios con motivo NULL conservado.
  Verificacion del asistente sin nuevas escrituras clinicas. Usuario confirma
  acceso en PC y movil tras la activacion; no equivale a probar otro ingreso.
  Bloque inicial completado; la correccion posterior se detalla arriba.
  Ingreso y correccion publicados juntos en 19b5714; validacion remota arriba.
  Prioridad acordada: progreso funcional; sin recorridos de familiarizacion.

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
  Siguiente decision: elegir objetivo del proximo ensayo o presentacion.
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

- Bloque actual: registro de comunicacion tras alta, implementado localmente.
  Reglas aceptadas: Recepcion contacta, medico autoriza el aviso, WhatsApp
  institucional solo para avisos; respuesta e identidad para confirmar contacto.
  Sin respuesta mantiene pendiente y proximo intento. Explicacion clinica separada.
- Usuario eligio consultar telefono fuera de la app: no se agregan campos de
  telefono ni envios. Bandeja de Recepcion limitada, sin informes clinicos.
  Historial y rectificacion propia auditados; cambios de seguimiento requieren
  nueva autorizacion. Versiones, idempotencia, borradores y recuperacion integrados.
- Ensayo manual autorizado; usuario confirma formularios/sesiones cerrados.
  Copia nueva preparada con --communications: 38 tablas anteriores conservadas,
  22 pacientes/23 episodios. Respaldo verificado:
  backups/clinical-20261031T022302Z-bc86f065.sqlite3 y .sha256 (nombre UTC).
  Copia activa: .tmp/communication-rollout-20261030/clinical-communication-working.sqlite3.
  Stop/Start gestionados completados; Status confirma ambos propios/respondiendo
  y ruta nueva exacta. Original y copia LAB anteriores no se sustituyeron.
  [Alcance y activacion](PATIENT_COMMUNICATION_PLAN.md).
- Suites completas aprobadas: backend 573/573, frontend estable 766/766
  (83 archivos). Ajuste historico posterior validado con backend 17/17 y frontend
  13/13; lint/build finales sin advertencias. Borradores/recuperacion 38/38.
  Resultados precisos en LOCAL_VALIDATION.md; CI anterior solo corresponde a 589f93d.
- Circuito manual basico confirmado por usuario en EP-23: aviso autorizado,
  llamada sin respuesta y WhatsApp leido sin respuesta conservan pendiente y
  proximo intento. Respuesta/identidad y aviso transmitido confirman contacto,
  sin completar explicacion. Medico registra explicacion, caso se oculta y
  reaparece al incluir completados. Rectificacion conserva original y reabre
  explicacion; nueva explicacion registrada. Estado final confirmado: contacto
  y aviso confirmados, explicacion registrada, historial conservado.
- Etiqueta de medico corregida durante ensayo: display_name vacio usa username;
  medico seguia activo/asignado. Usuario confirma etiqueta corregida. Ajuste
  validado con backend 19/19, frontend 14/14, lint/build correctos. Interfaz
  operada por usuario; no contacto real, llamadas ni WhatsApp enviados por agente.
- Respaldo posterior verificado y restaurado a archivo nuevo: 22 pacientes y
  23 episodios. backups/clinical-20261031T024815Z-603b0fd9.sqlite3 y .sha256;
  restauracion .tmp/clinical-20261031T024815Z-603b0fd9-communication-restore-check.sqlite3.
  No reemplaza la copia activa ni originales. Detalle en LOCAL_VALIDATION.md.
- Publicado 729b8b3 en origin/main con autorizacion expresa del usuario.
  CI 41161791602 aprobada para SHA 729b8b322cfe312132bdb5c3f8a299dd5040629b:
  backend, frontend, lint y build (6:44). Repositorio limpio tras publicacion.
  [CI verificada](https://github.com/ElisaldoVegaRosa/patient-flow-tracker_MedicControPlus/actions/runs/41161791602).
- Preparacion del bloque posterior elegida: capacidad multiusuario; estado arriba.

## Ultimo bloque publicado: esperas y demoras

- Bloque activo elegido por usuario: tablero de esperas y demoras por etapa.
  Acceso acordado: Supervisor y cuentas con permiso de coordinacion; no ampliar
  acceso al panel Supervisor ni a administracion de cuentas.
- Implementacion local de consulta: estancia, triaje, primer inicio por disciplina,
  obtencion/entrega/recepcion/aptitud/reemplazo, resultado y revision LAB.
  Sin migraciones, escrituras, alertas ni limites clinicos nuevos. Fechas faltantes
  o contradictorias quedan sin duracion fiable; relevos no reinician primer inicio.
- Filtros y detalles plegados, 20 pacientes por pagina, actualizacion visible cada
  15 s y retiro de datos ante denegacion. Backend completo 556/556 y frontend
  completo 753/753 (81 archivos) aprobados. Lint/build finales sin advertencias.
  Ver OPERATIONAL_DELAYS.md y LOCAL_VALIDATION.md.
- Ensayo manual autorizado por usuario. Stop/Start gestionados completados;
  Status confirma backend/frontend propios respondiendo y misma copia
  .tmp/laboratory-rollout-20261028/clinical-lab-working.sqlite3. Original aparte.
  Ensayo manual confirmado por usuario al retomar el 30/10: vista Supervisor,
  filtros de primer inicio/revision, busqueda excluye EP-23 cerrado, refresco
  visible automatico y apertura de EP-2. medico.demo1 ve y carga el tablero
  con coordinacion. Recepcion no muestra la opcion, confirmado por usuario.
  Ensayo manual acordado completado; agente no opero interfaz.
  Publicado 589f93d en origin/main con autorizacion expresa el 30/10.
  CI 41146977296 aprobada para SHA
  589f93d0ee19b1e91cd13cf85521b003c36dbe38: backend, frontend, lint/build.
  [CI verificada](https://github.com/ElisaldoVegaRosa/patient-flow-tracker_MedicControPlus/actions/runs/41146977296).
  Bloque posterior elegido: registro de comunicacion tras alta; decisiones arriba.

## Ultima entrega publicada: laboratorio (referencia)

- Ensayo manual LAB en copia confirmado por usuario: EP-23, orden #19,
  tres analiticas y sangre compartida. Obtencion/entrega/recepcion/aptitud,
  publicacion parcial, rechazo de orina #2 y reemplazo #3 apto comprobados.
  Correccion de hemograma exigio nueva revision; anulacion de orina conservo
  historial y reabrio pendiente. Alta con plan, publicacion posterior al alta
  y revision medica realizadas. Filtro oculta EP-23 sin pendientes y lo muestra
  al incluir resueltos: 0 resultados y 0 revisiones pendientes.
  Evidencia manual reportada por usuario/capturas; agente no opero la interfaz.
  Comunicacion real al paciente no probada: el plan fue simulado.
  Copia clinical-lab-working.sqlite3 contiene escrituras; no sobrescribirla ni
  exigir igualdad con snapshot inicial. Original permanece separado sin LAB.
- Ajuste visual de colas (28/10): inicio actual/primero, ultima asignacion e
  historial usan hora dominicana 12h. waiting_minutes es null por diseno tras
  primer inicio; UI ahora muestra espera finalizada en vez de Sin dato fiable.
  Antes de iniciar mantiene contador/falta real de dato. No modifica registros,
  calculos, permisos o API; no requiere reiniciar backend.
- Pruebas frontend afectadas 18/18 (11,65 s), incluidas dos nuevas de cambio de
  dia UTC/RD, 12h y espera concluida frente a falta real de datos. Lint/build
  finales se reportan en LOCAL_VALIDATION.md. Backend intacto no repetido.
- Relevo tras alta confirmado manualmente el 29/10: medico.demo1 propuso a
  medico; el anterior conservo responsabilidad hasta aceptar medico. Retorno
  propuesto a medico.demo1 y rechazado: medico conserva custodia, sin relevo
  pendiente. Usuario confirmo propuestas, aceptacion, rechazo y motivos/actores
  en historial. Cuenta demo medico ya existia activa; no se crearon cuentas.
- Revision integral 29/10 completada: tres expectativas antiguas de rutas 404
  actualizadas a 200 y paridad main/router aislado, sin cambiar produccion.
  Cobertura backend 541/541 en tramos (221 + 3 + 317); frontend completo
  742/742 en 79 archivos, lint/build aprobados. Detalle y diagnostico de bloqueo
  del entorno en LOCAL_VALIDATION.md. Original sigue sin tablas LAB.
- Publicado 82810c6 en origin/main con autorizacion expresa del usuario.
  CI del mismo SHA completada con success: backend, frontend, lint y build.
  [Ejecucion verificada](https://github.com/ElisaldoVegaRosa/patient-flow-tracker_MedicControPlus/actions/runs/40983611174).
- Cierre operativo 29/10: respaldo de la copia activa y restauracion a ruta nueva
  verificados, 22 pacientes/23 episodios. Respaldo local ignorado por Git:
  backups/clinical-20261030T011447Z-89674ad8.sqlite3 y su .sha256 (nombre UTC).
  Restauracion: .tmp/clinical-20261030T011447Z-89674ad8-restore-check.sqlite3.
  No se sustituyo ni migro la original; no se detuvieron servicios.
- Siguiente bloque ya elegido: tablero de demoras por etapa, en desarrollo local.
  La comunicacion realizada al paciente y el ensayo en red local siguen fuera.
  El ensayo manual LAB completado no equivale a validacion de campo.



## Antecedentes de entregas anteriores (consulta por demanda)

- Ensayo manual autorizado e iniciado el 28/10: ambos servicios estaban detenidos;
  se inicio copia clinical-lab-working.sqlite3 mediante demo.ps1 Start -Database.
  Status verificado: backend/frontend propios y respondiendo; ruta de copia
  confirmada. El primer Status restringido no pudo inspeccionar procesos;
  se verifico con el mismo contexto de permisos del lanzamiento. No se detuvo
  ningun proceso ajeno ni se sustituyo la base original.
- Prueba manual en curso: pendiente que usuario abra Chrome e ingrese con cuenta
  medica personal. No se ha operado la interfaz ni validado circuito clinico real.



- Arranque LAB integrado en codigo (28/10): rutas registradas una sola vez y
  protegidas por esquema completo v2. No se migra desde lifespan ni al consultar
  una ruta. Base sin LAB responde 409 laboratory_not_enabled para roles autorizados.
  Alta publica unica: /episodes/{id}/discharge; POST lab-discharge no montado.
- Preparacion explicita con respaldo/checksum y verificacion de cada tabla previa;
  copia de trabajo seleccionable con demo.ps1 Start -Database. Config valida
  archivo absoluto existente/integridad/referencias/LAB; controlador no reutiliza
  backend propio de otra base ni hereda una seleccion ambiental inesperada.
  Status muestra base del backend propio; Stop mantiene verificaciones de PID.
- Artefactos reales listos, sin iniciar: snapshot y copia de trabajo en
  .tmp/laboratory-rollout-20261028/, respaldo anterior en
  backups/laboratory-before-20261028.sqlite3. Se preservaron 26 tablas anteriores,
  21 pacientes/22 episodios. Snapshot, restauracion de comprobacion y copia de
  trabajo coinciden por SHA-256; original sigue con cero tablas LAB.
- Validacion: regresion backend 102/102 (181,07 s), ultimo endurecimiento de rutas
  del preparador 12/12 (5,09 s), sintaxis PowerShell y diff correctos. Frontend sin
  cambios en este bloque: no se repitieron sus suites; base previa 131/131 seriales
  y lint/build aprobados. [Guia concreta](LABORATORY_ACTIVATION.md).
- Siguiente decision: confirmar ensayo manual guiado en copia de trabajo. Antes
  cerrar formularios/sesiones y detener servicios propios; no ejecutado aun.
  Original sin sustituir ni migrar; sin cambios de servicios, commit/push o CI nueva.



- Seguimiento tras alta UI preparado (28/10): bandeja con filtros personal/todos,
  resueltos y paginacion; acceso desde cabecera solo con capacidad LAB y rol
  clinico, y formularios en episodio. Propone responsable o coordinacion; acepta
  solo receptor. Responsable conserva custodia hasta aceptar; participantes o
  coordinacion cancelan/rechazan con motivo. Solo responsable modifica plan.
- Version propia, idempotencia y borradores por cuenta/accion. Conserva campos
  al salir del filtro, muestra ciclos anteriores bloqueados y descarta lecturas
  tardias. Aviso de pausa refleja restauracion y retiro de formularios por relevo.
  Historia paginada legible con personas, plan, fechas RD 12h y cambios previos.
- Catalogo acotado de medicos activos; historial de consulta sin mutaciones.
  Relevo pendiente sigue visible aunque el trabajo clinico este resuelto.
- Validacion: 35/35 backend (346,75 s), dashboard afectado reconfirmado 6/6
  (34,02 s). Frontend final 131/131 en 16 archivos, --maxWorkers=1 (96,37 s).
  Lint/build finales aprobados. Ampliada previa 190/193, tres esperas iniciales;
  no se presenta como aprobada ni se alteraron tiempos/configuracion del runner.
  Detalle y diagnostico en LOCAL_VALIDATION.md.
- Siguiente: integrar arranque/rutas y preparar activacion controlada con respaldo;
  coordinar prueba manual antes de operar interfaz. Base original sin migrar,
  nuevas rutas sin montar en main, sin commit/push ni CI nueva.



- Alta mixta preparada (28/10), criterio elegido expresamente por usuario:
  ordenes anteriores pendientes bloquean; completadas requieren resultado no
  vacio y revision expresa de su version por medico confirmado. ANNULLED sin
  resultado vigente no requiere casilla. Anular resultado antiguo en episodio
  activo vuelve a PENDING: no equivale a cancelar la orden.
- Alta habitual y protocolo aislado comparten contrato; snapshot por resultado
  anterior con medico, motivo, fecha y evento de alta en lab_changes. No convierte
  ordenes, muestras ni revisiones antiguas al modelo nuevo. Auditar/cerrar es
  atomico, huella de recibos anteriores preservada y reintento no duplica.
- UI: ordenes anteriores identificadas, casillas por version y plan RD 12h para
  resultados nuevos pendientes; revisiones y reevaluaciones previas siguen
  bloqueando. Borradores por episodio/cuenta, versiones, recuperacion sin envio,
  perdida de casilla al cambiar informe y conflictos conservando campos.
- Validacion actual: backend afectado 42/42 (363,31 s), frontend 164/164 en 19
  archivos (41,12 s), lint y build aprobados. No son suites completas repetidas.
- Siguiente: gestion de seguimiento tras alta (bandeja, plan y relevo) e integracion
  de arranque antes de activar. Rutas nuevas aun sin montar en main, original
  sin migrar; interfaz no operada, sin commit/push ni CI nueva.



- Nuevas muestras y cancelaciones UI preparadas (28/10): LAB solicita reemplazo
  de muestra no apta para analiticas vigentes seleccionadas, sin cambiar tipo ni
  agregar analiticas. Medico confirmado cancela/restituye con motivo; requiere
  revisar informe vigente y no admite cancelar trabajo ya completado. Tras el
  alta, restituir pendientes exige plan vigente. Muestras/informes conservados.
- Historia transversal: muestra anterior/nueva, analitica, motivo, autor y fecha
  RD 12h en episodio/bandeja. Proyeccion agrega linaje y necesidad de plan sin
  secretos. Borradores, version e idempotencia compartidos. Consultar conflicto
  de bandeja preserva campos y descarta respuestas tras navegar u otra escritura.
- Validacion actual: 49/49 backend (297,29 s); 127/127 frontend afectadas en 16
  archivos (26,38 s); lint y build finales aprobados. No son suites completas
  repetidas. Comprobaciones y correcciones en LOCAL_VALIDATION.md.
- Siguiente: compatibilidad de episodios mixtos, seguimiento/alta en UI e
  integracion de arranque antes de activar. Nuevas rutas sin montar en main,
  base demo sin migrar, interfaz no operada; sin commit/push o CI nueva.


- Creacion de ordenes estructuradas preparada (28/10): medico en episodio activo
  con laboratorio habilitado, hasta 30 analiticas y 30 muestras, vinculos muchos
  a muchos y descripcion para Otro. Validacion de relaciones, motivo, version
  clinica y clave; sin registrar hechos de muestra ni resultados implicitamente.
  Filas agregables/eliminables con claves estables; borradores por episodio/cuenta,
  version original y recuperacion sin envio. Confirmacion compara la definicion
  completa para conservar ediciones posteriores. Conflictos de reintento consultan
  estado actual sin cambiar de episodio tras abandonar la pantalla.
- Validacion vigente de ordenes: 17 backend seleccionadas (60,12 s), frontend
  afectado 123/123 (28,62 s); lint aprobado. Compilacion detecto fixture incompleto,
  corregido con datos tipados; archivo 15/15 (4,29 s) y build final aprobados.
  No se repiten suites intactas ni se presenta esta regresion como suite completa.
- Siguiente: UI de repeticiones/cancelaciones, compatibilidad mixta y activacion
  controlada. Nuevas rutas sin montar en main, base demo sin migrar, sin prueba
  directa de app ni commit/push. Legado conserva su formulario anterior; modo
  estructurado separa la orden LAB de otras tareas.


- Resultados por analitica preparados (28/10): publicacion LAB con confirmacion
  de muestras recibidas/aptas, correccion y anulacion con motivo, versiones
  anteriores consultables y revision de la version exacta por medico confirmado.
  Formularios en episodio y bandeja; contexto/custodia vigente, version propia,
  borradores y reintentos compartidos. Cambiar fuentes exige nueva seleccion.
  Confirmacion libera la operacion antes de refrescar la bandeja; otras ediciones
  siguen protegidas. Labels LAB legibles en linea de tiempo y envios inciertos.
- Validacion de este bloque: 13/13 backend (76,56 s), 75/75 frontend afectadas
  (17,28 s) y 11/11 consumidores compartidos (11,51 s); lint completo y build
  aprobados. Se corrigieron dos fallos encontrados: seleccion de fuentes que
  cambiaba implicitamente y consulta omitida durante confirmacion. No son suites
  completas repetidas. Detalle en LOCAL_VALIDATION.md.
- Pendiente tras resultados: ingreso de ordenes ya preparado arriba; faltan
  repeticiones/cancelaciones, compatibilidad mixta y activacion. Sin migrar ni montar
  las rutas nuevas en main. Sin prueba directa de app, commit o push.


- Formularios de muestras preparados (28/10/2026): obtencion/entrega NURSE/LAB,
  recepcion/aptitud solo LAB, en episodio y bandeja. Contexto/ciclo/scope y version
  por muestra; hechos previos o falta de version bloqueados con explicacion.
  Actor real elegido explicitamente por nombre, fecha declarada ahora o exacta
  RD 12h. Catalogo solo NURSE/LAB activos; no cambia permisos de bandeja.
- Borradores por pestana/API/cuenta/rol y accion, 30 min sin renovar al leer,
  campos permitidos y sin tokens. Otra cuenta/rol o logout limpia; fallos se
  notifican. Reabrir conserva baseline, exige revisar version nueva, no reenvia.
  Doble envio bloqueado y reintento incierto usa misma clave/cuerpo. Solo limpia
  tras confirmacion coincidente; conserva texto posterior. Respuestas tardias
  no actualizan otro episodio ni una pantalla abandonada.
- Validacion actual: backend afectado 36/36 (142,38 s). Frontend de 20 archivos:
  154/155, un timeout de la segunda prueba antigua de nota larga; se homogeneiza
  pegado, agrega comprobacion de valor y conserva resto de aserciones/tiempos.
  Archivo ajustado 25/25 (13,77 s). Ultima correccion de respuestas tardias:
  siete archivos afectados 60/60 (15,27 s). Lint completo previo y lint de archivos
  afectados final aprobados; build final aprobado. No se repiten partes intactas
  ni se presenta aquella ejecucion parcial como suite completa aprobada.
  Incluye 32 nuevas pruebas UI y una de catalogo backend. [Detalle](LOCAL_VALIDATION.md).
- Integracion previa: bandeja por trabajo real y revision separada, alta comun
  con custodia/plan, guardas de tareas, esquema v2/respaldos preparados.
  Bases previas: 21 backend/55 UI, 109 de alta y 486 backend completo.
- Siguiente: publicacion/correccion/anulacion y revision por analitica, ingreso
  de ordenes, arranque y compatibilidad de episodios mixtos. Nuevas rutas LAB
  aun sin montar en main; original sin tablas LAB, sin migracion implicita.
  No activar/migrar demo hasta completar integracion y coordinar prueba manual.
  Sin interfaz operada, commits/push o CI nueva. Demo no iniciado por el agente.
  [Alcance](LABORATORY_TRACKING_PLAN.md), [modelo](LABORATORY_DATA_MODEL.md).

- Reevaluaciones individuales publicadas en `69f9d15`; CI
  [40438711911](https://github.com/ElisaldoVegaRosa/patient-flow-tracker_MedicControPlus/actions/runs/40438711911)
  aprobada: backend, frontend completo, lint y build. Main limpia y sincronizada
  al cerrar la publicacion. Prueba manual completada.
  Medico programa hora exacta o dentro de X minutos, con vista previa fija,
  acciones independientes MEDICAL/NURSING vinculadas y auditoria. Solo completa
  el responsable confirmado por disciplina; el relevo debe aceptarse primero.
  Alta bloqueada hasta realizar o cancelar con motivo todos los pendientes.
  Avisos por hora individual en episodio y colas; sin intervalos clinicos nuevos
  ni aplicacion de la regla generica de tarea >60 minutos a estas acciones.
  Validacion backend completa 298/298 (598,26 s). Frontend completo inicial
  595/600: cinco fallos de avisos corregidos por causa comun y 82/82 afectadas
  aprobadas. Ajustes visuales posteriores: 17 pruebas de formularios y 5 de
  bloqueo de alta aprobadas, con lint/build finales correctos. Sin repetir las
  suites no afectadas ni presentar el resultado inicial como suite aprobada.
  Migracion aditiva aplicada tras ensayo aislado doble y respaldo verificado:
  backups/clinical-20261027T005526Z-0a8ddc59.sqlite3. Al arrancar se conservaron
  las 22 tablas anteriores, 21 pacientes/22 episodios, integridad y referencias.
  Usuario confirma en EP-22: dos pendientes con misma hora, realizacion medica
  independiente, reprogramacion solo de enfermeria, realizacion por
  enfermeria.observacion, alta bloqueada/habilitada segun pendientes, nueva
  accion cancelada con motivo e historial de autores/fechas. Tambien confirma
  distribucion de fecha/hora exacta sin solapamiento y boton deshabilitado gris
  sin hover. Edge mostraba interfaz anterior: recarga completa recupero la
  seccion y etiquetas actuales. EP-22 queda ACTIVE, dos acciones realizadas
  y una cancelada. No se opero automaticamente la interfaz.
  Publicacion y CI verificadas en el commit/run indicados arriba. Siguiente
  bloque propuesto: seguimiento de laboratorio; concretar toma/recepcion de
  muestras antes de implementar nuevos estados.
  [Alcance y resultados](REEVALUATIONS.md).

- Historial de planificacion, horarios y extension publicados en `0791385`;
  CI [40424912604](https://github.com/ElisaldoVegaRosa/patient-flow-tracker_MedicControPlus/actions/runs/40424912604)
  aprobada: backend, frontend, lint y build. Main limpia y sincronizada al
  cerrar la publicacion. Prueba manual confirmada. Alcance publicado: Linea
  de tiempo continua dentro de una seccion plegable, con eventos de todas las
  cuentas visibles para coordinacion en los ultimos siete dias (168 horas),
  hasta 50 recientes y enlace a registros completos con filtros y paginacion.
  Acciones comprensibles, tabla de campos modificados y sin JSON en pantalla.
  Fechas y entrada de horarios en 12 horas con AM/PM explicito, zona dominicana.
  Mantiene permisos: coordinacion consulta auditoria general; Mi turno sigue
  privado. No hay migracion ni cambios en registros clinicos o de auditoria.
  Dirigidas: 13 backend y 20 frontend, luego 6 de navegacion/respuestas tardias.
  Validacion actual completa: backend 289/289 (556,36 s), frontend 594/594
  en 61 archivos (283,88 s), lint y build aprobados. Backend usa un temporal
  nuevo dentro del repo para evitar el bloqueo previo de .tmp/pytest.
  Prueba guiada confirmada por el usuario: lectura continua y horas, acceso
  a registros completos, filtro de tipo/limpieza y campos AM/PM de inicio/fin.
  No se crearon turnos para esta comprobacion visual. Limite de siete dias,
  paginacion y permisos cuentan con cobertura automatica.
  Publicacion y resultado remoto verificados en el commit/CI indicados arriba.

- Turno vencido y extension: implementacion local con validacion completa
  aprobada y prueba guiada completada por el usuario (contador negativo,
  extension hasta 25/10/2026 20:00 y auditoria EXTEND revision 2 a 3). Un contador visible en coordinacion y Mi turno
  sigue en negativo al superar la hora programada y avisa sin bloquear tareas
  ni asignaciones. El coordinador confirmado puede ampliar la hora de fin de
  un turno ACTIVE con motivo, version y auditoria; se rechazan solapamientos
  con otras planificaciones del personal. Pruebas dirigidas: 2 backend y 10
  frontend aprobadas. Suite backend 287/287 antes de refinar el control de
  solapamiento de participaciones finalizadas; 2/2 afectadas despues.
  Frontend 585/585, lint y build aprobados. El script validate.ps1 encontro acceso denegado en su
  carpeta temporal anterior; se usó otra dentro del repo para la suite backend.
  Prueba visual posterior completada; publicacion autorizada junto con el
  historial de planificacion y los horarios AM/PM descritos arriba.

- Colas, responsables y relevo aceptado publicados en `2accbe0`; CI
  [39894081075](https://github.com/ElisaldoVegaRosa/patient-flow-tracker_MedicControPlus/actions/runs/39894081075)
  aprobada (backend, frontend, lint y build). `main` y `origin/main`
  sincronizados con arbol limpio al comprobar la publicacion. Prueba guiada de
  EP-22 completada hasta relevo e inicio de enfermeria de Observacion; historial
  e integridad comprobados. La politica de fin de turno se recoge arriba.

- Personal/areas/turnos publicados en `1dff835`; CI
  [39532858950](https://github.com/ElisaldoVegaRosa/patient-flow-tracker_MedicControPlus/actions/runs/39532858950)
  aprobada: backend, frontend, lint y build. Main limpia y sincronizada al
  comprobar publicacion; suites locales 270 backend/568 frontend conservadas.
  Prueba manual completa del recorrido y retirada de permiso confirmada abajo.
  Alcance autorizado con "Si, cont", implementado y validado localmente:
  [colas y asignacion asistida](PATIENT_QUEUES_ASSIGNMENT_PLAN.md).
  assigned_to conserva texto libre previo; nuevas relaciones separan medico y
  enfermeria por cuenta, sugerencia/confirmacion/inicio y relevo trazable.
  Usuario confirma enfermeria
  de Observacion con relevo aceptado, manteniendo al anterior hasta aceptar;
  medico normalmente se conserva. Criterio autorizado: prioridad/espera del
  paciente; candidatos elegibles por area;
  menos P1/P2 asignados, luego pendientes propios, total de episodios y rotacion
  en empates. LAB visible como dependencia, sin contar como tarea propia.
  Implementacion aditiva con cuatro tablas care_*, sin inferir cuentas del texto
  previo. Dirigidas ampliadas: 25 backend (10 colas + 15 respaldo), 18 frontend
  iniciales y 8 del archivo de colas tras caso adicional de respuestas tardias.
  Suite completa backend 284/284 (660,57 s), frontend 577/577 en 58 archivos
  (517,00 s). Refuerzo posterior: version incluye historial clinico no QR para
  impedir confirmar desde pantalla anterior a cierre/reapertura o prioridad
  que cambia y vuelve al valor anterior; alertas abiertas visibles como contexto.
  Diez casos de colas revalidados; nuevo caso y rutas afectadas 44/44 (111,23 s),
  cobertura acumulada backend 285 casos. Frontend afectado 8/8, lint/build
  finales aprobados. Sin repetir suites completas despues del ajuste acotado.
  Ensayo de migracion en copia, dos arranques: 18 tablas previas preservadas,
  20 pacientes/21 episodios, integridad/referencias correctas, 15 episodios con
  triaje y 30 espacios vacios; sin inferir area ni responsables. [Guia](PATIENT_QUEUES_ASSIGNMENT.md).
  Respaldo previo verificado:
  backups/clinical-20261021T231944Z-5c81937e.sqlite3 (20 pacientes/21 episodios).
  Usuario autoriza prueba guiada con "Si, cont": demo iniciado y migracion
  aplicada. Verificacion de solo lectura tras arranque conserva todas las
  filas/columnas de 18 tablas previas, 20 pacientes/21 episodios e integridad y
  referencias correctas. Quince episodios con triaje y 30 espacios vacios,
  ningun responsable/area inferido ni cambios de oficio. Prueba guiada en curso:
  usuario confirma las dos cuentas personales de enfermeria, coordinacion
  concedida y tres participaciones planificadas (medico/Consulta,
  enfermeria/Consulta y enfermeria/Observacion). Turno Demo Asignacion 02
  creado e iniciado, confirmado por historial shift #2 ACTIVE.
  Usuario pide reducir saturacion visual: paneles de areas, creacion de turno,
  turnos, profesionales, pacientes, disciplinas e historial plegados por defecto;
  encabezados conservan identificacion/estado y cerrar conserva formularios.
  Ajuste visual: 16 casos frontend afectados aprobados (6 personal, 9 colas,
  1 navegacion); lint/build aprobados. Sin repetir backend por este ajuste.
  Prueba guiada: tres disponibilidades confirmadas; EP-22 ficticio activo con
  triaje, area Consulta, medico.demo1 y enfermeria.consulta asignados. Aun no
  se ha confirmado el inicio del responsable. Una ventana de enfermeria vio
  datos anteriores, dejo un formulario de asignacion con campos y luego cargo
  la asignacion ya hecha por otra sesion. Ese borrador conservado en formulario
  ahora deshabilitado provocaba aviso generico al salir. Correccion local:
  identificar el formulario en la parte superior y ofrecer descarte explicito
  de solo sus campos fuera del bloque deshabilitado; no altera asignaciones.
  Reproduccion y rutas afectadas 18/18 frontend, lint/build aprobados;
  suite frontend completa 581/581 en 58 archivos aprobada. Backend sin cambios en este ajuste.
  Prueba manual reanudada tras caducar sesiones: servidor propio responde.
  EP-22 paso de Consulta a Observacion; medico.demo1 permanecio responsable;
  enfermeria.consulta siguio responsable hasta la aceptacion expresa del relevo
  por enfermeria.observacion. Ambos profesionales confirmaron su inicio propio.
  Lectura SQLite: responsable enfermeria.observacion sin relevo pendiente,
  inicio actual nuevo y primer inicio de enfermeria anterior conservado;
  cambios AREA/ASSIGN/START/PROPOSE/ACCEPT/START auditados. Integridad ok,
  cero referencias huerfanas. Usuario confirma en UI el historial
  PROPOSE/ACCEPT/START de enfermeria de Observacion. Usuario confirma en UI
  aviso de borrador, descarte solo de sus campos y desaparicion del aviso sin
  enviar operacion. Caso especifico de formulario deshabilitado cubierto por
  prueba automatizada; la ventana original expiro y no se repitio ese envio.
  Limite observado: turno #2 programado hasta 22/10 05:00 sigue ACTIVE
  despues de su horario, ya que el estado se cierra manualmente; las
  disponibilidades continuan figurando vigentes. Revisar politica de fin de
  turno antes de pruebas de campo.
  Bloque publicado en `2accbe0`; CI 39894081075 aprobada. Cambios nuevos
  requieren autorizacion de commit/push.

- Areas, turnos y coordinacion autorizados e implementados localmente sobre
  b2265c2; validacion completa aprobada. [Guia](STAFF_AREAS_SHIFTS.md).
  Administrador concede/retira permiso sin acceso a planificacion; coordinacion
  prepara areas/turnos, responsable explicito confirma disponibilidad y cierre,
  consulta propia para otros perfiles. Versiones, recibos y auditoria separados
  de episodios; sin colas ni reparto automatico de pacientes.
  Dirigidas: 25 backend de personal/cuentas (7 + 18 tras corregir expectativa
  nueva), 11 respaldo, 15 frontend de personal/cuentas/navegacion aprobadas.
  Suite completa backend 270/270 (541,14 s; una advertencia de dependencia
  ya conocida); frontend 568/568 en 56 archivos (431,01 s), lint y build
  aprobados. Un ajuste de tipo en el fixture nuevo resolvio el error inicial
  de build; el build posterior paso sin cambios de comportamiento.
  Migracion ensayada dos veces sobre respaldo restaurado: 14 tablas anteriores
  intactas, 20 pacientes/21 episodios, integridad y referencias correctas.
  Cuatro areas nuevas, cero turnos/participaciones/permisos automaticos.
  Usuario autorizo prueba manual con "Si, cont": demo iniciado y migracion
  aplicada. Comprobacion posterior conserva todas las filas/columnas previas
  de 14 tablas, 20 pacientes/21 episodios; integridad y referencias correctas.
  Al arrancar: cuatro areas, cero turnos/participaciones/cambios y ningun permiso concedido.
  Respaldo previo verificado:
  backups/clinical-20261020T030721Z-a0a848c2.sqlite3.
  Usuario confirma GRANT_COORDINATION de cuenta #8 por admin.demo (revision
  3 a 4), acceso a Personal y turnos y cuatro areas. Turno #1, Turno Demo
  Coordinacion 01, cerrado; participacion #1 de medico.demo1 en Consulta
  finalizada. Recorrido confirmado: PLAN, ACTIVE, AVAILABLE, UNAVAILABLE,
  FINISHED, CLOSED, con autor, motivo y valores anteriores/nuevos en auditoria.
  Usuario confirma REVOKE_COORDINATION, invalidacion de sesion anterior,
  nuevo acceso con Mi turno y consulta propia finalizada sin controles de
  planificacion. Verificacion posterior de solo lectura: cuenta activa sin
  permiso, turno #1 CLOSED, participacion #1 FINISHED; nueve tablas clinicas
  identicas al respaldo previo, 20 pacientes/21 episodios e integridad y
  referencias correctas. Prueba guiada del recorrido completada. Conflicto
  entre sesiones cubierto automaticamente, aun sin prueba manual especifica.
  Usuario autoriza crear commit, publicar en origin/main y comprobar CI con
  "Si, cont". Publicacion en preparacion al redactar este registro; consultar
  Git y la CI del SHA publicado al retomar, sin repetir validaciones locales.
  Siguiente decision funcional: alcance de colas por profesional y sugerencias
  de asignacion. Demo sigue iniciado.

- Cuentas personales publicadas en `b2265c2`; CI [39360417857](https://github.com/ElisaldoVegaRosa/patient-flow-tracker_MedicControPlus/actions/runs/39360417857)
  aprobada: backend, frontend, lint y build. Implementadas sobre ce16ed8: administrador
  separado ACCOUNT_ADMIN sin acceso clinico, alta local interactiva,
  crear/activar/desactivar/restablecer con auditoria, versiones, recibos y
  revocacion de sesiones. [Guia y limites](PERSONAL_ACCOUNTS.md).
  Cobertura backend 252 casos (19 conservados + 233 afectados/pendientes,
  384,52 s); frontend 560/560 en 54 archivos (361,50 s), lint y build aprobados.
  Dirigidas iniciales 31 backend/45 frontend; 21 dirigidas posteriores
  (5 nuevas de CLI + 16 cuentas) tras mejorar mensajes del alta inicial.
  Migracion ensayada en copia, preservando todas las filas; base activa
  migrada durante prueba autorizada. admin.demo activo, una sola alta
  BOOTSTRAP auditada; integridad/referencias correctas y 20 pacientes/21
  episodios conservados al comprobar alta. Respaldo previo:
  backups/clinical-20261020T021408Z-afc4d296.sqlite3.
  Usuario confirma prueba manual: interfaz administrativa separada, alta de
  medico.demo1 con auditoria, acceso medico sin gestion de cuentas;
  desactivacion revoca su sesion, reactivacion no revive tokens anteriores y
  permite nuevo acceso; restablecimiento revoca sesion, rechaza clave anterior
  y acepta la nueva. Chrome medico / Edge administrador. Demo iniciado.
  Main limpia y sincronizada al verificar publicacion. Siguiente alcance:
  [areas, turnos y coordinacion](STAFF_AREAS_SHIFTS_PLAN.md). Usuario eligio
  coordinacion para organizar personal; administrador solo concede/retira
  ese permiso. Implementacion local en validacion descrita arriba; sin reparto
  automatico de pacientes.

- Vista imprimible de pulsera publicada en `ce16ed8`; CI [39354682995](https://github.com/ElisaldoVegaRosa/patient-flow-tracker_MedicControPlus/actions/runs/39354682995)
  aprobada: backend, frontend, lint y build. Implementada sobre e04be5f, autorizada
  con prueba PDF sin impresora. Enfermeria/supervisor, episodio activo y triaje
  persistido; consulta identidad vigente al preparar e imprimir, mismo QR y
  aviso provisional. Sin registrar entrega ni mutar datos. [Guia y limites](WRISTBAND_PDF_DEMO.md).
  37 pruebas dirigidas aprobadas; suite frontend 553/553 en 53 archivos
  aprobada (287,32 s). 18 casos del componente tras ajuste final, lint sin
  advertencias y build aprobados.
  Usuario confirma vista previa correcta de EP-21 y aporta captura del PDF
  guardado y abierto: una pagina, datos legibles, QR completo y sin botones
  ni historia. Quedo encabezado del navegador (fecha/frontend); se indico
  desactivarlo. Usuario confirma lectura del QR desde ese PDF en Android:
  tras Identificar paciente abre Paciente Identidad Demo 21 / EP-21.
  ADB reconnect y reverse de 5173/8000 restablecidos; sin exponer a LAN.
  Impresion fisica pendiente por falta de equipo.
  Agente no opero la app. Publicacion comprobada con main limpia y sincronizada.
  Siguiente bloque propuesto: [cuentas personales](PERSONAL_ACCOUNTS_PLAN.md).
  Usuario eligio administrador separado con permiso propio, sin facultades
  clinicas por inferencia. Implementacion local y validacion en el bloque inicial.

- Identidad provisional publicada en `e04be5f`; CI [39349014853](https://github.com/ElisaldoVegaRosa/patient-flow-tracker_MedicControPlus/actions/runs/39349014853)
  aprobada: backend, frontend, lint y build. Implementada sobre 46a18b8:
  ingreso con datos desconocidos NULL, perfil archivo/ADMISSION, bandeja y
  confirmacion auditable conservando paciente/episodio/QR. Estados REGISTERED,
  PROVISIONAL y VERIFIED; no atribuye verificacion a datos anteriores.
  Reutiliza versiones, idempotencia, envios inciertos y borradores; sin fusion.
  [Alcance y limites](PROVISIONAL_IDENTITY.md). 33 pruebas backend y 67 frontend
  dirigidas aprobadas. Cobertura completa: 235 backend (118 + 117 pendientes),
  535 frontend (534 aprobadas en suite y fallo corregido, 11 casos afectados
  aprobados despues); lint y build aprobados. Respaldo local verificado
  y migracion aislada con 19 pacientes/20 episodios conservados. Usuario
  autorizo prueba manual guiada: demo iniciado, base activa migrada; integridad
  SQLite y referencias correctas, 19 pacientes/20 episodios conservados y
  archivo/ADMISSION disponible. Backend/frontend propios responden. Respaldo
  previo actualizado: backups/clinical-20261020T001127Z-b802453d.sqlite3,
  mismo SHA-256 que el ensayo. Usuario confirma prueba manual completa en
  EP-21: ingreso provisional sin datos inventados, identidad verificada por
  archivo, mismo episodio activo, auditoria con anterior/nuevo/fuente/motivo
  y autor; ya no aparece al actualizar pendientes. Main limpia y sincronizada
  al comprobar la publicacion. Siguiente propuesta: vista imprimible de pulsera
  para demo, sin afirmar entrega fisica ni compatibilidad con equipo pendiente.

- Lector QR publicado en `46a18b8`; CI [39195510597](https://github.com/ElisaldoVegaRosa/patient-flow-tracker_MedicControPlus/actions/runs/39195510597)
  aprobada en la publicacion: backend, frontend, lint y build. Activacion voluntaria,
  captura unica, confirmacion antes de consultar y entrada manual conservada.
  jsQR 1.4.0 decodifica localmente; cancela permisos tardios y libera recursos
  al salir/ocultar/cambiar sesion. Sin cambios backend ni red de campo.
  [Alcance y limites](QR_CAMERA_DEMO.md). 31 pruebas dirigidas iniciales y
  suite frontend final 521/521 en 50 archivos aprobadas (258,94 s), incluidos
  dos casos adicionales de cancelacion; lint, comprobacion dirigida tras
  ajuste de tipos en test y build aprobados. Usuario completo prueba fisica
  guiada en Redmi Note 11 / Android 13 / Chrome mediante ADB Wi-Fi y reverse
  de puertos: permiso, vista previa, cancelacion, captura unica con camara
  apagada y confirmacion explicita del mismo paciente/episodio activo.
  QR mostrado en pantalla de PC; tableta y pulsera impresa pendientes.
  Agente no opero la app. Retoma del 19 de octubre tras reinicio: Git limpio
  sobre 46a18b8 antes de actualizar estos documentos, sin diferencia con la
  referencia local origin/main; Status informa puertos 8000 y 5173 libres,
  sin respuesta HTTP. No se iniciaron servicios ni repitieron pruebas.
  Siguiente propuesta: identidad provisional y confirmacion auditable por
  admision/archivo, sin fusion; alcance en el plan del piloto.

- Demo de urgencias planificado para una tableta y piloto local de cinco hasta
  treinta: [alcance y decisiones](URGENCIAS_PILOT_PLAN.md). Complemento del
  expediente existente; laboratorio externo, fusion y expediente oficial
  requieren evaluacion separada.
- Subpaquete A publicado en `361d33c`; CI [39164657470](https://github.com/ElisaldoVegaRosa/patient-flow-tracker_MedicControPlus/actions/runs/39164657470)
  aprobada: backend, frontend, lint y build. Scripts/demo.ps1,
  demo_control.py, tareas VS Code Demo start/status/stop y [guia](DEMO_OPERATIONS.md).
  Solo loopback; identifica procesos por PID/creacion/ejecutable, no adopta
  servidores externos y conserva referencias ante errores. Start comprueba
  ambos puertos y revierte solo procesos creados en su intento. Stop fuerza
  terminacion del arbol propio: terminar/revisar guardados antes de usarlo.
  23 pruebas dirigidas aprobadas, con HTTP/procesos simulados y comprobaciones
  nativas de identidad/bloqueo Windows; suite backend 216/216 aprobada (439,95 s).
  Usuario completo prueba guiada: puerto ocupado rechazado sin adopcion,
  Start/Status propios y con respuesta, Stop, puertos libres, nuevo Start/Status
  y pantalla de acceso confirmada con captura. Servidores quedan iniciados
  segun ultima salida aportada. Sin pruebas clinicas adicionales.
  Usuario confirma que todavia no tiene tableta. Lector preparado en la
  entrega local posterior descrita arriba; prueba fisica pendiente.
  Identidad provisional e impresion siguen pendientes; no comprar equipos
  por inferencia.
  Inspeccion reviso el circuito completo a 84-168 h preliminares; detalle en
  el plan. Conservadas las modificaciones documentales previas.

- Buscador compartido validado sobre `ebc433b` y esta entrega en Centro de
  control, Historial, Supervisor y Laboratorio: palabras del nombre sin acentos
  ni distincion de mayusculas y EP exacto con o sin prefijo (20 o EP-20).
  Combina filtros, muestra coincidencias, limpia la consulta y conserva las
  metricas generales. Laboratorio oculta sin desmontar campos sin guardar;
  conserva resultados, correcciones y advertencias. Consulta local por pantalla,
  sin nuevas peticiones, persistencia de busqueda ni cambios de API o identidad.
  Validacion: 35 pruebas dirigidas y suite frontend 487/487 en 47 archivos
  aprobadas. Ajuste posterior del mensaje de Supervisor sin pacientes y un
  caso nuevo: 15/15 pruebas afectadas, lint y build aprobados; no se repitio
  la suite sin cambios. TEMP/TMP en `.tmp/vitest-search`.
  Backend sin cambios; conserva CI previa aprobada.
  Usuario confirmo prueba manual guiada como Supervisor: Historial con EP-20,
  Centro de control y filtros del Supervisor con EP-16, Laboratorio con EP-18
  y orden #15. Busquedas, ausencia de coincidencias, limpieza, metricas y
  conservacion de filtros comprobadas sin crear registros. Detalle en
  [LOCAL_DEMO_CHECK](LOCAL_DEMO_CHECK.md). Commit/publicacion autorizados el
  17 de octubre; resultado remoto en la [CI de main](https://github.com/ElisaldoVegaRosa/patient-flow-tracker_MedicControPlus/actions/workflows/ci.yml?query=branch%3Amain).
  Consultar antes de nuevas pruebas directas. Tras cerrar esta entrega,
  acordar otra necesidad concreta del demo.
- Prueba manual guiada de alertas completada por el usuario en EP-20:
  Enfermeria genero alerta critica por SpO2 ficticia de 90, reconocio y escalo;
  Medico resolvio; Supervisor confirmo tres transiciones y eventos con autores
  y fechas. Medico cerro EP-20 con nota de prueba. Resultado: Cerrado.
  Detalle en [LOCAL_DEMO_CHECK](LOCAL_DEMO_CHECK.md). Cierre publicado en
  `ebc433b`; CI [39076266889](https://github.com/ElisaldoVegaRosa/patient-flow-tracker_MedicControPlus/actions/runs/39076266889)
  aprobada: backend, frontend, lint y build.
- Lenguaje de interfaz en espanol publicado en `07050fc`; CI
  [39064241240](https://github.com/ElisaldoVegaRosa/patient-flow-tracker_MedicControPlus/actions/runs/39064241240)
  aprobada: backend, frontend, lint y build. Catalogo compartido para estados,
  roles, servicios, decisiones, severidad, eventos y correcciones, incluidos
  conflictos y borradores. Conserva API y notas originales. Validaciones previas:
  196 backend y 471 frontend en 45 archivos. Usuario confirmo consulta como
  Supervisor de cabecera, historial, eventos/correcciones de EP-18 y LAB #15.
- Respaldo publicado en `dcf2d7a`; CI
  [39062489007](https://github.com/ElisaldoVegaRosa/patient-flow-tracker_MedicControPlus/actions/runs/39062489007)
  aprobada: backend, frontend, lint y build. Copia consistente y restauracion
  aislada verificadas con 18 pacientes y 19 episodios. Copia adicional y SHA-256
  verificados en `D:\MedicControlPlus\backups`, unidad extraible en disco distinto
  del principal. La base activa no se sustituyo. Guias:
  [DEMO_DATABASE_BACKUP](DEMO_DATABASE_BACKUP.md) y
  [LOCAL_VALIDATION](LOCAL_VALIDATION.md).
- Bloque LAB y ciclo de vida publicado en
  `9a5bc84b3bcb12c6e63de7faeb6202ea255d09d3`; CI
  [39060204711](https://github.com/ElisaldoVegaRosa/patient-flow-tracker_MedicControPlus/actions/runs/39060204711)
  aprobada (backend, frontend, lint y build). Cierre documental posterior en
  `1b70ee0`, CI `39060586831` aprobada. Ambos en origin/main.

- Etapa 65 publicada y cerrada: recuperacion explicita de borradores tras recarga
  para los siete formularios, con aislamiento por API/usuario/rol, 30 minutos
  desde ultima edicion y descarte al guardar, descartar o cerrar sesion.
- Commit: `bb0220880f857d79f95e9ee7f5c1ec6e3ece18e0`.
  CI [39000263862](https://github.com/ElisaldoVegaRosa/patient-flow-tracker_MedicControPlus/actions/runs/39000263862)
  aprobada: backend, frontend, lint y build. Validacion local: 442 frontend en 41
  archivos, lint/build; backend sin cambios, 185 pruebas previas confirmadas en CI.
  Usuario confirmo recuperacion y descarte tras recarga del ingreso sin crearlo.
- Recibos revisados el 17 de octubre en modo solo lectura: 14 en base local,
  12 vencidos; busqueda indexada por usuario/clave. Archivo SQLite principal:
  114688 bytes en total. No hay evidencia local para priorizar un archivo ahora.
  Recomendacion: conservar recibos y reserva de claves; revisar retencion cuando
  volumen/mediciones o requisitos de operacion lo justifiquen. Detalle en
  [WRITE_OPERATIONS](WRITE_OPERATIONS.md). Sin cambios de API, datos ni esquema.
- Cierre documental y evaluacion de recibos publicados: `797678e375ad2d274cc031448bfa279d52b7d8d9`,
  CI `39035455474` aprobada. Git limpio al retomar sobre ese commit.
- Objetivo confirmado: demo en esta PC. Circuito directo en EP-17: ingreso,
  enfermeria/signos y evaluacion/orden confirmados. Laboratorio encontro un acceso
  que completaba LAB con texto generico desde el detalle; usuario lo pulso y la
  orden dejo de figurar pendiente. El usuario ya confirmo la prueba corregida de
  resultado escrito; Supervisor, alta e historial comprobados. Circuito manual
  de EP-17 completo dentro del alcance del demo local.
- Correccion LAB publicada en el bloque conjunto: Laboratorio abre la bandeja
  desde la tarea con Registrar resultado en laboratorio; Supervisor consulta;
  recepcion/enfermeria/medico reciben indicacion sin acceso de publicacion LAB.
  Handler generico excluye LAB. NURSING/MEDICAL conservan su comportamiento.
  Sin cambios de API, permisos servidor, datos ni orden ya completada.
- Validacion de la correccion sobre `797678e` y cambios locales: 55 casos
  dirigidos y 454 frontend en 41 archivos aprobados; lint y build aprobados.
  Comando de suite: npm.cmd run test --prefix frontend -- --maxWorkers=1.
  Backend sin cambios: conserva 185 pruebas y CI publicada.
  Integrada en el commit publicado del bloque conjunto.
- Prueba directa de la correccion LAB confirmada por el usuario.
- Bloque conjunto de ciclo de vida autorizado y publicado:
  consulta de ordenes LAB pendientes/completadas/todas y todas las tareas en
  episodio; historial de correcciones con original/motivo/autor/fecha; LAB
  corrige o anula resultados, medico rectifica/anula evaluaciones y notas de
  alta; medico o supervisor reabre altas; recepcion o supervisor anula ingresos
  sin actividad clinica. Anulacion logica, sin borrado fisico. CLOSED admite
  rectificaciones historicas sin reapertura implicita. Contratos nuevos exigen
  identificador de operacion e If-Match. Validacion final: backend 191/191;
  frontend 457/457 en 43 archivos; lint/build aprobados. Ajuste posterior de
  compatibilidad de versiones antiguas: 14 pruebas dirigidas aprobadas.
  Aviso de salida/recarga para correcciones sin guardar: 53 pruebas dirigidas,
  lint/build aprobados tras ese ajuste. Antes de publicar, suite frontend
  completa 457/457 en 43 archivos sobre el arbol actual: el primer intento
  fallo al cargar suites por ENOENT en temporales del sandbox; con TEMP/TMP
  en .tmp/vitest, una prueba dirigida y la suite completa aprobaron.
  Politica en
  [RECORD_LIFECYCLE_DESIGN](RECORD_LIFECYCLE_DESIGN.md).
  EP-17 no se altero desde herramientas; el usuario lo cerro manualmente.
  Consulta LAB y supervision comprobadas directamente. Las pruebas manuales
  guiadas del bloque se completaron en EP-18 y EP-19; detalle en
  [LOCAL_DEMO_CHECK](LOCAL_DEMO_CHECK.md). Publicado con CI aprobada.
  Despliegue productivo fuera del objetivo actual.
- Bandeja LAB comprobada directamente con el rol Laboratorio: el filtro
  Completadas devuelve las órdenes #13 y #14 de EP-17 y conserva ambos
  resultados. Se corrigió la presentación local para mostrar «Completadas y
  anuladas» justo bajo el filtro, sin bloques vacíos de pendientes delante.
  Suite frontend 457/457 en 43 archivos, lint y build aprobados después del
  ajuste. La consulta fue de solo lectura.
- Supervisor comprobado directamente en EP-17: ve triaje, signos, evaluación,
  las dos órdenes LAB completadas y sus eventos. En la bandeja Completadas
  consulta resultados sin controles de escritura. En esa inspección inicial,
  Médico tenía visible la nota y el botón de alta, y EP-17 seguía ACTIVE. El
  historial de otro episodio CLOSED se consultó sin cambios.
- El usuario repitió manualmente el alta de EP-17 y confirmó el encabezado
  CLOSED y el evento DISCHARGE con «Cierre ficticio del circuito local» en la
  línea de tiempo. La inspección anterior en modo lectura había encontrado
  ACTIVE, sin fecha, evento ni recibo de alta; no se reenviaron operaciones desde
  herramientas. El usuario confirmó después EP-17 en el listado histórico y
  ambas órdenes LAB visibles en su detalle cerrado.
- Prueba manual guiada de EP-18: evaluacion #117 corregida; orden LAB #15
  publicada, corregida, anulada, devuelta a PENDING y publicada de nuevo.
  Alta CLOSED, nota DISCHARGE #121 corregida en CLOSED, reapertura ACTIVE con
  evento auditable y cierre final CLOSED confirmados por el usuario.
- Prueba manual guiada de EP-19: ingreso sin actividad clinica anulado por
  recepcion; estado ANNULLED y evento ARRIVAL ANNULLED con motivo original
  y su presencia en Historial de episodios confirmados por el usuario.
  EP-17 permanece CLOSED, sin cambios de prueba.
- Preferencia del usuario: consultar antes de iniciar pruebas directas en la app.
  El usuario opero EP-18 y EP-19; el agente no ejecuto esas acciones.
  El bloque se publico con autorizacion expresa del usuario y CI aprobada.
- Forma de trabajo: un solo agente; no crear un revisor adicional.
- Servidores comprobados para esta prueba: frontend 5173 y API /health 8000,
  HTTP 200. Verificar al retomar; no asumir continuidad tras reinicio ni modificar datos demo.

Este bloque es la entrada al proyecto; el resto conserva antecedentes. Consultar
secciones concretas por necesidad y CHANGELOG solo para antecedentes relevantes.

## Historial y antecedentes (consulta por demanda)

Etapa 63 publicada y cerrada: separación de pendientes de laboratorio.
Validación frontend aprobada: 413/413 en 39 archivos, lint/build. Prueba directa aprobada. Commit `6c73956`; CI `38993035968` aprobada.

Etapa 62 publicada y cerrada: validación transversal de entradas; commit `99dac23`, CI `38328571734` aprobada.
Validación aprobada: 173 backend, 409 frontend, lint/build; prueba directa de ingreso aprobada.

### Etapa 61: presencia compartida por episodio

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

### Etapa 60: recuperación del registro local dañado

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

### Etapa 59: espera y cancelación comunes

- Implementación publicada: `099f4f3df5dd0600c2fd06a821612987a7b872e7`.
  CI inicial `38303379464` falló en siete pruebas por mensajes presentes tanto
  en el banner como en el panel. Consultas de pruebas ajustadas sin cambiar el
  producto: 99 pruebas dirigidas, lint/build aprobados. Corrección y cierre
  documental incluidos en la publicación autorizada. Corrección publicada:
  `15c13d955c7413ba4b5b867dcb8ac34b0760230e`; CI `38303904910` aprobada,
  con 143 pruebas backend (1 warning conocido), 363 frontend, lint y build.
  Etapa 59 cerrada dentro del alcance; cierre documental incluido.
- Alcance transversal autorizado e implementado localmente: un plazo de 30
  segundos cubre cabeceras y cuerpo de todas las solicitudes del cliente.
  Configurable con VITE_REQUEST_TIMEOUT_MS; valores inválidos usan 30000 ms.
- Vencimiento o cancelación durante una escritura mantiene clave, contenido en
  memoria y referencia; muestra resultado por confirmar, sin reenvío automático.
  Una señal ya cancelada no envía ni adquiere intención. El reintento explícito
  conserva contenido/clave/versiones y usa una señal de transporte nueva.
- Cambio de sesión interrumpe peticiones anteriores; respuestas tardías no
  consumen referencias ni afectan la sesión nueva. Cambios de token notificados
  por otra pestaña interrumpen la espera sin borrar el token nuevo.
- Logout conserva su petición de revocación al borrar la sesión local, con el
  mismo plazo y rechazo de respuestas antiguas; evita abortar su propio cierre.
- Libera bloqueos, permite continuar consultas de recibos y reanuda el sondeo
  después del plazo. Limpia temporizadores y listeners al terminar.
- Validación final: 362 pruebas frontend aprobadas en 35 archivos, incluidos
  21 casos nuevos; lint y build aprobados. Ejecución con un trabajador fuera del
  sandbox, sin ampliar tiempos: allí también pasaron las 77 pruebas de las suites
  afectadas por esperas locales. Comparaciones de reintento conservan cuerpo,
  cabeceras y clave, y ahora exigen una señal de transporte diferente.
- Backend, esquema y datos locales sin cambios: conserva las 143 pruebas y CI
  aprobadas de 58, sin repetirlas localmente. El usuario confirmó la consulta
  del recibo: operación confirmada sin otro registro, con actualización automática
  visible. En la repetición confirmó el aviso explícito de tiempo agotado y la
  consulta posterior del mismo intento sin crear otro registro;
  publicación autorizada y completada, con CI aprobada.
- Revisión de origen: [cobertura transversal 53–58](WRITE_FLOW_REVIEW.md).
- Ajuste posterior a la prueba directa: el panel mostraba texto genérico y
  ocultaba la causa registrada del fallo. Ahora muestra el mensaje del envío,
  incluido el tiempo agotado. Validación dirigida final: 12 pruebas aprobadas,
  con un caso nuevo de visibilidad; 363 casos distintos verificados (última
  suite completa: 362 antes de este ajuste). Lint/build finales aprobados.
  Prueba directa del aviso de plazo confirmada por el usuario tras el ajuste.

### Etapa 58: revisión de envíos tras recarga o reinicio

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

### Etapa 57: actualización común entre sesiones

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

### Etapa 56: revisión común de resultados inciertos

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

### Etapa 55: protección contra conflictos entre sesiones

- Prueba directa entre dos sesiones confirmada satisfactoria por el usuario:
  conflicto visible, conservación de campos y revisión explícita sin guardar
  automáticamente. Confirmación manual; no es una nueva prueba automatizada.
- Etapa 55 cerrada dentro del alcance acordado.
- Alcance transversal implementado y publicado. Mantiene el acceso
  simultáneo y los registros nuevos independientes (evaluaciones, signos y órdenes).
- Versiones opacas por triaje, tarea y alerta; versión clínica para alta. Se
  calculan desde el estado persistido y su historial, sin migración ni columnas
  nuevas. Escanear/consultar no cambia la versión clínica.
- Nuevas escrituras de triaje, alta, tareas y alertas requieren `If-Match`:
  ausencia devuelve 428; versión desactualizada devuelve 409 estructurado.
  Se comprueba dentro de `BEGIN IMMEDIATE`, con rollback de efectos y recibos.
- Un recibo confirmado de 53 se reconoce antes de comprobar la versión; no
  repite efectos aunque el episodio haya cambiado después. Permisos actuales
  continúan siendo obligatorios.
- Interfaz común: conserva campos, bloquea el reenvío del recurso en conflicto,
  consulta datos actuales y exige revisión explícita. Revisar no escribe;
  guardar requiere otra acción. Episodio cerrado/tarea completada/alerta resuelta
  no admiten continuar por este flujo.
- Recuperación de 54 conserva la versión original del borrador; no la renueva
  automáticamente al reautenticar. El cliente distingue intención y versión,
  reutiliza ambas ante respuesta perdida y protege respuestas tardías.
- Validación: 140 pruebas backend (ocho nuevas, una advertencia existente),
  271 frontend (12 nuevas), lint y build aprobados. Backend con Python de
  `.venv` y `--basetemp .tmp/pytest-55-full`; frontend con `--maxWorkers=1`
  y temporales locales.
- Publicada en `bfa171b1a21f121fbd11cf322b7f767e991667b0`; CI `38268979298` aprobada. Política: [escrituras](WRITE_OPERATIONS.md).

### Etapa 54: recuperación común de formularios tras HTTP 401

- Alcance transversal implementado y publicado: ingreso, triaje,
  signos, evaluación, órdenes, resultado LAB y nota de alta.
- Un almacén de borradores y un hook compartidos reemplazan el flujo exclusivo
  de alta; captura común de campos, sin reenvío ni guardado automático.
- Memoria únicamente, oculta durante el login. Treinta minutos desde el primer
  401 pendiente; nuevas interrupciones antes de restaurar no renuevan el plazo.
- Misma identidad y rol. Consulta episodio ACTIVE antes de ofrecer y confirmar;
  laboratorio exige tarea LAB/PENDING y presencia actual en la bandeja.
- Limpieza por éxito confirmado, descarte, logout, salida del contexto y vencimiento.
  Conserva varios formularios; guardar uno no sobrescribe los demás. Respuestas
  tardías no reviven borradores descartados ni atraviesan un cambio de sesión.
- Recarga, cierre de pestaña y reinicio siguen fuera del alcance. No almacena
  campos clínicos en localStorage/sessionStorage ni en el servidor.
- Validación: 259 pruebas frontend (29 nuevas), lint y build aprobados. Pruebas
  con `--maxWorkers=1` y temporales locales. Backend sin cambios: se conserva la
  evidencia de 132 pruebas y CI aprobada de 53B, sin repetir esa validación.
- Publicada en `7e6c559b19043546a2e47269783d1f967e058b92`;
  CI `38257535035` aprobada: backend, frontend, lint y build.
- Prueba funcional directa de recuperación confirmada satisfactoria por el
  usuario. Confirmación manual del flujo solicitado; no sustituye la suite.
- Observación del usuario: dos sesiones pueden abrir y editar un mismo episodio.
  Siguiente propuesta: protección común contra cambios concurrentes (Etapa 55).

### Cierre de la Etapa 53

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

### Entrega 53B: escrituras atómicas e idempotencia compartida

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

### Entrega 53A: protección común de envíos pendientes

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

### Cierre de la Etapa 52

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

### Entrega 52A: errores junto a la alerta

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

### Cierre de la Etapa 51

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

### Entrega 51A: errores junto a la tarea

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

### Cierre de la Etapa 50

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

### Entrega 50A: bloqueo al completar tareas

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

### Cierre de la Etapa 49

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

### Entrega 49A: bloqueo de acciones por alerta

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

### Cierre de la Etapa 48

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

### Entrega 48A: mensajes de resultado en triaje y asignación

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

### Cierre de la Etapa 47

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

### Entrega 47A: bloqueo de envío de triaje y asignación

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

### Cierre de la Etapa 46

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

### Entrega 46A: mensajes de resultado en signos vitales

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

### Cierre de la Etapa 45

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

### Entrega 45A: bloqueo de envío de signos vitales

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

### Cierre de la Etapa 44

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

### Entrega 44A: errores junto al formulario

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

### Cierre de la Etapa 43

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

### Entrega 43A: confirmaciones de guardado médico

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

### Cierre de la Etapa 42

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

### Entrega 42A: aviso de orden clínica sin enviar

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

### Cierre de la Etapa 41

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

### Entrega 41A: aviso de evaluación médica sin guardar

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

### Cierre de la Etapa 40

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

### Entrega 40A: bloqueo de envíos médicos en curso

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

### Cierre de la Etapa 39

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

### Entrega 39A: conservar formularios ante envíos fallidos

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

### Cierre de la Etapa 38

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

### Entrega 38A: aviso de nota de alta sin enviar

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

### Cierre de la Etapa 37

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

### Entrega 37A: recuperación de nota de alta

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

### Etapa 36A: diseño de recuperación de nota de alta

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

### Revisión de cierre de Etapa 35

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

### Entrega 35B: rechazos en episodios cerrados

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

### Entrega 35A: matriz de permisos y tareas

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

### Entrega 34B: actualización de checkout y cierre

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

### Entrega 34A: actualización de setup-python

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

### Entrega 33K: composición final y revisión de cierre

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

### Entrega 33J: carga de datos demo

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

### Entrega 33I: evaluación de reglas temporales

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

### Entrega 33H: registro de episodios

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

### Entrega 33G: evaluación médica y alta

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

### Entrega 33F: triaje y signos vitales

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

### Entrega 33E: actualización de alertas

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

### Entrega 33D: tareas y laboratorio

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

### Entrega 33C: historial, detalle y escaneo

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

### Entrega 33B: router de paneles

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

### Entrega 33A: router de autenticación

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

Etapa 32 - Cerrada tras 32A–32C: hashes, validación de sesiones,
autorización por rol y lógica de login, logout y usuario actual separados.
Revisión basada en el código de `5278fd7`, 37 pruebas backend y CI
`37862024711` y `37862184127` aprobadas. No se repiten validaciones.
Rutas y dependencias FastAPI permanecen en `main.py` según el alcance.
Las referencias a Etapa 32 abierta en entregas anteriores son históricas.

Etapa 32C - Login, logout y consulta de usuario separados en `auth.py`.
Cerrada y publicada en `65e2b3cd21999971f1f96405ff282d085d7177e4`;
CI `37862024711` aprobada.
Rutas, modelos y dependencias FastAPI conservados en `main.py`.
La Etapa 32 continúa abierta.

Etapa 32B - Validación de sesiones y autorización por rol separadas en
`auth.py`; cerrada y publicada en `e754f09f4c6b4e9d7dbab21aedaef9323579f418`.
Dependencias FastAPI, conexión y fecha conservadas en `main.py`.
La Etapa 32 continúa abierta.

Etapa 32A - Hash y verificación extraídos a `security.py`; cerrada y publicada
en el commit `4c85e9c8e2abefdbc3b9e3adef9d98e8e22f8af9`.
Algoritmos, sal, iteraciones, comparación y formatos conservados; funciones
accesibles desde `main.py`. La Etapa 32 continúa abierta.

Etapa 31 - Cerrada tras 31A–31C: configuración, conexiones e inicialización
separadas, conservando endpoints, esquema, datos y arranque.
Revisión basada en el código de `138eb02` y validaciones aprobadas de 31C.
Las referencias a Etapa 31 abierta en entregas anteriores son históricas.

Etapa 31C - Inicialización SQLite extraída; cerrada y publicada en el commit
`1838e5716892106d30ea6b40000c9e8c5a551b24`.
SQL y carga inicial de usuarios en `database.py`; wrapper en `main.py`
conserva conexión, usuarios demo y funciones de hash y fecha. Arranque intacto.
La Etapa 31 continúa abierta.

Etapa 31B - Creación de conexiones SQLite extraída; cerrada y publicada
en el commit `376d59d85143371af407139f8ec459ced3e6dec5`.
`backend/app/database.py` recibe la ruta explícita y conserva `sqlite3.Row`
y claves foráneas. Wrapper en `main.py` mantiene `main.DATABASE_PATH`.
Inicialización, consultas y rutas conservadas; la Etapa 31 continúa abierta.

Etapa 31A - Configuración backend extraída; cerrada y publicada en el commit
`26a6567758c4ad324d642307e86524e6f760b5e9`.
`DATABASE_PATH`, `DEMO_USERS`, `PASSWORD_HASH_ITERATIONS` y
`SESSION_DURATION_HOURS` en `backend/app/config.py`, con valores conservados.
`main.DATABASE_PATH` sigue permitiendo SQLite temporal en pruebas.
La Etapa 31 continúa abierta.

Etapa 30 - Cerrada tras las entregas 30A–30I.
Cierre documental publicado en `9ed4dbfa4b23b2351f6eaa4958b0ca7eefca7f7d`;
CI `37726240159` aprobada.
Ocho páginas y `AppHeader` separados; `App.tsx` conserva composición,
sesión, navegación y datos. Cliente HTTP y tipos compartidos centralizados.
`EpisodePage` conserva su lógica propia según el alcance aprobado de 30G.

Etapa 30I - AppHeader extraído; cerrada y publicada en el commit
`a80d42c5394930579f43491ff47bfd57b11cc2f9`.
Botones, identidad, visibilidad por rol, textos y CSS conservados.
Navegación, sesión y API permanecen en `App.tsx`.
La Etapa 30 continúa abierta.

Etapa 30H - LoginPage extraído, incluida la vista de restauración;
cerrada y publicada en el commit `18841e97464e3aa38ab91a0b98d88a6661abb93f`.
Formulario, textos y CSS conservados.
Autenticación, restauración, token y errores permanecen en `App.tsx`.
La Etapa 30 continúa abierta.

Etapa 30G - EpisodePage movido a su propio archivo; cerrada y publicada
en el commit `7cf60c706131da9f9f0e9207639e609989010ec7`.
Props, estado local, API, permisos y formularios conservados dentro de
`EpisodePage`; sesión, navegación y episodio seleccionado siguen en `App.tsx`.
La Etapa 30 continúa abierta.

Etapa 30F - SupervisorPage extraído; cerrada y publicada en el commit
`d700a5aa0e7acb0a398eadc11b7a9efc54086ebf`.
Indicadores, filtros y acciones conservados; estado, API, permisos, errores
y navegación permanecen en `App.tsx`. La Etapa 30 continúa abierta.

Etapa 30E - LaboratoryPage extraído; cerrada y publicada en el commit
`e0cc198ff117d118aee39bc2a9afe46b658412cb`.
Bandeja, formulario y validación conservados; API, carga, errores, permisos
y navegación permanecen en `App.tsx`. La Etapa 30 continúa abierta.

Etapa 30D - DashboardPage extraído; cerrada y publicada en el commit
`3a4616125d3733168b60a8bafc1aacaf41b8b41d`.
Centro de control general conservado; API, carga, errores, permisos y navegación
permanecen en `App.tsx`. La Etapa 30 continúa abierta.

Etapa 30C - NewEpisodePage extraído; cerrada y publicada en el commit
`466cc5efc592106e576db305747593a3ec726df5`.
Formulario de llegada conservado; creación, errores, permisos y navegación
permanecen en `App.tsx`. La Etapa 30 continúa abierta.

Etapa 30B - ScanPage extraído; cerrada y publicada en el commit
`37864c1a4dfd027c0796bb7aaaee846451c70b40`.
El formulario conserva textos, campo obligatorio y estilos. La consulta API,
el estado, los errores y la navegación permanecen en `App.tsx`.

Etapa 30A - EpisodeHistoryPage extraído; cerrada y publicada en el commit
`a77970cfa653af7b72254573063f2d5445ed9ee3`.
La Etapa 30 continúa abierta. Estado, carga, errores, permisos, navegación y
llamadas API permanecen en `App.tsx`; el componente reutiliza `HistoryData`
y las clases CSS existentes sin cambios funcionales.

Etapa 29 - Nota de alta editable para médicos en episodios ACTIVE.
Cerrada y publicada en el commit
`f35770638a7482a363c38e253ba33c86e5abb28c`.



## Estado de validación

- Etapa 32C: 37 pruebas backend aprobadas, una advertencia.
- Etapa 32C: CI `37862024711` aprobada: backend, frontend, lint y build.
- Cuatro casos nuevos cubren credenciales rechazadas y sesiones independientes.
- Validación fuera del sandbox, temporal `.tmp/pytest-32c-final`.
- Primera ejecución detectó la exportación de `main.SESSION_DURATION_HOURS`
  requerida por una prueba existente; restaurada antes de validar de nuevo.
- Login y logout comparados con el original; lógica conservada.
- Diff revisado y `git diff --check` sin errores. Frontend sin cambios.

- Etapa 32B: 33 pruebas backend aprobadas, una advertencia observada.
- Etapa 32B: CI `37860358716` aprobada.
- Once casos nuevos cubren sesiones válidas, expiradas, revocadas, usuario
  inactivo, token desconocido/ausente y autorización de los cinco roles.
- Validación fuera del sandbox con `--basetemp .tmp/pytest-32b-verified`
  y diagnóstico de bloqueo activado por el antecedente de socketpair en TestClient.
- Lógica de sesión comparada con el original; diff revisado y
  `git diff --check` sin errores, incluidos los archivos nuevos.
- Sin cambios ni nueva validación frontend.

- Etapa 32A: 22 pruebas backend aprobadas, una advertencia observada.
- Etapa 32A: CI `37858667828` aprobada.
- Tres pruebas nuevas cubren SHA-256, formato y sal PBKDF2, verificación
  correcta/incorrecta, compatibilidad existente y acceso desde `main.py`.
- Validación fuera del sandbox con `--basetemp .tmp/pytest-32a-verified`
  y `-o faulthandler_timeout=60`; ejecución dentro del sandbox interrumpida
  tras diagnóstico de bloqueo en socketpair de asyncio al iniciar TestClient.
- Funciones comparadas con el original; diff revisado y
  `git diff --check` sin errores, incluidos los archivos nuevos.
- Sin nuevas validaciones frontend: sin cambios frontend.

- Cierre de Etapa 31: 19 pruebas backend aprobadas en 31C;
  CI `37857021915` y CI documental `37857173485` aprobadas.
- Cinco pruebas añadidas en 31A–31C cubren ruta SQLite, sustitución temporal,
  filas por nombre, claves foráneas, aislamiento y reinicialización persistente.
- Revisión de cierre documental: sin cambios de código ni nuevas pruebas.

- Etapa 31C: 19 pruebas backend aprobadas, una advertencia observada.
- Etapa 31C: CI `37857021915` aprobada.
- Prueba nueva de reinicialización: conserva esquema, usuarios, sesiones
  y episodios; verifica contraseñas demo persistidas.
- Validación fuera del sandbox con `--basetemp .tmp/pytest-31c-verified`
  y `-o faulthandler_timeout=60`. El temporal habitual falló por permisos;
  una ejecución en otro temporal dentro del sandbox dejó de avanzar y se interrumpió.
- El conteo de advertencias difiere de ejecuciones anteriores; no se atribuye
  al refactor. Sin cambios frontend ni nueva validación frontend.
- SQL y lógica comparados con el original; diff revisado y
  `git diff --check` sin errores, incluido el archivo nuevo.

- Etapa 31B: 18 pruebas backend aprobadas, con tres advertencias conocidas.
- Etapa 31B: CI `37727737285` aprobada.
- Dos pruebas nuevas comprueban filas por nombre, rechazo de referencias
  inexistentes y separación entre bases temporales.
- Se conserva la prueba de sustitución de `main.DATABASE_PATH`.
- Diff revisado y `git diff --check` sin errores, incluidos los archivos nuevos.
- Sin nuevas validaciones frontend: sin cambios frontend.

- Etapa 31A: 16 pruebas backend aprobadas, con tres advertencias conocidas.
- Etapa 31A: CI `37727047490` aprobada.
- Dos pruebas nuevas comprueban ruta por defecto y conexión a la ruta temporal
  sustituida en `main.DATABASE_PATH`, con claves foráneas activadas.
- Constantes, funciones y clases comparadas con el original; diff revisado y
  `git diff --check` sin errores, incluidos los archivos nuevos.
- Sin validaciones frontend nuevas: sin cambios frontend; se conserva la
  validación aprobada de 30I.

- Cierre de Etapa 30 basado en inspección estática y validaciones aprobadas
  de 30I: 46 pruebas frontend, lint y build; CI `37725349264` aprobada.
- Cierre documental de 30I publicado en `e5d7ec2`; CI `37725456535` aprobada.
- Esta revisión no ejecuta pruebas nuevas ni cambia código.

- Etapa 30I: 46 pruebas frontend, lint y build aprobados.
- Etapa 30I: CI `37725349264` aprobada.
- Cinco casos nuevos comprueban botones, identidad y callbacks por rol.
- Diff revisado y `git diff --check` sin errores, incluidos los archivos nuevos.
- Sin nuevas pruebas backend locales: extracción limitada al frontend.

- Etapa 30H: 41 pruebas frontend, lint y build aprobados.
- Etapa 30H: CI `37724737074` aprobada.
- Tres casos nuevos cubren ingreso correcto, restauración correcta y fallo
  de restauración; conservadas las pruebas de formulario y credenciales rechazadas.
- Diff revisado y `git diff --check` sin errores, incluidos los archivos nuevos.
- Sin nuevas pruebas backend locales: extracción limitada al frontend.

- Etapa 30G: 38 pruebas frontend, lint y build aprobados.
- Etapa 30G: CI `37724043270` aprobada.
- Conservadas las pruebas ACTIVE/CLOSED por rol, nota de alta, errores,
  doble envío y consulta posterior desde historial.
- Sin comportamiento nuevo ni pruebas nuevas: traslado del componente existente.
- Cuerpo y props comparados con el original; diff revisado y
  `git diff --check` sin errores, incluido el archivo nuevo.
- Sin nuevas pruebas backend locales: extracción limitada al frontend.

- Etapa 30F: 38 pruebas frontend, lint y build aprobados.
- Etapa 30F: CI `37723480808` aprobada. Diff revisado y
  `git diff --check` sin errores, incluidos los archivos nuevos.
- Seis casos nuevos cubren indicadores, filtros, apertura, actualización
  con reinicio del filtro y ausencia de acceso para los otros cuatro roles.
- Conservadas las pruebas de evaluación explícita de reglas y errores.
- Extracción limitada al frontend; sin nuevas pruebas backend locales.

- Etapa 30E: 32 pruebas frontend, lint y build aprobados.
- Etapa 30E: CI `37721355298` aprobada; pruebas backend, frontend, lint
  y build aprobados. Diff revisado y `git diff --check` sin errores,
  incluidos los archivos nuevos.
- Siete casos nuevos cubren actualización y acceso LAB/SUPERVISOR, ausencia
  de acceso para los otros tres roles, publicación y rechazo de la API.
- Sin nuevas pruebas backend: extracción limitada al frontend.

- Etapa 30D: 25 pruebas frontend, lint y build aprobados; diff revisado y
  `git diff --check` sin errores, incluidos los dos archivos nuevos.
- Pruebas ejecutadas fuera del sandbox tras un fallo de acceso a un temporal.
  Se corrigió una opción no admitida en la prueba nueva, sin modificar la UI.
- Etapa 30D: CI `37719496231` aprobada, según el resumen de continuidad.
- Sin pruebas backend locales nuevas: extracción limitada al frontend.

- Etapa 30C: 23 pruebas frontend, lint y build aprobados; diff revisado y
  `git diff --check` sin errores, incluido el componente nuevo.
- Etapa 30C: CI aprobada en la ejecución `37718612913`, con pruebas backend,
  frontend, lint y build aprobados.
- Sin pruebas backend nuevas: extracción limitada al frontend.

- Etapa 30B: 21 pruebas frontend, lint y build aprobados; diff revisado y
  `git diff --check` sin errores, incluido `ScanPage.tsx`.
- La prueba nueva se ajustó para comprobar el mensaje visible del aviso de
  error existente, sin cambiar la UI ni ampliar tiempos de espera.
- Sin pruebas backend locales nuevas: extracción limitada al frontend.
- Etapa 30B: CI aprobada en la ejecución `37717881092`, incluyendo pruebas
  backend, pruebas frontend, lint y build.

- Etapa 30A: 20 pruebas frontend aprobadas; lint y build aprobados.
  Pruebas y lint completados tras el reinicio del equipo; se conserva el build
  aprobado antes del reinicio, sin cambios posteriores de código.
- Etapa 30A: diff revisado y `git diff --check` sin errores, incluidos los
  archivos nuevos. Sin pruebas backend nuevas: entrega limitada al frontend.
- Etapa 30A: CI aprobada en la ejecución `37716248936`.

### Antecedentes de validación anteriores a 30A

- Backend: pruebas ampliadas con regresion de dashboard supervisor sin efectos
  secundarios.
- Backend: prueba de regresion para impedir completar tareas pendientes de
  episodios cerrados sin mutar tarea, episodio ni auditoria.
- Frontend: 18 pruebas aprobadas; cobertura de CLOSED/ACTIVE para los cinco roles, nota de alta
  obligatoria tras trim, envío, consulta posterior, errores y doble envío.
- Backend: prueba de flujo ampliada para comprobar la persistencia exacta de
  la nota en auditoría y consulta posterior, exclusivamente con SQLite temporal.
- Backend: 14 pruebas aprobadas, con tres advertencias conocidas.
- Suite frontend, lint y build aprobados; `scripts/validate.ps1` ejecutado una
  sola vez y aprobado para esta corrección.
- Validaciones anteriores vigentes: el cierre del hallazgo HTTP 401 como
  limitación aceptada es exclusivamente documental; no cambia código ni pruebas.
- ESLint: cero errores.
- Frontend: compilación aprobada.
- Advertencias backend: se mantienen únicamente las ya conocidas.
- Validación local: `scripts/validate.ps1`.
- GitHub Actions: CI aprobada en la ejecución `37244485263` para el commit
  de cierre de la Etapa 29; backend (14 pruebas), frontend (18 pruebas), lint
  y build aprobados.
- CI preparada ante la deprecación de Node 20 en GitHub Actions.
- Runner de CI fijado en `ubuntu-24.04` antes de la migración de
  `ubuntu-latest` a Ubuntu 26.
- Runtime de `actions/setup-node` modernizado mediante `actions/setup-node@v7`.
- Eliminación esperada de las advertencias internas `DEP0040` y `DEP0169` de
  `setup-node@v5`.
- Baseline Codex versionado con aprobacion bajo demanda, escritura limitada al
  workspace y red desactivada dentro del sandbox.
- Dependabot configurado para mantenimiento semanal y revisable de GitHub
  Actions en la rama `main`, con maximo de cinco PRs abiertos.

## Capacidades principales

- Recepción y creación de episodios.
- Pulsera y lectura QR.
- Triaje y signos vitales.
- Evaluación médica.
- Tareas de enfermería.
- Órdenes y resultados de laboratorio.
- Panel de supervisor.
- Finalizacion de tareas protegida por episodio activo.
- Dashboard supervisor de solo lectura.
- Motor de reglas temporales mediante accion explicita
  `POST /rules/evaluate`.
- Boton supervisor **Evaluar reglas temporales**.
- Datos de demostración.
- Historial de episodios cerrados.
- Detalle CLOSED con aviso accesible de solo lectura y sin controles de
  escritura; conserva vitales, alertas, tareas, resultados y auditoría.
- Permisos de episodios activos conservados; backend como última barrera
  contra mutaciones posteriores al cierre.
- Nota de alta editable, inicialmente vacía, solo para DOCTOR en ACTIVE.
  Envío bloqueado durante la solicitud. El borrador se conserva ante errores
  de red y rechazos de la API mientras la sesión siga vigente y la pantalla
  permanezca abierta.
  Persistencia y consulta por el evento DISCHARGE existente.
- Manejo de sesión expirada.
- Historial visual de alertas.
- Máquina de estados de alertas.
- Restauración y cierre de sesión.
- Cliente HTTP frontend separado.
- Tipos de dominio, API y datos clínicos separados.
- Validación local reproducible en Windows.
- Tareas de VS Code para validación, pruebas, lint, build y ejecución local.
- CI con acciones oficiales compatibles con runtime Node 24.
- CI con `actions/setup-node@v7`, Node.js 22, cache npm y Ubuntu 24.04.
- Baseline de seguridad Codex compartido en `.codex/config.toml`.
- Mantenimiento automatizado y revisable de acciones mediante Dependabot,
  limitado exclusivamente a `github-actions`.

## Sesiones

Descripción basada en inspección estática de `backend/app/main.py`.

- `POST /auth/login`: crea una sesión persistente en la tabla `sessions` de
  SQLite (`backend/clinical.db`) y devuelve el token al cliente. En la base
  de datos se almacena su hash SHA-256, no el token en texto plano.
- Las sesiones expiran a las ocho horas de su creación. La autenticación
  comprueba `expires_at`; si detecta expiración, registra `revoked_at` y
  devuelve HTTP 401.
- `GET /auth/me`: valida la sesión y devuelve el usuario y su rol. La
  autenticación requiere una sesión no revocada, no expirada y un usuario
  activo.
- `POST /auth/logout`: revoca la sesión utilizada por la petición mediante
  `revoked_at`.
- El inicio del backend inicializa las tablas si no existen y no elimina ni
  revoca las sesiones guardadas. Reiniciar conserva las sesiones si se mantiene
  la misma base SQLite; su validez sigue sujeta a expiración, revocación y
  estado activo del usuario.

## Alertas

Transiciones permitidas:

```text
ACTIVE → ACKNOWLEDGED
ACTIVE → ESCALATED
ACKNOWLEDGED → ESCALATED
ACKNOWLEDGED → RESOLVED
ESCALATED → RESOLVED
```

## Protocolo funcional de Etapa 28

- Evidencias 28A–28E conservadas: smoke; autenticación, sesión y logout;
  recepción y QR; triaje, vitales y alertas; evaluación médica, orden y
  resultado LAB; supervisor de consulta; resolución, alta e historial.
- QA EP-15 cerrado con prioridad P2, tres alertas resueltas, una evaluación,
  una tarea LAB completada y 17 eventos. Seis intentos posteriores al cierre
  rechazados con HTTP 409 sin mutación, según la evidencia previa de 28E.
- Cierre del defecto visual mediante TDD y consulta desde historial usando
  `.tmp/stage28-evidence/clinical.after-phase28E.db` en Chrome temporal.
- Evidencia: `.tmp/stage28-evidence/e28-closed-readonly-fixed.png` muestra
  aviso, vitales históricos, alertas resueltas y timeline con resultado LAB,
  sin formulario de vitales ni acciones de escritura.
- La comprobación DOM pasó; el control de red posterior a la captura dio un
  falso positivo al clasificar OPTIONS como escritura. El log confirmó solo
  consultas y login/logout. No se repitió el flujo clínico.
- Perfil temporal eliminado y servidores cerrados por PIDs exactos. Puertos
  8000, 5173 y 9444 libres. DB restaurada desde `clinical.before-stage28.db`:
  SHA-256 `4EE9CF8ADE09D813715B750444DA8870E6E2CDB6FF6935FEC428C0A1F0756049`.
- Limitación detectada en Etapa 28: nota de alta fija en UI. Resuelta en
  Etapa 29 mediante el campo editable; las evidencias 28A–28E se conservan.

## Experiencia de desarrollo

- `scripts/validate.ps1` refleja la validación de CI desde Windows.
- Pytest usa `.tmp/pytest` como base temporal local controlada.
- Las tareas de VS Code usan rutas relativas al workspace.
- Estas mejoras no cambian el comportamiento clínico de la aplicación.
- El baseline Codex no cambia el comportamiento funcional de la aplicacion; solo
  fija permisos locales esperados para sesiones futuras.
- `GET /supervisor/dashboard` no debe crear alertas ni eventos.
- `POST /rules/evaluate` conserva la idempotencia de alertas temporales.
- `complete_task` rechaza tareas de episodios cerrados con `409 El episodio
  está cerrado`, sin modificar resultado ni registrar `TASK_COMPLETED`.
- La correccion de `complete_task` queda separada del dashboard supervisor y de
  las reglas temporales explicitas.

## Próximo paso recomendado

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

37A permite recuperar la nota de alta tras HTTP 401 según identidad, plazo
y estado del episodio. 38A avisa antes de abandonar una nota sin enviar;
confirmar la salida, recargar o cerrar la pestaña siguen perdiendo el texto.
41A y 42A avisan antes de perder una evaluación u orden clínica sin guardar.
Su recuperación tras HTTP 401 y la de otros formularios siguen fuera del alcance.
No se almacenan notas clínicas en localStorage/sessionStorage ni en el backend.

La implementación de 37A está publicada y su CI aprobada.
El contrato backend no cambia: la exigencia de nota no vacía se aplica en
esta UI y el alta requiere una nueva acción explícita del médico.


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
