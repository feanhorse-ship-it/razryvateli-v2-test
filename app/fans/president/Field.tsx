'use client';
import {useMemo,useState,useEffect} from 'react';
import {ArrowRight,FastForward,Pause,Play,Radio,RotateCcw} from 'lucide-react';
import {labels,league,preview,at,last,type Game} from './dugout';
import {showNames,sign} from './room';
import {duelLabel} from './build';
import {moveNames} from './highlights';
import {Panel,Review} from './TouchlinePanel';
import type {Scene,Kind} from './moments';
import {MatchPitch} from './MatchPitch';
import {goal,duration,sat} from './play';

const tags:Record<Kind,string>={
 reverse:'Удар в обратную сторону!',goal:'Гол!',against:'Гол соперника',empty:'Пустые ворота',dribble:'Сольный проход',wide:'Мимо',post:'Штанга',
 save:'Сейв',block:'Перехват',catch:'Вратарь на месте',pass:'Передача',card:'Жёлтая карточка',knock:'Повреждение'
};
const caption=(e:Scene)=>e.move&&['parry','bar','line','clear','punch'].includes(e.move)?moveNames[e.move]:e.away&&e.kind==='wide'?'Соперник бьёт мимо':e.dodge?'Лопатин увернулся · гол соперника':e.trait?e.trait+' · '+tags[e.kind]:e.openNet&&e.kind==='goal'?'Гол в пустые ворота':tags[e.kind];
const entrance:Scene={kind:'pass',minute:0,slot:6,entry:true,text:'',intro:'Команды выходят на поле. Только район — только победа!'};
const prefKey='raz.match.37';
function preferences(){
 try{
  const p=JSON.parse(localStorage.getItem(prefKey)??'{}');
  return {manual:p.manual===true,speed:[1,2,4].includes(p.speed)?Number(p.speed):1};
 }catch{return {manual:false,speed:1};}
}
export function Tape({clips,replay}:{clips:Scene[];replay?:(minute:number)=>void}){
 return <div className="mc-tape">{clips.map(e=><div key={e.minute} data-event={e.kind}>{replay?<button className="mc-jump" onClick={()=>replay(e.minute)} aria-label={'Повтор с '+e.minute+'-й минуты'}>{e.minute}′ <Play size={12} fill="currentColor"/></button>:<b>{e.minute}′</b>}<span><strong>{caption(e)}{e.party!==undefined?' · '+showNames[e.party]:''}</strong> {e.text}</span></div>)}</div>;
}
type Props={s:Game;finish:()=>void;act:(cmd:string)=>void;repeat:number};
export function Field({s,act,finish,repeat}:Props){
 const pending=s.pending!==-1,w=s.rounds.length-(pending?0:1);
 const flow=s.live39,film=s.films[w];
 const draft=useMemo(()=>pending&&!flow?preview(s):null,[s,pending,flow]);
 const data=flow??film?.detail;
 const events=flow?.clips??draft?.scenes??film.clips;
 const start=flow?last(flow).start:film?.detail?(film.detail.rush===undefined?film.minute:90):draft?1:film.minute;
 const stage=flow?.periods.length;
 const stop=flow?(stage===1?45:stage===2?flow.key:90):draft?.minute??90;
 const part=events.filter(e=>repeat>=0||(draft?e.minute<draft.minute:e.minute>=start));
 if(flow&&stage===1)part.unshift({...entrance,sky:flow.sky});
 const [prefs,change]=useState(preferences);
 const {manual,speed}=prefs;
 function update(next:typeof prefs){
  change(next);
  try{localStorage.setItem(prefKey,JSON.stringify(next));}catch{}
 }
 const [reduced]=useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches);
 // RAF and a manual/automatic advance can be batched in the same render.
 // Keep elapsed time attached to its own clip so a late frame can never skip the next play.
 const [{i,elapsed},clock]=useState(()=>({i:reduced&&pending?part.length:Math.max(0,part.findIndex(e=>e.minute>=repeat)),elapsed:0}));
 const [paused,pause]=useState(false);
 const [slowAt,setSlowAt]=useState(-1);
 const slow=slowAt===i,rate=slow?.5:speed;
 const done=i>=part.length;
 const e=part[Math.min(i,part.length-1)];
 const {action,reading}=duration(e);
 const pct=reduced||done?1:sat(elapsed/action);
 const show=pct===1,ask=done&&pending;
 const cast=data?at(data,e.minute).cast:draft?.cast??film.cast;
 const hold=manual&&show&&!e.entry;
 const after=reduced||done?1:sat((elapsed-action)/620);
 const party=e.party!==undefined&&!reduced&&show&&!done?sat((elapsed-action-190)/Math.max(840,Math.min(1860,reading-220))):0;
 const frozen=hold&&after===1&&(reduced||done||e.party===undefined||party===1);
 const left=show?sat((action+reading-Math.max(action,elapsed))/reading):1;
 function next(){
  pause(false);clock({i:Math.min(i+1,part.length),elapsed:0});
 }
 useEffect(()=>{
  if(done||paused||frozen)return;
  let prior=performance.now(),id=0;
  const tick=(now:number)=>{
   const delta=Math.max(0,Math.min(now-prior,180));prior=now;
   if(!document.hidden)clock(frame=>{
    if(frame.i!==i)return frame;
    const t=frame.elapsed;
    return {i,elapsed:show?Math.max(t,action)+delta:Math.min(action,t+delta*rate)};
   });
   id=requestAnimationFrame(tick);
  };
  const sync=()=>{prior=performance.now();};
  document.addEventListener('visibilitychange',sync);
  id=requestAnimationFrame(tick);
  return ()=>{cancelAnimationFrame(id);document.removeEventListener('visibilitychange',sync);};
 },[rate,paused,done,frozen,show,action,i]);
 useEffect(()=>{
  if(done){
   if(pending)return;
   const handle=setTimeout(finish,350);return ()=>clearTimeout(handle);
  }
  if(hold||paused||elapsed<action+reading)return;
  const handle=setTimeout(()=>clock(frame=>frame.i===i?{i:i+1,elapsed:0}:frame),0);
  return ()=>clearTimeout(handle);
 },[done,pending,finish,hold,paused,elapsed,action,reading,i]);
 const prev=repeat>0&&part[i]?.minute===repeat?repeat-1:part[i-1]?.minute??(repeat>=0?0:start-1);
 const minute=ask?stop:slow?e.minute:done||e.minute===90?90:Math.floor(prev+(e.minute-prev)*pct);
 const seen=events.filter(a=>a.minute<=minute&&(ask||slow||show||a.minute<e.minute));
 const goals=seen.filter(goal),ours=goals.filter(a=>a.kind==='goal').length;
 const opponent=flow?.other??draft?.other??s.rounds[w].results[0].b;
 const title=e.entry?'Старт матча':show?caption(e):e.dodge?'Илья Лопатин':e.slot<0?'Атака соперника':cast[e.slot].name;
 function jump(){
  if(pending)clock({i:part.length,elapsed:0});else finish();
 }
 return <section className="pm-box mc-stadium">
  <div className="mc-top"><span className="pm-kicker"><Radio/> {slow?'Повтор ×0,5':repeat>=0?'Повтор':'Матч'} · Тур {w+1}</span><b>{minute}′ <span>/ 90′</span></b></div>
  <div className="mc-score"><strong>Разрыватели</strong><b>{ours}–{goals.length-ours}</b><strong>{league(s).teams[opponent]}</strong></div>
  {!ask&&<MatchPitch e={e} t={pct} cast={cast} after={after} party={party} reduced={reduced}/>}
  <div className="mc-track"><div style={{width:minute/90*100+'%'}}/>{seen.filter(goal).map(a=><i key={a.minute} style={{left:a.minute/90*100+'%'}}/>)}</div>
  {ask&&flow?<Panel s={s} act={act}/>:ask&&draft?<div className="mc-question">
   <div className="pm-kicker">Решение тренера · {minute}′</div><h2>{draft.label}</h2>
   <p>{draft.body}</p>
   <div className="mc-routes">{draft.routes.map((r,j)=>{
    const p=cast[r.slot];
    return <button key={j} onClick={()=>act('resolve:'+j)}>
     <strong>{r.label} <ArrowRight size={17}/></strong>
     <span>№{p.no} · {p.name}</span><span>{labels[r.skill]} · {s.roster.find(a=>a.id===p.id)!.skills[r.skill]}</span>
     <b>Забить {r.odds}%</b> · пропустить {r.risk}%
    </button>;
   })}</div><p>Шансы относятся к этому эпизоду. Выбери вариант, чтобы продолжить.</p>
  </div>:<>
   <div className="mc-comment" data-kind={show?e.kind:''} data-dodge={show&&e.dodge||undefined} aria-live="polite">
    <strong>{show?e.minute+'′ · ':''}{title}</strong>{show&&e.contest&&<span className="edge311">{duelLabel(e)}</span>}{show&&!!e.pair&&<span className="edge311">Связь {sign(e.pair)} п. п.</span>}
    <p>{show&&!e.entry?e.text:e.intro??'Передача на ход. Кто будет первым на мяче?'}</p>
   </div>
   <div className="mc-controls">
    <button disabled={done||hold} onClick={()=>pause(!paused)} aria-label={paused?'Продолжить':'Пауза'}>{paused?<Play/>:<Pause/>}</button>
    <button aria-label="Скорость" onClick={()=>slow?setSlowAt(-1):update({...prefs,speed:speed===4?1:speed*2})}>×{slow?'0,5':speed}</button>
    <button aria-label="Следующий эпизод" disabled={done} onClick={next}><FastForward/>{hold?"Далее":""}</button>
    <button onClick={jump}>{pending?(stage===1?'К перерыву':stage===3?'К угловому':'К решению'):'К результату'} <ArrowRight/></button>
   </div>
   <div className="rv-reader">
    <button aria-pressed={manual} onClick={()=>update({...prefs,manual:!manual})}><i/>Пауза после эпизода</button>
    {!reduced&&!done&&!e.entry&&show&&<button className="rv-slow" onClick={()=>{setSlowAt(i);clock({i,elapsed:0});pause(false);}}><RotateCcw size={16}/>Повтор ×0,5</button>}
    <span>{hold?'Нажми «Далее», когда дочитаешь':paused?'На паузе':manual?'Переключаешь сам':show?<span className="rv-count">Чтение <b><em style={{transform:'scaleX('+left+')'}}/></b></span>:'Синие атакуют вправо →'}</span>
   </div>
  </>}
  {seen.length>0&&<details><summary>Хроника матча · {seen.length}</summary><Tape clips={seen}/></details>}
 </section>;
}
export function Recap({s,replay}:{s:Game;replay:(minute:number)=>void}){
 const d=s.films[s.rounds.length-1];
 if(!d)return <p>Счёт перенесён из прежней карьеры. Новые эпизоды появятся со следующего матча.</p>;
 return <>
  {d.detail&&<Review flow={d.detail} opponent={league(s).teams[s.rounds[s.rounds.length-1].results[0].b]}/>}
  <div className="mc-report"><div className="pm-kicker">Решение на {d.minute}-й минуте</div>
   <h3>{d.decision}</h3><p>{d.clips.find(e=>e.minute===d.minute)?.text}</p>
   <button className="pm-link" onClick={()=>replay(0)}><RotateCcw/> Посмотреть повтор</button>
  </div>
  <details className="mc-full" open><summary>Хроника матча · {d.clips.length}</summary><p>Нажми на минуту, чтобы посмотреть эпизод.</p><Tape clips={d.clips} replay={replay}/></details>
  {league(s).prize>0&&<div className="pm-line"><span>Премия дивизиона</span><b>+{league(s).prize} тыс. ₽</b></div>}
  {d.grant>0&&<div className="pm-line"><span>Помощь на зарплаты</span><b>+{d.grant} тыс. ₽</b></div>}
  <div className="pm-line"><span>Зарплаты команды</span><b>−{d.salary} тыс. ₽</b></div>
  {d.renewed.length>0&&<p>Автопродление на 14 игр с пересмотром ставки · {d.renewed.join(', ')}.</p>}
 </>;
}
