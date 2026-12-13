export function red(M){
 const props=new Map(M.props.map(([i,x,y,k])=>[[i,x,y].join(),k])), stairs=new Map
 for(let [j,[a,b]] of M.links.entries())for(let [p,q] of [[a,b],[b,a]])stairs.set(p.join(),{q,j})
 const tile=(i,x,y)=>M.levels[i]?.tiles[[x,y]],walk=(i,x,y)=>!!tile(i,x,y)&&tile(i,x,y)!='#'&&!props.has([i,x,y].join())
 function search(a,b,mode=0,allow=true){
 let queue=[a],prev=new Map([[a.join(),null]])
 for(let p of queue){
 let [i,x,y]=p, steps=[[i,x+1,y],[i,x-1,y],[i,x,y+1],[i,x,y-1]],s=stairs.get(p.join())
 if(b&&p.join()==b.join()){let out=[];while(p){out.unshift(p);p=prev.get(p.join())}return out}
 if(s&&(!mode||mode===1&&s.j!==2||mode===2&&s.j!==0))steps.push(s.q)
 for(let t of steps)if(!prev.has(t.join())&&walk(...t)&&(allow||!secret(...t))){prev.set(t.join(),p);queue.push(t)}
 }
 return b?null:prev
 }
 function secret(i,x,y){return !i&&y===53&&(x===63||x===64)}
 return {props,stairs,tile,walk,search,secret}
}
