import {Crosshair,Ruler} from 'lucide-react';
import {player,type Game,type Footballer} from './campaign';
import {build,influence,measures,challenges,delta,type Contest} from './build';

function Figure({p}:{p:Footballer}){
 const b=build(p),keeper=p.pos===0;
 const navy=keeper?'#172e4d':'#153b92',shirt=keeper?'#ffc550':'#3169e1';
 return <svg aria-hidden="true" viewBox="0 0 80 112">
  <path d="M4 12V101M4 100H74" stroke="#5086ac"/>
  {Array.from({length:9},(_,j)=><path key={j} d={'M4 '+(20+j*10)+'h'+(j%2?4:9)} stroke="#7ba4c1"/>)}
  <ellipse cx="42" cy="100" rx="23" ry="4" fill="#020e22"/>
  <g transform={'translate(42 99) scale('+b.broad+' '+b.tall+')'}>
   <path d="M-6 -35L-9 -3M6 -35L9 -3" stroke="#dfaa81" strokeWidth="8"/>
   <path d="M-8 -17L-9 -3M8 -17L9 -3" stroke="#e3f1ff" strokeWidth="8"/>
   <path d="M-8 -17L-8 -14M8 -17L8 -14" stroke={shirt} strokeWidth="8"/>
   <path d="M-9 -2H-14M9 -2H14" stroke="#111825" strokeWidth="6" strokeLinecap="round"/>
   <path d="M-12 -41L-13 -28L-2 -27L0 -33L2 -27L13 -28L12 -41Z" fill={navy}/>
   <path d="M-13 -60L-18 -44L-18 -34M13 -60L18 -44L20 -35" stroke="#d4956b" strokeLinecap="round" strokeWidth="6" fill="none"/>
   <path d="M-5 -66V-72Q-11 -86 0 -86Q11 -86 5 -72V-66Z" fill="#e5ad80"/>
   <path d="M-7 -77Q-11 -89 1 -88Q10 -88 7 -77L3 -75H-5Z" fill={keeper?'#dbb460':'#44281e'}/>
   <path d="M-6 -67L-14 -64L-19 -53L-12 -51L-11 -55L-12 -39H12L11 -55L12 -51L19 -53L14 -64L6 -67Z" fill={shirt}/>
   <path d="M-15 -64L-6 -67Q0 -62 6 -67L15 -64M-18 -54L-12 -52M18 -54L12 -52" fill="none" stroke={keeper?'#1f4567':'#ffda7a'} strokeWidth="2"/>
   <path d="M-11 -55L-9 -42L10 -40L-12 -39Z" fill="#0d2753" opacity=".45"/>
   <text x="0" y="-46" fontSize={p.no>99?10:14} fontWeight="900" textAnchor="middle" fill={keeper?'#132e4b':'white'}>{p.no}</text>
  </g>
 </svg>;
}
export function BuildPanel({p}:{p:Footballer}){
 const attr=influence(p);
 const keys:Contest[]=p.pos===0?['reach','air','power']:['air','power','turn'];
 return <div className="duel311">
  <Figure p={p}/>
  <div><strong><Ruler size={17}/>{measures(p)}</strong>
   {keys.map(key=><div key={key}><span>{challenges[key]}</span><b data-positive={attr[key]>0}>{delta(attr[key])} п. п.</b></div>)}
  </div>
  <details><summary>Как это влияет на матч?</summary>
   <p>Здесь показаны игровые поправки к шансу гола в конкретном эпизоде. Рост помогает при навесах, вес и физика — в борьбе плечом к плечу. Разворот зависит от пропорций, дриблинга и скорости. У вратаря положительная поправка снижает шанс соперника при высоком ударе.</p>
   <p>Пример с +2 п. п. — шанс 20% станет 22%. На последнем угловом шансы фиксированы. Если замера нет, учитываются доступные данные и навыки.</p>
  </details>
 </div>;
}
export function CrossTarget({s,line,value,choose}:{s:Game;line:number[];value:number;choose:(id:number)=>void}){
 const pick=player(s,value);
 const options=line.slice(1).map(id=>player(s,id)).sort((a,b)=>influence(b).air-influence(a).air);
 return <div className="cross311">
  <label><span><Crosshair size={17}/>Кому подавать</span>
   <select aria-label="Адресат навесов" value={value} onChange={e=>choose(+e.target.value)}>
    <option value={0}>По ситуации</option>
    {options.map(p=><option key={p.id} value={p.id}>{p.name} · {delta(influence(p).air)} п. п.</option>)}
   </select>
  </label>
  <p>{pick?measures(pick)+' · Игра верхом '+delta(influence(pick).air)+' п. п. Команда чаще навешивает и ищет этого игрока в штрафной.':'Полевые сами выбирают адресата. Первыми в списке идут лучшие в игре головой.'}</p>
 </div>;
}
