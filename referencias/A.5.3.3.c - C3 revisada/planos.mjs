import {readFileSync as read, writeFileSync as write} from 'node:fs'
const root=import.meta.dirname+'/',M=JSON.parse(read(root+'data/mapa.json')),pal={'#':'#393435','+':'#cc7129',d:'#f1d8a1',n:'#eba64e',k:'#e9bf9f',g:'#d9e7de',h:'#e4c4cf',i:'#c6d9e9',s:'#a9c8d3',t:'#c8bfdf',o:'#c1d69b',j:'#cfdcb3',e:'#c9ceba',u:'#d7c499',r:'#ebe4d2'}
const rect=(x,y,w,h,c,extra='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" '+extra+'/>'
const text=(x,y,t,size=.91,c='#262327',ext='')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+c+'" '+ext+'>'+t+'</text>'
function layer(i,over=false){
 let f=M.levels[i],out='',col=['#3c3631','#087f84','#bd4328'][i]
 for(let [k,t]of Object.entries(f.tiles)){
 let [x,y]=k.split(',').map(Number)
 if(over){if(t==='#'||t==='+'){let d=[0,.17,.34][i];out+=rect(x+d,y+d,1-2*d,1-2*d,t==='+'?'#ec9e27':col)}else if(i===0)out+=rect(x,y,1,1,pal[t],'opacity=".56"')}
 else out+=rect(x,y,1,1,pal[t],'stroke="#584e411c" stroke-width=".046"')
 }
 if(!over){
 for(let [j,x,y,k]of M.props)if(j===i)out+=rect(x+.17,y+.17,.66,.66,'#79644e','rx=".14" opacity=".68"')
 for(let [x,y,r,s,name]of f.rooms){
 let t=name.replace('Celda · ',''),u=(x+r+1)/2,v=(y+s+1)/2
 if(name==='Claustro')v=30.5
 if(name==='Rellano')continue
 if(name==='Ropería')u=9
 if(name==='Coro')v=14.1
 if(name==='Pasaje oriental'){out+=text(45.5,35.5,'Paso M2',.95,'#3f3457','transform="rotate(90 45.5 35.5)"');continue}
 if(name.includes('servicio')){v=12;t='Servicio'}
 if(name==='Mirador')t='Mirador'
 if(name==='Almacén')v=14.7
 if(name==='Sala Secreta')v=58.4
 if(name==='Galería de la Biblioteca')v=48.2
 let size=Math.min(1.05,(r-x-.72)/(.56*t.length))
 out+=text(u,v,t,size,'#262327','paint-order="stroke" stroke="#fff9e9" stroke-width=".22"')
 }
 if(!i)for(let [x,y,t]of [[54,45,'P'],[52,55,'T']])out+=rect(x,y,1,1,'#812f35')+text(x+.5,y+.55,t,.78,'white')
 }
 for(let [n,pair]of M.links.entries())for(let [j,x,y]of pair)if(j===i)out+=rect(x-.16,y-.16,1.32,1.32,'#15516a','rx=".21"')+text(x+.5,y+.56,'ABC'[n],.89,'white')
 return '<g id="capa'+i+'">'+out+'</g>'
}
const svg=(body,view,w,h)=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+view+'" width="'+w+'" height="'+h+'" font-family="Arial" font-weight="bold" text-anchor="middle" dominant-baseline="central" style="background:#faf6ec">'+body+'</svg>'
const tower=rect(48,16,17,17,'#f1e7d8','stroke="#89795f" stroke-width=".18" stroke-dasharray=".6 .5"')+text(56.5,23,'TORRE · RESERVA',1.25)+text(56.5,25,'Sótano bajo la Torre',1)+text(56.5,27,'Sin acceso en esta prueba',.9)
let scale=text(-18,50,'5 losas',1.1);for(let n=0;n<5;n++)scale+=rect(-20.5+n,48,1,.65,n%2?'#b8a58d':'#3e3836')
let base=svg(layer(0)+tower+scale+text(-7,32,'Camino',.96)+text(56,7,'N ↑',2),'-25 -1 95 64',1900,1280)
let first=svg(layer(1),'-1 -1 45 19',1350,570),second=svg(layer(2),'-1 -1 45 19',1350,570)
let overlay=[0,1,2].map(i=>layer(i,true)).join('')
let combined=svg(overlay+tower+scale,'-25 -1 95 64',1900,1280)
let detail=svg(overlay,'-1 -1 45 19',1350,570)
for(let [n,data] of Object.entries({Baja:base,Residencia:first,Coro:second,Vertical:combined,Ejes:detail}))write(root+n+'.svg',data)
write(root+'Superposicion.html','<!doctype html><meta charset="utf-8"><title>Ejes · C3</title><style>body{margin:0;background:#faf6ec;font:16px system-ui}header{position:sticky;top:0;padding:16px;background:#28252a;color:white}label,a{padding:10px;color:inherit}svg{width:100%;height:auto}button{padding:6px}</style><header><a href="Informe.html">← Informe</a> Muros de fuera hacia dentro · <label><input type="checkbox" checked> PB · carbón</label><label><input type="checkbox" checked> P1 · verde</label><label><input type="checkbox" checked> P2 · rojo</label><button>Ampliar ala norte</button></header>'+combined+'<script>document.querySelectorAll("input").forEach((el,i)=>el.onchange=()=>document.getElementById("capa"+i).style.display=el.checked?"":"none");let zoom=false;document.querySelector("button").onclick=e=>{zoom=!zoom;document.querySelector("svg").setAttribute("viewBox",zoom?"-1 -1 45 19":"-25 -1 95 64");e.target.textContent=zoom?"Recinto entero":"Ampliar ala norte"}</script>')


