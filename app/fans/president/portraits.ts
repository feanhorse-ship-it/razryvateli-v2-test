import * as prev from './locker';
import type {Game,Origin} from './campaign';
export * from './locker';
export const ticket='raz.presidency.313.v1',v312=prev.ticket;
const upgrade=(s:Game):Game=>({...s,from313:s.log.length,rules313:s.pending===-1});
export const initial=(seed:number,origin:Origin[])=>upgrade(prev.initial(seed,origin));
export function migrate(raw:string,origin:Origin[]){
 const s=prev.migrate(raw,origin);return s?upgrade(s):null;
}
export function step(s:Game,cmd:string):Game{
 const n=prev.step(s,cmd);
 return n!==s&&!s.rules313&&n.pending===-1?{...n,rules313:true}:n;
}
// Rebuild previous commands with their original balance, including a match in progress.
export const persist=(s:Game)=>JSON.stringify({...JSON.parse(prev.persist(s)),v:313,from313:s.from313});
export function restore(raw:string):Game|null{
 try{
  if(raw.length>5000000)return null;
  const {v,log,from313,...older}=JSON.parse(raw);
  if(v!==313){const s=prev.restore(raw);return s?upgrade(s):null;}
  if(!Array.isArray(log)||log.length>100000||!Number.isInteger(from313)||from313<0||from313>log.length)return null;
  const base=prev.restore(JSON.stringify({...older,v:312,log:log.slice(0,from313)}));
  if(!base)return null;
  let s=upgrade(base);s.log=[];
  for(let i=from313;i<log.length;i++){
   const a=log[i];if(typeof a!=='string'||a.length>185)return null;
   const n=step(s,a);if(n===s)return null;
   s=n;s.log=[];
  }
  return {...s,log};
 }catch{return null;}
}
