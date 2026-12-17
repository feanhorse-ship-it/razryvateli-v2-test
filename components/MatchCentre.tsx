import Link from 'next/link';
import {upcoming} from '@/data/site';
import type {Match} from '@/data/matches';
const symbols:Record<string,string>={'Гол Разрывателей':'ГОЛ','Гол соперника':'ГОЛ','Жёлтая карточка':'ЖК','Красная карточка':'КК','Замена':'↔','Начало':'▶','Перерыв':'Ⅱ','Конец':'■','Комментарий':'•'};
export default function MatchCentre({match}:{match:Match}){
 const lineup=match.lineup??[],bench=match.bench??[],events=match.events??[];
 const live=match.live&&!match.played&&!match.archived;
 return <div className="mc31">
  {!match.archived&&!match.played&&!live&&upcoming(match.date,match.time)&&<Link className="btn" href={`/fans/league/#match-${match.id}`}>Сделать прогноз на матч →</Link>}
  {live&&<div className="mc31-live" role="status"><span className="mc31-dot"/> <strong>Текстовая трансляция</strong><span>Обновление данных примерно раз в минуту при открытой странице.</span></div>}
  <div className="mc31-grid">
   <section className="mc31-panel"><div className="eyebrow">ПРОТОКОЛ / СОСТАВ</div><h2>Стартовый состав</h2>{lineup.length?<ol className="mc31-list">{lineup.map((name,i)=><li key={i}>{name}</li>)}</ol>:<p className="muted">Стартовый состав пока не опубликован.</p>}<h3>Запасные</h3>{bench.length?<ul className="mc31-list">{bench.map((name,i)=><li key={i}>{name}</li>)}</ul>:<p className="muted">Список запасных пока не опубликован.</p>}</section>
   <section className="mc31-panel"><div className="eyebrow">ХРОНОЛОГИЯ / СОБЫТИЯ</div><h2>Лента матча</h2>{events.length?<ol className="mc31-events">{[...events].reverse().map((line,i)=>{const [minute,type,...parts]=line.split(' | ');return <li key={i}><span className="mc31-minute">{minute}′</span><div><span className={'mc31-tag '+(type==='Гол Разрывателей'?'mc31-goal':'')}>{symbols[type]||'•'}</span><strong>{type}</strong><p>{parts.join(' | ')}</p></div></li>;})}</ol>:<p className="muted">События матча пока не внесены.</p>}<p className="mc31-note">Ленту ведёт редакция. Протокол может быть неполным; итоговый счёт и индивидуальная статистика вносятся отдельно.</p></section>
  </div>
  {match.report&&<section className="mc31-panel mc31-report"><div className="eyebrow">ПОСЛЕМАТЧЕВЫЙ МАТЕРИАЛ</div><h2>Отчёт о матче</h2>{match.report.split(/\r?\n/).filter(Boolean).map((p,i)=><p key={i}>{p}</p>)}</section>}
 </div>;
}
