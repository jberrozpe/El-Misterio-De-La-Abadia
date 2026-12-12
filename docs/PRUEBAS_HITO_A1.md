# Pruebas del Hito A.1

Usa Node.js 22.18 o posterior. Instala las dependencias con `npm ci`.
Si el entorno de Codex solo expone `pnpm`, puedes ejecutar los mismos comandos sustituyendo `npm` por `pnpm dlx npm@11`.

| Comando | Resultado |
|---|---|
| `npm test` | Ejecuta las pruebas rápidas de guardado, alcance, rutas y deducción. |
| `npm run test:browser` | Abre Chrome en un perfil temporal y prueba los controles, el almacenamiento y la escolta. Cada caso usa su propia partida. |
| `npm run build` | Comprueba TypeScript y genera la versión de producción. |
| `npm run dev` | Abre en el navegador la dirección que indica Vite y haz las comprobaciones de juego. |

Las pruebas de navegador usan Google Chrome instalado. Para usar otro ejecutable de Chromium, indica su ruta absoluta en la variable de entorno `ABBEY_BROWSER_PATH`. La batería arranca su propio Vite y coloca al jugador y a algunos monjes en ubicaciones de prueba para aislar las situaciones.

## Comprobaciones a mano

1. Empieza una partida. Acércate al pupitre con **W** y examina la nota con **E** o con un clic. Abre el cuaderno con **Tab**, comprueba que la nota figura y recarga. **Continuar partida** debe recuperarla. Habla con el Celador de día, pregunta por la ronda y repite la recarga con su testimonio.
2. Desde una partida nueva, avanza a **Maitines**. Dentro de la celda, mantén **D** y después **W** hasta la esquina que da a la celda del Prior. Acércate cuanto permita la pared. **E** y un clic sobre el Prior deben dejar la llave donde está. Ve por el corredor, entra por la puerta de su celda con el candil apagado y acércate a la cama para sustraerla. El aviso confirma el robo y la partida se guarda.
3. Guarda con la llave en la ranura I desde **Esc**. Después de recargar, comprueba que la llave sigue contigo con el indicador del panel **F1**. Empieza una partida nueva, guárdala en la ranura II y alterna ambas cargas. En la ranura II no deben aparecer ni la llave ni las notas de la I. El autoguardado pertenece a la partida activa y cada ranura manual conserva su instantánea.
4. Recoge el folio del altar antes de cerrar la intrusión. Conserva también un indicio como el recibo de la Botica o el testimonio del Monaguillo. El Prior aún no debe ofrecer la entrega del folio. Examina la cerradura del Scriptorium desde el claustro. Combínala con la nota del claustro, relaciona esa deducción con el cirio del coro y presenta el resultado al Celador o al Bibliotecario. En la Biblioteca, examina el plano y sigue la alfombra carmesí. Puedes usar la llave maestra para abrir la Sala Secreta y examinar el tratado. Combina el folio con uno de sus indicios y presenta la prueba al Prior. Recarga y comprueba que el cuaderno dice **Resuelto**.
5. Deja que un monje despierto te vea en una zona restringida. Durante la escolta, prueba **Siguiente hora**, **Esc**, **Tab**, movimiento y clics. El monje debe llevarte a la celda y aplicar una vez los 25 puntos de sospecha. Si se alcanza el cambio natural de hora durante la escolta, el trayecto debe seguir y mantener la penalización. **F1** debe seguir abriendo el panel de pruebas.

Un guardado de la versión anterior se puede cargar con las pistas, el reloj y la posición disponibles. Las llaves de esa versión no se escribían en el guardado. Un cierre antiguo sin pruebas suficientes vuelve a quedar abierto y conserva los hallazgos válidos.
