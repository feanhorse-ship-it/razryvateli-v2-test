import {office} from './league-office.mjs';
import {league,session as fanSession} from './league.mjs';
import {publicPage} from './public-pages.mjs';
import {isHistoryRoute,history} from './history.mjs';
import {accounts,isAccountRoute,actorFor,can,audit} from './accounts.mjs';
import {isMediaRoute,media,assertMediaReferences} from './media.mjs';
import {isSportsRoute,sports} from './sports.mjs';
import seed from './seed.mjs';
import {validateContent,playerDetailKeys,matchDetailKeys,ratingOverall} from './validate.mjs';
const MAX=700_000;
const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow'};
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers});
async function snapshot(db){const row=await db.prepare('SELECT revision, content FROM club_content WHERE id = 1').first();return row?{revision:row.revision,content:JSON.parse(row.content)}:{revision:0,content:seed};}
async function boundedJSON(request,limit=MAX){if(Number(request.headers.get('Content-Length')||0)>limit)throw new Error('Слишком большой объём данных.');const reader=request.body?.getReader();if(!reader)throw new Error('Пустой запрос.');let n=0;const chunks=[];while(true){const {value,done}=await reader.read();if(done)break;n+=value.length;if(n>limit){await reader.cancel();throw new Error('Слишком большой объём данных.');}chunks.push(value);}const result=new Uint8Array(n);let offset=0;for(const c of chunks){result.set(c,offset);offset+=c.length;}return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(result));}
export default {async fetch(request,env){const url=new URL(request.url);const path=url.pathname.replace(/\/$/,'');try{
if(!path.startsWith('/api/')){
 if(/^\/(?:players\/player[1-9]\.jpg|news\/news[1-3]\.jpg|images\/match-poster\.png)$/.test(path)){
  const {content}=await snapshot(env.CLUB_DB);const live=content.players.some(p=>p.photo===path)||content.news.some(n=>n.cover===path)||content.matches.some(m=>m.poster===path);
  if(!live&&!can(await actorFor(request,env),'media'))return new Response(null,{status:404,headers});
  const asset=await env.ASSETS.fetch(request);const h=new Headers(asset.headers);h.set('Cache-Control','no-store');h.set('X-Robots-Tag','noindex, nofollow');return new Response(asset.body,{status:asset.status,headers:h});
 }
 return (await publicPage(request,env,snapshot))||env.ASSETS.fetch(request);
}
if(path==='/api/league'||path.startsWith('/api/league/'))return await league(request,env,boundedJSON);
if(isAccountRoute(path))return await accounts(request,env,{boundedJSON});
const actor=path.startsWith('/api/admin/')?await actorFor(request,env):null;
if(path==='/api/admin/league')return await office(request,env,{actor,boundedJSON,fanSession});
if(isHistoryRoute(path))return await history(request,env,{actor,snapshot,boundedJSON});
const allowed=async()=>path==='/api/admin/media'?can(actor,'media'):can(actor,'stats')||can(actor,'polls');
if(isMediaRoute(path)){const response=await media(request,env,{allowed,canDelete:!actor?.legacy&&can(actor,'staff'),snapshot,canViewDraft:async()=>can(await actorFor(request,env),'media')});if(actor&&['POST','DELETE'].includes(request.method)&&response.ok)await audit(env.CLUB_DB,actor,request.method==='DELETE'?'Удаление фотографии':'Загрузка фотографии');return response;}
if(isSportsRoute(path)){const response=await sports(request,env,{snapshot,allowed,boundedJSON,permit:perm=>can(actor,perm)});if(actor&&request.method==='POST'&&response.ok)await audit(env.CLUB_DB,actor,'Изменение спортивных данных');return response;}
if(path==='/api/content'&&request.method==='GET')return json(await snapshot(env.CLUB_DB));
if(path!=='/api/admin/content')return json({error:'Не найдено.'},404);
if(!actor)return json({error:'Войди в личный аккаунт.'},401);
if(!['news','players','matches','fans'].some(p=>can(actor,p)))return json({error:'Нет доступа к редакции.'},403);
if(request.method==='GET')return json(await snapshot(env.CLUB_DB));
if(request.method!=='PUT')return json({error:'Метод не поддерживается.'},405);
if(request.headers.get('Origin')!==url.origin)return json({error:'Запрос должен исходить с сайта клуба.'},403);
if(!(request.headers.get('Content-Type')||'').startsWith('application/json'))return json({error:'Требуется JSON.'},415);
let data,content;const current=await snapshot(env.CLUB_DB);try{data=await boundedJSON(request);if(!Number.isSafeInteger(data.revision)||data.revision<0)throw new Error('Неверная версия данных.');if(current.revision!==data.revision)return json({error:'Данные уже изменены другим редактором.'},409);
// Older editors may omit new fields. Preserve them unless explicitly cleared.
if(data.content?.fans===undefined&&current.content.fans!==undefined)data.content.fans=current.content.fans;
if(Array.isArray(data.content?.players)){const previousPlayers=new Map(current.content.players.map(p=>[p.id,p]));for(const p of data.content.players){if(!p||typeof p!=='object')continue;const old=previousPlayers.get(p.id);if(old){for(const k of playerDetailKeys)if(p[k]===undefined&&old[k]!==undefined)p[k]=old[k];if(p.rating===undefined&&old.rating!==undefined)p.rating=old.rating;}
// History is exclusively server-managed, never accepted from an editor payload.
if(old?.ratingHistory)p.ratingHistory=old.ratingHistory;else delete p.ratingHistory;}}
if(Array.isArray(data.content?.matches)){const oldMatches=new Map(current.content.matches.map(m=>[m.id,m]));for(const m of data.content.matches){if(!m||typeof m!=='object')continue;const old=oldMatches.get(m.id);if(!old)continue;for(const k of matchDetailKeys)if(m[k]===undefined&&old[k]!==undefined){if((k==='live'||k==='liveScore')&&(m.played||m.archived||m.live===false))continue;m[k]=old[k];}}}
content=validateContent(data.content);await assertMediaReferences(content,env.CLUB_DB);}catch(e){return json({error:e.message||'Неверные данные.'},400);}
// Compare normalized records, including deletion and reordering; revision CAS below closes the race.
const previous=validateContent(current.content);for(const section of ['news','players','matches','fans'])if(!can(actor,section)&&JSON.stringify(content[section]??[])!==JSON.stringify(previous[section]??[]))return json({error:'Нет прав на изменение раздела '+section},403);
// Permissions have already been checked. Record only actual rating changes.
const previousPlayers=new Map(previous.players.map(p=>[p.id,p]));
for(const p of content.players){const old=previousPlayers.get(p.id);if(!p.rating){delete p.ratingHistory;continue;}if(JSON.stringify(p.rating)!==JSON.stringify(old?.rating)){const now={at:new Date().toISOString(),overall:ratingOverall(p.rating),category:p.rating.category};p.ratingHistory=[...(old?.ratingHistory??[]),now].slice(-20);}}
const text=JSON.stringify(content);if(new TextEncoder().encode(text).length>MAX)return json({error:'Слишком большой архив.'},413);
// Atomic optimistic concurrency check: no silent overwrite by another editor.
const result=data.revision===0?await env.CLUB_DB.prepare('INSERT OR IGNORE INTO club_content (id, revision, content) VALUES (1, 1, ?) RETURNING revision').bind(text).first():await env.CLUB_DB.prepare('UPDATE club_content SET revision = revision + 1, content = ? WHERE id = 1 AND revision = ? RETURNING revision').bind(text,data.revision).first();
if(!result||result.revision!==data.revision+1)return json({error:'Данные уже изменены другим редактором. Скачай черновик и обнови данные.'},409);
await audit(env.CLUB_DB,actor,`Публикация контента: версия ${data.revision+1}`);
return json({revision:data.revision+1,content});
}catch(e){const msg=String(e?.message||'');if(msg.includes('RC294_LINKED_MATCH'))return json({error:'Матч или игрок связан со статистикой или голосованием. Сначала исправь связанные записи.'},409);if(msg.includes('RC294_SCORE'))return json({error:'Сумма голов или передач превышает счёт Разрывателей. Проверь протокол.'},409);if(msg.includes('RC294_MEDIA'))return json({error:'Фотография отсутствует в медиатеке.'},409);console.error('club content request failed',e?.name||'Error');return json({error:'База данных недоступна. Проверь настройки Cloudflare.'},503);}}};
