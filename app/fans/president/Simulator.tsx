'use client';
import {useCallback,useEffect,useRef,useState} from 'react';
import {Shirt,ArrowRight,ArrowUpRight,Check,ClipboardList,Copy,Crown,Flag,Goal,Heart,Landmark,RefreshCw,Shield,ShoppingBag,Star,Trophy,Users,Wallet,X} from 'lucide-react';
import {choiceOrder,dilemma,destination,league,leagues,payroll,status,previous,v312,v311,v310,v39,v38,v37,v35,syncCards,fixture,initial,managers,opponents,persist,power,restore,step,strength,table,tactics,ticket,weeks,oldKey,migrate,type Game,type Origin} from './portraits';
import {Invitation,LockerRoom,Reactions} from './LockerRoom';
import {belief,issue} from './room';
import {CrossTarget} from './BuildPanel';
import {Field,Recap,Tape} from './Field';
import type {Decision} from './game';
import {Squad} from './Squad';
import {Archive,Calendar,Growth,Window} from './Season';

const tabs=[['Клуб',Landmark],['Рынок',ShoppingBag],['Таблица',Trophy],['Бюджет',Wallet],['Состав',Users],['Раздевалка',Shirt]] as const;
const sign=(n:number)=>n>0?'+'+n:String(n);
const role=(id:number)=>id===0?'team-home':'team-'+id;
const bestKey=oldKey+'.best';
function fresh(source:Origin[]){return initial(crypto.getRandomValues(new Uint32Array(1))[0],source);}
function crest(s:Game,id:number){
 return <span aria-hidden="true" className={'pm-emblem '+role(id)}>{id===0?'':league(s).marks[id]}</span>;
}
function Effects({d}:{d:Decision}){
 return <div className="pm-effects">
  {d.cash!==0&&<b data-loss={d.cash<0}><Wallet/>{sign(d.cash)} тыс.</b>}
  {d.mood!==0&&<b data-loss={d.mood<0}><Heart/>{sign(d.mood)} дух</b>}
  {d.fans!==0&&<b data-loss={d.fans<0}><Users/>{sign(d.fans)} трибуны</b>}
  <Skills att={d.att} def={d.def}/>
 </div>;
}
function Skills({att,def}:{att:number;def:number}){
 return <>{att!==0&&<b data-loss={att<0}><Goal/>{sign(att)} атака</b>}{def!==0&&<b data-loss={def<0}><Shield/>{sign(def)} защита</b>}</>;
}
function Standings({s}:{s:Game}){
 return <section className="pm-box pm-table"><div className="pm-kicker">{league(s).title} / {s.rounds.length} из 14 туров</div>
  <h2>Турнирная таблица</h2>
  <table><thead><tr>{['№','Клуб','В','Н','П','Голы','О'].map(t=><th key={t}>{t}</th>)}</tr></thead>
  <tbody>{table(s).map((t,i)=><tr key={t.id} data-ours={!t.id}><td>{s.rounds.length?i+1:'–'}</td>
   <th scope="row"><span>{crest(s,t.id)}{t.name}</span></th><td>{t.won}</td><td>{t.drawn}</td><td>{t.lost}</td><td>{t.for}–{t.against}</td><td>{t.points}</td></tr>)}</tbody></table>
  <p>Победа приносит 3 очка, ничья — 1. При равенстве решают разница мячей, забитые голы, затем жребий.</p><p>{s.division<2&&"1–2-е места дают повышение. "}{s.division>0&&"7–8-е места отправляются в дивизион ниже. "}За игру в этом дивизионе доплата {league(s).prize} тыс. ₽.</p>
  {s.rounds.length>0&&<><h3>Все матчи</h3>{s.rounds.map((r,w)=><details key={w}><summary>Тур {w+1} · {league(s).teams[r.results[0].b]} · {r.results[0].ga}–{r.results[0].gb}</summary>
   {r.results.map(m=><div className="pm-line" key={m.a}><span>{league(s).teams[m.a]} — {league(s).teams[m.b]}</span><b>{m.ga}–{m.gb}</b></div>)}{s.films[w]&&<Tape clips={s.films[w].clips}/>}</details>)}</>}
 </section>;
}
type Control={s:Game;act:(cmd:string)=>void};
function Bench({s,act}:Control){
 const done=s.rounds.length===weeks,lock=s.ledger.some(x=>x.week===s.rounds.length+1&&x.title.startsWith('Тренер'));
 return <section className="pm-box">
  <div className="pm-kicker">Тренерский штаб</div>
  <h2>{s.coach===-1?'Выбери главного тренера':'Главный тренер'}</h2>
  <p>{s.coach===-1?'Начни с Кубка района. Займи одно из двух первых мест за 14 туров, чтобы выйти в следующую лигу. Тренер получает разовый гонорар, игроки — зарплату каждый тур.':'Раз в тур можно заключить новый контракт. Предыдущий гонорар не возвращается.'}</p>
  <div className="pm-cards">{managers.map((c,i)=><article key={i} data-active={s.coach===i}>
   <div className={'pm-board scheme-'+i}><div className="pm-mini-pitch">{(i===0?[[28,26],[28,74],[50,15],[50,50],[50,85],[77,50]]:i===1?[[24,32],[24,68],[49,34],[49,66],[76,30],[76,70]]:[[20,49],[43,24],[43,76],[74,17],[74,50],[74,83]]).map(([top,left],j)=><i key={j} style={{top:top+'%',left:left+'%'}}/>)}</div><span>{c.style}</span></div>
   <h3>{c.name}</h3><p>{c.text}</p>
   <div className="pm-effects"><Skills att={c.att} def={c.def}/></div>
   <button type="button" className="pm-action" onClick={()=>act('coach:'+i)} disabled={done||lock||s.coach===i||s.cash<c.cost}>
    {s.coach===i?<><Check/> Твой тренер</>:done?'Сезон окончен':lock?'Со следующего тура':s.cash<c.cost?'Не хватает средств':'Нанять · '+c.cost+' тыс.'}</button>
  </article>)}</div>
 </section>;
}
function Fixture({s,act}:{s:Game;act:(cmd:string)=>void}){
 const w=s.rounds.length,other=fixture(s)[0][1],event=dilemma(s);
 const [plan,setPlan]=useState(1);
 const [target,aim]=useState(0);
 const recipient=s.line.slice(1).includes(target)?target:0;
 const ready=s.choice!==-1;
 return <section className="pm-box">
  <div className="pm-kicker"><Flag/> {league(s).title} · Тур {w+1} · {w%2?'Выезд':'Дома'}</div>
  <div className="pm-versus"><div>{crest(s,0)}{league(s).teams[0]}</div><span>VS</span><div>{crest(s,other)}{league(s).teams[other]}</div></div>
  <p className="pm-scout">Сила соперника {power(s,other)} · {opponents[other]}</p>
  {!ready?<><div className="pm-kicker">{event.tag} / Решение президента</div><h2>{event.title}</h2>
   <p>{event.body}</p><div className="pm-answers">{choiceOrder(s).map(i=>{const d=event.options[i];return (
   <button disabled={s.cash+d.cash<0} onClick={()=>act('choose:'+i)} key={i}><span>{d.label}</span><Effects d={d}/>{s.cash+d.cash<0&&<small>Не хватает средств</small>}</button>);})}</div>
   <p className="pm-hint">Усиление атаки и защиты действует один матч. Бюджет, дух и поддержка переходят в следующий тур.</p></>:
  <><p className="pm-picked"><Check/> {event.options[s.choice].label}</p>
   <h2>План на матч</h2><p>Перед игрой ещё можно зайти на рынок. В перерыве и перед ключевым моментом можно изменить схему, дать задания и провести до трёх замен за матч.</p>
   <div className="pm-plans">{tactics.map((t,i)=><button key={i} onClick={()=>setPlan(i)} aria-pressed={i===plan}><strong>{t.name}</strong><span>{t.label}</span><div className="pm-effects"><Skills att={t.att} def={t.def}/></div></button>)}</div>
   {s.rules311&&<CrossTarget s={s} line={s.line} value={recipient} choose={aim}/>}
   <button onClick={()=>act('play:'+plan+(recipient?':'+recipient:''))} className="pm-action gold">Сыграть матч <ArrowRight/></button></>}
 </section>;
}
function Report({s,act,replay}:Control&{replay:(minute:number)=>void}){
 const w=s.rounds.length-1,r=s.rounds[w],m=r.results[0];
 return <section className="pm-box">
  <div className="pm-kicker">Итог тура {w+1} · {tactics[r.plan].name}</div>
  <div className="pm-versus pm-result"><div>{crest(s,0)}{league(s).teams[0]}</div><strong>{m.ga}–{m.gb}</strong><div>{crest(s,m.b)}{league(s).teams[m.b]}</div></div>
  <h2>{m.ga>m.gb?'Три очка в кармане!':m.ga===m.gb?'Делим очки':'Уступаем в этом туре'}</h2>
  <p>{m.ga>m.gb?'Трибуны требуют продлить контракт с президентом.':m.ga===m.gb?'Пресс-служба уже выбрала заголовок «Оба клуба сохранили по очку».':'Совет директоров назначил внеочередную встречу у холодильника.'}</p>
  <div className="pm-events">{r.events.length?r.events.map(e=><span key={e.minute} data-ours={!e.side}><b>{e.minute}′</b> {e.author??league(s).teams[e.side]}</span>):<span>Оба вратаря сыграли на ноль.</span>}</div>
  <Reactions s={s}/>
  <Recap s={s} replay={replay}/>
  <div className="pm-line"><span>Выплата за матч</span><b>+{r.income} тыс. ₽</b></div>
  <div className="pm-line"><span>Дух команды</span><b>{sign(r.morale)}</b></div>
  <div className="pm-line"><span>Поддержка трибун</span><b>{sign(r.support)}</b></div>
  <Growth s={s}/>
  <button className="pm-action gold" onClick={()=>act('next')}>{w===weeks-1?'Итоги сезона':'Следующий тур'} <ArrowRight/></button>
 </section>;
}
function Final({s,act}:Control){
 const rows=table(s),rank=rows.findIndex(t=>!t.id)+1,me=rows[rank-1];
 const [copy,setCopy]=useState('');
 const dest=destination(s.division,rank);
 const result=league(s).title+' • ФК «Разрыватели» • Сезон '+s.season+'\nМоё место — '+rank+' из 8. Очки — '+me.points+'. Голы — '+me.for+'–'+me.against+'.\nТренер — '+managers[s.coach].name+'.';
 return <section className="pm-box pm-finish">
  <Trophy size={56}/><div className="pm-kicker">{league(s).title} / Итоги сезона {s.season}</div>
  <h2>{rank===1?'Чемпионы!':rank+'-е место из восьми'}</h2>
  <p>{rank===1?'Кубок наш. Осталось договориться, у кого он будет стоять до понедельника.':rank<4?'На пьедестале! В клубном музее готовят отдельную полку.':'Сезон закончен. Попробуй другую тактику или пораньше усиль состав.'}</p>
  <div className="pm-line"><span>Победы / ничьи / поражения</span><b>{me.won} / {me.drawn} / {me.lost}</b></div>
  <div className="pm-line"><span>Очки / голы</span><b>{me.points} / {me.for}–{me.against}</b></div>
  <div className="pm-line"><span>Обладатель кубка</span><b>{rows[0].name}</b></div>
  <h3>{dest>s.division?"Повышение":dest<s.division?"Понижение":"Остаёмся"} · {leagues[dest].title}</h3>
  <p>В следующем сезоне останутся тренер, весь состав, прокачанные навыки и бюджет. Силы игроков восстановятся. Жёлтые карточки сгорят, травмы и дисквалификации перейдут в новый сезон. Откроются четыре новых трансфера.</p>
  <button className="pm-action gold" onClick={()=>act('season')}><ArrowRight/> Продолжить карьеру · сезон {s.season+1}</button>
  <button className="pm-link" onClick={async()=>{try{await navigator.clipboard.writeText(result);setCopy('Результат скопирован');}catch{setCopy(result);}}}><Copy/> Скопировать итог</button>
  {copy&&<p role="status" style={{whiteSpace:'pre-line',userSelect:'text'}}>{copy}</p>}
 </section>;
}

export default function Simulator({standalone=false,source,waiting=false}:{standalone?:boolean;source:Origin[]|null;waiting?:boolean}){
 const [notice,setNotice]=useState('');
 const [imported,setImported]=useState<Game|null>(null);
 const [loaded,setLoaded]=useState(false);
 const sourceRef=useRef(source);
 const hasRoster=!!source;
 const file=useRef<HTMLInputElement>(null);
 useEffect(()=>{sourceRef.current=source;},[source]);
 const [game,setGame]=useState<Game|null>(null);
 const [tab,setTab]=useState(0);
 const [live,setLive]=useState(false);
 const [repeat,replay]=useState(-1);
 const finish=useCallback(()=>setLive(false),[]);
 const [best,setBest]=useState(0);
 const [saved,setSaved]=useState(true);
 const [message,setMessage]=useState('');
 const reset=useRef<HTMLDialogElement>(null);
 const panel=useRef<HTMLDivElement>(null);
 const current=useRef<Game|null>(null);
 useEffect(()=>{
  const load=()=>{
   const base=sourceRef.current;
   let s:Game|null=null;
   try{
    const raw=localStorage.getItem(ticket);
    const old=raw===null?localStorage.getItem(v312)??localStorage.getItem(v311)??localStorage.getItem(v310)??localStorage.getItem(v39)??localStorage.getItem(v38)??localStorage.getItem(v37)??localStorage.getItem(previous)??localStorage.getItem(v35)??localStorage.getItem(oldKey):null;
    s=raw?restore(raw):old?restore(old)??(base?migrate(old,base):null):null;
    if(s&&base){
     const updated=syncCards(s,base,standalone);
     if(s!==updated){
      setNotice('Обновлений в профилях — '+(updated.log.length-s.log.length)+'. Прогресс тренировок сохранён.');
      s=updated;localStorage.setItem(ticket,persist(s));
     }
    }
    if(!raw&&old&&s){
     setNotice('Карьера перенесена в 3.13. Результаты, состав и тренировки сохранены.'+(s.pending!==-1?' Новые правила вступят в силу со следующего матча.':''));
     localStorage.setItem(ticket,persist(s));
    }else if((raw||old&&base)&&!s)setNotice('Сохранение не читается. Можно импортировать другую копию через управление карьерой.');
    const record=Number(localStorage.getItem(bestKey));
    setBest(record>0&&record<=8?record:0);
   }catch{setSaved(false);}
   if(!s&&base)s=fresh(base);
   setGame(s);current.current=s;setTab(0);replay(-1);setLive(s?.pending!==undefined&&s.pending>=0);setLoaded(true);setMessage('');
  };
  const sync=(e:StorageEvent)=>{if(e.key===ticket||e.key===null)load();};
  const timer=setTimeout(load,0);
  window.addEventListener('storage',sync);
  return ()=>{clearTimeout(timer);window.removeEventListener('storage',sync);};
 },[waiting,hasRoster,standalone]);
 function exportSave(){
  if(!game)return;
  const url=URL.createObjectURL(new Blob([persist(game)],{type:'application/json'}));
  const a=document.createElement('a');
  a.href=url;a.download='razryvateli-s'+game.season+'-t'+game.rounds.length+'.json';a.click();
  window.setTimeout(()=>URL.revokeObjectURL(url),10000);
 }
 async function readSave(f:File){
  try{
   if(f.size>5000000)throw Error();
   const raw=await f.text();
   const next=restore(raw)??(source?migrate(raw,source):null);
   if(!next)throw Error();
   setImported(next);
   setNotice('');
  }catch{setImported(null);setNotice('Не удалось прочитать файл карьеры. Текущее сохранение осталось на месте.');}
 }
 function focusContent(){
  requestAnimationFrame(()=>{
   const el=panel.current;
   if(!el)return;
   el.focus({preventScroll:true});
   const top=el.getBoundingClientRect().top;
   if(top<90||top>window.innerHeight*.55)el.scrollIntoView({block:'start',behavior:'instant'});
  });
 }
 function choose(i:number){setLive(false);setMessage('');setTab(i);focusContent();}
 function start(erase=false,incoming?:Game){
  const n=incoming?syncCards(incoming,source,standalone):(source?fresh(source):null);
  if(!n)return;
  let record=erase?0:best;
  if(incoming){
   const places=n.history.map(h=>h.place);
   if(n.rounds.length===weeks)places.push(table(n).findIndex(t=>!t.id)+1);
   for(const pos of places)if(!record||pos<record)record=pos;
  }
  try{
   localStorage.setItem(ticket,persist(n));
   if(record)localStorage.setItem(bestKey,String(record));else localStorage.removeItem(bestKey);
   if(erase)localStorage.removeItem(oldKey);
   setSaved(true);
  }catch{setSaved(false);}
  setBest(record);setImported(null);setNotice('');
  setGame(n);current.current=n;reset.current?.close();choose(0);replay(-1);if(n.pending>=0)setLive(true);
 }
 function applyCards(next:Game){
  if(current.current!==game||game===next)return;
  current.current=next;setGame(next);
  try{localStorage.setItem(ticket,persist(next));setSaved(true);}catch{setSaved(false);}
 }
 useEffect(()=>{
  if(standalone||!source)return;
  const timer=setTimeout(()=>{
   const before=current.current;
   if(!before||before.pending!==-1)return;
   const after=syncCards(before,source);
   if(before===after)return;
   current.current=after;setGame(after);
   setNotice('Обновлений в профилях — '+(after.log.length-before.log.length)+'. Прогресс тренировок сохранён.');
   try{localStorage.setItem(ticket,persist(after));setSaved(true);}catch{setSaved(false);}
  },0);
  return ()=>clearTimeout(timer);
 },[source,standalone]);
 function act(cmd:string){
  const previous=current.current;
  if(!previous||previous!==game)return;
  setNotice('');
  const stepped=step(previous,cmd);
  const n=previous.pending!==-1&&stepped.pending===-1?syncCards(stepped,source,standalone):stepped;
  if(n===previous)return;
  current.current=n;
  setGame(n);
  const position=table(n).findIndex(t=>t.id===0)+1;
  const record=n.rounds.length===weeks&&(!best||position<best);
  if(record)setBest(position);
  try{
   if(record)localStorage.setItem(bestKey,String(position));
   localStorage.setItem(ticket,persist(n));setSaved(true);
  }catch{setSaved(false);}
  if(cmd.startsWith('buy:'))setMessage(n.roster[n.roster.length-1].name+' в запасе. Осталось '+n.cash+' тыс. ₽.');
  else if(tab===4||tab===5)setMessage('');
  else if(cmd==='season'){choose(0);setNotice('Начался сезон '+n.season+'. Состав, тренер и бюджет сохранены. В академии новый выпуск.');}
  else {
   choose(0);
   replay(-1);
   if(n.pending!==-1||previous.pending!==-1&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches)setLive(true);
  }
 }
 if(!game)return <div className="presim"><div className="wrap section">
  <h2>Карьера «Разрывателей»</h2>
  <p role="status">{waiting||!loaded?'Загружаем команду…':'Для старта нужен опубликованный состав из семи или более футболистов. Проверь подключение и обнови страницу.'}</p>
  {loaded&&!waiting&&<button className="pm-link" onClick={()=>location.reload()}>Обновить страницу</button>}</div></div>;
 const s=game,w=s.rounds.length,final=w===weeks&&!s.report;
 const played=live&&s.report;
 const board=played?{...s,rounds:s.rounds.slice(0,-1)}:s;
 const rows=table(board),rank=rows.findIndex(t=>t.id===0)+1;
 const own=rows[rank-1],stats=strength(s),last=s.rounds[w-1];
 const newGame=s.coach===-1;
 const nav=[0,4,5,1,2,3];
 const clubBoost=belief(s.room,s.line);
 return <div className="presim">
  <div className="pm-hero"><div className="wrap">
   <div className="pm-cover">
    <div className="pm-kicker"><Crown/>{standalone?'ФК Разрыватели':<a href="/fans/">Фан-зона</a>} / Симулятор</div>
    <h1>Президент <em>клуба</em></h1>
    <p>{newGame?'От Кубка района до Высшей лиги Невы. Расставь семёрку, выбери тактику и реши исход ключевого эпизода на поле.':final?'Сезон '+s.season+' завершён. '+(rank===1?'Кубок у нас!':'Итоговое место — '+rank+'.'):'Сезон '+s.season+'  •  '+(live?'Идёт матч '+(s.pending>=0?w+1:w):s.report?'Итоги тура '+w:'Тур '+(w+1)+' из 14')+'  •  '+own.points+' очк.'}</p>
   </div>
   <div className="pm-cup" aria-hidden="true"><div/></div>
  </div></div>
  <div className="wrap pm-wrap">
   <div className="pm-stats">
    <div><span><Wallet/> Бюджет</span><strong>{played?s.films[w-1].before:s.cash} <small>тыс. ₽</small></strong></div>
    <div><span><Heart/> Дух команды</span><strong>{played?s.mood-last.morale:s.mood}<small>/100</small></strong><i style={{width:(played?s.mood-last.morale:s.mood)+'%'}}/></div>
    <div><span><Users/> Трибуны</span><strong>{played?s.fans-last.support:s.fans}<small>/100</small></strong><i style={{width:(played?s.fans-last.support:s.fans)+'%'}}/></div>
    <div><span><Trophy/> Место</span><strong>{board.rounds.length?rank:'–'}<small> / 8</small></strong></div>
   </div>
   <nav className="pm-tabs" aria-label="Симулятор">
    {nav.map(i=>{const [label,Icon]=tabs[i];return <button key={i} data-alert={i===5&&!!issue(s)||undefined} disabled={!game||live||i===1&&(newGame||s.report||final)} aria-pressed={i===tab} onClick={()=>choose(i)}><Icon/>{label}</button>;})}
   </nav>
   {notice&&<div className="pm-alert" role="status">{notice}<button onClick={()=>setNotice('')}>Понятно</button></div>}
   <div className={'pm-layout'+(tab===4||tab===5?' cr-wide':'')}>
    <div ref={panel} tabIndex={-1} className="pm-main">
    {!game?<p role="status">Открываем сезон…</p>:<>
     {message&&<div role="status" className={tab===1?"pm-alert pm-feedback":"pm-alert"}>{message} {tab===1&&<button onClick={()=>choose(4)}>Открыть состав →</button>}</div>}
     {tab===0&&(newGame?<Bench s={s} act={act}/>:live?<Field key={s.pending+'-'+(s.live39?.periods.length??0)} s={s} finish={finish} act={act} repeat={repeat}/>:s.report?<Report s={s} act={act} replay={minute=>{replay(minute);setLive(true);focusContent();}}/>:final?<><Final s={s} act={act}/><Archive s={s}/></>:<><div className="pm-window"><button onClick={()=>choose(4)}>Состав · {s.roster.length}</button><button onClick={()=>choose(1)}>Трансферный рынок <ArrowUpRight/></button></div><Invitation s={s} open={()=>choose(5)}/><Fixture key={w} s={s} act={act}/></>)}
     {tab===1&&<><div className="pm-window"><span>Тур {w+1}/14</span><button onClick={()=>choose(0)}>К матчу <ArrowRight/></button></div><Window s={s} act={act}/><Bench s={s} act={act}/><button className="pm-action" onClick={()=>choose(0)}>Вернуться в клуб <ArrowRight/></button></>}
     {tab===2&&<><Standings s={s}/><Calendar s={s}/><Archive s={s}/></>}
     {tab===5&&<LockerRoom s={s} act={act} back={()=>choose(0)}/>}
     {tab===4&&<Squad s={s} act={act} apply={applyCards} source={source} standalone={standalone}/>}
     {tab===3&&<section className="pm-box">
      <div className="pm-kicker">Казначейство / тыс. ₽</div><h2>Бюджет клуба</h2>
      <p>После каждого матча получишь 25 тыс. и половину показателя трибун в тысячах с округлением вниз. За победу добавится 60 тыс., за ничью — 25 тыс.</p>
      <p>Зарплата за тур · {payroll(s)} тыс. ₽. Премия лиги · {league(s).prize} тыс. ₽. При нехватке денег спонсор покроет только остаток зарплат.</p>
      <details><summary>Контракты · {s.roster.length}</summary>{s.roster.map(p=><div key={p.id} className="pm-line"><span>{p.name} · осталось игр {s.deals[p.id].left}</span><b>{s.deals[p.id].wage} тыс. ₽</b></div>)}<p>Для продления открой карточку игрока в составе.</p></details>
      <div className="pm-line"><span>На старте</span><b>{s.startCash}</b></div>
      {s.ledger.map((e,i)=><div className="pm-line" key={i}><span>{e.week} · {e.title}</span><b data-loss={e.amount<0}>{sign(e.amount)}</b></div>)}
      <div className="pm-line"><strong>Остаток</strong><strong>{s.cash}</strong></div>
     </section>}
     {tab>=2&&<button className="pm-action" onClick={()=>choose(0)}>Вернуться в клуб <ArrowRight/></button>}
    </>}
    </div>
    <aside>
     <section className="pm-box pm-side">
      <div className="pm-kicker"><ClipboardList/> Досье команды</div>
      <h3>{crest(s,0)} Разрыватели</h3>
      <div className="pm-line"><span>Лига</span><b>{league(s).title}</b></div>
      {!live&&s.roster.filter(p=>status(s.deals[p.id])).map(p=><p key={p.id} className="pm-warn">{p.name} · {status(s.deals[p.id])}</p>)}
      <div className="pm-line"><span>Тренер</span><b>{managers[s.coach]?.name??'Вакансия'}</b></div>
      <div className="pm-line"><span>Атака / защита</span><b>{stats.att+clubBoost} / {stats.def+clubBoost}</b></div>
      <div className="pm-line"><span>Очки</span><b>{own.points} из {board.rounds.length*3}</b></div>
      <button className="pm-link" disabled={live} onClick={()=>choose(4)}><Users/> Открыть состав · {s.roster.length}</button>
      <div className="pm-form">{Array.from({length:weeks},(_,i)=>{
       const r=board.rounds[i]?.results[0];
       return <span key={i} title={'Тур '+(i+1)} data-result={r?Math.sign(r.ga-r.gb):''}>{r?r.ga+'–'+r.gb:i+1}</span>;
      })}</div>
      {!!best&&!live&&<div className="pm-kicker"><Star/> Лучшее место · {best}</div>}
     </section>
     <section className="pm-box pm-help">
      <details><summary>Как играть</summary>
       <p>Оплати контракт тренера и открой «Рынок», чтобы купить игроков. Можно обойтись и базовым составом. Перед каждым туром прими одно решение и выбери тактику.</p>
       <p>Атака увеличивает шансы забить, защита мешает сопернику. Каждые девять пунктов духа дают примерно по одному пункту к обеим характеристикам. Поддержка трибун увеличивает доход за матч. Есть и доля случайности.</p>
       <p>В перерыве скажи команде пару слов и выбери схему. Нажми на футболиста на поле, чтобы заменить его или дать задание. Ещё одно окно откроется на 65–75-й минуте. При ничьей или отставании в один гол можно отправить вратаря на последний угловой.</p>
       <p>В «Раздевалке» решай споры, следи за доверием и обещаниями. Во время игры о них напомнит тренерская панель. Характеры и реплики вымышлены.</p>
       <p>Выбери адресата навесов в плане на матч или на бровке. Он поборется за верховые передачи в открытой игре. При замене адресата выбор вернётся к команде. Габариты игроков и их игровые поправки видны в составе.</p>
       <p>Скорость ×1, ×2 или ×4 меняет темп игры на поле. Время на чтение зависит от длины реплики. После удара нажми «Повтор ×0,5», чтобы пересмотреть эпизод в замедлении. Если хочешь переключать эпизоды сам, включи «Пауза после эпизода». Любой момент можно пересмотреть в хронике после матча.</p>
       <p>Очки за четырнадцать матчей определят победителя. Твои решения действуют сразу, переиграть тур нельзя. Смена тренера доступна на рынке один раз за тур. За первые два места даётся повышение, за последние два — понижение в пределах трёх лиг. Три жёлтые карточки означают пропуск следующего матча. При травме игрок пропустит от одной до трёх игр. Отсутствующих заменит тренер.</p>
      </details>
      <p>Турнир и игровые эпизоды вымышлены. Игровое развитие не меняет клубные карточки. Достижения не дают прав в клубном офисе.</p>
      <p className={saved?'':'pm-warn'}>{saved?'Автосохранение в этом браузере.':'Хранилище недоступно. Изменения могут пропасть при закрытии.'}</p>
      <button className="pm-link" disabled={live&&s.pending===-1} onClick={()=>{setImported(null);setNotice('');reset.current?.showModal();}}><RefreshCw/> Управление карьерой</button>
     </section>
    </aside>
   </div>
  </div>
  <dialog ref={reset} className="pm-dialog" aria-label="Управление карьерой">
   <button className="pm-close" aria-label="Закрыть" onClick={()=>reset.current?.close()}><X/></button>
   <h2>Карьера</h2>
   {notice&&<p role="status">{notice}</p>}
   {imported?<><p>Заменить текущую карьеру? В файле сезон {imported.season}, сыграно {imported.rounds.length} из 14 матчей. Можно сначала скачать текущую карьеру.</p>
    <button className="pm-action gold" onClick={()=>start(false,imported)}>Загрузить эту карьеру</button>
    <button className="pm-link" onClick={()=>setImported(null)}>Отмена</button></>:<>
    <p>Сезон {s.season} · Сыграно {w}/14. Для переноса на другой браузер скачай сохранение и загрузи там этот же файл.</p>
    <input type="file" hidden accept=".json,application/json" ref={file} onChange={e=>{const f=e.target.files?.[0];if(f)void readSave(f);e.target.value='';}}/>
    <button className="pm-action" onClick={()=>file.current?.click()}>Загрузить из файла</button>
   </>}
   <button className="pm-action" onClick={exportSave}>Скачать сохранение</button>
   <details>
    <summary>Начать заново</summary>
    <p>Состав и сезоны будут заменены новой карьерой. Для продолжения сезона закрой это окно.</p>
    <button className="pm-action" disabled={!source} onClick={()=>start()}>Новая карьера с сохранением рекорда</button>
    <button className="pm-action" disabled={!source} onClick={()=>start(true)}>Сбросить карьеру и рекорд</button>
   </details>
   <button className="pm-link" onClick={()=>reset.current?.close()}>Продолжить игру</button>
  </dialog>
 </div>;
}
