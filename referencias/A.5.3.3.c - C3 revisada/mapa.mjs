import{createRequire}from'node:module'
import{writeFileSync as write}from'node:fs'
const req=createRequire(process.cwd()+'/package.json'),{chromium}=req('playwright-core'),dir=import.meta.dirname
const X=24,Y=2,sx=110,sy=56,stamp=(x,y)=>x+','+y
const pal={d:'#f1d8a1',n:'#eba64e',k:'#e9bf9f',g:'#d9e7de',h:'#e4c4cf',i:'#c6d9e9',s:'#a9c8d3',t:'#c1b6d2',o:'#d3dfbc',z:'#f7f1e4',p:'#ded4bf'}
const esc=t=>String(t).replaceAll('&','&amp;')
const rect=(x,y,w,h,c,ext='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" ${ext}/>`
const label=(x,y,t,sz=1.12,c='#1e3137')=>`<text x="${x}" y="${y}" font-family="Arial" font-weight="bold" font-size="${sz}" text-anchor="middle" dominant-baseline="central" fill="${c}">${esc(t)}</text>`
const list=['NOV','PRI','CEL','COP','BOT','ILU','MON','ORG','MATEO','LUCAS','COC','JAR','HOR']
function build(K){
 const A=K===1,B=K===2,C=K===3,W=[0,60,54,42][K],D=A?23:16,E=W-12,T=W+6
 const fs=[],spots={},stairs=[],beds=[],supports=[]
 function level(){
  let F={rooms:[],cells:new Map,doors:new Set,labels:'',windows:'',stairs:'',roof:new Set,struct:new Set,piers:new Set}
  fs.push(F);return F
 }
 const ground=level(),up=level(),loft=C?level():null
 const put=(f,x,y,v)=>{f.cells.set(stamp(x,y),v)}
 const spot=(id,f,x,y)=>spots[id]=[fs.indexOf(f),x,y]
 function block(f,x,y,r,b,text,col='k',size=1.12){
   for(let j=y;j<=b;j++)for(let i=x;i<=r;i++){
    const edge=i===x||i===r||j===y||j===b,key=stamp(i,j)
    if(edge)f.struct.add(key)
    if(edge||!f.struct.has(key))put(f,i,j,edge?'#':col)
    f.roof.add(key)
   }
   if(text)f.rooms.push([x,y,r,b,text]);if(text)f.labels+=label((x+r+1)/2,(y+b+1)/2,text,size)
 }
 function door(f,x,y){const k=stamp(x,y);f.doors.add(k);put(f,x,y,'+')}
 function point(f,x,y){f.windows+=rect(x+.1,y+.13,.8,.74,'#67c4e3')}
 const st=A?[9,13]:[15,13]
 function stair(f){
  const [x,y]=st
  f.stairs+=rect(x-1,y-1,3,3,'#176366')
  for(let i=0;i<5;i++)f.stairs+=rect(x-.68,y-.69+.55*i,2.36,.18,'#fff6d8')
  stairs.push([fs.indexOf(f),x,y])
 }
 function room(f,x,y,id,north=true){
  block(f,x,y,x+6,y+6,list[id],id===0?'n':'d',id===8?1.02:1.13)
  door(f,x+2,north?y+6:y)
  if(id===0)point(f,x,y+2);else point(f,x+3,north?y:y+6)
  spot(list[id],f,x+3,y+3);beds.push([fs.indexOf(f),x,y])
 }
 const PB=ground
 // Dependencias rurales exentas y recinto exterior.
 block(PB,-22,D-4,-12,D+6,'Cuadras')
 block(PB,-12,D-4,-3,D+6,'');PB.labels+=label(-7,D-1.6,'Almacén',1.06)
 block(PB,-9,D+1,-3,D+6,'Calabozo','t',1)
 door(PB,-17,D-4);door(PB,-12,D);door(PB,-7,D-4);door(PB,-3,D-1);door(PB,-6,D+1)
 spot('CAB',PB,-17,D);spot('CAL',PB,-6,D+4)
 // Anillo inferior y patio descubierto.
 block(PB,0,D,W,D+28,'','g')
 block(PB,0,D,12,D+16,'','i')
 block(PB,0,D,12,D+7,'Botica','i')
 block(PB,0,D+7,12,D+16,'Enfermería','i')
 door(PB,6,D+7);door(PB,12,D+3);door(PB,12,D+12);door(PB,0,D+4)
 spot('BOTICA',PB,5,D+3);spot('ENF',PB,5,D+12)
 block(PB,E,D,W,D+16,'','i')
 PB.labels+=label(E+6.5,D+5,'Scriptorium',1.25)
 door(PB,E,D+3);door(PB,E,D+13);door(PB,E+6,D+16)
 spot('SCR',PB,E+4,D+7)
 block(PB,0,D+16,12,D+28,'Capilla','i')
 block(PB,12,D+16,E,D+28,'Iglesia','i',1.6)
 block(PB,E,D+16,W,D+28,'Sacristía','i')
 door(PB,12,D+22);door(PB,E,D+22);door(PB,0,D+22)
 door(PB,16,D+16);door(PB,E-4,D+16)
 spot('IGL',PB,17,D+21)
 for(let y=D+4;y<=D+12;y++)for(let x=16;x<=E-4;x++){
  PB.roof.delete(stamp(x,y));put(PB,x,y,'o')
 }
 PB.labels+=label(W/2+.5,D+8.5,'Patio',1.28)+label(W/2+.5,D+14.5,'Claustro',1.12)
 for(let x=16;x<=E-4;x+=2)for(let y of [D+4,D+12])PB.piers.add(stamp(x,y))
 for(let y=D+6;y<D+12;y+=2)for(let x of [16,E-4])PB.piers.add(stamp(x,y))
 // Enlace a la reserva oriental, sin diseñar el laberinto.
 
 ; for(let j=7;j<=9;j++)PB.roof.delete(stamp(T,D+j))
 const b=A?11:10
 block(PB,0,0,W,D,'','g')
 block(PB,0,6,W,b,'','g')
 PB.labels+=label(W/2,b===11?9:8.5,'Galería baja')
 door(PB,0,8)
 if(A){
  block(PB,0,0,18,6,'Despensa')
  block(PB,18,0,36,6,'Obrador')
  block(PB,36,0,48,6,'Provisiones')
  block(PB,48,0,60,6,'Recepción','h')
  for(let x of [9,27,42,52])door(PB,x,6)
  block(PB,0,11,6,23,'Ropa','k',1)
  block(PB,6,11,12,15,'','s')
  block(PB,6,15,12,23,'Lino','k')
  block(PB,12,11,18,23,'Paso','g')
  block(PB,18,11,36,23,'Dependencias de labor')
  block(PB,36,11,48,23,'Servicios')
  block(PB,48,11,60,23,'Visitas','h')
  for(let x of [3,9,15,26,41,52])door(PB,x,11)
  door(PB,12,13);door(PB,12,18);door(PB,15,23)
 }else{
  block(PB,0,0,12,6,'Cocina');block(PB,12,0,30,6,'Refectorio')
  door(PB,12,3);door(PB,6,6);door(PB,21,6)
  spot('COM',PB,21,3);spot('COCINA',PB,5,3)
  block(PB,0,10,12,16,'Despensa');door(PB,6,10)
  block(PB,12,10,18,16,'','s');door(PB,15,10);door(PB,15,16)
  block(PB,18,10,30,16,'Sala capitular','i');door(PB,23,10);door(PB,23,16)
  if(B){
   block(PB,30,0,42,6,'Visitas','h');door(PB,34,6)
   block(PB,30,10,42,16,'Obrador');door(PB,36,10)
   block(PB,42,10,54,16,'Hospedería','h');door(PB,49,10)
  }else{
   block(PB,30,10,42,16,'Hospedería','h');door(PB,35,10)
  }
  block(PB,E,0,E+6,6,'CAR','h');block(PB,E+6,0,W,6,'INQ','h')
  door(PB,E+3,6);door(PB,E+9,6)
  spot('CAR',PB,E+3,3);spot('INQ',PB,E+9,3)
 }
 // Las aberturas se sitúan en caras exteriores, sin alterar los destinos de la prueba.
 for(let x=3;x<W;x+=6)point(PB,x,0)
 for(let y of [D+2,D+10,D+13]){point(PB,0,y);point(PB,W,y)}
 for(let x=3;x<W;x+=6)point(PB,x,D+28)
 if(!A){door(PB,0,3);door(PB,0,13)}
 if(A){door(PB,0,3);point(up,28,D);point(up,41,D);point(up,49,D);point(up,56,D)}
 // Cotas relativas. Los huecos se resuelven mediante dintel.
 for(let f of fs)for(const d of f.doors)if(!f.struct.has(d))throw Error('Puerta sin pared '+d)
 stair(PB)
 block(up,0,0,W,D,'','g')
 block(up,0,6,W,b,'','g')
 for(let n=0;n<W/6;n++)room(up,n*6,0,n)
 up.labels+=label(W/2+.5,A?9:8.5,'Galería · '+(b-7)+' losas')
 if(A){
  block(up,0,11,18,17,'','g')
  block(up,6,11,12,15,'','s');door(up,9,11);door(up,6,13);door(up,12,13)
  door(up,3,11);door(up,15,11)
  for(let i=0;i<3;i++)room(up,i*6,17,10+i,false)
  block(up,18,11,36,23,'Refectorio');door(up,24,11)
  block(up,36,11,46,23,'Cocina');door(up,40,11);door(up,36,17)
  block(up,46,11,60,17,'Hospedería','h');door(up,53,11)
  block(up,46,17,53,23,'CAR','h');block(up,53,17,60,23,'INQ','h')
  door(up,49,17);door(up,56,17)
  spot('COM',up,26,16);spot('COCINA',up,40,16);spot('CAR',up,49,20);spot('INQ',up,56,20)
 }else{
  block(up,0,10,12,16,'Ropería');door(up,5,10)
  block(up,12,10,18,16,'','s');door(up,15,10)
  for(let i=0;i<(B?4:3);i++)room(up,18+i*6,10,(B?9:10)+i,false)
  block(up,B?42:36,10,W,16,B?'Estudio':'Vigilia','i');door(up,W-3,10)
  if(C){
   block(loft,0,0,18,16,'','g')
   for(let i=0;i<3;i++)room(loft,i*6,0,7+i)
   block(loft,0,10,6,16,'Coro','i');door(loft,3,10);block(loft,6,10,12,16,'Despacho','t');door(loft,9,10)
   block(loft,12,10,18,16,'','s');door(loft,15,10)
   loft.labels+=label(9,8.5,'Galería')
   stair(loft)
  }
 }
 stair(up)
 // Ejes portantes. Los tabiques de planta alta se proponen ligeros.
 for(const F of fs)for(const k of F.doors)F.cells.set(k,'+')
 for(let i=1;i<fs.length;i++){
  const below=fs[i-1]
  for(const key of fs[i].roof)if(!below.roof.has(key))throw Error('Vuelo '+key)
  for(const key of fs[i].struct){
   if(below.struct.has(key))continue
   const [x,y]=key.split(',').map(Number)
   if(y===3||y===13||y===20)below.piers.add(key)
  }
 }
 if(beds.length!==13)throw Error('celdas')
 for(const [j,x,y] of beds)for(let u=1;u<=5;u++)for(let v=1;v<=5;v++)if(!['d','n'].includes(fs[j].cells.get(stamp(x+u,y+v))))throw Error('dimensiones')


 const addRoom=(f,...a)=>f.rooms.push(a)
 // Vestíbulo de servicio y peldaños monásticos.
 for(const f of [PB,up]){
  for(let y=10;y<=16;y++)put(f,37,y,'#')
  door(f,37,13);door(f,39,10)
 }
 door(PB,39,16)
 PB.rooms.find(r=>r[4]==='Hospedería')[2]=37;addRoom(PB,37,10,42,16,'Paso de servicio')
 up.doors.delete('37,13');for(let y=11;y<=15;y++)put(up,37,y,'s');up.rooms=up.rooms.filter(r=>r[4]!=='Vigilia');addRoom(up,36,10,42,16,'Escalera de servicio')
 for(const f of [up,PB,loft]){
  const x=12
  for(let j=x+1;j<=x+4;j++){put(f,j,10,'g');put(f,j,11,'g')}
  f.doors.delete('15,10')
  addRoom(f,12,10,18,16,'Rellano')
 }
 for(const f of [up,loft]){
  for(let i=1;i<=4;i++){put(f,i,10,'g');put(f,i,11,'g')}
  f.doors.delete(f===up?'5,10':'3,10')
  addRoom(f,0,9,5,12,'Mirador');if(f===up)put(f,5,10,'#')
  for(let i=1;i<=4;i++)put(f,i,12,'#')
  door(f,3,12)
  for(let i=1;i<=2;i++)put(f,5,10+i,'#')
 }
 // Transición al pabellón desmontable. La Torre queda al norte del anexo.
 block(PB,42,27,47,31,'','t')
 block(PB,43,27,47,43,'','t');for(let y=28;y<31;y++)put(PB,43,y,'t')
 for(let x=44;x<=46;x++)put(PB,x,31,'t');for(let y=39;y<44;y++)put(PB,47,y,'#');addRoom(PB,43,27,47,43,'Pasaje oriental')
 door(PB,42,29)
 const old=req('./data/abbey_map.json').floors[0]
 block(PB,48,34,67,61,'','t')
 const props=[],solid=(f,x,y,k)=>props.push([fs.indexOf(f),x,y,k])
 for(let x=49;x<67;x++)for(let y=35;y<61;y++){
  const t=old.structureRows[y-34][x+19]
  if(t==='W')put(PB,x,y,'#')
  if(t==='H')solid(PB,x,y,'bookshelf')
  if(t==='L')solid(PB,x,y,'lectern')
  if(t==='T')solid(PB,x,y,'copy_table')
  if(t==='B')solid(PB,x,y,'bed')
 }
 put(PB,47,41,'t');door(PB,48,41);door(PB,63,53);door(PB,64,53)
 addRoom(PB,48,34,67,44,'Biblioteca');addRoom(PB,48,43,67,53,'Galería de la Biblioteca');addRoom(PB,51,53,67,61,'Sala Secreta')
 for(let x=-23;x<0;x++)for(let y=0;y<=44;y++)if(!PB.cells.has(stamp(x,y)))put(PB,x,y,y<5?'j':y<10?'u':x<-12&&y>25?'e':'r')
 for(let y=26;y<=44;y++)put(PB,-12,y,'#')
 for(let x=-23;x<=-12;x++)put(PB,x,26,'#')
 door(PB,-12,35)
 for(const f of fs)for(const d of f.doors)f.cells.set(d,'+')
 for(let f of fs)for(let k of f.piers){let [x,y]=k.split(',').map(Number);solid(f,x,y,f===PB&&y>=20?'arc':'church_pillar')}
 // Mobiliario real de prueba y puntos de uso.
 for(const [j,x,y] of beds){
  const f=fs[j]
  if(j===1&&x===0&&y===0){
   for(const [u,v,k] of [[3,1,'lecho'],[4,1,'huella'],[1,2,'mesa'],[1,3,'huella'],[1,5,'arca']])solid(f,u,v,k)
  }else{solid(f,x+4,y+(y?4:1),'bed');solid(f,x+1,y+3,'desk')}
 }
 for(const [k,xy] of Object.entries({
  dining_table:[[15,2],[15,4],[21,2],[21,4],[27,2],[27,4]],
  kitchen_table:[[3,3],[9,4]],barrel_crate:[[1,1],[9,1],[-10,13],[-5,13],[4,13],[9,14]],
  grain_sacks:[[-8,14],[-9,15],[3,12],[9,11]],stable_horse:[[-20,14],[-20,17],[-14,18]],
  stable_manger:[[-21,14],[-21,17],[-13,18]],desk:[[32,4],[40,4],[32,14]],
  bed:[[34,1],[40,1],[2,25],[2,28],[9,25],[9,29]],medical_table:[[6,27]],
  herb_rack:[[2,17],[4,17],[9,17]],apothecary_table:[[4,20],[9,20]],
  copy_table:[[33,19],[37,19],[40,21],[33,25],[37,25],[40,27]],
  bookshelf:[[31,17],[32,17],[33,17],[41,19],[41,20],[41,23],[40,31],[8,34]],
  lectern:[[35,21],[39,30],[25,37],[20,12],[57,53+4]],
  altar:[[27,38],[5,37]],church_pillar:[[16,35],[16,41],[26,35],[26,41]],
  fountain:[[21,24]],cloister_tree_0:[[18,22],[24,26],[-17,2],[-6,3]],garden_bush:[[18,26],[24,22],[-15,3]]
 })){for(const [x,y] of xy)solid(PB,x,y,k)}
 for(let x of [18,20,22,24])for(let y of [36,40])solid(PB,x,y,'pew')
 for(let x=-20;x<=-4;x+=3)for(let y of [6,8])solid(PB,x,y,'crop_bed')
 for(let x=-21;x<-13;x+=2)for(let y=29;y<=41;y+=2)solid(PB,x,y,'tumba')
 for(let x of [2,5,9])solid(up,x,15,'barrel_crate')
 for(let x of [1,5])solid(loft,x,14,'pew')
 solid(loft,3,15,'lectern');solid(loft,8,14,'copy_table');solid(loft,11,14,'bookshelf');solid(loft,11,15,'bookshelf')
 for(let [x,y] of [[20,14],[26,14],[26,12]])solid(PB,x,y,'pew')
 for(let f of fs){
  f.rooms=f.rooms.filter(r=>!['Ropa','Servicio'].includes(r[4]))
 }
 addRoom(PB,30,16,42,32,'Scriptorium');addRoom(PB,16,20,26,28,'Patio')
 addRoom(PB,12,16,30,32,'Claustro');addRoom(PB,-12,12,-3,22,'Almacén')
 addRoom(PB,-24,-1,0,5,'Jardín');addRoom(PB,-24,4,0,10,'Huerto');addRoom(PB,-24,26,-12,45,'Cementerio')
 for(const [i,f] of fs.entries())addRoom(f,0,6,i===2?18:42,10,['Galería baja','Galería de celdas','Galería del coro'][i])
 const names=['Novicio','Prior','Celador','Copista','Boticario','Iluminador','Monaguillo','Organista','Mateo','Lucas','Cocinero','Jardinero','Hortelano']
 const pts={'Celda del novicio':[1,3,3],'Rellano principal':[1,15,11],'Claustro':[0,18,18],'Iglesia':[0,17,37],'Scriptorium':[0,34,23],'Biblioteca':[0,50,41],'Plano de M2':[0,54,45],'Tratado de M2':[0,52,55],'Hospedería':[0,34,13],'Cardenal':[0,33,3],'Inquisidor':[0,39,3],'Paso secundario':[1,39,11],'Sala del coro':[2,3,14],'Despacho del Prior':[2,9,14],'Refectorio':[0,21,3],'Cocina':[0,5,3],'Enfermería':[0,5,28],'Botica':[0,5,19],'Sala capitular':[0,23,13],'Cuadras':[0,-17,16],'Calabozo':[0,-6,20],'Cementerio':[0,-16,35],'Huerto':[0,-9,7],'Jardín':[0,-11,2]}
 for(let i=1;i<13;i++)pts['Celda · '+names[i]]=spots[list[i]]
 Object.assign(pts,{'Galería residencial':[1,14,8],'Galería oriental':[1,35,8],'Umbral secreto':[0,63,52],'Sacristía':[0,37,37],'Capilla':[0,4,36],'Ropería':[1,8,14],'Despensa':[0,6,13],'Almacén':[0,-6,15],'Ronda baja':[0,16,18],'Galería alta':[2,14,8]});const links=[[[0,14,13],[1,14,13]],[[1,16,13],[2,16,13]],[[0,39,13],[1,39,13]]]
 const levels=fs.map((f,i)=>({tiles:Object.fromEntries(f.cells),doors:[...f.doors],rooms:f.rooms.map(([x,y,u,v,t])=>[x,y,u,v,list.includes(t)?'Celda · '+names[list.indexOf(t)]:t==='CAR'?'Cardenal':t==='INQ'?'Inquisidor':t]).sort((a,b)=>(a[2]-a[0])*(a[3]-a[1])-(b[2]-b[0])*(b[3]-b[1]))}))
 return {levels,props,pts,links,beds}
}
const M=build(3)
write(dir+'/data/mapa.json',JSON.stringify(M))




