import {red}from './red.mjs'
import {readFileSync}from 'node:fs'
const M=JSON.parse(readFileSync(import.meta.dirname+'/data/mapa.json')),R=red(M),a=[1,3,3],map=R.search(a)
console.log('connected',map.size,Object.entries(M.pts).filter(([k,p])=>!map.has(p.join())), 'bypass',!!R.search(a,[0,52,55],0,false))
for(let [i,l] of M.levels.entries()){
let orphan=Object.keys(l.tiles).filter(k=>R.walk(i,...k.split(',').map(Number))&&!map.has(i+','+k));console.log(orphan.length,orphan.slice(0,12),l.doors.filter(k=>!map.has(i+','+k)))
}
for(let p of [[1,3,3],[1,33,3],[0,34,23],[0,54,45],[2,3,14]]) console.log(p,[[0,34,23],[0,17,37],[0,52,55]].map(q=>[1,2].map(m=>R.search(p,q,m)?.length)))
