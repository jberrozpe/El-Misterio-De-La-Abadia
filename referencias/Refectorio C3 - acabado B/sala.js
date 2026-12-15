const ctx=vista.getContext('2d'),atlas=new Image(),base=document.createElement('canvas')
base.width=1100;base.height=660
let g,seed,slot=1,zoom=3,t=0,x=40,y=6,face=2,walk=0,keys={},flags={},done=false
const rand=()=>((seed=seed*16807%2147483647)/2147483647)
const pt=(a,b)=>[Math.round(311+(a-b-36)*32),Math.round(225+(a+b-43)*16)]
function r(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
function line(x,y,X,Y,c){let n=Math.max(Math.abs(X-x),Math.abs(Y-y),1);for(let i=0;i<=n;i++)r(x+(X-x)*i/n,y+(Y-y)*i/n,1,1,c)}
function poly(p,c){for(let j=Math.min(...p.map(a=>a[1]));j<Math.max(...p.map(a=>a[1]));j++){
let hits=[];p.forEach(([a,b],i)=>{let [u,v]=p[(i+1)%p.length];if((b>j)!=(v>j))hits.push(Math.round(a+(u-a)*(j-b)/(v-b)))})
hits.sort((a,b)=>a-b);for(let i=0;i<hits.length;i+=2)r(hits[i],j,hits[i+1]-hits[i],1,c)}}
function oval(x,y,w,h,c){for(let i=-h;i<=h;i++){let b=Math.round(w*Math.sqrt(1-i*i/(h+.35)**2));r(x-b,y+i,b*2+1,1,c)}}
function at(a,b,fn){g.save();g.translate(...pt(a,b));fn();g.restore()}
const wood=['#271823','#42212a','#66312b','#82432d','#a86239','#d59556','#fac783'],stone=['#332938','#59454a','#786260','#93776a','#b99b80','#d5b68f','#f3d09f']
function box(u,v,w,d,z,h,p=wood){
let X=u-v,Y=(u+v)/2-z
for(let i=-d;i<w;i++){
let a=Math.floor(Y+Math.max(i,-i)/2)-h,b=Math.floor(Y+Math.min(i+2*d,2*w-i)/2)-h
r(X+i,a,1,b-a+1,p[4]);r(X+i,b,1,h+1,p[0]);r(X+i,b+1,1,h-1,p[i<w-d?3:2]);r(X+i,b,1,1,p[5]);if(i==w-d)r(X+i,b+1,1,h-1,p[1])}}
function wall(n,flip){
g.save();if(flip)g.scale(-1,1)
for(let i=0;i<n;i++)for(let j=0;j<90;j++){
let k=(i+(Math.floor(j/10)%2)*12)%25, seam=j%10===0||k===0
let l=(flip?33:39)+Math.floor(rand()*4)+Math.sin(Math.floor((i+(Math.floor(j/10)%2)*12)/25)*37+Math.floor(j/10)*7)*3+(seam?-10:j%10===9?6:0)-Math.max(0,12-j)
let vein=Math.sin(i*.22+j*.39)+Math.cos(j*.7-i*.15)
let chip=(i*173+j*89+i*j*47)%113
l+=vein*1.25+(chip<5?-5:chip>108?4:0)
if((k<3||j%10<2)&&chip<17)l-=5
if(j<10+vein*3)l-=5
r(i,Math.floor(i/2)-j,1,1,'hsl('+(18+vein*3)+' 16% '+l+'%)')}
for(let i=0;i<n;i++){let j=Math.floor(i/2);r(i,j-6,1,7,'#3c303d88');r(i,j-7,1,1,'#b89979');r(i,j-90,1,7,'#462930');r(i,j-88,1,1,'#a9643c')}
// Bandeau de pierre taillée avec larmier, sous les appuis.
for(let i=0;i<n;i++){
 let y=Math.floor(i/2)
 r(i,y-15,1,5,'#301e3157');r(i,y-16,1,2,i%27?'#977660':'#554148')
 r(i,y-17,1,1,i%27?'#c6a381':'#72564c')
}
g.restore()}
function windowArch(){
for(let i=-19;i<=19;i++){
let a=Math.abs(i),j=Math.floor(i/2),top=j-59-Math.floor(Math.sqrt(380-i*i))
r(i,top,1,j-19-top,'#443037')
for(let k=top+1;k<j-20;k++)r(i,k,1,1,stone[3+((a<17?1:0))+((Math.floor((k-j)/9)+a)%13===0?1:0)])
if(a<14){let q=j-59-Math.floor(Math.sqrt(196-i*i));r(i,q,1,j-22-q,'#402e31')
if(i>-9&&i<13)r(i,q+3,1,j-26-q,slot===2?'#535883':i%10===0?'#ab8057':i%5===0?'#ebbf7d':'#fff0c1')}
}
for(let i=-19;i<=19;i++){let b=Math.floor(i/2)-59-Math.floor(Math.sqrt(380-i*i));if(i%6===0)line(i,b,Math.round(i*.75),b+4,stone[1]);else r(i,b,1,1,stone[5])}
for(let i=-22;i<=22;i++){
 let j=Math.floor(i/2),top=j-59-Math.floor(Math.sqrt(500-i*i))
 let inner=Math.abs(i)<14?j-59-Math.floor(Math.sqrt(196-i*i)):j-21
 for(let k=top;k<inner;k++){
 let a=Math.abs(i),joint=k<j-59?Math.abs(Math.sin(Math.atan2(i,j-k-59)*9))<.086:(j-k)%10===0
 r(i,k,1,1,stone[joint?1:k===top?5:a>20?2:((k*17+i*31)&15)<3?3:4])
 }
 if(Math.abs(i)<13&&i>-9)for(let k=j-58;k<j-25;k++)if((i*2+k-j)%12===0||(i*2-k+j)%12===0)r(i,k,1,1,slot===2?'#35324c':'#d3a773')
}
for(let s of [-1,1]){r(s*18-4,s*9-60,9,3,stone[2]);r(s*18-4,s*9-60,9,1,stone[5])}
for(let j of [-55,-39])line(-9,j-5,12,j+6,'#856344')
box(-19,-1,38,6,19,3,stone)
}
function build(){
g=base.getContext('2d');seed=817
g.fillStyle='#211d28';g.fillRect(0,0,1100,660)
for(let a=33;a<=56;a++)for(let b=2;b<=9;b++)at(a,b,()=>{
let L=37+rand()*6-(b>6||a<37||a>53?10:0)
for(let i=-32;i<32;i++){let h=16-Math.floor(Math.abs(i+.5)/2)
for(let j=-h;j<h;j++){let v=L+rand()*3+(j===-h?-6:j===h-1?4:0)+Math.sin(i*.27+j*.51)*.8
r(i,j,1,1,'hsl(17 10% '+v+'%)')}}
for(let i=0;i<18;i++)r(rand()*30-15,rand()*12-6,2,1,i%2?'#38263938':'#ffdfaa20')
})
at(36.5,1.5,()=>{wall(544,false);wall(160,true)})
for(let a of [40.7,44.5,48.5,52])at(a,1.5,()=>{
windowArch()
if(slot!==2)for(let i=0;i<4;i++){let k=i*7-12
poly([[k,-22+k/2], [k+6,-19+k/2],[k-85,101+k/2],[k-91,98+k/2]],slot?'#ffe19725':'#ffdaa316')
poly([[k-25,10+k/2],[k-19,13+k/2],[k-83,94+k/2],[k-89,91+k/2]],slot?'#ffde8d38':'#f3d6a228')}
})
// Jambas del paso de cocina y umbral de la galería.
at(36.5,4,()=>{for(let i=-20;i<=20;i++){let j=-Math.floor(i/2)
r(i,j-50,1,51,stone[Math.abs(i)>16?4:1]);if(Math.abs(i)<16)r(i,j-46,1,47,"#251e29")}
for(let j=-22;j<=22;j++){let v=-Math.floor(j/2)-48,h=Math.floor(Math.sqrt(529-j*j)*.68);r(j,v-h,1,h+1,j%7===0?stone[2]:stone[4]);if(Math.abs(j)<16)r(j,v-Math.floor(h*.65),1,Math.floor(h*.65)+3,'#251e29')}
for(let i=0;i<32;i++)r(-15-i,Math.floor(i/2)-39,1,46,i%6?wood[2]:wood[1])
for(let j of [-40,-12]){line(-46,j+23,-15,j+8,'#25202b');line(-46,j+24,-15,j+9,'#695856')}
oval(-39,-6,3,3,'#d7a650');oval(-39,-6,2,2,wood[1])})
for(let a=37;a<=53;a++)if(a!==45)at(a,7,()=>{
box(-16,-16,32,14,-13,17,stone)
for(let i=-14;i<18;i++){let b=Math.floor(i/2)-5;r(i,b+2,1,16,i===-14||i===2?stone[1]:stone[2]);r(i,b+9,1,1,stone[1]);r(i,b+10,1,1,stone[3])}
box(-16,-16,32,14,4,4,wood)
for(let i=-16;i<16;i++)for(let j=-16;j<-2;j++)r(i-j,Math.floor((i+j)/2)-8,1,1,wood[j%6===0?1:rand()<.16?3:2])
})
at(45,7,()=>{for(let j=0;j<3;j++)box(-16,-16+j*10,32,10,-3,4,stone)})
for(let b=2;b<=6;b++)at(54,b,()=>box(-16,-16,12,32,-8,16,stone))
}
function person(id,dir,f=0,sit=false){
oval(0,0,10,4,'#1e14225c')
g.drawImage(atlas,dir*128+32*f,id*44,32,sit?32:44,-16,sit?-32:-39,32,sit?32:44)
}
function column(){
oval(0,0,27,13,'#23172755')
for(let [z,w,h] of [[0,19,5],[5,16,3],[8,14,3],[11,12,64],[75,14,4],[79,17,5],[84,20,4]]) {
for(let i=-w;i<=w;i++){let b=Math.round(Math.sqrt(w*w-i*i)/2)-z
r(i,b-h,1,h+1,stone[i<-w*.8?2:i<-w*.4?4:i<w*.25?3:i<w*.8?2:1])
for(let k=0;k<h;k++)if(Math.abs((i*73+k*43+z*23+i*k)%23)<3)r(i,b-k,1,1,'#ffdea327')
if(z===79){let h2=3+Math.round(2*Math.cos(i*1.1));r(i,b-h2,1,h2,'#43263675');r(i,b-h2,1,1,stone[5])}
for(let j=12;j<h;j+=13){r(i,b-j,1,1,'#39233080');r(i,b-j+1,1,1,'#ffdea330')}}
oval(0,-z-h,w,w/2|0,stone[4])}
box(-13,-13,26,26,88,4,stone);box(-16,-16,32,32,92,3,stone)
for(let i=-31;i<32;i++){let h=16-Math.abs(i*.5);for(let j=-Math.floor(h);j<h;j++)r(i,j-95,1,1,Math.abs((i*57+j*79+i*j)%43)<3?stone[3]:Math.abs(i)+Math.abs(j)*2>28?'#e7c09088':'#856d634f')}
for(let k of [-1,1])for(let i=0;i<32;i++){
 let q=-79-Math.floor(i/2),j=i%8
 r(k*i,q,1,1,stone[5]);r(k*i,q+2,1,2,stone[1])
 if(i<24){let l=Math.abs(j-4)
 r(k*i,q+4,1,10-l,stone[l===4?1:l===3?4:2]);r(k*i,q+6+l,1,3,stone[l===0?5:3])}
}
for(let i=-13;i<=13;i++){let q=-73+Math.floor(Math.sqrt(196-i*i)/2);r(i,q,1,2,stone[1]);r(i,q,1,1,stone[5])}}
// Cartones del frontal, el códice y las manos del lector.
function pulpit(){
 oval(-3,4,34,13,'#21132480')
 box(-15,-15,30,30,0,4)
 box(-13,-13,26,26,4,28)
 for(let sign of [-1,1]){
  g.save();g.scale(sign,1)
  for(let i=0;i<26;i++){
   let foot=8-Math.floor(i/2),j=i%13,k=Math.abs(j-6)
   r(i,foot-28,1,29,wood[sign===1?2:3])
   if(k<5){
    let h=21-Math.floor(k*k*.32)
    r(i,foot-h,1,h-3,wood[5]);r(i,foot-h+1,1,h-5,wood[0])
    if(k<4)r(i,foot-h+3,1,h-8,wood[sign===1?1:2])
    if(k<2)r(i,foot-15+k,1,6-2*k,'#cc8743')
   }
   if(k===6)r(i,foot-26,1,25,wood[1])
   if(k===5)r(i,foot-26,1,24,wood[5])
   r(i,foot-2,1,1,wood[5])
  }
  g.restore()
 }
 box(-15,-15,30,30,30,3);box(-16,-16,32,32,33,2)
 // Marquesina inclinada con canto de cuero y herrajes
 for(let i=-21;i<=21;i++){
  let a=Math.abs(i),q=Math.floor(a*.29)
  r(i,-54+q,1,25,wood[0]);r(i,-53+q,1,21,wood[3])
  r(i,-31+q,1,1,wood[5])
  if(a>17)continue
  r(i,-52+q,1,21,'#65232a');r(i,-51+q,1,18,'#c58244')
  if(a>15)continue
  r(i,-51+q,1,17,a<2?'#b88043':a>13?'#dfb578':'#ffdf9a')
  r(i,-50+q,1,14,a<2?'#dca961':'#fff0c1')
  for(let k=0;k<5;k++)if(a>=3&&a<14&&(a+3*k)%11!==0)
   r(i,-48+q+2*k,1,1,k===0?'#ab4232':'#82543a')
 }
 r(-13,-45,4,5,'#aa3427');r(-12,-44,2,2,'#ffd366')
 r(2,-35,2,11,'#952430');r(2,-25,2,1,'#ffb554')
 if(slot===1){
  for(let s of [-1,1]){
   let i=s*10+(s===1?Math.round(Math.sin(t*2)*2):0)
   poly([[s*4,-60],[s*7,-59],[i+s*3,-54],[i+s*2,-51],[i-s*3,-51],[s*4,-55]],'#241b26');line(s*6,-58,i,-53,'#56414a');r(i-3,-54,6,5,'#31222a');r(i-2,-51,5,2,'#fff0b8')
   r(i-2,-49,5,3,'#a46742');r(i-2,-49,4,2,'#ffd39a');r(i-s,-48,2,4,'#efb67a')
  }
 }
 if(!done){let h=Math.round(1.5*Math.sin(t*4))+3;line(15-h,-35,15+h,-35,'#ffd064');line(15,-35-h,15,-35+h,'#fffbd4')}
}
function diner(id){
 let k=Math.pow(Math.max(0,Math.sin(t*1.65+id*3.8)),3)
 g.translate(5,-4+Math.round(k))
 oval(0,-6,10,4,'#24151cd6')
 // Espalda curvada, cogulla y antebrazo extendido hacia la escudilla.
 let cloth=['','#684933','#2e573f','#394965','','#42522c','#775933','','#473832','#812936','#33314a','#473533','#3d3030'][id]
 let hand=14-Math.round(k*7),lift=Math.round(k*3)
 g.drawImage(atlas,7*128,id*44+9,32,20,-16,-29,32,20)
 poly([[-8,-15],[5,-16],[9,-7],[6,-4],[-8,-6]],'#281d24')
 poly([[-7,-15],[4,-15],[7,-8],[3,-6],[-7,-7]],cloth)
 line(-5,-14,-6,-8,'#ffdb913d');line(0,-13,2,-7,'#1e11255c')
 line(-7,-15,5,-14,'#debd85')
 poly([[3,-23],[7,-23],[hand,-26-lift],[hand+2,-21-lift],[8,-16],[4,-17]],'#251821')
 line(6,-20,hand,-24-lift,cloth);line(6,-19,hand,-23-lift,cloth)
 r(hand,-26-lift,3,3,'#efb881');line(hand+1,-25-lift,hand+5-Math.round(k*4),-32+lift,'#d7ad71')
 g.drawImage(atlas,7*128,id*44,32,16,-14+Math.round(k),-36+Math.round(k*2),32,16)
 line(-5,-19,0,-15,'#20151c80');line(0,-15,6,-19,'#21172799')
 line(-6,-21,0,-18,'#f9d69266');line(0,-18,6,-21,'#24151e99')
}
function bowl(x,y){
 oval(x-2,y+2,9,3,'#2c152599');oval(x,y+2,6,3,'#4e2430')
 oval(x,y+1,7,3,'#ab5032');oval(x,y,7,3,'#f0b575');oval(x,y,6,2,'#632e25')
 if(slot===1){oval(x,y,5,1,'#ca7227');r(x-3,y,2,1,'#939243');r(x+1,y-1,2,1,'#ffe099');r(x,y+1,2,1,'#f5a745')}
 r(x-5,y+3,4,1,'#e28d4c')
}
function jug(x,y){
 oval(x-2,y+1,8,3,'#26162587')
 oval(x+5,y-6,3,4,'#512227');oval(x+5,y-6,2,3,'#c67b4a');oval(x+5,y-6,1,2,'#623326')
 oval(x,y-5,5,6,'#56232a');oval(x-1,y-6,4,5,'#a44528');oval(x-2,y-7,2,4,'#d67a3e');r(x-3,y-14,6,6,'#923829');oval(x,y-14,4,2,'#e59855');oval(x,y-14,3,1,'#51232b')
 r(x-4,y-5,8,1,'#f1b273');r(x-4,y-4,8,1,'#76302b');r(x-3,y-9,1,2,'#ffe2a6')
}
function loaf(x,y){
oval(x,y,8,4,wood[1]);oval(x,y-2,8,4,'#bd682b');oval(x-1,y-3,6,3,'#f2ae4b')
for(let i=-4;i<=3;i+=3)line(x+i,y-5,x+i+2,y-2,'#ffe196')}
function furniture(a,n,bench){
let w=n*32-4,d=bench?10:29,h=bench?10:20,u=-14
for(let j of [u+6,u+w-12]){
oval(j+2,j/2+2,bench?12:19,bench?5:8,'#1a10219c')
box(j,-6,6,12,2,3)
box(j,-d/2|0,6,d,0,3);box(j+1,-4,4,8,3,h-3);box(j,-d/2|0,6,d,h-4,4)}
box(u+7,-2,w-14,4,4,4)
box(u,-Math.floor(d/2),w,d,h,4)
for(let j=-Math.floor(d/2);j<d/2;j++){
let q=Math.floor((u+j)/2)-h-4
line(u-j,q,u+w-j-1,q+(w/2)-1,j%7===0?wood[2]:j%7===1?wood[5]:wood[4])
for(let i=0;i<3;i++){let k=(j*j*2+i*26+a*6)%(w-14);line(u-j+k,q+k/2,u-j+k+10,q+k/2+5,'#58302a58')}}
for(let j=0;j<w;j++){
 let i=u+j,q=Math.floor((i+Math.floor(d/2))/2)-h-4,X=i-Math.floor(d/2)
 r(X,q+1,1,1,wood[5]);r(X,q+3,1,1,wood[1])
 if(j%23===5){r(X,q+2,2,2,wood[0]);r(X,q+2,1,1,stone[4])}
 if(j<5||j>w-6)r(X,q+1,1,3,wood[2])
 if(!bench){r(X,q+4,1,3,wood[2]);r(X,q+6,1,1,wood[3])}
}
if(bench)return
for(let j=0;j<w;j++){let i=j+u;for(let k=-13;k<=13;k++){let l=Math.abs(i+32*a+k*.5-32*(a+1.25));if(l<13&&slot!==2)r(i-k,(i+k)/2-h-4,1,1,l<9?'#ffda812f':'#ffb54521')}}
for(let i=0;i<n;i++){
let X=i*32,Y=i*16-25
if(slot===1||i===0)bowl(X-11,Y+3)
if((i===0&&a!==39)||i===n-1)jug(X+(i===0?-4:6),Y-3)
else if(slot===1&&i>0)loaf(X+4,Y-2)
if(slot===1){oval(X+5,Y+7,3,2,'#492027');r(X+2,Y+1,6,6,'#974930');oval(X+5,Y+1,3,1,'#ffc586');r(X+4,Y+1,3,1,'#552633')}
}}
// El atril se retrasa en diagonal hacia la tarima. La primera mesa y su banco avanzan juntos.
const lectX=38.5,lectY=2.5
const advance=a=>a===39?.25:0
const tables=[[39,[1,5,10]],[44,[2,3,6,9]],[50,[8,11,12]]],route=[[39,2],[45,2],[51,2],[52,3],[46,2]]
let tick=0,cx=39,cy=2,idx=0,wait=2,dir=2,cycles=0
function hora(i){slot=i;t=0;idx=0;cx=39;cy=2;wait=2;cycles=0;dir=2;build()}
function free(a,b){
if(b>6.28)return Math.abs(a-45)<.32&&b<8.4
if(a<36.72)return Math.abs(b-4)<.32&&a>34.8
return a<53.27&&b>1.72&&!(Math.abs(a-lectX)<.48&&Math.abs(b-lectY)<.48)&&![[42,4],[48,4]].some(([u,v])=>Math.abs(a-u)<.65&&Math.abs(b-v)<.65)&&!tables.some(([u,ids])=>a>u-.62&&a<u+ids.length-.38&&b>3.32+advance(u)&&b<5.43+advance(u))}
function angle(a,b){return (8+Math.round(Math.atan2(a+b,a-b)*4/Math.PI))%8}
function update(dt){
if(nota.open)return
if(!flags.p){t+=dt
if(slot===1){wait-=dt;if(wait<=0){
let [a,b]=route[(idx+1)%5],dx=a-cx,dy=b-cy,l=Math.hypot(dx,dy)
if(l<dt*1.7){cx=a;cy=b;idx=(idx+1)%5;if(!idx)cycles++;wait=2.8;dir=idx===3?4:3}
else{cx+=dx*dt*1.7/l;cy+=dy*dt*1.7/l;dir=angle(dx,dy)}}}}
let a=+(keys.d||keys.arrowright||0)-(keys.a||keys.arrowleft||0),b=+(keys.s||keys.arrowdown||0)-(keys.w||keys.arrowup||0)
if(a||b){face=angle(a,b);walk+=dt*9;let d=dt*3/Math.hypot(a,b)
if(free(x+a*d,y))x+=a*d;if(free(x,y+b*d))y+=b*d}else walk=0
}
function draw(){
let [px,py]=pt(x,y),W=vista.width,H=vista.height
g=ctx;g.setTransform(zoom,0,0,zoom,Math.floor(W/2)-px*zoom,Math.floor(H/2)+51*zoom-py*zoom);g.imageSmoothingEnabled=false
r(px-W,py-H,W*2,H*2,'#211d28');g.drawImage(base,0,0)
for(let a of [42,48])at(a,4,()=>poly([[-17,-6],[18,4],[-34,33],[-51,27]],'#2313214d'))
let items=[]
function add(a,b,fn,high=0,off=0){let [u,v]=pt(a,b)
items.push([v+off,()=>{at(a,b,()=>{if(high&&v>=py&&v-py<high+4&&Math.abs(px-u)<25)g.globalAlpha=.23;fn()})}])}
for(let a of [42,48])add(a,4,column,113)
at(38,2,()=>{box(-12,-12,24,24,0,22);for(let i=0;i<4;i++){box(-12,12+i*5,22,5,0,18-5*i);box(-13,12+i*5,23,6,18-5*i,1)}})
if(slot===1){
add(38,2,()=>{g.translate(0,-22);person(4,2)})
add(cx,cy,()=>{person(7,dir,wait>0?0:Math.floor(t*9)%4);bowl(0,-13);if(wait>0)line(3,-14,8,-19+Math.round(3*Math.sin(t*5)),wood[6])})
}
add(lectX,lectY,pulpit,58)
for(let [a,ids] of tables){
ids.forEach((id,i)=>{at(a+i,4+advance(a),()=>oval(-5,5,34,16,'#170f204f'));if(slot===1)add(a+i,5+advance(a),()=>{diner(id)})})
for(let row of [4,5]){let b=row+advance(a);let [u,v]=pt(a,b),mid=v+8*(ids.length-1)
items.push([v-9,()=>at(a,b,()=>{let near=py<=v+(px-u)/2+7&&px>=u-28&&px<u+32*ids.length
if(near&&v+(px-u)/2-py<43)g.globalAlpha=.78;furniture(a,ids.length,row===5)})])}}
add(x,y,()=>person(0,face,Math.floor(walk)%4),0,12)
items.sort((a,b)=>a[0]-b[0]).forEach(i=>i[1]())
if(slot!==2){
for(let a of [40.7,44.5,48.5,52])at(a,1.5,()=>{let light=g.createRadialGradient(0,-36,3,0,-36,80);light.addColorStop(0,slot?'#ffd47854':'#f9d79c2b');light.addColorStop(1,'#ffb35500');r(-80,-116,160,160,light)
poly([[-10,-25],[11,-15],[-76,95],[-109,82]],slot?'#ffdc8118':'#ffeeb509')})
let shade=g.createLinearGradient(0,0,-120,240);shade.addColorStop(0,'#1c102600');shade.addColorStop(1,'#1c102635');r(0,0,1100,660,shade)}
if(slot===2){let gradient=g.createRadialGradient(px,py,2,px,py,100);gradient.addColorStop(0,flags.f?'#ffa23a33':'#16142b81');gradient.addColorStop(1,'#10112eb8');r(px-W,py-H,W*2,H*2,gradient)
at(37,1.5,()=>{let l=g.createRadialGradient(0,-29,1,0,-29,103);l.addColorStop(0,'#ffb03d72');l.addColorStop(1,'#fc7f2000');r(-103,-132,206,206,l);oval(2,-20,3,4,'#352432');line(2,-19,-2,-23,'#d08845');r(-3,-29,3,7,wood[1]);r(-2,-28,1,6,wood[5]);oval(-2,-29,4,2,'#49302a');r(-6,-30,9,1,wood[6]);oval(-2,-34,2,4,'#ff912a');oval(-2,-33,1,3,'#fff0ab')})}
if(flags.c)for(let a=36;a<=54;a++)for(let b=2;b<=7;b++)if(!free(a,b))at(a,b,()=>poly([[0,-16],[32,0],[0,16],[-32,0]],'#ff463b66'))
if(flags.r)route.forEach(([a,b],i)=>{line(...pt(a,b),...pt(...route[(i+1)%5]),'#9ad792');at(a,b,()=>oval(0,0,3,2,'#fffada'))})
if(flags.v)at(38,2,()=>poly([[0,0],[110,26],[28,94]],'#fff29152'))
estado.textContent=performance.now()<hint?'Acércate al libro por la izquierda':['Tercia','Sexta','Maitines'][slot]+' · '+zoom+'× '+(flags.p?' · Pausa':'')+(reach()?' · E Leer':'')
}
function menu(){op.hidden=!op.hidden}
function reach(){return Math.hypot(x-lectX,y-lectY)<1.65&&y<3.8}
let hint=0;function read(){if(reach()){done=true;nota.showModal()}else {panel.hidden=false;op.hidden=false;hint=performance.now()+2400}}
onkeydown=e=>{let k=e.key.toLowerCase();if(k==='f1')e.preventDefault();if(nota.open||e.repeat)return;keys[k]=true
if(k==='f1')menu();if(k==='h')panel.hidden=!panel.hidden;if('123'.includes(k))hora(+k-1)
if(k==='e')read();if(k==='home'){x=40;y=6;face=2}
if('cvrfp'.includes(k))flags[k]=!flags[k];if(['+','=','-'].includes(k))zoom=Math.max(2,Math.min(4,zoom+(k==='-'?-1:1)))}
onkeyup=e=>keys[e.key.toLowerCase()]=false;onblur=()=>keys={}
vista.onclick=e=>{let [a,b]=pt(lectX,lectY),[u,v]=pt(x,y);if(Math.abs((e.clientX-innerWidth/2)/zoom+u-a)<23&&Math.abs((e.clientY-innerHeight/2)/zoom+v-b-13)<19)read()}
onresize=()=>{vista.width=innerWidth;vista.height=innerHeight}
function frame(now){update(Math.min(.05,(now-tick)/1000));tick=now;draw();requestAnimationFrame(frame)}
atlas.onload=()=>{onresize();hora(1);requestAnimationFrame(frame)};atlas.src='hermanos.png'

