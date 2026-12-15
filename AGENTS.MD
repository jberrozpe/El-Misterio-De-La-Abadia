# Reglas de trabajo del proyecto (Vibecoding)

1. **Idioma y enfoque:** Háblame siempre en español, en términos de diseño de juego, jugabilidad, atmósfera y opciones de prueba. No me muestres bloques de código salvo que yo lo pida expresamente.
2. **Prototipo web primero:** Mantén un prototipo web jugable (Phaser 3 + TypeScript + Vite) que arranque rápido en el navegador y se apoye en archivos JSON en `data/` para horarios, salas, diálogos y parámetros.
3. **Un hito cada vez:** No adelantes sistemas de fases futuras hasta que el hito actual esté validado en el navegador.
4. **Panel de pruebas visible:** Mantén siempre un panel discreto en pantalla (plegable con `F1` o botón) para cambiar la hora del día, alternar vistas de depuración (colisiones, visión, rutas) y probar variantes sin fricción.
5. **Transparencia ante dudas:** Si algo de diseño o jugabilidad admite dos enfoques buenos, dime cuáles son y qué cambia en la experiencia antes de elegir.

## Continuidad entre chats

Prioriza el acabado gráfico de los escenarios. Aplica el [estándar visual híbrido](docs/ESTANDAR_VISUAL.md) en los hitos artísticos. Al iniciar cada fase recomienda modelo y esfuerzo según la [guía de dirección](docs/DIRECCION_DE_HITOS.md). Entrega un único prompt para el siguiente paso cuando corresponda y limita el contexto al hito activo.

Al comenzar un hito, localiza su alcance y prueba de cierre en [el plan](docs/PLAN_DESARROLLO.md). Consulta solo los apartados pertinentes de [decisiones](docs/DECISIONES_DISENO.md), [guion y misiones](docs/GUION_Y_MISIONES.md) o [dirección artística](docs/DIRECCION_ARTISTICA.md). La lámina de referencia está enlazada en la guía artística.

Distingue el juego actual del diseño aprobado y de las propuestas abiertas. Al cerrar un hito, anota en el plan qué se verificó y qué queda pendiente. Si el usuario aprueba un cambio de criterio, actualiza el registro de decisiones y el documento afectado.
