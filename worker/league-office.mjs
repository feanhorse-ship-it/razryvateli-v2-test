import {audit} from './accounts.mjs';
const DAY=86400000;
export const permanent=8640000000000000;
const roles={staff:'Сотрудник',player:'Игрок'};
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{
 'Content-Type':'application/json; charset=utf-8','Cache-Control':'private, no-store',
 'X-Robots-Tag':'noindex, nofollow','X-Content-Type-Options':'nosniff'
}});
const fail=(error,status=400)=>json({error},status);
const positive=n=>Number.isSafeInteger(n)&&n>0;
export const fold=s=>s.toLowerCase().replaceAll('ё','е');
export function nickname(raw){
 if(typeof raw!=='string'||raw.length>80||/[\u0000-\u001f\u007f]/u.test(raw))return null;
 const alias=raw.normalize('NFKC').trim().replace(/ +/g,' ');
 if(!/^[a-zа-яё0-9][a-zа-яё0-9 ._-]{1,18}[a-zа-яё0-9]$/iu.test(alias)
    ||!/[a-zа-яё]/iu.test(alias)||/[^а-яёa-z0-9 ._-]/u.test(alias.toLowerCase()))return null;
 const key=fold(alias);
 if(/^(admin|админ|администратор|президент|сотрудник|модератор|фкразрыватели|official|president|support|поддержка)$/.test(key.replace(/[ ._-]/g,'')))return null;
 return {alias,key};
}
export function blockMessage(row){
 const until=row.blocked_until===permanent?'без срока':'до '+new Date(row.blocked_until).toLocaleString('ru-RU',{timeZone:'Europe/Moscow'})+' МСК';
 return 'Карта № '+row.id+' заблокирована '+until+'. Причина — '+row.reason+'. По вопросам разблокировки обратись в клуб.';
}
async function list(db,url,president,digest){
 const now=Date.now(), q=fold((url.searchParams.get('q')||'').trim().replace(/ +/g,' '));
 const filter=url.searchParams.get('filter')||'all';
 const offset=Number(url.searchParams.get('offset')||0);
 if(!Number.isSafeInteger(offset)||offset<0||q.length>48)return fail('Проверь параметры поиска.');
 const filters={all:'1',pending:'request_until>?1',verified:'badge IS NOT NULL',blocked:'blocked_until>?1'};
 if(!Object.hasOwn(filters,filter))return fail('Неизвестный фильтр.');
 const id=/^#?\d+$/.test(q)?Number(q.replace('#','')):0;
 const sql=`SELECT m.id,m.alias,m.listed,p.version,p.badge,
   CASE WHEN request_until>?1 THEN request_role END AS pending,
   CASE WHEN request_until>?1 THEN request_until END AS deadline,
   CASE WHEN blocked_until>?1 THEN blocked_until END AS until,
   CASE WHEN blocked_until>?1 THEN reason END AS reason
   FROM fan34_directory p JOIN fan33_members m ON m.id=p.member_id
   WHERE ${filters[filter]} AND (instr(p.nick_key,?2)>0 OR m.id=?3)
   ORDER BY (request_until>?1) DESC,m.id DESC LIMIT 26 OFFSET ?4`;
 const [rows,counts,current,owner]=await db.batch([
   db.prepare(sql).bind(now,q,positive(id)?id:0,offset),
   db.prepare(`SELECT count(*) AS total,count(*) FILTER(WHERE request_until>?1) AS pending,
     count(badge) AS verified,count(*) FILTER(WHERE blocked_until>?1) AS blocked FROM fan34_directory`).bind(now),
   ...(president?[
    db.prepare(`SELECT m.id,m.alias,p.version,p.badge FROM fan33_members m JOIN fan34_directory p
      ON p.member_id=m.id WHERE m.session_hash=? AND m.expires>? AND p.blocked_until<=?`).bind(digest,now,now),
    db.prepare(`SELECT m.id,m.alias,p.version,p.badge FROM fan34_presidency c
      JOIN fan33_members m ON m.id=c.member_id JOIN fan34_directory p ON p.member_id=m.id`)
   ]:[])
 ]);
 return json({items:rows.results.slice(0,25),more:rows.results.length>25,counts:counts.results[0],...(president?{seat:{current:current.results[0]??null,owner:owner.results[0]??null}}:{})});
}
export async function office(request,env,{actor,boundedJSON,fanSession}){
 if(!actor||actor.legacy||!['president','admin'].includes(actor.role))return fail('Нужен вход президента или администратора клуба.',403);
 const db=env.CLUB_DB,url=new URL(request.url);
 const president=actor.role==='president';
 const digest=president?await fanSession(request):'';
 if(request.method==='GET')return list(db,url,president,digest);
 if(request.method!=='POST')return fail('Метод не поддерживается.',405);
 if(request.headers.get('Origin')!==url.origin)return fail('Открой клубный офис на сайте клуба.',403);
 if(request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase()!=='application/json')return fail('Требуется JSON.',415);
 let body;
 try{body=await boundedJSON(request,2048);}catch{return fail('Неверные данные.');}
 if(!positive(body?.id)||!positive(body?.version))return fail('Укажи карту и версию профиля.');
 const {id,version,action}=body;
 const now=Date.now();
 const ordinary="NOT EXISTS(SELECT 1 FROM fan34_presidency WHERE member_id=fan331_profiles.member_id)";
 const update=(fields,condition)=>db.prepare(
   `UPDATE fan331_profiles SET version=version+1,${fields} WHERE member_id=? AND version=? AND (${condition}) AND ${president?"1":ordinary}`
 );
 const clear='request_role=NULL,request_code=NULL,request_until=0';
 let stmt,label;
 switch(action){
  case 'president': {
   if(!president)return fail('Только президент может привязать свою карту.',403);
   if(!digest)return fail('Войди в лигу в этом же браузере.',409);
   stmt=db.prepare(`INSERT OR IGNORE INTO fan34_presidency(seat,member_id)
     SELECT 1,m.id FROM fan33_members m JOIN fan331_profiles p ON p.member_id=m.id
     WHERE m.id=? AND p.version=? AND m.session_hash=? AND m.expires>? AND p.blocked_until<=?
       AND EXISTS(SELECT 1 FROM club_staff WHERE login=? AND role='president' AND active=1)`)
    .bind(id,version,digest,now,now,actor.login);
   label='Привязана карта президента';
   break;
  }
  case 'block': {
   const reason=typeof body.reason==='string'?body.reason.trim():'';
   if(reason.length<3||reason.length>180||/[\u0000-\u001f\u007f]/u.test(reason)||![0,1,7,30].includes(body.days))
     return fail('Выбери срок и укажи причину от 3 до 180 знаков.');
   const until=body.days?now+body.days*DAY:permanent;
   stmt=update('blocked_until=?,reason=?,'+clear,'blocked_until<=?').bind(until,reason,id,version,now);
   label='Блокировка '+(body.days?'на '+body.days+' дн.':'без срока');
   break;
  }
  case 'unblock':
   stmt=update('blocked_until=0,reason=NULL','blocked_until>?').bind(id,version,now);
   label='Разблокировка';break;
  case 'revoke':
   stmt=update("badge=NULL,decision='revoked'","badge IS NOT NULL OR EXISTS(SELECT 1 FROM fan34_presidency WHERE member_id=fan331_profiles.member_id)").bind(id,version);
   label='Отзыв клубного знака';break;
  case 'reject':
   stmt=update(clear+",decision='rejected'",'request_until>?').bind(id,version,now);
   label='Отклонение заявки';break;
  case 'approve': {
   const code=typeof body.code==='string'?body.code.toUpperCase().replace(/[ -]/g,''):'';
   if(!/^[0-9A-F]{10}$/.test(code)||!Object.hasOwn(roles,body.role))return fail('Проверь код и роль участника.');
   stmt=update('badge=request_role,decision=NULL,'+clear,
    'request_until>? AND request_role=? AND request_code=? AND blocked_until<=?')
     .bind(id,version,now,body.role,code,now);
   label='Выдан знак «'+roles[body.role]+'»';break;
  }
  default:return fail('Неизвестное действие.');
 }
 const result=await stmt.run();
 if(!result.meta.changes&&action==='president')return fail('Карта уже привязана или сеанс изменился. Обнови список и проверь номер.',409);
 if(!result.meta.changes)return fail(action==='approve'?'Код неверен, заявка истекла или уже рассмотрена. Обнови список.':'Профиль изменился. Обнови список.',409);
 await audit(db,actor,'Лига · карта №'+id+' · '+label);
 return json({ok:true});
}
