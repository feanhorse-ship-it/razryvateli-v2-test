'use client';
import {useState} from 'react';
import {ArrowLeftRight,ArrowRight,Star,Undo2,ChevronRight} from 'lucide-react';
import {command,minutes,cornerOdds,oldCorner,forces,formations,last,league,lineupOptions,orders,ovr,planFor,player,replace,roles,routes,speeches,stamina,tactics,trait,used,weather,type Flow,type Game} from './dugout';
import {Character} from './PlayerInfo';
import {CrossTarget} from './BuildPanel';
import {delta} from './build';
import {metrics} from './analysis39';
import {identity} from './alignment';
const family=(n:string)=>n.split(' ').slice(1).join(' ')||n;
export function Figures({flow:f,end,opponent}:{flow:Flow;end:number;opponent:string}){
 const q=metrics(f,end),peak=Math.max(60,...q.waves.flat());
 const stats:[string,number,number,string][]=[
  ['Владение',q.share,100-q.share,'%'],['Удары',q.shots[0],q.shots[1],''],['В створ',q.target[0],q.target[1],''],['xG',q.xg[0],q.xg[1],'']
 ];
 const val=(n:number,k:string,u:string)=>k==='xG'?(n/100).toFixed(2).replace('.',','):n+u;
 return <div className="db39-numbers">
  <div className="db39-sides"><strong>Разрыватели</strong><strong>{opponent}</strong></div>
  {stats.map(([k,a,b,u])=><div key={k} className="db39-metric">
   <b>{val(a,k,u)}</b><span>{k}</span><b>{val(b,k,u)}</b>
   <div>{a+b>0&&<><i style={{width:a/(a+b)*100+'%'}}/><i style={{width:b/(a+b)*100+'%'}}/></>}</div>
  </div>)}
  <h4>Опасность атак</h4>
  <div className="db39-waves">{q.waves.map(([a,b],i)=>
   <div key={i} aria-label={i*10+1+'–'+(i+1)*10+' мин · xG '+(a/100)+' и '+(b/100)}>
    <i style={{height:a/peak*40}}/><i style={{height:b/peak*40}}/><span>{(i+1)*10}′</span>
   </div>)}</div>
  <p>Столбцы показывают сумму xG за 10 минут. Сверху наши удары, снизу — соперника. xG и владение рассчитаны симулятором.</p>
 </div>;
}
export function Review({flow:f,opponent}:{flow:Flow;opponent:string}){
 const q=metrics(f),best=q.rows[0];
 return <section className="db39-review">
  <div className="db39-mvp"><Star size={28} fill="currentColor"/><div><small>Игрок матча · Разрыватели</small><strong>{best.name}</strong></div><b>{best.rate.toFixed(1)}</b></div>
  <Figures flow={f} end={90} opponent={opponent}/>
  <div className="db39-grades">
   <div><span>Игрок</span><span>Мин</span><span>Г</span><span>П</span><span>Баллы</span></div>
   {q.rows.map(p=><div key={p.id}><span>{family(p.name)}</span><span>{p.minutes}</span><span>{p.goals}</span><span>{p.assists}</span><strong>{p.rate.toFixed(1)}</strong></div>)}
  </div>
  <p>Г — голы, П — голевые передачи. В оценку от 1 до 10 входят результат, сейвы, блоки, карточки и реализация моментов.</p>
  <details><summary>Решения и замены · {used(f,last(f).line)} из 3</summary>
   {f.periods.map((h,j)=>{
    const old=f.periods[j-1];
    return <div key={j} className="db39-log"><b>{h.start}′ · {formations[h.shape]} · {tactics[h.plan].name}</b>
     {h.target&&<p>Адресат навесов · {h.cast.find(a=>a.id===h.target)?.name}</p>}
     {j===1&&<p>Речь в перерыве · {speeches[h.talk]}</p>}
     {old&&old.cast.some(q=>!h.line.includes(q.id))&&<p>Ушли с поля — {old.cast.filter(q=>!h.line.includes(q.id)).map(p=>family(p.name)).join(', ')}. Вышли — {h.cast.filter(q=>!old.line.includes(q.id)).map(p=>family(p.name)).join(', ')}.</p>}
     {h.cast.map((q,i)=>h.orders[i]!==0?<p key={q.id}>{family(q.name)} · {orders[h.orders[i]]}</p>:null)}
    </div>;
   })}
   {f.rush!==undefined&&<p>90′ · {f.rush?'Вратарь пошёл на угловой':'Вратарь остался дома'}</p>}
  </details>
 </section>;
}
const layout=[
 [[50,84],[18,59],[50,63],[82,59],[22,29],[78,29],[50,13]],
 [[50,84],[29,61],[71,61],[50,40],[18,30],[82,30],[50,13]],
 [[50,84],[27,61],[73,61],[75,37],[25,37],[68,13],[32,13]]
];
const talkTips=['+2 к атаке и +1 к защите до свистка','+6 к атаке, −4 к защите до свистка','−2 к атаке, +6 к защите до свистка'];
const instructions=['Следует общему плану','Чаще завершает атаки. Усиливает атаку, ослабляет защиту.','Чаще отдаёт последний пас. Добавляет контроля мяча.','Остаётся глубже. Помогает защите за счёт атаки.'];
function Tabs({items,on,value,label}:{items:string[];on:(n:number)=>void;value:number;label:string}){
 return <div className="db39-switch" role="group" aria-label={label}>{items.map((text,i)=>
  <button key={text} aria-pressed={value===i} onClick={()=>on(i)}>{text}</button>)}</div>;
}
export function Panel({s,act}:{s:Game;act:(cmd:string)=>void}){
 const f=s.live39!,half=f.periods.length===1,corner=f.periods.length===3;
 const [p,set]=useState(()=>planFor(f));
 const [i,select]=useState(6);
 const q=player(s,p.line[i]),side=league(s).teams[f.other],options=lineupOptions(s,p,i);
 const strength=forces(s,p),route=half||corner?null:routes(s,p);
 const ability=trait(q)?.[0]??(identity(q)==='платон цветков'?'Барбос':identity(q)==='илья лопатин'?'Я думал, мимо!':'');
 const pledge=s.room?.pledge;
 const visible=corner?89:half?45:f.key-1;
 return <div className="mc-question db39-panel">
  <div className="pm-kicker">{half?'Раздевалка':corner?'Последняя подача':'Тренерская бровка'} · {weather[f.sky]}</div>
  <h2>{half?'Перерыв':corner?'Вратаря вперёд?':route?.label}</h2>
  <p>{half?'Выбери слова для команды и проверь состав. Второе окно для замен откроется на '+f.key+'-й минуте.':corner?'Угловой на 90-й минуте. Если потеряем мяч, вратарь может не успеть назад.':route?.body}</p>
  {!!pledge&&<div className="lk-match">Обещание · {player(s,pledge).name} · {minutes(f,visible)[pledge]??0} из 30 мин{(minutes(f,visible)[pledge]??0)>=30?' ✓':p.line.includes(pledge)?' · На поле':' · Вне поля'}</div>}
  <details><summary>Статистика к {visible}-й минуте</summary><Figures flow={f} end={visible} opponent={side}/></details>
  {corner?<div className="mc-routes">{[false,true].map((up,j)=>{
   const {odds,risk,keeper}=s.rules310?cornerOdds(up):oldCorner(up);
   return <button key={j} onClick={()=>act('corner:'+j)}><strong>{up?'Отправить вперёд':'Оставить в воротах'} <ArrowRight size={18}/></strong>
    <span>{s.rules310?(up?last(f).cast[0].name+' может забить сам или сделать скидку.':'Вратарь страхует от контратаки. Подача на полевых игроков.'):'На ударе · '+last(f).cast[up?0:6].name}</span>
    <b>Гол команды {odds}%</b> · пропустить {risk}%
    {s.rules310&&up&&<span className="tv310-split">Из 100 выходов в среднем {keeper} гол вратаря и {odds-keeper} голов полевых.</span>}</button>;
  })}</div>:<>
   {half&&<><h4>Речь тренера</h4><Tabs label="Речь тренера" items={speeches} value={p.talk} on={talk=>set({...p,talk})}/><p>{talkTips[p.talk]}</p></>}
   <div className="db39-split">
    <div><h4>Тактика</h4><Tabs label="Тактика" items={tactics.map(t=>t.name)} value={p.plan} on={plan=>set({...p,plan})}/></div>
    <div><h4>Схема</h4><Tabs label="Схема" items={formations} value={p.shape} on={shape=>set({...p,shape})}/></div>
   </div>
   <div className="db39-facts"><span>Атака <b>{strength.att}</b></span><span>Защита <b>{strength.def}</b></span><span>Замены <b>{used(f,p.line)}/3</b></span></div>
   <div className="db39-editor">
    <div className="db39-field"><i/><em/>
     {layout[p.shape].map(([x,y],j)=>{
      const a=player(s,p.line[j]);
      return <button key={j} aria-label={roles[p.shape][j]+' '+a.name} aria-pressed={i===j} onClick={()=>select(j)} style={{left:x+'%',top:y+'%'}} data-new={!last(f).line.includes(a.id)}>
       <b>{a.no}</b><span>{family(a.name)}</span>
      </button>;
     })}
    </div>
    <div className="db39-slot">
     <header className="slot313">
      <b>{roles[p.shape][i]}</b>
      <div><strong>{q.name}</strong><div>{ovr(q.skills)} OVR <span>{stamina(s,q.id,visible)}% сил</span></div></div>
     </header>
     {ability&&<div className="trait313">★ {ability}</div>}
     <Character s={s} p={q} slot={i}/>
     <label><span className="swap313"><ArrowLeftRight size={15}/>Замена или обмен местами</span>
      <select value={q.id} onChange={e=>set(replace(p,i,Number(e.target.value)))}>
       {options.map(a=><option key={a.id} value={a.id}>{q===a?'Сейчас':p.line.includes(a.id)?roles[p.shape][p.line.indexOf(a.id)]:'Запас'} · {family(a.name)} · {ovr(a.skills)} · {stamina(s,a.id,visible)}%</option>)}
      </select>
     </label>
     <label>Личное задание
      <select value={p.orders[i]} onChange={e=>set({...p,orders:p.orders.map((n,j)=>i===j?Number(e.target.value):n)})}>
       {orders.map((t,j)=>j===1&&i===0?null:<option key={j} value={j}>{t}</option>)}
      </select>
     </label>
     <p>{instructions[p.orders[i]]}</p>
    </div>
   </div>
   {s.rules311&&<CrossTarget s={s} line={p.line} value={p.target??0} choose={id=>set({...p,target:id||undefined})}/>}
   <div className="db39-foot"><p>Выбери игрока на поле. Ушедший с поля не вернётся в этом матче.</p>
    <button onClick={()=>set(planFor(f))}><Undo2 size={14}/> Сбросить</button></div>
   {half?<button className="pm-action gold" onClick={()=>act(command(p,0))}>Начать второй тайм <ChevronRight size={17}/></button>:
    route&&<><h4>Как разыграем момент?</h4>
    <div className="mc-routes">{route.options.map((r,j)=>
     <button key={j} onClick={()=>act(command(p,j))}>
      <strong>{r.label} <ArrowRight size={16}/></strong>
      <span>{player(s,p.line[r.slot]).name}{r.contest?' · Верх '+delta(r.edge)+' п. п.':''}</span><b>Забить {r.odds}%</b> · пропустить {r.risk}%
     </button>)}</div></>}
  </>}
 </div>;
}
