import * as study from './ScriptoriumArt';

type Canvas = CanvasRenderingContext2D;

const wood = ['#24161c', '#3a2424', '#523125', '#6e422c', '#8e5a39', '#b47b50'];
const brass = ['#3c2c22', '#6a4b2c', '#9d753d', '#d1a25b', '#f0cd87'];
const parchment = ['#654b32', '#92714a', '#ba9662', '#ddbd83', '#efd8a4', '#fff1c9'];
const ink = ['#30252d', '#4c3a36', '#735243'];

function pixel(c: Canvas, x: number, y: number, color: string, w = 1, h = 1) {
  c.fillStyle = color;
  c.fillRect(Math.round(x), Math.round(y), w, h);
}

function line(c: Canvas, x0: number, y0: number, x1: number, y1: number, color: string, width = 1) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= steps; i++) {
    const x = Math.round(x0 + ((x1 - x0) * i) / steps);
    const y = Math.round(y0 + ((y1 - y0) * i) / steps);
    pixel(c, x, y, color, width, 1);
  }
}

function planSheet(c: Canvas) {
  // Pliego mayor que el libro corriente: se reconoce desde el umbral por su
  // mapa dibujado, sin rótulos flotantes ni resaltes de depuración.
  for (let y = 25; y <= 54; y++) {
    const inset = y < 29 ? (29 - y) * 2 : y > 50 ? (y - 50) * 2 : 0;
    for (let x = 19 + inset; x <= 68 - inset; x++) {
      let tone = parchment[4];
      const edge = x === 19 + inset || x === 68 - inset || y === 25 || y === 54;
      if (edge) tone = parchment[2];
      else if (x === 20 + inset || x === 67 - inset || y === 26 || y === 53) tone = parchment[5];
      else if ((x + y * 3) % 29 === 0) tone = parchment[3];
      pixel(c, x, y, tone);
    }
  }
  // Pliegue central y cuadro de las tres alturas.
  pixel(c, 43, 27, parchment[2], 1, 25);
  for (const x of [26, 60]) line(c, x, 29, x, 51, parchment[2]);
  pixel(c, 25, 32, ink[0], 23, 17);
  pixel(c, 27, 34, parchment[5], 19, 13);
  pixel(c, 29, 36, ink[1], 15, 1);
  pixel(c, 29, 40, ink[1], 15, 1);
  pixel(c, 29, 44, ink[1], 15, 1);
  pixel(c, 29, 36, ink[1], 1, 9);
  pixel(c, 43, 36, ink[1], 1, 9);
  pixel(c, 36, 41, '#9c3e2e', 5, 5);
  pixel(c, 37, 40, '#cb673d', 3, 2);
  // Rosa de orientación y trazo del pasillo.
  pixel(c, 57, 33, ink[2], 1, 11);
  pixel(c, 52, 38, ink[2], 11, 1);
  pixel(c, 56, 34, '#a64a32', 3, 3);
  line(c, 62, 48, 66, 48, ink[1]);
  line(c, 63, 50, 66, 50, ink[2]);
  // Cantoneras de latón del atril.
  for (const [x, y] of [[19, 25], [68, 25], [19, 54], [68, 54]]) {
    pixel(c, x - 1, y - 1, brass[1], 3, 3);
    pixel(c, x, y, brass[3]);
  }
}

function ordinaryVolume(c: Canvas, variant: number) {
  const covers = [
    ['#22313c', '#385b69', '#8bb1af'],
    ['#38262e', '#69424a', '#c29273'],
    ['#303428', '#4f5c3e', '#b2b58a'],
  ][variant % 3];
  for (let y = 0; y < 17; y++) {
    const inset = y < 3 ? 3 - y : 0;
    for (let x = 30 + inset; x <= 55 - inset; x++) {
      const edge = x === 30 + inset || x === 55 - inset || y === 0 || y === 16;
      pixel(c, x, 35 + y, edge ? covers[0] : ((x + y * 2) % 13 === 0 ? covers[1] : covers[2]));
    }
  }
  pixel(c, 53, 37, parchment[4], 5, 11);
  pixel(c, 54, 38, parchment[2], 4, 1);
  pixel(c, 54, 46, parchment[2], 4, 1);
  pixel(c, 48, 36, brass[2], 1, 15);
  pixel(c, 46, 39, covers[0], 4, 3);
  pixel(c, 47, 40, brass[3]);
}

function treatise(c: Canvas) {
  for (let y = 0; y < 20; y++) {
    const inset = y < 3 ? 3 - y : y > 16 ? y - 16 : 0;
    for (let x = 28 + inset; x <= 59 - inset; x++) {
      const edge = x === 28 + inset || x === 59 - inset || y === 0 || y === 19;
      const cover = edge ? '#1b171e' : ((x * 3 + y * 5) % 17 === 0 ? '#352b33' : '#25212b');
      pixel(c, x, 33 + y, cover);
    }
  }
  pixel(c, 56, 35, parchment[4], 5, 15);
  pixel(c, 57, 36, parchment[2], 4, 1);
  // El borde desgarrado de la última hoja y el sello de lacre roto.
  for (let y = 0; y < 12; y++) pixel(c, 56 - (y % 4 === 1 ? 1 : 0), 38 + y, parchment[4], 2, 1);
  pixel(c, 45, 39, '#7e241f', 6, 6);
  pixel(c, 44, 40, '#bd4b2f', 3, 4);
  pixel(c, 49, 41, '#e2aa54', 2, 1);
  pixel(c, 50, 43, '#2a1b21', 2, 3);
  pixel(c, 47, 45, '#d58c4d', 2, 2);
  pixel(c, 39, 35, brass[2], 1, 15);
  pixel(c, 37, 38, '#57362b', 5, 4);
  pixel(c, 38, 39, brass[3], 3, 2);
}

/** Atril de castaño con el plano, un volumen corriente o el tratado del sur. */
export function lectern(c: Canvas, kind: 'plan' | 'ordinary' | 'south', variant = 0) {
  study.lectern(c, false);
  if (kind === 'plan') planSheet(c);
  else if (kind === 'south') treatise(c);
  else ordinaryVolume(c, variant);
}

/**
 * Estante bajo de consulta del Archivo. Se separa del gran anaquel del
 * Scriptorium para que el pasillo y los atriles no queden ocultos tras techos
 * de madera en el encuadre isométrico.
 */
export function archiveShelf(c: Canvas, gx: number, gy: number) {
  const cx = 36, cy = 76, half = 29, height = 55;
  const bindings = ['#7e3b2c', '#633126', '#486163', '#73603f', '#5a2f3b', '#8d5d37', '#39424e'];
  const seed = gx * 11 + gy * 7;

  // Sombra de contacto sobre la losa.
  for (let y = -3; y <= 5; y++) {
    for (let x = -29 + Math.abs(y); x <= 29 - Math.abs(y); x++) {
      pixel(c, cx + x, cy + y + 3, 'rgba(25,16,25,.34)');
    }
  }

  for (const side of [-1, 1]) {
    for (let u = 0; u <= half; u++) {
      const x = cx + side * u;
      const base = cy - Math.floor(u / 2);
      const edge = u < 3 || u >= half - 1;
      const divider = Math.abs(u - 14) <= 1;
      for (let z = 0; z < height; z++) {
        const level = Math.floor(Math.max(0, z - 7) / 15);
        const row = (z - 7) % 15;
        let color = wood[2];
        if (z < 6) color = z === 5 ? wood[3] : wood[1];
        else if (level < 4 && row < 14 && !edge && !divider) {
          const column = Math.floor((u - 3) / 3);
          const spine = (u - 3) % 3;
          const bind = bindings[(seed + column * 3 + level * 5 + side + 30) % bindings.length];
          color = z < 10 || (row < 10 + ((seed + column + level) % 3)) ? bind : wood[0];
          if (spine === 1 && row > 2 && row < 9 && (column + level) % 4 === 0) color = '#c09559';
          if (spine === 2) color = '#2c1d25';
          if (row === 12) color = wood[3];
          if (side === 1) color = '#25182088';
        } else {
          if (z >= 7 && row === 0) color = wood[4];
          else if (z >= 7 && row === 14) color = wood[0];
          else if (z >= 7 && (u === 3 || u === half - 2)) color = wood[3];
        }
        pixel(c, x, base - z, color);
      }
      // Remate y zócalo: un solo trazo continuo, sin huecos.
      pixel(c, x, base - height, side === -1 ? wood[5] : wood[3]);
      pixel(c, x, base - height - 1, wood[0]);
      pixel(c, x, base + 1, '#1e151d');
      pixel(c, x, base + 2, '#33222b');
    }
  }
  // Una cinta de consulta cuelga de un lomo en algunos anaqueles.
  if ((gx + gy) % 3 === 0) {
    const u = 17;
    pixel(c, cx + u, cy - Math.floor(u / 2) - 28, '#a04d38', 2, 9);
    pixel(c, cx + u - 1, cy - Math.floor(u / 2) - 20, '#6f2e2b', 3, 2);
  }
}

/** Loseta de alfombra del pasillo central, con un dibujo discreto y repetible. */
export function runner(c: Canvas, variant: number) {
  const tones = ['#42252b', '#4d2a2e', '#5b3332', '#6f4439'];
  for (let y = 0; y < 36; y++) {
    const span = y <= 18 ? ((y - 2) * 30) / 16 : ((34 - y) * 30) / 16;
    if (span < 0) continue;
    const half = Math.floor(span);
    for (let x = 32 - half; x <= 32 + half; x++) {
      const d = Math.abs(x - 32) / 30 + Math.abs(y - 18) / 16;
      if (d > 1) continue;
      let tone = tones[1];
      if (((x + variant * 7) >> 2) + ((y + variant * 3) >> 2)) tone = tones[(x + y + variant) % 5 < 2 ? 0 : 1];
      if (d < 0.12) tone = tones[3];
      else if ((x + 2 * y + variant) % 19 === 0) tone = tones[2];
      pixel(c, x, y, tone);
    }
  }
}

/** Marco de madera del arco bajo que sustituye al dintel de piedra en el Archivo. */
export function lowArch(c: Canvas) {
  // Calles laterales con basa, fuste y capitel. El centro queda transparente
  // para que se lea la hoja de madera y el paso de Álvar.
  for (const x of [8, 39]) {
    for (let y = 51; y <= 108; y++) {
      const beam = y === 51 || y === 108 || y < 58 || y > 101;
      pixel(c, x, y, beam ? wood[0] : wood[1], 6, 1);
      pixel(c, x + 1, y, beam ? wood[3] : wood[2], 3, 1);
      if (!beam && (y + x) % 13 === 0) pixel(c, x + 2, y, wood[4], 2, 2);
      if (!beam && (y * 3 + x) % 17 === 0) pixel(c, x + 4, y, wood[0], 1, 2);
    }
    pixel(c, x - 2, 104, wood[0], 10, 5);
    pixel(c, x - 1, 103, wood[4], 8, 1);
    pixel(c, x - 1, 108, wood[2], 8, 1);
    pixel(c, x - 1, 50, wood[3], 8, 3);
    pixel(c, x, 49, wood[5], 6, 1);
    pixel(c, x + 1, 53, wood[0], 4, 1);
  }
  // Arco rebajado: los hombros bajan desde las calles hasta la clave central.
  for (let x = 8; x <= 44; x++) {
    const u = Math.abs(x - 26) / 18;
    const archY = Math.round(38 + u * u * 13);
    for (let y = archY; y < archY + 6; y++) {
      let color = wood[1];
      if (y === archY) color = wood[5];
      else if (y === archY + 1) color = wood[3];
      else if (y === archY + 5) color = wood[0];
      if ((x * 3 + y) % 17 === 0) color = wood[2];
      pixel(c, x, y, color);
    }
  }
  // Clave tallada con el medallón solar, motivo recurrente de la escalera.
  pixel(c, 24, 35, wood[0], 11, 9);
  pixel(c, 25, 36, brass[2], 9, 7);
  pixel(c, 28, 37, brass[4], 3, 5);
  pixel(c, 26, 39, brass[3], 7, 1);
  pixel(c, 29, 38, brass[0], 1, 4);
}

/** Escala de mano apoyada en los estantes del este. */
export function ladder(c: Canvas) {
  line(c, 12, 121, 26, 11, wood[0], 4);
  line(c, 30, 122, 39, 12, wood[0], 4);
  line(c, 13, 120, 27, 11, wood[4], 1);
  line(c, 31, 121, 40, 12, wood[4], 1);
  for (let i = 0; i < 8; i++) {
    const t = i / 7;
    const y = Math.round(113 - t * 94);
    const x0 = Math.round(13 + t * 13);
    const x1 = Math.round(31 + t * 8);
    line(c, x0, y, x1, y - 5, wood[0], 3);
    line(c, x0, y - 1, x1 - 1, y - 6, wood[4], 1);
    pixel(c, x0 + 1, y, brass[2], 2, 1);
    pixel(c, x1 - 3, y - 4, brass[2], 2, 1);
  }
  // El pie se apoya en el zócalo, no flota sobre el pasillo.
  pixel(c, 8, 121, '#18131b', 11, 3);
  pixel(c, 26, 122, '#18131b', 11, 3);
}
