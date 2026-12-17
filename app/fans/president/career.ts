import {mismatch} from './alignment';
import * as v34 from './game';
import {stories} from './stories';
export {managers,tactics,teams,emblems,opponents} from './game';
export {stories};
export const weeks=14, ticket='raz.presidency.35.v1',oldKey=v34.ticket;
export const labels=['Скорость','Удар','Пас','Дриблинг','Защита','Физика'];
const keys=['pace','shooting','passing','dribbling','defending','physical'] as const;
export const positions=['Вратарь','Защитник','Полузащитник','Нападающий'];
export const short=['ВР','ЗАЩ','ПЗ','НАП'];
export type Dimensions={height?:number;weight?:number};
export type Source=Dimensions&{id:number;name:string;position:string;number:number;captain:boolean;rating?:Record<typeof keys[number],number>&{consent:boolean}};
export type Origin=Dimensions&{id:number;name:string;pos:number;no:number;captain:boolean;rating:number[]|null};
export type Footballer=Origin&{capped?:number[];base:number[];skills:number[];xp:number;focus:number;games:number;goals:number;assists?:number;minutes?:number;energy:number;fee:number};
export type Growth={id:number;skill:number;before:number;after:number};
export type Result=Omit<v34.Round,'events'>&{events:{minute:number;side:number;author?:string;scorerId?:number}[];growth:Growth[];line:number[];story:number};
type Archive={season:number;place:number;points:number;gf:number;ga:number;wins:number;name:string;champion:string;cash:number;coach:string;scorer:string};
export type Game=Omit<v34.Game,'rounds'|'squad'>&{
 rules313?:boolean;from313?:number;rules311?:boolean;from311?:number;rules310?:boolean;from310?:number;modern?:boolean;keeperTrait?:boolean;from38?:number;tierBonus?:number;
 season:number;startCash:number;rounds:Result[];roster:Footballer[];line:number[];history:Archive[];
 deck:number[];recent:number[];signed:number;origin:Origin[];root:number;legacy:string|null;
};
const clamp=(n:number,lo=0,hi=100)=>Math.min(hi,Math.max(lo,n));
const int=(n:number,lo:number,hi:number)=>Number.isSafeInteger(n)&&n>=lo&&n<=hi;
function rng(seed:number){
 let x=seed>>>0;
 return ()=>{x=(x+0x6D2B79F5)|0;let t=Math.imul(x^(x>>>15),1|x);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296;};
}
function shuffle<T>(seed:number,a:T[]){
 const random=rng(seed);
 for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
 return a;
}
const validRating=(a:number[])=>Array.isArray(a)&&a.length===6&&a.every(n=>int(n,1,99));
function dimensions(p:Dimensions){
 return {...(int(p.height!,0,250)?{height:p.height}:{}),...(int(p.weight!,0,250)?{weight:p.weight}:{})};
}
export function catalog(raw:Source[]):Origin[]{
 return raw.map(p=>{
  const attrs=p.rating?.consent?keys.map(k=>p.rating![k]):[];
  return {...dimensions(p),id:p.id,name:p.name,pos:positions.indexOf(p.position),no:p.number,captain:!!p.captain,rating:validRating(attrs)?attrs:null};
 });
}
const profiles=[
 [54,43,67,56,84,78],[66,50,64,59,79,77],[73,65,78,77,58,69],[80,79,66,75,44,68]
];
export const ovr=(attrs:number[])=>Math.round(attrs.reduce((n,a)=>n+a,0)/6);
export const threshold=(p:Footballer)=>12+Math.max(0,Math.floor((ovr(p.skills)-68)/3))*2;
function person(o:Origin,fee=0):Footballer{
 const g=rng(o.id*953+181);
 const base=o.rating?.slice()??profiles[o.pos].map(n=>n+Math.floor(g()*9)-4);
 return {...o,base,skills:base.slice(),xp:0,focus:-1,games:0,goals:0,energy:100,fee};
}
export const player=(s:Game,id:number)=>s.roster.find(p=>p.id===id)!;
const roles=[0,1,1,1,2,2,3];
export function lineup(roster:Footballer[]){
 const unused=roster.slice();
 return roles.map(pos=>{
  const score=(p:Footballer)=>ovr(p.skills)+p.energy*.39+(p.pos===pos?13:p.pos===0||pos===0?-150:0);
  unused.sort((a,b)=>score(b)-score(a));
  return unused.shift()!.id;
 });
}
export function initial(seed:number,origin:Origin[]):Game{
 const roster=origin.map(p=>person(p));
 const {squad,...old}=v34.initial(seed);
 void squad;
 return {...old,rounds:[],origin,roster,line:lineup(roster),season:1,root:seed,legacy:null,
   history:[],startCash:old.cash,deck:shuffle(seed^812,stories.map((_,i)=>i)).slice(0,weeks),recent:[],signed:0};
}
export function fixture(s:Game,w=s.rounds.length){
 // Both legs have the same order. Since the first round lasts seven weeks, venues alternate.
 const old={...v34.initial(s.seed)};
 return v34.fixture(old,w%7);
}
export function home(w:number){return w%2===0;}
export function dilemma(s:Game,w=s.rounds.length){
 const d=stories[s.deck[w]];
 if(!d||!s.rules313)return d;
 return {...d,options:d.options.map(o=>o.mood < -1?{...o,mood:o.mood+1}:o)};
}
export function table(s:Game){return v34.table({...s,squad:[],rounds:s.rounds});}
export const power=(s:Game,id:number)=>{
 const form=shuffle(s.seed^0x8991,[0,-2,1,2,4,6,8]);
 return v34.power[id]+(s.tierBonus??0)+Math.min(13,Math.floor((s.season-1)*1.25))+(s.season===1?Math.round(form[id-1]/2):Math.round(form[id-1]*.8));
};
export const choiceOrder=(s:Game)=>shuffle(s.seed^s.rounds.length^0x2a13,[0,1,2]);
const extraNames=['Семён Прокидов','Олег Замахов','Лука Стенкин','Егор Углов','Никита Лужин','Даня Левин','Артур Дугов','Стас Подачин','Саша Рывков','Антон Навесов','Коля Стрелин','Гриша Линиев'];
const prospectPos=[0,1,2,3];
const marketPos=[0,3,2,1,3,1,3,1];
export function market(s:Game){
 const items=v34.players.map((p,i)=>({name:p.name,pos:marketPos[i],cost:p.cost,tag:p.tag,id:-(i+1),boost:Math.round(p.cost/42)}));
 if(s.season>1){
  const first=(s.season-2)*4;
  const order=shuffle(s.root^s.season,prospectPos.slice());
  for(const [i,pos] of order.entries()){
   const n=first+i;
   const name=extraNames[n%extraNames.length]+(n>=extraNames.length?' · '+(Math.floor(n/extraNames.length)+1):'');
   const boost=Math.min(12,3+Math.floor(s.season/2)+i);
   items.push({name,pos,cost:boost*32,tag:'Выпуск академии · сезон '+s.season,id:-9-n,boost});
  }
 }
 return items.filter(p=>!s.roster.some(x=>x.id===p.id)).map(p=>{
  let no=10;while(s.roster.some(q=>q.no===no))no++;
  const pl=person({id:p.id,name:p.name,no,pos:p.pos,rating:null,captain:false},p.cost);
  pl.base=pl.base.map(n=>clamp(n+p.boost,1,97));pl.skills=pl.base.slice();
  return {...p,pl};
 });
}
export function strength(s:Game){
 const boss=v34.managers[s.coach],d=dilemma(s)?.options[s.choice];
 let att=0,def=0;
 s.line.forEach((id,i)=>{
  const p=player(s,id),[pace,shot,pass,dribble,guard,phys]=p.skills;
  const a=pace*.19+shot*.34+pass*.20+dribble*.19+phys*.08;
  const b=guard*.46+phys*.23+pace*.12+pass*.13+dribble*.06;
  const pen=(100-p.energy)*.18+(s.modern?mismatch(p,i,!s.rules310):p.pos===roles[i]?0:p.pos===0||i===0?18:6);
  att+=(a-pen)*(s.modern?[.01,.045,.03,.045,.26,.245,.365]:[.02,.08,.08,.08,.20,.20,.34])[i];
  def+=(b-pen)*[.24,.18,.18,.18,.09,.09,.04][i];
 });
 const mood=Math.round((s.mood-60)/9);
 return {att:Math.round(att-7)+mood+(boss?.att??0)+(d?.att??0),def:Math.round(def-7)+mood+(boss?.def??0)+(d?.def??0)};
}
function advance(p:Footballer,inGame:boolean,scored:number,win:boolean,seed:number){
 const skills=p.skills.slice(),growth:Growth[]=[];
 // Training continues for bench players. Fatigue is net of recovery between matches.
 let xp=p.xp+(inGame?6+(win?1:0)+(scored?1:0):3);
 const price=threshold(p);
 if(xp>=price){
  const preferred=[[4,5,2],[4,5,0],[2,3,0],[1,0,3]][p.pos];
  const pool=[...preferred,...preferred,0,1,2,3,4,5].filter(i=>skills[i]<99);
  const index=p.focus>=0&&skills[p.focus]<99?p.focus:pool[Math.floor(rng(seed^p.id)()*pool.length)];
  if(index!==undefined){
   growth.push({id:p.id,skill:index,before:skills[index],after:skills[index]+1});
   skills[index]++;xp-=price;
  }else xp=0;
 }
 return {growth,next:{...p,skills,xp,focus:p.focus>=0&&skills[p.focus]===99?-1:p.focus,games:p.games+Number(inGame),goals:p.goals+scored,energy:clamp(p.energy+(inGame?-Math.max(2,8-Math.floor(skills[5]/16)):26),48,100)}};
}
type Extra={minute:number;slot:number};
export type Script={
  events:Result['events'];minutes:Record<number,number>;assists:Record<number,number>;
};
function play(s:Game,plan:number,extra?:Extra|Extra[],script?:Script){
 const w=s.rounds.length,seed=s.seed^Math.imul(w+1,703771),rand=rng(seed);
 const t=v34.tactics[plan],{att,def}=strength(s);
 const goals=(diff:number)=>{
  let score=0;
  for(let i=0;i<7;i++)if(rand()<clamp(.2+diff*.008,.05,.54))score++;
  return score;
 };
 const results=fixture(s).map(([a,b],i)=>{
  const h=i===0?home(w):(w<7)===(i%2===0),adv=h?2:-2;
  const ga=goals((a?power(s,a):att+t.att)+adv-power(s,b));
  const gb=goals(power(s,b)-adv-(a?power(s,a):def+t.def));
  return {a,b,ga,gb};
 });
 const {ga,gb,b}=results[0];
 const weights=s.line.map((id,i)=>(s.modern?[0,.12,.075,.12,1.55,1.25,2.45]:[0,.3,.3,.3,1,1,2.4])[i]*player(s,id).skills[1]);
 const scorers:number[]=[];
 const events=shuffle(seed^13579,Array.from({length:90},(_,i)=>i+1)).slice(0,ga+gb).map((minute,i)=>{
  if(i>=ga)return {minute,side:b};
  let v=rand()*weights.reduce((a,c)=>a+c,0);
  const author=s.line[weights.findIndex(weight=>(v-=weight)<0)]??s.line[6];
  scorers.push(author);
  return {minute,side:0,author:player(s,author).name,...(s.tierBonus===undefined?{}:{scorerId:author})};
 }).sort((a,c)=>a.minute-c.minute);
 for(const event of extra?(Array.isArray(extra)?extra:[extra]):[]){
  const {minute,slot}=event;
  if(slot<0){results[0].gb++;events.push({minute,side:b});}
  else{
   const id=s.line[slot];results[0].ga++;scorers.push(id);
   events.push({minute,side:0,author:player(s,id).name,scorerId:id});
  }
  events.sort((a,c)=>a.minute-c.minute);
 }
 if(script){
  events.splice(0,events.length,...script.events);
  scorers.splice(0,scorers.length,...script.events.flatMap(e=>e.scorerId===undefined?[]:[e.scorerId]));
  results[0].ga=scorers.length;results[0].gb=events.length-scorers.length;
 }
 const sign=Math.sign(results[0].ga-results[0].gb);
 const changes=s.roster.map(p=>{
  const mins=script?.minutes[p.id]??0;
  const result=advance(p,script?mins>0:s.line.includes(p.id),scorers.filter(id=>id===p.id).length,sign>0,seed);
  if(script){
   const q=result.next;
   q.assists=(p.assists??0)+(script.assists[p.id]??0);
   q.minutes=(p.minutes??0)+mins;
   if(mins>0&&mins<90)q.energy=clamp(Math.round(p.energy+(q.energy-p.energy)*mins/90+9*(1-mins/90)),48,100);
  }
  return result;
 });
 const r:Result={results,events,decision:s.choice,plan,story:s.deck[w],line:s.line.slice(),
   growth:changes.flatMap(a=>a.growth),income:25+Math.floor(s.fans/2)+(sign>0?60:sign===0?25:0),
   morale:clamp(s.mood+(s.rules313&&sign<0?-6:sign*7-1))-s.mood,support:clamp(s.fans+sign*6+1)-s.fans};
 return {r,roster:changes.map(a=>a.next)};
}
export function summary(s:Game):Archive{
 const rows=table(s),place=rows.findIndex(t=>!t.id)+1,us=rows[place-1];
 const scores=new Map<string,number>();
 for(const r of s.rounds)for(const e of r.events)if(e.author)scores.set(e.author,(scores.get(e.author)??0)+1);
 const top=Array.from(scores).sort((a,b)=>b[1]-a[1])[0];
 return {season:s.season,place,points:us.points,gf:us.for,ga:us.against,wins:us.won,name:us.name,champion:rows[0].name,cash:s.cash,coach:v34.managers[s.coach]?.name??'',scorer:top?top[0]+' · '+top[1]:'—'};
}
function nextSeason(s:Game):Game{
 const season=s.season+1,seed=(s.root+Math.imul(2654435761,season-1))>>>0;
 const recent=[...s.recent,...s.deck].slice(-(stories.length-weeks));
 const deck=shuffle(seed^812,stories.map((_,i)=>i).filter(i=>!recent.includes(i))).slice(0,weeks);
 return {...s,season,seed,startCash:s.cash,ledger:[],signed:0,rounds:[],recent,deck,choice:-1,report:false,
  history:[...s.history,summary(s)],roster:s.roster.map(p=>({...p,energy:100})),log:[...s.log,'season']};
}
export function step(s:Game,action:string,extra?:Extra|Extra[],script?:Script):Game{
 const w=s.rounds.length;
 if(s.report)return action==='next'?{...s,report:false,log:[...s.log,action]}:s;
 if(w===weeks)return action==='season'?nextSeason(s):s;
 const n={...s,log:[...s.log,action]};
 function book(title:string,amount:number){n.cash+=amount;n.ledger=[...s.ledger,{week:w+1,title,amount}];}
 if(action==='auto')return {...n,line:lineup(s.roster)};
 if(!/^(coach|buy|choose|play|swap|train|sell):-?\d{1,16}(:-?\d{1,16})?$/.test(action))return s;
 const [kind,a,b]=action.split(':'),id=Number(a),target=Number(b);
 if((kind==='train'||kind==='swap')!==(b!==undefined))return s;
 if(kind==='train'){
  const p=player(s,id);
  if(!p||!int(target,-1,5)||p.focus===target)return s;
  n.roster=s.roster.map(q=>q.id===id?{...q,focus:target}:q);
 }else if(kind==='swap'){
  const i=s.line.indexOf(id),j=s.line.indexOf(target),p=player(s,target);
  if(i<0||!p||id===target)return s;
  n.line=s.line.slice();n.line[i]=target;
  if(j!==-1)n.line[j]=id;
  if(s.roster.some(q=>q.pos===0)&&player(n,n.line[0]).pos!==0)return s;
  if(n.line.slice(1).some(k=>player(n,k).pos===0)&&s.roster.filter(q=>q.pos!==0).length>=6)return s;
 }else if(kind==='coach'){
  const c=v34.managers[id];
  if(!c||s.coach===id||s.cash<c.cost||s.ledger.some(x=>x.week===w+1&&x.title.startsWith('Тренер')))return s;
  n.coach=id;book('Тренер · '+c.name,-c.cost);
 }else if(s.coach===-1)return s;
 else if(kind==='buy'){
  const p=market(s).find(q=>q.id===id);
  if(!p||s.cash<p.cost||s.signed>=4)return s;
  n.roster=[...s.roster,p.pl];n.signed++;book('Трансфер · '+p.name,-p.cost);
 }else if(kind==='sell'){
  const p=player(s,id);
  if(!p||id>=0||s.line.includes(id))return s;
  n.roster=s.roster.filter(q=>q.id!==id);book('Продажа · '+p.name,Math.floor(p.fee*.6));
 }else if(kind==='choose'){
  const d=dilemma(s).options[id];
  if(!d||s.choice!==-1||s.cash+d.cash<0)return s;
  book(dilemma(s).title,d.cash);n.choice=id;n.mood=clamp(s.mood+d.mood);n.fans=clamp(s.fans+d.fans);
 }else{
  if(!v34.tactics[id]||s.choice<0)return s;
  const {r,roster}=play(s,id,extra,script);
  n.rounds=[...s.rounds,r];n.roster=roster;n.report=true;n.choice=-1;
  book('Выплата за матч',r.income);n.mood+=r.morale;n.fans+=r.support;
 }
 return n;
}

// Keep 3.4's original match engine untouched so neither old scores nor expenses change.
export function migrate(raw:string,origin:Origin[]):Game|null{
 let meta;try{meta=JSON.parse(raw);}catch{return null;}
 if(!meta||Object.hasOwn(meta,"v")||!Array.isArray(meta.log))return null;
 const old=v34.restore(raw);if(!old)return null;
 let s=initial(old.seed,origin);
 const past=Array.from({length:Math.min(7,old.rounds.length+1)},(_,w)=>v34.cases.indexOf(v34.dilemma(old,w)));
 const deck=[...past,...shuffle(old.seed^812,stories.map((_,i)=>i).filter(i=>!past.includes(i)))].slice(0,weeks);
 for(const id of old.squad){
  const item=market(s).find(p=>p.id===-id-1);
  if(!item)return null;
  s={...s,roster:[...s.roster,item.pl]};
 }
 return {...s,deck,legacy:raw,signed:old.squad.length,cash:old.cash,mood:old.mood,fans:old.fans,
  choice:old.choice,coach:old.coach,report:old.report,ledger:old.ledger,
  rounds:old.rounds.map((r,i)=>({...r,growth:[],line:[],story:deck[i]}))};
}
export const persist=(s:Game)=>JSON.stringify({v:35,seed:s.root,roster:s.origin,legacy:s.legacy,log:s.log});
export function validRoster(rows:Origin[]){
 return Array.isArray(rows)&&rows.length>=7&&rows.length<=100&&new Set(rows.map(p=>p?.id)).size===rows.length&&
  rows.every(p=>p&&int(p.id,1,Number.MAX_SAFE_INTEGER)&&typeof p.name==='string'&&p.name.length>0&&p.name.length<=120&&
    (p.height===undefined||int(p.height,0,250))&&(p.weight===undefined||int(p.weight,0,250))&&int(p.pos,0,3)&&int(p.no,0,999)&&typeof p.captain==='boolean'&&(p.rating===null||validRating(p.rating)));
}
export function restore(raw:string):Game|null{
 try{
  if(raw.length>1800000)return null;
  const {v,seed,roster,legacy,log}=JSON.parse(raw);
  if(v!==35||!int(seed,0,4294967295)||!validRoster(roster)||!Array.isArray(log)||log.length>90000)return null;
  const clean=roster.map((p:Origin)=>({...dimensions(p),id:p.id,name:p.name,no:p.no,pos:p.pos,captain:p.captain,rating:p.rating}));
  let s=legacy===null?initial(seed,clean):typeof legacy==='string'?migrate(legacy,clean):null;
  if(!s||s.root!==seed)return null;
  const history:string[]=[];
  for(const a of log){
   if(typeof a!=='string'||a.length>46)return null;
   const n=step(s,a);if(n===s)return null;
   history.push(a);s=n;s.log=[];
  }
  return {...s,log:history};
 }catch{return null;}
}
