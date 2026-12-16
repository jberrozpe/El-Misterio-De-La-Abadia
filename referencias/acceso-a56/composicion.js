const display=document.querySelector('canvas').getContext('2d')
const stage=document.createElement('canvas')
stage.width=456;stage.height=256
const c=stage.getContext('2d')
display.imageSmoothingEnabled=c.imageSmoothingEnabled=false
const pic=src=>{const im=new Image();im.src=src;return im}
const [before,trees,hero]=['jardin.png','../../assets/jardin-c3.png','alvar.png'].map(pic)
let seed
function r(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const {sin,cos,floor,abs}=Math
function dot(x,y,color,w=1,h=1){c.fillStyle=color;c.fillRect(floor(x),floor(y),w,h)}
function oval(x,y,w,h,color){
 for(let i=-h;i<=h;i++){let a=floor(w*Math.sqrt(1-i*i/h/h));dot(x-a,y+i,color,2*a+1)}
}
const pick=arr=>arr[floor(r()*arr.length)]
const edge=x=>floor(x/2)-54
function background(close){
 seed=7
 dot(0,0,'#bfc4ca',456,256)
 for(let j=0;j<3;j++){
  const shade=['#979eac','#787f8a','#626a6b'][j]
  for(let x=0;x<456;x++){
   let y=23+j*31+12*sin(x/44+j)+4*sin(x/20+j)+r()*2
   dot(x,y,shade,1,190)
   if(r()<.14)oval(x,y-1,1+j,2+j,shade)
   for(let k=0;k<5;k++)dot(x,y+r()*30,'#dcd3bf15',2+floor(r()*10))
  }
 }
 for(let x=120;x<480;x+=6+floor(r()*14)){
  let y=edge(x)-21-r()*30
  if(!close && y>42+12*sin(x/44)){
   dot(x,y,'#64686a',1,6)
   oval(x,y,5,3,'#626969');oval(x-2,y-2,3,2,'#75797a')
  }
 }
 if(close){
  for(let x=80;x<460;x++)dot(x,0,'#343332',1,Math.max(0,edge(x)))
  for(let y=-32;y<175;y+=7)for(let x=90;x<470;x+=6){
   if(y>edge(x))continue
   let a=x+r()*7,b=y+r()*5
   let palette=r()<.28?['#483831','#664433','#915839','#b57940']:['#30322c','#46452e','#646038','#91804a']
   oval(a,b,9,7,palette[0])
   for(let i=0;i<60;i++){
    let t=r()*6.28,d=r()*8
    oval(a+d*cos(t),b+d*sin(t)*.75,1,1,palette[1+floor(r()*1.5)])
   }
   for(let i=0;i<10;i++)dot(a+r()*10-7,b-r()*4-3,palette[3],2)
  }
 }
}
// La línea de apoyo coincide con el borde y=1. La altura crece hacia fuera.
function wall(){
 seed=88
 for(let row=0;row<4;row++){
  for(let a=80+row%2*9;a<456;){
   let w=10+2*floor(r()*6),color=pick(['#806855','#93765e','#89715e','#756358','#a08468'])
   for(let x=a;x<a+w;x++){
    let y=edge(x)-6*row
    dot(x,y-6,'#493e3a',1,7)
    if(x===a)continue
    dot(x,y-5,color,1,5);dot(x,y-5,'#c6a579',1,1)
    if(r()<.6)dot(x,y-1,'#44363466')
    if(r()<.45)dot(x,y-2-r()*2,'#45353855')
    if(row===3){
     dot(x,y-13,'#b69772',1,8)
     dot(x,y-13,'#dcc195',1,1)
     if(r()<.45)dot(x,y-10+r()*3,'#e1c797',2)
    }
   }
   a+=w
  }
 }
}
function ground(){
 seed=15
 for(let x=0;x<456;x++)for(let y=Math.max(0,edge(x));y<256;y++){
  const u=x+2*y-508,v=y-floor(x/2)-106
  const path=abs(u+10*sin(y/20))+r()*12+6*sin(x/7)+Math.max(0,69-y+edge(x))*(1+r())
  const mud=v+sin(x/14)*3+r()*6>3
  const l=sin(x/27+y/10)*4+sin(x/12-y/6)*3+sin(y/3+x/8)*2+(r()-.5)*12
  let rgb=[101,102,60],bright=l
  if(mud){
   let f=sin((u+2*sin(x/14))/5)
   bright=l+f*13+sin(u/2.5)*5-10
   rgb=[114,81,59]
   if(f<-.79 && sin(x/12+y/5)>.15)rgb=[94,88,87]
  }
  if(path<57+sin(y/11)*6 || abs(v)<5){
   rgb=[132,103,75];bright=l-8+sin(u/10)*5
   if(path<35)bright+=9
  }
  bright-=Math.max(0,1-(y-edge(x))/22)*39
  dot(x,y,'rgb('+rgb.map(t=>floor(t+bright)).join(',')+')')
 }
 for(let i=0;i<4300;i++){
  let x=r()*456,y=r()*256
  if(y<edge(x))continue
  if(y>x/2+109||(abs(x+2*y-508)<53 && y-edge(x)>49)){
   dot(x,y,pick(['#36262755','#dbb58460','#28233044']),1+floor(r()*3))
  }else{
   dot(x,y,'#2d301d66',4)
   for(let k=0;k<3;k++)dot(x+r()*4,y-1,pick(['#454528','#838047','#b5a15f','#79773f']),1,1+floor(r()*3))
  }
 }
}
function bed(x,y){
 for(let j=-35;j<=35;j++)for(let i=-65;i<=65;i++){
  const a=i/2+j,b=j-i/2
  if(abs(a)>22+r()*3||abs(b)>39+r()*5)continue
  let k=(a+23)%15
  dot(x+i,y+j,pick(k<4?['#402d2a','#51382c','#33282a']:k<9?['#916340','#af7a51','#825537']:['#694732','#59392c','#795036']))
  if(k<3&&sin(b/6)>.2)dot(x+i,y+j,pick(['#5f5554','#867673','#a89b8c']),2)
 }
 for(let j=-2;j<=2;j++){
  const X=x+j*12+floor(r()*4)-2,Y=y-j*6+floor(r()*3)-1
  oval(X,Y,13,5,'#2c201eb0')
  for(let i=0;i<13;i++){
   let t=i*2.4+r()*.6,d=9+r()*3-i*.55
   const a=X+cos(t)*d,b=Y-5+sin(t)*d*.55-i*.38
   oval(a,b,4,3,'#222923');oval(a,b-1,3,3,i<7?'#3b4932':'#576337')
   oval(a-1,b-2,2,1,i<7?'#798047':'#a2a563');dot(a-2,b-3,'#c5bf79',2)
   dot(a,b,'#657142',1,2)
  }
 }
}
function compose(close){
 background(close);ground();wall()
 for(const [x,y] of [[68,60],[100,108],[388,252]]){
  oval(x+7,y,42,14,'#291d2050');oval(x,y,21,8,'#251d1f70')
  for(let j=0;j<175;j++){
   let a=x+(r()-r())*68,b=y+(r()-r())*29
   dot(a,b,'#41281e',3);dot(a,b-1,pick(['#b45320','#d98629','#86421e','#e3a23d']),2)
  }
  if(x===100)c.drawImage(trees,184,96,64,64,x-32,y-44,64,64)
  else c.drawImage(trees,0,0,154,158,x-72,y-136,154,158)
 }
 for(const [x,y] of [[36,168],[132,216],[68,248],[228,264]])bed(x,y)
 oval(228,140,13,4,'#35242457')
 c.drawImage(hero,228-hero.width/2,101)
 display.drawImage(stage,-1,0,1368,768)
}
const buttons=[...document.querySelectorAll('button')].slice(0,3)
function show(n){
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===n))
 if(n===0)display.drawImage(before,0,0)
 else compose(n===2)
}
window.onload=()=>{
 buttons.forEach((b,i)=>b.onclick=()=>show(i))
 document.onkeydown=e=>{if(['1','2','3'].includes(e.key))show(+e.key-1)}
 show(2)
}

