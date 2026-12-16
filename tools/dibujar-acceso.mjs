import { chromium } from 'playwright-core';
import { writeFileSync, readFileSync } from 'node:fs';
const browser = await chromium.launch({ channel: 'chrome' });
const p = await browser.newPage();
const map = JSON.parse(readFileSync('data/abbey_c3.json', 'utf8')).floors[0];
const images = await p.evaluate((rows) => {
  const canvas = document.createElement('canvas');
  canvas.width = 1792;
  canvas.height = 832;
  const c = canvas.getContext('2d');
  c.translate(704, 256);
  let seed = 47;
  function r() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const { sin, cos, floor, abs, min, max } = Math;
  function dot(x, y, color, w = 1, h = 1) {
    c.fillStyle = color;
    c.fillRect(floor(x), floor(y), w, h);
  }
  function oval(x, y, w, h, color) {
    for (let i = -h; i <= h; i++) {
      let a = floor(w * Math.sqrt(1 - (i * i) / h / h));
      dot(x - a, y + i, color, 2 * a + 1);
    }
  }
  const pick = (arr) => arr[floor(r() * arr.length)];
  const edge = (x) => floor(x / 2) + 32;
  // Matorral exterior. Los cambios de color siguen las copas y la luz alta a la izquierda.
  function hedge(left, right) {
    for (let x = left; x < right; x++) dot(x, -256, '#302f2b', 1, 256 + edge(abs(x)));
    for (let y = -260; y < 400; y += 7)
      for (let x = left - 8; x < right + 10; x += 8) {
        if (y > edge(abs(x)) - 12) continue;
        let a = x + r() * 9,
          b = y + r() * 8;
        const rust = sin(x / 36 + y / 23) + cos(x / 16 - y / 19) + r() > 0.99;
        let palette = rust
          ? ['#402e2b', '#613b2b', '#844c2e', '#92552f', '#ae6c36']
          : ['#24272a', '#363728', '#4a492d', '#5d5a35', '#777347'];
        oval(a, b, 13, 9, palette[0]);
        for (let i = 0; i < 130; i++) {
          let t = r() * 6.28,
            d = r() * 12,
            dx = d * cos(t),
            dy = d * sin(t) * 0.67;
          let k = max(0, min(4, floor(1.55 + r() * 1.45 - (dy + dx * 0.5) / 5.5)));
          oval(a + dx, b + dy, 1, 1, palette[k]);
        }
      }
  }
  hedge(0, 736);
  const hedgeSeed = seed;
  hedge(-704, 0);
  hedge(736, 1088);
  seed = hedgeSeed;
  // Aparejo a soga y tizón, hiladas trabadas y albardilla con juntas oblicuas.
  function wall() {
    for (let row = 0; row < 4; row++) {
      for (let a = -12 + (row % 2) * 9; a < 736;) {
        const w = 12 + 2 * floor(r() * 6),
          color = pick(['#806855', '#93765e', '#89715e', '#756358', '#a08468']);
        for (let x = a; x < a + w; x++) {
          const y = edge(x) - 6 * row;
          dot(x, y - 6, '#493e3a', 1, 7);
          if (x === a) continue;
          dot(x, y - 5, color, 1, 5);
          dot(x, y - 5, row === 0 ? '#947959' : '#b99a73');
          if (r() < 0.7) dot(x, y - 1, '#44363466');
          if (r() < 0.45) dot(x, y - 2 - r() * 2, '#45353855');
          if (row === 0) dot(x, y - 4, '#352f3355', 1, 5);
        }
        a += w;
      }
    }
    for (let x = 0; x < 736; x++) {
      const y = edge(x);
      dot(x, y - 33, '#b49776', 1, 8);
      dot(x, y - 33, '#d7bd93');
      dot(x, y - 26, '#c4a47b');
      dot(x, y - 25, '#4e372d');
      if (r() < 0.6) dot(x, y - 32 + r() * 4, '#e1c797', 2);
      for (let i = 0; i < 8; i++) if ((x - i) % 23 === 0) dot(x, y - 26 - i, '#735949');
      if (r() < 0.24) oval(x, y - 2, 2, 1, '#524e30');
    }
  }
  wall();
  const wallSeed = seed;
  c.save();
  c.scale(-1, 1);
  c.beginPath();
  c.rect(0, -5, 320, 202);
  c.clip();
  wall();
  c.restore();
  seed = wallSeed;
  // Superficie continua en coordenadas del mundo. El camino se ensancha entre las hileras.
  function terrain(center) {
    for (let x = -320; x < 736; x++)
      for (let y = edge(x); y < edge(x) + 320; y++) {
        const gx = (x + 2 * y) / 64;
        if (gx < 1 || gx >= 24 || (gx >= 4 && gx < 21) !== center) continue;
        const u = x + 2 * y - 800,
          v = y - edge(x) - 160;
        const track =
          abs(u + 10 * sin(y / 20) + min(31, max(0, v * 0.65))) +
          r() * 12 +
          6 * sin(x / 7) +
          max(0, 69 - y + edge(x)) * (1 + r());
        const mud = v + sin(x / 14) * 3 + r() * 6 > 3;
        const l =
          sin(x / 27 + y / 10) * 4 + sin(x / 12 - y / 6) * 3 + sin(y / 3 + x / 8) * 2 + (r() - 0.5) * 12;
        let rgb = [101, 102, 60],
          bright = l;
        if (mud) {
          const f = sin((u + 2 * sin(x / 14)) / 5);
          bright = l + f * 13 + sin(u / 2.5) * 5 - 10;
          rgb = [114, 81, 59];
          if (f < -0.79 && sin(x / 12 + y / 5) > 0.15) rgb = [97, 96, 102];
        }
        // La cocina y la galería tienen puertas distintas. El desgaste se abre hacia cada umbral.
        const gy = (2 * y - x) / 64;
        const entry = abs(gy - (mud ? 9.5 : 4.5));
        const worn =
          max(0, min(1, (gx - 19.8) * 0.46)) * max(0, min(1, (1.15 - entry + 0.14 * sin(y / 7)) * 2.2));
        const path = track < 59 + sin(y / 11) * 6 || (abs(v) < 5 && gx > 2.6 && gx < 22.5);
        if (worn > 0) {
          const t = min(1, worn * (0.88 + 0.12 * sin(x / 3 + y / 8)) + 0.12 * (r() - 0.5));
          rgb = rgb.map((v, i) => v * (1 - t) + [150, 117, 86][i] * t);
          bright *= 1 - 0.62 * t;
        }
        if (path) {
          rgb = [140, 111, 83];
          bright = l - 8 + sin(u / 10) * 5;
          if (track < 35) bright += 9;
        }
        bright -= max(0, 1 - (y - edge(abs(x))) / 22) * 39;
        dot(x, y, 'rgb(' + rgb.map((t) => floor(t + bright)).join(',') + ')');
        if (r() < 0.043) {
          if (mud || path || worn > 0.45) dot(x - 2, y, pick(['#36262755', '#dbb58460', '#28233044']), 2);
          else {
            dot(x - 3, y, '#2d301d66', 4);
            for (let k = 0; k < 3; k++)
              dot(
                x - r() * 4,
                y - 1,
                pick(['#454528', '#838047', '#b5a15f', '#79773f']),
                1,
                1 + floor(r() * 3),
              );
          }
        }
      }
  }
  terrain(true);
  const terrainSeed = seed;
  terrain(false);
  seed = terrainSeed;
  function planting(first, last) {
    for (let gy = 1; gy < 11; gy++)
      for (let gx = first; gx <= last; gx++) {
        const code = rows[gy][gx],
          x = 32 * (gx - gy),
          y = 16 * (gx + gy + 1);
        if (code === 'p' || code === 'j') {
          oval(x + 7, y, 42, 14, '#291d2050');
          oval(x, y, 21, 8, '#251d1f70');
          for (let j = 0; j < 210; j++) {
            const a = x + (r() - r()) * 68,
              b = y + (r() - r()) * 29;
            dot(a, b, '#41281e', 3);
            dot(a, b - 1, pick(['#b45320', '#d98629', '#86421e', '#e3a23d']), 2);
          }
        }
        if (code === 'c') {
          for (let j = -22; j <= 22; j++)
            for (let i = -44; i <= 44; i++) {
              const a = i / 2 + j,
                b = j - i / 2;
              if (abs(a) > 16 + r() * 2 || abs(b) > 24 + r() * 3) continue;
              let k = (a + 18) % 17;
              dot(
                x + i,
                y + j,
                pick(
                  k < 4
                    ? ['#402d2a', '#51382c', '#33282a']
                    : k < 9
                      ? ['#916340', '#af7a51', '#825537']
                      : ['#694732', '#59392c', '#795036'],
                ),
              );
              if (k < 3 && sin(b / 6) > 0.05) dot(x + i, y + j, pick(['#5f5554', '#877d79', '#aca6a1']), 2);
            }
        }
      }
  }
  planting(5, 19);
  const cropSeed = seed;
  planting(1, 4);
  planting(20, 23);
  // Hojarasca acumulada al pie de los muros y en los rincones de los dos umbrales.
  for (let i = 0; i < 1600; i++) {
    const x = floor(r() * 1056) - 320;
    const y = edge(abs(x)) + floor(2 + r() * r() * 14);
    if (x + 2 * y >= 1536 || 2 * y - x >= 704) continue;
    if (sin(x / 20) + cos(x / 12) + r() < 0.65) continue;
    dot(x, y, '#432e22', 3);
    dot(x, y - 1, pick(['#88522b', '#a55b27', '#c07930', '#b9873d']), 2);
    if (r() < 0.3) dot(x, y - 2, '#d29249');
  }
  // Hierbas agostadas y flores secas a ras de suelo, sin introducir obstáculos.
  for (const [gx, gy] of [
    [2, 1.55],
    [3.3, 1.6],
    [1.55, 3.8],
    [5.3, 2],
    [20.6, 1.6],
    [22.8, 2.1],
    [22.9, 5.5],
  ]) {
    const x = 32 * (gx - gy),
      y = 16 * (gx + gy);
    for (let i = 0; i < 80; i++) {
      const a = floor(x + (r() - r()) * 30),
        b = floor(y + (r() - r()) * 9),
        h = 2 + floor(r() * 9);
      oval(a, b, 3, 1, '#35342366');
      for (let j = 0; j < h; j++) dot(a + floor(sin(i) * j * 0.36), b - j, j < h / 2 ? '#454226' : '#958343');
      if (i % 3 === 0)
        dot(a + floor(sin(i) * h * 0.36), b - h, pick(['#d0ad60', '#b7672c', '#8d4932']), 2, 2);
    }
  }
  // Brotes y paja sobre los surcos del extremo oeste. No ocupan el espacio de una planta adulta.
  for (let row = 0; row < 3; row++)
    for (let i = 0; i < 17; i++) {
      const gx = 1.95 + row * 0.49,
        gy = 6.55 + i * 0.23;
      const x = floor(32 * (gx - gy)),
        y = floor(16 * (gx + gy));
      if (r() < 0.18) continue;
      oval(x, y, 5, 1, '#30241e80');
      for (let j = 0; j < 4; j++) {
        const h = 2 + floor(r() * 4),
          d = j % 2 ? 1 : -1;
        for (let k = 0; k < h; k++) {
          dot(x + d * floor(k * 0.7), y - k, '#383621', 2);
          dot(x + d * floor(k * 0.7), y - k - 1, pick(['#858447', '#939950', '#a39d56']));
        }
      }
      if (r() < 0.6) dot(x + 4, y - 2, '#b6935d', 3);
    }
  // Remate de piedra al final de la tapia, fuera del último cuadro transitable.
  for (let dx = -9; dx <= 9; dx++) {
    const top = 151 + floor(abs(dx) / 2);
    dot(-320 + dx, top, dx < 0 ? '#5c4a40' : '#88725b', 1, 35);
    for (let i = 0; i < 4; i++) dot(-320 + dx, top + 7 + i * 8, '#493c32');
    dot(-320 + dx, top - 5, '#c4a37c', 1, 8);
    dot(-320 + dx, top + 2, '#594333');
  }
  for (let i = -5; i <= 5; i++) dot(-320 - 10 + abs(i) * 2, 147 + i, '#d7b991', 21 - abs(i) * 4);
  // Lecho de sombra en la junta de las dos mamposterías.
  for (let i = 0; i <= 24; i++) dot(0, 32 - i, '#3b302b90', 2);
  // El follaje solo ocupa el vacío exterior. La franja de caminos empieza en gy=11.
  const surface = c.getImageData(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < surface.data.length; i += 4) {
    const x = ((i / 4) % canvas.width) - 704,
      y = floor(i / (canvas.width * 4)) - 256;
    const boundary = edge(abs(x));
    if (y < boundary) {
      const distance = boundary - y;
      const fade = min((x + 704) / 64, (1088 - x) / 64, (y + 256) / 64, (x + 675) / 180, (1070 - x) / 175);
      const depth = max(0, min(1, (distance - 140) / 300));
      for (let j = 0; j < 3; j++) surface.data[i + j] *= 1 - 0.55 * depth;
      surface.data[i + 3] *= min(1, max(0, fade));
    } else if (x + 2 * y >= 1536 || 2 * y - x >= 704) surface.data[i + 3] = 0;
  }
  c.putImageData(surface, 0, 0);
  seed = cropSeed;
  const ground = canvas.toDataURL();
  canvas.width = 288;
  canvas.height = 56;
  for (let n = 0; n < 4; n++) {
    const x = n * 72 + 36,
      y = 34;
    for (let j = 1; j >= -1; j--) {
      const X = x + j * 13 + floor(r() * 3) - 1,
        Y = y - j * 6 + floor(r() * 3) - 1;
      oval(X, Y, 13, 5, '#2c201eb0');
      for (let i = 0; i < 13; i++) {
        let t = i * 2.4 + r() * 0.6,
          d = 9 + r() * 3 - i * 0.55;
        const a = X + cos(t) * d,
          b = Y - 5 + sin(t) * d * 0.55 - i * 0.38;
        oval(a, b, 4, 3, '#222923');
        oval(a, b - 1, 3, 3, i < 7 ? '#3b4932' : '#576337');
        oval(a - 1, b - 2, 2, 1, i < 7 ? '#798047' : '#a2a563');
        dot(a - 2, b - 3, '#c5bf79', 2);
        dot(a, b, '#657142', 1, 2);
      }
    }
  }
  return [ground, canvas.toDataURL()];
}, map.structureRows);
for (const [i, name] of ['acceso', 'bancales'].entries())
  writeFileSync('assets/' + name + '-c3.png', Buffer.from(images[i].split(',')[1], 'base64'));
await browser.close();
