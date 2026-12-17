# A.6.4 · Laberinto y orientación del Archivo · Evidencias

**Fecha:** 17 de diciembre de 2026. **Estado:** implementado, verificado en Chrome, **aprobado por el usuario y cerrado** el 17 de diciembre de 2026, sin ajustes, incluida la ampliación de `allowedMonkIds` solo para `monje_prueba_a62`. La implementación y estas evidencias están en el commit `125375d`. El arte de Archivo, atriles, pavimento y soles sigue siendo provisional de infraestructura; la producción artística definitiva corresponde a A.6.5.

## Qué mirar primero

- `09-calle-norte-1366.png`, `10-calle-giro-mediodia-1366.png` y `13-archivo-atril-del-sur-1366.png`: la calle cálida y los soles de paso en tres momentos del recorrido, con la HUD normal y sin rótulos de depuración.
- `marca-umbral-2x/3x/4x-1366.png`, `marca-mediodia-2x/3x/4x-1366.png`, `marca-vesperas-2x/3x/4x-1366.png` y `marca-sur-2x/3x/4x-1366.png`: las cuatro variaciones del medallón solar a los tres zooms de 1366 × 768.
- `oc-01…13`: cinco capturas por losa oculta (ida antes/durante/después y vuelta durante/después) para las trece losas en que un armario o atril tapa de verdad píxeles opacos de Álvar. El detalle exacto de pieza, losa y resultado está en `ocultacion.json`.
- `luz-01-laudes-1366.png` a `luz-06-maitines-1366.png`: las seis franjas y su lectura de la estación sur, sin tocar radios, colores ni horarios de las luminarias.
- `archivo-1920x1080-nivel1…3` y `archivo-2560x1440-nivel1…3`: los tres niveles de zoom disponibles en cada resolución. En 1366 son 2×, 3× y 4×; el zoom adaptativo de la cámara da 3×, 4× y 6× a 1920 × 1080, y 4×, 6× y 8× a 2560 × 1440.
- `01-vestibulo-plano-1366.png`, `02-plano-uso-en-cuaderno-1366.png`: plano actualizado en modal y cuaderno; ya no dibuja el interior paso a paso ni habla del viejo pasillo central.

## Comandos y resultados

| Comando | Resultado |
|---|---|
| `npm test` | **34/34** pruebas de lógica: las 29 anteriores con las expectativas actualizadas y 5 nuevas de A.6.4 (`tests/a64.test.mjs`). |
| `npx tsc --noEmit` | Correcto, sin errores. |
| `npm run build` | Correcto en 4,44 s; paquete principal `dist/assets/index-BvjoZ7xT.js` de 2 092 510 bytes (2 092,51 kB); aviso habitual de Vite por tamaño. |
| `node tools/verificar-a64.mjs` | **64/64** comprobaciones en Chrome 159 con servidor Vite local, ventana 1366 × 768 y capturas a 1920 × 1080 y 2560 × 1440. `resultados.json` guarda las 64 con su grupo y detalle. |
| `npm run test:browser` | **49/49** pruebas históricas de Chrome, con las expectativas C3 actualizadas a la nueva disposición. |

**Entorno.** Windows 11 Home Insider Preview 10.0.26320; Node v24.22.3; npm 11.19.1; Chrome 159.0.8154.59; Vite 6.4.6; TypeScript 5.9.3; Phaser 3.90.0; Playwright-core 1.66.0. El servidor de `tools/verificar-a64.mjs` escucha en `127.0.0.1`, puerto libre, y se cierra al terminar. El detalle legible por máquina de los comandos y sus cifras está en `resultados-comandos.json`.

## Diseño comprobado

- **Huella y piezas.** Sigue el recinto nordeste de planta 3, x10–16 / y1–8 con interior x11–16 / y1–8 y arco en (10,5). La retícula interior es `HHHHHH / .....H / .LHL.H / .HHH.H / ..HH.. / L.HH.L / B.H..H / HHL.HH`: 23 estantes, cinco atriles, un lecho y 19 losas libres. El bloque central de estanterías ocupa (13–14, 3–6).
- **Atriles.** Corrientes: `atril_oeste_alto` en (12,3), `atril_este_alto` en (14,3), `atril_oeste_bajo` en (11,6), `atril_este_bajo` en (16,6). El activo es `tratado_prohibido`, en el atril del sur (13,8), ancla (13.5 · 8.5), alcanzable desde (14,8). El atril oriental alto se movió a (14,3) para que su libro no tapase el giro del mediodía en (15,2).
- **Calle principal, 15 losas:** (11,5) → (11,4) → (11,3) → (11,2) → (12,2) → (13,2) → (14,2) → (15,2) → (15,3) → (15,4) → (15,5) → (15,6) → (15,7) → (14,7) → (14,8). Recorrido en U con cuatro giros.
- **Desvíos reversibles.** (a) Desde (11,5), de frente hacia el este y el sur: (12,5) → (12,6) → (12,7). En (12,6) está el atril corriente `atril_oeste_bajo`; el fondo (12,7) muere junto al lecho de (11,7) y se sale por (12,6) y (12,5). (b) Desde (15,5), la bahía ciega (16,5) que muere ante `atril_este_bajo` en (16,6). Ninguno tiene puerta, teletransporte ni atajo al atril del sur.
- **Luz, lecho y servicio.** Las dos luminarias del Archivo conservan id, tipo vela, ancla, radio y color: `luz_torre_archivo_oeste` en (12.5 · 3.5), 118 y `#ffb45c`; `luz_torre_archivo_sur` en (13.5 · 8.5), 132 y `#ffb45c`. El lecho sigue en (11,7) y el ancla de descanso de Sancho en (12.5 · 7.5). La escala de mano se apoya ahora en el estante oriental en (16.05 · 4.55). F1 lleva a (15.5 · 5.5), losa transitable.
- **Plano de uso.** El diagrama de Vestíbulo y cuaderno conserva el Archivo, el arco, la escalera, las tres alturas sobre rasante y el macizo continuo. El trazado discontinuo se detiene en el arco; no marca el interior. La leyenda 3 dice «en el muro meridional» y el corte dice «calles de consulta · atril del sur». Se mantiene la frase aprobada: «Archivo reservado: planta baja, arco bajo a la izquierda de la escalera mayor. Tratado: atril del sur». Sigue sin sótano, Cámara, Seshat, estante sur, escalera secreta ni M6. Leerlo solo añade `mapa_biblioteca` y no abre la barrera.
- **Fuentes y textos.** Siguen existiendo una sola fuente activa de `mapa_biblioteca` (atril del Vestíbulo, 3.5 · 8.5) y una de `tratado_prohibido` (atril del sur, 13.5 · 8.5). Los cuatro `readables` conservan sus identificadores y títulos. El detalle del tratado dice ahora «al fondo de la calle de consulta» y no «pasillo central».

## Marcas y orientación

- **Pavimento encintado.** Las 15 losas de la calle reciben una textura propia (`c3_torre_calle_x_y`, 64 × 36) con el mismo pavimento C3 teñido de arenisca cálida y un encintado oscuro con filo claro. Las ramas conservan la piedra gris. La media roja de las losas cálidas supera en más de veinte niveles a la losa base y su diferencia rojo–azul supera 25; no hay capa aditiva ni destello.
- **Cuatro soles de paso**, embutidos en el suelo y tomados del mismo motivo solar del arco: `umbral` en (11,5) con 4 rayos; `mediodia` en (15,2) con 8; `vesperas` en (15,7) con 12; `sur` en (14,8) con 16. Los soles de 16 alternan rayos largos y cortos.
- **Remates de estantería.** Los armarios ortogonalmente lindantes con la calle llevan un pequeño rombo de latón apagado en su cornisa (`archiveShelf(..., gilded)`); las estanterías de las ramas conservan el remate de madera liso. Ni el sol del suelo ni el remate tienen emisión, parpadeo, animación, texto, foco nuevo, destino de cuaderno ni interacción propia.

## Álvar tras los muebles

- **Recorte compartido.** `ForegroundCutaway` mantiene su sistema de recorte temporal para el jugador. Para las texturas `c3_torre_estante_*` y `c3_torre_atril_*` usa un óvalo de 32 × 44 px, más estrecho que el genérico de 42 × 41, centrado en el mismo ancla. El resto de estancias conserva su recorte anterior.
- **Medición en las 19 losas libres.** Se muestrean 140 puntos opacos de la silueta de Álvar y siete puntos de suelo inmediatamente alrededor de los pies. En todas las losas quedan visibles el 100 % de los puntos de silueta y los siete del suelo. Trece losas tienen al menos una pieza que cruza de verdad un píxel opaco: (11,3), (11,2), (12,2), (13,2), (15,2), (15,3), (15,5), (15,6), (15,7), (14,7), (12,5), (12,6) y (12,7), tapadas por estantes o atriles. En cada una se probó una entrada y una salida por losas de descanso sin recorte, con 65 capturas; silueta y suelo quedaron siempre al 0 % de ocultación durante el cruce.
- **Recuperación.** Al salir, la pieza deja de estar en `cutaway.active`, su textura vuelve a ser la original `c3_torre_estante_*` o `c3_torre_atril_*`, su alfa es 1 y ya no figura como recortada. Al volver al Vestíbulo, los 28 sprites de armario/atril del Archivo tienen textura original, alfa 1 y no queda ningún recorte activo (`farState.cutActive: 0`, `changed: 0`).
- **Clic, cámara y apoyo.** En planta 3 se busca la pieza opaca bajo el puntero por píxel real (contando el recorte vigente) y la profundidad. Un clic sobre una estantería opaca no inicia ruta, interacción ni selección de la losa tapada que habría detrás. Un clic sobre la superficie visible de un atril corriente lo resuelve por su centro real aunque el punto de suelo proyectado caiga en otra celda. Un clic en una losa visible lleva a esa misma losa. En 654 cuadros del recorrido de ida y vuelta por los giros, el paso máximo de rejilla fue 0,0347 losas, la diferencia entre el sprite y su proyección redondeada fue 0, la cámara quedó a 0 px del eje esperado y ningún cuadro pisó una celda no transitable.

## M2, rutinas y guardado

- **Barrera.** `paso_3_archivo` (grupo `archivo_reservado`) sigue en (10,5), con `requiredKeyId: llave_biblioteca` y `deductionAccess` sobre `ded_acceso_saboteado` o `ded_culpable_copista`. `llave_maestra` no está en `masterGroups` y no abre. `allowedMonkIds` conserva a `bibliotecario` y `prior` y añade solo a `monje_prueba_a62` para que su ruta técnica pueda entrar; los demás monjes no ganan permiso. El cierre al retirarse el autorizado se conserva (temporizador 12 s).
- **Rutas.** El Bibliotecario usa en Sexta (72,29)→(4,9)→(15,5)→(14,7), y en las otras tres franjas C3 las paradas nuevas (15,5), (14,7) y (11,3) según su agenda. En simulación de escena pausada completó sus cuatro jornadas C3: Sexta 81,6 s, Vísperas 42,5 s, Completas 47 s y Maitines 251,3 s simulados, sin destinos huérfanos. El monje técnico tiene ahora 35 paradas: las 20 anteriores, con 15 nuevas entre el Vestíbulo y el Aula que recorren la calle principal hasta (14,8) y vuelven; completó su ciclo en 145,2 s simulados y visitó las 15 paradas nuevas. Se conservan 14 monjes, 84 franjas y 165 puntos de rutina. La prueba histórica de Chrome recorre además dos ciclos completos de las 84 combinaciones.
- **Guardado.** Sigue `version: 2`, `layout: 'c3-v1'`, prefijo y cuatro ranuras. Los guardados nuevos llevan la marca opcional `revision: 'a64-v1'`; no cambia la versión ni el layout. Las partidas nuevas de Archivo y Vestíbulo se recargaron con página real y recuperaron posición, pistas, llaves, reloj, vigor, luz, sospecha, objetivo y puerta.
- **Migración de C3 v2 previa.** Una instantánea sin `revision` y con las 55 puertas de A.6.3 se leyó sin reescribir la ranura. El jugador en (13.5 · 6.5), hoy dentro de un armario, se recolocó en la losa transitable más próxima, (12.5 · 6.5). El Bibliotecario en (14.5 · 5.5) se recolocó en (15.5 · 5.5). Se conservaron sus pistas, llaves, objetivo, vigor (58), luz, sospecha (45) y tiempo (200 s). El índice 8 del monje técnico se reasignó a la parada equivalente 23. La migración muestra el aviso «El mobiliario del Archivo ha cambiado…» y no sobrescribe el JSON original. Sigue viva la migración heredada del anexo A.6.2: recoloca en el Vestíbulo (4.5 · 9.5), cierra el anexo y añade la puerta del Archivo.

## Recorrido real y evidencias de estado preparado

- **Travesía principal.** Partió de una partida C3 nueva en Sexta, planta 3, (4.5 · 9.5), con `llave_biblioteca` ya en inventario, cero pistas de la Torre y los agentes apartados —estado preparado—. Todo lo demás se hizo con input real: teclado hasta el atril del plano (3.5 · 9.5), E para leer el plano, teclado hasta el arco, E para abrirlo con la llave, teclado por el Vestíbulo y el arco, y dentro del Archivo teclado en las losas que los armarios tapan y clic real en cuatro losas visibles: (11,4), (14,2), (15,4) y (14,8). Se leyeron los atriles corrientes del rincón oeste y de la bahía este, se recorrieron sus fondos y se rectificó por el mismo paso. Se examinó el tratado con E en el atril del sur y se volvió por la calle con teclado, sin F1 ni teletransportes, hasta (4.5 · 9.5). La traza exacta está en `recorrido-a-pie.json`; 4 de los 14 tramos de la calle se hicieron con ratón y 10 con teclado.
- **Lo que parte de estado preparado.** La partida inicial de la travesía ya tiene reloj en Sexta, llave de la Biblioteca, agentes apartados y posición inicial en el Vestíbulo; no se caminó desde la celda ni se resolvió M1 ni la entrega al Prior en esta traza. Las pruebas de las 19 losas y de las trece ocultaciones colocan a Álvar con `switchFloor` para aislar cada pieza y capturar antes/durante/después y la vuelta; miden el estado real de render y de recorte, no una ruta continua de esa sección. Las pruebas de variantes autorizan la puerta colocando un monje cerca y retirándolo; las de F1, rutinas, mapa original y guardado usan los estados declarados en el verificador.
- **Partidas previas.** La partida «antigua» dentro del Archivo y la del anexo son reproducciones fieles del formato C3 v2, construidas con el propio exportador y retirando la marca nueva; no son binarios históricos de `localStorage` de un commit anterior. Los guardados nuevos sí se recargaron con la página real. No se usó F1 durante la travesía.
- **Límites.** No se prueba aquí la partida completa desde la celda ni M3–M6, que no existen; no se midió rendimiento prolongado ni se abrió A.6.5. El arte es provisional y la valoración subjetiva de las marcas, el laberinto y el tono queda para el usuario. El verificador histórico `tools/verificar-a63.mjs` queda congelado tal como se aprobó para aquel corte; la verificación vigente es `tools/verificar-a64.mjs`.

## Archivos de datos

- `resultados.json`: 64 comprobaciones Chrome de A.6.4.
- `resultados-comandos.json`: resumen de comandos, cifras, entorno y estado.
- `recorrido-a-pie.json`: estado preparado, 29 entradas de traza (28 puntos muestreados y una de resumen), decisiones de teclado/clic y estado final.
- `ocultacion.json`: barrido de las 19 losas, trece pares de ocultación, reposos, medidas de silueta/suelo y restauración.
- `rutinas.json`: cuatro jornadas C3 del Bibliotecario y ciclo técnico de 35 paradas.
- `01`–`23`: recorrido, plano, clics, apoyo, guardado, migración y mapa original.
- `oc-01`–`oc-13`: antes/durante/después y vuelta de cada ocultación.
- `marca-*`: doce vistas de las cuatro marcas a 2×, 3× y 4×.
- `luz-*`: seis vistas de la estación sur, una por franja.
- `archivo-1920x1080-*` y `archivo-2560x1440-*`: seis vistas, tres niveles de zoom por resolución.
