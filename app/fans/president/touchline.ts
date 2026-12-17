import * as prev from './campaign';
import {arrange,identity} from './alignment';
import type {Game,Origin} from './campaign';
export * from './campaign';
export const ticket='raz.presidency.37.v1',previous=prev.ticket,v35=prev.previous;
function upgrade(base:Game):Game{
 // The inner replay is always decoded by 3.6. A match already in progress
 // finishes under the rules it started with.
 const pending=base.pending>=0;
 const starters=base.line.map(id=>prev.player(base,id));
 const pristine=base.log.length===0&&base.rounds.length===0&&!base.legacy&&base.season===1&&base.coach<0;
 const line=pending?base.line:arrange(pristine?base.roster:starters);
 return {...base,modern:!pending,start:prev.persist(base),line,log:[]};
}
export function initial(seed:number,origin:Origin[]){
 const g=prev.initial(seed,origin);
 return upgrade(g);
}
export function migrate(raw:string,origin:Origin[]){
 const s=prev.migrate(raw,origin);return s?upgrade(s):null;
}
function applyCard(s:Game,cmd:string){
 if(s.pending!==-1||!/^card:[1-9]\d{0,15}:[1-9]\d?(,[1-9]\d?){5}$/.test(cmd))return s;
 const [,id,values]=cmd.split(':'),p=prev.player(s,+id);
 if(!p||p.id<=0||p.rating?.join(',')===values)return s;
 const base=values.split(',').map(Number);
 // Track points hidden by the 99 cap so later card corrections cannot erase them.
 const excess=base.map((_,i)=>p.skills[i]-p.base[i]+(p.capped?.[i]??0));
 const skills=base.map((v,i)=>Math.min(99,v+excess[i]));
 const capped=base.map((v,i)=>v+excess[i]-skills[i]);
 const next={...p,rating:base,base,skills,capped,focus:skills[p.focus]===99?-1:p.focus};
 return {...s,log:[...s.log,cmd],roster:s.roster.map(q=>q===p?next:q)};
}
export function syncCards(s:Game,rows:Origin[]|null){
 if(!rows||s.pending!==-1)return s;
 let next=s;
 for(const row of rows){
  if(!row.rating)continue;
  const p=prev.player(s,row.id);
  if(!p||identity(row)!==identity(p))continue;
  next=applyCard(next,'card:'+p.id+':'+row.rating.join(','));
 }
 return next;
}
export function step(s:Game,a:string):Game{
 if(a.startsWith('card:'))return applyCard(s,a);
 const n=prev.step(s,a);
 if(n===s)return s;
 if(!s.modern&&n.pending===-1)return {...n,modern:true,line:arrange(n.line.map(id=>prev.player(n,id)))};
 return n;
}
export const persist=(s:Game)=>JSON.stringify({v:37,start:s.start,log:s.log});
export function restore(raw:string):Game|null{
 try{
  if(raw.length>5000000)return null;
  const {v,start,log}=JSON.parse(raw);
  if(v===35||v===36){const g=prev.restore(raw);return g?upgrade(g):null;}
  if(v!==37||typeof start!=='string'||!Array.isArray(log)||log.length>100000)return null;
  const g=prev.restore(start);if(!g)return null;
  let s=upgrade(g);
  for(const a of log){
   if(typeof a!=='string'||a.length>48)return null;
   const n=step(s,a);if(n===s)return null;
   s=n;s.log=[];
  }
  return {...s,log};
 }catch{return null;}
}
