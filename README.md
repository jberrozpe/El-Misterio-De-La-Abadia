# El misterio de la abadía

Prototipo web de investigación ambientado en una abadía castellana en 1310. El estado de los hitos, las decisiones aprobadas y sus pruebas están en [el plan de desarrollo](docs/PLAN_DESARROLLO.md). Lee también [las instrucciones de trabajo](AGENTS.MD) al retomar el proyecto.

## Continuar en otro ordenador

1. Instala Git, Node.js LTS (con npm) y Google Chrome. En GitHub Desktop, clona `jberrozpe/El-Misterio-De-La-Abadia` y abre la carpeta del proyecto.
2. Desde una terminal en esa carpeta, ejecuta `npm ci` y después `npm run dev`. Abre la dirección local que indique Vite en el navegador.
3. Para comprobar los cambios, ejecuta `npm test` y `npm run build`. Las pruebas de navegador se ejecutan con `npm run test:browser`; usan Chrome instalado o la ruta indicada en la variable `ABBEY_BROWSER_PATH`.
4. A.5.4, A.5.5.1 y la [iglesia de C3 · A.5.5.2](referencias/Hito%20A.5.5.2%20-%20Iglesia/tercera/Revision.html) están aprobados. También está aprobado el [scriptorium · A.5.5.3](referencias/Scriptorium%20C3%20-%20sala/Revision.html). El [acabado B del refectorio](referencias/Refectorio%20C3%20-%20acabado%20B/Revision.html) está integrado en C3 · A.5.5.4. [Comparativa en Chrome](referencias/Refectorio%20C3%20-%20integrado/Revision.html). La [sexta muestra de cocina · A.5.5.5](referencias/cocina-c3/index.html) está aprobada. En A.5.6 se han terminado el [jardín y el huerto](referencias/acceso-a56/conjunto/Revision.html). El [cementerio](referencias/cementerio-a56/conjunto/Revision.html) está aprobado. Siguen los caminos y el paisaje exterior.

El panel de pruebas se abre con F1 o con su botón. Las partidas se guardan en el navegador de cada ordenador y origen: clonar el repositorio no las traslada automáticamente. El menú ofrece el mapa original para recuperar sus partidas; C3 usa ranuras separadas.

## Referencias conservadas

- [Estándar visual híbrido](docs/ESTANDAR_VISUAL.md) y [mesa de referencias](docs/REFERENCIAS_VISUALES.html).
- [Siguiente prompt, modelos y esfuerzo por fase](docs/DIRECCION_DE_HITOS.md).

- [Dirección artística y lámina aprobada](docs/DIRECCION_ARTISTICA.md).
- [Prototipo C3 revisado](referencias/A.5.3.3.c%20-%20C3%20revisada/Probar.html), con informe, planos, capturas y mediciones.
- [Comparativas de la celda](referencias/Hito%20A.5.3.2%20-%20Refinamiento%20artistico/Comparativas.html).
- [Comparativas del claustro](referencias/Hito%20A.5.5.1%20-%20Claustro/Comparativas.html) y su [muestra](referencias/Hito%20A.5.5.1%20-%20Claustro/Probar.html).

El plan menciona otras capturas históricas en carpetas externas: no todas están incluidas en el repositorio. Las pruebas y recorridos documentados permiten reproducirlas.

El [sitio publicado](https://el-misterio-de-la-abadia-jb.spiffy-lime-2916.chatgpt.site) es una publicación separada: subir un commit a GitHub no lo actualiza automáticamente.
