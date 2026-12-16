// Ventana, complemento mural, orientación del cabecero y tinte de la lana.
type Design = [
  number,
  'books' | 'rack' | 'cloth' | 'plant' | 'rope' | 'shutter' | 'plain',
  boolean,
  number,
  number,
  number,
];
export const cellDesigns: Record<string, Design> = {
  celda_prior: [100, 'books', false, 0.85, 1, 0.86],
  celda_celador: [62, 'rack', true, 0.87, 0.94, 1.13],
  celda_copista: [84, 'shutter', false, 1.14, 0.86, 0.69],
  celda_boticario: [124, 'cloth', true, 1.34, 1.27, 1.08],
  celda_iluminador: [94, 'plain', false, 1.31, 1.03, 0.62],
  celda_monaguillo: [124, 'cloth', true, 1.3, 0.83, 0.57],
  celda_cocinero: [96, 'cloth', false, 1.18, 0.82, 0.59],
  celda_jardinero: [96, 'plant', true, 0.91, 1.13, 0.77],
  celda_hortelano: [96, 'rope', false, 1.03, 0.97, 0.85],
  celda_organista: [-112, 'plain', true, 0.67, 0.67, 0.76],
  celda_novicio_1: [124, 'rope', false, 1.5, 1.35, 1.14],
  celda_novicio_2: [84, 'shutter', true, 1.22, 0.93, 0.73],
};
export function detail(
  c: CanvasRenderingContext2D,
  id: string,
  k: 'door' | 'B' | 'D' | 'rack' | 'mat',
  source?: CanvasImageSource,
) {
  const prior = id === 'celda_prior',
    dark = '#281921';
  function p(x: number, y: number, t: string, w = 1, h = 1) {
    c.fillStyle = t;
    c.fillRect(Math.floor(x), Math.floor(y), w, h);
  }
  if (k === 'door') {
    c.drawImage(source!, 0, 0);
    for (let i = 0; i < 20; i++) {
      let x = 19 + i,
        y = 96 + Math.floor(i / 2);
      if (id === 'celda') {
        let a = y - 12 - Math.floor(i * 0.49);
        p(x, a, '#392222', 1, 5);
        p(x, a + 1, '#d3a573');
        p(x, a + 2, i % 5 ? '#976038' : '#895132', 1, 2);
        if (i === 2 || i === 17) p(x, a + 2, dark, 2, 2);
      } else if (prior) {
        for (let z of [10, 24, 36])
          if (i % 8 === 2) {
            p(x, y - z - 1, dark, 3, 3);
            p(x, y - z - 1, '#ab8960', 2, 1);
          }
      } else if (id === 'celda_celador') {
        p(x, y - 7, '#29222a', 1, 6);
        p(x, y - 6, '#66605a');
        if (i % 6 === 1) p(x, y - 4, '#817362');
      } else
        for (let j = 2; j < 40; j++) {
          if ([10, 24, 36].some((n) => Math.abs(j - n) < 2)) continue;
          const edge = '#c1925e',
            wood = '#96613b',
            iron = '#36313a';
          let color = '';
          switch (id) {
            case 'celda_copista':
              if (i > 16) color = i === 17 ? edge : wood;
              break;
            case 'celda_boticario':
              if (j === 14 || j === 29) color = edge;
              else if (j === 13 || j === 28) color = wood;
              break;
            case 'celda_iluminador':
              if (i === 0 || i === 1) color = i ? wood : edge;
              break;
            case 'celda_monaguillo':
              if (i % 5 === 1 && j === 6) color = edge;
              break;
            case 'celda_cocinero':
              if (i >= 6 && i <= 10) color = (i + j) % 6 ? wood : '#b57d49';
              break;
            case 'celda_jardinero':
              if (i === Math.round(4 + 2 * Math.sin(j / 6))) color = dark;
              break;
            case 'celda_hortelano':
              if (j < 8 && i < 14) color = j === 7 || i === 7 ? dark : wood;
              break;
            case 'celda_organista':
              if (i < 4 && [10, 24, 36].some((n) => Math.abs(j - n) < 5 - i)) color = iron;
              break;
            case 'celda_novicio_1':
              if (i === 3 || i === 16) color = edge;
              break;
            case 'celda_novicio_2':
              if (i < 5) color = (i - 2) ** 2 + (j - 30) ** 2 < 6 ? dark : '#492e26';
              break;
          }
          if (color) p(x, y - j, color);
        }
    }
    return;
  }
  if (k === 'B') {
    c.imageSmoothingEnabled = false;
    const [, , flip, red, green, blue] = cellDesigns[id];
    if (flip) {
      c.translate(80, 0);
      c.scale(-1, 1);
    }
    c.drawImage(source!, 0, 0, 104, 92, 1, 1, 78, 69);
    let d = c.getImageData(0, 0, 80, 74),
      a = d.data;
    for (let i = 0; i < a.length; i += 4) {
      let r = a[i],
        g = a[i + 1],
        b = a[i + 2];
      if (r > g * 1.52 && b > g * 0.77 && r > b * 1.25) {
        let l = r * 0.54 + g * 0.46;
        const x = flip ? 79 - ((i / 4) % 80) : (i / 4) % 80,
          y = Math.floor(i / 320),
          u = x + 2 * y;
        const stripes =
          id === 'celda_organista'
            ? [100, 108, 116]
            : id === 'celda_novicio_1'
              ? [97, 111]
              : id === 'celda_novicio_2'
                ? [80, 87, 108, 110, 115]
                : id === 'celda_iluminador'
                  ? [113]
                  : [];
        if (stripes.some((n) => Math.abs(u - n) < 2)) l *= id === 'celda_novicio_1' ? 0.52 : 1.65;
        if (id === 'celda_hortelano' && u > 89 && u < 106 && x - 2 * y > -29 && x - 2 * y < -12) l *= 0.6;
        a[i] = l * red;
        a[i + 1] = l * green;
        a[i + 2] = l * blue;
      }
    }
    c.putImageData(d, 0, 0);
    return;
  }
  function box(
    x: number,
    y: number,
    u: number,
    v: number,
    h: number,
    pal = ['#bd7f46', '#81462b', '#542d25', '#382027'],
  ) {
    for (let i = 0; i < u + v; i++) {
      let b = y + Math.floor((i < v ? i : 2 * v - i) / 2),
        t = y + Math.floor((i < u ? -i : i - 2 * u) / 2);
      p(x + i, t, pal[3], 1, b - t + h + 1);
      p(x + i, t + 1, pal[0], 1, b - t);
      for (let j = 1; j < b - t; j++) if ((i * 71 + j * 33) % 17 < 4) p(x + i, t + j, '#35141928');
      if (i % 4 === 0) p(x + i, t + 1, '#39192540', 1, b - t);
      p(x + i, b + 1, i < v ? pal[1] : pal[2], 1, h - 1);
      if (i % 7 === 1) p(x + i, b + 2, '#24162555', 1, h - 2);
    }
  }
  if (k === 'D') {
    for (let i = -30; i < 30; i++) p(36 + i, 48 + Math.abs(i) / 2, '#1b102466', 1, 31 - Math.abs(i));
    if (prior) {
      box(8, 41, 33, 22, 17);
      box(7, 37, 34, 23, 4);
      for (let i of [3, 16, 24, 47]) {
        let y = 38 + Math.floor((i < 23 ? i : 46 - i) / 2);
        p(8 + i, y, dark, 4, 21);
        p(9 + i, y + 1, '#68605a', 2, 18);
        for (let z of [3, 15]) p(9 + i, y + z, '#bf985b');
      }
      box(23, 30, 17, 12, 4, ['#937047', '#725437', '#573928', dark]);
      box(24, 26, 17, 12, 4, ['#694235', '#492632', '#301928', dark]);
      for (let i = 1; i < 16; i++) {
        const y = 33 - Math.ceil(i / 2);
        p(36 + i, y, '#e8c58a', 1, 2);
        p(35 + i, y + 4, '#cda972', 1, 2);
        if (i < 4 || i > 12) p(24 + i, 26 - i / 2, '#c49550');
      }
    } else if (id === 'celda_celador') {
      for (let [x, y] of [
        [11, 42],
        [33, 51],
        [53, 40],
        [30, 31],
      ]) {
        p(x, y, dark, 5, 16);
        p(x + 1, y, '#754029', 2, 15);
      }
      box(7, 37, 30, 24, 5);
      // Botas de ronda, paralelas a las tablas y apoyadas sobre sus suelas.
      for (const [x, y] of [[37, 29], [23, 36]]) {
        for (let i = -5; i <= 14; i++) {
          const edge = Math.max(0, -i - 2, i - 11);
          const base = y + Math.floor(i / 2) - edge;
          const top = y + Math.floor(i / 2) - 8 + Math.max(0, i - 11);
          p(x + i, base, '#31182480', 1, 3);
          p(x + i, top, dark, 1, base - top + 1);
          p(x + i, top + 1, '#723621', 1, base - top - 2);
          if (i > 3 && i < 13) p(x + i, top + 1, i < 8 ? '#ae5929' : '#dc9050');
          if (i > 5 && i < 11) p(x + i, top + 2, '#c47539');
        }
        for (let i = -5; i <= 5; i++) {
          const rim = Math.round(Math.sqrt(25 - i * i) / 2);
          const h = y - 21;
          p(x + i, h - rim, dark, 1, 18 + rim + Math.floor(i / 3));
          if (Math.abs(i) < 5) {
            p(x + i, h + rim, i < -2 ? '#874222' : i < 0 ? '#b76531' : i < 3 ? '#81381f' : '#532323', 1, 14 - rim);
            p(x + i, h + rim, '#e99e54');
            p(x + i, h + rim + 2, '#51231d');
            p(x + i, h + 11, '#421f1a', 1, 2);
          }
        }
        p(x - 2, y - 11, '#e4ac52', 4, 3);
        p(x - 1, y - 10, '#61311e', 2);
      }
    } else {
      const stool = ['celda_monaguillo', 'celda_novicio_2', 'celda_jardinero'].includes(id);
      const lectern = id === 'celda_organista' || id === 'celda_novicio_1';
      const h = stool ? 12 : 18;
      for (const [x, y] of [
        [12, 54],
        [34, 64],
        [54, 54],
        [32, 44],
      ]) {
        p(x, y - h, dark, 5, h);
        p(x + 1, y - h, '#703e2b', 3, h - 2);
        p(x + 1, y - h, '#a96535', 1, h - 3);
      }
      box(9, 49 - h, 28, 25, id === 'celda_cocinero' ? 9 : 5);
      function bowl(x: number, y: number, r: number, wicker = false) {
        for (let i = -r; i <= r; i++) {
          const b = Math.sqrt(r * r - i * i);
          for (let j = -Math.floor(b * 0.42); j <= b * 1.14; j++) {
            const rim = Math.abs(j) >= b * 0.42 - 1;
            const col = wicker
              ? j % 3 === 0
                ? '#683e29'
                : (i + j) % 3
                  ? '#ac713c'
                  : '#d39950'
              : i < 0
                ? '#b3693d'
                : '#87482f';
            p(
              x + i,
              y + j,
              Math.abs(i) === r || j > b * 1.14 - 1 ? dark : !rim ? '#44242a' : j <= b * 0.42 ? '#e1a15e' : col,
            );
          }
        }
      }
      function cloth(x: number, y: number, w: number, len: number, linen: boolean) {
        for (let i = 0; i < w; i++) {
          const top = y + Math.floor(i / 2);
          p(x + i, top, dark, 1, len + 2);
          p(
            x + i,
            top + 1,
            (linen ? ['#cdb592', '#a48b72', '#ddc9a8', '#bba588'] : ['#70412c', '#875239', '#5c352b', '#9c6842'])[
              Math.floor(i / 2) % 4
            ],
            1,
            len,
          );
          p(x + i, top + len - 2, linen ? '#8a705e' : '#45232a');
        }
      }
      if (lectern || id === 'celda_copista') {
        const lift = id === 'celda_organista' ? 8 : 4;
        if (lectern) {
          p(33, 31 - lift, dark, 7, lift + 4);
          p(35, 31 - lift, '#955632', 3, lift + 3);
        }
        for (let i = 0; i < 31; i++) {
          let y = 34 - lift - Math.floor(i / 2);
          p(20 + i, y - 11, dark, 1, 18);
          p(20 + i, y - 10, i % 6 ? '#945731' : '#6c3925', 1, 12);
          p(20 + i, y - 10, '#c48548');
          p(20 + i, y + 2, '#d39450', 1, 2);
          if (i >= 3 && i <= 27) {
            const fold = i === 15;
            const top = y - 10 + Number(fold);
            p(20 + i, top, '#572720', 1, 12);
            p(20 + i, top, fold ? '#ad8051' : i < 15 ? '#ffe4ad' : '#e5c28a', 1, 10);
            const col = i < 15 ? i - 3 : i - 16;
            if (col > 1 && col < 10) {
              for (let row = 2; row <= 7; row += 2)
                if (row !== 6 || col < 7)
                  p(20 + i, top + row, row === 2 ? '#9a3924' : '#72503b');
            }
          }
        }
        if (id === 'celda_copista') {
          bowl(17, 26, 5);
          for (let j = -1; j < 2; j++)
            for (let i = 0; i < 14; i++) p(17 + j * i * 0.5, 25 - i, i > 6 ? '#dfc392' : dark, i > 6 ? 2 : 1, 1);
          cloth(32, 40, 7, 5, false);
        } else if (id === 'celda_organista') cloth(21, 21, 8, 7, false);
      } else if (id === 'celda_boticario') {
        bowl(37, 24, 11);
        for (let i = 0; i < 15; i++) {
          p(38 + i * .65, 24 - i, '#48302c', 5);
          p(39 + i * .65, 24 - i, '#dbbd91', 2);
        }
        p(47, 9, '#f2d5a5', 5, 2);
        cloth(17, 32, 12, 16, true);
      } else if (id === 'celda_cocinero') {
        bowl(37, 23, 12);
        bowl(37, 19, 10);
      } else if (id === 'celda_iluminador') {
        for (const [x, y, pigment] of [
          [25, 30, '#d64422'],
          [36, 33, '#397bd0'],
          [46, 27, '#e6ab20'],
        ] as const) {
          bowl(x, y, 5);
          p(x - 3, y - 1, pigment, 7, 2);
          p(x - 2, y - 1, '#ffe7ae', 2);
        }
        box(23, 24, 14, 5, 3, ['#ecd399', '#937056', '#604938', dark]);
        for (let i = 0; i < 13; i++) p(27 + i, 25 - i / 2, i < 4 ? '#482422' : '#a45623', 1, 2);
      } else if (id === 'celda_jardinero') {
        bowl(36, 28, 10);
        for (let i = 0; i < 19; i++) {
          p(36, 28 - i, '#48402a', 2);
          if (i < 9) continue;
          p(36 - i + 9, 27 - i, '#536139', 6, 3);
          p(33 + i - 9, 29 - i, '#83834a', 5, 2);
        }
      } else if (id === 'celda_hortelano') {
        bowl(36, 17, 15, true);
        p(28, 22, '#674329', 3, 8);
      } else if (id === 'celda_novicio_2') {
        cloth(18, 37, 14, 16, false);
        box(21, 33, 17, 13, 4, ['#975136', '#713927', '#542b20', dark]);
        box(22, 29, 16, 12, 4, ['#dfc39b', '#b48f68', '#8e674b', dark]);
        for (let i = 0; i < 12; i++) p(30 + i, 25 + i / 2, '#99563b', 1, 2);
      } else cloth(18, 33, 12, 13, true);
    }
    return;
  }
  if (k === 'rack') {
    if (id !== 'celda_celador') {
      for (let i = 0; i < 33; i++) {
        const y = 16 + Math.floor(i / 2);
        p(i + 11, y, dark, 1, 6);
        p(i + 11, y + 1, '#915432', 1, 3);
      }
      if (cellDesigns[id][1] === 'rope') {
        for (let j = 0; j < 4; j++)
          for (let i = 0; i < 95; i++) {
            const a = i / 15;
            p(26 + Math.cos(a) * (8 + j), 38 + Math.sin(a) * (12 + j), j % 2 ? '#805531' : '#b6945c', 2, 2);
          }
        p(22, 25, '#4d3023', 4, 8);
      } else if (id === 'celda_boticario') {
        for (let i = 0; i < 27; i++) p(14 + i, 11 + i / 2, i % 8 < 2 ? '#846c5b' : '#dac8a4', 1, 8);
      } else
        for (let i = -12; i <= 12; i++) {
          let y = 24 + Math.abs(i) * 0.8;
          let n = id === 'celda_monaguillo' ? 48 : 62;
          if (id === 'celda_monaguillo' && Math.abs(i) > 8) n = 39;
          p(26 + i, y, dark, 1, n - y + 2);
          p(26 + i, y + 1, ['#baa288', '#ddccac', '#a48b73', '#ccb49a'][Math.floor((i + 12) / 3) % 4], 1, n - y);
        }
      return;
    }

    for (let i = 0; i < 49; i++) {
      let y = 14 + Math.floor(i / 2);
      p(i + 4, y, '#29172466', 1, 11);
      p(i + 3, y - 1, dark, 1, 7);
      p(i + 3, y, '#ab6a3a');
      p(i + 3, y + 1, '#613426', 1, 3);
      if (i % 12 === 6) p(i + 1, y + 1, '#321d20', 3, 5);
    }
    for (let i = -11; i < 12; i++) {
      let y = 19 + Math.abs(i) * 1.5;
      p(22 + i, y + 3, '#21152a55', 1, 66 - y);
      p(
        19 + i,
        y,
        ['#241928', '#352b32', '#494047', '#53484a', '#41363e'][Math.abs(i + 10) % 5],
        1,
        66 - y - Math.abs(i % 4),
      );
      if (Math.abs(i) < 7) p(19 + i, 18 + Math.abs(i), i < 0 ? '#685750' : '#362838', 1, 9);
    }
    for (let i = -6; i <= 6; i++) {
      let x = i + 42,
        y = 40 - Math.abs(i) * 0.45;
      p(x, y, dark, 1, 17);
      p(x, y + 3, i < 0 ? '#b18a57' : '#795335', 1, 11);
      if (i % 5 === 0) p(x, y + 2, dark, 1, 13);
      if (Math.abs(i) < 5) p(x, y - 5 + Math.abs(i), dark, 1, 6);
    }
    return;
  }
  if (k === 'mat') {
    if (id === 'celda_jardinero') {
      c.translate(88, 0);
      c.scale(-1, 1);
    }
    for (let u = -27; u < 27; u++)
      for (let v = -13; v < 13; v++) {
        let x = 44 + u - v,
          y = 24 + (u + v) / 2;
        if (Math.abs(u) > 24 && v % 3 === 0) continue;
        p(
          x,
          y,
          Math.abs(u) === 20 || Math.abs(u) === 23
            ? '#b39a69'
            : ['#4f4735', '#665b3c', '#716745', '#60573c'][Math.abs((u + v * 3) % 4)],
        );
      }
  }
}
