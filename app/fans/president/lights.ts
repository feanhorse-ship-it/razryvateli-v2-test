import * as old from './dugout';
import type {Game,Origin} from './campaign';
export * from './dugout';
export const ticket='raz.presidency.310.v1',v39=old.ticket;
// Match outcomes are regenerated from a log. Only matches begun after this
// boundary use the revised positional fit, chance selection and corner odds.
function upgrade(s:Game):Game{
 return {...s,from310:s.log.length,rules310:s.pending===-1};
}
export const initial=(seed:number,origin:Origin[])=>upgrade(old.initial(seed,origin));
export function migrate(raw:string,origin:Origin[]){
 const s=old.migrate(raw,origin);return s?upgrade(s):null;
}
export function step(s:Game,cmd:string):Game{
 const n=old.step(s,cmd);
 return n!==s&&!s.rules310&&n.pending===-1?{...n,rules310:true}:n;
}
export const persist=(s:Game)=>JSON.stringify({v:310,start:s.start,log:s.log,from38:s.from38,from39:s.from39,from310:s.from310});
export function restore(raw:string):Game|null{
 try{
  if(raw.length>5000000)return null;
  const {v,start,log,from38,from39,from310}=JSON.parse(raw);
  if(v!==310){const s=old.restore(raw);return s?upgrade(s):null;}
  if(!Array.isArray(log)||log.length>100000||!Number.isInteger(from310)||from310<0||from310>log.length)return null;
  const base=old.restore(JSON.stringify({v:39,start,log:log.slice(0,from310),from38,from39}));
  if(!base)return null;
  let s=upgrade(base);
  s.log=[];
  for(let i=from310;i<log.length;i++){
   const a=log[i];
   if(typeof a!=='string'||a.length>160)return null;
   const n=step(s,a);if(n===s)return null;
   s=n;s.log=[];
  }
  return {...s,log};
 }catch{return null;}
}
