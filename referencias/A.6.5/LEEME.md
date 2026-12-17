# A.6.5 · Alturas de la Torre y acabado visual híbrido · evidencia

**17 de diciembre de 2026 · estado: implementado, verificado, aprobado por el usuario y cerrado.**

Esta carpeta es la evidencia del hito A.6.5, no de A.6.6. No se ha construido el sótano ni la Cámara de Seshat, no se ha activado el estante sur y no se han añadido textos, pistas, objetivos o recorridos de M3–M6. `referencias/A.6.4/` y `tools/verificar-a64.mjs` se conservan sin tocar como evidencia histórica.

## Entorno

- Windows 11 Home Insider Preview 10.0.26320; Node v24.22.3; npm 11.19.1.
- Chrome 159.0.8154.59 con Playwright-core 1.66.0; servidor Vite local en `127.0.0.1` (puerto efímero).
- Vite 6.4.6, TypeScript 5.9.3, Phaser 3.90.0.
- `npm run build` se ejecutó con `TEMP` y `TMP` en `.tmp/` del proyecto (la salvedad de Windows ya documentada en A.6.3/A.6.4).
- Fecha de la verificación: 17 de diciembre de 2026.

## Comandos y resultado

| Comando | Resultado |
|---|---|
| `node tools/actualizar-a65-datos.mjs` | Aplica los datos de A.6.5 y es idempotente. C3 pasa a seis plantas. |
| `npm test` | **40/40**: las 34 pruebas anteriores (con las expectativas C3 actualizadas) y 6 nuevas de A.6.5 en `tests/a65.test.mjs`. |
| `npx tsc --noEmit` | Correcto. |
| `npm run build` | Correcto, 3,75 s; aviso habitual de Vite por tamaño. Paquete principal `dist/assets/index-CSQNqzgZ.js`, **2 114 740 bytes**. |
| `node tools/verificar-a65.mjs` | **69/69** comprobaciones en Chrome con Vite local. Resultado en `resultados.json`. |
| `npm run test:browser` | **49/49** en la batería histórica de Chrome (277 s). Solo se actualizaron los recuentos C3 esperados por la planta nueva, la mesa del Aula y el atril del plano. |

`resultados.json` contiene las 69 comprobaciones con su grupo, nombre, resultado y detalle, además de la traza del recorrido a pie, la evidencia de guardado, percepción/luz y las resoluciones.

## Qué cambia, en corto

- **Planta 5 · Torre · Observatorio.** 18 × 18, origen C3 (73,1), `buildingId: torre`, `style: tower`, `elevation: 2`, `shortName: Observatorio`, `debugEntry: torre_observatorio`. Envolvente cerrada x73–90 / y1–18.
- **Estructura del Observatorio.** Caja de escalera sudeste de 7 × 7 (x10–16 / y10–16; muro norte y9, muro oeste x10), con hueco en (10..11,12). Mesa de las horas en las losas (8,9) y (9,9), representada por una pieza doble de piedra. Estante sur en (3,16). Machón de sillería en (5–6,14–16). Sin puertas, sin `readables`, sin pistas.
- **Zonas.** `torre_observatorio` («Observatorio», x1–16 / y1–16) y `torre_rellano_alto` («Rellano del Observatorio», x9–16 / y10–16). El rellano alto incluye la franja x9 ante la boca de la caja. El rellano del Aula (`torre_rellano`, planta 4) también empieza en x9 desde A.6.5. Accesos por franja: abiertas de día; restringidas en Completas y Maitines. El resto de zonas no cambia.
- **Enlaces nuevos.** `torre_escalera_alta_subir` (4→5) y `torre_escalera_alta_bajar` (5→4), ambos `kind: stairs`, en (15.5 · 12.5). Los cuatro enlaces de A.6.2 y los seis tramos originales no se tocan. En la planta 4 se añadió `>` en (15,12) y se conserva `<` en (12,12).
- **F1.** Seis botones (`btn-floor-0`…`btn-floor-5`), nuevo punto de entrada `torre_observatorio` {floor: 5, gx: 8.5, gy: 12.5, label: Observatorio}; `nextStair` sigue prefiriendo la bajada al Vestíbulo desde la planta 4 y enruta a la planta 5 cuando corresponde.
- **Luces nuevas (solo planta 5).** `luz_observatorio_mesa` (vela, 8.5 · 9.5, radio 118, `#ffb45c`) y `luz_observatorio_rellano` (vela, 14.5 · 15.5, radio 108, `#ffb45c`). Las luces de las plantas 3 y 4 son idénticas a A.6.4; M2 conserva sus mismas condiciones de luz. Las sombras nocturnas siguen dando alcance 4,5 en luz y 2 en sombra.
- **Aula.** Se añade una mesa de castaño de tres losas en (4–6,14) y se desplaza el par de lancetas oriental a y2–3 e y7–8; las norte siguen en x2–3 y x6–7. Todas las ventanas están en muros exteriores y se montan en su tramo de muro.
- **Atril del plano.** Recupera su casilla de mueble «L» en (3,8) (se había perdido en la fila de A.6.4 y solo quedaban su luz y su rótulo). El ancla (3.5 · 8.5), la pista `mapa_biblioteca` y la interacción no cambian.
- **Guardado.** Sigue versión 2, layout `c3-v1`, claves, prefijo y cuatro ranuras. Los guardados nuevos llevan la marca opcional `revision: 'a65-v1'`. Al leer: una partida `a64-v1` no reescribe la ranura ni vuelve a desplazar el índice técnico; una partida C3 v2 anterior sin marca sigue recibiendo el desplazamiento de +15 paradas técnicas; la ranura original no se reescribe al leer.

## Arte producido (A.6.5)

Todo en `src/game/TowerArt.ts` (+ integración en `src/game/C3Art.ts` y una entrada de recorte en `ForegroundCutaway.ts`), en resolución nativa, sin suavizado:

- **Superficies procedurales** en coordenadas del mundo (`towerFloor`) para las losas de las cuatro zonas de la Torre y de la Galería; paletas propias para planta baja (ocre grueso), Aula (piedra clara), Observatorio (gris violáceo frío) y Galería (piedra cálida con hojas secas en el borde de poniente).
- **Muros** (`towerWall`): sobre la geometría de hiladas, juntas y remates de `C3Materials` (sillería para PB, Observatorio y Galería; cal con zócalo de sillería para el Aula), con coloración por altura, humedad limitada al zócalo de la planta baja y cal nueva en la mitad alta del Aula.
- **Piezas dibujadas por capas:** atril de castaño nuevo para el plano, los cuatro atriles corrientes y el del sur (tarima, pie torneado, tablero, hierro, cadena; el tratado conserva el lacre roto y la hoja desgarrada); estantería de consulta del Archivo con tres baldas de lomos, rollos, cinta, signos de uso y rombo de latón apagado en los lados de la calle; arco bajo de madera con medallón solar tallado; escala de mano; loseta de calle con sol de paso embutido (4, 8, 12 y 16 rayos) y encintado cálido; mesas de lectura del Aula (tablero de castaño, objetos de oficio variables); nuevos tramos de escalera con medallón solar y barandilla de castaño, y **capitel vegetal** en el arranque del Aula; **Mesa de las horas** de piedra fría con anillo de doce muescas (sin letras ni cifras) y cirio apagado; **estante sur** apagado, sin latón ni destello, con una junta de pie apenas insinuada; **óculo cenital** de día y de noche con haz frío; **techo de cerchas de castaño** del Observatorio; **lancetas geminadas** de día y de noche; **saeteras** estrechas de la planta baja; arcos abiertos de la Galería al paisaje de otoño.
- **Retirada y retorno:** las ventanas y saeteras se montan en su tramo de muro (bajan con él y recuperan alfa 1 al volver). En el Observatorio y en el Aula, al pisar el rellano, los cuatro paños de la caja de escalera descienden con la transición ordinaria; al entrar en la nave suben de nuevo. Desde el rellano el muro sur, aún en alto, oculta el estante; el óculo y la Mesa quedan a la vista.
- **Recorte:** las claves `c3_torre_mesa_*` y `c3_torre_tramo_*` comparten el recorte ovalado de las piezas de Torre. El estante sur y la Mesa se recortan al pasar por detrás y recuperan su textura al salir.

## Recorrido a pie (Chrome, 1366 × 768, zoom 3×, Sexta)

Traza registrada en `resultados.json → evidence.routeTrace` y en las capturas 02–11. Parte de una partida nueva con `autoAdvance=false`, agentes narrativos sin rutina y el monje técnico apartado en el Aula; **es una prueba con estado preparado en el arranque de la escalera**, no una partida desde la celda.

| Paso | Medio | Resultado |
|---|---|---|
| Planta 3 (12.5 · 12.5) | posición preparada; prompt «Subir la escalera mayor al Aula de lectura» | `torre_escalera_subir` |
| E → planta 4 (12.5 · 12.5) | teclado E + transición de 6 pasos | zona `torre_rellano`; la caja se abre |
| D hacia el este (12.5→15.5) | teclado D; escalera automática al acercarse a (15.5 · 12.5) | planta 5, zona `torre_rellano_alto` |
| A por la fila 12 hasta (8.5 · 12.5) | teclado A por (12.5,12.5) → (9.5,12.5) → (8.5,12.5) | entra en `torre_observatorio` |
| Sobre la nave y la Mesa | teclado W/S/A; colisiones con Mesa, machón, muro y estante | sin atravesar; cámara y apoyo estables (máx. 0 px de cámara, 0,49 px de apoyo en 26 muestras) |
| Estante sur (3.5 · 15.5) | E | sin pista, sin modal, sin cambio de planta, sin destello; `nearbyInteraction = null` |
| Vuelta 5→4 (15.5 · 12.5) | D desde (14.5 · 12.5); escalera automática | planta 4, `torre_rellano` |
| A hasta (13.5 · 12.5) y E | teclado; prompt «Bajar la escalera mayor al Vestíbulo» | planta 3, `torre_escalera` |

No se usó F1 ni teletransporte durante el recorrido. Las pruebas de colisión, recorte, percepción, guardado y los seis botones de F1 sí usan posiciones o estados preparados (se indican en cada comprobación).

## Otras comprobaciones de Chrome (resumen)

- **F1 y seis plantas:** 6 botones; cambiar a 0,1,2,3,4,5 funciona; la planta 5 aterriza en `torre_observatorio` (8.5 · 12.5); el selector incluye `torre_observatorio`.
- **Transición de muros:** la caja del Observatorio baja en los 17 pasos observados (0…17) y los invierte; primer movimiento a 16 ms, paso 17 a 333 ms (≈340 ms del temporizador, con cuantización de fotogramas). Al salir recorre 17…0.
- **Ventanas montadas:** las 8 lancetas del Aula están montadas en su muro; con la pared abajo (paso 17) la ventana este de (17,8) tiene alfa 0 y vuelve a 1 con el muro en paso 0. Las 8 lancetas del Observatorio también están montadas.
- **Recorte:** estante y Mesa entran en `cutaway.active` al quedar detrás del jugador y salen recuperando `c3_torre_estante_sur` / `c3_torre_mesa_horas` con alfa 1.
- **Clic:** sobre el píxel opaco de una estantería (`c3_torre_estante_11_1`) el Archivo lo reconoce como `shelf` y Álvar no se mueve; sobre la losa visible (11,4) camina hasta (11.5 · 4.57).
- **Luz y sigilo:** en el Observatorio el monje técnico ve al jugador restringido en la misma planta y pasa a ALERTA (medidor 1); con zona permitida o en otra planta se queda en RUTINA (0). A Completas: planta 3, 70 celdas en luz / 136 en sombra; planta 4, 50/182; planta 5, 34/200. En las tres, alcance 4,5 en luz y 2 en sombra.
- **Guardado y recarga real de página:** Observatorio (8.5 · 11.5), Aula (8.5 · 12.5), Archivo (14.5 · 7.5) y Vestíbulo (4.5 · 9.5). Recupera planta, posición, zona, pistas, llaves, vigor, sospecha, reloj y candil; versión 2, layout `c3-v1`, `revision: a65-v1`. Una partida `a64-v1` conserva el índice técnico 8 y su ranura; la misma sin marca pasa a 23 sin reescribir la ranura. Ver `evidence.saveEvidence`.
- **Agentes:** 14 monjes narrativos + 1 técnico, 15 identidades únicas tras subir y bajar.
- **Mapa original:** `?mapa=original` conserva 2 plantas, 2 enlaces, sin piloto, con sus propias ranuras; `data/abbey_map.json` y `data/rutas_a62.json` son idénticos a HEAD.
- **Anexo inerte:** las puertas `biblioteca` y `sala_secreta` siguen `legacySealed` y sus teletransportes F1 no existen.

## Catálogo de imágenes (51 PNG)

**Recorrido, F1, luz y guardado (1366 × 768, HUD normal, sin rótulos de depuración)**

- `01-f1-seis-plantas-1366.png` — panel F1 abierto con los seis botones de planta y el de Observatorio activo.
- `02-escalera-mayor-arranque-pb-1366.png` — arranque de la escalera mayor en planta baja, con `E`.
- `03-aula-llegada-3x-1366.png` — llegada al rellano del Aula; la caja se abre.
- `04-observatorio-llegada-1366.png` — llegada por el segundo tramo a (15.5 · 12.5), 3×.
- `05-observatorio-rellano-2x-1366.png` — rellano del Observatorio a 2×: óculo, Mesa, cerchas y lancetas; el estante no entra en cuadro.
- `06-observatorio-nave-1366.png` — entrada en la nave (8.5 · 12.5).
- `07-observatorio-oculo-mesa-1366.png`, `08-observatorio-desde-umbral-1366.png`, `09-observatorio-oculo-mesa-3x-1366.png`, `10-observatorio-mesa-4x-1366.png` — misma escena desde la nave, desde el umbral del rellano y a 3×/4×.
- `11-observatorio-estante-sur-1366.png` — estante sur en penumbra junto al machón (3.5 · 15.5).
- `luz-01-laudes…luz-06-maitines-observatorio-1366.png` — las seis franjas, misma cámara (9.5 · 11.5, 3×).
- `luz-aula-sexta-1366.png`, `luz-aula-maitines-1366.png` — Aula de día y de noche.
- `candil-01-sexta-sin…candil-04-maitines-con-1366.png` — Sexta y Maitines con y sin candil, misma cámara del Observatorio.
- `recarga-{observatorio,aula,archivo,vestibulo}-{antes,despues}-1366.png` — guardado y recarga real de página.

**Acabado, 1366 × 768 (partida nueva sin pistas ni llaves)**

- `arte-01-galeria-1366.png` — Galería de enlace: arcos abiertos al otoño, lancetas este, losas con hojas.
- `arte-02-vestibulo-1366.png`, `arte-02b-vestibulo-plano-4x-1366.png` — Vestíbulo con el nuevo atril del plano y el plano dibujado; 4×.
- `arte-03-arco-archivo-1366.png` — arco bajo de castaño con el medallón solar.
- `arte-04-archivo-calle-1366.png` — calle de consulta, soles de paso, estanterías y atriles.
- `arte-05-archivo-atril-sur-1366.png` — atril del sur y tratado.
- `arte-06-aula-lectura-1366.png` — Aula: mesas de castaño, ventanales y luz.
- `arte-07-aula-escalera-vegetal-4x-1366.png` — escalera del Aula a 4×: capitel vegetal y medallón.
- `arte-08-aula-rellano-2x-1366.png` — rellano del Aula a 2×: mesas (también la nueva del sur), lancetas geminadas este y bajada.
- `arte-09-observatorio-estante-sur-1366.png` — estante sur en su rincón.

**Resoluciones y zooms (Observatorio, 9.5 · 11.5, misma cámara)**

- `observatorio-1366x768-zoom-2x.png`, `-3x.png`, `-4x.png`.
- `observatorio-1920x1080-nivel1-3x.png`, `-nivel2-4x.png`, `-nivel3-6x.png`.
- `observatorio-2560x1440-nivel1-4x.png`, `-nivel2-6x.png`, `-nivel3-8x.png`.

**Regresión**

- `mapa-original-regresion-1366.png` — mapa original con sus dos plantas y prosa propia.

## Límites y pendientes

- **Aprobación artística:** el usuario aprueba A.6.5 tal como está el 17 de diciembre de 2026, sin ajustes, y autoriza el cierre.
- **Recorrido a pie:** parte de una partida C3 nueva en Sexta, con el jugador preparado en el arranque de la escalera de planta 3, los agentes narrativos sin rutina y el monje técnico apartado en el Aula. No se caminó desde la celda ni se jugó M1/M2 completo de principio a fin en esta prueba; la lógica de misión y la barrera se comprueban por datos y las baterías históricas (`npm test`, `test:browser`) cubren M1/M2.
- **Pruebas de posición:** colisiones, recorte, percepción/luz, guardado, F1, transición de muros y capturas de arte usan posiciones preparadas con `switchFloor` (y estados de tiempo/agente) cuando el resultado no depende de cómo se llegó. Se distingue en `resultados.json`.
- **Recorrido del monje técnico:** no se volvió a simular el ciclo completo de 35 paradas en este hito; `data/rutas_a62.json` es idéntico a HEAD, la ruta se validó por datos (35 puntos pasables, mismos 4 enlaces) y `npm run test:browser` lo ejercita en su batería histórica.
- **Capturas de las seis franjas del Aula:** solo Sexta y Maitines; las seis franjas completas se capturan en el Observatorio, que es la planta nueva. La franja «característica» de la Torre es la penumbra de Maitines con el candil (véase `candil-03/04`).
- **Rendimiento prolongado:** no se mide aquí; queda para la auditoría 10. El paquete principal crece a 2 114 740 bytes.
- **Arte del sótano y la Cámara:** fuera de alcance; no existe. El estante sur no tiene interacción de avance ni destello; no hay camino a sótano alguno.
- **Instrumentación:** las pruebas llaman a métodos internos de la escena (`switchFloor`, `art`, `cutaway`, `buildMonkContext`…) desde la misma página servida por Vite; son comprobaciones del prototipo, no de la build de producción.
- **Evidencia histórica:** `tools/verificar-a64.mjs` no se ha vuelto a ejecutar para no reescribir `referencias/A.6.4/`; sus recuentos de losas y texturas corresponden a A.6.4 y no a este corte.

## Cómo reproducir

```text
node tools/actualizar-a65-datos.mjs
npm test
npx tsc --noEmit
$env:TEMP = ".tmp"; $env:TMP = ".tmp"; npm run build
npm run test:browser
node tools/verificar-a65.mjs
```

El verificador abre su propio Vite local y Chrome (o `ABBEY_BROWSER_PATH`), no modifica el juego y reescribe esta carpeta de evidencia.
