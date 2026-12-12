# El misterio de la abadía · Plan de desarrollo

**13 de diciembre de 2026 · A.4.1 verificado en local · Siguiente hito A.4.2**

La revisión local A.4.1 parte del prototipo A.3 (`280a4fe`) y de la documentación A.4.0. Quedan pendientes A.4.2 y los hitos posteriores.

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
| A.4.2 | Reservar el control libre del reloj a F1. Equilibrar espera, fatiga, sospecha y permisos de las llaves. | Llegar al tratado y volver sin la llave maestra ni F1. Probar también el acceso con llave específica, el descanso y la recuperación tras ser descubierto. |
| A.4.3 | Guardar posiciones, destinos, actividad, sueño y vigilancia de los monjes. Revisar puertas y transiciones asociadas. | Guardar mientras el Prior camina a su celda. Al cargar debe continuar el trayecto. Probar dos ranuras y un guardado antiguo. |
| A.4.4 | Aplicar el reparto original y revisar las respuestas según lo que sabe cada personaje y la fase de la historia. | Contrastar conversaciones antes y después de ambas acusaciones. Revisar rótulos, cuaderno, objetivos, reglas y partidas antiguas. |

### A.4.1 · Casos de aceptación

Trabajar desde [pistas](../data/pistas.json), [diálogos](../data/dialogos.json), [objetivos](../data/objetivos.json) y el [gestor del misterio](../src/game/MysteryManager.ts). Conservar el acceso anticipado a indicios.

1. Mostrar únicamente el cirio al Copista. El cuaderno registra lo que dijo sobre el cirio. La coartada sobre Completas solo aparece al preguntar por ella. Una declaración posterior conserva la versión anterior.
2. Combinar cerradura y cirio. Volver a combinar el cirio con el sabotaje permite investigar, pero no acusar. Revisar las otras cinco parejas de autoría con el mismo criterio de independencia.
3. Con M1 resuelta, plano y tratado, combinar folio y avistamiento del Monaguillo. Queda una hipótesis pendiente de corroboración. Verificar los requisitos también al hablar con el Prior.
4. Encontrar primero el folio, guardarlo y recuperarlo. Completar M1 y M2 por una vía de testimonios y otra de pruebas materiales. Comprobar que una hipótesis equivocada se puede revisar y que el objetivo orienta sin revelar al culpable.
5. Cargar una partida anterior con fichas genéricas o pruebas antiguas. Evitar atribuir diálogos nunca oídos. Documentar la migración y cualquier investigación que se reabra.

En A.4.1 se corrige lo que se anota y lo que se puede demostrar. Los cambios generales de nombres y voces quedan para A.4.4.

### Cierre de A.4.1 · 13 de diciembre de 2026

- **M1.** Las seis parejas antiguas permiten plantear una hipótesis. Volver a usar el cirio tras deducir el sabotaje no acredita la entrada. La firma raspada de Completas encaja con su calco en el atril. Por la vía oral, preguntar por la ronda y la coartada permite confrontar al Copista y cotejar su admisión con la ronda. Su versión inicial permanece en el cuaderno.
- **M2.** El desgarro y la inicial partida vinculan la hoja al tratado. El avistamiento junto al altar deja abierta la hipótesis. Cruzar el recibo o las entregas del Boticario con el borrador o el reconocimiento de la hoja por el Monaguillo acredita la autoría. El Prior vuelve a exigir M1, plano, tratado, folio y corroboración. Al demostrar cada caso, el cuaderno identifica la interpretación descartada. Los objetivos orientan sin nombrar al responsable.
- **Migración de partidas v1.** Al cargar se conservan los objetos y se reconstruyen las declaraciones según `askedOptionIds`. Una ficha genérica sin pregunta registrada se omite y se puede volver a preguntar. Se validan las deducciones y los cierres por sus requisitos y parejas actuales. Una prueba antigua sin respaldo vuelve a hipótesis si hay indicios suficientes. Si falla M1 se reabren ambas investigaciones. Si solo falla M2 se mantiene M1. La prueba con una partida antigua simulada reabrió ambas y conservó el folio y la declaración del cirio.
- **Verificación.** 14 pruebas de lógica y regresión y 13 de navegador en Chrome. Ambos recorridos empezaron por el folio y usaron inspecciones, diálogos, combinaciones y recargas desde la interfaz, con posiciones preparadas para acercarse a pistas y testigos. Se probaron ambos interlocutores de M1, la entrega al Prior y F1 con reloj, visión y colisiones. Compilación correcta con aviso de tamaño del paquete. Queda para A.4.2 comprobar el trayecto completo sin ayudas y ajustar el equilibrio.

## 3. Renovación visual

Validar una estancia piloto antes de extender cada cambio. Usar las mismas posiciones, horas y resoluciones para comparar.

| Hito | Trabajo | Prueba de cierre |
|---|---|---|
| A.5.1 | Transparencia de anaqueles y muros, escaleras y entrada al cementerio. | Mantener cabeza, pies y salida reconocibles al caminar y al detenerse. |
| A.5.2 | Tres niveles de zoom y escala inicial según resolución. | Probar escritorio pequeño, medio y grande. Comprobar clics, márgenes y alcance visual. |
| A.5.3 | Piedra, encalado, madera, pavimentos y mobiliario. | Comparar el mismo rincón de día y de noche. Verificar que se reconocen la ruta y los objetos útiles. |
| A.5.4 | Personalizar las celdas individuales. | Distinguir tres dormitorios contiguos sin rótulos y reconocer la puerta propia al volver. |
| A.5.5 | Renovar claustro, iglesia, scriptorium y demás interiores, uno a uno. | Reconocer cada función sin etiquetas y conservar las interacciones. |
| A.5.6 | Otoño castellano, huerto, jardín, cementerio y paisaje exterior. | Revisar desde la entrada y el borde del mapa. Actualizar también título y textos estacionales. |
| A.5.7 | Plano general de la abadía. | Localizar el destino y cambiar de planta sin revelar la solución de la Torre. |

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
