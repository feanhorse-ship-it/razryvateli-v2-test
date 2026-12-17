import type {Dimensions,Footballer} from './career';
import type {Scene,Move} from './moments';
const limit=(x:number,max:number)=>Math.max(-max,Math.min(max,x));
const fit=(x:number,max=4)=>limit(Math.round(x),max)||0;
export type Contest=NonNullable<Scene['contest']>;
export const challenges:Record<Contest,string>={air:'Игра верхом',power:'Корпус',turn:'Разворот',reach:'Досягаемость'};
export const delta=(v:number)=>v>0?'+'+v:v<0?'−'+Math.abs(v):'0';
export function measures(p:Dimensions){
 return [(p.height?p.height+' см':''),(p.weight?p.weight+' кг':'')].filter(Boolean).join(' · ')||'Нет данных о габаритах';
}
// Coefficients for game balance. Missing values give a neutral size adjustment.
export function build(p:Dimensions){
 const h=limit((p.height||180)-180,20),w=limit((p.weight||75)-75,36);
 const frame=limit(w-h*.55,32);
 return {tall:1+h*.009,broad:1+frame*.0065+h*.002,stride:1+h*.005,
  air:fit(h*.34),power:fit(w*.15),turn:fit(-frame*.10,3),reach:fit(h*.2,2)};
}
export function influence(p:Footballer){
 const b=build(p),[pace,shot,,dribble,guard,phys]=p.skills;
 return {
  air:fit(b.air+(phys-70)*.11+(shot-70)*.04,5),
  power:fit(b.power+(phys-70)*.13,5),
  turn:fit(b.turn+(dribble-70)*.10+(pace-70)*.04,5),
  reach:fit(b.reach+(guard-75)*.06,3)
 };
}
export const newMoves:Move[]=['skyDuel','stoop','screen','spin','tip','chest'];
export const duelLabel=(e:Scene)=>e.contest?challenges[e.contest]+' '+delta(e.edge??0)+' п. п.':'';
export function technique(m:Move,p:Footballer,kind:Scene['kind'],v:number){
 const first:Partial<Record<Move,[string,string,string]>>={
  skyDuel:['Навес на дальнюю. Защитник уже занял позицию.','выпрыгивает из-за спины защитника и бьёт головой','выигрывает воздух и кивает в дальний угол'],
  stoop:['Подача пошла низко. Успеет нырнуть за мячом?','бросается вперёд и бьёт головой в падении','летит параллельно газону и замыкает прострел головой'],
  screen:['Пас в ноги. Защитник навалился сзади.','прикрывает мяч корпусом и бьёт с разворота','удерживает мяч плечом к плечу и находит щель для удара'],
  spin:['Защитник пошёл в отбор. Есть место для финта!','перекатывает мяч подошвой, разворачивается и бьёт','убирает мяч под себя и выходит из-под опеки с ударом'],
  chest:['Длинный заброс. Скидки ждать некому.','смягчает мяч грудью и бьёт с полулёта','принимает грудью и с отскока пробивает в угол'],
  tip:['Кручёный удар под перекладину! Дотянется?','кончиками пальцев переводит мяч над перекладиной!','вытягивается в прыжке и снимает мяч из девятки!']
 };
 const [intro,a,b]=first[m]!;
 const ending=kind==='save'?'':kind==='goal'?'. Гол!':kind==='catch'?'. Вратарь справляется.':kind==='post'?'. Штанга!':'. Чуть мимо!';
 return {move:m,intro,text:p.name+' '+(v<.5?a:b)+ending};
}
