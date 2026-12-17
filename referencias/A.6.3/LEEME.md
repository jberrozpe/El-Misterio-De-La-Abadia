# A.6.3 · Evidencias de verificación

**Fecha:** 17 de diciembre de 2026. **Estado:** implementado, verificado, aprobado por el usuario y cerrado.

## Resultado de los comandos

| Comando | Resultado |
|---|---|
| `npm test` | 29/29 pruebas de lógica. |
| `npx tsc --noEmit` | Correcto, sin errores. |
| `npm run build` | Correcto. En este Windows, con el servidor Vite local ya escuchando, esbuild no podía borrar su temporal de `%TEMP%`; se ejecutó con `TEMP` y `TMP` apuntando a `.tmp` del proyecto y terminó sin errores. El paquete principal resultante mide 2 087,35 kB (aviso habitual de Vite por tamaño). |
| `node tools/verificar-a63.mjs` | **54/54** comprobaciones en Chrome 159 con servidor Vite local, viewport 1366 × 768 y capturas adicionales a 1920 × 1080 y 2560 × 1440. |
| `npm run test:browser` | **49/49** pruebas históricas de Chrome, con las expectativas C3 actualizadas a la Torre. |

## Archivos

- `resultados.json`: detalle de las 54 comprobaciones de A.6.3, hora, versión de Node y Chrome.
- `recorrido-a-pie.json`: estado preparado, puntos muestreados del recorrido con teclado y estado final de M2.
- `guardado-migracion.json`: comparación de guardados en Vestíbulo y Archivo, carga de la instantánea C3 v2 con 54 puertas y rastro del anexo, y simulación de la agenda del Bibliotecario.
- `01`–`12`: traza principal a 1366 × 768 (Scriptorium, Galería, Vestíbulo, plano, puerta, desvío al Aula, apertura por deducción, atriles, regreso, Prior y entrega).
- `13`–`16`: recargas reales en Archivo y Vestíbulo, partida v2 recolocada y regresión del mapa original.
- `17`–`24`: plano en modal y cuaderno, arco bajo a 4×, pasillo, estantes y escala de mano, atril del sur a zoom normal y 4×. Todas sin rótulos de depuración.
- `25`–`28`: revisión adicional a 1920 × 1080 y 2560 × 1440.

## Límites de la evidencia

- El recorrido principal parte de una partida C3 nueva en Sexta con la llave del Scriptorium, siete pruebas laterales y los agentes apartados como estado preparado. No se caminó desde la celda ni se resolvió M1 entera por diálogo en esa traza.
- La entrega final al Prior usa su ubicación preparada junto al Scriptorium y la resolución de M1 preparada. La conversación y el clic de entrega sí son reales en la interfaz.
- La instantánea antigua es una reproducción fiel del formato C3 v2 de A.6.2 (54 puertas, sin `routeTestMonk`), generada desde el propio juego; el repositorio no guarda una partida binaria original de localStorage.
- El arte de Archivo, atriles, escala, arco y plano es provisional de infraestructura; no es el acabado de A.6.5.
