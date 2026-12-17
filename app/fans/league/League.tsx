'use client';
import {useCallback,useEffect,useRef,useState} from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {ArrowRight,CalendarDays,ChartNoAxesColumn,ChevronRight,Medal,RefreshCw,Ticket,Trophy,UserRound} from 'lucide-react';
import {api,summarize,ticket,type Board,type Member,type Panel,type Task} from './model';
import Account from './Account';
import {ClubBadge} from './ClubBadge';
import {Awards,History,Leaders,Prediction,Rules} from './Scoreboard';

const tabs=[['Прогнозы',CalendarDays],['Рейтинг',ChartNoAxesColumn],['Награды',Medal]] as const;
function Pass({me}:{me:Member|null}){
  return <div className={"lg-ticket"+(me?.badge?" lg-ticket-"+me.badge:"")} aria-label="Клубная карта">
    <div className="lg-pass">
      <div className="lg-pass-top"><span>ФК РАЗРЫВАТЕЛИ</span><span>{me?.badge==='president'?'★ ★ ★':'СПБ / 26–27'}</span></div>
      <div className="lg-pass-mid">
        <Image src="/images/crest.webp" width={108} height={108} unoptimized alt=""/>
        <div><small>{me?.badge==='president'?'ПРЕЗИДЕНТ ФК':me?.badge?'ЧЛЕН КЛУБА':'КАРТА БОЛЕЛЬЩИКА'}</small><strong className={me&&me.alias.length>14?'lg-long':''}>{me?.alias||'Петроградка'}</strong></div>
      </div>
      <div className="lg-pass-foot"><span>№ {me?ticket(me.id):'— — — —'}</span>{me?.badge?<ClubBadge role={me.badge}/>:<span>СИНЕ-ЗОЛОТЫЕ</span>}</div>
    </div>
    <div className="lg-stub" aria-hidden="true"><div/><b>{me?.badge==='president'?'01 / ФК':'RAZ / SPB'}</b></div>
  </div>;
}
const errorText=(e:unknown)=>e instanceof Error&&!(e instanceof TypeError)?e.message:'Нет связи с сайтом. Проверь подключение.';

export default function League(){
  const [board,setBoard]=useState<Board|null>(null);
  const [busy,setBusy]=useState(false);
  const [panel,setPanel]=useState<Panel|null>(null);
  const [secret,setSecret]=useState('');
  const [error,setError]=useState('');
  const [notice,setNotice]=useState('');
  const [tab,setTab]=useState(0);
  const serial=useRef(0);
  const writing=useRef(false);
  const jumped=useRef(false);
  const me=board?.me??null;
  const stats=summarize(board?.matches??[]);
  const place=board?.leaders.find(r=>r.id===me?.id)?.place;
  const open=board?.matches.filter(m=>m.open)??[];
  const closed=board?.matches.filter(m=>!m.open).reverse()??[];

  const refresh=useCallback(async()=>{
    const seq=++serial.current;
    try{
      const data=await api<Board>();
      if(seq!==serial.current)return;
      setBoard(data);
      setError('');
      return data;
    } catch(e) {
      if(seq===serial.current)setError(errorText(e));
    }
  },[]);
  useEffect(()=>{
    const reload=()=>{if(!document.hidden&&!writing.current)void refresh();};
    const timer=setInterval(reload,60000);
    window.addEventListener('pageshow',reload);
    document.addEventListener('visibilitychange',reload);
    const first=setTimeout(reload,0);
    return ()=>{clearTimeout(first);clearInterval(timer);window.removeEventListener('pageshow',reload);document.removeEventListener('visibilitychange',reload);};
  },[refresh]);
  useEffect(()=>{
    if(!board)return;
    const next=board.matches.find(m=>m.open);
    if(!next)return;
    const timer=setTimeout(()=>{if(!writing.current)void refresh();},Math.min(86400000,Math.max(500,next.start-board.now+200)));
    return ()=>clearTimeout(timer);
  },[board,refresh]);
  useEffect(()=>{
    if(!board||jumped.current)return;
    jumped.current=true;
    const target=location.hash.slice(1);
    if(/^match-\d+$/.test(target))document.getElementById(target)?.scrollIntoView({block:'center'});
  },[board]);

  function show(next:Panel|null){
    setPanel(next);setSecret('');setNotice('');
    if(panel!=='key'||!error)setError('');
  }
  const run:Task=async(action,body)=>{
    if(writing.current)return;
    writing.current=true;setBusy(true);setError('');setNotice('');++serial.current;
    try{
      const response=await api<{key?:string}>(action,body);
      if(action==='register'&&response.key){
        setSecret(response.key);setPanel('key');
      }else if(action==='rename'){
        setPanel('profile');
      }else if(!['visibility','request','cancel'].includes(action)) {
        setSecret('');setPanel(null);
      }
      if(action==='logout'||action==='delete')setBoard(null);
      const data=await refresh();
      if(!data)return;
      if((action==='login'||action==='register')&&!data.me){
        setError('Браузер не сохранил сеанс. Разреши cookie и войди по ключу.');
      }else if(action==='pick')setNotice('Прогноз сохранён.');
      else if(action==='delete')setNotice('Профиль удалён.');
      else if(action==='logout')setNotice('Ты вышел из кабинета.');
    }catch(e){
      if(['pick','visibility','request','cancel','rename'].includes(action))await refresh();
      setError(errorText(e));
    }finally{writing.current=false;setBusy(false);}
  };
  function chooseTab(i:number){setTab(i);setNotice('');}
  const currentPanel=(panel==='profile'||panel==='rename'||panel==='delete')&&!me?null:panel;
  return <div className="league">
    <section className="lg-hero">
      <div className="lg-hero-in wrap">
        <div className="lg-copy">
          <div className="lg-crumb"><Link href="/fans/">Фан-зона</Link><ChevronRight size={14}/> Кабинет болельщика</div>
          <h1>Лига <em>прогнозов</em></h1>
          {me?<div className="lg-stats">
            <div><b>{stats.points}</b><span>Очки</span></div><div><b>{stats.exact}</b><span>Точно</span></div>
            <div><b>{stats.games}</b><span>Матчи</span></div><div><b>{place?'#'+place:'—'}</b><span>Место</span></div>
          </div>:<p>Предсказывай счёт матчей «Разрывателей», зарабатывай очки и соревнуйся с трибуной.</p>}
          <div className="lg-actions">
            {me?<button className="btn secondary" onClick={()=>show('profile')}><UserRound size={17}/> Мой кабинет</button>:
              <><button className="btn" disabled={!board||busy} onClick={()=>show('register')}><Ticket size={18}/> Получить карту</button>
              <button className="lg-link" disabled={!board||busy} onClick={()=>show('login')}>Войти <ArrowRight size={17}/></button></>}
          </div>
        </div>
        <div className="lg-art"><Pass me={me}/></div>
      </div>
    </section>
    <div className="wrap">
      <div className="lg-nav" role="group" aria-label="Разделы лиги">
        {tabs.map(([title,Icon],i)=><button type="button" aria-pressed={tab===i} key={title} onClick={()=>chooseTab(i)}><Icon size={18}/>{title}</button>)}
        <button className="lg-refresh" aria-label="Обновить данные" disabled={busy} onClick={()=>{setNotice('');void refresh();}}><RefreshCw size={17}/></button>
      </div>
      {!currentPanel&&error&&<div role="alert" className="lg-error">{error} <button type="button" onClick={()=>void refresh()}>Обновить</button></div>}
      {!currentPanel&&notice&&<p role="status" className="lg-success">{notice}</p>}
      {!board&&!error&&<p className="lg-loading" role="status">Загружаем календарь…</p>}
      {board&&<div className="lg-body">
        <div className="lg-main">
          {tab===0&&<>
            <h2>{open.length?'Ближайшие матчи':'Календарь'}</h2>
            {open.map(m=><Prediction key={m.id+'-'+(m.pick?.version??0)+'-'+(m.pick?me?.id:'')} match={m} board={board} busy={busy} run={run} register={()=>show('login')}/>)}
            {!open.length&&<div className="lg-empty">
              <CalendarDays size={34} strokeWidth={1.6}/>
              <h3>Ждём следующий матч</h3>
              <p>Прогнозы откроются, когда клуб добавит в календарь новую игру.</p>
              <Link className="lg-link" href="/matches/">В матч-центр <ArrowRight size={17}/></Link>
            </div>}
            {closed.length>0&&<History matches={closed}/>}
          </>}
          {tab===1&&<>
            <h2>Рейтинг болельщиков</h2>
            <p className="lg-muted">Первые 50 участников и твоё место. При равенстве очков выше тот, у кого больше точных прогнозов. При равенстве обоих показателей место делится.</p>
            {me&&!me.listed&&<button className="lg-link" onClick={()=>show('profile')}>Твой профиль скрыт. Настроить <ArrowRight size={16}/></button>}
            <Leaders board={board}/>
          </>}
          {tab===2&&<Awards board={board}/>}
        </div>
        <aside>
          {tab!==1&&<section><div className="lg-label"><Trophy size={17}/> Лидеры лиги</div>
            <Leaders board={board} mini/>
            <button type="button" className="lg-link" onClick={()=>{chooseTab(1);document.querySelector('.lg-nav')?.scrollIntoView();}}>Весь рейтинг <ArrowRight size={16}/></button></section>}
          <Rules/>
        </aside>
      </div>}
    </div>
    {currentPanel&&<Account key={currentPanel} panel={currentPanel} board={board} busy={busy} error={error} secret={secret} run={run} close={()=>show(null)} show={show}/>}
  </div>;
}
