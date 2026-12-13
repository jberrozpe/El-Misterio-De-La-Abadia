# El misterio de la abadía · Plan de desarrollo

**13 de diciembre de 2026 · A.5.3.4.b · Investigación e interacciones en C3**

La revisión local incluye A.4.1, A.4.2, A.4.3, A.4.4, A.5.1, A.5.2, A.5.3.4.a y A.5.3.4.b sobre el prototipo A.3 (`280a4fe`) y la documentación A.4.0.

[Decisiones aprobadas](DECISIONES_DISENO.md) · [Guion con desenlaces](GUION_Y_MISIONES.md) · [Dirección artística](DIRECCION_ARTISTICA.md) · [Pruebas de A.1](PRUEBAS_HITO_A1.md)

## 1. Punto de partida

| Hito | Resultado |
|---|---|
| A.1 · Cerrado | Guardado, llaves, alcance de interacciones, orden de M1 y M2 y protección de la escolta. |
| A.2 · Cerrado | Puertas, visión, recorridos y rutinas de 14 personajes en seis franjas. |
| A.3 · Cerrado | Cuaderno, inventario, historial, teclado y confirmaciones de guardado. |
| Auditorías 1–3 · Realizadas | Jugabilidad y mapa, continuidad narrativa, escenarios y arquitectura. Los hallazgos alimentan los hitos siguientes. |
| A.4.0 · Documentado | Cuatro documentos relacionados, instrucciones de continuidad y lámina aprobada. |

## 2. Jugabilidad e investigación

| Hito | Trabajo | Prueba de cierre |
|---|---|---|
| **A.4.1 · Verificado** | Revisar las parejas de deducción, los testimonios y las acusaciones de M1 y M2. | Cumplir los casos de aceptación de abajo, incluida la recarga. |
| **A.4.2 · Verificado** | Reservar el control libre del reloj a F1. Equilibrar espera, fatiga, sospecha y permisos de las llaves. | Llegar al tratado y volver sin la llave maestra ni F1. Probar también el acceso con llave específica, el descanso y la recuperación tras ser descubierto. |
| **A.4.3 · Verificado** | Guardar posiciones, destinos, actividad, sueño y vigilancia de los monjes. Revisar puertas y transiciones asociadas. | Guardar mientras el Prior camina a su celda. Al cargar debe continuar el trayecto. Probar dos ranuras y un guardado antiguo. |
| **A.4.4 · Verificado** | Aplicar el reparto original y revisar las respuestas según lo que sabe cada personaje y la fase de la historia. | Contrastar conversaciones antes y después de ambas acusaciones. Revisar rótulos, cuaderno, objetivos, reglas y partidas antiguas. |

### A.4.1 · Casos de aceptación

Trabajar desde [pistas](../data/pistas.json), [diálogos](../data/dialogos.json), [objetivos](../data/objetivos.json) y el [gestor del misterio](../src/game/MysteryManager.ts). Conservar el acceso anticipado a indicios.

1. Mostrar únicamente el cirio al Copista. El cuaderno registra lo que dijo sobre el cirio. La coartada sobre Completas solo aparece al preguntar por ella. Una declaración posterior conserva la versión anterior.
2. Combinar cerradura y cirio. Volver a combinar el cirio con el sabotaje permite investigar, pero no acusar. Revisar las otras cinco parejas de autoría con el mismo criterio de independencia.
3. Con M1 resuelta, plano y tratado, combinar folio y avistamiento del Monaguillo. Queda una hipótesis pendiente de corroboración. Verificar los requisitos también al hablar con el Prior.
4. Encontrar primero el folio, guardarlo y recuperarlo. Completar M1 y M2 por una vía de testimonios y otra de pruebas materiales. Comprobar que una hipótesis equivocada se puede revisar y que el objetivo orienta sin revelar al culpable.
5. Cargar una partida anterior con fichas genéricas o pruebas antiguas. Evitar atribuir diálogos nunca oídos. Documentar la migración y cualquier investigación que se reabra.

En A.4.1 se corrige lo que se anota y lo que se puede demostrar. Los cambios generales de nombres y voces se describen en A.4.4.

### Cierre de A.4.1 · 13 de diciembre de 2026

- **M1.** Las seis parejas antiguas permiten plantear una hipótesis. Volver a usar el cirio tras deducir el sabotaje no acredita la entrada. La firma raspada de Completas encaja con su calco en el atril. Por la vía oral, preguntar por la ronda y la coartada permite confrontar al Copista y cotejar su admisión con la ronda. Su versión inicial permanece en el cuaderno.
- **M2.** El desgarro y la inicial partida vinculan la hoja al tratado. El avistamiento junto al altar deja abierta la hipótesis. Cruzar el recibo o las entregas del Boticario con el borrador o el reconocimiento de la hoja por el Monaguillo acredita la autoría. El Prior vuelve a exigir M1, plano, tratado, folio y corroboración. Al demostrar cada caso, el cuaderno identifica la interpretación descartada. Los objetivos orientan sin nombrar al responsable.
- **Migración de partidas v1.** Al cargar se conservan los objetos y se reconstruyen las declaraciones según `askedOptionIds`. Una ficha genérica sin pregunta registrada se omite y se puede volver a preguntar. Se validan las deducciones y los cierres por sus requisitos y parejas actuales. Una prueba antigua sin respaldo vuelve a hipótesis si hay indicios suficientes. Si falla M1 se reabren ambas investigaciones. Si solo falla M2 se mantiene M1. La prueba con una partida antigua simulada reabrió ambas y conservó el folio y la declaración del cirio.
- **Verificación.** 14 pruebas de lógica y regresión y 13 de navegador en Chrome. Ambos recorridos empezaron por el folio y usaron inspecciones, diálogos, combinaciones y recargas desde la interfaz, con posiciones preparadas para acercarse a pistas y testigos. Se probaron ambos interlocutores de M1, la entrega al Prior y F1 con reloj, visión y colisiones. Compilación correcta con aviso de tamaño del paquete. El trayecto completo sin ayudas se comprueba en A.4.2.

### A.4.2 · Equilibrio en prueba local

- **Reloj.** A ritmo normal pasan 30 segundos por hora. La pausa libre, el ritmo y los saltos quedan en F1. Esc pausa la partida, incluidas las aperturas temporales. Al cargar se reanuda el reloj aunque el guardado tuviera la pausa de pruebas. Los días no caducan. Se puede esperar en el Claustro, rezar en la Iglesia de día o copiar en el Scriptorium de Tercia a Sexta. Las tres acciones avanzan una franja sin recolocar a los monjes.
- **Vigor.** En [gameplay.json](../data/gameplay.json), entrar en una franja diurna cuesta 14 y entrar en Completas o Maitines cuesta 20. Descansado de 45 a 100, cansado de 20 a 44 (92 % de marcha), agotado de 0 a 19 (82 %). Incluso a cero se puede investigar. La cama de día recupera 35 hasta la campana siguiente. Desde Vísperas permite dormir hasta Laudes y recuperar todo el vigor.
- **Sospecha.** En [sigilo.json](../data/sigilo.json), cada escolta añade 25 hasta 100. Las campanadas y las siestas no reducen la sospecha. Dormir resta 12 y rezar hasta la campana resta 15. Desde el máximo, dos oraciones dejan 70 y vuelven a estar disponibles las preguntas limitadas a 75.
- **Permisos.** La maestra abre el Scriptorium, las dos entradas de la Botica, la Hospedería y la verja del Cementerio. Cada llave individual abre su dependencia. La Biblioteca conserva el mecanismo por deducción. En [horarios.json](../data/horarios.json), el Prior visita las celdas del Cardenal e Inquisidor, el Celador entra al Calabozo y el Bibliotecario revisa la cámara en Sexta. El cierre automático tarda 12 segundos desde que se aparta el monje, 28 en la Sala Secreta. Un pestillo interior permite salir sin llave y respeta el umbral ocupado.

**Resultado local.** 31/31 pruebas superadas, 14 de lógica y 17 de Chrome, incluidas las 27 garantías anteriores y cuatro pruebas nuevas. TypeScript y compilación de producción correctos. Vite mantiene el aviso por tamaño del paquete. El recorrido completo se hizo aparte de esas 31 pruebas.

#### Recorrido de cierre en Chrome

Partida nueva automatizada con teclado, clics, cuaderno y menú de pausa. El conductor leyó la posición, el mapa transitable y las rondas para orientar las pulsaciones y sincronizar las esperas. No escribió posiciones ni modificó el reloj, las puertas, el inventario o el progreso. Sin F1, teletransportes, recargas ni llaves.

1. En Laudes, desde la celda, inspeccioné el borrador del Iluminador, bajé las escaleras y recogí el folio del altar. Esperé a Tercia en el Claustro.
2. Aproveché la apertura norte de la Botica para leer el recibo de aceite. Entré en el Scriptorium durante las rondas. Combiné el registro de préstamos con el pigmento del atril y presenté la prueba al Bibliotecario. La deducción abrió la Biblioteca, donde consulté el plano.
3. Esperé demasiado cerca de la ruta al este de la galería. El Bibliotecario me descubrió y me escoltó a la celda (+25). Volví por la Iglesia y el paso sur del Scriptorium. La espera desde Tercia resultó larga, por lo que añadí después la opción de copiar hasta Sexta y la probé por separado.
4. Desde el oeste de la galería observé la apertura hacia las 16:29. Esperé a que el Bibliotecario se retirara, crucé y examiné el tratado. Combiné el recibo y el borrador. Dejé cerrar la puerta y accioné el pestillo interior hacia las 17:44. Volví por el vestíbulo y el Scriptorium. Recé hasta Vísperas en la Iglesia (25 → 10).

5. Esperé al Prior, que regresaba a pie desde la planta alta, y le entregué el folio a las 20:06. Comprobé los dos casos resueltos, cero llaves y ningún error de página.

**Pruebas con estados preparados.** Se comprobó aparte la entrada con la llave de la Sala Secreta, la salida tras retirarla, la pausa de menú, la carga de un reloj detenido, la copia hasta Sexta, las tres velocidades, la siesta, el sueño, las capturas con escolta y la reapertura del diálogo desde sospecha máxima. En dos jornadas simuladas, 14 monjes recorrieron 84 combinaciones de personaje y franja, con 179 destinos comprobados. Se observaron tres aperturas de la cámara en cada Sexta y se abrieron también las celdas privadas y el Calabozo.

**Pendiente de valoración.** Ajustar si procede los porcentajes de marcha y la duración de las ventanas tras la prueba del jugador. La llave de la cámara sigue en poder del Bibliotecario, que duerme dentro. Sirve para volver a entrar tras sustraerla. La primera entrada sin ayudas se comprobó siguiendo la ronda. La continuidad al cargar se comprueba en A.4.3.

### A.4.3 · Persistencia de personajes y estado del mundo

- **Continuidad.** Cada ranura v2 guarda la planta, posición, orientación, destino de la agenda, tramo pendiente, espera, sueño y vigilancia de los 14 monjes. Se recuperan la última posición vista, la investigación de una presencia, la alerta y las pausas de saludo. La actividad se obtiene de la agenda, la posición y el estado del monje. La carga no hace sonar la campana ni aplica fatiga.
- **Entorno.** Se conserva el ritmo y el progreso de la franja. La pausa de F1 se libera al cargar como en A.4.2. Se recuperan vigor, sospecha, llaves, investigación, lado del umbral y puertas. Cada cierre conserva su tiempo restante, incluido el pestillo interior. Las aperturas manuales permanecen abiertas. La misma operación reconstruye paso, visión y aspecto.
- **Transiciones.** La escolta se guarda tras aplicar la penalización y calcular las dos rutas. Se recuperan el tramo, el tiempo transcurrido y el margen posterior sin repetir la captura. En una escalera se avisa y se escribe al acabar la animación. Una nueva partida o una carga cancela las solicitudes pendientes de la partida anterior.
- **Compatibilidad.** Se conservan las claves de almacenamiento del navegador. La v1 reconstruye las rutinas y las puertas según la franja a ritmo normal porque carece de esas instantáneas. Las llaves ausentes se tratan como inventario vacío. La lectura no sobrescribe la ranura. El siguiente guardado escribe v2. Una instantánea incompleta o con rutas inválidas se rechaza antes de sustituir la partida en curso.

**Resultado local.** 37/37 pruebas superadas, 14 de lógica y 23 de Chrome. Se mantienen las 31 anteriores. En las pruebas de diálogo se descarta la ruta de origen al colocar artificialmente a un testigo. TypeScript y compilación de producción correctos, con el aviso de Vite por tamaño del paquete.

**Prueba de cierre.** Tras recargar la página completa en Chrome y pulsar Continuar, el Prior conservó su trayecto de Completas, cambió de planta y llegó andando a su cama. Se alternaron ranuras con el Prior en camino y dormido y el Celador esperando y patrullando. Se comprobó la reacción durante sospecha y alerta, la escolta con una única penalización, la escalera, la Biblioteca a mitad del cierre, la apertura manual, el pestillo, la migración v1 y el rechazo de datos dañados. F1 sigue operativo.

**Cobertura y límites.** Pruebas automatizadas con estados preparados y avance controlado de la simulación. Durante las seis franjas se compararon 77 guardados y cargas, con un máximo observado de 14 737 bytes por partida en JSON. Los 14 monjes durmieron y despertaron. No se repitió el recorrido completo sin ayudas de A.4.2. La continuidad del reparto se verifica en A.4.4.

### A.4.4 · Reparto original y continuidad · 13 de diciembre de 2026

**Juego actual.** Álvar de Haro y Miranda investiga en Salamanca, otoño de 1310. [Reparto y cronología](GUION_Y_MISIONES.md#3-reparto-y-conocimiento). Los 14 habitantes tienen voces propias. Hay 36 opciones de conversación y 25 testimonios. El menú se actualiza al confesar y al resolver. F1 permite obtener las pistas materiales sin añadir declaraciones. El atril y el registro conservan partes de la firma de Lope de Toro. Se mantienen los identificadores, las parejas de deducción, las rutas y los horarios. En el mapa solo cambian tres rótulos.

**Pruebas locales.** 17 pruebas de regresión superadas. En Chrome pasaron las 25 pruebas de la primera ejecución. Tras los últimos ajustes pasaron cinco pruebas seleccionadas, cuatro repetidas y una adicional de F1, para 26 casos distintos de navegador. Compilación correcta con aviso de tamaño de Vite.

- M1 por registro y atril ante Rodrigo o por admisión y ronda ante Sancho. La coartada queda en el cuaderno y deja de ofrecerse al confesar. Se comprobó a Lope y Sancho antes y después de M1.
- M2 por recibo y borrador o por Mendo y Pablo, con plano, tratado y folio. Se comprobó a Íñigo y Gonzalo antes y después de la entrega. Se conservó la hoja recogida antes de resolver M1.
- Guardados preparados v1 y v2 con coartada, admisión y resolución. Se recuperaron los nombres vigentes y solo las fichas de preguntas registradas. Las partidas anteriores guardan identificadores, por lo que las declaraciones se leen con la redacción actual.

**Alcance.** Chrome usó posiciones y estados preparados. No se repitió la partida completa sin ayudas de A.4.2. Quedan la valoración del tono por el jugador y las preguntas de guion futuras, incluida la identidad del traidor de 1278. Sin misiones posteriores ni personajes nuevos en juego.

## 3. Renovación visual

Validar una estancia piloto antes de extender cada cambio. Usar las mismas posiciones, horas y resoluciones para comparar.

| Hito | Trabajo | Prueba de cierre |
|---|---|---|
| **A.5.1 · Verificado** | Transparencia de anaqueles y muros, escaleras y entrada al cementerio. | Mantener cabeza, pies y salida reconocibles al caminar y al detenerse. |
| **A.5.2 · Verificado** | Tres niveles de zoom y escala inicial según resolución. | Probar escritorio pequeño, medio y grande. Comprobar clics, márgenes y alcance visual. |
| A.5.3 | Piedra, encalado, madera, pavimentos y mobiliario. | Comparar el mismo rincón de día y de noche. Verificar que se reconocen la ruta y los objetos útiles. |
| A.5.4 | Personalizar las celdas individuales. | Distinguir tres dormitorios contiguos sin rótulos y reconocer la puerta propia al volver. |
| A.5.5 | Renovar claustro, iglesia, scriptorium y demás interiores, uno a uno. | Reconocer cada función sin etiquetas y conservar las interacciones. |
| A.5.6 | Otoño castellano, huerto, jardín, cementerio y paisaje exterior. | Revisar desde la entrada y el borde del mapa. Actualizar también título y textos estacionales. |
| A.5.7 | Plano general de la abadía. | Localizar el destino y cambiar de planta sin revelar la solución de la Torre. |

### A.5.3.1 · Proporciones aprobadas en ensayo independiente

Se eligió la celda del novicio de 5 × 5 con distribución alternativa, mobiliario híbrido ampliado y recorte dinámico. Se conserva la variante de 6 × 6 para comparar. El ensayo externo `Hito A.5.3.1 - Recorte dinamico/Probar.html` permite caminar entre ambas estancias de cada tamaño por el corredor y ver los muebles en penumbra al salir.

### A.5.3.2 · Refinamiento artístico aprobado

El usuario aprobó la propuesta del ensayo independiente `Hito A.5.3.2 - Refinamiento artistico`. Se conservan la comparativa y las capturas de Sexta y Maitines. La aprobación visual se limita a la celda del novicio. Queda por validar su funcionamiento en el juego principal.

### A.5.3.3 · Estudio de integración completado

Los estudios externos A.5.3.3 y A.5.3.3.b compararon la ampliación de las celdas y la coherencia entre plantas. Se eligió C3 revisada para el ensayo jugable.

### A.5.3.3.c · Trazado de C3 revisada aprobado

El usuario aprobó el prototipo externo `Hito A.5.3.3.c - C3 revisada/Probar.html`. La misma carpeta conserva el informe, la superposición de plantas, las capturas y las mediciones. En Chrome se comprobaron las tres plantas, los tres tramos de escalera en ambos sentidos, puertas, rondas, visibilidad y F1. Se cronometraron diez trayectos y cuatro cruces preparados. Desde la celda del Iluminador al Scriptorium se midieron 14,67 s por la principal y 8,42 s por servicio.

### A.5.3.4.a · Integración arquitectónica de C3 revisada · 13 de diciembre de 2026

**Mapa principal.** `data/abbey_c3.json` conserva la geometría del ensayo. La comparación de sus 4.669 losas con el original del ensayo, descontando el desplazamiento común del origen, no detectó diferencias en muros, puertas ni ocupación. En planta baja se distribuyen el claustro, las dependencias, la hospedería y el anexo oriental provisional con Biblioteca, galería y Sala Secreta. La reserva al norte del anexo queda libre para la Torre y su sótano. La residencia tiene diez celdas y la segunda planta parcial otras tres, sala de ensayo del coro y despacho restringido del Prior. Las trece celdas tienen 5 × 5 losas interiores antes de colocar los muebles.

**Funcionamiento.** Las plantas, destinos de prueba y enlaces se leen del mapa. La navegación admite plantas intermedias. Los monjes mantienen los horarios y actividades anteriores con destinos provisionales proyectados en la nueva estancia. En igualdad de tramos prima el orden del mapa. Las puertas comunes se abren al acercarse y vuelven a cerrarse cuando queda libre el paso. Cada acceso del Scriptorium y la Botica conserva su propio estado aunque comparta llave. El umbral doble de la Sala Secreta actúa como una sola puerta.

**Prueba de cierre en Chrome.** La regresión de C3 en `tests/browser.mjs` parte de estados preparados. Con puertas abiertas comprueba la continuidad de 3.427 losas transitables (2.766, 465 y 196 por planta) y conduce al novicio desde los rellanos hasta 52 destinos, incluidos caminos, galerías y miradores, en pasos de simulación de 25 ms. Contrasta los 55 umbrales de losa abiertos y cerrados con colisión y visión. Con teclado se comprobaron el muro y la salida de la celda, los tres tramos de escalera en ambos sentidos y la Sala Secreta cerrada y después con llave preparada. Se probaron F1 y colisiones en las tres plantas, el centrado al desembarcar, el recorte de primer plano y los tres niveles de zoom. [Galería local de 11 capturas](../../A.5.3.4.a%20-%20Capturas/Galeria.html) a 1280 × 800, fuera del repositorio. Para regenerarlas, definir `C3_SHOTS` con la carpeta de destino al ejecutar la prueba.

**Recuperación y partidas.** Desde el título, «Mapa original · recuperar partidas» abre `?mapa=original` con `data/abbey_map.json` y las ranuras históricas. C3 usa ranuras separadas y exige la marca `c3-v1`. No se migran coordenadas. Se verificó guardar y cargar en la segunda planta, conservar intacta una ranura original de prueba y rechazar un guardado sin marca. Las regresiones históricas se ejecutan expresamente con el mapa original.

**Resultado final.** TypeScript y compilación de producción correctos. Vite mantiene el aviso por tamaño del paquete. Pasaron 19 de 19 pruebas de lógica y 29 de 29 en Chrome en la ejecución final (28 históricas del mapa original y una regresión integral de arquitectura C3).

**Valoración y límites.** El segundo acceso acorta el trayecto hacia el Scriptorium y la galería permite rodear los desembarcos. En el rellano residencial los dos tramos se distinguen peor con el zoom cercano. Para comprobarlos, salir de la primera escalera y pisar la siguiente, vigilando que la cámara acompañe al novicio sin devolverlo a la planta anterior. Quedan pendientes los cruces entre personajes, escoltas, ajuste de rondas y tiempos, accesos e interacciones de M1 y M2 en una partida sin ayudas, rendimiento prolongado y acabado artístico. Las pruebas de arquitectura no acreditan una partida completa en C3.

### A.5.3.4.b · Investigación e interacciones en C3 · 13 de diciembre de 2026

**Integración local.** Los 14 examinables tienen posiciones propias en [C3](../data/abbey_c3.json), vinculadas a los identificadores de [pistas](../data/pistas.json). Se puede pulsar sobre la señal elevada o sobre el objeto. La carta y la cama admiten también el extremo del mueble. Las dos mesas de la Botica se distinguen por su posición y el leccionario está sobre la mesa del Refectorio. Se mantienen los hallazgos anticipados, las pruebas exigidas para acusar y el orden de cierre de M1 y M2.

**Accesos.** Las 16 cerraduras ocupan 17 losas. La maestra abre cinco entradas del Scriptorium, tres de la Botica, dos de la Hospedería y la verja del Cementerio. Quedan fuera las habitaciones del Cardenal e Inquisidor, el Calabozo, la Biblioteca y la Sala Secreta. En C3 se asignaron provisionalmente al Celador las cinco llaves específicas sin portador (las dos habitaciones, Calabozo, Hospedería y Cementerio). El Prior conserva la maestra y Sancho, Lope y el Boticario sus llaves. Los pasos nuevos heredan las restricciones de la galería residencial o el claustro según la planta. El despacho del Prior permanece restringido.

**Incidencias corregidas.** La proyección por estancia dejaba todas las paradas de Sexta de Sancho dentro de la Biblioteca. Se recuperaron los destinos de galería y cámara, las visitas del Prior a los huéspedes y la del Celador al Calabozo, sin cambiar franjas, velocidades ni esperas. El acceso oriental del Scriptorium permite volver desde el pasaje aunque se cierre. Una columna bloqueaba la salida de servicio de la Hospedería incluso con la puerta abierta. Se apartó una losa dentro de la sala y se aplicó la misma llave que al acceso principal. Se conservaron los muros, puertas, escaleras e identificadores de guardado.

**Partida nueva sin ayudas en Chrome.** Recorrido automatizado mediante WASD, E, ratón, cuaderno, actividades y menú de pausa. El conductor leyó la posición, el mapa y las rondas para guiar las acciones. Sin F1, cambios artificiales de posición o reloj, recargas, llaves ni escritura del progreso. Se mantuvo la misma partida después de la captura.

1. Álvar leyó la carta y el borrador del Iluminador, bajó al claustro, oyó a Rodrigo, recuperó el folio del altar y preguntó al Boticario. Al contrastar la coartada de Lope obtuvo su admisión. La combinó con la ronda y presentó las pruebas a Sancho en Laudes, a las 07:05. El mecanismo de la Biblioteca quedó abierto.
2. Esperó a Tercia en el claustro y siguió a los monjes por el acceso sur del Scriptorium. Copió hasta Sexta y leyó el plano. Sancho lo descubrió junto al umbral secreto. Volvió a la celda con 25 de sospecha y conservó lo investigado.
3. Tras descansar y volver al anexo, esperó al oeste de la galería. Sancho abrió hacia las 14:05. Álvar esperó su retirada y examinó el tratado a las 14:45. Combinó las entregas del Boticario con el borrador de Íñigo. Regresó por los pestillos del pasaje oriental y del claustro, rezó hasta Vísperas y entregó el folio a Gonzalo en la Iglesia a las 19:20. Cuaderno e inventario confirmaron las dos investigaciones resueltas, la hoja entregada, cero llaves y cero sospecha.

**Estados preparados, por separado.** En [las regresiones de Chrome](../tests/browser.mjs) se comprueban los 14 objetos, la hipótesis insuficiente, los testimonios escuchados y las acusaciones ante Rodrigo y Sancho. M2 se cierra también con recibo y borrador o con las declaraciones del Boticario y el Monaguillo. Se comprueban el bloqueo de la conclusión anticipada, el cuaderno y el inventario tras recargar, las actividades diurnas y nocturnas, los custodios dormidos, el alcance con obstáculos y entre plantas, las llaves, el cruce y el pestillo de cada cerradura, las tres ranuras en plantas distintas y el aislamiento de las partidas originales.

**Cierre técnico.** TypeScript y compilación correctos, con el aviso de Vite por tamaño. Pasaron 19/19 pruebas de lógica y 34/34 en la batería de Chrome. Tras ampliar el alcance del mobiliario y ocultar «Continuar partida» cuando el mapa seleccionado carece de guardados, se añadió la regresión del selector y se repitieron 9/9 en Chrome (las siete de C3 y dos históricas de ranuras y maestra). Se comprobó además la subida al coro con E y la apertura y cierre de la puerta de servicio de la Hospedería con clic. Las dos ejecuciones de Chrome comparten pruebas.

**Pendiente en A.5.3.4.c.** No se observó un bloqueo obligatorio de M1 o M2. Revisar la coincidencia del Copista y el Iluminador en la entrada sur del Scriptorium, la detección en la galería y el retorno por escolta desde el anexo. Medir las ventanas de las rondas, valorar el equilibrio del llavero del Celador y comprobar los recorridos con otros horarios. La partida completa precedió al ajuste de la columna y los custodios, la ampliación de las zonas de clic y el aviso de escalera con E. Esos cambios se comprobaron aparte. No se realizó un test a ciegas ni un reajuste general de rutinas o sigilo.

### A.5.1 · Visibilidad del protagonista · 13 de diciembre de 2026

- **Profundidad.** Los elementos de primer plano comparten un recorte gradual alrededor de la figura y del suelo inmediato. Incluye remates, puertas, arcos, columnas, árboles y mobiliario. Se recupera la textura original al salir. En penumbra se suaviza localmente la oscuridad. Las colisiones, el paso, la visión de los monjes y la iluminación que usa el sigilo se conservan.
- **Recorrido de comprobación.** En la Biblioteca, mantener S desde (71,5 · 2,5) hasta Y 3,73 y volver con W. Mirar las bases y los pies. Girar entre Almacenes y Botica (30,5 · 25,5) y junto a la Cámara (72,5 · 18,5). Desde (34,5 · 2,5), subir con A y regresar con D tras apartarse del desembarco. El novicio conserva la opacidad durante ambos trayectos. Desde el huerto (8,5 · 16,5) se ven las jambas, las losas y el estado de la verja.
- **Chrome.** 50 parejas de capturas en la carpeta externa `Hito A.5.1 - Comparativas`, con galería en `Comparativas.html`. Sexta y Maitines a 1366 × 768, 1920 × 1080 y 2560 × 1440, con muestras de candil guardado y encendido. En 356 fotogramas de movimiento, giro y reposo se midió una opacidad máxima por obstáculo de 13/255 en tres puntos del eje del personaje. Sin parpadeos observados ni recortes residuales al alejarse. Pasaron 17 pruebas de lógica, 27 de Chrome (incluida la nueva regresión), TypeScript y compilación. Vite mantiene el aviso por tamaño del paquete.
- **Límites.** Posiciones preparadas y desplazamientos con teclado. Se detuvo la animación para comparar el mismo instante en ambos sentidos. Muestreo de escenarios y condiciones, sin partida completa. Al incorporar la Torre habrá que revisar sus piezas y encuentros.

### A.5.2 · Cámara adaptable y niveles de zoom · 13 de diciembre de 2026

- **Controles.** Rueda sobre el escenario, teclas + y − o botones inferiores derechos. Se empieza en Normal y se recuerda el nivel en el navegador, independientemente de la ranura. La escala se recalcula al cambiar el tamaño de la ventana.
- **Encuadre.** En el Claustro a 1366 × 768 se compararon 2×, 3×, 4× y el anterior 4,125×. A 3× se ven los dos corredores y el novicio sigue siendo legible. La escala entera evita el reparto irregular de píxeles. En los bordes se mantiene centrado al novicio y se conserva el fondo oscuro exterior.
- **Biblioteca.** La penumbra limita la vista de los anaqueles en coordenadas del mundo y descarta clics en la parte oculta. No cambia la luz que usan los monjes. Revisar el alcance cuando exista la Torre.

| Ventana de juego | Alejado | Normal | Cercano |
|---|---:|---:|---:|
| 1366 × 768 | 2× | 3× | 4× |
| 1920 × 1080 | 3× | 4× | 6× |
| 2560 × 1440 | 4× | 6× | 8× |
| 3840 × 2160 | 6× | 9× | 12× |

- **Comparativas.** Carpeta externa `Hito A.5.2 - Comparativas`, junto a A.5.1. `Comparativas.html` permite alternar resolución, hora y estancia y abrir los originales. Son 168 capturas de Chrome de celda, claustro, iglesia, Biblioteca, jardín, pasillo y escaleras en Sexta y Maitines con candil nocturno. Se usaron posiciones preparadas sin etiquetas, sin completar una partida.
- **Seguimiento.** En las doce combinaciones se hizo clic desde (71,5 · 2,5) hacia (71,5 · 3,5), se invirtió la marcha con W y se volvió con S hasta los anaqueles. En 1394 fotogramas el centro coincidió con el punto de referencia situado 12 píxeles de mundo por encima de los pies. Se mantuvo el recorte de ambos anaqueles.
- **Regresión.** Se probaron la rueda, los botones, el teclado, F1, el cuaderno, la pausa, la recarga y el cambio de tamaño. Pasaron 18 pruebas de lógica, 28 de Chrome, TypeScript y la compilación. Vite mantiene el aviso por tamaño del paquete.

## 4. Torre de la Biblioteca

| Hito | Alcance y validación |
|---|---|
| A.6.1 | Acordar plantas, recorridos y referencias. Trazar en papel la ruta de M2 y el secreto de M6. |
| A.6.2 | Generalizar plantas y conexiones entre edificios. Probar ida, vuelta, seguimiento de monjes y carga a ambos lados. |
| A.6.3 | Conectar Scriptorium, vestíbulo y archivo reservado. Resolver M2 en un recorrido corto que requiera leer el plano. |
| A.6.4 | Ampliar el laberinto. Ensayar orientarse por marcas y regresar sin perder al protagonista tras los muebles. |
| A.6.5 | Construir las plantas superiores acordadas. El observatorio depende de aprobación. |
| A.6.6 | Preparar el sótano y la Cámara de Seshat. Comprobar que M2 conserva su propio destino. |
| A.6.7 | Integrar planos, accesos y mecanismos. Repetir M1 y M2 completas y probar el acceso final en una situación de ensayo. La resolución narrativa de M6 llegará más adelante. |

## 5. Auditorías aplazadas

Retomar tras A.6.7. Mantener el orden y presentar los hallazgos de cada auditoría antes de encargar los cambios.

| Nº | Área | Pregunta principal |
|---|---|---|
| 4 | Personajes y animaciones | ¿Se reconocen oficio, actividad y dirección al caminar? |
| 5 | Pistas y objetos | ¿Se distinguen y se pueden examinar sus rasgos relevantes? |
| 6 | Iluminación y efectos | ¿El jugador interpreta la sombra, el candil y el peligro? |
| 7 | Interfaz | ¿Se puede investigar con comodidad en distintas resoluciones? |
| 8 | Efectos sonoros | ¿Las acciones y distancias tienen una respuesta audible coherente? |
| 9 | Música y ambiente | ¿Las transiciones y silencios sostienen la tensión? |
| 10 | Rendimiento y estabilidad | ¿Qué ocurre con los tiempos de carga, los fotogramas y la memoria en sesiones largas? |

## 6. Mundo, aventura y publicación

- **B.1–B.6.** Estados del mundo, eventos y dependencias, horarios por fase, cambios de reparto, diálogos condicionados y persistencia completa. Probar que esperar varios días y cargar partidas no elimina pruebas imprescindibles.
- **C.** Presentar al Cardenal vivo, su secretario y el Hermano sin Rostro. Preparar la llegada del inquisidor y los alguaciles en M3.
- **D.** Implementar y validar individualmente M3, M4, M5 y M6. Integrar en cada misión las líneas obligatorias del guion.
- **E.** Completar las historias opcionales y comprobar caminos con y sin ellas. Preparar sus activadores al desarrollar la misión de origen.
- **F.** Tentación, decisiones sobre la Paleta y epílogos. Probar las condiciones de cada final.
- **G.** Acabado visual, interfaz y sonido según las auditorías y los escenarios nuevos.
- **H.** Rendimiento final, partidas completas con jugadores nuevos, compatibilidad de guardados, dificultad y distribución. Web primero. Versión instalable por decidir.

## Cierre de cada hito

En cambios jugables ejecutar las pruebas pertinentes, compilar y validar en el navegador antes de avanzar. Los comandos disponibles son `npm test`, `npm run test:browser`, `npm run build` y `npm run dev`. Distinguir las pruebas con estados preparados de los recorridos normales. Mantener F1 operativo.

Anotar resultado, pruebas y límites en este plan. Revisar con el usuario, corregir y guardar en GitHub cuando lo indique. Para cambios solo documentales, comprobar enlaces, referencias y alcance del cambio.
