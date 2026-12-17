const SVG = `
<svg class="plan-uso-svg" viewBox="0 0 700 338" role="img"
  aria-label="Plano de uso de la Torre de la Biblioteca: tres alturas sobre rasante, con el Archivo reservado en planta baja y macizo continuo bajo el muro sur del Observatorio">
  <rect x="14" y="12" width="296" height="314" rx="5" fill="#d9c594" stroke="#705337" stroke-width="2"/>
  <text x="30" y="34" class="pu-ink pu-strong" font-size="12">PLANTA BAJA · 18 × 18</text>
  <text x="294" y="34" class="pu-ink" font-size="11" text-anchor="end">N ↑</text>

  <!-- Planta de la Torre · planta baja -->
  <rect x="40" y="58" width="216" height="216" fill="#c9b182" stroke="#4b3a31" stroke-width="2"/>
  <rect x="52" y="70" width="96" height="192" fill="#cfb886" stroke="#806647" stroke-width="1"/>
  <rect x="148" y="70" width="12" height="192" fill="#c5aa77" stroke="none"/>
  <rect x="160" y="58" width="84" height="96" fill="#e4bd70" fill-opacity=".66" stroke="#923d2d" stroke-width="2"/>
  <rect x="160" y="178" width="84" height="84" fill="#b49a74" stroke="#6f583f" stroke-width="1.5"/>
  <path d="M184 194h36M184 204h36M184 214h36M184 224h36M184 234h36M184 244h36" stroke="#806b51" stroke-width="1" opacity=".8"/>
  <path d="M194 188l16 0M194 192l16 0" stroke="#704936" stroke-width="1.3"/>

  <!-- Pasillo central de la planta y recorrido de uso -->
  <rect x="175" y="85" width="24" height="78" fill="#8e5a3f" opacity=".2"/>
  <rect x="175" y="163" width="14" height="12" fill="#e4bd70" opacity=".66"/>
  <path d="M27 166H56M56 166V152H84V166H148V118H206V154L201 160" fill="none" stroke="#923d2d" stroke-width="2.2" stroke-dasharray="5 4"/>
  <path d="M195 156l6 4 6-4" fill="none" stroke="#923d2d" stroke-width="2"/>

  <!-- Atril del plano -->
  <rect x="76" y="153" width="8" height="8" rx="1" fill="#5c3827" stroke="#2f211a"/>
  <circle cx="80" cy="166" r="8" fill="#923d2d" stroke="#f5e6bb" stroke-width="1.5"/>
  <text x="80" y="170" font-size="10" font-weight="700" text-anchor="middle" fill="#fff5dd">1</text>

  <!-- Arco bajo del Archivo -->
  <rect x="156" y="112" width="8" height="13" rx="1" fill="#6d452f" stroke="#2f211a"/>
  <circle cx="164" cy="118" r="8" fill="#923d2d" stroke="#f5e6bb" stroke-width="1.5"/>
  <text x="164" y="122" font-size="10" font-weight="700" text-anchor="middle" fill="#fff5dd">2</text>

  <!-- Atril del sur -->
  <rect x="197" y="154" width="8" height="8" rx="1" fill="#3a2424" stroke="#1e151c"/>
  <path d="M200 156v4" stroke="#d6a34f" stroke-width="1"/>
  <circle cx="201" cy="170" r="8" fill="#923d2d" stroke="#f5e6bb" stroke-width="1.5"/>
  <text x="201" y="174" font-size="10" font-weight="700" text-anchor="middle" fill="#fff5dd">3</text>

  <text x="101" y="133" class="pu-ink" font-size="11" text-anchor="middle" font-weight="700">VESTÍBULO</text>
  <text x="101" y="147" class="pu-ink" font-size="9" text-anchor="middle">8 × 16</text>
  <text x="101" y="230" class="pu-ink" font-size="9" text-anchor="middle">atril del plano →</text>
  <text x="204" y="92" class="pu-ink" font-size="10" text-anchor="middle" font-weight="700">ARCHIVO</text>
  <text x="204" y="105" class="pu-ink" font-size="10" text-anchor="middle" font-weight="700">RESERVADO</text>
  <text x="204" y="112" class="pu-ink" font-size="8.5" text-anchor="middle">7 × 8</text>
  <text x="204" y="224" class="pu-ink" font-size="9.5" text-anchor="middle" font-weight="700">ESCALERA MAYOR</text>
  <text x="204" y="239" class="pu-ink" font-size="8.5" text-anchor="middle">sube al Aula</text>
  <text x="204" y="251" class="pu-ink" font-size="8.5" text-anchor="middle">de lectura</text>
  <path d="M235 213l-6-6m6 0l-6 6" transform="translate(10 0)" stroke="#6c4a32" stroke-width="1.4"/>

  <text x="30" y="290" class="pu-ink" font-size="9.5">1 · Atril del plano, recién pasado el umbral oeste</text>
  <text x="30" y="304" class="pu-ink" font-size="9.5">2 · Arco bajo a la izquierda de la escalera mayor</text>
  <text x="30" y="318" class="pu-ink" font-size="9.5">3 · Atril del sur, al fondo del pasillo central</text>

  <!-- Corte vertical esquemático: tres alturas sobre rasante -->
  <rect x="327" y="12" width="359" height="314" rx="5" fill="#1b252e" stroke="#8f714b" stroke-width="2"/>
  <text x="342" y="34" class="pu-gold pu-strong" font-size="11">CORTE ESQUEMÁTICO · TRES ALTURAS SOBRE RASANTE</text>
  <rect x="349" y="54" width="238" height="54" fill="#293236" stroke="#bf9d67" stroke-width="1.5"/>
  <text x="360" y="76" class="pu-gold" font-size="12" font-weight="700">2.ª · OBSERVATORIO</text>
  <text x="360" y="94" class="pu-pale" font-size="9.5">óculo · Mesa de las horas · muro sur al este</text>

  <rect x="349" y="131" width="238" height="54" fill="#293236" stroke="#bf9d67" stroke-width="1.5"/>
  <text x="360" y="153" class="pu-gold" font-size="12" font-weight="700">1.ª · AULA DE LECTURA</text>
  <text x="360" y="171" class="pu-pale" font-size="9.5">lancetas · mesas de castaño</text>

  <rect x="349" y="208" width="238" height="66" fill="#293236" stroke="#bf9d67" stroke-width="1.5"/>
  <text x="360" y="229" class="pu-gold" font-size="11" font-weight="700">PB · VESTÍBULO → ARCHIVO RESERVADO</text>
  <text x="360" y="247" class="pu-pale" font-size="9.5">entrada oeste · atril del plano · arco bajo</text>
  <text x="360" y="263" class="pu-pale" font-size="9.5">pasillo central · atril del sur</text>

  <!-- Escalera mayor pública -->
  <path d="M558 266v-9h8v-9h8v-9h8v-9h8v-9h8v-9h8v-9h8V70" fill="none" stroke="#e4c485" stroke-width="2" stroke-linejoin="miter"/>
  <text x="482" y="199" class="pu-pale" font-size="9" text-anchor="end">escalera</text>
  <text x="482" y="210" class="pu-pale" font-size="9" text-anchor="end">mayor</text>

  <!-- Macizo continuo bajo el muro sur del Observatorio -->
  <rect x="587" y="108" width="41" height="180" fill="#665542" stroke="#d0aa72" stroke-width="1.5"/>
  <path d="M587 120l41 20M587 144l41 20M587 168l41 20M587 192l41 20M587 216l41 20M587 240l41 20M587 264l41 20"
    stroke="#9c8463" stroke-width="2" opacity=".8"/>
  <path d="M587 126l41-20M587 150l41-20M587 174l41-20M587 198l41-20M587 222l41-20M587 246l41-20M587 270l41-20"
    stroke="#463b31" stroke-width="1" opacity=".7"/>
  <text x="607" y="199" transform="rotate(-90 607 199)" text-anchor="middle" class="pu-gold" font-size="10.5" font-weight="700" letter-spacing=".7">MACIZO CONTINUO</text>
  <rect x="349" y="274" width="281" height="2" fill="#b69969"/>
  <text x="349" y="292" class="pu-pale" font-size="9">rasante · planta baja</text>
  <text x="638" y="70" class="pu-pale" font-size="9" text-anchor="end">muro sur ↘</text>
  <path d="M589 114l-18 20" stroke="#d0aa72" stroke-width="1.2"/>
  <path d="M563 136l8-3 5-5" stroke="#d0aa72" stroke-width="1.4" fill="none"/>
  <text x="342" y="313" class="pu-pale" font-size="9.2">El macizo baja continuo desde el muro sur del Observatorio hasta la rasante.</text>
</svg>`;

export function createPlanUso(): HTMLElement {
  const figure = document.createElement('figure');
  figure.className = 'plan-uso';
  figure.dataset.plano = 'torre-planta-baja';
  figure.innerHTML = `
    <div class="plan-uso-kicker"><span>TORRE DE LA BIBLIOTECA · PLANO DE USO</span><span>TRES ALTURAS SOBRE RASANTE</span></div>
    <div class="plan-uso-figure">${SVG}</div>
    <figcaption class="plan-uso-caption">
      <span class="plan-uso-seal" aria-hidden="true">✠</span>
      <strong>Archivo reservado: planta baja, arco bajo a la izquierda de la escalera mayor. Tratado: atril del sur</strong>
    </figcaption>
    <div class="plan-uso-facts">
      <p><b>Planta baja.</b> Vestíbulo con el atril del plano y el Archivo reservado (7 × 8) al nordeste, tras el arco bajo. La escalera mayor sube al Aula.</p>
      <p><b>Alturas.</b> 1.ª, Aula de lectura. 2.ª, Observatorio. Bajo su muro sur, un macizo continuo baja hasta la rasante.</p>
    </div>`;
  return figure;
}
