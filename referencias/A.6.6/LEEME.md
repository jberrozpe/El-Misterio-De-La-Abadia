# A.6.6 · Sótano y Cámara de Seshat · evidencia

**17 de diciembre de 2026 · estado: implementado, verificado, aprobado sin ajustes y cerrado.**

Esta carpeta acredita la implementación, verificación y cierre de A.6.6. A.6.5 permanece aprobado y cerrado. La aventura sigue terminando en la entrega del folio de M2: la Cámara de Seshat solo es accesible desde F1 y los dos enlaces reservados están fuera de `stairs`. El siguiente hito es A.6.7.

## Entorno

- Windows 11 Home Insider Preview 10.0.26320; Node v24.22.3; npm 11.19.1.
- Chrome 159.0.8154.59 con Playwright-core 1.66.0; Vite local en `127.0.0.1` con puerto efímero.
- Vite 6.4.6, TypeScript 5.9.3, Phaser 3.90.0.
- Base comprobada: rama `main`, HEAD `39abffb` (cierre documental de A.6.5 en `f822f1d`, más `7126b7f` de orientación de M2 y `39abffb` de documentación). La versión de juego de partida es `c4e33fa`.
- `npm run build` se ejecutó con `TEMP` y `TMP` en `.tmp/` del proyecto.

## Comandos y resultado

| Comando | Resultado |
|---|---|
| `node tools/actualizar-a66-datos.mjs` | Idempotente. C3 pasa a siete plantas, añade iluminación y accesos de la planta 6 y reserva dos enlaces sellados fuera de `stairs`. |
| `npm test` | **47/47**: 40 pruebas previas con los recuentos C3 actualizados y 7 nuevas de A.6.6 en `tests/a66.test.mjs`. |
| `npx tsc --noEmit` | Correcto. |
| `npm run build` | Correcto en 3,72 s, aviso habitual de Vite por tamaño. Paquete principal `dist/assets/index-BYlFt0XV.js`, **2 131 940 bytes**. |
| `node tools/verificar-a66.mjs` | **36/36** comprobaciones en Chrome con servidor Vite local; **34 PNG** y `resultados.json`. |
| `npm run test:browser` | **48/49** en la pasada completa; la única incidencia fue el arnés de recuento de plantas (usaba `fromGx` de una escalera inexistente en la planta 6). Corregido y repetido solo ese caso: **1/1**. Las otras 48 pruebas históricas no se repitieron. |

`resultados.json` contiene las 36 comprobaciones con grupo, nombre, resultado y detalle, la traza del recorrido real, la evidencia de recorte, luz/percepción, guardado, compatibilidad y las nueve capturas de resolución.

## Planta nueva y sello

- **Planta 6 · Torre · Cámara de Seshat.** 16 × 16 exteriores, origen C3 (74,2), envolvente global x74–89 / y2–17 inscrita en x73–90 / y1–18. `buildingId: torre`, `style: tower`, `elevation: -1`, `shortName: Cámara de Seshat`, `debugEntry: torre_camara_seshat`.
- **Interior x1–14 / y1–14.** Anillo exterior de muro continuo; 180 losas transitables tras descontar el muro interior de la escalera y las piezas de piedra.
- **Zonas.** `torre_camara_seshat` (Cámara de Seshat, x1–14 / y1–14) y `torre_escalera_secreta` (Escalera secreta, x1–4 / y11–14). Mismo acceso que la Torre: abiertas de día, restringidas en Completas y Maitines.
- **Caja de la escalera.** Ocupa (1–4, 11–14), abre a la nave por el único hueco de la fila 10 en (3,10) y queda separada por el muro interior x5 / y10. El arco bajo de piedra se dibuja en el hueco sin colisión adicional. La llegada de pruebas es **(2.5 · 13.5)**, en el zócalo suroeste.
- **Soportes y plinto.** Cuatro soportes de piedra en (4,2), (11,2), (4,9) y (11,9). Plinto central vacío de 2 × 2 losas en (7–8, 5–6), elevado en tres gradas; sin objeto, lectura, señal ni inscripción. El resto de la nave queda despejado alrededor.
- **F1.** Siete botones de planta, de `btn-floor-0` a `btn-floor-6`; el séptimo muestra «Cámara de Seshat». Nuevo punto de entrada de pruebas `torre_camara_seshat` en **(8.5 · 8.5)**, con zona `torre_camara_seshat`. `torre_escalera_secreta` no tiene teletransporte propio.
- **Sello.** `stairs` conserva exactamente sus 12 enlaces y ninguno toca la planta 6; `nextStair` no encuentra ruta entre 5 y 6. En `sealedLinks`, fuera de `stairs`, quedan reservados:
  - `torre_escalera_secreta_bajar`: 5 → 6, boca del Observatorio **(3.5 · 16.5)** → llegada **(2.5 · 13.5)**.
  - `torre_escalera_secreta_subir`: 6 → 5, llegada **(2.5 · 13.5)** → boca **(3.5 · 16.5)**.
  - Ambos con `kind: stairs`, `direction` correspondiente y `state: sealed`.
- **Lo que falta para A.6.7.** Convertir esos dos objetos sellados en enlaces activos y recíprocos, abrir la losa del estante sur en la planta 5 sin reabrir M2, añadir la condición de misión que libere el mecanismo y hacer operativo el pestillo interior. El estante sur de (3,16) sigue siendo `H`, con su arte y su penumbra actuales. Nada de esto se activa en A.6.6.

## Cámara, arte y luces

- **Paleta y superficie.** `TowerFinish` gana `crypt`. `towerFloor(...,'crypt')` pinta losas frías de mayor formato en coordenadas del mundo, con vetas minerales y juntas sin damero dominante. `towerWall(...,'crypt')` usa la sillería de `C3Materials`, la gradúa a gris azulado por luminancia y limita la humedad al zócalo (y 69–102 del lienzo de muro). No hay ventanas ni motivos exteriores.
- **Bóveda.** `cryptVault` (900 × 520) es una capa de fondo en (-450,-10) con plementos en penumbra, marco perimetral, cuatro arcos entre soportes, cuatro nervios diagonales a una clave central y nervios cortos a muros. La piedra alterna brillo y surco, sin motivos figurados.
- **Piezas originales.** `cryptPier` (basa, fuste, collarino, capitel y ábaco), `cryptDais` (tres gradas, cuerpo y losa superior vacía), `cryptLowArch` (arco bajo con jambas y dovelas), `cryptStairs` (siete peldaños desde la llegada hacia la cancela), `cryptGate` (cancela de hierro en el muro x5) y `cryptLatch` (pestillo mural de hierro). Todas se construyen por capas en `TowerArt.ts` y se integran en `C3Art.decorateCrypt`.
- **Recorte.** Las claves `c3_camara_*` usan el mismo óvalo temporal 32 × 44 que las piezas estrechas de la Torre. `verificar-a66` confirma recorte activo al pasar tras el plinto central, un soporte y un sillar, y restitución de textura y alfa 1 al salir. La escalera está en capa de suelo (`depth -1482`) para no ser recortada bajo Álvar; cancela y pestillo están montados en el muro x5 y se retiran con él.
- **Luces.** Solo en la planta 6: `luz_camara_seshat_umbral` (2.5 · 12.5, radio 96), `luz_camara_seshat_centro` (8.5 · 7.5, radio 122) y `luz_camara_seshat_norte` (12.5 · 2.5, radio 108), las tres `candle` y `#ffb45c`. A Completas la planta 6 tiene 34 celdas en luz y 146 en sombra; las plantas 3, 4 y 5 conservan 70/136, 50/182 y 34/200. El alcance nocturno sigue en 4,5 en luz y 2 en sombra en las cuatro plantas.
- **Lo que no se añadió.** Sin Paleta, objetos sobre el plinto, `readables`, pistas, objetivos, diálogos, textos, inscripciones, cifras, jeroglíficos, iconografía nueva ni destellos. La cancela y el pestillo no tienen interacción. El plano de uso no se ha tocado.

## Recorrido real en Chrome (1366 × 768, zoom 3×, Sexta)

La traza principal parte de la entrada de pruebas y usa teclado real para andar y un clic real para una losa visible. Las colisiones, el recorte, la percepción, el guardado y las vistas de arte usan posiciones preparadas cuando el resultado no depende de cómo se llegó.

| Paso | Medio | Resultado |
|---|---|---|
| F1: botón Cámara de Seshat | clic en el panel | planta 6, `torre_camara_seshat`, (8.5 · 8.5) |
| Entrada (8.5 · 8.5) → losa visible (6,8) | clic real | (6.564 · 8.500), sin obstáculos |
| Entrada → (3.5 · 8.5) | A sostenida | fila 8 libre al oeste; evita el plinto |
| (3.5 · 8.5) → (3.5 · 12.5) | S sostenida | cruza el único arco (3,10) y entra en `torre_escalera_secreta` |
| (3.5 · 12.5) → (2.5 · 13.5) | A y S sostenidas | llegada suroeste; cancela, peldaños y pestillo a la vista; sin interacción |

- **Colisiones reales.** El plinto detiene a Álvar por sus cuatro lados en gy≈7.27 / gx≈6.73 / gy≈4.73 / gx≈9.27; el soporte de (4,2) lo detiene en gx≈3.73; el muro x5 de la escalera en gx≈6.27 y el muro sur en gy≈14.73.
- **Cámara y apoyo.** En 22 muestras de marcha, el error máximo de cámara y de apoyo queda dentro de los umbrales de A.6.5 (≤6 px y ≤2 px).
- **Sello en Chrome.** El estante sur no ofrece E, no abre modal ni pista, no tiene marcador y no hay enlace 5→6. `document.body.innerText` con F1 plegado no contiene «Cámara de Seshat», «Seshat», «escalera secreta» ni «sótano».
- **A65 y anteriores.** Una copia de guardado con `revision: 'a65-v1'` carga en Observatorio sin reescribir la ranura y conserva el índice técnico 23. Los guardados nuevos siguen en versión 2, layout `c3-v1` y revisión `a65-v1`; no hizo falta migración nueva.

## Guardado y recarga

Recarga real de página tras guardar en:

- **Cámara (6.5 · 8.5)**: planta, zona `torre_camara_seshat`, llaves, vigor, sospecha, reloj, candil y ranura intacta.
- **Observatorio (8.5 · 11.5)**: planta, zona `torre_observatorio`, mismos datos y ranura intacta.

Las capturas antes/después están en `recarga-camara-*.png` y `recarga-observatorio-*.png`. La ranura antigua `a65-v1` se probó también sin reescritura.

## Catálogo de imágenes (34 PNG)

**F1 y arte general**

- `01-f1-siete-plantas-1366.png` — panel F1 con los siete botones y la Cámara activa.
- `arte-01-camara-llegada-3x-1366.png` — muestra piloto a 1366 × 768 y 3×, Sexta, sin rótulos de depuración.
- `arte-02-camara-entrada-2x-1366.png` — vista amplia de la nave desde la entrada.
- `arte-04-escalera-llegada-3x-1366.png` — llegada suroeste, peldaños, arco, cancela y pestillo.

**Recorte antes / durante / después**

- `recorte-plinto-antes-1366.png`, `recorte-plinto-durante-1366.png`, `recorte-plinto-despues-1366.png`.
- `recorte-sillar-antes-1366.png`, `recorte-sillar-durante-1366.png`, `recorte-sillar-despues-1366.png`.

**Sello, luz y candil (1366 × 768, 3×)**

- `sello-observatorio-estante-1366.png` — estante sur sin interacción, destello ni cambio de planta.
- `luz-01-laudes-camara-1366.png` … `luz-06-maitines-camara-1366.png` — seis franjas, misma cámara.
- `candil-01-sexta-sin-1366.png`, `candil-02-sexta-con-1366.png`, `candil-03-maitines-sin-1366.png`, `candil-04-maitines-con-1366.png`.

**Guardado y recarga real**

- `recarga-camara-antes-1366.png`, `recarga-camara-despues-1366.png`.
- `recarga-observatorio-antes-1366.png`, `recarga-observatorio-despues-1366.png`.

**Resoluciones y zooms, misma cámara de entrada**

- 1366 × 768: `camara-1366x768-nivel1-2x.png`, `...nivel2-3x.png`, `...nivel3-4x.png`.
- 1920 × 1080: `camara-1920x1080-nivel1-3x.png`, `...nivel2-4x.png`, `...nivel3-6x.png`.
- 2560 × 1440: `camara-2560x1440-nivel1-4x.png`, `...nivel2-6x.png`, `...nivel3-8x.png`.

## Límites y pendientes

- **Aprobación.** El usuario aprueba A.6.6 sin ajustes el 17 de diciembre de 2026 y autoriza su cierre. Se aprueban la composición, la bóveda, los materiales, el plinto, la escalera, la cancela y el pestillo, el encuadre y las luces descritos. Cualquier ajuste posterior obligaría a repetir las pruebas afectadas.
- **La traza a pie es de inspección F1**, no una ruta de juego. Parte de (8.5 · 8.5) y termina en (2.5 · 13.5) recorriendo teclado y un clic; no prueba un descenso desde el Observatorio porque está deliberadamente sellado.
- **Posiciones preparadas.** Colisiones, recorte, percepción, guardado, seis franjas, candil y resoluciones usan `switchFloor` o un estado equivalente cuando el resultado no depende de cómo se llegó. Las mediciones de luz recorren las cuatro plantas con el reloj detenido en Completas.
- **Partidas heredadas.** La compatibilidad `a65-v1` se prueba con una copia generada por el propio exportador, no con un binario de `localStorage` de una sesión histórica. La suite de lógica cubre el formato v2 y la migración heredada se mantiene sin cambios. La batería histórica completa se ejecutó una vez; tras corregir el arnés de la planta 6 se repitió únicamente la prueba afectada, no las 48 restantes.
- **Rendimiento prolongado.** No se mide aquí; queda para la auditoría 10. El paquete principal crece a 2 131 940 bytes.
- **Límite de arte.** Las piezas son pixel art procedural y por capas sin atlas externos; no se ha buscado todavía una segunda opinión subjetiva del usuario. La humedad se limita al zócalo y la bóveda es una capa de penumbra y nervios, no geometría 3D real.

## Cómo reproducir

```text
node tools/actualizar-a66-datos.mjs
npm test
npx tsc --noEmit
$env:TEMP = (Resolve-Path .tmp).Path; $env:TMP = $env:TEMP; npm run build
node tools/verificar-a66.mjs
npm run test:browser
```

`tools/verificar-a66.mjs` abre su propio servidor Vite local y Chrome (o `ABBEY_BROWSER_PATH`), no modifica el juego y reescribe esta carpeta de evidencia. `referencias/A.6.5/` y `tools/verificar-a65.mjs` se conservan sin tocar.
