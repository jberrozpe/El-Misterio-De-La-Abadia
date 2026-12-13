import {shadow,daylight,windowStone,lightCone,corridor,jug,books,taper} from './luz.js'
import {generatePrototypeTextures} from 'factory'
import {wall,pavement,joinery,shelf,shutter} from 'art'
const $=id=>document.getElementById(id), sizes=[[5,5]]
const iso=(x,y)=>[(x-y)*32,(x+y)*16]
const L=window.lab={w:5,h:5,alt:true,night:false,lit:false,tall:false}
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
import M from './data/mapa.json'
import patrols from './data/rondas.json'
import {red} from './red.mjs'
const {props,stairs,tile,walk,search,secret}=red(M)
const round=Math.round,abs=Math.abs,dist=Math.hypot, here=()=>[L.i,round(L.x),round(L.y)], D=new Map,held=new Set, names=['Baja','Primera','Segunda'], hours=['Laudes','Tercia','Sexta','Vísperas','Completas','Maitines']
Object.assign(L,{i:1,x:3,y:3,face:2,frame:0,z:1,t:0,hour:2,susp:0,tests:[],M,search,door:D})
const bots=L.bots=patrols.map(([name,role,i,speed,points])=>{
 const loop=points.flatMap(([x,y],k)=>search([i,x,y],[i,...points[(k+1)%points.length]]).slice(1))
 return {name,role,i,x:points[0][0],y:points[0][1],speed,loop,k:0,face:1,dx:1,dy:0}
})
const loc=(i,x,y)=>M.levels[i].rooms.find(([a,b,r,s])=>x>a&&x<r&&y>b&&y<s)
function say(t){$('msg').textContent=t;L.until=L.t+3.4}
function stop(){L.route=null;L.wait=0;L.frame=0}
function place([i,x,y]){Object.assign(L,{i,x,y,susp:0})}
function jump(n){stop();place(M.pts[n]);$('trip').textContent='Inicio preparado · '+n;L.until=0}
function go(b,mode=+$('mode').selectedIndex){
 stop()
 let path=search(here(),b,mode,$('pass').checked||(!L.i&&L.x>51&&L.y>53))
 if(!path)return say('Paso cerrado o destino ocupado. Revisa el permiso de M2.')
 L.route=path;L.start=L.t;L.begin=performance.now();L.len=0;L.steps=0;L.cross=0;L.near=false;L.max=0;L.auto=b
}
Object.assign(L,{jump,go,stop})
function face(p,dx,dy){if(dx||dy){p.face=(8+round(Math.atan2(dx+dy,dx-dy)*4/Math.PI))%8;p.dx=dx/dist(dx,dy);p.dy=dy/dist(dx,dy)}}
const shut=(i,x,y)=>tile(i,x,y)==='+'&&!(D.get([i,x,y].join())>L.t)
function open(i,x,y,bot=false){
 if(secret(i,x,y)){
 if(!bot&&!$('pass').checked&&!(L.i===0&&L.y>53&&L.x>51)&&shut(i,x,y))return false
 for(let u of [63,64])D.set([0,u,53].join(),L.t+4)
 }else D.set([i,x,y].join(),L.t+3)
 return true
}
function nearDoor(){
 let p=M.levels[L.i].doors.map(k=>k.split(',').map(Number)).find(([x,y])=>dist(x-L.x,y-L.y)<1.55)
 return p&&[L.i,...p]
}
function use(){
 stop()
 let s=stairs.get(here().join()),d=nearDoor()
 if(s){place(s.q);say('Llegada · '+names[L.i]);return}
 if(d){
 if(!shut(...d)&&here().join()!=d.join()&&!secret(...d)){D.delete(d.join());return say('Puerta cerrada')}
 return say(open(...d)?'Paso abierto':'Cerrojo · espera al bibliotecario o simula el permiso en F1')
 }
 if(L.i===2&&dist(L.x-3,L.y-14)<1.15){let b=bots[1];return say('Escucha · '+(L.pause?'Rondas detenidas':b.y>10?'Pasos en el despacho':b.x<8?'Pasos junto al coro':b.x>11?'Pasos hacia la escalera':'Pasos en el umbral del Prior'))}say(item()||'Acércate a la puerta o pisa los peldaños.')
}
function item(){
 for(let [i,x,y,t]of [[0,54,45,'Plano · punto de inspección de M2'],[0,52,55,'Tratado · punto de inspección de M2'],[2,3,14,'Facistol · desde el retranqueo puedes observar la ronda del Prior.'],[2,9,14,'Mesa del Prior · acceso restringido'],[1,2,2,'Mesa del novicio · carta de prueba'],[1,4,2,'Lecho del novicio']])if(L.i===i&&dist(x-L.x,y-L.y)<1.15)return t
}
function clear(x,y){
 let r=PARAM.collisionRadius
 for(let u of [round(x-r),round(x+r)])for(let v of [round(y-r),round(y+r)]){
 if(!walk(L.i,u,v))return false
 if(shut(L.i,u,v)&&!open(L.i,u,v))return false
 }
 return true
}
function march(dt){
 let dx=+held.has('d')-held.has('a'),dy=+held.has('s')-held.has('w'),speed=PARAM.speed,travel=dt*speed
 L.frame=0
 if(dx||dy){
 stop();face(L,dx,dy)
 let n=dist(dx,dy);dx*=travel/n;dy*=travel/n
 if(clear(L.x+dx,L.y))L.x+=dx
 if(clear(L.x,L.y+dy))L.y+=dy
 L.frame=Math.floor(L.t/.135)%4
 }else if(L.route){
 if(L.wait>0){L.wait-=dt;return}
 while(travel>0&&L.route.length){
 let [i,x,y]=L.route[0]
 if(i!==L.i){place([i,x,y]);L.steps++;L.route.shift();L.wait=.45;return}
 dx=x-L.x;dy=y-L.y;let n=dist(dx,dy),step=Math.min(travel,n)
 if(n>0){
 face(L,dx,dy)
 let u=L.x+step*dx/n,v=L.y+step*dy/n
 if(!clear(u,v)){stop();say('Paso bloqueado');return}
 L.x=u;L.y=v;L.len+=step;travel-=step;L.frame=Math.floor(L.t/.135)%4
 }
 if(step===n){L.x=x;L.y=y;L.route.shift()}
 }
 $('trip').textContent=L.len.toFixed(1)+' losas · '+(L.t-L.start).toFixed(1)+' s · '+L.steps+' tramos'
 if(!L.route.length){L.tests.push({end:here(),losas:round(L.len),stairs:L.steps,s:+(L.t-L.start).toFixed(2),real:+((performance.now()-L.begin)/1000).toFixed(2),cross:L.cross,max:round(L.max)});stop();say('Llegada · '+$('trip').textContent)}
 }
}
function sees(b,x,y){
 let u=x-b.x,v=y-b.y,n=dist(u,v)
 if(n>((L.night?2:4.8)+(L.lit?1.3:0))||n>.95&&(u*b.dx+v*b.dy)<Math.cos(Math.PI/5)*n)return false
 for(let j=1;j<=n*5;j++){
 let a=round(b.x+u*j/(5*n)),c=round(b.y+v*j/(5*n))
 if(tile(b.i,a,c)==='#'||shut(b.i,a,c)||['bookshelf','church_pillar','arc'].includes(props.get([b.i,a,c].join())))return false
 }return true
}
L.sees=sees
function iRestricted(){return L.i===2&&L.x>6&&L.x<12&&L.y>10||!L.i&&L.x>51&&L.y>53}function patrol(dt){
 let seen='',close=false
 for(let b of bots){
 if(!L.pause){
 let [i,x,y]=b.loop[b.k],dx=x-b.x,dy=y-b.y,n=dist(dx,dy),s=b.speed*dt
 face(b,dx,dy)
 if(n<.95&&tile(i,x,y)==='+')open(i,x,y,true)
 if(n<=s){b.x=x;b.y=y;b.k=(b.k+1)%b.loop.length}else{b.x+=b.dx*s;b.y+=b.dy*s}
 }
 if(b.i!==L.i)continue
 if(dist(b.x-L.x,b.y-L.y)<1)close=true
 if(sees(b,L.x,L.y))seen=b.name
 }
 if(close&&!L.near)L.cross++;L.near=close
 L.seen=seen;L.susp=Math.min(100,Math.max(0,L.susp+dt*(seen?100/1.5:-45)));L.max=Math.max(L.max,L.susp)
 $('alert').textContent=L.susp>0?(L.susp===100?'Detectado · ':seen?'A la vista · ':'Exposición · ')+seen+' '+round(L.susp)+' %':(iRestricted()?'Zona restringida':'')
}

const canvas=$('view'),ctx=canvas.getContext('2d'),cache=new Map,missing=new Set
let tx,cx,cy,z
function custom(k,w,h,paint){
 if(!cache.has(k)){let c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'));cache.set(k,c)}
 return cache.get(k)
}
function img(k,X,Y,origin,alpha=1,frame){
 ctx.globalAlpha=alpha
 if(typeof k==='string'){
 if(!tx.exists(k)){if(!missing.has(k))console.warn('Textura',k);missing.add(k);k='desk'}
 let f=tx.getFrame(k,frame)
 ctx.drawImage(f.source.image,f.cutX,f.cutY,f.cutWidth,f.cutHeight,round(X-f.cutWidth/2),round(Y-(origin??f.cutHeight-16)),f.cutWidth,f.cutHeight)
 }else ctx.drawImage(k,round(X-k.width/2),round(Y-origin))
 ctx.globalAlpha=1
}
function diamond(X,Y,c,r=1){ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(X-32*r,Y);ctx.lineTo(X,Y-16*r);ctx.lineTo(X+32*r,Y);ctx.lineTo(X,Y+16*r);ctx.fill()}
function render(){
 z=Math.max(1,Math.ceil(innerWidth/700))
 for(let i=0;i<=L.z;i++){z=Math.max(z,round(innerHeight/[360,248,180][i]));if(i<L.z)z++}
 let w=Math.ceil(innerWidth/z),h=Math.ceil(innerHeight/z)
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;canvas.style.width=w*z+'px';canvas.style.height=h*z+'px';ctx.imageSmoothingEnabled=false}
 let [i,a,b]=here(),[px,py]=iso(L.x,L.y),room=loc(i,L.x,L.y)
 cx=round(w/2)-round(px);cy=round(h/2)-round(py)+12
 ctx.setTransform(1,0,0,1,cx,cy);ctx.fillStyle='#241f25';ctx.fillRect(-cx,-cy,w,h)
 const front=(x,y)=>x+y>L.x+L.y&&x+y<L.x+L.y+8&&abs(x-y-L.x+L.y)<1.9
 const objects=[],add=(d,fn)=>objects.push([d,fn])
 let visible=bots.filter(p=>p.i===i),path=L.routes?new Set(visible.flatMap(p=>p.loop.map(t=>t.join()))):null
 let range=Math.ceil(w/128+h/64)+6
 for(let x=a-range;x<=a+range;x++)for(let y=b-range;y<=b+range;y++){
 let X=(x-y)*32,Y=(x+y)*16,t=tile(i,x,y)
 if(!t||X+cx<-64||X+cx>w+64||Y+cy<-55||Y+cy>h+130)continue
 let id=[i,x,y].join(),p=props.get(id),s=stairs.get(id),v=Math.abs(x*71+y*37+x*y*3)%4
 let ground=i===2&&y>=13&&y<=15&&x>=2&&x<=4?'library_carpet':({d:'cell',k:'warehouse',t:'library',o:'garden',j:'garden',u:'soil',e:'garden',r:'path',h:'dining',i:i?'scriptorium':y>=32?'church':x<12?'botica':'scriptorium'})[t]||'cloister'
 let cell=i===1&&x>=0&&x<=6&&y>=0&&y<=6
 img(cell?custom('p'+x+','+y,64,36,c=>pavement(c,x,y,true)):'floor_'+ground+'_'+v,X,Y,16)
 if(i&&['d','n'].includes(t)&&room!==loc(i,x,y))diamond(X,Y,'#19122377')
 if(t==='#'||t==='+'){
 let edge=(u,v)=>['#','+'].includes(tile(i,u,v)),m=+edge(x,y-1)+2*edge(x+1,y)+4*edge(x,y+1)+8*edge(x-1,y),axis=(m&10)===10?'x':'y',door=t==='+'
 let lower=front(x,y)||room&&x>=room[0]&&y>=room[1]&&x<=room[2]&&y<=room[3]&&(x===room[2]||y===room[3])||i&&b>=7&&b<=9&&y===10
 let high=lower?16:84
 let art=cell||lower?custom(['wall',x%6,y%7,m,door,high].join(),64,116,c=>wall(c,x%6,y%7,m,door,high)):door?'door_'+(i?'plaster_':'')+axis+'_single':'wall_'+(i?'plaster':'stone')+'_v0_m'+m
 add(x+y+.04,()=>{
 img(art,X,Y,100,front(x,y)?.48:1)
 if(door){
 let closed=shut(i,x,y)
 if(closed)img('closed_door_'+axis+'_single',X,Y,100,lower?.28:1)
 diamond(X,Y-1,closed?'#f7b961cc':'#87dec8bb',.23)
 }
 })
 }
 if(s)add(x+y-.1,()=>{let up=s.q[0]>i;img(up?'stairs_up':'stairs_down',X,Y,up?96:48,front(x,y)?.42:1);diamond(X,Y,'#58dfd3cc',.39);ctx.fillStyle='#162b32';ctx.font='bold 11px Arial';ctx.fillText(up?'↑':'↓',X-3,Y+3)})
 if(!i&&(((y===20||y===28)&&x>16&&x<26&&x%2)||((x===16||x===26)&&y>20&&y<28&&y%2)))add(x+y,()=>img(y===20||y===28?'arch_entry_x':'arch_entry_y',X,Y,88,front(x,y)?.2:.94));if(p&&p!=='huella'){
 let alpha=front(x,y)?.34:i&&['n','d'].includes(t)&&loc(i,x,y)!==room?.57:1
 add(x+y+.06,()=>{
 if(p==='mesa'||p==='lecho'){let bed=p==='lecho';img('muebles',X+(bed?16:-16),Y+8,bed?58:56,alpha,bed?0:1)}
 else if(p==='arca')img(custom('chest',64,56,chest),X,Y,40,alpha)
 else if(p==='tumba'){ctx.fillStyle='#776e5c';ctx.fillRect(X-2,Y-21,5,21);ctx.fillRect(X-7,Y-16,15,4)}
 else if(p==='arc')img(y===20||y===28?'arch_x':'arch_y',X,Y,88,alpha)
 else img(p,X,Y,undefined,alpha)
 })
 }
 if(L.solid&&(!walk(i,x,y)||shut(i,x,y)))diamond(X,Y,'#e0574988')
 if(path?.has(id))diamond(X,Y,'#ffb82dbb',.19)
 if(L.vision&&visible.some(p=>sees(p,x,y)))diamond(X,Y,'#ff634e66')
 if(L.route?.some(q=>q.join()===id))diamond(X,Y,'#76efe4',.14)
 if(!i&&(x===54&&y===45||x===52&&y===55))add(x+y,()=>{diamond(X,Y,'#f3c35c',.4);diamond(X,Y-2,'#fff0c1',.26)})
 }
 if(i===2){add(2,()=>img('romanesque_window',96,48,68));add(10,()=>img('romanesque_window',288,144,68));add(14,()=>img('romanesque_window',480,240,68));add(14.2,()=>img('stained_glass',-440,221,73));add(13.2,()=>img('wall_cross',-341,211,61));add(16.2,()=>img('wall_cross',-176,256,61));add(18.14,()=>img('work_choir',-384,288,32,.88));add(20.3,()=>img('gallery_window',-72,324,74))}if(i===1&&a<14&&b<14){
 img(custom('shadow',480,320,shadow),0,0,96)
 if(!L.night)img(custom('sun',480,320,daylight),0,0,96)
 add(2.28,()=>{img(custom('window'+L.night,40,62,c=>windowStone(c,L.night)),-55,12,51);if(!L.night)img(custom('cone',104,113,lightCone),-55,12,45)})
 add(1.3,()=>img('wall_cross',-22,-16,24));add(4.28,()=>img(custom('books',48,80,books),119,68,100))
 }
 for(let p of [...visible,L]){
 let [X,Y]=iso(p.x,p.y)
 add(p.x+p.y+.12,()=>{
 diamond(X,Y,'#21192666',.34)
 img((p===L?'player_':'monk_'+p.role+'_')+p.face+'_'+(p===L?L.frame:L.pause?0:Math.floor(L.t/.17)%4),X,Y,39)
 if(p===L&&L.lit)img('lantern_0',X+9,Y-14,10)
 })
 }
 objects.sort((a,b)=>a[0]-b[0]).forEach(([,fn])=>fn())
 let g=ctx.createRadialGradient(px,py-16,8,px,py-16,L.lit?122:300)
 g.addColorStop(0,L.lit?'#ffa23d44':'#21173900');g.addColorStop(1,['#ad745749','#00000008','#00000000','#c15c323d','#231e4ca6','#111437ba'][L.hour]);ctx.fillStyle=g;ctx.fillRect(-cx,-cy,w,h)
 for(let [pos,{q,j}]of stairs){let [f,x,y]=pos.split(',').map(Number);if(f!==i||dist(x-L.x,y-L.y)>5.8||dist(x-L.x,y-L.y)<.8)continue;let [X,Y]=iso(x,y);ctx.fillStyle='#153338ed';ctx.fillRect(X-15,Y+6,30,12);ctx.font='bold 8px Arial';ctx.textAlign='center';ctx.fillStyle='#ffdf99';ctx.fillText('ABC'[j]+(q[0]>i?' ↑ ':' ↓ ')+['PB','P1','P2'][q[0]],X,Y+15);ctx.textAlign='start'}if(L.night&&!L.lit){ctx.fillStyle='#12153c62';ctx.fillRect(-cx,-cy,w,h)}
 $('floor').textContent='C3   /   '+names[i].toUpperCase()+'   ·   '+hours[L.hour].toUpperCase()
 $('room').textContent=room?.[4]||({g:'Galería',r:'Camino',s:'Rellano',t:'Pasaje',e:'Cementerio','+':'Umbral'})[tile(i,a,b)]||'Abadía'
 $('time').textContent='Zoom '+(L.z+1)+'   ·   '+a+', '+b+'   ·   '+(L.pause?'Rondas en pausa':'Rondas activas')
 let stair=stairs.get(here().join()),d=nearDoor()
 $('help').textContent=stair?'E · '+(stair.q[0]>i?'Subir':'Bajar')+' a planta '+names[stair.q[0]].toLowerCase():d?'E · '+(shut(...d)?'Abrir':'Cerrar')+' puerta':item()?'E · Examinar':L.route?'Esc · Detener recorrido':'WASD · E interactuar · M plano · F1 recorridos'
 if(L.t>L.until)$('msg').textContent=''
 if(!$('atlas').hidden)mini()
}

function mini(){
 let c=$('mini'),f=M.levels[L.i],q=c.getContext('2d'),n=L.i===0?15:30
 c.width=n*[93,45,21][L.i];c.height=n*(L.i?19:64);q.scale(n,n);q.translate(L.i?1:24,1)
 for(let [k,t]of Object.entries(f.tiles)){let [x,y]=k.split(',').map(Number);q.fillStyle=t==='#'?'#514448':t==='+'?'#bd7735':props.has([L.i,x,y].join())?'#978477':'#dac8a6';q.fillRect(x,y,1,1)}
 for(let [x,y,r,s,name]of f.rooms){q.fillStyle='#242022';q.textAlign='center';q.font='bold .78px Arial';q.fillText(name.replace('Celda · ',''),(x+r+1)/2,(y+s+1)/2,r-x-1)}
 for(let [k]of stairs){let [i,x,y]=k.split(',').map(Number);if(i===L.i){q.fillStyle='#086ca4';q.fillRect(x,y,1,1)}}
 for(let b of [...bots,L])if(b.i===L.i){q.fillStyle=b===L?'#ffbf18':'#b02827';q.beginPath();q.arc(b.x+.5,b.y+.5,.64,0,7);q.fill();q.lineWidth=.13;q.stroke()}
}
function init(){
 for(let n in M.pts)$('dest').add(new Option(n,n))
 hours.forEach(n=>$('hour').add(new Option(n)))
 $('hour').selectedIndex=2;$('hour').onchange=()=>{L.hour=$('hour').selectedIndex;L.night=L.hour>=4}
 $('go').onclick=()=>go(M.pts[$('dest').value]);$('tp').onclick=()=>jump($('dest').value);$('stop').onclick=stop
 $('toggle').onclick=()=>$('panel').hidden=!$('panel').hidden
 $('map').onclick=()=>$('atlas').hidden=!$('atlas').hidden;$('atlas').onclick=$('map').onclick
 $('less').onclick=()=>L.z=Math.max(0,L.z-1);$('more').onclick=()=>L.z=Math.min(2,L.z+1)
 for(let k of ['vision','solid','routes','pause','light'])$(k).onclick=()=>{let t=k==='light'?'lit':k;$(k).classList.toggle('on',L[t]=!L[t]);$('pause').textContent=L.pause?'Reanudar':'Pausar rondas'}
 window.onkeydown=e=>{
 let k=e.key.toLowerCase(),cmd={f1:'toggle',m:'map',l:'light',v:'vision','+':'more','=':'more','-':'less',escape:'stop'}[k]
 if(cmd){e.preventDefault();if(!e.repeat)$(cmd).click();return}
 if(k==='e'&&!e.repeat)use()
 k=({arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d'})[k]||k
 if(['w','a','s','d'].includes(k)){e.preventDefault();held.add(k)}
 }
 window.onkeyup=e=>{let k=e.key.toLowerCase();held.delete(({arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d'})[k]||k)}
 window.onblur=()=>held.clear()
 canvas.onclick=e=>{let u=(e.clientX/z-cx)/64,v=(e.clientY/z-cy)/32;go([L.i,round(v+u),round(v-u)])}
 canvas.onwheel=e=>$(e.deltaY>0?'less':'more').click()
 let then=performance.now()
 function loop(now){
 let dt=Math.min(.25,(now-then)/1000);then=now
 while(dt>0){let s=Math.min(dt,.02);L.t+=s;march(s);patrol(s);dt-=s}
 render();L.ready=true;requestAnimationFrame(loop)
 }
 requestAnimationFrame(loop)
}
class Study extends Phaser.Scene{
 preload(){this.load.spritesheet('muebles',ATLAS,{frameWidth:104,frameHeight:92})}
 create(){generatePrototypeTextures(this);tx=this.textures;L.keys=Array.from(tx.getTextureKeys());init();this.game.loop.sleep()}
}
new Phaser.Game({type:Phaser.CANVAS,width:8,height:8,scene:Study,audio:{noAudio:true},pixelArt:true,banner:false})



