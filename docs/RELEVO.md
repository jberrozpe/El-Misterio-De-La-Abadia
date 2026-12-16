# Relevo de desarrollo · 16 de diciembre de 2026

**Última versión del juego examinada · 9c269eb.** A.5.6 está aprobado y cerrado. El trabajo inmediato es **A.6.1, diseño en papel**. La aventura jugable llega a la entrega del folio de M2. El guion contiene revelaciones de toda la obra. Evita trasladarlas a la interfaz o a los diálogos antes de tiempo.

## Primeros minutos en un chat nuevo

1. Lee [AGENTS.MD](../AGENTS.MD). Habla en español, sin bloques de código salvo petición expresa. Comprueba la rama, los cambios locales y los commits posteriores a esta fotografía. Si hay avances, manda el último cierre del [plan](PLAN_DESARROLLO.md). Las notas antiguas de un piloto describen ese momento.
2. Abre el [atlas comentado](ATLAS_CALIDAD.md) y mira las imágenes reales. Sigue el [estándar visual](ESTANDAR_VISUAL.md). Para A.6.1 busca «Torre», «observatorio» y «planos» en [decisiones](DECISIONES_DISENO.md), M2 y M6 en [guion](GUION_Y_MISIONES.md) y la Biblioteca en [dirección artística](DIRECCION_ARTISTICA.md).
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

El [plan completo](PLAN_DESARROLLO.md) conserva los recorridos y límites de cada prueba. El cierre de portada registró compilación, 19 pruebas de lógica y comprobaciones en Chrome. Las posiciones preparadas de una galería no acreditan una partida completa.

## A.6.1 · Entrega que permite decidir

**Hoy** la Biblioteca, su galería y la Sala Secreta ocupan el anexo oriental provisional. **Acordado** construir una Torre independiente conectada al Scriptorium, con identidad por altura y sótano secreto. **Por decidir** número y tamaño de plantas, conexiones concretas, observatorio y posible uso de dos planos discrepantes.

Prepara un esquema por nivel con entradas, salidas, escaleras, referencias visibles, barreras y regreso. Dibuja en él estos dos itinerarios con trazos distintos y una leyenda. Explica qué sabe el jugador al elegir cada desvío.

- **M2**. Desde el Scriptorium, leer el plano, identificar el paso del vestíbulo al archivo reservado, encontrar el tratado y volver para presentar la investigación al Prior. Demuestra qué indicación del plano resuelve una duda real y dónde se puede rectificar un error. Debe funcionar sin conocer el secreto final.
- **M6**. Señala dónde se interpretarán el folio y la cifra y cómo se llegará a la Cámara de Seshat. Explica qué impide llegar allí en M2. Queda por resolver cómo se recupera el texto que el Prior guarda bajo llave. Mantén separada la Sala Secreta actual.

**Cierre**. Presenta el dibujo, las referencias visuales y las decisiones con consecuencias para orientación, duración y dificultad. Pide al usuario que acuerde la planta y los recorridos antes de implementar. En esta fase no cambies el juego. La [guía de dirección](DIRECCION_DE_HITOS.md) recomienda GPT-6.3 Astra con esfuerzo alto, o equivalente disponible.

## Trabajo posterior, en orden

| Pendiente | Qué permitirá darlo por bueno |
|---|---|
| A.6.2 | Conectar edificios y plantas. Ir y volver, observar a los monjes y cargar a cada lado. |
| A.6.3 | Recorrer la ruta corta de M2 con el plano, desde el Scriptorium hasta el archivo. |
| A.6.4 | Ampliar el laberinto. Volver guiándose por marcas sin perder a Álvar tras los muebles. |
| A.6.5 | Construir las alturas acordadas. Incluir observatorio solo si se aprueba. |
| A.6.6 | Preparar sótano y Cámara. Mantener el destino propio de M2. |
| A.6.7 | Integrar planos y mecanismos. Repetir M1 y M2 y ensayar el acceso final. La historia de M6 se resuelve en D. |
| Auditorías 4–10 aplazadas | Revisar en orden personajes y animaciones, pistas, iluminación, interfaz, efectos sonoros, música y ambiente, rendimiento y estabilidad. Véanse las pruebas del atlas. |
| B.1–B.6 | Estados, eventos, agendas por fase, reparto, diálogos y persistencia. Esperar días y recargar sin perder pruebas esenciales. |
| C | Mostrar al Cardenal vivo, secretario y Hermano sin Rostro. Preparar inquisidor y alguaciles. |
| D | Validar por separado M3, homicidio y defensa, M4, nombres perdidos, M5, orden y ejecución, y M6, Cámara de Seshat. Contrastar las líneas obligatorias del guion. |
| E y F | Activar historias opcionales desde su misión de origen y probar con y sin ellas. Después verificar tentación, Paleta y condiciones de cada epílogo. |
| G y H | Acabado audiovisual e interfaz. Medir rendimiento final, probar partidas completas con jugadores nuevos, dificultad, guardados y distribución web. Instalador por decidir. |

**Cuestiones que siguen abiertas**. El cementerio aprobado muestra 28 lápidas. M4 menciona 31 tumbas y el cenotafio. Resolver el recuento al diseñar la misión. También quedan pendientes el detonante de M3 y la autoría del borrado de 1278. Conservar estas preguntas sin introducir respuestas tácitas al decorar.

## Protocolo de entrega

Trabaja un hito cada vez. Si una decisión cambia sustancialmente la experiencia, presenta las opciones y consulta. Resuelve y prueba por tu cuenta los ajustes reversibles. En A.6.1 basta con seguir ambos recorridos sobre el plano y confirmar su separación. En cambios jugables prueba en navegador el recorrido afectado y ejecuta solo las comprobaciones pertinentes del plan. Los comandos disponibles están en el [README](../README.md). Conserva F1. Registra en el plan versión, entorno, recorrido, resultados, capturas, límites y aprobación pendiente. Cuando se apruebe un cambio de criterio, actualiza decisiones y el documento afectado.

## Único prompt para retomar

> Retoma El misterio de la abadía en A.6.1. Lee AGENTS.MD, docs/RELEVO.md y docs/ATLAS_CALIDAD.md y abre sus referencias visuales. Contrasta el mapa C3 con el plan, las decisiones, el guion de M2 y M6 y la dirección artística. Diseña en papel la Torre de la Biblioteca. Dibuja plantas y conexiones, marca la ida y vuelta de M2 y el acceso secreto de M6, y explica cómo se orienta el jugador. Separa lo jugable, lo aprobado y lo que debo decidir. No modifiques el juego.
