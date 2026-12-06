export interface PortraitStyle {
  bgTop: string;
  bgBottom: string;
  robe: string;
  robeShade: string;
  scapular: string;
  skin: string;
  skinShade: string;
  hair: string;
  beard?: string;
  browStyle: 'calm' | 'stern' | 'kind' | 'young';
  hat?: 'straw' | 'cook' | 'hood';
  cross?: boolean;
  glasses?: boolean;
  prop?: 'keys' | 'vial' | 'quill' | 'brush' | 'ladle' | 'leaf';
}

const PORTRAIT_STYLES: Record<string, PortraitStyle> = {
  prior: {
    bgTop: '#241b24',
    bgBottom: '#3b242c',
    robe: '#24232a',
    robeShade: '#131218',
    scapular: '#8f2933',
    skin: '#e8c19d',
    skinShade: '#c49670',
    hair: '#e0dad0',
    beard: '#e8e2d8',
    browStyle: 'calm',
    cross: true
  },
  bibliotecario: {
    bgTop: '#1d1824',
    bgBottom: '#38222d',
    robe: '#5d2b38',
    robeShade: '#381620',
    scapular: '#a68247',
    skin: '#e0b794',
    skinShade: '#b88b67',
    hair: '#524b45',
    beard: '#635b54',
    browStyle: 'stern',
    glasses: true
  },
  celador: {
    bgTop: '#1a2029',
    bgBottom: '#2b323d',
    robe: '#3e4652',
    robeShade: '#252b34',
    scapular: '#8f3030',
    skin: '#dfb591',
    skinShade: '#b58763',
    hair: '#362e29',
    beard: '#362e29',
    browStyle: 'stern',
    prop: 'keys'
  },
  boticario: {
    bgTop: '#18241e',
    bgBottom: '#263b2d',
    robe: '#365740',
    robeShade: '#223828',
    scapular: '#c7b895',
    skin: '#e8c29e',
    skinShade: '#bf926b',
    hair: '#6e5a48',
    beard: '#7a6552',
    browStyle: 'kind',
    prop: 'vial'
  },
  copista: {
    bgTop: '#241d17',
    bgBottom: '#3d2f22',
    robe: '#8c6644',
    robeShade: '#5e4228',
    scapular: '#d4c29e',
    skin: '#ecc5a0',
    skinShade: '#c79a74',
    hair: '#4f3520',
    browStyle: 'calm',
    prop: 'quill'
  },
  iluminador: {
    bgTop: '#182030',
    bgBottom: '#263652',
    robe: '#344c70',
    robeShade: '#20314a',
    scapular: '#dcd0b6',
    skin: '#ecc5a0',
    skinShade: '#c49872',
    hair: '#825228',
    browStyle: 'calm',
    prop: 'brush'
  },
  jardinero: {
    bgTop: '#1a2417',
    bgBottom: '#2e3d24',
    robe: '#4d6135',
    robeShade: '#334222',
    scapular: '#7a5f3b',
    skin: '#e0b68e',
    skinShade: '#b88b63',
    hair: '#5c4128',
    beard: '#5c4128',
    browStyle: 'kind',
    hat: 'hood',
    prop: 'leaf'
  },
  hortelano: {
    bgTop: '#262016',
    bgBottom: '#423522',
    robe: '#7d5a3b',
    robeShade: '#543b25',
    scapular: '#b59a6e',
    skin: '#dfa97c',
    skinShade: '#b37d52',
    hair: '#4a3420',
    beard: '#4a3420',
    browStyle: 'kind',
    hat: 'straw'
  },
  cocinero: {
    bgTop: '#261b16',
    bgBottom: '#472a1c',
    robe: '#47413c',
    robeShade: '#2c2824',
    scapular: '#f2ece0',
    skin: '#ecc29b',
    skinShade: '#c7966d',
    hair: '#543d2a',
    browStyle: 'kind',
    hat: 'cook',
    prop: 'ladle'
  },
  mozo: {
    bgTop: '#241c16',
    bgBottom: '#3d2c1e',
    robe: '#5c402b',
    robeShade: '#3b281a',
    scapular: '#8c6943',
    skin: '#dfa97e',
    skinShade: '#b37e56',
    hair: '#3d2817',
    browStyle: 'stern'
  },
  monaguillo: {
    bgTop: '#26181c',
    bgBottom: '#422229',
    robe: '#782a32',
    robeShade: '#4f191f',
    scapular: '#f2ece0',
    skin: '#f2cda9',
    skinShade: '#cfa37c',
    hair: '#7d542b',
    browStyle: 'young'
  },
  organista: {
    bgTop: '#1d1c29',
    bgBottom: '#2f2b42',
    robe: '#2d293b',
    robeShade: '#1c1926',
    scapular: '#463f59',
    skin: '#ebd0b3',
    skinShade: '#c2a280',
    hair: '#9c968b',
    beard: '#8c867c',
    browStyle: 'calm'
  },
  novicio_coro_1: {
    bgTop: '#1d242b',
    bgBottom: '#2d3945',
    robe: '#4a4339',
    robeShade: '#302b24',
    scapular: '#e8e0cf',
    skin: '#f0ccaa',
    skinShade: '#cca27c',
    hair: '#6b4726',
    browStyle: 'young'
  },
  novicio_coro_2: {
    bgTop: '#1e2624',
    bgBottom: '#2e3d38',
    robe: '#4a4339',
    robeShade: '#302b24',
    scapular: '#e8e0cf',
    skin: '#e8c29e',
    skinShade: '#c29873',
    hair: '#3d2817',
    browStyle: 'young'
  }
};

/**
 * Dibuja un retrato expresivo en pixel art (32x32) inspirado en La Abadía del Crimen Extensum.
 */
export function renderMonkPortrait(canvas: HTMLCanvasElement, monkId: string): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;

  const p = PORTRAIT_STYLES[monkId] ?? PORTRAIT_STYLES.copista;
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Fondo gótico degradado con arco sutil
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, p.bgTop);
  grad.addColorStop(1, p.bgBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Arco de piedra muy sutil al fondo
  ctx.strokeStyle = 'rgba(220, 194, 138, 0.16)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(16, 15, 13, Math.PI, 0);
  ctx.stroke();

  // Hombros, cogulla en V y hábito con iluminación cálida desde la izquierda (y=22..32)
  ctx.fillStyle = '#14100d';
  ctx.fillRect(4, 22, 24, 10);
  ctx.fillRect(6, 20, 20, 3);

  ctx.fillStyle = p.robe;
  ctx.fillRect(5, 23, 22, 9);
  ctx.fillRect(7, 21, 18, 3);

  // Luz cálida en el hombro izquierdo y sombra profunda en el derecho
  ctx.fillStyle = 'rgba(255, 238, 204, 0.16)';
  ctx.fillRect(6, 22, 4, 10);
  ctx.fillStyle = p.robeShade;
  ctx.fillRect(19, 22, 8, 10);

  // Escapulario / estola / delantal con pliegue central
  ctx.fillStyle = p.scapular;
  ctx.fillRect(12, 22, 8, 10);
  ctx.fillStyle = 'rgba(0,0,0,0.20)';
  ctx.fillRect(18, 22, 2, 10);
  // Cuello de cogulla en V bajo la barbilla
  ctx.fillStyle = p.robeShade;
  ctx.fillRect(10, 21, 12, 2);
  ctx.fillRect(12, 23, 8, 1);

  // Cruz pectoral dorada del Prior
  if (p.cross) {
    ctx.fillStyle = '#f5d478';
    ctx.fillRect(15, 24, 2, 6);
    ctx.fillRect(13, 26, 6, 1);
    ctx.fillStyle = '#fff3bf';
    ctx.fillRect(15, 24, 1, 5);
  }

  // Cuello
  ctx.fillStyle = p.skinShade;
  ctx.fillRect(13, 19, 6, 4);

  // Contorno redondeado de la cabeza
  ctx.fillStyle = '#14100d';
  ctx.fillRect(9, 5, 14, 15);
  ctx.fillRect(10, 4, 12, 17);
  ctx.fillRect(8, 9, 16, 7);

  // Orejas
  ctx.fillStyle = p.skinShade;
  ctx.fillRect(8, 12, 2, 3);
  ctx.fillRect(22, 12, 2, 3);

  // Rostro con volumen e iluminación lateral cálida de vela (luz en frente y pómulo izquierdo)
  ctx.fillStyle = p.skin;
  ctx.fillRect(10, 8, 12, 11);
  ctx.fillStyle = 'rgba(255, 244, 224, 0.28)';
  ctx.fillRect(10, 8, 4, 3);
  ctx.fillRect(10, 13, 3, 3);
  ctx.fillStyle = p.skinShade;
  ctx.fillRect(18, 9, 4, 10);
  ctx.fillRect(11, 18, 10, 2);
  // Sombra de cuencas oculares y arrugas sutiles en personajes mayores
  ctx.fillStyle = 'rgba(42, 28, 18, 0.18)';
  ctx.fillRect(11, 11, 4, 1);
  ctx.fillRect(17, 11, 4, 1);
  if (monkId === 'prior' || monkId === 'bibliotecario' || monkId === 'organista') {
    ctx.fillRect(12, 9, 8, 1);
  }

  // Tocado o tonsura benedictina
  if (p.hat === 'straw') {
    // Sombrero de paja de ala ancha
    ctx.fillStyle = '#473216';
    ctx.fillRect(4, 8, 24, 2);
    ctx.fillStyle = '#d4b063';
    ctx.fillRect(5, 7, 22, 2);
    ctx.fillRect(9, 3, 14, 4);
    ctx.fillStyle = '#7d4b24';
    ctx.fillRect(9, 6, 14, 1);
  } else if (p.hat === 'cook') {
    // Gorro blanco de cocinero
    ctx.fillStyle = '#f5efe2';
    ctx.fillRect(9, 2, 14, 6);
    ctx.fillRect(10, 1, 12, 2);
    ctx.fillStyle = '#d4cab6';
    ctx.fillRect(9, 7, 14, 1);
  } else if (p.hat === 'hood') {
    // Capucha puesta
    ctx.fillStyle = p.robe;
    ctx.fillRect(8, 4, 16, 6);
    ctx.fillRect(8, 6, 3, 15);
    ctx.fillRect(21, 6, 3, 15);
    ctx.fillStyle = p.robeShade;
    ctx.fillRect(21, 6, 3, 15);
  } else if (monkId === 'mozo') {
    // Pelo completo secular para el Mozo de cuadras (sin tonsura monástica)
    ctx.fillStyle = p.hair;
    ctx.fillRect(10, 5, 12, 5);
    ctx.fillRect(9, 7, 2, 6);
    ctx.fillRect(21, 7, 2, 6);
    ctx.fillStyle = 'rgba(255, 238, 210, 0.14)';
    ctx.fillRect(11, 6, 4, 2);
  } else {
    // Tonsura benedictina: coronilla rasurada rodeada de anillo de pelo
    ctx.fillStyle = p.hair;
    ctx.fillRect(10, 5, 12, 4);
    ctx.fillRect(9, 7, 2, 5);
    ctx.fillRect(21, 7, 2, 5);
    ctx.fillStyle = p.skin;
    ctx.fillRect(13, 5, 6, 2);
  }

  // Cejas expresivas según carácter (incluyendo estilo 'kind' diferenciado)
  ctx.fillStyle = p.hair;
  if (p.browStyle === 'stern') {
    ctx.fillRect(11, 10, 4, 1);
    ctx.fillRect(17, 10, 4, 1);
    ctx.fillRect(14, 11, 1, 1);
    ctx.fillRect(17, 11, 1, 1);
  } else if (p.browStyle === 'kind') {
    ctx.fillRect(11, 11, 1, 1);
    ctx.fillRect(12, 10, 3, 1);
    ctx.fillRect(17, 10, 3, 1);
    ctx.fillRect(20, 11, 1, 1);
  } else if (p.browStyle === 'young') {
    ctx.fillRect(11, 10, 3, 1);
    ctx.fillRect(18, 10, 3, 1);
  } else {
    ctx.fillRect(11, 10, 4, 1);
    ctx.fillRect(17, 10, 4, 1);
  }

  // Ojos expresivos con pequeño brillo
  ctx.fillStyle = '#1b1410';
  ctx.fillRect(12, 12, 2, 2);
  ctx.fillRect(18, 12, 2, 2);
  ctx.fillStyle = '#fff5e0';
  ctx.fillRect(12, 12, 1, 1);
  ctx.fillRect(18, 12, 1, 1);

  // Anteojos discretos del Bibliotecario
  if (p.glasses) {
    ctx.fillStyle = '#c9a654';
    ctx.fillRect(11, 11, 4, 1);
    ctx.fillRect(17, 11, 4, 1);
    ctx.fillRect(15, 12, 2, 1);
    ctx.fillRect(11, 14, 4, 1);
    ctx.fillRect(17, 14, 4, 1);
  }

  // Nariz con volumen
  ctx.fillStyle = p.skinShade;
  ctx.fillRect(15, 12, 2, 4);
  ctx.fillStyle = '#f5d6b5';
  ctx.fillRect(15, 12, 1, 3);

  // Barba texturizada con mechones o boca diferenciada por carácter
  if (p.beard) {
    ctx.fillStyle = p.beard;
    ctx.fillRect(10, 16, 12, 4);
    ctx.fillRect(11, 20, 10, 2);
    if (p.cross) {
      // Barba venerable del Prior
      ctx.fillRect(12, 21, 8, 2);
      ctx.fillRect(14, 23, 4, 1);
    }
    // Textura de mechones en sombra derecha
    ctx.fillStyle = 'rgba(20, 14, 10, 0.24)';
    ctx.fillRect(18, 17, 4, 4);
    ctx.fillRect(13, 19, 1, 2);
    ctx.fillRect(16, 19, 1, 2);
    // Boca entre bigote
    ctx.fillStyle = '#6e4738';
    ctx.fillRect(14, 17, 4, 1);
  } else {
    ctx.fillStyle = '#8c5a46';
    if (p.browStyle === 'kind' || p.browStyle === 'young') {
      // Expresión más afable
      ctx.fillRect(14, 17, 4, 1);
      ctx.fillRect(13, 16, 1, 1);
      ctx.fillRect(18, 16, 1, 1);
    } else if (p.browStyle === 'stern') {
      ctx.fillRect(13, 17, 6, 1);
    } else {
      ctx.fillRect(14, 17, 4, 1);
    }
  }

  // Pequeño atributo emblemático en la esquina inferior derecha
  if (p.prop === 'keys') {
    ctx.fillStyle = '#f0cc66';
    ctx.fillRect(25, 24, 3, 2);
    ctx.fillRect(26, 26, 1, 4);
    ctx.fillRect(27, 28, 2, 1);
  } else if (p.prop === 'vial') {
    ctx.fillStyle = '#2fa34d';
    ctx.fillRect(24, 25, 4, 5);
    ctx.fillStyle = '#82f09c';
    ctx.fillRect(25, 26, 1, 3);
    ctx.fillStyle = '#c4b89d';
    ctx.fillRect(25, 24, 2, 1);
  } else if (p.prop === 'quill') {
    ctx.fillStyle = '#f5f0e2';
    ctx.fillRect(25, 22, 3, 6);
    ctx.fillStyle = '#b5a890';
    ctx.fillRect(26, 27, 1, 3);
  } else if (p.prop === 'brush') {
    ctx.fillStyle = '#6e4526';
    ctx.fillRect(25, 24, 2, 6);
    ctx.fillStyle = '#d6453a';
    ctx.fillRect(25, 22, 2, 2);
  } else if (p.prop === 'ladle') {
    ctx.fillStyle = '#b5682b';
    ctx.fillRect(25, 23, 2, 7);
    ctx.fillStyle = '#e09652';
    ctx.fillRect(24, 22, 4, 2);
  } else if (p.prop === 'leaf') {
    ctx.fillStyle = '#6eb54a';
    ctx.fillRect(24, 25, 4, 4);
    ctx.fillStyle = '#a3de76';
    ctx.fillRect(25, 25, 2, 2);
  }
}

/**
 * Dibuja un icono ilustrado en pixel art (24x24) para la franja horaria litúrgica actual.
 */
export function renderLiturgicalHourIcon(canvas: HTMLCanvasElement, slotId: string): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  if (slotId === 'laudes') {
    // Amanecer frío dorado-rosado
    ctx.fillStyle = '#243554';
    ctx.fillRect(0, 0, w, 12);
    ctx.fillStyle = '#5c4d66';
    ctx.fillRect(0, 10, w, 5);
    ctx.fillStyle = '#c97e57';
    ctx.fillRect(0, 14, w, 4);
    // Sol naciente asomando
    ctx.fillStyle = '#ffcf70';
    ctx.beginPath();
    ctx.arc(12, 16, 5, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#fff2ba';
    ctx.fillRect(10, 13, 4, 3);
    // Silueta oscura de montes/abadía
    ctx.fillStyle = '#1b1d26';
    ctx.fillRect(0, 16, w, 8);
    ctx.fillRect(4, 13, 4, 4);
    ctx.fillRect(16, 14, 5, 3);
  } else if (slotId === 'tercia') {
    // Mañana clara azul
    ctx.fillStyle = '#3f76b0';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#6da3d6';
    ctx.fillRect(0, 14, w, 10);
    ctx.fillStyle = '#ffda6b';
    ctx.beginPath();
    ctx.arc(12, 10, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff5bf';
    ctx.fillRect(10, 8, 4, 4);
    // Nube suave
    ctx.fillStyle = '#eaf2fa';
    ctx.fillRect(3, 16, 8, 3);
    ctx.fillRect(5, 15, 4, 2);
  } else if (slotId === 'sexta') {
    // Mediodía radiante en el cenit
    ctx.fillStyle = '#2f6aa8';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ffbe42';
    // Rayos
    ctx.fillRect(11, 2, 2, 20);
    ctx.fillRect(2, 11, 20, 2);
    ctx.fillRect(5, 5, 2, 2);
    ctx.fillRect(17, 5, 2, 2);
    ctx.fillRect(5, 17, 2, 2);
    ctx.fillRect(17, 17, 2, 2);
    ctx.fillStyle = '#ffe27a';
    ctx.beginPath();
    ctx.arc(12, 12, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff8cf';
    ctx.fillRect(10, 10, 4, 4);
  } else if (slotId === 'visperas') {
    // Atardecer ámbar-carmesí
    ctx.fillStyle = '#36274a';
    ctx.fillRect(0, 0, w, 9);
    ctx.fillStyle = '#8c3d46';
    ctx.fillRect(0, 8, w, 6);
    ctx.fillStyle = '#db7c3b';
    ctx.fillRect(0, 13, w, 5);
    ctx.fillStyle = '#ffbe55';
    ctx.beginPath();
    ctx.arc(12, 16, 5, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#1c161e';
    ctx.fillRect(0, 16, w, 8);
    ctx.fillRect(9, 12, 2, 5);
    ctx.fillRect(15, 14, 6, 3);
  } else if (slotId === 'completas') {
    // Noche cerrada con luna creciente
    ctx.fillStyle = '#13192b';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#e6dec8';
    ctx.beginPath();
    ctx.arc(12, 12, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#13192b';
    ctx.beginPath();
    ctx.arc(15, 10, 5.5, 0, Math.PI * 2);
    ctx.fill();
    // Estrellas
    ctx.fillStyle = '#f5e8ba';
    ctx.fillRect(4, 5, 1, 1);
    ctx.fillRect(18, 6, 1, 1);
    ctx.fillRect(6, 18, 1, 1);
    ctx.fillRect(19, 17, 1, 1);
  } else {
    // Maitines (madrugada profunda con luna llena y estrellas)
    ctx.fillStyle = '#0c101f';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#dce6f5';
    ctx.beginPath();
    ctx.arc(12, 11, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b4c2d9';
    ctx.fillRect(13, 9, 2, 2);
    ctx.fillRect(10, 12, 2, 1);
    ctx.fillStyle = '#fff5cc';
    ctx.fillRect(3, 4, 2, 2);
    ctx.fillRect(19, 5, 1, 1);
    ctx.fillRect(5, 19, 1, 1);
    ctx.fillRect(18, 18, 2, 2);
  }
}
