import {secretOK,matchingStep,seal,mfaRow,consume} from './mfa.mjs';
const base={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow'};
const json=(data,status=200,extra={})=>new Response(JSON.stringify(data),{status,headers:{...base,...extra}});
const fail=(error,status=400)=>json({error},status);
const enc=new TextEncoder(),hex=b=>Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,'0')).join('');
const hash=async s=>hex(await crypto.subtle.digest('SHA-256',enc.encode(s)));
const random=()=>hex(crypto.getRandomValues(new Uint8Array(32)));
const same=(a,b)=>{if(typeof a!=='string'||typeof b!=='string'||a.length!==b.length)return false;let d=0;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0;};
const passDigest=(login,key)=>hash('raz-staff-v1:'+login+':'+key);
const normalizeLogin=s=>typeof s==='string'&&/^[A-Za-z0-9][A-Za-z0-9_-]{2,31}$/.test(s.trim())?s.trim().toLowerCase():null;
const loginOK=s=>typeof s==='string'&&/^[a-z0-9][a-z0-9_-]{2,31}$/.test(s);
const keyOK=s=>typeof s==='string'&&/^[0-9a-f]{64}$/.test(s);
const nameOK=s=>typeof s==='string'&&s.trim().length>0&&s.length<=100;
const roles=['admin','press','coach','statistician','moderator'];
const cookieName='__Host-raz-staff';
const cookie=(value,age)=>`${cookieName}=${value}; Path=/; Max-Age=${age}; Secure; HttpOnly; SameSite=Strict`;
const sessionKey=r=>(r.headers.get('Cookie')||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(cookieName+'='))?.slice(cookieName.length+1);
export const permissions={president:['news','players','matches','media','stats','polls','staff','fans'],admin:['news','players','matches','media','stats','polls','fans'],press:['news','media'],coach:['players','matches','media'],statistician:['stats','polls'],moderator:['polls']};
export const can=(actor,perm)=>!!actor&&permissions[actor.role]?.includes(perm);
export const isAccountRoute=p=>p.startsWith('/api/staff/');
async function initialized(db){return !!await db.prepare("SELECT login FROM club_staff WHERE role='president'").first();}
async function legacy(r,env){const k=(r.headers.get('Authorization')||'').replace(/^Bearer /,'');return typeof env.ADMIN_TOKEN==='string'&&env.ADMIN_TOKEN.length>=32&&k.length>=32&&k.length<=256&&same(await hash(k),await hash(env.ADMIN_TOKEN));}
export async function actorFor(r,env){const db=env.CLUB_DB,k=sessionKey(r);if(keyOK(k)){const row=await db.prepare('SELECT u.login,u.name,u.role FROM club_sessions s JOIN club_staff u ON u.login=s.login WHERE s.digest=? AND s.expires>? AND u.active=1 AND u.generation=s.generation').bind(await hash(k),Date.now()).first();if(row)return row;}
 if(!await initialized(db)&&await legacy(r,env))return {login:'bootstrap',name:'Первоначальная настройка',role:'president',legacy:true};return null;}
export async function audit(db,actor,action){try{await db.prepare('INSERT INTO club_staff_log(at,actor,action) VALUES(?,?,?)').bind(Date.now(),actor.login,action).run();}catch(e){console.error('staff audit failed',e?.name);}}
async function limited(r,db){const bucket=Math.floor(Date.now()/300000);const ip=await hash(r.headers.get('CF-Connecting-IP')||'unknown');await db.prepare('DELETE FROM club_login_limits WHERE bucket < ?').bind(bucket-2).run();for(const [subject,max] of [['all',120],[ip,12]]){const result=await db.prepare('INSERT INTO club_login_limits(bucket,subject,attempts) VALUES(?,?,1) ON CONFLICT(bucket,subject) DO UPDATE SET attempts=attempts+1 WHERE attempts < ?').bind(bucket,subject,max).run();if(result.meta.changes!==1)return true;}return false;}
async function newSession(db,user){const k=random(),ttl=8*3600;await db.prepare('DELETE FROM club_sessions WHERE expires<=?').bind(Date.now()).run();await db.prepare('INSERT INTO club_sessions(digest,login,generation,expires) VALUES(?,?,?,?)').bind(await hash(k),user.login,user.generation,Date.now()+ttl*1000).run();return cookie(k,ttl);}
const publicUser=async(db,u)=>({login:u.login,name:u.name,role:u.role,permissions:permissions[u.role],mfa:!!await mfaRow(db,u.login)});
export async function accounts(r,env,{boundedJSON}){const db=env.CLUB_DB,url=new URL(r.url),p=url.pathname.replace(/\/$/,'');
 if(r.method==='GET'&&p==='/api/staff/status'){const a=await actorFor(r,env);return json({initialized:await initialized(db),user:a&&!a.legacy?await publicUser(db,a):null});}
 if(r.method==='GET'&&p==='/api/staff/users'){const a=await actorFor(r,env);if(!a||a.legacy||!can(a,'staff'))return fail('Нет доступа.',403);const users=(await db.prepare('SELECT u.login,u.name,u.role,u.active, EXISTS(SELECT 1 FROM club_staff_mfa m WHERE m.login=u.login) AS mfa FROM club_staff u ORDER BY u.role,u.login').all()).results;const log=(await db.prepare('SELECT at,actor,action FROM club_staff_log ORDER BY id DESC LIMIT 100').all()).results;return json({users,log});}
 if(r.method!=='POST')return fail('Метод не поддерживается.',405);
 if(r.headers.get('Origin')!==url.origin)return fail('Недопустимый источник.',403);
 if(!(r.headers.get('Content-Type')||'').startsWith('application/json'))return fail('Требуется JSON.',415);
 let b;try{b=await boundedJSON(r);if(!b||typeof b!=='object'||Array.isArray(b))throw Error();}catch{return fail('Неверные данные.');}
 if('login' in b)b.login=normalizeLogin(b.login);
 if(p==='/api/staff/setup'||p==='/api/staff/login'){
  if(await limited(r,db))return fail('Слишком много попыток. Попробуй через 5 минут.',429);
  if(p.endsWith('/setup')){if(!await legacy(r,env))return fail('Неверный ключ первоначальной настройки.',401);if(!loginOK(b.login)||!keyOK(b.key)||!nameOK(b.name))return fail('Логин: 3–32 латинские буквы, цифры, дефис или подчёркивание; проверь имя и ключ.');const res=await db.prepare("INSERT OR IGNORE INTO club_staff(login,name,role,digest) SELECT ?,?,'president',? WHERE NOT EXISTS (SELECT 1 FROM club_staff WHERE role='president')").bind(b.login,b.name.trim(),await passDigest(b.login,b.key)).run();if(res.meta.changes!==1)return fail('Президент уже создан. Войди новым ключом.',409);await audit(db,{login:b.login},'Создание президентского аккаунта');return json({ok:true},201);}
  if(!loginOK(b.login)||!keyOK(b.key))return fail('Неверный логин или ключ.',401);const u=await db.prepare('SELECT * FROM club_staff WHERE login=?').bind(b.login).first();if(!u||!u.active||!same(await passDigest(b.login,b.key),u.digest))return fail('Неверный логин или ключ.',401);const m=await mfaRow(db,u.login);if(m&&!await consume(db,env,u.login,m,b.code))return fail('Требуется новый шестизначный код из приложения-аутентификатора.',401);const c=await newSession(db,u);await audit(db,u,'Вход');return json({user:await publicUser(db,u)},200,{'Set-Cookie':c});
 }
 const a=await actorFor(r,env);if(!a||a.legacy)return fail('Войди в личный аккаунт.',401);
 if(p==='/api/staff/logout'){const k=sessionKey(r);if(keyOK(k))await db.prepare('DELETE FROM club_sessions WHERE digest=?').bind(await hash(k)).run();return json({ok:true},200,{'Set-Cookie':cookie('',0)});}
 if(p==='/api/staff/mfa'){
  if(await limited(r,db))return fail('Слишком много попыток.',429);
  if(!keyOK(b.oldKey))return fail('Нужен текущий личный ключ.');
  const u=await db.prepare('SELECT * FROM club_staff WHERE login=? AND active=1').bind(a.login).first();
  if(!u||!same(await passDigest(a.login,b.oldKey),u.digest))return fail('Неверный текущий ключ.',401);
  const m=await mfaRow(db,a.login);
  if(b.action==='enable'){
   if(m)return fail('Двухфакторная защита уже включена.',409);
   if(!/^[a-f0-9]{64}$/.test(env.MFA_ENCRYPTION_KEY||''))return fail('Сначала настрой MFA_ENCRYPTION_KEY в Cloudflare.',503);
   if(!secretOK(b.secret))return fail('Неверный секрет приложения.');
   const step=await matchingStep(b.secret,b.code);if(step===null)return fail('Неверный код приложения.',401);
   const res=await db.prepare('INSERT OR IGNORE INTO club_staff_mfa(login,sealed,last_step) SELECT login,?,? FROM club_staff WHERE login=? AND generation=? AND active=1 AND digest=?').bind(await seal(b.secret,a.login,env),step,a.login,u.generation,u.digest).run();
   if(res.meta.changes!==1)return fail('Настройки уже изменились. Войди снова.',409);
  }else if(b.action==='disable'){
   if(!m)return fail('Двухфакторная защита не включена.',409);
   if(!await consume(db,env,a.login,m,b.code))return fail('Нужен новый код приложения.',401);
   const res=await db.prepare('DELETE FROM club_staff_mfa WHERE login=? AND sealed=? AND EXISTS(SELECT 1 FROM club_staff WHERE login=? AND generation=? AND digest=? AND active=1)').bind(a.login,m.sealed,a.login,u.generation,u.digest).run();
   if(res.meta.changes!==1)return fail('Настройки уже изменились. Войди снова.',409);
  }else return fail('Неизвестное действие.');
  await audit(db,a,b.action==='enable'?'Включение 2FA':'Отключение 2FA');return json({ok:true},200,{'Set-Cookie':cookie('',0)});
 }
 if(p==='/api/staff/key'){if(!keyOK(b.oldKey)||!keyOK(b.key)||b.key===b.oldKey)return fail('Проверь ключи.');if(await limited(r,db))return fail('Слишком много попыток.',429);const old=await passDigest(a.login,b.oldKey);const u=await db.prepare('SELECT * FROM club_staff WHERE login=? AND active=1').bind(a.login).first();if(!u||!same(old,u.digest))return fail('Неверный текущий ключ.',401);const m=await mfaRow(db,a.login);if(m&&!await consume(db,env,a.login,m,b.code))return fail('Нужен новый код приложения.',401);const res=await db.prepare('UPDATE club_staff SET digest=?,generation=generation+1 WHERE login=? AND digest=? AND active=1 AND generation=?').bind(await passDigest(a.login,b.key),a.login,old,u.generation).run();if(res.meta.changes!==1)return fail('Неверный текущий ключ.',401);await audit(db,a,'Смена личного ключа');return json({ok:true},200,{'Set-Cookie':cookie('',0)});}
 if(p!=='/api/staff/users'||!can(a,'staff'))return fail('Нет доступа.',403);
 if(!loginOK(b.login))return fail('Логин: 3–32 латинские буквы, цифры, дефис или подчёркивание.');
 if(b.login===a.login)return fail('Нельзя изменить собственный аккаунт здесь.');
 if(b.action==='create'){if(!nameOK(b.name)||!roles.includes(b.role)||!keyOK(b.key))return fail('Проверь поля.');const res=await db.prepare('INSERT OR IGNORE INTO club_staff(login,name,role,digest) SELECT ?,?,?,? WHERE (SELECT COUNT(*) FROM club_staff)<100').bind(b.login,b.name.trim(),b.role,await passDigest(b.login,b.key)).run();if(res.meta.changes!==1)return fail('Логин занят или достигнут лимит аккаунтов.',409);}
 else if(b.action==='update'){if(!nameOK(b.name)||!roles.includes(b.role)||typeof b.active!=='boolean')return fail('Проверь поля.');const res=await db.prepare("UPDATE club_staff SET name=?,role=?,active=?,generation=generation+1 WHERE login=? AND role!='president'").bind(b.name.trim(),b.role,b.active?1:0,b.login).run();if(res.meta.changes!==1)return fail('Аккаунт не найден.',404);}
 else if(b.action==='reset'){if(!keyOK(b.key))return fail('Неверный ключ.');const res=await db.prepare("UPDATE club_staff SET digest=?,generation=generation+1 WHERE login=? AND role!='president'").bind(await passDigest(b.login,b.key),b.login).run();if(res.meta.changes!==1)return fail('Аккаунт не найден.',404);}
 else if(b.action==='resetMfa'){const res=await db.prepare("DELETE FROM club_staff_mfa WHERE login=? AND EXISTS(SELECT 1 FROM club_staff WHERE login=? AND role!='president')").bind(b.login,b.login).run();if(res.meta.changes!==1)return fail('Двухфакторная защита не включена или аккаунт не найден.',404);}
 else return fail('Неизвестное действие.');await audit(db,a,`Аккаунт ${b.login}: ${b.action}`);return json({ok:true});
}
