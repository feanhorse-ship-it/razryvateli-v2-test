import {arrange} from './alignment';
import {enhance} from './broadcast';
import * as core from './career';
import {backup,director,type Scene,type Cast} from './moments';
import type {Origin,Footballer,Result} from './career';
export * from './career';
export const ticket='raz.presidency.36.v1',previous=core.ticket;
export const leagues=[
 {title:'Кубок района',bonus:0,prize:0,teams:core.teams,marks:core.emblems},
 {title:'Первая лига Петербурга',bonus:5,prize:12,teams:['Разрыватели','Гавань','Литейный','Обводный','Лахта','Метеор','Крестовский','Нарвские ворота'],marks:['Р','ГВ','Л','ОБ','ЛХ','М','КР','НВ']},
 {title:'Высшая лига Невы',bonus:10,prize:25,teams:['Разрыватели','Балтийский шторм','Гранит','Невские львы','Полюс','Адмирал','Белые ночи','Аврора'],marks:['Р','БШ','ГР','НЛ','П','АД','БН','АВ']}
];
export type Deal={wage:number;left:number;injury:number;ban:number;cards:number};
export type Broadcast={detail?:import('./dugout').Flow;cast:Cast;clips:Scene[];minute:number;salary:number;grant:number;renewed:string[];decision:string;before:number};
export type Game=core.Game&{
 from312?:number;room?:import('./room').Room;from39?:number;live39?:import('./dugout').Flow;bookings:Record<number,number>;division:number;past:number[];deals:Record<number,Deal>;pending:number;
 films:Record<number,Broadcast>;start:string;
};
export const league=(s:Game)=>leagues[s.division];
export const table=(s:Game)=>core.table(s).map(t=>({...t,name:league(s).teams[t.id]}));
export const summary=(s:Game)=>({...core.summary(s),champion:table(s)[0].name});
export function destination(tier:number,place:number){
 return Math.min(2,Math.max(0,tier+(place<=2?1:place>=7?-1:0)));
}
export const baseWage=(p:Footballer)=>p.id>0?(p.captain?3:2):3+Math.floor(p.fee/90);
const contract=(p:Footballer):Deal=>({wage:baseWage(p),left:14,injury:0,ban:0,cards:0});
export const payroll=(s:Game)=>s.roster.reduce((a,p)=>a+s.deals[p.id].wage,0);
export const status=(d:Deal)=>d.injury?'Травма · '+d.injury+(d.injury===1?' игра':' игры'):d.ban?'Дисквалификация · 1 игра':'';
export const ready=(s:Game,id:number)=>!!s.deals[id]&&!status(s.deals[id]);
export const available=(s:Game)=>s.roster.filter(p=>ready(s,p.id));
export function selectTeam(s:Game){
 const pool=available(s);
 if(s.modern)return arrange(pool,[],s.rules310);
 if(!pool.some(p=>p.pos===0)){
  const sub=pool.find(backup);
  if(sub)return core.lineup(pool.map(p=>p===sub?{...p,pos:0}:p));
 }
 return core.lineup(pool);
}
export function repair(s:Game){
 if(s.modern){
  const pool=available(s);
  if(s.line.every(id=>ready(s,id))&&(!pool.some(p=>p.pos===0)||core.player(s,s.line[0]).pos===0))return s.line;
  return arrange(pool,s.line,s.rules310);
 }
 const best=selectTeam(s);
 const line=s.line.slice();
 const noKeeper=core.player(s,line[0]).pos!==0&&core.player(s,best[0]).pos===0;
 if(!noKeeper&&line.every(id=>ready(s,id)))return line;
 // Retain manual slots whenever a like-for-like substitution is possible.
 if(noKeeper||!ready(s,line[0]))return best;
 for(let i=1;i<7;i++)if(!ready(s,line[i])){
  const subs=available(s).filter(p=>!line.includes(p.id));
  const sub=subs.find(p=>p.pos===core.player(s,line[i]).pos)??subs.find(p=>p.pos!==0);
  if(!sub)return best;
  line[i]=sub.id;
 }
 return line;
}
function upgrade(base:core.Game):Game{
 return {...base,start:core.persist({...base,origin:base.origin.map(({id,name,no,pos,captain,rating,height,weight})=>({id,name,no,pos,captain,rating,height,weight}))}),log:[],pending:-1,films:{},bookings:{},tierBonus:0,division:0,past:base.history.map(()=>0),
  deals:Object.fromEntries(base.roster.map(p=>[p.id,contract(p)]))};
}
export const initial=(seed:number,origin:Origin[])=>upgrade(core.initial(seed,origin));
export function preview(s:Game){
 const sim=core.step(s,'play:'+s.pending);
 const r=sim.rounds[s.rounds.length];
 const d=director(s,r,league(s).teams[r.results[0].b]);
 const deals:Record<number,Deal>={};
 const renewed:string[]=[];
 for(const p of s.roster){
  const c=s.deals[p.id],expires=c.left===1;
  if(expires)renewed.push(p.name);
  deals[p.id]={...c,left:expires?14:c.left-1,wage:expires?Math.min(c.wage+1,baseWage(p)+3):c.wage,
   injury:Math.max(0,c.injury-1),ban:Math.max(0,c.ban-1)};
 }
 const pool=s.line.map((id,i)=>({id,i,p:core.player(s,id)}));
 // A full seven must remain available even with the minimum published roster.
 let spare=Object.values(deals).filter(c=>!status(c)).length-7;
 const candidates=pool.filter(({id})=>spare>0||deals[id].cards<2);
 if(candidates.length&&d.draw(1)<.81){
  const {i,id,p}=candidates[Math.floor(d.draw(2)*candidates.length)];
  const c=deals[id];
  c.cards++;
  if(c.cards===3){c.cards=0;c.ban=1;spare--;}
  const reason=['затягивает розыгрыш','спорит с судьёй','откидывает мяч после свистка','срывает быстрый розыгрыш'][Math.floor(d.draw(6)*4)];
  d.scenes.push({minute:d.cardMinute,kind:'card',slot:i,text:p.name+' '+reason+'. '+(c.ban?'Третья жёлтая! Пропустит следующий матч.':'Жёлтая карточка · '+c.cards+' из 3.')});
 }
 const fit=pool.filter(({id})=>!deals[id].ban);
 const hurt=fit[Math.floor(d.draw(3)*fit.length)];
 if(spare>0&&hurt&&d.draw(4)<.17+(100-hurt.p.energy)*.005){
  const n=1+Math.floor(d.draw(5)*3);
  deals[hurt.id].injury=n;
  d.scenes.push({minute:d.knockMinute,kind:'knock',slot:hurt.i,text:hurt.p.name+' прихрамывает после стыка. Доиграет до свистка, потом пропустит '+(n===1?'один матч':n+' матча')+'.'});
 }
 if(s.modern)enhance(s,d);
 d.scenes.sort((a,b)=>a.minute-b.minute);
 return {...d,deals,renewed,other:r.results[0].b};
}
function settle(s:Game,choice:number,action:string):Game{
 const d=preview(s),route=d.routes[choice],e=route.scene;
 const bonus=d.scenes.filter(c=>(c.kind==='goal'&&c.openNet)||(c.kind==='against'&&c.dodge));
 if(e.kind==='goal'||e.kind==='against')bonus.push(e);
 const base=core.step(s,'play:'+s.pending,bonus);
 const clips=[...d.scenes,e].sort((a,b)=>a.minute-b.minute);
 const w=s.rounds.length,salary=payroll(s),prize=league(s).prize,grant=Math.max(0,salary-base.cash-prize);
 const ledger=base.ledger.slice();
 if(prize)ledger.push({title:'Премия дивизиона',week:w+1,amount:prize});
 if(grant)ledger.push({title:'Помощь на зарплаты',week:w+1,amount:grant});
 ledger.push({title:'Зарплаты команды',week:w+1,amount:-salary});
 const film:Broadcast={cast:d.cast,clips,minute:e.minute,salary,grant,renewed:d.renewed,decision:d.label+' · '+route.label,before:s.cash};
 const rounds=base.rounds.slice();
 rounds[w]={...rounds[w],clips} as Result;
 const n:Game={...s,...base,rounds,pending:-1,log:[...s.log,action],ledger,cash:base.cash+prize+grant-salary,
  films:{...s.films,[w]:film},deals:d.deals};
 return {...n,line:repair(n)};
}
export function step(s:Game,a:string):Game{
 if(s.pending!==-1)return /^resolve:[01]$/.test(a)?settle(s,Number(a.slice(-1)),a):s;
 if(s.report||s.rounds.length===core.weeks){
  const n=core.step(s,a);
  if(n===s)return s;
  if(a!=='season')return {...s,...n};
  const row=summary(s),division=destination(s.division,row.place);
  const deals=Object.fromEntries(s.roster.map(p=>[p.id,{...s.deals[p.id],cards:0}]));
  return {...s,...n,history:[...s.history,row],past:[...s.past,s.division],division,tierBonus:leagues[division].bonus,deals,films:{},bookings:{}};
 }
 const log=[...s.log,a];
 if(a==='auto')return {...s,line:selectTeam(s),log};
 if(/^renew:-?\d{1,16}$/.test(a)){
  const id=Number(a.slice(6)),c=s.deals[id];
  if(!c||c.left>7||s.cash<c.wage*2)return s;
  const entry={week:s.rounds.length+1,title:'Продление · '+core.player(s,id).name,amount:-c.wage*2};
  return {...s,log,cash:s.cash+entry.amount,ledger:[...s.ledger,entry],deals:{...s.deals,[id]:{...c,left:c.left+14}}};
 }
 if(a.startsWith('play:')){
  if(!/^play:[0-2]$/.test(a)||s.choice<0||s.coach<0||!s.line.every(id=>ready(s,id)))return s;
  return {...s,log,pending:Number(a.slice(-1))};
 }
 if(a.startsWith('swap:')){
  const [,first,last]=a.split(':');
  const i=s.line.indexOf(+first),j=s.line.indexOf(+last);
  if(i<0||!ready(s,+last)||first===last||!/^swap:-?\d{1,16}:-?\d{1,16}$/.test(a))return s;
  const line=s.line.slice();line[i]=+last;if(j!==-1)line[j]=+first;
  const pool=available(s);
  if(pool.some(p=>!p.pos)&&core.player(s,line[0]).pos!==0)return s;
  if(pool.filter(p=>p.pos!==0).length>=6&&line.slice(1).some(id=>!core.player(s,id).pos))return s;
  return {...s,log,line};
 }
 const n=core.step(s,a);
 if(n===s)return s;
 if(a.startsWith('buy:')){
  const p=n.roster.at(-1)!;
  return {...s,...n,deals:{...s.deals,[p.id]:{...contract(p),cards:s.bookings[p.id]??0}}};
 }
 if(a.startsWith('sell:')){
  const id=Number(a.slice(5));
  if(!ready(s,id))return s;
  const deals={...s.deals};delete deals[id];return {...s,...n,deals,bookings:{...s.bookings,[id]:s.deals[id].cards}};
 }
 return {...s,...n};
}
export const persist=(s:Game)=>JSON.stringify({v:36,start:s.start,log:s.log});
export function restore(raw:string):Game|null{
 try{
  if(raw.length>3600000)return null;
  const {v,start,log}=JSON.parse(raw);
  if(v===35){const base=core.restore(raw);return base?upgrade(base):null;}
  if(v!==36||typeof start!=='string'||!Array.isArray(log)||log.length>90000)return null;
  const base=core.restore(start);if(!base)return null;
  let s=upgrade(base);
  for(const a of log){
   if(typeof a!=='string'||a.length>46)return null;
   const n=step(s,a);if(n===s)return null;
   s=n;s.log=[];
  }
  return {...s,log};
 }catch{return null;}
}
export function migrate(raw:string,origin:Origin[]):Game|null{
 const old=core.migrate(raw,origin);
 return old?upgrade(old):null;
}
