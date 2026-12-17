'use client';
import {useRef,useState} from 'react';
import {RefreshCw,Download,Upload} from 'lucide-react';
import {catalog,validRoster,syncCards,type Game,type Origin} from './duels';

type Props={s:Game;source:Origin[]|null;standalone:boolean;apply:(s:Game)=>void};
export function Cards({s,source,standalone,apply}:Props){
 const input=useRef<HTMLInputElement>(null);
 const [message,say]=useState('');
 const [busy,setBusy]=useState(false);
 const players=s.roster.filter(p=>p.id>0),rated=players.filter(p=>p.rating);
 const exportable=source?.some(p=>p.rating||p.height||p.weight);
 const [snapshot,setSnapshot]=useState<Origin[]|null>(null);
 const latest=standalone?null:snapshot??source;
 function download(){
  if(!latest)return;
  const url=URL.createObjectURL(new Blob([JSON.stringify({version:'ratings-37',players:latest})],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download='razryvateli-ratings.json';a.click();
  setTimeout(()=>URL.revokeObjectURL(url),15000);
 }
 async function refresh(f?:File){
  if(busy)return;
  setBusy(true);say('');
  try{
   let rows:Origin[];
   if(f){
    if(f.size>5000000)throw Error();
    const data=JSON.parse(await f.text());
    rows=data?.version==='ratings-37'?data.players:catalog(data.content.players);
   }else{
    const result=await fetch('/api/content',{cache:'no-store'});
    if(!result.ok)throw Error();
    rows=catalog((await result.json()).content.players);
   }
   if(!validRoster(rows))throw Error();
   if(!rows.some(p=>p.rating||p.height!==undefined||p.weight!==undefined)){say('В полученном составе нет опубликованных карточек. Навыки сохранены.');return;}
   const fresh=syncCards(s,rows);
   setSnapshot(rows);
   const changed=fresh.log.length-s.log.length;
   if(changed)apply(fresh);
   say(changed?'Обновлений в профилях — '+changed+'. Тренировки сохранены.':'Новых оценок и габаритов нет.');
  }catch{say(f?'Не удалось прочитать карточки. Выбери файл рейтингов с сайта.':'Состав временно недоступен. Сохранённые оценки остались на месте.');}
  finally{setBusy(false);}
 }
 return <details className="rv-cards">
  <summary>Карточки клуба · {rated.length} из {players.length}</summary>
  <p>Рост и вес берутся из раздела «Команда» и загружаются вместе с рейтингами. Клубные оценки задают базовые навыки. В карьере к ним прибавляется прогресс тренировок. У игроков без карты действуют игровые оценки.</p>
  {standalone?<><p>Для обновления открой на сайте «Состав» → «Карточки клуба» и скачай рейтинги. Загрузи полученный JSON здесь.</p>
  <input hidden type="file" accept=".json,application/json" ref={input} onChange={e=>{const f=e.target.files?.[0];if(f)void refresh(f);e.target.value='';}}/>
  <button className="pm-link" disabled={busy} onClick={()=>input.current?.click()}><Upload/> Загрузить рейтинги</button></>:<>
   <button className="pm-link" disabled={busy} onClick={()=>void refresh()}><RefreshCw/> {busy?'Сверяем…':'Обновить с сайта'}</button>
   {(exportable||snapshot)&&<button className="pm-link" onClick={download}><Download/> Скачать рейтинги</button>}
  </>}
  {message&&<p role="status">{message}</p>}
 </details>;
}
