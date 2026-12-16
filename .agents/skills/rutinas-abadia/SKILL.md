---
name: rutinas-abadia
description: Gestiona el calendario litúrgico, las agendas de los monjes y las reglas de acceso de la abadía en archivos JSON separados del código.
---

# Rutinas y reloj de la abadía

- Mantén el paso del tiempo natural pausado y atmosférico, dejando en el panel de pruebas botones para saltar entre franjas (**Laudes, Tercia, Sexta, Vísperas, Completas/Noche**) y pausar/reanudar el reloj.
- Define las rutinas de cada monje en `data/horarios.json`, indicando para cada franja horaria: sala destino, punto de estancia, actividad (`rezar`, `copiar`, `patrullar`, `vigilar`) y si la zona está abierta o restringida al jugador.
- Asegura siempre ventanas de oportunidad claras (cambios de franja o recorridos con pausas) para que el jugador pueda observar patrones y colarse sin depender de reflejos difíciles.
- Registra la duración de cada ventana relevante y comprueba que permite completar el recorrido previsto sin ayudas de depuración.
- Dispara eventos de audio preparados al cambiar de franja (`campana_hora`) y al abrir puertas (`puerta_madera`).
