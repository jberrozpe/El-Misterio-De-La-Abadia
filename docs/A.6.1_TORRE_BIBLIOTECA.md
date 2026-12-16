# A.6.1 · Torre de la Biblioteca · Diseño en papel aprobado

**16 de diciembre de 2026.** El usuario aprobó la opción recomendada presentada para A.6.1. Este documento registra el acuerdo de diseño. **No describe lo que ya existe en el prototipo ni autoriza a implementarlo todavía.** Contiene referencias a M6: es documentación interna, no texto para la interfaz de M2.

## 1. Punto de partida comprobado en C3

- La Biblioteca, su Galería y la Sala Secreta están en la planta 0 del anexo oriental provisional. La entrada actual desde el pasaje está en (72,42); las dos hojas de la Sala Secreta, en (87,54) y (88,54). El ancla del plano está en (81,5 · 47,5), dentro de la galería, y la del tratado en (86,5 · 57,5), dentro de la Sala Secreta.
- La reserva «Torre y sótano», x72–91 / y1–34, está vacía en C3: no tiene celdas de suelo ni de estructura. Las plantas 1 y 2 de C3 son la residencia y el coro, no la Biblioteca.
- La aventura actual llega a la entrega del folio y a la presentación de la investigación al Prior. M3–M6 siguen siendo trabajo futuro.

Todo dato del presente procede de [abbey_c3.json](../data/abbey_c3.json). No se mezclaron coordenadas ni ranuras del mapa histórico.

## 2. Esquema por niveles y leyenda

Medidas en losas de 64 × 32, de muro exterior a muro exterior. Son medidas de anteproyecto, no coordenadas de C3.

```text
                              N ↑

2.ª   OBSERVATORIO · 18 × 18
      óculo / Mesa de las horas             estante sur (discreto)
             ▲ 2.º tramo público                    │ sólo en M6
1.ª   RELLANO + AULA DE LECTURA · 18 × 18           │ escalera secreta
             ▲ 1.er tramo público                   │ sin hueco en 1.ª ni PB
PB    VESTÍBULO · 18 × 18 ── arco bajo ──▶ ARCHIVO RESERVADO · 7 × 8
      [atril del plano]                       [atril del sur]
             ▲ entrada oeste ← Galería de enlace ← Scriptorium

−1    CÁMARA DE SESHAT · 16 × 16 ◀── llegada de la escalera secreta
```

**Leyenda.** `▲` identifica un tramo público reversible de la escalera mayor. La línea vertical rotulada «sólo en M6» es el descenso sellado tras el estante sur. La Sala Secreta actual no pertenece a este esquema.

### Planta baja

- **Huella:** 18 × 18 exteriores; 16 × 16 interiores brutos.
- **Vestíbulo:** 8 × 16 losas. Se entra por el oeste desde la Galería de enlace. El atril del plano está recién pasado el umbral, antes de cualquier puerta reservada.
- **Archivo reservado:** 7 × 8 losas al nordeste. Se accede desde el Vestíbulo por un arco bajo de madera situado a la izquierda de la escalera mayor, según se entra. Es una dependencia usada a diario, con estantes de consulta, escala de mano, atriles y un **atril del sur** al fondo del pasillo central. Sustituye funcionalmente a la actual Sala Secreta como destino de M2, no a la Cámara.
- **Caja de la escalera mayor:** 7 × 7 losas al sudeste. Los muros de reparto completan la planta.
- **Barrera:** la puerta del Archivo es un acceso restringido ordinario. El plano indica dónde está, pero no abre la cerradura. Se conservan las vías de acceso previstas para M2; su identificador concreto queda para la integración.
- **Regreso:** por la misma puerta del Archivo, el Vestíbulo y la Galería de enlace hasta el Scriptorium.

### Primera altura · Aula de lectura

- **Huella:** 18 × 18 exteriores; misma envolvente que la planta baja.
- El rellano de la escalera reparte entre el Aula, a norte y poniente, y el segundo tramo de la escalera mayor. El Aula ocupa el resto libre alrededor de la caja.
- **Referencias:** lancetas geminadas al norte y al este, siempre con exterior comprobado al otro lado; mesas de castaño; capitel vegetal en el arranque de la escalera.
- **Barrera y regreso:** no tiene comunicación con el sótano. Se vuelve a la planta baja por el mismo tramo por el que se subió.

### Segunda altura · Observatorio

- **Huella:** 18 × 18 exteriores. Sala austera, no un gabinete maravilloso.
- **Referencias:** óculo cenital, cerchas de castaño, luz exterior fría del norte y del este, y una **Mesa de las horas** de piedra bajo el óculo. En el muro sur está el **estante sur**, detrás de un machón respecto del eje de llegada.
- La escalera mayor es el único acceso público y el único regreso público.
- El estante sur no tiene destello, símbolo de Seshat, junta llamativa a escala normal ni interacción de avance durante M2. Sólo se vuelve operativo con la interpretación de M6.

### Sótano · Cámara de Seshat

- **Huella:** 16 × 16 exteriores; 14 × 14 interiores.
- Se llega sólo por la escalera secreta que arranca tras el estante sur. Sin ventanas exteriores; bóveda baja, humedad limitada al zócalo y soportes o plintos elevados para lo que se guarde allí.
- No hay otra salida. El pestillo de retorno está en el hueco de la escalera y permite volver al Observatorio.

### Conexión con el Scriptorium

Se usa la puerta oriental actual del Scriptorium, en C3 (66,30), y el tramo norte del pasaje cubierto. Una **Galería de enlace** nueva y cubierta, distinta de la actual Galería de la Biblioteca, abre una boca al oeste del Vestíbulo antes de llegar a la puerta actual del anexo, en (72,42). La Torre cabe en la reserva de 20 × 34. La conexión exacta de celdas se resolverá al implementar.

## 3. Ruta de M2

```text
IDA      Scriptorium ━━▶ Galería de enlace ━━▶ Vestíbulo [leer plano] ━━▶ Archivo reservado ━━▶ atril del sur
VUELTA   atril del sur ┄┄▶ Archivo reservado ┄┄▶ Vestíbulo ┄┄▶ Galería de enlace ┄┄▶ Scriptorium ┄┄▶ Prior
```

Trazo continuo: ida. Trazo discontinuo: vuelta. La presentación al Prior continúa fuera de la Torre por el trayecto ordinario desde el Scriptorium.

1. Se cruza la puerta oriental, la Galería de enlace y el umbral oeste. El plano está disponible antes de cualquier puerta reservada y no exige conocer ningún secreto.
2. El **plano de uso** indica: «Archivo reservado: planta baja, arco bajo a la izquierda de la escalera mayor. Tratado: atril del sur». No menciona ningún sótano. Resuelve una duda real: la escalera mayor invita a suponer que el archivo estará arriba; el plano sitúa el destino en planta baja. La indicación del atril del sur resuelve además la elección entre varios atriles.
3. **Desvío de la escalera:** el primer tramo conduce al rellano de la primera altura y al Aula de lectura. Allí se ven mesas y ventanales, no un archivo. Se rectifica bajando por el mismo tramo, sin gastar llaves, sin puertas de cierre irreversible y sin perder pruebas.
4. **Puerta del Archivo:** si está cerrada, se vuelve al Vestíbulo y se busca la vía ordinaria de M2: llave, deducción o seguimiento de un autorizado, según se integre. El plano no sustituye esa condición.
5. **Dentro del Archivo:** el pasillo lleva al atril del sur. Equivocarse de atril sólo muestra volúmenes corrientes y se corrige caminando atrás. En el correcto se examina el tratado con el sello roto y sin la última hoja. Ahí acaba la aportación de la Torre a M2.
6. **Regreso:** se desanda el recorrido por el trazo discontinuo hasta el Scriptorium y se presenta la investigación al Prior. M2 se resuelve entero en la planta baja y con el plano de uso; no necesita el Aula, el Observatorio, el estante sur ni la Cámara.

## 4. Ruta de M6 y separación de M2

```text
M6   Scriptorium ─▶ Galería ─▶ Vestíbulo ─▲ 1.er tramo─▶ rellano de la 1.ª
     ─▲ 2.º tramo─▶ Observatorio ─▶ Mesa de las horas [folio + cifra]
     ─▶ estante sur ─▼ escalera secreta─▶ Cámara de Seshat
```

En el rellano de la primera altura se deja el Aula a un lado y se toma el segundo tramo. En el **Observatorio**, la Mesa de las horas, bajo el óculo, es donde se interpretan el folio y la cifra. El folio indica qué buscar y la cifra enseña a leerlo. Sólo entonces el jugador comprende que debe ir al estante sur. El estante es un mueble ordinario que acciona una hoja encajada en el muro. La operación exacta del mecanismo se definirá junto con el contenido de la cifra. Al liberarse queda detrás la escalera secreta, que baja por una caja sellada hasta la Cámara de Seshat. El retorno usa la misma escalera y el pestillo interior.

**Qué impide llegar en M2:**

- No se tienen el folio ni la cifra de P6, de modo que no puede interpretarse la indicación.
- El estante está anclado, sin tirador, cerradura exterior ni interacción de avance. Puede examinarse como un estante corriente; la descripción será neutra.
- La caja de la escalera secreta no tiene hueco ni puerta en planta baja ni en la primera altura. Aunque alguien explore el Observatorio durante M2, no hay camino al sótano. El plano de uso no dibuja sótano.

La **Sala Secreta actual** queda fuera de esta Torre. El Archivo reservado ocupa su función de destino de M2; la Cámara de Seshat es un espacio nuevo y distinto.

## 5. Dos planos discrepantes

Se aprueba el uso de dos planos, como omisión y no como engaño:

| Plano | Qué muestra | Disponibilidad |
|---|---|---|
| **Plano de uso**, el del Vestíbulo | Tres niveles sobre rasante, el Archivo en planta baja, el Aula y el Observatorio. Bajo el muro sur del Observatorio dibuja macizo continuo. Todo lo que dice es cierto. | M2 |
| **Plano de fábrica antiguo** | El mismo contorno y la misma escalera mayor, pero añade un tramo que baja desde el extremo sur de la segunda altura hasta una estancia abovedada bajo el nivel −1. | Documento posterior; no está disponible en M2 |

La diferencia se descubre encarando ambos planos por sus referencias comunes: el contorno de 18 × 18, la caja de la escalera al este y el muro sur. El segundo prolonga la escalera justo donde el primero cierra en macizo. La comprobación física es una junta antigua o un espesor inesperado en el pie del estante sur. Ver la junta no abre nada; el folio y la cifra convierten la sospecha en operación. La procedencia concreta del segundo plano queda por fijar fuera de A.6.1.

**Cómo recupera el jugador el texto que el Prior guarda bajo llave: abierto.** No se presupone que conserve el folio material en la mano. La planta sólo fija dónde se interpreta cuando el jugador disponga de ese contenido. La cuestión debe resolverse antes de llevar M6 al juego y no puede cerrarse por decoración.

## 6. Orientación y dirección visual

Se aplica el [estándar visual híbrido](ESTANDAR_VISUAL.md) y se toman como referencia de tono la lámina [Concepto 01](referencias/concepto-01-otono-castellano.png) y el [Scriptorium aprobado](<../referencias/Scriptorium C3 - sala/tercia.png>). El concepto orienta atmósfera, no medidas.

- **Planta baja:** sillería gruesa, techo bajo y vanos estrechos. La lámpara del atril del plano es el acento cálido local. La escalera se lee por su silueta y su primer capitel, no por un foco teatral. Desde la entrada se ven el plano, el arco bajo del Archivo y la subida. El mayor contraste de M2 está aquí y en el atril del sur.
- **Primera altura:** más luz, mesas de madera clara y ventanales geminados al norte y al este. Desde el rellano se reconocen las mesas y las lancetas; la bajada queda a la vista. Es el desvío, no una trampa.
- **Segunda altura:** el óculo y la Mesa de las horas dan la identidad; las cerchas de castaño y la luz fría exterior completan la silueta. Desde el rellano se ve el óculo, no el estante sur. Éste queda en penumbra tranquila, sin destello, símbolo de Seshat ni junta llamativa. La entrada secreta no domina la vista de M2.
- **Sótano:** bóveda baja, piedra húmeda sólo en el zócalo y soportes elevados; el contraste propio de M6 puede concentrarse allí. Sin ventanas exteriores.

El **medallón solar tallado** en el arranque de la escalera mayor se repite como referencia desde ambos sentidos, con distinto remate de capitel por altura. Es un motivo arquitectónico común, no una marca inequívoca de la Cámara ni un objeto con destello.

Para producir: superficies procedurales en coordenadas del mundo con los materiales de C3 para sillería, juntas, cal y desgaste de umbrales; piezas originales dibujadas por capas para barandilla y capiteles, atril del plano, estantes y atriles del Archivo, óculo, Mesa de las horas y estante sur. Se reutilizarán los materiales de [C3Materials.ts](../src/game/C3Materials.ts) y los atlas aprobados de [muebles](../assets/muebles-c3.png) y [arquería](../assets/arqueria-c3.png). Las ventanas de lectura irán al norte y al este, con exterior comprobado. La luz decorativa no alterará horarios, sigilo ni detección.

## 7. Decisiones aprobadas

1. Cuatro niveles: planta baja, primera y segunda alturas de 18 × 18 exteriores, y sótano de 16 × 16.
2. Archivo reservado en planta baja, tras el arco bajo; atril del plano en el Vestíbulo; M2 sólo recorre la planta baja.
3. Observatorio austero en la segunda altura; en la Mesa de las horas se interpretan el folio y la cifra.
4. Dos planos: el de uso en M2 y el de fábrica antiguo, posterior, con el tramo omitido.
5. Entrada de M6 por el estante sur del Observatorio; mecanismo anclado; escalera secreta sellada hasta la Cámara; pestillo de retorno interior.

No se aprobaron en este hito el texto exacto de la cifra, la procedencia del segundo plano, el identificador concreto de la llave del Archivo ni la forma de recuperar el texto bajo llave.

## 8. Verificación y límites

- **Seguimiento en papel de M2:** Scriptorium → Galería de enlace → Vestíbulo → Archivo reservado → atril del sur; vuelta por el mismo camino hasta el Scriptorium y luego al Prior. Todos los tramos existen sin el Observatorio, el estante sur, la escalera secreta ni la Cámara.
- **Seguimiento en papel de M6:** Scriptorium → Galería de enlace → Vestíbulo → rellano de la 1.ª → rellano de la 2.ª → Observatorio → Mesa de las horas → estante sur → escalera secreta → Cámara de Seshat. Con el estante sellado no hay otra arista hacia el sótano ni huecos intermedios.
- **Separación:** Archivo reservado y Cámara son espacios distintos; la actual Sala Secreta no pertenece a esta Torre. El plano de M2 no contiene el sótano ni ninguna etiqueta que nombre la Cámara.
- **Comprobado además:** estado actual en C3, lectura de la documentación pertinente y observación de las imágenes de referencia.
- **Límites:** prueba de papel sobre el anteproyecto. No hubo cambios de código, datos de juego ni pruebas en navegador. No están comprobados todavía colisiones, recorrido de Álvar, seguimiento de monjes, carga de partidas, duración real ni acabado artístico. No hay aprobación de arte correspondiente a A.6.5.
