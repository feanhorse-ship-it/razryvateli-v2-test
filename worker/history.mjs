import {can,audit} from './accounts.mjs';
import {validateContent} from './validate.mjs';
import {assertMediaReferences} from './media.mjs';
const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow'};
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers});
const fail=(error,status=400)=>json({error},status);
const positive=v=>Number.isSafeInteger(v)&&v>0;
export const isHistoryRoute=p=>p==='/api/admin/history'||p==='/api/admin/history/restore';
export async function history(request,env,{actor,snapshot,boundedJSON}){
 const db=env.CLUB_DB,url=new URL(request.url),path=url.pathname.replace(/\/$/,'');
 if(!actor||actor.legacy||!can(actor,'staff'))return fail('Архив доступен только президенту после входа в личный аккаунт.',403);
 if(request.method==='GET'&&path==='/api/admin/history'){
  const version=url.searchParams.get('revision');
  if(version!==null){
   if(!/^\d+$/.test(version)||!positive(Number(version)))return fail('Неверная версия.');
   const row=await db.prepare('SELECT revision,saved_at,content FROM club_content_history WHERE revision=?').bind(Number(version)).first();
   if(!row)return fail('Версия отсутствует в архиве.',404);
   return json({revision:row.revision,savedAt:row.saved_at,content:JSON.parse(row.content)});
  }
  const current=await snapshot(db);
  const versions=(await db.prepare('SELECT revision,saved_at FROM club_content_history ORDER BY revision DESC LIMIT 30').all()).results;
  return json({currentRevision:current.revision,versions:versions.map(v=>({revision:v.revision,savedAt:v.saved_at})),limit:30});
 }
 if(request.method!=='POST'||path!=='/api/admin/history/restore')return fail('Метод не поддерживается.',405);
 if(request.headers.get('Origin')!==url.origin)return fail('Недопустимый источник.',403);
 if(!(request.headers.get('Content-Type')||'').startsWith('application/json'))return fail('Требуется JSON.',415);
 let b;try{b=await boundedJSON(request);}catch{return fail('Неверные данные.');}
 if(!b||!positive(b.sourceRevision)||!positive(b.expectedRevision)||!positive(b.newsId))return fail('Неверная версия или ID новости.');
 const current=await snapshot(db);
 if(current.revision!==b.expectedRevision)return fail('Контент уже изменился. Обнови архив и проверь новость снова.',409);
 if(b.sourceRevision>=current.revision)return fail('Выбери более раннюю версию.');
 const row=await db.prepare('SELECT content FROM club_content_history WHERE revision=?').bind(b.sourceRevision).first();
 if(!row)return fail('Версия отсутствует в архиве.',404);
 let content;try{
  const old=validateContent(JSON.parse(row.content));
  const article=old.news.find(n=>n.id===b.newsId);if(!article)return fail('Новость отсутствует в выбранной версии.',404);
  // Only news is restored. Never reassign sports identities or roll back other tables.
  const currentNormalized=validateContent(current.content);
  const news=[...currentNormalized.news];const i=news.findIndex(n=>n.id===article.id);
  if(i>=0&&JSON.stringify(news[i])===JSON.stringify(article))return fail('Новость уже совпадает с архивной версией.',409);
  if(i>=0)news[i]=article;else news.unshift(article);
  // Reject duplicate slugs, missing media, invalid records, and excessively large publications.
  content=validateContent({...currentNormalized,news});await assertMediaReferences(content,db);
 }catch(e){return fail(e.message||'Восстановление невозможно.');}
 const text=JSON.stringify(content);if(new TextEncoder().encode(text).length>700000)return fail('Слишком большой объём данных.',413);
 // The trigger saves the new revision inside the very same SQLite statement.
 const result=await db.prepare('UPDATE club_content SET revision=revision+1,content=? WHERE id=1 AND revision=? RETURNING revision').bind(text,b.expectedRevision).first();
 if(!result||result.revision!==b.expectedRevision+1)return fail('Контент уже изменился. Обнови архив.',409);
 await audit(db,actor,`Восстановление новости #${b.newsId} из версии ${b.sourceRevision}: версия ${b.expectedRevision+1}`);
 return json({revision:b.expectedRevision+1,restoredNewsId:b.newsId});
}
