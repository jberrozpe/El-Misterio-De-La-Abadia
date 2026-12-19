import * as materials from './C3Materials';

type Canvas = CanvasRenderingContext2D;
export type TowerFinish = 'base' | 'aula' | 'obs' | 'gallery' | 'crypt';

// Paleta de la Torre: castaño, lino crudo, hierro oscuro y acentos cálidos
// reservados a la llama, el latón y el pergamino. La piedra es ocre en luz y
// gris violácea en sombra.
const chestnut = ['#170f13', '#261617', '#381e19', '#4c281c', '#603321', '#754128', '#8b5132', '#a56743'];
const darkwood = ['#120c11', '#1e1316', '#2b1818', '#3b211c', '#4c2a1f', '#5d3526', '#70432d', '#845436'];
const brass = ['#3a2b24', '#5c4630', '#83643d', '#a6804e', '#c6a069', '#e1c085'];
const iron = ['#18171f', '#292832', '#403e49', '#5a5660', '#766f74'];
const parchment = ['#645037', '#8a6e4a', '#ab8c60', '#c8aa78', '#dfc493', '#f0dcb2'];
const ink = ['#2a2027', '#44322e', '#654a3c'];
const linen = ['#7b6e5b', '#9c8d71', '#bbab8a', '#d4c5a4', '#e7dabb'];

const FLOOR_PALETTES: Record<TowerFinish, string[]> = {
  base: ['#2a2228', '#423431', '#58443b', '#6d5749', '#826a57', '#967d66', '#a99178', '#bca48a'],
  aula: ['#3a3437', '#534a45', '#6b6054', '#847766', '#9c8d79', '#b1a28c', '#c5b69e', '#d8cab1'],
  obs: ['#23242d', '#32343f', '#434653', '#545764', '#676974', '#7b7c84', '#929190', '#a7a59f'],
  gallery: ['#2c2528', '#463832', '#5d4a3e', '#765f4d', '#8e755e', '#a38a6f', '#b79e85', '#cab299'],
  crypt: ['#11171c', '#1c2730', '#29363e', '#37464d', '#46565b', '#58686b', '#6c7b7a', '#82908b'],
};

function px(c: Canvas, x: number, y: number, color: string, w = 1, h = 1) {
  if (!color) return;
  c.fillStyle = color;
  c.fillRect(Math.round(x), Math.round(y), w, h);
}

function line(c: Canvas, x0: number, y0: number, x1: number, y1: number, color: string, width = 1) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= steps; i++) {
    px(c, Math.round(x0 + ((x1 - x0) * i) / steps), Math.round(y0 + ((y1 - y0) * i) / steps), color, width, 1);
  }
}

function disc(c: Canvas, cx: number, cy: number, rx: number, ry: number, color: string) {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const nx = (x + 0.5 - cx) / rx;
      const ny = (y + 0.5 - cy) / ry;
      if (nx * nx + ny * ny <= 1) px(c, x, y, color);
    }
  }
}

function hash(a: number, b: number): number {
  let n = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

const clampByte = (v: number) => Math.max(0, Math.min(255, Math.round(v)));

/** Matriz con grano de piedra y desgaste moderado, en coordenadas del mundo. */
export function towerFloor(c: Canvas, gx: number, gy: number, finish: TowerFinish) {
  // Los píxeles de losa, canto y hojas son opacos y de coordenadas enteras.
  const pixels = materials.surface(c);
  const pal = FLOOR_PALETTES[finish];
  const slab = finish === 'aula' ? [0.62, 1.5]
    : finish === 'obs' ? [0.85, 1.5]
      : finish === 'crypt' ? [0.72, 1.72] : [0.5, 1.25];
  const [bh, bw] = slab;
  for (let x = 0; x < 64; x++) {
    const h = Math.ceil(Math.min(x + 1, 64 - x) / 2);
    for (let y = 16 - h; y < 16 + h; y++) {
      const dx = x + 0.5 - 32;
      const dy = y - 16;
      const u = gx + (dx + 2 * dy) / 64;
      const v = gy + (2 * dy - dx) / 64;
      const row = Math.floor(v / bh);
      const shift = (row & 1) ? bw / 2 : 0;
      const col = Math.floor((u + shift) / bw);
      const fx = (u + shift) / bw - col;
      const fy = v / bh - row;
      const chipSeed = materials.field(u, v, 0.31);
      const mortar = fx < 0.042 || fy < 0.08;
      let t = 3.25 + (hash(col, row) - 0.5) * 1.5 + materials.field(u, v, 0.7) * 1.7 +
        materials.field(u, v, 2.4) * 0.8 - (finish === 'obs' ? 0.2 : 0.15);
      if (finish === 'aula') t += 0.35;
      if (mortar) t = (fx < 0.018 || fy < 0.035) ? 0.25 : 1.05;
      else if ((fx < 0.075 || fy < 0.12) && chipSeed > 0.63) t += 0.75;
      if (finish === 'crypt') {
        // Piedra fría: vetas de humedad muy contenidas y algún desgaste junto
        // al paso, sin damero ni manchas repetidas.
        const mineral = materials.field(u * 1.4 + 11, v * 1.6 - 7, 0.4);
        if (!mortar && mineral > 0.72) t -= (mineral - 0.72) * 2.4;
        if (!mortar && Math.abs(fx - 0.82) < 0.025 && materials.field(u * 2.7, v * 2.3, 0.2) > 0.7) t += 0.55;
      }
      // Grietas finas y aisladas, nacidas en una junta y nunca repetidas en fila.
      const crack = materials.field(u * 2.1 + 13, v * 2.1 - 5, 0.22);
      if (!mortar && crack > 0.872 && Math.abs(fx - fy * 0.5 - 0.35) < 0.012) t -= 1.2;
      pixels.put(x, y, pal[Math.max(0, Math.min(7, Math.round(t)))]);
    }
    // Canto de la losa: dos píxeles de sombra, sin brillo, para que las
    // juntas del pavimento no compitan con el dibujo de la sala.
    for (let k = 0; k < 3; k++) pixels.put(x, 16 + h + k, pal[k === 0 ? 1 : 0]);
  }
  // Polvo y hojas secas en la galería abierta, siempre en el borde de poniente.
  if (finish === 'gallery') {
    for (let i = 0; i < 3; i++) {
      const hx = Math.floor(hash(gx * 17 + i, gy * 31 - i) * 58) + 2;
      const hy = Math.floor(hash(gy * 13 - i, gx * 29 + i) * 20) + 6;
      const sx = hx + gy * 3;
      pixels.put((sx % 62) + 1, hy, i === 0 ? '#a35d30' : i === 1 ? '#7c4a2d' : '#c08a4a');
      pixels.put(((sx + 1) % 62) + 1, hy + 1, '#6b3c29');
    }
  }
  pixels.finish();
}

/** Coloración de la sillería: ocre grueso abajo, cal luminosa en el Aula, gris frío arriba. */
function gradeImage(image: ImageData, finish: TowerFinish) {
  const d = image.data;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] === 0) continue;
    let r = d[i], g = d[i + 1], b = d[i + 2];
    if (finish === 'base') {
      r = r * 1.16 + 12; g = g * 1.05 + 6; b = b * 0.84 + 1;
    } else if (finish === 'gallery') {
      r = r * 1.08 + 9; g = g * 1.02 + 5; b = b * 0.92 + 3;
    } else if (finish === 'aula') {
      r = r * 1.03 + 7; g = g * 1.04 + 7; b = b * 1.0 + 3;
    } else if (finish === 'crypt') {
      const lum = r * 0.28 + g * 0.48 + b * 0.24;
      r = lum * 0.66 + 4; g = lum * 0.82 + 7; b = lum * 0.96 + 12;
    } else {
      r = r * 0.95 + 4; g = g * 0.99 + 5; b = b * 1.07 + 11;
    }
    d[i] = clampByte(r); d[i + 1] = clampByte(g); d[i + 2] = clampByte(b);
  }
}

/**
 * Muro de la Torre. Reutiliza la geometría de hiladas, juntas, basas y
 * remates de C3Materials (mismo ancho, misma proyección 2:1) y la viste con
 * los materiales de cada altura y del enlace.
 */
export function towerWall(c: Canvas, gx: number, gy: number, mask: number, portal: boolean,
  height: number, u: number, v: number, finish: TowerFinish) {
  const masonry = finish !== 'aula';
  materials.wall(c, u, v, mask, portal, height, masonry, false, false, image => gradeImage(image, finish));
  // Mechas de humedad limitadas al zócalo de la sillería baja.
  if (finish === 'base' && !portal) {
    for (let x = 0; x < 64; x++) {
      for (let y = 70; y < 102; y++) {
        if (hash(gx * 53 + x, gy * 47 + y) < 0.035 && hash(x + gx * 7, Math.floor(y / 3) + gy * 11) > 0.6) {
          c.fillStyle = 'rgba(24,20,30,.22)';
          c.fillRect(x, y, 1, 1);
        }
      }
    }
  }
  // El Aula recibe cal nueva en la mitad alta y deja ver la sillería en el zócalo.
  if (finish === 'aula' && !portal) {
    c.save();
    c.globalCompositeOperation = 'source-atop';
    for (let x = 0; x < 64; x++) {
      for (let y = 0; y < 42; y++) {
        const streak = materials.field(gx * 13 + x * 0.05, gy * 17 + y * 0.12, 0.6);
        if (streak > 0.55) {
          c.fillStyle = `rgba(236,225,198,${(streak - 0.55) * 0.55})`;
          c.fillRect(x, y, 1, 1);
        }
      }
    }
    c.restore();
  }
  // La Cámara es subterránea: el agua se queda en el zócalo y asciende en
  // vedijas cortas; no hay humedad alta ni ventanas que ocultar.
  if (finish === 'crypt' && !portal) {
    for (let x = 0; x < 64; x++) {
      for (let y = 69; y < 103; y++) {
        const depth = (y - 69) / 34;
        const n = materials.field(x * 0.19 + gx * 2.7, y * 0.27 + gy * 1.3, 0.55);
        if (n > 0.68 - depth * 0.22 && hash(gx * 37 + x, gy * 29 + y) > 0.38) {
          c.fillStyle = depth < 0.3 ? 'rgba(44,76,70,.20)' : 'rgba(15,30,32,.34)';
          c.fillRect(x, y, 1, 1);
        }
      }
    }
  }
}

/** Ventana de lanceta geminada: dos luces, mainel de piedra y vidrio frío. */
export function towerLancet(c: Canvas, night: boolean, cold: boolean) {
  const frame = cold
    ? ['#1c1c28', '#302f3c', '#494855', '#65626c', '#858188', '#a9a4a2']
    : ['#372b2a', '#54413a', '#745a4a', '#95775f', '#b7977a', '#d5b896'];
  for (let u = -15; u <= 15; u++) {
    const d = Math.abs(u);
    const base = 104 + Math.floor(u / 2);
    const top = 82 - Math.floor(d * 0.72 + d * d * 0.055);
    for (let z = 12; z <= top; z++) {
      const rim = Math.min(15 - d, top - z, z - 12);
      let color: string;
      if (rim < 4) {
        color = frame[Math.min(5, rim + (z % 7 === 0 ? 1 : 0))];
      } else if (Math.abs(u) <= 1 && z < 58) {
        color = frame[2 + ((z >> 3) & 1)];
      } else {
        const lead = Math.abs((z + u * 2) % 14) < 1 || Math.abs((z - u * 2) % 14) < 1 || z === 44 || z === 62;
        if (lead) color = night ? '#101524' : '#63737e';
        else if (night) {
          color = z > 55 ? '#22355e' : z > 34 ? '#2c4370' : '#1c2f53';
          if (z > 50 && Math.abs(u + 7) < 2 && Math.abs(z - 66) < 3) color = '#dfe8ff';
        } else {
          color = z > 55 ? '#b6d8e5' : z > 34 ? '#c8e4ec' : '#e2f0ee';
          if ((z + u * 3) % 17 === 0) color = '#f2f8ee';
        }
      }
      px(c, 41 - u, base - z, color);
    }
    for (let z = 8; z <= 14; z++) {
      px(c, 43 - u, base + 1 - z, frame[Math.max(0, Math.min(5, z - 8))]);
    }
  }
}

/** Saetera de la planta baja: vano estrecho abocinado en la sillería ocre. */
export function towerSlit(c: Canvas, night: boolean) {
  const frame = ['#2a1f24', '#45322e', '#614842', '#7d5f55', '#9a7867', '#b7967e'];
  for (let u = -7; u <= 7; u++) {
    const d = Math.abs(u);
    const base = 104 + Math.floor(u / 2);
    const top = 88 - Math.floor(d * 2.2 + d * d * 0.25);
    for (let z = 14; z <= top; z++) {
      const rim = Math.min(7 - d, top - z, z - 14);
      let color: string;
      if (rim < 2) color = frame[Math.max(0, Math.min(5, 1 + rim + (z % 9 === 0 ? 1 : 0)))];
      else if (rim < 4) color = night ? '#23314a' : '#6b645a';
      else color = night ? (z > 58 ? '#1a2948' : '#0f1930') : (z > 58 ? '#cbdfe6' : '#e8efe4');
      px(c, 41 - u, base - z, color);
    }
    for (let z = 10; z <= 16; z++) px(c, 43 - u, base + 1 - z, frame[Math.max(0, Math.min(5, z - 10))]);
  }
  // Barrote de hierro y su pequeño anclaje central.
  px(c, 41, 104 - 56, '#3f3a3f', 1, 30);
  px(c, 40, 104 - 46, '#25232a', 3, 2);
}

/** Arco de la Galería de enlace abierto al paisaje de otoño. */
export function galleryArc(c: Canvas, night: boolean, variant: number) {
  const frame = ['#211f2a', '#39333c', '#54494a', '#705d53', '#8f775f', '#b09675'];
  for (let u = -17; u <= 17; u++) {
    const d = Math.abs(u);
    const base = 104 + Math.floor(u / 2);
    const outerTop = 86 - Math.floor(d * 0.4 + d * d * 0.09);
    const innerTop = 72 - Math.floor(d * 0.5 + d * d * 0.095);
    for (let z = 10; z <= outerTop; z++) {
      const inside = d <= 12 && z <= innerTop;
      let color: string | null = null;
      if (inside) {
        // Cielo, lomas, copa cobriza y suelo de la meseta al otro lado.
        if (night) {
          color = z > 52 ? '#182743' : z > 32 ? '#273552' : z > 20 ? '#1c2438' : '#221f29';
        } else {
          color = z > 55 ? '#a9bfd2' : z > 38 ? '#c7c6bd' : z > 24 ? '#c9b18a' : '#6c5a49';
        }
        const hill = innerTop * 0.5 - 6 + Math.sin((u + variant * 3) * 0.32) * 5 + Math.cos((u - variant) * 0.17) * 3;
        if (z < hill && z > 16) color = night ? '#141b2c' : '#7c805f';
        const treeX = -5 + variant * 2 % 7;
        if (Math.abs(u - treeX) < 5 && z > 18 && z < hill - 1) {
          const foliage = hash(u * 7 + variant * 3, z * 5);
          if (foliage > 0.22) color = night ? '#171826' : (foliage > 0.62 ? '#b8702f' : foliage > 0.42 ? '#935425' : '#744421');
        }
        if (Math.abs(u - treeX) < 1 && z <= hill - 1 && z > 14) color = night ? '#0d101b' : '#3e2a22';
        if (night && z > 58 && Math.abs(u + 8) < 2 && Math.abs(z - 68) < 2) color = '#d3def5';
      } else if (d <= 16 && z >= 10) {
        const rim = Math.min(16 - d, outerTop - z, z - 10);
        color = frame[Math.max(0, Math.min(5, 1 + Math.floor(rim * 0.9) + (z % 9 === 0 ? -1 : 0)))];
        if (d > 14 && z % 12 === 0) color = frame[1];
      } else if (d <= 13 && z > innerTop) {
        color = frame[4];
      }
      if (color) px(c, 41 - u, base - z, color);
    }
    // Alféizar de piedra que apoya el arco entero.
    for (let z = 7; z <= 11; z++) {
      px(c, 44 - u, base + 2 - z, frame[z === 11 ? 4 : z === 8 ? 2 : 3]);
    }
  }
  // Clave y dovelas alternas, sin relieves que parezcan señal.
  px(c, 28, 32, frame[4], 4, 7);
  px(c, 29, 34, frame[2], 2, 3);
}

/** Haz de luz fría que entra por las lancetas del norte o del este. */
export function coldShaft(c: Canvas, width = 56, height = 96) {
  for (let y = 0; y < height; y++) {
    const t = y / height;
    const half = (width * 0.5) * (0.35 + t * 0.75);
    for (let x = 0; x < width; x++) {
      const d = Math.abs(x + 0.5 - width / 2);
      if (d > half) continue;
      const edge = 1 - d / half;
      const alpha = 0.16 * (1 - t) * edge * edge;
      c.fillStyle = `rgba(178,214,236,${alpha.toFixed(3)})`;
      c.fillRect(x, y, 1, 1);
    }
  }
}

/** Mancha de luz fría bajo el óculo o junto a una lanceta. */
export function coldPool(c: Canvas, rx: number, ry: number) {
  for (let y = 0; y < ry * 2 + 2; y++) {
    for (let x = 0; x < rx * 2 + 2; x++) {
      const nx = (x + 0.5 - (rx + 1)) / rx;
      const ny = (y + 0.5 - (ry + 1)) / ry;
      const d = nx * nx + ny * ny;
      if (d >= 1) continue;
      const a = 0.17 * Math.pow(1 - d, 1.5);
      c.fillStyle = `rgba(170,206,232,${a.toFixed(3)})`;
      c.fillRect(x, y, 1, 1);
    }
  }
}

function sunInlay(c: Canvas, rays: number) {
  const cx = 32, cy = 16;
  const rx = rays <= 4 ? 13 : rays <= 8 ? 15 : rays <= 12 ? 16.5 : 18;
  const ry = rx * 0.5;
  disc(c, cx + 1, cy + 1.3, rx + 1, ry + 1, 'rgba(25,17,23,.42)');
  disc(c, cx, cy, rx, ry, '#342629');
  disc(c, cx, cy, rx - 1.2, ry - 0.8, '#ae8750');
  disc(c, cx, cy, rx - 3.1, ry - 2.1, '#3c2c2e');
  for (let i = 0; i < rays; i++) {
    const angle = -Math.PI / 2 + (i * Math.PI * 2) / rays;
    const long = rays < 16 || i % 2 === 0;
    const r0 = 0.22;
    const r1 = long ? 0.82 : 0.61;
    const color = i % 4 === 0 ? '#ebcd90' : i % 2 === 0 ? '#cda25e' : '#b3864c';
    line(c, cx + Math.cos(angle) * rx * r0, cy + Math.sin(angle) * ry * r0,
      cx + Math.cos(angle) * rx * r1, cy + Math.sin(angle) * ry * r1, color, 1);
  }
  disc(c, cx, cy, rx * 0.29, ry * 0.34, '#d7ae6a');
  disc(c, cx - 0.3, cy - 0.4, rx * 0.16, ry * 0.20, '#f0d69b');
}

/** Loseta de la calle de consulta: encintado cálido y sol embutido, sin brillo. */
export function archiveWayTile(c: Canvas, gx: number, gy: number, rays = 0) {
  towerFloor(c, gx, gy, 'base');
  c.save();
  c.globalCompositeOperation = 'source-atop';
  c.fillStyle = 'rgba(196,140,78,.42)';
  c.fillRect(0, 0, 64, 36);
  c.restore();
  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < 64; x++) {
      const d = Math.abs(x + 0.5 - 32) / 32 + Math.abs(y + 0.5 - 16) / 16;
      if (d >= 0.77 && d < 0.83) px(c, x, y, 'rgba(58,35,33,.6)');
      else if (d >= 0.83 && d < 0.875) px(c, x, y, 'rgba(242,208,150,.4)');
      else if (d >= 0.90 && d < 0.94 && (x + 3 * y) % 17 === 0) px(c, x, y, 'rgba(70,43,38,.35)');
    }
  }
  // El encintado se interrumpe en las juntas para no parecer una alfombra.
  for (let x = 0; x < 64; x++) {
    const h = Math.ceil(Math.min(x + 1, 64 - x) / 2);
    for (let k = 0; k < 2; k++) {
      if ((x + k) % 7 === 0) px(c, x, 16 + h + k, 'rgba(30,22,26,.65)');
    }
  }
  if (rays > 0) sunInlay(c, rays);
}

function planSheet(c: Canvas) {
  // Pliego mayor que el libro corriente: tres alturas esquemáticas y trazo
  // discontinuo que se corta en el arco; sin rastro del interior del Archivo.
  for (let y = 29; y <= 58; y++) {
    const inset = y < 33 ? (33 - y) * 2 : y > 54 ? (y - 54) * 2 : 0;
    for (let x = 14 + inset; x <= 73 - inset; x++) {
      let tone = parchment[4];
      const edge = x === 14 + inset || x === 73 - inset || y === 29 || y === 58;
      if (edge) tone = parchment[2];
      else if (x === 15 + inset || x === 72 - inset || y === 30 || y === 57) tone = parchment[5];
      else if ((x + y * 3) % 29 === 0) tone = parchment[3];
      px(c, x, y, tone);
    }
  }
  px(c, 24, 34, ink[0], 22, 19);
  px(c, 26, 36, parchment[5], 18, 15);
  px(c, 28, 38, ink[1], 14, 1);
  px(c, 28, 42, ink[1], 14, 1);
  px(c, 28, 46, ink[1], 14, 1);
  px(c, 28, 50, ink[1], 14, 1);
  px(c, 28, 38, ink[1], 1, 13);
  px(c, 42, 38, ink[1], 1, 13);
  px(c, 34, 39, '#9c3e2e', 4, 4);
  px(c, 35, 45, ink[2], 6, 2);
  px(c, 58, 37, ink[1], 1, 12);
  px(c, 53, 43, ink[2], 11, 1);
  px(c, 57, 39, '#a64a32', 3, 3);
  line(c, 57, 52, 66, 52, ink[1]);
  line(c, 58, 54, 65, 54, ink[2]);
  // El pliegue divide el pliego en dos mitades.
  px(c, 44, 31, parchment[2], 1, 26);
  for (const [x, y] of [[14, 29], [73, 29], [14, 58], [73, 58]]) {
    px(c, x - 1, y - 1, brass[1], 3, 3);
    px(c, x, y, brass[3]);
  }
}

function ordinaryVolume(c: Canvas, variant: number) {
  const covers = [
    ['#22313c', '#375765', '#86aaa6'],
    ['#38262e', '#674049', '#be8c6c'],
    ['#303428', '#4d5a3c', '#aeb186'],
  ][variant % 3];
  for (let y = 0; y < 18; y++) {
    const inset = y < 3 ? 3 - y : 0;
    for (let x = 26 + inset; x <= 57 - inset; x++) {
      const edge = x === 26 + inset || x === 57 - inset || y === 0 || y === 17;
      px(c, x, 36 + y, edge ? covers[0] : ((x + y * 2) % 13 === 0 ? covers[1] : covers[2]));
    }
  }
  px(c, 54, 38, parchment[4], 5, 12);
  px(c, 55, 39, parchment[2], 4, 1);
  px(c, 55, 47, parchment[2], 4, 1);
  px(c, 49, 37, brass[2], 1, 16);
  px(c, 46, 40, covers[0], 5, 3);
  px(c, 47, 41, brass[3]);
}

function treatise(c: Canvas) {
  for (let y = 0; y < 22; y++) {
    const inset = y < 3 ? 3 - y : y > 18 ? y - 18 : 0;
    for (let x = 23 + inset; x <= 58 - inset; x++) {
      const edge = x === 23 + inset || x === 58 - inset || y === 0 || y === 21;
      const cover = edge ? '#19151c' : ((x * 3 + y * 5) % 17 === 0 ? '#352b33' : '#25212b');
      px(c, x, 34 + y, cover);
    }
  }
  px(c, 55, 36, parchment[4], 5, 17);
  px(c, 56, 37, parchment[2], 4, 1);
  for (let y = 0; y < 13; y++) px(c, 55 - (y % 4 === 1 ? 1 : 0), 40 + y, parchment[4], 2, 1);
  // Sello de lacre roto y cordón: la única nota cálida del libro.
  px(c, 42, 40, '#7e241f', 7, 7);
  px(c, 41, 41, '#bd4b2f', 3, 4);
  px(c, 47, 43, '#e2aa54', 2, 1);
  px(c, 48, 45, '#2a1b21', 2, 3);
  px(c, 44, 47, '#d58c4d', 2, 2);
  px(c, 37, 36, brass[2], 1, 17);
  px(c, 34, 39, '#57362b', 6, 5);
  px(c, 35, 40, brass[3], 4, 2);
}

/**
 * Atril de castaño de la Torre: pie torneado, tarima, tablero inclinado con
 * cantoneras de hierro y el libro o pliego que corresponda. 88 × 96; el ancla
 * del apoyo está en (44, 68).
 */
export function lectern(c: Canvas, kind: 'plan' | 'ordinary' | 'south', variant = 0) {
  // Sombra de contacto y tarima escalonada.
  disc(c, 45, 67, 27, 8, 'rgba(20,13,20,.4)');
  px(c, 22, 64, darkwood[1], 44, 4);
  px(c, 25, 62, darkwood[3], 39, 3);
  px(c, 29, 61, darkwood[5], 31, 2);
  // Pie central torneado con basa, collarino y hierro.
  px(c, 39, 34, darkwood[2], 10, 29);
  px(c, 40, 34, chestnut[4], 4, 29);
  px(c, 43, 34, chestnut[6], 2, 27);
  px(c, 41, 40, chestnut[2], 7, 2);
  px(c, 41, 48, chestnut[2], 7, 2);
  px(c, 41, 56, chestnut[2], 7, 2);
  px(c, 38, 33, darkwood[0], 12, 3);
  px(c, 39, 32, darkwood[4], 10, 2);
  px(c, 40, 37, iron[1], 9, 2);
  px(c, 42, 37, iron[3], 3, 1);
  // Las cuatro patas cortas que apoyan el tablero en la tarima.
  for (const x of [29, 57]) {
    px(c, x, 46, darkwood[1], 4, 17);
    px(c, x + 1, 46, darkwood[4], 2, 17);
    px(c, x - 1, 62, darkwood[0], 6, 2);
  }
  // Tablero inclinado (rombo) con canto de castaño.
  for (let y = 21; y <= 46; y++) {
    for (let x = 8; x <= 80; x++) {
      const d = Math.abs(x + 0.5 - 44) / 36 + Math.abs(y + 0.5 - 33) / 13;
      if (d > 1) continue;
      let color = d > 0.9 ? darkwood[1] : d > 0.8 ? chestnut[5] : chestnut[3];
      if (d <= 0.8 && materials.field(x * 0.12, y * 0.35 + variant, 0.4) > 0.58) color = chestnut[4];
      if (d > 0.9) color = darkwood[1];
      px(c, x, y + Math.floor((x - 44) / 40), color);
    }
  }
  for (let x = 8; x <= 80; x++) {
    const edgeY = 46 - Math.round(Math.abs(x + 0.5 - 44) * 13 / 36) + Math.floor((x - 44) / 40);
    px(c, x, edgeY, darkwood[0], 1, 3);
    px(c, x, edgeY + 1, darkwood[3]);
  }
  // Lino crudo bajo el libro y cantoneras.
  for (let x = 22; x <= 66; x++) {
    const hi = 39 - Math.round(Math.abs(x - 44) * 0.18);
    px(c, x, hi, linen[2], 1, 2);
    px(c, x, hi + 2, linen[1], 1, 2);
  }
  for (const [x, y] of [[15, 30], [73, 30], [44, 45], [44, 21]]) {
    px(c, x - 2, y - 1, iron[0], 5, 4);
    px(c, x - 1, y, brass[2], 3, 2);
    px(c, x, y, brass[4]);
  }
  if (kind === 'plan') planSheet(c);
  else if (kind === 'south') treatise(c);
  else ordinaryVolume(c, variant);
  // Cadena corta y su anilla: hierro oscuro, sin destello.
  for (let i = 0; i < 9; i++) {
    px(c, 48 + i, 40 + Math.round(i * 0.35), iron[1], 2, 1);
    px(c, 48 + i, 41 + Math.round(i * 0.35), iron[3]);
  }
}

/**
 * Estante bajo de consulta del Archivo. 72 × 92; apoyo en (36, 76). La cara
 * visible lleva tres baldas de lomos variados, cornisas con grano de castaño y
 * pequeños signos de uso diario: tomos inclinados, rollos y una cinta de
 * consulta. `gilded` añade el rombo de latón apagado en la cornisa.
 */
export function archiveShelf(c: Canvas, gx: number, gy: number, gilded = false) {
  const cx = 36, cy = 76, half = 29, height = 56;
  const bindings = ['#6e3b2d', '#5a2f26', '#42595b', '#6a5a3c', '#54303a', '#7d5433', '#35414b', '#4a4d35'];
  const seed = gx * 11 + gy * 7;
  disc(c, cx, cy + 4, 30, 6, 'rgba(18,12,20,.42)');
  // Zócalo.
  px(c, cx - 30, cy - 4, darkwood[0], 60, 7);
  px(c, cx - 29, cy - 3, chestnut[3], 58, 2);
  for (let side = -1; side <= 1; side += 2) {
    for (let u = 0; u <= 30; u++) {
      const x = cx + side * u;
      const base = cy - Math.floor(u / 2);
      const edge = u < 3 || u >= half - 1;
      const divider = Math.abs(u - 14) <= 1;
      for (let z = 0; z < height; z++) {
        let color = chestnut[2];
        if (z < 6) {
          color = z === 5 ? chestnut[5] : z === 4 ? chestnut[3] : z === 0 ? darkwood[0] : darkwood[2];
          if (u % 8 === 0 && z < 4) color = darkwood[1];
        } else if (z < 53 && !edge) {
          if (divider) {
            // Montante de castaño entre los dos cuerpos del estante.
            color = z % 13 === 0 ? chestnut[5] : chestnut[2];
            if (u === 14) color = chestnut[6];
          } else {
            const level = Math.floor((z - 6) / 15);
            const row = (z - 6) % 15;
            const column = Math.floor((u - 3) / 3);
            const spine = (u - 3) % 3;
            if (row === 14) {
              color = chestnut[5];
            } else if (row === 13) {
              color = darkwood[1];
            } else {
              const topOfBook = 9 + ((seed + column * 3 + level * 5 + side + 300) % 4);
              if (row < topOfBook) {
                const bind = bindings[(seed + column * 3 + level * 5 + side + 30) % bindings.length];
                color = bind;
                if (spine === 2) color = 'rgba(0,0,0,.28)';
                if (spine === 0 && row > 1) color = 'rgba(255,220,180,.12)';
                if (spine === 1 && row === 2 && (column + level) % 3 === 0) color = '#c59a5e';
                if (spine === 1 && row === 8 && (column + level) % 4 === 1) color = '#b78a54';
                // Un tomo inclinado de vez en cuando deja ver el fondo.
                if (row > 10 && (column + level + side) % 7 === 0 && spine !== 0) color = darkwood[1];
              } else {
                color = '#1a1219';
                if (row === 0 && (column + level) % 5 === 0) color = chestnut[3];
              }
            }
          }
        } else if (z >= 52) {
          // Cornisa: moldura y frente superior, con veta continua.
          const grain = materials.field(x * 0.22 + seed, z * 0.4, 0.45);
          color = z === 52 ? darkwood[1] : z === 53 ? chestnut[6] : z === 54 ? chestnut[5] : grain > 0.56 ? chestnut[5] : chestnut[4];
        }
        if (side === 1) {
          // Cara en sombra: el mismo dibujo, un punto más oscuro.
          color = color.startsWith('#') ? shade(color) : color;
        }
        px(c, x, base - z, color);
      }
      px(c, x, base - height, side === -1 ? chestnut[5] : chestnut[3]);
      px(c, x, base - height - 1, darkwood[1]);
      px(c, x, base + 1, darkwood[0]);
      px(c, x, base + 2, darkwood[2]);
    }
  }
  // Dos rollos de pergamino sobre la cornisa.
  const rollX = 14 + (seed % 4) * 3;
  px(c, rollX, 18, parchment[2], 14, 4);
  px(c, rollX + 1, 17, parchment[4], 12, 1);
  px(c, rollX - 1, 19, parchment[1], 2, 2);
  px(c, rollX + 13, 19, parchment[1], 2, 2);
  px(c, rollX + 5, 20, '#827a55', 1, 3);
  px(c, rollX + 9, 20, '#827a55', 1, 3);
  // Cinta de consulta de un lomo, sin animación ni resalte.
  if ((gx + gy) % 3 === 0) {
    const u = 18;
    px(c, cx + u, cy - Math.floor(u / 2) - 28, '#96442f', 2, 9);
    px(c, cx + u - 1, cy - Math.floor(u / 2) - 20, '#6a2b27', 3, 2);
    px(c, cx + u, cy - Math.floor(u / 2) - 28, '#b25e42');
  }
  // Desgaste: cantos claros donde la mano tira del lomo.
  for (let i = 0; i < 6; i++) {
    const sx = cx - 22 + Math.floor(hash(seed + i, gy + 3) * 44);
    const sy = Math.floor(hash(gx + i, seed) * 10) + 21;
    px(c, sx, sy, 'rgba(238,215,168,.35)');
  }
  // Rombo de latón apagado en la cornisa: sólo en los estantes que lindan con
  // la calle de consulta. Es ornamento fijo, nunca un destello.
  if (gilded) {
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.abs(dx) / 5 + Math.abs(dy) / 3;
        if (d > 1) continue;
        const color = d > 0.76 ? '#332420' : dy <= -1 ? '#c39a5f' : dy === 0 ? '#9f7743' : '#6f4e30';
        px(c, cx + dx, 21 + dy, color);
      }
    }
    px(c, cx - 1, 20, '#d7b579', 2, 1);
    px(c, cx, 19, '#d7b579');
  }
}

function shade(hex: string): string {
  if (!hex.startsWith('#') || hex.length < 7) return hex;
  const n = parseInt(hex.slice(1, 7), 16);
  const r = Math.round(((n >> 16) & 255) * 0.74);
  const g = Math.round(((n >> 8) & 255) * 0.72);
  const b = Math.round((n & 255) * 0.78);
  return `rgb(${r},${g},${b})`;
}

/** Marco de madera del arco bajo del Archivo, con medallón solar tallado. */
export function lowArch(c: Canvas) {
  const frame = ['#180f13', '#2b1919', '#42251e', '#5b3324', '#74452c', '#8d5a3a', '#a9744c'];
  const grain = (x: number, y: number) => materials.field(x * 0.35, y * 0.12, 0.55);
  for (const x of [5, 41]) {
    for (let y = 30; y <= 108; y++) {
      const beam = y < 36 || y > 101;
      const base = beam ? 2 : (x === 5 ? 4 : 2);
      let color = frame[Math.min(6, base + Math.floor(grain(x, y) * 3))];
      if (y === 30 || y === 108) color = frame[0];
      if (y === 31) color = frame[3];
      px(c, x, y, color, 7, 1);
      px(c, x + 1, y, frame[Math.min(6, base + 1 + Math.floor(grain(x + 2, y) * 2))], 4, 1);
      if ((y * 3 + x) % 19 === 0) px(c, x + 4, y, frame[1], 2, 2);
      if (y === 58 || y === 82) px(c, x, y, '#26202a', 7, 1);
    }
    px(c, x - 2, 103, frame[0], 11, 5);
    px(c, x - 1, 102, frame[5], 9, 1);
    px(c, x - 1, 108, frame[2], 9, 1);
    px(c, x - 2, 33, frame[1], 11, 3);
    px(c, x, 32, frame[5], 7, 1);
    px(c, x - 2, 56, '#25202b', 11, 3);
    px(c, x + 2, 57, brass[2], 3, 1);
    px(c, x - 2, 80, '#25202b', 11, 3);
    px(c, x + 2, 81, brass[2], 3, 1);
  }
  // Arco rebajado de dovelas de madera con perfil y ceja.
  for (let x = 5; x <= 47; x++) {
    const u = Math.abs(x - 26) / 20;
    const archY = Math.round(20 + u * u * 16);
    for (let y = archY; y < archY + 8; y++) {
      let color = frame[3];
      if (y === archY) color = frame[6];
      else if (y === archY + 1) color = frame[5];
      else if (y === archY + 2) color = frame[4];
      else if (y === archY + 7) color = frame[0];
      else if (grain(x, y) > 0.6) color = frame[4];
      if ((x + 5) % 9 === 0) color = frame[1];
      px(c, x, y, color);
    }
  }
  // Medallón solar tallado en la clave: círculo, rayos y rostro esquemático,
  // todo en la misma madera, sin brillo ni color de metal noble.
  const mx = 26, my = 24;
  for (let y = -11; y <= 11; y++) {
    for (let x = -11; x <= 11; x++) {
      const d = Math.hypot(x, y);
      if (d > 10.8) continue;
      let color = d > 9 ? frame[0] : d > 7.6 ? frame[5] : frame[2];
      if (d <= 7.6 && (Math.abs(x) < 1 || Math.abs(y) < 1) && d > 2 && d < 6.4) color = frame[3];
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const rx = Math.cos(a), ry = Math.sin(a);
        if (d > 6.6 && Math.abs(x * ry - y * rx) < 0.7) color = frame[5];
      }
      px(c, mx + x, my + y, color);
    }
  }
  px(c, mx - 3, my - 1, frame[4], 2, 1);
  px(c, mx + 2, my - 1, frame[4], 2, 1);
  px(c, mx - 1, my + 2, frame[4], 2, 1);
}

/** Escala de mano apoyada en los estantes del este. */
export function ladder(c: Canvas) {
  line(c, 12, 121, 26, 11, darkwood[0], 4);
  line(c, 30, 122, 39, 12, darkwood[0], 4);
  line(c, 13, 120, 27, 11, chestnut[5], 1);
  line(c, 31, 121, 40, 12, chestnut[5], 1);
  for (let i = 0; i < 8; i++) {
    const t = i / 7;
    const y = Math.round(113 - t * 94);
    const x0 = Math.round(13 + t * 13);
    const x1 = Math.round(31 + t * 8);
    line(c, x0, y, x1, y - 5, darkwood[1], 3);
    line(c, x0, y - 1, x1 - 1, y - 6, chestnut[4], 1);
    if (i % 2 === 0) px(c, x0 + 2, y, chestnut[6], 2, 1);
    px(c, x1 - 3, y - 4, brass[2], 2, 1);
  }
  px(c, 9, 120, iron[0], 8, 3);
  px(c, 27, 121, iron[0], 8, 3);
  px(c, 14, 118, iron[2], 1, 1);
}

/**
 * Mesa de lectura del Aula: tablero de castaño claro, cuatro patas
 * inclinadas y un objeto de oficio distinto en cada losa. 76 × 88; apoyo en
 * (38, 64). Los tableros contiguos enlazan sus aristas.
 */
export function readingTable(c: Canvas, gx: number, gy: number) {
  const variant = ((gx * 3 + gy * 5) % 4 + 4) % 4;
  disc(c, 38, 63, 28, 7, 'rgba(22,15,20,.33)');
  const cy = 42;
  // Patas en el rombo de apoyo: dos visibles y una trastienda en sombra.
  for (const [x, y] of [[10, 50], [38, 64], [66, 50]]) {
    px(c, x, y - 2, darkwood[1], 5, 16);
    px(c, x + 1, y - 1, chestnut[4], 2, 15);
    px(c, x - 1, y + 12, darkwood[0], 7, 2);
    px(c, x, y + 3, iron[1], 4, 1);
  }
  // Travesaño.
  px(c, 15, 58, darkwood[2], 46, 2);
  px(c, 15, 58, chestnut[3], 46, 1);
  // Tablero (rombo) de castaño claro con canto grueso.
  for (let y = cy - 16; y <= cy + 16; y++) {
    for (let x = 4; x <= 72; x++) {
      const d = Math.abs(x + 0.5 - 38) / 34 + Math.abs(y + 0.5 - cy) / 18;
      if (d > 1) continue;
      if (d > 0.92) continue;
      let color = chestnut[4];
      if (d < 0.84) {
        const v = materials.field(x * 0.17 + gx * 3, y * 0.55 + gy, 0.35);
        color = v > 0.63 ? chestnut[6] : v > 0.38 ? chestnut[5] : chestnut[4];
      }
      if (d > 0.84) color = (x + y) % 7 === 0 ? chestnut[5] : chestnut[3];
      px(c, x, y, color);
    }
  }
  for (let x = 4; x <= 72; x++) {
    const edgeY = Math.round(cy + 18 - Math.abs(x + 0.5 - 38) * 18 / 34);
    px(c, x, edgeY - 1, chestnut[2], 1, 3);
    px(c, x, edgeY, darkwood[1], 1, 2);
    px(c, x, edgeY + 2, darkwood[3], 1, 1);
  }
  // Objetos de trabajo. Primero el lino o la tablilla, luego lo que se lee.
  const ix = 38, iy = cy + 1;
  if (variant === 0 || variant === 2) {
    // Libro abierto: dos páginas con renglones y capital iluminada.
    for (let y = 0; y < 9; y++) {
      const w = 14 - y;
      for (let x = ix - w; x < ix; x++) px(c, x, iy - 6 + y, y % 4 === 3 ? parchment[2] : parchment[4]);
      for (let x = ix + 1; x <= ix + w; x++) px(c, x, iy - 6 + y, y % 4 === 3 ? parchment[3] : parchment[5]);
    }
    px(c, ix - 15, iy - 6, darkwood[1], 30, 2);
    px(c, ix, iy - 6, darkwood[2], 2, 10);
    px(c, ix - 11, iy - 4, '#8f3a2c', 3, 4);
    px(c, ix - 10, iy - 3, '#d2a15a', 2, 1);
    for (let y = 0; y < 3; y++) px(c, ix + 4, iy - 2 + y * 2, ink[1], 6, 1);
    px(c, ix - 7, iy + 1, ink[2], 5, 1);
    if (variant === 2) px(c, ix + 12, iy + 2, '#96422e', 2, 6);
  } else {
    // Misal cerrado, tintero y pluma.
    for (let x = -10; x <= 10; x++) {
      const h = 9 - Math.abs(x) * 0.4;
      px(c, ix + x, iy - Math.round(h), '#3b2821', 1, Math.round(h));
      px(c, ix + x, iy - Math.round(h), '#6d4a35');
    }
    px(c, ix - 8, iy - 3, '#8a6a3c', 16, 2);
    px(c, ix + 4, iy - 6, parchment[4], 5, 3);
    px(c, ix - 11, iy + 4, iron[1], 4, 4);
    px(c, ix - 10, iy + 4, '#203749', 3, 1);
    line(c, ix - 8, iy + 3, ix - 13, iy - 5, lnQuill(0), 1);
    px(c, ix - 14, iy - 7, '#d9ccb1', 2, 3);
  }
  if (variant === 1 || variant === 3) {
    // Un tintero y una pluma comparten la esquina baja de la mesa.
    px(c, ix + 12, iy + 4, iron[1], 4, 4);
    px(c, ix + 13, iy + 3, '#254055', 2, 2);
    line(c, ix + 13, iy + 3, ix + 17, iy - 7, '#c3b697', 1);
    px(c, ix + 17, iy - 8, '#e6dcc4', 2, 2);
  }
}

function lnQuill(_v: number): string { return '#d5c8ac'; }

/**
 * Segundo tramo de la escalera mayor. 'up': peldaños que ascienden hacia el
 * sureste con barandilla de castaño y el medallón solar en el arranque.
 * 'down': boca de la escalera que baja, con el mismo medallón en el
 * guardapiés. 96 × 112; ancla en (48, 92).
 */
export function stairFlight(c: Canvas, kind: 'up' | 'down', style: 'base' | 'aula' = 'base') {
  disc(c, 48, 95, 32, 9, 'rgba(14,11,19,.45)');
  if (kind === 'up') {
    // Seis peldaños de piedra clara: cada huella es un rombo que sube 8 px y
    // se desplaza 6 px al este; la contrahuella queda en sombra violácea.
    for (let i = 5; i >= 0; i--) {
      const cx = 40 + i * 6;
      const cy = 86 - i * 8;
      const hw = 26, hh = 13;
      for (let dx = -hw; dx <= hw; dx++) {
        const depth = Math.round(hh - Math.abs(dx) * hh / hw);
        for (let k = 0; k <= 7; k++) {
          const col = k === 0 ? '#2b232e' : k < 3 ? '#40353f' : k < 6 ? '#544852' : '#655762';
          px(c, cx + dx, cy + depth + k, col);
        }
      }
      for (let dy = -hh; dy <= hh; dy++) {
        for (let dx = -hw; dx <= hw; dx++) {
          const d = Math.abs(dx) / hw + Math.abs(dy) / hh;
          if (d > 1) continue;
          let col = i % 2 === 0 ? '#bca892' : '#a8947f';
          if (d > 0.86) col = i % 2 === 0 ? '#ddcab0' : '#c9b49c';
          else if (dy > 3) col = i % 2 === 0 ? '#988674' : '#857465';
          else if (dy < -5) col = i % 2 === 0 ? '#d6c2a8' : '#c2ae96';
          px(c, cx + dx, cy + dy, col);
        }
      }
      px(c, cx, cy - 2, '#6a5a55', 1, 6);
      px(c, cx - 1, cy - 2, '#7f6c62', 1, 4);
    }
    // Barandilla de castaño en el borde derecho, con postes sobre cada huella.
    const posts: [number, number][] = [[62, 89], [68, 81], [74, 73], [80, 65], [86, 57]];
    for (const [x, y] of posts) {
      px(c, x, y - 30, darkwood[0], 5, 33);
      px(c, x + 1, y - 30, chestnut[5], 2, 31);
      px(c, x - 1, y - 32, darkwood[0], 7, 4);
      px(c, x, y - 32, chestnut[4], 5, 1);
      px(c, x - 1, y, darkwood[1], 7, 3);
    }
    line(c, 64, 58, 89, 25, darkwood[0], 5);
    line(c, 65, 57, 90, 24, chestnut[6], 1);
    line(c, 67, 60, 92, 28, darkwood[2], 1);
    // Planta baja: medallón solar tallado en el nuevo arranque. Aula: capitel
    // vegetal de hojas de acanto, el remate que distingue la primera altura.
    if (style === 'aula') vegetalCapital(c, 16, 84);
    else sunPost(c, 16, 88, 10);
  } else {
    // Boca de bajada: brocal de sillería en perspectiva y cuatro huellas que
    // se hunden hasta la oscuridad.
    for (let y = 52; y <= 96; y++) {
      for (let x = 8; x <= 84; x++) {
        const d = Math.abs(x + 0.5 - 46) / 34 + Math.abs(y + 0.5 - 74) / 18;
        if (d > 1) continue;
        let col: string;
        if (d > 0.88) col = y < 70 ? '#a89582' : '#6f625f';
        else if (d > 0.72) col = y < 72 ? '#8b7c70' : '#5c5059';
        else if (d > 0.55) col = y < 74 ? '#6b6068' : '#443c48';
        else if (d > 0.34) col = '#2d2834';
        else col = '#14121b';
        px(c, x, y, col);
      }
    }
    for (let i = 0; i < 4; i++) {
      const yy = 65 + i * 5;
      const half = 25 - i * 5;
      for (let x = 46 - half; x <= 46 + half; x++) {
        px(c, x, yy, i % 2 === 0 ? '#a2917f' : '#756960');
        px(c, x, yy + 1, '#2a2430');
        if (i === 0) px(c, x, yy - 1, '#cdb9a0');
      }
    }
    for (let x = 10; x <= 82; x++) {
      const h = Math.round(18 - Math.abs(x + 0.5 - 46) * 18 / 34);
      px(c, x, 74 - h, '#c3af96');
      px(c, x, 74 - h + 1, '#8e7d70');
      px(c, x, 74 + h, '#514652');
      px(c, x, 74 + h + 1, '#2a2430');
    }
    // Guardapiés de castaño a la izquierda con el medallón solar tallado.
    px(c, 8, 48, darkwood[1], 9, 48);
    px(c, 9, 48, chestnut[5], 3, 47);
    px(c, 7, 46, darkwood[0], 13, 5);
    px(c, 8, 47, chestnut[4], 11, 1);
    px(c, 7, 95, darkwood[0], 12, 3);
    sunPost(c, 12, 62, 9);
    // Poste corto al otro lado de la boca.
    px(c, 77, 58, darkwood[1], 5, 32);
    px(c, 78, 58, chestnut[4], 2, 31);
    px(c, 75, 56, darkwood[0], 9, 4);
    px(c, 76, 57, chestnut[5], 7, 1);
  }
}

/** Capitel vegetal del Aula: hojas de acanto enlazadas y dos volutas de piedra. */
function vegetalCapital(c: Canvas, mx: number, my: number) {
  // Ábaco y collarino.
  px(c, mx - 12, my - 14, '#cdbb9f', 25, 3);
  px(c, mx - 11, my - 15, '#e0d0b2', 22, 1);
  px(c, mx - 12, my - 11, '#6f625d', 25, 2);
  px(c, mx - 9, my - 9, '#b7a58e', 19, 2);
  // Cuerpo del capitel con hojas.
  for (let y = -8; y <= 4; y++) {
    const w = 11 - Math.max(0, y) * 0.4;
    for (let x = -w; x <= w; x++) {
      let col = y < -4 ? '#c9b79c' : y < 0 ? '#9b8b78' : '#6f655f';
      const blade = ((x + 100) % 6) - 3;
      if (y > -8 && y < 3 && Math.abs(blade) < 1 + (y + 8) * 0.06) col = '#a9b08a';
      if (y > -5 && y < 2 && (Math.abs(x) === 7 || Math.abs(x) === 8)) col = '#8b9b76';
      if (y === 1 && (Math.abs(x) === 3 || Math.abs(x) === 8)) col = '#c2b391';
      px(c, mx + x, my + y, col);
    }
  }
  // Volutas en los dos extremos.
  for (const sx of [-1, 1]) {
    const vx = mx + sx * 10, vy = my - 5;
    for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) {
      const d = Math.hypot(x, y);
      if (d <= 3.2) px(c, vx + x, vy + y, d > 2 ? '#5e544f' : d > 1 ? '#b7a58e' : '#71665f');
    }
  }
  // Fuste corto de piedra hasta la base.
  px(c, mx - 6, my + 5, '#8d8175', 13, 8);
  px(c, mx - 5, my + 5, '#b4a38c', 4, 7);
  px(c, mx + 2, my + 5, '#6f655f', 4, 7);
  px(c, mx - 8, my + 12, '#d0bea2', 17, 2);
  px(c, mx - 9, my + 14, '#423942', 19, 2);
}

/** Medallón solar tallado en madera o piedra: un sol geométrico sin metal noble. */
function sunPost(c: Canvas, mx: number, my: number, r: number) {
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
    const d = Math.hypot(x, y);
    if (d > r - 0.4) continue;
    let color = d > r * 0.82 ? darkwood[0] : d > r * 0.62 ? chestnut[5] : chestnut[3];
    if (d <= r * 0.62) {
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        if (Math.abs(x * Math.sin(a) - y * Math.cos(a)) < 0.7 && d > r * 0.22) color = chestnut[5];
      }
      if (d < r * 0.14) color = chestnut[6];
    }
    px(c, mx + x, my + y, color);
  }
}

/**
 * Mesa de las horas: una sola pieza de piedra fría de dos losas (8,9)–(9,9),
 * con el anillo de las doce horas grabado en la cara superior. 200 × 128;
 * ancla en (100, 84) y se coloca desplazada al centro del par.
 */
export function hoursTable(c: Canvas) {
  const ox = 100, oy = 84;
  const stone = ['#171821', '#292b38', '#3d4050', '#535669', '#6a6d80', '#858798', '#a1a1ab', '#bcbab9'];
  disc(c, ox, oy + 2, 54, 12, 'rgba(13,12,20,.45)');
  // Pila central de piedra con basa y collarino.
  px(c, ox - 13, oy - 8, stone[1], 26, 26);
  px(c, ox - 11, oy - 8, stone[3], 5, 25);
  px(c, ox + 4, oy - 8, stone[2], 5, 25);
  px(c, ox - 1, oy - 8, stone[0], 2, 25);
  px(c, ox - 15, oy - 9, stone[5], 30, 2);
  px(c, ox - 15, oy - 7, stone[2], 30, 2);
  // Basa escalonada de dos cuerpos.
  for (let y = oy + 12; y <= oy + 20; y++) {
    const half = y < oy + 16 ? 26 : 34;
    for (let x = ox - half; x <= ox + half; x++) {
      let color = y === oy + 20 ? stone[0] : y === oy + 12 ? stone[5] : x < ox - half + 5 ? stone[3] : x > ox + half - 5 ? stone[1] : stone[2];
      if (y > oy + 16 && (x - ox) % 9 === 0) color = stone[1];
      px(c, x, y, color);
    }
  }
  // Losa superior: rombo de 96 × 48, espesor 7 y canto biselado.
  const topCy = oy - 26;
  for (let y = topCy - 24; y <= topCy + 24; y++) {
    for (let x = ox - 50; x <= ox + 50; x++) {
      const d = Math.abs(x + 0.5 - ox) / 48 + Math.abs(y + 0.5 - topCy) / 24;
      if (d > 1) continue;
      let color = stone[3];
      if (d > 0.94) color = stone[1];
      else if (d > 0.88) color = stone[5];
      else {
        const grain = materials.field(x * 0.17, y * 0.4, 0.5);
        color = grain > 0.6 ? stone[4] : grain > 0.34 ? stone[3] : stone[2];
        // La luz fría cae sobre la mitad norte de la losa.
        if (y < topCy - 3 && d < 0.8 && grain > 0.45) color = stone[5];
      }
      px(c, x, y, color);
    }
  }
  for (let x = ox - 50; x <= ox + 50; x++) {
    const h = Math.round(24 - Math.abs(x + 0.5 - ox) * 24 / 48);
    px(c, x, topCy + h, stone[1], 1, 3);
    px(c, x, topCy + h + 1, stone[2]);
    px(c, x, topCy + h + 3, stone[0], 1, 3);
    px(c, x, topCy + h + 4, stone[1]);
  }
  // Anillo de las horas: doce muescas y un botón central. Sin letras ni cifras.
  for (let a = 0; a < 360; a += 2) {
    const rad = (a * Math.PI) / 180;
    for (const rr of [0.58, 0.72]) {
      const x = ox + Math.cos(rad) * 36 * rr;
      const y = topCy + Math.sin(rad) * 17 * rr;
      px(c, x, y, rr < 0.6 ? stone[1] : stone[6]);
    }
  }
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI * 2) / 12 - Math.PI / 2;
    const r0 = i % 3 === 0 ? 0.34 : 0.44, r1 = 0.66;
    line(c, ox + Math.cos(a) * 36 * r0, topCy + Math.sin(a) * 17 * r0,
      ox + Math.cos(a) * 36 * r1, topCy + Math.sin(a) * 17 * r1, i % 3 === 0 ? stone[6] : stone[2], 1);
    px(c, ox + Math.cos(a) * 36 * r1, topCy + Math.sin(a) * 17 * r1, stone[7]);
  }
  disc(c, ox, topCy, 5.2, 2.8, stone[1]);
  disc(c, ox, topCy - 0.4, 3.8, 1.9, stone[5]);
  // Desconchones y polvo sobre el canto: uso diario, sin brillo.
  for (let i = 0; i < 9; i++) {
    const a = (i * 2.399) % 6.283;
    px(c, ox + Math.cos(a) * 45, topCy + Math.sin(a) * 21, stone[1]);
    px(c, ox + Math.cos(a) * 43, topCy + Math.sin(a) * 20, stone[6]);
  }
  // Un cirio apagado y un pequeño badil de hierro junto al borde oeste.
  px(c, ox - 33, topCy - 7, '#2c2329', 2, 8);
  px(c, ox - 32, topCy - 10, '#d7c79f', 2, 4);
  px(c, ox - 32, topCy - 11, '#6e7570', 2, 1);
  line(c, ox + 30, topCy + 8, ox + 38, topCy + 4, iron[2], 2);
  px(c, ox + 37, topCy + 2, iron[4], 3, 2);
}

/** Estante sur: mueble ordinario bajo el muro meridional, sin latón ni destello. */
export function southShelf(c: Canvas) {
  archiveShelf(c, 5, 16, false);
  // Una capa de penumbra: el mismo mueble, apagado por la luz rasante.
  c.save();
  c.globalCompositeOperation = 'source-atop';
  c.fillStyle = 'rgba(12,14,26,.34)';
  c.fillRect(0, 0, 72, 92);
  c.restore();
  // Junta de pie apenas insinuada, sin contraste ni signo de mecanismo.
  c.save();
  c.globalCompositeOperation = 'source-atop';
  c.fillStyle = 'rgba(20,15,20,.4)';
  c.fillRect(10, 74, 52, 1);
  c.restore();
}

/**
 * Techo de cerchas de castaño del Observatorio, dibujado en perspectiva
 * isométrica sobre el salón (gx 1–17, gy 1–9) a 54 px sobre el suelo.
 * 900 × 424. Se coloca en (mundo) (-320, -30) con origen 0,0.
 */
export function observatoryRoof(c: Canvas) {
  const H = 54;
  const local = (gx: number, gy: number, lift = 0) => ({
    x: (gx - gy) * 32 + 320,
    y: (gx + gy) * 16 - H + 30 - lift,
  });
  const beam = (x0: number, y0: number, x1: number, y1: number, thick: number) => {
    const steps = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      for (let k = 0; k < thick; k++) {
        px(c, x, y + k, k === 0 ? chestnut[6] : k === 1 ? chestnut[5] : k < thick - 2 ? chestnut[3] : darkwood[1]);
      }
    }
  };
  // Pares de correas longitudinales.
  for (const gx of [2.4, 5.8, 9.4, 13.0, 16.2]) {
    const a = local(gx, 1.15), b = local(gx, 9.2);
    for (let i = 0; i <= 400; i++) {
      const t = i / 400;
      const x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t;
      const grain = materials.field(x * 0.07, y * 0.07, 0.45);
      px(c, x, y, grain > 0.6 ? chestnut[4] : chestnut[3]);
      px(c, x, y + 1, chestnut[2]);
      px(c, x, y + 3, darkwood[1]);
      if (grain > 0.82) px(c, x, y + 2, darkwood[3]);
    }
  }
  // Tres cerchas mayores: tirante, pendolón, collar y pares inclinados.
  for (const gy of [3.4, 6.0, 8.6]) {
    const left = local(1.0, gy), right = local(17.0, gy), mid = local(9.0, gy);
    beam(left.x, left.y, right.x, right.y, 8);
    // Zapata y cartelas en los apoyos.
    for (const end of [left, right]) {
      px(c, end.x - 5, end.y - 2, darkwood[0], 11, 11);
      px(c, end.x - 4, end.y - 1, chestnut[4], 9, 2);
    }
    // Pendolón hasta la cumbrera y collar.
    const ridgeY = mid.y - 44;
    beam(mid.x, mid.y, mid.x, ridgeY, 7);
    beam(mid.x - 33, mid.y - 27, mid.x + 33, mid.y - 27, 5);
    // Pares de la cubierta y tornapuntas.
    beam(mid.x, ridgeY, left.x + 22, left.y - 6, 5);
    beam(mid.x, ridgeY, right.x - 22, right.y - 6, 5);
    beam(mid.x - 22, mid.y - 5, mid.x - 48, mid.y - 27, 3);
    beam(mid.x + 22, mid.y - 5, mid.x + 48, mid.y - 27, 3);
    px(c, mid.x - 4, ridgeY - 3, darkwood[0], 9, 6);
    px(c, mid.x - 3, ridgeY - 2, chestnut[5], 7, 2);
    // Clavos y un pequeño refuerzo de hierro en la testa del tirante.
    px(c, left.x - 2, left.y + 2, iron[2], 2, 2);
    px(c, right.x - 2, right.y + 2, iron[2], 2, 2);
  }
}

/** Óculo cenital: anillo de piedra, cielo frío y haz que desciende a la mesa. */
export function oculus(c: Canvas, night: boolean) {
  const cx = 80, cy = 62;
  // Haz de luz: un cono muy tenue bajo el anillo.
  for (let y = cy + 20; y < 126; y++) {
    const t = (y - cy - 20) / 44;
    const half = 38 - t * 16;
    for (let x = Math.round(cx - half); x <= cx + half; x++) {
      const edge = 1 - Math.abs(x + 0.5 - cx) / half;
      const a = (night ? 0.15 : 0.2) * edge * (1 - t * 0.75);
      c.fillStyle = night ? `rgba(160,190,255,${a.toFixed(3)})` : `rgba(214,235,248,${a.toFixed(3)})`;
      c.fillRect(x, y, 1, 1);
    }
  }
  // Anillo exterior de sillería y moldura interior.
  disc(c, cx + 2, cy + 3, 62, 32, 'rgba(14,14,24,.5)');
  disc(c, cx, cy, 62, 32, '#23242e');
  disc(c, cx, cy, 60, 30.5, night ? '#41465b' : '#6d6f7e');
  disc(c, cx, cy, 57, 28.5, '#3a3c4b');
  disc(c, cx, cy, 50, 25, '#191a24');
  disc(c, cx, cy, 47, 23.5, night ? '#1a2742' : '#9fc3d9');
  // Cielo a través del ojo: degradado frío y una nube muy leve de día.
  for (let y = cy - 23; y <= cy + 23; y++) {
    for (let x = cx - 47; x <= cx + 47; x++) {
      const nx = (x + 0.5 - cx) / 47, ny = (y + 0.5 - cy) / 23;
      if (nx * nx + ny * ny > 1) continue;
      let a = 0.32 + 0.36 * (ny + 1);
      let col = night ? [26 + a * 22, 40 + a * 34, 72 + a * 50] : [148 + a * 32, 188 + a * 28, 214 + a * 22];
      if (!night) {
        const cloud = materials.field(x * 0.12, y * 0.22 + 3, 0.4);
        if (cloud > 0.62) col = [col[0] + 19, col[1] + 16, col[2] + 12];
      } else if (Math.abs(x - cx + 13) + Math.abs(y - cy + 5) < 3) {
        col = [214, 224, 245];
      }
      px(c, x, y, `rgb(${Math.round(col[0])},${Math.round(col[1])},${Math.round(col[2])})`);
    }
  }
  // Dovelas del anillo y cuatro nervios que convergen en clave.
  for (let i = 0; i < 24; i++) {
    const a = (i * Math.PI * 2) / 24;
    for (let r = 51; r <= 58; r++) {
      px(c, cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.51, i % 2 === 0 ? '#565a6a' : '#3a3c4b');
    }
  }
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    for (let r = 47; r < 55; r++) {
      px(c, cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.51, '#2a2c38');
    }
  }
  // Un anillo de hierro bajo la clave, sin ornamento.
  disc(c, cx, cy, 4, 2, '#1d1e28');
  disc(c, cx, cy, 2.4, 1.2, night ? '#6a7b9e' : '#d9e5e6');
}

/** Cercha ligera de la Galería de enlace, sobre el tramo cubierto. */
export function galleryTruss(c: Canvas) {
  // 148 × 112; ancla en (0,0) = punto de pantalla del muro oeste a altura de arranque.
  for (let i = 0; i <= 136; i++) {
    const t = i / 136;
    const x = 6 + i, y = 8 + t * 66;
    px(c, x, y, chestnut[5]);
    px(c, x, y + 1, chestnut[3]);
    px(c, x, y + 4, darkwood[1]);
    px(c, x, y + 5, darkwood[0]);
    if (materials.field(x * 0.11, y * 0.2, 0.4) > 0.62) px(c, x, y + 2, chestnut[4]);
    if (i === 10 || i === 30 || i === 106 || i === 126) {
      px(c, x, y - 1, iron[2], 2, 2);
      px(c, x, y + 2, iron[1], 2, 1);
    }
  }
  // Pendolón y tornapuntas cortos.
  const mx = 74, my = 41;
  for (let k = 0; k < 20; k++) {
    px(c, mx, my - k, chestnut[4]);
    px(c, mx + 1, my - k, chestnut[3]);
    px(c, mx + 2, my - k, darkwood[1]);
  }
  for (let k = 0; k < 26; k++) {
    px(c, mx - k, my - 1 - k * 0.5, chestnut[3]);
    px(c, mx + k, my - 1 - k * 0.5, chestnut[3]);
  }
  px(c, mx - 4, my - 22, darkwood[0], 10, 4);
  px(c, mx - 3, my - 22, chestnut[5], 8, 1);
}

// ---------------------------------------------------------------------------
// A.6.6 · Cámara de Seshat. Piedra fría, humedad sólo en el zócalo y hierro
// oscuro. Las piezas son originales y se dibujan por capas; ningún motivo
// representa la Paleta, una cifra, una inscripción o una pista.
// ---------------------------------------------------------------------------

const cryptStone = ['#11161b', '#1c252c', '#2a353c', '#3a474c', '#4b5a5d', '#617073', '#7c8986', '#9ba59f'];
const cryptIron = ['#0c1015', '#171d23', '#252d33', '#384148', '#515b60', '#6a7374'];

function cryptDiamond(c: Canvas, cx: number, cy: number, hw: number, hh: number,
  color: (x: number, y: number, d: number) => string) {
  for (let y = Math.floor(cy - hh); y <= Math.ceil(cy + hh); y++) {
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const d = Math.abs(x + 0.5 - cx) / hw + Math.abs(y + 0.5 - cy) / hh;
      if (d <= 1) px(c, x, y, color(x, y, d));
    }
  }
}

function cryptPrism(c: Canvas, cx: number, topY: number, hw: number, hh: number, thickness: number,
  top: (x: number, y: number, d: number) => string, left: string, right: string, edge: string) {
  // Caras verticales: se apilan de abajo arriba para que la losa superior
  // tape las aristas interiores y el bloque tenga un apoyo continuo.
  for (let k = thickness; k >= 1; k--) {
    for (let y = Math.floor(topY + k - hh); y <= Math.ceil(topY + k + hh); y++) {
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const d = Math.abs(x + 0.5 - cx) / hw + Math.abs(y + 0.5 - topY - k) / hh;
        if (d > 1) continue;
        let color = x < cx - 2 ? left : right;
        if (d > 0.91 || k === thickness) color = edge;
        else if (k % 4 === 1 && Math.abs(x + 0.5 - cx) < hw && hash(x * 5 + k, Math.round(y) * 7) > 0.78) color = edge;
        px(c, x, y, color);
      }
    }
  }
  cryptDiamond(c, cx, topY, hw, hh, top);
  // Canto superior: un filo claro y otro oscuro para separar la losa del aire.
  for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
    const d = Math.abs(x + 0.5 - cx) / hw;
    if (d > 1) continue;
    const edgeY = Math.round(topY + hh * (1 - d));
    px(c, x, edgeY, edge);
    px(c, x, edgeY - 1, 'rgba(225,233,222,.24)');
  }
}

/**
 * Bóveda baja de la Cámara: cuatro plementos contenidos bajo nervios de
 * piedra que convergen en un boss central. 900 × 520; se coloca en el mundo
 * en (-450, -10) como capa de fondo, igual que las cerchas del Observatorio.
 */
export function cryptVault(c: Canvas) {
  const ox = 450, oy = 10;
  const pt = (gx: number, gy: number, lift: number) => ({
    x: ox + (gx - gy) * 32,
    y: oy + (gx + gy) * 16 - lift,
  });
  const A = { gx: 4.5, gy: 2.5, lift: 68 };
  const B = { gx: 11.5, gy: 2.5, lift: 68 };
  const C = { gx: 4.5, gy: 9.5, lift: 68 };
  const D = { gx: 11.5, gy: 9.5, lift: 68 };
  const boss = { gx: 8, gy: 6, lift: 82 };

  // Plementos: masas muy tenues de piedra, nunca un techo opaco. Dejan leer
  // el pavimento y dan la sensación de estar bajo una bóveda baja.
  const web = (points: Array<{ gx: number; gy: number }>, alpha: number) => {
    c.save();
    c.globalAlpha = alpha;
    c.fillStyle = '#1b252c';
    c.beginPath();
    points.forEach((p, i) => {
      const q = pt(p.gx, p.gy, 70);
      if (!i) c.moveTo(q.x, q.y); else c.lineTo(q.x, q.y);
    });
    c.closePath();
    c.fill();
    c.restore();
  };
  web([{ gx: 1, gy: 1 }, { gx: 14, gy: 1 }, { gx: 14, gy: 14 }, { gx: 1, gy: 14 }], 0.16);
  web([A, boss, B], 0.055);
  web([A, C, boss], 0.045);
  web([B, boss, D], 0.045);
  web([C, D, boss], 0.06);

  // Arcos formeros del perímetro interior: marco oscuro que hace bajar la
  // altura percibida sin ocultar el suelo.
  const straight = (a: { gx: number; gy: number }, b: { gx: number; gy: number }) => {
    const p = pt(a.gx, a.gy, 66), q = pt(b.gx, b.gy, 66);
    const steps = Math.ceil(Math.max(Math.abs(q.x - p.x), Math.abs(q.y - p.y)));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, x = Math.round(p.x + (q.x - p.x) * t), y = Math.round(p.y + (q.y - p.y) * t);
      for (let k = 0; k < 7; k++) px(c, x, y + k, k === 0 ? '#27333b' : k < 3 ? '#1a242b' : k === 6 ? '#11171d' : 'rgba(13,18,23,.82)');
      if (i % 26 === 0) px(c, x, y + 1, '#48565b', 2, 2);
    }
  };
  straight({ gx: 1, gy: 1 }, { gx: 14, gy: 1 });
  straight({ gx: 14, gy: 1 }, { gx: 14, gy: 14 });
  straight({ gx: 14, gy: 14 }, { gx: 1, gy: 14 });
  straight({ gx: 1, gy: 14 }, { gx: 1, gy: 1 });

  const rib = (a: { gx: number; gy: number; lift: number }, b: { gx: number; gy: number; lift: number },
    bulge: number, width = 6, joints = true) => {
    const p0 = pt(a.gx, a.gy, a.lift);
    const p2 = pt(b.gx, b.gy, b.lift);
    const p1 = pt((a.gx + b.gx) / 2, (a.gy + b.gy) / 2, (a.lift + b.lift) / 2 + bulge);
    const steps = Math.max(18, Math.ceil(Math.hypot(p2.x - p0.x, p2.y - p0.y) * 1.8));
    const colors = ['#58696c', '#43555c', '#33464e', '#273740', '#1b2831', '#10181f', '#0b1118'];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, s = 1 - t;
      const x = s * s * p0.x + 2 * s * t * p1.x + t * t * p2.x;
      const y = s * s * p0.y + 2 * s * t * p1.y + t * t * p2.y;
      for (let k = 0; k < width; k++) {
        const chip = i % 13 < 4 && k === 0 ? colors[0] : colors[Math.min(colors.length - 1, k)];
        px(c, Math.round(x), Math.round(y) + k, chip);
      }
      // Juntas cortadas en la piedra: pequeñas muescas transversales.
      if (joints && i > 5 && i < steps - 5 && i % 11 === 0) {
        const grain = materials.field(x * 0.21, y * 0.27, 0.4);
        px(c, Math.round(x), Math.round(y) + 1, '#162129', 1, Math.max(2, width - 2));
        if (grain > 0.64) px(c, Math.round(x) + 1, Math.round(y) + 1, '#708082');
      }
    }
    // Arranque: ménsula de piedra donde el nervio entra en el soporte.
    for (const q of [p0, p2]) {
      cryptDiamond(c, Math.round(q.x), Math.round(q.y) + 3, 8, 4, (_x, _y, d) => d > 0.74 ? '#18222a' : '#637477');
      px(c, Math.round(q.x) - 3, Math.round(q.y) - 1, '#77878a', 6, 1);
    }
    return { p0, p1, p2 };
  };

  // Arcos que apean en los cuatro soportes y nervios diagonales a la clave.
  rib(A, B, 27, 8);
  rib(A, C, 27, 8);
  rib(C, D, 27, 8);
  rib(B, D, 27, 8);
  rib(A, boss, 11, 7);
  rib(B, boss, 11, 7);
  rib(C, boss, 11, 7);
  rib(D, boss, 11, 7);
  // Nervios cortos hasta los muros del norte y del oeste, y el eje bajo que
  // recorre el tramo meridional hasta el muro del fondo.
  rib(A, { gx: 1, gy: 2.5, lift: 65 }, 12, 5);
  rib(B, { gx: 14, gy: 2.5, lift: 65 }, 12, 5);
  rib(A, { gx: 4.5, gy: 1, lift: 64 }, 10, 5);
  rib(B, { gx: 11.5, gy: 1, lift: 64 }, 10, 5);
  rib(C, { gx: 1, gy: 9.5, lift: 65 }, 12, 5);
  rib(D, { gx: 14, gy: 9.5, lift: 65 }, 12, 5);
  rib(boss, { gx: 8, gy: 14.4, lift: 49 }, 19, 6);

  // Clave central: anillo de piedra, sin letra, cifra ni signo.
  const q = pt(boss.gx, boss.gy, boss.lift);
  disc(c, q.x + 1, q.y + 3, 15, 9, 'rgba(9,13,18,.55)');
  disc(c, q.x, q.y, 14, 8, '#1a232b');
  disc(c, q.x, q.y - 1, 12, 6.5, '#627376');
  disc(c, q.x, q.y - 1, 8.5, 4.3, '#34434a');
  disc(c, q.x, q.y - 1, 5.5, 2.8, '#84918d');
  disc(c, q.x, q.y - 1, 2.7, 1.3, '#4d5c61');
}

/** Soporte bajo con basa, fuste y capitel moldurado; apoyo en (40, 102). */
export function cryptPier(c: Canvas, variant = 0) {
  const cx = 40;
  disc(c, cx + 1, 101, 29, 9, 'rgba(7,11,16,.55)');
  // Basa escalonada y zócalo con una vedija de humedad.
  cryptPrism(c, cx, 94, 29, 14, 7,
    (x, _y, d) => d > 0.88 ? cryptStone[1] : hash(Math.round(x) + variant * 7, 94) > 0.6 ? cryptStone[3] : cryptStone[2],
    cryptStone[2], cryptStone[1], cryptStone[0]);
  cryptPrism(c, cx, 90, 24, 12, 5,
    (x, _y, d) => d > 0.83 ? cryptStone[5] : hash(Math.round(x) + variant * 5, 90) > 0.55 ? cryptStone[5] : cryptStone[4],
    cryptStone[3], cryptStone[1], cryptStone[0]);
  for (const x of [-20, -16, 13, 18]) px(c, cx + x, 93, variant % 2 ? '#28443e' : '#243b39', 3, 2);

  // Fuste octogonal de sillería fría.
  for (let y = 46; y < 86; y++) {
    for (let x = -10; x <= 10; x++) {
      const edge = Math.abs(x) === 10 || y === 46 || y === 85;
      let color = x < -3 ? cryptStone[5] : x < 3 ? cryptStone[4] : cryptStone[2];
      if (x === 10) color = cryptStone[0];
      if (x === -9) color = cryptStone[6];
      if ((y - 46) % 11 === 0) color = cryptStone[1];
      else if ((y - 46) % 11 === 1 && x < 7) color = cryptStone[5];
      else if (!edge && materials.field((cx + x) * 0.24 + variant, y * 0.27, 0.45) > 0.61) color = shade(color);
      px(c, cx + x, y, color);
    }
  }
  // Collarino y capitel bajo: dos bandas, hojas muy simples y ábaco plano.
  px(c, cx - 12, 45, cryptStone[0], 25, 3);
  px(c, cx - 11, 44, cryptStone[6], 23, 2);
  px(c, cx - 13, 42, cryptStone[1], 27, 3);
  px(c, cx - 12, 41, cryptStone[5], 25, 1);
  cryptPrism(c, cx, 37, 24, 12, 6,
    (x, _y, d) => d > 0.86 ? cryptStone[6] : hash(Math.round(x) + variant * 3, 37) > 0.56 ? cryptStone[5] : cryptStone[4],
    cryptStone[4], cryptStone[2], cryptStone[1]);
  // Pequeñas incisiones geométricas de cantero, nunca un símbolo.
  for (const dx of [-15, 15]) {
    px(c, cx + dx, 38, cryptStone[2], 2, 3);
    px(c, cx + dx + (dx > 0 ? -1 : 1), 39, cryptStone[6], 1, 2);
  }
  // Ábaco: la pieza que recibe el nervio de la bóveda.
  cryptPrism(c, cx, 33, 27, 13, 4,
    (x, _y, d) => d > 0.88 ? cryptStone[1] : (x + cx) % 9 === 0 ? cryptStone[5] : cryptStone[6],
    cryptStone[5], cryptStone[3], cryptStone[1]);
  px(c, cx - 15, 28, 'rgba(176,191,181,.42)', 12, 1);
  px(c, cx + 8, 31, 'rgba(12,18,24,.6)', 18, 2);
}

/**
 * Plinto central vacío de dos por dos losas (7–8, 5–6). 188 × 150; el ancla
 * de apoyo es (94, 112). La losa superior queda limpia, sólo con polvo y un
 * desconchón: no contiene objeto, señal ni inscripción.
 */
export function cryptDais(c: Canvas) {
  const cx = 94;
  disc(c, cx + 2, 112, 64, 17, 'rgba(6,10,15,.58)');
  // Tres gradas bajas.
  cryptPrism(c, cx, 102, 61, 30, 8,
    (x, y, d) => {
      if (d > 0.93) return cryptStone[1];
      if (d > 0.85) return cryptStone[5];
      return materials.field(x * 0.15 + 3, y * 0.31, 0.45) > 0.58 ? cryptStone[4] : cryptStone[3];
    }, cryptStone[3], cryptStone[1], cryptStone[0]);
  // Humedad del zócalo en las dos gradas bajas.
  for (let i = 0; i < 46; i++) {
    const x = cx - 52 + Math.floor(hash(i, 66) * 104);
    const y = 105 + Math.floor(hash(i, 99) * 10);
    if (Math.abs(x - cx) / 58 + Math.abs(y - 107) / 28 < 0.93) px(c, x, y, i % 3 ? 'rgba(32,62,55,.55)' : 'rgba(12,25,27,.65)');
  }
  cryptPrism(c, cx, 92, 54, 27, 6,
    (x, y, d) => d > 0.93 ? cryptStone[1] : d > 0.86 ? cryptStone[6] : materials.field(x * 0.18, y * 0.26, 0.4) > 0.6 ? cryptStone[5] : cryptStone[4],
    cryptStone[4], cryptStone[2], cryptStone[0]);
  cryptPrism(c, cx, 83, 46, 23, 5,
    (x, y, d) => d > 0.92 ? cryptStone[1] : d > 0.82 ? cryptStone[6] : materials.field(x * 0.13 + 7, y * 0.29, 0.4) > 0.61 ? cryptStone[5] : cryptStone[4],
    cryptStone[5], cryptStone[3], cryptStone[1]);
  // Cuerpo elevado. Deja un plano de apoyo amplio y legible bajo la losa.
  cryptPrism(c, cx, 79, 34, 17, 15,
    (x, y, d) => d > 0.9 ? cryptStone[1] : materials.field(x * 0.16 + 4, y * 0.35, 0.4) > 0.58 ? cryptStone[5] : cryptStone[4],
    cryptStone[4], cryptStone[2], cryptStone[0]);
  for (let y = 65; y < 77; y++) {
    if (y % 6 === 0) px(c, cx - 33, y, cryptStone[1], 66, 1);
    else if (y % 6 === 1) px(c, cx - 31, y, cryptStone[5], 50, 1);
    if (y % 6 > 1 && (y * 7 + 3) % 13 === 0) px(c, cx + 16, y, cryptStone[1], 2, 2);
  }
  // Losa superior: rombo limpio, borde biselado y polvo acumulado en el centro.
  cryptPrism(c, cx, 62, 40, 20, 5,
    (x, y, d) => {
      if (d > 0.96) return cryptStone[1];
      if (d > 0.91) return cryptStone[6];
      const dust = materials.field(x * 0.2 + 17, y * 0.43 + 8, 0.5);
      if (dust > 0.65) return cryptStone[5];
      return materials.field(x * 0.09, y * 0.33, 0.45) > 0.5 ? cryptStone[5] : cryptStone[4];
    }, cryptStone[5], cryptStone[3], cryptStone[1]);
  // Un desconchón y dos juntas: uso antiguo, sin dibujo ni mensaje.
  px(c, cx - 13, 58, cryptStone[2], 5, 1);
  px(c, cx - 11, 59, cryptStone[1], 3, 1);
  px(c, cx + 14, 64, cryptStone[2], 4, 1);
  px(c, cx + 16, 65, cryptStone[1], 2, 1);
  for (let x = cx - 15; x <= cx + 15; x++) {
    if ((x + 40) % 17 < 9) px(c, x, 63 + Math.round(Math.abs(x - cx) * 0.16), 'rgba(17,24,30,.25)');
  }
  // Una sola capa de polvo, sin mecha, vela, tela ni objeto sobre el plinto.
  for (let i = 0; i < 18; i++) {
    const x = cx - 22 + Math.floor(hash(i, 41) * 44);
    const y = 58 + Math.floor(hash(i, 73) * 8);
    px(c, x, y, 'rgba(164,178,168,.28)');
  }
}

/**
 * Arco bajo de piedra del hueco de la escalera, en (3,10). 68 × 116, apoyo
 * en (34, 102). Las dovelas alternan luz y sombra, sin clave figurada.
 */
export function cryptLowArch(c: Canvas) {
  disc(c, 34, 104, 29, 7, 'rgba(7,11,16,.42)');
  // Jambas de sillería.
  for (const side of [-1, 1]) {
    for (let y = 40; y <= 102; y++) {
      for (let u = 0; u < 11; u++) {
        const x = 34 + side * (22 + u) - (side > 0 ? 0 : 0);
        if (x < 2 || x > 65) continue;
        let color = side < 0 ? cryptStone[5] : cryptStone[4];
        if (u === 0) color = side < 0 ? cryptStone[6] : cryptStone[5];
        if (u === 10) color = side < 0 ? cryptStone[3] : cryptStone[1];
        if ((y - 40) % 13 === 0) color = cryptStone[1];
        else if ((y - 40) % 13 === 1) color = side < 0 ? cryptStone[6] : cryptStone[5];
        else if (hash(x, y) > 0.83) color = side < 0 ? cryptStone[4] : cryptStone[2];
        if (y > 91 && hash(x + 9, y * 3) > 0.45) color = side < 0 ? '#29413e' : '#1d302f';
        px(c, x, y, color);
      }
    }
    // Basa y imposta.
    px(c, 34 + side * 27 - 4, 101, cryptStone[0], 9, 4);
    px(c, 34 + side * 27 - 3, 100, cryptStone[5], 7, 2);
    px(c, 34 + side * 27 - 3, 40, cryptStone[1], 7, 2);
    px(c, 34 + side * 27 - 2, 39, cryptStone[5], 5, 1);
  }
  // Arco rebajado de dovelas: clave plana y dos roscas.
  for (let x = 11; x <= 56; x++) {
    const u = Math.abs(x - 33.5) / 23;
    const top = Math.round(33 + u * u * 9);
    for (let y = top; y < top + 11; y++) {
      let color = y === top ? cryptStone[6] : y === top + 1 ? cryptStone[5] : y === top + 10 ? cryptStone[0] : cryptStone[4];
      if (y > top + 1 && y < top + 10) {
        color = (x - 11) % 8 < 3 ? cryptStone[5] : cryptStone[3];
        if (Math.abs(x - 33.5) < 4) color = cryptStone[5];
      }
      px(c, x, y, color);
    }
  }
  px(c, 31, 30, cryptStone[1], 6, 3);
  px(c, 32, 29, cryptStone[6], 4, 1);
  // Sombra de paso en el umbral; no añade hueco ni puerta.
  px(c, 24, 103, 'rgba(7,11,16,.35)', 20, 3);
}

/**
 * Tramo interior de peldaños de piedra que sube hacia el este, hasta la
 * cancela de la pared x5. 168 × 150; apoyo en (84, 120). El peldaño más bajo
 * nace junto a la llegada (3.5 · 13.5) y no tapa el arco de salida.
 */
export function cryptStairs(c: Canvas) {
  disc(c, 88, 118, 55, 15, 'rgba(6,10,15,.5)');
  for (let i = 0; i < 7; i++) {
    const cx = 42 + i * 15;
    const cy = 109 - i * 9;
    // Contrahuella y sombra del peldaño.
    cryptPrism(c, cx, cy, 26, 16, 8,
      (x, y, d) => {
        if (d > 0.9) return cryptStone[1];
        const n = materials.field(x * 0.2 + i, y * 0.32, 0.45);
        return n > 0.62 ? cryptStone[6] : i % 2 ? cryptStone[5] : cryptStone[4];
      }, cryptStone[4], cryptStone[2], cryptStone[0]);
    // Canto gastado por el paso, más claro en la mitad central.
    for (let u = -20; u <= 20; u++) {
      if ((u + 30) % 7 === 0) continue;
      px(c, cx + u, cy + Math.round(16 - Math.abs(u) * 16 / 26) - 1, 'rgba(165,179,174,.30)');
    }
    if (i === 0) px(c, cx - 12, cy + 1, 'rgba(39,72,63,.5)', 8, 2);
  }
  // Losa baja de llegada, continua con el pavimento procedural.
  cryptDiamond(c, 20, 118, 22, 12, (_x, _y, d) => d > 0.91 ? cryptStone[1] : (d > 0.85 ? cryptStone[4] : cryptStone[3]));
}

/**
 * Cancela de hierro cerrada al fondo del tramo. 72 × 116; el ancla de apoyo
 * es (36, 108). Es arte inerte y no tiene interacción ni colisión propias.
 */
export function cryptGate(c: Canvas, open = false) {
  // Arco de piedra que cobija la reja.
  for (let y = 14; y <= 108; y++) {
    const inset = y < 36 ? Math.round((36 - y) * 0.82) : 0;
    for (let x = 6 + inset; x <= 65 - inset; x++) {
      if (x >= 17 && x <= 54 && y >= 36) continue;
      if (y > 34 && y < 39 && x > 13 && x < 58) continue;
      let col = cryptStone[3];
      if (y < 36) col = (x + y) % 7 < 3 ? cryptStone[5] : cryptStone[4];
      else if (x < 17) col = x < 10 ? cryptStone[5] : cryptStone[3];
      else col = x > 57 ? cryptStone[2] : cryptStone[4];
      if ((y - 36) % 14 === 0) col = cryptStone[1];
      px(c, x, y, col);
    }
  }
  // Fondo de la caja. Cerrada es un pozo negro; abierta deja ver el umbral frío.
  for (let y = 37; y < 108; y++) {
    for (let x = 17; x <= 54; x++) {
      const archTop = 36 + Math.round(Math.pow(Math.abs(x - 35.5) / 18.5, 2) * 14);
      if (y < archTop) continue;
      if (open) {
        const band = Math.floor((y - 37) / 16);
        px(c, x, y, band === 0 ? '#0c1319' : band === 1 ? '#111b22' : band === 2 ? '#17242a' : '#1d2c31');
        if (y > 96 && (x + y) % 9 < 4) px(c, x, y, '#25353a');
      } else {
        px(c, x, y, y < 54 ? '#080c11' : y < 78 ? '#0d1319' : '#121a20');
      }
    }
  }
  if (open) {
    // Hoja recogida contra la jamba izquierda: sólo quedan sus barrotes y
    // travesaños vistos de canto, sin cerrar el paso.
    for (const bx of [19, 23, 27]) {
      px(c, bx, 50, cryptIron[2], 2, 58);
      px(c, bx, 50, cryptIron[4], 1, 58);
      for (const y of [64, 82, 100]) px(c, bx - 1, y, cryptIron[1], 4, 3);
    }
    for (const y of [60, 84, 102]) {
      px(c, 18, y, cryptIron[1], 11, 3);
      px(c, 18, y, cryptIron[3], 11, 1);
    }
    for (const y of [58, 82, 102]) px(c, 17, y, cryptIron[4], 3, 2);
    return;
  }
  // Hoja de cancela: dos paños, barrotes, travesaños y bisagras.
  for (const bx of [23, 29, 35, 41, 47, 53]) {
    const top = 43 + Math.max(0, Math.abs(bx - 35.5) * 0.5);
    for (let y = Math.round(top); y < 108; y++) {
      px(c, bx, y, cryptIron[2], 2, 1);
      px(c, bx, y, y % 17 === 0 ? cryptIron[4] : cryptIron[3], 1, 1);
      if (y === 68 || y === 92) px(c, bx - 1, y, cryptIron[1], 3, 2);
    }
  }
  for (const y of [63, 88, 104]) {
    px(c, 18, y, cryptIron[1], 36, 3);
    px(c, 18, y, cryptIron[3], 36, 1);
    for (let x = 20; x < 54; x += 8) px(c, x, y + 1, cryptIron[5], 1, 1);
  }
  px(c, 35, 62, cryptIron[0], 3, 48);
  px(c, 36, 64, cryptIron[2], 1, 44);
  for (const y of [58, 82, 102]) {
    px(c, 17, y, cryptIron[1], 5, 2);
    px(c, 18, y, cryptIron[4], 2, 1);
    px(c, 50, y, cryptIron[1], 5, 2);
    px(c, 51, y, cryptIron[3], 2, 1);
  }
  // Aldaba sencilla en la hoja izquierda, sin resplandor.
  for (let a = 0; a < 360; a += 4) {
    const rad = a * Math.PI / 180;
    px(c, 30 + Math.cos(rad) * 4, 78 + Math.sin(rad) * 4, a % 40 === 0 ? cryptIron[4] : cryptIron[2]);
  }
  px(c, 28, 75, cryptIron[3], 4, 2);
}

/** Pestillo interior de hierro, atornillado al sillar; 42 × 42. */
export function cryptLatch(c: Canvas) {
  disc(c, 21, 22, 18, 10, 'rgba(9,12,17,.58)');
  // Placa de hierro y sus cuatro pernos.
  for (let y = 10; y <= 34; y++) {
    for (let x = 5; x <= 36; x++) {
      const d = Math.abs(x - 20.5) / 16 + Math.abs(y - 22) / 12;
      if (d > 1) continue;
      let col = d > 0.86 ? cryptIron[1] : y < 17 ? cryptIron[4] : y < 25 ? cryptIron[3] : cryptIron[2];
      if (d < 0.82 && hash(x, y + 19) > 0.86) col = cryptIron[1];
      px(c, x, y, col);
    }
  }
  for (const [x, y] of [[9, 15], [32, 15], [9, 29], [32, 29]]) {
    px(c, x, y, cryptIron[0], 3, 3);
    px(c, x, y, cryptIron[4], 1, 1);
  }
  // Corredera horizontal, guía y anilla de retorno.
  px(c, 9, 20, cryptIron[0], 25, 6);
  px(c, 10, 21, cryptIron[4], 23, 2);
  px(c, 10, 24, cryptIron[2], 23, 1);
  px(c, 4, 19, cryptIron[1], 8, 8);
  px(c, 5, 20, cryptIron[3], 6, 2);
  px(c, 28, 19, cryptIron[1], 6, 8);
  px(c, 29, 20, cryptIron[4], 4, 1);
  for (let a = 0; a < 360; a += 5) {
    const rad = a * Math.PI / 180;
    px(c, 31 + Math.cos(rad) * 5, 30 + Math.sin(rad) * 5, a % 45 === 0 ? cryptIron[4] : cryptIron[2]);
  }
}

/**
 * A.6.7 · Boca de la escalera secreta tras accionar la hoja encajada en el
 * muro. Mismo anclaje que el estante sur (36, 76 en un lienzo de 72 × 92).
 * Es la huella de la losa (3,16): dintel y jambas de piedra fría, pozo oscuro
 * y tramos que descienden. Sin haz, sin brasa y sin destello.
 */
export function southShelfOpening(c: Canvas) {
  const stone = ['#080f15', '#111c25', '#1d2c36', '#2d3e48', '#40535b', '#586b6f', '#748482', '#909c96'];
  disc(c, 36, 80, 32, 7, 'rgba(7,10,16,.5)');
  // Dintel de piedra fría con dovelas y jambas que enmarcan la boca.
  for (let y = 16; y <= 82; y++) {
    for (let x = 4; x <= 67; x++) {
      const inside = x >= 14 && x <= 57 && y >= 31;
      if (inside) continue;
      // Arco adintelado: las esquinas superiores se rebajan un punto.
      if (y < 16 + Math.abs(x - 35.5) * 0.35) continue;
      if (x > 44 && x < 60 && y < 24) continue;
      let col = stone[3];
      if (y < 29) col = (x + y) % 7 < 3 ? stone[5] : stone[4];
      else if (x < 14) col = x < 7 ? stone[5] : stone[3];
      else if (x > 57) col = x > 64 ? stone[1] : stone[2];
      if (y === 29 || (y - 29) % 13 === 0) col = stone[1];
      if (x === 14 || x === 57) col = stone[1];
      if (hash(x + 7, y + 3) > 0.9) col = stone[2];
      px(c, x, y, col);
    }
  }
  // Ojo de la escalera: un pozo que se estrecha en profundidad.
  for (let y = 31; y <= 81; y++) {
    const depth = (y - 31) / 50;
    const half = Math.round(21 - depth * 4);
    for (let x = 36 - half; x <= 36 + half; x++) {
      const edge = Math.abs(x - 36);
      let col = depth < 0.18 ? '#070c12' : depth < 0.42 ? '#0a1118' : '#0d161d';
      if (edge > half - 2) col = depth < 0.5 ? '#0c141b' : '#131f27';
      // Vetas verticales muy contenidas en la pared del pozo.
      if (edge > half - 5 && hash(x * 3, y * 2) > 0.82) col = '#1a2730';
      px(c, x, y, col);
    }
  }
  // Cinco peldaños que descienden hacia el fondo; sólo se leen por sus cantos.
  for (let i = 0; i < 5; i++) {
    const y = 42 + i * 8;
    const inset = Math.round(i * 1.2);
    for (let x = 16 + inset; x <= 55 - inset; x++) {
      const n = materials.field(x * 0.18, y * 0.4 + i, 0.4);
      px(c, x, y, n > 0.58 ? stone[4] : stone[3], 1, 2);
      px(c, x, y + 2, i < 3 ? stone[1] : stone[2], 1, 3);
      px(c, x, y + 5, '#080d13', 1, 2);
    }
    for (let x = 20 + inset; x < 52 - inset; x += 6) px(c, x, y, stone[5], 2, 1);
  }
  // Boca inferior: masa oscura que impide leer el final del tramo.
  disc(c, 36, 77, 13, 5, '#05090e');
  // Desgaste del umbral, sin luz añadida.
  for (let x = 15; x <= 56; x++) {
    if (hash(x, 83) > 0.55) px(c, x, 82, 'rgba(132,150,148,.28)');
    if (hash(x, 84) > 0.7) px(c, x, 83, 'rgba(112,130,132,.2)');
  }
}

/**
 * A.6.7 · La hoja de castaño que estaba encajada en el muro, ya liberada y
 * abatida hacia la izquierda de la boca. 48 × 88; apoyo en (40, 78).
 */
export function southShelfLeaf(c: Canvas) {
  disc(c, 24, 80, 22, 5, 'rgba(8,10,16,.46)');
  // Canto de la hoja y bisagras de hierro.
  for (let y = 17; y <= 79; y++) {
    const lean = Math.round((79 - y) * 0.06);
    for (let x = 3; x <= 40; x++) {
      const gx = x - lean;
      let col = chestnut[3];
      if (y < 22) col = y < 19 ? chestnut[6] : chestnut[5];
      else if (x < 7 || x > 36) col = x < 7 ? darkwood[1] : chestnut[2];
      else if ((y >= 36 && y <= 39) || (y >= 62 && y <= 65)) col = chestnut[4];
      else {
        const shelf = y < 36 ? 0 : y < 62 ? 1 : 2;
        const colIdx = Math.floor((gx - 8) / 4);
        const spine = (gx - 8) % 4;
        const bind = ['#35414b', '#5a2f26', '#6a5a3c', '#42595b'][(colIdx + shelf * 3 + 16) % 4];
        if (shelf < 2 && (gx + shelf * 7) % 11 < 7 && y > 23 + shelf * 26 + ((colIdx * 3 + shelf) % 5)) {
          col = bind;
          if (spine === 2) col = 'rgba(0,0,0,.24)';
          if (spine === 0) col = 'rgba(255,224,180,.13)';
        } else col = y < 27 || y < 53 ? '#181117' : chestnut[2];
        if (shelf === 2) col = (y - 65) % 5 === 2 ? chestnut[4] : chestnut[2];
      }
      px(c, gx, y, col);
    }
  }
  // Herrajes de bisagra y una manilla sencilla, sin resalte.
  for (const y of [30, 60]) {
    px(c, 5, y, iron[1], 7, 3);
    px(c, 6, y, iron[3], 5, 1);
    px(c, 8, y + 1, iron[4], 1, 1);
  }
  for (let a = 0; a < 360; a += 12) {
    const r = a * Math.PI / 180;
    px(c, 31 + Math.cos(r) * 2.5, 52 + Math.sin(r) * 2.5, iron[2]);
  }
  px(c, 29, 49, iron[4], 5, 1);
  // Polvo en el canto inferior: la hoja estuvo encajada en el muro.
  for (let x = 4; x <= 36; x++) if (hash(x, 11) > 0.6) px(c, x - 0, 78, 'rgba(168,178,170,.35)');
}
