import {nickname,blockMessage} from './league-office.mjs';
/** Fan identities are separate from staff, editorial profiles and voting cookies. */
const COOKIE = '__Host-raz-tribune';
const LIFE = 30 * 86400;
const aliases = ['Петроградец', 'Синий лис', 'Золотой мост', 'Белая ночь', 'Кричалкин', 'Двенадцатый', 'Форвард с Невы', 'Тренер с трибуны'];
const months = 'января февраля марта апреля мая июня июля августа сентября октября ноября декабря'.split(' ');
const headers = {
  'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'private, no-store',
  'X-Robots-Tag': 'noindex, nofollow', 'X-Content-Type-Options': 'nosniff'
};
const reply = (value, status=200, token) => new Response(JSON.stringify(value), {
  status, headers: {...headers,...(token===undefined ? {} : {
    'Set-Cookie': COOKIE+'='+token+'; Secure; HttpOnly; SameSite=Strict; Path=/; Max-Age='+(token?LIFE:0)
  })}
});
const fail = (error,status=400) => reply({error},status);
const hex = raw => Array.from(new Uint8Array(raw), b=>b.toString(16).padStart(2,'0')).join('');
const random = n => hex(crypto.getRandomValues(new Uint8Array(n)));
const encode = value => new TextEncoder().encode(value);
const hash = async (type,value) => hex(await crypto.subtle.digest('SHA-256',encode('fan33/'+type+'/'+value)));
const validInt = (n,min,max=Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(n) && n>=min && n<=max;
const normalizeKey = key => typeof key==='string' ? key.replace(/[\s-]/g,'').toLowerCase() : '';
const loginHash = key => /^[0-9a-f]{32}$/.test(key) ? hash('key',key) : '';
export async function session(request) {
  const part=(request.headers.get('Cookie')||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(COOKIE+'='));
  const value=part?.slice(COOKIE.length+1);
  return value && /^[a-f0-9]{64}$/.test(value) ? hash('session',value) : '';
}
export function kickoff(match) {
  const [day,month,year] = match.date.split(' ');
  const [hours,minutes] = match.time.split(':');
  const index = months.indexOf(month);
  return index<0 ? NaN : Date.UTC(+year,index,+day,+hours-3,+minutes);
}
const isOpen=(m,now)=>!m.played && !m.live && !m.archived && kickoff(m)>now;

// Only short-lived HMACs of network buckets are stored. No raw address in D1.
async function throttle(request,env,scope,limit) {
  const db=env.CLUB_DB, bucket=Math.floor(Date.now()/600000);
  const key=await crypto.subtle.importKey('raw',encode(env.ADMIN_TOKEN),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  const ip=request.headers.get('CF-Connecting-IP')||'local';
  const tag=hex(await crypto.subtle.sign('HMAC',key,encode('fan33/'+scope+'/'+bucket+'/'+ip)));
  const [,r]=await db.batch([
    db.prepare('DELETE FROM fan33_limits WHERE bucket < ?').bind(bucket-1),
    db.prepare(`INSERT INTO fan33_limits(bucket,subject,attempts) VALUES(?,?,1)
      ON CONFLICT(bucket,subject) DO UPDATE SET attempts=attempts+1 WHERE attempts<?`).bind(bucket,tag,limit)
  ]);
  return r.meta.changes===1;
}

const leaderboard=`WITH totals AS (
  SELECT f.id,f.alias,v.badge,COUNT(p.points) games,SUM(p.points) points,
    SUM(CASE WHEN p.points=3 THEN 1 ELSE 0 END) exact
  FROM fan33_members f JOIN fan33_points p ON p.member_id=f.id
  JOIN fan34_directory v ON v.member_id=f.id
  WHERE f.listed=1 AND v.blocked_until<=? AND p.points IS NOT NULL GROUP BY f.id
), ranked AS (
  SELECT *,RANK() OVER(ORDER BY points DESC,exact DESC) place,
    ROW_NUMBER() OVER(ORDER BY points DESC,exact DESC,id) row_no FROM totals
)
SELECT id,alias,badge,games,points,exact,place FROM ranked
WHERE row_no<=50 OR id=(SELECT id FROM fan33_members WHERE session_hash=? AND expires>?)
ORDER BY row_no`;

async function dashboard(db,digest) {
  const now=Date.now();
  // One snapshot for schedule, own predictions, consent and standings.
  const [calendar,account,picks,table]=await db.batch([
    db.prepare("SELECT revision,json_extract(content,'$.matches') matches FROM club_content WHERE id=1"),
    db.prepare(`SELECT f.id,f.alias,f.listed,v.version,v.badge,v.decision,
      CASE WHEN v.request_until>?1 THEN v.request_role END AS pending,
      CASE WHEN v.request_until>?1 THEN v.request_code END AS code,
      CASE WHEN v.request_until>?1 THEN v.request_until END AS deadline
      FROM fan33_members f JOIN fan34_directory v ON v.member_id=f.id
      WHERE session_hash=?2 AND expires>?1 AND v.blocked_until<=?1`).bind(now,digest),
    db.prepare(`SELECT match_id,club,rival,version,points FROM fan33_points
      WHERE member_id=(SELECT id FROM fan33_members WHERE session_hash=? AND expires>?)`).bind(digest,now),
    db.prepare(leaderboard).bind(now,digest,now)
  ]);
  const row=calendar.results[0], me=account.results[0];
  const mine=new Map(picks.results.map(({match_id,...rest})=>[match_id,rest]));
  const matches=[];
  for(const m of JSON.parse(row?.matches||'[]')) {
    const pick=mine.get(m.id);
    if(!pick && !isOpen(m,now)) continue;
    const {id,slug,date,time,opponent,stadium,home}=m;
    matches.push({id,slug,date,time,opponent,stadium,home,start:kickoff(m),open:isOpen(m,now),
      status:m.played?'final':m.archived?'archived':m.live?'live':isOpen(m,now)?'open':'waiting',
      result:m.played?m.score:null,pick:pick??null});
  }
  matches.sort((a,b)=>a.start-b.start||a.id-b.id);
  return reply({now,revision:row?.revision??0,aliases,me:me?{...me,listed:!!me.listed}:null,matches,leaders:table.results});
}

async function enroll(db,body,create) {
  const secret=create?random(16):normalizeKey(body.key);
  const login=await loginHash(secret);
  const token=random(32), digest=await hash('session',token), expiry=Date.now()+LIFE*1000;
  if(create) {
    const nick=nickname(body.alias);
    if(!nick||typeof body.listed!=='boolean')return fail(nickError);
    // The overlap check and the profile insert share one D1 transaction.
    const [created]=await db.batch([
      db.prepare(`INSERT INTO fan33_members(alias,login_hash,session_hash,expires,listed)
        SELECT ?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM fan331_profiles WHERE nick_key=?)`)
        .bind(nick.alias,login,digest,expiry,+body.listed,nick.key),
      db.prepare(`INSERT INTO fan331_profiles(member_id,nick_key)
        SELECT id,? FROM fan33_members WHERE login_hash=? AND session_hash=?`).bind(nick.key,login,digest)
    ]);
    if(!created.meta.changes)return fail('Этот ник уже занят. Выбери другой.',409);
    return reply({key:secret.match(/.{4}/g).join('-')},201,token);
  }
  const r=await db.prepare(`UPDATE fan33_members SET session_hash=?,expires=? WHERE login_hash=?
    AND EXISTS (SELECT 1 FROM fan331_profiles WHERE member_id=fan33_members.id AND blocked_until<=?)`)
    .bind(digest,expiry,login,Date.now()).run();
  if(r.meta.changes)return reply({ok:true},200,token);
  const blocked=await db.prepare(`SELECT m.id,p.blocked_until,p.reason FROM fan33_members m
    JOIN fan331_profiles p ON p.member_id=m.id WHERE login_hash=? AND blocked_until>?`).bind(login,Date.now()).first();
  return blocked?fail(blockMessage(blocked),403):fail('Не удалось войти. Проверь ключ болельщика.',401);
}

const nickError='Ник от 3 до 20 знаков, хотя бы одна буква. Начни и закончи буквой или цифрой. Служебные названия заняты.';
async function editProfile(db,digest,member,b,action) {
  const now=Date.now();
  if(!validInt(b.version,1)||b.version!==member.version)return fail('Профиль обновлён. Проверь данные и повтори действие.',409);
  const where=`member_id=? AND version=? AND blocked_until<=? AND EXISTS
    (SELECT 1 FROM fan33_members f WHERE f.id=member_id AND f.session_hash=? AND f.expires>?)`;
  const args=[member.id,b.version,now,digest,now];
  const clear='request_role=NULL,request_code=NULL,request_until=0';
  if(action==='/rename'){
    const nick=nickname(b.alias);
    if(!nick)return fail(nickError);
    if(nick.alias===member.alias)return reply({ok:true});
    const [r]=await db.batch([
      db.prepare(`UPDATE fan33_members SET alias=? WHERE id=? AND session_hash=? AND expires>?
        AND EXISTS(SELECT 1 FROM fan331_profiles WHERE member_id=? AND version=? AND blocked_until<=?)
        AND NOT EXISTS(SELECT 1 FROM fan331_profiles WHERE nick_key=? AND member_id<>?)`)
        .bind(nick.alias,member.id,digest,now,member.id,b.version,now,nick.key,member.id),
      db.prepare(`UPDATE fan331_profiles SET nick_key=?,badge=NULL,decision=NULL,${clear},version=version+1
        WHERE ${where} AND EXISTS(SELECT 1 FROM fan33_members WHERE id=member_id AND alias=?)`)
        .bind(nick.key,...args,nick.alias)
    ]);
    return r.meta.changes?reply({ok:true}):fail('Ник занят или профиль изменился. Проверь данные.',409);
  }
  if(action==='/request'){
    if(!['player','staff'].includes(b.role))return fail('Выбери роль в клубе.');
    const code=random(5).toUpperCase();
    const r=await db.prepare(`UPDATE fan331_profiles SET request_role=?,request_code=?,request_until=?,
      decision=NULL,version=version+1 WHERE ${where} AND badge IS NULL AND request_until<=? AND NOT EXISTS(SELECT 1 FROM fan34_presidency WHERE member_id=fan331_profiles.member_id)`)
      .bind(b.role,code,now+86400000,...args,now).run();
    return r.meta.changes?reply({ok:true}):fail('Заявка уже подана или роль подтверждена.',409);
  }
  const r=await db.prepare(`UPDATE fan331_profiles SET ${clear},version=version+1 WHERE ${where} AND request_role IS NOT NULL`)
    .bind(...args).run();
  return r.meta.changes?reply({ok:true}):fail('Заявка уже рассмотрена.',409);
}

async function savePick(db,digest,b) {
  if(!validInt(b.matchId,1)||!validInt(b.club,0,99)||!validInt(b.rival,0,99)
    ||!validInt(b.version,0)||!validInt(b.revision,1)) return fail('Укажи целый счёт от 0 до 99 для каждой команды.');
  const row=await db.prepare("SELECT revision,json_extract(content,'$.matches') matches FROM club_content WHERE id=1").first();
  if(!row||row.revision!==b.revision) return fail('Календарь обновился. Проверь матч и повтори прогноз.',409);
  const match=JSON.parse(row.matches).find(m=>m.id===b.matchId);
  if(!match||!isOpen(match,Date.now())) return fail('Приём прогнозов на этот матч закрыт.',409);
  // Recheck the session, fixture revision, database clock and edit version at commit.
  const r=await db.prepare(`INSERT INTO fan33_picks(member_id,match_id,club,rival)
    SELECT f.id,?,?,? FROM fan33_members f JOIN club_content c ON c.id=1
    WHERE f.session_hash=? AND f.expires>unixepoch()*1000 AND c.revision=? AND unixepoch()*1000<?
      AND (?=0 OR EXISTS (SELECT 1 FROM fan33_picks WHERE member_id=f.id AND match_id=? AND version=?))
    ON CONFLICT(member_id,match_id) DO UPDATE
    SET club=excluded.club,rival=excluded.rival,version=fan33_picks.version+1
    WHERE fan33_picks.version=?`)
    .bind(b.matchId,b.club,b.rival,digest,b.revision,kickoff(match),b.version,b.matchId,b.version,b.version).run();
  return r.meta.changes===1 ? reply({ok:true}) : fail('Время вышло или данные уже изменились. Проверь сохранённый прогноз.',409);
}

export async function league(request,env,boundedJSON) {
  const url=new URL(request.url), db=env.CLUB_DB;
  const action=url.pathname.replace(/\/$/,'').slice('/api/league'.length);
  const digest=await session(request);
  if(!action && request.method==='GET') return dashboard(db,digest);
  if(request.method!=='POST') return fail('Метод не поддерживается.',405);
  if(request.headers.get('Origin')!==url.origin) return fail('Открой сайт клуба и повтори попытку.',403);
  if(request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase()!=='application/json')
    return fail('Требуется JSON.',415);
  let b;
  try { b=await boundedJSON(request,2048); } catch { return fail('Не удалось прочитать запрос.'); }
  if(!b||typeof b!=='object'||Array.isArray(b)) return fail('Неверные данные.');
  if(action==='/logout') {
    await db.prepare('UPDATE fan33_members SET session_hash=NULL,expires=0 WHERE session_hash=?').bind(digest).run();
    return reply({ok:true},200,'');
  }
  if(typeof env.ADMIN_TOKEN!=='string'||env.ADMIN_TOKEN.length<32) return fail('Кабинет временно недоступен.',503);
  const member=digest && await db.prepare(`SELECT f.id,f.alias,p.version FROM fan33_members f
    JOIN fan331_profiles p ON f.id=p.member_id WHERE f.session_hash=? AND f.expires>? AND p.blocked_until<=?`)
    .bind(digest,Date.now(),Date.now()).first();
  const auth=action==='/register'||action==='/login';
  if(auth&&member) return fail('Сначала выйди из текущего профиля.',409);
  if(!auth&&!member) return fail('Войди в кабинет болельщика.',401);
  const limit=action==='/register'?6:auth?25:120;
  if(!await throttle(request,env,auth?action:'member/'+member.id,limit)) return fail('Слишком много попыток. Попробуй через 10 минут.',429);
  if(auth) return enroll(db,b,action==='/register');
  if(['/rename','/request','/cancel'].includes(action))return editProfile(db,digest,member,b,action);
  if(action==='/pick') return savePick(db,digest,b);
  if(action==='/visibility'&&typeof b.listed==='boolean') {
    const r=await db.prepare('UPDATE fan33_members SET listed=? WHERE session_hash=? AND expires>?')
      .bind(+b.listed,digest,Date.now()).run();
    return r.meta.changes===1?reply({ok:true}):fail('Войди в кабинет заново.',401);
  }
  if(action==='/delete') {
    const key=await loginHash(normalizeKey(b.key));
    const r=await db.prepare('DELETE FROM fan33_members WHERE session_hash=? AND login_hash=? AND expires>?')
      .bind(digest,key,Date.now()).run();
    return r.meta.changes>0?reply({ok:true},200,''):fail('Для удаления введи свой ключ болельщика.',403);
  }
  return fail('Неизвестное действие.');
}
