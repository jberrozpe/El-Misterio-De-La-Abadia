# El misterio de la abadía

Prototipo web de investigación ambientado en una abadía castellana en 1310. El estado de los hitos, las decisiones aprobadas y sus pruebas están en [el plan de desarrollo](docs/PLAN_DESARROLLO.md). Lee también [las instrucciones de trabajo](AGENTS.MD) al retomar el proyecto.

## Continuar en otro ordenador

1. Instala Git, Node.js LTS (con npm) y Google Chrome. En GitHub Desktop, clona `jberrozpe/El-Misterio-De-La-Abadia` y abre la carpeta del proyecto.
2. Desde una terminal en esa carpeta, ejecuta `npm ci` y después `npm run dev`. Abre la dirección local que indique Vite en el navegador.
3. Para comprobar los cambios, ejecuta `npm test` y `npm run build`. Las pruebas de navegador se ejecutan con `npm run test:browser`; usan Chrome instalado o la ruta indicada en la variable `ABBEY_BROWSER_PATH`.
4. Revisa en el plan el alcance y la prueba de cierre del siguiente hito antes de implementarlo. A fecha de este corte, A.5.4 y A.5.5.1 están aprobados; A.5.5 sigue pendiente para las demás estancias. Elige la siguiente estancia con el usuario.

El panel de pruebas se abre con F1 o con su botón. Las partidas se guardan en el navegador de cada ordenador y origen: clonar el repositorio no las traslada automáticamente. El menú ofrece el mapa original para recuperar sus partidas; C3 usa ranuras separadas.

## Referencias conservadas

- [Dirección artística y lámina aprobada](docs/DIRECCION_ARTISTICA.md).
- [Prototipo C3 revisado](referencias/A.5.3.3.c%20-%20C3%20revisada/Probar.html), con informe, planos, capturas y mediciones.
- [Comparativas de la celda](referencias/Hito%20A.5.3.2%20-%20Refinamiento%20artistico/Comparativas.html).
- [Comparativas del claustro](referencias/Hito%20A.5.5.1%20-%20Claustro/Comparativas.html) y su [muestra](referencias/Hito%20A.5.5.1%20-%20Claustro/Probar.html).

El plan menciona otras capturas históricas en carpetas externas: no todas están incluidas en el repositorio. Las pruebas y recorridos documentados permiten reproducirlas.

El [sitio publicado](https://el-misterio-de-la-abadia-jb.spiffy-lime-2916.chatgpt.site) es una publicación separada: subir un commit a GitHub no lo actualiza automáticamente.
