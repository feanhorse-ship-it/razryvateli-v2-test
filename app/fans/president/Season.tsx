import {BadgeCheck,ShieldPlus,Trophy} from 'lucide-react';
import {fixture,home,labels,market,ovr,player,short,stories,summary,league,leagues,baseWage,weeks,type Game} from './campaign';

export function Calendar({s}:{s:Game}){
 const n=s.rounds.length;
 return <section className="pm-box cr-calendar">
  <div className="pm-kicker">Сезон {s.season} / Календарь</div><h2>Два круга</h2>
  {[0,7].map(start=><div className="cr-half" key={start}>
   <h3>{start?'Второй':'Первый'} круг</h3>
   {Array.from({length:7},(_,i)=>{
    const w=i+start,r=s.rounds[w],m=r?.results[0];
    return <div key={w} className="cr-match" data-current={w===n}>
     <span>{w+1}</span><strong>{league(s).teams[fixture(s,w)[0][1]]}</strong><span>{home(w)?'Дома':'Выезд'}</span>
     <b>{m?m.ga+'–'+m.gb:w===n?'Далее':'—'}</b>
    </div>;
   })}
  </div>)}
  {n>0&&<details><summary>Решения по турам</summary>{s.rounds.map((r,i)=>{
   const event=stories[r.story];
   return <p key={i}>{i+1}. {event.title} — {event.options[r.decision].label}</p>;
  })}</details>}
 </section>;
}
export function Archive({s}:{s:Game}){
 const finished=s.rounds.length===weeks;
 const list=finished?[...s.history,summary(s)]:s.history;
 return <section className="pm-box cr-log">
  <div className="pm-kicker"><Trophy/> Карьера · {list.filter(a=>a.place===1).length} кубков</div><h2>История сезонов</h2>
  {!list.length?<p>После четырнадцатого тура здесь появятся итоги первого сезона.</p>:list.slice().reverse().map(h=><details key={h.season}>
   <summary>Сезон {h.season} · {leagues[s.past[h.season-1]??s.division].title} · {h.place}-е место · {h.points} очк.</summary>
   <p>Победитель — {h.champion}. Победы «Разрывателей» — {h.wins}, мячи — {h.gf}–{h.ga}.</p>
   <p>Тренер — {h.coach}. Бомбардир — {h.scorer}. Бюджет на финише — {h.cash} тыс. ₽.</p>
  </details>)}
 </section>;
}
export function Growth({s}:{s:Game}){
 const r=s.rounds[s.rounds.length-1];
 if(!r.line.length)return <p>Матч перенесён из версии 3.4 без индивидуальной статистики.</p>;
 return <div className="cr-growth"><h3><BadgeCheck size={19}/> После тренировки</h3>
 {r.growth.length?r.growth.map(g=>{
  const p=player(s,g.id);
  return <div className="pm-line" key={g.id}><span>{p.name}</span><b>{labels[g.skill]} · {g.before} → {g.after}</b></div>;
 }):<p>Опыт начислен. До следующего улучшения можно следить за прогрессом во вкладке «Состав».</p>}</div>;
}
export function Window({s,act}:{s:Game;act:(cmd:string)=>void}){
 const offers=market(s);
 return <section className="pm-box">
  <div className="pm-kicker"><ShieldPlus/> Сезон {s.season} / {s.cash} тыс. ₽</div>
  <h2>Трансферы · {s.signed}/4</h2>
  <p>Можно подписать четырёх игроков за сезон. Новичок попадёт в запас. Чтобы он вышел на поле, открой «Состав». Со второго сезона на рынок выходят и выпускники академии.</p>
  <div className="pm-players">{offers.map(({id,name,pl,cost,tag})=>
   <article key={id}>
    <div><span className="pm-position">{short[pl.pos]} · {ovr(pl.skills)}</span><h3>{name}</h3></div>
    <p>{tag}</p><p>Контракт на 14 игр · {baseWage(pl)} тыс. ₽ за тур</p>
    <div className="cr-mini">{pl.skills.map((n,i)=><span key={i}>{labels[i]} <b>{n}</b></span>)}</div>
    <button className="pm-action" disabled={s.signed>=4||s.cash<cost} onClick={()=>act('buy:'+id)}>
     {s.signed>=4?'Лимит трансферов':s.cash<cost?cost+' тыс. · Не хватает':'Купить · '+cost+' тыс.'}</button>
   </article>)}</div>
  {!offers.length&&<p>Все доступные игроки в команде. Новые предложения появятся в следующем сезоне.</p>}
 </section>;
}
