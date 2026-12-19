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

// Los módulos opacos se suben al lienzo de una vez. Los detalles con veladuras
// conservan la composición alfa del pincel normal.
const colors = new Map<string, number>();
// Aplicar el acabado al RGBA original (alfa 0 o 255) antes de enviarlo al lienzo.
type FinishPixels = (image: ImageData) => void;
export function surface(ctx: Canvas, finishPixels?: FinishPixels) {
  const {width, height} = ctx.canvas;
  const image = ctx.createImageData(width, height);
  const put: Pixel = (x, y, color) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    let rgb = colors.get(color);
    if (rgb === undefined) {
      rgb = parseInt(color.slice(1), 16);
      colors.set(color, rgb);
    }
    const offset = (y * width + x) * 4;
    image.data[offset] = rgb >> 16;
    image.data[offset + 1] = (rgb >> 8) & 255;
    image.data[offset + 2] = rgb & 255;
    image.data[offset + 3] = 255;
  };
  return {put, finish: () => {
    finishPixels?.(image);
    ctx.putImageData(image, 0, 0);
  }};
}

export function field(x: number, y: number, scale: number): number {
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
const ashlar = ['#312432','#47363b','#5b4545','#725956','#86695d','#9f806e','#b89a80','#c6ab94'];
const galleryStone = ['#241f2b','#322937','#403540','#50404a','#624e4f','#795c52','#906e59','#ac8768'];
const stone = ['#49353a','#594143','#71504b','#845e50','#986e56','#b38462','#ca9b75','#e5b68b']
const oak = ['#211722','#33202a','#43272a','#57312d','#693b31','#814836','#985738','#b9784a']
const lime = ['#674644','#876050','#a87960','#b08a72','#bc9885','#c6a392','#cdab98','#d6b49f']
const shade = ['#53393e','#754f46','#926550','#997463','#a27e70','#ae8a7b','#b79283','#c19b88']

export function pavement(ctx:Canvas,gx:number,gy:number,clay:boolean, finishPixels?: FinishPixels){
 const {put, finish} = surface(ctx, finishPixels)
 const palette=clay?['#48343c','#594149','#644f50','#725957','#795f5b','#846961','#907469','#9d8172','#b49881']:
 ['#352c36','#493e48','#56484c','#625557','#705e5c','#786961','#897469','#968275','#ad9582']
 for(let x=0;x<64;x++){
  const h=Math.ceil(Math.min(x+1,64-x)/2)
  for(let y=16-h;y<16+h;y++){
   const u=32*gx+y-16+(x+.5)/2,v=32*gy+y+16-(x+.5)/2
   const size=clay?16:24,row=Math.floor(v/size),w=clay?16:32,a=u+(clay?0:row%2*14)
   const col=Math.floor(a/w),i=mod(a,w),j=mod(v,size)
   const grain=field(u,v,2),cloud=field(u,v,7),piece=field(col+67,row,1)
   const chip=grain*.6+field(u,v,3)*.4
   const edge=Math.min(i,j),split=!clay&&piece<.16&&Math.abs(i-16)<.6
   let tone=Math.floor(2.5+piece*1.6+cloud*1.9+grain*.95)
   if(edge<1||split||edge<2&&chip<.22)tone=chip<.33?0:chip>.65?3:1
   else if(edge<2&&chip>.3)tone+=chip>.68?2:1
   else if(Math.min(w-i,size-j)<1.6&&chip<.52)tone--
   if(clay&&Math.min(u,v,224-u,224-v)<39)tone--
   put(x,y,palette[Math.min(8,Math.max(0,tone))])
  }
  for(let i=0;i<4;i++)put(x,16+h+i,palette[i===0?2:1])
 }
 finish();
}
function timber(t:number,z:number){
 const n=field(t/5,z+Math.sin(t/8)*.5,1.4)
 return oak[z===0||z===8?0:z===7?5:z===1?1:Math.floor(1.35+n*4+.55*Math.sin(z*3+t/9))]
}
function plaster(t:number,z:number,dark:boolean,plane:number){
 const s=t+plane*67+(dark?351:0)
 const speck=field(s,z,1.45),bloom=field(s,z,5),age=field(s,z,13)
 const wear=age*.48+bloom*.30+speck*.22-Math.max(0,23-z,z-62)*.008
 if(z>=75)return timber(t,z-75)
 const joint=mod(t+Math.floor(z/10)*11,23)
 if(z<10||wear<.208){
   let value=Math.floor(2.7+field(Math.floor((t+Math.floor(z/10)*11)/23),Math.floor(z/10),1)*1.8+speck)
   if(joint===0||z%10===0)value=1
   else if(joint===1||z%10===9)value++
   return stone[Math.max(0,value-(dark?1:0))]
 }
 const raw=wear<.295?1:wear<.351?2:wear<.37?6:Math.floor(3.55+age*1.4+bloom*1.4+speck)
 const shadow=z>68?Math.floor((z-67)/2):z<15?1:0
 return (dark?shade:lime)[Math.max(0,Math.min(7,raw-shadow))]
}

// Proyección 2:1. Cada bloque conserva la huella y los 84 píxeles de
// altura del muro original. Los brazos se solapan únicamente en el nudo.
export function wall(ctx: Canvas, gx: number, gy: number, mask: number, portal = false, height = 84, masonry = false, gallery = false, coping = false, finishPixels?: FinishPixels) {
  const {put, finish} = surface(ctx, finishPixels);
  function block(u: number, v: number, endU: number, endV: number) {
    for (let x = u - endV; x < endU - v; x++) {
      const dark = x >= endU - endV;
      const front = Math.min(2 * endV + x, 2 * endU - x - 1);
      const back = Math.max(2 * v + x, 2 * u - x - 1);
      const base = 84 + Math.floor(front / 2);
      const t = dark ? gy * 32 + endU - x - 1 : gx * 32 + endV + x;
      const r = mod(t - 16, 192);
      const dist = Math.min(r, 192 - r);
      for (let z = 0; z < height; z++) {
        let color = masonry ? '' : plaster(t, z, dark, dark ? gx : gy);
        if (masonry) {
          const row = Math.floor(z / 12);
          const joint = mod(t + row * 13, 27);
          const grain = field(t, z, 2);
          const tone = (dark ? 2 : 3) + Math.floor(field(t - joint, row, 2) * 2 + grain * .9);
          color = ashlar[z % 12 === 0 || !joint ? 1 : z % 12 === 11 || joint === 1 ? tone + 1 : tone];
          if (gallery) {
            // Sombra bajo la cubierta y humedad que asciende por el zócalo.
            const damp = field(t, z, 7);
            const shade = z < 5 + damp * 11 ? 2 : z > 65 || damp < 0.26 ? 1 : 0;
            const edge = z % 12 === 0 || !joint ? -2 : z % 12 === 11 || joint === 1 ? 1 : 0;
            color = galleryStone[Math.max(0, tone + edge - shade + (grain > 0.76 ? 1 : 0))];
          }
        }
        else if (dist <= 12 && z < 76) {
          const grain = field(t, z / 7, 1.45);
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
        if(!masonry && dist<=16 && z<75 && gx===0 && gy===0 && mask===6){
          let value=dark?3:5
          if(z%10===0||dist===16)value=1
          else if(z%10===9||dist===15)value++
          else if(field(t,z,3)<.33)value--
          color=stone[value]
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
      for (let y = Math.floor(back / 2)+(84-height); y <= base - height; y++) {
        const uWorld = gx * 32 + y + x / 2;
        const vWorld = gy * 32 + y - x / 2;
        const along = mask === 5 ? vWorld : uWorld;
        if (coping) {
          const joint = mod(Math.floor(along + height - 84), 16);
          const cap = ['#766354', '#a28c71', '#b69e80', '#c4ae90', '#d2bc9e'];
          put(32 + x, y, cap[!joint ? 0 : y === base - height ? 4 : 1 + Math.floor(field(along, y, 2) * 3)]);
          continue;
        }
        const across = mask === 5 ? uWorld : vWorld;
        const grain = field(along / 6, across, 1.65);
        put(32 + x, y, y === base - height ? oak[4] : oak[Math.floor(1.45 + grain * 3.2)]);
      }
    }
  }
  if (height < 50 && portal) {block(0,7,5,25);block(27,7,32,25);finish();return}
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
  finish();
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
        const tone = 
          y === front ? 6 : y === back ? 2 : 3 + Math.floor(3 * grain);
        put(center + x, ground + y - high, colors[Math.min(7, tone + light)]);
      }
    }
  }
  return { put, box };
}

// Coordenadas en píxeles de la proyección local. El dibujo de luz se queda bajo
// los muebles y las figuras. La ventana y el tablero tienen su propio relieve.
function pixel(c:Canvas,x:number,y:number,color:string){c.fillStyle=color;c.fillRect(Math.floor(x),Math.floor(y),1,1)}
export function windowStone(c:Canvas,night:boolean){
 for(let x=-19;x<=19;x++)for(let z=-3;z<49;z++){
   const v=Math.max(0,z-29),r=Math.hypot(x,v*.88),dx=x-4
   let color
   if(z<2)color=z===1?'#ffd18c':z===0?'#d29659':z===-3?'#583835':'#936149'
   else if(r>16)continue
   else if(r>=11){
    const seam=v?Math.atan2(v*.88,x)*7/Math.PI%1<.072:z%10===0
    color=seam?'#583b39':r>15?'#765044':r<12?'#d6a276':z%10===9?'#d2a176':(Math.floor(z/10)+1)%2?'#a87858':'#b28464'
   }else if(Math.hypot(dx,Math.max(0,z-28))<7.3){
    color=night?(z>26?'#293763':z>13?'#50659d':'#7a83aa'):(z>24?'#b8d5ef':z>13?'#f9e6cd':'#fff9ce')
    if(z<8+3*Math.sin(x/2))color=night?'#192240':'#ad8b70'
    if(dx===-1||z===22)color=night?'#171626':'#6d4031'
    if(dx===0&&!night)color='#ffe199'
   }else color=night?'#463343':r>9?'#9c5e40':x<0?(z%10===0?'#b37349':'#ffb65f'):'#ffde88'
   pixel(c,x+20,51-z-x/2,color)
 }
}
export function shadow(c:Canvas, bordersOnly=false){
 c.translate(240,96)
 const area=(x:number,y:number,w:number,h:number,alpha:number)=>{
  for(let i=-w;i<=w;i++)for(let j=-h;j<=h;j++){
   const d=Math.abs(i/w)+Math.abs(j/h)
   if(d<1)pixel(c,x+i,y+j,'rgba(28,16,30,'+(alpha*Math.min(1,(1-d)*3))+')')
  }
 }
 for(let x=-173;x<=173;x++)for(let y=8;y<184;y++){
   const u=y+x/2,v=y-x/2,d=Math.min(u-8,v-8,184-u,184-v)
   if(d<0||d>22)continue
   pixel(c,x,y,'rgba(34,21,34,'+(.56*Math.pow(1-d/22,1.7))+')')
 }
 if(bordersOnly)return
 area(84,75,60,30,.43);area(85,75,48,23,.32)
 area(-44,60,52,27,.52);area(-36,77,24,12,.46)
 area(-124,98,33,16,.55)
 for(const [x,y] of [[37,65],[94,94],[123,79],[-85,63],[-59,76],[-12,52],[-51,78],[-26,77],[-38,84]])area(x,y,8,4,.43)
 // Estera de esparto. Flecos, dos bandas de lana y bordes desiguales.
 for(let u=-21;u<21;u++)for(let v=-10;v<10;v++){
   const x=41+u-v,y=98+Math.floor((u+v)/2)
   let k=Math.abs(u),color
   if(k>18){if(v%3===0)continue;color='#784533'}
   else if(k>16||k===13)color=v%2?'#843e32':'#6a302d'
   else if(k===16||k===14)color='#bc8350'
   else color=['#86522f','#996436','#a47040','#ac7745','#935e33'][Math.abs((u+v*3)%5)]
   if(v===9||v===-10)color='#61392d'
   pixel(c,x,y,color)
 }
}
export function daylight(c:Canvas){
 c.translate(240,96)
 // Mancha de sol entre las patas del escritorio y el umbral.
 for(let x=-116;x<86;x++)for(let y=25;y<162;y++){
  const along=(x+55)*.5+(y-55),across=x+55-(y-55)*.84
  const side=Math.abs(across),fall=Math.max(0,1-Math.abs(along-58)/84)
  const haze=fall*Math.max(0,1-side/61)
  if(haze>0)pixel(c,x,y,'rgba(255,176,87,'+(.17*haze)+')')
  const s=y-.38*x
  if(side>28||s<91||s>128||Math.abs(s-108)<1.9||Math.abs(across)<3||Math.abs(across)>24)continue
  let a=.56*Math.min(1,(s-91)/3,(128-s)/4,(24-side)/2,(side-3)/2)
  if(y<85&&x<-18)a*=.35
  if((y+x/2)%16<1||(y-x/2)%16<1)a*=.54
  pixel(c,x,y,'rgba(255,200,119,'+a+')')
 }
}
export function lightCone(c:Canvas){
 for(let x=0;x<104;x++)for(let y=0;y<113;y++){
   const q=x-39-(y-45)*.38,d=Math.abs(q)
   if(y<45||d>15+y*.11||y>95+Math.abs(q)*.4)continue
   const alpha=(1-(y-45)/65)*(d<2?.08:.36)
   pixel(c,x,y,'rgba(255,185,87,'+alpha+')')
 }
}
export function jug(c:Canvas){
 const ash=['#261b24','#40232a','#5a2e2a','#754132','#96503a','#b26943','#dc925e']
 for(let y=0;y<16;y++){
   const half=[4,4,3,3,4,5,6,6,6,6,6,5,5,4,4,3][y]
   for(let x=-half;x<=half;x++){
    let t=x===-half||x===half||y===15?0:x<-half+2?3:x<0?5:x<2?4:x<4?3:2
    if(y===0||y===4)t=2
    if(y===1&&Math.abs(x)<4)t=1
    if(y===2)t=5
    if(y>6&&y<10&&x===-3)t=6
    pixel(c,30+x,y+1,ash[t])
   }
 }
 for(let y=0;y<8;y++)for(let x=0;x<6;x++){
  const r=Math.hypot((x-1)*1.25,y-3.5)
  if(r>=2.2&&r<4)pixel(c,34+x,5+y,r>3?'#422028':'#a35c3a')
 }
}

export function books(c:Canvas){
 const put:Pixel=(x,y,k)=>pixel(c,x,y,k)
 for(let x=0;x<38;x++){
   const y=44+Math.floor(x/2)
   for(let j=0;j<13;j++)put(x,y+j,'#24142166')
   if((x>=5&&x<9)||(x>=27&&x<31)){
    for(let j=0;j<10;j++)put(x,y+j,j===9?'#251922':x%3?'#57302a':'#381e24')
   }
   for(let n=0;n<9;n++)put(x+3,y+n,n===0||n===8?'#231623':n===5?'#b56b40':n<5?'#773e2a':'#492325')
 }
 const covers=['#603332','#663b28','#583026','#633039','#463131']
 for(let i=0;i<5;i++){
   const x=8+i*4,y=48+2*i,h=[15,13,16,12,13][i]
   for(let j=0;j<10;j++)for(let n=0;n<h;n++){
    const spine=j<=3
    put(x+j,y-n-(spine?0:Math.floor((j-3)/2)),j===0||j===9||n===0?'#281923':n===h-1?'#ba8856':n===h-2?'#362027':spine&&(n===3||n===h-5)?'#ae7648':spine?covers[i]:'#351f24')
   }
   for(let j=0;j<9;j++)for(let v=0;v<=2;v++){
    put(x+j,y-h+1-Math.floor(j/2)+v,v===1?'#bd915c':'#45232a')
   }
 }
 for(let x=-4;x<=4;x++)for(let y=0;y<8;y++)
  put(34+x,60-y-Math.floor(Math.abs(x)/3),y===7?'#bc7943':y===6?'#321e20':x<0?'#82492b':'#4a2720')
 for(let x=-3;x<=3;x++)put(34+x,52,'#331e20')
}
export function chest(ctx:Canvas){
 const {box,put}=joinery(ctx,32,40)
 box(-10,-8,20,16,0,1,Array(8).fill('#24192577'))
 box(-9,-7,18,14,1,12);box(-10,-8,20,16,12,15)
 for(let i of [-7,6])for(let n=-7;n<=8;n++){
  put(32+i-n,25+Math.floor((i+n)/2),'#382733')
  put(33+i-n,25+Math.floor((i+n)/2),'#574344')
 }
 for(let x=23;x<26;x++)for(let y=30;y<35;y++)put(x,y,x===24&&y===32?'#deb576':'#27222b')
 for(let n=0;n<3;n++){
   const x=17+n*5,y=28+Math.floor(n*2.5)
   for(let j=0;j<9;j++)put(x,y+j,'#321d25')
 }
 for(let n=-7;n<=7;n++)for(let j=-2;j<=2;j++)if(Math.abs(n)+Math.abs(j)*2<8)put(31+n,25+j,'#311b22ac')
 for(let i=0;i<15;i++){
   put(14+i,25+(i>>1),'#aa633a')
   put(14+i,28+(i>>1),'#251620')
 }
 for(let i=0;i<6;i++)for(let j=0;j<8;j++)put(21+i,28+j+(i>>1),i===0||i===5||j===7?'#21151e':(i===2&&j===3)?'#bf996d':'#47363a')
 ctx.save();ctx.translate(0,8);jug(ctx);ctx.restore()
}

export function taper(c:Canvas){
 for(let x=-5;x<=5;x++)for(let y=-2;y<=2;y++)if(Math.abs(x)+2*Math.abs(y)<7)
   pixel(c,x+7,20+y,y===-1?'#c08c4b':y>=1?'#271826':'#7a4d34')
 for(let y=8;y<20;y++)for(let x=6;x<9;x++)pixel(c,x,y,x===6?'#9a735c':x===8?'#deac60':'#ffe19b')
 for(let y=0;y<8;y++){
  pixel(c,7,8-y,'#fff6bb')
  if(y<5){pixel(c,6,8-y,'#ffb940');pixel(c,8,8-y,'#ff9b32')}
 }
}

export function shutter(put: Pixel) {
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
