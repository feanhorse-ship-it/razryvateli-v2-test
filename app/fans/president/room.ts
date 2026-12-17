import {voices} from './voices';
import type {Game,Footballer} from './campaign';
import type {Flow} from './dugout';
import {identity} from './alignment';
export const showNames=['Маска','Фото на память','Барбос','Перчатки к трибунам','На связи','Капитанский салют','Стена','Самолёт','Сердце району','Кулак вверх','Аплодисменты','Слышу трибуну','Палец в небо','Руки вверх'];
type Nature={tag:string;celebrate:number;talk:number;order:number;quote:string};
const cast:Record<string,Nature>={
 'артем третьяков':{tag:'Заводила',celebrate:0,talk:0,order:2,quote:'Когда надеваю маску, меня и свой защитник не узнаёт.'},
 'даниил яворский':{tag:'Импровизатор',celebrate:1,talk:1,order:1,quote:'Я видел пас. Просто у третьего защитника тоже был шанс.'},
 'платон цветков':{tag:'Азартный',celebrate:2,talk:0,order:1,quote:'Поставьте вратаря обратно. В пустые мне сложнее.'},
 'илья лопатин':{tag:'Хладнокровный',celebrate:3,talk:2,order:3,quote:'С моей точки точно казалось, что мимо.'},
 'ростислав порошин':{tag:'Универсал',celebrate:4,talk:0,order:3,quote:'Перчатки в сумке. На всякий случай.'},
 'иван кутленков':{tag:'Организатор',celebrate:5,talk:2,order:3,quote:'Сначала разобрали игроков, потом обсуждаем красоту гола.'},
 'дмитрий барменков':{tag:'Несгибаемый',celebrate:6,talk:1,order:3,quote:'Дальше меня сегодня только мяч. И то не факт.'},
 'александр еловего':{tag:'Мотор фланга',celebrate:7,talk:1,order:2,quote:'Я уже на бровке. В смысле, мы ещё не начали?'},
 'всеволод сергеев':{tag:'Командный игрок',celebrate:8,talk:2,order:2,quote:'Давайте сыграем в стенку. Стенкой буду я.'}
};
const arrivals=[
 'Последний рубеж? Мне бы ещё пару защитников перед ним.',
 'Мне бы один точный прострел. Дальше разберусь.',
 'Если соперник на мяче, я уже в пути.',
 'Когда выбираю позицию правильно, в подкат идти не приходится.',
 'Если потеряете меня из виду, ищите у бровки.',
 'Поставьте кого-нибудь на дальнюю. Остальное беру на себя.',
 'Дайте мне сыграть хотя бы тайм с новым партнёром.',
 'Можно пробовать разные схемы. Я подстроюсь.'
];
const trainees=['В академии нас учили командовать с линии ворот.','Смотрю, как старшие держат линию. Уже получается.','Обожаю находить передачей свободную зону.','Мечтаю забить при полном стадионе.'];
const pool=Object.values(cast);
export function nature(p:Pick<Footballer,'name'|'id'>&{pos?:number}){
 const name=identity(p);
 if(p.id>0&&Object.hasOwn(cast,name))return cast[name];
 const n=pool[Math.abs(p.id)%pool.length];
 return {...n,order:p.pos===0&&n.order===1?3:n.order,celebrate:9+((Math.abs(p.id)+4)%5),quote:p.id<=-9?trainees[p.pos??0]:arrivals[-p.id-1]??'Хочу заслужить место в старте.'};
}
export const family=(p:{name:string})=>p.name.trim().split(/\s+/).slice(-1)[0];
export const sign=(n:number)=>n>0?'+'+n:String(n);
type Reaction={id:number;name:string;minutes:number;change:number;why:string;quote:string};
type Note={week:number;season:number;title:string;body:string};
export type Room={
 lastLines?:Record<string,string[]>;trust:Record<string,number>;links:Record<string,number>;bench:Record<string,number>;
 decision:string;pledge?:number;notes:Note[];reactions:Reaction[];outcome:string;
};
export function freshRoom():Room{
 return {trust:{},links:{},bench:{},decision:'',notes:[],reactions:[],outcome:''};
}
const clamp=(n:number)=>Math.max(0,Math.min(100,n));
const key=(a:number,b:number)=>a<b?a+':'+b:b+':'+a;
export const trust=(r:Room,id:number)=>r.trust[id]??50;
export const bond=(r:Room,a:number,b:number)=>r.links[key(a,b)]??50;
export function chemistry(r:Room,a:number,b:number){
 const n=bond(r,a,b);
 return n>=80?3:n>=65?2:n>=55?1:n<=20?-3:n<=35?-2:n<=45?-1:0;
}
export function belief(r:Room|undefined,line:number[]){
 if(!r)return 0;
 const mean=line.reduce((v,id)=>v+trust(r,id),0)/line.length;
 return mean>=75?2:mean>=60?1:mean<=25?-2:mean<=40?-1:0;
}
export const label=(n:number)=>n>=80?'С полуслова':n>=65?'Сыгрались':n>=55?'Есть контакт':n<=35?'Конфликт':n<=45?'Напряжение':'Нейтрально';
export const canSpeak=(s:Game)=>!!s.room&&!s.room.decision&&s.pending===-1&&s.coach>=0&&!s.report&&s.rounds.length<14;
const active=(s:Game,p:Footballer)=>!s.deals[p.id]?.injury&&!s.deals[p.id]?.ban;
export const canPromise=(s:Game,p:Footballer)=>canSpeak(s)&&active(s,p);
const castKeys=Object.keys(cast);
type Story=[number,number,string,string,string,string];
const scenes:Story[]=[
 [1,2,'Ещё один финт','Яворский обыграл троих. Цветков успел открыться, закрыться и снова открыться.','Я уже прошёл троих. Четвёртый тоже вроде не против.','Дань, я за это время два раза бутсы завязал.'],
 [3,6,'Свист за спиной','Лопатин кричит «мой», а Барменков выносит мяч на соседнее поле. Нужно договориться о команде на выходе.','Если я сказал «мой», дай забрать!','Илья, ты это сказал уже после выноса.'],
 [0,7,'Двое на бровке','Оба одновременно забежали за спину защитнику. Пас отдавать оказалось некому.','Если я на скорости, пусть Саша остаётся под пас.','Я уже полполя пробежал. Мне теперь обратно?'],
 [4,5,'Запасные перчатки','Порошин надел перчатки на двусторонке. Кутленков остался один в центре защиты.','Тренер, мне сегодня руки разминать или ноги?','У нас между защитниками теперь целая штрафная.'],
 [8,2,'Кто на ближнюю?','Сергеев и Цветков одновременно замкнули подачу на тренировке. Мяч остался между ними.','Поставлю корпус. Только не беги за мной следом.','А если мне тоже на ближнюю сказали?'],
 [2,0,'Пас в пустые','Третьяков прострелил вдоль ворот. Цветков просит передачу в ноги, а оператор уже снимает за воротами.','В следующий раз на полметра назад. У меня есть план.','Платон, я уже с двух сторон пробовал.'],
 [6,8,'Линия обороны','Барменков поднимает линию, Сергеев страхует глубже. Форвард соперника очень доволен обоими.','Выходим вместе по моему сигналу.','Один рывок за спину — и побежим за ним до метро.'],
 [7,1,'Кто подаёт?','На правом краю два желающих навесить и ни одного желающего принять мяч.','Дай мне разогнаться по флангу.','А я как раз хотел попробовать внешней.'],
 [3,4,'Последний угловой','Лопатин рисует свой рывок через всё поле. Порошин изучает, кто после этого защищает ворота.','Я один раз сходил, все до сих пор вспоминают.','Да. Особенно тот, кто бежал обратно.'],
 [5,0,'Громче трибун','Кутленков подсказывает, как перестроиться. Третьяков в этот момент заводит трибуну.','Мне надо, чтобы меня услышала защита.','А меня, кажется, уже весь район слышит.']
];
export function issue(s:Game){
 if(!canSpeak(s)||s.rounds.length%3!==0)return null;
 const ready=s.roster.filter(p=>active(s,p));
 const n=((s.season-1)*5+s.rounds.length/3)%scenes.length;
 const [left,right,title,body,aLine,bLine]=scenes[n];
 const a=ready.find(p=>identity(p)===castKeys[left]),b=ready.find(p=>identity(p)===castKeys[right]);
 if(a&&b)return {a,b,title,body,aLine,bLine};
 if(ready.length<2)return null;
 const sorted=ready.slice().sort((x,y)=>trust(s.room!,x.id)-trust(s.room!,y.id));
 return {a:sorted[0],b:sorted.at(-1)!,title:'Место в составе',body:'После тренировки двое остались у доски с составом. Каждый хочет больше игрового времени.',
  aLine:'Хочу показать себя в этом туре.',bLine:'Тогда давайте договоримся, кто сколько играет.'};
}
function log(r:Room,s:Game,title:string,body:string){
 r.notes=[{season:s.season,week:s.rounds.length+1,title,body},...r.notes].slice(0,16);
}
function alter(r:Room,id:number,n:number){r.trust[id]=clamp(trust(r,id)+n);}
function join(r:Room,a:number,b:number,n:number){r.links[key(a,b)]=clamp(bond(r,a,b)+n);}
function clone(r:Room):Room{return {...r,trust:{...r.trust},links:{...r.links},bench:{...r.bench}};}
export function decide(s:Game,cmd:string):Game{
 if(!canSpeak(s))return s;
 const q=issue(s),r=clone(s.room!);
 let roster=s.roster;
 if(q){
  if(!/^room:[012]$/.test(cmd))return s;
  const {a,b}=q;
  if(cmd==='room:2'){
   alter(r,a.id,2);alter(r,b.id,2);join(r,a.id,b.id,12);
   roster=roster.map(p=>p.id===a.id||p.id===b.id?{...p,energy:Math.max(0,p.energy-4)}:p);
   r.decision='Совместная тренировка. '+family(a)+' и '+family(b)+' отработали эпизод вдвоём. Связь +12, доверие обоих +2, силы каждого −4.';
  }else{
   const [chosen,other]=cmd==='room:0'?[a,b]:[b,a];
   alter(r,chosen.id,7);alter(r,other.id,s.rules313?-2:-3);join(r,a.id,b.id,-7);
   r.pledge=chosen.id;
   r.decision=family(chosen)+' получил поддержку и обещание 30 минут. '+family(other)+' недоволен решением. Связь −7.';
  }
  log(r,s,q.title,r.decision);
 }else{
  const m=/^chat:(-?[1-9]\d{0,15}):([01])$/.exec(cmd);
  const p=m&&s.roster.find(a=>a.id===+m[1]);
  if(!p||!m)return s;
  if(m[2]==='1'){
   if(!canPromise(s,p))return s;
   r.pledge=p.id;alter(r,p.id,4);
   r.decision=p.name+' услышал обещание выйти на поле минимум на 30 минут. Доверие +4.';
  }else{
   const change=trust(r,p.id)<50?7:3;
   alter(r,p.id,change);
   r.decision=p.name+' поговорил с тренером один на один. Доверие +'+change+'.';
  }
  log(r,s,'Личный разговор',r.decision);
 }
 return {...s,log:[...s.log,cmd],roster,room:r};
}
export function beforeKick(s:Game){
 const q=issue(s);
 if(!q)return s;
 const room=clone(s.room!);
 join(room,q.a.id,q.b.id,-3);
 room.decision='Игроки вышли на поле без разговора. Связь −3.';
 log(room,s,q.title,room.decision);
 return {...s,room};
}
export function goodbye(s:Game,id:number){
 const r=clone(s.room!);
 if(r.lastLines){r.lastLines={...r.lastLines};delete r.lastLines[id];}
 delete r.trust[id];delete r.bench[id];
 for(const k of Object.keys(r.links))if(k.split(':').includes(String(id)))delete r.links[k];
 if(r.pledge===id){
  delete r.pledge;r.decision='После продажи игрока обещание снято.';
  log(r,s,'Трансфер',r.decision);
 }
 return {...s,room:r};
}
function together(f:Flow,fn:(a:number,b:number,n:number)=>void){
 const totals=new Map<string,number>();
 for(const [j,h] of f.periods.entries()){
  const time=(f.periods[j+1]?.start??91)-h.start;
  for(let i=0;i<7;i++)for(let k=i+1;k<7;k++){
   const id=key(h.line[i],h.line[k]);totals.set(id,(totals.get(id)??0)+time);
  }
 }
 for(const [k,value] of totals)if(value>=45){
  const [a,b]=k.split(':').map(Number);fn(a,b,1);
 }
 for(const c of f.clips)if(c.kind==='goal'&&c.assist!==undefined){
  const h=f.periods.findLast(p=>c.minute>=p.start)!;fn(h.line[c.slot],h.line[c.assist],5);
 }
}
export function evaluateMatch(s:Game,next:Game){
 const room=clone(s.room!),f=next.films[s.rounds.length].detail!;
 const [first,second]=f.periods;
 const paid=room.pledge;
 room.outcome='';
 together(f,(a,b,n)=>join(room,a,b,n));
 const lines=voices(s,f,room.lastLines);
 room.reactions=s.roster.map(p=>{
  const id=p.id,before=trust(room,id),n=nature(s.rules313?p:{id:p.id,name:p.name});
  const mins=f.periods.reduce((sum,h,j)=>sum+(h.line.includes(id)?(f.periods[j+1]?.start??91)-h.start:0),0);
  const start=first.line.includes(id),end=f.periods.at(-1)!.line.includes(id);
  const reasons:string[]=[];
  let quote='';
  function react(change:number,why:string){
   alter(room,id,change);reasons.push(why+' '+sign(change));
  }
  if(active(s,p)){
   room.bench[id]=mins?0:(room.bench[id]??0)+1;
   if(!mins&&room.bench[id]>=2)react(s.rules313?-3:-4,'Туров в запасе подряд · '+room.bench[id]);
   if(mins&&!start)react(3,'Выход на замену');
   if(start&&mins<60&&!end)react((n.talk===1?-4:-2)+(s.rules313?1:0),'Ранняя замена');
   if(mins>=60)react(1,'Игровое время');
   if(second.line.includes(id)&&second.talk===n.talk)react(2,'Речь в перерыве');
   if(f.periods.slice(1).some(h=>h.orders[h.line.indexOf(id)]===n.order))react(2,'Личное задание');
   if(id===paid){
    const ok=mins>=30;
    react(ok?8:s.rules313?-12:-15,ok?'Слово сдержано':'Обещание нарушено');
    room.outcome=family(p)+' · '+mins+' из обещанных 30 мин. '+(ok?'Слово сдержано, доверие +8.':'Обещание нарушено, доверие −'+(s.rules313?12:15)+'.');
    log(room,s,'Обещание тренера',room.outcome);
   }
  }
  if(reasons.length)quote=lines.choose(p,mins,paid===id,room.bench[id],n);
  return {id,name:p.name,minutes:mins,change:trust(room,id)-before,why:reasons.join(' · '),quote};
 }).filter(p=>p.why).sort((a,b)=>Number(b.id===paid)-Number(a.id===paid)||Math.abs(b.change)-Math.abs(a.change));
 room.lastLines=lines.history;
 delete room.pledge;
 return {...next,room};
}
export function clearRound(s:Game){
 const room=clone(s.room!);room.decision='';room.outcome='';room.reactions=[];
 return {...s,room};
}
