# Estándar visual de C3 · Otoño castellano

**Dirección acordada.** Terminar el estilo de los escenarios antes de reanudar las demás auditorías. Mantener el tratamiento híbrido de las celdas y el patio. Una estancia por vez. La [mesa de referencias](REFERENCIAS_VISUALES.html) reúne las imágenes locales. El [plan](PLAN_DESARROLLO.md) indica qué ha superado la revisión.

## Qué mirar antes de dibujar

| Referencia | Qué trasladar | Cómo reconocerlo en el juego |
|---|---|---|
| [Lámina Concepto 01](referencias/concepto-01-otono-castellano.png) | Composición, volumen, temperatura de la luz y jerarquía. | Al entrecerrar los ojos se distingue el destino por la relación entre masas de sombra y luz. Adaptar la perspectiva a C3. |
| [Celda, columna central](../referencias/Hito%20A.5.3.2%20-%20Refinamiento%20artistico/Celda-Sexta3.png) | Escala doméstica, vetas, pliegues, cal gastada y huellas del oficio. | Desde la entrada se localiza el pupitre. Al acercarse aparecen pluma, sello y taburete. La carta conserva el protagonismo. |
| [Patio aprobado](../referencias/Hito%20A.5.5.1%20-%20Claustro/propuestajardinSexta2.png) | Profundidad, repetición con variaciones, apoyo y continuidad. | A distancia se leen pasos, jardín y fuente. De cerca la teja gira sin cortes, el arco descarga sobre el capitel y las juntas interrumpen los reflejos. |

La lámina marca la ambición. Las dos escenas aprobadas fijan el mínimo de acabado jugable. Sus limitaciones conocidas, como las sombras simplificadas, siguen siendo oportunidades de mejora. La primera iglesia queda excluida como patrón de calidad.

## Método híbrido

| Parte | Producción | Control de acabado |
|---|---|---|
| Superficies repetibles | Generar losas, juntas, aparejo, cal, variaciones y desgaste en coordenadas del mundo. Reutilizar [materiales](../src/game/C3Materials.ts). | Bordes compatibles. El desgaste tiene una causa visible. Evitar dameros dominantes, ruido uniforme y manchas repetidas en fila. |
| Piezas protagonistas | Dibujar originales en pixel art por capas. Reunir variantes en atlas transparentes como [muebles](../assets/muebles-c3.png), [arquería](../assets/arqueria-c3.png) y [jardín](../assets/jardin-c3.png). | Probar primero la silueta junto a Álvar. Añadir espesor, caras en sombra, uniones, talla, herrajes y señales de uso. Revisar a tamaño de juego antes de repetir. |
| Conjunto y luz | Combinar las piezas sobre la rejilla, con sombras de contacto, reflejos y acentos ligados a su origen. Admitir suelo dibujado continuo donde aporte algo, como el [pavimento del patio](../assets/pavimento-c3.png). | Separar suelo, objetos y primer plano. La luz decorativa respeta las franjas y la lectura del sigilo. Comprobar la retirada y restitución de cada pieza. |

**Lenguaje común.** Salamanca, 1310. Piedra ocre en luz y gris violácea en sombra, cal rota, madera de castaño, lino crudo y hierro oscuro. Reservar los acentos cálidos para fuego, metal, ritual y detalles narrativos. El hábito marfil sigue legible ante fondos claros. Los destellos de interacción se reservan a pistas reales.

**Escala.** Losa de 64 × 32, diagonales 2 a 1, píxeles nítidos y zoom entero. Fijar en cada pieza la huella, el punto de apoyo, la cara de uso y qué parte pasa por delante de Álvar. Conservar las rutas y colisiones. Si la pieza exige otra planta o mover un puesto, presentar las dos opciones y su impacto antes de cambiarlo.

## Ventanas, mesas y adornos de pared

- Todas las ventanas deben dar al exterior. Comprueba en el plano qué hay al otro lado del muro y reserva espacio suficiente para el marco completo.
- Cada objeto sobre una mesa debe poder reconocerse y distinguirse de los demás y del tablero a la escala normal de juego.
- Las ventanas, los crucifijos y los demás adornos de pared deben verse completos, sin recortes. Deben ocultarse al retraerse el tramo de muro que los sostiene y reaparecer al levantarse, sin quedar suspendidos en el aire.

## Movimiento de los muros

En todas las plantas, los muros retráctiles bajan y suben con la misma transición que en las celdas. Cada recorrido completo dura 340 ms y pasa por 17 pasos de altura. Si el jugador vuelve a cruzar el umbral a mitad del movimiento, el muro invierte el sentido desde su altura actual, sin saltos.

## Ficha mínima por estancia

Antes de producir, completar estas cinco líneas en el chat. Usar solo los datos de la dependencia y los pasajes pertinentes del guion.

1. **Función y recorrido.** Qué se reconoce desde la puerta, adónde se dirige la mirada y cómo se vuelve.
2. **Inventario.** Cruzar mapa C3, horarios efectivos, diálogos, pistas y misiones. Por cada acción, indicar personaje, objeto, postura, acceso y franja. Marcar ausencias y distinguir adornos opcionales.
3. **Composición.** Definir primer plano, fondo, foco de luz y zona de reposo visual. Identificar qué se verá a 2×, 3× y 4×.
4. **Producción.** Separar piezas dibujadas, módulos reutilizados y superficies procedurales. Elegir un encuadre piloto que incluya el mayor riesgo.
5. **Prueba.** Fijar posición, hora, zoom, candil, rótulos e interacción que se repetirán antes y después.

## Puertas de aprobación

| Revisión | Evidencia necesaria para avanzar |
|---|---|
| Composición | Vista en el navegador sin rótulos. Se reconocen oficio, destino y salida. Comparar con el concepto y una escena aprobada. Explicar diferencias visibles. |
| Arquitectura y acabado | Vista cercana de un encuentro difícil y de la pieza principal. Sin huecos, apoyos flotantes, inclinaciones incompatibles, contornos borrosos ni adornos que parezcan pistas. |
| Coherencia narrativa | Mostrar el oficio en su franja real y comprobar que el personaje mira y alcanza su herramienta. Cada objeto imprescindible tiene lugar y escala. |
| Atmósfera | Misma cámara en Sexta y Maitines, más la franja característica. Con y sin candil donde sea relevante. Se entiende la ruta al apagarse la luz diurna. |
| Jugabilidad | Caminar, detenerse, girar y volver detrás de los obstáculos. Ver cabeza, pies y suelo inmediato. Recuperar las texturas. Examinar pistas, probar F1 y revisar accesos, monjes y clics. |

Empezar con una muestra a 1366 × 768 y 3×. Para el cierre aplicar las [pruebas visuales](DIRECCION_ARTISTICA.md#pruebas-visuales-por-hito) a 1366 × 768, 1920 × 1080 y 2560 × 1440, cubriendo 2×, 3× y 4×. Mantener parejas comparables y distinguir posiciones preparadas de recorridos normales. Ejecutar lógica, compilación y pruebas de navegador pertinentes si cambió el juego. Documentar fallos y límites. Cualquier criterio pendiente deja el hito abierto. La aprobación artística corresponde al usuario.

## Iglesia A.5.5.2 · Aprobada el 15 de diciembre de 2026

**Referencia aprobada.** [Iglesia con retablo elevado, seis velas y bancos retrasados](../referencias/Hito%20A.5.5.2%20-%20Iglesia/velas/conjunto.png). La tabla recoge los objetivos del piloto.

| Mirada | Propuesta que debe demostrar el piloto |
|---|---|
| Desde la entrada | La sucesión de arcos apuntados y pilares tallados enmarca el altar. Laterales profundos en sombra. Los bancos forman filas coherentes con huecos transitables. La alfombra acompaña el recorrido. |
| Hacia el presbiterio | Ensayar gradas, frontal bordado, paño claro, cruz y grupos de cirios. Una vidriera principal concentra los colores sobre piedra y peldaños en Vísperas. Revisar si la planta permite situarla a eje sin tapar la puerta del fondo. |
| Junto a Beltrán | Dibujar caja de madera, tubos escalonados, teclado y atril a escala. Verificar posición y orientación efectivas en C3 a Laudes, Tercia, Vísperas y Maitines. Contrastar la pregunta del diálogo sobre lo que se oye desde el órgano. No trasladar sin comprobar las coordenadas del mapa original. |
| Detrás de los pilares | Probar los cuatro apoyos y la parte alta de los arcos en ambos sentidos. Conservar el acceso al cirio del banco en (44,5 · 37,5) y al folio del altar en (51,5 · 39,5). |

**Decisión aprobada.** Órgano lateral fijo junto al muro oeste, con Beltrán al teclado.
