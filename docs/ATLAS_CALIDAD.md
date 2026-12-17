# Atlas de calidad · Acabados vigentes de C3

**Salamanca, 1310 · Otoño castellano.** Esta selección recoge únicamente acabados aprobados o integrados y cerrados. Abre cada PNG a tamaño nativo para juzgar el píxel. La vista reducida de GitHub sirve para leer la composición. Si trabajas como modelo con visión, abre el archivo de la sección correspondiente con tu visor de imágenes. En local sustituye %20 por espacios. No deduzcas el acabado del nombre del fichero.

Para retomar la planificación abre el [relevo](RELEVO.md). Para producir una estancia aplica el [estándar híbrido](ESTANDAR_VISUAL.md). El diseño arquitectónico de la Torre está aprobado en [A.6.1](A.6.1_TORRE_BIBLIOTECA.md) y su acabado artístico híbrido quedó aprobado en A.6.5 (sección 9); el sótano y la Cámara de Seshat se aprueban en A.6.6 (sección 10) y el arte del mecanismo y los planos, en A.6.7 (sección 11). El Archivo reservado, el plano de uso, su atril del sur y el laberinto de consulta con sus soles se aprobaron en A.6.3 y A.6.4 como **infraestructura provisional**; su acabado definitivo es el de A.6.5.

## 1. Claustro · Escala y arquitectura

![Patio aprobado, jardín a Sexta](../referencias/Hito%20A.5.5.1%20-%20Claustro/propuestajardinSexta2.png)

**Lectura de conjunto.** Localiza primero el paso cubierto, el espacio abierto y la fuente. Las grandes masas de luz y sombra deben orientar incluso sin nombres de sala. Alterna tramos de detalle con superficies tranquilas alrededor de los pies. Mantén despejado el recorrido principal. Usa las repeticiones de las arcadas para dar ritmo y las variaciones de piedra y vegetación para identificar cada tramo.

**Construcción.** Losa de 64 × 32, diagonales 2 a 1, zoom entero y píxel nítido. Cada columna necesita basa en contacto con el suelo, fuste, capitel y arranque de arco alineados. Sigue con la mirada el canto de una cubierta al doblar la esquina. La hilada debe continuar sin huecos ni cambios arbitrarios de espesor. Evita que el remate de un arco parezca descansar en el vacío.

**Producción.** Usa [materiales en coordenadas del mundo](../src/game/C3Materials.ts) para aparejo, juntas, desgaste y cal. Reserva dibujo por capas para las siluetas únicas. El [atlas de arquería](../assets/arqueria-c3.png) muestra la separación de piezas. Un suelo continuo como el [pavimento](../assets/pavimento-c3.png) permite controlar reflejos y bordes complejos. Evita el damero dominante y las manchas idénticas a intervalos regulares.

## 2. Iglesia · Jerarquía y luz ritual

![Iglesia aprobada con retablo elevado y seis velas](../referencias/Hito%20A.5.5.2%20-%20Iglesia/velas/conjunto.png)

La elevación del retablo, los seis cirios y la distancia de los bancos ordenan la mirada. Distingue la línea procesional de los pasos laterales. El tamaño del mobiliario debe permitir sentarse, avanzar y examinar las pistas. Un objeto litúrgico puede atraer por su forma sin emitir el destello reservado a una pista.

Usa piedra ocre en las caras iluminadas y gris violácea en sombra. Conserva diferencias entre cal, lino y hábito marfil incluso junto a una fuente clara. Sitúa los acentos cálidos donde los justifiquen llama, metal o significado ritual. Las juntas rompen los reflejos. El resplandor pierde intensidad al alejarse del foco. Evita bañar toda la estancia en naranja.

**Aplicación a la Torre.** Una forma arquitectónica reconocible desde el rellano puede indicar el destino de cada nivel. Reserva el mayor contraste para la decisión de recorrido inmediata. Una entrada secreta de M6 que domine la vista durante M2 revelaría demasiado.

## 3. Scriptorium · Oficio, escala humana y pistas

![Scriptorium aprobado en Tercia](../referencias/Scriptorium%20C3%20-%20sala/tercia.png)

Diseña el puesto desde la acción. Cruza [horarios](../data/horarios.json), [diálogos](../data/dialogos.json) y [pistas](../data/pistas.json) con las posiciones efectivas de C3. Define dónde se sitúa el monje, hacia dónde mira, qué puede alcanzar y desde qué lado se acerca Álvar. Conserva el paso al retirarse el trabajador.

En la mesa separa papel, tinta, herramienta y madera por contorno, valor y espacio entre piezas. A escala normal se debe poder nombrar cada objeto relevante. Una veta tan contrastada como la pluma compite con ella. Reduce la veta. Un utensilio decorativo con el mismo brillo que un hallazgo crea una expectativa falsa. Reserva el destello para una interacción real.

Las ventanas dan al exterior. Confirma la cara opuesta del muro en el plano. El marco debe caber entero. Ventanas, crucifijos y adornos se retiran y vuelven con su tramo de pared. No dejes elementos suspendidos.

## 4. Refectorio · Uso colectivo

![Refectorio con acabado B integrado en C3](../referencias/Refectorio%20C3%20-%20integrado/tercia.png)

El púlpito debe explicar la lectura comunitaria aunque la sala esté vacía. Construye el espesor de los tableros, los apoyos y las uniones. Distingue la madera de castaño del pan y de la vajilla. Repite el servicio con pequeñas variaciones sin invadir el lugar del comensal. El espacio entre filas tiene función jugable. En Sexta deben seguir siendo posibles la lectura del Prior, el servicio de Pascual y el acceso al leccionario.

## 5. Cocina · Acabado cercano y profundidad

![Hogar de la sexta muestra aprobada](../referencias/cocina-c3/hogar3.png)

Sigue el peso de la embocadura desde las vigas hasta el pavimento. Basas, jambas, capiteles y arco comparten profundidad. Oculta las caras posteriores que quedarían dentro de la piedra. Alinea cadena, asa, olla y brasas. Ancla muebles y recipientes con sombra de contacto. Distingue hierro oscuro, ladrillo, cal gastada y barro por bordes, porosidad y respuesta al fuego.

El desgaste debe tener causa. Concentra hollín sobre el hogar, rozaduras en cantos y tránsito junto a las puertas. La luz del jardín entra al suelo por el acceso abierto de día. Mantén separados el efecto decorativo y la iluminación que interviene en la detección de Álvar.

**Regla de integración.** Fija huella, apoyo, cara de uso y parte delantera de cada pieza. Ordena la profundidad por el pie. Al pasar detrás, conserva cabeza, pies y suelo inmediato y recupera la pieza al salir. Los muros completan su recorrido en 340 ms y 17 pasos. Al invertir la marcha parten de su altura actual. Preserva colisiones, puestos y rutas. Si el dibujo exige cambiar la planta, consulta el impacto.

## 6. Huerto · La misma escena en dos franjas

![Huerto terminado en Sexta a 3×](../referencias/acceso-a56/conjunto/huerto-sexta3.png)

![Huerto terminado en Maitines a 3×](../referencias/acceso-a56/conjunto/huerto-maitines3.png)

Ambas imágenes corresponden al acabado vigente. Observa qué líneas de los bancales y la tapia siguen guiando de noche. Conserva los doce bancales y los brotes bajos transitables. La altura y la densidad de la vegetación comunican por dónde pasar. El borde sur enlaza con los caminos. Una mata decorativa que parezca cerrar ese paso perjudica la orientación.

En Maitines conserva diferencias entre suelo, silueta, límite y salida. Permite que retrocedan los detalles pequeños. Evita depender de un texto para encontrar el camino. El candil y la penumbra deben conservar su significado jugable según [iluminación](../data/lighting.json) y [sigilo](../data/sigilo.json).

## 7. Cementerio y caminos · Límites del paisaje

![Filas del cementerio aprobado en Sexta](../referencias/cementerio-a56/conjunto/filas-sexta.png)

El eje sobrio organiza las lápidas. Las variaciones deben respetar la alineación y dejar legible el paso. La verja comunica el acceso. El número visible aprobado es 28 lápidas. El recuento narrativo de M4 está pendiente.

![Bajada al camposanto en el conjunto final de caminos](../referencias/caminos-a56/conjunto/bajada-sexta3-despues.png)

El sendero explica el giro. Talud y copas delimitan el espacio sin ocupar la trayectoria. Reparte las huellas en la dirección del tránsito y conserva uniones continuas entre fondos. La vegetación exterior debe seguir más allá del encuadre sin mostrar cortes a 2×. La estación debe coincidir entre paisaje, portada y conversaciones.

## 8. Portada e interfaz

![Portada estacional aprobada](../referencias/titulo-a56/despues.png)

Conserva la relación entre ilustración, título y acciones. La opción de continuar depende de una ranura compatible con el mapa elegido. Evita que una acción de carga se confunda con iniciar una partida. Dentro del juego, el cuaderno y el inventario deben permitir volver al mismo contexto. Mantén legibles los mensajes, el foco de teclado y la zona pulsable al cambiar la escala. El panel discreto de F1 sigue accesible por botón.

## 9. Torre de la Biblioteca · acabado híbrido aprobado (A.6.5)

**Aprobado el 17 de diciembre de 2026.** Acabado definitivo de la Galería de enlace, el Vestíbulo, el Archivo reservado y su calle de consulta, el arco, los atriles, los estantes, los soles de paso, la escalera mayor y el Aula de lectura, y de la segunda altura con el Observatorio austero. El detalle y las 51 capturas están en [referencias/A.6.5](../referencias/A.6.5/LEEME.md).

![Observatorio desde el rellano a 2×: óculo, Mesa de las horas, cerchas y lancetas](../referencias/A.6.5/05-observatorio-rellano-2x-1366.png)

![Aula desde el rellano a 2×: mesas de castaño, lancetas geminadas y bajada](../referencias/A.6.5/arte-08-aula-rellano-2x-1366.png)

**Lectura de conjunto.** La planta baja es de sillería ocre gruesa, con saeteras estrechas y acentos cálidos locales en el atril del plano y en el del sur; el Archivo parece usado a diario (lomos variados, rollos, cinta de consulta, desgaste en los cantos). La Galería de enlace es un tramo cubierto con arcos abiertos al paisaje de otoño y lancetas al este. El Aula es más luminosa: mesas de castaño, lancetas geminadas al norte y al este y capitel vegetal en el arranque de la escalera. El Observatorio es una sala austera: óculo cenital de día y de noche, cerchas de castaño, luz exterior fría, Mesa de las horas de piedra con anillo de doce muescas (sin letras ni cifras) y estante sur en penumbra junto al machón, sin destello ni interacción.

**Construcción.** Losas y muros procedurales en coordenadas del mundo con los procedimientos de [C3Materials](../src/game/C3Materials.ts) y paletas propias por altura; piezas originales por capas en [TowerArt.ts](../src/game/TowerArt.ts) (atriles, estantes, arco, escala, soles, mesas, escaleras, capitel, óculo, cerchas, Mesa, estante sur, lancetas, saeteras y arcos de la Galería). Las ventanas y saeteras se montan en su tramo de muro y se retiran con él. En el Aula y el Observatorio, al pisar el rellano, los paños de la caja de escalera bajan en 17 pasos (≈340 ms) y suben al entrar en la nave; desde el rellano se ve el óculo y no el estante, que queda oculto por el muro sur aún en alto.

**Luces y juego.** Sólo la planta 5 tiene dos luminarias nuevas, `luz_observatorio_mesa` (candil, 8.5 · 9.5, radio 118) y `luz_observatorio_rellano` (candil, 14.5 · 15.5, radio 108). Las luces de las plantas 3 y 4 y las condiciones de luz y sigilo de M2 no cambian. C3 tiene seis plantas: la 5 es «Torre · Observatorio», 18 × 18, origen (73,1); el segundo tramo son `torre_escalera_alta_subir` / `torre_escalera_alta_bajar` en (15.5 · 12.5). El estante sur no tiene pista, destello, interacción de avance ni camino al sótano.

## 10. Sótano · Cámara de Seshat (A.6.6)

**Aprobado sin ajustes el 17 de diciembre de 2026.** Evidencia en [referencias/A.6.6](../referencias/A.6.6/LEEME.md), con 34 PNG, `resultados.json` y el recorrido de inspección por F1.

![Cámara de Seshat en Sexta, 3×, desde la entrada](../referencias/A.6.6/camara-1920x1080-nivel1-3x.png)

**Lectura de conjunto.** Planta 6, 16 × 16 exteriores, origen (74,2), interior x1–14 / y1–14, `elevation: -1`. Al entrar por F1 en (8.5 · 8.5) se leen el plinto central vacío, los cuatro soportes, la piedra fría y una bóveda baja de nervios; al suroeste, la caja de escalera deja ver la llegada (2.5 · 13.5), siete peldaños, la cancela de hierro en el muro x5 y el pestillo mural. La humedad se queda en el zócalo. El contraste es más recogido que en las alturas; no hay ventanas, iconografía nueva ni objetos que parezcan pistas.

**Construcción.** `TowerFinish` incorpora `crypt`; `towerFloor` y `towerWall` usan superficies procedurales en coordenadas del mundo con la sillería de `C3Materials`. Las piezas originales por capas viven en `TowerArt.ts`: `cryptVault` (plementos, arcos, nervios y clave), `cryptPier`, `cryptDais`, `cryptLowArch`, `cryptStairs`, `cryptGate` y `cryptLatch`, integradas por `C3Art.decorateCrypt`. El recorte de primer plano reconoce `c3_camara_*` y restituye textura y alfa tras plinto, soportes y sillares. La escalera se dibuja en capa de suelo para no recortarse bajo Álvar; cancela y pestillo se retiran con el muro x5.

**Luces y sello.** Solo la planta 6 recibe `luz_camara_seshat_umbral`, `luz_camara_seshat_centro` y `luz_camara_seshat_norte` (candiles `#ffb45c`, radios 96, 122 y 108). Las plantas 3–5 conservan sus luces y condiciones; a Completas Cámara y alturas mantienen alcance 4,5 en luz y 2 en sombra. En A.6.6 los dos enlaces `torre_escalera_secreta_bajar`/`subir` quedaban sellados fuera de `stairs` y el estante sur no tenía interacción; **desde A.6.7 pasan a `gatedLinks` gobernados por el estado de ensayo y el estante se acciona en ensayo** (sección 11). En M2, sin ese estado, todo sigue sellado.

## 11. Mecanismo del estante sur, cancela y planos (A.6.7)

**Aprobado sin ajustes el 17 de diciembre de 2026.** Evidencia en [referencias/A.6.7](../referencias/A.6.7/LEEME.md): 103 PNG, `resultados.json` y `LEEME.md`.

![Boca de la escalera secreta tras accionar el estante sur, 3×](../referencias/A.6.7/04-observatorio-boca-abierta-3x-1366.png)

**Lectura de conjunto.** En reposo, el Observatorio conserva exactamente el estante sur aprobado en A.6.5: mueble ordinario en penumbra, sin latón, destello ni interacción. Sólo con el estado de ensayo armado y tras el gesto provisional de E, la hoja de castaño liberada (`southShelfLeaf`) se abate a la izquierda y deja visible la boca (`southShelfOpening`): dintel y jambas de piedra fría, pozo oscuro y cinco peldaños que descienden en la misma huella y apoyo de (3,16). Abajo, la cancela de hierro del muro x5 tiene variante abierta (`cryptGate(c, true)`) con la hoja recogida a la jamba; el pestillo mural conserva su placa y su corredera. Todas las piezas nacen ocultas y sólo aparecen por estado.

**Construcción y recorte.** Superficies y piezas procedurales por capas en `TowerArt.ts` (`southShelfOpening`, `southShelfLeaf`, `cryptGate(c, open)`) integradas en `C3Art.ts` (`shelfClosed`, `shelfOpening`, `shelfLeaf`, `cryptGate`, `cryptGateOpen`, `cryptLatch`). El recorte `c3_torre_estante_*` / `c3_camara_*` reconoce boca y hoja, conserva legible a Álvar y restituye textura y alfa 1 al salir; el clic sobre la boca opaca resuelve la escalera y el clic sobre el estante cerrado no abre.

**Planos comparables.** El plano de uso aprobado en A.6.3–A.6.5 no cambia. El **plano de fábrica antiguo** (`src/ui/PlanFabrica.ts`) comparte con él contorno de 18 × 18, Vestíbulo, Archivo, escalera mayor al este y muro sur; añade la boca (4) al extremo sur de la 2.ª altura, el tramo discontinuo omitido y la estancia abovedada de 16 × 16 en el nivel −1. Usa la misma lámina de pergamino y corte esquemático. Se expone sólo en el modal de F1 (`#btn-trial-plan`) y en el cuaderno como «Documento de ensayo · A.6.7» cuando el estado de ensayo está armado o se abre desde ese modal; no es pista, no se combina ni cambia estado. Su procedencia y obtención quedan para D/M6.

**Luces y sello.** Sin luminarias nuevas. A Completas las plantas 3–5 mantienen 70/136, 50/182 y 34/200 y la 6 mantiene 34/146; con la boca abierta sólo se suma la losa (3,16), en sombra (34/201). Alcance 4,5/2 y misma alerta del monje técnico. Los enlaces secretos son `gatedLinks`, fuera de `stairs`; `nextStair` y el reparto nunca desvían a la planta 6. El estado se guarda como `simulation.mechanism` opcional con revisión `a67-v1`; las partidas anteriores cargan con el sello cerrado sin reescribir la ranura.

## Calidad transversal del juego

Estos criterios orientan las futuras auditorías. Las imágenes acreditan el acabado de los escenarios. La animación, el sonido y el comportamiento requieren observación en juego.

| Área | Criterio y ejemplo de fallo que obliga a revisar |
|---|---|
| Personajes | Silueta compacta, hábito, tonsura y rasgos de oficio legibles sobre piedra y tierra. El pie plantado conserva el apoyo durante el paso. Si parece que un monje escribe de espaldas al pupitre, corrige orientación o pose. |
| Movimiento y cámara | El clic corresponde a la losa visible. El seguimiento conserva el apoyo al cambiar de dirección. En penumbra evita seleccionar anaqueles ocultos. Una transparencia que permanece al alejarse rompe la profundidad. |
| Investigación | Conserva hallazgos anticipados y distingue observación, hipótesis y prueba. El cirio usado para deducir el sabotaje no vuelve a corroborar la entrada. El avistamiento junto al altar deja abierta la autoría del robo. Consulta [reglas](../data/reglas.json) y [objetivos](../data/objetivos.json). |
| Rutinas y sigilo | Un personaje debe llegar por un trayecto válido y reconocer al jugador según su estado, visión y luz. Un custodio dormido no debe actuar como si estuviese de ronda. Evita duplicar la penalización al cargar una escolta. |
| Tiempo y guardado | Mantén el control libre del reloj en F1. Respeta [vigor y ritmo](../data/gameplay.json). Al cargar, el Prior continúa el trayecto y una puerta temporal conserva su tiempo restante. Evita mezclar partidas originales y C3. |
| Narrativa | Cada respuesta depende de lo que sabe el hablante en esa fase. La identificación del intruso deja abierta la sustracción del folio. No adelantes revelaciones de misiones futuras mediante objetos o rótulos. |
| Sonido y ambiente | Paso sobre piedra, campana e interacción coinciden con la acción. Evita campanas duplicadas al recuperar una partida. Deja espacio al silencio y a los avisos útiles. La ausencia de un audio opcional debe permitir seguir jugando. |
| Rendimiento | Mantén el arranque web ágil. Reutiliza materiales y atlas. Si una escena introduce tirones al cruzar el umbral, localiza la actualización o textura responsable. El plan aún reserva la medición prolongada para la auditoría 10. |

## Comprobación mínima según el trabajo

- **Diseño en papel de A.6.1 · aprobado**. Se siguió M2 hasta el tratado y de vuelta y se identificó la barrera que reserva la Cámara para M6. El resultado está en el [diseño aprobado de la Torre](A.6.1_TORRE_BIBLIOTECA.md); no constituye prueba de juego.
- **Archivo reservado y plano de uso de A.6.3 · aprobados como infraestructura provisional**. La [verificación](../referencias/A.6.3/LEEME.md) cubre el recorrido de M2, la barrera, la migración C3 v2, las capturas a 1366 × 768 y zoom, y las resoluciones 1920 × 1080 y 2560 × 1440. El arte provisional no se incorpora a esta selección de acabados definitivos.
- **Laberinto y orientación del Archivo de A.6.4 · aprobados como infraestructura provisional**. La [verificación](../referencias/A.6.4/LEEME.md) cubre la calle de 15 losas, los dos desvíos reversibles, las cuatro marcas solares a 2×/3×/4× y seis franjas, la visibilidad de Álvar y la recuperación de textura en las trece ocultaciones reales, el clic sobre la losa visible, las rutas, la migración y las capturas a 1920 × 1080 y 2560 × 1440. El arte provisional no se incorpora a esta selección de acabados definitivos.
- **Torre y Observatorio de A.6.5 · aprobados el 17 de diciembre**. La [verificación](../referencias/A.6.5/LEEME.md) cubre el recorrido a pie 3→4→5→4→3, colisiones, recorte y textura, clic sobre píxel opaco, F1 con seis plantas, transición de muros de 17 pasos, ventanas montadas, luz y sigilo por planta, seis franjas, Sexta y Maitines con y sin candil, 1920 × 1080 y 2560 × 1440 con sus zooms, guardado y recarga en Observatorio, Aula, Archivo y Vestíbulo, y compatibilidad C3 v2. Es el acabado definitivo de las alturas de la Torre; el sótano y la Cámara se incorporan en la sección 10.
- **Sótano y Cámara de Seshat de A.6.6 · aprobados sin ajustes el 17 de diciembre**. La [verificación](../referencias/A.6.6/LEEME.md) cubre F1 con siete plantas, entrada (8.5 · 8.5), recorrido con teclado y un clic real, colisiones, cámara y apoyo, orden de dibujo, recorte y restitución tras plinto, soporte y sillar, sello del estante sur, luces y percepción por planta, seis franjas y candil, recarga real en Cámara y Observatorio, compatibilidad `a65-v1`, y resoluciones 1366 × 768 (2×/3×/4×), 1920 × 1080 (3×/4×/6×) y 2560 × 1440 (4×/6×/8×). No hay mecanismo activo de M6 ni contenido narrativo añadido.
- **Mecanismo del estante sur, cancela, pestillo y planos de A.6.7 · aprobados sin ajustes el 17 de diciembre**. La [verificación](../referencias/A.6.7/LEEME.md) cubre datos y conservación; F1 con siete plantas y bloque de ensayo; tentativas fallidas sin armar, con llave, con plano, con clic cerrado, con E repetida y tras M2; recorrido real del acceso con teclado y E; colisiones de cancela, cámara y apoyo; oclusión y restitución de estante cerrado, boca y hoja; clic sobre la boca opaca; cinco recargas reales (Observatorio armado/abierto, Cámara con cancela cerrada y con pestillo corrido, escalera); compatibilidad `a65-v1` y sin marca; luz y percepción; seis franjas y candil; 54 capturas de resoluciones y zooms con el plano de fábrica en modal; cuaderno; y M1/M2 completas en C3 con sus límites. M6 sigue sin ser una misión: el gesto de E es de ensayo y el relato queda para D.
- **Cambio visual jugable**. Empieza en Chrome a 1366 × 768 y 3× sin rótulos. Recorre el punto modificado, usa la acción afectada y vuelve. Al cerrar una estancia aplica la cobertura de franjas, resoluciones y zoom del estándar visual.
- **Cambio de sistema**. Reproduce el caso de aceptación afectado del plan. Usa posiciones preparadas solo cuando el resultado no dependa de cómo se llegó allí. Anota qué quedó fuera.

La aprobación artística corresponde al usuario. Una captura bonita por sí sola no acredita el recorrido.
