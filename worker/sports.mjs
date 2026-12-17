const baseHeaders={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow'};
const json=(data,status=200,extra={})=>new Response(JSON.stringify(data),{status,headers:{...baseHeaders,...extra}});
const error=(msg,status=400)=>json({error:msg},status);
const isInt=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const now=()=>Date.now();
const voterCookie='__Host-raz-voter';
const hex=bytes=>Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
async function sign(value,env){const enc=new TextEncoder();const key=await crypto.subtle.importKey('raw',enc.encode('raz-voter-v1:'+env.ADMIN_TOKEN),{name:'HMAC',hash:'SHA-256'},false,['sign']);return hex(await crypto.subtle.sign('HMAC',key,enc.encode(value)));}
async function voter(req,env){const raw=(req.headers.get('Cookie')||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(voterCookie+'='))?.slice(voterCookie.length+1);if(!raw||!/^([0-9a-f]{64})\.([0-9a-f]{64})$/.test(raw))return null;const [value,sig]=raw.split('.');const expected=await sign(value,env);let diff=0;for(let i=0;i<64;i++)diff|=sig.charCodeAt(i)^expected.charCodeAt(i);return diff===0?value:null;}
function newVoter(){return Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,'0')).join('');}
async function voterHash(value){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))),b=>b.toString(16).padStart(2,'0')).join('');}
const cookie=async(v,env)=>`${voterCookie}=${v}.${await sign(v,env)}; Path=/; Max-Age=31536000; Secure; HttpOnly; SameSite=Strict`;
async function readStats(db){return (await db.prepare('SELECT * FROM match_player_stats ORDER BY match_id, player_id').all()).results;}
async function readPolls(db,who,admin){const rows=(await db.prepare('SELECT p.*, EXISTS(SELECT 1 FROM club_poll_access a WHERE a.poll_id=p.id) AS coded FROM club_polls p ORDER BY opened_at DESC LIMIT 100').all()).results;const counts=(await db.prepare('SELECT poll_id,candidate_id,COUNT(*) AS votes FROM club_votes GROUP BY poll_id,candidate_id').all()).results;const mine=who?(await db.prepare('SELECT poll_id,candidate_id FROM club_votes WHERE voter=?').bind(who).all()).results:[];
return rows.map(r=>{const open=r.closed_at===null&&r.ends_at>now();const all=JSON.parse(r.candidates).map(c=>({...c,votes:counts.find(x=>x.poll_id===r.id&&x.candidate_id===c.id)?.votes||0}));const total=all.reduce((a,c)=>a+c.votes,0);const max=Math.max(0,...all.map(c=>c.votes));return {id:r.id,codeRequired:!!r.coded,kind:r.kind,label:r.label,subject:r.subject,endsAt:r.ends_at,open,total,candidates:admin||!open?all:all.map(({votes,...c})=>c),myVote:mine.find(x=>x.poll_id===r.id)?.candidate_id??null,winners:!open&&max>0?all.filter(c=>c.votes===max).map(c=>c.name):[]};});}
export function isSportsRoute(path){return ['/api/sports','/api/sports/vote','/api/admin/sports'].includes(path);}
export async function sports(request,env,{snapshot,allowed,boundedJSON,permit=()=>true}){
 const url=new URL(request.url),path=url.pathname.replace(/\/$/,'');const db=env.CLUB_DB;const admin=path==='/api/admin/sports';
 if(admin&&!await allowed(request,env))return error('Неверный ключ доступа.',401);
 if(request.method==='GET'&&(path==='/api/sports'||admin)){
  const enabled=typeof env.ADMIN_TOKEN==='string'&&env.ADMIN_TOKEN.length>=32;const existing=!admin&&enabled?await voter(request,env):null,v=existing||newVoter();const hash=!admin&&enabled?await voterHash(v):null;
  const [stats,polls,snap]=await Promise.all([readStats(db),readPolls(db,hash,admin),snapshot(db)]);
  const totals=new Map();for(const r of stats){const t=totals.get(r.match_id)||{goals:0,assists:0};t.goals+=r.goals;t.assists+=r.assists;totals.set(r.match_id,t);}
  const playerIds=new Set(snap.content.players.map(p=>p.id));const validMatches=new Set(snap.content.matches.filter(m=>{const t=totals.get(m.id)||{goals:0,assists:0};const n=Number(m.score.split(':')[0]);return m.played&&t.goals<=n&&t.assists<=n;}).map(m=>m.id));const validStats=stats.filter(r=>playerIds.has(r.player_id)&&validMatches.has(r.match_id));
  return json({stats:admin?stats:validStats,omittedStats:stats.length-validStats.length,polls,players:snap.content.players.map(({id,name,number,slug})=>({id,name,number,slug})),matches:snap.content.matches.filter(m=>m.played).map(({id,opponent,date,score})=>({id,opponent,date,score}))},200,!admin&&enabled&&!existing?{'Set-Cookie':await cookie(v,env)}:{});
 }
 if(request.method!=='POST'||path==='/api/sports')return error('Метод не поддерживается.',405);
 if(request.headers.get('Origin')!==url.origin)return error('Недопустимый источник запроса.',403);
 if(!(request.headers.get('Content-Type')||'').startsWith('application/json'))return error('Требуется JSON.',415);
 let b;try{b=await boundedJSON(request);if(!b||typeof b!=='object'||Array.isArray(b))throw Error();}catch{return error('Неверные данные.');}
 if(path==='/api/sports/vote'){
  if(!env.ADMIN_TOKEN||env.ADMIN_TOKEN.length<32)return error('Голосования ещё не настроены.',503);const v=await voter(request,env);if(!v)return error('Обнови страницу и разреши cookie.',400);
  if(typeof b.pollId!=='string'||b.pollId.length>80||!isInt(b.candidateId,1,Number.MAX_SAFE_INTEGER))return error('Неверный голос.');
  const poll=await db.prepare('SELECT p.candidates,p.closed_at,p.ends_at,a.hashes FROM club_polls p LEFT JOIN club_poll_access a ON a.poll_id=p.id WHERE p.id=?').bind(b.pollId).first();
  if(!poll||!JSON.parse(poll.candidates).some(c=>c.id===b.candidateId))return error('Кандидат не найден.',404);
  if(poll.closed_at!==null||poll.ends_at<=now())return error('Голосование завершено.',409);
  // Soft abuse limit: five open-poll attempts; up to 120 for a coded poll per network/10 minutes.
  // HMAC hides raw IPs; bucket-specific hashes cannot be linked across windows.
  const bucket=Math.floor(now()/600000),ip=request.headers.get('CF-Connecting-IP')||'unknown';
  const subject=await sign(`vote-limit-v1:${bucket}:${b.pollId}:${ip}`,env);
  await db.prepare('DELETE FROM club_vote_limits WHERE bucket < ?').bind(bucket-6).run();
  const gate=await db.prepare('INSERT INTO club_vote_limits(bucket,subject,attempts) VALUES(?,?,1) ON CONFLICT(bucket,subject) DO UPDATE SET attempts=attempts+1 WHERE attempts<?').bind(bucket,subject,poll.hashes===null?5:120).run();
  if(gate.meta.changes!==1)return error('Слишком много попыток с этой сети. Попробуй через 10 минут.',429);
  let identity=await voterHash(v);
  if(poll.hashes!==null){const code=typeof b.code==='string'?b.code.trim().toLowerCase():'';if(!/^[a-f0-9]{32}$/.test(code))return error('Введи одноразовый код участника.',400);identity=await voterHash('club-code:'+b.pollId+':'+code);if(!JSON.parse(poll.hashes).includes(identity))return error('Код недействителен.',403);}
  const result=await db.prepare('INSERT OR IGNORE INTO club_votes (poll_id,voter,candidate_id) SELECT id,?,? FROM club_polls WHERE id=? AND closed_at IS NULL AND ends_at>?').bind(identity,b.candidateId,b.pollId,now()).run();
  return result.meta.changes===1?json({ok:true}):error('Голос уже принят или голосование завершено.',409);
 }
 if(admin&&!permit(['saveStat','deleteStat'].includes(b.action)?'stats':'polls'))return error('Нет прав на это действие.',403);
 const {content}=await snapshot(db);
 if(b.action==='saveStat'||b.action==='deleteStat'){
  if(!isInt(b.matchId,1,Number.MAX_SAFE_INTEGER)||!isInt(b.playerId,1,Number.MAX_SAFE_INTEGER)||!isInt(b.revision,0,Number.MAX_SAFE_INTEGER))return error('Неверные идентификаторы.');
  if(b.action==='deleteStat'){
   const r=await db.prepare('DELETE FROM match_player_stats WHERE match_id=? AND player_id=? AND revision=?').bind(b.matchId,b.playerId,b.revision).run();return r.meta.changes===1?json({ok:true}):error('Запись уже изменена.',409);
  }
  const m=content.matches.find(m=>m.id===b.matchId&&m.played),p=content.players.find(p=>p.id===b.playerId);
  if(!m||!p||!isInt(b.goals,0,99)||!isInt(b.assists,0,99)||!isInt(b.yellow,0,2)||!isInt(b.red,0,1))return error('Нужны завершённый матч, игрок и корректные показатели.');
  const score=Number(m.score.split(':')[0]);const existing=(await db.prepare('SELECT COALESCE(SUM(goals),0) AS goals, COALESCE(SUM(assists),0) AS assists FROM match_player_stats WHERE match_id=? AND player_id<>?').bind(m.id,p.id).first());if(existing.goals+b.goals>score||existing.assists+b.assists>score)return error('Сумма голов или передач превышает счёт команды.',409);
  const args=[p.name,`${m.date} · ${m.opponent}`,b.goals,b.assists,b.yellow,b.red];
  const r=b.revision===0?await db.prepare('INSERT OR IGNORE INTO match_player_stats (player_name,match_label,goals,assists,yellow,red,match_id,player_id) SELECT ?,?,?,?,?,?,?,? WHERE (SELECT COALESCE(SUM(goals),0) FROM match_player_stats WHERE match_id=? AND player_id<>?)+?<=? AND (SELECT COALESCE(SUM(assists),0) FROM match_player_stats WHERE match_id=? AND player_id<>?)+?<=?').bind(...args,m.id,p.id,m.id,p.id,b.goals,score,m.id,p.id,b.assists,score).run():await db.prepare('UPDATE match_player_stats SET player_name=?,match_label=?,goals=?,assists=?,yellow=?,red=?,revision=revision+1 WHERE match_id=? AND player_id=? AND revision=? AND (SELECT COALESCE(SUM(goals),0) FROM match_player_stats WHERE match_id=? AND player_id<>?)+?<=? AND (SELECT COALESCE(SUM(assists),0) FROM match_player_stats WHERE match_id=? AND player_id<>?)+?<=?').bind(...args,m.id,p.id,b.revision,m.id,p.id,b.goals,score,m.id,p.id,b.assists,score).run();
  return r.meta.changes===1?json({ok:true}):error('Запись уже изменена. Обнови данные.',409);
 }
 if(b.action==='openPoll'){
  if(!['match','golden'].includes(b.kind)||!isInt(b.endsAt,now()+60_000,now()+32*86400_000)||!Array.isArray(b.candidateIds)||b.candidateIds.length<2||b.candidateIds.length>100||new Set(b.candidateIds).size!==b.candidateIds.length)return error('Выбери минимум двух кандидатов и срок до 32 дней.');
  const candidates=b.candidateIds.map(id=>content.players.find(p=>p.id===id));if(candidates.some(p=>!p))return error('Кандидат отсутствует в составе.');
  let subject,label;
  if(b.kind==='match'){const m=content.matches.find(m=>m.id===b.matchId&&m.played);if(!m)return error('Выбери завершённый матч.');subject=String(m.id);label=`Игрок матча · ${m.opponent} · ${m.date}`;}
  else{if(typeof b.month!=='string'||!/^20\d{2}-(0[1-9]|1[0-2])$/.test(b.month))return error('Выбери месяц.');subject=b.month;label=`Золотой разрыватель · ${b.month}`;}
  const id=crypto.randomUUID();const create=db.prepare('INSERT OR IGNORE INTO club_polls (id,kind,label,subject,candidates,opened_at,ends_at) VALUES (?,?,?,?,?,?,?)').bind(id,b.kind,label,subject,JSON.stringify(candidates.map(({id,name,number})=>({id,name,number}))),now(),b.endsAt);
  if(b.codeCount!==undefined&&b.codeCount!==0){if(!isInt(b.codeCount,2,100))return error('Количество кодов: от 2 до 100.');const codes=Array.from({length:b.codeCount},()=>newVoter().slice(0,32));const hashes=await Promise.all(codes.map(c=>voterHash('club-code:'+id+':'+c)));const [r]=await db.batch([create,db.prepare('INSERT INTO club_poll_access(poll_id,hashes) SELECT id,? FROM club_polls WHERE id=?').bind(JSON.stringify(hashes),id)]);return r.meta.changes===1?json({ok:true,codes,pollId:id}):error('Голосование уже создано.',409);}
  const r=await create.run();return r.meta.changes===1?json({ok:true}):error('Голосование по этому матчу или месяцу уже создано.',409);
 }
 if(b.action==='closePoll'){
  if(typeof b.pollId!=='string'||b.pollId.length>80)return error('Неверный ID.');
  const r=await db.prepare('UPDATE club_polls SET closed_at=? WHERE id=? AND closed_at IS NULL AND ends_at>?').bind(now(),b.pollId,now()).run();return r.meta.changes===1?json({ok:true}):error('Голосование уже закрыто.',409);
 }
 return error('Неизвестное действие.');
}
