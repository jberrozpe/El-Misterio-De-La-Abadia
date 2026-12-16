# Relevo de desarrollo · 16 de diciembre de 2026

**Última versión del juego examinada · 9c269eb.** A.5.6 está aprobado y cerrado. **A.6.1 está aprobado y cerrado como diseño en papel.** El siguiente hito es **A.6.2: generalizar plantas y conexiones entre edificios**. La aventura jugable sigue llegando a la entrega del folio de M2. El guion contiene revelaciones de toda la obra. Evita trasladarlas a la interfaz o a los diálogos antes de tiempo.

## Primeros minutos en un chat nuevo

1. Lee [AGENTS.MD](../AGENTS.MD). Habla en español, sin bloques de código salvo petición expresa. Comprueba la rama, los cambios locales y los commits posteriores a esta fotografía. Si hay avances, manda el último cierre del [plan](PLAN_DESARROLLO.md). Las notas antiguas de un piloto describen ese momento.
2. Para A.6.2 lee el [diseño aprobado de la Torre](A.6.1_TORRE_BIBLIOTECA.md), el cierre de A.6.1 en el [plan](PLAN_DESARROLLO.md), las [decisiones](DECISIONES_DISENO.md) y el [estándar visual](ESTANDAR_VISUAL.md). Abre el [atlas comentado](ATLAS_CALIDAD.md) y mira las imágenes reales cuando valores arte.
3. Contrasta cada afirmación sobre el presente con [C3](../data/abbey_c3.json) y la escena en el navegador. El [mapa original](../data/abbey_map.json) se conserva para partidas anteriores. No mezcles sus coordenadas ni sus ranuras con C3.
4. Si necesitas ejecutar el prototipo, usa Node LTS, Chrome y npm. En una copia nueva ejecuta `npm ci`, después `npm run dev` y abre la URL indicada. Conserva el mismo origen para recuperar partidas locales. Entra en C3. Usa F1 o el botón para cambiar la hora y ver colisiones, visión y rutas. Oculta la depuración al valorar el arte.

## Qué se ha completado

| Hito | Resultado y comportamiento que hay que conservar |
|---|---|
| A.1, A.2, A.3 | Guardado, llaves, alcance, orden de misiones y escolta. Puertas, visión y recorridos de 14 personajes en seis franjas. Cuaderno, inventario, historial, teclado y confirmaciones. |
| Auditorías 1–3 y A.4.0 | Revisados mapa y juego, continuidad y arquitectura. Documentadas las decisiones y la referencia visual. Los hallazgos se resuelven por hitos. |
| A.4.1 | Deducciones, testimonios, acusaciones y recarga. M1 identifica al intruso de Completas. M2 acredita la procedencia del folio y la responsabilidad del Iluminador. |
| A.4.2 | Espera, vigor, sospecha y permisos. Se verificó el viaje al tratado y la vuelta sin maestra ni saltos de depuración. |
| A.4.3 y A.4.4 | Guardado v2 de actividades, trayectos, puertas y vigilancia. Reparto original y respuestas condicionadas por el conocimiento. Íñigo sustrae el folio antes de Vísperas. Lope entra después, en Completas. |
| A.5.1 y A.5.2 | Visibilidad detrás de obstáculos, cámara adaptable, tres niveles de zoom y precisión del clic. Habrá que repetir estas pruebas en la Torre. |
| A.5.3.1–3 y A.5.3.4.a–d | Proporciones, materiales, ensayo y trazado C3 revisado. Integración de arquitectura, investigación, rutinas, sigilo, escoltas, arte y rendimiento. |
| A.5.4 | Trece celdas individualizadas de 5 × 5 losas útiles. Diez en la primera planta y tres en la segunda parcial. |
| A.5.5.1–5 | Claustro y patio, iglesia, scriptorium, refectorio B y cocina cerrados. Estas salas son las referencias de acabado. La numeración no acredita una revisión individual de todas las demás dependencias. |
| A.5.6 | Jardín y huerto, cementerio, caminos y paisaje exterior, portada y textos estacionales aprobados. Se conservan el paso oeste estrecho y las huellas discretas de Maitines. |
| A.6.1 | Diseño en papel de la Torre aprobado: cuatro niveles, 18 × 18 exteriores sobre rasante, sótano de 16 × 16, Archivo reservado en planta baja para M2 y Observatorio con estante sur para M6. Sin cambios de juego. |

El [plan completo](PLAN_DESARROLLO.md) conserva los recorridos y límites de cada prueba. El cierre de portada registró compilación, 19 pruebas de lógica y comprobaciones en Chrome. Las posiciones preparadas de una galería no acreditan una partida completa.

## A.6.1 · cerrado · acuerdo para construir la Torre

El [diseño aprobado](A.6.1_TORRE_BIBLIOTECA.md) es la referencia. En planta baja, un Vestíbulo de 8 × 16 recibe desde la Galería de enlace; el Archivo reservado de 7 × 8 queda tras un arco bajo a la izquierda de la escalera mayor, con el tratado en el atril del sur. El plano de uso se consulta antes de la decisión. M2 se resuelve entero en planta baja y regresa por el mismo camino; la cerradura restringida sigue siendo una barrera real.

La primera altura es el Aula de lectura. La segunda es el Observatorio: óculo, Mesa de las horas y estante sur. M6 interpreta allí folio y cifra; el estante acciona una escalera secreta sellada hasta la Cámara de Seshat, con retorno por pestillo interior. El segundo plano, de fábrica antigua, añade el tramo que el plano de uso omite. La actual Sala Secreta del anexo provisional no es la Cámara.

La prueba fue documental y de papel: seguimiento de ida y vuelta de M2, seguimiento de M6 y corte de acceso a la Cámara con el estante sellado. No hubo compilación ni prueba en navegador porque no cambió el juego. Sigue abierto cómo recupera el jugador el texto que el Prior guarda bajo llave, además del texto y la operación exactos de la cifra, la procedencia del segundo plano, la llave concreta del Archivo y el acabado artístico.

## Trabajo posterior, en orden

| Pendiente | Qué permitirá darlo por bueno |
|---|---|
| A.6.2 | Conectar edificios y plantas. Ir y volver, observar a los monjes y cargar a cada lado. |
| A.6.3 | Recorrer la ruta corta de M2 con el plano, desde el Scriptorium hasta el archivo. |
| A.6.4 | Ampliar el laberinto. Volver guiándose por marcas sin perder a Álvar tras los muebles. |
| A.6.5 | Construir las alturas acordadas, Observatorio incluido, y aplicar el estándar visual. |
| A.6.6 | Preparar sótano y Cámara. Mantener el destino propio de M2. |
| A.6.7 | Integrar planos y mecanismos. Repetir M1 y M2 y ensayar el acceso final. La historia de M6 se resuelve en D. |
| Auditorías 4–10 aplazadas | Revisar en orden personajes y animaciones, pistas, iluminación, interfaz, efectos sonoros, música y ambiente, rendimiento y estabilidad. Véanse las pruebas del atlas. |
| B.1–B.6 | Estados, eventos, agendas por fase, reparto, diálogos condicionados y persistencia. Esperar días y recargar sin perder pruebas esenciales. |
| C | Mostrar al Cardenal vivo, secretario y Hermano sin Rostro. Preparar inquisidor y alguaciles. |
| D | Validar por separado M3, homicidio y defensa, M4, nombres perdidos, M5, orden y ejecución, y M6, Cámara de Seshat. Contrastar las líneas obligatorias del guion. |
| E y F | Activar historias opcionales desde su misión de origen y probar con y sin ellas. Después verificar tentación, Paleta y condiciones de cada epílogo. |
| G y H | Acabado audiovisual e interfaz. Medir rendimiento final, probar partidas completas con jugadores nuevos, dificultad, guardados y distribución web. Instalador por decidir. |

**Cuestiones que siguen abiertas.** El cementerio aprobado muestra 28 lápidas. M4 menciona 31 tumbas y el cenotafio. Resolver el recuento al diseñar la misión. También quedan pendientes el detonante de M3, la autoría del borrado de 1278 y, para M6, cómo recupera el jugador el texto que el Prior guarda bajo llave. Conservar estas preguntas sin introducir respuestas tácitas al decorar.

## Protocolo de entrega

Trabaja un hito cada vez. Si una decisión cambia sustancialmente la experiencia, presenta las opciones y consulta. Resuelve y prueba por tu cuenta los ajustes reversibles. A.6.2 es un cambio jugable: prueba en navegador la ida y vuelta entre edificios y plantas, el seguimiento de monjes y la carga a ambos lados; ejecuta solo las comprobaciones pertinentes del plan. Los comandos disponibles están en el [README](../README.md). Conserva F1. Registra en el plan versión, entorno, recorrido, resultados, capturas, límites y aprobación. Cuando se apruebe un cambio de criterio, actualiza decisiones y el documento afectado. No mezcles la Torre futura con el anexo provisional de C3 mientras no se migre M2.

## Único prompt para retomar

> Retoma El misterio de la abadía en A.6.2. Lee AGENTS.MD, docs/RELEVO.md, docs/ATLAS_CALIDAD.md y el diseño aprobado de docs/A.6.1_TORRE_BIBLIOTECA.md. Contrasta el presente con C3. Generaliza las plantas y conexiones entre edificios para poder ir y volver por la Galería de enlace y las escaleras aprobadas, observar a los monjes a ambos lados y cargar partidas sin perder estado. No cierres todavía el recorrido de M2 ni adelantes M6. Mantén el anexo provisional y aplica el estándar visual. No implementes código hasta comprobar el alcance del hito.
