# Relevo de desarrollo · 17 de diciembre de 2026

**Última versión del juego examinada · cfd692c.** A.6.2 está aprobado y cerrado. El siguiente hito es **A.6.3: conectar Scriptorium, Vestíbulo y Archivo reservado**, con el plano de uso como decisión de recorrido y la cerradura restringida como barrera real. A.6.1 permanece como diseño aprobado de la Torre. La aventura jugable sigue llegando a la entrega del folio de M2; no se adelanta contenido de M3–M6. El guion contiene revelaciones de toda la obra.

## Primeros minutos en un chat nuevo

1. Lee [AGENTS.MD](../AGENTS.MD), este relevo y el [atlas de calidad](ATLAS_CALIDAD.md). Comprueba la rama, los cambios locales y los commits posteriores a `cfd692c`. Si hay avances, ponte al día con el último cierre del [plan](PLAN_DESARROLLO.md).
2. Para A.6.3 lee el cierre de A.6.2 en el [plan](PLAN_DESARROLLO.md#a62--conexiones-entre-edificios-y-plantas--aprobado-y-cerrado--17-de-diciembre), el [diseño aprobado de la Torre](A.6.1_TORRE_BIBLIOTECA.md), las [decisiones](DECISIONES_DISENO.md) y el [estándar visual](ESTANDAR_VISUAL.md).
3. Contrasta cada afirmación sobre el presente con [C3](../data/abbey_c3.json) y la escena en el navegador. C3 tiene cinco plantas: 0–2 de la abadía y 3–4 de la Torre provisional. El [mapa original](../data/abbey_map.json) conserva sus propias ranuras y coordenadas.
4. Para ejecutar el prototipo, usa Node LTS, Chrome y npm. En una copia nueva: `npm ci`, `npm run dev` y abre la URL indicada. Conserva el mismo origen para recuperar partidas locales. Entra en C3. Usa F1 o el botón para cambiar la hora y ver colisiones, visión y rutas. Oculta la depuración al valorar el arte.

## Qué se ha completado

| Hito | Resultado y comportamiento que hay que conservar |
|---|---|
| A.1–A.3 | Guardado, llaves, alcance, orden de misiones y escolta. Puertas, visión y recorridos de 14 personajes en seis franjas. Cuaderno, inventario, historial, teclado y confirmaciones. |
| Auditorías 1–3 y A.4.0 | Revisiones de mapa, juego, continuidad y arquitectura. Decisiones y referencia visual documentadas. |
| A.4.1 | Deducciones, testimonios, acusaciones y recarga. M1 identifica al intruso de Completas. M2 acredita la procedencia del folio y la responsabilidad del Iluminador. |
| A.4.2 | Espera, vigor, sospecha y permisos. Viaje al tratado y vuelta sin maestra ni saltos de depuración. |
| A.4.3 y A.4.4 | Guardado v2 de actividades, trayectos, puertas y vigilancia. Reparto original y respuestas condicionadas por el conocimiento. Íñigo sustrae el folio antes de Vísperas; Lope entra después, en Completas. |
| A.5.1–A.5.6 | Visibilidad, cámara, tres zooms, arte y arquitectura C3, trece celdas, claustro, iglesia, Scriptorium, refectorio, cocina, jardín, huerto, cementerio, caminos, portada y textos estacionales. |
| A.6.1 | Diseño en papel aprobado de la Torre: cuatro niveles, 18 × 18 exteriores sobre rasante, sótano de 16 × 16, Archivo reservado en planta baja y Observatorio con estante sur para M6. Sin cambios de juego. |
| A.6.2 | Infraestructura de plantas y conexiones entre edificios. C3 tiene cinco plantas; la Galería de enlace, el Vestíbulo y el Aula de lectura forman el piloto provisional. Monje de ruta técnica, F1 por planta, visión y luz por planta, guardado v2 con instantánea técnica opcional. **Aprobado el 17 de diciembre.** |

## A.6.2 · cerrado · conexiones entre edificios y plantas

- **Datos C3.** Plantas 3 `Torre · Planta baja` y 4 `Torre · Aula de lectura`, de 18 × 18, origen (73,1), envolvente global x73–90 / y1–18. La planta 0 aloja la Galería en x71–72 / y10–30, abierta al pasaje en y29–30, con umbral en (73,10); (74,10) es el muro de fondo. El Aula ocupa el resto libre de la planta 4 alrededor de la caja de escalera mayor de 7 × 7 al sudeste (x10–16 / y10–16, con hueco oeste en la fila 12).
- **Conexiones.** `galeria_torre_entrada` (0: 72,5 · 10,5 → 3: 1,5 · 9,5) y `galeria_torre_salida` invierten el paso como `doorway`/`level`; `torre_escalera_subir` y `torre_escalera_bajar` conectan 3 ↔ 4 en (12,5 · 12,5) como `stairs`/`up` y `down`. Los enlaces antiguos del coro y la residencia se conservan.
- **Piloto.** El Archivo reservado sigue tapiado y sin suelo; no se construyen atril del plano, atril del sur, Observatorio, estante sur, escalera secreta, sótano ni Cámara. El Aula tiene mesas provisionales y ventanas exteriores; la Galería y el Vestíbulo usan sillar y pavimento de C3 con acabado provisional.
- **Ruta técnica.** [rutas_a62.json](../data/rutas_a62.json) define `monje_prueba_a62`, «Monje de ruta A.6.2», con 20 puntos y cuatro conexiones. No está en horarios narrativos ni en diálogos, cuaderno u objetivos. Los 14 monjes narrativos conservan sus 84 combinaciones y destinos. En simulación acelerada completó un ciclo de 198,8 s simulados sin bloqueos y con un único agente.
- **Guardado.** Sigue `version: 2`, layout `c3-v1`, mismas claves. `simulation.routeTestMonk` es opcional: las partidas v2 anteriores se leen; una instantánea inválida se rechaza. Se probó con tres recargas reales de página en Scriptorium, Vestíbulo y Aula: se recuperan planta, posición, zona, misión, pruebas, inventario, vigor, sospecha, reloj, Prior, monje técnico, escolta y puertas temporales. La puerta temporal conservó 7,5 s, descontó el tiempo y se cerró.
- **F1.** Genera un botón por planta con los datos del mapa. Cambiar a Completas en el Aula no cambia la planta, la posición ni duplica el monje técnico. En Completas cada planta nueva tiene celdas iluminadas y en sombra; el alcance nocturno es 4,5 losas en luz y 2 en sombra. El monje técnico pasa de RUTINA a SOSPECHA y ALERTA con el jugador restringido en la misma planta; no reacciona si está permitido o en otra planta.
- **Verificación.** `npm test`: 23/23 (19 previas + 4 de A.6.2). `node tools/verificar-a62.mjs`: 56/56 comprobaciones en Chrome. `npm run test:browser`: 49/49 pruebas históricas. `npm run build`: correcto con el aviso de tamaño de Vite. Los detalles, la traza a pie y las capturas están en [referencias/A.6.2](../referencias/A.6.2/).
- **Límite de la prueba a pie.** Empezó en Sexta con la llave del Scriptorium en inventario, el monje técnico apartado y Álvar preparado en (64,5 · 30,5); la puerta oriental se abrió con E y después solo se usó teclado. No se repitió la partida completa desde la celda. El arte de la Galería, el Vestíbulo y el Aula es provisional; su aprobación artística corresponde a A.6.5.

## A.6.1 · cerrado · acuerdo para construir la Torre

El [diseño aprobado](A.6.1_TORRE_BIBLIOTECA.md) es la referencia. En planta baja, un Vestíbulo de 8 × 16 recibe desde la Galería de enlace; el Archivo reservado de 7 × 8 queda tras un arco bajo a la izquierda de la escalera mayor, con el tratado en el atril del sur. El plano de uso se consulta antes de la decisión. M2 se resuelve entero en planta baja y regresa por el mismo camino; la cerradura restringida sigue siendo una barrera real.

La primera altura es el Aula de lectura. La segunda es el Observatorio: óculo, Mesa de las horas y estante sur. M6 interpreta allí folio y cifra; el estante acciona una escalera secreta sellada hasta la Cámara de Seshat, con retorno por pestillo interior. El segundo plano, de fábrica antigua, añade el tramo que el plano de uso omite. La actual Sala Secreta del anexo provisional no es la Cámara.

La prueba de A.6.1 fue documental y de papel. Sigue abierto cómo recupera el jugador el texto que el Prior guarda bajo llave, además del texto y la operación exactos de la cifra, la procedencia del segundo plano, la llave concreta del Archivo y el acabado artístico.

## Trabajo posterior, en orden

| Pendiente | Qué permitirá darlo por bueno |
|---|---|
| A.6.3 | Construir el Archivo reservado, el atril del sur y el plano de uso en el Vestíbulo; conectar la ruta corta de M2 desde el Scriptorium y resolverla con la barrera restringida todavía activa. |
| A.6.4 | Ampliar el laberinto. Volver guiándose por marcas sin perder a Álvar tras los muebles. |
| A.6.5 | Construir las alturas acordadas, Observatorio incluido, y aplicar el estándar visual. |
| A.6.6 | Preparar sótano y Cámara. Mantener el destino propio de M2. |
| A.6.7 | Integrar planos y mecanismos. Repetir M1 y M2 y ensayar el acceso final. La historia de M6 se resuelve en D. |
| Auditorías 4–10 aplazadas | Revisar personajes y animaciones, pistas, iluminación, interfaz, efectos sonoros, música y ambiente, rendimiento y estabilidad. |
| B.1–B.6 | Estados, eventos, agendas por fase, reparto, diálogos condicionados y persistencia completa. |
| C | Mostrar al Cardenal vivo, secretario y Hermano sin Rostro. Preparar inquisidor y alguaciles. |
| D | Validar por separado M3, M4, M5 y M6. Contrastar las líneas obligatorias del guion. |
| E y F | Activar historias opcionales desde su misión de origen y verificar tentación, Paleta y condiciones de cada epílogo. |
| G y H | Acabado audiovisual e interfaz. Medir rendimiento final, probar partidas completas con jugadores nuevos, dificultad, guardados y distribución web. Instalador por decidir. |

**Cuestiones que siguen abiertas.** El cementerio aprobado muestra 28 lápidas. M4 menciona 31 tumbas y el cenotafio. Resolver el recuento al diseñar la misión. También quedan pendientes el detonante de M3, la autoría del borrado de 1278 y, para M6, cómo recupera el jugador el texto que el Prior guarda bajo llave. Conservar estas preguntas sin introducir respuestas tácitas al decorar.

## Protocolo de entrega

Trabaja un hito cada vez. Si una decisión cambia sustancialmente la experiencia, presenta opciones y consulta. Resuelve y prueba por tu cuenta los ajustes reversibles. A.6.2 quedó aprobado el 17 de diciembre; A.6.3 es un cambio jugable: prueba en navegador la ruta corta de M2, el plano de uso, la cerradura, el regreso y las regresiones de M1, M2, anexo y mapa original. Conserva F1. Registra en el plan versión, entorno, recorrido, resultados, capturas, límites y aprobación. Cuando el usuario apruebe un cambio de criterio, actualiza decisiones y el documento afectado. No mezcles la Torre con el anexo provisional antes de integrar M2.

## Único prompt para retomar

> Retoma El misterio de la abadía en A.6.3. Lee AGENTS.MD, docs/RELEVO.md, docs/ATLAS_CALIDAD.md, el cierre de A.6.2 y el diseño aprobado de docs/A.6.1_TORRE_BIBLIOTECA.md. Contrasta el presente con C3 y la escena. Construye de forma provisional el Archivo reservado, su atril del sur y el plano de uso en el Vestíbulo, y conecta Scriptorium, Vestíbulo y Archivo para que M2 se resuelva en un recorrido corto que exija leer el plano y vuelva por el mismo camino. Mantén la cerradura restringida, M1, M2 y el anexo provisional sin regresiones, no adelantes M3–M6 ni el arte de A.6.5 y no implementes código hasta comprobar el alcance.
