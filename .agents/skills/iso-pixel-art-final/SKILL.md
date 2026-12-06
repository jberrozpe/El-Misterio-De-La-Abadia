---
name: iso-pixel-art-final
description: Guía la sustitución de gráficos provisionales por pixel art isométrico detallado inspirado en el remake de La abadía del crimen, manteniendo intacta la lógica y las colisiones.
---

# Estilo visual objetivo

- **Estética:** Pixel art isométrico con textura rica en piedra, madera y encalado desgastado, contrastes cálidos de velas/antorchas y sombras marcadas, con un tono medieval-gótico sobrio pero expresivo (evitando gráficos planos o demasiado genéricos).
- **Personajes:** Monjes de proporción compacta y silueta clara (hábitos marrones/oscuros, tonsura, barbas o rasgos distintivos según rol), legibles sobre cualquier suelo.
- **Arquitectura y mobiliario:** Arcos, columnas, balaustradas, escaleras, mesas de refectorio/scriptorium, estanterías de botica/biblioteca y detalles de exterior (árboles, muros, tierra/nieve) con sombreado coherente.
- **Regla de oro:** No alterar colisiones, rutas, horarios ni lógica de juego al cambiar sprites o tiles; validar siempre la profundidad (*Y-sorting*) y el recorte de muros/arcos que tapan al jugador.
