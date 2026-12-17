import {ClubBadge} from './ClubBadge';
import Link from 'next/link';
import Image from 'next/image';
import {useState} from 'react';
import {Check,Minus,Plus,Shield,Clock3,ArrowUpRight,CalendarDays,Medal,Trophy,Target,Ticket,Crown,Star,Flag,LockKeyhole} from 'lucide-react';
import {entryHref} from '@/data/content';
import {summarize,ticket,type Board,type Fixture,type Task} from './model';

function Counter({label,value,update}:{label:string;value:string;update:(x:string)=>void}){
  return <div className="lg-counter">
    <button type="button" aria-label={'Уменьшить счёт команды '+label} disabled={!Number(value)} onClick={()=>update(String(Number(value)-1))}><Minus size={17}/></button>
    <input aria-label={'Голы команды '+label} inputMode="numeric" pattern="[0-9]{1,2}" required value={value}
      onFocus={e=>e.target.select()} onBlur={()=>{if(value!=='') update(String(Number(value)));}}
      onChange={e=>{if(/^\d{0,2}$/.test(e.target.value))update(e.target.value);}}/>
    <button type="button" aria-label={'Увеличить счёт команды '+label} disabled={Number(value)>=99} onClick={()=>update(String(Number(value)+1))}><Plus size={17}/></button>
  </div>;
}

type MatchProps={match:Fixture;board:Board;busy:boolean;run:Task;register:()=>void};
export function Prediction({match:m,board,busy,run,register}:MatchProps){
  const [club,setClub]=useState(String(m.pick?.club??0));
  const [rival,setRival]=useState(String(m.pick?.rival??0));
  const same=m.pick&&club===String(m.pick.club)&&rival===String(m.pick.rival);
  return <form id={'match-'+m.id} className="lg-fixture" onSubmit={e=>{
    e.preventDefault();
    if(!board.me){register();return;}
    void run('pick',{matchId:m.id,revision:board.revision,club:Number(club),rival:Number(rival),version:m.pick?.version??0});
  }}>
    <div className="lg-fixtop"><span><CalendarDays size={16}/>{m.date} · {m.time} МСК</span><Link href={entryHref('matches',m.slug)}>Матч-центр <ArrowUpRight size={15}/></Link></div>
    <fieldset disabled={busy}>
      <legend className="lg-sr">Прогноз на матч с командой {m.opponent}</legend>
      <div className="lg-duel">
        <div className="lg-team"><Image src="/images/crest.webp" alt="" width={76} height={76} unoptimized/><b>Разрыватели</b>
          <Counter label="Разрыватели" value={club} update={setClub}/></div>
        <span aria-hidden="true">:</span>
        <div className="lg-team"><div className="lg-shield"><Shield size={62} strokeWidth={1.2}/><span>{m.opponent.trim()[0]?.toUpperCase()}</span></div><b>{m.opponent}</b>
          <Counter label={m.opponent} value={rival} update={setRival}/></div>
      </div>
      <p className="lg-ground">{m.home?'Дома':'В гостях'} · {m.stadium}</p>
      <div className="lg-save"><span>{m.pick?<><Check size={17}/> Сохранено {m.pick.club}:{m.pick.rival}</>:<><Clock3 size={16}/> До стартового свистка</>}</span>
        <button className="btn" disabled={!!same||!club||!rival}>{!board.me?'Войти и сделать прогноз':same?'Прогноз принят':m.pick?'Изменить прогноз':'Сохранить прогноз'}</button>
      </div>
    </fieldset>
  </form>;
}
const status={live:'Идёт матч',archived:'Матч в архиве',waiting:'Ждём результата',final:'Завершён',open:'До начала'};
export function History({matches}:{matches:Fixture[]}){
  return <section className="lg-history"><h2>Мои прогнозы</h2>
    {matches.map(m=><Link className="lg-hrow" id={'match-'+m.id} key={m.id} href={entryHref('matches',m.slug)}>
      <div><small>{m.date}</small><strong>Разрыватели — {m.opponent}</strong></div>
      <div><small>Прогноз</small><b>{m.pick?.club}:{m.pick?.rival}</b></div>
      <div><small>Итог</small><b>{m.result||'—'}</b></div>
      <div className="lg-points">{m.pick?.points==null?status[m.status]:'+'+m.pick.points+' очк.'}</div>
    </Link>)}
  </section>;
}
export function Leaders({board,mini=false}:{board:Board;mini?:boolean}){
  const rows=mini?board.leaders.slice(0,3):board.leaders;
  if(!rows.length) return <p className="lg-muted">Рейтинг откроется после первого матча с прогнозами участников.</p>;
  return <div className={mini?'lg-mini':'lg-ranking'}><table>
    <thead><tr><th>№</th><th>Болельщик</th>{!mini&&<><th>Игр</th><th>Точно</th></>}<th>Очки</th></tr></thead>
    <tbody>{rows.map(r=><tr key={r.id} className={board.me?.id===r.id?'lg-mine':''}>
      <td>{r.place}</td><th scope="row"><span className="lg-rank-nick">{r.alias}</span> <small>#{ticket(r.id)}{r.id===board.me?.id?' · ты':''}</small><ClubBadge role={r.badge}/></th>
      {!mini&&<><td>{r.games}</td><td>{r.exact}</td></>}<td>{r.points}</td>
    </tr>)}</tbody>
  </table></div>;
}

export function Awards({board}:{board:Board}){
  const s=summarize(board.matches);
  const badges=[
    {name:'Свой на секторе',desc:'Получи карту болельщика',n:board.me?1:0,max:1,icon:Ticket},
    {name:'Первый свисток',desc:'Сохрани первый прогноз',n:s.entries,max:1,icon:Flag},
    {name:'Чувство игры',desc:'Угадай исход трёх матчей',n:s.hits,max:3,icon:Star},
    {name:'Точно в девятку',desc:'Предскажи точный счёт',n:s.exact,max:1,icon:Target},
    {name:'Сектор на связи',desc:'Дождись итогов десяти прогнозов',n:s.games,max:10,icon:Medal},
    {name:'Голос Петроградки',desc:'Набери 25 очков',n:s.points,max:25,icon:Crown}
  ];
  return <><div className="lg-rowhead"><h2>Награды</h2><strong>{badges.filter(x=>x.n>=x.max).length} / {badges.length}</strong></div>
    <div className="lg-awards">{badges.map(({name,desc,n,max,icon:Icon})=><article key={name} className={n>=max?'lg-earned':''}>
      <div className="lg-medal"><Icon size={34} strokeWidth={1.6}/></div>
      <h3>{name}</h3><p>{desc}</p>
      <small>{n>=max?<><Check size={15}/> Получено</>:<><LockKeyhole size={13}/> {n} из {max}</>}</small>
    </article>)}</div></>;
}

export function Rules(){
  return <section className="lg-rules"><div className="lg-label"><Trophy size={17}/> Как получить очки</div>
    <ul><li><b>+3</b>Точный счёт</li><li><b>+1</b>Только исход матча</li><li><b>0</b>Исход не угадан</li></ul>
    <p>Счёт «Разрывателей» всегда слева. Если матч закончился 2:1, прогноз 2:1 принесёт три очка, а 1:0 — одно.</p>
    <p>Прогноз можно менять до начала игры по Москве или до запуска трансляции, если она началась раньше.</p>
  </section>;
}
