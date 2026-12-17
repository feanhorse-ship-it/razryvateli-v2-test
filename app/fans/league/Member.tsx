import {useState} from 'react';
import {Check,Copy,Clock3,ShieldCheck,Shirt} from 'lucide-react';
import type {ClubRole,Member,Task} from './model';
import {ClubBadge} from './ClubBadge';

export function NickField({alias=''}:{alias?:string}){
  return <>
    <label className="lg-nickname">Ник<input required type="text" name="alias" autoComplete="nickname" autoCapitalize="none"
      minLength={3} maxLength={20} spellCheck={false} defaultValue={alias} placeholder="Придумай свой ник" aria-describedby="lg-nick-help"/></label>
    <p id="lg-nick-help" className="lg-fine">От 3 до 20 знаков, хотя бы одна русская или латинская буква. Можно добавить цифры, пробел, точку, дефис и подчёркивание. Начни и закончи буквой или цифрой. Не указывай контакты.</p>
  </>;
}

export function Membership({me,busy,run}:{me:Member;busy:boolean;run:Task}){
  const [role,setRole]=useState<ClubRole>('player');
  const [copied,setCopied]=useState('');
  const code=me.code?.match(/.{5}/g)?.join('-');
  async function copy(){
    if(!code)return;
    try{await navigator.clipboard.writeText(code);setCopied('Код скопирован');}
    catch{setCopied('Выдели и скопируй код вручную');}
  }
  return <section className="lg-membership">
    <h3>Роль в клубе</h3>
    {me.badge?<><ClubBadge role={me.badge}/><p className="lg-fine">Клуб подтвердил твою роль. Знак виден на карте и рядом с ником в открытом рейтинге.</p></>:
      me.pending&&code&&me.deadline?<>
        <p role="status"><Clock3 size={16}/> На проверке · {me.pending==='player'?'Игрок':'Сотрудник'}</p>
        <p className="lg-fine">Отправь номер карты и код заявки президенту или администратору. Напиши с аккаунта, по которому в клубе тебя знают. Ключ входа оставь у себя.</p>
        <div className="lg-claim"><code>{code}</code>
          <button type="button" className="lg-icon" aria-label="Скопировать код заявки" onClick={copy}><Copy size={17}/></button>
        </div>
        {copied&&<span role="status">{copied}</span>}
        <p className="lg-fine">Действует до {new Date(me.deadline).toLocaleString('ru-RU',{timeZone:'Europe/Moscow'})} МСК.</p>
        <button type="button" disabled={busy} className="lg-link" onClick={()=>void run('cancel',{version:me.version})}>Отменить заявку</button>
      </>:<>
        {me.decision&&<p role="status">{me.decision==='rejected'?'Клуб отклонил заявку.':'Клуб отозвал знак.'} Можно подать новую заявку.</p>}
        <p className="lg-fine">Если ты играешь за «Разрыватели» или работаешь в клубе, выбери роль. После проверки на карте и в открытом рейтинге появится знак.</p>
        <div className="lg-roles" role="group" aria-label="Роль в клубе">
          <button type="button" disabled={busy} aria-pressed={role==='player'} onClick={()=>setRole('player')}><Shirt size={17}/>Игрок</button>
          <button type="button" disabled={busy} aria-pressed={role==='staff'} onClick={()=>setRole('staff')}><ShieldCheck size={17}/>Сотрудник</button>
        </div>
        <button type="button" className="btn secondary" disabled={busy} onClick={()=>void run('request',{role,version:me.version})}><Check size={17}/> Подать заявку</button>
      </>}
      {me.badge!=='president'&&<details className="lg-chief"><summary>Как получить знак президента?</summary><p>Оставь эту карту открытой. В том же браузере войди как президент в <a href="/admin/staff/" target="_blank" rel="noopener noreferrer">клубный офис</a>. Выбери «Лига / Болельщики» и нажми «Привязать мою карту». Знак может быть только у одной карты.</p></details>}
  </section>;
}
