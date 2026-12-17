# El misterio de la abadía

**Para retomar el proyecto** abre el [relevo del 17 de diciembre](docs/RELEVO.md) y el [atlas visual comentado](docs/ATLAS_CALIDAD.md). A.6.4 está aprobado y cerrado: M2 se resuelve en la planta baja de la Torre con el plano de uso, el Archivo reservado y el atril del sur. A.6.5 está aprobado y cerrado: la Torre tiene sus tres alturas sobre rasante (planta baja, Aula de lectura y Observatorio austero) y acabado visual híbrido en toda la Torre y la Galería de enlace. El siguiente hito es A.6.6: preparar el sótano y la Cámara de Seshat. La evidencia de A.6.5 está en [referencias/A.6.5/LEEME.md](referencias/A.6.5/LEEME.md).

Prototipo web de investigación ambientado en una abadía castellana en 1310. El estado de los hitos, las decisiones aprobadas y sus pruebas están en [el plan de desarrollo](docs/PLAN_DESARROLLO.md). Lee también [las instrucciones de trabajo](AGENTS.MD) al retomar el proyecto.

## Continuar en otro ordenador

1. Instala Git, Node.js LTS (con npm) y Google Chrome. En GitHub Desktop, clona `jberrozpe/El-Misterio-De-La-Abadia` y abre la carpeta del proyecto.
2. Desde una terminal en esa carpeta, ejecuta `npm ci` y después `npm run dev`. Abre la dirección local que indique Vite en el navegador.
3. Para comprobar los cambios, ejecuta `npm test` y `npm run build`. Las pruebas de navegador se ejecutan con `npm run test:browser`; usan Chrome instalado o la ruta indicada en la variable `ABBEY_BROWSER_PATH`. La verificación específica vigente de A.6.5 se ejecuta con `node tools/verificar-a65.mjs`; los verificadores de A.6.3 y A.6.4 quedan congelados como evidencia histórica.
4. Consulta el [atlas de acabados aprobados](docs/ATLAS_CALIDAD.md) para valorar una estancia.

El panel de pruebas se abre con F1 o con su botón. Las partidas se guardan en el navegador de cada ordenador y origen: clonar el repositorio no las traslada automáticamente. El menú ofrece el mapa original para recuperar sus partidas; C3 usa ranuras separadas.

## Referencias vigentes

- [Estándar visual híbrido](docs/ESTANDAR_VISUAL.md).
- [Siguiente prompt, modelos y esfuerzo por fase](docs/DIRECCION_DE_HITOS.md).

- [Dirección artística y lámina aprobada](docs/DIRECCION_ARTISTICA.md).

El plan menciona otras capturas históricas en carpetas externas: no todas están incluidas en el repositorio. Las pruebas y recorridos documentados permiten reproducirlas.

El [sitio publicado](https://el-misterio-de-la-abadia-jb.spiffy-lime-2916.chatgpt.site) es una publicación separada: subir un commit a GitHub no lo actualiza automáticamente.
