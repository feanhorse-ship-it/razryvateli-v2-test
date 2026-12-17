'use client';
import {useState} from 'react';
import {ArrowLeftRight,ChevronRight,ShieldCheck,Star,TrendingUp,Users,Check} from 'lucide-react';
import {labels,selectTeam,status,ready,baseWage,available as healthy,ovr,player,positions,short,threshold,weeks,type Game,type Footballer} from './touchline';
import {Personal} from './PlayerInfo';
import {BuildPanel} from './BuildPanel';
import {Cards} from './Cards';
import {slots,preferred,positionNames,mismatch} from './alignment';
import {trait} from './dugout';
import {dodgeRate,missRate} from './broadcast';
import type {Origin} from './touchline';

const coords=[[50,86],[17,56],[50,61],[83,56],[17,25],[83,25],[50,14]];
const family=(name:string)=>name.split(' ').slice(1).join(' ')||name;
const initials=(name:string)=>name.split(' ').slice(0,2).map(a=>a[0]).join('');
function Shirt({p}:{p:Footballer}){
 return <span className={'cr-shirt cr-pos'+p.pos} aria-hidden="true"><b>{p.no}</b></span>;
}
function Details({s,p,act,select,locked}:{s:Game;p:Footballer;act:(cmd:string)=>void;select:(id:number)=>void;locked:boolean}){
 const [sale,setSale]=useState(false);
 const inLine=s.line.includes(p.id),overall=ovr(p.skills),growth=overall-ovr(p.base),full=p.skills.every(n=>n===99);
 const deal=s.deals[p.id],why=status(deal);
 const available=healthy(s).filter(q=>!why&&q.id!==p.id&&(inLine||s.line.includes(q.id))&&
  ((q.pos===0)===(p.pos===0)||!healthy(s).some(x=>x.pos===0)));
 const [target,setTarget]=useState(available[0]?.id??0);
 const swap=available.find(q=>q.id===target)??available[0];
 return <section className="pm-box cr-detail" aria-label="Профиль футболиста">
  <div className={'cr-license cr-pos'+p.pos}>
   <div className="cr-grade"><strong>{overall}</strong><small>{slots[preferred(p)]??short[p.pos]}</small></div>
   <div className="cr-watermark"/><Shirt p={p}/>
   <div className="cr-caption"><b>{p.name}</b><span>{p.captain?'Капитан · ':''}{positionNames[preferred(p)]??positions[p.pos]} · № {p.no}</span></div>
  </div>
  <div className="cr-origin">{inLine?'На поле · '+slots[s.line.indexOf(p.id)]:'Запас'} · {p.id<=-9?'Академия':p.id<0?'Трансфер':p.rating?'Карточка клуба · '+ovr(p.base):'Игровые стартовые навыки'}{growth>0&&<strong> +{growth} к рейтингу</strong>}</div>
  <BuildPanel p={p}/>
  <Personal key={p.id} s={s} p={p}/>
  {inLine&&mismatch(p,s.line.indexOf(p.id))>=4&&<p className="pm-warn">Играет вне привычной позиции. Эффективность снижена.</p>}
  {trait(p)&&<p className="rv-trait">Особенность «{trait(p)?.[0]}» · {trait(p)?.[1]}</p>}
  {dodgeRate(p)>0&&<p className="rv-trait">Особенность «Я думал, мимо!» · В {dodgeRate(p)}% эпизодов, где Илья мог бы отбить удар, он уворачивается от мяча. Гол засчитывается сопернику.</p>}
  {p.id>0&&p.name.trim().toLowerCase()==='платон цветков'&&<p className="rv-trait">Особенность «Барбос» · риск промаха по пустым воротам {missRate(p)}%, включая 15% на удар назад. Обычные удары зависят от навыков.</p>}
  <div className="cr-stats">{[[p.games,'Матчи'],[p.goals,'Голы'],[p.energy+'%','Силы']].map(([n,k])=><div key={k}><b>{n}</b><span>{k}</span></div>)}</div>
  <div className="extra313"><span>Голевые передачи <b>{p.assists??0}</b></span><span>Минуты <b>{p.minutes??0}</b></span></div>
  <div className="cr-skills">{labels.map((label,i)=><div key={i}>
   <div><span>{label}</span><b>{p.skills[i]} {p.skills[i]>p.base[i]&&<em>+{p.skills[i]-p.base[i]}</em>}</b></div>
   <div className="cr-meter"><i style={{width:p.skills[i]+'%'}}/><i style={{width:p.base[i]+'%'}}/></div>
  </div>)}</div>
  <div className="mc-deal">
   <div className="pm-kicker">Контракт · осталось игр {deal.left}</div>
   <div className="pm-line"><span>За тур</span><b>{deal.wage} тыс. ₽</b></div>
   <div className="pm-line"><span>Жёлтые карточки</span><b>{deal.cards} / 3</b></div>
   {why&&<p className="pm-warn">{why}</p>}
   <p>Автопродление на 14 игр поднимет ставку на 1 тыс. до {baseWage(p)+3} тыс. ₽. В последние 7 игр можно закрепить ставку, заплатив две зарплаты.</p>
   {!locked&&deal.left<=7&&deal.wage<baseWage(p)+3&&<button className="pm-action" disabled={s.cash<deal.wage*2} onClick={()=>act('renew:'+p.id)}>Продлить на 14 игр · {deal.wage*2} тыс. ₽</button>}
  </div>
  <div className="cr-train">
   <label><TrendingUp size={17}/> Индивидуальная тренировка
    <select value={p.focus} disabled={locked||full} onChange={e=>act('train:'+p.id+':'+e.target.value)}>
     <option value={-1}>По позиции</option>{labels.map((t,i)=><option key={i} disabled={p.skills[i]===99} value={i}>{t}{p.skills[i]===99?' · максимум':''}</option>)}
    </select>
   </label>
   <div className="cr-xp">{full?'Предел развития':<>До следующего +1 <b>{p.xp} / {threshold(p)} опыта</b></>}</div>
   <div className="cr-meter"><i style={{width:(full?100:p.xp*100/threshold(p))+'%'}}/></div>
   <p>За матч в основе +6 опыта, за победу и забитый мяч ещё по +1. В запасе +3 за тренировку. При достижении 99 баллов фокус переключается на позицию.</p>
  </div>
  {!locked&&swap&&<div className="cr-swap">
   <label><ArrowLeftRight size={17}/> {inLine?'Обменяться местами':'Кого заменить в основе'}
    <select value={swap.id} onChange={e=>setTarget(Number(e.target.value))}>{available.map(q=><option key={q.id} value={q.id}>{s.line.includes(q.id)?'Осн.':'Зап.'} №{q.no} {q.name} · {ovr(q.skills)}</option>)}</select>
   </label>
   <button className="pm-action" onClick={()=>act(inLine?'swap:'+p.id+':'+swap.id:'swap:'+swap.id+':'+p.id)}>{inLine?'Подтвердить обмен':'Выпустить в основу'} <ArrowLeftRight/></button>
  </div>}
  {!locked&&!why&&p.pos===0&&!swap&&<p>Для замены вратаря нужен второй вратарь в заявке.</p>}
  {!locked&&!inLine&&p.id<0&&(why?<p>Продажа доступна после возвращения в строй.</p>:!sale?<button className="pm-link" onClick={()=>setSale(true)}>Продать за {Math.floor(p.fee*.6)} тыс. ₽</button>:<div className="cr-sale"><p>Футболист покинет команду. При повторной покупке его развитие начнётся заново.</p><button className="pm-action" onClick={()=>{act('sell:'+p.id);select(s.line[0]);}}>Подтвердить продажу</button><button className="pm-link" onClick={()=>setSale(false)}>Отмена</button></div>)}
 </section>;
}
export function Squad({s,act,source,standalone,apply}:{s:Game;act:(cmd:string)=>void;source:Origin[]|null;standalone:boolean;apply:(s:Game)=>void}){
 const [swapping,swapMode]=useState(false),[from,setFrom]=useState<number|null>(null);
 const [info,tell]=useState('');
 function onKit(i:number){
  if(!swapping){open(i);return;}
  if(from===null||from===i){setFrom(from===null?i:null);tell('');return;}
  const a=player(s,from),b=player(s,i);
  act('swap:'+from+':'+i);setFrom(null);setId(from);swapMode(false);
  tell(family(a.name)+' → '+slots[s.line.indexOf(i)]+' · '+family(b.name)+' → '+slots[s.line.indexOf(from)]);
 }
 const [id,setId]=useState(s.line[0]),[sort,setSort]=useState(false);
 const selected=player(s,id)??player(s,s.line[0]);
 const locked=s.report||s.rounds.length===weeks;
 const active=s.line.map(i=>player(s,i));
 const subs=s.roster.filter(q=>!s.line.includes(q.id));
 const optimal=selectTeam(s);
 const same=JSON.stringify(optimal)===JSON.stringify(s.line);
 function open(i:number){
  setId(i);
  requestAnimationFrame(()=>document.getElementById('cr-detail')?.scrollIntoView({block:'start',behavior:'instant'}));
 }
 function list(rows:Footballer[]){
  return rows.slice().sort((a,b)=>sort?ovr(b.skills)-ovr(a.skills):0).map(q=>
   <button key={q.id} className="cr-row" data-player={q.id} aria-pressed={selected.id===q.id} onClick={()=>open(q.id)}>
    <span className="cr-monogram">{initials(q.name)}</span>
    <span><b>{q.name}{q.captain&&<Star size={13}/>}</b><small>№ {q.no} · {slots[preferred(q)]??short[q.pos]} · {q.energy}% сил</small>{!ready(s,q.id)&&<small className="pm-warn">{status(s.deals[q.id])}</small>}</span>
    <b className="cr-ovr">{ovr(q.skills)}</b><ChevronRight size={16}/>
   </button>);
 }
 return <div className="cr-squad">
  <section className="pm-box cr-group">
   <div className="pm-kicker"><Users/> ФК Разрыватели · {s.roster.length} в заявке</div>
   <h2>Стартовая семёрка</h2>
   <p>Нажми на футболку, чтобы открыть карточку. Для перестановки выбери двух полевых игроков прямо на схеме.</p>
   <Cards s={s} standalone={standalone} source={source} apply={apply}/>
   {!locked&&<button type="button" className="pm-action rv-swap" aria-pressed={swapping} onClick={()=>{swapMode(!swapping);setFrom(null);tell('');}}><ArrowLeftRight size={18}/>{swapping?'Отменить перестановку':'Поменять местами'}</button>}
   <div className="rv-info" role="status">{swapping?(from===null?'Выбери первого полевого игрока':player(s,from).name+' · теперь выбери второго'):info}</div>
   <div className="cr-pitch" data-swap={swapping}>
    <div className="cr-line"/><div className="cr-circle"/><div className="cr-area"/><div className="cr-area cr-far"/>
    {active.map((q,i)=><button aria-label={q.name} key={i} data-slot={slots[i]} disabled={swapping&&i===0} className="cr-slot" aria-pressed={swapping?from===q.id:selected.id===q.id}
     style={{left:coords[i][0]+'%',top:coords[i][1]+'%'}} onClick={()=>onKit(q.id)}>
     <span className="cr-kit"><Shirt p={q}/><i>{slots[i]}</i><b>{ovr(q.skills)}</b></span><span className="cr-surname">{family(q.name)}</span>
    </button>)}
   </div>
   <button className="pm-action" disabled={same||locked||swapping} onClick={()=>act('auto')}>{same?<Check/>:<ShieldCheck/>}{same?'Автоподбор применён':'Подобрать по форме и позиции'}</button>
   <p className="cr-note">{locked?'Правки будут доступны после перехода к следующему туру или сезону.':'Игроки устают в матчах. Тур на скамейке возвращает до 26 пунктов сил. Если вратари недоступны, их подменит полевой игрок. Вернуть выздоровевшего игрока можно вручную или автоподбором.'}</p>
   <div className="cr-heading"><h3>Запас · {subs.length}</h3><button className="pm-link" onClick={()=>setSort(!sort)}>{sort?'По составу':'По рейтингу'}</button></div>
   {list(subs)}<h3>На поле</h3>{list(active)}
  </section>
  <div className="cr-detail-wrap" id="cr-detail">
   <Details key={selected.id} p={selected} s={s} act={act} select={setId} locked={locked}/>
   <button className="pm-link cr-back" onClick={()=>document.querySelector('.cr-group')?.scrollIntoView({block:'start',behavior:'instant'})}>↑ Вернуться к составу</button>
  </div>
 </div>;
}
