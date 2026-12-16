import Phaser from 'phaser';
import * as pilot from './PilotArt';

export function pilotSurface(scene: Phaser.Scene, gx: number, gy: number, mask?: number): string {
  const key = `pilot_${gx}_${gy}_${mask ?? 'floor'}`;
  if (mask === undefined) {
    createPixelCanvas(scene, key, 64, 36, ctx => pilot.pavement(ctx, gx, gy, gy < 5));
  } else {
    createPixelCanvas(scene, key, 64, 116, ctx => {
      pilot.wall(ctx, gx, gy, mask);
      if (gx === 0 && gy === 2) pilot.shelf(ctx);
    });
  }
  return key;
}

function createPixelCanvas(
  scene: Phaser.Scene,
  key: string,
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D) => void
): void {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, width, height);
  if (!tex) return;
  const ctx = tex.getContext();
  ctx.imageSmoothingEnabled = false;
  draw(ctx);
  tex.refresh();
  tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
}

function makeRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function drawIsoDiamond(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  fill: string,
  stroke?: string
): void {
  ctx.beginPath();
  ctx.moveTo(cx, topY);
  ctx.lineTo(cx + 32, topY + 16);
  ctx.lineTo(cx, topY + 32);
  ctx.lineTo(cx - 32, topY + 16);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

function fillIsoDiamondPixels(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  fill: string
): void {
  ctx.beginPath();
  ctx.moveTo(cx, topY);
  ctx.lineTo(cx + 32, topY + 16);
  ctx.lineTo(cx, topY + 32);
  ctx.lineTo(cx - 32, topY + 16);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function drawSlabThickness(
  ctx: CanvasRenderingContext2D,
  edgeLeft: string,
  edgeRight: string
): void {
  ctx.beginPath();
  ctx.moveTo(0, 16);
  ctx.lineTo(32, 32);
  ctx.lineTo(32, 36);
  ctx.lineTo(0, 20);
  ctx.closePath();
  ctx.fillStyle = edgeLeft;
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(32, 32);
  ctx.lineTo(64, 16);
  ctx.lineTo(64, 20);
  ctx.lineTo(32, 36);
  ctx.closePath();
  ctx.fillStyle = edgeRight;
  ctx.fill();
}

function isoDiamondPoint(u: number, v: number): { x: number; y: number } {
  return {
    x: Math.round(32 + (u - v) * 30),
    y: Math.round(1 + (u + v) * 15)
  };
}

/**
 * Losas de piedra caliza del Claustro con variación sutil, juntas de mortero,
 * desgaste central y pequeñas grietas (64x36), sin efecto tablero marcado.
 */
function drawCloisterSlabVariant(ctx: CanvasRenderingContext2D, variant: number): void {
  const palettes = [
    { base: '#a4957a', light: '#b8a98d', mid: '#9c8d72', dark: '#8c7e65', grout: '#635745', edgeL: '#736754', edgeR: '#5b5142' },
    { base: '#a09176', light: '#b4a589', mid: '#98896f', dark: '#897b62', grout: '#5f5442', edgeL: '#716552', edgeR: '#594f40' },
    { base: '#a8997e', light: '#bcad91', mid: '#a09176', dark: '#908269', grout: '#665a47', edgeL: '#766a56', edgeR: '#5d5344' },
    { base: '#9e8f74', light: '#b2a387', mid: '#96876d', dark: '#877960', grout: '#5c5140', edgeL: '#6e6250', edgeR: '#564c3e' }
  ];
  const p = palettes[variant % palettes.length];
  const rand = makeRng(101 + variant * 97);

  drawSlabThickness(ctx, p.edgeL, p.edgeR);
  fillIsoDiamondPixels(ctx, 32, 0, p.base);

  // Variación orgánica muy sutil entre losas (evita damero repetitivo)
  const subCenters = [
    { cx: 32, ty: 1, col: variant === 0 ? p.light : p.base },
    { cx: 17, ty: 8.5, col: variant === 2 ? p.mid : p.base },
    { cx: 47, ty: 8.5, col: variant === 1 ? p.dark : p.mid },
    { cx: 32, ty: 16, col: variant === 3 ? p.light : p.mid }
  ];
  for (const s of subCenters) {
    ctx.beginPath();
    ctx.moveTo(s.cx, s.ty);
    ctx.lineTo(s.cx + 15, s.ty + 7.5);
    ctx.lineTo(s.cx, s.ty + 15);
    ctx.lineTo(s.cx - 15, s.ty + 7.5);
    ctx.closePath();
    ctx.fillStyle = s.col;
    ctx.fill();
  }

  // Borde superior iluminado desde NW
  ctx.strokeStyle = p.light;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(3, 16);
  ctx.lineTo(32, 1.5);
  ctx.lineTo(61, 16);
  ctx.stroke();

  // Juntas de mortero finas
  ctx.strokeStyle = p.grout;
  ctx.beginPath();
  if (variant % 2 === 0) {
    ctx.moveTo(16, 8);
    ctx.lineTo(48, 24);
    ctx.moveTo(48, 8);
    ctx.lineTo(16, 24);
  } else {
    ctx.moveTo(16, 8);
    ctx.lineTo(48, 24);
    ctx.moveTo(48, 8);
    ctx.lineTo(32, 16);
    ctx.moveTo(38, 13);
    ctx.lineTo(22, 21);
  }
  ctx.stroke();

  // Desgaste por paso + grano de caliza
  for (let i = 0; i < 32; i++) {
    const pt = isoDiamondPoint(rand(), rand());
    ctx.fillStyle = i % 3 === 0 ? p.light : i % 3 === 1 ? p.dark : p.mid;
    ctx.fillRect(pt.x, pt.y, i % 4 === 0 ? 2 : 1, 1);
  }

  if (variant === 1 || variant === 2) {
    const sx = variant === 1 ? 24 : 38;
    const sy = variant === 1 ? 13 : 11;
    ctx.fillStyle = p.grout;
    ctx.fillRect(sx, sy, 2, 1);
    ctx.fillRect(sx + 2, sy + 1, 2, 1);
  }

  // Materia: manchas de humedad, losa pulida por el paso, verdín en juntas y desconchones
  const stainCol = variant % 2 === 0 ? 'rgba(86, 72, 50, 0.30)' : 'rgba(96, 104, 70, 0.28)';
  for (let i = 0; i < 2; i++) {
    const pt = isoDiamondPoint(0.2 + rand() * 0.6, 0.2 + rand() * 0.6);
    ctx.fillStyle = stainCol;
    ctx.fillRect(pt.x - 4, pt.y - 1, 9, 3);
    ctx.fillRect(pt.x - 2, pt.y - 2, 5, 1);
  }
  if (variant === 0 || variant === 3) {
    ctx.fillStyle = 'rgba(214, 200, 168, 0.35)';
    ctx.fillRect(26, 13, 12, 3);
    ctx.fillRect(29, 11, 6, 2);
  }
  if (variant === 1 || variant === 3) {
    ctx.fillStyle = '#56673a';
    ctx.fillRect(17, 12, 2, 1);
    ctx.fillRect(46, 12, 2, 1);
    ctx.fillRect(31, 22, 3, 1);
    ctx.fillStyle = '#6f8348';
    ctx.fillRect(18, 12, 1, 1);
  }
  if (variant === 2) {
    // Esquina saltada de la losa y grieta ramificada
    ctx.fillStyle = p.grout;
    ctx.fillRect(40, 20, 3, 1);
    ctx.fillRect(42, 21, 2, 1);
    ctx.fillRect(43, 19, 1, 1);
    ctx.fillStyle = p.light;
    ctx.fillRect(39, 19, 2, 1);
  }
  // Sombra suave en el borde SE (da peso y volumen a la losa)
  ctx.strokeStyle = 'rgba(40, 32, 22, 0.35)';
  ctx.beginPath();
  ctx.moveTo(5, 19);
  ctx.lineTo(32, 31);
  ctx.lineTo(59, 19);
  ctx.stroke();
}

/**
 * Empedrado exterior continuo de adoquines irregulares recortados al rombo (64x36).
 */
function drawPathCobbleVariant(ctx: CanvasRenderingContext2D, variant: number): void {
  const rand = makeRng(307 + variant * 131);
  drawSlabThickness(ctx, '#736752', '#5b5140');
  fillIsoDiamondPixels(ctx, 32, 0, '#786a53');

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(32, 0);
  ctx.lineTo(64, 16);
  ctx.lineTo(32, 32);
  ctx.lineTo(0, 16);
  ctx.closePath();
  ctx.clip();

  // Base arenosa
  for (let i = 0; i < 28; i++) {
    const pt = isoDiamondPoint(rand(), rand());
    ctx.fillStyle = i % 2 === 0 ? '#685b47' : '#887960';
    ctx.fillRect(pt.x, pt.y, 2, 1);
  }

  // Adoquines densos e irregulares llegando hasta los bordes para continuidad sin sellos
  const stoneColors = ['#afa082', '#a19274', '#bbb094', '#96876b', '#a8997b'];
  const grids = [
    [
      { u: 0.08, v: 0.14, ru: 0.22, rv: 0.20 }, { u: 0.45, v: 0.12, ru: 0.21, rv: 0.18 }, { u: 0.84, v: 0.16, ru: 0.22, rv: 0.20 },
      { u: 0.18, v: 0.48, ru: 0.22, rv: 0.20 }, { u: 0.56, v: 0.46, ru: 0.24, rv: 0.21 }, { u: 0.90, v: 0.52, ru: 0.20, rv: 0.22 },
      { u: 0.10, v: 0.84, ru: 0.21, rv: 0.20 }, { u: 0.48, v: 0.82, ru: 0.22, rv: 0.20 }, { u: 0.82, v: 0.86, ru: 0.22, rv: 0.20 }
    ],
    [
      { u: 0.16, v: 0.10, ru: 0.24, rv: 0.18 }, { u: 0.58, v: 0.16, ru: 0.22, rv: 0.20 }, { u: 0.92, v: 0.14, ru: 0.20, rv: 0.20 },
      { u: 0.08, v: 0.46, ru: 0.20, rv: 0.22 }, { u: 0.42, v: 0.48, ru: 0.23, rv: 0.20 }, { u: 0.78, v: 0.48, ru: 0.22, rv: 0.22 },
      { u: 0.22, v: 0.84, ru: 0.23, rv: 0.20 }, { u: 0.62, v: 0.84, ru: 0.22, rv: 0.20 }, { u: 0.94, v: 0.82, ru: 0.18, rv: 0.20 }
    ],
    [
      { u: 0.12, v: 0.18, ru: 0.21, rv: 0.21 }, { u: 0.48, v: 0.10, ru: 0.23, rv: 0.19 }, { u: 0.82, v: 0.20, ru: 0.22, rv: 0.21 },
      { u: 0.24, v: 0.52, ru: 0.23, rv: 0.20 }, { u: 0.64, v: 0.50, ru: 0.22, rv: 0.20 }, { u: 0.96, v: 0.46, ru: 0.18, rv: 0.22 },
      { u: 0.06, v: 0.82, ru: 0.20, rv: 0.20 }, { u: 0.44, v: 0.86, ru: 0.23, rv: 0.20 }, { u: 0.80, v: 0.84, ru: 0.22, rv: 0.20 }
    ],
    [
      { u: 0.06, v: 0.12, ru: 0.20, rv: 0.20 }, { u: 0.38, v: 0.16, ru: 0.22, rv: 0.20 }, { u: 0.74, v: 0.12, ru: 0.24, rv: 0.20 },
      { u: 0.16, v: 0.50, ru: 0.21, rv: 0.21 }, { u: 0.52, v: 0.44, ru: 0.23, rv: 0.20 }, { u: 0.86, v: 0.54, ru: 0.22, rv: 0.21 },
      { u: 0.14, v: 0.86, ru: 0.22, rv: 0.20 }, { u: 0.54, v: 0.82, ru: 0.22, rv: 0.20 }, { u: 0.88, v: 0.84, ru: 0.20, rv: 0.20 }
    ]
  ];

  const stones = grids[variant % grids.length];
  stones.forEach((st, idx) => {
    const pTop = isoDiamondPoint(st.u - st.ru * 0.7, st.v - st.rv * 0.7);
    const pRight = isoDiamondPoint(st.u + st.ru * 0.7, st.v - st.rv * 0.7);
    const pBot = isoDiamondPoint(st.u + st.ru * 0.7, st.v + st.rv * 0.7);
    const pLeft = isoDiamondPoint(st.u - st.ru * 0.7, st.v + st.rv * 0.7);

    // Sombra SE
    ctx.fillStyle = '#524736';
    ctx.beginPath();
    ctx.moveTo(pTop.x, pTop.y + 1);
    ctx.lineTo(pRight.x + 1, pRight.y + 1);
    ctx.lineTo(pBot.x + 1, pBot.y + 1);
    ctx.lineTo(pLeft.x, pLeft.y + 1);
    ctx.closePath();
    ctx.fill();

    // Superficie de la piedra
    ctx.fillStyle = stoneColors[(idx + variant * 2) % stoneColors.length];
    ctx.beginPath();
    ctx.moveTo(pTop.x, pTop.y);
    ctx.lineTo(pRight.x, pRight.y);
    ctx.lineTo(pBot.x, pBot.y);
    ctx.lineTo(pLeft.x, pLeft.y);
    ctx.closePath();
    ctx.fill();

    // Bisel claro NW
    ctx.strokeStyle = '#c8ba9e';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pLeft.x + 1, pLeft.y);
    ctx.lineTo(pTop.x, pTop.y);
    ctx.lineTo(pRight.x - 1, pRight.y);
    ctx.stroke();
  });

  // Musgo en juntas
  for (let i = 0; i < 6; i++) {
    const pt = isoDiamondPoint(0.1 + rand() * 0.8, 0.1 + rand() * 0.8);
    ctx.fillStyle = i % 2 === 0 ? '#5b6c36' : '#465428';
    ctx.fillRect(pt.x, pt.y, 2, 1);
  }
  ctx.restore();
}

/**
 * Suelo orgánico de hierba y musgo de jardín sin costuras de losa (64x36).
 */
function drawGardenGrassVariant(ctx: CanvasRenderingContext2D, variant: number): void {
  const rand = makeRng(509 + variant * 149);
  drawSlabThickness(ctx, '#464e2b', '#353b20');
  // Base idéntica en las 4 variantes para eliminar costuras de rombo
  fillIsoDiamondPixels(ctx, 32, 0, '#4d5f2e');

  for (let i = 0; i < 12; i++) {
    const pt = isoDiamondPoint(0.1 + rand() * 0.8, 0.1 + rand() * 0.8);
    ctx.fillStyle = i % 3 === 0 ? '#415226' : i % 3 === 1 ? '#5b6f36' : '#5e5239';
    ctx.fillRect(pt.x - 2, pt.y - 1, 4, 2);
  }

  for (let i = 0; i < 36; i++) {
    const pt = isoDiamondPoint(0.06 + rand() * 0.88, 0.06 + rand() * 0.88);
    ctx.fillStyle = i % 4 === 0 ? '#748b45' : i % 4 === 1 ? '#617739' : '#3b4a21';
    ctx.fillRect(pt.x, pt.y, 1, 2);
    if (i % 3 === 0) {
      ctx.fillRect(pt.x + 2, pt.y - 1, 1, 2);
    }
  }

  if (variant === 1 || variant === 3) {
    for (let i = 0; i < 3; i++) {
      const pt = isoDiamondPoint(0.2 + rand() * 0.6, 0.2 + rand() * 0.6);
      ctx.fillStyle = variant === 1 ? '#e2dac0' : '#9c86bd';
      ctx.fillRect(pt.x, pt.y, 1, 1);
      ctx.fillRect(pt.x + 1, pt.y + 1, 1, 1);
    }
  }

  // Matas densas de hierba alta (sombra + luz) y manchas de hierba seca: rompen el verde plano
  for (let i = 0; i < 4; i++) {
    const pt = isoDiamondPoint(0.12 + rand() * 0.76, 0.12 + rand() * 0.76);
    ctx.fillStyle = '#2f3d1b';
    ctx.fillRect(pt.x - 1, pt.y, 5, 2);
    ctx.fillStyle = '#6d8a3e';
    ctx.fillRect(pt.x, pt.y - 1, 1, 2);
    ctx.fillRect(pt.x + 2, pt.y - 2, 1, 3);
    ctx.fillStyle = '#8fa650';
    ctx.fillRect(pt.x + 2, pt.y - 2, 1, 1);
  }
  if (variant === 2) {
    // Escarcha invernal sutil y orgánica (sin rectángulos duros)
    const pt = isoDiamondPoint(0.28 + rand() * 0.42, 0.28 + rand() * 0.42);
    ctx.fillStyle = 'rgba(206, 220, 232, 0.42)';
    ctx.beginPath();
    ctx.ellipse(pt.x, pt.y + 1, 5.5, 2.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(238, 244, 250, 0.55)';
    ctx.beginPath();
    ctx.ellipse(pt.x - 1, pt.y, 3.2, 1.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (variant === 3) {
    // Pequeño claro de tierra pisada con piedrecillas
    const pt = isoDiamondPoint(0.4 + rand() * 0.2, 0.4 + rand() * 0.2);
    ctx.fillStyle = '#6b5638';
    ctx.fillRect(pt.x - 3, pt.y, 7, 2);
    ctx.fillStyle = '#85704c';
    ctx.fillRect(pt.x - 2, pt.y, 3, 1);
    ctx.fillStyle = '#a8a08c';
    ctx.fillRect(pt.x + 2, pt.y + 1, 2, 1);
  }
}

/**
 * Suelo orgánico de tierra labrada del huerto con surcos continuos entre losas (64x36).
 */
function drawSoilFieldVariant(ctx: CanvasRenderingContext2D, variant: number): void {
  const rand = makeRng(701 + variant * 173);
  drawSlabThickness(ctx, '#473624', '#36281a');
  fillIsoDiamondPixels(ctx, 32, 0, '#5c452e');

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(32, 0);
  ctx.lineTo(64, 16);
  ctx.lineTo(32, 32);
  ctx.lineTo(0, 16);
  ctx.closePath();
  ctx.clip();

  // Surcos periódicos exactos en bordes con ligera ondulación orgánica intermedia
  for (let s = 0; s < 4; s++) {
    const u0 = 0.125 + s * 0.25;
    const pA = isoDiamondPoint(u0, 0.0);
    const pMid = isoDiamondPoint(u0 + (rand() - 0.5) * 0.04, 0.5);
    const pB = isoDiamondPoint(u0, 1.0);
    ctx.strokeStyle = '#42301f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pA.x, pA.y);
    ctx.quadraticCurveTo(pMid.x, pMid.y, pB.x, pB.y);
    ctx.stroke();

    ctx.strokeStyle = '#75593c';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pA.x + 2, pA.y - 1);
    ctx.quadraticCurveTo(pMid.x + 2, pMid.y - 1, pB.x + 2, pB.y - 1);
    ctx.stroke();
  }

  // Terrones con sombra/luz y humedad orgánica según variante
  if (variant === 1 || variant === 3) {
    const hPt = isoDiamondPoint(0.3 + rand() * 0.4, 0.3 + rand() * 0.4);
    ctx.fillStyle = 'rgba(42, 30, 18, 0.32)';
    ctx.beginPath();
    ctx.ellipse(hPt.x, hPt.y, 7, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 32; i++) {
    const pt = isoDiamondPoint(0.08 + rand() * 0.84, 0.08 + rand() * 0.84);
    ctx.fillStyle = i % 6 === 0 ? '#94856c' : i % 3 === 0 ? '#3d2c1b' : '#785b3f';
    ctx.fillRect(pt.x, pt.y, i % 4 === 0 ? 2 : 1, 1);
  }
  if (variant === 2) {
    // Pequeños brotes verdes dispersos
    for (let b = 0; b < 3; b++) {
      const pt = isoDiamondPoint(0.2 + rand() * 0.6, 0.2 + rand() * 0.6);
      ctx.fillStyle = '#5c7d36';
      ctx.fillRect(pt.x, pt.y - 1, 1, 2);
      ctx.fillStyle = '#7ea34d';
      ctx.fillRect(pt.x + 1, pt.y - 2, 1, 1);
    }
  }
  ctx.restore();
}

/**
 * Suelo orgánico de tierra y paja dispersa irregular en caballerizas (64x36).
 */
function drawStrawStableVariant(ctx: CanvasRenderingContext2D, variant: number): void {
  const rand = makeRng(881 + variant * 193);
  drawSlabThickness(ctx, '#54432a', '#40321f');
  fillIsoDiamondPixels(ctx, 32, 0, '#6a5235');

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(32, 0);
  ctx.lineTo(64, 16);
  ctx.lineTo(32, 32);
  ctx.lineTo(0, 16);
  ctx.closePath();
  ctx.clip();

  // Manchas de tierra húmeda apisonada y acumulaciones de paja con sombra
  for (let i = 0; i < 6; i++) {
    const pt = isoDiamondPoint(0.12 + rand() * 0.76, 0.12 + rand() * 0.76);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(68, 49, 29, 0.45)' : 'rgba(128, 99, 58, 0.35)';
    ctx.beginPath();
    ctx.ellipse(pt.x, pt.y, 5 + rand() * 4, 2.2 + rand() * 1.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Briznas cruzadas en ángulos isométricos con sombra debajo para dar volumen de cama de paja
  const strawColors = ['#c49d4b', '#d9b562', '#a6823b', '#8f6e30'];
  const strawCount = 40 + (variant % 2) * 10;
  for (let i = 0; i < strawCount; i++) {
    const pt = isoDiamondPoint(0.04 + rand() * 0.92, 0.04 + rand() * 0.92);
    const angle = rand() < 0.5 ? 0.46 : -0.46;
    const len = 3 + rand() * 3.5;
    ctx.strokeStyle = 'rgba(42, 30, 16, 0.38)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y + 1);
    ctx.lineTo(pt.x + Math.cos(angle) * len, pt.y + 1 + Math.sin(angle) * len);
    ctx.stroke();
    ctx.strokeStyle = strawColors[Math.floor(rand() * strawColors.length)];
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
    ctx.lineTo(pt.x + Math.cos(angle) * len, pt.y + Math.sin(angle) * len);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Losas toscas y desgastadas del almacén con polvo de grano y humedad (64x36).
 */
function drawWarehouseSlabVariant(ctx: CanvasRenderingContext2D, variant: number): void {
  const rand = makeRng(991 + variant * 211);
  drawSlabThickness(ctx, '#6a5a44', '#4e4232');
  fillIsoDiamondPixels(ctx, 32, 0, variant % 2 === 0 ? '#9a8a6e' : '#8f7f65');
  // Losas cálidas alternas para romper el gris
  ctx.fillStyle = variant % 2 === 0 ? '#a8966f' : '#a08e6a';
  ctx.beginPath();
  ctx.moveTo(32, 1);
  ctx.lineTo(47, 8.5);
  ctx.lineTo(32, 16);
  ctx.lineTo(17, 8.5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#85735a';
  ctx.beginPath();
  ctx.moveTo(32, 16);
  ctx.lineTo(47, 23.5);
  ctx.lineTo(32, 31);
  ctx.lineTo(17, 23.5);
  ctx.closePath();
  ctx.fill();

  // Juntas variadas según variante para romper la cuadrícula rígida del almacén
  ctx.strokeStyle = 'rgba(74, 61, 44, 0.72)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  if (variant === 0) {
    ctx.moveTo(16, 8);
    ctx.lineTo(48, 24);
    ctx.moveTo(48, 8);
    ctx.lineTo(16, 24);
  } else if (variant === 1) {
    ctx.moveTo(16, 8);
    ctx.lineTo(48, 24);
    ctx.moveTo(48, 8);
    ctx.lineTo(32, 16);
  } else if (variant === 2) {
    ctx.moveTo(48, 8);
    ctx.lineTo(16, 24);
  } else {
    ctx.moveTo(20, 10);
    ctx.lineTo(34, 17);
    ctx.lineTo(38, 20);
  }
  ctx.stroke();

  ctx.strokeStyle = 'rgba(208, 188, 142, 0.35)';
  ctx.beginPath();
  ctx.moveTo(4, 16);
  ctx.lineTo(32, 2);
  ctx.lineTo(60, 16);
  ctx.stroke();

  for (let i = 0; i < 30; i++) {
    const pt = isoDiamondPoint(0.08 + rand() * 0.84, 0.08 + rand() * 0.84);
    ctx.fillStyle = i % 3 === 0 ? '#c2ae84' : '#5e4f3c';
    ctx.fillRect(pt.x, pt.y, 2, 1);
  }

  // Polvo de harina/grano en variantes 1 y 3
  if (variant === 1 || variant === 3) {
    for (let i = 0; i < 12; i++) {
      const pt = isoDiamondPoint(0.2 + rand() * 0.6, 0.2 + rand() * 0.6);
      ctx.fillStyle = '#bfb18e';
      ctx.fillRect(pt.x, pt.y, 1, 1);
    }
  }

  // Desgaste orgánico y manchas de humedad alineadas en isométrico (sin barras horizontales 2D)
  const subTones = ['rgba(105, 92, 74, 0.42)', 'rgba(84, 73, 58, 0.36)', 'rgba(132, 118, 96, 0.32)'];
  for (let i = 0; i < 3; i++) {
    const pt = isoDiamondPoint(0.18 + rand() * 0.64, 0.18 + rand() * 0.64);
    ctx.fillStyle = subTones[(i + variant) % subTones.length];
    ctx.beginPath();
    ctx.ellipse(pt.x, pt.y, 4.5, 2.1, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(58, 68, 40, 0.48)';
  for (let i = 0; i < 3; i++) {
    const pt = isoDiamondPoint(0.12 + rand() * 0.76, 0.12 + rand() * 0.76);
    ctx.fillRect(pt.x, pt.y, 2, 1);
  }
  // Grieta sutil solo en 1 de cada 4 variantes (rompe el patrón de rejilla)
  if (variant === 1) {
    ctx.strokeStyle = 'rgba(45, 40, 34, 0.7)';
    ctx.beginPath();
    ctx.moveTo(24, 14);
    ctx.lineTo(28, 17);
    ctx.lineTo(31, 16);
    ctx.lineTo(35, 19);
    ctx.stroke();
  }
}

/**
 * Dibuja una losa isométrica 64x36 con textura cálida tipo La Abadía del Crimen Extensum:
 * juntas profundas, bisel de luz, grano pixelado y desgaste sutil.
 */
function drawIsoSlab(
  ctx: CanvasRenderingContext2D,
  opts: {
    top: string;
    topLight: string;
    topDark: string;
    edgeLeft: string;
    edgeRight: string;
    grout: string;
    speckles: string[];
    seed: number;
    checker?: boolean;
    terracotta?: boolean;
    moss?: boolean;
  }
): void {
  drawSlabThickness(ctx, opts.edgeLeft, opts.edgeRight);

  // Superficie base
  drawIsoDiamond(ctx, 32, 0, opts.top, opts.grout);

  // Sub-losas en cuadrícula 2x2 para riqueza de detalle
  if (opts.checker || opts.terracotta) {
    const subFillA = opts.topDark;
    const subFillB = opts.topLight;
    const drawSub = (cx: number, ty: number, color: string) => {
      ctx.beginPath();
      ctx.moveTo(cx, ty);
      ctx.lineTo(cx + 15, ty + 7.5);
      ctx.lineTo(cx, ty + 15);
      ctx.lineTo(cx - 15, ty + 7.5);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
    };
    drawSub(32, 1, subFillB);
    drawSub(32, 16, subFillB);
    drawSub(17, 8.5, subFillA);
    drawSub(47, 8.5, subFillA);
  }

  // Bisel superior iluminado (luz cálida desde NW)
  ctx.strokeStyle = opts.topLight;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(3, 16);
  ctx.lineTo(32, 2);
  ctx.lineTo(61, 16);
  ctx.stroke();

  // Juntas de losas variadas según semilla para romper el efecto mosaico repetitivo
  const layoutMode = Math.abs(opts.seed) % 4;
  ctx.strokeStyle = opts.grout;
  ctx.globalAlpha = 0.65;
  ctx.beginPath();
  if (layoutMode === 0) {
    ctx.moveTo(16, 8);
    ctx.lineTo(48, 24);
    ctx.moveTo(48, 8);
    ctx.lineTo(16, 24);
  } else if (layoutMode === 1) {
    // Junta desplazada en T
    ctx.moveTo(16, 8);
    ctx.lineTo(48, 24);
    ctx.moveTo(48, 8);
    ctx.lineTo(32, 16);
  } else if (layoutMode === 2) {
    // Losa grande con junta asimétrica
    ctx.moveTo(48, 8);
    ctx.lineTo(16, 24);
    ctx.moveTo(32, 16);
    ctx.lineTo(48, 24);
  } else {
    // Losa entera desgastada con grieta sutil
    ctx.moveTo(22, 11);
    ctx.lineTo(31, 15);
    ctx.lineTo(35, 19);
  }
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Mancha sutil de desgaste o humedad orgánica en algunas variantes
  if (layoutMode === 2 || layoutMode === 3) {
    ctx.fillStyle = layoutMode === 2 ? 'rgba(20, 16, 12, 0.08)' : 'rgba(255, 246, 224, 0.06)';
    ctx.beginPath();
    ctx.ellipse(layoutMode === 2 ? 26 : 38, 16, 9, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Grano pixel art determinista
  const rand = makeRng(opts.seed);
  for (let i = 0; i < 42; i++) {
    const u = rand();
    const v = rand();
    const px = Math.floor(32 + (u - v) * 28);
    const py = Math.floor(2 + (u + v) * 14);
    ctx.fillStyle = opts.speckles[i % opts.speckles.length];
    ctx.fillRect(px, py, i % 3 === 0 ? 2 : 1, 1);
  }

  if (opts.moss) {
    for (let i = 0; i < 16; i++) {
      const u = rand();
      const v = rand();
      const px = Math.floor(32 + (u - v) * 24);
      const py = Math.floor(4 + (u + v) * 12);
      ctx.fillStyle = i % 2 === 0 ? '#66753b' : '#4a5a2c';
      ctx.fillRect(px, py, 2, 2);
    }
  }
}

/**
 * Sombras de contacto (ambient occlusion) proyectadas por muros y arcos adyacentes (64x36).
 */
function drawTileAmbientOcclusion(ctx: CanvasRenderingContext2D, side: 'nw' | 'ne'): void {
  ctx.save();
  if (side === 'ne') {
    ctx.translate(64, 0);
    ctx.scale(-1, 1);
  }
  const grad = ctx.createLinearGradient(12, 6, 26, 20);
  grad.addColorStop(0, 'rgba(14, 10, 7, 0.34)');
  grad.addColorStop(0.5, 'rgba(14, 10, 7, 0.14)');
  grad.addColorStop(1, 'rgba(14, 10, 7, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, 16);
  ctx.lineTo(32, 0);
  ctx.lineTo(42, 5);
  ctx.lineTo(10, 21);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Dibuja peldaños / umbral de piedra biselada sobre una losa de transición (64x36).
 */
function drawStoneThreshold(ctx: CanvasRenderingContext2D, axis: 'x' | 'y'): void {
  ctx.save();
  if (axis === 'y') {
    ctx.translate(64, 0);
    ctx.scale(-1, 1);
  }

  for (let step = 0; step < 3; step++) {
    const ox = 10 + step * 7;
    const oy = 13 + step * 3.5;
    ctx.strokeStyle = '#473c2e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ox + 1, oy + 1.5);
    ctx.lineTo(ox + 23, oy - 9.5);
    ctx.stroke();

    ctx.strokeStyle = '#d4c5a8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    ctx.lineTo(ox + 22, oy - 11);
    ctx.stroke();

    ctx.fillStyle = '#e5d8bc';
    ctx.fillRect(ox + 8, oy - 5, 5, 1);
  }
  ctx.restore();
}

const WALL_THICK_HALF = 0.28; // 56% de losa: muro estilizado
const WALL_HEIGHT = 84; // 64x116, centro del suelo en (32, 100)

function isoWallPt(u: number, v: number, z: number): { x: number; y: number } {
  return {
    x: 32 + (u - v) * 32,
    y: 84 + (u + v) * 16 - z
  };
}

function fillIsoQuad(
  ctx: CanvasRenderingContext2D,
  p0: { x: number; y: number },
  p1: { x: number; y: number },
  p2: { x: number; y: number },
  p3: { x: number; y: number },
  color: string
): void {
  ctx.beginPath();
  ctx.moveTo(p0.x, p0.y);
  ctx.lineTo(p1.x, p1.y);
  ctx.lineTo(p2.x, p2.y);
  ctx.lineTo(p3.x, p3.y);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

/** Punto sobre una cara del prisma: 'L' = cara frontal izquierda (v=v1), 'R' = frontal derecha (u=u1). */
function wallFacePt(
  face: 'L' | 'R',
  t: number,
  fixed: number,
  z: number
): { x: number; y: number } {
  const p = face === 'L' ? isoWallPt(t, fixed, z) : isoWallPt(fixed, t, z);
  return { x: Math.round(p.x), y: Math.round(p.y) };
}

/**
 * Materia añadida sobre las caras del muro: sarro/grano de piedra, manchas de lluvia y
 * musgo bajo la cornisa, y parches de encalado desconchado con borde irregular y sombra.
 * Todo queda dentro de [u0,u1]x[v0,v1]x[z0,z1], de modo que los muros contiguos casan.
 */
function drawWallFaceDecor(
  ctx: CanvasRenderingContext2D,
  rand: () => number,
  u0: number,
  u1: number,
  v0: number,
  v1: number,
  z0: number,
  z1: number,
  plastered: boolean,
  variant: number
): void {
  const faces: Array<{ face: 'L' | 'R'; a: number; b: number; fixed: number; lit: boolean }> = [
    { face: 'L', a: u0, b: u1, fixed: v1, lit: true },
    { face: 'R', a: v0, b: v1, fixed: u1, lit: false }
  ];
  const zLo = z0 + (z0 === 0 ? 5 : 1);
  const zHi = z1 - (z1 >= WALL_HEIGHT - 1 ? 8 : 1);
  if (zHi - zLo < 6) return;

  for (const f of faces) {
    const span = f.b - f.a;
    if (span < 0.08) continue;
    const pxSpan = Math.max(2, Math.round(span * 32));

    // Grano de piedra: motas claras y oscuras
    const grains = Math.round(pxSpan * 0.9);
    for (let i = 0; i < grains; i++) {
      const t = f.a + rand() * span;
      const z = zLo + rand() * (zHi - zLo);
      const p = wallFacePt(f.face, t, f.fixed, z);
      const k = rand();
      ctx.fillStyle = f.lit
        ? k < 0.4
          ? '#b9aa89'
          : k < 0.8
            ? '#5e5240'
            : '#9c8c6c'
        : k < 0.4
          ? '#7d705a'
          : k < 0.8
            ? '#3a3226'
            : '#665a47';
      ctx.fillRect(p.x, p.y, 1, 1);
    }

    // Manchas de lluvia: hilos oscuros verticales bajo la cornisa
    const streaks = Math.max(1, Math.round(pxSpan / 10));
    for (let i = 0; i < streaks; i++) {
      const t = f.a + (0.08 + rand() * 0.84) * span;
      const len = 6 + Math.floor(rand() * 16);
      const zTop = zHi - rand() * 3;
      const p = wallFacePt(f.face, t, f.fixed, zTop);
      ctx.fillStyle = plastered
        ? 'rgba(88, 78, 58, 0.45)'
        : f.lit
          ? 'rgba(40, 34, 24, 0.40)'
          : 'rgba(22, 18, 12, 0.42)';
      ctx.fillRect(p.x, p.y, 1, len);
      if (rand() < 0.45) {
        ctx.fillStyle = 'rgba(78, 96, 44, 0.55)';
        ctx.fillRect(p.x, p.y, 1, Math.max(2, Math.floor(len * 0.4)));
      }
    }

    // Rising damp: oscurecimiento gradual y verdín en la base del muro
    if (z0 === 0) {
      const bands: Array<[number, number, string]> = [
        [5, 9, 'rgba(24, 20, 12, 0.20)'],
        [9, 13, 'rgba(24, 20, 12, 0.12)'],
        [13, 17, 'rgba(24, 20, 12, 0.06)']
      ];
      for (const [za, zb, col] of bands) {
        for (let c = 0; c < pxSpan; c++) {
          const t = f.a + (c + 0.5) / 32;
          const p = wallFacePt(f.face, t, f.fixed, za);
          ctx.fillStyle = col;
          ctx.fillRect(p.x, p.y - (zb - za), 1, zb - za);
        }
      }
    }

    // Parches de encalado desconchado: escasos, cálidos, con perfil escalonado y verdín al pie
    const wantPatch = variant % 2 === 1 ? rand() < 0.55 : rand() < 0.22;
    if (wantPatch && !plastered) {
      const wPx = 8 + Math.floor(rand() * 7);
      if (wPx + 4 <= pxSpan) {
        const tStart = f.a + (2 + rand() * (pxSpan - wPx - 4)) / 32;
        const zBase = zLo + 8 + rand() * Math.max(1, zHi - zLo - 30);
        const profile: number[] = [];
        let h = 6 + Math.floor(rand() * 4);
        for (let c = 0; c < wPx; c++) {
          h += Math.floor(rand() * 3) - 1;
          const edge = Math.min(c, wPx - 1 - c);
          profile.push(Math.max(2, Math.min(h, 4 + edge * 2)));
        }
        for (let c = 0; c < wPx; c++) {
          const t = tStart + c / 32;
          const hh = profile[c];
          const p = wallFacePt(f.face, t, f.fixed, zBase);
          // sombra proyectada (desnivel del enlucido)
          ctx.fillStyle = f.lit ? 'rgba(30, 24, 16, 0.55)' : 'rgba(14, 11, 7, 0.55)';
          ctx.fillRect(p.x, p.y - hh + 1, 1, hh + 1);
          // enlucido cálido con dos tonos
          ctx.fillStyle = f.lit ? '#b8a684' : '#8f836a';
          ctx.fillRect(p.x, p.y - hh, 1, hh);
          ctx.fillStyle = f.lit ? '#cdbc98' : '#a09478';
          ctx.fillRect(p.x, p.y - hh, 1, Math.max(1, Math.floor(hh / 3)));
          if (c % 3 === 1) {
            ctx.fillStyle = f.lit ? '#8f7e5e' : '#6f6450';
            ctx.fillRect(p.x, p.y - Math.floor(hh / 2), 1, 1);
          }
          if (c % 4 === 0 && zBase < 40) {
            ctx.fillStyle = 'rgba(76, 94, 42, 0.7)';
            ctx.fillRect(p.x, p.y - 1, 1, 2);
          }
        }
      }
    }
  }
}

/**
 * Dibuja un prisma isométrico exacto [u0,u1] x [v0,v1] x [z0,z1] en lienzo 64x116.
 * Incluye sillería/encalado, musgo en la base, sombra de contacto y cornisa superior.
 */
function drawIsoWallPrism(
  ctx: CanvasRenderingContext2D,
  u0: number,
  u1: number,
  v0: number,
  v1: number,
  z0: number,
  z1: number,
  opts: {
    plastered?: boolean;
    variant?: number;
    drawTop?: boolean;
    drawAO?: boolean;
    drawCornice?: boolean;
    toneShift?: number;
  }
): void {
  const plastered = opts.plastered ?? false;
  const variant = opts.variant ?? 0;
  const drawTop = opts.drawTop ?? true;
  const drawAO = opts.drawAO ?? z0 === 0;
  const drawCornice = opts.drawCornice ?? z1 >= WALL_HEIGHT - 1;
  const rand = makeRng((plastered ? 901 : 503) + variant * 137 + Math.round((u0 * 17 + v0 * 31) * 10));

  if (drawAO) {
    const pad = 0.05;
    fillIsoQuad(
      ctx,
      isoWallPt(Math.max(0, u0 - pad), Math.max(0, v0 - pad), 0),
      isoWallPt(Math.min(1, u1 + pad), Math.max(0, v0 - pad), 0),
      isoWallPt(Math.min(1, u1 + pad), Math.min(1, v1 + pad), 0),
      isoWallPt(Math.max(0, u0 - pad), Math.min(1, v1 + pad), 0),
      'rgba(18, 13, 9, 0.34)'
    );
  }

  // Cara frontal izquierda (v = v1, iluminada cálida)
  const flTL = isoWallPt(u0, v1, z1);
  const flTR = isoWallPt(u1, v1, z1);
  const flBR = isoWallPt(u1, v1, z0);
  const flBL = isoWallPt(u0, v1, z0);
  fillIsoQuad(ctx, flTL, flTR, flBR, flBL, plastered ? '#c8bea8' : '#85775e');

  // Cara frontal derecha (u = u1, sombra cálida)
  const frTL = isoWallPt(u1, v0, z1);
  const frTR = isoWallPt(u1, v1, z1);
  const frBR = isoWallPt(u1, v1, z0);
  const frBL = isoWallPt(u1, v0, z0);
  fillIsoQuad(ctx, frTL, frTR, frBR, frBL, plastered ? '#9c927d' : '#594e3c');

  if (plastered) {
    // Zócalo de piedra en la base (z = 0..24)
    const plinthTop = Math.min(z1, 24);
    if (z0 < plinthTop) {
      fillIsoQuad(
        ctx,
        isoWallPt(u0, v1, plinthTop),
        isoWallPt(u1, v1, plinthTop),
        flBR,
        flBL,
        '#7e7159'
      );
      fillIsoQuad(
        ctx,
        isoWallPt(u1, v0, plinthTop),
        isoWallPt(u1, v1, plinthTop),
        frBR,
        frBL,
        '#574c3b'
      );
      ctx.strokeStyle = '#473e30';
      ctx.lineWidth = 1;
      const pA = isoWallPt(u0, v1, plinthTop);
      const pB = isoWallPt(u1, v1, plinthTop);
      const pC = isoWallPt(u1, v0, plinthTop);
      ctx.beginPath();
      ctx.moveTo(pA.x, pA.y);
      ctx.lineTo(pB.x, pB.y);
      ctx.lineTo(pC.x, pC.y);
      ctx.stroke();
    }

    // Desconchones cálidos en el encalado
    const spanU = Math.max(0.1, u1 - u0);
    const spanV = Math.max(0.1, v1 - v0);
    const chipCount = Math.max(3, Math.round(12 * (spanU + spanV)));
    for (let i = 0; i < chipCount; i++) {
      const z = z0 + 26 + rand() * Math.max(4, z1 - z0 - 34);
      if (z >= z1 - 6) continue;
      if (i % 2 === 0 && spanU > 0.15) {
        const pu = u0 + 0.06 + rand() * (spanU - 0.12);
        const pt = isoWallPt(pu, v1, z);
        ctx.fillStyle = '#b0a48b';
        ctx.fillRect(Math.round(pt.x), Math.round(pt.y), 3, 2);
      } else if (spanV > 0.15) {
        const pv = v0 + 0.06 + rand() * (spanV - 0.12);
        const pt = isoWallPt(u1, pv, z);
        ctx.fillStyle = '#877c66';
        ctx.fillRect(Math.round(pt.x), Math.round(pt.y), 3, 2);
      }
    }
  } else {
    // Hiladas continuas alineadas por altura z (cada 10px)
    const leftTones = ['#948569', '#87785e', '#9e8f72', '#7d6f56'];
    const rightTones = ['#635744', '#584d3c', '#6c5f4a', '#4f4536'];
    const courseH = 10;
    const minRow = Math.floor(z0 / courseH);
    const maxRow = Math.ceil(z1 / courseH);

    for (let row = minRow; row < maxRow; row++) {
      const rz0 = Math.max(z0, row * courseH);
      const rz1 = Math.min(z1, (row + 1) * courseH);
      if (rz1 - rz0 < 2) continue;

      // Sub-bloques a lo largo de u
      const segU = row % 2 === 0 ? [0, 0.34, 0.68, 1] : [0, 0.2, 0.52, 0.82, 1];
      for (let b = 0; b < segU.length - 1; b++) {
        const bu0 = Math.max(u0, segU[b]);
        const bu1 = Math.min(u1, segU[b + 1]);
        if (bu1 - bu0 < 0.04) continue;
        const col = leftTones[(row * 3 + b + variant) % leftTones.length];
        fillIsoQuad(
          ctx,
          isoWallPt(bu0, v1, rz1),
          isoWallPt(bu1, v1, rz1),
          isoWallPt(bu1, v1, rz0),
          isoWallPt(bu0, v1, rz0),
          col
        );
        // Bisel superior del sillar
        const hlA = isoWallPt(bu0 + 0.02, v1, rz1 - 1);
        const hlB = isoWallPt(bu1 - 0.02, v1, rz1 - 1);
        ctx.strokeStyle = '#b0a081';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(hlA.x, hlA.y);
        ctx.lineTo(hlB.x, hlB.y);
        ctx.stroke();

        // Junta vertical interna
        if (bu1 < u1 - 0.01) {
          const jT = isoWallPt(bu1, v1, rz1);
          const jB = isoWallPt(bu1, v1, rz0);
          ctx.strokeStyle = '#383024';
          ctx.beginPath();
          ctx.moveTo(jT.x, jT.y);
          ctx.lineTo(jB.x, jB.y);
          ctx.stroke();
        }
      }

      // Sub-bloques a lo largo de v
      const segV = row % 2 === 0 ? [0, 0.34, 0.68, 1] : [0, 0.22, 0.54, 0.84, 1];
      for (let b = 0; b < segV.length - 1; b++) {
        const bv0 = Math.max(v0, segV[b]);
        const bv1 = Math.min(v1, segV[b + 1]);
        if (bv1 - bv0 < 0.04) continue;
        const col = rightTones[(row * 5 + b + variant) % rightTones.length];
        fillIsoQuad(
          ctx,
          isoWallPt(u1, bv0, rz1),
          isoWallPt(u1, bv1, rz1),
          isoWallPt(u1, bv1, rz0),
          isoWallPt(u1, bv0, rz0),
          col
        );
        const hlA = isoWallPt(u1, bv0 + 0.02, rz1 - 1);
        const hlB = isoWallPt(u1, bv1 - 0.02, rz1 - 1);
        ctx.strokeStyle = '#756752';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(hlA.x, hlA.y);
        ctx.lineTo(hlB.x, hlB.y);
        ctx.stroke();

        if (bv1 < v1 - 0.01) {
          const jT = isoWallPt(u1, bv1, rz1);
          const jB = isoWallPt(u1, bv1, rz0);
          ctx.strokeStyle = '#2d261c';
          ctx.beginPath();
          ctx.moveTo(jT.x, jT.y);
          ctx.lineTo(jB.x, jB.y);
          ctx.stroke();
        }
      }

      // Junta horizontal de hilada
      if (rz1 < z1 - 1) {
        const mL = isoWallPt(u0, v1, rz1);
        const mM = isoWallPt(u1, v1, rz1);
        const mR = isoWallPt(u1, v0, rz1);
        ctx.strokeStyle = '#383024';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(mL.x, mL.y);
        ctx.lineTo(mM.x, mM.y);
        ctx.lineTo(mR.x, mR.y);
        ctx.stroke();
      }
    }

    // Musgo en la base húmeda
    if (z0 === 0) {
      const mossN = variant === 1 ? 10 : 5;
      for (let i = 0; i < mossN; i++) {
        const lift = 1 + Math.floor(rand() * 11);
        const pt =
          i % 2 === 0
            ? isoWallPt(u0 + rand() * (u1 - u0), v1, lift)
            : isoWallPt(u1, v0 + rand() * (v1 - v0), lift);
        ctx.fillStyle = i % 3 === 0 ? '#5c6b39' : '#434f28';
        ctx.fillRect(Math.round(pt.x), Math.round(pt.y), 2, 2);
      }
    }
  }

  drawWallFaceDecor(ctx, rand, u0, u1, v0, v1, z0, z1, plastered, variant);

  // Sombra de contacto propia en z=0
  if (z0 === 0) {
    fillIsoQuad(
      ctx,
      isoWallPt(u0, v1, 4),
      isoWallPt(u1, v1, 4),
      flBR,
      flBL,
      'rgba(18, 13, 9, 0.36)'
    );
    fillIsoQuad(
      ctx,
      isoWallPt(u1, v0, 4),
      isoWallPt(u1, v1, 4),
      frBR,
      frBL,
      'rgba(18, 13, 9, 0.38)'
    );
  }

  // Cornisa superior moldurada + sombra debajo
  if (drawCornice) {
    fillIsoQuad(
      ctx,
      isoWallPt(u0, v1, z1 - 4),
      isoWallPt(u1, v1, z1 - 4),
      isoWallPt(u1, v1, z1 - 7),
      isoWallPt(u0, v1, z1 - 7),
      'rgba(18, 13, 9, 0.32)'
    );
    fillIsoQuad(
      ctx,
      isoWallPt(u1, v0, z1 - 4),
      isoWallPt(u1, v1, z1 - 4),
      isoWallPt(u1, v1, z1 - 7),
      isoWallPt(u1, v0, z1 - 7),
      'rgba(18, 13, 9, 0.32)'
    );
    fillIsoQuad(
      ctx,
      flTL,
      flTR,
      isoWallPt(u1, v1, z1 - 4),
      isoWallPt(u0, v1, z1 - 4),
      plastered ? '#b0a48c' : '#a6977b'
    );
    fillIsoQuad(
      ctx,
      frTL,
      frTR,
      isoWallPt(u1, v1, z1 - 4),
      isoWallPt(u1, v0, z1 - 4),
      plastered ? '#877d69' : '#736751'
    );
  }

  if (drawTop) {
    const t0 = isoWallPt(u0, v0, z1);
    const t1 = isoWallPt(u1, v0, z1);
    const t2 = isoWallPt(u1, v1, z1);
    const t3 = isoWallPt(u0, v1, z1);
    fillIsoQuad(ctx, t0, t1, t2, t3, plastered ? '#bfb49c' : '#b2a488');
    // Bisel iluminado NW y borde sombreado SE en la albardilla superior
    ctx.strokeStyle = plastered ? '#dcd3be' : '#cfc2a6';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(t3.x, t3.y);
    ctx.lineTo(t0.x, t0.y);
    ctx.lineTo(t1.x, t1.y);
    ctx.stroke();
    ctx.strokeStyle = plastered ? '#8c826e' : '#786b54';
    ctx.beginPath();
    ctx.moveTo(t1.x, t1.y);
    ctx.lineTo(t2.x, t2.y);
    ctx.lineTo(t3.x, t3.y);
    ctx.stroke();
    // Junta de losa de coronación
    if (u1 - u0 > 0.45) {
      const m0 = isoWallPt((u0 + u1) * 0.5, v0, z1);
      const m1 = isoWallPt((u0 + u1) * 0.5, v1, z1);
      ctx.strokeStyle = 'rgba(60, 52, 40, 0.38)';
      ctx.beginPath();
      ctx.moveTo(m0.x, m0.y);
      ctx.lineTo(m1.x, m1.y);
      ctx.stroke();
    } else if (v1 - v0 > 0.45) {
      const m0 = isoWallPt(u0, (v0 + v1) * 0.5, z1);
      const m1 = isoWallPt(u1, (v0 + v1) * 0.5, z1);
      ctx.strokeStyle = 'rgba(60, 52, 40, 0.38)';
      ctx.beginPath();
      ctx.moveTo(m0.x, m0.y);
      ctx.lineTo(m1.x, m1.y);
      ctx.stroke();
    }
  }
}

/**
 * Muro alto y fino auto-tiling (16 máscaras: 1=N(gy-1), 2=E(gx+1), 4=S(gy+1), 8=W(gx-1)).
 * Tamaño 64x116, centro de suelo en (32, 100), altura 84px.
 */
function drawAutoTiledWall(
  ctx: CanvasRenderingContext2D,
  mask: number,
  plastered: boolean,
  variant = 0
): void {
  const a = 0.5 - WALL_THICK_HALF; // 0.22
  const b = 0.5 + WALL_THICK_HALF; // 0.78
  const hasN = (mask & 1) !== 0;
  const hasE = (mask & 2) !== 0;
  const hasS = (mask & 4) !== 0;
  const hasW = (mask & 8) !== 0;

  if ((hasE || hasW) && !hasN && !hasS) {
    const u0 = hasW ? 0 : a;
    const u1 = hasE ? 1 : b;
    drawIsoWallPrism(ctx, u0, u1, a, b, 0, WALL_HEIGHT, { plastered, variant, drawTop: true });
    // Bisel superior sin cortar extremos conectados
    ctx.strokeStyle = '#d6cab0';
    ctx.lineWidth = 1;
    const nL = isoWallPt(u0, a, WALL_HEIGHT);
    const nR = isoWallPt(u1, a, WALL_HEIGHT);
    ctx.beginPath();
    ctx.moveTo(nL.x, nL.y);
    ctx.lineTo(nR.x, nR.y);
    ctx.stroke();
    ctx.strokeStyle = '#524838';
    const sL = isoWallPt(u0, b, WALL_HEIGHT);
    const sR = isoWallPt(u1, b, WALL_HEIGHT);
    ctx.beginPath();
    ctx.moveTo(sL.x, sL.y);
    ctx.lineTo(sR.x, sR.y);
    ctx.stroke();
    return;
  }

  if ((hasN || hasS) && !hasE && !hasW) {
    const v0 = hasN ? 0 : a;
    const v1 = hasS ? 1 : b;
    drawIsoWallPrism(ctx, a, b, v0, v1, 0, WALL_HEIGHT, { plastered, variant, drawTop: true });
    ctx.strokeStyle = '#d6cab0';
    ctx.lineWidth = 1;
    const wT = isoWallPt(a, v0, WALL_HEIGHT);
    const wB = isoWallPt(a, v1, WALL_HEIGHT);
    ctx.beginPath();
    ctx.moveTo(wT.x, wT.y);
    ctx.lineTo(wB.x, wB.y);
    ctx.stroke();
    ctx.strokeStyle = '#524838';
    const eT = isoWallPt(b, v0, WALL_HEIGHT);
    const eB = isoWallPt(b, v1, WALL_HEIGHT);
    ctx.beginPath();
    ctx.moveTo(eT.x, eT.y);
    ctx.lineTo(eB.x, eB.y);
    ctx.stroke();
    return;
  }

  // Esquina, cruce en T o cruz completa: brazos en orden pintor + remate superior unificado
  if (hasN) drawIsoWallPrism(ctx, a, b, 0, a, 0, WALL_HEIGHT, { plastered, variant, drawTop: false });
  if (hasW) drawIsoWallPrism(ctx, 0, a, a, b, 0, WALL_HEIGHT, { plastered, variant, drawTop: false });
  drawIsoWallPrism(ctx, a, b, a, b, 0, WALL_HEIGHT, { plastered, variant, drawTop: false });
  if (hasE) drawIsoWallPrism(ctx, b, 1, a, b, 0, WALL_HEIGHT, { plastered, variant, drawTop: false });
  if (hasS) drawIsoWallPrism(ctx, a, b, b, 1, 0, WALL_HEIGHT, { plastered, variant, drawTop: false });

  // Tapa superior unificada sin costuras interiores
  const topCol = plastered ? '#bfb49c' : '#b2a488';
  if (hasN) fillIsoQuad(ctx, isoWallPt(a, 0, WALL_HEIGHT), isoWallPt(b, 0, WALL_HEIGHT), isoWallPt(b, a, WALL_HEIGHT), isoWallPt(a, a, WALL_HEIGHT), topCol);
  if (hasW) fillIsoQuad(ctx, isoWallPt(0, a, WALL_HEIGHT), isoWallPt(a, a, WALL_HEIGHT), isoWallPt(a, b, WALL_HEIGHT), isoWallPt(0, b, WALL_HEIGHT), topCol);
  fillIsoQuad(ctx, isoWallPt(a, a, WALL_HEIGHT), isoWallPt(b, a, WALL_HEIGHT), isoWallPt(b, b, WALL_HEIGHT), isoWallPt(a, b, WALL_HEIGHT), topCol);
  if (hasE) fillIsoQuad(ctx, isoWallPt(b, a, WALL_HEIGHT), isoWallPt(1, a, WALL_HEIGHT), isoWallPt(1, b, WALL_HEIGHT), isoWallPt(b, b, WALL_HEIGHT), topCol);
  if (hasS) fillIsoQuad(ctx, isoWallPt(a, b, WALL_HEIGHT), isoWallPt(b, b, WALL_HEIGHT), isoWallPt(b, 1, WALL_HEIGHT), isoWallPt(a, 1, WALL_HEIGHT), topCol);

  // Silueta superior limpia
  ctx.strokeStyle = '#d6cab0';
  ctx.lineWidth = 1;
  ctx.beginPath();
  if (!hasN) {
    const p1 = isoWallPt(a, a, WALL_HEIGHT);
    const p2 = isoWallPt(b, a, WALL_HEIGHT);
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
  }
  if (!hasW) {
    const p1 = isoWallPt(a, a, WALL_HEIGHT);
    const p2 = isoWallPt(a, b, WALL_HEIGHT);
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
  }
  if (hasW) {
    const p1 = isoWallPt(0, a, WALL_HEIGHT);
    const p2 = isoWallPt(a, a, WALL_HEIGHT);
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
  }
  if (hasE) {
    const p1 = isoWallPt(b, a, WALL_HEIGHT);
    const p2 = isoWallPt(1, a, WALL_HEIGHT);
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
  }
  if (hasN) {
    const p1 = isoWallPt(a, 0, WALL_HEIGHT);
    const p2 = isoWallPt(a, a, WALL_HEIGHT);
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
  }
  ctx.stroke();
}

/**
 * Alfombra carmesí aterciopelada de Biblioteca con patrón damasco sutil (sin cruces amarillas) (64x36).
 */
function drawLibraryCarpetVariant(ctx: CanvasRenderingContext2D, variant: number): void {
  const rand = makeRng(211 + variant * 83);
  drawSlabThickness(ctx, '#4f191d', '#3b1215');
  fillIsoDiamondPixels(ctx, 32, 0, '#78252c');

  // Brocado continuo tono sobre tono (sin marco cerrado por losa para evitar efecto felpudo)
  const motifs = [
    { u: 0.5, v: 0.5 },
    { u: 0.25, v: 0.25 },
    { u: 0.75, v: 0.25 },
    { u: 0.25, v: 0.75 },
    { u: 0.75, v: 0.75 }
  ];
  for (const m of motifs) {
    const pt = isoDiamondPoint(m.u, m.v);
    ctx.fillStyle = '#631c22';
    ctx.fillRect(pt.x - 3, pt.y - 1, 6, 3);
    ctx.fillStyle = '#8f323a';
    ctx.fillRect(pt.x - 2, pt.y, 4, 1);
  }

  // Remate dorado sutil en el medallón central
  const c = isoDiamondPoint(0.5, 0.5);
  ctx.fillStyle = '#c49645';
  ctx.fillRect(c.x - 1, c.y, 2, 1);
  if (variant % 2 === 0) {
    ctx.fillStyle = '#e0ba67';
    ctx.fillRect(c.x, c.y - 1, 1, 3);
  }

  // Trama de telar / urdimbre textil continua
  for (let i = 0; i < 42; i++) {
    const pt = isoDiamondPoint(0.05 + rand() * 0.9, 0.05 + rand() * 0.9);
    ctx.fillStyle = i % 3 === 0 ? '#641d23' : i % 3 === 1 ? '#8c3139' : '#702229';
    ctx.fillRect(pt.x, pt.y, i % 4 === 0 ? 2 : 1, 1);
  }
}

/**
 * Puerta medieval homogénea con arco de medio punto redondeado, intradós 3D y cierre superior (64x116).
 */
function drawIsoDoor(
  ctx: CanvasRenderingContext2D,
  axis: 'x' | 'y',
  mode: 'single' | 'start' | 'end' | 'bridge',
  plastered = false
): void {
  const a = 0.5 - WALL_THICK_HALF; // 0.22
  const b = 0.5 + WALL_THICK_HALF; // 0.78
  const impostZ = 34;
  const wallBaseCol = plastered ? (axis === 'x' ? '#c8bea8' : '#9c927d') : (axis === 'x' ? '#85775e' : '#594e3c');
  const intradosCol = '#382f23';

  const drawOakLeaf = (u0: number, u1: number, v0: number, v1: number) => {
    const leafMain = plastered ? '#274736' : '#694225';
    const leafShade = plastered ? '#1b3326' : '#472c18';
    const leafTop = plastered ? '#345c46' : '#7d502e';
    fillIsoQuad(ctx, isoWallPt(u0, v1, 38), isoWallPt(u1, v1, 38), isoWallPt(u1, v1, 2), isoWallPt(u0, v1, 2), leafMain);
    fillIsoQuad(ctx, isoWallPt(u1, v0, 38), isoWallPt(u1, v1, 38), isoWallPt(u1, v1, 2), isoWallPt(u1, v0, 2), leafShade);
    fillIsoQuad(ctx, isoWallPt(u0, v0, 38), isoWallPt(u1, v0, 38), isoWallPt(u1, v1, 38), isoWallPt(u0, v1, 38), leafTop);
    ctx.strokeStyle = '#181a1f';
    ctx.lineWidth = 1.5;
    for (const hz of [11, 23, 33]) {
      const hA = isoWallPt(u1, v0 + 0.03, hz);
      const hB = isoWallPt(u1, v1 - 0.03, hz);
      ctx.beginPath();
      ctx.moveTo(hA.x, hA.y);
      ctx.lineTo(hB.x, hB.y);
      ctx.stroke();
    }
  };

  // Curva paramétrica de arco de medio punto para single (0.16..0.84) o doble (0.15..1.85)
  const sampleArch = (
    uStart: number,
    uEnd: number,
    t0: number,
    t1: number,
    rise: number,
    steps: number
  ): { u: number; z: number }[] => {
    const pts: { u: number; z: number }[] = [];
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const t = t0 + (t1 - t0) * f;
      const u = uStart + (uEnd - uStart) * f;
      const z = impostZ + rise * Math.sin(Math.PI * t);
      pts.push({ u, z });
    }
    return pts;
  };

  if (axis === 'x') {
    const hasStartJamb = mode === 'single' || mode === 'start';
    const hasEndJamb = mode === 'single' || mode === 'end';

    if (hasStartJamb) {
      drawIsoWallPrism(ctx, 0, 0.16, a, b, 0, impostZ, { plastered, variant: 0, drawTop: false, drawCornice: false });
      drawOakLeaf(0.16, 0.23, 0.08, 0.48);
    }
    if (hasEndJamb) {
      if (mode === 'end') {
        drawOakLeaf(0.77, 0.84, 0.08, 0.48);
      }
      drawIsoWallPrism(ctx, 0.84, 1.0, a, b, 0, impostZ, { plastered, variant: 0, drawTop: false, drawCornice: false });
    }

    const archPts =
      mode === 'single'
        ? sampleArch(0.16, 0.84, 0, 1, 16, 10)
        : mode === 'start'
          ? sampleArch(0.16, 1.0, 0, 0.5, 18, 8)
          : mode === 'end'
            ? sampleArch(0.0, 0.84, 0.5, 1, 18, 8)
            : [{ u: 0, z: 52 }, { u: 1, z: 52 }];

    // 1. Intradós 3D sombreado bajo la bóveda redondeada
    for (let i = 0; i < archPts.length - 1; i++) {
      const p0 = archPts[i];
      const p1 = archPts[i + 1];
      fillIsoQuad(
        ctx,
        isoWallPt(p0.u, a, p0.z),
        isoWallPt(p1.u, a, p1.z),
        isoWallPt(p1.u, b, p1.z),
        isoWallPt(p0.u, b, p0.z),
        intradosCol
      );
    }

    // 2. Muro superior sólido desde el arco redondeado hasta z = 84
    ctx.beginPath();
    const topL = isoWallPt(0, b, WALL_HEIGHT);
    const topR = isoWallPt(1, b, WALL_HEIGHT);
    ctx.moveTo(topL.x, topL.y);
    ctx.lineTo(topR.x, topR.y);
    if (hasEndJamb) {
      const jR = isoWallPt(1, b, impostZ);
      ctx.lineTo(jR.x, jR.y);
    }
    for (let i = archPts.length - 1; i >= 0; i--) {
      const pt = isoWallPt(archPts[i].u, b, archPts[i].z);
      ctx.lineTo(pt.x, pt.y);
    }
    if (hasStartJamb) {
      const jL = isoWallPt(0, b, impostZ);
      ctx.lineTo(jL.x, jL.y);
    }
    ctx.closePath();
    ctx.fillStyle = wallBaseCol;
    ctx.fill();

    // 3. Dovelas redondeadas en piedra alrededor del arco
    for (let i = 0; i < archPts.length - 1; i++) {
      const p0 = archPts[i];
      const p1 = archPts[i + 1];
      const col = i % 2 === 0 ? '#b5a689' : '#7b6e57';
      fillIsoQuad(
        ctx,
        isoWallPt(p0.u, b, p0.z + 4),
        isoWallPt(p1.u, b, p1.z + 4),
        isoWallPt(p1.u, b, p1.z),
        isoWallPt(p0.u, b, p0.z),
        col
      );
    }

    // Hiladas / cornisa superior desde z = 64..84 para empalmar con los muros contiguos
    drawIsoWallPrism(ctx, 0, 1, a, b, 64, WALL_HEIGHT, {
      plastered,
      variant: 0,
      drawTop: true,
      drawAO: false,
      drawCornice: true
    });

    // Perfil del intradós
    ctx.strokeStyle = '#383024';
    ctx.lineWidth = 1;
    ctx.beginPath();
    archPts.forEach((p, idx) => {
      const sp = isoWallPt(p.u, b, p.z);
      if (idx === 0) ctx.moveTo(sp.x, sp.y);
      else ctx.lineTo(sp.x, sp.y);
    });
    ctx.stroke();

    ctx.strokeStyle = '#d6cab0';
    const nL = isoWallPt(0, a, WALL_HEIGHT);
    const nR = isoWallPt(1, a, WALL_HEIGHT);
    ctx.beginPath();
    ctx.moveTo(nL.x, nL.y);
    ctx.lineTo(nR.x, nR.y);
    ctx.stroke();
  } else {
    const hasStartJamb = mode === 'single' || mode === 'start';
    const hasEndJamb = mode === 'single' || mode === 'end';

    if (hasStartJamb) {
      drawIsoWallPrism(ctx, a, b, 0, 0.16, 0, impostZ, { plastered, variant: 0, drawTop: false, drawCornice: false });
      drawOakLeaf(0.08, 0.48, 0.16, 0.23);
    }
    if (hasEndJamb) {
      if (mode === 'end') {
        drawOakLeaf(0.08, 0.48, 0.77, 0.84);
      }
      drawIsoWallPrism(ctx, a, b, 0.84, 1.0, 0, impostZ, { plastered, variant: 0, drawTop: false, drawCornice: false });
    }

    const archPts =
      mode === 'single'
        ? sampleArch(0.16, 0.84, 0, 1, 16, 10)
        : mode === 'start'
          ? sampleArch(0.16, 1.0, 0, 0.5, 18, 8)
          : mode === 'end'
            ? sampleArch(0.0, 0.84, 0.5, 1, 18, 8)
            : [{ u: 0, z: 52 }, { u: 1, z: 52 }];

    // 1. Intradós 3D visible hacia la izquierda (-u)
    for (let i = 0; i < archPts.length - 1; i++) {
      const p0 = archPts[i];
      const p1 = archPts[i + 1];
      fillIsoQuad(
        ctx,
        isoWallPt(a, p0.u, p0.z),
        isoWallPt(a, p1.u, p1.z),
        isoWallPt(b, p1.u, p1.z),
        isoWallPt(b, p0.u, p0.z),
        intradosCol
      );
    }

    // 2. Muro superior sólido desde el arco hasta z = 84
    ctx.beginPath();
    const topL = isoWallPt(b, 0, WALL_HEIGHT);
    const topR = isoWallPt(b, 1, WALL_HEIGHT);
    ctx.moveTo(topL.x, topL.y);
    ctx.lineTo(topR.x, topR.y);
    if (hasEndJamb) {
      const jR = isoWallPt(b, 1, impostZ);
      ctx.lineTo(jR.x, jR.y);
    }
    for (let i = archPts.length - 1; i >= 0; i--) {
      const pt = isoWallPt(b, archPts[i].u, archPts[i].z);
      ctx.lineTo(pt.x, pt.y);
    }
    if (hasStartJamb) {
      const jL = isoWallPt(b, 0, impostZ);
      ctx.lineTo(jL.x, jL.y);
    }
    ctx.closePath();
    ctx.fillStyle = wallBaseCol;
    ctx.fill();

    // 3. Dovelas del arco
    for (let i = 0; i < archPts.length - 1; i++) {
      const p0 = archPts[i];
      const p1 = archPts[i + 1];
      const col = i % 2 === 0 ? '#85775e' : '#4f4536';
      fillIsoQuad(
        ctx,
        isoWallPt(b, p0.u, p0.z + 4),
        isoWallPt(b, p1.u, p1.z + 4),
        isoWallPt(b, p1.u, p1.z),
        isoWallPt(b, p0.u, p0.z),
        col
      );
    }

    drawIsoWallPrism(ctx, a, b, 0, 1, 64, WALL_HEIGHT, {
      plastered,
      variant: 0,
      drawTop: true,
      drawAO: false,
      drawCornice: true
    });

    ctx.strokeStyle = '#2d261c';
    ctx.lineWidth = 1;
    ctx.beginPath();
    archPts.forEach((p, idx) => {
      const sp = isoWallPt(b, p.u, p.z);
      if (idx === 0) ctx.moveTo(sp.x, sp.y);
      else ctx.lineTo(sp.x, sp.y);
    });
    ctx.stroke();

    ctx.strokeStyle = '#d6cab0';
    const wT = isoWallPt(a, 0, WALL_HEIGHT);
    const wB = isoWallPt(a, 1, WALL_HEIGHT);
    ctx.beginPath();
    ctx.moveTo(wT.x, wT.y);
    ctx.lineTo(wB.x, wB.y);
    ctx.stroke();
  }
}

/**
 * Esquina en arco del claustro (64x104, centro base en (32, 88)).
 * Comparte exactamente el pretil calado, columnilla, imposta, arco y cornisa de drawCloisterArch
 * para que las esquinas sean visualmente continuas con el resto de la arquería.
 */
// Helpers unificados de proyección isométrica 3D para arcos y esquinas del Claustro (64x104, base (32, 88))
const CLOISTER_A = 0.3125;
const CLOISTER_B = 0.6875;
const CLOISTER_PARAPET_H = 16;
const CLOISTER_COL_Z = 44;
const CLOISTER_WALL_H = 70;

function cloisterPt(u: number, v: number, z: number): { x: number; y: number } {
  return {
    x: 32 + (u - v) * 32,
    y: 72 + (u + v) * 16 - z
  };
}

function drawCloisterColumnAt(
  ctx: CanvasRenderingContext2D,
  u: number,
  v: number,
  zBot: number,
  zTop: number,
  radius = 3.5
): void {
  const bot = cloisterPt(u, v, zBot);
  const top = cloisterPt(u, v, zTop);
  const cx = Math.round(bot.x);
  const by = Math.round(bot.y);
  const ty = Math.round(top.y);
  const h = Math.max(8, by - ty);
  const r = Math.round(radius);

  const drawIsoCap = (cy: number, rx: number, ry: number, thick: number, topC: string, leftC: string, rightC: string) => {
    ctx.beginPath();
    ctx.moveTo(cx, cy - ry);
    ctx.lineTo(cx + rx, cy);
    ctx.lineTo(cx, cy + ry);
    ctx.lineTo(cx - rx, cy);
    ctx.closePath();
    ctx.fillStyle = topC;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - rx, cy);
    ctx.lineTo(cx, cy + ry);
    ctx.lineTo(cx, cy + ry + thick);
    ctx.lineTo(cx - rx, cy + thick);
    ctx.closePath();
    ctx.fillStyle = leftC;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx, cy + ry);
    ctx.lineTo(cx + rx, cy);
    ctx.lineTo(cx + rx, cy + thick);
    ctx.lineTo(cx, cy + ry + thick);
    ctx.closePath();
    ctx.fillStyle = rightC;
    ctx.fill();
  };

  // Basa isométrica 3D en diamante (3 caras) + toro cilíndrico
  drawIsoCap(by - 2, r + 2.5, (r + 2.5) * 0.5, 2.5, '#b5a584', '#85775c', '#574e3c');

  // Fuste cilíndrico con gradiente volumétrico curvo NW->SE
  const fGrad = ctx.createLinearGradient(cx - r, 0, cx + r, 0);
  fGrad.addColorStop(0, '#787266');
  fGrad.addColorStop(0.28, '#e3ddd0');
  fGrad.addColorStop(0.65, '#999284');
  fGrad.addColorStop(1, '#4a453c');
  ctx.fillStyle = fGrad;
  ctx.fillRect(cx - r, ty, r * 2, h - 2);
  ctx.beginPath();
  ctx.ellipse(cx, by - 2, r, r * 0.45, 0, 0, Math.PI);
  ctx.fill();
  // Anillo de tambor curvo
  ctx.strokeStyle = 'rgba(64, 58, 48, 0.55)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(cx, ty + Math.floor(h * 0.5), r, r * 0.4, 0, 0, Math.PI);
  ctx.stroke();

  // Capitel isométrico 3D escalonado (ábaco + equino con volumen real)
  drawIsoCap(ty - 1, r + 1.6, (r + 1.6) * 0.5, 2.2, '#c4b188', '#917f5c', '#61543c');
  drawIsoCap(ty - 4, r + 2.8, (r + 2.8) * 0.5, 2.5, '#e0cfa6', '#ad9970', '#736447');
}

function drawCloisterSpandrelStones(
  ctx: CanvasRenderingContext2D,
  axis: 'x' | 'y',
  s0: number,
  s1: number,
  zBot: number,
  zTop: number
): void {
  const face = CLOISTER_B;
  ctx.strokeStyle = axis === 'x' ? 'rgba(54, 45, 34, 0.42)' : 'rgba(38, 31, 22, 0.45)';
  ctx.lineWidth = 1;
  for (let z = zBot + 8; z < zTop - 2; z += 9) {
    const p0 = axis === 'x' ? cloisterPt(s0, face, z) : cloisterPt(face, s0, z);
    const p1 = axis === 'x' ? cloisterPt(s1, face, z) : cloisterPt(face, s1, z);
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(p1.x, p1.y);
    ctx.stroke();
  }
  const mid = (s0 + s1) * 0.5;
  const v0 = axis === 'x' ? cloisterPt(mid, face, zBot + 8) : cloisterPt(face, mid, zBot + 8);
  const v1 = axis === 'x' ? cloisterPt(mid, face, zBot + 17) : cloisterPt(face, mid, zBot + 17);
  ctx.beginPath();
  ctx.moveTo(v0.x, v0.y);
  ctx.lineTo(v1.x, v1.y);
  ctx.stroke();
}

/**
 * Pilar de esquina del Claustro 100% simétrico y enrasado con arch_x y arch_y (64x104, base en (32, 88)).
 */
function drawCloisterCorner(
  ctx: CanvasRenderingContext2D,
  connectSouth: boolean,
  connectNorth: boolean,
  connectEast = false,
  connectWest = false
): void {
  const a = CLOISTER_A;
  const b = CLOISTER_B;
  const pH = CLOISTER_PARAPET_H;
  const colZ = CLOISTER_COL_Z;
  const h = CLOISTER_WALL_H;

  // Sombra de contacto en el suelo
  fillIsoQuad(
    ctx,
    cloisterPt((connectWest ? 0 : a) - 0.04, (connectNorth ? 0 : a) - 0.04, 0),
    cloisterPt((connectEast ? 1 : b) + 0.04, (connectNorth ? 0 : a) - 0.04, 0),
    cloisterPt((connectEast ? 1 : b) + 0.04, (connectSouth ? 1 : b) + 0.04, 0),
    cloisterPt((connectWest ? 0 : a) - 0.04, (connectSouth ? 1 : b) + 0.04, 0),
    'rgba(18, 13, 9, 0.30)'
  );

  // Brazo oeste (u: 0..a)
  if (connectWest) {
    fillIsoQuad(ctx, cloisterPt(0, b, pH), cloisterPt(a, b, pH), cloisterPt(a, b, 0), cloisterPt(0, b, 0), '#8c7d62');
    fillIsoQuad(ctx, cloisterPt(0, a, pH), cloisterPt(a, a, pH), cloisterPt(a, b, pH), cloisterPt(0, b, pH), '#c2b393');
    fillIsoQuad(ctx, cloisterPt(0, b, h), cloisterPt(a, b, h), cloisterPt(a, b, colZ), cloisterPt(0, b, colZ), '#998b70');
    drawCloisterSpandrelStones(ctx, 'x', 0, a, colZ, h);
    fillIsoQuad(ctx, cloisterPt(0, a, h), cloisterPt(a, a, h), cloisterPt(a, b, h), cloisterPt(0, b, h), '#d4dde6');
  }

  // Brazo norte (v: 0..a)
  if (connectNorth) {
    fillIsoQuad(ctx, cloisterPt(b, 0, pH), cloisterPt(b, a, pH), cloisterPt(b, a, 0), cloisterPt(b, 0, 0), '#695d48');
    fillIsoQuad(ctx, cloisterPt(a, 0, pH), cloisterPt(b, 0, pH), cloisterPt(b, a, pH), cloisterPt(a, a, pH), '#c2b393');
    fillIsoQuad(ctx, cloisterPt(b, 0, h), cloisterPt(b, a, h), cloisterPt(b, a, colZ), cloisterPt(b, 0, colZ), '#786b54');
    drawCloisterSpandrelStones(ctx, 'y', 0, a, colZ, h);
    fillIsoQuad(ctx, cloisterPt(a, 0, h), cloisterPt(b, 0, h), cloisterPt(b, a, h), cloisterPt(a, a, h), '#d4dde6');
  }

  // 1. Pretil inferior de ambos brazos (sin solapar el interior de la L en v=a..b)
  if (connectEast) {
    fillIsoQuad(ctx, cloisterPt(a, b, pH), cloisterPt(1.03, b, pH), cloisterPt(1.03, b, 0), cloisterPt(a, b, 0), '#8c7d62');
    fillIsoQuad(ctx, cloisterPt(b + 0.03, b, pH - 4), cloisterPt(0.97, b, pH - 4), cloisterPt(0.97, b, 3), cloisterPt(b + 0.03, b, 3), '#332a1f');
    for (const uBal of [0.76, 0.89]) {
      const bp = cloisterPt(uBal, b, pH - 4);
      ctx.fillStyle = '#b8a888';
      ctx.fillRect(Math.round(bp.x) - 1, Math.round(bp.y), 3, 9);
    }
    fillIsoQuad(ctx, cloisterPt(a, a, pH), cloisterPt(1.03, a, pH), cloisterPt(1.03, b, pH), cloisterPt(a, b, pH), '#c2b393');
  }
  if (connectSouth) {
    fillIsoQuad(ctx, cloisterPt(b, b, pH), cloisterPt(b, 1.03, pH), cloisterPt(b, 1.03, 0), cloisterPt(b, b, 0), '#695d48');
    fillIsoQuad(ctx, cloisterPt(b, b + 0.03, pH - 4), cloisterPt(b, 0.97, pH - 4), cloisterPt(b, 0.97, 3), cloisterPt(b, b + 0.03, 3), '#292118');
    for (const vBal of [0.76, 0.89]) {
      const bp = cloisterPt(b, vBal, pH - 4);
      ctx.fillStyle = '#998b70';
      ctx.fillRect(Math.round(bp.x) - 1, Math.round(bp.y), 3, 9);
    }
    fillIsoQuad(ctx, cloisterPt(a, a, pH), cloisterPt(b, a, pH), cloisterPt(b, 1.03, pH), cloisterPt(a, 1.03, pH), '#c2b393');
  }

  // 2. Columnilla de esquina ANTES de las enjutas superiores, para que los arcos tapen la parte alta del capitel
  drawCloisterColumnAt(ctx, 0.5, 0.5, pH, colZ, 4);

  // 3. Arcos superiores de ambos brazos (tapan la parte superior del capitel de esquina)
  if (connectEast) {
    const eTop0 = cloisterPt(b, b, h);
    const eTop1 = cloisterPt(1.03, b, h);
    const eSpr0 = cloisterPt(b, b, colZ);
    const eSpr1 = cloisterPt(1.03, b, colZ);
    const ePeak = cloisterPt(0.85, b, colZ + 18);
    const eBack0 = cloisterPt(b, a, colZ);
    const eBack1 = cloisterPt(1.03, a, colZ);
    const eBackPeak = cloisterPt(0.85, a, colZ + 18);
    ctx.beginPath();
    ctx.moveTo(eSpr0.x, eSpr0.y);
    ctx.quadraticCurveTo(ePeak.x, ePeak.y, eSpr1.x, eSpr1.y);
    ctx.lineTo(eBack1.x, eBack1.y);
    ctx.quadraticCurveTo(eBackPeak.x, eBackPeak.y, eBack0.x, eBack0.y);
    ctx.closePath();
    ctx.fillStyle = '#3a3125';
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(eTop0.x, eTop0.y);
    ctx.lineTo(eTop1.x, eTop1.y);
    ctx.lineTo(eSpr1.x, eSpr1.y);
    ctx.quadraticCurveTo(ePeak.x, ePeak.y, eSpr0.x, eSpr0.y);
    ctx.closePath();
    ctx.fillStyle = '#998b70';
    ctx.fill();
    ctx.clip();
    drawCloisterSpandrelStones(ctx, 'x', b, 1.03, colZ, h);
    ctx.restore();
    ctx.strokeStyle = '#3e3528';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(eSpr0.x, eSpr0.y);
    ctx.quadraticCurveTo(ePeak.x, ePeak.y, eSpr1.x, eSpr1.y);
    ctx.stroke();
  }

  if (connectSouth) {
    const sTop0 = cloisterPt(b, b, h);
    const sTop1 = cloisterPt(b, 1.03, h);
    const sSpr0 = cloisterPt(b, b, colZ);
    const sSpr1 = cloisterPt(b, 1.03, colZ);
    const sPeak = cloisterPt(b, 0.85, colZ + 18);
    const sBack0 = cloisterPt(a, b, colZ);
    const sBack1 = cloisterPt(a, 1.03, colZ);
    const sBackPeak = cloisterPt(a, 0.85, colZ + 18);
    ctx.beginPath();
    ctx.moveTo(sSpr0.x, sSpr0.y);
    ctx.quadraticCurveTo(sPeak.x, sPeak.y, sSpr1.x, sSpr1.y);
    ctx.lineTo(sBack1.x, sBack1.y);
    ctx.quadraticCurveTo(sBackPeak.x, sBackPeak.y, sBack0.x, sBack0.y);
    ctx.closePath();
    ctx.fillStyle = '#2b231a';
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(sTop0.x, sTop0.y);
    ctx.lineTo(sTop1.x, sTop1.y);
    ctx.lineTo(sSpr1.x, sSpr1.y);
    ctx.quadraticCurveTo(sPeak.x, sPeak.y, sSpr0.x, sSpr0.y);
    ctx.closePath();
    ctx.fillStyle = '#786b54';
    ctx.fill();
    ctx.clip();
    drawCloisterSpandrelStones(ctx, 'y', b, 1.03, colZ, h);
    ctx.restore();
    ctx.strokeStyle = '#332b20';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(sSpr0.x, sSpr0.y);
    ctx.quadraticCurveTo(sPeak.x, sPeak.y, sSpr1.x, sSpr1.y);
    ctx.stroke();
  }

  // Dado central solo en caras que no continúan en brazo curvo, para no tapar el arranque de los arcos
  if (!connectSouth) {
    fillIsoQuad(ctx, cloisterPt(a, b, h), cloisterPt(b, b, h), cloisterPt(b, b, colZ), cloisterPt(a, b, colZ), '#998b70');
  }
  if (!connectEast) {
    fillIsoQuad(ctx, cloisterPt(b, a, h), cloisterPt(b, b, h), cloisterPt(b, b, colZ), cloisterPt(b, a, colZ), '#786b54');
  }

  // Coronación nevada unificada al final en una sola L limpia sin escalones
  fillIsoQuad(ctx, cloisterPt(a, a, h), cloisterPt(b, a, h), cloisterPt(b, b, h), cloisterPt(a, b, h), '#d4dde6');
  fillIsoQuad(ctx, cloisterPt(a + 0.05, a + 0.05, h), cloisterPt(b - 0.05, a + 0.05, h), cloisterPt(b - 0.05, b - 0.05, h), cloisterPt(a + 0.05, b - 0.05, h), '#ebf1f6');
  if (connectEast) {
    fillIsoQuad(ctx, cloisterPt(b, a, h), cloisterPt(1.03, a, h), cloisterPt(1.03, b, h), cloisterPt(b, b, h), '#d4dde6');
    fillIsoQuad(ctx, cloisterPt(b - 0.05, a + 0.05, h), cloisterPt(1.02, a + 0.05, h), cloisterPt(1.02, b - 0.05, h), cloisterPt(b - 0.05, b - 0.05, h), '#ebf1f6');
  }
  if (connectSouth) {
    fillIsoQuad(ctx, cloisterPt(a, b, h), cloisterPt(b, b, h), cloisterPt(b, 1.03, h), cloisterPt(a, 1.03, h), '#d4dde6');
    fillIsoQuad(ctx, cloisterPt(a + 0.05, b - 0.05, h), cloisterPt(b - 0.05, b - 0.05, h), cloisterPt(b - 0.05, 1.02, h), cloisterPt(a + 0.05, 1.02, h), '#ebf1f6');
  }

  // Aristas nítidas en ángulo de 90 grados (cornisa, esquina vertical superior y pretil)
  ctx.strokeStyle = '#4f4536';
  ctx.lineWidth = 1;
  ctx.beginPath();
  const cTop = cloisterPt(b, b, h);
  const cCol = cloisterPt(b, b, colZ);
  const cParTop = cloisterPt(b, b, pH);
  const cParBot = cloisterPt(b, b, 0);
  ctx.moveTo(cTop.x, cTop.y);
  ctx.lineTo(cCol.x, cCol.y);
  ctx.moveTo(cParTop.x, cParTop.y);
  ctx.lineTo(cParBot.x, cParBot.y);
  if (connectEast) {
    const cE = cloisterPt(1, b, h);
    ctx.moveTo(cTop.x, cTop.y);
    ctx.lineTo(cE.x, cE.y);
  }
  if (connectSouth) {
    const cS = cloisterPt(b, 1, h);
    ctx.moveTo(cTop.x, cTop.y);
    ctx.lineTo(cS.x, cS.y);
  }
  ctx.stroke();
}

/**
 * Arco monumental isométrico 3D real del Claustro (64x104, base en (32, 88)).
 * Proyecta ambos ejes (x e y) con luz coherente desde el NW sin espejar, con dovelas y volumen real.
 */
function drawCloisterArch(
  ctx: CanvasRenderingContext2D,
  axis: 'x' | 'y',
  closedEnd = false,
  openEntry = false
): void {
  const a = CLOISTER_A;
  const b = CLOISTER_B;
  const pH = CLOISTER_PARAPET_H;
  const colZ = CLOISTER_COL_Z;
  const h = CLOISTER_WALL_H;
  const isX = axis === 'x';

  const pt = (s: number, t: number, z: number) => (isX ? cloisterPt(s, t, z) : cloisterPt(t, s, z));
  const faceCol = isX ? '#998b70' : '#786b54';
  const parapetCol = isX ? '#8c7d62' : '#695d48';
  const intradosCol = isX ? '#3a3125' : '#2b231a';
  const nicheCol = isX ? '#332a1f' : '#261f17';
  const balCol = isX ? '#b8a888' : '#96886c';

  // 1. Sombra de contacto y pretil con balaustres (salvo en arco de entrada abierto al patio)
  if (!openEntry) {
    fillIsoQuad(ctx, pt(0, a - 0.04, 0), pt(1, a - 0.04, 0), pt(1, b + 0.05, 0), pt(0, b + 0.05, 0), 'rgba(18, 13, 9, 0.30)');
    fillIsoQuad(ctx, pt(0, b, pH), pt(1, b, pH), pt(1, b, 0), pt(0, b, 0), parapetCol);
    fillIsoQuad(ctx, pt(0.08, b, pH - 4), pt(0.92, b, pH - 4), pt(0.92, b, 3), pt(0.08, b, 3), nicheCol);
    for (const sBal of [0.22, 0.41, 0.59, 0.78]) {
      const bp = pt(sBal, b, pH - 4);
      ctx.fillStyle = balCol;
      ctx.fillRect(Math.round(bp.x) - 1, Math.round(bp.y), 3, 9);
      ctx.fillStyle = isX ? '#d4c5a3' : '#b3a384';
      ctx.fillRect(Math.round(bp.x) - 1, Math.round(bp.y) + 1, 1, 6);
    }
    fillIsoQuad(ctx, pt(0, a, pH), pt(1, a, pH), pt(1, b, pH), pt(0, b, pH), '#c2b393');
    if (closedEnd) {
      const endCapCol = isX ? '#695d48' : '#8c7d62';
      fillIsoQuad(ctx, pt(1, a, pH), pt(1, b, pH), pt(1, b, 0), pt(1, a, 0), endCapCol);
      ctx.strokeStyle = '#4f4536';
      ctx.lineWidth = 1;
      ctx.beginPath();
      const eTopA = pt(1, a, pH);
      const eTopB = pt(1, b, pH);
      const eBotB = pt(1, b, 0);
      ctx.moveTo(eTopA.x, eTopA.y);
      ctx.lineTo(eTopB.x, eTopB.y);
      ctx.lineTo(eBotB.x, eBotB.y);
      ctx.stroke();
    }
  }

  // 2. Columnas cilíndricas centradas bajo los arranques exactos del arco (s=0.14 y s=0.86)
  const colBot = openEntry ? 0 : pH;
  if (isX) {
    drawCloisterColumnAt(ctx, 0.14, 0.56, colBot, colZ, 3.2);
    drawCloisterColumnAt(ctx, 0.86, 0.56, colBot, colZ, 3.2);
  } else {
    drawCloisterColumnAt(ctx, 0.56, 0.14, colBot, colZ, 3.2);
    drawCloisterColumnAt(ctx, 0.56, 0.86, colBot, colZ, 3.2);
  }

  // 3. Curva paramétrica de arco de medio punto real apoyado sobre ambos capiteles (s: 0.14..0.86)
  const steps = 10;
  const archPts: Array<{ s: number; z: number }> = [];
  for (let i = 0; i <= steps; i++) {
    const f = i / steps;
    const s = 0.14 + 0.72 * f;
    const z = colZ + 16 * Math.sin(Math.PI * f);
    archPts.push({ s, z });
  }

  // 4. Intradós 3D profundo bajo la bóveda (solo en la mitad superior donde es visible bajo la curva)
  for (let i = 1; i < archPts.length - 2; i++) {
    const p0 = archPts[i];
    const p1 = archPts[i + 1];
    fillIsoQuad(ctx, pt(p0.s, a, p0.z), pt(p1.s, a, p1.z), pt(p1.s, b, p1.z), pt(p0.s, b, p0.z), intradosCol);
  }

  // 5. Enjuta frontal de piedra con hiladas de sillería recortadas sobre el arco
  ctx.save();
  ctx.beginPath();
  const topL = pt(0, b, h);
  const topR = pt(1, b, h);
  const impR = pt(1, b, colZ);
  const impL = pt(0, b, colZ);
  ctx.moveTo(topL.x, topL.y);
  ctx.lineTo(topR.x, topR.y);
  ctx.lineTo(impR.x, impR.y);
  for (let i = archPts.length - 1; i >= 0; i--) {
    const ap = pt(archPts[i].s, b, archPts[i].z);
    ctx.lineTo(ap.x, ap.y);
  }
  ctx.lineTo(impL.x, impL.y);
  ctx.closePath();
  ctx.fillStyle = faceCol;
  ctx.fill();
  ctx.clip();
  drawCloisterSpandrelStones(ctx, axis, 0, 1, colZ, h);
  ctx.restore();

  // 6. Dovelas talladas alternando piedra clara y oscura + clave central
  for (let i = 0; i < archPts.length - 1; i++) {
    const p0 = archPts[i];
    const p1 = archPts[i + 1];
    const isKeystone = i === 4 || i === 5;
    const col = isKeystone
      ? isX
        ? '#c9ba9b'
        : '#a89a7e'
      : i % 2 === 0
        ? isX
          ? '#b5a689'
          : '#94866c'
        : isX
          ? '#7d7059'
          : '#635845';
    fillIsoQuad(
      ctx,
      pt(p0.s, b, p0.z + (isKeystone ? 5 : 4)),
      pt(p1.s, b, p1.z + (isKeystone ? 5 : 4)),
      pt(p1.s, b, p1.z),
      pt(p0.s, b, p0.z),
      col
    );
  }

  // Perfil oscuro del arco
  ctx.strokeStyle = '#382f23';
  ctx.lineWidth = 1;
  ctx.beginPath();
  archPts.forEach((p, idx) => {
    const sp = pt(p.s, b, p.z);
    if (idx === 0) ctx.moveTo(sp.x, sp.y);
    else ctx.lineTo(sp.x, sp.y);
  });
  ctx.stroke();

  // 7. Coronación superior nevada exactamente enrasada con drawCloisterCorner (a..b, z=h)
  fillIsoQuad(ctx, pt(0, a, h), pt(1, a, h), pt(1, b, h), pt(0, b, h), '#d4dde6');
  fillIsoQuad(ctx, pt(0.02, a + 0.05, h), pt(0.98, a + 0.05, h), pt(0.98, b - 0.05, h), pt(0.02, b - 0.05, h), '#ebf1f6');
  ctx.strokeStyle = '#4f4536';
  ctx.beginPath();
  ctx.moveTo(topL.x, topL.y);
  ctx.lineTo(topR.x, topR.y);
  ctx.stroke();
}

function drawBed(ctx: CanvasRenderingContext2D): void {
  // Cabecero alto de madera tallada con postes (64x56, base en (32, 40))
  ctx.fillStyle = 'rgba(16, 12, 8, 0.38)';
  ctx.beginPath();
  ctx.ellipse(32, 43, 25, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cabecero trasero en NW
  ctx.fillStyle = '#382213';
  ctx.beginPath();
  ctx.moveTo(16, 18);
  ctx.lineTo(36, 8);
  ctx.lineTo(36, 24);
  ctx.lineTo(16, 34);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6b4326';
  ctx.beginPath();
  ctx.moveTo(18, 19);
  ctx.lineTo(34, 11);
  ctx.lineTo(34, 23);
  ctx.lineTo(18, 31);
  ctx.closePath();
  ctx.fill();
  // Postes tallados del cabecero
  ctx.fillStyle = '#825330';
  ctx.fillRect(15, 14, 3, 18);
  ctx.fillRect(35, 5, 3, 17);

  // Bastidor isométrico amplio de roble
  ctx.beginPath();
  ctx.moveTo(6, 31);
  ctx.lineTo(34, 45);
  ctx.lineTo(58, 33);
  ctx.lineTo(30, 19);
  ctx.closePath();
  ctx.fillStyle = '#613d22';
  ctx.fill();

  ctx.fillStyle = '#472c18';
  ctx.beginPath();
  ctx.moveTo(6, 31);
  ctx.lineTo(34, 45);
  ctx.lineTo(34, 52);
  ctx.lineTo(6, 38);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#2e1b0e';
  ctx.beginPath();
  ctx.moveTo(34, 45);
  ctx.lineTo(58, 33);
  ctx.lineTo(58, 40);
  ctx.lineTo(34, 52);
  ctx.closePath();
  ctx.fill();

  // Piecero bajo en SE
  ctx.fillStyle = '#5c3920';
  ctx.fillRect(33, 41, 3, 11);
  ctx.fillRect(55, 29, 3, 11);

  // Colchón y manta gruesa de lana tejida con cenefa carmesí
  ctx.beginPath();
  ctx.moveTo(10, 29);
  ctx.lineTo(34, 41);
  ctx.lineTo(54, 31);
  ctx.lineTo(30, 19);
  ctx.closePath();
  ctx.fillStyle = '#9c784b';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(18, 33);
  ctx.lineTo(34, 41);
  ctx.lineTo(54, 31);
  ctx.lineTo(38, 23);
  ctx.closePath();
  ctx.fillStyle = '#7c2b2c';
  ctx.fill();
  // Cenefa dorada y pliegues de la manta
  ctx.strokeStyle = '#cfa759';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(20, 32);
  ctx.lineTo(40, 22);
  ctx.stroke();
  ctx.strokeStyle = '#541b1c';
  ctx.beginPath();
  ctx.moveTo(28, 36);
  ctx.lineTo(47, 27);
  ctx.stroke();

  // Sábana doblada de lino y almohada isométrica mullida alineada con el cabecero NW
  ctx.beginPath();
  ctx.moveTo(16, 25);
  ctx.lineTo(28, 31);
  ctx.lineTo(40, 25);
  ctx.lineTo(28, 19);
  ctx.closePath();
  ctx.fillStyle = '#ebe2cc';
  ctx.fill();

  // Sombra y cojín isométrico con volumen (pendiente 2:1 paralela al cabecero)
  ctx.fillStyle = '#bfb295';
  ctx.beginPath();
  ctx.moveTo(20, 23);
  ctx.lineTo(29, 18.5);
  ctx.lineTo(35, 21.5);
  ctx.lineTo(26, 26);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f8f3e6';
  ctx.beginPath();
  ctx.moveTo(20, 22);
  ctx.lineTo(29, 17.5);
  ctx.lineTo(34, 20);
  ctx.lineTo(25, 24.5);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#d6cab0';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(22.5, 22.5);
  ctx.lineTo(31.5, 18);
  ctx.stroke();
}

function drawDesk(ctx: CanvasRenderingContext2D): void {
  // 64x52, centro base en (32, 36)
  ctx.fillStyle = 'rgba(16, 12, 8, 0.36)';
  ctx.beginPath();
  ctx.ellipse(32, 42, 19, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Taburete bajo adosado en SE
  ctx.fillStyle = '#472c18';
  ctx.fillRect(41, 35, 2, 8);
  ctx.fillRect(49, 35, 2, 8);
  ctx.fillStyle = '#754b2c';
  ctx.beginPath();
  ctx.moveTo(40, 34);
  ctx.lineTo(46, 31);
  ctx.lineTo(52, 34);
  ctx.lineTo(46, 37);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#382213';
  ctx.fillRect(15, 27, 4, 15);
  ctx.fillRect(43, 27, 4, 15);
  ctx.fillRect(29, 34, 4, 14);

  ctx.beginPath();
  ctx.moveTo(12, 23);
  ctx.lineTo(31, 33);
  ctx.lineTo(50, 23);
  ctx.lineTo(31, 13);
  ctx.closePath();
  ctx.fillStyle = '#805330';
  ctx.fill();
  ctx.strokeStyle = '#382314';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Veta de madera en el tablero
  ctx.strokeStyle = '#6b4325';
  ctx.beginPath();
  ctx.moveTo(18, 23);
  ctx.lineTo(36, 17);
  ctx.moveTo(22, 26);
  ctx.lineTo(42, 20);
  ctx.stroke();

  ctx.fillStyle = '#54351e';
  ctx.beginPath();
  ctx.moveTo(12, 23);
  ctx.lineTo(31, 33);
  ctx.lineTo(31, 37);
  ctx.lineTo(12, 27);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#3b2414';
  ctx.beginPath();
  ctx.moveTo(31, 33);
  ctx.lineTo(50, 23);
  ctx.lineTo(50, 27);
  ctx.lineTo(31, 37);
  ctx.closePath();
  ctx.fill();

  // Pila de códices privados en isométrico 2:1 en la esquina norte
  const drawIsoBook = (bx: number, by: number, coverC: string, shadeC: string) => {
    ctx.fillStyle = '#e3d6b8';
    ctx.beginPath();
    ctx.moveTo(bx - 5, by + 1);
    ctx.lineTo(bx, by + 3.5);
    ctx.lineTo(bx + 5, by + 1);
    ctx.lineTo(bx + 5, by + 3);
    ctx.lineTo(bx, by + 5.5);
    ctx.lineTo(bx - 5, by + 3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = coverC;
    ctx.beginPath();
    ctx.moveTo(bx, by - 2);
    ctx.lineTo(bx + 5, by + 0.5);
    ctx.lineTo(bx, by + 3);
    ctx.lineTo(bx - 5, by + 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = shadeC;
    ctx.lineWidth = 1;
    ctx.stroke();
  };
  drawIsoBook(32, 16, '#6e2326', '#3d1214');
  drawIsoBook(31, 13, '#2d4766', '#18283b');

  // Pergamino escrito proyectado en isométrico 2:1, sello de lacre, tintero elíptico y pluma inclinada
  ctx.fillStyle = '#f2e6ca';
  ctx.beginPath();
  ctx.moveTo(17, 23);
  ctx.lineTo(25, 19);
  ctx.lineTo(33, 23);
  ctx.lineTo(25, 27);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#9c8a6a';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(21, 22.5);
  ctx.lineTo(27, 19.5);
  ctx.moveTo(23, 24);
  ctx.lineTo(29, 21);
  ctx.stroke();
  ctx.fillStyle = '#b32d29';
  ctx.beginPath();
  ctx.arc(28.5, 24, 1.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#202229';
  ctx.beginPath();
  ctx.ellipse(36.5, 23.5, 2, 1.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f5f0e2';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(36.5, 22.5);
  ctx.lineTo(39, 16.5);
  ctx.stroke();
}

/**
 * Estantería alta monumental de Scriptorium/Biblioteca (64x104, centro base en (32, 88)).
 * Con pilastras laterales, cornisa tallada, códices variados y rollos de pergamino.
 */
function drawBookshelf(ctx: CanvasRenderingContext2D, variant = 0): void {
  const h = 70;
  // Sombra de contacto
  ctx.fillStyle = 'rgba(16, 12, 8, 0.36)';
  ctx.beginPath();
  ctx.ellipse(32, 90, 25, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cuerpo izquierdo (iluminado) y derecho (sombra)
  ctx.beginPath();
  ctx.moveTo(4, 18);
  ctx.lineTo(32, 32);
  ctx.lineTo(32, 32 + h);
  ctx.lineTo(4, 18 + h);
  ctx.closePath();
  ctx.fillStyle = '#5c3b23';
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(32, 32);
  ctx.lineTo(60, 18);
  ctx.lineTo(60, 18 + h);
  ctx.lineTo(32, 32 + h);
  ctx.closePath();
  ctx.fillStyle = '#3d2616';
  ctx.fill();

  // Pilastras y moldura central de madera
  ctx.fillStyle = '#734b2e';
  ctx.fillRect(4, 18, 3, h);
  ctx.fillRect(30, 32, 4, h);
  ctx.fillStyle = '#2b1a0e';
  ctx.fillRect(57, 18, 3, h);

  // 5 baldas llenas de códices y rollos
  const bookColors = ['#8c2b2c', '#c79a46', '#2e4e6e', '#6d472c', '#cbb98d', '#496641', '#5a2e45', '#a65c2e'];
  for (let shelf = 0; shelf < 5; shelf++) {
    const yOff = 6 + shelf * 12;
    ctx.fillStyle = '#201209';
    ctx.beginPath();
    ctx.moveTo(7, 19 + yOff);
    ctx.lineTo(29, 30 + yOff);
    ctx.lineTo(29, 38 + yOff);
    ctx.lineTo(7, 27 + yOff);
    ctx.closePath();
    ctx.fill();

    for (let i = 0; i < 6; i++) {
      const bx = 9 + i * 3;
      const by = 20 + Math.floor(i * 1.5) + yOff;
      if (variant === 1 && shelf === 2 && i >= 4) {
        // Rollos de pergamino apilados con cinta roja
        ctx.fillStyle = '#e5d8b8';
        ctx.fillRect(bx, by + 3, 3, 2);
        ctx.fillRect(bx + 1, by + 5, 3, 2);
        ctx.fillStyle = '#a32e2e';
        ctx.fillRect(bx + 1, by + 3, 1, 2);
        continue;
      }
      if (variant === 2 && shelf === 1 && i === 3) {
        // Reloj de arena de latón en nicho de consulta
        ctx.fillStyle = '#cfa44c';
        ctx.fillRect(bx, by + 1, 3, 1);
        ctx.fillRect(bx, by + 6, 3, 1);
        ctx.fillStyle = '#d8e6f0';
        ctx.fillRect(bx + 1, by + 2, 1, 4);
        continue;
      }
      ctx.fillStyle = bookColors[(shelf * 5 + i + variant * 3) % bookColors.length];
      const bookH = i % 3 === 0 ? 8 : 7;
      ctx.fillRect(bx, by + (8 - bookH), 2, bookH);
      if (i % 2 === 0) {
        ctx.fillStyle = '#e0c06c';
        ctx.fillRect(bx, by + 2, 2, 1);
      }
    }

    ctx.fillStyle = '#170d06';
    ctx.beginPath();
    ctx.moveTo(35, 30 + yOff);
    ctx.lineTo(57, 19 + yOff);
    ctx.lineTo(57, 27 + yOff);
    ctx.lineTo(35, 38 + yOff);
    ctx.closePath();
    ctx.fill();

    for (let i = 0; i < 6; i++) {
      const bx = 37 + i * 3;
      const by = 29 - Math.floor(i * 1.5) + yOff;
      ctx.fillStyle = bookColors[(shelf * 3 + i + 2 + variant) % bookColors.length];
      ctx.fillRect(bx, by, 2, 7);
    }
  }

  // Cornisa superior tallada con panel rehundido, vetas y algún tomo/rollo encima
  drawIsoDiamond(ctx, 32, 2, '#6b4528', '#24150a');
  ctx.beginPath();
  ctx.moveTo(32, 5);
  ctx.lineTo(54, 16);
  ctx.lineTo(32, 27);
  ctx.lineTo(10, 16);
  ctx.closePath();
  ctx.fillStyle = '#57361e';
  ctx.fill();
  ctx.strokeStyle = '#9e6c46';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(6, 17);
  ctx.lineTo(32, 4);
  ctx.lineTo(58, 17);
  ctx.stroke();

  if (variant === 1) {
    // Pila pequeña de códices sobre la cornisa
    ctx.fillStyle = '#8c2b2c';
    ctx.fillRect(26, 13, 8, 4);
    ctx.fillStyle = '#e0d3b4';
    ctx.fillRect(27, 16, 6, 1);
  } else if (variant === 2) {
    // Rollo de pergamino y sello en lo alto
    ctx.fillStyle = '#e0d3b4';
    ctx.fillRect(28, 14, 9, 3);
    ctx.fillStyle = '#a83232';
    ctx.fillRect(32, 14, 2, 3);
  }
}

function drawCopyTable(ctx: CanvasRenderingContext2D): void {
  // Pupitre inclinado de Scriptorium medieval con banco bajo adosado (64x52, base en (32, 36))
  ctx.fillStyle = 'rgba(16, 12, 8, 0.36)';
  ctx.beginPath();
  ctx.ellipse(32, 41, 22, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Banco/taburete de copista en el lado SE
  ctx.fillStyle = '#3b2414';
  ctx.fillRect(42, 34, 3, 9);
  ctx.fillRect(50, 30, 3, 9);
  ctx.beginPath();
  ctx.moveTo(39, 32);
  ctx.lineTo(48, 27);
  ctx.lineTo(54, 30);
  ctx.lineTo(45, 35);
  ctx.closePath();
  ctx.fillStyle = '#7a5030';
  ctx.fill();

  // Bastidor sólido del pupitre
  ctx.fillStyle = '#382314';
  ctx.fillRect(11, 27, 4, 15);
  ctx.fillRect(41, 27, 4, 15);
  ctx.fillRect(27, 35, 4, 14);
  // Travesaño inferior
  ctx.strokeStyle = '#4f321d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(14, 37);
  ctx.lineTo(29, 44);
  ctx.lineTo(42, 37);
  ctx.stroke();

  // Tablero inclinado (más alto hacia NW)
  ctx.beginPath();
  ctx.moveTo(9, 20);
  ctx.lineTo(30, 32);
  ctx.lineTo(50, 21);
  ctx.lineTo(29, 9);
  ctx.closePath();
  ctx.fillStyle = '#8c5e3a';
  ctx.fill();
  ctx.strokeStyle = '#3d2717';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Faldón izquierdo y derecho del atril de mesa
  ctx.fillStyle = '#5c3d24';
  ctx.beginPath();
  ctx.moveTo(9, 20);
  ctx.lineTo(30, 32);
  ctx.lineTo(30, 37);
  ctx.lineTo(9, 25);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#402917';
  ctx.beginPath();
  ctx.moveTo(30, 32);
  ctx.lineTo(50, 21);
  ctx.lineTo(50, 26);
  ctx.lineTo(30, 37);
  ctx.closePath();
  ctx.fill();

  // Repisa superior para tinteros y rollos
  ctx.fillStyle = '#6e4729';
  ctx.beginPath();
  ctx.moveTo(22, 13);
  ctx.lineTo(30, 9);
  ctx.lineTo(45, 16);
  ctx.lineTo(37, 20);
  ctx.closePath();
  ctx.fill();

  // Códice iluminado abierto proyectado en isométrico 2:1 sobre el pupitre inclinado
  ctx.fillStyle = 'rgba(20, 14, 8, 0.32)';
  ctx.beginPath();
  ctx.moveTo(16, 22);
  ctx.lineTo(26, 17);
  ctx.lineTo(35, 21.5);
  ctx.lineTo(25, 26.5);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#f5ebd0';
  ctx.beginPath();
  ctx.moveTo(15, 21);
  ctx.lineTo(25, 16);
  ctx.lineTo(34, 20.5);
  ctx.lineTo(24, 25.5);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8c7a5b';
  ctx.lineWidth = 1;
  ctx.stroke();
  // Lomo central e inicial iluminada en carmesí y oro
  ctx.beginPath();
  ctx.moveTo(20, 18.5);
  ctx.lineTo(29, 23);
  ctx.stroke();
  ctx.fillStyle = '#a82c2a';
  ctx.fillRect(19, 20, 3, 2);
  ctx.fillStyle = '#e6ba4c';
  ctx.fillRect(19, 20, 2, 1);

  // Tintero doble con bases elípticas, pluma inclinada y rollo de pergamino
  ctx.fillStyle = '#1f212b';
  ctx.beginPath();
  ctx.ellipse(35.5, 18.5, 2, 1.3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#9e2a28';
  ctx.beginPath();
  ctx.ellipse(39.5, 17.5, 2, 1.3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f7f2e6';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(35.5, 17.5);
  ctx.lineTo(38, 11);
  ctx.stroke();
  ctx.fillStyle = '#e6d8b5';
  ctx.beginPath();
  ctx.ellipse(31, 13, 3.2, 1.4, 0.45, 0, Math.PI * 2);
  ctx.fill();
}

function drawLectern(ctx: CanvasRenderingContext2D): void {
  // 64x58, centro base en (32, 42)
  ctx.fillStyle = 'rgba(16, 12, 8, 0.36)';
  ctx.beginPath();
  ctx.ellipse(32, 43, 13, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Basa escalonada isométrica en rombo 3D de roble
  const drawBaseDiamond = (cy: number, rx: number, ry: number, h: number, topC: string, leftC: string, rightC: string) => {
    ctx.beginPath();
    ctx.moveTo(32, cy - ry);
    ctx.lineTo(32 + rx, cy);
    ctx.lineTo(32, cy + ry);
    ctx.lineTo(32 - rx, cy);
    ctx.closePath();
    ctx.fillStyle = topC;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(32 - rx, cy);
    ctx.lineTo(32, cy + ry);
    ctx.lineTo(32, cy + ry + h);
    ctx.lineTo(32 - rx, cy + h);
    ctx.closePath();
    ctx.fillStyle = leftC;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(32, cy + ry);
    ctx.lineTo(32 + rx, cy);
    ctx.lineTo(32 + rx, cy + h);
    ctx.lineTo(32, cy + ry + h);
    ctx.closePath();
    ctx.fillStyle = rightC;
    ctx.fill();
  };
  drawBaseDiamond(39, 11, 5, 3, '#754e2e', '#59391f', '#3d2513');
  drawBaseDiamond(36.5, 8, 3.8, 2.5, '#8c5f38', '#684427', '#472d18');

  ctx.fillStyle = '#754e2e';
  ctx.fillRect(29, 19, 6, 17);
  ctx.fillStyle = '#3f2816';
  ctx.fillRect(33, 19, 2, 17);
  // Nudo torneado elíptico
  ctx.fillStyle = '#96683e';
  ctx.beginPath();
  ctx.ellipse(32, 28, 4.5, 2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Atril inclinado con grosor inferior
  ctx.beginPath();
  ctx.moveTo(18, 16);
  ctx.lineTo(32, 23);
  ctx.lineTo(32, 26);
  ctx.lineTo(18, 19);
  ctx.closePath();
  ctx.fillStyle = '#4f331c';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(32, 23);
  ctx.lineTo(46, 16);
  ctx.lineTo(46, 19);
  ctx.lineTo(32, 26);
  ctx.closePath();
  ctx.fillStyle = '#362112';
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(18, 16);
  ctx.lineTo(32, 23);
  ctx.lineTo(46, 16);
  ctx.lineTo(32, 9);
  ctx.closePath();
  ctx.fillStyle = '#825733';
  ctx.fill();
  ctx.strokeStyle = '#3b2514';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Antifonario abierto proyectado en isométrico sobre el plano del atril
  ctx.beginPath();
  ctx.moveTo(22, 16);
  ctx.lineTo(32, 11);
  ctx.lineTo(42, 16);
  ctx.lineTo(32, 21);
  ctx.closePath();
  ctx.fillStyle = '#f2e8ce';
  ctx.fill();
  ctx.strokeStyle = '#7d6c52';
  ctx.lineWidth = 1;
  ctx.stroke();
  // Lomo central e inicial iluminada en carmesí y oro
  ctx.beginPath();
  ctx.moveTo(27, 13.5);
  ctx.lineTo(37, 18.5);
  ctx.stroke();
  ctx.fillStyle = '#9e2c2c';
  ctx.fillRect(26, 15, 3, 2);
  ctx.fillStyle = '#c9a145';
  ctx.fillRect(26, 15, 1, 1);
  ctx.fillStyle = '#a83232';
  ctx.fillRect(32, 20, 2, 4);
}

/**
 * Armario alto de Botica (64x104, centro base en (32, 88)).
 * Con albarelos de cerámica blanco/azul, botellas de vidrio verde/ámbar y cajoncillos bajos.
 */
function drawHerbRack(ctx: CanvasRenderingContext2D, variant = 0): void {
  const h = 70;
  ctx.fillStyle = 'rgba(16, 12, 8, 0.38)';
  ctx.beginPath();
  ctx.ellipse(32, 90, 25, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cuerpo de nogal oscuro inspirado en la Botica de La Abadía del Crimen
  ctx.beginPath();
  ctx.moveTo(4, 18);
  ctx.lineTo(32, 32);
  ctx.lineTo(32, 32 + h);
  ctx.lineTo(4, 18 + h);
  ctx.closePath();
  ctx.fillStyle = '#5c3821';
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(32, 32);
  ctx.lineTo(60, 18);
  ctx.lineTo(60, 18 + h);
  ctx.lineTo(32, 32 + h);
  ctx.closePath();
  ctx.fillStyle = '#3b2314';
  ctx.fill();

  // Pilastras y molduras verticales
  ctx.fillStyle = '#73482b';
  ctx.fillRect(4, 18, 3, h);
  ctx.fillRect(30, 32, 4, h);
  ctx.fillStyle = '#26150b';
  ctx.fillRect(57, 18, 3, h);

  // 3 baldas profundas llenas de albarelos cerámicos blancos y botellas verdes/ámbar
  for (let shelf = 0; shelf < 3; shelf++) {
    const yOff = 6 + shelf * 15;
    ctx.fillStyle = '#21120a';
    ctx.beginPath();
    ctx.moveTo(7, 19 + yOff);
    ctx.lineTo(29, 30 + yOff);
    ctx.lineTo(29, 42 + yOff);
    ctx.lineTo(7, 31 + yOff);
    ctx.closePath();
    ctx.fill();

    for (let i = 0; i < 4; i++) {
      const bx = 9 + i * 5;
      const by = 20 + Math.floor(i * 2.5) + yOff;
      if ((shelf + i + variant) % 2 === 0) {
        // Albarelo cerámico blanco esmaltado con escudo verde/azul y tapa
        ctx.fillStyle = '#f2ede0';
        ctx.fillRect(bx, by + 2, 5, 8);
        ctx.fillStyle = '#d4ccb8';
        ctx.fillRect(bx + 3, by + 2, 2, 8);
        ctx.fillStyle = shelf % 2 === 0 ? '#2f6b8c' : '#4a853c';
        ctx.fillRect(bx + 1, by + 4, 3, 3);
        ctx.fillStyle = '#e0b84c';
        ctx.fillRect(bx + 2, by + 5, 1, 1);
        ctx.fillStyle = '#b5a890';
        ctx.fillRect(bx + 1, by, 3, 2);
      } else {
        // Botella de vidrio verde esmeralda o ámbar con brillo especular
        const isAmber = (i + shelf + variant) % 3 === 0;
        ctx.fillStyle = isAmber ? '#9c5624' : '#1f7a38';
        ctx.fillRect(bx + 1, by + 2, 4, 8);
        ctx.fillRect(bx + 2, by, 2, 2);
        ctx.fillStyle = isAmber ? '#e39954' : '#6be084';
        ctx.fillRect(bx + 1, by + 3, 1, 4);
      }
    }

    ctx.fillStyle = '#170d06';
    ctx.beginPath();
    ctx.moveTo(35, 30 + yOff);
    ctx.lineTo(57, 19 + yOff);
    ctx.lineTo(57, 31 + yOff);
    ctx.lineTo(35, 42 + yOff);
    ctx.closePath();
    ctx.fill();

    for (let i = 0; i < 4; i++) {
      const bx = 37 + i * 5;
      const by = 29 - Math.floor(i * 2.5) + yOff;
      if ((shelf + i + variant) % 2 === 1) {
        ctx.fillStyle = '#e6e0d0';
        ctx.fillRect(bx, by + 2, 4, 8);
        ctx.fillStyle = '#4e7d40';
        ctx.fillRect(bx + 1, by + 4, 2, 3);
        ctx.fillStyle = '#a89c85';
        ctx.fillRect(bx + 1, by + 1, 2, 1);
      } else {
        ctx.fillStyle = (i + variant) % 2 === 0 ? '#246b36' : '#854624';
        ctx.fillRect(bx + 1, by + 2, 3, 8);
        ctx.fillStyle = (i + variant) % 2 === 0 ? '#59bd70' : '#c47945';
        ctx.fillRect(bx + 1, by + 3, 1, 3);
      }
    }
  }

  // Cajones inferiores de especias con tiradores dorados
  for (let d = 0; d < 2; d++) {
    const dy = 54 + d * 8;
    ctx.strokeStyle = '#26160c';
    ctx.beginPath();
    ctx.moveTo(7, 19 + dy);
    ctx.lineTo(29, 30 + dy);
    ctx.stroke();
    ctx.fillStyle = '#e0b858';
    ctx.fillRect(17, 23 + dy, 2, 2);
  }

  // Cornisa superior tallada con tarro y libro de herboristería encima
  drawIsoDiamond(ctx, 32, 2, '#6b4226', '#24140a');
  ctx.beginPath();
  ctx.moveTo(32, 5);
  ctx.lineTo(54, 16);
  ctx.lineTo(32, 27);
  ctx.lineTo(10, 16);
  ctx.closePath();
  ctx.fillStyle = '#54331d';
  ctx.fill();
  // Tarro cerámico y tratado rojo sobre la cornisa (como en la referencia)
  ctx.fillStyle = '#f0eadb';
  ctx.fillRect(28, 9, 6, 7);
  ctx.fillStyle = '#3c7a48';
  ctx.fillRect(29, 11, 4, 2);
  ctx.fillStyle = '#9c2628';
  ctx.fillRect(36, 13, 6, 4);
  if (variant === 1) {
    ctx.fillStyle = '#247a3b';
    ctx.fillRect(22, 11, 4, 6);
  }
}

// Siluetas a escala nativa para los recipientes pequeños de las mesas.
function tablePixels(ctx: CanvasRenderingContext2D, x: number, y: number, rows: string[], colors: string[]) {
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      if (row[i] === '.') continue;
      ctx.fillStyle = colors[Number(row[i])];
      ctx.fillRect(x + i, y + j, 1, 1);
    }
  });
}

function drawApothecaryTable(ctx: CanvasRenderingContext2D, variant = 0): void {
  // Mesa de trabajo y destilación de Botica (64x52, centro base en (32, 36))
  ctx.fillStyle = 'rgba(16, 12, 8, 0.36)';
  ctx.beginPath();
  ctx.ellipse(32, 41, 21, 8.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#382415';
  ctx.fillRect(12, 27, 4, 16);
  ctx.fillRect(48, 27, 4, 16);
  ctx.fillRect(30, 35, 4, 14);

  // Tablero robusto de madera envejecida
  ctx.beginPath();
  ctx.moveTo(8, 23);
  ctx.lineTo(32, 35);
  ctx.lineTo(56, 23);
  ctx.lineTo(32, 11);
  ctx.closePath();
  ctx.fillStyle = '#826343';
  ctx.fill();
  ctx.strokeStyle = '#382a1d';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = '#57402b';
  ctx.beginPath();
  ctx.moveTo(8, 23);
  ctx.lineTo(32, 35);
  ctx.lineTo(32, 39);
  ctx.lineTo(8, 27);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#3d2c1d';
  ctx.beginPath();
  ctx.moveTo(32, 35);
  ctx.lineTo(56, 23);
  ctx.lineTo(56, 27);
  ctx.lineTo(32, 39);
  ctx.closePath();
  ctx.fill();

  const ink = '#34202a', ivory = '#fff0c8';
  // Albarelo con cenefa, botella y alambique de cobre.
  tablePixels(ctx, 14, 11, [
    '.000000.', '.122221.', '..3333..', '.122221.', '01222210', '03333330',
    '01232310', '03333330', '01222210', '.122221.', '.033330.', '..0000..'
  ], [ink, '#b7a792', ivory, '#345280']);
  tablePixels(ctx, 23, 7, [
    '..222..', '..010..', '..313..', '..313..', '.13111.', '0132110', '0322110',
    '0322110', '0322110', '0122110', '0122110', '0111110', '.00000.'
  ], [ink, '#195035', '#349552', '#c1ef94']);
  tablePixels(ctx, 30, 5, [
    '....00000.......', '...02333200.....', '..02344112200...', '..0111110..120..',
    '...02220.....12.', '...01210......10', '..0233210.....10', '.023432210....10',
    '02333222110...10', '01222211110.....', '02343222110.....', '02333222110.....',
    '02332222110.....', '01222221110.....', '.011111110......', '..0000000.......'
  ], [ink, '#833919', '#ba5d21', '#e9973b', '#ffdf83']);
  tablePixels(ctx, 41, 13, [
    '..0110..', '..0220..', '..0320..', '.032210.', '03222210', '03211110',
    '02111110', '01111110', '.000000.'
  ], [ink, '#246186', '#78bbcb', '#e1ffff']);
  if (variant === 0) {
    tablePixels(ctx, 26, 18, [
      '..........22.', '.........231.', '........231..', '.......231...', '..111123100..',
      '.10002310010.', '1222222222210', '.12333333110.', '.12333333110.', '..133333110..',
      '...1111110...', '..133333110..', '..000000000..'
    ], [ink, '#554b49', ivory, '#aca093']);
  } else {
    tablePixels(ctx, 23, 21, [
      '....000.........', '..02222000......', '0122322212000...', '012223212222200.',
      '.012332122442210', '..0122122442210.', '...01122442210..', '....00122210....',
      '......0010......'
    ], [ink, '#b98b59', ivory, '#37703b', '#894128']);
    tablePixels(ctx, 39, 19, ['..22..','..11..','.1221.','023210','022210','012110','.0000.'],
      [ink, '#7b3218', '#d48520', ivory]);
  }
}

function drawChurchPew(ctx: CanvasRenderingContext2D): void {
  // Banco solemne de Iglesia de roble tallado (64x52, centro base en (32, 36))
  ctx.fillStyle = 'rgba(16, 12, 8, 0.40)';
  ctx.beginPath();
  ctx.ellipse(32, 38, 22, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Reclinatorio delantero en SE
  ctx.fillStyle = '#4f331e';
  ctx.beginPath();
  ctx.moveTo(27, 39);
  ctx.lineTo(52, 26);
  ctx.lineTo(54, 28);
  ctx.lineTo(29, 41);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#332012';
  ctx.beginPath();
  ctx.moveTo(29, 41);
  ctx.lineTo(54, 28);
  ctx.lineTo(54, 33);
  ctx.lineTo(29, 46);
  ctx.closePath();
  ctx.fill();

  // Asiento de roble oscuro
  ctx.beginPath();
  ctx.moveTo(13, 26);
  ctx.lineTo(38, 13);
  ctx.lineTo(47, 18);
  ctx.lineTo(22, 31);
  ctx.closePath();
  ctx.fillStyle = '#734c2d';
  ctx.fill();

  // Frente vertical del asiento
  ctx.fillStyle = '#422a18';
  ctx.beginPath();
  ctx.moveTo(22, 31);
  ctx.lineTo(47, 18);
  ctx.lineTo(47, 27);
  ctx.lineTo(22, 40);
  ctx.closePath();
  ctx.fill();

  // Testero lateral gótico con remate tallado
  ctx.fillStyle = '#5c3b22';
  ctx.beginPath();
  ctx.moveTo(10, 24);
  ctx.lineTo(22, 31);
  ctx.lineTo(22, 40);
  ctx.lineTo(10, 33);
  ctx.closePath();
  ctx.fill();

  // Respaldo alto con pendiente isométrica exacta 2:1 (dx=25, dy=-12.5) y paneles tallados
  ctx.beginPath();
  ctx.moveTo(10, 14);
  ctx.lineTo(35, 1.5);
  ctx.lineTo(35, 15.5);
  ctx.lineTo(10, 28);
  ctx.closePath();
  ctx.fillStyle = '#7d5332';
  ctx.fill();
  ctx.strokeStyle = '#332012';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Paneles góticos rehundidos paralelos a la pendiente 2:1
  ctx.strokeStyle = '#4f331d';
  for (let p = 0; p < 3; p++) {
    const x0 = 13 + p * 7;
    const y0 = 15 - p * 3.5;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x0 + 5, y0 - 2.5);
    ctx.lineTo(x0 + 5, y0 + 5.5);
    ctx.lineTo(x0, y0 + 8);
    ctx.closePath();
    ctx.stroke();
  }

  // Canto superior del respaldo alineado exactamente a pendiente 2:1
  ctx.beginPath();
  ctx.moveTo(10, 14);
  ctx.lineTo(35, 1.5);
  ctx.lineTo(38, 3);
  ctx.lineTo(13, 15.5);
  ctx.closePath();
  ctx.fillStyle = '#a8754a';
  ctx.fill();

  // Cara interior del respaldo con pendiente exacta 2:1 y 3 paneles góticos tallados visibles
  ctx.beginPath();
  ctx.moveTo(13, 15.5);
  ctx.lineTo(38, 3);
  ctx.lineTo(38, 16.5);
  ctx.lineTo(13, 29);
  ctx.closePath();
  ctx.fillStyle = '#634127';
  ctx.fill();
  ctx.strokeStyle = '#3d2616';
  ctx.lineWidth = 1;
  for (let p = 0; p < 3; p++) {
    const x0 = 15 + p * 7.2;
    const y0 = 16.5 - p * 3.6;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x0 + 5.2, y0 - 2.6);
    ctx.lineTo(x0 + 5.2, y0 + 5.2);
    ctx.lineTo(x0, y0 + 7.8);
    ctx.closePath();
    ctx.stroke();
  }
}

/**
 * Columna gótica esbelta de la Iglesia (64x116, centro base en (32, 100), altura 84px).
 * Capitel foliado proporcionado sin efecto "seta".
 */
/**
 * Columna gótica cilíndrica de la Iglesia (64x116, centro base en (32, 100), altura 86px).
 * Fuste redondeado con sombreado cilíndrico, anillos curvos, basa ática y capitel foliado.
 */
function drawChurchPillar(ctx: CanvasRenderingContext2D): void {
  // Sombra elíptica suave en el suelo
  ctx.fillStyle = 'rgba(16, 12, 8, 0.40)';
  ctx.beginPath();
  ctx.ellipse(32, 101, 16, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Plinto octogonal inferior (base firme en el suelo)
  ctx.beginPath();
  ctx.moveTo(18, 96);
  ctx.lineTo(32, 89);
  ctx.lineTo(46, 96);
  ctx.lineTo(32, 103);
  ctx.closePath();
  ctx.fillStyle = '#8f8776';
  ctx.fill();
  ctx.strokeStyle = '#363129';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(18, 96);
  ctx.lineTo(32, 103);
  ctx.lineTo(32, 107);
  ctx.lineTo(18, 100);
  ctx.closePath();
  ctx.fillStyle = '#736c5e';
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(32, 103);
  ctx.lineTo(46, 96);
  ctx.lineTo(46, 100);
  ctx.lineTo(32, 107);
  ctx.closePath();
  ctx.fillStyle = '#524d42';
  ctx.fill();

  // Helper para dibujar un anillo/toro cilíndrico curvo (da sensación real de redondez)
  const drawRoundRing = (cy: number, rx: number, ry: number, height: number): void => {
    const grad = ctx.createLinearGradient(32 - rx, cy, 32 + rx, cy);
    grad.addColorStop(0.0, '#787266');
    grad.addColorStop(0.28, '#cfc7b6');
    grad.addColorStop(0.55, '#9b9384');
    grad.addColorStop(0.84, '#4d483f');
    grad.addColorStop(1.0, '#5e584e');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(32, cy + height, rx, ry, 0, 0, Math.PI);
    ctx.lineTo(32 - rx, cy);
    ctx.ellipse(32, cy, rx, ry, 0, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#38342d';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Cara superior iluminada del anillo
    ctx.fillStyle = '#b8b09e';
    ctx.beginPath();
    ctx.ellipse(32, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  };

  // Basa ática doble (dos toros redondeados escalonados)
  drawRoundRing(92, 13, 5, 4);
  drawRoundRing(88, 11, 4, 3);

  // Fuste cilíndrico con degradado de volumen 3D (x=22..42, y=24..88)
  const shaftLeft = 22;
  const shaftWidth = 20;
  const shaftTop = 24;
  const shaftBottom = 88;
  const shaftGrad = ctx.createLinearGradient(shaftLeft, 0, shaftLeft + shaftWidth, 0);
  shaftGrad.addColorStop(0.0, '#736e63'); // Borde izquierdo en penumbra
  shaftGrad.addColorStop(0.18, '#a69f90'); // Transición iluminada
  shaftGrad.addColorStop(0.34, '#cfc8b8'); // Brillo especular del cilindro
  shaftGrad.addColorStop(0.55, '#9c9587'); // Tono medio
  shaftGrad.addColorStop(0.82, '#575249'); // Sombra propia profunda
  shaftGrad.addColorStop(0.94, '#45413a'); // Núcleo de sombra
  shaftGrad.addColorStop(1.0, '#5e594f'); // Luz rebotada en el borde derecho

  ctx.fillStyle = shaftGrad;
  ctx.beginPath();
  ctx.moveTo(shaftLeft, shaftTop);
  ctx.lineTo(shaftLeft, shaftBottom);
  ctx.ellipse(32, shaftBottom, 10, 4, 0, Math.PI, 0, true);
  ctx.lineTo(shaftLeft + shaftWidth, shaftTop);
  ctx.closePath();
  ctx.fill();

  // Contorno sutil del fuste
  ctx.strokeStyle = '#36322b';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(shaftLeft, shaftTop);
  ctx.lineTo(shaftLeft, shaftBottom);
  ctx.moveTo(shaftLeft + shaftWidth, shaftTop);
  ctx.lineTo(shaftLeft + shaftWidth, shaftBottom);
  ctx.stroke();

  // Acanaladuras góticas sutiles siguiendo la curvatura del cilindro
  const flutes = [
    { x: 25, light: 'rgba(235, 228, 212, 0.25)', dark: 'rgba(42, 38, 32, 0.28)' },
    { x: 29, light: 'rgba(245, 238, 222, 0.30)', dark: 'rgba(42, 38, 32, 0.24)' },
    { x: 34, light: 'rgba(220, 212, 195, 0.14)', dark: 'rgba(36, 32, 26, 0.32)' },
    { x: 38, light: 'rgba(180, 172, 156, 0.08)', dark: 'rgba(28, 25, 20, 0.36)' }
  ];
  for (const f of flutes) {
    ctx.fillStyle = f.dark;
    ctx.fillRect(f.x, shaftTop + 2, 1, shaftBottom - shaftTop - 2);
    ctx.fillStyle = f.light;
    ctx.fillRect(f.x + 1, shaftTop + 2, 1, shaftBottom - shaftTop - 2);
  }

  // Anillos de tambor curvos (siguen el arco inferior del cilindro)
  for (const ry of [40, 56, 72]) {
    ctx.strokeStyle = 'rgba(40, 36, 30, 0.65)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(32, ry, 10, 3.5, 0, 0.1, Math.PI - 0.1);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(230, 222, 205, 0.32)';
    ctx.beginPath();
    ctx.ellipse(32, ry + 1, 9.5, 3.2, 0, 0.15, Math.PI * 0.75);
    ctx.stroke();
  }

  // Astrágalo (anillo curvo bajo el capitel)
  drawRoundRing(24, 11, 4, 2);

  // Campana troncocónica del capitel con sombreado cilíndrico
  const capGrad = ctx.createLinearGradient(19, 14, 45, 14);
  capGrad.addColorStop(0.0, '#7a7365');
  capGrad.addColorStop(0.32, '#cfc6b3');
  capGrad.addColorStop(0.60, '#9c9382');
  capGrad.addColorStop(0.90, '#4f4a40');
  capGrad.addColorStop(1.0, '#615b4f');

  ctx.fillStyle = capGrad;
  ctx.beginPath();
  ctx.moveTo(19, 15);
  ctx.lineTo(22, 24);
  ctx.ellipse(32, 24, 10, 3.5, 0, Math.PI, 0, true);
  ctx.lineTo(45, 15);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#38342d';
  ctx.stroke();

  // Hojas de acanto talladas alrededor del capitel
  const leaves = [21, 25, 30, 35, 40];
  leaves.forEach((lx, idx) => {
    ctx.fillStyle = idx < 3 ? '#ded5c1' : '#807868';
    ctx.fillRect(lx, 17, 2, 5);
    ctx.fillStyle = idx < 3 ? '#f0e8d5' : '#9c9382';
    ctx.fillRect(lx, 16, 2, 2);
  });

  // Ábaco moldeado superior (28x14) al ras con los muros
  ctx.beginPath();
  ctx.moveTo(32, 8);
  ctx.lineTo(46, 15);
  ctx.lineTo(32, 22);
  ctx.lineTo(18, 15);
  ctx.closePath();
  ctx.fillStyle = '#bfb39a';
  ctx.fill();
  ctx.strokeStyle = '#453f34';
  ctx.stroke();

  // Canto del ábaco
  ctx.beginPath();
  ctx.moveTo(18, 15);
  ctx.lineTo(32, 22);
  ctx.lineTo(32, 24);
  ctx.lineTo(18, 17);
  ctx.closePath();
  ctx.fillStyle = '#8f8572';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(32, 22);
  ctx.lineTo(46, 15);
  ctx.lineTo(46, 17);
  ctx.lineTo(32, 24);
  ctx.closePath();
  ctx.fillStyle = '#635c4e';
  ctx.fill();
}

function drawAltar(ctx: CanvasRenderingContext2D): void {
  // 112x112, centro base en (56, 86): altar mayor monumental con doble grada, frontal carmesí y cruz
  ctx.fillStyle = 'rgba(16, 12, 8, 0.44)';
  ctx.beginPath();
  ctx.ellipse(56, 88, 48, 21, 0, 0, Math.PI * 2);
  ctx.fill();

  // Grada inferior amplia de piedra (diamante 96x48)
  ctx.beginPath();
  ctx.moveTo(56, 62);
  ctx.lineTo(104, 86);
  ctx.lineTo(56, 110);
  ctx.lineTo(8, 86);
  ctx.closePath();
  ctx.fillStyle = '#968b78';
  ctx.fill();
  ctx.strokeStyle = '#3d372e';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(8, 86);
  ctx.lineTo(56, 110);
  ctx.lineTo(56, 112);
  ctx.lineTo(8, 89);
  ctx.closePath();
  ctx.fillStyle = '#736a5b';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(56, 110);
  ctx.lineTo(104, 86);
  ctx.lineTo(104, 89);
  ctx.lineTo(56, 112);
  ctx.closePath();
  ctx.fillStyle = '#544d42';
  ctx.fill();

  // Segunda grada de piedra
  ctx.beginPath();
  ctx.moveTo(56, 56);
  ctx.lineTo(96, 76);
  ctx.lineTo(56, 96);
  ctx.lineTo(16, 76);
  ctx.closePath();
  ctx.fillStyle = '#a39884';
  ctx.fill();
  ctx.strokeStyle = '#474036';
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(16, 76);
  ctx.lineTo(56, 96);
  ctx.lineTo(56, 102);
  ctx.lineTo(16, 82);
  ctx.closePath();
  ctx.fillStyle = '#7d7363';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(56, 96);
  ctx.lineTo(96, 76);
  ctx.lineTo(96, 82);
  ctx.lineTo(56, 102);
  ctx.closePath();
  ctx.fillStyle = '#5c5448';
  ctx.fill();

  // Cuerpo sólido del altar apoyado sobre la segunda grada
  ctx.beginPath();
  ctx.moveTo(20, 48);
  ctx.lineTo(56, 66);
  ctx.lineTo(56, 92);
  ctx.lineTo(20, 74);
  ctx.closePath();
  ctx.fillStyle = '#786e5d';
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(56, 66);
  ctx.lineTo(92, 48);
  ctx.lineTo(92, 74);
  ctx.lineTo(56, 92);
  ctx.closePath();
  ctx.fillStyle = '#595144';
  ctx.fill();

  // Frontal carmesí y oro con cruces inclinadas siguiendo exactamente la pendiente +-0.5 de cada cara
  ctx.beginPath();
  ctx.moveTo(24, 52);
  ctx.lineTo(54, 67);
  ctx.lineTo(54, 88);
  ctx.lineTo(24, 73);
  ctx.closePath();
  ctx.fillStyle = '#8f2428';
  ctx.fill();
  ctx.fillStyle = '#e6be60';
  ctx.fillRect(37.5, 61, 3, 17);
  ctx.beginPath();
  ctx.moveTo(32, 64);
  ctx.lineTo(46, 71);
  ctx.lineTo(46, 74);
  ctx.lineTo(32, 67);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(58, 67);
  ctx.lineTo(88, 52);
  ctx.lineTo(88, 73);
  ctx.lineTo(58, 88);
  ctx.closePath();
  ctx.fillStyle = '#6e1c20';
  ctx.fill();
  ctx.fillStyle = '#c9a149';
  ctx.fillRect(71.5, 61, 3, 17);
  ctx.beginPath();
  ctx.moveTo(66, 71);
  ctx.lineTo(80, 64);
  ctx.lineTo(80, 67);
  ctx.lineTo(66, 74);
  ctx.closePath();
  ctx.fill();

  // Mensa y mantel bordado marfil amplio (diamante 76x38)
  ctx.beginPath();
  ctx.moveTo(56, 29);
  ctx.lineTo(94, 48);
  ctx.lineTo(56, 67);
  ctx.lineTo(18, 48);
  ctx.closePath();
  ctx.fillStyle = '#f2ead6';
  ctx.fill();
  ctx.strokeStyle = '#8f7d5d';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Caída del mantel marfil con cenefa dorada
  ctx.beginPath();
  ctx.moveTo(18, 48);
  ctx.lineTo(56, 67);
  ctx.lineTo(56, 73);
  ctx.lineTo(18, 54);
  ctx.closePath();
  ctx.fillStyle = '#e0d6bd';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(56, 67);
  ctx.lineTo(94, 48);
  ctx.lineTo(94, 54);
  ctx.lineTo(56, 73);
  ctx.closePath();
  ctx.fillStyle = '#c2b699';
  ctx.fill();

  // Retablo gótico tallado detrás del altar con arco dorado
  ctx.fillStyle = '#472c18';
  ctx.fillRect(38, 12, 36, 26);
  ctx.fillStyle = '#664023';
  ctx.fillRect(40, 14, 32, 22);
  ctx.fillStyle = '#852428';
  ctx.fillRect(44, 17, 24, 18);
  ctx.strokeStyle = '#d9b252';
  ctx.lineWidth = 1;
  ctx.strokeRect(43.5, 16.5, 25, 19);

  // Cruz procesional dorada central alta
  ctx.fillStyle = '#9c7830';
  ctx.fillRect(50, 39, 12, 4);
  ctx.fillStyle = '#f5d273';
  ctx.fillRect(55, 8, 3, 33);
  ctx.fillRect(46, 16, 21, 3);
  ctx.fillStyle = '#fff0b3';
  ctx.fillRect(56, 9, 1, 28);

  // Dos candelabros altos de latón con bases elípticas, cirios y pequeñas llamas vivas
  for (const cx of [36, 76]) {
    ctx.fillStyle = '#8f6b29';
    ctx.beginPath();
    ctx.ellipse(cx, 45, 4.5, 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d4ab4e';
    ctx.fillRect(cx - 1.5, 36, 3, 9);
    ctx.fillStyle = '#f5d678';
    ctx.fillRect(cx - 1, 36, 1, 9);
    ctx.fillStyle = '#f7f1e1';
    ctx.fillRect(cx - 1, 28, 2, 8);
    // Llama viva del cirio
    ctx.fillStyle = '#ff921c';
    ctx.beginPath();
    ctx.ellipse(cx, 25.5, 1.8, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff9c4';
    ctx.beginPath();
    ctx.ellipse(cx, 26, 0.9, 1.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Misal abierto proyectado en isométrico 2:1 sobre cojín carmesí (izquierda) y cáliz elíptico dorado (derecha)
  ctx.fillStyle = '#8c2226';
  ctx.beginPath();
  ctx.moveTo(40, 47);
  ctx.lineTo(47, 43.5);
  ctx.lineTo(54, 47);
  ctx.lineTo(47, 50.5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f5ecd4';
  ctx.beginPath();
  ctx.moveTo(41, 45.5);
  ctx.lineTo(47, 42.5);
  ctx.lineTo(53, 45.5);
  ctx.lineTo(47, 48.5);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#9e2e2b';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(44, 44);
  ctx.lineTo(50, 47);
  ctx.stroke();

  // Cáliz dorado con base y copa elípticas
  ctx.fillStyle = '#9c7830';
  ctx.beginPath();
  ctx.ellipse(65, 50.5, 3.2, 1.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(64, 46, 2, 4.5);
  ctx.fillStyle = '#f0cc70';
  ctx.beginPath();
  ctx.ellipse(65, 44.5, 3.4, 2.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff3bf';
  ctx.fillRect(63.5, 43.5, 1.2, 2);
  ctx.fillRect(63, 47, 3, 2);
}

/**
 * Puerta sellada alta de la Biblioteca (64x116, centro base en (32, 100)).
 * Muro fino vertical con arco ojival, hoja verde tachonada y sello abacial dorado.
 */
function drawLockedDoor(ctx: CanvasRenderingContext2D): void {
  drawAutoTiledWall(ctx, 5, false, 0); // N+S conectado a lo largo del muro vertical de Biblioteca

  const a = 0.5 - WALL_THICK_HALF;
  const b = 0.5 + WALL_THICK_HALF;

  // Hoja verde envejecida con tablones verticales y arco ojival curvo de piedra
  fillIsoQuad(
    ctx,
    isoWallPt(b, 0.14, 52),
    isoWallPt(b, 0.86, 52),
    isoWallPt(b, 0.86, 2),
    isoWallPt(b, 0.14, 2),
    '#254233'
  );
  // Tablones verticales de madera verde oscura
  ctx.strokeStyle = 'rgba(14, 28, 20, 0.55)';
  ctx.lineWidth = 1;
  for (const vTab of [0.32, 0.5, 0.68]) {
    const t0 = isoWallPt(b, vTab, 2);
    const t1 = isoWallPt(b, vTab, 52);
    ctx.beginPath();
    ctx.moveTo(t0.x, t0.y);
    ctx.lineTo(t1.x, t1.y);
    ctx.stroke();
  }
  // Arco ojival curvo con dovelas de piedra sobre el dintel
  const pL = isoWallPt(b, 0.14, 52);
  const pM = isoWallPt(b, 0.5, 62);
  const pR = isoWallPt(b, 0.86, 52);
  const cL = isoWallPt(b, 0.24, 59);
  const cR = isoWallPt(b, 0.76, 59);
  ctx.strokeStyle = '#9e9075';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(pL.x, pL.y);
  ctx.quadraticCurveTo(cL.x, cL.y, pM.x, pM.y);
  ctx.quadraticCurveTo(cR.x, cR.y, pR.x, pR.y);
  ctx.stroke();
  ctx.strokeStyle = '#383024';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Herrajes de hierro con tachuelas metálicas
  ctx.strokeStyle = '#181b1f';
  ctx.lineWidth = 1.8;
  for (const hz of [16, 36]) {
    const hA = isoWallPt(b, 0.18, hz);
    const hB = isoWallPt(b, 0.82, hz);
    ctx.beginPath();
    ctx.moveTo(hA.x, hA.y);
    ctx.lineTo(hB.x, hB.y);
    ctx.stroke();
    for (const vr of [0.24, 0.42, 0.58, 0.76]) {
      const rp = isoWallPt(b, vr, hz);
      ctx.fillStyle = '#5c6470';
      ctx.fillRect(Math.round(rp.x), Math.round(rp.y) - 1, 1.5, 1.5);
    }
  }

  // Sello dorado abacial circular en relieve
  const seal = isoWallPt(b, 0.5, 27);
  ctx.fillStyle = '#9e772b';
  ctx.beginPath();
  ctx.ellipse(seal.x, seal.y, 3.2, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2cc68';
  ctx.beginPath();
  ctx.ellipse(seal.x - 0.5, seal.y - 0.5, 2.2, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#332510';
  ctx.fillRect(Math.round(seal.x) - 0.5, Math.round(seal.y) - 1, 1, 2.5);

  // Indicio dorado en la cara izquierda (lado Scriptorium)
  const sealL = isoWallPt(a, 0.5, 58);
  ctx.fillStyle = '#d9b152';
  ctx.fillRect(Math.round(sealL.x) - 1, Math.round(sealL.y) - 2, 3, 3);
}

/**
 * Escalera ascendente de piedra labrada con portal de arco superior (64x112, centro base en (32, 96)).
 */
function drawStairsUp(ctx: CanvasRenderingContext2D): void {
  const dy = 36; // Desplazamiento vertical para alojar el portal de arco superior completo

  // Sombra de contacto
  ctx.fillStyle = 'rgba(16, 12, 8, 0.36)';
  ctx.beginPath();
  ctx.ellipse(32, 58 + dy, 25, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  // Portal de arco de piedra apoyado directamente sobre el último peldaño (cero separación)
  // Bloque de mampostería del portal
  ctx.fillStyle = '#7d705a';
  ctx.beginPath();
  ctx.moveTo(32, 54);
  ctx.lineTo(60, 68);
  ctx.lineTo(60, 26);
  ctx.lineTo(32, 12);
  ctx.closePath();
  ctx.fill();
  // Cornisa superior biselada del portal
  ctx.fillStyle = '#b5a689';
  ctx.beginPath();
  ctx.moveTo(32, 12);
  ctx.lineTo(60, 26);
  ctx.lineTo(63, 24);
  ctx.lineTo(35, 10);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#3d362b';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Borde exterior de dovelas del arco (piedra clara) bajando hasta el último peldaño
  ctx.fillStyle = '#a89a7e';
  ctx.beginPath();
  ctx.moveTo(35, 56);
  ctx.lineTo(35, 27);
  ctx.quadraticCurveTo(46, 11, 57, 43);
  ctx.lineTo(57, 67);
  ctx.closePath();
  ctx.fill();

  // Vano oscuro profundo del arco (paso directo desde el 5º peldaño hacia la 2ª planta)
  ctx.fillStyle = '#15110e';
  ctx.beginPath();
  ctx.moveTo(38, 57);
  ctx.lineTo(38, 30);
  ctx.quadraticCurveTo(46, 17, 54, 44);
  ctx.lineTo(54, 65);
  ctx.closePath();
  ctx.fill();

  // Contorno nítido de dovelas y clave central del arco
  ctx.strokeStyle = '#383024';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(38, 57);
  ctx.lineTo(38, 30);
  ctx.quadraticCurveTo(46, 17, 54, 44);
  ctx.lineTo(54, 65);
  ctx.stroke();
  ctx.fillStyle = '#cfc1a3';
  ctx.fillRect(44, 20, 5, 6);

  // Cuerpo lateral de sillería de la rampa (enrasado con la jamba derecha del portal)
  ctx.fillStyle = '#5e5341';
  ctx.beginPath();
  ctx.moveTo(8, 56 + dy);
  ctx.lineTo(32, 68 + dy);
  ctx.lineTo(58, 55 + dy);
  ctx.lineTo(58, 28 + dy);
  ctx.lineTo(36, 17 + dy);
  ctx.lineTo(8, 44 + dy);
  ctx.closePath();
  ctx.fill();

  // Umbral ancho a ras del suelo y canto iluminado de cada huella.
  ctx.fillStyle = '#84735b';
  ctx.beginPath();
  ctx.moveTo(1, 96);
  ctx.lineTo(13, 90);
  ctx.lineTo(36, 101);
  ctx.lineTo(24, 108);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#443a2d';
  ctx.stroke();

  // 5 peldaños de piedra caliza entrando directamente en el umbral del arco
  for (let i = 0; i < 5; i++) {
    const x = 10 + i * 7;
    const y = 52 + dy - i * 8;
    ctx.fillStyle = '#c4b698';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 20, y + 10);
    ctx.lineTo(x + 27, y + 6);
    ctx.lineTo(x + 7, y - 4);
    ctx.closePath();
    ctx.fill();

    // Desgaste central más claro
    ctx.fillStyle = '#d8cbb0';
    ctx.fillRect(x + 11, y + 2, 5, 2);
    ctx.fillStyle = '#eddfbc';
    for (let k = 0; k < 10; k++) ctx.fillRect(x + 2 * k, y + k - 1, 2, 1);

    ctx.fillStyle = '#685b47';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 20, y + 10);
    ctx.lineTo(x + 20, y + 15);
    ctx.lineTo(x, y + 5);
    ctx.closePath();
    ctx.fill();
  }

  // Balaustrada de piedra y pasamanos de hierro forjado uniéndose a la jamba izquierda del arco
  ctx.strokeStyle = '#b5a689';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(8, 43 + dy);
  ctx.lineTo(36, 15 + dy);
  ctx.stroke();
  ctx.strokeStyle = '#2d2f36';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(8, 41 + dy);
  ctx.lineTo(36, 13 + dy);
  ctx.stroke();

  // Escalera limpia sin iconos 2D artificiales (el prompt interactivo guía al jugador)
}

/**
 * Escalera descendente de piedra con balaustrada y reja de hierro forjado (64x64, centro base en (32, 44)).
 */
function drawStairsDown(ctx: CanvasRenderingContext2D): void {
  // Brocal / hueco profundo de bajada con bisel de piedra
  drawIsoDiamond(ctx, 32, 24, '#14100d', '#5c5140');

  // 5 peldaños descendiendo claramente hacia la sombra
  for (let i = 0; i < 5; i++) {
    const x = 13 + i * 5;
    const y = 34 + i * 2.5;
    const shade =
      i === 0 ? '#cfc0a1' : i === 1 ? '#ab9c7e' : i === 2 ? '#85775e' : i === 3 ? '#5e5342' : '#3d352a';
    ctx.fillStyle = shade;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 20, y - 10);
    ctx.lineTo(x + 24, y - 8);
    ctx.lineTo(x + 4, y + 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2b241c';
    ctx.fillRect(x + 2, y + 1, 3, 1);
    ctx.fillStyle = i < 2 ? '#f0dcb0' : '#a79270';
    for (let k = 0; k < 10; k++) ctx.fillRect(x + k * 2, Math.round(y) - k, 2, 1);
  }

  // Pretil de piedra lateral (NW y NE) en torno al hueco
  ctx.fillStyle = '#8f8168';
  ctx.beginPath();
  ctx.moveTo(4, 38);
  ctx.lineTo(32, 24);
  ctx.lineTo(32, 18);
  ctx.lineTo(4, 32);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6e624e';
  ctx.beginPath();
  ctx.moveTo(32, 24);
  ctx.lineTo(60, 38);
  ctx.lineTo(60, 32);
  ctx.lineTo(32, 18);
  ctx.closePath();
  ctx.fill();

  // Reja / barandilla de hierro forjado negro con barrotes verticales (estilo La Abadía del Crimen)
  ctx.strokeStyle = '#1d2026';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(6, 22);
  ctx.lineTo(32, 9);
  ctx.lineTo(58, 22);
  ctx.stroke();

  // Barrotes verticales de la barandilla
  ctx.lineWidth = 1.5;
  for (let b = 0; b <= 6; b++) {
    const t = b / 6;
    const bxL = 8 + t * 24;
    const byL = 31 - t * 12;
    ctx.beginPath();
    ctx.moveTo(bxL, byL);
    ctx.lineTo(bxL, byL - 10);
    ctx.stroke();

    const bxR = 32 + t * 24;
    const byR = 19 + t * 12;
    ctx.beginPath();
    ctx.moveTo(bxR, byR);
    ctx.lineTo(bxR, byR - 10);
    ctx.stroke();
  }

  // Pilarete de esquina en piedra
  ctx.fillStyle = '#b5a689';
  ctx.fillRect(30, 8, 4, 14);
  ctx.fillStyle = '#786b54';
  ctx.fillRect(32, 9, 2, 13);

  // Escalera descendente limpia sin iconos 2D artificiales
}

/**
 * Gran hogar / fogón monumental de las Cocinas con campana, caldero, sartenes y leña (64x116).
 */
function drawHearth(ctx: CanvasRenderingContext2D): void {
  drawAutoTiledWall(ctx, 10, false, 0);
  const b = 0.5 + WALL_THICK_HALF;

  // Campana saliente amplia de piedra sobre el hogar (z=38..78)
  fillIsoQuad(
    ctx,
    isoWallPt(0.08, b + 0.12, 42),
    isoWallPt(0.92, b + 0.12, 42),
    isoWallPt(0.80, b, 76),
    isoWallPt(0.20, b, 76),
    '#8c7e65'
  );
  fillIsoQuad(
    ctx,
    isoWallPt(0.08, b + 0.12, 37),
    isoWallPt(0.92, b + 0.12, 37),
    isoWallPt(0.92, b + 0.12, 42),
    isoWallPt(0.08, b + 0.12, 42),
    '#b5a689'
  );

  // Boca oscura con fondo de ladrillo oscurecido por hollín y resplandor cálido
  fillIsoQuad(
    ctx,
    isoWallPt(0.14, b, 36),
    isoWallPt(0.86, b, 36),
    isoWallPt(0.86, b, 1),
    isoWallPt(0.14, b, 1),
    '#1c120c'
  );
  fillIsoQuad(
    ctx,
    isoWallPt(0.2, b, 24),
    isoWallPt(0.8, b, 24),
    isoWallPt(0.8, b, 2),
    isoWallPt(0.2, b, 2),
    'rgba(180, 62, 18, 0.28)'
  );

  // Brasas orgánicas, troncos cruzados y lenguas de fuego vivas
  const fPt = isoWallPt(0.5, b, 7);
  const fx = Math.round(fPt.x);
  const fy = Math.round(fPt.y);
  // Troncos cruzados
  ctx.strokeStyle = '#472814';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(fx - 9, fy + 3);
  ctx.lineTo(fx + 8, fy - 1);
  ctx.moveTo(fx - 7, fy - 1);
  ctx.lineTo(fx + 9, fy + 3);
  ctx.stroke();
  // Lengua exterior roja/naranja
  ctx.fillStyle = '#d93d14';
  ctx.beginPath();
  ctx.moveTo(fx - 8, fy + 2);
  ctx.quadraticCurveTo(fx - 9, fy - 6, fx - 3, fy - 11);
  ctx.quadraticCurveTo(fx, fy - 16, fx + 2, fy - 10);
  ctx.quadraticCurveTo(fx + 8, fy - 7, fx + 7, fy + 2);
  ctx.closePath();
  ctx.fill();
  // Lengua interior ámbar y núcleo amarillo
  ctx.fillStyle = '#ff991f';
  ctx.beginPath();
  ctx.moveTo(fx - 5, fy + 1);
  ctx.quadraticCurveTo(fx - 4, fy - 8, fx, fy - 12);
  ctx.quadraticCurveTo(fx + 4, fy - 7, fx + 4, fy + 1);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff5b3';
  ctx.beginPath();
  ctx.ellipse(fx, fy - 3, 2.5, 3.8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Caldero grande de hierro colgado con cadena y reflejo cálido inferior
  const cPt = isoWallPt(0.5, b, 24);
  ctx.fillStyle = '#1f2128';
  ctx.fillRect(Math.round(cPt.x), Math.round(cPt.y) - 11, 2, 8);
  ctx.beginPath();
  ctx.arc(Math.round(cPt.x) + 1, Math.round(cPt.y) - 1, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#525763';
  ctx.fillRect(Math.round(cPt.x) - 2, Math.round(cPt.y) - 4, 3, 2);
  ctx.fillStyle = 'rgba(255, 140, 32, 0.45)';
  ctx.beginPath();
  ctx.arc(Math.round(cPt.x) + 1, Math.round(cPt.y) + 2, 4, 0.2, Math.PI - 0.2);
  ctx.fill();

  // Sartén de cobre colgada en la jamba derecha
  const pPt = isoWallPt(0.88, b + 0.04, 24);
  ctx.fillStyle = '#b8682b';
  ctx.fillRect(Math.round(pPt.x) - 2, Math.round(pPt.y), 4, 5);
  ctx.fillStyle = '#e39652';
  ctx.fillRect(Math.round(pPt.x) - 1, Math.round(pPt.y) + 1, 2, 2);

  // Leña apilada al costado izquierdo
  const wPt = isoWallPt(0.08, b + 0.08, 6);
  ctx.fillStyle = '#5c3a20';
  ctx.fillRect(Math.round(wPt.x) - 3, Math.round(wPt.y) - 4, 7, 5);
  ctx.fillStyle = '#a67d4c';
  ctx.fillRect(Math.round(wPt.x) - 2, Math.round(wPt.y) - 3, 3, 2);
  ctx.fillRect(Math.round(wPt.x) + 1, Math.round(wPt.y) - 1, 2, 2);
}

/**
 * Bancal elevado de madera envejecida en perspectiva isométrica con coles e hierbas (64x48).
 */
function drawCropBed(ctx: CanvasRenderingContext2D, variant = 0): void {
  // Sombra de contacto
  ctx.fillStyle = 'rgba(18, 13, 9, 0.34)';
  ctx.beginPath();
  ctx.moveTo(8, 32);
  ctx.lineTo(32, 44);
  ctx.lineTo(56, 32);
  ctx.lineTo(32, 20);
  ctx.closePath();
  ctx.fill();

  // Costados de tablones envejecidos del bancal
  ctx.beginPath();
  ctx.moveTo(8, 25);
  ctx.lineTo(32, 37);
  ctx.lineTo(32, 43);
  ctx.lineTo(8, 31);
  ctx.closePath();
  ctx.fillStyle = '#6b482b';
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(32, 37);
  ctx.lineTo(56, 25);
  ctx.lineTo(56, 31);
  ctx.lineTo(32, 43);
  ctx.closePath();
  ctx.fillStyle = '#4a311d';
  ctx.fill();

  // Marco superior + tierra oscura húmeda interior
  ctx.beginPath();
  ctx.moveTo(8, 25);
  ctx.lineTo(32, 13);
  ctx.lineTo(56, 25);
  ctx.lineTo(32, 37);
  ctx.closePath();
  ctx.fillStyle = '#825a37';
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(12, 25);
  ctx.lineTo(32, 15);
  ctx.lineTo(52, 25);
  ctx.lineTo(32, 35);
  ctx.closePath();
  ctx.fillStyle = '#3c2a1a';
  ctx.fill();

  // Escarcha invernal en el borde de madera
  ctx.fillStyle = '#dce4ec';
  ctx.fillRect(28, 13, 8, 2);

  if (variant === 0) {
    // Variante 0: Coles invernales azul-verdosas con volumen
    const cabbages = [
      [23, 22], [35, 20], [19, 26], [31, 26], [43, 25], [29, 31]
    ];
    for (const [x, y] of cabbages) {
      ctx.fillStyle = '#264733';
      ctx.fillRect(x - 3, y - 1, 7, 5);
      ctx.fillStyle = '#447858';
      ctx.fillRect(x - 2, y - 2, 5, 4);
      ctx.fillStyle = '#82b595';
      ctx.fillRect(x - 1, y - 2, 3, 2);
    }
  } else if (variant === 1) {
    // Variante 1: Puerros y tutores de madera atados con cordel
    for (const [x, y] of [[20, 23], [32, 19], [44, 24], [30, 29]]) {
      ctx.fillStyle = '#5c3c22';
      ctx.fillRect(x, y - 12, 2, 13);
      ctx.fillStyle = '#d4e0d2';
      ctx.fillRect(x - 2, y - 3, 2, 4);
      ctx.fillStyle = '#4c7a3b';
      ctx.fillRect(x - 3, y - 8, 4, 5);
      ctx.fillStyle = '#7bb064';
      ctx.fillRect(x - 2, y - 9, 2, 3);
    }
    ctx.strokeStyle = '#9c8359';
    ctx.beginPath();
    ctx.moveTo(20, 14);
    ctx.lineTo(32, 10);
    ctx.lineTo(44, 15);
    ctx.stroke();
  } else {
    // Variante 2: Hierbas medicinales + cubo de madera y azada apoyada
    for (const [x, y] of [[22, 24], [32, 21], [28, 29]]) {
      ctx.fillStyle = '#335927';
      ctx.fillRect(x - 2, y - 4, 5, 5);
      ctx.fillStyle = '#6da352';
      ctx.fillRect(x - 1, y - 6, 3, 4);
    }
    // Cubo de madera con aro de hierro junto al bancal
    ctx.fillStyle = '#5c3c22';
    ctx.fillRect(42, 22, 7, 8);
    ctx.fillStyle = '#252830';
    ctx.fillRect(42, 24, 7, 1);
    ctx.fillRect(42, 28, 7, 1);
    ctx.fillStyle = '#4c86a8';
    ctx.fillRect(43, 22, 5, 2);
    // Azada de hierro apoyada
    ctx.strokeStyle = '#75502f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(15, 27);
    ctx.lineTo(25, 11);
    ctx.stroke();
    ctx.fillStyle = '#6d7480';
    ctx.fillRect(12, 26, 6, 3);
  }
}

/**
 * Fuente medieval monumental octogonal de piedra con musgo, escarcha, ondas y doble surtidor (88x74).
 */
function drawFountain(ctx: CanvasRenderingContext2D): void {
  const cx = 44;
  // Sombra proyectada amplia
  ctx.fillStyle = 'rgba(16, 13, 9, 0.40)';
  ctx.beginPath();
  ctx.ellipse(cx, 56, 36, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  // Basa escalonada octogonal
  const drawOctagon = (y: number, rx: number, ry: number, fill: string, stroke?: string) => {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + Math.PI / 8;
      const px = cx + Math.cos(a) * rx;
      const py = y + Math.sin(a) * ry;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  };

  // Escalón base
  drawOctagon(54, 34, 16, '#6e6452', '#3d362b');
  drawOctagon(51, 34, 16, '#9c8f77', '#4a4236');

  // Cuerpo del brocal octogonal facetado en 3 planos de luz (izquierda clara, centro medio, derecha sombra)
  const facet = (a0: number, a1: number, col: string) => {
    const x0 = cx + Math.cos(a0) * 28;
    const y0 = 39 + Math.sin(a0) * 13;
    const x1 = cx + Math.cos(a1) * 28;
    const y1 = 39 + Math.sin(a1) * 13;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.lineTo(x1, y1 + 11);
    ctx.lineTo(x0, y0 + 11);
    ctx.closePath();
    ctx.fillStyle = col;
    ctx.fill();
    ctx.strokeStyle = '#3d362b';
    ctx.lineWidth = 1;
    ctx.stroke();
  };
  facet(Math.PI * 0.875, Math.PI * 0.625, '#8c7f68');
  facet(Math.PI * 0.625, Math.PI * 0.375, '#756a57');
  facet(Math.PI * 0.375, Math.PI * 0.125, '#544b3d');
  drawOctagon(39, 28, 13, '#b8aa90', '#4a4236');

  // Musgo en la base húmeda y escarcha en el brocal
  ctx.fillStyle = '#485b2c';
  ctx.fillRect(cx - 22, 52, 7, 3);
  ctx.fillRect(cx + 8, 54, 8, 3);
  ctx.fillStyle = '#e0e8f0';
  ctx.fillRect(cx - 14, 27, 10, 2);
  ctx.fillRect(cx + 6, 28, 7, 2);

  // Espejo de agua profundo con ondas concéntricas y brillos
  drawOctagon(39, 21, 9.5, '#244d66');
  ctx.strokeStyle = '#4f91b5';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(cx, 39, 15, 6.5, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#7ec8e8';
  ctx.beginPath();
  ctx.ellipse(cx, 39, 9, 4, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#d4f4ff';
  ctx.fillRect(cx - 11, 37, 5, 1);
  ctx.fillRect(cx + 5, 41, 6, 1);

  // Columna central tallada con doble taza
  ctx.fillStyle = '#595042';
  ctx.fillRect(cx - 4, 15, 8, 24);
  ctx.fillStyle = '#9c8f78';
  ctx.fillRect(cx - 4, 15, 4, 24);
  // Taza inferior elíptica con sombra y espejo de agua
  ctx.fillStyle = '#6e6350';
  ctx.beginPath();
  ctx.ellipse(cx, 25, 11, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c4b69b';
  ctx.beginPath();
  ctx.ellipse(cx, 23, 12, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5da9cf';
  ctx.beginPath();
  ctx.ellipse(cx, 23, 9, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  // Taza superior elíptica
  ctx.fillStyle = '#6e6350';
  ctx.beginPath();
  ctx.ellipse(cx, 15.5, 6.5, 2.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d4c6ab';
  ctx.beginPath();
  ctx.ellipse(cx, 14, 7, 2.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7ec8e8';
  ctx.beginPath();
  ctx.ellipse(cx, 14, 4.5, 1.8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Chorros arqueados vivos y espuma
  ctx.fillStyle = '#b5e8fc';
  ctx.fillRect(cx - 1, 6, 2, 8);
  ctx.fillStyle = '#eefbff';
  ctx.fillRect(cx - 1, 5, 1, 5);
  ctx.strokeStyle = '#93d8f2';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - 10, 24);
  ctx.quadraticCurveTo(cx - 14, 30, cx - 12, 38);
  ctx.moveTo(cx + 10, 24);
  ctx.quadraticCurveTo(cx + 14, 30, cx + 12, 38);
  ctx.stroke();
  ctx.fillStyle = '#e0f7ff';
  ctx.fillRect(cx - 14, 38, 4, 2);
  ctx.fillRect(cx + 10, 38, 4, 2);
}

/**
 * Arbusto de jardín medieval con follaje esculpido y flores de lavanda/romero (64x52).
 */
function drawGardenBush(ctx: CanvasRenderingContext2D): void {
  const rand = makeRng(443);
  ctx.fillStyle = 'rgba(16, 14, 10, 0.34)';
  ctx.beginPath();
  ctx.ellipse(32, 38, 16, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tronquitos oscuros en la base
  ctx.fillStyle = '#3b2919';
  ctx.fillRect(30, 33, 4, 4);

  // Masa base oscura verde bosque
  const blobs = [
    { x: 24, y: 29, r: 9, c: '#1f3317' },
    { x: 40, y: 29, r: 9, c: '#1b2b14' },
    { x: 32, y: 24, r: 12, c: '#28401e' },
    { x: 29, y: 21, r: 9, c: '#3b5d2a' }
  ];
  for (const b of blobs) {
    ctx.fillStyle = b.c;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Hojas pixel art en relieve
  for (let i = 0; i < 42; i++) {
    const a = rand() * Math.PI * 2;
    const d = Math.sqrt(rand()) * 13;
    const px = Math.round(31 + Math.cos(a) * d);
    const py = Math.round(25 + Math.sin(a) * d * 0.72);
    ctx.fillStyle = py < 21 ? '#6b9143' : py < 27 ? '#4a6e2f' : '#2c451e';
    ctx.fillRect(px, py, 2, 2);
  }

  // Florecillas discretas de romero/lavanda
  ctx.fillStyle = '#9e88c2';
  ctx.fillRect(25, 19, 2, 1);
  ctx.fillRect(35, 22, 2, 1);
  ctx.fillRect(29, 26, 2, 1);
}

/**
 * Sacos redondeados de arpillera con costuras, pliegues y grano derramado (64x52).
 */
function drawGrainSacks(ctx: CanvasRenderingContext2D, variant = 0): void {
  ctx.fillStyle = 'rgba(18, 13, 9, 0.36)';
  ctx.beginPath();
  ctx.ellipse(32, 39, 19, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Dibuja un saco de arpillera orgánico con base redondeada, pliegues y cuello fruncido
  const drawBurlapSack = (x: number, y: number, w: number, h: number, openGrain = false) => {
    const cx = x + w / 2;
    const cy = y + h * 0.58;
    ctx.fillStyle = '#382a1a';
    ctx.beginPath();
    ctx.ellipse(cx, cy, w * 0.56, h * 0.52, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7d663f';
    ctx.beginPath();
    ctx.ellipse(cx, cy, w * 0.5, h * 0.46, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a88d5c';
    ctx.beginPath();
    ctx.ellipse(cx - 1.5, cy - 1, w * 0.36, h * 0.36, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c4a875';
    ctx.beginPath();
    ctx.ellipse(cx - 2.5, cy - 2, w * 0.2, h * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();
    // Pliegues curvos de peso
    ctx.strokeStyle = '#5c4628';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy + 1, w * 0.36, 0.2, Math.PI - 0.2);
    ctx.stroke();

    if (openGrain) {
      ctx.fillStyle = '#e0be62';
      ctx.beginPath();
      ctx.ellipse(cx, y + 1, w * 0.36, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f5dc8a';
      ctx.beginPath();
      ctx.ellipse(cx - 1, y + 0.5, w * 0.22, 1.5, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Cuerda y cuello fruncido
      ctx.fillStyle = '#4f3a20';
      ctx.fillRect(cx - w * 0.22, y - 1, w * 0.44, 2);
      ctx.fillStyle = '#c4a875';
      ctx.beginPath();
      ctx.ellipse(cx, y - 2.5, w * 0.24, 2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  if (variant === 0) {
    drawBurlapSack(15, 25, 14, 14, false);
    drawBurlapSack(31, 27, 15, 13, false);
    drawBurlapSack(23, 18, 13, 12, false);
  } else if (variant === 1) {
    // Saco abierto con grano dorado + pala de madera
    drawBurlapSack(16, 23, 16, 16, true);
    drawBurlapSack(34, 26, 13, 13, false);
    ctx.fillStyle = '#e0be62';
    ctx.fillRect(14, 40, 8, 2);
    ctx.strokeStyle = '#6b4728';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(28, 22);
    ctx.lineTo(39, 10);
    ctx.stroke();
  } else {
    // Saco + dos tinajas / ánforas de barro cocido
    drawBurlapSack(16, 25, 14, 14, false);
    const drawAmphora = (cx: number, cy: number) => {
      // Cuerpo panzudo redondeado con brillo de terracota y asas
      ctx.fillStyle = '#3d2013';
      ctx.beginPath();
      ctx.ellipse(cx, cy - 2, 6, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#8f4f33';
      ctx.beginPath();
      ctx.ellipse(cx, cy - 2, 5, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#b56c4a';
      ctx.beginPath();
      ctx.ellipse(cx - 1.5, cy - 3.5, 2.2, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      // Cuello estrecho y boca elíptica
      ctx.fillStyle = '#6b3a24';
      ctx.fillRect(cx - 2.5, cy - 11, 5, 3.5);
      ctx.fillStyle = '#3d2013';
      ctx.beginPath();
      ctx.ellipse(cx, cy - 11, 3, 1.3, 0, 0, Math.PI * 2);
      ctx.fill();
      // Asas laterales
      ctx.strokeStyle = '#6b3a24';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx - 4.5, cy - 6.5, 2, Math.PI * 0.5, Math.PI * 1.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + 4.5, cy - 6.5, 2, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.stroke();
    };
    drawAmphora(38, 35);
    drawAmphora(46, 32);
  }
}

/**
 * 3 variantes ricas de toneles, caballetes y cajas para el Almacén (64x52).
 */
function drawBarrelCrate(ctx: CanvasRenderingContext2D, variant = 0): void {
  ctx.fillStyle = 'rgba(18, 13, 9, 0.36)';
  ctx.beginPath();
  ctx.ellipse(32, 39, 20, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  if (variant === 0) {
    // Gran tonel tumbado en ángulo isométrico sobre caballete con espita de latón
    ctx.fillStyle = '#3d2514';
    ctx.fillRect(17, 30, 4, 10);
    ctx.fillRect(39, 36, 4, 9);

    ctx.save();
    ctx.translate(31, 25);
    ctx.rotate(0.42);
    ctx.fillStyle = '#2d1c0f';
    ctx.beginPath();
    ctx.ellipse(0, 0, 17, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6b4426';
    ctx.beginPath();
    ctx.ellipse(0, 0, 16, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#946138';
    ctx.beginPath();
    ctx.ellipse(0, -2.5, 14, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Aros de hierro curvos
    ctx.strokeStyle = '#252830';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-8, -8);
    ctx.quadraticCurveTo(-5, 0, -8, 8);
    ctx.moveTo(8, -8);
    ctx.quadraticCurveTo(11, 0, 8, 8);
    ctx.stroke();
    // Tapa frontal y espita de latón
    ctx.fillStyle = '#4d301a';
    ctx.beginPath();
    ctx.ellipse(14, 0, 3.5, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d4af52';
    ctx.fillRect(15, 0, 4, 2);
    ctx.restore();
  } else if (variant === 1) {
    // Par de toneles verticales con tapas elípticas y aros curvos
    const drawVBarrel = (x: number, y: number) => {
      ctx.fillStyle = '#2d1c0f';
      ctx.fillRect(x, y, 14, 18);
      ctx.fillStyle = '#6b4426';
      ctx.fillRect(x + 1, y + 1, 12, 16);
      ctx.fillStyle = '#916038';
      ctx.fillRect(x + 2, y + 1, 5, 16);
      // Base y tapa elípticas
      ctx.fillStyle = '#52331b';
      ctx.beginPath();
      ctx.ellipse(x + 7, y + 18, 7, 2.8, 0, 0, Math.PI);
      ctx.fill();
      ctx.fillStyle = '#8c5d37';
      ctx.beginPath();
      ctx.ellipse(x + 7, y, 7, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#362112';
      ctx.lineWidth = 1;
      ctx.stroke();
      // Aros de hierro curvos
      ctx.strokeStyle = '#252830';
      ctx.lineWidth = 1.8;
      for (const ay of [y + 5, y + 13]) {
        ctx.beginPath();
        ctx.ellipse(x + 7, ay, 7, 2.2, 0, 0, Math.PI);
        ctx.stroke();
      }
    };
    drawVBarrel(15, 20);
    drawVBarrel(33, 22);
    // Jarra de barro sobre el tonel izquierdo
    ctx.fillStyle = '#9e5c3a';
    ctx.beginPath();
    ctx.ellipse(22, 16, 3.2, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c47b54';
    ctx.fillRect(20.5, 13, 1.5, 4);
  } else {
    // Pila de dos cajas de madera claveteadas con herrajes
    const drawCrate = (x: number, y: number) => {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 10, y - 5);
      ctx.lineTo(x + 20, y);
      ctx.lineTo(x + 10, y + 5);
      ctx.closePath();
      ctx.fillStyle = '#9e6f44';
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 10, y + 5);
      ctx.lineTo(x + 10, y + 16);
      ctx.lineTo(x, y + 11);
      ctx.closePath();
      ctx.fillStyle = '#754e2d';
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(x + 10, y + 5);
      ctx.lineTo(x + 20, y);
      ctx.lineTo(x + 20, y + 11);
      ctx.lineTo(x + 10, y + 16);
      ctx.closePath();
      ctx.fillStyle = '#4e331c';
      ctx.fill();

      ctx.strokeStyle = '#332010';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x + 1, y + 1);
      ctx.lineTo(x + 9, y + 15);
      ctx.moveTo(x + 11, y + 15);
      ctx.lineTo(x + 19, y + 1);
      ctx.stroke();
    };
    drawCrate(14, 24);
    drawCrate(30, 26);
    drawCrate(22, 13);
  }
}

/**
 * 2 variantes de pesebre de establo: heno o abrevadero con cubo (64x52).
 */
function drawStableManger(ctx: CanvasRenderingContext2D, variant = 0): void {
  ctx.fillStyle = 'rgba(18, 13, 9, 0.34)';
  ctx.beginPath();
  ctx.ellipse(32, 38, 18, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#3b2413';
  ctx.fillRect(15, 30, 3, 10);
  ctx.fillRect(46, 30, 3, 10);
  ctx.fillRect(30, 36, 3, 8);

  // Artesa pesada de tablones
  ctx.beginPath();
  ctx.moveTo(12, 24);
  ctx.lineTo(36, 36);
  ctx.lineTo(36, 28);
  ctx.lineTo(12, 16);
  ctx.closePath();
  ctx.fillStyle = '#6b4528';
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(36, 36);
  ctx.lineTo(50, 29);
  ctx.lineTo(50, 21);
  ctx.lineTo(36, 28);
  ctx.closePath();
  ctx.fillStyle = '#472d19';
  ctx.fill();

  if (variant === 0) {
    // Heno dorado en capas + briznas en el suelo
    ctx.beginPath();
    ctx.moveTo(14, 17);
    ctx.lineTo(28, 11);
    ctx.lineTo(48, 21);
    ctx.lineTo(36, 28);
    ctx.closePath();
    ctx.fillStyle = '#b58d38';
    ctx.fill();
    ctx.fillStyle = '#dbb356';
    ctx.fillRect(20, 14, 16, 6);
    ctx.fillStyle = '#f0cf78';
    ctx.fillRect(24, 13, 9, 3);
  } else {
    // Abrevadero con agua fresca + cubo de madera al lado
    ctx.beginPath();
    ctx.moveTo(15, 17);
    ctx.lineTo(29, 11);
    ctx.lineTo(47, 20);
    ctx.lineTo(35, 27);
    ctx.closePath();
    ctx.fillStyle = '#2e5d7a';
    ctx.fill();
    ctx.fillStyle = '#6eb4d9';
    ctx.fillRect(24, 17, 10, 2);
    ctx.fillRect(30, 20, 6, 1);

    // Cubo de madera junto al abrevadero
    ctx.fillStyle = '#5c3c22';
    ctx.fillRect(46, 32, 7, 8);
    ctx.fillStyle = '#252830';
    ctx.fillRect(46, 34, 7, 1);
    ctx.fillRect(46, 38, 7, 1);
  }
}

/**
 * 2 variantes de caballo medieval (castaño alazán y tordo gris) sin manta roja clonada (64x58).
 */
function drawStableHorse(ctx: CanvasRenderingContext2D, variant = 0, animFrame = 0): void {
  const pal =
    variant === 0
      ? { dark: '#452613', mid: '#6e3f20', light: '#8f5730', hi: '#b07144', mane: '#1f130c', saddle: '#4a3220' }
      : { dark: '#54575c', mid: '#84888f', light: '#adb2ba', hi: '#cfd4dc', mane: '#383a3e', saddle: '#5c3c24' };

  ctx.fillStyle = 'rgba(18, 13, 9, 0.38)';
  ctx.beginPath();
  ctx.ellipse(31, 45, 18, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Patas musculosas con rodillas y cascos
  ctx.fillStyle = pal.dark;
  ctx.fillRect(18, 30, 4, 14);
  ctx.fillRect(24, 32, 4, 14);
  ctx.fillRect(35, 33, 4, 14);
  ctx.fillRect(40, 31, 4, 14);
  ctx.fillStyle = pal.mid;
  ctx.fillRect(19, 31, 2, 10);
  ctx.fillRect(36, 34, 2, 10);
  ctx.fillStyle = '#1c1510';
  ctx.fillRect(18, 43, 4, 2);
  ctx.fillRect(24, 45, 4, 2);
  ctx.fillRect(35, 46, 4, 2);
  ctx.fillRect(40, 44, 4, 2);

  // Cuerpo con grupa y pecho voluminosos
  ctx.fillStyle = pal.dark;
  ctx.beginPath();
  ctx.ellipse(30, 27, 14, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = pal.mid;
  ctx.beginPath();
  ctx.ellipse(30, 26, 13, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = pal.light;
  ctx.beginPath();
  ctx.ellipse(29, 23, 10, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = pal.hi;
  ctx.fillRect(24, 21, 9, 2);

  // Silla/cincha sobria de cuero (en vez de manta roja chillona)
  ctx.fillStyle = pal.saddle;
  ctx.fillRect(25, 20, 9, 6);
  ctx.fillStyle = '#2b1d12';
  ctx.fillRect(29, 26, 2, 8);
  ctx.fillStyle = '#c4a052';
  ctx.fillRect(29, 29, 2, 2);

  // Cuello, cabeza y cola con animación discreta de 2 fotogramas (cabeceo y movimiento de cola)
  const headDrop = animFrame === 1 ? 3 : 0;
  const tailShift = animFrame === 1 ? -2 : 0;
  if (variant === 1) {
    ctx.beginPath();
    ctx.moveTo(37, 23);
    ctx.lineTo(48, 29 + headDrop);
    ctx.lineTo(46, 35 + headDrop);
    ctx.lineTo(35, 28);
    ctx.closePath();
    ctx.fillStyle = pal.mid;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(46, 29 + headDrop);
    ctx.lineTo(52, 36 + headDrop);
    ctx.lineTo(49, 41 + headDrop);
    ctx.lineTo(44, 37 + headDrop);
    ctx.closePath();
    ctx.fillStyle = pal.light;
    ctx.fill();

    ctx.fillStyle = pal.dark;
    ctx.fillRect(46, 27 + headDrop, 2, 3);
    ctx.fillStyle = '#1c1510';
    ctx.fillRect(48, 34 + headDrop, 2, 2);
    ctx.fillStyle = pal.mane;
    ctx.fillRect(39, 23 + Math.floor(headDrop * 0.5), 6, 4);
    ctx.fillRect(14 + tailShift, 24, 4, 11);
    ctx.fillRect(13 + tailShift, 31, 3, 6);
  } else {
    ctx.beginPath();
    ctx.moveTo(36, 24);
    ctx.lineTo(40, 12 + headDrop);
    ctx.lineTo(45, 13 + headDrop);
    ctx.lineTo(42, 27);
    ctx.closePath();
    ctx.fillStyle = pal.mid;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(40, 11 + headDrop);
    ctx.lineTo(47, 10 + headDrop);
    ctx.lineTo(51, 16 + headDrop);
    ctx.lineTo(46, 18 + headDrop);
    ctx.lineTo(40, 15 + headDrop);
    ctx.closePath();
    ctx.fillStyle = pal.light;
    ctx.fill();

    ctx.fillStyle = pal.dark;
    ctx.fillRect(41, 8 + headDrop, 2, 3);
    ctx.fillStyle = '#1c1510';
    ctx.fillRect(45, 12 + headDrop, 2, 2);
    ctx.fillRect(50, 15 + headDrop, 1, 2);

    ctx.fillStyle = pal.mane;
    ctx.fillRect(36, 11 + Math.floor(headDrop * 0.5), 4, 10);
    ctx.fillRect(14 + tailShift, 24, 4, 11);
    ctx.fillRect(13 + tailShift, 31, 3, 6);
  }
}

/**
 * Mesa de refectorio de roble con camino de lino, platos de peltre, pan, jarras y vela (64x56).
 */
function drawDiningTable(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = 'rgba(16, 12, 8, 0.34)';
  ctx.beginPath();
  ctx.ellipse(32, 42, 24, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Caballetes robustos de roble
  ctx.fillStyle = '#382212';
  ctx.fillRect(13, 28, 4, 15);
  ctx.fillRect(47, 28, 4, 15);
  ctx.fillRect(30, 35, 4, 15);

  // Tramo continuo de mesa comunal larga del Refectorio (+gx) con platos de peltre y jarras
  ctx.fillStyle = '#52351e';
  ctx.beginPath();
  ctx.moveTo(2, 22);
  ctx.lineTo(36, 39);
  ctx.lineTo(36, 44);
  ctx.lineTo(2, 27);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#3b2514';
  ctx.beginPath();
  ctx.moveTo(36, 39);
  ctx.lineTo(62, 26);
  ctx.lineTo(62, 31);
  ctx.lineTo(36, 44);
  ctx.closePath();
  ctx.fill();

  // Tablero largo oscuro de roble (cubre casi todo el ancho de la losa para unir tramos fff)
  ctx.beginPath();
  ctx.moveTo(2, 22);
  ctx.lineTo(28, 9);
  ctx.lineTo(62, 26);
  ctx.lineTo(36, 39);
  ctx.closePath();
  ctx.fillStyle = '#704b2d';
  ctx.fill();
  ctx.strokeStyle = '#362213';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Platos de peltre (gris plateado con borde oscuro), jarras de barro y hogaza de pan
  const drawPlate = (px: number, py: number) => {
    ctx.fillStyle = '#5c636b';
    ctx.beginPath();
    ctx.ellipse(px, py, 5, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d4dbe0';
    ctx.beginPath();
    ctx.ellipse(px, py - 0.5, 4, 2, 0, 0, Math.PI * 2);
    ctx.fill();
  };
  drawPlate(16, 22);
  drawPlate(32, 30);
  drawPlate(46, 24);
  drawPlate(30, 16);

  // Jarras de barro cocido y hogaza
  ctx.fillStyle = '#9e5d38';
  ctx.fillRect(23, 18, 4, 6);
  ctx.fillStyle = '#c47b4e';
  ctx.fillRect(24, 19, 2, 4);

  ctx.fillStyle = '#c78c3e';
  ctx.fillRect(36, 22, 6, 3);
  ctx.fillStyle = '#e0ab5c';
  ctx.fillRect(37, 21, 4, 2);

  // Pequeño candelabro negro de mesa con vela blanca (como en la referencia del Refectorio)
  ctx.fillStyle = '#1f2126';
  ctx.fillRect(31, 22, 4, 2);
  ctx.fillStyle = '#f2ead4';
  ctx.fillRect(32, 16, 2, 6);
  ctx.fillStyle = '#ffbe42';
  ctx.fillRect(32, 13, 2, 3);
}

/**
 * Banco bajo de madera de roble sin respaldo para el Refectorio y galería (64x48, base en (32, 32)).
 */
function drawRefectoryBench(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = 'rgba(16, 12, 8, 0.34)';
  ctx.beginPath();
  ctx.ellipse(32, 36, 18, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Patas de caballete escalonadas en perspectiva isométrica 2:1
  ctx.fillStyle = '#382314';
  ctx.fillRect(15, 25, 4, 11);
  ctx.fillRect(41, 37, 4, 10);
  // Travesaño paralelo al eje isométrico +gx (pendiente 2:1)
  ctx.strokeStyle = '#2e1b0e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(17, 32);
  ctx.lineTo(43, 44);
  ctx.stroke();

  // Tablón de asiento alineado en +gx
  ctx.beginPath();
  ctx.moveTo(10, 24);
  ctx.lineTo(22, 18);
  ctx.lineTo(52, 33);
  ctx.lineTo(40, 39);
  ctx.closePath();
  ctx.fillStyle = '#7a5130';
  ctx.fill();
  ctx.strokeStyle = '#362112';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Canto frontal izquierdo
  ctx.fillStyle = '#4f331d';
  ctx.beginPath();
  ctx.moveTo(10, 24);
  ctx.lineTo(40, 39);
  ctx.lineTo(40, 42);
  ctx.lineTo(10, 27);
  ctx.closePath();
  ctx.fill();

  // Canto lateral derecho en sombra
  ctx.fillStyle = '#362112';
  ctx.beginPath();
  ctx.moveTo(40, 39);
  ctx.lineTo(52, 33);
  ctx.lineTo(52, 36);
  ctx.lineTo(40, 42);
  ctx.closePath();
  ctx.fill();
}

/**
 * Mesa robusta de preparación de Cocinas con panes, verduras, olla de cobre y cuencos (64x56, base en (32, 38)).
 */
function drawKitchenTable(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = 'rgba(16, 12, 8, 0.38)';
  ctx.beginPath();
  ctx.ellipse(32, 43, 22, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#3b2414';
  ctx.fillRect(11, 28, 4, 17);
  ctx.fillRect(49, 28, 4, 17);
  ctx.fillRect(30, 36, 4, 15);

  // Tablero grueso de carnicero/cocina con polvo de harina
  ctx.beginPath();
  ctx.moveTo(8, 24);
  ctx.lineTo(32, 36);
  ctx.lineTo(56, 24);
  ctx.lineTo(32, 12);
  ctx.closePath();
  ctx.fillStyle = '#96714c';
  ctx.fill();
  ctx.strokeStyle = '#3d2817';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = '#63472d';
  ctx.beginPath();
  ctx.moveTo(8, 24);
  ctx.lineTo(32, 36);
  ctx.lineTo(32, 41);
  ctx.lineTo(8, 29);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#47321e';
  ctx.beginPath();
  ctx.moveTo(32, 36);
  ctx.lineTo(56, 24);
  ctx.lineTo(56, 29);
  ctx.lineTo(32, 41);
  ctx.closePath();
  ctx.fill();

  // Hogazas de pan redondeadas recién horneadas
  ctx.fillStyle = '#9e6224';
  ctx.beginPath();
  ctx.ellipse(20, 23, 4.8, 2.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e6ad5e';
  ctx.beginPath();
  ctx.ellipse(19.5, 22, 3.6, 1.9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f0e8d5';
  ctx.beginPath();
  ctx.ellipse(28, 26, 3.5, 1.8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Olla de cobre cilíndrica con boca elíptica
  ctx.fillStyle = '#9e531e';
  ctx.beginPath();
  ctx.ellipse(35.5, 21, 5, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b56328';
  ctx.fillRect(31, 14, 9, 7);
  ctx.fillStyle = '#e69852';
  ctx.fillRect(32, 15, 3.5, 5.5);
  ctx.fillStyle = '#3d2312';
  ctx.beginPath();
  ctx.ellipse(35.5, 14, 4.5, 2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Coles/verduras redondeadas y cuenco elíptico de barro
  ctx.fillStyle = '#3d7d47';
  ctx.beginPath();
  ctx.ellipse(45, 22, 3.5, 2.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#73bd7a';
  ctx.beginPath();
  ctx.ellipse(44.5, 21, 2.2, 1.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#9c5c38';
  ctx.beginPath();
  ctx.ellipse(31.5, 28, 4, 2, 0, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Cruz de madera tallada sobre muro encalado de galería (24x32).
 */
/**
 * Telaraña discreta en pixel art para rincones de Almacenes y Biblioteca (24x24).
 */
function drawCobweb(ctx: CanvasRenderingContext2D): void {
  ctx.strokeStyle = 'rgba(215, 212, 200, 0.36)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  // Radios desde esquina superior izquierda
  ctx.moveTo(1, 1);
  ctx.lineTo(22, 4);
  ctx.moveTo(1, 1);
  ctx.lineTo(18, 16);
  ctx.moveTo(1, 1);
  ctx.lineTo(10, 22);
  ctx.moveTo(1, 1);
  ctx.lineTo(3, 21);
  // Arcos concéntricos
  ctx.moveTo(7, 2);
  ctx.quadraticCurveTo(6, 6, 2, 7);
  ctx.moveTo(13, 3);
  ctx.quadraticCurveTo(11, 11, 3, 13);
  ctx.moveTo(19, 4);
  ctx.quadraticCurveTo(15, 15, 4, 19);
  ctx.stroke();
}

function drawWallCross(ctx: CanvasRenderingContext2D): void {
  // Proyección isométrica sobre muro (+0.5 pendiente en X) con grosor 3D
  const wPt = (u: number, z: number) => ({
    x: 12 + u,
    y: 16 + u * 0.5 - z
  });
  const quad = (u0: number, u1: number, z0: number, z1: number, col: string) => {
    const a = wPt(u0, z1);
    const b = wPt(u1, z1);
    const c = wPt(u1, z0);
    const d = wPt(u0, z0);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.lineTo(c.x, c.y);
    ctx.lineTo(d.x, d.y);
    ctx.closePath();
    ctx.fill();
  };
  // Sombra proyectada sobre el encalado
  quad(-1, 3, -12, 11, 'rgba(35, 28, 20, 0.35)');
  quad(-7, 9, 1, 5, 'rgba(35, 28, 20, 0.35)');
  // Cuerpo de madera oscura con bisel iluminado
  quad(-2, 2, -11, 12, '#4a2f1a');
  quad(-8, 8, 2, 6, '#4a2f1a');
  quad(-2, 0.5, -10, 12, '#855a36');
  quad(-8, 7, 3.5, 6, '#855a36');
}

/**
 * Ventana ojival rehundida en muro encalado de galería de Celdas (32x48).
 */
function drawGalleryWindow(ctx: CanvasRenderingContext2D): void {
  const wPt = (u: number, z: number) => ({
    x: 4 + u * 24,
    y: 34 + u * 12 - z
  });
  const bL = wPt(0.12, 0);
  const bR = wPt(0.88, 0);
  const sL = wPt(0.12, 20);
  const sR = wPt(0.88, 20);
  const apex = wPt(0.5, 30);

  // Marco oscuro del vano rehundido
  ctx.fillStyle = '#3b3329';
  ctx.beginPath();
  ctx.moveTo(bL.x, bL.y);
  ctx.lineTo(bR.x, bR.y);
  ctx.lineTo(sR.x, sR.y);
  ctx.quadraticCurveTo(wPt(0.85, 27).x, wPt(0.85, 27).y, apex.x, apex.y);
  ctx.quadraticCurveTo(wPt(0.15, 27).x, wPt(0.15, 27).y, sL.x, sL.y);
  ctx.closePath();
  ctx.fill();

  // Cristal interior extendido hasta la punta ojival con reflejo diagonal y alféizar
  const gBL = wPt(0.2, 2);
  const gBR = wPt(0.8, 2);
  const gSL = wPt(0.2, 19);
  const gSR = wPt(0.8, 19);
  const gApex = wPt(0.5, 28);
  ctx.fillStyle = '#4f5c6e';
  ctx.beginPath();
  ctx.moveTo(gBL.x, gBL.y);
  ctx.lineTo(gBR.x, gBR.y);
  ctx.lineTo(gSR.x, gSR.y);
  ctx.quadraticCurveTo(wPt(0.76, 25).x, wPt(0.76, 25).y, gApex.x, gApex.y);
  ctx.quadraticCurveTo(wPt(0.24, 25).x, wPt(0.24, 25).y, gSL.x, gSL.y);
  ctx.closePath();
  ctx.fill();
  // Reflejo diagonal luminoso en el vidrio
  fillIsoQuad(ctx, wPt(0.24, 18), wPt(0.52, 21), wPt(0.42, 6), wPt(0.24, 8), 'rgba(205, 224, 245, 0.26)');
  // Alféizar de piedra iluminado
  fillIsoQuad(ctx, wPt(0.08, 2), wPt(0.92, 2), wPt(0.92, -1), wPt(0.08, -1), '#b8ad97');

  ctx.strokeStyle = '#24272e';
  ctx.lineWidth = 1;
  ctx.beginPath();
  const pM0 = wPt(0.5, 2);
  const pM1 = wPt(0.5, 27);
  ctx.moveTo(pM0.x, pM0.y);
  ctx.lineTo(pM1.x, pM1.y);
  const pH0 = wPt(0.2, 11);
  const pH1 = wPt(0.8, 11);
  ctx.moveTo(pH0.x, pH0.y);
  ctx.lineTo(pH1.x, pH1.y);
  ctx.stroke();
}

/**
 * Vidriera gótica medieval alineada en perspectiva isométrica (+gx, pendiente 0.5) (32x60).
 */
function drawStainedGlassWindow(ctx: CanvasRenderingContext2D): void {
  const wPt = (u: number, z: number) => ({
    x: 4 + u * 24,
    y: 44 + u * 12 - z
  });

  // Marco ojival de piedra oscura siguiendo el plano inclinado del muro norte
  const bL = wPt(0, 0);
  const bR = wPt(1, 0);
  const sL = wPt(0, 28);
  const sR = wPt(1, 28);
  const apex = wPt(0.5, 42);

  ctx.fillStyle = '#383024';
  ctx.beginPath();
  ctx.moveTo(bL.x, bL.y);
  ctx.lineTo(bR.x, bR.y);
  ctx.lineTo(sR.x, sR.y);
  ctx.quadraticCurveTo(wPt(0.9, 38).x, wPt(0.9, 38).y, apex.x, apex.y);
  ctx.quadraticCurveTo(wPt(0.1, 38).x, wPt(0.1, 38).y, sL.x, sL.y);
  ctx.closePath();
  ctx.fill();

  // Cristales inferiores (zafiro y esmeralda con emplomado gótico)
  fillIsoQuad(ctx, wPt(0.12, 16), wPt(0.46, 16), wPt(0.46, 3), wPt(0.12, 3), '#244e8a');
  fillIsoQuad(ctx, wPt(0.16, 14), wPt(0.42, 14), wPt(0.42, 5), wPt(0.16, 5), '#3c78bf');
  fillIsoQuad(ctx, wPt(0.54, 16), wPt(0.88, 16), wPt(0.88, 3), wPt(0.54, 3), '#2c7a5c');
  fillIsoQuad(ctx, wPt(0.58, 14), wPt(0.84, 14), wPt(0.84, 5), wPt(0.58, 5), '#52b38a');

  // Cristales medios (rubí profundo y ámbar cálido)
  fillIsoQuad(ctx, wPt(0.12, 28), wPt(0.46, 28), wPt(0.46, 18), wPt(0.12, 18), '#942828');
  fillIsoQuad(ctx, wPt(0.16, 26), wPt(0.42, 26), wPt(0.42, 20), wPt(0.16, 20), '#cf4a44');
  fillIsoQuad(ctx, wPt(0.54, 28), wPt(0.88, 28), wPt(0.88, 18), wPt(0.54, 18), '#c78c2e');
  fillIsoQuad(ctx, wPt(0.58, 26), wPt(0.84, 26), wPt(0.84, 20), wPt(0.58, 20), '#f0ca65');

  // Rosetón / tracería ojival superior con emplomado oscuro
  fillIsoQuad(ctx, wPt(0.24, 34), wPt(0.76, 34), wPt(0.76, 29), wPt(0.24, 29), '#e0b048');
  fillIsoQuad(ctx, wPt(0.38, 39), wPt(0.62, 39), wPt(0.62, 34), wPt(0.38, 34), '#bf3a36');

  // Retícula de plomo (emplomado horizontal y parteluz central)
  ctx.strokeStyle = '#1b1712';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (const lz of [9, 17, 23, 29]) {
    const pA = wPt(0.12, lz);
    const pB = wPt(0.88, lz);
    ctx.moveTo(pA.x, pA.y);
    ctx.lineTo(pB.x, pB.y);
  }
  const mBot = wPt(0.5, 2);
  const mTop = wPt(0.5, 34);
  ctx.moveTo(mBot.x, mBot.y);
  ctx.lineTo(mTop.x, mTop.y);
  ctx.stroke();
}

/**
 * Ventana románica geminada (ajimez) alineada en perspectiva isométrica (+gx, pendiente 0.5) (32x52).
 */
function drawRomanesqueWindow(ctx: CanvasRenderingContext2D): void {
  const wPt = (u: number, z: number) => ({
    x: 4 + u * 24,
    y: 38 + u * 12 - z
  });

  // Abocinamiento de piedra con arco de medio punto
  const bL = wPt(0.08, 0);
  const bR = wPt(0.92, 0);
  const sL = wPt(0.08, 19);
  const sR = wPt(0.92, 19);
  const apex = wPt(0.5, 31);

  ctx.fillStyle = '#473e31';
  ctx.beginPath();
  ctx.moveTo(bL.x, bL.y);
  ctx.lineTo(bR.x, bR.y);
  ctx.lineTo(sR.x, sR.y);
  ctx.quadraticCurveTo(wPt(0.84, 29).x, wPt(0.84, 29).y, apex.x, apex.y);
  ctx.quadraticCurveTo(wPt(0.16, 29).x, wPt(0.16, 29).y, sL.x, sL.y);
  ctx.closePath();
  ctx.fill();

  // Alféizar de piedra iluminado
  fillIsoQuad(ctx, wPt(0.04, 2), wPt(0.96, 2), wPt(0.96, 0), wPt(0.04, 0), '#9e9078');

  // Dos vanos estrechos con vidrio translúcido cálido
  fillIsoQuad(ctx, wPt(0.18, 20), wPt(0.45, 20), wPt(0.45, 3), wPt(0.18, 3), '#9c834c');
  fillIsoQuad(ctx, wPt(0.22, 18), wPt(0.41, 18), wPt(0.41, 5), wPt(0.22, 5), '#e3c984');
  fillIsoQuad(ctx, wPt(0.55, 20), wPt(0.82, 20), wPt(0.82, 3), wPt(0.55, 3), '#9c834c');
  fillIsoQuad(ctx, wPt(0.59, 18), wPt(0.78, 18), wPt(0.78, 5), wPt(0.59, 5), '#e3c984');

  // Tímpano y parteluz central románico
  fillIsoQuad(ctx, wPt(0.45, 21), wPt(0.55, 21), wPt(0.55, 2), wPt(0.45, 2), '#8c7e68');
  fillIsoQuad(ctx, wPt(0.32, 27), wPt(0.68, 27), wPt(0.68, 22), wPt(0.32, 22), '#d6ba76');
}

/**
 * Gran ventanal con vidrieras del Scriptorium alineado en perspectiva isométrica (+gx, pendiente 0.5) (56x76).
 */
function drawScriptoriumStainedGlass(ctx: CanvasRenderingContext2D): void {
  const wPt = (u: number, z: number) => ({
    x: 4 + u * 48,
    y: 50 + u * 24 - z
  });

  // Gran marco de piedra ojival con doble lanceta y rosetón
  const bL = wPt(0, 0);
  const bR = wPt(1, 0);
  const sL = wPt(0, 34);
  const sR = wPt(1, 34);
  const apex = wPt(0.5, 48);

  ctx.fillStyle = '#362e23';
  ctx.beginPath();
  ctx.moveTo(bL.x, bL.y);
  ctx.lineTo(bR.x, bR.y);
  ctx.lineTo(sR.x, sR.y);
  ctx.quadraticCurveTo(wPt(0.9, 44).x, wPt(0.9, 44).y, apex.x, apex.y);
  ctx.quadraticCurveTo(wPt(0.1, 44).x, wPt(0.1, 44).y, sL.x, sL.y);
  ctx.closePath();
  ctx.fill();

  // Alféizar inferior
  fillIsoQuad(ctx, wPt(0, 2), wPt(1, 2), wPt(1, 0), wPt(0, 0), '#9c8d73');

  // Tres lancetas de vidriera luminosa (zafiro, ámbar solar, esmeralda)
  const panes = [
    { u0: 0.08, u1: 0.32, dark: '#275796', bright: '#5298e8' },
    { u0: 0.38, u1: 0.62, dark: '#c78c2e', bright: '#fae082' },
    { u0: 0.68, u1: 0.92, dark: '#2e8061', bright: '#5ec99d' }
  ];
  for (const p of panes) {
    fillIsoQuad(ctx, wPt(p.u0, 32), wPt(p.u1, 32), wPt(p.u1, 3), wPt(p.u0, 3), p.dark);
    fillIsoQuad(ctx, wPt(p.u0 + 0.03, 30), wPt(p.u1 - 0.03, 30), wPt(p.u1 - 0.03, 5), wPt(p.u0 + 0.03, 5), p.bright);
  }

  // Óculo / rosetón superior luminoso
  fillIsoQuad(ctx, wPt(0.26, 40), wPt(0.74, 40), wPt(0.74, 34), wPt(0.26, 34), '#e8b954');
  fillIsoQuad(ctx, wPt(0.38, 45), wPt(0.62, 45), wPt(0.62, 39), wPt(0.38, 39), '#cf4a44');

  // Maineles de piedra y retícula de plomo
  fillIsoQuad(ctx, wPt(0.33, 33), wPt(0.37, 33), wPt(0.37, 2), wPt(0.33, 2), '#695d4a');
  fillIsoQuad(ctx, wPt(0.63, 33), wPt(0.67, 33), wPt(0.67, 2), wPt(0.63, 2), '#695d4a');
  ctx.strokeStyle = '#1b1712';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (const lz of [11, 19, 27, 34]) {
    const pA = wPt(0.08, lz);
    const pB = wPt(0.92, lz);
    ctx.moveTo(pA.x, pA.y);
    ctx.lineTo(pB.x, pB.y);
  }
  ctx.stroke();
}

/**
 * Estatua central del patio del claustro con gran cruz flordelisada (72x108, base en (36, 92)).
 */
function drawCloisterStatue(ctx: CanvasRenderingContext2D): void {
  // Sombra proyectada amplia
  ctx.fillStyle = 'rgba(16, 12, 8, 0.42)';
  ctx.beginPath();
  ctx.ellipse(36, 93, 25, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  // Grada doble de piedra biselada
  ctx.beginPath();
  ctx.moveTo(36, 76);
  ctx.lineTo(59, 87);
  ctx.lineTo(36, 98);
  ctx.lineTo(13, 87);
  ctx.closePath();
  ctx.fillStyle = '#9c927f';
  ctx.fill();
  ctx.strokeStyle = '#3d372e';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(13, 87);
  ctx.lineTo(36, 98);
  ctx.lineTo(36, 102);
  ctx.lineTo(13, 91);
  ctx.closePath();
  ctx.fillStyle = '#756d5e';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(36, 98);
  ctx.lineTo(59, 87);
  ctx.lineTo(59, 91);
  ctx.lineTo(36, 102);
  ctx.closePath();
  ctx.fillStyle = '#544e43';
  ctx.fill();

  // Segunda grada
  ctx.beginPath();
  ctx.moveTo(36, 70);
  ctx.lineTo(52, 78);
  ctx.lineTo(36, 86);
  ctx.lineTo(20, 78);
  ctx.closePath();
  ctx.fillStyle = '#ada38e';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(20, 78);
  ctx.lineTo(36, 86);
  ctx.lineTo(36, 90);
  ctx.lineTo(20, 82);
  ctx.closePath();
  ctx.fillStyle = '#827968';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(36, 86);
  ctx.lineTo(52, 78);
  ctx.lineTo(52, 82);
  ctx.lineTo(36, 90);
  ctx.closePath();
  ctx.fillStyle = '#5e574a';
  ctx.fill();

  // Pedestal gótico con hornacinas talladas
  ctx.beginPath();
  ctx.moveTo(24, 57);
  ctx.lineTo(36, 63);
  ctx.lineTo(36, 82);
  ctx.lineTo(24, 76);
  ctx.closePath();
  ctx.fillStyle = '#918775';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(36, 63);
  ctx.lineTo(48, 57);
  ctx.lineTo(48, 76);
  ctx.lineTo(36, 82);
  ctx.closePath();
  ctx.fillStyle = '#696153';
  ctx.fill();

  // Paneles ojivales rehundidos en las caras del pedestal
  ctx.fillStyle = '#595246';
  ctx.fillRect(28, 64, 5, 11);
  ctx.fillStyle = '#474137';
  ctx.fillRect(39, 64, 5, 11);

  // Cornisa del pedestal
  ctx.beginPath();
  ctx.moveTo(36, 50);
  ctx.lineTo(50, 57);
  ctx.lineTo(36, 64);
  ctx.lineTo(22, 57);
  ctx.closePath();
  ctx.fillStyle = '#c4b9a1';
  ctx.fill();
  ctx.strokeStyle = '#474137';
  ctx.stroke();

  // Cruz de piedra tallada girada en perspectiva isométrica con grosor y relieve
  ctx.fillStyle = '#4a4339';
  ctx.fillRect(34, 6, 5, 48);
  ctx.fillStyle = '#c9beaa';
  ctx.fillRect(34, 6, 3, 47);
  // Brazos en ángulo isométrico (NW -> SE)
  ctx.beginPath();
  ctx.moveTo(22, 12);
  ctx.lineTo(50, 25);
  ctx.lineTo(50, 30);
  ctx.lineTo(22, 17);
  ctx.closePath();
  ctx.fillStyle = '#b5aa94';
  ctx.fill();
  ctx.strokeStyle = '#474137';
  ctx.lineWidth = 1;
  ctx.stroke();
  // Medallón de bronce en el crucero
  ctx.fillStyle = '#c7a450';
  ctx.fillRect(34, 17, 4, 4);
  // Nieve y musgo en las gradas del pedestal
  ctx.fillStyle = '#dce4ec';
  ctx.fillRect(24, 75, 12, 2);
  ctx.fillStyle = '#4b5c2e';
  ctx.fillRect(17, 87, 6, 2);
  ctx.fillRect(45, 86, 5, 2);

  // Figura esculpida de monje orante en piedra caliza (silueta contorneada con pliegues)
  ctx.beginPath();
  ctx.moveTo(30, 56);
  ctx.lineTo(29, 44);
  ctx.quadraticCurveTo(31, 38, 36, 38);
  ctx.quadraticCurveTo(41, 38, 43, 44);
  ctx.lineTo(42, 56);
  ctx.closePath();
  ctx.fillStyle = '#b5ab96';
  ctx.fill();

  // Pliegues y sombra del hábito esculpido
  ctx.fillStyle = '#ded5c1';
  ctx.fillRect(31, 41, 4, 14);
  ctx.fillStyle = '#7a7263';
  ctx.fillRect(37, 40, 4, 15);
  ctx.fillStyle = '#5c5549';
  ctx.fillRect(39, 42, 2, 13);

  // Capucha y rostro inclinados en oración
  ctx.beginPath();
  ctx.arc(36, 34, 4.5, 0, Math.PI * 2);
  ctx.fillStyle = '#cfc5b0';
  ctx.fill();
  ctx.fillStyle = '#736b5c';
  ctx.fillRect(37, 31, 3, 6);
  // Manos juntas
  ctx.fillStyle = '#e6decb';
  ctx.fillRect(34, 43, 3, 4);
}

/**
 * Árbol medieval del patio del claustro (56x76, base en (28, 68)).
 * Tronco nudoso con corteza texturizada, raíces visibles, bifurcación y copa de follaje por masas.
 */
/**
 * Puerta monumental de entrada medieval con arco de piedra y verjas de hierro forjado (64x116, base en (32, 100)).
 */
/**
 * Hoja de puerta cerrada isométrica exacta para puertas simples o mitades de una sola gran puerta doble.
 */
function drawClosedDoorLeaf(
  ctx: CanvasRenderingContext2D,
  axis: 'x' | 'y',
  mode: 'single' | 'start' | 'end'
): void {
  const leafMain = '#5c3920';
  const leafShade = '#3d2514';
  const leafTop = '#704729';
  const iron = '#1a1e24';
  const ironHi = '#47505e';
  const h = 42;

  const drawPanel = (u0: number, u1: number, v0: number, v1: number) => {
    fillIsoQuad(ctx, isoWallPt(u0, v1, h), isoWallPt(u1, v1, h), isoWallPt(u1, v1, 0), isoWallPt(u0, v1, 0), leafMain);
    fillIsoQuad(ctx, isoWallPt(u1, v0, h), isoWallPt(u1, v1, h), isoWallPt(u1, v1, 0), isoWallPt(u1, v0, 0), leafShade);
    fillIsoQuad(ctx, isoWallPt(u0, v0, h), isoWallPt(u1, v0, h), isoWallPt(u1, v1, h), isoWallPt(u0, v1, h), leafTop);
    // Líneas verticales de tablones de roble
    ctx.strokeStyle = 'rgba(28, 16, 8, 0.45)';
    ctx.lineWidth = 1;
    for (let k = 1; k <= 3; k++) {
      const f = k / 4;
      const pBot = axis === 'x' ? isoWallPt(u0 + (u1 - u0) * f, v1, 1) : isoWallPt(u1, v0 + (v1 - v0) * f, 1);
      const pTop = axis === 'x' ? isoWallPt(u0 + (u1 - u0) * f, v1, h - 1) : isoWallPt(u1, v0 + (v1 - v0) * f, h - 1);
      ctx.beginPath();
      ctx.moveTo(pBot.x, pBot.y);
      ctx.lineTo(pTop.x, pTop.y);
      ctx.stroke();
    }
    // Bandas de hierro forjado horizontales
    for (const hz of [10, 24, 36]) {
      const pA = axis === 'x' ? isoWallPt(u0 + 0.03, v1, hz) : isoWallPt(u1, v0 + 0.03, hz);
      const pB = axis === 'x' ? isoWallPt(u1 - 0.03, v1, hz) : isoWallPt(u1, v1 - 0.03, hz);
      ctx.strokeStyle = iron;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(pA.x, pA.y);
      ctx.lineTo(pB.x, pB.y);
      ctx.stroke();
      ctx.strokeStyle = ironHi;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pA.x, pA.y - 1);
      ctx.lineTo(pB.x, pB.y - 1);
      ctx.stroke();
    }
    // Argolla / cerradura metálica en el borde de encuentro
    const lockU = axis === 'x' ? (mode === 'start' ? 0.88 : mode === 'end' ? 0.12 : 0.72) : 0.56;
    const lockV = axis === 'y' ? (mode === 'start' ? 0.88 : mode === 'end' ? 0.12 : 0.72) : 0.56;
    const lp = isoWallPt(lockU, lockV, 20);
    ctx.strokeStyle = '#c9a653';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(lp.x, lp.y, 2.5, 0, Math.PI * 2);
    ctx.stroke();
  };

  if (axis === 'x') {
    const u0 = mode === 'single' || mode === 'start' ? 0.16 : 0.0;
    const u1 = mode === 'single' || mode === 'end' ? 0.84 : 1.0;
    drawPanel(u0, u1, 0.42, 0.58);
  } else {
    const v0 = mode === 'single' || mode === 'start' ? 0.16 : 0.0;
    const v1 = mode === 'single' || mode === 'end' ? 0.84 : 1.0;
    drawPanel(0.42, 0.58, v0, v1);
  }
}

/**
 * Esfera armilar / astrolabio de latón sobre pedestal octogonal para la Sala Secreta (48x64, base en (24, 52)).
 */
function drawArmillarySphere(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = 'rgba(14, 10, 7, 0.40)';
  ctx.beginPath();
  ctx.ellipse(24, 53, 14, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Pedestal isométrico tallado en roble oscuro
  const drawPed = (cy: number, rx: number, ry: number, h: number, topC: string, leftC: string, rightC: string) => {
    ctx.beginPath();
    ctx.moveTo(24, cy - ry);
    ctx.lineTo(24 + rx, cy);
    ctx.lineTo(24, cy + ry);
    ctx.lineTo(24 - rx, cy);
    ctx.closePath();
    ctx.fillStyle = topC;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(24 - rx, cy);
    ctx.lineTo(24, cy + ry);
    ctx.lineTo(24, cy + ry + h);
    ctx.lineTo(24 - rx, cy + h);
    ctx.closePath();
    ctx.fillStyle = leftC;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(24, cy + ry);
    ctx.lineTo(24 + rx, cy);
    ctx.lineTo(24 + rx, cy + h);
    ctx.lineTo(24, cy + ry + h);
    ctx.closePath();
    ctx.fillStyle = rightC;
    ctx.fill();
  };
  drawPed(48, 11, 5, 4, '#704a2b', '#52341c', '#362110');
  drawPed(34, 7, 3.5, 14, '#7d5432', '#5c3b20', '#3d2614');
  drawPed(32, 9, 4.5, 2.5, '#996a3e', '#6e4928', '#4a3019');

  // Soporte curvo y anillos dorados entrelazados de la esfera armilar
  ctx.strokeStyle = '#9e772b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(24, 21, 10, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#f2ce72';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(24, 21, 10, 4.2, -0.35, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(24, 21, 4.5, 10, 0.25, 0, Math.PI * 2);
  ctx.stroke();
  // Eje inclinado y esfera central dorada
  ctx.strokeStyle = '#d4aa4c';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(18, 12);
  ctx.lineTo(30, 30);
  ctx.stroke();
  ctx.fillStyle = '#c49638';
  ctx.beginPath();
  ctx.arc(24, 21, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff0b8';
  ctx.fillRect(22.5, 19.5, 1.5, 1.5);
}

/**
 * Órgano de tubos monumental isométrico adosado a la pared oeste de la Iglesia (84x136, base en (42, 114)).
 */
function drawChurchOrgan(ctx: CanvasRenderingContext2D): void {
  const ox = 42;
  const oy = 114;
  // Helper isométrico local: u = profundidad hacia el este (+gx), v = ancho a lo largo de la pared oeste (+gy), z = altura
  const pt = (u: number, v: number, z: number) => ({
    x: ox + (u - v) * 28,
    y: oy + (u + v) * 14 - z
  });
  const quad = (p0: { x: number; y: number }, p1: { x: number; y: number }, p2: { x: number; y: number }, p3: { x: number; y: number }, fill: string, stroke?: string) => {
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.lineTo(p3.x, p3.y);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  };
  const box = (u0: number, u1: number, v0: number, v1: number, z0: number, z1: number, topC: string, frontC: string, sideC: string) => {
    // Cara este (frente hacia el altar, u = u1)
    quad(pt(u1, v0, z1), pt(u1, v1, z1), pt(u1, v1, z0), pt(u1, v0, z0), frontC, '#291a0e');
    // Cara sur (lateral visible, v = v1)
    quad(pt(u0, v1, z1), pt(u1, v1, z1), pt(u1, v1, z0), pt(u0, v1, z0), sideC, '#291a0e');
    // Cara superior
    quad(pt(u0, v0, z1), pt(u1, v0, z1), pt(u1, v1, z1), pt(u0, v1, z1), topC, '#291a0e');
  };

  // Sombra proyectada en el suelo de la iglesia
  ctx.fillStyle = 'rgba(14, 10, 7, 0.44)';
  ctx.beginPath();
  ctx.ellipse(ox + 2, oy + 4, 34, 15, 0, 0, Math.PI * 2);
  ctx.fill();

  // Basamento de roble oscuro adosado a la pared oeste (v: -0.95..0.95, u: -0.35..0.35)
  box(-0.35, 0.35, -0.95, 0.95, 0, 34, '#7d522f', '#633f22', '#422915');

  // Consola con doble teclado saliente hacia el este (u: 0.35..0.62)
  box(0.35, 0.62, -0.52, 0.52, 18, 28, '#8c5d36', '#5c3a1f', '#3d2513');
  // Teclas de marfil y ébano proyectadas sobre la consola
  quad(pt(0.38, -0.46, 28.5), pt(0.56, -0.46, 28.5), pt(0.56, 0.46, 28.5), pt(0.38, 0.46, 28.5), '#f0e8d5', '#362618');
  for (let i = -3; i <= 3; i++) {
    const v = i * 0.12;
    const k0 = pt(0.4, v, 29);
    const k1 = pt(0.48, v, 29);
    ctx.strokeStyle = '#1f1b18';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(k0.x, k0.y);
    ctx.lineTo(k1.x, k1.y);
    ctx.stroke();
  }

  // Caja trasera y pilar norte detrás de los tubos (orden estricto de profundidad atrás->adelante)
  box(-0.35, 0.28, -0.98, 0.98, 34, 42, '#96653b', '#734a28', '#4d3019');
  box(-0.35, 0.32, -0.98, -0.82, 42, 92, '#96653b', '#6b4424', '#472c17');
  // Fondo oscuro profundo detrás de los tubos (en u = -0.10, claramente detrás de u = 0.24)
  quad(pt(-0.1, -0.86, 92), pt(-0.1, 0.86, 92), pt(-0.1, 0.86, 42), pt(-0.1, -0.86, 42), '#24180f');

  // 13 tubos metálicos graduados bien adelantados en el frente de la caja (u = 0.24)
  const pipeCount = 13;
  for (let i = 0; i < pipeCount; i++) {
    const t = i / (pipeCount - 1);
    const v = -0.82 + t * 1.64;
    const edgeDist = Math.abs(t - 0.5) * 2;
    const h = 36 + (edgeDist > 0.55 ? 18 * (edgeDist - 0.3) : 20 * (1 - edgeDist));
    const pFoot = pt(0.24, v, 42);
    const pMouth = pt(0.24, v, 48);
    const pTop = pt(0.24, v, 42 + h);
    ctx.strokeStyle = '#5c584e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pFoot.x, pFoot.y);
    ctx.lineTo(pMouth.x, pMouth.y);
    ctx.stroke();
    ctx.strokeStyle = '#3d3a33';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(pMouth.x, pMouth.y);
    ctx.lineTo(pTop.x, pTop.y);
    ctx.stroke();
    ctx.strokeStyle = i % 3 === 0 ? '#d9bc73' : '#b8bec7';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(pMouth.x, pMouth.y);
    ctx.lineTo(pTop.x, pTop.y);
    ctx.stroke();
    ctx.strokeStyle = '#f5f2e6';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pMouth.x - 0.8, pMouth.y);
    ctx.lineTo(pTop.x - 0.8, pTop.y);
    ctx.stroke();
    ctx.fillStyle = '#241c14';
    ctx.fillRect(Math.round(pMouth.x) - 1, Math.round(pMouth.y) - 1, 2, 2);
  }

  // Pilar sur delantero y cornisa coronada dorada encima
  box(-0.35, 0.34, 0.82, 0.98, 42, 92, '#96653b', '#6b4424', '#472c17');
  box(-0.36, 0.36, -1.02, 1.02, 92, 98, '#b58642', '#7a5029', '#52341a');

  // Cruz dorada rematando la torreta central
  const cBase = pt(0.18, 0, 98);
  ctx.fillStyle = '#e8c364';
  ctx.fillRect(cBase.x - 1, cBase.y - 12, 2, 12);
  ctx.fillRect(cBase.x - 4, cBase.y - 9, 8, 2);
}

/**
 * Valla perimetral isométrica baja para el jardín exterior (64x116, base en (32, 100)).
 */
function drawGardenFence(ctx: CanvasRenderingContext2D, axis: 'x' | 'y'): void {
  const drawPost = (u0: number, u1: number, v0: number, v1: number, h: number) => {
    fillIsoQuad(ctx, isoWallPt(u0, v1, h), isoWallPt(u1, v1, h), isoWallPt(u1, v1, 0), isoWallPt(u0, v1, 0), '#7a593b');
    fillIsoQuad(ctx, isoWallPt(u1, v0, h), isoWallPt(u1, v1, h), isoWallPt(u1, v1, 0), isoWallPt(u1, v0, 0), '#523a25');
    fillIsoQuad(ctx, isoWallPt(u0, v0, h), isoWallPt(u1, v0, h), isoWallPt(u1, v1, h), isoWallPt(u0, v1, h), '#9c7550');
  };
  const drawRail = (u0: number, u1: number, v0: number, v1: number, z0: number, z1: number) => {
    fillIsoQuad(ctx, isoWallPt(u0, v1, z1), isoWallPt(u1, v1, z1), isoWallPt(u1, v1, z0), isoWallPt(u0, v1, z0), '#6b4d33');
    fillIsoQuad(ctx, isoWallPt(u1, v0, z1), isoWallPt(u1, v1, z1), isoWallPt(u1, v1, z0), isoWallPt(u1, v0, z0), '#4a3422');
    fillIsoQuad(ctx, isoWallPt(u0, v0, z1), isoWallPt(u1, v0, z1), isoWallPt(u1, v1, z1), isoWallPt(u0, v1, z1), '#8a6645');
  };

  if (axis === 'x') {
    drawIsoWallPrism(ctx, 0, 1, 0.36, 0.64, 0, 8, { variant: 0, drawTop: true, drawAO: true, drawCornice: false });
    drawRail(0, 1, 0.43, 0.57, 14, 18);
    drawRail(0, 1, 0.43, 0.57, 23, 27);
    drawPost(0.05, 0.2, 0.4, 0.6, 31);
    drawPost(0.8, 0.95, 0.4, 0.6, 31);
    // Clavos/herrajes oscuros en las uniones de madera
    for (const u of [0.12, 0.88]) {
      for (const z of [16, 25]) {
        const hp = isoWallPt(u, 0.6, z);
        ctx.fillStyle = '#24201c';
        ctx.fillRect(Math.round(hp.x) - 1, Math.round(hp.y) - 1, 2, 2);
      }
    }
  } else {
    drawIsoWallPrism(ctx, 0.36, 0.64, 0, 1, 0, 8, { variant: 0, drawTop: true, drawAO: true, drawCornice: false });
    drawRail(0.43, 0.57, 0, 1, 14, 18);
    drawRail(0.43, 0.57, 0, 1, 23, 27);
    drawPost(0.4, 0.6, 0.05, 0.2, 31);
    drawPost(0.4, 0.6, 0.8, 0.95, 31);
    for (const v of [0.12, 0.88]) {
      for (const z of [16, 25]) {
        const hp = isoWallPt(0.6, v, z);
        ctx.fillStyle = '#24201c';
        ctx.fillRect(Math.round(hp.x) - 1, Math.round(hp.y) - 1, 2, 2);
      }
    }
  }
}

/**
 * Esquina de valla perimetral isométrica (une eje X y eje Y en L).
 */
function drawGardenFenceCorner(ctx: CanvasRenderingContext2D, southArm: boolean): void {
  const drawPost = (u0: number, u1: number, v0: number, v1: number, h: number) => {
    fillIsoQuad(ctx, isoWallPt(u0, v1, h), isoWallPt(u1, v1, h), isoWallPt(u1, v1, 0), isoWallPt(u0, v1, 0), '#7a593b');
    fillIsoQuad(ctx, isoWallPt(u1, v0, h), isoWallPt(u1, v1, h), isoWallPt(u1, v1, 0), isoWallPt(u1, v0, 0), '#523a25');
    fillIsoQuad(ctx, isoWallPt(u0, v0, h), isoWallPt(u1, v0, h), isoWallPt(u1, v1, h), isoWallPt(u0, v1, h), '#9c7550');
  };
  const drawRail = (u0: number, u1: number, v0: number, v1: number, z0: number, z1: number) => {
    fillIsoQuad(ctx, isoWallPt(u0, v1, z1), isoWallPt(u1, v1, z1), isoWallPt(u1, v1, z0), isoWallPt(u0, v1, z0), '#6b4d33');
    fillIsoQuad(ctx, isoWallPt(u1, v0, z1), isoWallPt(u1, v1, z1), isoWallPt(u1, v1, z0), isoWallPt(u1, v0, z0), '#4a3422');
    fillIsoQuad(ctx, isoWallPt(u0, v0, z1), isoWallPt(u1, v0, z1), isoWallPt(u1, v1, z1), isoWallPt(u0, v1, z1), '#8a6645');
  };

  // Zócalo de piedra en L (brazo este u: 0.36..1 + brazo norte o sur)
  drawIsoWallPrism(ctx, 0.36, 1.0, 0.36, 0.64, 0, 8, { variant: 0, drawTop: true, drawAO: false, drawCornice: false });
  if (southArm) {
    drawIsoWallPrism(ctx, 0.36, 0.64, 0.36, 1.0, 0, 8, { variant: 0, drawTop: true, drawAO: false, drawCornice: false });
    drawRail(0.43, 0.57, 0.5, 1.0, 14, 18);
    drawRail(0.43, 0.57, 0.5, 1.0, 23, 27);
  } else {
    drawIsoWallPrism(ctx, 0.36, 0.64, 0.0, 0.64, 0, 8, { variant: 0, drawTop: true, drawAO: false, drawCornice: false });
    drawRail(0.43, 0.57, 0.0, 0.5, 14, 18);
    drawRail(0.43, 0.57, 0.0, 0.5, 23, 27);
  }
  drawRail(0.5, 1.0, 0.43, 0.57, 14, 18);
  drawRail(0.5, 1.0, 0.43, 0.57, 23, 27);
  // Pilar central de esquina
  drawPost(0.36, 0.64, 0.36, 0.64, 34);
}

/**
 * Puerta medieval isométrica con pilares de piedra y verja de hierro forjado (64x116, eje Y).
 */
function drawMedievalGate(ctx: CanvasRenderingContext2D): void {
  // Puerta medieval isométrica cubriendo el vano completo de 2 losas (96x128, centro en (48, 108))
  ctx.save();
  ctx.translate(16, 8);
  // Sombra proyectada en el suelo de entrada
  ctx.fillStyle = 'rgba(14, 11, 8, 0.36)';
  ctx.beginPath();
  ctx.ellipse(32, 100, 36, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  const a = 0.26;
  const b = 0.74;
  // Pilar norte empalmando al ras con la valla de fy=6 (v: -0.50..-0.18)
  drawIsoWallPrism(ctx, a, b, -0.5, -0.18, 0, 66, { variant: 0, drawTop: true, drawAO: true, drawCornice: true });
  drawIsoWallPrism(ctx, a + 0.06, b - 0.06, -0.46, -0.22, 66, 74, { variant: 0, drawTop: true, drawAO: false, drawCornice: false });

  // Verja de hierro forjado cubriendo todo el paso (v: -0.18..1.18)
  ctx.strokeStyle = '#1b1f26';
  ctx.lineWidth = 2;
  for (let i = 1; i <= 7; i++) {
    const v = -0.18 + (1.36 * i) / 8;
    const bot = isoWallPt(0.5, v, 2);
    const top = isoWallPt(0.5, v, 46);
    ctx.beginPath();
    ctx.moveTo(bot.x, bot.y);
    ctx.lineTo(top.x, top.y);
    ctx.stroke();
    ctx.strokeStyle = '#4e5869';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(bot.x - 1, bot.y);
    ctx.lineTo(top.x - 1, top.y);
    ctx.stroke();
    // Punta de lanza flordelisada en cada barrote
    ctx.fillStyle = '#1b1f26';
    ctx.fillRect(Math.round(top.x) - 1, Math.round(top.y) - 3, 3, 3);
    ctx.fillStyle = '#7c8799';
    ctx.fillRect(Math.round(top.x), Math.round(top.y) - 4, 1, 2);
    ctx.strokeStyle = '#1b1f26';
    ctx.lineWidth = 2;
  }
  for (const hz of [12, 29, 44]) {
    const pA = isoWallPt(0.5, -0.18, hz);
    const pB = isoWallPt(0.5, 1.18, hz);
    ctx.strokeStyle = '#1b1f26';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(pA.x, pA.y);
    ctx.lineTo(pB.x, pB.y);
    ctx.stroke();
  }

  // Dintel superior de piedra con escudo abacial uniendo ambos pilares
  drawIsoWallPrism(ctx, a, b, -0.2, 1.2, 48, 60, { variant: 0, drawTop: true, drawAO: false, drawCornice: true });

  // Pilar sur empalmando al ras con la valla de fy=9 (v: 1.18..1.50)
  drawIsoWallPrism(ctx, a, b, 1.18, 1.5, 0, 66, { variant: 0, drawTop: true, drawAO: true, drawCornice: true });
  drawIsoWallPrism(ctx, a + 0.06, b - 0.06, 1.22, 1.46, 66, 74, { variant: 0, drawTop: true, drawAO: false, drawCornice: false });
  ctx.restore();
}

/**
 * Columna isométrica de piedra con volumen cilíndrico real (48x84, base en (24, 72)).
 */
function drawEntranceColumn(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = 'rgba(14, 11, 8, 0.40)';
  ctx.beginPath();
  ctx.ellipse(24, 73, 14, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  const drawIsoDiamondSlab = (cy: number, rx: number, ry: number, h: number, topCol: string, leftCol: string, rightCol: string) => {
    ctx.beginPath();
    ctx.moveTo(24, cy - ry);
    ctx.lineTo(24 + rx, cy);
    ctx.lineTo(24, cy + ry);
    ctx.lineTo(24 - rx, cy);
    ctx.closePath();
    ctx.fillStyle = topCol;
    ctx.fill();
    ctx.strokeStyle = '#363028';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(24 - rx, cy);
    ctx.lineTo(24, cy + ry);
    ctx.lineTo(24, cy + ry + h);
    ctx.lineTo(24 - rx, cy + h);
    ctx.closePath();
    ctx.fillStyle = leftCol;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(24, cy + ry);
    ctx.lineTo(24 + rx, cy);
    ctx.lineTo(24 + rx, cy + h);
    ctx.lineTo(24, cy + ry + h);
    ctx.closePath();
    ctx.fillStyle = rightCol;
    ctx.fill();
  };

  drawIsoDiamondSlab(67, 13, 6.5, 5, '#9e9481', '#787060', '#544e43');
  drawIsoDiamondSlab(63, 10, 5, 4, '#b3a893', '#877e6d', '#5f584c');

  const grad = ctx.createLinearGradient(17, 0, 31, 0);
  grad.addColorStop(0, '#6e6658');
  grad.addColorStop(0.28, '#d9d0bd');
  grad.addColorStop(0.62, '#8a806f');
  grad.addColorStop(1, '#474137');
  ctx.fillStyle = grad;
  ctx.fillRect(17, 22, 14, 41);
  ctx.beginPath();
  ctx.ellipse(24, 63, 7, 3.2, 0, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = 'rgba(38, 33, 26, 0.35)';
  ctx.fillRect(20, 23, 1, 39);
  ctx.fillRect(24, 23, 1, 39);
  ctx.fillRect(28, 23, 1, 39);
  ctx.fillRect(17, 36, 14, 1);
  ctx.fillRect(17, 50, 14, 1);

  drawIsoDiamondSlab(19, 10.5, 5.2, 4, '#b8ad97', '#8c8270', '#61594d');
  drawIsoDiamondSlab(14, 13, 6.5, 4, '#d1c7b2', '#998f7c', '#6b6355');
}

/**
 * Estatua católica isométrica de santo con volumen 3D sobre doble grada (64x96, base en (32, 82)).
 */
function drawCatholicStatue(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = 'rgba(14, 11, 8, 0.42)';
  ctx.beginPath();
  ctx.ellipse(32, 83, 21, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  const drawIsoBlock = (cy: number, rx: number, ry: number, h: number, topCol: string, leftCol: string, rightCol: string) => {
    ctx.beginPath();
    ctx.moveTo(32, cy - ry);
    ctx.lineTo(32 + rx, cy);
    ctx.lineTo(32, cy + ry);
    ctx.lineTo(32 - rx, cy);
    ctx.closePath();
    ctx.fillStyle = topCol;
    ctx.fill();
    ctx.strokeStyle = '#383229';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(32 - rx, cy);
    ctx.lineTo(32, cy + ry);
    ctx.lineTo(32, cy + ry + h);
    ctx.lineTo(32 - rx, cy + h);
    ctx.closePath();
    ctx.fillStyle = leftCol;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(32, cy + ry);
    ctx.lineTo(32 + rx, cy);
    ctx.lineTo(32 + rx, cy + h);
    ctx.lineTo(32, cy + ry + h);
    ctx.closePath();
    ctx.fillStyle = rightCol;
    ctx.fill();
  };

  drawIsoBlock(75, 19, 9, 5, '#9e9480', '#756d5e', '#524c41');
  drawIsoBlock(55, 13, 6.5, 20, '#ada38e', '#857b69', '#5c5548');
  drawIsoBlock(52, 15, 7.5, 3, '#c7bda6', '#948a76', '#696153');

  ctx.strokeStyle = '#a87d28';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(32, 20, 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#f5d47a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(32, 20, 8, Math.PI * 1.05, Math.PI * 1.95);
  ctx.stroke();

  const robeGrad = ctx.createLinearGradient(23, 0, 41, 0);
  robeGrad.addColorStop(0, '#787061');
  robeGrad.addColorStop(0.32, '#e3dac6');
  robeGrad.addColorStop(0.68, '#9e9482');
  robeGrad.addColorStop(1, '#544e43');
  ctx.fillStyle = robeGrad;
  ctx.beginPath();
  ctx.moveTo(25, 29);
  ctx.lineTo(39, 29);
  ctx.lineTo(41, 52);
  ctx.lineTo(23, 52);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#332d25';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(54, 48, 39, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(27, 32);
  ctx.lineTo(34, 44);
  ctx.moveTo(26, 40);
  ctx.lineTo(36, 50);
  ctx.stroke();

  ctx.fillStyle = '#c9bfaa';
  ctx.beginPath();
  ctx.ellipse(32, 29, 8, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e6decb';
  ctx.beginPath();
  ctx.arc(32, 21, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8c8270';
  ctx.beginPath();
  ctx.arc(33.5, 21.5, 3, -Math.PI / 2, Math.PI / 2);
  ctx.fill();

  ctx.fillStyle = '#6e3a24';
  ctx.fillRect(24, 34, 5, 7);
  ctx.fillStyle = '#d9b55b';
  ctx.fillRect(25, 35, 3, 5);
  ctx.fillStyle = '#6e521e';
  ctx.fillRect(40, 17, 3, 35);
  ctx.fillStyle = '#f0cb69';
  ctx.fillRect(41, 17, 1, 35);
  ctx.fillRect(38, 21, 7, 2);
}

/**
 * Gárgola gótica de alto detalle tallada en piedra naciendo en voladizo de la fachada (56x56).
 */
function drawGargoyle(ctx: CanvasRenderingContext2D): void {
  // Sombra proyectada sobre el muro debajo de la ménsula y el cuerpo
  ctx.fillStyle = 'rgba(15, 11, 8, 0.48)';
  ctx.beginPath();
  ctx.ellipse(31, 44, 14, 6, -0.32, 0, Math.PI * 2);
  ctx.fill();

  // Ménsula moldurada empotrada en la pared (3 planos de luz)
  ctx.fillStyle = '#201b15';
  ctx.beginPath();
  ctx.moveTo(28, 25);
  ctx.lineTo(46, 16);
  ctx.lineTo(46, 33);
  ctx.lineTo(28, 42);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#665d4f';
  ctx.beginPath();
  ctx.moveTo(29, 26);
  ctx.lineTo(45, 18);
  ctx.lineTo(45, 32);
  ctx.lineTo(29, 40);
  ctx.closePath();
  ctx.fill();
  // Moldura superior iluminada y escocia inferior
  ctx.fillStyle = '#a89d88';
  ctx.beginPath();
  ctx.moveTo(29, 26);
  ctx.lineTo(45, 18);
  ctx.lineTo(45, 22);
  ctx.lineTo(29, 30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#474036';
  ctx.beginPath();
  ctx.moveTo(29, 36);
  ctx.lineTo(45, 28);
  ctx.lineTo(45, 32);
  ctx.lineTo(29, 40);
  ctx.closePath();
  ctx.fill();

  // Cola enroscada con punta de flecha pegada al muro
  ctx.strokeStyle = '#201b15';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(35, 24);
  ctx.quadraticCurveTo(43, 27, 40, 34);
  ctx.stroke();
  ctx.strokeStyle = '#7d7463';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(35, 24);
  ctx.quadraticCurveTo(43, 27, 40, 34);
  ctx.stroke();

  // Ala trasera desplegada con bordes dentados
  ctx.fillStyle = '#201b15';
  ctx.beginPath();
  ctx.moveTo(28, 22);
  ctx.lineTo(40, 3);
  ctx.lineTo(48, 8);
  ctx.lineTo(43, 14);
  ctx.lineTo(45, 19);
  ctx.lineTo(36, 24);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#4a4338';
  ctx.beginPath();
  ctx.moveTo(29, 21);
  ctx.lineTo(40, 5);
  ctx.lineTo(46, 9);
  ctx.lineTo(41, 14);
  ctx.lineTo(43, 18);
  ctx.lineTo(35, 22);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#786f5f';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(31, 20);
  ctx.lineTo(40, 6);
  ctx.moveTo(32, 20);
  ctx.lineTo(44, 11);
  ctx.stroke();

  // Torso musculoso y lomo arqueado con costillas y vértebras
  ctx.fillStyle = '#201b15';
  ctx.beginPath();
  ctx.moveTo(37, 21);
  ctx.quadraticCurveTo(26, 17, 15, 24);
  ctx.lineTo(17, 34);
  ctx.quadraticCurveTo(27, 33, 37, 28);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#807666';
  ctx.beginPath();
  ctx.moveTo(36, 22);
  ctx.quadraticCurveTo(26, 18, 16, 24);
  ctx.lineTo(18, 32);
  ctx.quadraticCurveTo(27, 31, 36, 27);
  ctx.closePath();
  ctx.fill();
  // Cresta dorsal y luz superior
  ctx.fillStyle = '#c4b9a3';
  ctx.fillRect(19, 20, 12, 2);
  ctx.fillRect(21, 19, 2, 1);
  ctx.fillRect(25, 19, 2, 1);
  ctx.fillRect(29, 19, 2, 1);
  // Costillas talladas en sombra
  ctx.fillStyle = '#4d463b';
  for (let rx = 20; rx <= 30; rx += 3) {
    ctx.fillRect(rx, 25, 2, 5);
  }

  // Pata trasera flexionada y garra delantera aferrada a la ménsula
  ctx.fillStyle = '#201b15';
  ctx.fillRect(28, 28, 7, 8);
  ctx.fillStyle = '#736a5b';
  ctx.fillRect(29, 29, 5, 6);
  ctx.fillStyle = '#201b15';
  ctx.fillRect(17, 31, 7, 9);
  ctx.fillStyle = '#918775';
  ctx.fillRect(18, 32, 5, 7);
  ctx.fillStyle = '#b8ad97';
  ctx.fillRect(18, 32, 2, 6);
  // Uñas/garras
  ctx.fillStyle = '#2b261f';
  ctx.fillRect(17, 39, 2, 3);
  ctx.fillRect(20, 39, 2, 3);
  ctx.fillRect(23, 38, 2, 3);

  // Ala delantera en primer plano con nervaduras, garra alar y volumen
  ctx.fillStyle = '#201b15';
  ctx.beginPath();
  ctx.moveTo(23, 22);
  ctx.lineTo(30, 4);
  ctx.lineTo(41, 9);
  ctx.lineTo(36, 16);
  ctx.lineTo(38, 21);
  ctx.lineTo(31, 25);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6b6253';
  ctx.beginPath();
  ctx.moveTo(24, 21);
  ctx.lineTo(30, 6);
  ctx.lineTo(39, 10);
  ctx.lineTo(34, 16);
  ctx.lineTo(36, 20);
  ctx.lineTo(30, 23);
  ctx.closePath();
  ctx.fill();
  // Borde óseo iluminado del ala
  ctx.fillStyle = '#bfb49e';
  ctx.beginPath();
  ctx.moveTo(24, 21);
  ctx.lineTo(30, 6);
  ctx.lineTo(32, 8);
  ctx.lineTo(26, 21);
  ctx.closePath();
  ctx.fill();
  // Nervaduras oscuras de la membrana
  ctx.strokeStyle = '#332d25';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(26, 20);
  ctx.lineTo(37, 11);
  ctx.moveTo(27, 21);
  ctx.lineTo(35, 16);
  ctx.moveTo(28, 22);
  ctx.lineTo(35, 20);
  ctx.stroke();

  // Cabeza gótica detallada con hocico alargado, cuernos estriados y colmillos
  ctx.fillStyle = '#201b15';
  ctx.beginPath();
  ctx.moveTo(18, 20);
  ctx.lineTo(7, 23);
  ctx.lineTo(4, 29);
  ctx.lineTo(11, 33);
  ctx.lineTo(19, 30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#998f7c';
  ctx.beginPath();
  ctx.moveTo(17, 21);
  ctx.lineTo(8, 24);
  ctx.lineTo(6, 28);
  ctx.lineTo(17, 29);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ccc1aa';
  ctx.fillRect(9, 23, 7, 2);
  // Cuernos curvados hacia atrás
  ctx.fillStyle = '#201b15';
  ctx.fillRect(14, 15, 3, 6);
  ctx.fillRect(16, 12, 4, 4);
  ctx.fillStyle = '#756c5c';
  ctx.fillRect(15, 16, 2, 4);
  ctx.fillRect(17, 13, 2, 3);
  // Ceño fruncido, ojo hundido y fauces con colmillos
  ctx.fillStyle = '#1c1712';
  ctx.fillRect(10, 25, 2, 2);
  ctx.fillRect(6, 28, 6, 3);
  ctx.fillStyle = '#e0d6c1';
  ctx.fillRect(7, 28, 1, 2);
  ctx.fillRect(10, 28, 1, 2);
}

/**
 * Tapiz medieval tejido en perspectiva isométrica (+gx, pendiente 0.5) (32x52).
 */
function drawTapestry(ctx: CanvasRenderingContext2D, variant = 0): void {
  const wPt = (u: number, z: number) => ({
    x: 4 + u * 24,
    y: 42 + u * 12 - z
  });

  const rodL = wPt(0, 36);
  const rodR = wPt(1, 36);
  ctx.strokeStyle = '#252930';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(rodL.x, rodL.y);
  ctx.lineTo(rodR.x, rodR.y);
  ctx.stroke();

  const mainColors = ['#7a2226', '#244573', '#234d36', '#5e283b'];
  const innerColors = ['#992e33', '#315d99', '#2f6647', '#7d364f'];
  const v = ((variant % 4) + 4) % 4;
  const mainColor = mainColors[v];
  const innerColor = innerColors[v];
  fillIsoQuad(ctx, wPt(0.08, 35), wPt(0.92, 35), wPt(0.92, 4), wPt(0.08, 4), mainColor);
  fillIsoQuad(ctx, wPt(0.16, 32), wPt(0.84, 32), wPt(0.84, 8), wPt(0.16, 8), innerColor);

  if (v === 2) {
    // Motivo de cáliz / sol dorado sobre tapiz verde bosque
    fillIsoQuad(ctx, wPt(0.36, 26), wPt(0.64, 26), wPt(0.58, 19), wPt(0.42, 19), '#d9b55b');
    fillIsoQuad(ctx, wPt(0.46, 19), wPt(0.54, 19), wPt(0.54, 13), wPt(0.46, 13), '#d9b55b');
    fillIsoQuad(ctx, wPt(0.34, 13), wPt(0.66, 13), wPt(0.66, 10), wPt(0.34, 10), '#f5e096');
  } else if (v === 3) {
    // Motivo heráldico en rombo dorado sobre tapiz burdeos
    fillIsoQuad(ctx, wPt(0.50, 29), wPt(0.72, 20), wPt(0.50, 11), wPt(0.28, 20), '#d9b55b');
    fillIsoQuad(ctx, wPt(0.50, 25), wPt(0.62, 20), wPt(0.50, 15), wPt(0.38, 20), '#7d364f');
    fillIsoQuad(ctx, wPt(0.46, 22), wPt(0.54, 22), wPt(0.54, 18), wPt(0.46, 18), '#f5e096');
  } else {
    fillIsoQuad(ctx, wPt(0.45, 29), wPt(0.55, 29), wPt(0.55, 11), wPt(0.45, 11), '#d9b55b');
    fillIsoQuad(ctx, wPt(0.28, 23), wPt(0.72, 23), wPt(0.72, 19), wPt(0.28, 19), '#d9b55b');
    fillIsoQuad(ctx, wPt(0.46, 22), wPt(0.54, 22), wPt(0.54, 20), wPt(0.46, 20), '#f5e096');
  }

  ctx.strokeStyle = '#cfa84e';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let u = 0.12; u <= 0.88; u += 0.12) {
    const f0 = wPt(u, 4);
    const f1 = wPt(u, 0);
    ctx.moveTo(f0.x, f0.y);
    ctx.lineTo(f1.x, f1.y);
  }
  ctx.stroke();
}

/**
 * Cuadro al óleo detallado de un monje con marco tallado en perspectiva isométrica (+gx) (28x38).
 */
function drawMonkPainting(ctx: CanvasRenderingContext2D, variant = 0): void {
  const wPt = (u: number, z: number) => ({
    x: 3 + u * 22,
    y: 30 + u * 11 - z
  });

  fillIsoQuad(ctx, wPt(0, 26), wPt(1, 26), wPt(1, 0), wPt(0, 0), '#3b2818');
  fillIsoQuad(ctx, wPt(0.08, 24), wPt(0.92, 24), wPt(0.92, 2), wPt(0.08, 2), '#b89242');
  const v = ((variant % 4) + 4) % 4;
  if (v === 2) {
    // Paisaje nocturno de la abadía bajo la luna
    fillIsoQuad(ctx, wPt(0.14, 22), wPt(0.86, 22), wPt(0.86, 4), wPt(0.14, 4), '#1a243d');
    fillIsoQuad(ctx, wPt(0.62, 20), wPt(0.76, 20), wPt(0.76, 16), wPt(0.62, 16), '#f2df9b');
    fillIsoQuad(ctx, wPt(0.20, 12), wPt(0.80, 12), wPt(0.80, 4), wPt(0.20, 4), '#2d2926');
    fillIsoQuad(ctx, wPt(0.38, 17), wPt(0.58, 17), wPt(0.58, 11), wPt(0.38, 11), '#3b3530');
    fillIsoQuad(ctx, wPt(0.46, 14), wPt(0.52, 14), wPt(0.52, 10), wPt(0.46, 10), '#f0b854');
  } else if (v === 3) {
    // Retrato sacro con nimbo dorado y manto carmesí
    fillIsoQuad(ctx, wPt(0.14, 22), wPt(0.86, 22), wPt(0.86, 4), wPt(0.14, 4), '#241c18');
    fillIsoQuad(ctx, wPt(0.30, 21), wPt(0.70, 21), wPt(0.70, 13), wPt(0.30, 13), '#d9b55b');
    fillIsoQuad(ctx, wPt(0.26, 13), wPt(0.74, 13), wPt(0.78, 4), wPt(0.22, 4), '#7a262c');
    fillIsoQuad(ctx, wPt(0.52, 13), wPt(0.74, 13), wPt(0.78, 4), wPt(0.52, 4), '#54181d');
    fillIsoQuad(ctx, wPt(0.38, 20), wPt(0.62, 20), wPt(0.62, 14), wPt(0.38, 14), '#e8c4a0');
    fillIsoQuad(ctx, wPt(0.46, 10), wPt(0.54, 10), wPt(0.54, 5), wPt(0.46, 5), '#f5d98c');
  } else {
    fillIsoQuad(ctx, wPt(0.14, 22), wPt(0.86, 22), wPt(0.86, 4), wPt(0.14, 4), '#1f1a16');

    const robeColor = v === 0 ? '#6e4c32' : '#cfc5b0';
    const robeShade = v === 0 ? '#4d3320' : '#9c927f';
    fillIsoQuad(ctx, wPt(0.28, 13), wPt(0.72, 13), wPt(0.76, 4), wPt(0.24, 4), robeColor);
    fillIsoQuad(ctx, wPt(0.52, 13), wPt(0.72, 13), wPt(0.76, 4), wPt(0.52, 4), robeShade);

    fillIsoQuad(ctx, wPt(0.38, 20), wPt(0.62, 20), wPt(0.62, 14), wPt(0.38, 14), '#e0b894');
    fillIsoQuad(ctx, wPt(0.36, 21), wPt(0.64, 21), wPt(0.64, 19), wPt(0.36, 19), '#4a3525');
    fillIsoQuad(ctx, wPt(0.42, 10), wPt(0.58, 10), wPt(0.58, 6), wPt(0.42, 6), '#c9a149');
  }
}

/**
 * Alacena grande isométrica de cocina pegada al muro oeste (+gy, mirando al SE) (64x104, base en (32, 88)).
 */
function drawKitchenCupboard(ctx: CanvasRenderingContext2D): void {
  const pt = (u: number, v: number, z: number) => ({
    x: 32 + (u - v) * 32,
    y: 72 + (u + v) * 16 - z
  });
  const isoBox = (
    bu0: number,
    bu1: number,
    bv0: number,
    bv1: number,
    bz0: number,
    bz1: number,
    topC: string,
    swC: string,
    seC: string
  ) => {
    fillIsoQuad(ctx, pt(bu0, bv1, bz1), pt(bu1, bv1, bz1), pt(bu1, bv1, bz0), pt(bu0, bv1, bz0), swC);
    fillIsoQuad(ctx, pt(bu1, bv0, bz1), pt(bu1, bv1, bz1), pt(bu1, bv1, bz0), pt(bu1, bv0, bz0), seC);
    fillIsoQuad(ctx, pt(bu0, bv0, bz1), pt(bu1, bv0, bz1), pt(bu1, bv1, bz1), pt(bu0, bv1, bz1), topC);
  };
  const u0 = 0.22;
  const u1 = 0.72;
  const v0 = 0.06;
  const v1 = 0.94;
  const h = 64;

  // Sombra de contacto
  fillIsoQuad(ctx, pt(u0 - 0.05, v0 - 0.03, 0), pt(u1 + 0.08, v0 - 0.03, 0), pt(u1 + 0.08, v1 + 0.04, 0), pt(u0 - 0.05, v1 + 0.04, 0), 'rgba(16, 12, 8, 0.36)');

  // Cuerpo 3D de la alacena
  isoBox(u0, u1, v0, v1, 0, h, '#785233', '#472d18', '#5e3d22');
  // Hueco interior oscuro de las baldas
  fillIsoQuad(ctx, pt(u1, v0 + 0.08, h - 6), pt(u1, v1 - 0.08, h - 6), pt(u1, v1 - 0.08, 8), pt(u1, v0 + 0.08, 8), '#21140b');

  // Tres baldas 3D sobresaliendo ligeramente
  for (const bz of [18, 33, 48]) {
    isoBox(u1 - 0.04, u1 + 0.06, v0 + 0.05, v1 - 0.05, bz - 1.5, bz + 1.5, '#996c43', '#52341b', '#6e492a');
  }
  // Balda superior: ánforas 3D y queso curado 3D
  isoBox(u1 - 0.04, u1 + 0.05, 0.16, 0.30, 50, 57, '#e07b51', '#8f4428', '#b85c38');
  isoBox(u1 - 0.02, u1 + 0.03, 0.20, 0.26, 57, 60, '#eb946e', '#a35132', '#c96c44');
  isoBox(u1 - 0.04, u1 + 0.05, 0.38, 0.52, 50, 56, '#65996e', '#385c3f', '#4d7a55');
  isoBox(u1 - 0.05, u1 + 0.05, 0.62, 0.84, 50, 55, '#f5da8c', '#b5923d', '#d9b55b');
  // Balda media: hogazas 3D y olla de cobre 3D
  isoBox(u1 - 0.05, u1 + 0.05, 0.16, 0.42, 35, 40, '#edc272', '#9e6b29', '#c98e40');
  isoBox(u1 - 0.05, u1 + 0.05, 0.52, 0.78, 35, 42, '#f0a668', '#994e20', '#cf783c');
  // Balda inferior: cántaros y especias 3D
  isoBox(u1 - 0.04, u1 + 0.05, 0.18, 0.36, 20, 27, '#b5a692', '#695d4d', '#8c7e6b');
  isoBox(u1 - 0.04, u1 + 0.05, 0.46, 0.68, 20, 26, '#d4744e', '#7d3b21', '#a85332');

  // Cornisa superior isométrica 3D con contorno
  isoBox(u0 - 0.03, u1 + 0.04, v0 - 0.02, v1 + 0.02, h - 1, h + 3, '#966b43', '#4f321b', '#6b4628');
}

/**
 * Mesa larga continua de preparación de cocina en perspectiva isométrica (+gx) (144x84, base en (72, 62)).
 */
function drawKitchenPrepTable(ctx: CanvasRenderingContext2D): void {
  const pt = (u: number, v: number, z: number) => ({
    x: 72 + (u - v) * 32,
    y: 46 + (u + v) * 16 - z
  });
  const isoBox = (
    bu0: number,
    bu1: number,
    bv0: number,
    bv1: number,
    bz0: number,
    bz1: number,
    topC: string,
    swC: string,
    seC: string
  ) => {
    fillIsoQuad(ctx, pt(bu0, bv1, bz1), pt(bu1, bv1, bz1), pt(bu1, bv1, bz0), pt(bu0, bv1, bz0), swC);
    fillIsoQuad(ctx, pt(bu1, bv0, bz1), pt(bu1, bv1, bz1), pt(bu1, bv1, bz0), pt(bu1, bv0, bz0), seC);
    fillIsoQuad(ctx, pt(bu0, bv0, bz1), pt(bu1, bv0, bz1), pt(bu1, bv1, bz1), pt(bu0, bv1, bz1), topC);
  };
  const u0 = -0.55;
  const u1 = 1.55;
  const v0 = 0.22;
  const v1 = 0.78;
  const h = 16;

  // Sombra amplia en el suelo
  fillIsoQuad(ctx, pt(u0 - 0.05, v0 - 0.04, 0), pt(u1 + 0.05, v0 - 0.04, 0), pt(u1 + 0.05, v1 + 0.04, 0), pt(u0 - 0.05, v1 + 0.04, 0), 'rgba(16, 12, 8, 0.34)');

  // Patas robustas de roble con travesaño 3D
  isoBox(u0 + 0.14, u1 - 0.14, v1 - 0.10, v1 - 0.02, 3, 5, '#664327', '#422915', '#331f10');
  for (const lu of [u0 + 0.1, 0.45, u1 - 0.18]) {
    isoBox(lu, lu + 0.1, v0 + 0.04, v1 - 0.02, 0, h, '#6e492c', '#4d301a', '#362112');
  }

  // Tablero superior isométrico de roble 3D
  isoBox(u0, u1, v0, v1, h, h + 4, '#8c603a', '#634126', '#452b16');
  fillIsoQuad(ctx, pt(u0 + 0.05, 0.44, h + 4.2), pt(u1 - 0.05, 0.44, h + 4.2), pt(u1 - 0.05, 0.48, h + 4.2), pt(u0 + 0.05, 0.48, h + 4.2), '#7a5230');

  // Todos los objetos sobre la mesa con volumen 3D isométrico real:
  // Tabla de cortar 3D + hogaza 3D + cuchilla
  isoBox(-0.40, -0.02, 0.30, 0.68, h + 4, h + 6, '#c49662', '#8f673c', '#73502b');
  isoBox(-0.32, -0.12, 0.38, 0.58, h + 6, h + 10, '#edc272', '#b37d32', '#8f6122');
  isoBox(-0.10, 0.04, 0.52, 0.62, h + 6, h + 7, '#dfe4ec', '#9aa3b0', '#77808c');

  // Cuenco de barro 3D con harina 3D + rodillo 3D
  isoBox(0.18, 0.48, 0.32, 0.64, h + 4, h + 8, '#cf7550', '#8f4428', '#6e321b');
  isoBox(0.23, 0.43, 0.37, 0.59, h + 8, h + 9.5, '#faf5e8', '#dfd7c5', '#c4bca9');
  isoBox(0.50, 0.64, 0.42, 0.54, h + 4, h + 6, '#d9b17a', '#9c7848', '#7d5e34');

  // Coles verdes 3D y zanahorias 3D
  isoBox(0.70, 0.90, 0.34, 0.56, h + 4, h + 9, '#72ad58', '#427031', '#315723');
  isoBox(0.94, 1.08, 0.44, 0.62, h + 4, h + 7, '#f08b46', '#b85c24', '#8f4316');

  // Olla de cobre 3D y jarra de peltre 3D
  isoBox(1.16, 1.40, 0.34, 0.62, h + 4, h + 11, '#f0a668', '#a85928', '#7d3e18');
  isoBox(1.20, 1.36, 0.38, 0.58, h + 11, h + 11.5, '#2b1b12', '#2b1b12', '#2b1b12');
  isoBox(1.42, 1.52, 0.46, 0.60, h + 4, h + 10, '#bcc5d1', '#7d8694', '#5c6470');
}

/**
 * Grupo isométrico detallado de pucheros, ollas de cobre y leña (48x48, base en (24, 36)).
 */
function drawKitchenPots(ctx: CanvasRenderingContext2D): void {
  const pt = (u: number, v: number, z: number) => ({
    x: 24 + (u - v) * 18,
    y: 28 + (u + v) * 9 - z
  });

  ctx.fillStyle = 'rgba(16, 12, 8, 0.36)';
  ctx.beginPath();
  ctx.ellipse(24, 37, 18, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Leña apilada en isométrico con corte claro
  fillIsoQuad(ctx, pt(0.05, 0.55, 5), pt(0.45, 0.55, 5), pt(0.45, 0.85, 5), pt(0.05, 0.85, 5), '#755032');
  fillIsoQuad(ctx, pt(0.05, 0.85, 5), pt(0.45, 0.85, 5), pt(0.45, 0.85, 0), pt(0.05, 0.85, 0), '#543820');
  fillIsoQuad(ctx, pt(0.45, 0.55, 5), pt(0.45, 0.85, 5), pt(0.45, 0.85, 0), pt(0.45, 0.55, 0), '#cfa97a');

  // Gran olla de cobre redondeada con contorno y reflejo metálico
  ctx.fillStyle = '#994e20';
  ctx.strokeStyle = '#381e0d';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(27, 29, 8.5, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#cf773c';
  ctx.fillRect(20, 22, 14, 8);
  ctx.fillStyle = '#f2ae72';
  ctx.fillRect(22, 23, 3, 6);
  ctx.fillStyle = '#e69658';
  ctx.beginPath();
  ctx.ellipse(27, 22, 7, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#241810';
  ctx.beginPath();
  ctx.ellipse(27, 22, 4.5, 2, 0, 0, Math.PI * 2);
  ctx.fill();
  // Cucharón de madera
  ctx.fillStyle = '#9e7047';
  ctx.fillRect(29, 13, 2, 9);

  // Puchero de barro vidriado con tapa
  ctx.fillStyle = '#8f4428';
  ctx.beginPath();
  ctx.ellipse(15, 31, 5.5, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#bf6440';
  ctx.beginPath();
  ctx.ellipse(15, 28, 4.5, 2.2, 0, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Vajilla, hogazas y jarros sobre las mesas del Refectorio (48x36, base en (24, 24)).
 */
function drawTableFeast(ctx: CanvasRenderingContext2D): void {
  // Camino de lino proyectado en eje isométrico (+gx)
  ctx.beginPath();
  ctx.moveTo(6, 12);
  ctx.lineTo(14, 8);
  ctx.lineTo(42, 22);
  ctx.lineTo(34, 26);
  ctx.closePath();
  ctx.fillStyle = '#e6decb';
  ctx.fill();
  ctx.strokeStyle = '#b5aa95';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Escudillas elípticas con sombra y contenido
  for (const [px, py] of [
    [15, 14],
    [33, 23]
  ]) {
    ctx.fillStyle = 'rgba(20, 14, 10, 0.32)';
    ctx.beginPath();
    ctx.ellipse(px + 1, py + 1.5, 5, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7a4d28';
    ctx.beginPath();
    ctx.ellipse(px, py, 5, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b87d3b';
    ctx.beginPath();
    ctx.ellipse(px, py - 0.5, 3.2, 1.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Jarra de peltre cilíndrica con brillo
  ctx.fillStyle = '#5a636e';
  ctx.fillRect(21, 10, 5, 7);
  ctx.fillStyle = '#aeb8c4';
  ctx.fillRect(22, 10, 2, 7);
  ctx.beginPath();
  ctx.ellipse(23.5, 10, 2.5, 1.2, 0, 0, Math.PI * 2);
  ctx.fill();
  // Hogaza de pan redondeada
  ctx.fillStyle = '#9e6828';
  ctx.beginPath();
  ctx.ellipse(28, 19, 4.5, 2.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d49a45';
  ctx.beginPath();
  ctx.ellipse(27.5, 18.2, 3.4, 1.8, 0, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Aparador isométrico 3D del Refectorio con puertas, jarras y platos (48x68, base en (24, 56)).
 */
function drawRefectorySideboard(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = 'rgba(16, 12, 8, 0.38)';
  ctx.beginPath();
  ctx.ellipse(24, 57, 20, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cara izquierda (iluminada) con dos puertas molduradas
  ctx.beginPath();
  ctx.moveTo(6, 28);
  ctx.lineTo(24, 37);
  ctx.lineTo(24, 60);
  ctx.lineTo(6, 51);
  ctx.closePath();
  ctx.fillStyle = '#6b4527';
  ctx.fill();
  ctx.strokeStyle = '#2e1c0f';
  ctx.lineWidth = 1;
  ctx.stroke();
  // División y herrajes de puertas
  ctx.strokeStyle = '#3d2514';
  ctx.beginPath();
  ctx.moveTo(15, 33);
  ctx.lineTo(15, 55);
  ctx.stroke();
  ctx.fillStyle = '#c9a653';
  ctx.fillRect(13, 43, 1.5, 2);
  ctx.fillRect(16, 44, 1.5, 2);

  // Cara derecha (en sombra)
  ctx.beginPath();
  ctx.moveTo(24, 37);
  ctx.lineTo(42, 28);
  ctx.lineTo(42, 51);
  ctx.lineTo(24, 60);
  ctx.closePath();
  ctx.fillStyle = '#472d18';
  ctx.fill();
  ctx.strokeStyle = '#2e1c0f';
  ctx.stroke();

  // Tablero superior isométrico con voladizo
  ctx.beginPath();
  ctx.moveTo(24, 18);
  ctx.lineTo(43, 27.5);
  ctx.lineTo(24, 37);
  ctx.lineTo(5, 27.5);
  ctx.closePath();
  ctx.fillStyle = '#855934';
  ctx.fill();
  ctx.strokeStyle = '#382212';
  ctx.stroke();

  // Jarras cilíndricas y pila de platos elípticos sobre el tablero
  for (const [jx, jy] of [
    [16, 22],
    [30, 21]
  ]) {
    ctx.fillStyle = '#636d78';
    ctx.fillRect(jx, jy, 4, 7);
    ctx.fillStyle = '#b8c2cf';
    ctx.fillRect(jx + 1, jy, 1.5, 7);
    ctx.beginPath();
    ctx.ellipse(jx + 2, jy, 2, 1, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#cfc5b0';
  ctx.beginPath();
  ctx.ellipse(24, 28, 5, 2.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ebe3d1';
  ctx.beginPath();
  ctx.ellipse(24, 26.5, 4.5, 2, 0, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Incensario de pie de latón volumétrico junto al Altar Mayor (32x52, base en (16, 44)).
 */
function drawChurchCenser(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = 'rgba(16, 12, 8, 0.36)';
  ctx.beginPath();
  ctx.ellipse(16, 45, 10, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Basa elíptica escalonada de bronce
  ctx.fillStyle = '#6e521e';
  ctx.beginPath();
  ctx.ellipse(16, 43, 7, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b58d38';
  ctx.beginPath();
  ctx.ellipse(16, 41.5, 5.5, 2.4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Fuste cilíndrico con brillo metálico y nudo central
  ctx.fillStyle = '#785a22';
  ctx.fillRect(14, 20, 4, 21);
  ctx.fillStyle = '#e8c468';
  ctx.fillRect(15, 20, 1.5, 21);
  ctx.fillStyle = '#c49b40';
  ctx.beginPath();
  ctx.ellipse(16, 30, 3.5, 2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Pebetero esférico calado y tapa cónica
  ctx.fillStyle = '#8c6927';
  ctx.beginPath();
  ctx.ellipse(16, 17, 6, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f0cc70';
  ctx.beginPath();
  ctx.ellipse(14.8, 16, 3.2, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Tapa cónica con cruz
  ctx.fillStyle = '#b88f37';
  ctx.beginPath();
  ctx.moveTo(11, 15);
  ctx.lineTo(16, 8);
  ctx.lineTo(21, 15);
  ctx.closePath();
  ctx.fill();
  // Voluta sutil de incienso
  ctx.strokeStyle = 'rgba(220, 224, 232, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(16, 8);
  ctx.quadraticCurveTo(13, 5, 17, 2);
  ctx.stroke();
}

/**
 * Pila de agua bendita de piedra tallada con volumen isométrico (36x48, base en (18, 40)).
 */
function drawHolyWaterFont(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = 'rgba(16, 12, 8, 0.36)';
  ctx.beginPath();
  ctx.ellipse(18, 41, 12, 5.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Plinto y basa cilíndrica de piedra
  ctx.fillStyle = '#635b4e';
  ctx.beginPath();
  ctx.ellipse(18, 39, 9, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#9c927f';
  ctx.beginPath();
  ctx.ellipse(18, 37.5, 8, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Fuste cilíndrico sombreado
  const grad = ctx.createLinearGradient(14, 0, 22, 0);
  grad.addColorStop(0, '#6b6355');
  grad.addColorStop(0.35, '#cfc5b0');
  grad.addColorStop(1, '#4f493e');
  ctx.fillStyle = grad;
  ctx.fillRect(14, 23, 8, 15);

  // Copa/taza elíptica tallada con labio moldurado
  ctx.fillStyle = '#6e6658';
  ctx.beginPath();
  ctx.ellipse(18, 22, 10, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b8ad96';
  ctx.beginPath();
  ctx.ellipse(18, 19.5, 11, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#474137';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Espejo de agua elíptico con brillo
  ctx.fillStyle = '#336b91';
  ctx.beginPath();
  ctx.ellipse(18, 19.5, 8, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#9ad8f5';
  ctx.fillRect(14, 18.5, 4, 1);
}

/**
 * Estantería médica isométrica en pared oeste con calaveras, frascos anatómicos y vendas (64x104, base en (32, 88)).
 */
function drawMedicalShelf(ctx: CanvasRenderingContext2D): void {
  const pt = (u: number, v: number, z: number) => ({
    x: 32 + (u - v) * 32,
    y: 72 + (u + v) * 16 - z
  });
  const isoBox = (
    bu0: number,
    bu1: number,
    bv0: number,
    bv1: number,
    bz0: number,
    bz1: number,
    topC: string,
    swC: string,
    seC: string
  ) => {
    fillIsoQuad(ctx, pt(bu0, bv1, bz1), pt(bu1, bv1, bz1), pt(bu1, bv1, bz0), pt(bu0, bv1, bz0), swC);
    fillIsoQuad(ctx, pt(bu1, bv0, bz1), pt(bu1, bv1, bz1), pt(bu1, bv1, bz0), pt(bu1, bv0, bz0), seC);
    fillIsoQuad(ctx, pt(bu0, bv0, bz1), pt(bu1, bv0, bz1), pt(bu1, bv1, bz1), pt(bu0, bv1, bz1), topC);
  };
  const u0 = 0.22;
  const u1 = 0.72;
  const v0 = 0.06;
  const v1 = 0.94;
  const h = 64;

  fillIsoQuad(ctx, pt(u0 - 0.05, v0 - 0.03, 0), pt(u1 + 0.08, v0 - 0.03, 0), pt(u1 + 0.08, v1 + 0.04, 0), pt(u0 - 0.05, v1 + 0.04, 0), 'rgba(16, 12, 8, 0.36)');
  isoBox(u0, u1, v0, v1, 0, h, '#6e492c', '#3d2614', '#54351c');
  fillIsoQuad(ctx, pt(u1, v0 + 0.08, h - 6), pt(u1, v1 - 0.08, h - 6), pt(u1, v1 - 0.08, 8), pt(u1, v0 + 0.08, 8), '#1c120b');

  for (const bz of [18, 33, 48]) {
    isoBox(u1 - 0.04, u1 + 0.06, v0 + 0.05, v1 - 0.05, bz - 1.5, bz + 1.5, '#8c603a', '#4d301a', '#634126');
  }
  // Balda superior: dos calaveras humanas con cuencas oscuras y frasco anatómico
  for (const sv of [0.22, 0.50]) {
    isoBox(u1 - 0.03, u1 + 0.05, sv, sv + 0.16, 50, 57, '#ebe3cf', '#b5ac98', '#cfc6b2');
    fillIsoQuad(ctx, pt(u1 + 0.05, sv + 0.03, 55), pt(u1 + 0.05, sv + 0.07, 55), pt(u1 + 0.05, sv + 0.07, 53), pt(u1 + 0.05, sv + 0.03, 53), '#241c18');
    fillIsoQuad(ctx, pt(u1 + 0.05, sv + 0.10, 55), pt(u1 + 0.05, sv + 0.14, 55), pt(u1 + 0.05, sv + 0.14, 53), pt(u1 + 0.05, sv + 0.10, 53), '#241c18');
  }
  isoBox(u1 - 0.03, u1 + 0.04, 0.72, 0.84, 50, 58, '#8ec2c9', '#4a7a82', '#649ba3');

  // Balda media: vendas blancas enrolladas, frascos de vidrio verde y tratado médico
  isoBox(u1 - 0.04, u1 + 0.05, 0.16, 0.38, 35, 40, '#f5efe0', '#cfc7b6', '#e0d8c8');
  isoBox(u1 - 0.03, u1 + 0.04, 0.44, 0.56, 35, 42, '#5ca87d', '#33694b', '#448761');
  isoBox(u1 - 0.04, u1 + 0.05, 0.64, 0.84, 35, 41, '#8f2428', '#5c1518', '#731b1f');

  // Balda inferior: redomas, huesos y mortero médico
  isoBox(u1 - 0.04, u1 + 0.05, 0.18, 0.38, 20, 25, '#c4b89f', '#8a7f6b', '#a39782');
  isoBox(u1 - 0.03, u1 + 0.04, 0.46, 0.62, 20, 27, '#d49a45', '#8f6122', '#b37d32');
  isoBox(u1 - 0.03, u1 + 0.04, 0.70, 0.84, 20, 26, '#9aa3b0', '#5e6673', '#77808c');

  isoBox(u0 - 0.03, u1 + 0.04, v0 - 0.02, v1 + 0.02, h - 1, h + 3, '#8c603a', '#4a2e18', '#634126');
}

/**
 * Camilla médica isométrica con sábana blanca y almohada (+gx) (76x56, base en (38, 42)).
 */
function drawMedicalCot(ctx: CanvasRenderingContext2D): void {
  const pt = (u: number, v: number, z: number) => ({
    x: 38 + (u - v) * 32,
    y: 26 + (u + v) * 16 - z
  });
  const isoBox = (
    bu0: number,
    bu1: number,
    bv0: number,
    bv1: number,
    bz0: number,
    bz1: number,
    topC: string,
    swC: string,
    seC: string
  ) => {
    fillIsoQuad(ctx, pt(bu0, bv1, bz1), pt(bu1, bv1, bz1), pt(bu1, bv1, bz0), pt(bu0, bv1, bz0), swC);
    fillIsoQuad(ctx, pt(bu1, bv0, bz1), pt(bu1, bv1, bz1), pt(bu1, bv1, bz0), pt(bu1, bv0, bz0), seC);
    fillIsoQuad(ctx, pt(bu0, bv0, bz1), pt(bu1, bv0, bz1), pt(bu1, bv1, bz1), pt(bu0, bv1, bz1), topC);
  };

  fillIsoQuad(ctx, pt(-0.2, 0.16, 0), pt(1.2, 0.16, 0), pt(1.2, 0.84, 0), pt(-0.2, 0.84, 0), 'rgba(16, 12, 8, 0.34)');
  for (const lu of [-0.1, 1.0]) {
    isoBox(lu, lu + 0.1, 0.22, 0.78, 0, 12, '#6e492c', '#4d301a', '#362112');
  }
  // Bastidor de madera
  isoBox(-0.15, 1.15, 0.20, 0.80, 10, 14, '#7d5432', '#52341b', '#3d2614');
  // Colchón y sábana blanca limpia
  isoBox(-0.10, 1.10, 0.24, 0.76, 14, 18, '#f2eee4', '#cfc8b8', '#b5ae9e');
  // Manta doblada a los pies y almohada en la cabecera
  isoBox(0.65, 1.08, 0.24, 0.76, 18, 20, '#6e4842', '#4f322d', '#3b2420');
  isoBox(-0.08, 0.16, 0.28, 0.72, 18, 21, '#faf7f0', '#ded8ca', '#c4beb0');
}

/**
 * Mesa auxiliar de prácticas médicas con instrumental quirúrgico definido y vendas (64x56, base en (32, 42)).
 */
function drawMedicalTable(ctx: CanvasRenderingContext2D): void {
  const pt = (u: number, v: number, z: number) => ({
    x: 32 + (u - v) * 32,
    y: 26 + (u + v) * 16 - z
  });
  const isoBox = (
    bu0: number,
    bu1: number,
    bv0: number,
    bv1: number,
    bz0: number,
    bz1: number,
    topC: string,
    swC: string,
    seC: string
  ) => {
    fillIsoQuad(ctx, pt(bu0, bv1, bz1), pt(bu1, bv1, bz1), pt(bu1, bv1, bz0), pt(bu0, bv1, bz0), swC);
    fillIsoQuad(ctx, pt(bu1, bv0, bz1), pt(bu1, bv1, bz1), pt(bu1, bv1, bz0), pt(bu1, bv0, bz0), seC);
    fillIsoQuad(ctx, pt(bu0, bv0, bz1), pt(bu1, bv0, bz1), pt(bu1, bv1, bz1), pt(bu0, bv1, bz1), topC);
  };

  fillIsoQuad(ctx, pt(0.06, 0.16, 0), pt(0.94, 0.16, 0), pt(0.94, 0.84, 0), pt(0.06, 0.84, 0), 'rgba(16, 12, 8, 0.32)');
  for (const lu of [0.12, 0.78]) {
    isoBox(lu, lu + 0.08, 0.22, 0.78, 0, 15, '#6e492c', '#4d301a', '#362112');
  }
  isoBox(0.08, 0.92, 0.18, 0.82, 15, 19, '#8c603a', '#634126', '#452b16');

  // Bandeja de plata con bisturíes, sierra quirúrgica y pinzas nítidas
  isoBox(0.16, 0.56, 0.26, 0.72, 19, 20.5, '#d4dce6', '#8d97a6', '#69727d');
  const b0 = pt(0.22, 0.34, 21), b1 = pt(0.46, 0.34, 21);
  ctx.strokeStyle = '#363d47';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(b0.x, b0.y); ctx.lineTo(b1.x, b1.y); ctx.stroke();
  const b2 = pt(0.24, 0.48, 21), b3 = pt(0.50, 0.48, 21);
  ctx.beginPath(); ctx.moveTo(b2.x, b2.y); ctx.lineTo(b3.x, b3.y); ctx.stroke();
  // Mangos de madera del instrumental
  isoBox(0.18, 0.26, 0.31, 0.38, 20.5, 22, '#6e492c', '#472d18', '#331f10');
  isoBox(0.20, 0.28, 0.45, 0.52, 20.5, 22, '#6e492c', '#472d18', '#331f10');

  // Lino enrollado y frasco de vidrio con tapón.
  tablePixels(ctx, 38, 17, [
    '....11111...', '..11222221..', '.1222222221.', '12221112221.', '12122221221.',
    '1212112121..', '121222211...', '.1122211....', '...111......'
  ], ['#503626', '#ac906e', '#fff4d6']);
  tablePixels(ctx, 30, 17, [
    '...4444...', '...0110...', '...3220...', '...3210...', '..332210..', '.03222110.',
    '0332222110', '0322222110', '0322222110', '0122222110', '0112221110', '.01111110.', '..000000..'
  ], ['#421923', '#84202a', '#c84032', '#ffb290', '#b87b42']);
}

/**
 * Mesa larga única de alquimia y farmacia junto al muro norte con alambique definido (+gx) (192x96, base en (96, 70)).
 */
function drawAlchemyLongTable(ctx: CanvasRenderingContext2D): void {
  const pt = (u: number, v: number, z: number) => ({
    x: 96 + (u - v) * 32,
    y: 54 + (u + v) * 16 - z
  });
  const isoBox = (
    bu0: number,
    bu1: number,
    bv0: number,
    bv1: number,
    bz0: number,
    bz1: number,
    topC: string,
    swC: string,
    seC: string
  ) => {
    fillIsoQuad(ctx, pt(bu0, bv1, bz1), pt(bu1, bv1, bz1), pt(bu1, bv1, bz0), pt(bu0, bv1, bz0), swC);
    fillIsoQuad(ctx, pt(bu1, bv0, bz1), pt(bu1, bv1, bz1), pt(bu1, bv1, bz0), pt(bu1, bv0, bz0), seC);
    fillIsoQuad(ctx, pt(bu0, bv0, bz1), pt(bu1, bv0, bz1), pt(bu1, bv1, bz1), pt(bu0, bv1, bz1), topC);
  };
  const u0 = -0.95;
  const u1 = 2.25;
  const v0 = 0.22;
  const v1 = 0.78;
  const h = 16;

  fillIsoQuad(ctx, pt(u0 - 0.05, v0 - 0.04, 0), pt(u1 + 0.05, v0 - 0.04, 0), pt(u1 + 0.05, v1 + 0.04, 0), pt(u0 - 0.05, v1 + 0.04, 0), 'rgba(16, 12, 8, 0.34)');
  isoBox(u0 + 0.14, u1 - 0.14, v1 - 0.10, v1 - 0.02, 3, 5, '#5c3b21', '#3b2413', '#29180c');
  for (const lu of [u0 + 0.1, 0.15, 1.05, u1 - 0.18]) {
    isoBox(lu, lu + 0.1, v0 + 0.04, v1 - 0.02, 0, h, '#6e492c', '#4d301a', '#362112');
  }
  isoBox(u0, u1, v0, v1, h, h + 4, '#7d5432', '#593b22', '#3d2614');

  // Alambique detallado: hornillo de cobre, matraz de vidrio redondeado, cuello de cisne y matraz receptor esmeralda
  isoBox(-0.62, -0.32, 0.34, 0.66, h + 4, h + 11, '#d98448', '#994e20', '#753914');
  // Matraz esférico de vidrio sobre el hornillo
  const bulbPos = pt(-0.47, 0.50, h + 15);
  ctx.fillStyle = '#8ad0d9';
  ctx.strokeStyle = '#2d5961';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.arc(bulbPos.x, bulbPos.y, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#dff7fa';
  ctx.beginPath(); ctx.arc(bulbPos.x - 2, bulbPos.y - 2, 2.2, 0, Math.PI * 2); ctx.fill();

  // Cuello de cisne y serpentín de cobre hacia el matraz receptor
  const recPos = pt(-0.08, 0.50, h + 8);
  ctx.strokeStyle = '#d98448';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(bulbPos.x, bulbPos.y - 7);
  ctx.quadraticCurveTo((bulbPos.x + recPos.x) * 0.5, bulbPos.y - 16, recPos.x, recPos.y - 5);
  ctx.stroke();

  // Matraz receptor con poción esmeralda brillante
  ctx.fillStyle = '#4ad484';
  ctx.strokeStyle = '#1d5e38';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.arc(recPos.x, recPos.y, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Balanza de boticario de latón con platillos colgantes
  isoBox(0.32, 0.56, 0.36, 0.60, h + 4, h + 6, '#b89242', '#7d6126', '#5e481a');
  const scBase = pt(0.44, 0.48, h + 6);
  const scTop = pt(0.44, 0.48, h + 19);
  const scL = pt(0.26, 0.48, h + 18);
  const scR = pt(0.62, 0.48, h + 18);
  ctx.strokeStyle = '#e6c265';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(scBase.x, scBase.y); ctx.lineTo(scTop.x, scTop.y);
  ctx.moveTo(scL.x, scL.y); ctx.lineTo(scR.x, scR.y);
  ctx.moveTo(scL.x, scL.y); ctx.lineTo(scL.x, scL.y + 6);
  ctx.moveTo(scR.x, scR.y); ctx.lineTo(scR.x, scR.y + 6);
  ctx.stroke();
  ctx.fillStyle = '#c9a149';
  ctx.fillRect(scL.x - 3, scL.y + 6, 6, 2);
  ctx.fillRect(scR.x - 3, scR.y + 6, 6, 2);

  // Mortero de piedra con mano y redomas de colores + códice abierto
  isoBox(0.84, 1.04, 0.38, 0.60, h + 4, h + 10, '#aba292', '#756e61', '#575146');
  isoBox(1.18, 1.32, 0.34, 0.50, h + 4, h + 12, '#e05852', '#942828', '#6b181b');
  isoBox(1.36, 1.48, 0.44, 0.58, h + 4, h + 11, '#5298e8', '#275796', '#1b3e6e');
  isoBox(1.56, 1.84, 0.32, 0.66, h + 4, h + 6.5, '#f2ead6', '#cfc5b0', '#aba18c');
}

function drawCloisterTree(ctx: CanvasRenderingContext2D, variant = 0): void {
  const rand = makeRng(777 + variant * 197);
  const lean = variant === 1 ? -2 : variant === 2 ? 2 : 0;
  // Sombra moteada en el suelo
  ctx.fillStyle = 'rgba(16, 14, 10, 0.40)';
  ctx.beginPath();
  ctx.ellipse(28, 69, 21, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(16, 14, 10, 0.22)';
  ctx.beginPath();
  ctx.ellipse(34, 70, 22, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Raíces abiertas
  ctx.fillStyle = '#2a1b11';
  ctx.fillRect(18, 67, 20, 2);
  ctx.fillRect(19, 65, 4, 3);
  ctx.fillRect(33, 65, 4, 3);

  // Tronco nudoso
  ctx.fillStyle = '#2a1b11';
  ctx.fillRect(22 + lean, 38, 12, 29);
  ctx.fillStyle = '#4a3320';
  ctx.fillRect(23 + lean, 38, 7, 29);
  ctx.fillStyle = '#6d4e32';
  ctx.fillRect(24 + lean, 39, 3, 27);
  ctx.fillStyle = '#4a5a2a';
  ctx.fillRect(31 + lean, 52, 2, 5);

  // Ramas oscuras visibles
  ctx.fillStyle = '#332214';
  ctx.fillRect(14 + lean, 33, 10, 4);
  ctx.fillRect(32 + lean, 32, 10, 4);

  // Copa por lóbulos distinta según variante
  const lobes =
    variant === 1
      ? [
          { x: 27, y: 24, r: 15 },
          { x: 15, y: 29, r: 11 },
          { x: 39, y: 28, r: 9 },
          { x: 24, y: 12, r: 11 },
          { x: 35, y: 17, r: 10 }
        ]
      : variant === 2
        ? [
            { x: 29, y: 26, r: 15 },
            { x: 18, y: 22, r: 11 },
            { x: 42, y: 29, r: 11 },
            { x: 31, y: 11, r: 12 },
            { x: 13, y: 31, r: 8 }
          ]
        : [
            { x: 28, y: 27, r: 16 },
            { x: 15, y: 31, r: 10 },
            { x: 41, y: 31, r: 10 },
            { x: 20, y: 20, r: 11 },
            { x: 36, y: 20, r: 11 },
            { x: 28, y: 13, r: 11 }
          ];

  for (const lb of lobes) {
    ctx.fillStyle = '#121d0d';
    ctx.beginPath();
    ctx.arc(lb.x, lb.y + 2, lb.r, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const lb of lobes) {
    ctx.fillStyle = '#1e3015';
    ctx.beginPath();
    ctx.arc(lb.x - 1, lb.y, lb.r - 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Follaje invernal oscuro y sobrio (sin frutos naranjas)
  for (let i = 0; i < 240; i++) {
    const lb = lobes[Math.floor(rand() * lobes.length)];
    const a = rand() * Math.PI * 2;
    const d = Math.sqrt(rand()) * lb.r * 0.94;
    const px = Math.round(lb.x + Math.cos(a) * d);
    const py = Math.round(lb.y + Math.sin(a) * d * 0.85);
    const nw = (lb.x - px) * 0.5 + (lb.y - py) * 0.9;
    const k = rand();
    ctx.fillStyle =
      nw > 6 ? (k < 0.5 ? '#5b7333' : '#6c853c') :
      nw > 1 ? (k < 0.5 ? '#3e5724' : '#4a662b') :
      nw > -5 ? (k < 0.5 ? '#293d19' : '#1f3013') :
      '#14210c';
    ctx.fillRect(px, py, k < 0.3 ? 3 : 2, 2);
  }

  // Nieve invernal orgánica posada sobre la curva superior de los lóbulos (sin barras rectas)
  for (const lb of lobes) {
    if (lb.y <= 22) {
      ctx.fillStyle = 'rgba(185, 198, 212, 0.82)';
      ctx.beginPath();
      ctx.ellipse(lb.x, lb.y - lb.r + 3.5, lb.r * 0.52, 2.4, -0.1, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#eef4fa';
      ctx.beginPath();
      ctx.ellipse(lb.x - 1, lb.y - lb.r + 2.8, lb.r * 0.4, 1.6, -0.1, Math.PI, 0);
      ctx.fill();
    }
  }

  ctx.fillStyle = '#0d1609';
  for (const [x, y] of [[18, 35], [24, 37], [34, 36], [40, 35]]) {
    ctx.fillRect(x, y, 3, 2);
  }
}

interface CharacterPalette {
  robeMain: string;
  robeShade: string;
  scapular: string;
  belt: string;
  hood: string;
  hoodBack: string;
  hair: string;
  skin?: string;
  skinShade?: string;
  beard?: string;
  accent?: string;
  dirDot: string;
  isYouth?: boolean;
  hat?: 'straw' | 'cook' | 'hood';
  shortTunic?: boolean;
  pectoralCross?: boolean;
  keyRing?: boolean;
  apron?: boolean;
  glasses?: boolean;
  rimLight?: boolean;
  beltItem?: 'scroll' | 'vial' | 'palette' | 'rosary' | 'pouch' | 'towel' | 'music';
}

const PROTAGONIST_PALETTE: CharacterPalette = {
  robeMain: '#ebe2cc',
  robeShade: '#c4b597',
  scapular: '#6e563e',
  belt: '#4d3724',
  hood: '#dfd4bc',
  hoodBack: '#b8a88a',
  hair: '#5c3a21',
  skin: '#ecc5a0',
  skinShade: '#c79a74',
  beltItem: 'pouch',
  dirDot: '#f2d28b'
};

const MONK_PALETTES: Record<string, CharacterPalette> = {
  librarian: {
    robeMain: '#5d2b38',
    robeShade: '#3b1822',
    scapular: '#a68247',
    belt: '#d6b267',
    hood: '#4f222e',
    hoodBack: '#36151e',
    hair: '#4a433e',
    skin: '#e0b794',
    skinShade: '#b88b67',
    beard: '#5c544e',
    accent: '#e2c278',
    glasses: true,
    beltItem: 'scroll',
    dirDot: '#e6b86a'
  },
  scribe: {
    robeMain: '#8c6644',
    robeShade: '#63462c',
    scapular: '#d4c29e',
    belt: '#3d2c1f',
    hood: '#7d5a3b',
    hoodBack: '#573d25',
    hair: '#4a311d',
    skin: '#ecc5a0',
    skinShade: '#c79a74',
    accent: '#f0e6cc',
    beltItem: 'scroll',
    dirDot: '#d8c29a'
  },
  warden: {
    robeMain: '#3e4652',
    robeShade: '#262c36',
    scapular: '#2d333d',
    belt: '#963434',
    hood: '#353c47',
    hoodBack: '#20252e',
    hair: '#362e29',
    skin: '#dfb591',
    skinShade: '#b58763',
    beard: '#362e29',
    accent: '#e8c462',
    keyRing: true,
    rimLight: true,
    dirDot: '#e06c5a'
  },
  apothecary: {
    robeMain: '#365740',
    robeShade: '#233b2a',
    scapular: '#c7b895',
    belt: '#543c26',
    hood: '#2e4a36',
    hoodBack: '#1f3325',
    hair: '#695747',
    skin: '#e8c29e',
    skinShade: '#bf926b',
    beard: '#786554',
    accent: '#5be07c',
    beltItem: 'vial',
    dirDot: '#8ee0a2'
  },
  illuminator: {
    robeMain: '#344c70',
    robeShade: '#21324d',
    scapular: '#dcd0b6',
    belt: '#4b3629',
    hood: '#2b4060',
    hoodBack: '#1c2a40',
    hair: '#784e26',
    skin: '#ecc5a0',
    skinShade: '#c49872',
    accent: '#d6453a',
    beltItem: 'palette',
    dirDot: '#7ca8e6'
  },
  prior: {
    robeMain: '#26252c',
    robeShade: '#15141a',
    scapular: '#8c2832',
    belt: '#d9b55c',
    hood: '#201f26',
    hoodBack: '#121117',
    hair: '#dcd6cb',
    skin: '#e8c19d',
    skinShade: '#c49670',
    beard: '#e6e0d5',
    accent: '#f5d478',
    pectoralCross: true,
    rimLight: true,
    beltItem: 'rosary',
    dirDot: '#f0cf75'
  },
  gardener: {
    robeMain: '#4d6135',
    robeShade: '#344522',
    scapular: '#7a5f3b',
    belt: '#47331e',
    hood: '#42542d',
    hoodBack: '#2c381d',
    hair: '#5c4128',
    skin: '#e0b68e',
    skinShade: '#b88b63',
    beard: '#5c4128',
    accent: '#8bc45a',
    hat: 'hood',
    beltItem: 'pouch',
    dirDot: '#a3d472'
  },
  farmer: {
    robeMain: '#7d5a3b',
    robeShade: '#573d27',
    scapular: '#b59a6e',
    belt: '#473320',
    hood: '#6b4d32',
    hoodBack: '#4a3421',
    hair: '#4a3420',
    skin: '#dfa97c',
    skinShade: '#b37d52',
    beard: '#4a3420',
    accent: '#d9b055',
    hat: 'straw',
    beltItem: 'pouch',
    dirDot: '#d9b566'
  },
  cook: {
    robeMain: '#47413c',
    robeShade: '#2e2a26',
    scapular: '#f2ece0',
    belt: '#6e5236',
    hood: '#3d3833',
    hoodBack: '#292522',
    hair: '#543d2a',
    skin: '#ecc29b',
    skinShade: '#c7966d',
    accent: '#d9c8a9',
    hat: 'cook',
    apron: true,
    beltItem: 'towel',
    dirDot: '#f0e6d2'
  },
  stablehand: {
    robeMain: '#5c402b',
    robeShade: '#3d291b',
    scapular: '#8c6943',
    belt: '#2b1c12',
    hood: '#4f3624',
    hoodBack: '#362417',
    hair: '#3d2817',
    skin: '#dfa97e',
    skinShade: '#b37e56',
    accent: '#c29b5b',
    shortTunic: true,
    beltItem: 'pouch',
    dirDot: '#c9a66b'
  },
  acolyte: {
    robeMain: '#782a32',
    robeShade: '#521a20',
    scapular: '#f2ece0',
    belt: '#cfa855',
    hood: '#662229',
    hoodBack: '#47161b',
    hair: '#734d28',
    skin: '#f2cda9',
    skinShade: '#cfa37c',
    accent: '#f5d98c',
    isYouth: true,
    apron: true,
    beltItem: 'rosary',
    dirDot: '#f5d98c'
  },
  organist: {
    robeMain: '#2d293b',
    robeShade: '#1c1926',
    scapular: '#463f59',
    belt: '#d9b55b',
    hood: '#242030',
    hoodBack: '#171420',
    hair: '#9c968b',
    skin: '#ebd0b3',
    skinShade: '#c2a280',
    beard: '#8c867c',
    accent: '#e8c364',
    rimLight: true,
    beltItem: 'music',
    dirDot: '#e8c364'
  },
  novice: {
    robeMain: '#4a4339',
    robeShade: '#302b24',
    scapular: '#e8e0cf',
    belt: '#8a6f47',
    hood: '#3d372e',
    hoodBack: '#29241e',
    hair: '#6b4726',
    skin: '#f0ccaa',
    skinShade: '#cca27c',
    accent: '#d9ccb4',
    isYouth: true,
    beltItem: 'music',
    dirDot: '#d9ccb4'
  },
  novice_alt: {
    robeMain: '#52463a',
    robeShade: '#362e25',
    scapular: '#dfd5c0',
    belt: '#7a5e3b',
    hood: '#42382e',
    hoodBack: '#2c251e',
    hair: '#3d2817',
    skin: '#e8c09c',
    skinShade: '#c29670',
    accent: '#cbbda2',
    isYouth: true,
    beltItem: 'music',
    dirDot: '#cbbda2'
  }
};

/**
 * Personaje monástico pixel art expresivo inspirado en La Abadía del Crimen Extensum (32x44).
 * Silueta acampanada con hombros caídos, cogulla/capucha, mangas anchas, pliegues verticales,
 * tonsura benedictina clara, nariz, barbas y atributos propios por rol.
 */
function drawMonasticCharacter(
  ctx: CanvasRenderingContext2D,
  dir: number,
  stepFrame: number,
  palette: CharacterPalette,
  showDirDot: boolean,
  workPose?: 0 | 1
): void {
  const yOff = palette.isYouth ? 3 : 0;
  // Ciclo de caminata fluido de 4 fases (o pies firmes si está en pose de oficio)
  const bob = workPose !== undefined ? 0 : stepFrame === 1 || stepFrame === 3 ? -1 : 0;
  const sway = workPose !== undefined ? 0 : stepFrame === 1 ? 1 : stepFrame === 3 ? -1 : 0;

  const facingLeft = dir === 3 || dir === 4 || dir === 5;
  const facingRight = dir === 0 || dir === 1 || dir === 7;
  const facingBack = dir === 5 || dir === 6 || dir === 7;
  const isSideProfile = dir === 0 || dir === 4;

  // Sombra de contacto suave doble (integra al personaje sobre suelos claros y encalados)
  ctx.fillStyle = 'rgba(14, 10, 7, 0.24)';
  ctx.beginPath();
  ctx.ellipse(16, 40, isSideProfile ? 8.5 : palette.isYouth ? 9 : 11, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(14, 10, 7, 0.38)';
  ctx.beginPath();
  ctx.ellipse(16, 39.5, isSideProfile ? 6 : palette.isYouth ? 6.5 : 8, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Sandalias / botas con zancada coherente con el eje de movimiento
  const stride = stepFrame === 1 ? 1 : stepFrame === 3 ? -1 : 0;
  const leftFootY = stepFrame === 1 ? 37 : stepFrame === 3 ? 39 : 38;
  const rightFootY = stepFrame === 3 ? 37 : stepFrame === 1 ? 39 : 38;
  const leftFootX = isSideProfile ? 13 + stride * 2 : 11 + (facingLeft ? -stride : stride);
  const rightFootX = isSideProfile ? 15 - stride * 2 : 17 + (facingRight ? -stride : stride);
  ctx.fillStyle = '#241a12';
  ctx.fillRect(leftFootX, leftFootY, 4, 2);
  ctx.fillRect(rightFootX, rightFootY, 4, 2);

  // Calzas/pantalón corto visible para el Mozo de cuadras
  if (palette.shortTunic) {
    ctx.fillStyle = '#332b24';
    ctx.fillRect(leftFootX, 33 + bob, 4, 5);
    ctx.fillRect(rightFootX, 33 + bob, 4, 5);
  }

  // Contorno esculpido del hábito con escorzo real en vistas de perfil y complexión por rol
  const bodyTop = 16 + yOff + bob;
  const bodyBottom = palette.shortTunic ? 34 + bob : 38 + bob;
  const bodyH = bodyBottom - bodyTop;
  const stoutBonus = palette.hat === 'cook' ? 1 : 0;
  const sideNarrow = isSideProfile ? 1 : 0;
  const halfWTop = Math.max(4, (palette.isYouth ? 5 : 6) + stoutBonus - sideNarrow);
  const halfWBot = Math.max(6, (palette.isYouth ? 7 : 8) + stoutBonus - sideNarrow);

  ctx.fillStyle = '#191410';
  ctx.beginPath();
  ctx.moveTo(16 - halfWTop, bodyTop + 1);
  ctx.lineTo(16 + halfWTop, bodyTop + 1);
  ctx.lineTo(16 + halfWBot + 1, bodyBottom);
  ctx.lineTo(16 - halfWBot - 1, bodyBottom);
  ctx.closePath();
  ctx.fill();
  // Hombros redondeados
  ctx.fillRect(16 - halfWTop - 1, bodyTop + 2, (halfWTop + 1) * 2, 5);

  // Cuerpo del hábito con volumen cilíndrico y luz fija siempre desde el noroeste (NW)
  ctx.fillStyle = palette.robeMain;
  ctx.beginPath();
  ctx.moveTo(16 - halfWTop + 1, bodyTop + 2);
  ctx.lineTo(16 + halfWTop - 1, bodyTop + 2);
  ctx.lineTo(16 + halfWBot, bodyBottom - 1);
  ctx.lineTo(16 - halfWBot, bodyBottom - 1);
  ctx.closePath();
  ctx.fill();

  // Sombra derecha coherente con la luz NW (nunca se invierte al girar)
  ctx.fillStyle = palette.robeShade;
  ctx.beginPath();
  ctx.moveTo(17, bodyTop + 2);
  ctx.lineTo(16 + halfWTop - 1, bodyTop + 2);
  ctx.lineTo(16 + halfWBot, bodyBottom - 1);
  ctx.lineTo(16, bodyBottom - 1);
  ctx.closePath();
  ctx.fill();

  // Luz alta suave en el borde izquierdo (NW), perfilado sutil en hábitos oscuros y sombra de dobladillo inferior
  ctx.fillStyle = palette.rimLight ? 'rgba(218, 224, 236, 0.24)' : 'rgba(255, 245, 224, 0.14)';
  ctx.fillRect(16 - halfWTop + 1, bodyTop + 3, 2, Math.max(4, bodyH - 6));
  if (palette.rimLight) {
    ctx.fillStyle = 'rgba(225, 230, 242, 0.28)';
    ctx.fillRect(16 - halfWTop, bodyTop + 2, 1, Math.max(5, bodyH - 4));
  }
  ctx.fillStyle = 'rgba(14, 10, 7, 0.25)';
  ctx.fillRect(16 - halfWBot, bodyBottom - 2, halfWBot * 2, 1);

  // Pliegues verticales esculpidos (valle oscuro + cresta clara que oscilan con el paso)
  ctx.fillStyle = 'rgba(18, 12, 8, 0.30)';
  ctx.fillRect(13 + sway, bodyTop + 11, 1, Math.max(4, bodyH - 13));
  ctx.fillRect(18 - sway, bodyTop + 11, 1, Math.max(4, bodyH - 13));
  ctx.fillStyle = 'rgba(255, 244, 220, 0.12)';
  ctx.fillRect(12 + sway, bodyTop + 11, 1, Math.max(4, bodyH - 14));

  // Escapulario, delantal (Cocinero/Monaguillo) o chaleco
  const scapX = isSideProfile ? (facingRight ? 15 : 13) : 13;
  const scapW = isSideProfile ? 4 : 6;
  if (palette.apron) {
    ctx.fillStyle = palette.scapular;
    ctx.fillRect(isSideProfile ? 13 : 11, bodyTop + 4, isSideProfile ? 6 : 10, Math.min(14, bodyH - 6));
    ctx.fillStyle = 'rgba(20, 16, 12, 0.16)';
    ctx.fillRect(isSideProfile ? 17 : 19, bodyTop + 4, 2, Math.min(14, bodyH - 6));
  } else {
    ctx.fillStyle = palette.scapular;
    ctx.fillRect(scapX, bodyTop + 3, scapW, Math.max(6, bodyH - 5));
    ctx.fillStyle = 'rgba(18, 12, 8, 0.16)';
    ctx.fillRect(scapX + scapW - 1, bodyTop + 3, 1, Math.max(6, bodyH - 5));
  }

  // Cogulla / capucha caída en V orgánica sobre hombros
  ctx.fillStyle = palette.hood;
  ctx.fillRect(16 - halfWTop, bodyTop + 1, halfWTop * 2, 3);
  ctx.fillStyle = palette.hoodBack;
  ctx.fillRect(16 - halfWTop + 2, bodyTop + 4, (halfWTop - 2) * 2, 2);
  ctx.fillRect(14, bodyTop + 6, 4, 1);

  // Mangas anchas con balanceo simétrico corregido, bocamanga oscura y escorzo lateral
  const sleeveY = bodyTop + 5;
  const drawSleeve = (sx: number, sy: number, shaded: boolean) => {
    ctx.fillStyle = '#191410';
    ctx.fillRect(sx - 1, sy, 5, 8);
    ctx.fillStyle = shaded ? palette.robeShade : palette.robeMain;
    ctx.fillRect(sx, sy, 4, 7);
    ctx.fillStyle = palette.robeShade;
    ctx.fillRect(sx, sy + 5, 4, 2);
    // Bocamanga oscura interior
    ctx.fillStyle = '#1f1813';
    ctx.fillRect(sx + 1, sy + 6, 2, 1);
  };
  const skin = palette.skin ?? '#ecc5a0';
  const skinShade = palette.skinShade ?? '#cfa47e';
  if (workPose !== undefined) {
    // Poses dedicadas de brazos alzados trabajando (órgano, códice, cocina, botica, huerto)
    const liftL = workPose === 0 ? -2 : 0;
    const liftR = workPose === 1 ? -2 : 0;
    const armY = bodyTop + 4;
    if (isSideProfile) {
      const extX = facingRight ? 18 : 9;
      ctx.fillStyle = '#191410';
      ctx.fillRect(extX - 1, armY + liftL, 6, 6);
      ctx.fillStyle = facingLeft ? palette.robeShade : palette.robeMain;
      ctx.fillRect(extX, armY + 1 + liftL, 4, 4);
      ctx.fillStyle = skin;
      ctx.fillRect(facingRight ? extX + 4 : extX - 1, armY + 2 + liftL, 2, 2);
    } else {
      const lx = 16 - halfWTop - 1;
      const rx = 16 + halfWTop - 3;
      ctx.fillStyle = '#191410';
      ctx.fillRect(lx - 1, armY + liftL, 5, 6);
      ctx.fillRect(rx - 1, armY + liftR, 5, 6);
      ctx.fillStyle = palette.robeMain;
      ctx.fillRect(lx, armY + 1 + liftL, 4, 4);
      ctx.fillStyle = palette.robeShade;
      ctx.fillRect(rx, armY + 1 + liftR, 4, 4);
      if (!facingBack) {
        ctx.fillStyle = skin;
        ctx.fillRect(lx + 1, armY + 4 + liftL, 2, 2);
        ctx.fillRect(rx + 1, armY + 4 + liftR, 2, 2);
      }
    }
  } else if (isSideProfile) {
    // En perfil lateral se muestra claramente la manga delantera en escorzo
    const frontSx = facingRight ? 15 : 13;
    drawSleeve(frontSx, sleeveY + sway, facingLeft);
    ctx.fillStyle = skin;
    ctx.fillRect(frontSx + (facingRight ? 2 : 0), sleeveY + 7 + sway, 2, 2);
  } else {
    drawSleeve(16 - halfWTop - 2, sleeveY + sway, false);
    drawSleeve(16 + halfWTop - 2, sleeveY - sway, true);
    if (!facingBack) {
      ctx.fillStyle = skin;
      ctx.fillRect(16 - halfWTop - 1, sleeveY + 7 + sway, 2, 2);
      ctx.fillRect(16 + halfWTop - 1, sleeveY + 7 - sway, 2, 2);
    }
  }

  // Cinturón / cordón monástico con caída
  const beltY = bodyTop + 10;
  ctx.fillStyle = palette.belt;
  ctx.fillRect(16 - halfWTop, beltY, halfWTop * 2, 2);
  ctx.fillRect(15, beltY + 2, 2, 4);

  // Atributos de rol reconocibles en cinturón y pecho (cruz, llaves, pergamino, frasco, rosario, zurrón)
  if (palette.pectoralCross && !facingBack) {
    ctx.fillStyle = '#f5d478';
    ctx.fillRect(15, bodyTop + 5, 2, 5);
    ctx.fillRect(14, bodyTop + 6, 4, 1);
  }
  const itemX = facingLeft ? 10 : 19;
  if (palette.keyRing) {
    ctx.fillStyle = '#f0cc66';
    ctx.fillRect(facingLeft ? 10 : 20, beltY + 1, 2, 4);
    ctx.fillRect(facingLeft ? 9 : 21, beltY + 4, 2, 1);
  } else if (palette.beltItem === 'scroll') {
    ctx.fillStyle = '#efe5cc';
    ctx.fillRect(itemX, beltY + 1, 3, 4);
    ctx.fillStyle = '#7a3028';
    ctx.fillRect(itemX, beltY + 2, 3, 1);
  } else if (palette.beltItem === 'vial') {
    ctx.fillStyle = '#b59260';
    ctx.fillRect(itemX + 1, beltY + 1, 1, 1);
    ctx.fillStyle = '#52c973';
    ctx.fillRect(itemX, beltY + 2, 3, 3);
    ctx.fillStyle = '#b6f5c6';
    ctx.fillRect(itemX, beltY + 2, 1, 1);
  } else if (palette.beltItem === 'palette') {
    ctx.fillStyle = '#8f6942';
    ctx.fillRect(itemX, beltY + 1, 3, 3);
    ctx.fillStyle = '#d6453a';
    ctx.fillRect(itemX, beltY + 1, 1, 1);
    ctx.fillStyle = '#4e84c9';
    ctx.fillRect(itemX + 2, beltY + 2, 1, 1);
  } else if (palette.beltItem === 'rosary') {
    ctx.fillStyle = '#e8c468';
    ctx.fillRect(itemX + 1, beltY + 1, 1, 4);
    ctx.fillRect(itemX, beltY + 4, 3, 1);
  } else if (palette.beltItem === 'pouch') {
    ctx.fillStyle = '#5c4028';
    ctx.fillRect(itemX, beltY + 1, 3, 3);
    ctx.fillStyle = '#85603e';
    ctx.fillRect(itemX, beltY + 1, 3, 1);
  } else if (palette.beltItem === 'towel') {
    ctx.fillStyle = '#f2ead8';
    ctx.fillRect(itemX, beltY + 1, 2, 4);
    ctx.fillStyle = '#cfc3ac';
    ctx.fillRect(itemX + 1, beltY + 2, 1, 3);
  } else if (palette.beltItem === 'music') {
    ctx.fillStyle = '#f4ebd4';
    ctx.fillRect(itemX, beltY + 1, 3, 3);
    ctx.fillStyle = '#4a3d2e';
    ctx.fillRect(itemX, beltY + 2, 3, 1);
  }

  // Cabeza redondeada con cuello y tonsura benedictina clara
  const headY = 5 + yOff + bob;
  // Cuello
  ctx.fillStyle = skinShade;
  ctx.fillRect(14, headY + 10, 4, 2);

  // Silueta redondeada de la cabeza
  ctx.fillStyle = '#191410';
  ctx.fillRect(11, headY + 1, 10, 10);
  ctx.fillRect(12, headY, 8, 12);

  if (palette.hat === 'straw') {
    // Sombrero de paja de ala ancha para el Hortelano
    ctx.fillStyle = '#4a3518';
    ctx.fillRect(8, headY + 3, 16, 2);
    ctx.fillStyle = '#d4b063';
    ctx.fillRect(9, headY + 2, 14, 2);
    ctx.fillRect(12, headY - 1, 8, 3);
    ctx.fillStyle = '#7a4b24';
    ctx.fillRect(12, headY + 1, 8, 1);
  } else if (palette.hat === 'cook') {
    // Gorro blanco de cocinero
    ctx.fillStyle = '#f5efe2';
    ctx.fillRect(11, headY - 1, 10, 4);
    ctx.fillStyle = '#d9d0be';
    ctx.fillRect(11, headY + 2, 10, 1);
  } else if (palette.hat === 'hood') {
    // Capucha puesta del Jardinero
    ctx.fillStyle = palette.hood;
    ctx.fillRect(11, headY, 10, 5);
    ctx.fillStyle = palette.hoodBack;
    ctx.fillRect(11, headY + 1, 2, 8);
    ctx.fillRect(19, headY + 1, 2, 8);
  } else {
    // Tonsura benedictina clásica: anillo de pelo rodeando la coronilla rasurada
    ctx.fillStyle = palette.hair;
    ctx.fillRect(12, headY + 1, 8, 4);
    ctx.fillStyle = skin;
    ctx.fillRect(14, headY + 1, 4, 2);
  }

  if (!facingBack) {
    let faceX = 13;
    if (facingLeft) faceX = 12;
    if (facingRight) faceX = 14;
    ctx.fillStyle = skin;
    ctx.fillRect(faceX, headY + 4, 6, 6);
    // Sombra lateral fija en el lado derecho (luz NW coherente) y nariz marcada
    ctx.fillStyle = skinShade;
    ctx.fillRect(faceX + 4, headY + 5, 2, 5);
    ctx.fillRect(faceX + (facingLeft ? 1 : facingRight ? 4 : 2), headY + 6, 1, 2);

    // Barba expresiva y clara si el rol la lleva
    if (palette.beard) {
      ctx.fillStyle = palette.beard;
      ctx.fillRect(faceX, headY + 8, 6, 3);
      if (palette.pectoralCross) {
        // Barba larga blanca del Prior
        ctx.fillRect(faceX + 1, headY + 11, 4, 2);
      }
    }

    // Ojos y cejas expresivos
    ctx.fillStyle = '#211812';
    if (dir === 2) {
      ctx.fillRect(14, headY + 5, 1, 2);
      ctx.fillRect(17, headY + 5, 1, 2);
    } else if (facingLeft) {
      ctx.fillRect(13, headY + 5, 1, 2);
      ctx.fillRect(15, headY + 5, 1, 2);
    } else if (facingRight) {
      ctx.fillRect(16, headY + 5, 1, 2);
      ctx.fillRect(18, headY + 5, 1, 2);
    }
    // Anteojos del Bibliotecario
    if (palette.glasses) {
      ctx.fillStyle = '#d4b468';
      ctx.fillRect(faceX + 1, headY + 5, 4, 1);
      ctx.fillStyle = 'rgba(220, 238, 255, 0.55)';
      ctx.fillRect(faceX + 1, headY + 6, 1, 1);
      ctx.fillRect(faceX + 4, headY + 6, 1, 1);
    }
  } else {
    // Parte trasera: cerrar bien la capucha puesta (Jardinero) o dibujar corona de pelo + capucha caída cónica
    if (palette.hat === 'hood') {
      ctx.fillStyle = palette.hood;
      ctx.fillRect(11, headY + 1, 10, 10);
      ctx.fillStyle = palette.hoodBack;
      ctx.fillRect(16, headY + 1, 5, 10);
    } else if (!palette.hat) {
      ctx.fillStyle = palette.hair;
      ctx.fillRect(12, headY + 2, 8, 6);
      if (!palette.shortTunic) {
        ctx.fillStyle = skin;
        ctx.fillRect(14, headY + 1, 4, 2);
      }
    }
    ctx.fillStyle = palette.hoodBack;
    ctx.fillRect(11, bodyTop + 2, 10, 5);
    ctx.fillRect(13, bodyTop + 7, 6, 2);
    ctx.fillStyle = 'rgba(14, 10, 7, 0.28)';
    ctx.fillRect(13, bodyTop + 9, 6, 1);
  }

  if (showDirDot) {
    const rad = (dir * Math.PI) / 4;
    const ix = Math.round(16 + Math.cos(rad) * 11);
    const iy = Math.round(39 + Math.sin(rad) * 5);
    ctx.fillStyle = palette.dirDot;
    ctx.fillRect(ix - 1, iy - 1, 2, 2);
  }
}

/**
 * Sprite dedicado de monje acostado y arropado bajo manta en perspectiva isométrica 2:1 (32x44).
 */
function drawSleepingMonk(ctx: CanvasRenderingContext2D, palette: CharacterPalette): void {
  const skin = palette.skin ?? '#ecc5a0';
  const skinShade = palette.skinShade ?? '#cfa47e';

  // Sombra suave sobre el colchón
  ctx.fillStyle = 'rgba(14, 10, 7, 0.28)';
  ctx.beginPath();
  ctx.ellipse(17, 34, 12, 5, 0.25, 0, Math.PI * 2);
  ctx.fill();

  // Cabeza apoyada en la almohada (arriba-izquierda)
  ctx.fillStyle = '#191410';
  ctx.fillRect(5, 20, 9, 8);
  ctx.fillRect(6, 19, 7, 10);
  // Pelo / tonsura
  ctx.fillStyle = palette.hair;
  ctx.fillRect(6, 20, 7, 4);
  ctx.fillStyle = skin;
  ctx.fillRect(8, 20, 3, 2);
  // Rostro sereno con ojos cerrados
  ctx.fillStyle = skin;
  ctx.fillRect(7, 23, 6, 4);
  ctx.fillStyle = skinShade;
  ctx.fillRect(7, 26, 6, 1);
  ctx.fillStyle = '#241a12';
  ctx.fillRect(8, 24, 2, 1);
  ctx.fillRect(11, 24, 2, 1);
  if (palette.beard) {
    ctx.fillStyle = palette.beard;
    ctx.fillRect(8, 26, 5, 2);
  }

  // Cuello y borde del hábito asomando sobre la manta
  ctx.fillStyle = '#191410';
  ctx.fillRect(12, 22, 5, 7);
  ctx.fillStyle = palette.robeMain;
  ctx.fillRect(13, 23, 3, 5);

  // Manta de lana arropando el cuerpo en pendiente isométrica 2:1
  ctx.fillStyle = '#191410';
  ctx.beginPath();
  ctx.moveTo(13, 23);
  ctx.lineTo(27, 29);
  ctx.lineTo(26, 37);
  ctx.lineTo(10, 31);
  ctx.closePath();
  ctx.fill();

  // Cuerpo de la manta (luz NW en la parte superior, sombra hacia el pie de la cama)
  ctx.fillStyle = '#6b5844';
  ctx.beginPath();
  ctx.moveTo(14, 24);
  ctx.lineTo(26, 29.5);
  ctx.lineTo(25, 36);
  ctx.lineTo(11, 30.5);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#524233';
  ctx.beginPath();
  ctx.moveTo(13, 28);
  ctx.lineTo(25.5, 33);
  ctx.lineTo(25, 36);
  ctx.lineTo(11, 30.5);
  ctx.closePath();
  ctx.fill();

  // Embozo claro doblado de la sábana junto al pecho
  ctx.fillStyle = '#ddd2bc';
  ctx.beginPath();
  ctx.moveTo(13.5, 23.5);
  ctx.lineTo(16.5, 24.8);
  ctx.lineTo(14, 30.5);
  ctx.lineTo(11.5, 29.5);
  ctx.closePath();
  ctx.fill();

  // Pliegues suaves de la manta
  ctx.fillStyle = 'rgba(255, 244, 220, 0.16)';
  ctx.fillRect(16, 26, 7, 1);
  ctx.fillStyle = 'rgba(18, 12, 8, 0.25)';
  ctx.fillRect(15, 29, 8, 1);
}

function drawTorchSprite(ctx: CanvasRenderingContext2D, frame: number): void {
  // 16x26 — soporte de hierro forjado en ángulo + llama orgánica en lágrima
  ctx.fillStyle = '#222228';
  ctx.fillRect(7, 13, 2, 11);
  ctx.fillRect(4, 12, 8, 2);
  ctx.fillStyle = '#525260';
  ctx.fillRect(6, 11, 4, 2);
  ctx.fillStyle = '#ff9d3b';
  ctx.fillRect(6, 12, 4, 1);

  const lean = frame === 0 ? -1 : 1;
  ctx.fillStyle = '#ff5412';
  ctx.beginPath();
  ctx.moveTo(8, 12);
  ctx.quadraticCurveTo(4, 9, 8 + lean, 2);
  ctx.quadraticCurveTo(12, 9, 8, 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffba2e';
  ctx.beginPath();
  ctx.moveTo(8, 11);
  ctx.quadraticCurveTo(5.5, 9, 8 + lean * 0.6, 4.5);
  ctx.quadraticCurveTo(10.5, 9, 8, 11);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff9c4';
  ctx.beginPath();
  ctx.ellipse(8, 9.5, 1.3, 2, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawCandleSprite(ctx: CanvasRenderingContext2D, frame: number): void {
  // 12x18 — palmatoria elíptica de latón con cera y llama orgánica
  ctx.fillStyle = '#755826';
  ctx.beginPath();
  ctx.ellipse(6, 15, 4.5, 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d4ad58';
  ctx.beginPath();
  ctx.ellipse(6, 14, 3.6, 1.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2ead6';
  ctx.fillRect(5, 7, 2, 7);
  ctx.fillStyle = '#d9cfb6';
  ctx.fillRect(4, 9, 1, 3);

  const lean = frame === 0 ? -0.6 : 0.7;
  ctx.fillStyle = '#ff921c';
  ctx.beginPath();
  ctx.moveTo(6, 7.5);
  ctx.quadraticCurveTo(3.8, 5.5, 6 + lean, 1.8);
  ctx.quadraticCurveTo(8.2, 5.5, 6, 7.5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff9c4';
  ctx.beginPath();
  ctx.ellipse(6, 5.8, 1, 1.6, 0, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Candelabro alto de pie en hierro forjado con trípode 3D y llama viva (16x34).
 */
function drawFloorCandelabraSprite(ctx: CanvasRenderingContext2D, frame: number): void {
  ctx.fillStyle = 'rgba(16, 12, 8, 0.36)';
  ctx.beginPath();
  ctx.ellipse(8, 31, 6, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Trípode 3D de hierro forjado con 3 patas abiertas y fuste
  ctx.strokeStyle = '#23252b';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(8, 26);
  ctx.lineTo(3, 31);
  ctx.moveTo(8, 26);
  ctx.lineTo(13, 31);
  ctx.moveTo(8, 26);
  ctx.lineTo(8, 32);
  ctx.stroke();
  ctx.fillStyle = '#23252b';
  ctx.fillRect(7, 14, 2, 13);
  ctx.fillStyle = '#525866';
  ctx.fillRect(7, 15, 1, 12);

  // Platillo elíptico de latón
  ctx.fillStyle = '#8f6c30';
  ctx.beginPath();
  ctx.ellipse(8, 14, 4.5, 1.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e0ba67';
  ctx.beginPath();
  ctx.ellipse(8, 13.3, 3.6, 1.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Velón grueso con cera derretida
  ctx.fillStyle = '#f0e7d0';
  ctx.fillRect(6, 7, 4, 6);
  ctx.fillStyle = '#d4c9ad';
  ctx.fillRect(9, 8, 1, 5);

  // Llama orgánica en lágrima oscilante
  const lean = frame === 0 ? -0.8 : 0.8;
  ctx.fillStyle = '#ff8414';
  ctx.beginPath();
  ctx.moveTo(8, 7.5);
  ctx.quadraticCurveTo(5, 5.2, 8 + lean, 1);
  ctx.quadraticCurveTo(11, 5.2, 8, 7.5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff8bf';
  ctx.beginPath();
  ctx.ellipse(8, 5.4, 1.2, 1.9, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawLanternSprite(ctx: CanvasRenderingContext2D, frame: number): void {
  // Candil medieval estilizado de hierro forjado con asa curva y cristal cálido (12x16)
  ctx.fillStyle = '#23201c';
  ctx.fillRect(5, 1, 2, 1);
  ctx.fillRect(4, 2, 4, 2);
  ctx.fillStyle = '#7a6338';
  ctx.fillRect(3, 4, 6, 1);

  ctx.fillStyle = '#2b2620';
  ctx.fillRect(3, 5, 1, 6);
  ctx.fillRect(8, 5, 1, 6);
  ctx.fillStyle = frame === 0 ? '#f5aa38' : '#ffc454';
  ctx.fillRect(4, 5, 4, 6);
  ctx.fillStyle = '#fff8c7';
  ctx.fillRect(5, 6 + (frame === 1 ? 1 : 0), 2, 3);

  ctx.fillStyle = '#23201c';
  ctx.fillRect(3, 11, 6, 2);
  ctx.fillStyle = '#7a6338';
  ctx.fillRect(4, 11, 4, 1);
}

function drawWorkQuill(ctx: CanvasRenderingContext2D): void {
  // Pluma blanca de ave escribiendo (12x12)
  ctx.fillStyle = '#382a1e';
  ctx.fillRect(2, 9, 2, 2);
  ctx.fillStyle = '#f5f0e2';
  ctx.fillRect(3, 7, 2, 2);
  ctx.fillRect(4, 5, 3, 3);
  ctx.fillRect(6, 3, 3, 3);
  ctx.fillRect(8, 1, 2, 2);
  ctx.fillStyle = '#d4cbb8';
  ctx.fillRect(5, 6, 2, 2);
}

function drawWorkBrush(ctx: CanvasRenderingContext2D): void {
  // Pincel fino de miniaturista con punta bermellón y brillo oro (12x12)
  ctx.fillStyle = '#d63e36';
  ctx.fillRect(2, 8, 3, 3);
  ctx.fillStyle = '#f5d061';
  ctx.fillRect(4, 7, 2, 2);
  ctx.fillStyle = '#6b4223';
  ctx.fillRect(5, 5, 2, 2);
  ctx.fillRect(6, 3, 2, 2);
  ctx.fillRect(8, 1, 2, 2);
}

function drawWorkCodex(ctx: CanvasRenderingContext2D): void {
  // Códice abierto con cubiertas carmesí y páginas crema (14x12)
  ctx.fillStyle = '#5e1a20';
  ctx.fillRect(1, 3, 12, 8);
  ctx.fillStyle = '#f5ecd4';
  ctx.fillRect(2, 2, 4, 7);
  ctx.fillRect(8, 2, 4, 7);
  ctx.fillStyle = '#9e2e2b';
  ctx.fillRect(3, 4, 2, 2);
  ctx.fillStyle = '#7d6e54';
  ctx.fillRect(9, 4, 2, 1);
  ctx.fillRect(9, 6, 2, 1);
}

function drawWorkKeys(ctx: CanvasRenderingContext2D): void {
  // Manojo de llaves doradas en alto (12x12)
  ctx.fillStyle = '#cfa03e';
  ctx.fillRect(4, 1, 4, 3);
  ctx.fillStyle = '#1f1a14';
  ctx.fillRect(5, 2, 2, 1);
  ctx.fillStyle = '#f2cc63';
  ctx.fillRect(5, 4, 2, 6);
  ctx.fillRect(7, 7, 2, 1);
  ctx.fillRect(7, 9, 2, 1);
  ctx.fillStyle = '#d9b04a';
  ctx.fillRect(3, 5, 1, 5);
  ctx.fillRect(2, 8, 2, 1);
}

function drawWorkMusic(ctx: CanvasRenderingContext2D): void {
  // Doble nota musical dorada flotante (14x14) para el Organista tocando el órgano
  ctx.fillStyle = '#241a0d';
  ctx.fillRect(2, 8, 5, 4);
  ctx.fillRect(8, 6, 5, 4);
  ctx.fillRect(5, 2, 2, 9);
  ctx.fillRect(11, 1, 2, 8);
  ctx.fillRect(5, 1, 8, 3);
  ctx.fillStyle = '#f5d26b';
  ctx.fillRect(3, 9, 3, 2);
  ctx.fillRect(9, 7, 3, 2);
  ctx.fillRect(6, 2, 1, 8);
  ctx.fillRect(12, 2, 1, 6);
  ctx.fillRect(6, 2, 7, 2);
  ctx.fillStyle = '#fff6cf';
  ctx.fillRect(6, 2, 6, 1);
}

function drawWorkChoir(ctx: CanvasRenderingContext2D): void {
  // Nota musical (corchea) dorada limpia y muy legible flotando sobre los coristas (14x14)
  ctx.fillStyle = '#241a0d';
  ctx.fillRect(3, 8, 6, 5);
  ctx.fillRect(7, 2, 2, 9);
  ctx.fillRect(8, 2, 4, 4);
  ctx.fillRect(10, 4, 3, 3);
  ctx.fillStyle = '#f5d26b';
  ctx.fillRect(4, 9, 4, 3);
  ctx.fillRect(8, 3, 1, 7);
  ctx.fillRect(9, 3, 2, 2);
  ctx.fillRect(10, 5, 2, 1);
  ctx.fillStyle = '#fff6cf';
  ctx.fillRect(4, 9, 2, 1);
  ctx.fillRect(8, 3, 2, 1);
}

function drawFoodTray(ctx: CanvasRenderingContext2D): void {
  // Bandeja elíptica isométrica de madera con cuenco humeante y hogaza redondeada (16x12)
  ctx.fillStyle = '#382213';
  ctx.beginPath();
  ctx.ellipse(8, 8.2, 7.2, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8c5e36';
  ctx.beginPath();
  ctx.ellipse(8, 7.5, 6.4, 2.6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Cuenco elíptico con caldo dorado
  ctx.fillStyle = '#9c5c38';
  ctx.beginPath();
  ctx.ellipse(5.5, 6.5, 3, 1.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#edb955';
  ctx.beginPath();
  ctx.ellipse(5.5, 5.8, 2.1, 1, 0, 0, Math.PI * 2);
  ctx.fill();
  // Hogaza redondeada
  ctx.fillStyle = '#bd7b32';
  ctx.beginPath();
  ctx.ellipse(11.2, 6.8, 2.6, 1.7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f0be6e';
  ctx.beginPath();
  ctx.ellipse(11, 6.2, 1.8, 1, 0, 0, Math.PI * 2);
  ctx.fill();
  // Vaporcito
  ctx.fillStyle = 'rgba(248, 242, 232, 0.78)';
  ctx.fillRect(5, 2, 1, 2);
  ctx.fillRect(6, 1, 1, 2);
}

function drawClueMarker(ctx: CanvasRenderingContext2D, discovered: boolean): void {
  // Estrella gótica de 4 puntas con halo cálido (estética medieval en lugar de rombo genérico)
  ctx.fillStyle = discovered ? 'rgba(180, 172, 154, 0.35)' : 'rgba(245, 200, 90, 0.32)';
  ctx.beginPath();
  ctx.arc(7, 7, 6, 0, Math.PI * 2);
  ctx.fill();

  const drawStar = (outer: number, inner: number, fill: string) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(7, 7 - outer);
    ctx.lineTo(7 + inner, 7 - inner);
    ctx.lineTo(7 + outer, 7);
    ctx.lineTo(7 + inner, 7 + inner);
    ctx.lineTo(7, 7 + outer);
    ctx.lineTo(7 - inner, 7 + inner);
    ctx.lineTo(7 - outer, 7);
    ctx.lineTo(7 - inner, 7 - inner);
    ctx.closePath();
    ctx.fill();
  };

  drawStar(6.4, 2.2, discovered ? '#4d483f' : '#2b1e0e');
  drawStar(5.4, 1.8, discovered ? '#a8a090' : '#f2c557');
  drawStar(3.2, 1.0, discovered ? '#ded8c8' : '#fff8d4');
}

function drawLightGlow(ctx: CanvasRenderingContext2D): void {
  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255, 220, 140, 0.92)');
  grad.addColorStop(0.28, 'rgba(255, 168, 72, 0.45)');
  grad.addColorStop(0.58, 'rgba(240, 118, 38, 0.12)');
  grad.addColorStop(1, 'rgba(220, 100, 30, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
}

export function generatePrototypeTextures(scene: Phaser.Scene): void {
  createPixelCanvas(scene, 'pilot_bed', 64, 56, pilot.bed);
  createPixelCanvas(scene, 'pilot_desk', 64, 52, pilot.desk);
  createPixelCanvas(scene, 'pilot_window', 32, 52, pilot.windowArch);
  createPixelCanvas(scene, 'pilot_door', 64, 116, ctx => pilot.wall(ctx, 2, 5, 10, true));
  // Losas de suelo cálidas y texturizadas (64x36, centro del rombo en y=16)
  createPixelCanvas(scene, 'floor_cell', 64, 36, (ctx) =>
    drawIsoSlab(ctx, {
      top: '#9c8d74',
      topLight: '#b8a98d',
      topDark: '#877961',
      edgeLeft: '#6e624e',
      edgeRight: '#574d3d',
      grout: '#5c5242',
      speckles: ['#b3a488', '#80725b', '#6c604c'],
      seed: 11
    })
  );
  for (let v = 0; v < 4; v++) {
    createPixelCanvas(scene, `floor_cloister_${v}`, 64, 36, (ctx) => drawCloisterSlabVariant(ctx, v));
    createPixelCanvas(scene, `floor_path_${v}`, 64, 36, (ctx) => drawPathCobbleVariant(ctx, v));
    createPixelCanvas(scene, `floor_garden_${v}`, 64, 36, (ctx) => drawGardenGrassVariant(ctx, v));
    createPixelCanvas(scene, `floor_soil_${v}`, 64, 36, (ctx) => drawSoilFieldVariant(ctx, v));
    createPixelCanvas(scene, `floor_straw_${v}`, 64, 36, (ctx) => drawStrawStableVariant(ctx, v));
    createPixelCanvas(scene, `floor_warehouse_${v}`, 64, 36, (ctx) => drawWarehouseSlabVariant(ctx, v));
  }
  createPixelCanvas(scene, 'floor_cloister', 64, 36, (ctx) => drawCloisterSlabVariant(ctx, 0));
  createPixelCanvas(scene, 'floor_path', 64, 36, (ctx) => drawPathCobbleVariant(ctx, 0));
  createPixelCanvas(scene, 'floor_garden', 64, 36, (ctx) => drawGardenGrassVariant(ctx, 0));
  createPixelCanvas(scene, 'floor_soil', 64, 36, (ctx) => drawSoilFieldVariant(ctx, 0));
  createPixelCanvas(scene, 'floor_straw', 64, 36, (ctx) => drawStrawStableVariant(ctx, 0));
  createPixelCanvas(scene, 'floor_warehouse', 64, 36, (ctx) => drawWarehouseSlabVariant(ctx, 0));

  createPixelCanvas(scene, 'tile_ao_nw', 64, 36, (ctx) => drawTileAmbientOcclusion(ctx, 'nw'));
  createPixelCanvas(scene, 'tile_ao_ne', 64, 36, (ctx) => drawTileAmbientOcclusion(ctx, 'ne'));
  // Suelos de Tanda 2 con 4 variantes deterministas
  for (let v = 0; v < 4; v++) {
    createPixelCanvas(scene, `floor_scriptorium_${v}`, 64, 36, (ctx) =>
      drawIsoSlab(ctx, {
        top: v % 2 === 0 ? '#8c6347' : '#855e43',
        topLight: '#a17556',
        topDark: '#755037',
        edgeLeft: '#5c3f2b',
        edgeRight: '#473020',
        grout: '#4d3525',
        speckles: ['#ad8161', '#694730', '#966d4e'],
        seed: 97 + v * 41,
        terracotta: true
      })
    );
    createPixelCanvas(scene, `floor_botica_${v}`, 64, 36, (ctx) =>
      drawIsoSlab(ctx, {
        top: v % 2 === 0 ? '#a89674' : '#9e8d6d',
        topLight: '#c2b08a',
        topDark: '#8c7c5e',
        edgeLeft: '#6e6048',
        edgeRight: '#574b37',
        grout: '#5c503c',
        speckles: ['#bfb08c', '#7a6c50', '#8f8262'],
        seed: 131 + v * 53,
        terracotta: true
      })
    );
    createPixelCanvas(scene, `floor_church_${v}`, 64, 36, (ctx) =>
      drawIsoSlab(ctx, {
        top: v % 2 === 0 ? '#7f7c78' : '#797672',
        topLight: '#96928c',
        topDark: '#6b6864',
        edgeLeft: '#575450',
        edgeRight: '#454340',
        grout: '#4c4946',
        speckles: ['#9e9a93', '#615e5a', '#87837d'],
        seed: 163 + v * 61,
        checker: true
      })
    );
    createPixelCanvas(scene, `floor_library_${v}`, 64, 36, (ctx) =>
      drawIsoSlab(ctx, {
        top: v % 2 === 0 ? '#6e523e' : '#694e3b',
        topLight: '#82634c',
        topDark: '#594130',
        edgeLeft: '#473426',
        edgeRight: '#38281d',
        grout: '#3d2c20',
        speckles: ['#8a6a52', '#523b2b', '#755742'],
        seed: 191 + v * 71,
        terracotta: true
      })
    );
    createPixelCanvas(scene, `floor_library_carpet_${v}`, 64, 36, (ctx) =>
      drawLibraryCarpetVariant(ctx, v)
    );
  }
  createPixelCanvas(scene, 'floor_scriptorium', 64, 36, (ctx) =>
    drawIsoSlab(ctx, {
      top: '#8a6246',
      topLight: '#9e7355',
      topDark: '#734f36',
      edgeLeft: '#5c3f2b',
      edgeRight: '#473020',
      grout: '#4d3525',
      speckles: ['#ad8161', '#694730', '#966d4e'],
      seed: 97,
      terracotta: true
    })
  );
  createPixelCanvas(scene, 'floor_botica', 64, 36, (ctx) =>
    drawIsoSlab(ctx, {
      top: '#9c7852',
      topLight: '#b38d64',
      topDark: '#856442',
      edgeLeft: '#6b4f33',
      edgeRight: '#543d26',
      grout: '#59422b',
      speckles: ['#ba966d', '#735538', '#8f6c47'],
      seed: 131,
      terracotta: true
    })
  );
  createPixelCanvas(scene, 'floor_church', 64, 36, (ctx) =>
    drawIsoSlab(ctx, {
      top: '#7f7c78',
      topLight: '#96928c',
      topDark: '#6b6864',
      edgeLeft: '#575450',
      edgeRight: '#454340',
      grout: '#4c4946',
      speckles: ['#9e9a93', '#615e5a', '#87837d'],
      seed: 163,
      checker: true
    })
  );
  createPixelCanvas(scene, 'floor_library', 64, 36, (ctx) =>
    drawIsoSlab(ctx, {
      top: '#6e523e',
      topLight: '#82634c',
      topDark: '#594130',
      edgeLeft: '#473426',
      edgeRight: '#38281d',
      grout: '#3d2c20',
      speckles: ['#8a6a52', '#523b2b', '#755742'],
      seed: 191,
      terracotta: true
    })
  );
  createPixelCanvas(scene, 'floor_library_carpet', 64, 36, (ctx) => drawLibraryCarpetVariant(ctx, 0));

  // Muros finos altos auto-tiling (16 máscaras) para piedra y encalado
  for (let m = 0; m < 16; m++) {
    createPixelCanvas(scene, `wall_stone_v0_m${m}`, 64, 116, (ctx) => drawAutoTiledWall(ctx, m, false, 0));
    createPixelCanvas(scene, `wall_stone_v1_m${m}`, 64, 116, (ctx) => drawAutoTiledWall(ctx, m, false, 1));
    createPixelCanvas(scene, `wall_plaster_m${m}`, 64, 116, (ctx) => drawAutoTiledWall(ctx, m, true, 0));
    createPixelCanvas(scene, `wall_plaster_v0_m${m}`, 64, 116, (ctx) => drawAutoTiledWall(ctx, m, true, 0));
    createPixelCanvas(scene, `wall_plaster_v1_m${m}`, 64, 116, (ctx) => drawAutoTiledWall(ctx, m, true, 1));
  }

  // Puertas cerradas por arriba (simples, dobles y dinteles puente en piedra y encalado)
  for (const mode of ['single', 'start', 'end', 'bridge'] as const) {
    createPixelCanvas(scene, `door_x_${mode}`, 64, 116, (ctx) => drawIsoDoor(ctx, 'x', mode, false));
    createPixelCanvas(scene, `door_y_${mode}`, 64, 116, (ctx) => drawIsoDoor(ctx, 'y', mode, false));
    createPixelCanvas(scene, `door_plaster_x_${mode}`, 64, 116, (ctx) => drawIsoDoor(ctx, 'x', mode, true));
    createPixelCanvas(scene, `door_plaster_y_${mode}`, 64, 116, (ctx) => drawIsoDoor(ctx, 'y', mode, true));
  }
  // Suelos de Tanda 3 con 4 variantes deterministas (Celdas, Comedor y Cocinas)
  for (let v = 0; v < 4; v++) {
    createPixelCanvas(scene, `floor_cell_${v}`, 64, 36, (ctx) =>
      drawIsoSlab(ctx, {
        top: v % 2 === 0 ? '#9c8d74' : '#96876f',
        topLight: '#b5a68a',
        topDark: '#857760',
        edgeLeft: '#6e624e',
        edgeRight: '#574d3d',
        grout: '#5c5242',
        speckles: ['#b3a488', '#80725b', '#6c604c'],
        seed: 11 + v * 37
      })
    );
    createPixelCanvas(scene, `floor_dining_${v}`, 64, 36, (ctx) =>
      drawIsoSlab(ctx, {
        top: v % 2 === 0 ? '#8c5e3f' : '#85583b',
        topLight: '#a6734e',
        topDark: '#734b30',
        edgeLeft: '#5c3c26',
        edgeRight: '#472e1d',
        grout: '#4d3320',
        speckles: ['#b37e58', '#664129', '#996846'],
        seed: 307 + v * 43,
        terracotta: true
      })
    );
  }
  createPixelCanvas(scene, 'floor_dining', 64, 36, (ctx) =>
    drawIsoSlab(ctx, {
      top: '#8c5e3f',
      topLight: '#a6734e',
      topDark: '#734b30',
      edgeLeft: '#5c3c26',
      edgeRight: '#472e1d',
      grout: '#4d3320',
      speckles: ['#b37e58', '#664129', '#996846'],
      seed: 307,
      terracotta: true
    })
  );

  // Umbrales / escalones entre estancias
  createPixelCanvas(scene, 'step_x', 64, 36, (ctx) => drawStoneThreshold(ctx, 'x'));
  createPixelCanvas(scene, 'step_y', 64, 36, (ctx) => drawStoneThreshold(ctx, 'y'));

  createPixelCanvas(scene, 'wall_top_cap_stone', 64, 116, (ctx) => {
    fillIsoQuad(ctx, isoWallPt(0.76, 0.76, WALL_HEIGHT), isoWallPt(1.24, 0.76, WALL_HEIGHT), isoWallPt(1.24, 1.24, WALL_HEIGHT), isoWallPt(0.76, 1.24, WALL_HEIGHT), '#b2a488');
  });
  createPixelCanvas(scene, 'wall_top_cap_plaster', 64, 116, (ctx) => {
    fillIsoQuad(ctx, isoWallPt(0.76, 0.76, WALL_HEIGHT), isoWallPt(1.24, 0.76, WALL_HEIGHT), isoWallPt(1.24, 1.24, WALL_HEIGHT), isoWallPt(0.76, 1.24, WALL_HEIGHT), '#bfb49c');
  });
  // Estructuras altas de monasterio (muros finos 64x116)
  createPixelCanvas(scene, 'wall_stone', 64, 116, (ctx) => drawAutoTiledWall(ctx, 10, false, 0));
  createPixelCanvas(scene, 'wall_plaster', 64, 116, (ctx) => drawAutoTiledWall(ctx, 10, true, 0));
  createPixelCanvas(scene, 'locked_door', 64, 116, drawLockedDoor);
  createPixelCanvas(scene, 'stairs_up', 64, 112, drawStairsUp);
  createPixelCanvas(scene, 'stairs_down', 64, 64, drawStairsDown);
  createPixelCanvas(scene, 'hearth', 64, 116, drawHearth);
  createPixelCanvas(scene, 'cloister_corner_se', 64, 104, (ctx) => drawCloisterCorner(ctx, true, false, true, false));
  createPixelCanvas(scene, 'cloister_corner_sw', 64, 104, (ctx) => drawCloisterCorner(ctx, true, false, false, true));
  createPixelCanvas(scene, 'cloister_corner_ne', 64, 104, (ctx) => drawCloisterCorner(ctx, false, true, true, false));
  createPixelCanvas(scene, 'cloister_corner_nw', 64, 104, (ctx) => drawCloisterCorner(ctx, false, true, false, true));
  createPixelCanvas(scene, 'cloister_corner_s', 64, 104, (ctx) => drawCloisterCorner(ctx, true, false, false, false));
  createPixelCanvas(scene, 'cloister_corner_n', 64, 104, (ctx) => drawCloisterCorner(ctx, false, true, false, false));
  createPixelCanvas(scene, 'pillar_corner', 64, 104, (ctx) => drawCloisterCorner(ctx, true, true, false, false));
  createPixelCanvas(scene, 'arch_x', 64, 104, (ctx) => drawCloisterArch(ctx, 'x', false, false));
  createPixelCanvas(scene, 'arch_y', 64, 104, (ctx) => drawCloisterArch(ctx, 'y', false, false));
  createPixelCanvas(scene, 'arch_x_cap', 64, 104, (ctx) => drawCloisterArch(ctx, 'x', true, false));
  createPixelCanvas(scene, 'arch_y_cap', 64, 104, (ctx) => drawCloisterArch(ctx, 'y', true, false));
  createPixelCanvas(scene, 'arch_entry_x', 64, 104, (ctx) => drawCloisterArch(ctx, 'x', false, true));
  createPixelCanvas(scene, 'arch_entry_y', 64, 104, (ctx) => drawCloisterArch(ctx, 'y', false, true));
  createPixelCanvas(scene, 'stained_glass', 32, 60, drawStainedGlassWindow);
  createPixelCanvas(scene, 'romanesque_window', 32, 52, drawRomanesqueWindow);
  createPixelCanvas(scene, 'scriptorium_stained_glass', 56, 76, drawScriptoriumStainedGlass);
  createPixelCanvas(scene, 'wall_cross', 24, 32, drawWallCross);
  createPixelCanvas(scene, 'gallery_window', 32, 48, drawGalleryWindow);
  createPixelCanvas(scene, 'cobweb', 24, 24, drawCobweb);
  createPixelCanvas(scene, 'cloister_tree', 56, 76, (ctx) => drawCloisterTree(ctx, 0));
  createPixelCanvas(scene, 'cloister_tree_0', 56, 76, (ctx) => drawCloisterTree(ctx, 0));
  createPixelCanvas(scene, 'cloister_tree_1', 56, 76, (ctx) => drawCloisterTree(ctx, 1));
  createPixelCanvas(scene, 'cloister_tree_2', 56, 76, (ctx) => drawCloisterTree(ctx, 2));
  createPixelCanvas(scene, 'cloister_statue', 72, 108, drawCloisterStatue);
  createPixelCanvas(scene, 'tapestry_0', 32, 52, (ctx) => drawTapestry(ctx, 0));
  createPixelCanvas(scene, 'tapestry_1', 32, 52, (ctx) => drawTapestry(ctx, 1));
  createPixelCanvas(scene, 'tapestry_2', 32, 52, (ctx) => drawTapestry(ctx, 2));
  createPixelCanvas(scene, 'tapestry_3', 32, 52, (ctx) => drawTapestry(ctx, 3));
  createPixelCanvas(scene, 'monk_painting_0', 28, 38, (ctx) => drawMonkPainting(ctx, 0));
  createPixelCanvas(scene, 'monk_painting_1', 28, 38, (ctx) => drawMonkPainting(ctx, 1));
  createPixelCanvas(scene, 'monk_painting_2', 28, 38, (ctx) => drawMonkPainting(ctx, 2));
  createPixelCanvas(scene, 'monk_painting_3', 28, 38, (ctx) => drawMonkPainting(ctx, 3));
  createPixelCanvas(scene, 'kitchen_cupboard', 64, 104, drawKitchenCupboard);
  createPixelCanvas(scene, 'kitchen_prep_table', 144, 84, drawKitchenPrepTable);
  createPixelCanvas(scene, 'kitchen_pots', 48, 48, drawKitchenPots);
  createPixelCanvas(scene, 'table_feast', 48, 36, drawTableFeast);
  createPixelCanvas(scene, 'refectory_sideboard', 48, 68, drawRefectorySideboard);
  createPixelCanvas(scene, 'church_censer', 32, 52, drawChurchCenser);
  createPixelCanvas(scene, 'holy_water_font', 36, 48, drawHolyWaterFont);
  createPixelCanvas(scene, 'medical_shelf', 64, 104, drawMedicalShelf);
  createPixelCanvas(scene, 'medical_cot', 76, 56, drawMedicalCot);
  createPixelCanvas(scene, 'medical_table', 64, 56, drawMedicalTable);
  createPixelCanvas(scene, 'alchemy_long_table', 192, 96, drawAlchemyLongTable);
  for (const mode of ['single', 'start', 'end'] as const) {
    createPixelCanvas(scene, `closed_door_x_${mode}`, 64, 116, (ctx) => drawClosedDoorLeaf(ctx, 'x', mode));
    createPixelCanvas(scene, `closed_door_y_${mode}`, 64, 116, (ctx) => drawClosedDoorLeaf(ctx, 'y', mode));
  }
  createPixelCanvas(scene, 'armillary_sphere', 48, 64, drawArmillarySphere);
  createPixelCanvas(scene, 'church_organ', 84, 136, drawChurchOrgan);
  createPixelCanvas(scene, 'garden_fence_x', 64, 116, (ctx) => drawGardenFence(ctx, 'x'));
  createPixelCanvas(scene, 'garden_fence_y', 64, 116, (ctx) => drawGardenFence(ctx, 'y'));
  createPixelCanvas(scene, 'garden_fence_corner_nw', 64, 116, (ctx) => drawGardenFenceCorner(ctx, true));
  createPixelCanvas(scene, 'garden_fence_corner_sw', 64, 116, (ctx) => drawGardenFenceCorner(ctx, false));
  createPixelCanvas(scene, 'medieval_gate', 96, 128, drawMedievalGate);
  createPixelCanvas(scene, 'entrance_column', 48, 84, drawEntranceColumn);
  createPixelCanvas(scene, 'catholic_statue', 64, 96, drawCatholicStatue);
  createPixelCanvas(scene, 'gargoyle', 56, 56, drawGargoyle);

  // Mobiliario alto y detallado
  createPixelCanvas(scene, 'bed', 64, 56, drawBed);
  createPixelCanvas(scene, 'desk', 64, 52, drawDesk);
  createPixelCanvas(scene, 'bookshelf', 64, 104, (ctx) => drawBookshelf(ctx, 0));
  createPixelCanvas(scene, 'bookshelf_1', 64, 104, (ctx) => drawBookshelf(ctx, 1));
  createPixelCanvas(scene, 'bookshelf_2', 64, 104, (ctx) => drawBookshelf(ctx, 2));
  createPixelCanvas(scene, 'copy_table', 64, 52, drawCopyTable);
  createPixelCanvas(scene, 'lectern', 64, 58, drawLectern);
  createPixelCanvas(scene, 'herb_rack', 64, 104, (ctx) => drawHerbRack(ctx, 0));
  createPixelCanvas(scene, 'herb_rack_1', 64, 104, (ctx) => drawHerbRack(ctx, 1));
  createPixelCanvas(scene, 'apothecary_table', 64, 52, (ctx) => drawApothecaryTable(ctx, 0));
  createPixelCanvas(scene, 'apothecary_table_1', 64, 52, (ctx) => drawApothecaryTable(ctx, 1));
  createPixelCanvas(scene, 'pew', 64, 52, drawChurchPew);
  createPixelCanvas(scene, 'church_pillar', 64, 116, drawChurchPillar);
  createPixelCanvas(scene, 'altar', 112, 112, drawAltar);
  createPixelCanvas(scene, 'crop_bed', 64, 48, (ctx) => drawCropBed(ctx, 0));
  createPixelCanvas(scene, 'crop_bed_0', 64, 48, (ctx) => drawCropBed(ctx, 0));
  createPixelCanvas(scene, 'crop_bed_1', 64, 48, (ctx) => drawCropBed(ctx, 1));
  createPixelCanvas(scene, 'crop_bed_2', 64, 48, (ctx) => drawCropBed(ctx, 2));
  createPixelCanvas(scene, 'fountain', 88, 74, drawFountain);
  createPixelCanvas(scene, 'garden_bush', 64, 52, drawGardenBush);
  createPixelCanvas(scene, 'grain_sacks', 64, 52, (ctx) => drawGrainSacks(ctx, 0));
  createPixelCanvas(scene, 'grain_sacks_0', 64, 52, (ctx) => drawGrainSacks(ctx, 0));
  createPixelCanvas(scene, 'grain_sacks_1', 64, 52, (ctx) => drawGrainSacks(ctx, 1));
  createPixelCanvas(scene, 'grain_sacks_2', 64, 52, (ctx) => drawGrainSacks(ctx, 2));
  createPixelCanvas(scene, 'barrel_crate', 64, 52, (ctx) => drawBarrelCrate(ctx, 0));
  createPixelCanvas(scene, 'barrel_crate_0', 64, 52, (ctx) => drawBarrelCrate(ctx, 0));
  createPixelCanvas(scene, 'barrel_crate_1', 64, 52, (ctx) => drawBarrelCrate(ctx, 1));
  createPixelCanvas(scene, 'barrel_crate_2', 64, 52, (ctx) => drawBarrelCrate(ctx, 2));
  createPixelCanvas(scene, 'stable_manger', 64, 52, (ctx) => drawStableManger(ctx, 0));
  createPixelCanvas(scene, 'stable_manger_0', 64, 52, (ctx) => drawStableManger(ctx, 0));
  createPixelCanvas(scene, 'stable_manger_1', 64, 52, (ctx) => drawStableManger(ctx, 1));
  createPixelCanvas(scene, 'stable_horse', 64, 58, (ctx) => drawStableHorse(ctx, 0, 0));
  createPixelCanvas(scene, 'stable_horse_0', 64, 58, (ctx) => drawStableHorse(ctx, 0, 0));
  createPixelCanvas(scene, 'stable_horse_0_b', 64, 58, (ctx) => drawStableHorse(ctx, 0, 1));
  createPixelCanvas(scene, 'stable_horse_1', 64, 58, (ctx) => drawStableHorse(ctx, 1, 0));
  createPixelCanvas(scene, 'stable_horse_1_b', 64, 58, (ctx) => drawStableHorse(ctx, 1, 1));
  createPixelCanvas(scene, 'dining_table', 64, 56, drawDiningTable);
  createPixelCanvas(scene, 'refectory_bench', 64, 48, drawRefectoryBench);
  createPixelCanvas(scene, 'kitchen_table', 64, 56, drawKitchenTable);

  // Protagonista: 8 direcciones x 4 frames fluidos (sin punto amarillo de prototipo)
  for (let dir = 0; dir < 8; dir++) {
    for (let frame = 0; frame < 4; frame++) {
      createPixelCanvas(scene, `player_${dir}_${frame}`, 32, 44, (ctx) =>
        drawMonasticCharacter(ctx, dir, frame, PROTAGONIST_PALETTE, false)
      );
    }
  }

  // Monjes NPC: 8 direcciones x 4 frames de paso + 2 poses de oficio + sprite acostado bajo manta
  Object.keys(MONK_PALETTES).forEach((role) => {
    const pal = MONK_PALETTES[role];
    createPixelCanvas(scene, `monk_${role}_sleep`, 32, 44, (ctx) => drawSleepingMonk(ctx, pal));
    for (let dir = 0; dir < 8; dir++) {
      for (let frame = 0; frame < 4; frame++) {
        createPixelCanvas(scene, `monk_${role}_${dir}_${frame}`, 32, 44, (ctx) =>
          drawMonasticCharacter(ctx, dir, frame, pal, false)
        );
      }
      createPixelCanvas(scene, `monk_${role}_${dir}_work0`, 32, 44, (ctx) =>
        drawMonasticCharacter(ctx, dir, 0, pal, false, 0)
      );
      createPixelCanvas(scene, `monk_${role}_${dir}_work1`, 32, 44, (ctx) =>
        drawMonasticCharacter(ctx, dir, 0, pal, false, 1)
      );
    }
  });

  // Luces, llamas y marcadores
  createPixelCanvas(scene, 'torch_0', 16, 26, (ctx) => drawTorchSprite(ctx, 0));
  createPixelCanvas(scene, 'torch_1', 16, 26, (ctx) => drawTorchSprite(ctx, 1));
  createPixelCanvas(scene, 'candle_0', 12, 18, (ctx) => drawCandleSprite(ctx, 0));
  createPixelCanvas(scene, 'candle_1', 12, 18, (ctx) => drawCandleSprite(ctx, 1));
  createPixelCanvas(scene, 'floor_candelabra_0', 16, 34, (ctx) => drawFloorCandelabraSprite(ctx, 0));
  createPixelCanvas(scene, 'floor_candelabra_1', 16, 34, (ctx) => drawFloorCandelabraSprite(ctx, 1));
  createPixelCanvas(scene, 'lantern_0', 12, 16, (ctx) => drawLanternSprite(ctx, 0));
  createPixelCanvas(scene, 'lantern_1', 12, 16, (ctx) => drawLanternSprite(ctx, 1));
  createPixelCanvas(scene, 'food_tray', 16, 12, drawFoodTray);
  createPixelCanvas(scene, 'work_quill', 12, 12, drawWorkQuill);
  createPixelCanvas(scene, 'work_brush', 12, 12, drawWorkBrush);
  createPixelCanvas(scene, 'work_codex', 14, 12, drawWorkCodex);
  createPixelCanvas(scene, 'work_keys', 12, 12, drawWorkKeys);
  createPixelCanvas(scene, 'work_music', 14, 14, drawWorkMusic);
  createPixelCanvas(scene, 'work_choir', 14, 14, drawWorkChoir);
  createPixelCanvas(scene, 'clue_marker_new', 14, 14, (ctx) => drawClueMarker(ctx, false));
  createPixelCanvas(scene, 'clue_marker_seen', 14, 14, (ctx) => drawClueMarker(ctx, true));
  createPixelCanvas(scene, 'light_glow', 128, 128, drawLightGlow);

  // Mobiliario y elementos de Hospedería, Cementerio y Calabozo
  createPixelCanvas(scene, 'canopy_bed', 64, 84, drawCanopyBed);
  createPixelCanvas(scene, 'brazier', 48, 52, drawBrazier);
  createPixelCanvas(scene, 'kneeler', 48, 48, drawKneeler);
  createPixelCanvas(scene, 'cemetery_wall', 64, 72, drawCemeteryWall);
  createPixelCanvas(scene, 'cemetery_gate_closed', 64, 80, (ctx) => drawCemeteryGate(ctx, false));
  createPixelCanvas(scene, 'cemetery_gate_open', 64, 80, (ctx) => drawCemeteryGate(ctx, true));
  for (let v = 0; v < 3; v++) {
    createPixelCanvas(scene, `tombstone_${v}`, 48, 56, (ctx) => drawTombstone(ctx, v));
  }
  createPixelCanvas(scene, 'cenotaph', 64, 88, drawCenotaph);
  createPixelCanvas(scene, 'wooden_cross', 40, 56, drawWoodenCross);
  createPixelCanvas(scene, 'dungeon_cot', 64, 56, drawDungeonCot);
  createPixelCanvas(scene, 'wall_ring', 24, 28, drawWallRing);
  createPixelCanvas(scene, 'clay_pitcher', 32, 36, drawClayPitcher);
  createPixelCanvas(scene, 'iron_grate', 40, 48, drawIronGrate);
  createPixelCanvas(scene, 'iron_door_y_single', 64, 116, drawIronDoorY);
}

function drawCanopyBed(ctx: CanvasRenderingContext2D): void {
  // Sombra suave bajo la cama
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(32, 68, 25, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Base de madera noble
  ctx.fillStyle = '#4a2b18';
  ctx.beginPath();
  ctx.moveTo(10, 58);
  ctx.lineTo(32, 47);
  ctx.lineTo(54, 58);
  ctx.lineTo(32, 70);
  ctx.closePath();
  ctx.fill();

  // Laterales de la base
  ctx.fillStyle = '#381f10';
  ctx.beginPath();
  ctx.moveTo(10, 58);
  ctx.lineTo(32, 70);
  ctx.lineTo(32, 76);
  ctx.lineTo(10, 64);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2d180c';
  ctx.beginPath();
  ctx.moveTo(32, 70);
  ctx.lineTo(54, 58);
  ctx.lineTo(54, 64);
  ctx.lineTo(32, 76);
  ctx.closePath();
  ctx.fill();

  // Colcha carmesí del Cardenal con ribete dorado
  ctx.fillStyle = '#7c1e24';
  ctx.beginPath();
  ctx.moveTo(13, 55);
  ctx.lineTo(32, 45);
  ctx.lineTo(51, 55);
  ctx.lineTo(32, 66);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#c8a048';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Almohada marfil
  ctx.fillStyle = '#e8dec8';
  ctx.beginPath();
  ctx.moveTo(22, 51);
  ctx.lineTo(32, 46);
  ctx.lineTo(40, 50);
  ctx.lineTo(30, 55);
  ctx.closePath();
  ctx.fill();

  // Cuatro postes del dosel
  const posts = [
    [13, 22, 13, 62],
    [32, 13, 32, 50],
    [51, 22, 51, 62],
    [32, 32, 32, 72]
  ];
  ctx.fillStyle = '#4e2e1a';
  for (const [x1, y1, , y2] of posts) {
    ctx.fillRect(x1 - 1, y1, 3, y2 - y1);
    ctx.fillStyle = '#6c4226';
    ctx.fillRect(x1 - 1, y1, 1, y2 - y1);
    ctx.fillStyle = '#4e2e1a';
  }

  // Cortinajes laterales recogidos (carmesí oscuro)
  ctx.fillStyle = '#63151b';
  ctx.fillRect(14, 24, 5, 32);
  ctx.fillRect(46, 24, 5, 32);
  ctx.fillStyle = '#8b242c';
  ctx.fillRect(15, 25, 2, 30);
  ctx.fillRect(47, 25, 2, 30);

  // Techo del dosel con cenefa dorada
  ctx.fillStyle = '#6e1920';
  ctx.beginPath();
  ctx.moveTo(11, 22);
  ctx.lineTo(32, 11);
  ctx.lineTo(53, 22);
  ctx.lineTo(32, 33);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#d4af56';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function drawBrazier(ctx: CanvasRenderingContext2D): void {
  // Sombra
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.beginPath();
  ctx.ellipse(24, 42, 14, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Patas de hierro forjado
  ctx.fillStyle = '#25262b';
  ctx.fillRect(16, 28, 3, 14);
  ctx.fillRect(29, 28, 3, 14);
  ctx.fillRect(23, 30, 2, 14);

  // Cuenco metálico
  ctx.fillStyle = '#32343b';
  ctx.beginPath();
  ctx.ellipse(24, 27, 12, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1f2126';
  ctx.beginPath();
  ctx.ellipse(24, 25, 10, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Brasas encendidas
  ctx.fillStyle = '#b83814';
  ctx.beginPath();
  ctx.ellipse(24, 24, 8, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff8826';
  ctx.fillRect(20, 22, 8, 3);
  ctx.fillStyle = '#ffd25a';
  ctx.fillRect(22, 21, 4, 2);
}

function drawKneeler(ctx: CanvasRenderingContext2D): void {
  // Sombra
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(24, 38, 14, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Base para arrodillarse (madera austera)
  ctx.fillStyle = '#533924';
  ctx.beginPath();
  ctx.moveTo(12, 34);
  ctx.lineTo(24, 28);
  ctx.lineTo(36, 34);
  ctx.lineTo(24, 40);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3b2718';
  ctx.fillRect(12, 34, 24, 4);

  // Atril vertical del reclinatorio
  ctx.fillStyle = '#48301d';
  ctx.fillRect(20, 14, 14, 18);
  ctx.fillStyle = '#63442b';
  ctx.beginPath();
  ctx.moveTo(18, 15);
  ctx.lineTo(27, 10);
  ctx.lineTo(37, 15);
  ctx.lineTo(28, 20);
  ctx.closePath();
  ctx.fill();

  // Pequeña cruz tallada en el frente
  ctx.fillStyle = '#2b1b10';
  ctx.fillRect(26, 20, 2, 7);
  ctx.fillRect(24, 22, 6, 2);
}

function drawCemeteryWall(ctx: CanvasRenderingContext2D): void {
  // Muro bajo de piedra grisácea envejecida (alineado en eje X isométrico)
  ctx.fillStyle = 'rgba(0,0,0,0.24)';
  ctx.beginPath();
  ctx.moveTo(2, 54);
  ctx.lineTo(34, 38);
  ctx.lineTo(62, 52);
  ctx.lineTo(30, 68);
  ctx.closePath();
  ctx.fill();

  // Cara frontal-derecha del muro bajo
  ctx.fillStyle = '#676c70';
  ctx.beginPath();
  ctx.moveTo(4, 38);
  ctx.lineTo(36, 54);
  ctx.lineTo(36, 68);
  ctx.lineTo(4, 52);
  ctx.closePath();
  ctx.fill();

  // Cara izquierda-superior (borde NE)
  ctx.fillStyle = '#7c8286';
  ctx.beginPath();
  ctx.moveTo(4, 38);
  ctx.lineTo(12, 34);
  ctx.lineTo(44, 50);
  ctx.lineTo(36, 54);
  ctx.closePath();
  ctx.fill();

  // Testo derecho
  ctx.fillStyle = '#51565a';
  ctx.beginPath();
  ctx.moveTo(36, 54);
  ctx.lineTo(44, 50);
  ctx.lineTo(44, 64);
  ctx.lineTo(36, 68);
  ctx.closePath();
  ctx.fill();

  // Juntas de sillería y musgo discreto
  ctx.strokeStyle = '#3f4448';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(14, 43);
  ctx.lineTo(14, 57);
  ctx.moveTo(25, 49);
  ctx.lineTo(25, 63);
  ctx.stroke();

  ctx.fillStyle = '#4a5a44';
  ctx.fillRect(10, 41, 4, 2);
  ctx.fillRect(28, 52, 5, 2);
}

function drawCemeteryGate(ctx: CanvasRenderingContext2D, open: boolean): void {
  // Dos losas de acceso, comunes a la verja abierta y cerrada.
  for (const [x, y] of [[22, 56], [35, 62]]) {
    ctx.fillStyle = '#ae9f83';
    ctx.strokeStyle = '#594f40';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 15, y - 8);
    ctx.lineTo(x + 27, y - 2);
    ctx.lineTo(x + 12, y + 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#d2c4a4';
    ctx.fillRect(x + 10, y - 2, 6, 1);
  }
  // Pilares de piedra flanqueando la verja
  const drawPillar = (x: number, y: number) => {
    ctx.fillStyle = '#6d7276';
    ctx.fillRect(x, y, 8, 32);
    ctx.fillStyle = '#848a8e';
    ctx.fillRect(x - 1, y - 3, 10, 4);
    ctx.fillStyle = '#4e5357';
    ctx.fillRect(x + 5, y, 3, 32);
    ctx.fillStyle = '#403c36';
    ctx.fillRect(x - 2, y - 5, 12, 3);
    ctx.fillStyle = '#d0bf98';
    ctx.fillRect(x - 2, y - 6, 11, 2);
    ctx.fillRect(x + 1, y - 9, 5, 3);
    ctx.fillRect(x, y + 2, 1, 26);
  };
  drawPillar(8, 28);
  drawPillar(48, 44);

  if (!open) {
    // Reja de hierro forjado cerrada entre ambos pilares
    ctx.strokeStyle = '#1c1f24';
    ctx.lineWidth = 2;
    for (let i = 0; i <= 6; i++) {
      const t = i / 6;
      const bx = Math.round(16 + t * 32);
      const by = Math.round(32 + t * 16);
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx, by + 28);
      ctx.stroke();
      // Punta de lanza superior
      ctx.fillStyle = '#2d3138';
      ctx.fillRect(bx - 1, by - 3, 2, 3);
    }
    // Travesaños horizontales
    ctx.beginPath();
    ctx.moveTo(16, 38);
    ctx.lineTo(48, 54);
    ctx.moveTo(16, 54);
    ctx.lineTo(48, 70);
    ctx.stroke();
  } else {
    // Hojas de la verja abatidas hacia los lados (paso libre)
    ctx.strokeStyle = '#1c1f24';
    ctx.lineWidth = 2;
    for (const bx of [16, 20, 44, 48]) {
      const by = bx < 30 ? 30 : 44;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx, by + 26);
      ctx.stroke();
    }
  }
}

function drawTombstone(ctx: CanvasRenderingContext2D, variant: number): void {
  // Pequeño túmulo de tierra húmeda / hierba oscurecida
  ctx.fillStyle = 'rgba(20, 24, 22, 0.45)';
  ctx.beginPath();
  ctx.ellipse(24, 44, 15, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#434038';
  ctx.beginPath();
  ctx.ellipse(24, 42, 12, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Lápida lisa de piedra desgastada, sin inscripción
  const tilt = variant === 1 ? -1 : variant === 2 ? 1 : 0;
  const topY = variant === 2 ? 18 : 15;
  ctx.fillStyle = '#73787c';
  ctx.beginPath();
  ctx.moveTo(17 + tilt, 40);
  ctx.lineTo(17 + tilt, topY + 4);
  ctx.quadraticCurveTo(24 + tilt, topY - 2, 31 + tilt, topY + 4);
  ctx.lineTo(31 + tilt, 40);
  ctx.closePath();
  ctx.fill();

  // Lateral sombreado para volumen isométrico
  ctx.fillStyle = '#53585c';
  ctx.fillRect(29 + tilt, topY + 4, 3, 40 - (topY + 4));

  // Borde iluminado frío y toque de liquen
  ctx.fillStyle = '#8b9196';
  ctx.fillRect(17 + tilt, topY + 4, 2, 34 - topY);
  if (variant !== 0) {
    ctx.fillStyle = '#556450';
    ctx.fillRect(19 + tilt, 34, 4, 3);
  }
}

function drawCenotaph(ctx: CanvasRenderingContext2D): void {
  // Sombra
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.beginPath();
  ctx.ellipse(32, 74, 24, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  // Plinto escalonado de piedra fría
  ctx.fillStyle = '#63686e';
  ctx.beginPath();
  ctx.moveTo(10, 64);
  ctx.lineTo(32, 53);
  ctx.lineTo(54, 64);
  ctx.lineTo(32, 75);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#4d5257';
  ctx.beginPath();
  ctx.moveTo(10, 64);
  ctx.lineTo(32, 75);
  ctx.lineTo(32, 81);
  ctx.lineTo(10, 70);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3f4449';
  ctx.beginPath();
  ctx.moveTo(32, 75);
  ctx.lineTo(54, 64);
  ctx.lineTo(54, 70);
  ctx.lineTo(32, 81);
  ctx.closePath();
  ctx.fill();

  // Cuerpo del cenotafio (monolito sobrio)
  ctx.fillStyle = '#7a8086';
  ctx.fillRect(20, 26, 24, 36);
  ctx.fillStyle = '#5c6166';
  ctx.fillRect(36, 26, 8, 36);
  ctx.fillStyle = '#8f959b';
  ctx.fillRect(18, 22, 28, 5);

  // Pequeña cruz de piedra en lo alto
  ctx.fillStyle = '#7f858b';
  ctx.fillRect(30, 8, 4, 15);
  ctx.fillRect(25, 13, 14, 4);
}

function drawWoodenCross(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(20, 46, 9, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Madera envejecida
  ctx.fillStyle = '#5b4634';
  ctx.fillRect(18, 14, 4, 32);
  ctx.fillRect(11, 21, 18, 4);
  ctx.fillStyle = '#423224';
  ctx.fillRect(21, 14, 1, 32);
  ctx.fillRect(11, 24, 18, 1);
}

function drawDungeonCot(ctx: CanvasRenderingContext2D): void {
  // Sombra
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.beginPath();
  ctx.ellipse(32, 42, 22, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Camastro de tablones toscos
  ctx.fillStyle = '#473626';
  ctx.beginPath();
  ctx.moveTo(12, 34);
  ctx.lineTo(32, 24);
  ctx.lineTo(52, 34);
  ctx.lineTo(32, 44);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#33261a';
  ctx.beginPath();
  ctx.moveTo(12, 34);
  ctx.lineTo(32, 44);
  ctx.lineTo(32, 49);
  ctx.lineTo(12, 39);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#291e14';
  ctx.beginPath();
  ctx.moveTo(32, 44);
  ctx.lineTo(52, 34);
  ctx.lineTo(52, 39);
  ctx.lineTo(32, 49);
  ctx.closePath();
  ctx.fill();

  // Jergón de paja sucia y manta gris raída
  ctx.fillStyle = '#8b7b52';
  ctx.beginPath();
  ctx.moveTo(15, 32);
  ctx.lineTo(32, 24);
  ctx.lineTo(48, 32);
  ctx.lineTo(31, 40);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#595854';
  ctx.beginPath();
  ctx.moveTo(22, 35);
  ctx.lineTo(36, 28);
  ctx.lineTo(48, 34);
  ctx.lineTo(34, 41);
  ctx.closePath();
  ctx.fill();
}

function drawWallRing(ctx: CanvasRenderingContext2D): void {
  // Placa de hierro en la pared
  ctx.fillStyle = '#2a2d32';
  ctx.fillRect(8, 6, 8, 8);
  ctx.fillStyle = '#4a4f56';
  ctx.fillRect(9, 7, 2, 2);
  // Argolla colgante
  ctx.strokeStyle = '#3b4047';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(12, 17, 5, 0, Math.PI * 2);
  ctx.stroke();
}

function drawClayPitcher(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(16, 29, 7, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cuerpo de barro cocido
  ctx.fillStyle = '#8c5334';
  ctx.beginPath();
  ctx.ellipse(16, 22, 6, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a86945';
  ctx.fillRect(12, 18, 3, 7);
  // Cuello y asa
  ctx.fillStyle = '#754328';
  ctx.fillRect(13, 12, 6, 5);
  ctx.strokeStyle = '#754328';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(21, 19, 3, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
}

function drawIronGrate(ctx: CanvasRenderingContext2D): void {
  // Hueco oscuro empotrado en el muro
  ctx.fillStyle = '#0c0d10';
  ctx.fillRect(8, 8, 24, 30);
  // Marco de hierro
  ctx.strokeStyle = '#393e45';
  ctx.lineWidth = 2;
  ctx.strokeRect(8, 8, 24, 30);
  // Barrotes verticales y horizontales
  ctx.fillStyle = '#4e545c';
  for (const bx of [13, 19, 25]) {
    ctx.fillRect(bx, 9, 2, 28);
  }
  ctx.fillRect(9, 18, 22, 2);
  ctx.fillRect(9, 28, 22, 2);
}

function drawIronDoorY(ctx: CanvasRenderingContext2D): void {
  // Puerta de hierro con barrotes para el Calabozo (eje Y isométrico, 64x116)
  ctx.fillStyle = '#202328';
  ctx.beginPath();
  ctx.moveTo(16, 46);
  ctx.lineTo(48, 62);
  ctx.lineTo(48, 108);
  ctx.lineTo(16, 92);
  ctx.closePath();
  ctx.fill();

  // Marco reforzado
  ctx.strokeStyle = '#464c54';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Ventanuco con barrotes en la mitad superior
  ctx.fillStyle = '#0d0f12';
  ctx.beginPath();
  ctx.moveTo(22, 56);
  ctx.lineTo(42, 66);
  ctx.lineTo(42, 82);
  ctx.lineTo(22, 72);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#5c646e';
  ctx.lineWidth = 1.5;
  for (let i = 1; i <= 3; i++) {
    const t = i / 4;
    const x = Math.round(22 + t * 20);
    const y = Math.round(56 + t * 10);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y + 16);
    ctx.stroke();
  }

  // Cerrojo pesado de hierro
  ctx.fillStyle = '#6f7782';
  ctx.fillRect(36, 86, 6, 4);
}
