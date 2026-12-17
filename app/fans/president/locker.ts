import * as prev from './duels';
import type {Game,Origin} from './campaign';
import {freshRoom,beforeKick,clearRound,decide,evaluateMatch,goodbye} from './room';
export * from './duels';
export const ticket='raz.presidency.312.v1',v311=prev.ticket;
const upgrade=(s:Game):Game=>({...s,from312:s.log.length,...(s.pending===-1?{room:freshRoom()}:{})});
export const initial=(seed:number,origin:Origin[])=>upgrade(prev.initial(seed,origin));
export function migrate(raw:string,origin:Origin[]){
 const s=prev.migrate(raw,origin);return s?upgrade(s):null;
}
export function step(s:Game,cmd:string):Game{
 if(cmd.startsWith('room:')||cmd.startsWith('chat:'))return decide(s,cmd);
 const base=cmd.startsWith('play:')?beforeKick(s):s;
 const next=prev.step(base,cmd);
 if(next===base)return s;
 if(!s.room)return next.pending===-1?{...next,room:freshRoom()}:next;
 if(s.pending!==-1&&next.pending===-1)return evaluateMatch(s,next);
 if(cmd==='next'||cmd==='season')return clearRound(next);
 if(cmd.startsWith('sell:'))return goodbye(next,Number(cmd.slice(5)));
 return next;
}
// Reconstruct trust, promises and partnerships from validated career commands.
// Older saves can contain an unfinished match, which retains its original engine.
export const persist=(s:Game)=>JSON.stringify({...JSON.parse(prev.persist(s)),v:312,from312:s.from312});
export function restore(raw:string):Game|null{
 try{
  if(raw.length>5000000)return null;
  const {v,start,log,from38,from39,from310,from311,from312}=JSON.parse(raw);
  if(v!==312){const s=prev.restore(raw);return s?upgrade(s):null;}
  if(!Array.isArray(log)||log.length>100000||!Number.isInteger(from312)||from312<0||from312>log.length)return null;
  const base=prev.restore(JSON.stringify({v:311,start,log:log.slice(0,from312),from38,from39,from310,from311}));
  if(!base)return null;
  let s=upgrade(base);s.log=[];
  for(let i=from312;i<log.length;i++){
   const a=log[i];if(typeof a!=='string'||a.length>185)return null;
   const n=step(s,a);if(n===s)return null;
   s=n;s.log=[];
  }
  return {...s,log};
 }catch{return null;}
}
