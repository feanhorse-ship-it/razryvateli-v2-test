import {belief,chemistry,nature} from './room';
import {build,influence,technique} from './build';
import {finalBall,vary} from './highlights';
export {cornerOdds} from './highlights';
import * as prev from './matchday';
import * as core from './career';
import {identity,mismatch} from './alignment';
import {dodgeRate,missRate} from './broadcast';
import type {Game,Footballer,Origin,Deal} from './campaign';
import type {Cast,Scene,Kind,Move} from './moments';
export * from './matchday';
export const ticket='raz.presidency.39.v1',v38=prev.ticket;
export const formations=['3–2–1','2–3–1','2–2–2'];
export const speeches=['Подбодрить','Потребовать гол','Успокоить'];
export const orders=['По позиции','Бить чаще','Искать пас','Страховать'];
export const weather=['Ясно','Вечер','Дождь','Снег'];
export const roles=[
 ['ВР','ЛЗ','ЦЗ','ПЗ','ЛВ','ПВ','ЦФ'],
 ['ВР','ЛЦЗ','ПЦЗ','ЦП','ЛВ','ПВ','ЦФ'],
 ['ВР','ЛЦЗ','ПЦЗ','ПП','ЛВ','ПФ','ЛФ']
];
export const traits:Record<string,[string,string]>={
 'артем третьяков':['Хозяин левого фланга','Слева получает +8 к скорости и дриблингу. Чаще добирается до удара.'],
 'даниил яворский':['Ещё одного','В открытой игре может пойти в обводку вместо паса. Успех повышает шанс гола, потеря срывает атаку.'],
 'дмитрий барменков':['Бетон','В обороне получает дополнительный шанс заблокировать удар соперника.'],
 'ростислав порошин':['На все руки','В матче теряет вдвое меньше за игру вне своей позиции.']
};
export function trait(p:Footballer){
 const key=identity(p);return Object.hasOwn(traits,key)?traits[key]:undefined;
}
export type Plan={target?:number;line:number[];shape:number;plan:number;talk:number;orders:number[]};
export type Period=Plan&{start:number;cast:Cast;control:number};
export type Flow={
 parties?:boolean;variation?:number;periods:Period[];clips:Scene[];sky:number;key:number;other:number;decision:string;deals:Record<number,Deal>;renewed:string[];rush?:boolean;
};
const bound=(n:number,min:number,max:number)=>Math.min(max,Math.max(min,n));
const rate=(n:number)=>Math.round(bound(n,4,85));
const pick=<T,>(list:T[],r:number)=>list[Math.floor(r*list.length)];
const rand=(s:Pick<Game,"seed"|"rounds">,salt:number)=>{
 let n=s.seed^Math.imul(s.rounds.length+1,73856093)^Math.imul(salt,19349663);
 n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);
 return ((n^(n>>>16))>>>0)/4294967296;
};
export const score=(clips:Scene[])=>[clips.filter(c=>c.kind==='goal').length,clips.filter(c=>c.kind==='against').length];
export const at=(f:Flow,minute:number)=>f.periods.findLast(h=>h.start<=minute)??f.periods[0];
export const last=(f:Flow)=>f.periods[f.periods.length-1];
export const used=(f:Flow,line:number[])=>new Set([...f.periods.flatMap(h=>h.line),...line]).size-7;
export function lineupOptions(s:Game,p:Plan,i:number){
 const f=s.live39!,current=last(f);
 return s.roster.filter(q=>{
  if(p.line[i]===q.id)return true;
  if(!prev.ready(s,q.id))return false;
  if(p.line.includes(q.id))return i!==0&&p.line[0]!==q.id&&q.pos!==0;
  if((i===0)!==(q.pos===0))return false;
  if(!current.line.includes(q.id)&&f.periods.some(h=>h.line.includes(q.id)))return false;
  return used(f,p.line.map((a,j)=>j===i?q.id:a))<=3;
 });
}
export function replace(p:Plan,i:number,id:number){
 const j=p.line.indexOf(id),line=p.line.slice(),orders=p.orders.slice();
 if(j>=0){line[j]=line[i];orders[j]=orders[i];}
 line[i]=id;orders[i]=j<0?0:p.orders[j];
 return {...p,line,orders,...(p.target&&!line.slice(1).includes(p.target)?{target:undefined}:{})};
}
export function planFor(f:Flow):Plan{
 const {line,plan,shape,talk,orders,target}=last(f);return {...(target?{target}:{}),line:line.slice(),plan,shape,talk,orders:orders.slice()};
}
export function command(p:Plan,choice:number){
 return 'board:'+choice+':'+p.plan+p.shape+p.talk+':'+p.orders.join('')+':'+p.line.join(',')+(p.target?':t'+p.target:'');
}
function decode(s:Game,cmd:string){
 const target=/:t(-?[1-9]\d{0,15})$/.exec(cmd);
 if(target&&!s.rules311)return null;
 const m=/^board:([01]):([012])([012])([012]):([0-3]{7}):(-?\d{1,16}(?:,-?\d{1,16}){6})$/.exec(target?cmd.slice(0,target.index):cmd);
 if(!m)return null;
 const f=s.live39!,curr=last(f),line=m[6].split(',').map(Number),choice=+m[1];
 if(target&&!line.slice(1).includes(+target[1]))return null;
 const p:Plan={...(target?{target:+target[1]}:{}),line,plan:+m[2],shape:+m[3],talk:+m[4],orders:[...m[5]].map(Number)};
 if(f.periods.length===1?choice!==0:curr.talk!==p.talk)return null;
 if(new Set(line).size!==7||used(f,line)>3||p.orders[0]===1)return null;
 if(!line.every((id,i)=>{
  if(!prev.ready(s,id))return false;
  if(!curr.line.includes(id)&&f.periods.some(h=>h.line.includes(id)))return false;
  if(curr.line[i]===id)return true;
  if(i===0)return prev.player(s,id).pos===0;
  return prev.player(s,id).pos!==0&&id!==curr.line[0];
 }))return null;
 return {p,choice};
}
const left=(p:Footballer,i:number)=>i===4&&identity(p)==='артем третьяков';
export function ability(p:Footballer,i:number,k:number){
 return p.skills[k]+(left(p,i)&&(k===0||k===3)?8:0);
}
export function stamina(s:Game,id:number,elapsed:number){
 const q=prev.player(s,id);
 const played=s.live39?minutes(s.live39,elapsed)[id]??0:0;
 return Math.max(15,q.energy-Math.round(played*(.53-q.skills[5]*.0025)));
}
export function forces(s:Game,p:Plan,second=true){
 const elapsed=second&&s.live39?(s.live39.periods.length===1?45:s.live39.key-1):0;
 const roster=elapsed?s.roster.map(q=>p.line.includes(q.id)?{...q,energy:stamina(s,q.id,elapsed)}:q):s.roster;
 const base=prev.strength({...s,line:p.line,roster});
 const t=prev.tactics[p.plan],a=p.orders.filter(x=>x===1).length;
 const b=p.orders.filter(x=>x===3).length,c=p.orders.filter(x=>x===2).length;
 const delta=p.line.reduce((n,id,i)=>{
  const q=prev.player(s,id);
  return n+(identity(q)==='ростислав порошин'?mismatch(q,i)/2*(i===0?.24:.18):0);
 },0);
 const room=belief(s.room,p.line);
 const att=base.att+room+t.att+[0,3,7][p.shape]+(second?[2,6,-2][p.talk]:0)+a-b+.5*c+delta+(left(prev.player(s,p.line[4]),4)?1:0);
 const def=base.def+room+t.def+[0,-3,-7][p.shape]+(second?[1,-4,6][p.talk]:0)+b-a+.35*c+delta;
 return {att:Math.round(att),def:Math.round(def),control:bound(Math.round(49+(att+def-2*prev.power(s,prev.fixture(s)[0][1]))*.28+c*1.8+(p.shape===1?5:0)-a),28,72)};
}
function period(s:Game,p:Plan,start:number):Period{
 return {...p,start,control:forces(s,p,start>1).control,line:p.line.slice(),orders:p.orders.slice(),
  cast:p.line.map(id=>{const q=prev.player(s,id);
   return {id,no:q.no,name:q.name,...(s.rules311?{height:q.height,weight:q.weight}:{})};})};
}
function link(h:Period,i:number,r:number){
 const opts=[1,2,3,4,5,6].filter(j=>j!==i);
 return pick(opts.flatMap(j=>h.orders[j]===2?[j,j,j]:[j]),r);
}
function shooter(h:Period,r:number){
 const weights=[0,.35,.26,h.shape===0?.38:1,2.1,h.shape===2?3:1.9,3.5].map((w,i)=>w*[1,2.3,.56,.45][h.orders[i]]);
 let v=r*weights.reduce((a,b)=>a+b,0);return Math.max(1,weights.findIndex(w=>(v-=w)<0));
}
function finishText(k:Kind,n:string,r:number){
 const lines=k==='goal'?['укладывает мяч в дальний угол. Гол!','бьёт под перекладину! Сектор уже скандирует фамилию.','подставил ногу в нужный момент. Сетка дрогнула!','пробивает в касание. Скамейка выбежала на поле раньше мяча.','забивает! Пейджер Кирилла снова вибрирует.']:
 k==='post'?['проверяет стойку на прочность. Отскок в поле!','попадает в штангу. Тренер зажмурился даже на повторе.']:
 k==='catch'?['бьёт в створ. Голкипер забирает мяч со второй попытки.','почти попал в угол. Перчатка вратаря спасает соперника.','пробил плотно, но вратарь прочитал удар.']:
 ['пробивает рядом со штангой. На скамейке уже обнимались.','бьёт чуть выше ворот. Трибуна синхронно выдохнула.','не попадает в створ. Мяч уже догоняет администратор.'];
 return n+' '+pick(lines,r);
}
function attack(s:Game,f:Flow,h:Period,minute:number,salt:number,route?:ReturnType<typeof routes>['options'][number]):Scene{
 const r=(i:number)=>rand(s,salt+i);
 const target=h.target?h.line.indexOf(h.target):-1;
 const restart=route?.restart??(route?undefined:r(3)<.065?'penalty':r(3)<.18?'free':r(3)<(target>0?.53:.34)?'header':undefined);
 const slot=route?.slot??(restart==='header'&&target>0?target:shooter(h,r(0)));
 const p=prev.player(s,h.line[slot]),n=identity(p),style=Math.floor(r(2)*4);
 const context=forces(s,h,h.start>1);
 let odds=route?.odds??(restart==='penalty'?76:rate(21+Math.round((context.att-prev.power(s,f.other))*.76+(p.skills[1]-68)*.36+(ability(p,slot,0)+ability(p,slot,3)-136)*.21+15*r(1)-7)));
 let intro=route?.label??(restart==='penalty'?'Пенальти! Один удар. Вратарь тянет время.':restart==='free'?'Штрафной у дуги. Стенка пятится на полшага.':restart==='header'?'Навес! Кто выиграет воздух?':pick(['Стенка в одно касание. Защитник не успевает.','Партнёр открылся за спиной защитника.','Мяч ложится под удар. Сектор встаёт!','Пошёл разрезающий пас между двумя защитниками.'],r(7)));
 let trait:string|undefined;
 if(!route&&!restart&&n==='даниил яворский'&&r(5)<.44){
  trait='Ещё одного';intro='Пас напрашивается, но Яворский заметил ещё одного защитника…';
  if(r(6)>ability(p,slot,3)/100)return {minute,slot,kind:'pass',intro,text:'Яворский решил обыграть ещё одного. Тот оказался последним и забрал мяч.',trait,style,restart:'solo'};
  odds=rate(odds+14);
 }
 if(!route&&!restart&&left(p,slot)){trait='Хозяин левого фланга';intro='Третьяков уходит от опекуна по левой бровке. Открывается угол для удара!';}
 let move:Move|undefined;
 let contest:Scene['contest']=route?.contest;
 let edge=route?.edge;
 if(s.rules311&&!route&&trait!=='Ещё одного'){
  if(restart==='header'){
   contest='air';
   const next:Move=r(12)<.56?'skyDuel':'stoop';
   move=f.clips.some(e=>e.move===next)?(next==='stoop'?'skyDuel':'stoop'):next;
  }else if(!restart&&r(12)<.55){
   const choice:Move[]=['screen','spin','chest'].filter(m=>!f.clips.some(e=>e.move===m)) as Move[];
   if(choice.length){
    move=pick(choice,r(13));
    contest=move==='screen'?'power':move==='spin'?'turn':undefined;
   }
  }
  if(contest){
   const raw=influence(p)[contest];
   const base=odds;odds=rate(base+raw);edge=odds-base;
  }
 }
 const helper=link(h,slot,r(10));
 const combination=!!s.room&&!route&&(!restart||restart==='header')&&trait!=='Ещё одного';
 const pair=combination?rate(odds+chemistry(s.room!,p.id,h.line[helper]))-odds:0;
 odds+=pair;
 const v=r(8)*100;
 if(route&&v>=odds&&v<odds+route.risk){
  return {minute,slot:-1,kind:'against',away:true,style,xg:65,intro:route.label+'. Перехват! Соперник устремился вперёд.',text:'Рискованный розыгрыш не прошёл. Соперник забивает в контратаке.'};
 }
 const kind:Kind=v<odds?'goal':r(9)<.51?'catch':r(9)<.65?'post':'wide';

 const assist=kind==='goal'&&restart!=='free'&&restart!=='penalty'&&trait!=='Ещё одного'?helper:undefined;
 const prefix=trait==='Ещё одного'?'Последний защитник остался позади! ':restart==='penalty'?'С точки. ':restart==='free'?'Со штрафного. ':restart==='header'||restart==='corner'?'Удар головой! ':'';
 const action:Scene={minute,slot,kind,text:prefix+finishText(kind,p.name,r(11)),intro,style,trait,xg:odds,assist,restart:trait==='Ещё одного'?'solo':restart};
 if(combination){
  Object.assign(action,{passer:helper,pair});
  if(!restart&&!move&&r(16)<.44&&!f.clips.some(a=>a.move==='heel')){
   action.move='heel';
   action.intro=h.cast[helper].name+' пропускает мяч за спину. Пас пяткой!';
   action.text=h.cast[helper].name+' пяткой выводит партнёра на удар. '+finishText(kind,p.name,r(11));
  }
 }
 if(contest)Object.assign(action,{contest,edge});
 if(move){
  Object.assign(action,technique(move,p,kind,r(14)));
  if(contest==='air')action.contact=build(p).tall;
 }
 return action;
}
function defend(s:Game,f:Flow,h:Period,minute:number,salt:number):Scene{
 const r=(i:number)=>rand(s,salt+i),style=Math.floor(r(0)*4);
 const power=prev.power(s,f.other),def=forces(s,h,h.start>1).def;
 let xg=rate(23+(power-def)*.8+18*r(1)-8);
 const keeper=prev.player(s,h.line[0]);
 const wall=h.line.findIndex((id,i)=>i>0&&i<=(h.shape===0?3:2)&&identity(prev.player(s,id))==='дмитрий барменков');
 const intro=pick(['Потеря в центре. Соперник выходит на удар.','Соперник разгоняет контратаку.','Пас за спину защитникам. Успеваем накрыть?','Есть пространство у нашей штрафной. Опасно!'],r(2));
 if(wall>0&&r(3)<.19)return {minute,kind:'block',slot:wall,style,trait:'Бетон',intro,text:pick(['Барменков подставил бутсу под удар. Вратарь обнял сначала бутсу, потом Диму.','Форвард пробил сквозь двоих. Третьим оказался Барменков. Дальше мяч не пошёл.'],r(4)),xg,away:true};
 const high=s.rules311&&r(12)<.38;
 const edge=high?xg-rate(xg-influence(keeper).reach):0;
 xg-=edge;
 const chance:Scene={minute,style,intro,away:true,xg,slot:-1,kind:'wide',text:'',...(high?{contest:'reach' as const,edge}:{})};
 if(high&&r(5)*100<xg)return {...chance,kind:'against',intro:'Мяч летит под перекладину. Вратарь отталкивается от газона!',text:'Удар в девятку. До мяча не хватило нескольких сантиметров.'};
 if(r(5)*100<xg)return {...chance,kind:'against',slot:-1,text:pick(['Удар низом мимо перчаток. Мяч в сетке.','Соперник использует разрыв между линиями и забивает.','Удар в самый угол. Вратарь тянулся до последнего. Гол.','Прострел и замыкание в касание. Пропускаем.'],r(6))};
 if(r(7)<.29)return {...chance,kind:'wide',slot:-1,text:pick(['Мяч проходит у самой штанги наших ворот. Можно выдохнуть.','Соперник пробил выше. Тренер незаметно перекрестился.','Соперник срезал мяч за лицевую. Удар от ворот.'],r(8))};
 if(r(9)*100<dodgeRate(keeper))return {...chance,...(high?{contest:undefined,edge:undefined}:{}),kind:'against',slot:-1,dodge:true,trait:'Я думал, мимо!',intro:'Мяч летит точно в Лопатина. Осталось подставить перчатки…',text:pick([
  'Невероятная реакция Лопатина! Илья успел увернуться. Сетка — нет.','Лопатин убрал голову. Мяч в сетке. «Я думал, он мимо летит!»','Илья Лопатин ловко уклонился. Тренер вратарей молча переворачивает его магнитик лицом к доске.'],r(10))};
 if(high&&f.clips.some(a=>a.move==='tip'))return {...chance,kind:'save',slot:0,text:keeper.name+' вытаскивает высокий мяч из-под перекладины. Защитники успевают на подбор.'};
 if(high)return {...chance,kind:'save',slot:0,...technique('tip',keeper,'save',r(11)),contact:build(keeper).tall};
 if(s.room&&r(14)<.39&&!f.clips.some(a=>a.move==='scoop'))return {...chance,kind:'save',slot:0,move:'scoop',intro:'Пас между защитниками! Форвард отпустил мяч чуть дальше обычного.',text:keeper.name+' бросается в ноги и прижимает мяч к газону. Форварду приходится перепрыгнуть через вратаря!'};
 return {...chance,kind:'save',slot:0,text:keeper.name+' '+pick(['достаёт мяч кончиками пальцев. На трибунах уже закрыли глаза!','забирает мяч в прыжке. Теперь можно и выдохнуть.','успевает сложиться и накрывает удар низом.','тащит из самого угла. Даже нападающий хлопает!'],r(11))};
}
export function routes(s:Game,p:Plan){
 const f=s.live39!,h=forces(s,p),d=prev.preview({...s,line:p.line});
 const options=d.routes.map((r,j)=>{
  const q=prev.player(s,p.line[r.slot]);
  const base=rate(r.odds+(h.att-prev.power(s,f.other))*.5+(ability(q,r.slot,r.skill)-q.skills[r.skill])*.55+(p.orders[r.slot]===1?3:0));
  const contest=s.rules311&&(d.label==='Угловой'||d.label==='Аут у штрафной'&&j===1)?'air' as const:undefined;
  const odds=rate(base+(contest?influence(q).air:0));
  const risk=bound(r.risk+Math.round((prev.power(s,f.other)-h.def)*.25),1,Math.min(28,99-odds));
  const restart:Scene['restart']=d.label==='Угловой'?'corner':d.label==='Штрафной'&&!j?'free':undefined;
  return {slot:r.slot,skill:r.skill,label:r.label,odds,risk,restart,contest,edge:odds-base};
 });
 return {label:d.label,body:d.body,options};
}
function add(f:Flow,...clips:Scene[]){
 const usedMoves=new Set(f.clips.flatMap(c=>c.move?[c.move]:[]));
 f.clips.push(...clips.map(src=>{
  const h=last(f);
  const e=f.variation===undefined||src.minute===f.key||src.minute===90?src:
   vary(src,h.cast,usedMoves,i=>rand({seed:f.variation!,rounds:[]},src.minute*131+i),f.sky);
  const text=e.assist===undefined?e.text:e.text+' Голевой пас — '+h.cast[e.assist].name+'.';
  return {...e,text,formation:h.shape,sky:f.sky,...(f.parties&&e.kind==='goal'?{party:nature(h.cast[e.slot]).celebrate}:{})};
 }));
 f.clips.sort((a,b)=>a.minute-b.minute);
}
function startMatch(s:Game,target=0):Flow{
 const d=prev.preview(s),r=(i:number)=>rand(s,i);
 const h=period(s,{...(target?{target}:{}),line:s.line,plan:s.pending,shape:0,talk:0,orders:Array(7).fill(0)},1);
 const sky=r(10)<.44?0:r(10)<.72?1:r(10)<.9?2:3;
 const f:Flow={...(s.room?{parties:true}:{}),...(s.rules310?{variation:Math.floor(r(310)*0x100000000)}:{}),periods:[h],clips:[],sky,key:65+Math.floor(11*r(11)),decision:'',other:d.other,deals:d.deals,renewed:d.renewed};
 const net=d.scenes.find(c=>c.openNet),solo=d.scenes.find(c=>c.kind==='dribble');
 const club=d.scenes.find(c=>c.kind==='pass'||c.kind==='block');
 const a=3+Math.floor(r(12)*7),b=13+Math.floor(r(13)*5),c=23+Math.floor(r(14)*6);
 const special=net?{...net,minute:a,xg:100-prevMiss(s,h,net.slot)}:attack(s,f,h,a,30);
 const more=solo?{...solo,minute:c,xg:48}:attack(s,f,h,c,70);
 add(f,special,defend(s,f,h,b,50),more,defend(s,f,h,39+Math.floor(r(15)*7),90));
 if(club)add(f,{...club,minute:32+Math.floor(r(16)*4)});
 // Keep discipline and contract rolls from the opening roster, before any substitutions.
 for(const e of d.scenes){
  if(e.kind==='card')add(f,{...e,minute:19+Math.floor(r(17)*3)});
  if(e.kind==='knock')add(f,{...e,minute:37,text:e.text.replace('Доиграет до свистка, потом','После игры')});
 }
 return f;
}
function prevMiss(s:Game,h:Period,slot:number){return missRate(prev.player(s,h.line[slot]));}
function segment(s:Game,plan:Plan,choice:number):Flow{
 const prevFlow=s.live39!,half=prevFlow.periods.length===1;
 const h=period(s,plan,half?46:prevFlow.key);
 const f:Flow={...prevFlow,periods:[...prevFlow.periods,h],clips:prevFlow.clips.slice()};
 const a=Math.floor(rand(s,113)*5),b=Math.floor(rand(s,114)*6);
 if(half){
  const first=rand(s,115)<h.control/100;
  add(f,attack(s,f,h,first?48+a:56+b,120),defend(s,f,h,first?56+b:48+a,140));
 }else{
  const options=routes(s,plan),route=options.options[choice];
  f.decision=options.label+' · '+route.label;
  add(f,attack(s,f,h,f.key,160,route),defend(s,f,h,f.key+2,180),
   attack(s,f,h,79+Math.floor(rand(s,117)*5),200),defend(s,f,h,85+Math.floor(rand(s,118)*5),220));
 }
 return f;
}
export const oldCorner=(rush:boolean)=>rush?{odds:28,risk:24,keeper:28}:{odds:15,risk:3,keeper:0};
export function isCorner(f:Flow){
 const [us,them]=score(f.clips);return f.periods.length===3&&us<=them&&them-us<=1;
}
function finishCorner(s:Game,rush:boolean){
 const f=s.live39!,h=last(f),slot=rush?0:6,n=h.cast[slot].name;
 if(s.rules310){
  const out={...f,clips:f.clips.slice(),rush};
  add(out,finalBall(h.cast,rush,rand(s,255)*100,rand(s,256),rand(s,257),h.target?Math.max(0,h.line.indexOf(h.target)):0));
  return out;
 }
 const v=rand(s,255)*100,{odds,risk}=oldCorner(rush);
 const goal=v<odds,lost=!goal&&v<odds+risk;
 const clip:Scene={minute:90,slot:lost?-1:slot,kind:goal?'goal':lost?'against':'wide',
  style:2,restart:lost?(rush?'counter':undefined):rush?'rush':'corner',xg:lost?(rush?88:55):odds,away:lost,
  assist:goal?4:undefined,
  intro:lost?rush?'Вынос! Наш вратарь на чужой половине!':'Соперник перехватил подачу и выбежал один на один.':rush?'Вратарь у чужой штанги! Навес с левого угла.':'Последняя подача. Центрфорвард отрывается от опекуна!',
  text:lost?rush?'Соперник отправил мяч в оставленные ворота. Риск не оправдался.':'Контратака после нашего углового закончилась голом.':
   goal?n+(rush?' забивает головой! Вратаря качают на руках, судья ищет его в протоколе.':' вырывается вперёд и замыкает подачу головой!'):
   n+(rush?' выиграл воздух, но мяч прошёл над перекладиной. Пора возвращаться в ворота.':' пробил головой в сантиметрах от штанги. Свисток!')};
 const out={...f,clips:f.clips.slice(),rush};add(out,clip);return out;
}
export function minutes(f:Flow,end=90){
 const played:Record<number,number>={};
 f.periods.forEach((h,i)=>{
  const time=Math.min(end+1,f.periods[i+1]?.start??91)-h.start;
  if(time>0)for(const id of h.line)played[id]=(played[id]??0)+time;
 });
 return played;
}
function settle(s:Game,f:Flow,cmd:string):Game{
 const assists:Record<number,number>={};
 const events:core.Result['events']=f.clips.filter(e=>e.kind==='goal'||e.kind==='against').map(e=>{
  if(e.kind==='against')return {minute:e.minute,side:f.other};
  const h=at(f,e.minute),p=h.cast[e.slot];
  if(e.assist!==undefined){const id=h.line[e.assist];assists[id]=(assists[id]??0)+1;}
  return {minute:e.minute,side:0,scorerId:p.id,author:p.name};
 });
 const base=core.step(s,'play:'+s.pending,undefined,{events,minutes:minutes(f),assists});
 const w=s.rounds.length,salary=prev.payroll(s),prize=prev.league(s).prize,grant=Math.max(0,salary-base.cash-prize);
 const ledger=base.ledger.slice();
 if(prize)ledger.push({title:'Премия дивизиона',week:w+1,amount:prize});
 if(grant)ledger.push({title:'Помощь на зарплаты',week:w+1,amount:grant});
 ledger.push({title:'Зарплаты команды',week:w+1,amount:-salary});
 const film={cast:f.periods[0].cast,clips:f.clips,minute:f.key,decision:f.decision,detail:f,salary,grant,renewed:f.renewed,before:s.cash};
 const rounds=base.rounds.slice();
 rounds[w]={...rounds[w],clips:f.clips} as core.Result;
 const n:Game={...s,...base,rounds,ledger,deals:f.deals,pending:-1,live39:undefined,log:[...s.log,cmd],
  cash:base.cash+prize+grant-salary,films:{...s.films,[w]:film}};
 // Match-only substitutions never silently replace the next game's starting seven.
 return {...n,line:prev.repair(n)};
}
export function step(s:Game,a:string):Game{
 const f=s.live39;
 if(f){
  if(f.periods.length===3)return /^corner:[01]$/.test(a)?settle(s,finishCorner(s,a==='corner:1'),a):s;
  const d=decode(s,a);if(!d)return s;
  const next=segment(s,d.p,d.choice);
  if(next.periods.length===3&&!isCorner(next))return settle(s,next,a);
  return {...s,live39:next,log:[...s.log,a]};
 }
 const aim=s.rules311?/^play:([012]):(-?[1-9]\d{0,15})$/.exec(a):null;
 if(aim&&!s.line.slice(1).includes(+aim[2]))return s;
 const n=prev.step(s,aim?'play:'+aim[1]:a);
 if(n===s)return s;
 return a.startsWith('play:')?{...n,...(aim?{log:[...s.log,a]}:{}),live39:startMatch(n,aim?+aim[2]:0)}:n;
}
const upgrade=(s:Game):Game=>({...s,from39:s.log.length});
export const initial=(seed:number,rows:Origin[])=>upgrade(prev.initial(seed,rows));
export function migrate(raw:string,rows:Origin[]){
 const s=prev.migrate(raw,rows);return s?upgrade(s):null;
}
export const persist=(s:Game)=>JSON.stringify({v:39,start:s.start,from38:s.from38,from39:s.from39,log:s.log});
export function restore(raw:string):Game|null{
 try{
  if(raw.length>5000000)return null;
  const {v,log,start,from38,from39}=JSON.parse(raw);
  if(v!==39){const g=prev.restore(raw);return g?upgrade(g):null;}
  if(!Array.isArray(log)||log.length>100000||!Number.isInteger(from39)||from39<0||from39>log.length)return null;
  const historic=prev.restore(JSON.stringify({v:38,start,from38,log:log.slice(0,from39)}));
  if(!historic)return null;
  let g=upgrade(historic);
  g.log=[];
  for(let i=from39;i<log.length;i++){
   const a=log[i];
   if(typeof a!=='string'||a.length>160)return null;
   const next=step(g,a);if(next===g)return null;
   g=next;g.log=[];
  }
  return {...g,log};
 }catch{return null;}
}
