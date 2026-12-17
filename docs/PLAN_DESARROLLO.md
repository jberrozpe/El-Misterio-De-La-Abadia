# El misterio de la abadía · Plan de desarrollo

**17 de diciembre de 2026 · A.6.3 aprobado y cerrado · Siguiente hito A.6.4 · Ampliar el laberinto**

La revisión local incluye A.4.1, A.4.2, A.4.3, A.4.4, A.5.1, A.5.2, A.5.3.4.a, A.5.3.4.b, A.5.3.4.c y la revisión visual de A.5.3.4.d sobre el prototipo A.3 (`280a4fe`) y la documentación A.4.0.

[Decisiones aprobadas](DECISIONES_DISENO.md) · [Guion con desenlaces](GUION_Y_MISIONES.md) · [Dirección artística](DIRECCION_ARTISTICA.md) · [Diseño de la Torre A.6.1](A.6.1_TORRE_BIBLIOTECA.md) · [Pruebas de A.1](PRUEBAS_HITO_A1.md)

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

- **Reloj.** Pasan 60 segundos por hora. La pausa libre y los saltos quedan en F1. Esc pausa la partida, incluidas las aperturas temporales. Al cargar se reanuda el reloj aunque el guardado tuviera la pausa de pruebas. Los días no caducan. Se puede esperar en el Claustro, rezar en la Iglesia de día o copiar en el Scriptorium de Tercia a Sexta. Las tres acciones avanzan una franja sin recolocar a los monjes.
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

Prioridad acordada el 14 de diciembre de 2026. Completar primero el estilo de los escenarios según el [estándar visual híbrido](ESTANDAR_VISUAL.md). [Modelos, esfuerzo y prompt del siguiente paso](DIRECCION_DE_HITOS.md). Iglesia y scriptorium aprobados. El acabado B del refectorio está integrado. Cocina aprobada y cerrada. Jardín y huerto terminados. Cementerio aprobado. Siguen los caminos y el paisaje exterior.

Validar una estancia piloto antes de extender cada cambio. Usar las mismas posiciones, horas y resoluciones para comparar.

| Hito | Trabajo | Prueba de cierre |
|---|---|---|
| **A.5.1 · Verificado** | Transparencia de anaqueles y muros, escaleras y entrada al cementerio. | Mantener cabeza, pies y salida reconocibles al caminar y al detenerse. |
| **A.5.2 · Verificado** | Tres niveles de zoom y escala inicial según resolución. | Probar escritorio pequeño, medio y grande. Comprobar clics, márgenes y alcance visual. |
| A.5.3 | Piedra, encalado, madera, pavimentos y mobiliario. | Comparar el mismo rincón de día y de noche. Verificar que se reconocen la ruta y los objetos útiles. |
| A.5.4 · Aprobado | Personalizar las trece celdas individuales. | Distinguir tres dormitorios contiguos sin rótulos y reconocer la puerta propia al volver en Sexta y Maitines. |
| A.5.5 | Renovar claustro, iglesia, scriptorium y demás interiores, uno a uno. | Reconocer cada función sin etiquetas y conservar las interacciones. |
| A.5.5.1 · Aprobado | Claustro y patio central de C3. | Distinguir pasos, borduras y apoyos tras la lluvia. Seguir a Álvar detrás de la piedra y del árbol. |
| A.5.5.2 · Aprobado | Iglesia de C3. | Contrastar la nave en Vísperas con la lámina, comprobar el órgano y la posición de Beltrán, seguir el rojo hasta el altar, ver a Álvar tras cada pilar y conservar ambas inspecciones. |
| A.5.5.3 · Aprobado | Scriptorium de C3. | Reconocer los puestos de copia e iluminación, conservar las pistas y los cinco accesos. |
| A.5.5.4 · Cerrado | Refectorio de C3. | Reconocer el púlpito sin monjes y comprobar la lectura del prior, el servicio de Pascual y el acceso al leccionario en Sexta. |
| A.5.5.5 · Aprobado | Cocina de C3. | Reconocer el hogar y la preparación de alimentos sin rótulos. Conservar los tres pasos y el servicio al refectorio. |
| A.5.6 · Aprobado y cerrado | Otoño castellano, huerto, jardín, cementerio y paisaje exterior. | Revisar desde la entrada y el borde del mapa. Actualizar también título y textos estacionales. |
| A.5.7 | Plano general de la abadía. | Localizar el destino y cambiar de planta sin revelar la solución de la Torre. |

### A.5.3.1 · Proporciones aprobadas en ensayo independiente

Se eligió la celda del novicio de 5 × 5 con distribución alternativa, mobiliario híbrido ampliado y recorte dinámico. Se conserva la variante de 6 × 6 para comparar. El ensayo externo `Hito A.5.3.1 - Recorte dinamico/Probar.html` permite caminar entre ambas estancias de cada tamaño por el corredor y ver los muebles en penumbra al salir.

### A.5.3.2 · Refinamiento artístico aprobado

El usuario aprobó la propuesta del ensayo independiente `Hito A.5.3.2 - Refinamiento artistico`. Se conservan la comparativa y las capturas de Sexta y Maitines. La aprobación de este ensayo se limita a la celda del novicio. La validación en el juego principal se recoge en A.5.3.4.d.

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

**Integración local.** Los 14 examinables tienen posiciones propias en [C3](../data/abbey_c3.json), vinculadas a los identificadores de [pistas](../data/pistas.json). Se puede pulsar sobre la señal elevada o sobre el objeto. La carta y la cama admiten también el extremo del mueble. Las dos mesas de la Botica se distinguen por su posición y el leccionario está en el púlpito del Refectorio. Se mantienen los hallazgos anticipados, las pruebas exigidas para acusar y el orden de cierre de M1 y M2.

**Accesos.** Las 16 cerraduras ocupan 17 losas. La maestra abre cinco entradas del Scriptorium, tres de la Botica, dos de la Hospedería y la verja del Cementerio. Quedan fuera las habitaciones del Cardenal e Inquisidor, el Calabozo, la Biblioteca y la Sala Secreta. En C3 se asignaron provisionalmente al Celador las cinco llaves específicas sin portador (las dos habitaciones, Calabozo, Hospedería y Cementerio). El Prior conserva la maestra y Sancho, Lope y el Boticario sus llaves. Los pasos nuevos heredan las restricciones de la galería residencial o el claustro según la planta. El despacho del Prior permanece restringido.

**Incidencias corregidas.** La proyección por estancia dejaba todas las paradas de Sexta de Sancho dentro de la Biblioteca. Se recuperaron los destinos de galería y cámara, las visitas del Prior a los huéspedes y la del Celador al Calabozo, sin cambiar franjas, velocidades ni esperas. El acceso oriental del Scriptorium permite volver desde el pasaje aunque se cierre. Una columna bloqueaba la salida de servicio de la Hospedería incluso con la puerta abierta. Se apartó una losa dentro de la sala y se aplicó la misma llave que al acceso principal. Se conservaron los muros, puertas, escaleras e identificadores de guardado.

**Partida nueva sin ayudas en Chrome.** Recorrido automatizado mediante WASD, E, ratón, cuaderno, actividades y menú de pausa. El conductor leyó la posición, el mapa y las rondas para guiar las acciones. Sin F1, cambios artificiales de posición o reloj, recargas, llaves ni escritura del progreso. Se mantuvo la misma partida después de la captura.

1. Álvar leyó la carta y el borrador del Iluminador, bajó al claustro, oyó a Rodrigo, recuperó el folio del altar y preguntó al Boticario. Al contrastar la coartada de Lope obtuvo su admisión. La combinó con la ronda y presentó las pruebas a Sancho en Laudes, a las 07:05. El mecanismo de la Biblioteca quedó abierto.
2. Esperó a Tercia en el claustro y siguió a los monjes por el acceso sur del Scriptorium. Copió hasta Sexta y leyó el plano. Sancho lo descubrió junto al umbral secreto. Volvió a la celda con 25 de sospecha y conservó lo investigado.
3. Tras descansar y volver al anexo, esperó al oeste de la galería. Sancho abrió hacia las 14:05. Álvar esperó su retirada y examinó el tratado a las 14:45. Combinó las entregas del Boticario con el borrador de Íñigo. Regresó por los pestillos del pasaje oriental y del claustro, rezó hasta Vísperas y entregó el folio a Gonzalo en la Iglesia a las 19:20. Cuaderno e inventario confirmaron las dos investigaciones resueltas, la hoja entregada, cero llaves y cero sospecha.

**Estados preparados, por separado.** En [las regresiones de Chrome](../tests/browser.mjs) se comprueban los 14 objetos, la hipótesis insuficiente, los testimonios escuchados y las acusaciones ante Rodrigo y Sancho. M2 se cierra también con recibo y borrador o con las declaraciones del Boticario y el Monaguillo. Se comprueban el bloqueo de la conclusión anticipada, el cuaderno y el inventario tras recargar, las actividades diurnas y nocturnas, los custodios dormidos, el alcance con obstáculos y entre plantas, las llaves, el cruce y el pestillo de cada cerradura, las tres ranuras en plantas distintas y el aislamiento de las partidas originales.

**Cierre técnico.** TypeScript y compilación correctos, con el aviso de Vite por tamaño. Pasaron 19/19 pruebas de lógica y 34/34 en la batería de Chrome. Tras ampliar el alcance del mobiliario y ocultar «Continuar partida» cuando el mapa seleccionado carece de guardados, se añadió la regresión del selector y se repitieron 9/9 en Chrome (las siete de C3 y dos históricas de ranuras y maestra). Se comprobó además la subida al coro con E y la apertura y cierre de la puerta de servicio de la Hospedería con clic. Las dos ejecuciones de Chrome comparten pruebas.

**Pendiente al cierre de A.5.3.4.b, revisado en A.5.3.4.c.** No se observó un bloqueo obligatorio de M1 o M2. Revisar la coincidencia del Copista y el Iluminador en la entrada sur del Scriptorium, la detección en la galería y el retorno por escolta desde el anexo. Medir las ventanas de las rondas, valorar el equilibrio del llavero del Celador y comprobar los recorridos con otros horarios. La partida completa precedió al ajuste de la columna y los custodios, la ampliación de las zonas de clic y el aviso de escalera con E. Esos cambios se comprobaron aparte. No se realizó un test a ciegas ni un reajuste general de rutinas o sigilo.

### A.5.3.4.c · Rutinas, sigilo y escoltas en C3 · 13 de diciembre de 2026

**Rutinas.** En la primera jornada se cruzaban el Copista y el Iluminador y el Cocinero atravesaba puestos ocupados. Una primera corrección formaba colas a la salida del refectorio y al despertar. En [horarios](../data/horarios.json), el apartado C3 separa los pupitres de Lope e Íñigo y retrasa cuatro segundos la salida de Íñigo en Tercia. Los dos novicios ensayan en el coro superior, con dos segundos entre salidas. El Cocinero sirve por el lado norte de las mesas. A Vísperas los comensales salen escalonados hasta los 14 s y se corrigen las descripciones de Botica, jardín y almacenes. Se conservan las franjas, las camas y los índices de destino de las partidas.

[Los monjes](../src/game/MonkAgent.ts) guardan 0,62 losas de separación en sus desplazamientos de rutina. Esperan 0,18 s o buscan un rodeo local en pasos de 0,2 losas. Comprueban 0,65 losas libres al desembarcar y evitan saludarse junto a puertas y escaleras o a través de un muro. Tras despertar a las 05:30 se preparan antes de salir, con 0,85 s de diferencia por puesto en el reparto. Estos márgenes no imponen una barrera al jugador.

**Sigilo.** Se mantienen los [valores de percepción](../data/sigilo.json). Cono de 72°, periferia de 0,95 losas y alcance diurno de 4,8. De Vísperas a Maitines el alcance es 2 en sombra, 4,5 con luz y 5,8 con candil. El candil despierta a 1,85 losas con línea de visión. Margen de 1,5 s y alerta sostenida otros 0,55 s antes de la captura. Tras perder de vista al novicio el monje investiga la última posición, busca durante 2,4 s y vuelve a su tarea. La sospecha local baja 0,45 por segundo, a mitad de ritmo en el seguimiento. En Chrome se comprobó la pared entre la galería y la Sala Secreta antes y después del recorte activo, la orientación, el seguimiento, la recuperación, la iluminación en el anexo y el despertar. No se modificaron los gráficos.

**Accesos.** Las aperturas se cuentan desde la primera hasta la última muestra abierta. Incluyen la proximidad del custodio y los 12 s posteriores a su retirada o 28 s en la Sala Secreta. Se midieron 14–18 s en la entrada sur del claustro, 17–31 s en la norte, 14 s hacia el pasaje oriental y tres visitas de 40–41 s a la Sala Secreta en Sexta. Una puerta abierta no garantiza pasar inadvertido. Seguir al grupo por el sur permite llegar al taller en Tercia. Otra opción es observar el acceso norte del claustro. En Sexta se puede salir por el pasaje oriental tras Sancho, esperar lejos del umbral secreto y aprovechar su vuelta. Los pestillos interiores permiten salir aunque haya terminado la ronda.

**Llavero provisional.** El Celador conserva Cementerio, Calabozo, Hospedería, Cardenal e Inquisidor. Una sola interacción da las cinco llaves, una ventaja amplia para explorar. El sueño previsto es de 02:30 a 05:30, con 77 segundos efectivos en cama al ritmo rápido. El Cementerio abre de día, el Celador visita el Calabozo y el Prior da acceso temporal a los aposentos. La maestra abre también la Hospedería, donde no se registró apertura de ronda. El llavero no abre el Scriptorium, la Biblioteca ni la Sala Secreta. Ambas investigaciones se completaron sin robarlo. Se mantiene la asignación provisional sin decidir un reparto nuevo ni extrapolar su equilibrio a misiones futuras.

**Captura y recuperación.** [La escolta](../src/game/AbbeyScene.ts) calcula el camino incluyendo los cierres de salida. Abre al alcanzar el paso, con cierre a los 3 s si queda libre y sin añadir llaves. Los dos avanzan a 1,45 veces la velocidad del acompañante y se esperan en la escalera. Desde el anexo se usa servicio. Una interrupción limpia la ruta y la campana actualiza la agenda sin borrar la escolta. Se conserva el límite de recuperación de 75 s, la penalización única de 25 y la protección de 3,5 s al regresar. Rezar resta 15 y dormir resta 12.

**Pruebas preparadas en Chrome.** [Regresiones](../tests/browser.mjs) de regreso desde Botica, celda del Prior, coro, galería y Sala Secreta. Con Rodrigo, los tiempos fueron 15, 6,25, 17,2, 39,75 y 45,9 segundos respectivamente, con pasos de 50 ms. Se forzó el cierre de los pasos, se recuperó el autoguardado y se recargó una ranura en marcha y tras cambiar de planta. Se comprobó la continuidad del recorrido hasta la celda, el cambio de franja, la cancelación mediante la función de traslado de F1 y la ausencia de sanciones duplicadas. Las pruebas históricas cubren migración, ranuras y mapa original. Se conserva el formato y la separación de mapas.

**Jornadas.** Tres ciclos consecutivos en Chrome a 30 s por hora, en pasos de 50 ms. Sin recolocar a los monjes entre franjas, se ejecutan reloj por franja, puertas y comportamiento, omitiendo el redibujado de personajes. Cada día los 14 alcanzaron todos los puestos de Laudes a Vísperas, durmieron en sus camas y despertaron. Separación mínima observada de 0,62 losas. Dos ciclos adicionales a 60 pasos por segundo y dos a 60 s por hora con pasos de 40 ms alcanzaron también los destinos diurnos. No se exige completar una ruta nocturna cuando corresponde dormir ni se garantiza esa separación durante alertas, escoltas o cambios instantáneos desde F1.

En una comprobación separada en Chrome, con los cierres inicialmente bajados, se calcularon rutas desde el rellano principal de cada planta con los permisos de cada monje. Fueron accesibles los 179 destinos y camas de las 84 combinaciones de personaje y franja. Esto incluye puestos nocturnos que no se llegan a visitar por estar durmiendo.

**Partida nueva completa en Chrome.** Recorrido automatizado con teclado y clics, sin F1, teletransportes, estados preparados, llaves regaladas, alteración del reloj ni recargas. El controlador externo leyó la escena para elegir movimientos, diálogos y momentos de paso. Es una ruta conocida, no una prueba a ciegas.

1. Álvar leyó la carta y el borrador de Íñigo. Bajó por la escalera principal, habló con Rodrigo, recogió la hoja del altar y preguntó al Boticario. Al contrastar la coartada de Lope, combinó su admisión con la ronda. Presentó las pruebas a Sancho a las 07:05.
2. Esperó a Tercia en el claustro, siguió a los monjes por el sur, copió hasta Sexta y salió por el pasaje oriental. Leyó el plano a las 12:30 y se apartó hacia el extremo occidental de la galería. Dejó que Sancho entrara y volviera antes de acercarse al tratado a las 14:30.
3. Combinó las entregas del Boticario con el borrador. Volvió por los pestillos, rezó hasta Vísperas en la Iglesia y encontró a Gonzalo en el patio. A las 19:15 entregó la hoja. Quedaron registradas ambas resoluciones, la entrega, cero llaves, cero capturas y cero sospecha. Las capturas del hito se probaron por separado.

**Cierre local.** Pasaron 19/19 pruebas de lógica, 38/38 en Chrome, TypeScript y la compilación de producción. Vite mantiene el aviso por tamaño del paquete. Sin cambios en la arquitectura, F1, las investigaciones ni las reglas de las llaves. Los tiempos dependen del ritmo, los cruces y la posición del jugador. La simulación no mide rendimiento gráfico prolongado ni agota las posibles interrupciones.

### A.5.3.4.d · Integración artística y rendimiento de C3 · Aprobado

**Referencia y alcance.** Se tomó la columna «Propuesta» de A.5.3.2 y la distribución de C3 revisada. [Galería local](../../Hito%20A.5.3.4.d%20-%20Integracion/Galeria.html) fuera del repositorio. Incluye la lámina, el prototipo C3, ocho comparaciones a 3× de la celda, la carta, el corredor y la celda contigua en Sexta y Maitines, y parejas diurnas y nocturnas de las tres plantas. Se prepararon las posiciones y las horas para reproducir los encuadres. La lámina solo ofrece una vista diurna de la celda. La cámara del juego sigue al novicio y la del ensayo se centra en la estancia.

**Juego principal.** [Materiales](../src/game/C3Materials.ts), [integración](../src/game/C3Art.ts) y [atlas aprobado](../assets/muebles-c3.png). En la celda de Álvar se conservan las huellas de dos losas, la carta sobre el pupitre, el arcón con jarra, la cama granate, la repisa, el postigo, la cruz, la estera y el cirio. El haz y la ventana cambian con la franja. El destello de la carta se dibuja por encima del tablero. Los muros delanteros de las celdas bajan de 84 a 16 píxeles en 17 pasos y la medianera recupera su altura al salir. El suelo y los muebles se oscurecen sin retirar las piezas. La visibilidad desde la galería depende de la fachada y la puerta. Las demás estancias usan el recorte por zona junto al recorte local del personaje.

**Materiales comunes.** Cal, carpintería y barro en la residencia, sillería y pavimento de piedra en planta baja y galerías. Se conservan el damero, los patrones de suelo y los objetos propios de las dependencias, con ajustes de tono, textura y desgaste. Se comparten texturas por módulo y se escriben los píxeles opacos en bloque. Las alturas intermedias se generan al necesitarlas. La interfaz espera a que la escena haya cargado el atlas. Sin cambios en los JSON de C3, los personajes, la investigación ni las reglas de movimiento, visión, horarios, escoltas o guardado. Se mantiene el mapa de recuperación y F1.

**Distancia artística.** La celda reproduce de cerca los muebles y las proporciones del ensayo. La luz del juego enfría la cal y el candil concentra la lectura cerca de Álvar. Frente al concepto, la ventana sigue siendo más plana, la sombra proyectada más simple y la luz menos envolvente. Hay repetición de módulos. El patio y la Iglesia conservan arcadas, bancos y vegetación más esquemáticos que la lámina. No se han desarrollado la lluvia, los reflejos de vidriera, la Torre, la personalización de celdas ni el rediseño de personajes. La vela y los rayos son decorativos y no aportan detección adicional.

**Partida nueva sin ayudas.** Dos recorridos completos en Chrome, el segundo con el recorte gradual definitivo. Teclado, clics, diálogos, cuaderno y actividades normales. El controlador externo leyó el mapa, el estado de las puertas y la posición de los monjes. Sin F1, traslados artificiales, modificación del reloj, recargas, llaves regaladas ni escritura del progreso. Se utilizó una ruta conocida, sin prueba a ciegas.

1. En la última partida Álvar leyó la carta y el borrador, habló con Rodrigo, recogió el folio del altar y preguntó al Boticario. Al contrastar la admisión del Copista con la ronda presentó las pruebas a Sancho a las 07:05.
2. Esperó en el claustro, entró por el sur del Scriptorium y copió hasta Sexta. Por el pasaje oriental llegó al plano a las 12:15. Esperó en el extremo occidental de la galería. Sancho abrió hacia las 14:00. Tras su retirada, Álvar examinó el tratado a las 14:40 y combinó las entregas del Boticario con el borrador.
3. Volvió por los pestillos, rezó en la Iglesia y entregó la hoja al Prior en el claustro a las 19:20. Se registraron las dos resoluciones, la entrega, cero llaves y cero sospecha. Las capturas y escoltas se ensayan aparte con estados preparados.

**Regresiones preparadas.** Pasaron 19/19 pruebas de lógica, 39/39 en Chrome, TypeScript y compilación de producción. Vite mantiene el aviso por tamaño del paquete. [La prueba nueva](../tests/browser.mjs) comprueba las piezas de dos losas, la profundidad de la señal de la carta, el cambio de la medianera con la celda del Prior, la penumbra y la ventana nocturna. Se conservaron las pruebas de accesos y colisiones, escaleras, tres jornadas de rutinas, sigilo, escoltas, ranuras, mapa de recuperación y F1.

**[Rendimiento local y muestras](../../Hito%20A.5.3.4.d%20-%20Integracion/Rendimiento.html).** Chrome sin ventana a 1366 × 768. Una sesión por versión, con algo más de tres minutos continuos, 14 monjes activos, luz y recortes. Seis bloques de 30 s, combinando Sexta y Maitines con zoom 2×, 3× y 4×. Cinco segundos por enclave entre claustro, coro, celda, galería residencial, celda e Iglesia. Posiciones preparadas. Sin otras pruebas de Chrome en paralelo en estas dos sesiones.

| Métrica | Antes | Integración final |
|---|---:|---:|
| FPS medios de los seis bloques | 59,42 | 59,55 |
| Intervalo medio de fotograma | 16,83 ms | 16,79 ms |
| Percentil 95 por bloque | 16,9–17,1 ms | 16,9–17,1 ms |
| Memoria JS tras recolección | 16–17 MiB | 18 MiB |
| Primer intervalo al cambiar de planta, mediana / máximo de 19 cambios | 16,7 / 50 ms | 16,7 / 50 ms |
| Arranque local, mediana de tres navegaciones por versión | 4,72 s | 5,88 s |

**Límites y coste.** La diferencia de FPS es pequeña y no demuestra una mejora. El traslado mide el intervalo de presentación con F1, sin el tiempo de caminar ni la animación de escalera. Los arranques se alternaron con procesos de Chrome nuevos y Vite local hasta el primer fotograma muestreado tras iniciar la partida. El aumento de 1,15 s incluye carga y generación de materiales y variaciones del entorno. Pese a reutilizar módulos y agrupar la escritura de píxeles, sigue siendo el principal coste observado. Las 642 texturas C3 contabilizadas tras los primeros 100 fotogramas equivalen por dimensiones a 17,35 MiB en RGBA sin comprimir. Este cálculo no mide memoria de GPU. Pueden generarse más variantes al recorrer otras celdas. La estabilidad del heap en la muestra no descarta crecimiento en partidas de horas. Sin pruebas en otros equipos ni medición de descarga pública.

**Cierre visual.** El usuario aprueba la integración como base artística de C3. Quedan pendientes los refinamientos específicos de personajes, escenarios e iluminación. Conservar como referencias para futuras comparaciones la carta en Sexta, el paso de la celda a la galería y el contraste de la cama con el candil en Maitines.

### A.5.4 · Personalización de las trece celdas · 13 de diciembre de 2026

Se aprobó la muestra de tres habitaciones y se extendió a las diez restantes. [Galería local con nombres opcionales](../../Hito%20A.5.4%20-%20Muestra/Celdas.html). Las diez celdas residenciales y las tres del coro conservan sus 5 × 5 losas y los espacios ocupados. Los aposentos de la hospedería quedan fuera. [Mobiliario y puertas](../src/game/CellArt.ts) e [integración visual](../src/game/C3Art.ts). Sin cambios en el mapa, guardados, rutinas, sigilo ni iluminación general.

**Pruebas con posiciones y horas preparadas.** En Chrome, 52 cruces con movimiento del juego, entrada y salida por cada puerta en Sexta y Maitines. Se comprobó apertura, recorte, recuperación de medianeras y adornos, cambio de ventanas y penumbra del lecho. Se apartaron las perchas de los arcos del lado sur. La prueba anterior de la carta y la medianera falló con una espera fija de 600 ms. Tras esperar a que termine el recorte, con límite de tres segundos, pasó junto a la prueba nueva. Las otras diez pruebas de A.5.3.4 pasaron en la ejecución previa. Pasaron también las 19 pruebas unitarias.

**Cierre · 14 de diciembre de 2026.** El usuario aprueba el resultado de las trece celdas. Se cierra A.5.4 con las comprobaciones anteriores. No se registró por separado una prueba a ciegas de reconocimiento de las habitaciones y de la puerta de Álvar.

### A.5.5.1 · Claustro y patio central · Aprobado el 14 de diciembre de 2026

[Muestra jugable local](../../Hito%20A.5.5.1%20-%20Claustro/Probar.html) con guardados en memoria, posiciones preparadas y reloj detenido. [Comparativas](../../Hito%20A.5.5.1%20-%20Claustro/Comparativas.html) fuera del repositorio. Nueve encuadres de Chrome a 1366 × 768, Sexta y Maitines con candil nocturno, a 2×, 3× y 4×. Se verificaron las 54 parejas frente a db061f5. La referencia solo muestra el día.

**Propuesta.** Los 18 apoyos existentes sostienen 18 arcos. Fustes dobles, capiteles tallados, cuatro machones de esquina y la misma teja en todo el perímetro. Piedra húmeda, sombras y hojas sobre el pavimento. La cruz corona la fuente y el macizo delantero deja verla por encima de las hojas. El árbol alto queda al fondo. La planta conserva sus pasos abiertos y sus borduras transitables. Sin cambios en los datos de C3, los personajes, la investigación ni las reglas de iluminación, sigilo o rutinas.

**Verificación.** Compilación correcta con el aviso de tamaño de Vite. Pasaron 19/19 pruebas de lógica y 12/12 de Chrome filtradas por C3. Se cruzaron los 18 vanos en ambos sentidos con movimiento del juego en ambas franjas, desde posiciones preparadas. El muestreo adicional de esos cruces registró 1.513 pasos de comprobación, incluido el cambio de planta. En nueve puntos sobre el personaje, el alfa máximo de cada obstáculo nuevo por delante fue 13/255. Se recuperaron las 36 texturas afectadas. Se probaron en la muestra el cambio de lugar, Maitines, F1 y zoom.

**Rendimiento local de la primera muestra.** Seis tramos de 4,5 s por versión en Chrome sin ventana a 1366 × 768, con posiciones controladas en el paso norte. Entre 59 y 60 FPS antes y 60 FPS en la propuesta. El percentil 95 del intervalo de presentación se mantuvo entre 18 y 20 ms en ambas. Los tres PNG añaden 746 kB. Es una muestra breve sin medición de descarga, sesiones largas ni otros equipos.

**Revisión de las esquinas.** La primera muestra alternaba piedra vista y tejas y solapaba tramos rectos en los giros. Ahora los ocho extremos encajan en cuatro machones con remate a cuatro aguas. La galería incluye cada esquina por separado. Tras la corrección se repitieron la prueba de A.5.5.1 y el muestreo de recorte. Se verificó la continuidad sobre los cuatro capiteles y a lo largo de los 18 tramos. Los seis tramos breves de rendimiento dieron 60 FPS y un percentil 95 de 18 a 19 ms.

**Cierre visual.** El usuario aprueba la versión corregida del claustro y el patio central, con las cuatro esquinas rematadas y la misma teja en todo el perímetro. Persisten diferencias de perspectiva, talla y profundidad de sombra respecto a la lámina. No se ve el horizonte entre las dependencias de C3. Agua y reflejos estáticos. Sin partida completa ni prueba a ciegas en este hito.

### A.5.5.2 · Iglesia de C3 · Aprobada el 15 de diciembre de 2026

El usuario eligió la iglesia. [Cuatro comparativas y dos vistas adicionales](../referencias/Hito%20A.5.5.2%20-%20Iglesia/Comparativas.html) en Chrome a 1366 × 768 y 2×. La alfombra de una losa señala el altar desde la entrada oeste. Cuatro pilares con fustes agrupados, seis vidrieras de arco apuntado con reflejos diurnos y retablo con cirios. Los reflejos y el resplandor son decorativos. Se mantienen los bancos, las rutas, las colisiones y la luz que afecta al sigilo.

**Comprobado con posiciones preparadas.** Desde F1 se accede a Iglesia. En Sexta, Vísperas y Maitines se recorrió el eje en ambos sentidos con el movimiento del juego. En los cuatro pilares se midió el recorte sobre cabeza, torso y pies en reposo y se comprobó la recuperación. Pasaron 19 pruebas de lógica y tres de Chrome (nave, claustro y 14 inspecciones, incluidos cirio y folio). Compilación correcta con el aviso de tamaño de Vite.

**Revisión visual no superada.** La primera propuesta sigue integrada, por debajo de la calidad de la lámina. Falta el órgano de fray Beltrán. Los arcos apuntados se limitan a las ventanas y el retablo. Antes de rehacerla, comparar la nave con la referencia e inventariar los elementos que requieren los oficios, diálogos y pistas. Repetir la prueba sin rótulos y rodear los pilares en movimiento. Sin partida completa ni prueba a ciegas.

**15 de diciembre · Primera muestra de arcos, rechazada por escala y escasez de decoración.** [Galería y límites](../referencias/Hito%20A.5.5.2%20-%20Iglesia/piloto/Revision.html). Dos arcos transversales sobre los cuatro pilares, sombras laterales, tríptico, frontal, cirios y reflejo lateral en Vísperas. Planta, accesos, lógica de luz y rutinas intactos. Siguen pendientes la continuidad superior, el recorte sobre monjes, el color sobre las gradas y el órgano.

**Beltrán en Chrome.** El puesto original (50,25 · 20,65) pasa en C3 a (38,5 · 39,5), octante 4, en Laudes, Vísperas y el arranque de Tercia. En Tercia se observaron las paradas junto a (38,5 · 34,5) y (39,5 · 36,5) y el regreso, con orientaciones 1, 0 y 3 frente a las nominales 2, 0 y 4 por las miradas. Maitines con salto a las 02:00 da sueño en (28,5 · 2,5) de la planta 2 y a las 05:45 da misa en la alfombra. Sin verificar el viaje natural al despertar. El diálogo sobre el banco del Prior y el fuelle presupone instrumento. Decidir si se autoriza reubicar el puesto y revisar Tercia para un órgano lateral. El suelo ante las manos es transitable.

**Pruebas.** Chrome 1366 × 768, cámaras preparadas a 2×, 3× y 4×. Clic y registro de ambas pistas en Laudes, Tercia, Sexta, Vísperas y Maitines. F1, eje en ambos sentidos, vueltas alrededor de cada apoyo, recorte y recuperación de arcos. 19 pruebas de lógica, compilación con aviso de tamaño y cuatro pruebas de navegador superadas, además de los cinco ensayos de interacción por franja. Sin partida completa ni validación multirresolución.

**15 de diciembre · Segunda muestra con órgano. Revisada por perspectiva y colocación del retablo.** [Galería comparativa](../referencias/Hito%20A.5.5.2%20-%20Iglesia/segunda/Revision.html). Se autorizó trasladar el puesto de Beltrán al muro oeste. En C3 toca en (37,5 · 36,5), mirando al teclado en octante 5. Se comprobaron en Chrome los oficios por salto de franja, el sueño a las 02:00, la misa a las 05:45, el diálogo desde la losa contigua y una vuelta de Tercia con ambas paradas y regreso exacto. Cirio y folio accesibles con clic en las cinco franjas. F1, vueltas a los pilares, eje y recuperación de arcos comprobados.

El presbiterio gana gradas, frontal, cinco paneles y cirios. Bancos más largos, estandartes, apliques y pavimento con cenefas. Queda valorar la repetición, el cruce del arco con los tubos, la ocultación de Beltrán en el primer alto lateral y la diferencia entre volumen dibujado y colisión de bancos y gradas. Prueba a 1366 × 768, sin validar partida completa ni otras resoluciones.

**15 de diciembre · Tercera muestra previa al ajuste final.** [Comparativas de la nave, retablo y órgano](../referencias/Hito%20A.5.5.2%20-%20Iglesia/tercera/Revision.html). Se conserva la talla de cinco paneles en perspectiva 2:1, ahora en el borde de la sacristía, después del libro y del cáliz al avanzar desde los bancos. Dos apoyos laterales dejan una abertura sobre el mantel. Gradas más bajas, recorte ajustado, arco oeste elevado para despejar los tubos, variaciones de bancos, pavimento y estandartes.

Chrome a 1366 × 768. Desde (48,5 · 39,5) se ven la mesa y los paneles. Con posiciones preparadas se rodeó el altar en ambos sentidos, se midió el recorte de cabeza, cuerpo y pies y se abrieron cirio y folio en Laudes, Tercia, Sexta, Vísperas y Maitines. Sin cambios de planta, puestos o colisiones. Persisten solapamientos parciales de cirios y la retirada visible del retablo cuando coincide con Álvar. Falta revisión artística y multirresolución.

**Ajuste de la tercera muestra · Aprobado.** [Velas y bancos a 2×](../referencias/Hito%20A.5.5.2%20-%20Iglesia/velas/conjunto.png). Se elevó la talla 34 píxeles y se separaron los cirios para distinguir las seis llamas. Las ocho bancadas retroceden visualmente 3/8 de losa hacia la entrada sin cambiar colisiones. A 3× puede recortarse el remate superior. Verificados Sexta y Vísperas, 19 pruebas de lógica, cuatro de navegador incluidas las inspecciones, y compilación.

**Cierre · 15 de diciembre de 2026.** El usuario aprueba la versión con seis velas visibles y los bancos retrasados. [Galería y comprobaciones de cierre](../referencias/Hito%20A.5.5.2%20-%20Iglesia/tercera/Revision.html). Chrome, Sexta y Maitines desde (49,5 · 40,5), sin nombres ni candil a 1366 × 768 (2×), 1920 × 1080 (3×) y 2560 × 1440 (4×). Clic en cirio y folio verificado también a 4×. En ese encuadre el remate puede quedar fuera por arriba. Pruebas con posiciones preparadas, sin partida completa. No se ha iniciado otro interior.

### A.5.5.3 · Scriptorium de C3 · Aprobado el 15 de diciembre de 2026

**Opción B elegida.** [Diagnóstico](../referencias/Scriptorium%20C3%20-%20diagnostico/Revision.html) y [muestra de los puestos](../referencias/Scriptorium%20C3%20-%20puestos%20B/Revision.html). Se retrasan dos losas al sur los primeros puestos de Lope e Íñigo. Se mantienen los segundos, Sancho, las esperas, las mesas y las colisiones. Piloto de cuatro pupitres con asiento y gesto de trabajo. La colocación se conserva en la sala aprobada.

**[Muestra de sala](../referencias/Scriptorium%20C3%20-%20sala/Revision.html).** Pavimento de piedra, cuatro ventanas hacia el claustro, luz rasante, atril manchado, registro encadenado y archivo lateral. La planta conserva sus cinco accesos. En Chrome a 1366 × 768 se compararon Tercia y Maitines con y sin candil, sin rótulos. Verificados clics en ambos artesanos, mancha y páginas, inspecciones, llaves, accesos y copia hasta Sexta. En tres jornadas simuladas no faltó ninguna parada diurna y se mantuvo el paso sur.

El tablero se ha rebajado para que se vea a Lope en su segunda parada. Aún se superpone a la parte baja del hábito. Quedan como límites visuales la repetición de los armarios y el espacio al sur.

**Cierre.** El usuario aprueba la sala y confirma la iglesia. Pasaron 19 pruebas de lógica y las seis de Chrome de A.5.5, incluidos los puestos de Tercia y la luz del scriptorium. Compilación correcta con el aviso de tamaño de Vite. Sin nueva partida libre en este cierre.

### A.5.5.4 · Refectorio de C3 · Acabado B integrado

Sala de 17 × 5 losas en planta baja, identificada como comedor. Las seis mesas anteriores se sustituyen por tres mesas comunales con bancadas de 3, 4 y 3 plazas. Dos pilares y accesos al oeste y al sur.

**15 de diciembre de 2026.** El usuario aprueba el [acabado B](../referencias/Refectorio%20C3%20-%20acabado%20B/Revision.html). Se verificaron Tercia, Sexta, Maitines y el plegado con F1 en la [muestra independiente](../referencias/Refectorio%20C3%20-%20acabado%20B/Probar.html) en Chrome.

**Integración del 15 de diciembre.** El punto (38,5 · 2,5) del libro en la muestra equivale a (39 · 3) en C3 por el medio paso al centro de losa. Gonzalo lee en (38,5 · 2,5) de C3, elevado 22 píxeles. La pista nota_refectorio deja la mesa anterior y se examina sobre el libro con clic o con E desde el lateral. El destello se apaga al examinarlo. El salto de pruebas llega al pasillo (45,5 · 6,5). Los tableros y bancadas ocupan 15 losas adicionales. Se preservan los índices de agenda, las dos visitas del prior y las cinco paradas de Pascual. La carga recupera posiciones antiguas sobre tableros y descarta rutas que los atraviesen.

**Revisión visual.** [comparativa en Chrome](../referencias/Refectorio%20C3%20-%20integrado/Revision.html) sin rótulos ni interfaz, con posición, hora y encuadre preparados a 1366 × 768 y 3×. Tercia, Sexta y Maitines. También Sexta y Maitines a 2× y 4× y en 1920 × 1080 y 2560 × 1440 a 4×. La cámara habitual centra más al novicio. C3 conserva los muros compartidos, puertas automáticas y estancias contiguas. La luz global suaviza el contraste diurno y oscurece más las mesas en Maitines. Se probó el candil. Pascual lleva la bandeja del juego y las posturas de los comensales se animan en cuatro fotogramas.

**Pruebas.** Recorrido de ida y vuelta entre galería y cocina por el pasillo sur durante Sexta. Tres jornadas simuladas sin recolocación entre franjas, 14 monjes sin destinos omitidos y separación mínima de 0,62 losas. Pruebas específicas de puestos, colisiones, lectura con teclado y ratón, diálogo con Gonzalo y carga de una partida anterior simulada. Compilación correcta con aviso de tamaño de paquete y 19 pruebas de lógica superadas. En Chrome pasaron 42 de 46 en la primera ejecución. Cuatro comprobaciones temporales se adaptaron al reloj vigente de 60 s por hora y pasaron al repetirlas por grupos. Pasaron también las tres nuevas del refectorio.

**Cierre.** Tras aprobar el acabado B, el usuario confirma la integración e indica continuar. Al cierre se repitieron con éxito las tres pruebas específicas en Chrome.

### A.5.5.5 · Cocina de C3 · Aprobada y cerrada

Planta baja, 11 × 5 losas. El mapa incluye dos mesas de cocina, dos conjuntos de barriles y cajas, un pilar central y una antorcha. No aparece la pieza de hogar en la rejilla de la cocina. Verificarlo en Chrome. Observar a Pascual en Laudes y Vísperas y el servicio de Sexta. Mantener los pasos al jardín, la galería baja y el refectorio. Usar el acabado B integrado como referencia de escala, carpintería y vajilla.

**Diagnóstico parcial en Chrome · 15 de diciembre.** En una partida aislada se observó la cocina en Laudes: Pascual estaba junto al pilar y no se reconocía un hogar. Tras saltar a Vísperas se le vio desplazarse por la cocina y el indicador de Álvar señalaba sombra en el punto observado. Son observaciones puntuales, no una verificación de recorridos completos. Pendientes: seguir los recorridos de Laudes y Vísperas, observar las cinco paradas de Sexta, cruzar los tres accesos en ambos sentidos, realizar el acabado visual y preparar capturas comparables sin rótulos a 1366 × 768 y 3× junto a la lámina y el refectorio. El hogar se ubicará en el muro de fondo próximo al primer puesto de Pascual, según la indicación del usuario. No se han modificado rutas, colisiones, horarios ni luz de sigilo.

**15 de diciembre · Muestra integrada en C3.** [Comparativa con Concepto 01 y el refectorio](../referencias/cocina-c3/index.html). Hogar empotrado en el muro del fondo, frente al primer puesto de Pascual. Caldero de hierro, utensilios suspendidos, mesa de hortalizas y mesa de pan sobre las huellas existentes. Enlosado y sillería de C3Materials. Brasas estáticas sin emisor de luz. Sin cambios de mapa, horarios, rutas, colisiones ni sigilo.

**Chrome antes y después.** En partida aislada, con salto al inicio de cada franja, se siguieron las esperas reales de Pascual avanzando la simulación en pasos de 50 ms. Coordenadas redondeadas al centro de losa. Desde (31,5 / 3,5) fue hasta (29,5 / 5,5) en Laudes y (25,5 / 5,5) en Vísperas y regresó en ambas. En Sexta sirvió en (39,5 / 2,5), (45,5 / 2,5), (51,5 / 2,5), (52,5 / 3,5), (46,5 / 2,5) y volvió al inicio. Álvar cruzó en ambos sentidos por (24 / 4), (30 / 7) y (36 / 4) con movimiento por ruta y puertas automáticas en pasos de 25 ms. Repetir con node tools/cocina.mjs. Capturas de 1366 × 768 sin HUD, textos ni conos. La vista 1× usa una cámara de prueba, 3× es el zoom habitual. Compilación con aviso de tamaño y 19 pruebas de lógica superadas.

**Revisión del jugador · 15 de diciembre.** Cruces y transiciones aceptados. Solapamientos aceptados provisionalmente, reabrir si aparece un fallo. La [primera muestra](../referencias/cocina-c3/inicial.png) queda descartada por acabado insuficiente del hogar, caldero, mesas, utensilios, atmósfera e iluminación. Los materiales mejoraron, pero siguen por debajo del estándar.

**[Segunda muestra](../referencias/cocina-c3/segunda.png) · descartada.** Opción A aprobada para la iluminación. Reflejo pintado en la piedra y el suelo sin fuente de luz jugable. Campana encalada, cornisa, arco y caldero con asa y vapor dibujado. Sartén de cobre, ristras y hierbas, mesas con travesaños, paños y jarra. Se repitieron los recorridos y cruces automatizados en Chrome. El jugador señala falta de personalidad, volumen, detalle, provisiones y superficie para cocinar. La aceptación del jugador no implica una prueba automatizada continua de las transiciones.

**[Tercera muestra](../referencias/cocina-c3/tercera.png) · revisión solicitada.** [Galería](../referencias/cocina-c3/index.html). Alacena abierta en la huella del barril y cesta de mimbre en la de las cajas. Mesa adosada de 2,6 losas, con tabla de cortar, queso, garbanzos y verduras. Tres jamones junto a los ajos, berzas y puerros. Pilar de la misma familia que el del refectorio. Se mantienen los dos puestos centrales, la planta y la luz de sigilo. El jugador señala que la alacena toca la mesa y que el extremo de esta coincide con los utensilios. Pide mayor volumen y detalle.

**Cuarta muestra · distribución mejorada, acabado sin aprobar.** [Conjunto y despensa antes y después, referencias y pasos](../referencias/cocina-c3/index.html). Alacena girada al muro del jardín entre la esquina y la puerta, con lateral de cuarterones y herrajes. Se desplaza ligeramente el tablero hacia la esquina y se sube la barra de utensilios. Nueva capa para jambas, arco, molduras y base del hogar. Detalle en el caldero, cobre, madera, paños, cortezas y alimentos. Se conserva la planta y la luz decorativa.

**Chrome.** En partida aislada pasaron los tres ciclos de Pascual y los seis cruces. Álvar recorrió por ruta desde (25,5 / 3,5) hasta (32,5 / 2,5) y volvió pasando por delante de la mesa y del hogar. Revisados ambos puntos a 3×. El pilar se vuelve translúcido al interponerse. Compilación con aviso de tamaño y 19 pruebas de lógica correctas. Quedan la valoración visual de esta muestra, el roce manual junto al mueble girado y la comparación numérica de sigilo. No se repitió la jornada continua.

**16 de diciembre · Quinta muestra de cocina · sin aprobar.** [Vista anterior del hogar](../referencias/cocina-c3/quinta-hogar.png). Se conserva la distribución. La lámina orienta la cal desgastada, los cantos iluminados y el apoyo de los muebles. El refectorio sirve para contrastar juntas, carpintería y vajilla a 3×. Se corrigieron los tres píxeles de desfase de la olla con un eje común para clave, cadena, asa, boca y brasas. Fondo de ladrillo, intradós y hierro a contraluz. Columna propia a resolución nativa con cinco tambores, basa escalonada y capitel tallado. Mesas con faldones, ensambles, vetas y paños. Más contraste entre quesos, vajilla, pan, hojas y barro.

**Pruebas de la quinta muestra.** En Chrome se repitieron los ciclos de Pascual por franja, los accesos en ambos sentidos y el paso por la mesa y el hogar. Se comprobaron cuatro pares de capturas a 3× y la galería a 1× y 3×. Compilación correcta con aviso de tamaño y 19 pruebas de lógica superadas. Se mantiene la transparencia del pilar al acercarse Álvar. No se repitieron la jornada continua ni el roce manual junto a la alacena. En esta pasada no se midió el sigilo. Sin cambios en la luz jugable, los horarios, la planta o las rutas.

**16 de diciembre · Sexta muestra · aprobada por el jugador.** [Alternar quinta y sexta con cámara fija](../referencias/cocina-c3/index.html). La revisión señala apoyos suspendidos y caras posteriores visibles sobre la piedra. Se ha reconstruido la embocadura con profundidad común para basas, jambas, capiteles, arco y vigas. [Diagnóstico de ambas bases](../referencias/cocina-c3/apoyos.png) con la cesta oculta y su sombra visible solo para la inspección. La distribución jugable se mantiene. Se trabajan la cal, las vetas, la porosidad de las losas, el reflejo del hogar y las sombras de pilar y muebles. La luz decorativa del jardín se proyecta en el suelo de cocina solo al abrir el acceso de día.

**Comprobación en Chrome.** Antes y después de la sexta muestra, sin candil y con los monjes en sus puestos iniciales, se comparó el indicador de luz de Álvar en el centro de las 50 losas transitables de cocina en seis franjas. Coincidieron los 300 estados. Las tres franjas diurnas dieron 50 centros iluminados por franja. Vísperas, Completas y Maitines dieron ocho cada una. Se conserva la comprobación en tools/cocina.mjs, junto a los estados del reflejo de la puerta, los ciclos de Pascual, los seis cruces y el recorrido en ambos sentidos frente a la mesa y el hogar. Compilación con aviso de tamaño y 19 pruebas de lógica superadas. Hito cerrado el 16 de diciembre de 2026. Queda sin comprobar el roce manual junto a la alacena. Esta medición no cubre todas las posiciones intermedias ni una jornada continua con los monjes en movimiento.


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

### A.5.6 · Acceso jardín–huerto · 16 de diciembre · Muestra aprobada

[Comparativa en navegador](../referencias/acceso-a56/Revision.html) con las capturas del diagnóstico, la lámina y el patio aprobado. Maquetas fijas del jardín en (12,5 · 3,5) a 1366 × 768 y 3×, Sexta sin candil ni rótulos. Bancales bajos, surcos húmedos y tierra pisada que se pierde antes de la tapia. El usuario elige [B, cierre vegetal próximo](../referencias/acceso-a56/cierre.png) por su aspecto más natural e integrado. Las [lomas de A](../referencias/acceso-a56/lomas.png) quedan como comparación.

Antes de integrar B, en Chrome y con posiciones iniciales preparadas, se cruzó la línea gy = 6 por clic en ambos sentidos en gx = 10,5, 12,5 y 14,5.

**Primera muestra jugable B · Aprobada por el usuario.** [Comparativa en Chrome](../referencias/acceso-a56/piloto/Revision.html) con ocho capturas a 1366 × 768 y 3×, sin rótulos ni candil. Misma posición preparada en cada pareja de Sexta y Maitines, desde el jardín (12,5 · 3,5) y el huerto (12,5 · 8,5). Tapia y vegetación fuera de la primera fila, hojas al pie de los árboles, surcos con reflejos estáticos y cuatro variantes de cultivo sobre las casillas bloqueadas existentes. La tierra pisada se desvanece antes del muro. En Maitines cuesta más distinguir los surcos fuera del entorno inmediato de Álvar.

**Pruebas del acceso.** F1 y salto al jardín, ida y vuelta central con teclado en ambas franjas, cruces laterales por clic en Sexta, bloqueo contra la tapia, recorte de la copa y recuperación al salir. En una simulación acelerada de Tercia en Chrome, Pelayo y Domingo entraron en sus animaciones de trabajo en el jardín y el huerto. Sin cambios en planta, colisiones, cámara, horarios ni luz de sigilo. Pasaron la compilación, 19 pruebas de lógica y 49 de navegador. Pendientes los encuentros con el terreno provisional a otras escalas, los demás exteriores, el título y los textos estacionales.

### A.5.6 · Jardín y huerto completos · 16 de diciembre · Aprobados

[Galería de Chrome](../referencias/acceso-a56/conjunto/Revision.html). Se extiende B a las dos zonas. Tapia en ángulo, matorral continuo, brotes bajos transitables al oeste, doce bancales en sus posiciones originales y desgaste junto a los pasos de cocina y galería. El borde sur queda abierto hacia los caminos. El recorte alrededor de Pelayo y Domingo permite distinguir el hábito en las últimas paradas sin hacer desaparecer todo un tramo de muro.

**Comparación visual.** Seis posiciones preparadas a 1366 × 768, Sexta y Maitines a 2×, 3× y 4×. Panoramas adicionales a 1920 × 1080 y 3× y a 2560 × 1440 y 4×. Sin candil ni rótulos. Cuatro parejas de antes y después de la ampliación a 2× en Sexta. En Maitines los surcos y brotes alejados tienen poco contraste. Sin cambios en la cámara ni en la luz de sigilo.

**Jugabilidad.** Coinciden con el piloto las rejillas de paso, solidez y bloqueo de visión de la zona y el estado de iluminación de las 215 casillas transitables en seis franjas. Se probó el bloqueo con teclado en cuatro puntos del perímetro y F1. Con movimiento y puertas simulados por pasos en Chrome se cruzaron en ambos sentidos cocina, galería, jardín–huerto y tres salidas al camino sur. En Tercia se adelantó la rutina hasta cada parada y se situó a Álvar a dos casillas para observar las cuatro de Pelayo y las tres de Domingo, todas con su animación de oficio. No se hizo una partida completa.

**Verificación.** Compilación y 19 pruebas de lógica correctas. Pasaron 49 pruebas de Chrome durante la integración. Tras ajustar el recorte se repitieron nueve pruebas de cámara y oclusión y las comprobaciones específicas de las dos zonas. El usuario da ambas zonas por terminadas. Al cierre se repitieron en Chrome las comprobaciones de rejillas y luz, cruces, siete paradas de oficio, F1 y zoom con posiciones preparadas.

### A.5.6 · Cementerio de C3 · Aprobado · 16 de diciembre

La planta actual tiene 28 lápidas en siete filas y una verja al este en la casilla (12, 36). Comprobar desde el camino exterior si se distingue su estado en Sexta y Maitines. Probar la entrada y el regreso, el cierre nocturno con y sin llave, la visibilidad de Álvar entre lápidas y la lectura del perímetro sin rótulos ni colisiones visibles. Mantener la luz de sigilo y los permisos existentes.

**[Ocho capturas de partida preparada](../referencias/cementerio-a56/diagnostico/Revision.html).** Chrome a 1366 × 768 y 3×, sin candil ni rótulos. Camino, verja, filas y extremo suroeste en Sexta y Maitines. La verja se distingue abierta y cerrada. El pavimento exterior domina el acceso. Las lápidas se repiten y pierden contraste de noche. Al oeste y al sur el suelo acaba en el vacío, aunque los cuatro bordes ensayados impiden el paso.

**Pruebas con estados preparados.** Movimiento por pasos en la escena. En Sexta se entró y salió sin llave. En Maitines se comprobó el bloqueo sin llave y la entrada con la propia y con la maestra por separado. Tras cerrar desde dentro se salió sin llave. Ida y vuelta entre filas en ambas franjas. En un segundo recorrido junto a cuatro lápidas, 180 pasos de simulación por franja, se muestrearon cabeza, torso y pies. En los 14 solapamientos por franja la opacidad máxima de la piedra fue 6/255. Sin partida completa ni recorrido de obtención de llaves.

**Propuesta para el piloto.** Eje sobrio, con tierra pisada, apoyos de piedra y remate vegetal bajo en los límites. El umbral recogido ofrece más intimidad, con mayor riesgo de ocultar la verja. Conservar las 28 posiciones de C3 durante el ensayo. M4 prevé 31 tumbas y un cenotafio. Pendiente acordar cómo conciliar el recuento antes del acabado definitivo. Sin pistas, nombres ni marcas singulares en el piloto.

**Eje sobrio · Piloto aprobado.** [Comparativa en Chrome](../referencias/cementerio-a56/piloto/Revision.html) con los cuatro encuadres del diagnóstico en Sexta y Maitines a 1366 × 768 y 3×. Tierra pisada, verja y jambas, cuatro estelas de la fila gy = 36 y remate suroeste. Las otras 24 conservan su dibujo provisional. En Maitines cuesta apreciar el desgaste a distancia. Pendientes las transiciones con el pavimento provisional.

Con posiciones y llaves preparadas, tools/cementerio-a56.mjs comprobó entrada y regreso en Sexta, bloqueo nocturno, cruce con cada llave y salida por pestillo sin llave. Ida y vuelta junto a la fila en ambas franjas. Opacidad máxima de 13/255 en los solapamientos muestreados sobre cabeza, torso y pies. Compilación y 19 pruebas de lógica correctas. Sin partida completa ni cambios de mapa, permisos, horarios o luz de sigilo.

**Eje sobrio · Conjunto aprobado tras corregir la verja.** [Seis parejas en Chrome](../referencias/cementerio-a56/conjunto/Revision.html) a 1366 × 768 y 3×, sin candil ni rótulos. Tras el visto bueno al piloto se extendieron las cuatro variantes de talla a las 28 posiciones, con cantos claros, remate de piedra a la altura de las jambas y matorral exterior. Se revisaron las esquinas noroeste y sureste tras cubrir el vacío. En Maitines se distinguen mejor los cantos que la talla del frente.

Con estados preparados se repitieron los cruces y las llaves del piloto y se recorrieron las siete filas en ambos sentidos. Máximo de 13/255 de opacidad en 197 muestras de solapamiento en Sexta y 268 en Maitines. Compilación y 19 pruebas de lógica correctas. Pendientes otras escalas y resoluciones y la decisión narrativa de M4. Sin partida completa.

**Corrección de la verja.** [Detalle exterior, lateral e interior](../referencias/cementerio-a56/conjunto/detalle.png). El muro delantero tapa la hoja sur. Se retiró en C3 la transparencia por proximidad a la verja y se conservó el recorte de Álvar. Galería ampliada a ocho parejas. Repetidos cruces, llaves y siete filas en Chrome, con opacidad máxima de 13/255 en 168 muestras de Sexta y 210 de Maitines. Compilación y 19 pruebas de lógica correctas.

**Aprobación artística del usuario.** Se acepta «Eje sobrio» con las 28 lápidas y la verja corregida. El recuento de M4 sigue abierto. Quedan los demás caminos y el paisaje exterior, el título y los textos estacionales.

### A.5.6 · Caminos abiertos de la meseta · Piloto aprobado · 16 de diciembre

Alternativa A aprobada como dirección. [36 parejas antes y después](../referencias/caminos-a56/piloto/Revision.html) en Chrome a 1366 × 768, Sexta y Maitines, 2×, 3× y 4×, sin candil ni rótulos. Seis posiciones preparadas entre la verja (12, 36), la puerta (24, 39) y el límite sur. El sendero gira ante la capilla. El talud y las copas quedan fuera del paso. Al norte se ve el pavimento pendiente. En Maitines se atenúan especialmente las huellas.

Con tools/caminos-a56.mjs se recorrió el tramo en ambos sentidos y la última fila en ambas franjas. Comprobados los dos accesos, el bloqueo nocturno de la verja sin llave y los cruces con ambas llaves por separado. Fila 45 libre y 46 sólida de X 13 a 23. Opacidad máxima de 13/255 sobre Álvar en 94 muestras de solapamiento en Sexta y 136 en Maitines. Compilación y 19 pruebas correctas. Sin partida completa. El usuario aprobó el piloto y autorizó extenderlo al resto de caminos.

**Conjunto aprobado.** [72 parejas en Chrome](../referencias/caminos-a56/conjunto/Revision.html) con las mismas franjas, resolución y aumentos en doce posiciones. El cruce enlaza con la bajada al camposanto. Se ha cubierto el hueco visible a 2× entre los fondos del huerto y del cementerio. El paso oeste sigue estrecho. En Maitines cuesta más distinguir los surcos y las pisadas.

Con posiciones preparadas se recorrió el circuito en ambos sentidos, las entradas de caballerizas, almacenes por ambos lados y despensa, y la botica con y sin llave. Se repitieron los cruces del piloto y se comprobaron los límites oeste y sur. Sin cambios de mapa, horarios, iluminación de sigilo ni permisos. El usuario aprobó el conjunto.

### A.5.6 · Título y textos estacionales · Aprobados · 16 de diciembre

[Antes](../referencias/titulo-a56/antes.png) · [Portada de C3](../referencias/titulo-a56/despues.png) · [Con partida guardada](../referencias/titulo-a56/continuar-1366.png). La fecha ya indicaba otoño de 1310. El claustro en Sexta acompaña la presentación de Álvar y el encargo del pupitre. Hojas, rocío y cosecha en los murmullos y el saludo nocturno del hortelano. Sin cambios de pistas, testimonios ni horarios. El mapa histórico conserva sus efectos de invierno.

Chrome con partidas de prueba. Menú a 1366 × 768, 1024 × 600 y 390 × 844. Nueva partida, sonido, apertura y cierre de carga, guardado y continuación tras recargar. Corregida la visibilidad de «Continuar partida» sin ranura compatible y repetida la prueba de cambio de mapa. Saludo del hortelano verificado en Maitines con estado preparado. Compilación y 19 pruebas de lógica correctas. El usuario aprobó la portada y los textos estacionales. A.5.6 queda cerrado. El recuento de tumbas de M4 sigue abierto.

## 4. Torre de la Biblioteca

| Hito | Alcance y validación |
|---|---|
| **A.6.1 · Aprobado y cerrado** | Acordar plantas, recorridos y referencias. Trazadas en papel la ruta de M2 y la separación de M6. Diseño completo en [A.6.1 · Torre de la Biblioteca](A.6.1_TORRE_BIBLIOTECA.md). |
| **A.6.2 · Aprobado y cerrado** | Generalizar plantas y conexiones entre edificios. Implementado, verificado y aprobado por el usuario el 17 de diciembre. Quedan la Galería, el Vestíbulo y el Aula como piloto provisional. |
| **A.6.3 · Aprobado y cerrado** | Archivo reservado, plano de uso y M2 en la Torre. Implementado, verificado y aprobado por el usuario el 17 de diciembre. |
| A.6.4 | Ampliar el laberinto. Ensayar orientarse por marcas y regresar sin perder al protagonista tras los muebles. |
| A.6.5 | Construir las alturas acordadas, incluido el Observatorio austero aprobado en A.6.1, y aplicar el estándar visual. |
| A.6.6 | Preparar el sótano y la Cámara de Seshat. Comprobar que M2 conserva su propio destino. |
| A.6.7 | Integrar planos, accesos y mecanismos. Repetir M1 y M2 completas y probar el acceso final en una situación de ensayo. La resolución narrativa de M6 llegará más adelante. |

### A.6.1 · Torre de la Biblioteca · Aprobado y cerrado · 16 de diciembre

**Acuerdo.** El usuario aprueba en bloque la opción recomendada. La Torre tendrá cuatro niveles: planta baja, primera y segunda alturas de 18 × 18 losas exteriores, y sótano de 16 × 16. En la planta baja, Vestíbulo de 8 × 16, Archivo reservado de 7 × 8 y caja de escalera de 7 × 7. El plano de uso se lee en el Vestíbulo; el arco bajo a la izquierda de la escalera mayor lleva al Archivo, y el tratado está en el atril del sur. M2 se resuelve entero en planta baja, sin conocer M6, y vuelve por el mismo camino. El acceso restringido sigue siendo una barrera real: el plano no abre la cerradura.

**M6 separado de M2.** La primera altura es el Aula de lectura, con lancetas geminadas al norte y al este. En la segunda, el Observatorio lleva óculo, Mesa de las horas y estante sur. El folio y la cifra se interpretan en la mesa; el estante sur, ordinario y sin destello en M2, acciona una hoja encajada en el muro. Detrás baja una escalera secreta por una caja sellada, sin hueco en planta baja ni en la primera altura, hasta la Cámara de Seshat. El retorno usa el pestillo interior. La Cámara es un espacio nuevo; la actual Sala Secreta del anexo provisional no se identifica con ella.

**Dos planos.** El de uso, disponible en M2, muestra tres alturas sobre rasante y dibuja macizo bajo el muro sur del Observatorio. Un plano de fábrica antiguo, posterior y ausente en M2, añade el tramo oculto y el nivel −1. Se descubre la diferencia por el contorno, la caja de escalera y el muro sur, confirmados por una junta antigua o un espesor inesperado en el pie del estante. El medallón solar tallado en el arranque de la escalera mayor sirve de referencia recurrente, no de marca secreta.

**Verificación.** Leídos los documentos pertinentes y observadas las referencias visuales; contrastado el presente con C3. Seguidos en papel ida y vuelta de M2: Scriptorium → Galería de enlace → Vestíbulo → Archivo reservado → atril del sur, y de vuelta al Prior pasando por el Scriptorium. Seguido M6: Scriptorium → Galería → Vestíbulo → rellano 1.ª → rellano 2.ª → Observatorio → Mesa de las horas → estante sur → escalera secreta → Cámara. Con el estante sellado, la Cámara no es alcanzable; M2 no usa ningún nodo propio de M6. Límite: prueba de papel; no hubo cambios de juego, ni compilación, ni prueba en navegador. No están verificados colisiones, Álvar, monjes, guardado, duración ni acabado artístico.

**Pendiente.** Sigue abierto cómo recupera el jugador el texto que el Prior guarda bajo llave; no se presupone que conserve el folio material. A.6.3 resolvió después el acceso del Archivo con `llave_biblioteca`, las deducciones existentes o un monje autorizado. Quedan para la integración el texto y la operación exactos de la cifra, la procedencia del segundo plano y la producción artística de las alturas. [Registro completo](A.6.1_TORRE_BIBLIOTECA.md).

### A.6.2 · Conexiones entre edificios y plantas · Aprobado y cerrado · 17 de diciembre

**Estado.** Aprobado por el usuario el 17 de diciembre de 2026 sin ajustes, tras revisar la implementación y la verificación. No se modifica la misión, no se construyen el Archivo reservado, el plano de uso, el Observatorio, el estante sur, la escalera secreta, el sótano ni la Cámara. La aventura jugable continúa en el anexo oriental provisional y termina en la entrega del folio de M2.

**Infraestructura.** C3 pasa de tres a cinco plantas: 0–2 son la abadía; 3 es la Torre · Planta baja y 4 la Torre · Aula de lectura. Ambas tienen retícula local de 18 × 18 y `originGx: 73`, `originGy: 1`, por lo que su envolvente global C3 es x73–90 / y1–18. La planta 0 aloja la Galería de enlace (x71–72 / y10–30), abierta al pasaje en y29–30, y el umbral de entrada en (73,10); la celda (74,10) es el muro de fondo del vano. El Vestíbulo ocupa x1–8 / y1–16 en la planta 3 y el Aula el resto libre de la planta 4 alrededor de la caja de escalera. El recinto nordeste de la planta baja queda tapiado y sin suelo; no es una dependencia construida. La caja de la escalera mayor es el recinto de 7 × 7 al sudeste (x10–16 / y10–16, con su muro oeste y hueco en la fila 12).

**Conexiones.** `StairLink` admite `kind: "doorway"` y `direction` además de las escaleras. Los cuatro enlaces nuevos son recíprocos: `galeria_torre_entrada` (0: 72,5 · 10,5 → 3: 1,5 · 9,5) y `galeria_torre_salida` (3 → 0: 72,5 · 10,5), ambos `doorway`/`level`; `torre_escalera_subir` y `torre_escalera_bajar` (3 ↔ 4: 12,5 · 12,5), `stairs`/`up` y `down`. Un `doorway` no ejecuta la animación de subida: cruza con un paso breve y sonido de puerta. El mapa general dispone de `buildings`, `buildingId`, `elevation`, `style` y origen; el render de C3 decide sillería y recorte por estilo, no por el número de planta. El panel F1 genera un botón por planta y `setFloorDebug` usa `debugEntry` o el primer destino disponible, sin mirar ids fijos.

**Piloto técnico.** La ruta está en [rutas_a62.json](../data/rutas_a62.json), identificada como prueba y separada de las agendas de los 14 monjes. El agente `monje_prueba_a62` recorre 20 puntos con esperas: Scriptorium (64,5 · 30,5) → puerta oriental y pasaje (69,5 · 30,5) → Galería → (72,5 · 10,5) → Vestíbulo (4,5 · 9,5) → paso y escalera (12,5 · 12,5) → rellano del Aula → mesas (7,5 · 12,5) → vuelta por el mismo camino. No tiene agenda narrativa ni aparece en diálogos, cuaderno u objetivos. Se le puede interrogar para leer el aviso de ruta de prueba. El sprite se oculta en otras plantas y vuelve a mostrarse al acompañarlo; la ruta no duplica agentes. Las zonas de la Torre son `open` de día y `restricted` en Completas y Maitines. Se conservó la apertura del monje técnico en la puerta existente `paso_0_33`, sin ampliar permisos de los demás monjes.

**Guardado.** Se mantiene la versión 2 y el layout C3 `c3-v1`, con la misma clave de almacenamiento. La instantánea `simulation.routeTestMonk` es opcional: las partidas v2 anteriores se leen sin ella y reinician el monje técnico; una instantánea con planta o ruta inválida se rechaza sin sustituir la partida en curso. Se guardan también las rutas del Prior y del monje técnico, la escolta, puertas y tiempos, misión, vigor, sospecha, llaves y franja. No hay migración destructiva ni cambio de ranuras.

**Entorno de la verificación.** Windows 11 Insider Preview 10.0.26320, Node v24.22.3, npm 11.19.1, Chrome 159.0.8154.59, Vite 6.4.6, TypeScript 5.9.3, Phaser 3.90.0 y Playwright-core 1.66.0; ventana de 1366 × 768. Los comandos ejecutados fueron `npm test`, `npx tsc --noEmit`, `npm run build`, `node tools/verificar-a62.mjs` y `npm run test:browser`.

**Resultados.** `npm test`: 23/23 (las 19 pruebas anteriores y 4 nuevas de A.6.2). `npm run build`: correcto, con el aviso habitual de Vite por el tamaño del paquete. `node tools/verificar-a62.mjs`: 56/56 comprobaciones en Chrome con servidor Vite local; incluye ida y vuelta a pie, choques con muros, ruta del monje técnico, visión/sospecha/luz en ambas plantas, F1, tres recargas reales de página (Scriptorium, Vestíbulo y Aula), continuación del Prior y del monje técnico, puerta temporal, escolta guardada, compatibilidad v2 y mapa original. `npm run test:browser`: 49/49 en la batería histórica de Chrome, incluidas las regresiones de M1, M2, anexo, rutinas de 14 monjes, guardados y artes ya integradas.

**Recorrido a pie y posiciones preparadas.** Se partió de una partida C3 nueva en Sexta, con la llave del Scriptorium ya en inventario, el monje técnico apartado y Álvar preparado en (64,5 · 30,5). La puerta oriental se abrió con E y la llave; después sólo se usó teclado: pasaje (69,47 · 30,5), Galería (72,53 · 30,5), Vestíbulo (1,5 · 9,5 de la planta 3), paso de escalera (9,45 · 12,47), rellano y Aula (7,52 · 12,5 de la planta 4), y regreso por los mismos umbrales hasta Scriptorium (64,55 · 30,45). No se usó F1, teletransporte ni cambio de coordenadas durante el trayecto. La traza está en [recorrido-a-pie.json](../referencias/A.6.2/recorrido-a-pie.json). En la simulación acelerada con el reloj del juego, el monje técnico completó un ciclo de 198,8 s simulados (20 puntos, sin bloqueos, un único agente), con el sprite visible en cada cambio de planta. Las pruebas de percepción usaron posiciones preparadas: con el jugador en zona restringida y misma planta, el monje pasó de RUTINA a SOSPECHA y ALERTA; en zona permitida o en otra planta no generó sospecha. A Completas cada planta nueva tuvo celdas iluminadas y en sombra, y el alcance nocturno fue 4,5 losas con luz frente a 2 en sombra.

**Capturas y datos.** En [referencias/A.6.2](../referencias/A.6.2/): `01-scriptorium-puerta-oriental.png`, `02-galeria-enlace.png`, `03-vestibulo-torre.png`, `04-escalera-mayor-rellano.png`, `05-aula-lectura.png`, `06-vuelta-scriptorium.png`, `07-aula-f1-debug.png`, `08-piloto-aula-debug.png`, `09-ruta-tecnica-debug.png`, además de `resultados.json`, `recorrido-a-pie.json`, `ruta-monje.json` y `guardado-carga.json`.

**Límites.** El acabado de la Galería, el Vestíbulo y el Aula es provisional de infraestructura; no sustituye la producción y aprobación artística de A.6.5. No se construyeron el Archivo, el atril del plano, el Observatorio, el estante sur, la escalera secreta ni la Cámara. No se repitió la partida completa desde la celda: la prueba a pie parte de posiciones, llave y hora preparadas; la batería histórica y las pruebas de guardado cubren el resto. No se midió rendimiento prolongado ni se revisaron otras resoluciones de acabado. El monje técnico es una ruta de prueba, no una agenda narrativa.

**Aprobación.** El usuario aprueba A.6.2 el 17 de diciembre de 2026 y autoriza el cierre. La implementación queda como base para A.6.3; no se aprueba como acabado artístico de la Torre. El siguiente trabajo es conectar Scriptorium, Vestíbulo y Archivo reservado, con la barrera del Archivo todavía activa y el plano de uso disponible en el Vestíbulo.

### A.6.3 · Archivo reservado y plano de uso · Aprobado y cerrado · 17 de diciembre

**Estado.** Implementado y verificado el 17 de diciembre de 2026; **aprobado por el usuario y cerrado** ese mismo día, sin ajustes. La aventura sigue terminando en la entrega del folio de M2. No se construyen el Observatorio terminado, el estante sur, la escalera secreta, el sótano ni la Cámara, ni se añaden textos u objetivos de M3–M6. El arte de Archivo, atriles, escala de mano, arco y plano es provisional de infraestructura, no la producción de A.6.5.

**Archivo y Vestíbulo.** La planta 3 conserva 18 × 18 y la envolvente de A.6.2. El recinto nordeste x10–16 / y1–8 (7 × 8, con el muro oeste compartido en x10) pasa a ser `torre_archivo`, «Archivo reservado», con interior x11–16 / y1–8. Estantes de consulta perimetrales y laterales, cuatro atriles corrientes en (12,3), (15,3), (12,6) y (15,6), atril del sur en (13,8), pasillo central alfombrado por x13–14 desde la fila 2 hasta el sur, escala de mano apoyada en los estantes del este y un lecho discreto para el Bibliotecario en (11,7). La puerta es `paso_3_archivo`, grupo `archivo_reservado`, en el muro oeste (10,5): arco bajo de madera con medallón solar, hoja de madera y umbral transitable. El atril del plano está en el Vestíbulo en (3,8), a dos pasos del umbral oeste y antes de la puerta reservada; su ancla es (3,5 · 8,5) y la del tratado (13,5 · 8,5). El panel F1 ofrece el nuevo destino `torre_archivo`; ya no ofrece el anexo.

**Plano de uso.** `mapa_biblioteca` conserva su identificador y ahora se titula «Plano de uso de la Torre». La interacción abre un diagrama SVG en el modal y se puede releer en el cuaderno; muestra la planta baja de 18 × 18, el Vestíbulo 8 × 16, el Archivo 7 × 8, la escalera mayor, el atril del plano, el arco bajo y el atril del sur, más un corte esquemático con las tres alturas sobre rasante: planta baja, Aula de lectura y Observatorio, con un macizo continuo bajo el muro sur del Observatorio hasta la rasante. Incluye literalmente «Archivo reservado: planta baja, arco bajo a la izquierda de la escalera mayor. Tratado: atril del sur». No contiene «Sala Secreta», sótano, Cámara, Seshat, estante sur, escalera secreta ni M6. Leer el plano entrega solo `mapa_biblioteca`, no abre la puerta y no altera las condiciones de M2.

**Barrera y textos.** La puerta responde a las mismas variantes ordinarias de A.6.2: `llave_biblioteca`, la vía de deducción con `ded_acceso_saboteado` o `ded_culpable_copista` (`deductionAccess`, condiciones sin cambios) y el paso junto a `bibliotecario` o `prior` autorizados, que vuelve a cerrar al retirarse. `llave_maestra` no está en `masterGroups` y no la abre. Se conservan `mapa_biblioteca` y `tratado_prohibido`. El atril del sur es el único que entrega el tratado; los cuatro atriles corrientes muestran volúmenes corrientes mediante `readables` y no añaden pistas. El atril del plano no entrega el tratado. Se actualizaron los textos de M2 en `pistas.json`, `dialogos.json`, `objetivos.json` y `reglas.json`; el inventario llama al objeto «Plano de uso de la Torre».

**Recorrido de M2.** Scriptorium → pasaje oriental → Galería de enlace → umbral oeste → Vestíbulo → atril del plano → puerta del Archivo → pasillo central → atril del sur → mismo camino de vuelta → Scriptorium → Prior. El desvío por la escalera mayor lleva al Aula de lectura y se rectifica bajando sin gastar llaves. Dentro del Archivo, el atril corriente (por ejemplo `atril_este_bajo`) devuelve un texto de volumen corriente y el jugador corrige caminando hacia atrás y hacia el sur. La entrega final se hace con la opción real de diálogo «Entregar el folio y presentar las pruebas contra Íñigo». El plano solo señala el camino: no es una llave.

**Anexo oriental y reparto.** En C3 el anexo oriental queda como **geometría heredada inerte y cerrada en partidas nuevas**: se conserva para validar partidas antiguas, pero sus puertas `biblioteca` y `sala_secreta` llevan `legacySealed`, no tienen `deductionAccess` activo, no se abren con E y sus atriles L se sustituyeron por estantes. Se retiraron sus teletransportes F1 (`biblioteca`, `biblioteca_galeria`, `biblioteca_prohibida`) y sus rótulos pasan a decir «inerte». `data/abbey_map.json` y sus ranuras no se tocaron. Las cuatro franjas del Bibliotecario que recorrían el anexo (sexta, vísperas, completas y maitines) usan ahora Galería, Vestíbulo y Archivo por `archivo_reservado`; en Sexta su ruta es (72,5 · 29,5, planta 0) → (4,5 · 9,5) → (14,5 · 5,5) → (14,5 · 7,5), con las mismas cuatro paradas. Su lecho pasa a `torre_archivo` en (12,5 · 7,5). Se conservan los 14 monjes, las 84 franjas, los 165 puntos de rutina y las visitas/índices de guardado; las expectativas C3 se actualizaron. La llave heredada `llave_sala_secreta` conserva su identificador en inventarios antiguos con el rótulo «Llave antigua del anexo (sin uso)», pero ya no abre ninguna puerta. El monje técnico `monje_prueba_a62` deja de bloquear a los narrativos en el ascenso compartido de la Galería para evitar un atasco en jornadas largas; su ruta y sus pruebas siguen iguales.

**Guardado y migración.** Se mantienen versión 2, layout `c3-v1`, prefijo y cuatro ranuras. `readSaveSlot` completa en memoria la puerta nueva `archivo_reservado` (cerrada) en una partida C3 v2 de A.6.2 con las 54 puertas antiguas; no reescribe el almacenamiento hasta que el juego vuelva a guardar. Si el jugador estaba en cualquiera de las tres zonas del anexo antiguo, se recoloca en el Vestíbulo de la Torre, en (4,5 · 9,5) de la planta 3, conservando pistas, llaves, vigor, sospecha, franja y tiempo. Si el Bibliotecario guardado estaba en el anexo, vuelve a la parada vigente de su agenda C3 (Sexta: 72,5 · 29,5, planta 0) y no se duplica. Las puertas heredadas quedan cerradas al cargar. Los guardados de Vestíbulo y Archivo se probaron con recarga real de página.

**Entorno de la verificación.** Windows 11 Home Insider Preview 10.0.26320; Node v24.22.3; npm 11.19.1; Chrome 159.0.8154.59; Vite 6.4.6; TypeScript 5.9.3; Phaser 3.90.0; Playwright-core 1.66.0. Servidor Vite local en `127.0.0.1`; ventana de 1366 × 768 y capturas adicionales a 1920 × 1080 y 2560 × 1440. Comandos: `npm test`, `npx tsc --noEmit`, `npm run build`, `node tools/verificar-a63.mjs` y `npm run test:browser`. En este Windows, `npm run build` necesitó redirigir `TEMP` y `TMP` a `.tmp` del proyecto porque esbuild no podía borrar su temporal de `%TEMP%` mientras seguía activo el servidor Vite del entorno; con esa redirección terminó correctamente (paquete JS principal 2 087,38 kB, aviso habitual de Vite por tamaño).

**Resultados.** `npm test`: 29/29 (las 23 anteriores ya actualizadas a C3 más 6 nuevas de A.6.3). `npx tsc --noEmit`: correcto. `npm run build`: correcto con la salvedad de entorno anterior. `node tools/verificar-a63.mjs`: **54/54** comprobaciones en Chrome. Incluyen: ida y vuelta con teclado real por Scriptorium, pasaje, Galería, Vestíbulo, Aula, Archivo y atril del sur; intento de la puerta sin credencial y con `llave_maestra`; lectura del plano y consulta en el cuaderno; apertura por `ded_acceso_saboteado` combinando en el cuaderno, más las vías alternativas `llave_biblioteca` y monje autorizado; atril corriente frente a atril del sur; entrega de M2; guardado/recarga en Vestíbulo y Archivo; carga de una instantánea C3 v2 con 54 puertas, pistas y el personaje y el Bibliotecario en el anexo; rutinas, F1 y mapa original. `npm run test:browser`: **49/49** pruebas históricas de Chrome. La evidencia está en [referencias/A.6.3](../referencias/A.6.3/LEEME.md), con `resultados.json`, `recorrido-a-pie.json`, `guardado-migracion.json`, 28 capturas y el índice de comandos.

**Recorrido a pie y estado preparado.** La traza principal partió de una partida C3 nueva en Sexta, con `autoAdvance=false`, `llave_scriptorium`, siete pruebas laterales ya anotadas (sin pistas de la Torre ni deducciones de acceso) y los agentes apartados para que nadie cruzara el eje; no se usó F1, teletransporte ni coordenadas durante el trayecto. Puntos muestreados: Scriptorium (64,5 · 30,5) → pasaje (69,53 · 30,5) → Galería (72,54 · 30,5) → Vestíbulo (1,5 · 9,5 de planta 3) → plano (3,47 · 9,5) → puerta cerrada (9,73 · 5,52) → Aula (7,52 · 12,5 de planta 4) → vuelta a la puerta (9,73 · 5,55) → Archivo (11,01 · 5,55) → atril corriente este bajo (14,47 · 6,48) → atril del sur (13,53 · 7,45) → salida (9,42 · 5,55) → Galería (72,5 · 10,5) → pasaje (69,42 · 30,45) → Scriptorium (64,55 · 30,45). La combinación de las dos deducciones y la apertura se hicieron con clics/pulsaciones en el cuaderno. Para la entrevista final se prepararon la ubicación del Prior junto al regreso en (62,5 · 30,5) y la resolución de M1; el diálogo y la entrega se hicieron con clic real. No se caminó desde la celda ni se resolvió M1 entera por diálogo en esta traza. Rastro exacto en [recorrido-a-pie.json](../referencias/A.6.3/recorrido-a-pie.json).

**Capturas y límites.** En [referencias/A.6.3](../referencias/A.6.3/) están las capturas 01–16 del recorrido, guardado, migración y mapa original; 17–24 del plano en modal y cuaderno, arco a 4×, pasillo, estantes/escala y atril del sur a 4× con el indicador «Cercano»; y 25–28 a 1920 × 1080 y 2560 × 1440. Las capturas de arte se tomaron con `showLabels`, colisiones y visión desactivados. Límites: acabado provisional, no artístico definitivo; no se construyen las alturas restantes ni mecanismos de M6; la partida C3 v2 antigua usada es una reproducción fiel del formato de A.6.2 generada por el propio juego, no un binario histórico de localStorage; no se midió rendimiento prolongado.

**Aprobación.** El usuario aprueba A.6.3 sin ajustes el 17 de diciembre de 2026 y autoriza el cierre. Se actualizan el relevo, las decisiones, el guion, el atlas y la portada. El siguiente hito es A.6.4: ampliar el laberinto y ensayar la orientación por marcas y el regreso. No se adelanta la producción artística de A.6.5 ni M3–M6.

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

### Prueba del motor nativo

**Futura, sin iniciar.** Tras validar el acabado web, ensayar en Windows x64 con C++ y SDL3 una sección de la escalera principal de C3 con dos rellanos, parte de la galería, un monje y luz de candil. En [el mapa actual](../data/abbey_c3.json) la conexión principal entre baja y primera comparte coordenadas en ambos extremos. Diseñar el espacio para los peldaños y el hueco superior antes de extender el [criterio de continuidad y giro](DECISIONES_DISENO.md#motor-nativo-para-windows-x64--15-de-diciembre-de-2026) al resto del mapa.

1. Subir y bajar despacio. Parar a mitad, retroceder un peldaño y continuar. Comprobar que la mezcla entre plantas sigue la altura sin parpadeos ni saltos de cámara.
2. Girar en ambos sentidos en cada rellano y a mitad del tramo. Tras cuatro cuartos de vuelta recuperar el encuadre inicial. Comprobar pies, barandilla, salida, sombras y ocultación de estancias cerradas en las cuatro vistas.
3. Seguir al monje mientras cambia de planta y girar durante su recorrido. Verificar que mantiene su ruta y que el giro por sí solo no cambia la detección.
4. Comparar nitidez, fluidez, memoria y arranque con el prototipo web en el mismo equipo antes de decidir la migración.
5. Repetir el recorrido solo con un mando Xbox. Girar con LB y RB a mitad de la escalera, comprobar que cada pulsación gira una sola vez y que Álvar se detiene al soltar el stick. Probar zoom, candil, interacción con el monje y pausa.

**Si se aprueba la migración**, verificar una partida completa con mando desde el menú inicial. Incluir diálogos, inventario, cuaderno, deducciones, guardado y carga. Comprobar que la selección sea visible y que ninguna pantalla obligue a usar el ratón o el teclado.

## Cierre de cada hito

En cambios jugables ejecutar las pruebas pertinentes, compilar y validar en el navegador antes de avanzar. Los comandos disponibles son `npm test`, `npm run test:browser`, `npm run build` y `npm run dev`. Distinguir las pruebas con estados preparados de los recorridos normales. Mantener F1 operativo.

Anotar resultado, pruebas y límites en este plan. Revisar con el usuario, corregir y guardar en GitHub cuando lo indique. Para cambios solo documentales, comprobar enlaces, referencias y alcance del cambio.
