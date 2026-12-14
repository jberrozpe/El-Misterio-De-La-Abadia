import{readFileSync as read,writeFileSync as write}from'node:fs'
const f=n=>new URL(n,import.meta.url)
let s=read(f('estudio.js'),'utf8').replace('corridor,jug','corridor,jug,books,taper')
s=s.replace(' jug(ctx)',` for(let n=-7;n<=7;n++)for(let j=-2;j<=2;j++)if(Math.abs(n)+Math.abs(j)*2<8)put(31+n,25+j,'#311b22ac')
 for(let i=0;i<15;i++){
   put(14+i,25+(i>>1),'#aa633a')
   put(14+i,28+(i>>1),'#251620')
 }
 for(let i=0;i<6;i++)for(let j=0;j<8;j++)put(21+i,28+j+(i>>1),i===0||i===5||j===7?'#21151e':(i===2&&j===3)?'#bf996d':'#47363a')
 ctx.save();ctx.translate(0,8);jug(ctx);ctx.restore()`)
s=s.replace("deco(w-1,0,0,this.texture('books',64,116,shelf),100,25).setFlipX(true)","deco(w-1,.28,0,this.texture('books',48,80,books),100,25)")
s=s.replace("'candle_0',15,11","this.texture('taper',14,24,taper),20,11")
s=s.replace("if(L.night&&L.active>=0){",`c.save()
  if(L.night&&L.active>=0){
    const shift=L.active*192
    const left=shift-this.dark.x+520,top=shift/2-this.dark.y+360
    c.beginPath()
    for(const [x,y] of [[0,-84],[192,12],[192,96],[0,192],[-192,96],[-192,12]])c.lineTo(left+x,top+y)
    c.closePath();c.clip()`)
s=s.replace('glow(this.flames[L.active],104)','glow(this.flames[L.active],88)').replace('glow(this.lamp,124)','glow(this.lamp,104)').replace('  t.refresh()','  c.restore();t.refresh()')
s=s.replace("   c.globalCompositeOperation='source-atop'\n    c.globalCompositeOperation='source-over'","   c.globalCompositeOperation='source-over'")
s=s.replace("if(L.night&&L.active>=0){","if(L.night&&L.active>=0){")
write(f('estudio.js'),s)
