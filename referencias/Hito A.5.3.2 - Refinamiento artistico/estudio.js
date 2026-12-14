import {shadow,daylight,windowStone,lightCone,corridor,jug,books,taper} from './luz.js'
import {generatePrototypeTextures} from 'factory'
import {wall,pavement,joinery,shelf,shutter} from 'art'
const $=id=>document.getElementById(id), sizes=[[5,5]]
const iso=(x,y)=>[(x-y)*32,(x+y)*16]
const L=window.lab={w:4,h:4,alt:false,night:false,lit:false,tall:false}
const key=(x,y)=>x+','+y
function chest(ctx){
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
class Study extends Phaser.Scene{
 preload(){this.load.spritesheet("muebles",ATLAS,{frameWidth:104,frameHeight:92})}
 create(){
  L.scene=this
  generatePrototypeTextures(this)
  this.keys=this.input.keyboard.addKeys('W,A,S,D,LEFT,UP,RIGHT,DOWN,E,F,M,F1')
  this.keys.E.on('down',()=>this.use())
  for(const [k,id] of [['F','lamp'],['M','walls'],['F1','panel']])this.keys[k].on('down',()=>$(id).click())
  $('panel').onclick=()=>{$('controls').hidden=!$('controls').hidden;document.querySelector('footer').hidden=$('controls').hidden}
  $('time').onclick=()=>{L.night=!L.night;this.drawLight()}
  $('lamp').onclick=()=>{L.lit=!L.lit;this.drawLight()}
  $('walls').onclick=()=>{L.tall=!L.tall;this.sync()}
  $('reset').onclick=$('size').onchange=()=>this.room()
  $('zoom').onchange=()=>this.sync()
  this.scale.on('resize',()=>this.sync())
  const q=new URLSearchParams(location.search)
  for(const id of ['size','zoom'])if(q.has(id))$(id).selectedIndex=Number(q.get(id))
  L.night=L.lit=q.has('night');L.tall=q.has('high')
  $('first').onclick=()=>this.walk(3,3)
  $('next').onclick=()=>this.walk(L.w+4,3)
  $('hall').onclick=()=>this.walk(L.w+1,L.h+3)
  this.room()
 }
 texture(name,w,h,paint){
  if(!this.textures.exists(name)){let t=this.textures.createCanvas(name,w,h);paint(t.getContext());t.refresh();t.setFilter(Phaser.Textures.FilterMode.NEAREST)}
  return name
 }

 room(){
  this.children.removeAll(true)
  const [w,h]=sizes[$('size').selectedIndex],S=w+1
  Object.assign(L,{w,h,alt:true,x:2,y:S+2,face:3,frame:0,log:[],read:false,active:-1,cut:[0,0],focus:[0,0]})
  this.route=[];this.items=[];this.solid=new Set();this.front=[];this.groups=[[],[]];this.floors=[[],[]];this.rear=[[],[]];this.flames=[]
  const spr=(x,y,z,k,origin,depth=0)=>{
    let [a,b]=iso(x,y);let s=this.add.image(a,b-z,k)
    return s.setOrigin(.5,origin/s.height).setDepth((x+y)*100+depth)
  }
  for(let x=0;x<=2*S;x++)for(let y=0;y<=S+3;y++){
    const side=+(x>S),local=x-side*S,door=y===S&&local===2
    const vertical=x%S===0&&y<=S,horizontal=y===0||y===S
    const edge=vertical||horizontal,id=w+'_'+x+'_'+y
    if(!edge||door){
      const floor=spr(x,y,0,this.texture('p'+id,64,36,c=>pavement(c,local,y,y<S)),16,-4000)
      if(y<S)this.floors[side].push({floor,lit:floor.texture.key})
      if(!door)continue
    }else{
      this.solid.add(key(x,y))
      spr(x,y,0,this.texture('b'+id,64,36,c=>{
       pavement(c,local,y,y<S)
       for(let i=0;i<64;i++)for(let j=0;j<36;j++){
        let u=x*32+j-16+(i+.5)/2,v=y*32+j+16-(i+.5)/2
        if(u<16||v<16||u>2*S*32+16)c.clearRect(i,j,1,1)
       }
      }),16,-4100)
    }
    const mask=(vertical?((y>0?1:0)|(y<S?4:0)):0)|(horizontal?((x>0?8:0)|(x<2*S?2:0)):0)
    const owner=x===2*S||y===S&&x>S?1:x===S||y===S?0:-1
    const render=n=>this.texture('wall'+id+'-'+mask+'-'+n,64,116,c=>{
      wall(c,local,y,mask,door,84-4*n)
      if(x===S+1&&y===S){
        for(let j=0;j<7;j++){
          c.fillStyle=['#311e25','#683d31','#b87b4d','#8c5236','#6d3c2c','#4f302a','#38212b'][j]
          c.fillRect(7+j,12+Math.floor(j/2)+4*n,1,84-4*n)
        }
      }
      if(x===0&&y===3)shutter((u,v,color)=>{c.fillStyle=color;c.fillRect(63-u,Math.floor(v),1,1)})
    })
    let img=spr(x,y,0,render(0),100,10)
    if((y===0&&x!==S)||x===0)this.rear[side].push({img,lit:img.texture.key})
    if(owner!==-1){
      this.front.push({x,y,img,render,owner,n:0,door})
      for(let n=1;n<=17;n++)render(n)
    }
  }
  this.bays=[]
  spr(0,0,0,this.texture('paso',720,512,corridor),120,-3400)
  for(let i=0;i<2;i++){
    const base=i*S,group=this.groups[i]
    const deco=(x,y,z,k,o,depth=15)=>{const s=spr(base+x,y,z,k,o,depth);group.push(s);return s}
    spr(base,0,0,this.texture('contact',480,320,shadow),96,-3300)
    const sun=spr(base,0,0,this.texture('sun',480,320,daylight),96,-3200)
    const opening=spr(base+.28,2,24,this.texture('ventana',40,62,c=>windowStone(c,false)),51,25)
    this.texture('ventanaNoche',40,62,c=>windowStone(c,true))
    const cone=spr(base+.28,2,24,this.texture('haz',104,113,lightCone),45,27)
    this.bays.push({opening,sun,cone})
    deco(.3,1,37,'wall_cross',24).setFlipX(true)
    if(i===1)deco(0,3,0,this.texture('shutter',64,116,c=>shutter((u,v,color)=>{c.fillStyle=color;c.fillRect(63-u,Math.floor(v),1,1)})),100,25)
    deco(w-1,.28,0,this.texture('books',48,80,books),100,25)
    const furniture=(x,y,type,label,frame,anchor,dx,dy)=>{
      for(let j=0;j<2;j++){
        const a=base+x+j*dx,b=y+j*dy
        this.solid.add(key(a,b));this.items.push({x:a,y:b,type,label,i})
      }
      deco(x+dx/2,y+dy/2,0,'muebles',anchor,5).setFrame(frame)
    }
    furniture(w-2,1,'bed','Descansar',0,58,1,0)
    furniture(1,2,'desk','Leer la carta',1,56,0,1)
    this.solid.add(key(base+1,h));this.items.push({x:base+1,y:h,type:'chest',label:'Abrir el arcón',i})
    deco(1,h,0,this.texture('chest',64,56,chest),40,5)
    this.flames.push(deco(w-.35,1,0,this.texture('taper',14,24,taper),20,11))
  }
  this.player=spr(2,S+2,0,'player_3_0',39)
  this.lamp=spr(2,S+2,0,'lantern_0',9)
  this.dark=this.add.image(0,0,this.texture('dark',1040,720,()=>{})).setDepth(9000)
  $('status').textContent='Pulsa W para entrar o elige un destino arriba. El novicio irá a pie.'
  this.sync()
  this.cameraPosition(1)
  this.paintWalls()
 }
 can(x,y){
  const r=PARAM.collisionRadius
  for(const dx of [-r,r])for(const dy of [-r,r]){
   const i=Math.round(x+dx),j=Math.round(y+dy)
   if(this.solid.has(key(i,j))||i<1||i>2*L.w+1||j<1||j>L.h+4)return false
  }
  return true
 }
 walk(x,y){
  const start=[Math.round(L.x),Math.round(L.y)]
  const q=[[start]],seen=new Set([key(...start)])
  while(q.length){
   const path=q.shift(),[a,b]=path.at(-1)
   if(x===a&&y===b){this.route=path;return}
   for(const [u,v] of [[a-1,b],[a+1,b],[a,b-1],[a,b+1]]){
    if(!this.can(u,v)||seen.has(key(u,v)))continue
    seen.add(key(u,v));q.push([...path,[u,v]])
   }
  }
 }
 move(dx,dy){
  if(this.can(L.x+dx,L.y))L.x+=dx
  if(this.can(L.x,L.y+dy))L.y+=dy
  L.face=(8+Math.round(Math.atan2(dx+dy,dx-dy)*4/Math.PI))%8
  this.sync()
 }
 near(){
  return this.items.filter(i=>i.i===L.active).map(i=>({...i,d:Math.hypot(i.x-L.x,i.y-L.y)})).filter(i=>i.d<1.38).sort((a,b)=>a.d-b.d)[0]
 }
 use(){
  const item=this.near();if(!item)return
  L.log.push(item.type)
  if(item.type==='bed'){L.night=!L.night;this.drawLight()}
  if(item.type==='desk')L.read=true
  $('status').textContent={desk:NOTE,bed:'Descanso de prueba. Cambia la hora de la muestra.',chest:'Dentro hay una muda de lino y un rosario de madera.'}[item.type]
 }
 sync(){
  const [a,b]=iso(L.x,L.y),S=L.w+1
  if(L.y<S-.12)L.active=+(L.x>S)
  if(L.y>S+.12)L.active=-1
  $('where').textContent=['Corredor','Tu celda','Celda contigua'][L.active+1]+' · '+L.w+' × '+L.h
  this.player.setTexture('player_'+L.face+'_'+L.frame).setPosition(a,b).setDepth((L.x+L.y)*100+8)
  this.lamp.setPosition(a+9,b-14).setDepth(this.player.depth+1)
  this.dark.setPosition(...iso(S,(S+3)/2))
  $('walls').textContent=L.tall?'Activar recorte':'Fijar muros altos'
  this.drawLight()
 }
 cameraPosition(k){
  const z=2+$('zoom').selectedIndex,cam=this.cameras.main,S=L.w+1
  cam.setZoom(z)
  const [a,b]=iso(L.x,L.y)
  let x=a,y=b-42
  if(L.active>=0){
    const [cx,cy]=iso((L.active+.5)*S,S/2)
    const clamp=(n,m)=>Math.max(-m,Math.min(m,n))
    x=cx+clamp(a-cx,Math.max(0,32*S+32-cam.width/(2*z)))
    y=cy-40+clamp(b-cy,Math.max(0,16*S+74-cam.height/(2*z)))
  }
  this.cx=k===1?x:this.cx+k*(x-this.cx)
  this.cy=k===1?y:this.cy+k*(y-this.cy)
  cam.centerOn(Math.round(this.cx),Math.round(this.cy))
 }
 paintWalls(){
  const S=L.w+1
  for(let i=0;i<2;i++){
   const open=L.active===i
   const {opening,sun,cone}=this.bays[i]
   const visible=i===1?Math.max(0,1-2*L.cut[0]):1
   opening.setTexture(L.night?'ventanaNoche':'ventana').setAlpha(visible*(.19+.81*L.focus[i]))
   sun.setAlpha(L.night?0:L.focus[i])
   cone.setAlpha(L.night?0:L.focus[i]*visible)
      for(const s of this.groups[i]){
     // Conserva los dos fotogramas del atlas y oscurece solo los píxeles opacos.
     s.original??={key:s.texture.key,frame:s.frame.name}
     const {key,frame}=s.original
     if(i===1&&['pilot_window','wall_cross','shutter'].includes(key))s.setAlpha(Math.max(0,1-2*L.cut[0]))
     const level=Math.round((1-L.focus[i])*(L.night?5:10))
     const name=level?'shadow_'+level+'_'+key+'_'+frame:key
     if(s.texture.key===name)continue
     if(!level){s.setTexture(key,frame);continue}
     const f=this.textures.getFrame(key,frame)
     s.setTexture(this.texture(name,f.cutWidth,f.cutHeight,c=>{
       c.drawImage(f.source.image,f.cutX,f.cutY,f.cutWidth,f.cutHeight,0,0,f.cutWidth,f.cutHeight)
       c.globalCompositeOperation='source-atop'
       c.fillStyle='rgba(20,17,34,'+(level*.063)+')'
       c.fillRect(0,0,f.cutWidth,f.cutHeight)
     }))
   }
      for(const {floor,img,lit} of [...this.floors[i],...this.rear[i]]){
     const obj=floor||img
     const name=open?lit:'dim_'+lit
     if(obj.texture.key!==name){
      const src=this.textures.get(lit).getSourceImage()
      obj.setTexture(this.texture(name,src.width,src.height,c=>{
        c.drawImage(src,0,0);c.globalCompositeOperation='source-atop'
        c.fillStyle=floor?'#181621cf':'#191625b8';c.fillRect(0,0,src.width,src.height)
      }))
     }
   }
  }
  for(const p of this.front){
   let n=Math.round(17*L.cut[p.owner])
   if(p.y===0||p.y===S&&p.x===0)n=0
   if(n!==p.n){p.n=n;p.img.setTexture(p.render(n))}
   const overlap=Math.abs(p.img.x-this.player.x)<37&&p.img.y>=this.player.y-7&&p.img.y<this.player.y+88-4*n
   p.img.setAlpha(overlap&&n<16?.16:1)
  }
 }

 drawLight(){
  this.lamp.setVisible(L.lit)
  $('time').textContent=L.night?'Sexta':'Maitines'
  $('lamp').textContent=L.lit?'Guardar candil':'Sacar candil'
  const t=this.textures.get('dark'),c=t.getContext(),s=LIGHT[L.night?5:2]
  c.clearRect(0,0,1040,720);c.fillStyle=s.ambientColor;c.globalAlpha=s.ambientAlpha;c.fillRect(0,0,1040,720);c.globalAlpha=1
  const glow=(obj,r)=>{
   let x=obj.x-this.dark.x+520,y=obj.y-this.dark.y+360
   for(const [mode,color] of [['destination-out','#ffffff'],['source-over','#ffad452d']]){
    c.globalCompositeOperation=mode
    let g=c.createRadialGradient(x,y,9,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(0,0,1040,720)
   }
   c.globalCompositeOperation='source-over'
  }
  c.save()
  if(L.night&&L.active>=0){
    const shift=L.active*192
    const left=shift-this.dark.x+520,top=shift/2-this.dark.y+360
    c.beginPath()
    for(const [x,y] of [[0,-84],[192,12],[192,96],[0,192],[-192,96],[-192,12]])c.lineTo(left+x,top+y)
    c.closePath();c.clip()
    glow(this.flames[L.active],88)
    const o=this.bays[L.active].opening
    let x=o.x-this.dark.x+520,y=o.y-this.dark.y+335
    c.globalCompositeOperation='destination-out'
    let g=c.createRadialGradient(x,y,5,x,y,89)
    g.addColorStop(0,'#ffffffaa');g.addColorStop(1,'#ffffff00')
    c.fillStyle=g;c.fillRect(x-90,y-90,180,180)
    c.globalCompositeOperation='source-over'
  }
  if(L.lit)glow(this.lamp,104)
  if(L.night&&L.active>=0){
    // Penumbra en las dos caras que dan al pasillo y a la estancia vecina.
    const shift=L.active*192,cx=shift-this.dark.x+520,cy=shift/2-this.dark.y+360
    for(const dx of [-1,1]){
     const g=c.createLinearGradient(cx,cy+142,cx+dx*20,cy+182)
     g.addColorStop(0,'#05091a00');g.addColorStop(.52,'#05091a38');g.addColorStop(1,'#05091aaf')
     c.fillStyle=g;c.fillRect(cx-192,cy-84,384,276)
    }
  }
  c.restore();t.refresh()
 }

 update(time,dt){
  const k=this.keys,step=PARAM.speed*Math.min(45,dt)/1000
  let dx=+(k.D.isDown||k.RIGHT.isDown)- +(k.A.isDown||k.LEFT.isDown),dy=+(k.S.isDown||k.DOWN.isDown)- +(k.W.isDown||k.UP.isDown)
  if(dx||dy)this.route=[]
  while(this.route.length){
   const [u,v]=this.route[0];dx=u-L.x;dy=v-L.y
   if(Math.hypot(dx,dy)>.001)break
   this.route.shift();dx=dy=0
  }
  if(dx||dy){
   const scale=Math.min(1,step/Math.hypot(dx,dy))
   L.frame=Math.floor(time/135)%4;this.move(dx*scale,dy*scale)
   $('status').textContent=this.near()?'E · '+this.near().label:L.active<0?'W para entrar frente a una puerta · A y D para recorrer la galería':'S para salir por la puerta · Puedes elegir otro destino arriba.'
  }else if(L.frame){L.frame=0;this.sync()}
  for(let i=0;i<2;i++)L.focus[i]=Phaser.Math.Clamp(L.focus[i]+(i===L.active?1:-1)*Math.min(dt,48)/340,0,1)
  for(let i=0;i<2;i++)L.cut[i]=Phaser.Math.Clamp(L.cut[i]+(i===L.active&&!L.tall?1:-1)*Math.min(dt,48)/340,0,1)
  this.paintWalls()
  this.cameraPosition(1-Math.exp(-dt/105))
 }
}
new Phaser.Game({type:Phaser.CANVAS,backgroundColor:'#221e23',pixelArt:true,roundPixels:true,scale:{mode:Phaser.Scale.RESIZE},scene:Study,audio:{noAudio:true}})







