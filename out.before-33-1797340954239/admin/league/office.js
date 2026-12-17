'use strict';
const $=id=>document.getElementById(id);
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;};
const endpoint='/api/admin/league';
const names={president:'Президент',player:'Игрок',staff:'Сотрудник'};
const filters={all:'Все карты',pending:'Заявки на знак',verified:'Члены клуба',blocked:'Блокировки'};
const actions={president:'Привязать мою карту',approve:'Подтвердить',reject:'Отклонить',revoke:'Отозвать знак',block:'Заблокировать',unblock:'Разблокировать'};
const stamp=n=>new Date(n).toLocaleString('ru-RU',{timeZone:'Europe/Moscow'})+' МСК';
const idText=id=>'№ '+String(id).padStart(4,'0');
let filter='all',offset=0,query='',selection=null,busy=false,serial=0,more=false;
function status(message,error=false){$('status').textContent=message;$('status').classList.toggle('error',error);}
async function api(url,body){
 const res=await fetch(url,{cache:'no-store',credentials:'same-origin',...(body?{
   method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)
 }:{})});
 if(res.status===401||res.status===403){
   $('directory').hidden=true;$('access').hidden=false;$('list').replaceChildren();$('modal').close();
   status('Войди как президент или администратор клуба.',true);
 }
 const data=await res.json().catch(()=>null);
 if(!res.ok||!data)throw Error(data?.error||'Не удалось получить данные лиги.');
 return data;
}
function renderSeat(seat){
 $('seat').hidden=!seat;
 $('seat-note').textContent='';
 const controls=$('seat-controls');
 controls.replaceChildren();
 if(!seat)return;
 const {owner,current}=seat;
 const m=owner||current;
 if(m){
   $('seat-note').textContent=(owner?'Президент клуба · ':'Карта в этом браузере · ')+m.alias+' · '+idText(m.id);
   const action=owner?'revoke':'president';
   const button=el('button',owner?'Снять знак президента':actions.president,owner?'':'primary');
   button.type='button';
   button.onclick=()=>openReview(m,action);
   controls.append(button);
 }else{
   $('seat-note').textContent='Войди в лигу со своей картой в этом же браузере. Затем вернись сюда и обнови список.';
   const button=el('button','Обновить список');
   button.onclick=()=>void load();
   controls.append(button);
 }
 const link=el('a','Открыть лигу →','office-link');
 link.href='/fans/league/';link.target='_blank';link.rel='noopener noreferrer';
 controls.append(link);
}
function item(m){
 const card=el('article',null,'member'),about=el('div'),buttons=el('div',null,'buttons');
 const title=el('h3',m.alias+' ');title.append(el('small',idText(m.id)));
 about.append(title,el('p',m.listed?'Участвует в рейтинге':'Скрыт из рейтинга'));
 if(m.badge)about.append(el('p','Подтверждён · '+names[m.badge],'verified'));
 if(m.pending)about.append(el('p','Заявка «'+names[m.pending]+'» до '+stamp(m.deadline),'pending'));
 if(m.until)about.append(el('p',(m.until===8640000000000000?'Без срока':'До '+stamp(m.until))+' · '+m.reason,'blocked'));
 function add(action,cls){
   const b=el('button',actions[action],cls);b.type='button';b.onclick=()=>openReview(m,action);buttons.append(b);
 }
 if(m.badge==='president'){about.classList.add('chief');card.append(about);return card;}
 if(m.pending){add('approve','primary');add('reject');}
 if(m.badge)add('revoke');
 if(m.until)add('unblock');else add('block','deny');
 card.append(about,buttons);return card;
}
async function load(message=''){
 const request=++serial;
 $('list').replaceChildren();$('pages').hidden=true;status('Обновляем список…');
 try{
  const args=new URLSearchParams({filter,q:query,offset:String(offset)});
  const data=await api(endpoint+'?'+args);
  if(request!==serial)return;
  $('directory').hidden=false;$('access').hidden=true;
  renderSeat(data.seat);
  for(const button of $('filters').querySelectorAll('button')){
    button.setAttribute('aria-pressed',String(filter===button.dataset.filter));
    button.querySelector('b').textContent=data.counts[button.dataset.filter];
  }
  $('heading').textContent=filters[filter];
  $('tip').textContent=filter==='pending'?'Сверь номер карты и роль с участником через уже известный тебе контакт. Ник и код сами по себе не подтверждают личность.':'Выбирай профиль по номеру карты. У старых карт ники могут повторяться.';
  $('list').replaceChildren(...data.items.map(item));
  if(!data.items.length)$('list').append(el('p','По этому запросу нет карт.','muted'));
  more=data.more;$('pages').hidden=!more&&!offset;$('prev').disabled=!offset;$('next').disabled=!more;
  $('page').textContent='Страница '+(offset/25+1);
  status(message||'');
 }catch(e){if(request===serial)status(e.message,true);}
}
function openReview(m,action){
 selection={m,action};
 const text={
   president:'Проверь ник и номер своей карты. Президентский знак заменит прежний знак или заявку. Если ты участвуешь в рейтинге, роль станет видна всем. На весь клуб действует одна карта президента.',
   approve:'Проверь роль «'+names[m.pending]+'». Введи одноразовый код из личного сообщения участника. Никогда не запрашивай ключ входа.',
   reject:'Заявка будет закрыта. Участник сможет подать новую.',
   revoke:'Профиль потеряет знак. Результаты прогнозов сохранятся.',
   block:'Сеанс завершится. Вход и прогнозы по этой карте будут заблокированы, карта исчезнет из рейтинга. Очки сохранятся.',
   unblock:'Владелец сможет войти со своим ключом и снова включить участие в рейтинге.'
 };
 $('action-form').reset();$('identity').textContent=idText(m.id)+' / '+m.alias;
 $('modal-title').textContent=actions[action];$('explanation').textContent=text[action];
 $('dialog-error').textContent='';$('block-options').hidden=action!=='block';
 $('verification').hidden=action!=='approve';$('reason').required=action==='block';
 $('code').required=$('known').required=action==='approve';
 $('submit').className=action==='block'?'deny':'primary';$('submit').textContent=actions[action];
 $('modal').showModal();
}
$('action-form').onsubmit=async e=>{
 e.preventDefault();if(!selection||busy)return;
 const {m,action}=selection,body={action,id:m.id,version:m.version};
 if(action==='block'){body.reason=$('reason').value.trim();body.days=Number($('duration').value);}
 if(action==='approve'){body.code=$('code').value;body.role=m.pending;}
 busy=true;$('submit').disabled=$('cancel').disabled=true;
 try{
  await api(endpoint,body);$('modal').close();selection=null;
  await load('Карта '+idText(m.id)+' обновлена.');
 }catch(err){
  if($('modal').open)$('dialog-error').textContent=err.message;
  else status(err.message,true);
 }finally{busy=false;$('submit').disabled=$('cancel').disabled=false;}
};
$('modal').oncancel=e=>{if(busy)e.preventDefault();};
$('modal').onclose=()=>{$('action-form').reset();selection=null;};
$('cancel').onclick=()=>$('modal').close();
$('filters').querySelectorAll('button').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;offset=0;void load();});
$('search-form').onsubmit=e=>{e.preventDefault();offset=0;query=$('query').value.trim();void load();};
$('reset').onclick=()=>{filter='all';offset=0;query=$('query').value='';void load();};
$('prev').onclick=()=>{offset=Math.max(0,offset-25);void load();};
$('next').onclick=()=>{if(more){offset+=25;void load();}};
$('refresh').onclick=()=>void load();
window.addEventListener('pageshow',e=>{if(e.persisted)void load();});
void load();
