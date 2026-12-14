// Coordenadas en píxeles de la proyección local. El dibujo de luz se queda bajo
// los muebles y las figuras. La ventana y el tablero tienen su propio relieve.
function pixel(c,x,y,color){c.fillStyle=color;c.fillRect(Math.floor(x),Math.floor(y),1,1)}
export function windowStone(c,night){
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
export function shadow(c){
 c.translate(240,96)
 const area=(x,y,w,h,alpha)=>{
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
export function daylight(c){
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
export function lightCone(c){
 for(let x=0;x<104;x++)for(let y=0;y<113;y++){
   const q=x-39-(y-45)*.38,d=Math.abs(q)
   if(y<45||d>15+y*.11||y>95+Math.abs(q)*.4)continue
   const alpha=(1-(y-45)/65)*(d<2?.08:.36)
   pixel(c,x,y,'rgba(255,185,87,'+alpha+')')
 }
}
export function corridor(c){
 c.translate(360,120)
 for(let x=-319;x<=240;x++)for(let y=90;y<375;y++){
   const u=y+x/2,v=y-x/2-192
   if(v<8||v>38||u<16||u>=400)continue
   const d=Math.min(Math.abs(u-64),Math.abs(u-256))
   let a=.44*(38-v)/30
   if(d<12)a*=.26
   pixel(c,x,y,'rgba(28,16,26,'+a+')')
 }
}
export function jug(c){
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

export function books(c){
 const put=(x,y,k)=>pixel(c,x,y,k)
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
export function taper(c){
 for(let x=-5;x<=5;x++)for(let y=-2;y<=2;y++)if(Math.abs(x)+2*Math.abs(y)<7)
   pixel(c,x+7,20+y,y===-1?'#c08c4b':y>=1?'#271826':'#7a4d34')
 for(let y=8;y<20;y++)for(let x=6;x<9;x++)pixel(c,x,y,x===6?'#9a735c':x===8?'#deac60':'#ffe19b')
 for(let y=0;y<8;y++){
  pixel(c,7,8-y,'#fff6bb')
  if(y<5){pixel(c,6,8-y,'#ffb940');pixel(c,8,8-y,'#ff9b32')}
 }
}
