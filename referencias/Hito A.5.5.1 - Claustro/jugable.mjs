import {createRequire} from 'node:module'
import {writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
const dir=import.meta.dirname+'/',req=createRequire(process.cwd()+'/package.json'),{build}=await import(pathToFileURL(req.resolve('vite').replace('index.cjs','dist/node/index.js')))
function demo(s){
 const ready=setInterval(()=>{
 if(!s.playerSprite||!s.sys.isActive()||!document.querySelector('#btn-title-new'))return
 document.querySelector('#btn-title-new').click()
 if(s.modalOpen)return
 clearInterval(ready)
 let labels=document.querySelector('#chk-labels')
 if(labels.checked)labels.click()
 s.changeZoom(-s.cameraLevel)
 document.querySelector('#zoom-level').value='Alejado'
 document.querySelector('#zoom-out').disabled=true
 const bar=document.createElement('div')
 bar.style.cssText='position:fixed;bottom:10px;left:50%;transform:translateX(-50%);z-index:2000;display:flex;gap:4px;padding:4px;background:#1a1614ca;border-radius:6px;max-width:95vw;flex-wrap:wrap;justify-content:center;pointer-events:auto'
 let night=location.hash==='#noche'
 function visit(x,y){s.switchFloor(0,x+.5,y+.5,false)}
 function light(){s.setLiturgicalSlot(night?5:2,false,true,true);s.autoAdvance=false;if(s.lanternOn!==night)s.toggleLantern()}
 function button(name,fn){
 let b=document.createElement('button');b.textContent=name;b.style.cssText='cursor:pointer;border:1px solid #866449;color:#f5dcad;background:#271f1d;padding:6px 9px;border-radius:4px;font:14px Georgia'
 b.onclick=()=>{b.blur();if(!s.modalOpen)fn(b)}
 bar.append(b);return b
 }
 button('Arcos',()=>visit(43,21))
 button('Galería',()=>visit(44,30))
 button('Fuente',()=>visit(46,25))
 button('Árbol',()=>visit(39,20))
 button(night?'Ver Sexta':'Ver Maitines',b=>{night=!night;light();b.textContent=night?'Ver Sexta':'Ver Maitines'})
 button('−',b=>{for(let a of bar.children)if(a!==b)a.hidden=!a.hidden;b.textContent=b.textContent==='−'?'+':'−'})
 document.body.appendChild(bar)
 light();visit(43,21)
 },100)
}
const {output}=await build({logLevel:'error',plugins:[{name:'visita',enforce:'pre',transform(s,id){
if(!/\/src\/.*\.ts$/.test(id))return
s=s.replaceAll('localStorage.','window.visitaStorage.')
if(id.endsWith('/main.ts'))s+='\n('+demo.toString()+')(abbeyScene)'
return s
}}],build:{write:false,assetsInlineLimit:10000000,minify:false}})
const js=output.find(f=>f.type==='chunk').code,css=output.find(f=>f.fileName.endsWith('.css')).source
let html=output.find(f=>f.fileName==='index.html').source
html=html.replace(/<script type="module"[^>]+><\/script>/,'').replace(/<link rel="stylesheet"[^>]*>/,()=>'<style>'+css+'</style>')
html=html.replace('</body>',()=>'<script>const partida=new Map();window.visitaStorage={getItem:k=>partida.get(k)??null,setItem:(k,v)=>partida.set(k,v),removeItem:k=>partida.delete(k)}</script><script type="module">'+js.replaceAll('</script','<\\/script')+'</script></body>')
writeFileSync(dir+'Probar.html',html)
console.log(html.length,output.length)
