// Materiales a resolución nativa. Las caras se pintan en coordenadas de
// mundo para que las manchas y el aparejo crucen los límites de las losas.
type Canvas = CanvasRenderingContext2D;
type Pixel = (x: number, y: number, color: string) => void;

function brush(ctx: Canvas): Pixel {
  return (x, y, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.floor(x), Math.floor(y), 1, 1);
  };
}

function field(x: number, y: number, scale: number): number {
  const u = x / scale, v = y / scale;
  const i = Math.floor(u), j = Math.floor(v);
  const sample = (a: number, b: number) => {
    let n = Math.imul(a, 374761393) + Math.imul(b, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  };
  const row = (b: number) => sample(i, b) * (1 - u + i) + sample(i + 1, b) * (u - i);
  return row(j) * (1 - v + j) + row(j + 1) * (v - j);
}

const mod = (x: number, m: number) => ((x % m) + m) % m;
const stone = ['#594549','#735b56','#846960','#947568','#a68674','#b7957c','#c7a687','#dcbb92'];
const oak = ['#261b24','#39232a','#502e2b','#67392d','#824930','#a3643e','#c28752','#e5ac70'];
const lime = ['#745349','#8e6655','#ae8166','#ba9179','#c59e87','#ceab94','#d5b39a','#dcbca2'];
const shade = ['#563f41','#795349','#896251','#986f61','#a47f70','#ae8979','#b68f7f','#bc9784'];

export function pavement(ctx: Canvas, gx: number, gy: number, clay: boolean) {
  const put = brush(ctx);
  const colors = clay
    ? ['#694d49','#805a50','#8c6255','#94695a','#9c7160','#a77962','#b6866b','#c49577']
    : ['#574749','#695558','#776160','#806966','#89716b','#927b71','#a18a7a','#b49a84'];
  for (let x = 0; x < 64; x++) {
    const h = Math.ceil(Math.min(x + 1, 64 - x) / 2);
    for (let y = 16 - h; y < 16 + h; y++) {
      const u = 32 * gx + y - 16 + (x + .5) / 2;
      const v = 32 * gy + y + 16 - (x + .5) / 2;
      const row = Math.floor(v / 16);
      const a = u + (clay ? 0 : (row % 2) * 12);
      const width = clay ? 16 : 32;
      const col = Math.floor(a / width);
      const grain = field(u, v, 3), cloud = field(u, v, 8);
      const piece = field(col + 81, row, 1);
      const repair = piece < .09 && a % width > width / 2;
      const edge = Math.min(a % width, v % 16, repair ? a % width - width / 2 : 32);
      let tone = Math.floor(1.7 + piece * 1.8 + cloud * 1.5 + grain);
      if (edge < 1 || (edge < 1.6 && grain < .23)) tone = cloud < .28 ? 1 : 2;
      else if (edge < 2 && grain > .37) tone += 1;
      else if (repair) tone--;
      put(x, y, colors[tone]);
    }
    for (let i = 0; i < 4; i++) put(x, 16 + h + i, colors[1]);
  }
}

function timber(t: number, z: number) {
  const grain = field(t / 4, z, 2);
  return oak[z === 0 || z === 8 ? 0 : z === 7 ? 5 : z === 1 ? 1 :
    Math.floor(1.6 + grain * 3 + .45 * Math.sin(z * 3 + t / 9))];
}

function plaster(t: number, z: number, dark: boolean, plane: number) {
  const s = t + plane * 67 + (dark ? 351 : 0);
  const patch = field(s, z, 12) + .43 * field(s, z, 4) + .24 * field(s, z, 2);
  const wear = patch - Math.max(0, 27 - z, z - 60) * .017;
  if (z >= 75) return timber(t, z - 75);
  if (z < 12 || wear < .31) {
    const row = Math.floor(z / 11);
    const seam = mod(t + row * 9, 21);
    const tone = Math.min(6, Math.floor(2.6 + 2 * field(Math.floor((t + row * 9) / 21), row, 1) + patch * 1.55));
    if (z % 11 === 0 || seam === 0) return stone[dark ? 0 : 1];
    return stone[tone - (dark ? 2 : 0) + (z % 11 === 10 || seam === 1 ? 1 : 0)];
  }
  const tone = wear < .39 ? 1 : wear < .47 ? 2 : Math.floor(3.6 + wear * 2.6);
  return (dark ? shade : lime)[Math.max(0, Math.min(7, tone) - (z > 70 || z === 12 ? 2 : 0))];
}

// Proyección 2:1. Cada bloque conserva la huella y los 84 píxeles de
// altura del muro original. Los brazos se solapan únicamente en el nudo.
export function wall(ctx: Canvas, gx: number, gy: number, mask: number, portal = false) {
  const put = brush(ctx);
  function block(u: number, v: number, endU: number, endV: number) {
    for (let x = u - endV; x < endU - v; x++) {
      const dark = x >= endU - endV;
      const front = Math.min(2 * endV + x, 2 * endU - x - 1);
      const back = Math.max(2 * v + x, 2 * u - x - 1);
      const base = 84 + Math.floor(front / 2);
      const t = dark ? gy * 32 + endU - x - 1 : gx * 32 + endV + x;
      const r = mod(t - 16, 160);
      const dist = Math.min(r, 160 - r);
      for (let z = 0; z < 84; z++) {
        let color = plaster(t, z, dark, dark ? gx : gy);
        if (dist <= 12 && z < 76) {
          const grain = field(t, z / 5, 2);
          color = oak[dist === 12 ? 0 : dist === 11 ? 5 :
            Math.floor((dark ? 1.4 : 2) + grain * 2.7)];
        }
        else if (dist < 31 && z < 76 && z >= 39 + dist && z <= 47 + dist)
          color = timber(t, z - 39 - dist);
        else if (dist === 13 && z < 75) color = stone[0];
        else if (dark && gx === 0 && t > 93 && t < 115 && z > 32 && z < 60) {
          const crack = 94 + Math.floor((60 - z) / 3 + 6 * field(24, z, 5));
          if (t === crack || (z > 46 && z < 53 && t === crack + z - 46))
            color = dark ? shade[1] : lime[2];
        }
        if (portal && !dark) {
          const dx = x + 9;
          const radius = Math.hypot(dx, Math.max(0, (z - 34) * .72));
          if (radius < 11) {
            if (z > 33 && radius > 8) put(32 + x, base - z, stone[0]);
            continue;
          }
          if (radius < 16) {
            const joint = z > 34 ? mod(Math.atan2((z - 34) * .72, dx) * 7 / Math.PI, 1) < .085 : z % 11 === 0;
            color = stone[joint ? 1 : radius < 12 ? 2 : radius > 15 ? 6 : 4 + (Math.floor(z / 11) % 2)];
          }
        }
        put(32 + x, base - z, color);
      }
      for (let y = Math.floor(back / 2); y <= base - 84; y++) {
        const uWorld = gx * 32 + y + x / 2;
        const vWorld = gy * 32 + y - x / 2;
        const along = mask === 5 ? vWorld : uWorld;
        const across = mask === 5 ? uWorld : vWorld;
        const grain = field(along / 7, across, 3);
        put(32 + x, y, y === base - 84 ? oak[4] : oak[Math.floor(1.7 + grain * 2.5)]);
      }
    }
  }
  if (portal) {
    // Hoja abierta hacia el interior. Se ve el canto de las tablas y dos flejes.
    for (let i = 0; i < 10; i++) {
      for (let z = 0; z < 42; z++) {
        const iron = z % 16 < 3 && z > 10;
        put(12 + i, 99 - Math.floor(i / 2) - z, iron ? (i % 7 === 2 && z % 16 === 1 ? '#c8b090' : '#332933') :
          z >= 37 ? oak[1] : timber(z, i % 6 + 1));
      }
    }
  }
  if (mask === 10) block(0, 7, 32, 25);
  else if (mask === 5) block(7, 0, 25, 32);
  else {
    if (mask & 1) block(7, 0, 25, 7);
    if (mask & 8) block(0, 7, 7, 25);
    block(7, 7, 25, 25);
    if (mask & 2) block(25, 7, 32, 25);
    if (mask & 4) block(7, 25, 25, 32);
  }
  if (gx === 3 && gy === 0) shutter(put);
}

// Carpintería. Coordenadas locales en medios pasos de la rejilla.
function joinery(ctx: Canvas, center: number, ground: number) {
  const put = brush(ctx);
  function box(u: number, v: number, w: number, d: number, low: number, high: number,
               colors = oak, light = 0) {
    for (let x = u - v - d; x < u + w - v; x++) {
      const side = x >= u + w - v - d;
      const front = Math.floor(Math.min(2 * (v + d) + x, 2 * (u + w) - x - 1) / 2);
      const back = Math.floor(Math.max(2 * v + x, 2 * u - x - 1) / 2);
      const edge = x === u - v - d || x === u + w - v - 1 || x === u + w - v - d;
      for (let z = low; z < high; z++) {
        const grain = field(x, z / 4, 2);
        const tone = edge || z === low ? 0 : z === high - 1 ? 4 : 2 + Math.floor(grain * 3);
        put(center + x, ground + front - z, colors[Math.max(0, tone + light - (side ? 1 : 0))]);
      }
      for (let y = back; y <= front; y++) {
        const grain = field((y - x / 2) * 2, x / 5, 2);
        const tone = colors === flax ? (y === front ? 4 : 5) :
          y === front ? 6 : y === back ? 2 : 3 + Math.floor(3 * grain);
        put(center + x, ground + y - high, colors[Math.min(7, tone + light)]);
      }
    }
  }
  return { put, box };
}

const flax = ['#634644','#866254','#a78066','#bc9778','#d4b28e','#ebcfaa','#f3dfb9','#fff1d2'];
const wool = ['#421f2c','#592331','#712733','#852c36','#97373b','#a74541','#b95146','#d77d55'];

export function bed(ctx: Canvas) {
  const { put, box } = joinery(ctx, 32, 40);
  box(-17,-11,36,23,0,1,Array(8).fill('#24192577'));
  box(-16,-9,3,19,4,23);
  box(-17,-10,3,21,21,24);
  for (const v of [-12,8]) box(-18,v,4,4,0,28);
  box(-15,-10,31,20,4,10);
  box(-15,-10,31,20,10,14,flax);
  box(-14,-7,7,14,14,16,flax);
  box(-13,-6,5,12,16,17,flax);
  box(-5,-11,21,23,6,15,wool);
  box(-6,-11,4,23,6,16,flax);
  for (let i = 0; i < 17; i++) {
    const x = 19 + i, y = 40 + Math.floor((11 + i) / 2);
    put(x,y-8, i % 6 === 0 ? '#a85636' : '#dc9051');
    if (i % 6 === 1) {
      for (let z = 9; z <= 14; z++) put(x,y-z,wool[2]);
      for (let j = 0; j < 17; j++) put(x+j,y-15-Math.ceil(j/2),wool[j < 9 ? 3 : 4]);
    }
  }
  box(15,-10,3,20,4,13);
  box(15,-10,3,20,13,15);
  for (const v of [-12,8]) box(14,v,4,4,0,18);
}

export function desk(ctx: Canvas) {
  const { box, put } = joinery(ctx, 32, 36);
  box(-11,-9,25,20,0,1,Array(8).fill('#20172766'));
  for (const u of [-11,8]) {
    for (const v of [-9,6]) box(u,v,3,3,0,16);
    box(u,-8,2,16,4,6);
  }
  box(-11,-9,22,18,11,16);
  for (let i = 0; i < 4; i++) box(-12,-10+i*5,24,5,16,18);
  // Tintero, pluma y carta lacrada.
  box(-8,-5,4,4,18,22,['#191723','#2e2430','#373042','#463446','#553940','#736059','#9a7954','#c69b61']);
  for (let i = 0; i < 10; i++) {
    const x = 29 + Math.floor(i / 2);
    put(x,10-i,'#593934');
    if (i > 2) {
      put(x+1,10-i,flax[6]);
      put(x+2,10-i,flax[4]);
    }
  }
  for (let x = -8; x <= 8; x++) {
    const h = Math.min(8 - Math.abs(x), 3);
    for (let y = -h; y <= h; y++)
      put(33+x,20+y, y === h || y === 1-Math.floor(Math.abs(x)/2) ? flax[3] : flax[7]);
  }
  for (const x of [32,33,34]) {
    put(x,21,'#862128');
    put(x,22,'#66202a');
  }
  put(33,21,'#ed5a32');
  // Banqueta recogida bajo el tablero.
  for (const u of [-4,3]) for (const v of [10,17]) box(u,v,2,2,0,9);
  box(-5,9,11,11,8,10);
}

export function windowArch(ctx: Canvas) {
  const put = brush(ctx);
  for (let x = -15; x <= 15; x++) {
    for (let z = 0; z < 44; z++) {
      const dy = Math.max(0,z-26);
      const r = Math.hypot(x,dy*.85);
      if (r > 14.5) continue;
      const joint = dy ? mod(Math.atan2(dy*.85,x)*7/Math.PI,1)<.09 : z%9===0;
      const glass = Math.hypot(x+3,dy) < 7;
      const color = r > 10 ? stone[joint ? 2 : r > 13 ? 6 : 5] :
        glass ? (z === 22 || x === -3 ? '#aa7349' : z > 18 ? '#fff3c6' : '#ffda88') :
        r > 9 ? stone[1] : stone[x > 2 ? 3 : 4];
      put(16+x,43+Math.floor(x/2)-z,z < 3 ? stone[z === 2 ? 7 : 3] : color);
    }
  }
}

// La hoja abierta descansa en el tramo contiguo y comparte su profundidad.
function shutter(put: Pixel) {
  for (let x = 14; x < 28; x++) {
    const height = 28 + Math.floor(Math.sqrt(169 - (27-x) ** 2));
    for (let z = 2; z < height; z++) {
      const iron = z === 10 || z === 25;
      const color = iron ? (x % 5 === 1 ? '#ab9481' : '#413842') :
        z === 9 || z === 24 || z === 2 || z === height-1 ? oak[0] :
        x === 27 ? oak[1] : timber(z, (x-14) % 5);
      put(x-8,62+Math.floor(x/2)-z,color);
    }
  }
}

export function shelf(ctx: Canvas) {
  const {box} = joinery(ctx, 42, 55);
  for (const v of [-8,6]) box(-2,v,4,2,-6,0);
  box(-4,-12,8,24,0,2);
  for (const [v,h,palette] of [[-9,11,oak],[-5,9,wool],[-1,12,oak],[3,8,oak]] as const) {
    box(-3,v,6,4,2,h,palette);
    box(-3,v,6,4,h-3,h-2,oak,1);
  }
}


