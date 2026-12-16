# Reglas de trabajo del proyecto (Vibecoding)

1. **Idioma y enfoque:** Háblame siempre en español y prioriza diseño de juego, jugabilidad, atmósfera y opciones de prueba cuando sean relevantes. No me muestres bloques de código salvo que yo lo pida expresamente.
2. **Prototipo web primero:** Mantén un prototipo web jugable (Phaser 3 + TypeScript + Vite) que arranque rápido en el navegador y se apoye en archivos JSON en `data/` para horarios, salas, diálogos y parámetros.
3. **Un hito cada vez:** No adelantes sistemas de fases futuras hasta validar el hito actual en el navegador. Realiza las comprobaciones disponibles y reserva para el usuario las valoraciones subjetivas previstas en el plan.
4. **Panel de pruebas visible:** Mantén siempre un panel discreto en pantalla (plegable con `F1` o botón) para cambiar la hora del día, alternar vistas de depuración (colisiones, visión, rutas) y probar variantes sin fricción.
5. **Transparencia ante dudas:** Si dos enfoques cambian sustancialmente la experiencia de juego, consúltame antes de elegir. Para decisiones reversibles con criterios verificables que no cambien sustancialmente la experiencia, elige, prueba e informa.

## Continuidad entre chats

Prioriza el acabado gráfico de los escenarios. Aplica el [estándar visual híbrido](docs/ESTANDAR_VISUAL.md) en los hitos artísticos. Al iniciar cada fase recomienda modelo y esfuerzo según la [guía de dirección](docs/DIRECCION_DE_HITOS.md). Entrega un único prompt para el siguiente paso cuando corresponda y prioriza el hito activo y consulta sus dependencias cuando sea necesario.

Al comenzar un hito, localiza su alcance y prueba de cierre en [el plan](docs/PLAN_DESARROLLO.md). Consulta solo los apartados pertinentes de [decisiones](docs/DECISIONES_DISENO.md), [guion y misiones](docs/GUION_Y_MISIONES.md) o [dirección artística](docs/DIRECCION_ARTISTICA.md). La lámina de referencia está enlazada en la guía artística.

Distingue el juego actual del diseño aprobado y de las propuestas abiertas. Al cerrar un hito, anota en el plan qué se verificó y qué queda pendiente. Si el usuario aprueba un cambio de criterio, actualiza el registro de decisiones y el documento afectado.
