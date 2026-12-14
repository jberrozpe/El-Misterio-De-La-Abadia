import{readFileSync as read,writeFileSync as write}from'node:fs'
const f=n=>new URL(n,import.meta.url),get=n=>read(f(n),'utf8')
let atlas=get('atlas.mjs')
atlas=atlas.replace('post(2,16,34)',`// Sombra bajo la almohada, pespunte y caídas del cobertor.
line('93684e',6,34,14,38,19,36,26,33)
line('f6dfb6',7,31,11,32,14,34,18,32)
line('d2a880',20,39,27,34,31,33,37,29)
line('fce8bb',24,39,31,35,34,34,42,29)
line('a57966',17,42,17,51,19,54)
line('e1c096',19,43,18,48)
line('621c2c',25,44,24,49,24,52)
line('b54844',27,46,26,51)
line('531c29',40,51,39,58,40,59)
line('a63838',42,51,41,57)
line('ac3e3b',32,44,42,39,49,37,54,34)
line('c15148',37,46,45,43,49,42)
line('681f31',47,50,53,46,62,43)
line('be4d41',51,53,60,48)
line('71232f',55,56,60,53,68,51,73,48)
for(let i=0;i<8;i++){
 const x=24+i*4,y=43+Math.floor(x/2)
 dot('efad55',x,y-1);dot('ae5d33',x+1,y-1);dot('c68744',x+2,y)
}
post(2,16,34)`).replace('off=108',`line('w',66,68,72,65,76,64,80,62)
line('o',64,63,70,60,76,57)
line('u',65,72,76,67,81,64)
for(const [x,y] of [[2,16],[59,53],[88,39],[30,2]]){
 line('h',x-2,y+1,x,y);line('d',x+1,y+5,x+1,y+12)
 dot('h',x-2,y+5);dot('u',x-1,y+9)
}
off=108`).replace('// Libro cerrado',`// Desgaste del tablero y veta en torno al nudo.
line('824632',12,37,18,34,21,34,24,33)
line('f9c578',13,37,18,35,21,35)
line('a35d32',27,45,33,42,36,42,39,41)
line('edb26c',47,43,55,39,58,38)
line('6b3528',69,32,73,30,75,30,78,28)
line('e1a35c',69,33,74,31)
line('d88a4a',12,46,16,48,20,49,24,52)
line('45232a',12,47,19,50,25,53)
for(let x=5;x<84;x++)for(let y=14;y<53;y++){
 const j=(4+x)*4+y*stride+1
 if(!buf[j+3]||buf[j+3]<255)continue
 const sun=Math.max(0,1-Math.abs(x-19-(y-22)*.8)/25)
 buf[j]=Math.min(255,buf[j]*(.78+.49*sun))
 buf[j+1]=Math.min(255,buf[j+1]*(.77+.53*sun))
 buf[j+2]=Math.min(255,buf[j+2]*(.84+.37*sun))
}
// Libro cerrado`).replace('// Banqueta',`line('ceab78',38,36,43,34,46,33);line('e4c79b',41,36,46,34)
line('7a4332',30,26,34,17,39,11);dot('ffb24c',46,39)
dot('9eadae',29,30);dot('728596',29,31)
line('53252a',48,20,57,25,69,19)
line('cb9954',53,19,59,16,63,18)
// Banqueta`)
write(f('final.mjs'),atlas)
let s=get('base.js')
s="import {shadow,daylight,windowStone,lightCone,corridor,jug} from './luz.js'\n"+s
s=s.slice(0,s.indexOf(' box(-6,-3'))+` for(let n=0;n<3;n++){
   const x=17+n*5,y=28+Math.floor(n*2.5)
   for(let j=0;j<9;j++)put(x,y+j,'#321d25')
 }
 jug(ctx)
`+s.slice(s.indexOf('}\nclass Study'))
s=s.replace('[[5,5],[6,6]]','[[5,5]]').replace('  for(let i=0;i<2;i++){\n    const base=i*S',`  this.bays=[]
  spr(0,0,0,this.texture('paso',720,512,corridor),120,-3400)
  for(let i=0;i<2;i++){
    const base=i*S`)
s=s.replace("    deco(.28,2,24,'pilot_window',44,25).setFlipX(true)",`    spr(base,0,0,this.texture('contact',480,320,shadow),96,-3300)
    const sun=spr(base,0,0,this.texture('sun',480,320,daylight),96,-3200)
    const opening=spr(base+.28,2,24,this.texture('ventana',40,62,c=>windowStone(c,false)),51,25)
    this.texture('ventanaNoche',40,62,c=>windowStone(c,true))
    const cone=spr(base+.28,2,24,this.texture('haz',104,113,lightCone),45,27)
    this.bays.push({opening,sun,cone})`)
s=s.replace('    const open=L.active===i','    const open=L.active===i')
s=s.replace('   const open=L.active===i',`   const open=L.active===i
   const {opening,sun,cone}=this.bays[i]
   const visible=i===1?Math.max(0,1-2*L.cut[0]):1
   opening.setTexture(L.night?'ventanaNoche':'ventana').setAlpha(visible*(.19+.81*L.focus[i]))
   sun.setAlpha(L.night?0:L.focus[i])
   cone.setAlpha(L.night?0:L.focus[i]*visible)`)
s=s.replace("if(L.night&&L.active>=0)glow(this.flames[L.active],108)",`if(L.night&&L.active>=0){
    glow(this.flames[L.active],104)
    const o=this.bays[L.active].opening
    let x=o.x-this.dark.x+520,y=o.y-this.dark.y+335
    c.globalCompositeOperation='destination-out'
    let g=c.createRadialGradient(x,y,5,x,y,89)
    g.addColorStop(0,'#ffffffaa');g.addColorStop(1,'#ffffff00')
    c.fillStyle=g;c.fillRect(x-90,y-90,180,180)
    c.globalCompositeOperation='source-atop'
    c.globalCompositeOperation='source-over'
  }`)
write(f('estudio.js'),s)

