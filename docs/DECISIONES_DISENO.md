# Decisiones de diseño · corte de A.6.6

**Corte del 17 de diciembre de 2026.** Aprobado significa que el equipo debe diseñar en esa dirección. El [plan](PLAN_DESARROLLO.md) indica qué se ha implementado. El [guion](GUION_Y_MISIONES.md) contiene revelaciones y la [guía artística](DIRECCION_ARTISTICA.md) incluye la referencia visual.

## Sótano y Cámara de Seshat · A.6.6 · 17 de diciembre de 2026

El usuario aprueba A.6.6 sin ajustes el 17 de diciembre de 2026, tras revisar la implementación, las capturas y el verificador, y autoriza su cierre. Se aprueba la planta 6 como espacio arquitectónico y artístico preparado para A.6.7, no el mecanismo activo de M6. A.6.1–A.6.5 siguen vigentes.

- **Planta y sello.** C3 tiene siete plantas. La 6 es «Torre · Cámara de Seshat», `shortName: Cámara de Seshat`, 16 × 16 exteriores, origen (74,2), interior x1–14 / y1–14, `buildingId: torre`, `style: tower`, `elevation: -1`, `debugEntry: torre_camara_seshat`; envolvente global x74–89 / y2–17 dentro de x73–90 / y1–18. Zonas `torre_camara_seshat` (Cámara de Seshat) y `torre_escalera_secreta` (Escalera secreta, x1–4 / y11–14). Caja de escalera (1–4, 11–14), arco único en (3,10), muro x5 / y10; cuatro soportes en (4,2), (11,2), (4,9) y (11,9); plinto central vacío de 2 × 2 en (7–8, 5–6). F1 tiene siete botones y el punto de entrada de pruebas `torre_camara_seshat` en (8.5 · 8.5); la escalera no tiene teletransporte propio.
- **Enlaces reservados.** `stairs` conserva 12 enlaces activos y ninguno toca la planta 6. `sealedLinks`, fuera de `stairs` y con `state: sealed`, reserva `torre_escalera_secreta_bajar` (5→6, boca (3.5 · 16.5) → llegada (2.5 · 13.5)) y `torre_escalera_secreta_subir` (6→5, (2.5 · 13.5) → (3.5 · 16.5)). A.6.7 deberá activarlos, abrir la losa del estante sur en (3,16), añadir la condición de misión correspondiente y hacer operativos la cancela y el pestillo. En A.6.6 el estante sur de (3,16) sigue siendo `H`, con su arte, penumbra y ausencia de interacción.
- **Acabado.** Se aprueba la paleta fría `crypt`, las superficies procedurales de suelo y muro con humedad limitada al zócalo, la bóveda baja de plementos y nervios de piedra con clave central, cuatro arcos entre soportes y nervios a muros, el arco bajo, los cuatro soportes, el plinto central vacío, los siete peldaños, la cancela de hierro y el pestillo mural como piezas originales por capas. Sin ventanas exteriores, Paleta, objetos sobre plinto, `readables`, pistas, objetivos, inscripciones, cifras, jeroglíficos ni iconografía nueva. Evidencia en [referencias/A.6.6](../referencias/A.6.6/LEEME.md).
- **Luces.** Solo la planta 6 recibe tres luminarias nuevas: `luz_camara_seshat_umbral` (candil, 2.5 · 12.5, radio 96), `luz_camara_seshat_centro` (candil, 8.5 · 7.5, radio 122) y `luz_camara_seshat_norte` (candil, 12.5 · 2.5, radio 108), `#ffb45c`. Las luces y condiciones de las plantas 3–5, y por tanto las de M2, no cambian.
- **Conservación y guardado.** Siguen versión 2, layout `c3-v1`, claves, prefijo y cuatro ranuras; los guardados nuevos conservan la marca opcional `revision: 'a65-v1'` y no requieren migración nueva. Se conservan mapa original, enlaces públicos, reparto, barrera `paso_3_archivo` con sus vías y las dos únicas fuentes activas de la Torre (`mapa_biblioteca` en (3.5 · 8.5) y `tratado_prohibido` en (13.5 · 8.5)). El plano de uso y el anexo inerte no se tocan.

## Alturas de la Torre y acabado visual · A.6.5 · 17 de diciembre de 2026

El usuario aprueba A.6.5 tal como está el 17 de diciembre de 2026, sin ajustes, tras revisar la implementación, las capturas y el verificador. Con ello se aprueba el acabado artístico híbrido definitivo de la Torre (Galería de enlace, Vestíbulo, Archivo reservado y su calle, arco, atriles, estantes, soles de paso, escalera mayor y Aula de lectura) y la segunda altura con el Observatorio austero. A.6.1–A.6.4 siguen vigentes.

- **Planta y conexiones.** C3 tiene seis plantas. La 5 es «Torre · Observatorio», 18 × 18, origen (73,1), `buildingId: torre`, `style: tower`, `elevation: 2`. Caja sudeste de 7 × 7. Mesa de las horas en (8,9)–(9,9); estante sur en (3,16); machón (5–6,14–16); muro sur y17. Zonas `torre_observatorio` (1–16 / 1–16) y `torre_rellano_alto` (9–16 / 10–16); el rellano del Aula (`torre_rellano`) empieza en x9. `torre_escalera_alta_subir` (4→5) y `torre_escalera_alta_bajar` (5→4) en (15.5 · 12.5); `>` en (15,12) del Aula. Sin puertas, `readables`, pistas ni interacción nueva.
- **Rellano y estante.** En el Aula y el Observatorio, al pisar el rellano los paños de la caja de escalera bajan con la transición ordinaria (17 pasos, 340 ms) y vuelven a subir al entrar en la nave. Desde el rellano del Observatorio se ve el óculo y no el estante; el muro sur y17, aún alto, lo oculta. El estante sur queda en penumbra, sin latón, destello, interacción ni camino al sótano. La Mesa de las horas no aporta texto ni cifra.
- **Acabado.** Se aprueba el arte definitivo descrito en el plan y en [referencias/A.6.5](../referencias/A.6.5/LEEME.md): superficies procedurales por altura, sillería ocre de planta baja con saeteras, cal del Aula con capitel vegetal y mesas de castaño, piedra fría del Observatorio, óculo, cerchas, lancetas geminadas norte/este, atriles, estantes, arco, soles de paso y Galería de enlace con arcos abiertos al exterior. Se aprueban también la fila de mesa del Aula en (4–6,14) y la recuperación de la casilla «L» del atril del plano en (3,8); el ancla (3.5 · 8.5) no cambia.
- **Luces.** Sólo la planta 5 recibe dos luminarias nuevas: `luz_observatorio_mesa` (candil, 8.5 · 9.5, radio 118) y `luz_observatorio_rellano` (candil, 14.5 · 15.5, radio 108). Las luces de las plantas 3 y 4 y las condiciones de luz y sigilo de M2 no cambian.
- **Guardado y límites.** Versión 2, layout `c3-v1`, cuatro ranuras y marca opcional `revision: 'a65-v1'`. Los `a64-v1` no reescriben la ranura ni vuelven a desplazar el índice técnico; los C3 v2 sin marca reciben el desplazamiento +15. Se conservan mapa original, anexo inerte, barrera de `paso_3_archivo` y las dos únicas fuentes de pista (`mapa_biblioteca` en (3.5 · 8.5) y `tratado_prohibido` en (13.5 · 8.5)). No se construyen aún el sótano ni la Cámara ni se activa M6. Límites en [referencias/A.6.5](../referencias/A.6.5/LEEME.md).

## Laberinto y orientación del Archivo · A.6.4 · 17 de diciembre de 2026

El usuario aprueba A.6.4 tal como está el 17 de diciembre de 2026, incluida la ampliación de `allowedMonkIds` del arco solo con `monje_prueba_a62`. Se aprueba como cambio jugable de orientación y regreso, con arte provisional de infraestructura; no es el acabado artístico de A.6.5.

- **Laberinto dentro de la huella.** Se conserva el recinto de 7 × 8 (x10–16 / y1–8, interior x11–16 / y1–8), el arco en (10,5), el atril del sur en (13,8), el lecho en (11,7) y las dos luminarias. El bloque central de estanterías ocupa (13–14, 3–6). La calle principal de 15 losas es (11,5) → (11,4) → (11,3) → (11,2) → (12,2) → (13,2) → (14,2) → (15,2) → (15,3) → (15,4) → (15,5) → (15,6) → (15,7) → (14,7) → (14,8), en U y con cuatro giros. El desvío oeste (12,5)→(12,6)→(12,7) y la bahía este (16,5) son calles sin salida, sin puertas ni teletransportes, que se rectifican por donde se entra.
- **Atriles.** Los cuatro corrientes conservan identificadores y textos: `atril_oeste_alto` en (12,3), `atril_este_alto` en (14,3), `atril_oeste_bajo` en (11,6) y `atril_este_bajo` en (16,6). El activo sigue siendo `tratado_prohibido`, solo en el atril del sur (13,5 · 8,5); `mapa_biblioteca` sigue solo en el atril del Vestíbulo (3,5 · 8,5). El atril oriental alto se movió a (14,3) para no tapar el giro del mediodía; la escala de mano se apoya en el estante oriental junto a (16.05 · 4.55).
- **Marcas.** La calle usa pavimento cálido encintado, distinto de la piedra gris de los desvíos, y cuatro variaciones del medallón solar aprobado embutidas en el suelo: `umbral` (11,5) con 4 rayos, `mediodia` (15,2) con 8, `vesperas` (15,7) con 12 y `sur` (14,8) con 16. Las estanterías lindantes con la calle llevan un rombo de latón apagado en la cornisa. Son ornamento fijo: no hay destellos, pulsos, rótulos, objetivos, interacción ni entradas de cuaderno, y no se añaden ni mueven luminarias.
- **Plano de uso.** El diagrama del Vestíbulo y del cuaderno deja de dibujar el antiguo pasillo central y el trazado paso a paso por el interior; el trazo discontinuo se detiene en el arco. Mantiene la indicación aprobada, el atril del sur, las tres alturas sobre rasante y el macizo continuo, sin sótano, Cámara, Seshat, estante sur, escalera secreta ni M6. Leerlo sigue entregando solo `mapa_biblioteca` y no abre la puerta.
- **Visibilidad y clic.** Se conserva el recorte compartido de primer plano; para estantes y atriles del Archivo usa un óvalo de 32 × 44 px que deja legibles la silueta completa y el suelo inmediato, y restituye textura y alfa 1 al salir. En planta 3, el clic busca el píxel opaco real y la profundidad: una estantería opaca no manda caminar a la losa tapada; un atril visible se resuelve por su superficie; una losa visible conserva su destino.
- **Barrera y vías.** `paso_3_archivo` sigue en (10,5), con `requiredKeyId: llave_biblioteca`, las deducciones `ded_acceso_saboteado` o `ded_culpable_copista`, y el paso junto a `bibliotecario` o `prior`. `allowedMonkIds` añade solo a `monje_prueba_a62` para su ruta técnica; ningún otro monje gana permiso. `llave_maestra` sigue fuera de `masterGroups`. La puerta vuelve a cerrar al retirarse el autorizado.
- **Rutas y reparto.** El Bibliotecario usa las paradas (15,5), (14,7) y (11,3) según la franja C3; se actualizan también las visitas de Sexta. El monje técnico pasa de 20 a 35 paradas: las 15 nuevas recorren la calle principal hasta (14,8) y vuelven. Se conservan 14 monjes, 84 franjas, 165 puntos de rutina y el lecho de Sancho en (12,5 · 7,5).
- **Guardado.** Sigue versión 2, layout `c3-v1`, prefijo y cuatro ranuras. Los guardados nuevos llevan la marca no destructiva `revision: 'a64-v1'`. Una partida C3 v2 previa sin marca: si el personaje o un agente quedaron sobre una pieza nueva del Archivo, se recolocan en la losa transitable más próxima sin perder pistas, llaves, misión, vigor, luz, sospecha ni reloj; el índice antiguo del monje técnico desde 5 se desplaza quince puestos. La ranura original no se reescribe al leerla. Sigue viva la migración heredada del anexo A.6.2.
- **Límites.** No se cambia la planta ni el programa, no se construyen alturas nuevas ni M3–M6. La verificación a pie parte de estado preparado en el Vestíbulo; las pruebas de ocultación, rutas y guardado usan posiciones/estados declarados. El arte provisional no se incorpora a los acabados definitivos de A.6.5. Evidencia en [referencias/A.6.4](../referencias/A.6.4/LEEME.md).

## Archivo reservado y plano de uso · A.6.3 · 17 de diciembre de 2026

El usuario aprueba A.6.3 sin ajustes el 17 de diciembre de 2026, tras revisar la implementación y sus pruebas. Se aprueba como infraestructura provisional de la Torre, no como acabado artístico definitivo de A.6.5.

- **Archivo y Vestíbulo.** El recinto nordeste x10–16 / y1–8 de la planta 3 (7 × 8, con muro oeste compartido en x10) es `torre_archivo`, con interior x11–16 / y1–8. Contiene estantes de consulta, cuatro atriles corrientes en (12,3), (15,3), (12,6) y (15,6), atril del sur en (13,8), pasillo central por x13–14, escala de mano y lecho discreto del Bibliotecario en (11,7). La puerta `paso_3_archivo` (grupo `archivo_reservado`) ocupa (10,5), con arco bajo de madera. El atril del plano está en el Vestíbulo en (3,8), antes de la puerta reservada.
- **Plano de uso.** `mapa_biblioteca` es «Plano de uso de la Torre». Se lee con E y se conserva en el cuaderno como diagrama SVG: tres alturas sobre rasante, planta baja con Vestíbulo y Archivo, Aula de lectura, Observatorio y macizo continuo bajo su muro sur. Incluye «Archivo reservado: planta baja, arco bajo a la izquierda de la escalera mayor. Tratado: atril del sur». No menciona ni insinúa sótano, Cámara, Seshat, estante sur, escalera secreta ni M6. Entrega solo `mapa_biblioteca`, no abre la puerta y no altera las condiciones de M2.
- **Atriles y pista.** `tratado_prohibido` se ancla en el atril del sur, (13,5 · 8,5). Solo ese atril permite examinar el tratado con sello roto; los cuatro atriles corrientes responden con volúmenes corrientes y no añaden pistas.
- **Barrera y vías.** Son válidas `llave_biblioteca`, las deducciones existentes `ded_acceso_saboteado` o `ded_culpable_copista`, y el paso junto al `bibliotecario` o al `prior` autorizado, que vuelve a cerrar al retirarse. `llave_maestra` no abre el Archivo. El plano es orientación, no credencial.
- **Anexo y reparto.** El anexo oriental queda como geometría heredada inerte y cerrada en C3: sin teleportadores F1, sin pistas ni atriles activos y con `biblioteca` y `sala_secreta` bajo `legacySealed`. El mapa original no se modifica. El Bibliotecario recorre Galería, Vestíbulo y Archivo por su puerta y duerme en el Archivo; se conservan los 14 monjes, las 84 franjas, los 165 puntos de rutina y los índices de guardado. La llave antigua `llave_sala_secreta` permanece solo como inventario heredado sin uso. El monje técnico no bloquea a los narrativos en la escalera compartida.
- **Guardado.** Se mantienen versión 2, layout `c3-v1`, claves y cuatro ranuras. Al leer una partida C3 v2 anterior se añade en memoria la puerta `archivo_reservado` y se recoloca en el Vestíbulo de la Torre al jugador o al agente que estuviera en el anexo, conservando pruebas, llaves, vigor, sospecha, franja y tiempo. La instantánea original no se sobrescribe al leerla.
- **Alcance y arte.** Archivo, atriles, escala, arco y plano tienen acabado provisional aprobado como infraestructura. No se construyen el Observatorio terminado, el estante sur, la escalera secreta, el sótano ni la Cámara; no se añade contenido de M3–M6. La producción artística definitiva sigue correspondiendo a A.6.5.

## Conexiones entre edificios y plantas · A.6.2 · 17 de diciembre de 2026

El usuario aprueba A.6.2 sin ajustes tras revisar el piloto y sus pruebas. Se aprueba como infraestructura provisional, no como acabado artístico de la Torre.

- **Plantas propias de la Torre.** La Torre piloto ocupa las plantas C3 3 (Torre · Planta baja) y 4 (Torre · Aula de lectura), ambas de 18 × 18 con origen C3 (73,1). La abadía conserva las plantas 0–2. La Galería de enlace permanece en la planta 0 (x71–72 / y10–30), con el umbral oeste de la Torre en (73,10) y el pasaje abierto en y29–30. La envolvente global de la Torre cabe en la reserva x72–91 / y1–34.
- **Puertas y escaleras.** Las conexiones se declaran en `stairs` con `kind: "doorway"` o `"stairs"` y `direction`. Los umbrales entre edificios no reproducen la animación de una escalera. Los cuatro enlaces nuevos son recíprocos: `galeria_torre_entrada`, `galeria_torre_salida`, `torre_escalera_subir` y `torre_escalera_bajar`.
- **Dependencias del piloto.** El Vestíbulo es el espacio de 8 × 16 del oeste de la planta 3. Al nordeste queda el recinto del Archivo reservado tapiado, sin suelo ni mobiliario, como límite de obra. El Aula ocupa el resto libre de la planta 4 alrededor de la caja de la escalera mayor (7 × 7 al sudeste). No se construyen todavía el atril del plano, el Archivo ni su atril del sur.
- **Ruta técnica, no agenda.** El `Monje de ruta A.6.2` (`monje_prueba_a62`) es un agente de prueba separado de los 14 monjes narrativos. Su recorrido de 20 puntos cruza Scriptorium, pasaje, Galería, Vestíbulo, escalera y Aula, y vuelve. No pertenece a horarios narrativos ni a diálogos, cuaderno u objetivos. Se conserva la puerta oriental existente con su llave; el monje técnico está autorizado a abrirla sin ampliar permisos de los demás.
- **Accesos.** Las zonas de la Torre están abiertas de día y son restringidas en Completas y Maitines. La sospecha, la visión y la luz se evalúan por planta; en sombra nocturna el alcance es de 2 losas frente a 4,5 en luz.
- **Guardado.** Se mantiene la versión 2, layout C3 `c3-v1` y las claves de almacenamiento. La instantánea `simulation.routeTestMonk` es opcional; las partidas v2 anteriores se leen sin ella y una instantánea inválida se rechaza sin sustituir la partida en curso. Se guardan también la escolta, el Prior, las puertas temporales, la misión, el inventario y la vigilancia.
- **Cierre del hito.** La infraestructura queda preparada para nuevas plantas y conexiones mediante datos y metadatos de edificio/origen/estilo, sin duplicar lógica por planta. El arte definitivo de las alturas y del Observatorio corresponde a A.6.5. El Archivo y el plano de uso pasan a A.6.3; no se adelanta M3–M6.

## Torre de la Biblioteca · A.6.1 · 16 de diciembre de 2026

El usuario aprueba en bloque la opción recomendada para A.6.1. El acuerdo está detallado en [A.6.1 · Torre de la Biblioteca](A.6.1_TORRE_BIBLIOTECA.md). Se trata de diseño en papel: no cambia todavía el prototipo ni la aventura jugable.

- **Niveles y medida.** Cuatro niveles: planta baja, primera y segunda alturas de 18 × 18 losas exteriores, más sótano de 16 × 16. La planta baja tiene Vestíbulo de 8 × 16, Archivo reservado de 7 × 8 y caja de escalera de 7 × 7. Sobre rasante se conserva la misma envolvente.
- **Planta baja.** El Vestíbulo recibe desde una nueva Galería de enlace cubierta con el Scriptorium. El plano de uso está antes de cualquier puerta reservada. Un arco bajo a la izquierda de la escalera mayor lleva al Archivo reservado; dentro, el tratado está en el atril del sur. El acceso sigue siendo restringido: el plano no abre la cerradura. M2 se resuelve entero en planta baja y vuelve por el mismo camino.
- **Alturas.** La primera es un Aula de lectura con lancetas geminadas al norte y al este, mesas de castaño y capitel vegetal. La segunda es un Observatorio austero: óculo, cerchas de castaño, Mesa de las horas bajo el óculo y estante sur en el muro sur. Se aprueba expresamente el observatorio.
- **M6 y barreras.** El folio y la cifra se interpretan en la Mesa de las horas del Observatorio. El estante sur, ordinario y sin destello durante M2, acciona una hoja encajada en el muro sólo cuando se ha interpretado la indicación. Detrás baja una escalera secreta por una caja sellada hasta la Cámara de Seshat, sin hueco en planta baja ni en la primera altura. El pestillo de retorno está en el hueco de la escalera. La Cámara es un espacio nuevo; la actual Sala Secreta del anexo provisional no se identifica con ella.
- **Dos planos.** El plano de uso de M2 muestra tres alturas sobre rasante y dibuja macizo bajo el muro sur del Observatorio. Un plano de fábrica antiguo, posterior y no disponible en M2, añade el tramo oculto y el nivel −1. La comparación por contorno, caja de escalera y muro sur, junto con la junta o el espesor inesperado del pie del estante, permite descubrir la discrepancia. Su procedencia concreta queda fuera de A.6.1.
- **Orientación.** Se repite un medallón solar tallado en el arranque de la escalera mayor, con remate distinto por planta, como referencia reconocible desde ambos sentidos. No es señal inequívoca de la Cámara ni objeto con destello. El contraste se reserva para la decisión inmediata: el atril del plano y el atril del sur en M2; el estante sur no domina la vista. El acabado artístico se decidirá al construir cada planta.
- **Resuelto después en A.6.3.** El acceso del Archivo usa `llave_biblioteca`, las deducciones existentes o el paso junto a un monje autorizado. Siguen abiertos cómo recupera el jugador el texto que el Prior guarda bajo llave, el texto y la operación exactos de la cifra y la procedencia del segundo plano.

## Iglesia de C3 · 15 de diciembre de 2026

Aprobado el órgano fijo lateral y el traslado de Beltrán al teclado, incluida su aproximación y el inicio de Tercia. Se conservan las dos paradas posteriores. El retablo debe quedar detrás del altar tomando como referencia la mirada desde los bancos. Aprobado el acabado final con seis velas visibles y las ocho bancadas retrasadas visualmente 3/8 de losa.

## Scriptorium de C3 · Puestos de Tercia

Elegida la opción B. Los primeros destinos de Lope e Íñigo pasan respectivamente a (58,5 · 27,5) y (62,5 · 27,5), dos losas al sur. Se mantienen sus segundas paradas y la ronda de Sancho. Los pupitres se conservan en su sitio. El 15 de diciembre de 2026 el usuario aprueba el acabado de los puestos y la sala completa con cuatro ventanas, registro encadenado y archivo lateral.

## Refectorio de C3 · 15 de diciembre de 2026

Aprobado el acabado B de la muestra independiente. Conservar la relación entre el púlpito, el leccionario y las bancadas al integrarla en C3. La integración mantiene la separación aprobada entre atril y primera mesa, diez puestos en tres bancadas y las dos puertas funcionales. Con el acabado aprobado y la integración confirmada, se continúa con la cocina.

## Jugabilidad

| Acuerdo | Qué cambia para el jugador | Hito |
|---|---|---|
| Exploración libre y resolución ordenada | Se guardan los hallazgos adelantados. M1 precede al cierre de M2. La entrega exige haber recuperado el folio. | A.1 y revisión A.4.1 |
| Indicios, hipótesis revisables y acusaciones fundamentadas | Es posible equivocarse al interpretar una prueba y rectificar. Una acusación exige corroboración independiente. Cada ficha recoge solo la declaración escuchada. | A.4.1 |
| Reloj natural y espera dentro del mundo | Reservar pausa libre del reloj y saltos arbitrarios a F1. Conservar cama, descanso y pausa de menú. Los días transcurridos no provocan fracaso narrativo. | A.4.2 |
| Llave maestra limitada | Reservar accesos especiales para permisos, otras llaves o mecanismos. Comprobar entrada y salida sin depender de un único objeto. | A.4.2 y A.6 |
| Continuidad al cargar | Recuperar el estado de cada monje, incluso a mitad de camino. Evitar que una recarga convierta una patrulla en una cama ocupada. | A.4.3 |
| Biblioteca laberíntica | Interpretar un plano debe cambiar una decisión de navegación. El plano general de la abadía y el plano secreto cumplen funciones diferentes. | A.5.7 y A.6 |

Desde A.4.3, los guardados nuevos conservan los trayectos, la vigilancia y las puertas. Solo las partidas antiguas necesitan reconstruir las rutinas por franja. F1 conserva los controles libres del reloj. Los permisos y valores en prueba figuran en el [plan](PLAN_DESARROLLO.md).

## Narrativa

| Acuerdo aprobado | Consecuencia |
|---|---|
| Reparto original y verosímil en Castilla | Álvar de Haro y Miranda protagoniza la aventura. [Reparto aprobado y voces](GUION_Y_MISIONES.md#3-reparto-y-conocimiento). Mantener los identificadores de horarios, preguntas, testimonios y resoluciones. |
| Gerardo fue traicionado | En 1278 curó la peste con tinta negra. Otra persona usó la roja contra los 31 testigos. El Tratado recoge el secreto. La denuncia posterior es un hecho distinto. |
| Concilio de Salamanca y proceso templario | El otoño de 1310 sitúa la intriga. Las actas dan al antagonista un motivo para querer cambiar lo escrito. |
| Redención del Prior | Depende de la confrontación, de las decisiones del jugador y de que el Prior asuma su responsabilidad. No exige completar todas las opcionales. |

**Continuidad aplicada en A.4.4.** Íñigo sustrae el folio antes de Vísperas. Lope prepara después el cerrojo y entra en Completas. La rúbrica doble de Lope de Toro o su admisión corroborada por Rodrigo prueban la entrada. El robo exige sus propias pruebas. Se distinguen la Sala Secreta del prototipo y la futura Cámara de Seshat. La [cronología interna](GUION_Y_MISIONES.md#la-víspera-de-la-investigación) no cambia las rutinas. El autor del borrado de 1278 sigue abierto.

## Arte y arquitectura

- 16 de diciembre de 2026. Se establecen para toda la abadía los [criterios de ventanas, mesas y adornos de pared](ESTANDAR_VISUAL.md#ventanas-mesas-y-adornos-de-pared). Las ventanas siempre dan al exterior, los objetos de mesa deben distinguirse a escala de juego y los adornos deben verse completos y ocultarse con su muro.

- 16 de diciembre de 2026. Se adopta la transición suave de las celdas para la bajada y la subida de todos los muros retráctiles de la abadía. Véase el [estándar visual](ESTANDAR_VISUAL.md#movimiento-de-los-muros).

**A.5.5.5 · Cocina de C3.** El 16 de diciembre de 2026 se aprueba la [sexta muestra integrada](../referencias/cocina-c3/index.html). El hogar va en el muro de fondo próximo al primer puesto de Pascual. Se conserva libre su espacio de trabajo. La estancia debe distinguirse por su alacena con provisiones, los jamones colgados, verduras y alimentos castellanos y una mesa larga de cocina. La alacena va en la pared del jardín, entre la esquina y la puerta. Debe quedar separación visible entre alacena, mesa larga y utensilios colgados. El jugador aprueba la opción A. El resplandor del hogar es exclusivamente decorativo, sin emisor ni cambios en la exposición o la detección de Álvar.

1. Mantener el pixel art isométrico y aumentar la calidad del detalle.
2. Ambientar la aventura en el otoño castellano. El usuario aprobó la [portada con el claustro en Sexta](../referencias/titulo-a56/despues.png) y los textos estacionales de A.5.6. Para el acceso jardín–huerto se elige [B, cierre vegetal próximo](../referencias/acceso-a56/cierre.png), por su integración más natural con el jardín. El usuario aprueba la [muestra jugable B](../referencias/acceso-a56/piloto/Revision.html) el 16 de diciembre. El usuario da por terminados el [jardín y el huerto completos](../referencias/acceso-a56/conjunto/Revision.html) con el mismo cierre vegetal.
3. Personalizar cada celda según oficio y personalidad.
4. Conservar habitaciones individuales por su papel en la investigación y el sigilo.
5. Extender visualmente el paisaje más allá del recinto transitable.
6. Ofrecer tres niveles de zoom y adaptar la escala inicial a la pantalla.
7. Combinar románico castellano y gótico de transición con materiales envejecidos.
8. Dar carácter propio a cada planta de la Torre independiente, comunicada con el Scriptorium, con varias alturas y sótano secreto.
9. Para la celda del novicio se aprueban **5 × 5 losas interiores**, la distribución alternativa con el escritorio bajo la ventana, el mobiliario híbrido y el recorte dinámico por estancia. Al salir, los muebles quedan visibles en penumbra. El acuerdo 11 extiende las medidas a las demás celdas individuales.
10. El acabado de A.5.3.2 queda aprobado como referencia visual para integrar la celda del novicio. La adaptación del plano y la extensión a otras estancias requieren valoración aparte.
11. En A.5.3.3.c se aprueba **C3 revisada** para la futura integración. Planta baja con claustro central y hospedería diferenciada. Primera planta residencial con diez celdas, incluida la del Prior. Segunda parcial con las tres celdas del Organista, Mateo y Lucas, sala de ensayo del coro y despacho restringido del Prior. Las trece celdas tienen 5 × 5 losas útiles. Conservar galerías de tres losas con ensanchamientos, rellanos compactos y escalera secundaria entre la residencia y el paso de servicio junto al Scriptorium. Para M2, mantener provisionalmente la Biblioteca, su galería y la Sala Secreta en el anexo oriental. Reservar la Torre independiente y su sótano secreto. La aprobación corresponde al trazado del ensayo y no cierra el acabado gráfico ni el ajuste de las rondas.

12. En A.5.3.4.d se aprueba la integración artística de C3 como base para personalizar las celdas. Quedan pendientes los refinamientos específicos de personajes, escenarios e iluminación.
13. En A.5.4 se aprueba la propuesta de las trece celdas y la muestra de Álvar, Gonzalo y Rodrigo. La puerta de Álvar se distingue por el refuerzo diagonal claro. Los objetos personales carecen de destello propio y de interacción. Conservar las huellas de los muebles y las pistas existentes.
14. En A.5.5.1 se aprueba el claustro de C3 con la misma teja en los cuatro lados y un machón con remate a cuatro aguas en cada esquina. Mantener abiertos los 18 pasos. La cruz corona la fuente y el árbol alto queda al fondo para que se vea la pila desde la galería sur.

15. Completar primero el estilo de los escenarios. Aplicar el [estándar híbrido](ESTANDAR_VISUAL.md) con materiales procedurales y piezas originales dibujadas en detalle. Las celdas y el patio aprobados fijan el mínimo de acabado. Revisar la función y el mobiliario de cada oficio antes de producir. Se conserva el orden de las auditorías restantes.

La lámina **Concepto 01 · Otoño castellano** es la referencia aprobada. La silueta del protagonista orientará la auditoría 4. La lámina no determina medidas de colisión ni el plano de las salas.

## Motor nativo para Windows x64 · 15 de diciembre de 2026

**Diseño acordado para la futura prueba.** Toda la abadía, incluidos los edificios independientes y sus conexiones, comparte un mismo espacio con alturas reales. Cada escalera tiene un recorrido transitable entre rellanos. Álvar puede detenerse y volver sobre sus pasos sin saltos de escena. Al subir o bajar, la planta de destino aparece y la de origen se desvanece según la posición en el tramo. El fundido se detiene o invierte con la marcha. Los peldaños y los pies permanecen visibles.

El jugador puede girar la vista isométrica en pasos de 90° en ambos sentidos, incluso en la escalera. Álvar conserva su posición y altura. El giro no altera las rutas ni la percepción de los monjes y debe respetar los secretos de la abadía.

**Mando Xbox en Windows.** Se podrá jugar de principio a fin sin teclado ni ratón, incluida la selección de partida, la exploración, las conversaciones, el inventario, las deducciones, el guardado y la carga. Mantener disponibles el teclado y el ratón.

**Distribución propuesta para probar.** Stick izquierdo para caminar respecto a la pantalla, cruceta para recorrer opciones, A para interactuar o confirmar, B para volver, X para el candil, Y para el cuaderno y Menú para pausar. LB y RB giran un cuarto de vuelta por pulsación. LT aleja y RT acerca. Mostrar la opción seleccionada y las indicaciones del mando al usarlo.

**Pendiente de prueba.** Comparar cuatro vistas dibujadas con arquitectura 3D de proyección isométrica y acabado pixel art. La [prueba del motor nativo](PLAN_DESARROLLO.md#prueba-del-motor-nativo) queda fuera del hito web activo. La migración completa sigue abierta.

## Decisiones aún abiertas

| Momento | Pregunta que requiere diseño |
|---|---|
| A.4.1 | ¿Qué huella o testimonio independiente demuestra cada acusación? ¿Cómo se rectifica una hipótesis? |
| A.4.2 | ¿Qué cerraduras quedan excluidas de la llave maestra? ¿Qué otras oportunidades hay para entrar y salir? ¿Cómo se perciben cansancio y sospecha? |
| A.5 | ¿Qué escalas funcionan en cada resolución? ¿Cómo se representan el barro, la lluvia y los reflejos sin ocultar pistas? |
| Antes de implementar M6 | ¿Cómo recupera el jugador el texto que el Prior guarda bajo llave? ¿Qué operación exacta libera el estante sur y de dónde procede el plano de fábrica antiguo? |
| Antes de B | ¿Quién traicionó a Gerardo, por qué eligió a esos testigos, qué sobrevivió y quién lo sabía? ¿Qué desea alterar Raniero? ¿Cómo se transmite la Paleta y qué cuesta restituir los nombres? ¿Cómo se recupera el texto del folio? |

**Criterio editorial de A.4.0.** Se mantienen S1, I1, P2, P3 y P6 como requisitos del guion previo y se protegen frente al archivado. P1, P4, P5 e I2 siguen siendo opcionales. Revisar la disponibilidad de sus fuentes antes de implementar B. La identidad del traidor sigue sin asignarse.

## Cementerio de C3 · 16 de diciembre de 2026

Aprobado el [Eje sobrio](../referencias/cementerio-a56/conjunto/Revision.html) con 28 lápidas sin inscripciones, camino de tierra y verja oriental oculta parcialmente por el muro. Se conserva el recorte de Álvar. Queda para M4 conciliar las 31 tumbas y el cenotafio previstos en el guion.

## Caminos y paisaje de C3 · 16 de diciembre de 2026

Se aprueba la dirección A, «Caminos abiertos de la meseta». Tierra compactada y vegetación otoñal enlazan con el cementerio. El paisaje se prolonga visualmente fuera del límite jugable. El usuario aprobó el [piloto entre el cementerio y la capilla](../referencias/caminos-a56/piloto/Revision.html) y su extensión a los demás caminos. El usuario aprobó también el [conjunto de caminos y paisaje exterior](../referencias/caminos-a56/conjunto/Revision.html).
