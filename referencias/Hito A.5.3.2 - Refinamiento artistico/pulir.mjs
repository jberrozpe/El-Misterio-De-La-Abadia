import{readFileSync as read,writeFileSync as write}from'node:fs'
const f=n=>new URL(n,import.meta.url)
let s=read(f('estudio.js'),'utf8')
s=s.replace('  c.save()\n  if(L.night&&L.active>=0){','  c.save()\n  if(L.night&&L.active>=0){')
s=s.replace('    c.closePath();c.clip()','    c.closePath();c.clip()')
s=s.replace('  c.restore();t.refresh()',`  if(L.night&&L.active>=0){
    // Penumbra en las dos caras que dan al pasillo y a la estancia vecina.
    const shift=L.active*192,cx=shift-this.dark.x+520,cy=shift/2-this.dark.y+360
    for(const dx of [-1,1]){
     const g=c.createLinearGradient(cx,cy+142,cx+dx*20,cy+182)
     g.addColorStop(0,'#05091a00');g.addColorStop(.52,'#05091a38');g.addColorStop(1,'#05091aaf')
     c.fillStyle=g;c.fillRect(cx-192,cy-84,384,276)
    }
  }
  c.restore();t.refresh()`)
s=s.replace('floor?\'#181621bd\'','floor?\'#181621cf\'')
write(f('estudio.js'),s)
let l=read(f('luz.js'),'utf8')
l=l.replace('  const y=43+Math.floor(x/2)','  const y=44+Math.floor(x/2)').replace('j<12;j++','j<13;j++').replace('for(let n=0;n<9;n++)put(x+3,y+n,n===0||n===8?', 'for(let n=0;n<9;n++)put(x+3,y+n,n===0||n===8?')
l=l.replace('const x=8+i*4,y=47+2*i,h=[17,15,16,12,13][i]', 'const x=8+i*4,y=48+2*i,h=[15,13,16,12,13][i]')
l=l.replace('   }\n }\n for(let x=-4;',`   }
   for(let j=0;j<9;j++)for(let v=0;v<=2;v++){
    put(x+j,y-h+1-Math.floor(j/2)+v,v===1?'#bd915c':'#45232a')
   }
 }
 for(let x=-4;`)
l=l.replace('put(34+x,59-y+Math.floor(Math.abs(x)/3),y===7?', 'put(34+x,60-y-Math.floor(Math.abs(x)/3),y===7?')
l=l.replace('for(let x=0;x<37;x++)','for(let x=0;x<38;x++)').replace('x=0;x<38;x++){','x=0;x<38;x++){')
l=l.replace('const y=44+Math.floor(x/2)','const y=44+Math.floor(x/2)')
l=l.replace(' for(let x=-4;x<=4;x++)for(let y=0;y<8;y++)',' for(let x=-4;x<=4;x++)for(let y=0;y<8;y++)')
l=l.replace("x<0?'#82492b':'#4a2720')","x<0?'#82492b':'#4a2720')\n for(let x=-3;x<=3;x++)put(34+x,52,'#331e20')")
l=l.replace('const s=y-.48*x','const s=y-.38*x').replace('s<94||s>126','s<91||s>128').replace('(s-94)/3,(126-s)/4','(s-91)/3,(128-s)/4')
write(f('luz.js'),l)
