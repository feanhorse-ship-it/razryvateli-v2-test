// The simulation contains only invented fixtures, contracts and club finances.
// Replay a short command log to restore a season without trusting saved totals.
export const teams=['Разрыватели','Семь мостов','Тучков','Дворовая лига','Каток','Барочный','Фонари','Чёрный кот'];
export const emblems=['Р','7М','Т','ДЛ','К','Б','ФН','ЧК'];
export const opponents=[
  'Свои трибуны','Играют верхом. Опасны на угловых.','Быстро переходят из обороны в атаку.',
  'Много бегают, иногда в нужную сторону.','Сильная защита. В штрафной почти нет места.',
  'Любят мяч и длинные розыгрыши.','Бьют издалека, особенно на закате.','Прессингуют до последней минуты.'
];
export const power=[0,68,72,61,73,69,66,75];
export const managers=[
  {name:'Глеб Бровкин',short:'ГБ',text:'Просит прессинговать даже курьера с формой.',style:'Прессинг',cost:160,att:9,def:1},
  {name:'Лев Тактиков',short:'ЛТ',text:'Расписал контратаки на обратной стороне меню.',style:'Баланс',cost:100,att:4,def:4},
  {name:'Марк Замков',short:'МЗ',text:'Считает нулевую ничью произведением искусства.',style:'Оборона',cost:130,att:1,def:8},
];
export const players=[
  {name:'Роман Створов',pos:'ВР',att:0,def:7,cost:210,tag:'Угадал угол. Осталось угадать ворота.'},
  {name:'Вадим Сетка',pos:'НАП',att:9,def:0,cost:300,tag:'Два касания. Второе — уже в центре поля.'},
  {name:'Артём Прессов',pos:'ЦП',att:4,def:3,cost:220,tag:'Тепловая карта покрывает весь район.'},
  {name:'Ян Бетонов',pos:'ЦЗ',att:1,def:5,cost:170,tag:'Не пропускает даже звонки из банка.'},
  {name:'Борис Бровка',pos:'ЛФ',att:5,def:0,cost:150,tag:'На левом фланге прописан официально.'},
  {name:'Макс Угловой',pos:'ПЗ',att:2,def:3,cost:130,tag:'Навешивает точно на шапку тренера.'},
  {name:'Федя Рыбкин',pos:'НАП',att:3,def:0,cost:80,tag:'Юниор. Празднование гола уже готово.'},
  {name:'Миша Щит',pos:'ЦЗ',att:0,def:3,cost:75,tag:'Штрафную охраняет как последний пирожок.'}
];
export type Decision={label:string;cash:number;mood:number;fans:number;att:number;def:number};
const option=(label:string,cash:number,mood:number,fans:number,att=0,def=0):Decision=>({label,cash,mood,fans,att,def});
export const cases=[
 {tag:'Экипировка',title:'Куда делась форма?',body:'Вместо игровых футболок приехали семь халатов с золотой вышивкой. До свистка два часа.',options:[
  option('Срочно забрать запасной комплект',-45,6,0,2,2),option('Продать халаты как лимитированную серию',70,-5,4),option('Выйти на разминку в халатах',0,4,8,-2)]},
 {tag:'Трансферная политика',title:'Скаут с шаурмичной',body:'Кассир уверяет, что их курьер обгоняет любой автобус на Большом проспекте. Зовём на просмотр?',options:[
  option('Оплатить пробную тренировку',-40,4,0,6),option('Обменять рекламу на обед команды',40,3,-3),option('Устроить забег против автобуса',0,-2,11)]},
 {tag:'Совет директоров',title:'Пейджер снова пищит',body:'Кирилл предлагает проводить все замены по пейджеру. Связь есть только у углового флажка.',options:[
  option('Купить штабу нормальные рации',-55,5,0,2,5),option('Вручить Кириллу второй флажок',0,2,5),option('Продать права на трансляцию переговоров',85,-6,2,0,-3)]},
 {tag:'Сборы',title:'Петроградец занят',body:'На нашем поле проходит конкурс собак. У одной из них отличный первый пас. Где тренируемся?',options:[
  option('Арендовать крытый манеж',-80,8,2,5,3),option('Пробежаться по набережной',0,2,2,0,2),option('Снять рекламу вместе с победителем',90,-4,7,-4,-1)]},
 {tag:'Трибуны',title:'Барабан размером с ворота',body:'Фанаты нашли бас-барабан. Чтобы завезти его на стадион, придётся снять калитку.',options:[
  option('Разобрать калитку и собрать обратно',-45,3,14,3),option('Выдать трибуне ложки из столовой',0,5,3),option('Сдать барабан в аренду оркестру',80,-1,-10)]},
 {tag:'Медиа',title:'Кто ведёт пресс-конференцию?',body:'Сценарий потерян. Журналисты уже спросили, почему у запасного вратаря в руках торт.',options:[
  option('Раздать торт журналистам',-30,2,8,0,2),option('Представить торт новым спонсором',100,-7,-4),option('Отдать микрофон вратарю',0,5,1,0,3)]},
 {tag:'Логистика',title:'Мосты уже развели',body:'Тактическая доска осталась на другом берегу. Команда ждёт последнюю установку.',options:[
  option('Заказать катер для доски',-65,6,5,4,4),option('Нарисовать схему на салфетке',0,3,0,1,1),option('Продать салфетку с автографом',75,-4,3,0,-4)]},
 {tag:'Мерч',title:'Шарф длиной в квартал',body:'Поставщик перепутал метры с сантиметрами. Получился один очень длинный шарф.',options:[
  option('Раздать кусочки всему сектору',-35,3,12),option('Взять плату за фото с рекордом',65,0,-6),option('Связать команду на разминке',0,5,5,-2,2)]},
 {tag:'Тактика',title:'Шахматы на газоне',body:'Аналитик предлагает играть по сицилианской защите. Тренер просит уточнить, как ходит крайний защитник.',options:[
  option('Оплатить разбор соперника',-65,3,0,3,7),option('Провести блиц прямо в раздевалке',0,6,1),option('Поставить ладью в ворота',0,-3,8,0,5)]}
];
export const tactics=[
 {name:'Атака',att:8,def:-6,label:'Выше линия, больше риска'},
 {name:'Баланс',att:2,def:2,label:'Контроль центра поля'},
 {name:'Оборона',att:-5,def:9,label:'Игра на контратаках'}
];
export const weeks=7;
export const budget=800;
export const ticket='raz.presidency.34.v1';
export type Match={a:number;b:number;ga:number;gb:number};
export type Round={results:Match[];income:number;morale:number;support:number;events:{minute:number;side:number}[];plan:number;decision:number};
export type Game={seed:number;coach:number;squad:number[];cash:number;mood:number;fans:number;choice:number;rounds:Round[];log:string[];ledger:{week:number;title:string;amount:number}[];report:boolean};
export const initial=(seed:number):Game=>({seed,coach:-1,squad:[],cash:budget,mood:65,fans:55,choice:-1,rounds:[],log:[],ledger:[],report:false});
const clamp=(x:number,min=0,max=100)=>Math.max(min,Math.min(x,max));
function random(seed:number){
 let state=seed>>>0;
 return ()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
}
function order(seed:number,len:number,first:number){
 const rnd=random(seed);
 const out=Array.from({length:len},(_,i)=>i+first);
 for(let i=len-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[out[i],out[j]]=[out[j],out[i]];}
 return out;
}
export function fixture(s:Game,w=s.rounds.length){
 const circle=order(s.seed,weeks,1);
 const at=(i:number)=>circle[(i+w)%weeks];
 return [[0,at(0)],...[1,2,3].map(i=>[at(i),at(weeks-i)])];
}
export const dilemma=(s:Game,w=s.rounds.length)=>cases[order(s.seed^52972,cases.length,0)[w]];
export function strength(s:Game){
 const boss=managers[s.coach],d=dilemma(s)?.options[s.choice];
 const morale=Math.round((s.mood-60)/6);
 const att=57+morale+(boss?.att??0)+(d?.att??0)+s.squad.reduce((n,id)=>n+players[id].att,0);
 const def=57+morale+(boss?.def??0)+(d?.def??0)+s.squad.reduce((n,id)=>n+players[id].def,0);
 return {att,def};
}
export function table(s:Game){
 const rows=teams.map((name,id)=>({name,id,for:0,against:0,won:0,drawn:0,lost:0,points:0}));
 for(const r of s.rounds)for(const {a,b,ga,gb} of r.results){
  const A=rows[a],B=rows[b];A.for+=ga;A.against+=gb;B.for+=gb;B.against+=ga;
  if(ga===gb){A.points++;B.points++;A.drawn++;B.drawn++;}
  else{const [w,l]=ga>gb?[A,B]:[B,A];w.points+=3;w.won++;l.lost++;}
 }
 const lot=order(s.seed^144,8,0);
 return rows.sort((a,b)=>b.points-a.points||(b.for-b.against)-(a.for-a.against)||b.for-a.for||lot.indexOf(a.id)-lot.indexOf(b.id));
}
function play(s:Game,plan:number):Round{
 const w=s.rounds.length,rnd=random(s.seed^Math.imul(w+1,81233));
 const {att,def}=strength(s);
 const t=tactics[plan];
 const score=(difference:number)=>{
  let goals=0;
  for(let i=0;i<7;i++)if(rnd()<clamp(.19+difference*.008,.055,.55))goals++;
  return goals;
 };
 const results=fixture(s).map(([a,b])=>{
  const rival=power[b],home=a===0&&w%2===0?2:0;
  const ga=score((a===0?att+t.att+home:power[a])-rival);
  const gb=score(rival-(a===0?def+t.def+home:power[a]));
  return {a,b,ga,gb};
 });
 const {ga,gb}=results[0];
 const events=order(s.seed+w+1,90,1).slice(0,ga+gb).map((minute,i)=>({minute,side:i<ga?0:results[0].b})).sort((a,b)=>a.minute-b.minute);
 const sign=Math.sign(ga-gb);
 return {results,events,decision:s.choice,plan,income:25+Math.floor(s.fans/2)+(sign>0?60:sign===0?25:0),
   morale:clamp(s.mood+sign*7-1)-s.mood,support:clamp(s.fans+sign*6+1)-s.fans};
}
export function step(s:Game,action:string):Game{
 const w=s.rounds.length;
 if(s.report){
  if(action!=='next')return s;
  return {...s,report:false,log:[...s.log,action]};
 }
 if(w>=weeks||!(/^(coach|buy|choose|play):[0-9]$/).test(action))return s;
 const [kind,index]=action.split(':'),id=Number(index);
 const n={...s,log:[...s.log,action]};
 function add(title:string,amount:number){
  n.ledger=[...s.ledger,{week:w+1,title,amount}];n.cash+=amount;
 }
 if(kind==='coach'){
  const c=managers[id];
  if(!c||s.coach===id||s.cash<c.cost||s.ledger.some(x=>x.week===w+1&&x.title.startsWith('Тренер')))return s;
  n.coach=id;add('Тренер · '+c.name,-c.cost);
 }else if(s.coach===-1)return s;
 else if(kind==='buy'){
  const p=players[id];
  if(!p||s.squad.includes(id)||s.cash<p.cost||s.squad.length>=4)return s;
  n.squad=[...s.squad,id];add('Трансфер · '+p.name,-p.cost);
 }else if(kind==='choose'){
  const d=dilemma(s).options[id];
  if(!d||s.choice!==-1||s.cash+d.cash<0)return s;
  add(dilemma(s).title,d.cash);n.choice=id;n.mood=clamp(s.mood+d.mood);n.fans=clamp(s.fans+d.fans);
 }else{
  if(!tactics[id]||s.choice<0)return s;
  const r=play(s,id);
  n.rounds=[...s.rounds,r];n.report=true;n.choice=-1;
  add('Выплата за матч',r.income);n.mood=clamp(s.mood+r.morale);n.fans=clamp(s.fans+r.support);
 }
 return n;
}
export function restore(raw:string):Game|null{
 try{
  if(raw.length>4096)return null;
  const {seed,log}=JSON.parse(raw);
  if(!Number.isInteger(seed)||seed<0||seed>4294967295||!Array.isArray(log)||log.length>32)return null;
  let g=initial(seed);
  for(const a of log){if(typeof a!=='string')return null;const n=step(g,a);if(n===g)return null;g=n;}
  return g;
 }catch{return null;}
}
export const persist=(s:Game)=>JSON.stringify({seed:s.seed,log:s.log});
