import * as prev from './touchline';
import type {Game,Origin} from './campaign';
export * from './touchline';
export const ticket='raz.presidency.38.v1',v37=prev.ticket;
// Record the command boundary once, without nesting the whole career in another JSON string.
// A match in progress at the boundary keeps its original rule set until the final whistle.
function upgrade(s:Game):Game{
 return {...s,from38:s.log.length,keeperTrait:s.pending===-1};
}
export const initial=(seed:number,origin:Origin[])=>upgrade(prev.initial(seed,origin));
export function migrate(raw:string,origin:Origin[]){
 const s=prev.migrate(raw,origin);return s?upgrade(s):null;
}
export function step(s:Game,a:string):Game{
 const n=prev.step(s,a);
 return n!==s&&!s.keeperTrait&&n.pending===-1?{...n,keeperTrait:true}:n;
}
export const persist=(s:Game)=>JSON.stringify({v:38,start:s.start,log:s.log,from38:s.from38});
export function restore(raw:string):Game|null{
 try{
  if(raw.length>5000000)return null;
  const {v,start,log,from38}=JSON.parse(raw);
  if(v!==38){const g=prev.restore(raw);return g?upgrade(g):null;}
  if(typeof start!=='string'||!Array.isArray(log)||log.length>100000||
     !Number.isInteger(from38)||from38<0||from38>log.length)return null;
  const g=prev.restore(JSON.stringify({v:37,start,log:log.slice(0,from38)}));
  if(!g)return null;
  let s=upgrade(g);
  s.log=[];
  for(let i=from38;i<log.length;i++){
   const a=log[i];
   if(typeof a!=='string'||a.length>48)return null;
   const n=step(s,a);
   if(n===s)return null;
   s=n;s.log=[];
  }
  return {...s,log};
 }catch{return null;}
}
