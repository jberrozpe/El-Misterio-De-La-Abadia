// Los cuatro pupitres de Tercia en C3. Las coordenadas de la mesa y del
// asiento difieren en (+1,+1), es decir, 32 píxeles hacia abajo en pantalla.
export function deskAt(x: number, y: number) {
  if (y !== 20 && y !== 26) return;
  if (x === 57) return 'copy';
  if (x === 61) return 'paint';
}

type Canvas = CanvasRenderingContext2D;
const chestnut = ['#271b23','#45252a','#623424','#88452b','#ac6237','#cf9056','#efbb75'];
const paper = ['#613829','#865439','#b78a58','#d7af72','#edce90','#ffe4aa','#fff1c9'];
const metal = ['#281e29','#453138','#725135','#986333','#b78a40','#e6b959','#ffe9a1'];

function carpenter(c: Canvas, cx: number, cy: number, north = false) {
  const rect = (x: number,y: number,w: number,h: number,color: string) => {
    c.fillStyle=color;
    c.fillRect(cx+x,cy+y,w,h);
  };
  // Tablones con dos caras, arista iluminada y vetas en el sentido de la madera.
  function plank(u: number,v: number,w: number,d: number,z: number,h: number,colors=chestnut) {
    for(let x=u-v-d;x<u+w-v;x++){
      const front=Math.floor(Math.min(2*(v+d)+x,2*(u+w)-x)/2)-z;
      const back=Math.floor(Math.max(2*v+x,2*u-x)/2)-z-h;
      const seam=x===u-v-d || x===u+w-v-1 || x===u+w-v-d;
      for(let y=back;y<=front;y++){
        const wear=((Math.floor(x/5)+y*13+z*3+(north?7:0))&7)<2?1:0;
        const tone=y<front-h?4+wear:y===front-h?6:
          seam || y===front?0:(x<u+w-v-d?3:2)+wear;
        rect(x,y,1,1,colors[tone]);
      }
    }
  }
  return {rect,plank};
}

export function desk(c: Canvas, paint: boolean, north: boolean) {
  const {rect,plank}=carpenter(c,44,52,north);
  for(let x=-37;x<=37;x++){
    const r=Math.floor((38-Math.abs(x))*.5);
    rect(x,4-r,1,2*r,'#190f206b');
  }
  for(const u of [-15,12]) for(const v of [-15,12]){
    plank(u,v,4,4,0,17);
    plank(u-1,v-1,6,6,1,3);
  }
  plank(-15,12,31,3,7,3);
  plank(12,-15,3,30,7,3);
  plank(-18,-18,36,36,13,5);
  plank(-19,-19,38,38,18,2);
  // Repisa del fondo, luz de trabajo y tintero o conchas de pigmentos.
  plank(-18,-18,7,35,20,3);
  const lamp=23;
  const base=-22;
  rect(lamp-4,base,9,2,metal[3]);
  rect(lamp-2,base-3,5,4,metal[4]);
  rect(lamp-1,base-13,3,10,paper[5]);
  rect(lamp-1,base-17,2,4,'#fff6b4');
  rect(lamp,base-19,1,3,'#ffb449');
  const glow=c.createRadialGradient(44+lamp,base+36,1,44+lamp,base+36,13);
  glow.addColorStop(0,'#ffb635a8');
  glow.addColorStop(1,'#ff9b2600');
  c.fillStyle=glow;
  c.fillRect(31+lamp,base+23,26,26);
  const jars=paint?['#24699b','#b13d24','#d59f30']:['#211829','#563538'];
  jars.forEach((color,i)=>{
    const x=-23+i*7,y=-21-i*3;
    rect(x-3,y-2,6,5,chestnut[0]);
    rect(x-3,y-2,6,3,paper[3]);
    rect(x-2,y-2,4,2,color);
    rect(x-2,y+1,2,1,paper[5]);
  });
  // Códice abierto. El eje de la encuadernación cae hacia el asiento.
  for(let x=-18;x<=22;x++) for(let y=-32;y<=-3;y++){
    const u=Math.floor((x+3+y+30)/1.5);
    const v=y+30-Math.floor(u/2);
    if(u<0 || v<0 || u>26 || v>14)continue;
    let color=paint?'#263247':'#572429';
    if(u>0 && u<26 && v>0 && v<14){
      color=paper[u===13?2:v===1?6:v===13?3:u<13?5:4];
      if(v%2===1 && v>1 && v<13 && u%13>2 && u%13<11 && (u+v)%8!==0)
        color=v===3?'#a43320':'#664735';
      if(u>=3 && u<=6 && v>=3 && v<=6)
        color=u===3 || v===3 ? metal[5] : paint?'#215292':'#a52e20';
      if(paint && u>=15 && u<=23 && v>=3 && v<=10)
        color=u===15 || u===23 || v===3 || v===10 ? metal[5]:
          Math.abs(u-19)+Math.abs(v-7)<3?'#ffbf45':'#325586';
    }
    rect(x,y,1,1,color);
    if(v===14)rect(x,y+1,1,2,paper[2]);
  }
  rect(-4,-9,2,6,'#ad2c28');
  // Asiento bajo solidario del pupitre, sin otra losa de colisión.
  rect(-11,27,22,4,'#20122055');
  for(const x of [-9,7]) rect(x,20,3,9,chestnut[1]);
  plank(18,18,12,12,5,3);
  plank(17,17,14,14,8,2);
}

// El brazo y la herramienta comparten origen. La punta queda sobre la página derecha.
export function writingHand(c: Canvas, paint: boolean) {
  const sleeve=paint?'#354e68':'#776049';
  const pixel=(x:number,y:number,w:number,h:number,color:string)=>{
    c.fillStyle=color;
    c.fillRect(x,y,w,h);
  };
  for(let y=13;y<26;y++){
    const x=13-Math.floor((y-13)/2);
    pixel(x-3,y,7,1,'#291c21');
    pixel(x-2,y,5,1,sleeve);
    pixel(x-2,y,1,1,paint?'#577591':'#bca689');
  }
  pixel(9,12,5,4,'#563528');
  pixel(10,12,4,3,'#ecba80');
  for(let i=0;i<11;i++){
    pixel(9+i,14-i,2,1,paint?'#78452c':'#563423');
    if(!paint && i>4 && i<10){
      pixel(7+i,13-i,6,2,'#694633');
      pixel(8+i,13-i,4,2,'#fff8df');
    }
  }
  pixel(9,14,2,2,paint?'#19478c':'#271f26');
  pixel(12,11,2,2,'#ffcd97');
}

const leather = ['#291921','#461824','#68212c','#842830','#a13b32','#c26a43','#e4a654'];

// Pergaminos enrollados, paralelos a los cantos de la tabla.
function roll(c: Canvas, x: number, y: number, length: number, dir: number) {
  for (let i=0;i<length;i++) {
    const top = y-Math.floor(i/2);
    for(let j=0;j<6;j++){
      const tie = i === Math.floor(length*.42) || i === Math.floor(length*.42)+1;
      c.fillStyle=(tie ? leather : paper)[[2,5,6,4,3,1][j]];
      c.fillRect(x+dir*i,top+j,1,1);
    }
  }
  for(let i=-2;i<=2;i++) for(let j=-2;j<=2;j++){
    const r=i*i+j*j;
    if(r>6) continue;
    c.fillStyle=paper[r<=1 ? 1 : r<=4 ? 5 : 3];
    c.fillRect(x+i,y+j+3,1,1);
  }
}

// Coordenadas locales respecto al pie del mueble, antes del zoom.
export function studySurface(id: string, x: number, y: number) {
  if (id === 'registro_prestamos')
    return Math.abs(y+32+x/2)<=17 && Math.abs(y+32-x/2)<=13;
  if (id !== 'pigmento_atril') return false;
  const u=Math.floor((x+y+59)/1.5), v=u-x-5;
  return u>=0 && u<=35 && v>=0 && v<=24;
}

export function lectern(c: Canvas, stained: boolean) {
  const {rect,plank}=carpenter(c,44,68);
  for(let x=-26;x<=26;x++){
    const r=13-Math.floor(Math.abs(x)/2);
    rect(x,4-r,1,2*r,'#1b11216c');
  }
  plank(-12,-12,24,24,0,4);
  plank(-10,-10,20,20,4,3);
  plank(-6,-6,12,12,7,14);
  for (const z of [8,12,16,20]) plank(-7,-7,14,14,z,2,z===12?metal:chestnut);
  plank(-10,-10,20,20,22,3);
  // Plano inclinado. El nervio central es de madera descubierta.
  for(let x=-30;x<=30;x++) for(let y=-53;y<=-6;y++){
    // El borde posterior queda por debajo del asiento de Lope.
    const u=Math.floor(stained ? (y+44+(x+5)*.58)/1.08 : (x+y+59)/1.5),v=u-x-5;
    if(u<0 || u>35 || v<0 || v>24)continue;
    const edge=Math.min(u,35-u,v,24-v);
    let color=chestnut[edge===0?0:edge===1?6:edge===2?2:((v+u*7)%11<4?4:3)];
    if(v===24) rect(x,y,1,4,chestnut[1]);
    if(edge>3 && (u===11||u===24))color=chestnut[2];
    if(!stained && edge>5)color=leather[edge===6?5:3];
    if(stained && edge>3) {
      const blot = Math.hypot((u-20)*.69,v-13);
      if(blot<3+((u*7+v*5)%9)*.3 || (u===12&&v===8) || (u===25&&v===18))
        color=blot<2?'#191624':'#34202a';
    }
    if(edge===3 && (u===3||u===32) && (v===3||v===21))color=metal[6];
    rect(x,y,1,1,color);
  }
  for(let i=0;i<36;i++){
    const y=-30+Math.floor(i/2);
    rect(i-29,y,1,4,chestnut[1]);
    rect(i-29,y,1,1,chestnut[6]);
  }
}

export function documentTable(c: Canvas, ledger: boolean) {
  const {rect,plank}=carpenter(c,48,64);
  for(let x=-40;x<40;x++){
    const r=20-Math.floor(Math.abs(x)/2);
    rect(x,4-r,1,2*r,'#1a112166');
  }
  for(const u of [-18,14]) for(const v of [-14,10]){
    plank(u,v,5,5,0,21);
    plank(u-1,v-1,7,7,1,3);
  }
  plank(-18,10,37,4,7,3);
  plank(14,-14,4,29,7,3);
  plank(-20,-16,40,32,17,6);
  plank(-23,-18,46,36,23,3);
  if(!ledger){
    for(let i=0;i<3;i++){
      plank(-3,-8,18,18,26+i*4,4,i===1?leather:chestnut);
      plank(-2,-7,17,17,27+i*4,2,paper);
    }
    for(let i=0;i<3;i++)roll(c,24+i*6,39-i*4,18,1);
    return;
  }
  // Registro en piel, cintas de lectura y cadena de custodia.
  plank(-18,-12,36,26,26,3,leather);
  for(let i=0;i<2;i++){
    const start=-16+i*17;
    plank(start,-11,16,24,29,3,paper);
    for(let v=-10;v<12;v++)for(let u=1;u<15;u++){
      let color=paper[u===1 || u===14 ? 4:6];
      if(v===-8 || u===4)color='#ad5540';
      else if(v>-7 && v%3===0 && (u+v*3)%7!==0 && !(i && v===3 && u>4))color='#795139';
      rect(start+u-v,Math.floor((start+u+v)/2)-32,1,1,color);
    }
  }
  rect(-14,-24,2,11,leather[4]);
  for(let i=0;i<=14;i++){
    const x=6+i,y=-16+Math.round(Math.sin(Math.PI*i/14)*12-i*.48);
    rect(x,y,2,3,'#2b2023');
    if(i%2===0)rect(x,y,1,1,metal[5]);
  }
  plank(16,-5,5,6,26,2,metal);
  roll(c,31,34,14,1);
}

// Dos caras independientes para poder ver los lomos desde la nave y el pasaje.
export function shelves(c: Canvas, gx: number, gy: number) {
  const {rect,plank}=carpenter(c,36,105);
  const bindings=['#963f2b','#682635','#654134','#366266','#af703f','#393349','#967447'];
  const seed=gx*7+gy*11;
  const height=gy===32?52:gy===24||gx===57?67:82;
  const walnut=['#221720','#341d22','#4b2824','#673528','#83432b','#a96840','#d2995c'];
  plank(-16,-16,32,32,0,4,walnut);
  plank(-15,-15,30,30,0,height);
  for(const side of [-1,1]){
    const panel=(side===1 && gx===57) || (side===-1 && gy===21);
    for(let u=0;u<31;u++){
      const x=side*u, y=15-Math.floor(u/2);
      for(let z=4;z<height;z++){
        const level=Math.floor((z-4)/15), row=(z-4)%15;
        const id=(seed+level*13+side*7+50);
        const width=3+id%3;
        const index=Math.floor((u+id%width)/width);
        const spine=(u+id%width)%width;
        const top=9+(index*7+id)%4;
        let color='#271b23';
        if(row<top && (index+id)%13!==0){
          color=bindings[(index*5+id)%bindings.length];
          if(spine===0) color='#2e1f26';
          else if(row===2 || row===top-2)color=(id+index)%3?metal[3]:paper[4];
          else if(spine===1 && row===5)color=paper[3];
        }
        // Cuadernillos tendidos, atados de pergamino y cajones de archivo.
        if((id%4===0 || gy===32) && u<17 && row<12){
          const inset=3+(id+Math.floor(row/4))%3;
          color=u<inset || u>15 || row>9 ? walnut[0] :
            row%4===0 ? bindings[id%7] : row%4===3 ? walnut[1] : paper[3+((u+id)%3===0?0:1)];
        }
        if(id%5===1 && row<12){
          const radius=Math.hypot((u+2)%7-3,(row+1)%6-3);
          color=radius>2.7 ? walnut[0] : radius<1 ? walnut[2] : paper[radius>2?2:row%6<2?5:4];
        }
        if((level===0 && (gy!==18 || gx===56)) || (gy===24 && level===1)){
          const inset=Math.min((u-2)%13,12-(u-2)%13,row,11-row);
          color=walnut[inset<=0?1:inset===1?5:3];
          if(row===6 && Math.abs((u-2)%13-6)<3)color=metal[4];
          if(row===5 && (u-2)%13===6)color=metal[6];
        }
        if(row>=12)color=walnut[[1,4,6][row-12]];
        if(panel){
          const d=Math.abs((u-3)%12-6);
          const rim=Math.min(z-10,height-9-z-Math.floor(d*d/4),5-d);
          color=walnut[rim===0?5:rim===1?1:rim>1?2+(d%2):3];
          if(z===9 || z===height-7)color=walnut[5];
          if(z===8 || z===height-8)color=walnut[1];
        }
        if(u<3 || u>=28)color=walnut[u===0 || u===30?1:u===1?5:3];
        if((u===1||u===29) && (z===7 || z===height-5))color=metal[5];
        rect(x,y-z,1,1,color);
      }
      if(side===1)rect(x,y-height,1,height,'#16132638');
    }
  }
  plank(-16,-16,32,32,height,3,walnut);
  plank(-17,-17,34,34,height+3,2,walnut);
  if(gy===24 || gx===55){
    roll(c,34,102-height,17,-1);
    roll(c,41,101-height,17,-1);
    roll(c,37,97-height,17,-1);
  } else if(gy===32 || gx===57){
    plank(-6,-10,18,14,height+5,4,leather);
    plank(-5,-9,17,13,height+6,2,paper);
    c.translate(-3,-4);
    plank(-9,-7,18,14,height+5,4,leather);
    plank(-8,-6,17,13,height+6,2,paper);
    plank(-2,-2,4,4,height+9,1,metal);
    c.translate(3,4);
  }
}

// Ventanas al claustro. La cara interior está nueve píxeles por delante del eje.
export const westWindows = [22,23,26,27];

export function lancet(c: Canvas, night: boolean) {
  const ashlar=['#332535','#51383a','#77574a','#a47758','#c19b73','#ebc890'];
  for(let u=-15;u<=15;u++){
    const d=Math.abs(u), base=104+Math.floor(u/2);
    const top=80-Math.floor(d*.67+.059*d*d);
    for(let z=12;z<=top;z++){
      const rim=Math.min(15-d,top-z,z-12);
      let color=ashlar[[1,4,5,3,2,0,1][rim]??0];
      if(rim>=6) {
        const diamond=(a:number)=>Math.abs(a%14)<1;
        const lead=diamond(z+u*2) || diamond(z-u*2) || z===36 || z===37 || z===54;
        color=night ? (lead?'#1e2136':z>53?'#41547b':'#354663') :
          lead?'#796151':z>55?'#bbdcdf':z>37?'#ffe9b0':'#fff6ca';
        if(rim===6)color=night?'#23314c':'#d99b58';
      }else if(z>54 && (d+z)%8===0)color=ashlar[1];
      c.fillStyle=color;
      c.fillRect(41-u,base-z,1,1);
    }
    for(let z=8;z<=14;z++){
      c.fillStyle=ashlar[[0,2,3,3,5,5,4][z-8]];
      c.fillRect(43-u,base+1-z,1,1);
    }
  }
}

export function lightThroughGlass(c: Canvas) {
  // Haz sobre el suelo. Las interrupciones siguen las juntas de la sillería.
  for(let x=0;x<272;x++)for(let y=0;y<148;y++){
    const u=x/2+y-32, v=y-x/2;
    const cross=v+u*.16;
    const d=Math.abs(cross);
    if(u<9 || u>228 || d>22)continue;
    const fade=Math.min(1,(u-9)/30,(228-u)/54);
    const seam=(Math.floor(u+16)%32===0 || (Math.floor(v+16)+960)%24===0);
    const bar=Math.abs(u-91)<3 || Math.abs(u-154)<3;
    const edge=Math.min(1,Math.max(0,(14-d)/4));
    c.globalAlpha=fade*(.085*(1-d/22)+(bar || seam ? .04 : .41)*edge);
    c.fillStyle=u>154?'#ffe3a2':'#ffce77';
    c.fillRect(x,y,1,1);
  }
  c.globalAlpha=1;
}

// Tapiz de paso. Tres estrellas de ocho puntas entre cenefas de lana.
function southRug(u: number,v: number) {
  const a=Math.abs(Math.floor(u+64)), b=Math.abs(Math.floor(v-160));
  if(a>99 || b>43)return;
  const d=Math.min(94-a,43-b);
  if(d<0)return a>97+b%3 || b%4<2 ? undefined : '#bf9869';
  const gold='#ce9955', linen='#e3bc7d', ink='#282233', blue='#34414c', wine='#803733';
  if(d<=2 || d===11 || d===14)return ink;
  if(d===3 || d===10 || d===13)return gold;
  if(d<10){
    const along=94-a<43-b?b:a+3;
    const leaf=Math.abs(along%10-5)+Math.abs(d-6);
    return leaf===3?linen:leaf<3?wine:blue;
  }
  const x=Math.abs((a+26)%52-26);
  const star=Math.min(Math.max(x,b)*1.4,x+b);
  if(star<5)return linen;
  if(star<9)return wine;
  if(star<11 || (star>=19 && star<21))return gold;
  if(star<19)return star<14?ink:blue;
  if(star<23)return ink;
  if(Math.abs(x-22)+Math.abs(b-22)<4)return gold;
  return wine;
}

export function floorDetail(c: Canvas) {
  // Coordenadas locales con origen en el centro de la sala de 11 × 15.
  for(let x=0;x<832;x++)for(let y=0;y<416;y++){
    const u=(x-416)/2+y-208,v=y-208-(x-416)/2;
    const edge=Math.min(176-Math.abs(u),240-Math.abs(v));
    if(edge<0)continue;
    const yarn=southRug(u,v);
    if(yarn){
      c.fillStyle=yarn;
      c.globalAlpha=.72+((x*13+y*7)%11)*.018;
      c.fillRect(x,y,1,1);
      continue;
    }
    const border=Math.abs(edge-28);
    if(border<=5){
      const inlay=border<1 || border>3;
      c.fillStyle=inlay?'#37262b':'#ba8550';
      c.globalAlpha=inlay ? .57 : .37;
      c.fillRect(x,y,1,1);
    }
    const shade=Math.max(0,1-edge/60);
    if(shade>0){
      c.globalAlpha=.5*shade*shade;
      c.fillStyle='#160f20';
      c.fillRect(x,y,1,1);
    }
  }
  c.globalAlpha=1;
}

// La sombra sigue el mueble; se guarda aparte para que nunca tape al jugador.
export function shadow(c: Canvas) {
  c.save();
  c.scale(1,.5);
  const grad=c.createRadialGradient(64,64,5,64,64,64);
  grad.addColorStop(0,'#110e21ac');
  grad.addColorStop(.55,'#1c10274a');
  grad.addColorStop(1,'#23132500');
  c.fillStyle=grad;
  c.fillRect(0,0,128,128);
  c.restore();
}
