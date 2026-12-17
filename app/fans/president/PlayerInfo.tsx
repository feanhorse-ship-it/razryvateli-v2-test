import {useEffect,useState} from 'react';
import {Play,RotateCcw,ChevronUp} from 'lucide-react';
import type {Game,Footballer} from './campaign';
import {nature,trust,showNames} from './room';
import {orders,speeches} from './dugout';
import {influence,measures,delta} from './build';
import {GoalShow} from './GoalShow';
type Props={s:Game;p:Footballer};
export function Character({s,p,slot}:{s:Game;p:Footballer;slot?:number}){
 const n=nature(p),value=s.room?trust(s.room,p.id):50;
 const keeper=slot===0;
 const fav=p.pos===0&&n.order===1?3:n.order;
 return <section className="info313">
  {s.room&&<><header><b>{n.tag}</b><span>Доверие <b>{value}</b>/100</span></header>
   <div className="line313" aria-hidden="true"><i style={{width:value+'%',background:value<46?'#ff9988':value>=55?'#72e8ca':'#ffcf65'}}/></div></>}
  <dl>
   {s.room&&<><div><dt>Речь тренера</dt><dd>{speeches[n.talk]}</dd></div>
    <div><dt>Любимое задание</dt><dd>{orders[fav]}</dd></div></>}
   {slot!==undefined&&s.rules311&&<>
    <div><dt>Рост и вес</dt><dd>{p.height||p.weight?measures(p):'Нет данных'}</dd></div>
    <div><dt>{keeper?'Досягаемость':'Игра верхом'}</dt>
     <dd>{delta(keeper?influence(p).reach:influence(p).air)} п. п.</dd></div>
   </>}
  </dl>
 </section>;
}
function Sample({p}:{p:Footballer}){
 const [t,set]=useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches?1:0);
 const k=nature(p).celebrate;
 useEffect(()=>{
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  let handle=0,start=0;
  function tick(now:number){
   if(!start)start=now;
   const time=Math.min(1,(now-start)/2250);set(time);
   if(time<1)handle=requestAnimationFrame(tick);
  }
  handle=requestAnimationFrame(tick);return ()=>cancelAnimationFrame(handle);
 },[]);
 return <svg viewBox="0 0 700 418" role="img" aria-label={p.name+' · '+showNames[k]}>
  <GoalShow p={p} keeper={p.pos===0} t={t} kind={k} minute={0}/>
 </svg>;
}
export function Personal({s,p}:Props){
 const [view,show]=useState(0);
 return <div className="lk-profile">
  <Character s={s} p={p}/>
  <button type="button" className="preview313" aria-expanded={!!view} onClick={()=>show(view?0:1)}>
   {view?<ChevronUp size={16}/>:<Play size={16}/>}<span>{view?'Скрыть':'Празднование'} · {showNames[nature(p).celebrate]}</span>
  </button>
  {!!view&&<section className="sample313">
   <Sample key={p.id+'-'+view} p={p}/>
   <button type="button" onClick={()=>show(view+1)}><RotateCcw size={14}/> Повторить</button>
  </section>}
 </div>;
}
