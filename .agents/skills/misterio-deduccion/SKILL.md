---
name: misterio-deduccion
description: Estructura pistas, interacciones de escenario, diálogos condicionados y el cuaderno de deducción en archivos JSON limpios.
---

# Misterio, diálogos y deducción

- Guarda los objetos examinables en `data/pistas.json` y los árboles de conversación en `data/dialogos.json`, evitando texto narrativo hardcodeado en el código.
- Haz que los diálogos puedan filtrarse o desbloquear opciones según: franja horaria actual, nivel de Sospecha y pistas/deducciones ya obtenidas.
- Diseña un cuaderno accesible con una tecla o botón (`Tab` o icono visible) con dos pestañas: **Pistas y Testimonios** y **Deducciones** (donde combinar dos entradas compatibles genera una nueva hipótesis).
- Asegura siempre al menos dos vías para avanzar (observación/diálogo de día o sigilo de noche) para evitar bloqueos sin salida.
- Verifica cada vía desde el mismo estado inicial y registra cómo alcanzar el objetivo por separado, sin depender de la otra vía.
- Dispara eventos de audio preparados al recoger pistas (`pagina_pergamino`), descubrir una deducción (`deduccion_ok`) y abrir diálogos (`voz_murmullo`).
