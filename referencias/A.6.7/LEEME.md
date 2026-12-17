# A.6.7 · Planos, accesos y mecanismos · evidencia

**17 de diciembre de 2026 · estado: implementado, verificado, aprobado sin ajustes por el usuario y cerrado.**  
A.6.1–A.6.6 siguen aprobados; M6 no es todavía una misión y no se ha añadido relato, texto, objetivo, diálogo ni pista de M3–M6.

## Entorno y base

- Windows 11 Home Insider Preview 10.0.26320; Node v24.22.3; npm 11.19.1.
- Chrome 159.0.8154.59 con Playwright-core 1.66.0; servidor Vite local en `127.0.0.1` con puerto efímero.
- Vite 6.4.6, TypeScript 5.9.3, Phaser 3.90.0.
- Rama `main`, punto de partida **`d40ee66`**. No había cambios locales al empezar.
- `npm run build` se ejecutó con `TEMP` y `TMP` en `.tmp/` del proyecto.

## Comandos y resultados

| Comando | Resultado |
|---|---|
| `node tools/actualizar-a67-datos.mjs` | Idempotente. C3 conserva las siete plantas; los dos enlaces reservados pasan a `gatedLinks` (fuera de `stairs`, con `requires: mecanismo_estante_sur`) y se añade `mechanism`. |
| `npm test` | **53/53**: 47 pruebas previas (dos expectativas de A.6.5/A.6.6 actualizadas a la nueva revisión y a los enlaces gobernados) + **6 nuevas** de A.6.7 en `tests/a67.test.mjs`. |
| `npx tsc --noEmit` | Correcto. |
| `npm run build` | Correcto en 4,96 s, con el aviso habitual de tamaño. Paquete principal **`dist/assets/index-HQp9z4L3.js`, 2 154 734 bytes**; CSS `index-DE9L65xf.css`, 18 513 bytes. |
| `node tools/verificar-a67.mjs` | **92/92** comprobaciones en Chrome con servidor Vite local, **103 PNG** y `resultados.json`; unos 3 min 14 s de ejecución. |
| `npm run test:browser` | **49/49** en la pasada completa de la batería histórica de Chrome (**333,8 s** en la pasada definitiva, sin editar código durante la ejecución). |

`resultados.json` guarda las 92 comprobaciones (grupo, nombre, resultado y detalle), el recorrido real del acceso, duración, tentativas fallidas, estabilidad de cámara y apoyo, oclusión, luz/percepción, cinco casos de guardado y recarga real, compatibilidad, índice de capturas y el recorrido de M1/M2 con sus límites.

## Qué hace el mecanismo

### Estado explícito y persistente

`src/game/Mechanism.ts` define el estado puro:

```text
{ armed, shelfOpen, gateOpen, gateLatched }
```

- `armed` es el estado **«folio y cifra interpretados / mecanismo armado»**, de ensayo. **No** se deriva de completar M2, de leer el plano de uso ni de poseer llaves. Sólo lo enciende el bloque F1.
- Armar no abre nada: `shelfOpen` sigue `false`. Un segundo estado `shelfOpen` registra que la hoja encajada en el muro ya se accionó y la boca está abierta.
- `gateOpen` y `gateLatched` son la cancela del muro x5 de la Cámara y el pestillo interior.
- Se guarda como `simulation.mechanism` opcional en la instantánea v2. Las partidas anteriores (a65-v1, a64-v1 o sin marca) no lo traen y se leen con el sello cerrado. Un `mechanism` incoherente se rechaza. Revisión opcional nueva: `a67-v1`; se conserva versión 2, layout `c3-v1`, mismas claves y cuatro ranuras.

### F1 · bloque discreto de ensayo

En el panel F1, bajo «Ensayo del mecanismo · A.6.7»:

- `#btn-mechanism-arm` — «Armar mecanismo: OFF/ON». Alterna `armed`; desarmar reinicia el sello completo y, si Álvar estaba en la Cámara o sobre la losa del estante, lo devuelve al Observatorio en (3.5 · 15.5).
- `#btn-mechanism-reset` — «↺ Reiniciar sello». Desarma y cierra todo, con la misma evacuación segura.
- `#btn-trial-plan` — «📜 Plano de fábrica antiguo (ensayo)». Abre el plano de prueba en el modal; «Abrir cuaderno» lo lleva al cuaderno de ese momento. No toca el estado.
- `#debug-mechanism-status` — estado textual: armado/desarmado, boca abierta/cerrada, cancela abierta/cerrada.

No está en la interfaz normal: el bloque sólo se ve al desplegar F1. El cuaderno normal no ofrece el plano antiguo salvo que el estado de ensayo esté armado (o se llegue desde el modal de F1).

### Acción provisional del estante sur

Con `armed` y la boca aún cerrada, al acercarse a (3.5 · 15.5) en el Observatorio aparece el gesto provisional **«Accionar el estante sur · ensayo (gesto provisional)»**. Pulsar E una vez produce la apertura; no es la solución narrativa cerrada. El estado `shelfOpen` hace:

- transitable la losa (3,16) —sin cambiar `structureRows`, que sigue siendo `H` en C3—;
- oculta el estante aprobado de (3,16) y muestra, en la misma huella y apoyo, la boca de la escalera secreta y la hoja de castaño abatida;
- añade al jugador los dos enlaces `torre_escalera_secreta_bajar` (5→6, (3.5 · 16.5) → (2.5 · 13.5)) y `torre_escalera_secreta_subir` (6→5, vuelta) **sólo** a su lista de escaleras transitables (`playerStairLinks`). No se añaden a `mapData.stairs`; `nextStair`, el reparto, los monjes y la escolta siguen viendo sólo los 12 enlaces públicos. `buildMonkContext().stairs` sigue teniendo 12.

Antes de armarlo, el estante es el mueble aprobado en A.6.5: sin destello, sin indicación de interacción, sin E útil y sin hueco. Sin armarlo, las tentativas con E, E repetida, clic real sobre el estante, con `llave_biblioteca`/`llave_maestra` y con `mapa_biblioteca` no abren nada. Tras resolver M2 licitamente y sin armar el ensayo, las mismas tentativas tampoco abren nada.

### Escalera, cancela y pestillo interior

- La bajada se dispara con teclado real al entrar en la boca (o con E junto a ella) y cruza a la planta 6. El aterrizaje es (2.5 · 13.5), zona `torre_escalera_secreta`. La llegada tiene `stairAutoRearmNeeded` y **no rebota** sola: hace falta moverse > 0.85 losas para rearmar la escalera. La vuelta por E desde la llegada o caminando sobre el origen sube a (3.5 · 16.5); al salir de la boca el jugador no es reenviado.
- **Cancela de hierro** (muro x5, casilla (5,13)). En la geometría C3 sigue siendo `W`; el runtime la abre sólo con `shelfOpen`. Cerrada detiene a Álvar en gx ≈ 4,73. Desde el descanso de la escalera, E la abre (`gateOpen`). Al cruzar a la nave (`torre_camara_seshat`) y alejarse > 0,85 de la cancela, se cierra a su espalda con aviso. Su imagen cerrada, la abierta (`cryptGate(c, true)`) y el sillón de muro se gestionan por estado; la boca abierta del muro sólo se muestra con la cancela abierta.
- **Pestillo interior** (5.42 · 12.15, en la cara de la nave del muro x5). Se alcanza desde el lado Cámara (p. ej. (6.5 · 12.5)); E corre el pestillo (`gateOpen: true`, `gateLatched: true`). Mientras está prendido, la cancela no se autocierra. Al pisar la escalera se suelta el pestillo pero la cancela permanece abierta; al volver a entrar en la nave vuelve a cerrarse. Desde el lado de la nave el pestillo está siempre disponible si la boca está abierta: no hay estado de encierro.
- La entrada de pruebas F1 a la Cámara sigue en (8.5 · 8.5). Con el sello armado y la boca abierta se puede salir por el pestillo; con el sello cerrado no hay indicación de pestillo. F1 conserva sus siete botones de planta.

### Arte del mecanismo

En `TowerArt.ts`: `southShelfOpening` (boca de piedra fría, pozo y cinco peldaños), `southShelfLeaf` (hoja de castaño liberada y abatida) y `cryptGate(c, open)` con variante abierta (hoja recogida a la jambra y umbral frío). En `C3Art.ts`: referencias públicas `shelfClosed`, `shelfOpening`, `shelfLeaf`, `cryptGate`, `cryptGateOpen`, `cryptLatch`; las nuevas piezas nacen ocultas y se muestran sólo cuando el estado lo permite. Prefijo de recorte `c3_torre_estante_*` ya existente y `c3_camara_*`; el primer plano reconoce boca y hoja, conserva la legibilidad y restituye textura y alfa al salir. No hay luces nuevas ni cambio de luz/sospecha: a Completas las plantas 3–5 mantienen 70/136, 50/182 y 34/200 y la 6 mantiene 34/146; con la boca abierta sólo se suma la losa nueva (3,16), en sombra (34/201). El alcance nocturno sigue en 4,5/2 y el monje técnico alerta en Cámara restringida.

## Plano de fábrica antiguo

`src/ui/PlanFabrica.ts` · `createPlanFabrica()`: documento SVG en modal y cuaderno. Mismo contorno de 18 × 18, mismo Vestíbulo, Archivo y escalera mayor al este que el plano de uso, mismo muro sur y, al extremo sur de la 2.ª altura, la boca (4) del tramo que el plano de uso dibuja como macizo. En el corte de fábrica aparecen las tres alturas sobre rasante y, bajo el nivel −1, la estancia abovedada de 16 × 16 sin ventanas; el trazo discontinuo marca el tramo omitido. Textos visibles: «DOCUMENTO DE ENSAYO · A.6.7», «PLANTA DE FÁBRICA · 18 × 18», «ESTANCIA ABOVEDADA · NIVEL −1», «Trazo discontinuo: tramo de fábrica omitido en el plano de uso, bajo el muro sur» y las referencias comunes. No menciona Seshat, Paleta ni M6.

Se expone **sólo** desde `#btn-trial-plan` de F1 en modal y, si se abre desde ese modal, en el cuaderno; o en el cuaderno cuando `armed` está activo. No entra en `pistas`, `readables`, `anchors`, inventario ni contador de pistas; no es combinable. Mirarlo no abre nada ni cambia estado (comprobado antes/después en las nueve combinaciones de resolución/zoom). El plano de uso de M2 es byte a byte idéntico a la base y sigue sin sótano, Cámara, Seshat, estante sur, escalera secreta ni M6. Procedencia y forma de obtención del antiguo quedan abiertas para D; se integrará en el relato de D/M6, no ahora.

## Recorrido real del acceso final (Chrome, 1366 × 768, 3×, Sexta)

**14,1 s** de sesión activa (medición de `verificar-a67`; no incluye lectura humana). Teclado real para andar y E real; las posiciones de captura y los intentos fallidos usan `switchFloor` declarado.

| Paso | Medio | Resultado |
|---|---|---|
| Nueva partida / antes de M2 sin ensayo | `prepare`, E, clic real | estante cerrado, sin prompt, sin hueco; las tentativas no cambian estado |
| F1 → pestaña de ensayo → `#btn-mechanism-arm` | clic real en DOM | `armed: true`, `shelfOpen: false`; aparece el gesto provisional |
| E ante el estante | tecla E real | `shelfOpen: true`; boca visible; losa transitable; 14 enlaces de jugador (12 públicos + 2 secretos) |
| S sostenida | teclado real | baja a planta 6 en (2.5 · 13.5), `torre_escalera_secreta`; 700 ms de espera sin rebote |
| D hasta choque | teclado real | muro x5/cancela cerrada detiene en gx 4,73; prompt de cancela |
| E | tecla E real | `gateOpen: true`, `gateLatched: false`; la cancela se abre |
| D sostenida | teclado real | cruza a la nave; al alejarse se cierra a la espalda; `gateOpen: false` |
| D + W | teclado real | recorre (9.5 · 8.5) en `torre_camara_seshat`; cámara/apoyo estables (251 muestras, 0 px y 0,50 px) |
| A + W hasta (6.5 · 12.5) | teclado real | prompt «Correr el pestillo interior» |
| E | tecla E real | `gateOpen: true`, `gateLatched: true` |
| S + A sostenida | teclado real | cruza la cancela y la escalera sube a planta 5 en (3.5 · 16.5) |
| W sostenida | teclado real | sale a (3.5 · 15.39) y permanece en el Observatorio; boca abierta y escalera rearmada |

**Tentativas fallidas declaradas:** E sin armar; E repetida sin armar; clic real sobre el estante cerrado; E con llave (`llave_biblioteca`, `llave_maestra`) y plano de uso (`mapa_biblioteca`) sin armar; después de M2 sin ensayo: 12 enlaces públicos, sin prompt ni cambio con E. Resultado: ninguna abre ni cambia de planta.

**Enlaces activos:** con el acceso abierto el jugador tiene 14 enlaces transitables, pero `mapData.stairs` y `buildMonkContext().stairs` siguen en 12; `nextStair(5,6)` y `nextStair(6,5)` son `undefined`; las 165 paradas de reparto, la ruta técnica y los 14 monjes no pisan la planta 6.

## Oclusión, textura y clic

- Estante cerrado delante (3.5 · 15.5) → `cutaway` lo recorta (`c3_torre_estante_sur`) y, lejos (8.5 · 12.5), queda sin recorte, alfa 1 y textura original. Boca y hoja ocultas.
- Boca abierta: boca y hoja están visibles y entran en el recorte de primer plano; al alejarse, ambas recuperan textura original y alfa 1; el estante cerrado permanece oculto. Capturas 12 y 13.
- Clic real sobre la boca visible y opaca resuelve la escalera y desciende a la Cámara (no se queda en la losa de suelo).
- El clic real sobre el estante cerrado no abre.

## Guardado y recarga real (Chrome)

Cinco casos con `saveToSlot` + recarga real de página + «Continuar partida»; la ranura original no se reescribe al leer:

| Caso | Ranura | Estado persistido | Comprobado tras recargar |
|---|---|---|---|
| Observatorio (8.5 · 11.5), mecanismo armado y boca cerrada | slot1 | `armed:true, shelfOpen:false` | planta 5, zona, llaves, vigor 58, sospecha 5, reloj, candil, F1 de 7 botones; estante cerrado visible; boca oculta |
| Observatorio (3.5 · 15.5), boca abierta | slot2 | `armed:true, shelfOpen:true` | planta 5, boca visible y estante oculto, (3,16) transitable, 14 enlaces de jugador |
| Cámara en la nave, cancela cerrada tras entrar | slot3 | `shelfOpen:true, gateOpen:false` | planta 6, zona `torre_camara_seshat`, misma posición; el pestillo sigue operativo y devuelve la cancela prendida |
| Cámara en (6.5 · 12.5), pestillo corrido | slot1 | `gateOpen:true, gateLatched:true` | planta 6, misma posición y estado; se cruza la cancela y se sale |
| Escalera secreta en (2.5 · 13.5) | slot2 | `shelfOpen:true` | planta 6, llegada; no rebota; E sube al Observatorio (3.5 · 16.5) |

Compatibilidad: una ranura **a65-v1** con `mechanism` ausente carga en Observatorio (8.5 · 11.5), con sello cerrado, índice técnico 23, sin reescribir la ranura. Una ranura **sin marca** con índice técnico antiguo 8 se migra a 23, carga con sello cerrado y tampoco reescribe. Un `mechanism` incoherente (`armed:false, shelfOpen:true`) se rechaza sin tocar el mundo. Capturas 15–24.

## M1 y M2 completas · recorrido realmente jugado y límites

Sesión nueva de Chrome sobre C3, **19,2 s** activos (sin contar lectura humana):

1. E real en la celda anota `nota_celda`. Se anotan las **14 inspecciones** con clic real sobre el objeto tras colocarse en una losa alcanzable preparada con `switchFloor` (no se camina desde la celda entre pruebas).
2. Se combinó a propósito una pareja equivocada (falla y no resuelve); después: Frasco de agallas + Atril con pigmento; Celador sin «Presentar pruebas»; Cerradura del Scriptorium + Nota arrugada → `archivo_reservado` abierto por deducción; Registro de préstamos + Atril con pigmento; «Presentar pruebas» al Celador → **M1 resuelta**.
3. Las dos únicas fuentes de la Torre se inspeccionaron con clic real: `mapa_biblioteca` en (3.5 · 8.5), planta 3, `torre_vestibulo` y `tratado_prohibido` en (13.5 · 8.5), planta 3, `torre_archivo`. Se combinaron Plano de uso + Tratado prohibido y Recibo de aceite + Borrador con trazos; «Entregar el folio» al Prior → **M2 resuelta**.
4. Recarga real de página + Continuar: ambas resoluciones siguen en true; inventario con «Plano de uso de la Torre… Entregada al Prior»; cuaderno «Investigaciones resueltas».
5. **Sin estado de ensayo después de M2**: en el Observatorio el estante sigue cerrado, sin prompt, sin hueco, 12 enlaces, fondo del E inocuo; el cuaderno normal no ofrece el plano de fábrica.

Capturas `m1m2-01-catorce-inspecciones-1366.png`, `m1m2-02-m1-resuelta-1366.png`, `m1m2-03-m2-torre-planta-baja-1366.png`. Rastro completo en `resultados.json` → `evidence.m1m2`.

**Límites de esta prueba:** las inspecciones, el Celador y el Prior usan posiciones alcanzables preparadas (`switchFloor`) y el libro se dispara con clic/teclado reales; no es una partida desde la celda caminando de punta a punta, ni se resuelve M1 por conversación entera en esta traza (lo cubre la batería histórica). La duración es de automatización, no de juego humano. El plano de fábrica no se obtiene en M2 y no entra en la partida.

## Capturas (103 PNG)

- **Recorrido, intentos, oclusión y recargas (01–24)**: `01-f1-siete-plantas-y-ensayo-1366.png`, `02-estante-cerrado-sin-pistas-1366.png`, `03-observatorio-armado-antes-de-accionar-1366.png`, `04-observatorio-boca-abierta-3x-1366.png`, `05-camara-llegada-escalera-secreta-3x-1366.png`, `06-cancela-cerrada-3x-1366.png`, `07-cancela-abierta-3x-1366.png`, `08-camara-interior-cancela-cerrada-3x-1366.png`, `09-camara-nave-recorrida-3x-1366.png`, `10-pestillo-interior-3x-1366.png`, `11-observatorio-vuelta-3x-1366.png`, `12-oclusion-estante-cerrado-delante-1366.png`, `13-oclusion-boca-abierta-delante-1366.png`, `14-camara-entrada-pruebas-f1-1366.png`, `15..24-recarga-…-antes/despues-1366.png`.
- **Resoluciones y zooms (54)**: para cada combinación —1366 × 768 con 2×, 3× y 4×; 1920 × 1080 con 3×, 4× y 6×; 2560 × 1440 con 4×, 6× y 8×— hay `art-estante-boca-…`, `art-escalera-secreta-…`, `art-cancela-cerrada-…`, `art-cancela-abierta-…`, `art-pestillo-interior-…` y `art-plano-fabrica-modal-…`, con nombre `…-{ancho}x{alto}-{zoom}x.png`. Sin rótulos de depuración (C3Art y F1 ocultos salvo el modal del documento).
- **Seis franjas (12)**: `franja-01-laudes…` a `franja-06-maitines…`, para `estante` y `camara`, 1366 × 768, 3×.
- **Candil (8)**: `candil-01…` a `candil-08…`, Sexta y Maitines, con y sin candil, en estante abierto y Cámara.
- **Planos y cierre (5)**: `plano-fabrica-cuaderno-1366.png`, `art-estante-cerrado-referencia-1366.png`, y las tres `m1m2-…`.

## Límites y pendientes

- **Aprobación.** El usuario aprueba A.6.7 sin ajustes el 17 de diciembre de 2026 y autoriza su cierre. Se aprueban el estado de ensayo, el gesto provisional de E, el acceso, la cancela, el pestillo, el arte de boca y hoja, la cancela abierta, el plano de fábrica antiguo y la evidencia descrita. Cualquier ajuste posterior obliga a repetir las pruebas afectadas. Se actualizan plan, relevo, decisiones, guion, dirección artística y atlas.
- **Arte subjetivo.** La boca, la hoja, la cancela abierta y el pestillo son pixel art procedural por capas y quedan aprobados dentro del conjunto de A.6.7.
- **M1/M2**: las posiciones de inspección se preparan con `switchFloor`; no se camina desde la celda entre cada una. La duración es de automatización.
- **Rendimiento prolongado**: no se mide aquí; queda para la auditoría 10. El paquete principal crece a 2 154 734 bytes.
- **Compatibilidad**: las partidas a65-v1/sin marca son reproducciones generadas por el exportador, no binarios históricos de localStorage de una sesión real. La migración heredada sigue cubierta por la suite histórica.
- **Relato abierto de M6**: cómo recupera el jugador el texto bajo llave, texto exacto de la cifra, operación definitiva del estante y procedencia/obtención del plano de fábrica antiguo. A.6.7 sólo deja el estado de ensayo y el gesto provisional; no resuelve nada de esto ni inicia M6.
- **No se reabren** A.6.4, A.6.5, A.6.6 ni el anexo inerte; no se tocan `data/abbey_map.json`, `data/rutas_a62.json`, pistas, diálogos, objetivos, reglas ni horarios.

## Cómo reproducir

```text
node tools/actualizar-a67-datos.mjs
npm test
npx tsc --noEmit
$env:TEMP = (Resolve-Path .tmp).Path; $env:TMP = $env:TEMP; npm run build
node tools/verificar-a67.mjs
npm run test:browser
```

`tools/verificar-a67.mjs` abre su propio servidor Vite local y Chrome (o `ABBEY_BROWSER_PATH`), no modifica el juego y reescribe esta carpeta de evidencia (conserva `LEEME.md`). `referencias/A.6.5/`, `referencias/A.6.6/`, `tools/verificar-a65.mjs`, `tools/verificar-a66.mjs` se conservan como evidencia histórica; los verificadores antiguos no se han vuelto a ejecutar para no reescribir su evidencia.
