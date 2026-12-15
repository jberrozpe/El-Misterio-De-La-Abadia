// Iglesia de C3. Las medidas se expresan en píxeles de la proyección 2:1.
type Canvas = CanvasRenderingContext2D;
export const lights = [38, 42, 44, 46, 48, 52];

function grain(x: number, y: number) {
  return ((x * 379 + y * 577 + x * y * 37) & 255) / 256;
}

// Una pieza continua para que las cenefas no tengan juntas entre losas.
export function runner(c: Canvas) {
  const wool = ['#77212b', '#872630', '#942f32', '#a43b36'];
  for (let x = 0; x < 480; x++) {
    for (let y = 0; y < 240; y++) {
      const along = x / 2 + y - 16;
      const across = Math.abs(y - x / 2);
      const end = Math.min(along, 448 - along);
      const edge = Math.min(end, 17 - across);
      if (edge < -2) continue;
      const thread = grain(x, y);
      const knot = Math.abs((along % 12) - 6) + Math.abs(across - 12);
      const diamond = Math.abs((along % 64) - 32) + across;
      let dye = wool[Math.floor(thread * 2 + across / 14 + (y % 2) * .55)];
      if (edge < 0) dye = end < 0 && thread > .4 ? '#b39257' : '#26152099';
      else if (edge < 1 || edge >= 7 && edge < 8) dye = '#491b26';
      else if (edge < 2 || edge >= 6 && edge < 7 || knot < 2 || end < 6 && thread > .65)
        dye = thread > .4 ? '#d9a855' : '#ad6936';
      else if (edge < 6) dye = '#60202a';
      else if (Math.abs(diamond - 8) < 1 || diamond < 3) dye = '#b7543b';
      c.fillStyle = dye;
      c.fillRect(x, y, 1, 1);
    }
  }
}

const glass = ['#6399ba', '#df924b', '#9d3940', '#44839b', '#e3b863', '#6c6388'];
// Lancetas talladas en la propia cara del muro. Comparten su recorte.
export function lancet(c: Canvas, variant: number) {
  for (let u = -15; u <= 15; u++) {
    const d = Math.abs(u);
    const top = 78 - Math.floor(d * .8 + d * d * .048);
    for (let z = 10; z <= top; z++) {
      const rim = Math.min(15 - d, top - z, z - 10);
      let color = ['#493738', '#c4a982', '#94765d', '#655042', '#392f32', '#282333'][rim];
      if (rim >= 6) {
        const rose = Math.hypot(u, z - 60);
        const lead = (z + u) % 10 === 0 || (z - u) % 10 === 0;
        const pane = Math.floor((z + u) / 10) + 2 * Math.floor((z - u) / 10);
        color = rose < 2 ? '#ffe4a0' : rose < 5 ? '#b33f39' : rose < 6 || z === 52 || !u || lead
          ? '#342c39' : glass[(pane + variant) % glass.length];
      }
      if (z < 14) color = ['#483737', '#715647', '#93765c', '#d2b992'][z - 10];
      c.fillStyle = color;
      c.fillRect(23 + u, 105 + Math.floor(u / 2) - z, 1, 1);
    }
  }
}

// Reflejo de color sobre las losas. No es una fuente de luz para el sigilo.
export function reflection(c: Canvas) {
  c.globalCompositeOperation = 'lighter';
  for (let x = 0; x < 128; x++) {
    for (let y = 0; y < 80; y++) {
      const u = Math.floor(x / 2 + y) - 72;
      const v = Math.floor(y - x / 2) + 48;
      if (Math.abs(u) > 13 || v < 0 || v >= 96 || !(v % 16) || !(u % 16)) continue;
      c.globalAlpha = (.12 + grain(x, y) * .17) * Math.sin(v * Math.PI / 96);
      c.fillStyle = glass[(Math.floor((u + 16) / 7) + Math.floor(v / 16)) % glass.length];
      c.fillRect(x, y, 1, 1);
    }
  }
}

export function pier(c: Canvas) {
  const stone = ['#392d30','#58423c','#71564a','#886b57','#a2856b','#bfa083','#dfc19a'];
  // Plinto, haces de fustes y capitel con hojas bajo el ábaco.
  for (let z = 0; z <= 92; z++) {
    const shaft = z > 14 && z < 72;
    const r = z < 7 || z > 86 ? 22 : shaft ? 15 : z < 15 ? 19 : Math.min(21, 15 + Math.floor((z - 72) / 2));
    for (let x = -r; x <= r; x++) {
      const d = Math.abs(x);
      const face = Math.min(r * .36, (r - d) / 2);
      const rib = (x + 35) % 10;
      let tone = x < 0 ? 4 : 2;
      if (shaft) tone += [-2,-1,0,1,1,1,0,0,-1,-1][rib];
      if (z >= 77 && z <= 85) tone += Math.abs(rib - 5) === (z - 77) % 5 ? 2 : -1;
      if (shaft && z % 14 === 0 || [0,7,12,72,76,86].includes(z)) tone -= 2;
      if ([6,11,14,75,85,91].includes(z)) tone += 2;
      if (grain(x,z) > .84) tone++;
      c.fillStyle = stone[Math.max(0, Math.min(6, d === r ? 0 : tone))];
      c.fillRect(32 + x, 100 + Math.floor(face) - z, 1, 1);
      if (z === 6 || z === 11 || z === 14 || z === 92) {
        for (let y = -Math.floor(face); y <= face; y++) {
          c.fillStyle = stone[grain(x, y) > .84 ? 5 : 4];
          c.fillRect(32 + x, 100 - z + y, 1, 1);
        }
      }
    }
  }
  // Aplique de hierro con cazoleta y tres llamas.
  for(let x=22;x<=42;x++){
    const d=Math.abs(x-32);
    c.fillStyle='#35222a';
    c.fillRect(x,57-Math.floor(d*d/14),1,3);
    c.fillStyle='#c3863c';
    c.fillRect(x,57-Math.floor(d*d/14),1,1);
  }
  for(const x of [23,32,41]){
    const y=x===32?31:36;
    c.fillStyle='#502924';c.fillRect(x-2,y+2,5,51-y);
    c.fillStyle='#f9cd7b';c.fillRect(x-1,y+2,2,48-y);
    c.fillRect(x-3,49,7,2);
    const glow=c.createRadialGradient(x,y,0,x,y,23);
    glow.addColorStop(0,'#ffb239c4');glow.addColorStop(1,'#ff901000');
    c.fillStyle=glow;c.fillRect(x-23,y-23,46,46);
    c.fillStyle='#fffac5';c.fillRect(x-1,y-2,3,5);c.fillRect(x,y-5,1,3);
  }
}

export function banner(c: Canvas, blue: boolean) {
  for(let x=-15;x<=15;x++){
    const d=Math.abs(x), y=29+Math.floor(x/2);
    c.fillStyle='#4b2b23';c.fillRect(23+x,y,1,4);
    c.fillStyle='#dda34d';c.fillRect(23+x,y,1,1);
    if(d>11)continue;
    for(let i=3;i<54-d;i++){
      const rim=Math.min(11-d,53-d-i,i-3);
      const symbol=(d<=1&&i>12&&i<35)||(d<=7&&Math.abs(i-20)<=1)||
        Math.abs(d+Math.abs(i-24)-11)<1;
      const fold=[0,1,2,2,1,0,1,2][(x+16)%8];
      c.fillStyle=symbol||rim===1||rim===4?brass[fold+3]:
        rim===0?'#37202b':blue?['#17223a','#243961','#355477'][fold]:['#57152a','#852036','#aa3236'][fold];
      c.fillRect(23+x,y+i,1,1);
    }
  }
}
// Dos arcos de dos centros. Coordenadas locales sobre el plano transversal,
// con el origen en el eje del tapiz y los ábacos a 3 losas a cada lado.
export function pointed(c: Canvas, rise = 0) {
  const tones = ['#281f29','#392b31','#49363a','#5c4340','#76564a','#896854','#a38163','#bb9875','#d7b38a','#f0ce99'];
  for (let depth = -8; depth <= 8; depth++) {
    for (let u = -107; u <= 107; u++) {
      const d = Math.abs(u);
      for (let h = -rise; h <= 166; h++) {
        const radius = Math.hypot(d + 76, Math.max(h,0));
        const band = Math.floor(radius - 161);
        if (band < 0 || band > 21) continue;
        const joint = h < 0 ? (h+rise)/13 : Math.atan2(h, d + 76) * 13.32;
        const block = Math.floor(joint);
        const quirk = [0,1,3,2,-1,-2,1,0,0,0,0,0,0,0,1,-2,0,2,1,-1,1,-2][band];
        let tone = depth < 8 ? 2 + Math.floor((depth + 8) / 7) : 6 + quirk;
        if (depth < 8 && [4,-5].includes(depth)) tone -= 2;
        // Molduras en la transición del tramo recto a la curva del coro.
        if (h < 0 && (h > -7 || h < -rise+6)) {
          tone = (depth<8 ? 2 : 4) + [2,-1,1,2,0,-1][(h+rise)%6];
        }
        if (joint - block < .065) tone -= 3;
        else if (joint - block < .135) tone++;
        if (grain(block,u > 0 ? 8 : 13) < .32) tone--;
        if (grain(u,h) > .85) tone++;
        if (d < 5 + band / 8) tone += d === 5 ? -2 : 2;
        c.fillStyle = tones[Math.max(0, Math.min(9,tone))];
        c.fillRect(120 + u + depth, 272 + Math.floor((depth-u)/2) - 92 - h, 1, 1);
      }
    }
  }
}

// Sombra sobre la piedra, sin alterar los niveles de luz del sigilo.
export function aisle(c: Canvas) {
  for (let j = 0; j < 448; j++) for (let i = 0; i < 896; i++) {
    const x = (i - 448 + 2*j - 448)/64;
    const y = (448 - i + 2*j - 448)/64;
    if (Math.abs(x) > 8.5 || Math.abs(y) > 5.5) continue;
    // Cenefa de pizarra y ocre en las naves laterales. Rosetas de ocho puntas.
    const tx=Math.round(x*32), ty=Math.round(Math.abs(y)*32);
    const border=Math.min(257-Math.abs(tx),163-ty,ty-117);
    const dx=Math.abs((tx+288)%64-32), dy=Math.abs(ty-140);
    const radius=Math.min(Math.max(dx,dy), (dx+dy)*.707);
    if(border>=0 || Math.abs(ty-26)<=3){
      const edge=border<0?Math.abs(ty-26):Math.min(border,Math.abs(border-6));
      const bay = Math.floor((tx+288)/64);
      const rosette=radius<13 && border>=0 && bay%2===0;
      const tile=rosette ? radius<4?5:radius<6?1:radius<9?3:radius<11?4:1 :
        edge===0?1:edge===1?4:edge<4?2:
        bay%2 && (dx+dy===7 || dx+dy===10 || dx+dy<3) ? 3 : 0;
      c.globalAlpha=tile === 0 ? .34 : .43 + grain(Math.floor(i/7),Math.floor(j/4))*.24;
      c.fillStyle=['#322736','#2c2230','#613537','#9d693f','#d4a467','#ebc789'][tile];
      if((tx+16)%32===0 || (ty+16)%32===0)c.fillStyle='#241e2a';
      c.fillRect(i,j,1,1);
    }
    const base = Math.hypot(Math.abs(x)-5, Math.abs(y)-3);
    const shade = Math.min(.61, .095*Math.max(0,Math.abs(y)-.8) + .43*Math.max(0,1-base));
    c.fillStyle = '#181329';
    c.globalAlpha = shade;
    c.fillRect(i,j,1,1);
  }
  c.globalAlpha = 1;
  const pool = c.createRadialGradient(640,320,8,640,320,102);
  pool.addColorStop(0,'#ffb94768');
  pool.addColorStop(1,'#e9822800');
  c.fillStyle = pool;
  c.fillRect(538,218,204,204);
}

// El origen local de la talla está en el borde oriental, hacia la sacristía.
// Cada columna se dibuja desde el reverso hasta el plano dorado de la talla.
function reredos(c: Canvas, block: ReturnType<typeof joinery>) {
  block(-12,-37,10,74,39,2,oak);
  block(-11,-36,8,72,41,6,oak);
  block(-12,-37,10,74,47,2,brass);
  for (let v=-33;v<=33;v+=6) block(-3,v-1,1,2,43,2,brass);
  const panels = [
    { v:-29, half:6, height:50, robe:'#942738' },
    { v:-16, half:7, height:62, robe:'#35648a' },
    { v:0, half:10, height:80, robe:'#741e30' },
    { v:16, half:7, height:62, robe:'#9f3427' },
    { v:29, half:6, height:50, robe:'#345563' },
  ];
  for (const {v, half, height, robe} of panels) {
    for(let u=-11;u<=-5;u++) for(let j=-half;j<=half;j++){
      const d=Math.abs(j);
      const peak=height-Math.floor(.78*d+.06*d*d);
      const x=96+u-v-j, base=164+Math.floor((u+v+j)/2)-49;
      for(let z=0;z<=peak;z++){
        const edge=Math.min(half-d,peak-z,z);
        const gold=brass[grain(j+v,z)>.63?5:4];
        let color = edge===0?'#472029':edge===1?gold:edge===2?'#723922':
          (j+z)%8===0 && (j-z)%8===0 ? '#daa14e' : robe;
        if(!v && edge>2){
          const ring=Math.hypot(j,(z-48)*.7);
          if(Math.abs(ring-6)<.7)color='#be7b38';
          if((d<=1&&z>=12&&z<=62)||(d<=6&&Math.abs(z-48)<=1))
            color=j===-1||z===49?'#fff5b4':gold;
          if(z===11&&d<=5||z===12&&d<=3)color=gold;
        } else if(v && edge>2){
          const head=height-21;
          const halo=Math.hypot(j,(z-head)*.72);
          if(halo<=4)color=halo>3?'#a5642e':'#f6c559';
          if(d<=2&&z>=head-3&&z<=head+2)color=j===2?'#a0512f':'#ffd396';
          if(z===head+3&&d<3 || j===-2&&Math.abs(z-head)<3)color='#592e26';
          if(z<head-3&&z>5&&d<Math.min(5,2+(head-z)/4))
            color=d===0||d===4?gold:j<0?'#382637':'#e0ad77';
          if(j>=0&&j<=2&&z>=head-13&&z<=head-9)color='#fff1bc';
        }
        c.fillStyle=u===-5?color:peak===z?brass[4]:oak[u===-11?0:2];
        c.fillRect(x,base-z,1,1);
      }
    }
    const tip=49+height;
    block(-10,v-2,6,4,tip-1,3,brass);
    block(-8,v-1,2,2,tip+2,v?5:12,brass);
    if(!v)block(-8,-5,2,10,tip+8,2,brass);
    for(const a of [-half,half]){
      block(-6,v+a-1,3,2,49,height-7,oak);
      block(-3,v+a-1,1,1,49,height-6,brass);
      block(-6,v+a-1,4,2,49+height-8,2,brass);
    }
  }
}

// La nave avanza en +u. Sobre el borde posterior (u=10..18), dos
// montantes y ménsulas dejan abierta la vista de la mesa desde la cámara.
export const retabloLift = 34;
function sanctuaryFrame(c: Canvas, block: ReturnType<typeof joinery>){
  for(const sign of [-1,1]){
    const v=sign*33;
    block(9,v-4,9,8,39,3,oak);
    block(9,v-4,9,8,42,2,brass);
    block(11,v-3,6,6,44,23+retabloLift,oak);
    block(16,v-1,2,2,44,23+retabloLift,brass);
    for(let i=0;i<10;i++){
      const length=6+Math.floor(i*i/10);
      block(10,sign>0 ? v+3-length : v-3,7,length,60+retabloLift+i,1,i===8?brass:oak);
    }
    block(9,v-4,9,8,69+retabloLift,2,brass);
  }
  // Avanzar 22 píxeles en u y elevar 32 proyecta el zócalo en (+22,-21).
  c.save();
  c.translate(22,-21-retabloLift);
  reredos(c,block);
  c.restore();
}

export function altarpiece(c: Canvas) {
  c.translate(0,16+retabloLift);
  const block=joinery(c,96,164);
  // Tres escalones bajos. La primera nariz acaba antes del centro del paso.
  for(let i=0;i<3;i++){
    const a=23-i*4,b=47-i*4;
    block(3-a,-b,a*2,b*2,i*3,3,ashlar);
    for(let v=-b+12;v<b;v+=17)block(3+a,v,1,1,i*3,2,ashlar);
  }
  block(-11,-37,28,74,9,27);
  for(let x=-48;x<54;x++){
    const side=x < -20;
    const base=164+Math.floor(Math.min(74+x,34-x)/2);
    const u=side ? x+48 : x+20;
    for(let z=10;z<=36;z++){
      const d=Math.abs(u%15-7);
      const trim=z===12 || z===32 || u%15===0 || Math.abs(d+Math.abs(z-22)-6)<1;
      const cross=d<2 && z>=18 && z<=26 || d<=3 && z===24;
      c.fillStyle=trim||cross ? brass[grain(x,z)>.54?5:3] :
        ['#691724','#9d2630','#8b1924','#a93232'][Math.floor(u/3)%4];
      if(z>=33)c.fillStyle=ashlar[u%4===0?4:6];
      c.fillRect(96+x,base-z,1,1);
    }
  }
  const linen=['#71452c','#a97948','#cba270','#edd19f','#f4e1ba','#fff3ce','#fff6da'];
  block(-12,-38,30,76,36,3,linen);
  for(const sign of [-1,1]) for(const i of (sign>0 ? [0,1,2] : [2,1,0])){
    const u=sign>0 ? -9+i*2 : 3-i, v=sign*(34-i*6);
    const x=96+u-v, foot=164+Math.floor((u+v)/2)-39;
    const y=foot-38+i*6;
    block(u-2,v-2,4,4,39,2,brass);
    c.fillStyle='#653822';c.fillRect(x-1,y+4,3,foot-y-5);
    c.fillStyle='#ffce62';c.fillRect(x,y+4,1,foot-y-6);
    c.fillRect(x-3,y+15,7,2);
    c.fillStyle='#fff0b0';c.fillRect(x-1,y+2,3,13);
    const glow=c.createRadialGradient(x,y,0,x,y,19);
    glow.addColorStop(0,'#ffb527cf');glow.addColorStop(1,'#ff8b1000');
    c.fillStyle=glow;c.fillRect(x-19,y-19,38,38);
    c.fillStyle='#ffffd9';c.fillRect(x-1,y-2,3,5);c.fillRect(x,y-5,1,4);
  }
  block(-3,0,12,16,39,2);
  block(-2,0,11,15,41,1,linen);
  block(-2,7,11,1,42,1);
  block(2,-14,6,6,39,2,brass);
  block(4,-12,2,2,41,6,brass);
  block(2,-14,6,6,47,4,brass);
  sanctuaryFrame(c,block);
}
// La última lanceta proyecta hacia las gradas. Las juntas de la rejilla
// interrumpen la luz, también en las losas contiguas al altar.
export function vespers(c: Canvas) {
  for (let x = -260; x < 28; x++) for (let y = -16; y < 112; y++) {
    const gx = x/2 + y;
    const gy = y - x/2;
    const across = gx + gy*.29;
    const width = 12 + gy*.065;
    if (gy < 18 || gy >= 204 || Math.abs(across) >= width) continue;
    const lead = Math.floor(across / width * 12);
    if (lead % 6 === 0 || Math.floor(gy) % 23 < 2) continue;
    const joint = Math.floor(gx+16)%32 === 0 || Math.floor(gy+16)%32 === 0;
    c.globalAlpha = (joint ? .055 : .32 + grain(x,y)*.16) *
      Math.sin((gy-18)*Math.PI/186) * (1-(across/width)**4);
    c.fillStyle = glass[(Math.floor(gy/23) + Math.floor((lead+12)/6))%glass.length];
    c.fillRect(260+x,16+y,1,1);
  }
}
// Carpintería en perspectiva 2:1. El eje u avanza hacia la nave,
// el eje v recorre el largo de las tablas. Una unidad es un píxel nativo.
const oak = ['#251821','#42232a','#643526','#87482c','#ac6536','#cf9051','#ebbc76'];
const ashlar = ['#382c38','#53404a','#715858','#907462','#b79778','#d1b993','#f2d6a5'];
const brass = ['#46232a','#723823','#a45925','#bb772d','#df9c38','#f5c668','#fff1ac'];
function joinery(c: Canvas, cx: number, cy: number) {
  function block(u: number,v: number,w: number,l: number,z: number,h: number,p = oak) {
    for(let x=u-v-l;x<u+w-v;x++){
      const front = Math.min(2*(v+l)+x,2*(u+w)-x);
      const back = Math.max(2*v+x,2*u-x);
      const y = Math.floor(front/2);
      const edge = x===u+w-v-l || x===u-v-l || x===u+w-v-1;
      for(let j=Math.floor(back/2)-h;j<=y;j++){
        const top = j<=y-h;
        const line = top ? Math.floor(j-x/2) : y-j;
        const worn = grain(Math.floor(x/4),line+z) > .72;
        const t = top ? j===y-h ? 6 : worn ? 5 : 4 :
          edge || j===y ? 0 : (x<u+w-v-l ? 3 : 2) + (worn ? 1 : 0);
        c.fillStyle=p[t];
        c.fillRect(cx+x,cy+j-z,1,1);
      }
    }
  }
  return block;
}

// Retranqueo en el eje de la nave, dentro de la misma losa de interacción.
export const pewSetback = 12;
export function pew(c: Canvas, variant: number) {
  const block = joinery(c,56,60);
  for(let i=-34;i<34;i++){
    c.fillStyle='#160f1d77';
    c.fillRect(56-i-12,60+Math.floor(i/2)-4,28,9);
  }
  for(const v of [-32,-2,28]) block(-9,v,20,5,0,10);
  block(-10,-32,4,64,7,17);
  for(let i=-30;i<30;i++){
    const y=57+Math.floor(i/2);
    const panelWidth = [12,15,20][variant%3];
    const d=Math.floor(12*Math.abs((i+30)%panelWidth/panelWidth-.5));
    for(let z=12;z<=22;z++){
      const edge=Math.min(5-d,22-z-Math.floor(d*.8),z-12);
      const carving = variant%3===2 && d+Math.abs(z-16)===3;
      c.fillStyle=oak[carving?5:edge===0?4:edge===1?0:grain(i,z+variant)>.64?3:2];
      c.fillRect(50-i,y-z,1,1);
    }
  }
  block(-12,-34,7,68,23,3);
  block(-6,-34,18,68,8,3);
  for(let i=-33;i<=33;i++)for(let u=-5;u<12;u++){
        const worn = Math.abs(i+variant*6-15)<12 && Math.abs(u-4)<5;
    const vein = grain(Math.floor((i+variant)/8),u+variant*11);
    c.fillStyle=oak[u===2||u===9?1:vein>.76 && worn?5:vein>.56?4:variant%2?2:3];
    c.fillRect(56+u-i,49+Math.floor((i+u)/2),1,1);
  }
  for(const v of [-35,30]){
    block(-12,v,25,5,1,13);
    block(-13,v,9,5,12,16);
    block(-14,v-1,11,7,26,2,brass);
    block(-11,v+1,5,3,28,4);
    block(8,v,6,5,12,5);
    block(-9,v,22,5,15,2);
  }
  if(variant===1 || variant===4){
    block(-4,7,11,9,12,2);
    block(-3,7,10,9,14,1,ashlar);
    block(-4,7,11,9,15,1);
  }
}

export function organ(c: Canvas) {
  const block=joinery(c,68,148);
  // Zócalo, caja de viento, bastidor y castillos de tubos.
  block(-10,-44,23,88,0,5);
  block(-9,-42,19,84,5,29);
  for(let v=-42;v<42;v+=14) {
    block(10,v,2,13,6,23);
    block(12,v+2,1,9,9,17);
  }
  block(-10,-44,24,88,30,4);
  block(-9,-41,13,82,34,32);
  for(const v of [-39,-20,0,20,39]){
    const h = v===0 ? 93 : Math.abs(v)>25 ? 84 : 72;
    block(-8,v-10,13,20,40,h-40);
    for(let i=-2;i<=2;i++){
      const x=68+7-v+i*4, base=148+Math.floor((7+v-i*4)/2);
      const height=h-5-Math.abs(i)*6;
      for(let z=36;z<=height;z++){
        const lip=z===height || z===44;
        c.fillStyle=lip?'#f2d594':'#47404a';
        c.fillRect(x-1,base-z,4,1);
        c.fillStyle=z===45 || z===46 ? '#322531' : z<43 ? '#b77a3b' : '#f1dfba';
        c.fillRect(x,base-z,1,1);
        c.fillStyle=z===45?'#322531':'#aba293';
        c.fillRect(x+1,base-z,1,1);
      }
    }
    block(-10,v-11,20,22,h,3);
    block(-9,v-10,18,20,h+3,2,brass);
    block(-6,v-7,13,14,h+5,3);
    block(-3,v-2,6,4,h+8,5,brass);
    for(const dv of [-10,9])block(8,v+dv,4,2,34,h-34);
  }
  block(5,-44,9,88,34,3,brass);
  block(10,-21,13,42,11,3);
  for(let i=-18;i<18;i+=2){
    block(12,i,10,2,14,1,ashlar);
    if(![0,6].includes((i+18)%14))block(12,i,5,1,16,1);
  }
  // Salterio abierto sobre el atril.
  for(let i=-10;i<=10;i++) for(let z=0;z<12;z++){
    c.fillStyle=i===0?'#97683b':z%3===1 && Math.abs(i)<9 && grain(i,z)>.27?'#663c31':'#ffe6b1';
    c.fillRect(82-i,132+Math.floor(i/2)-z+Math.floor(Math.abs(i)/6),1,1);
  }
}
