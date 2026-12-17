import type {Scene,Cast,Move} from './moments';

export const moveNames:Record<Move,string>={
 heel:'Пас пяткой',scoop:'В ногах',skyDuel:'Борьба в воздухе',stoop:'Головой в падении',screen:'Игра корпусом',spin:'Разворот',tip:'Кончиками пальцев',chest:'Приём грудью',
 bicycle:'Через себя',chip:'Парашют',wall:'Стенка',volley:'С лёта',line:'С линии ворот',
 parry:'Двойной сейв',bar:'Перекладина',slide:'В подкате',flick:'Скидка вратаря',punch:'Игра на выходе',clear:'Вынос',curl:'По дуге'
};
export const cornerOdds=(up:boolean)=>up?{odds:8,keeper:1,risk:7}:{odds:5,keeper:0,risk:2};
// One draw among mutually exclusive outcomes. The keeper's share is part
// of the total team probability, never another chance on top of it.
export function cornerOutcome(up:boolean,roll:number){
 const {odds,keeper,risk}=cornerOdds(up);
 if(roll<keeper)return 'keeper';
 if(roll<odds)return 'field';
 if(roll<odds+risk)return 'counter';
 return 'noGoal';
}
export function finalBall(cast:Cast,up:boolean,roll:number,choice:number,angle:number,target=0):Scene{
 const outcome=cornerOutcome(up,roll),style=Math.floor(angle*4);
 const keeper=cast[0].name;
 const common={minute:90,style,keeperUp:up};
 const intro=up?keeper+' идёт в чужую штрафную. Подача на ближнюю!':'Последний угловой. Защитники подключаются к атаке.';
 if(outcome==='counter'){
  return {...common,kind:'against',slot:-1,away:true,xg:up?82:46,restart:up?'counter':undefined,
   intro:up?'Вынос за центр поля! Вратарь ещё у чужих ворот.':'Соперник первым на подборе. Контратака два в одного!',
   text:up?'Вратарь бросился назад, но мяч оказался быстрее. Пропускаем в пустые.':'Быстрая контратака после углового. Соперник забивает в дальний угол.'};
 }
 const isGoal=outcome!=='noGoal',direct=outcome==='keeper'||up&&!isGoal&&choice<.1;
 const flick=up&&!direct&&(isGoal?choice<.41:choice>.81);
 const slot=direct?0:target|| (angle<.32?2:6);
 const taker=slot===4?5:4;
 const name=cast[slot].name;
 const base={...common,slot,intro,restart:direct?'rush' as const:'corner' as const};
 if(isGoal){
  if(direct)return {...base,kind:'goal',assist:taker,xg:10,
   text:keeper+' забивает головой на 90-й! Полевые бегут поздравлять вратаря. У противоположных ворот никого.'};
  if(flick)return {...base,kind:'goal',assist:0,xg:22,move:'flick',
   text:keeper+' выигрывает воздух! '+name+' замыкает скидку у дальней штанги.'};
  return {...base,kind:'goal',xg:14,assist:taker,text:name+(up?' забивает с углового! Пока двое держали вратаря, форвард остался один.':' выскочил перед защитником и замкнул навес головой!')};
 }
 if(!direct&&!flick&&choice<.44)return {...base,kind:'pass',move:'clear',
  text:'Защитник выиграл верх и вынес мяч за пределы штрафной. Времени на вторую подачу уже нет.'};
 if(!direct&&!flick&&choice<.62)return {...base,kind:'pass',move:'punch',
  text:'Голкипер соперника пробился сквозь толпу и выбил мяч кулаками. Финальный свисток.'};
 const prefix=flick?keeper+' скинул на дальнюю. ':'';
 const move=flick?'flick' as const:undefined;
 if(angle<.27)return {...base,move,kind:'catch',xg:12,text:prefix+name+' бьёт в створ. Мяч в перчатках голкипера. Всё!'};
 if(angle>.93)return {...base,move,kind:'post',xg:11,text:prefix+name+' попал в штангу на последней секунде!'};
 return {...base,move,kind:'wide',xg:10,text:prefix+name+(direct?' выпрыгнул выше всех, но пробил над перекладиной. Тренер всё равно аплодирует.':' не попадает в створ. Судья даёт финальный свисток.')};
}

const intros:Partial<Record<Move,string[]>>={
 bicycle:['Навес чуть за спину. Неужели удар через себя?','Мяч завис в воздухе. Форвард спиной к воротам…'],
 volley:['Диагональ к линии штрафной. Удар без обработки!','Подача на дальний край. Мяч ещё не коснулся травы.'],
 chip:['Голкипер сделал шаг вперёд. За спиной есть место!','Мяч на носке бутсы. Попробует перебросить?'],
 wall:['Пас в ноги и рывок за спину. Успеть бы вернуть мяч!','Стенка перед штрафной. Два касания, и защита отрезана.'],
 parry:['Удар в упор! Мяч отскочил прямо к нападающему.','Первый удар отражён, но на подборе соперник!'],
 line:['Вратарь уже отыгран! На линии остался защитник.','Мяч катится в открытый угол. Кто успеет первым?'],
 bar:['Удар с подъёма! Мяч резко набирает высоту.','Вратарь провожает мяч взглядом. Успеет опуститься?'],
 slide:['Прострел вдоль ворот. До мяча не хватает шага!','Низкий пас в штрафную. Надо дотянуться в падении.'],
 curl:['Смещение к центру. Удар с подкруткой в дальний!','Защитник закрыл ближний. Остаётся обвести его по дуге.']
};
const actions:Partial<Record<Move,string>>={
 bicycle:'бьёт через себя',chip:'перебрасывает мяч через голкипера',wall:'получает обратный пас и бьёт в касание',
 volley:'бьёт с лёта',slide:'замыкает прострел в подкате',curl:'закручивает мяч в дальний угол'
};
const candidates:Move[]=['wall','volley','chip','slide','bicycle','curl'];
const choose=<T,>(pool:T[],u:number)=>pool[Math.floor(u*pool.length)];
export function vary(e:Scene,cast:Cast,used:Set<Move>,random:(salt:number)=>number,sky:number):Scene{
 if(e.move||e.contest==='reach'||e.restart||e.openNet||e.dodge||e.kind==='dribble'||e.trait==='Ещё одного')return e;
 let move:Move|undefined;
 if(e.kind==='save'&&random(4)<.53)move='parry';
 else if(e.kind==='block'&&e.xg!==undefined)move='line';
 else if(e.kind==='post'&&random(7)<.71)move='bar';
 else if(!e.away&&e.slot>0&&['goal','wide','catch','post'].includes(e.kind)){
  const pool=candidates.filter(k=>!used.has(k)&&(k!=='chip'||e.kind==='goal'||e.kind==='wide')&&(k!=='bicycle'||random(10)<.62));
  if(pool.length)move=choose(pool,random(1));
 }else if(e.away&&['against','wide'].includes(e.kind))move=choose<Move>(['curl','wall','volley','slide'],random(3));
 if(!move||used.has(move))return e;
 used.add(move);
 const intro=choose(intros[move]!,random(2));
 let text='';
 const name=cast[e.slot]?.name??'Соперник';
 if(move==='parry')text=name+' '+choose(['отбивает ногой и тут же накрывает добивание. Два сейва за секунду!','парирует удар и в прыжке забирает второй мяч. Тренер ещё празднует первый сейв.'],random(5));
 else if(move==='line')text=name+' '+choose(['выносит с линии в подкате! Голкипер сразу зовёт его в объятия.','успевает выбить мяч у самой штанги. Трибуна уже успела замолчать.'],random(5));
 else if(move==='bar')text=name+' попадает в перекладину! Мяч отскакивает в поле. Сетка так и не шелохнулась.';
 else{
  const hit=e.kind==='goal'||e.kind==='against';
  const ending=hit?choose(['. Мяч в сетке!','. Гол! Вратарь только успел повернуть голову.','. Точно под штангу!'],random(5)):
   e.kind==='post'?'. Звон штанги слышно даже на скамейке.':e.kind==='catch'?'. Вратарь в прыжке забирает мяч.':choose(['. Чуть мимо штанги!','. Увы, мимо створа.'],random(5));
  text=name+' '+actions[move]+ending;
  if(move==='slide'&&sky===2)text+=' На мокром газоне остановиться ещё сложнее, чем попасть.';
 }
 return {...e,move,intro,text,...(move==='parry'?{firstXg:18}:{})};
}
