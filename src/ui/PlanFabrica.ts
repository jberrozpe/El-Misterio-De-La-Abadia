// A.6.7 · Segundo plano aprobado en A.6.1: plano de fábrica antiguo.
// Documento de prueba: se expone sólo con el estado de ensayo armado o desde
// F1. No es una pista, no se entrega en M2 y no modifica estado alguno.
const SVG = `
<svg class="plan-uso-svg plan-fabrica-svg" viewBox="0 0 700 338" role="img"
  aria-label="Plano de fábrica antiguo de la Torre de la Biblioteca: mismo contorno de 18 por 18, misma escalera mayor al este y mismo muro sur; añade el tramo que baja desde el extremo sur de la segunda altura hasta una estancia abovedada en el nivel menos uno">
  <rect x="14" y="12" width="296" height="314" rx="5" fill="#d2c393" stroke="#684d36" stroke-width="2"/>
  <text x="30" y="34" class="pu-ink pu-strong" font-size="12">PLANTA DE FÁBRICA · 18 × 18</text>
  <text x="294" y="34" class="pu-ink" font-size="11" text-anchor="end">N ↑</text>

  <!-- Mismo contorno, mismo Vestíbulo, mismo Archivo, misma escalera mayor al este -->
  <rect x="40" y="58" width="216" height="216" fill="#c4ad7e" stroke="#4b3a31" stroke-width="2"/>
  <rect x="52" y="70" width="96" height="192" fill="#cbb280" stroke="#806647" stroke-width="1"/>
  <rect x="148" y="70" width="12" height="192" fill="#bfa572" stroke="none"/>
  <rect x="160" y="58" width="84" height="96" fill="#dcb66c" fill-opacity=".62" stroke="#923d2d" stroke-width="2"/>
  <rect x="160" y="178" width="84" height="84" fill="#a99270" stroke="#6f583f" stroke-width="1.5"/>
  <path d="M184 194h36M184 204h36M184 214h36M184 224h36M184 234h36M184 244h36" stroke="#806b51" stroke-width="1" opacity=".8"/>
  <path d="M194 188l16 0M194 192l16 0" stroke="#704936" stroke-width="1.3"/>

  <!-- Muro sur común, ahora con el arranque marcado al extremo sur de la 2.ª altura -->
  <rect x="40" y="258" width="216" height="16" fill="#8e7655" stroke="#4b3a31" stroke-width="1.5"/>
  <path d="M44 264h208" stroke="#594530" stroke-width="1" stroke-dasharray="3 5" opacity=".8"/>
  <text x="99" y="133" class="pu-ink" font-size="11" text-anchor="middle" font-weight="700">VESTÍBULO</text>
  <text x="101" y="147" class="pu-ink" font-size="9" text-anchor="middle">8 × 16</text>
  <text x="204" y="88" class="pu-ink" font-size="10" text-anchor="middle" font-weight="700">ARCHIVO</text>
  <text x="204" y="101" class="pu-ink" font-size="10" text-anchor="middle" font-weight="700">RESERVADO</text>
  <text x="204" y="222" class="pu-ink" font-size="9.5" text-anchor="middle" font-weight="700">ESCALERA MAYOR</text>
  <text x="204" y="236" class="pu-ink" font-size="8.5" text-anchor="middle">al este · sube al Aula</text>
  <path d="M235 213l-6-6m6 0l-6 6" transform="translate(10 0)" stroke="#6c4a32" stroke-width="1.4"/>

  <!-- Boca del tramo omitido: extremo sur de la segunda altura, junto al muro sur -->
  <rect x="78" y="248" width="14" height="10" rx="1" fill="#3a2a22" stroke="#20150f"/>
  <path d="M81 250h8M81 253h8" stroke="#d3b780" stroke-width="1"/>
  <circle cx="104" cy="266" r="9" fill="#923d2d" stroke="#f5e6bb" stroke-width="1.5"/>
  <text x="104" y="270" font-size="10" font-weight="700" text-anchor="middle" fill="#fff5dd">4</text>
  <text x="30" y="292" class="pu-ink" font-size="9.5">4 · Boca del tramo de fábrica, al extremo sur de la 2.ª altura</text>
  <text x="30" y="306" class="pu-ink" font-size="9.5">Bajo el muro sur, el plano de uso dibuja macizo continuo;</text>
  <text x="30" y="319" class="pu-ink" font-size="9.5">aquí ese macizo es caja de escalera hasta el nivel −1.</text>

  <!-- Corte de fábrica: lo mismo que el uso, más el tramo y la estancia abovedada -->
  <rect x="327" y="12" width="359" height="318" rx="5" fill="#1b252e" stroke="#8f714b" stroke-width="2"/>
  <text x="342" y="32" class="pu-gold pu-strong" font-size="10.2">CORTE DE FÁBRICA · TRES ALTURAS Y NIVEL −1</text>
  <text x="622" y="45" class="pu-pale" font-size="8" text-anchor="end">muro sur ↘</text>

  <rect x="349" y="52" width="270" height="40" fill="#293236" stroke="#bf9d67" stroke-width="1.5"/>
  <text x="358" y="68" class="pu-gold" font-size="10.5" font-weight="700">2.ª · OBSERVATORIO</text>
  <text x="358" y="83" class="pu-pale" font-size="8.5">óculo · Mesa de las horas</text>

  <rect x="349" y="108" width="270" height="40" fill="#293236" stroke="#bf9d67" stroke-width="1.5"/>
  <text x="358" y="124" class="pu-gold" font-size="10.5" font-weight="700">1.ª · AULA DE LECTURA</text>
  <text x="358" y="139" class="pu-pale" font-size="8.5">lancetas · mesas de castaño</text>

  <rect x="349" y="164" width="270" height="52" fill="#293236" stroke="#bf9d67" stroke-width="1.5"/>
  <text x="358" y="181" class="pu-gold" font-size="10" font-weight="700">PB · VESTÍBULO → ARCHIVO</text>
  <text x="358" y="195" class="pu-pale" font-size="8.5">atril del plano · arco bajo</text>
  <text x="358" y="207" class="pu-pale" font-size="8.5">calles de consulta · atril del sur</text>

  <!-- Caja y tramo omitidos: bajan desde el extremo sur de la 2.ª altura por donde el uso pinta macizo -->
  <rect x="532" y="93" width="36" height="172" fill="#111920" stroke="#b59461" stroke-width="1.1" stroke-dasharray="4 3"/>
  <path d="M540 96l6 4-6 4l6 4-6 4l6 4-6 4l6 4-6 4l6 4-6 4l6 4-6 4l6 4-6 4l6 4-6 4l6 4-6 4l6 4-6 4l6 4-6 4l6 4-6 4l6 4-6 4l6 4-6 4l6 4-6 4l6 4-6 4l6 4-6 4l6 4-6 4l6 4-6 4l6 4-6 4" fill="none" stroke="#e4c485" stroke-width="1.7" opacity=".95"/>
  <path d="M560 102h3M560 118h3M560 134h3M560 150h3M560 166h3M560 182h3M560 198h3M560 214h3M560 230h3" stroke="#bf9d67" stroke-width="1.5" opacity=".85"/>
  <path d="M550 248v15m-4-5l4 6 4-6" fill="none" stroke="#e4c485" stroke-width="1.8"/>

  <!-- Estancia abovedada en el nivel −1 -->
  <rect x="349" y="258" width="270" height="50" fill="#15212a" stroke="#8f714b" stroke-width="1.5"/>
  <path d="M356 274q15-20 30 0q15-20 30 0q15-20 30 0q15-20 30 0q15-20 30 0q15-20 30 0q15-20 30 0q15-20 30 0" fill="none" stroke="#596d70" stroke-width="1.3"/>
  <text x="358" y="292" class="pu-gold" font-size="9.8" font-weight="700">ESTANCIA ABOVEDADA · NIVEL −1</text>
  <text x="358" y="304" class="pu-pale" font-size="8.3">16 × 16 exteriores · bóveda baja · sin ventanas</text>
  <text x="342" y="321" class="pu-pale" font-size="8.2">Trazo discontinuo: tramo de fábrica omitido en el plano de uso, bajo el muro sur.</text>
  <text x="342" y="331" class="pu-pale" font-size="8.2">Referencias comunes: contorno 18 × 18 · escalera mayor al este · muro sur.</text>
</svg>`;

export function createPlanFabrica(): HTMLElement {
  const figure = document.createElement('figure');
  figure.className = 'plan-uso plan-fabrica';
  figure.dataset.plano = 'torre-fabrica-antigua-ensayo';
  figure.innerHTML = `
    <div class="plan-uso-kicker"><span>TORRE DE LA BIBLIOTECA · PLANO DE FÁBRICA ANTIGUO</span><span>DOCUMENTO DE ENSAYO · A.6.7</span></div>
    <div class="plan-uso-figure">${SVG}</div>
    <figcaption class="plan-uso-caption">
      <span class="plan-uso-seal" aria-hidden="true">✠</span>
      <strong>Mismo contorno de 18 × 18, misma escalera mayor al este y mismo muro sur. Añade el tramo omitido y la estancia abovedada del nivel −1.</strong>
    </figcaption>
    <div class="plan-uso-facts">
      <p><b>Comparación.</b> El plano de uso dibuja macizo continuo bajo el muro sur del Observatorio. Este prolonga la escalera desde el extremo sur de la 2.ª altura hasta una estancia abovedada en el nivel −1.</p>
      <p><b>Solo ensayo.</b> Documento de prueba: no está en el mundo, no se obtiene en M2, no es una pista y mirarlo no abre el acceso ni cambia estado. Su procedencia y forma de obtención quedan abiertas para D.</p>
    </div>`;
  return figure;
}
