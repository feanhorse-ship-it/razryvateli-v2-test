import {Membership,NickField} from './Member';
import {useEffect,useRef,useState} from 'react';
import {Check,Copy,KeyRound,LogOut,Pencil,Ticket,Trash2,X} from 'lucide-react';
import {ticket,type Board,type Task,type Panel} from './model';

type Props={
  panel:Panel; board:Board|null; secret:string; busy:boolean; error:string;
  run:Task; close:()=>void; show:(panel:Panel)=>void;
};
const titles={rename:'Изменить ник',register:'Получить карту',login:'Войти по ключу',profile:'Мой кабинет',delete:'Удалить профиль',key:'Сохрани ключ'};
const visibleLabel='Показывать мой ник, номер карты, подтверждённую роль и результаты в общем рейтинге';

export default function Account({panel,board,secret,busy,error,run,close,show}:Props){
  const dialog=useRef<HTMLDialogElement>(null);
  const field=useRef<HTMLInputElement>(null);
  const [copied,setCopied]=useState('');
  const [ack,setAck]=useState(false);
  const [pending,setPending]=useState<boolean|null>(null);
  const me=board?.me;
  useEffect(()=>{
    const box=dialog.current!;
    box.showModal();
    return ()=>box.close();
  },[]);
  async function copy(){
    try {await navigator.clipboard.writeText(secret);setCopied('Ключ скопирован');}
    catch {field.current?.select();setCopied('Скопируй выделенный ключ вручную');}
  }
  return <dialog ref={dialog} className="lg-dialog" aria-labelledby="lg-heading"
    onCancel={e=>{e.preventDefault();if(!busy&&panel!=='key')close();}}>
    <div className="lg-dialog-inner">
      <div className="lg-dialog-top"><div className="lg-label"><Ticket size={17}/> Карта болельщика</div>
        {panel!=='key'&&<button type="button" className="lg-icon" aria-label="Закрыть" onClick={close} disabled={busy}><X size={20}/></button>}
      </div>
      <h2 id="lg-heading">{titles[panel]}</h2>
      {error&&<p role="alert" className="lg-error">{error}</p>}
      {panel==='register'&&<form onSubmit={e=>{
        e.preventDefault();const fd=new FormData(e.currentTarget);
        void run('register',{alias:fd.get('alias'),listed:fd.has('listed')});
      }}>
        <p>Выбери ник для лиги. Почта и телефон не нужны.</p>
        <NickField/>
        <label className="lg-check"><input type="checkbox" name="listed"/>{visibleLabel}</label>
        <p className="lg-fine">Для входа мы выдадим личный ключ и сохраним cookie на 30 дней. <a href="/privacy/#league" target="_blank" rel="noopener noreferrer">О данных</a></p>
        <button className="btn" disabled={busy}>Создать профиль</button>
        <button className="lg-link" type="button" disabled={busy} onClick={()=>show('login')}>У меня уже есть ключ</button>
      </form>}
      {panel==='key'&&<>
        <p>Это единственный способ войти с другого устройства. Ключ показывается один раз. Сохрани его в менеджере паролей и никому не отправляй.</p>
        <input ref={field} className="lg-code" aria-label="Твой ключ болельщика" readOnly value={secret} onFocus={e=>e.target.select()}/>
        <button type="button" className="lg-link" onClick={copy}><Copy size={16}/> Скопировать ключ</button>
        <span role="status">{copied}</span>
        <label className="lg-check"><input type="checkbox" checked={ack} onChange={e=>setAck(e.target.checked)}/>Я сохранил ключ. Восстановить его нельзя.</label>
        <button type="button" className="btn" disabled={!ack||busy} onClick={close}><Check size={18}/> В кабинет</button>
      </>}
      {(panel==='login'||panel==='delete')&&<form onSubmit={e=>{
        e.preventDefault();void run(panel,{key:new FormData(e.currentTarget).get('key')});
      }}>
        <p>{panel==='login'?'Введи ключ, полученный при регистрации. Предыдущий сеанс на другом устройстве завершится.':'Профиль и все прогнозы будут удалены из действующей базы. Это действие нельзя отменить. Для подтверждения введи личный ключ.'}</p>
        <label>Ключ болельщика<input name="key" className="lg-code" type="password" autoComplete="current-password" required maxLength={72} placeholder="Вставь ключ"/></label>
        <button className={panel==='delete'?'btn lg-danger':'btn'} disabled={busy}><KeyRound size={17}/>{panel==='login'?'Войти':'Удалить навсегда'}</button>
        <button type="button" className="lg-link" disabled={busy} onClick={()=>show(panel==='login'?'register':'profile')}>{panel==='login'?'Получить новую карту':'Отмена'}</button>
      </form>}
      {panel==='rename'&&me&&<form onSubmit={e=>{
        e.preventDefault();void run('rename',{alias:new FormData(e.currentTarget).get('alias'),version:me.version});
      }}>
        <NickField alias={me.alias}/>
        <p className="lg-fine">Номер карты, ключ, прогнозы и очки сохранятся.</p>
        {(me.badge||me.pending)&&<p className="lg-warning">После смены ника потребуется заново подтвердить роль в клубе. Текущий знак или заявка будут сняты.</p>}
        <button className="btn" disabled={busy}>Сохранить ник</button>
        <button type="button" className="lg-link" disabled={busy} onClick={()=>show('profile')}>Отмена</button>
      </form>}
      {panel==='profile'&&me&&<>
        <div className="lg-name-row"><strong>{me.alias} · № {ticket(me.id)}</strong>
        <button type="button" className="lg-link" disabled={busy} onClick={()=>show('rename')}><Pencil size={15}/>Изменить ник</button></div>
        <Membership me={me} busy={busy} run={run}/>
        <label className="lg-check"><input type="checkbox" checked={pending??me.listed} disabled={busy} onChange={e=>{
          const listed=e.target.checked;setPending(listed);
          void run('visibility',{listed}).finally(()=>setPending(null));
        }}/>{visibleLabel}</label>
        <p className="lg-fine" role="status">{pending!==null?'Сохраняем…':me.listed?
          (board?.leaders.some(row=>row.id===me.id)?'Ты участвуешь в общем рейтинге.':'Место появится после первого матча с твоим прогнозом.'):
          'Профиль скрыт из рейтинга. Все очки и награды сохраняются.'}</p>
        <button className="btn secondary" disabled={busy} onClick={()=>void run('logout')}><LogOut size={17}/> Выйти</button>
        <button className="lg-link lg-remove" disabled={busy} onClick={()=>show('delete')}><Trash2 size={15}/> Удалить профиль</button>
      </>}

    </div>
  </dialog>;
}
