'use client';
import {useState} from 'react';
import {MessageCircle,ArrowRight,Handshake,Shirt,Link2,Heart,Clock3,ChevronRight} from 'lucide-react';
import {belief,bond,canPromise,canSpeak,chemistry,family,issue,label,nature,sign,trust} from './room';
import type {Game,Footballer} from './dugout';
import {Personal} from './PlayerInfo';
type Props={s:Game;act:(cmd:string)=>void};
const tint=(n:number)=>n>54?'#7ce9c7':n<46?'#ff9b8e':'#ffe195';
function Kit({p}:{p:Footballer}){
 const yellow=p.pos===0,colour=yellow?'#ffca52':'#275ace',trim=yellow?'#122d5e':'#ffe5a0';
 return <svg viewBox="0 0 104 96" className="lk-kit" aria-hidden="true">
  <path d="M48 7a4 4 0 1 1 4 4v5L21 31H83L52 16" fill="none" stroke="#adbfd4" strokeWidth="2.2"/>
  <path d="M38 20L19 26L5 48L23 57L28 50L27 90Q52 94 77 90L76 50L81 57L99 48L85 26L66 20L52 24Z" fill={colour} stroke="#060d26" strokeWidth="2"/>
  <path d="M28 49L31 67L27 90L37 90L35 43ZM76 48L65 40L70 70L66 90H77ZM10 43L21 28L36 22L31 32Z" fill="#00122b" opacity=".21"/>
  <path d="M37 20Q52 36 67 20M9 44L25 52M79 52L95 44M28 86H76" fill="none" stroke={trim} strokeWidth="3.2"/>
  <path d="M35 25L21 29M69 25L83 29M36 29L23 33M68 29L81 33" stroke={trim} strokeWidth="1.6"/>
  <text x="52" y="41" fontSize="6.3" fontWeight="900" textAnchor="middle" letterSpacing=".8" fill={trim}>РАЗРЫВАТЕЛИ</text>
  <text x="52" y="73" fontSize={p.no>99?22:32} fontWeight="950" textAnchor="middle" fill={yellow?'#0b2244':'#fff'}>{p.no}</text>
 </svg>;
}
export function Invitation({s,open}:{s:Game;open:()=>void}){
 const q=issue(s);
 if(!s.room)return null;
 const {decision,pledge}=s.room;
 const p=s.roster.find(p=>p.id===pledge);
 return <button className="lk-invite" onClick={open}>
  <MessageCircle size={23}/><span><b>{q?'Спор в раздевалке · '+q.title:p?'Обещание · '+family(p)+' должен сыграть 30 минут':decision?'Решение принято':'Раздевалка · личный разговор'}</b>
  <small>{q?family(q.a)+' и '+family(q.b)+' ждут решения. Если пропустить, связь −3.':p?s.line.includes(p.id)?'Сейчас в стартовом составе':'Сейчас в запасе. Проверь состав до игры.':decision||'Можно поддержать одного футболиста до начала игры.'}</small></span><ChevronRight size={18}/>
 </button>;
}
export function Reactions({s}:{s:Game}){
 if(!s.room?.reactions.length)return null;
 const r=s.room,top=r.reactions[0];
 return <div className="lk-results">
  <div className="pm-kicker"><MessageCircle/> После свистка</div>
  {r.outcome&&<p className="lk-pledge">{r.outcome}</p>}
  <blockquote>«{top.quote}»</blockquote>
  <b>{top.name} · Доверие {sign(top.change)}</b>
  <details><summary>Реакции игроков · {r.reactions.length}</summary>
   {r.reactions.map(a=><div className="lk-reason" key={a.id}>
    <strong>{a.name} · {a.minutes} мин</strong><b style={{color:tint(50+a.change*5)}}>{sign(a.change)}</b>
    <span>{a.why}</span>{a!==top&&<small>«{a.quote}»</small>}
   </div>)}
  </details>
 </div>;
}
export function LockerRoom({s,act,back}:Props&{back:()=>void}){
 const [selected,select]=useState(s.line[0]);
 const p=s.roster.find(q=>q.id===selected)??s.roster[0],info=nature(p);
 const r=s.room,q=issue(s);
 if(!r)return null;
 const avg=Math.round(s.line.reduce((n,id)=>n+trust(r,id),0)/7);
 const pairs=s.roster.filter(a=>a.id!==p.id).sort((a,b)=>bond(r,p.id,b.id)-bond(r,p.id,a.id));
 const games=r.bench[p.id]??0;
 return <section className="pm-box lk-room">
  <header><div><div className="pm-kicker"><Shirt/> Сезон {s.season} · Тур {Math.min(s.rounds.length+(s.report?0:1),14)}</div><h2>Раздевалка</h2></div>
   <button className="pm-link" onClick={back}>{s.report?'К отчёту':'В клуб'} <ArrowRight/></button></header>
  <div className="lk-meta"><span><Heart size={16}/> Доверие основы <b>{avg}/100</b></span><span>Атака и защита <b>{sign(belief(r,s.line))}</b></span><span>Разговор <b>{r.decision?'проведён':canSpeak(s)?'доступен':'закрыт'}</b></span></div>
  {q?<div className="lk-case">
   <div className="pm-kicker"><MessageCircle/> Спор перед игрой</div><h3>{q.title}</h3><p>{q.body}</p>
   <div className="lk-sides">
    {[q.a,q.b].map((a,i)=><div key={a.id}><Kit p={a}/><div><strong>{a.name}</strong><small>{nature(a).tag} · Доверие {trust(r,a.id)}</small><p>«{i?q.bLine:q.aLine}»</p></div></div>)}
   </div>
   <div className="lk-picks">
    {[q.a,q.b].map((a,i)=><button key={a.id} onClick={()=>act('room:'+i)}>
     <b>Поддержать · {family(a)}</b><span>Обещать 30 мин. Доверие +7, у партнёра −2. Связь −7.</span></button>)}
    <button onClick={()=>act('room:2')}><b>Потренироваться вдвоём</b><span>Связь +12. Каждому +2 к доверию и −4 к силам.</span></button>
   </div>
   <small>Если начать матч без решения, связь этой пары снизится на 3.</small>
  </div>:r.decision?<div className="lk-choice" role="status"><Handshake/><span>{r.decision}</span><button className="pm-link" onClick={back}>В клуб <ArrowRight/></button></div>:null}
  {s.report&&<Reactions s={s}/>}
  <div className="lk-hall">
   <div><h3>Выбери футболку</h3><div className="lk-lockers">
    {s.roster.map(a=><button key={a.id} aria-label={'Шкафчик · '+a.name} aria-pressed={a===p} onClick={()=>select(a.id)}>
     <Kit p={a}/><b>{family(a)}</b><small style={{color:tint(trust(r,a.id))}}><Heart size={11}/>{trust(r,a.id)}</small>
    </button>)}
   </div></div>
   <div className="lk-focus">
    <div className="pm-kicker">{s.line.includes(p.id)?'Стартовый состав':'Запас'} · № {p.no}</div>
    <h3>{p.name}</h3>
    <blockquote>«{info.quote}»</blockquote>
    <Personal key={p.id} s={s} p={p}/>
    {games>0&&<p className="lk-bench">Туров без выхода на поле · {games}</p>}
    {canSpeak(s)&&!q&&<div className="lk-chats">
     <button onClick={()=>act('chat:'+p.id+':0')}><MessageCircle size={16}/> Поддержать · +{trust(r,p.id)<50?7:3}</button>
     <button disabled={!canPromise(s,p)} onClick={()=>act('chat:'+p.id+':1')}><Clock3 size={16}/> Обещать 30 мин · +4</button>
     <small>Один разговор за тур. За выполненное обещание ещё +8, за нарушение −12. Травмированным и дисквалифицированным игрокам минуты не обещают.</small>
    </div>}
    <div className="pm-kicker"><Link2/> Связи с партнёрами</div>
    <div className="lk-pairs">{pairs.map(a=>{
     const value=bond(r,p.id,a.id);
     return <button key={a.id} onClick={()=>select(a.id)}><span>{family(a)}<small>{label(value)}</small></span>
      <i><em style={{width:value+'%',background:tint(value)}}/></i><b>{value}</b><span>{sign(chemistry(r,p.id,a.id))} п. п.</span></button>;
    })}</div>
   </div>
  </div>
  <details className="lk-guide"><summary>Журнал раздевалки · {r.notes.length}</summary>
   {!r.notes.length?<p>Здесь появятся твои решения и результаты обещаний.</p>:r.notes.map((a,j)=><div key={j}><strong>Сезон {a.season} · Тур {a.week} · {a.title}</strong><p>{a.body}</p></div>)}
  </details>
  <details className="lk-guide"><summary>Как работают доверие и связи?</summary>
   <p>Среднее доверие семёрки от 60 даёт +1 к атаке и защите, от 75 даёт +2. При 40 и ниже действует −1, при 25 и ниже −2. В матче учитывается текущая семёрка.</p>
   <p>45 минут на поле вместе дают паре +1, голевой пас добавляет +5. Связь пары меняет шанс забить после передачи в открытой игре максимум на 3 процентных пункта. Последний угловой рассчитывается отдельно.</p>
   <p>Указаны номинальные изменения. Шкалы ограничены от 0 до 100. В новый сезон переходят доверие и связи. После продажи и повторной покупки игрок начинает с 50.</p>
  </details>
  <small className="lk-fiction">Характеры, реплики и споры придуманы для симулятора.</small>
 </section>;
}
