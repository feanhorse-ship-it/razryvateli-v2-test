import * as prev from './lights';
import {identity} from './alignment';
import type {Game,Origin} from './campaign';
export * from './lights';
export const ticket='raz.presidency.311.v1',v310=prev.ticket;
const upgrade=(s:Game):Game=>({...s,from311:s.log.length,rules311:s.pending===-1});
export const initial=(seed:number,origin:Origin[])=>upgrade(prev.initial(seed,origin));
export function migrate(raw:string,origin:Origin[]){
 const s=prev.migrate(raw,origin);return s?upgrade(s):null;
}
// Each revision of the published profile belongs to a specific point in the career.
// Replays therefore keep the shirt, dimensions, and attributes from that day.
function updateSize(s:Game,cmd:string):Game{
 if(!s.rules311||s.pending!==-1||!/^size:[1-9]\d{0,15}:\d{1,3}:\d{1,3}$/.test(cmd))return s;
 const [,id,height,weight]=cmd.split(':').map(Number);
 const p=prev.player(s,id);
 if(!p||height>250||weight>250||!Number.isSafeInteger(id)||(height===(p.height??0)&&weight===(p.weight??0)))return s;
 return {...s,log:[...s.log,cmd],roster:s.roster.map(q=>q===p?{...q,height,weight}:q)};
}
export function syncCards(s:Game,rows:Origin[]|null,offline=false){
 if(!rows||s.pending!==-1)return s;
 let next=prev.syncCards(s,rows);
 for(const r of rows){
  const p=prev.player(next,r.id);
  if(!p||r.id<=0||identity(p)!==identity(r))continue;
  const height=(offline?p.height:undefined)??r.height??p.height??0;
  const weight=(offline?p.weight:undefined)??r.weight??p.weight??0;
  next=updateSize(next,'size:'+p.id+':'+height+':'+weight);
 }
 return next;
}
export function step(s:Game,cmd:string):Game{
 if(cmd.startsWith('size:'))return updateSize(s,cmd);
 const n=prev.step(s,cmd);
 return n!==s&&!s.rules311&&n.pending===-1?{...n,rules311:true}:n;
}
export const persist=(s:Game)=>JSON.stringify({...JSON.parse(prev.persist(s)),v:311,from311:s.from311});
export function restore(raw:string):Game|null{
 try{
  if(raw.length>5000000)return null;
  const {v,start,log,from38,from39,from310,from311}=JSON.parse(raw);
  if(v!==311){const g=prev.restore(raw);return g?upgrade(g):null;}
  if(!Array.isArray(log)||log.length>100000||!Number.isInteger(from311)||from311<0||from311>log.length)return null;
  const base=prev.restore(JSON.stringify({v:310,start,log:log.slice(0,from311),from38,from39,from310}));
  if(!base)return null;
  let s=upgrade(base);
  s.log=[];
  for(let i=from311;i<log.length;i++){
   const a=log[i];if(typeof a!=='string'||a.length>185)return null;
   const n=step(s,a);if(n===s)return null;
   s=n;s.log=[];
  }
  return {...s,log};
 }catch{return null;}
}
