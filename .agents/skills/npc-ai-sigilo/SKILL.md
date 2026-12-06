---
name: npc-ai-sigilo
description: Controla el comportamiento, percepción, conos de visión y sistema de sospecha progresiva de los monjes en vista isométrica.
---

# IA de NPCs y sigilo justo

- Implementa una máquina de estados clara por monje: `RUTINA` -> `SOSPECHA` (investiga ruido o presencia breve) -> `ALERTA` (te detecta en zona restringida) -> `ESCOLTA` (te acompaña fuera de la zona prohibida y suma sospecha general, evitando game overs bruscos).
- Dibuja un cono de visión sutil y legible en el suelo isométrico (con opción de activar/desactivar vista completa en el panel de pruebas) y añade un margen de reacción de ~1,5 segundos antes de pasar a `ALERTA`.
- Ten en cuenta la iluminación: en **Completas/Noche**, las zonas de sombra reducen el alcance de detección respecto a las zonas iluminadas por velas o antorchas.
- Guarda los parámetros de detección (alcance, ángulo, velocidad de subida/bajada de sospecha) en `data/sigilo.json` para poder ajustarlos fácilmente.
