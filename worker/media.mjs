const LIMIT=512*1024, COUNT=200;
const route=/^\/api\/media\/([0-9a-f]{32})\.jpg$/;
const base={'Cache-Control':'no-store','Content-Type':'application/json; charset=utf-8','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow'};
const json=(obj,status=200)=>new Response(JSON.stringify(obj),{status,headers:base});
const fail=(error,status=400)=>json({error},status);
const pathFor=id=>`/api/media/${id}.jpg`;
export const isMediaPath=value=>typeof value==='string'&&route.test(value);
export const isMediaRoute=path=>path==='/api/admin/media'||path.startsWith('/api/media/');
async function readBytes(request){
 if(Number(request.headers.get('Content-Length')||0)>LIMIT)throw Error('Фото должно быть не больше 512 КБ.');
 const reader=request.body?.getReader();if(!reader)throw Error('Пустой файл.');
 let size=0;const chunks=[];
 while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>LIMIT){await reader.cancel();throw Error('Фото должно быть не больше 512 КБ.');}chunks.push(value);}
 const data=new Uint8Array(size);let offset=0;for(const c of chunks){data.set(c,offset);offset+=c.length;}return data;
}
// Check marker structure and dimensions of the browser-generated JPEG. This is not a full image decoder.
export function jpegSize(b){
 if(b.length<32||b[0]!==255||b[1]!==216||b[b.length-2]!==255||b[b.length-1]!==217)throw Error('Ожидается JPEG.');
 let i=2,dimensions=null;
 while(i<b.length-2){if(b[i++]!==255)throw Error('Неверная структура JPEG.');while(b[i]===255)i++;const m=b[i++];if(m===0||m===216||m===217||i+1>=b.length)throw Error('Неверная структура JPEG.');const n=b[i]*256+b[i+1];if(n<2||i+n>b.length-2)throw Error('Неверная структура JPEG.');
  if([192,193,194].includes(m)){if(n<8||dimensions||b[i+2]!==8)throw Error('Неподдерживаемый JPEG.');const height=b[i+3]*256+b[i+4],width=b[i+5]*256+b[i+6];if(!width||!height||width>1600||height>1600)throw Error('Размер изображения: максимум 1600 × 1600.');dimensions={width,height};}
  if(m===218){if(!dimensions||i+n>=b.length-2)throw Error('Неверный JPEG.');return dimensions;}i+=n;
 }
 throw Error('Неверный JPEG.');
}
const item=r=>({url:pathFor(r.id),width:r.width,height:r.height,createdAt:r.created_at});
export async function assertMediaReferences(content,db){
 const paths=[...content.news.map(x=>x.cover),...content.players.map(x=>x.photo),...content.matches.map(x=>x.poster)].filter(isMediaPath);
 if(!paths.length)return;
 const rows=(await db.prepare('SELECT id FROM club_media').all()).results;const valid=new Set(rows.map(r=>pathFor(r.id)));
 if(paths.some(p=>!valid.has(p)))throw Error('Изображение не найдено в медиатеке.');
}
export async function media(request,env,{allowed,canDelete=false,snapshot,canViewDraft=async()=>false}){
 const url=new URL(request.url),path=url.pathname.replace(/\/$/,'');const db=env.CLUB_DB;
 if(path==='/api/admin/media'){
  if(!await allowed(request,env))return fail('Неверный ключ доступа.',401);
  if(request.method==='GET'){const rows=(await db.prepare('SELECT id,width,height,created_at FROM club_media ORDER BY created_at DESC,id DESC LIMIT 200').all()).results;return json({items:rows.map(item),limit:COUNT});}
  if(request.method==='DELETE'){
   if(!canDelete)return fail('Удаление доступно только президенту.',403);
   if(request.headers.get('Origin')!==url.origin)return fail('Недопустимый источник.',403);
   const id=url.searchParams.get('id');if(!id||!/^([a-f0-9]{32})$/.test(id))return fail('Неверный ID фотографии.');
   const ref=pathFor(id);
   const r=await db.prepare(`DELETE FROM club_media WHERE id=? AND NOT EXISTS (SELECT 1 FROM (SELECT content FROM club_content UNION ALL SELECT content FROM club_content_history) c WHERE EXISTS (SELECT 1 FROM json_each(c.content,'$.news') n WHERE json_extract(n.value,'$.cover')=?) OR EXISTS (SELECT 1 FROM json_each(c.content,'$.players') p WHERE json_extract(p.value,'$.photo')=?) OR EXISTS (SELECT 1 FROM json_each(c.content,'$.matches') m WHERE json_extract(m.value,'$.poster')=?))`).bind(id,ref,ref,ref).run();
   return r.meta.changes===1?json({ok:true}):fail('Фото отсутствует или используется в опубликованных данных / архиве.',409);
  }
  if(request.method!=='POST')return fail('Метод не поддерживается.',405);
  if(request.headers.get('Origin')!==url.origin)return fail('Запрос должен исходить с сайта клуба.',403);
  if(request.headers.get('Content-Type')!=='image/jpeg')return fail('Требуется JPEG.',415);
  let bytes,dimensions;try{bytes=await readBytes(request);dimensions=jpegSize(bytes);}catch(e){return fail(e.message);}
  const id=crypto.randomUUID().replace(/-/g,''),createdAt=Date.now();
  const result=await db.prepare('INSERT INTO club_media (id,data,width,height,created_at) SELECT ?,?,?,?,? WHERE (SELECT COUNT(*) FROM club_media) < ?').bind(id,bytes.buffer,dimensions.width,dimensions.height,createdAt,COUNT).run();
  if(result.meta.changes!==1)return fail('Медиатека заполнена (200 фото). Обратись к разработчику.',409);
  return json({item:{url:pathFor(id),...dimensions,createdAt}},201);
 }
 const match=route.exec(path);if(!match)return fail('Фото не найдено.',404);
 if(!['GET','HEAD'].includes(request.method))return fail('Метод не поддерживается.',405);
 const row=await db.prepare('SELECT data FROM club_media WHERE id=?').bind(match[1]).first();if(!row)return fail('Фото не найдено.',404);
 const {content}=await snapshot(db);const ref=pathFor(match[1]);const published=content.news.some(n=>n.cover===ref)||content.players.some(p=>p.photo===ref)||content.matches.some(m=>m.poster===ref);if(!published&&!await canViewDraft())return fail('Фото не найдено.',404);
 const bytes=new Uint8Array(row.data); // D1 returns BLOB as an array; ArrayBuffer also works.
 const headers={'Content-Type':'image/jpeg','Content-Length':String(bytes.byteLength),'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow','Content-Security-Policy':"default-src 'none'; sandbox"};
 return new Response(request.method==='HEAD'?null:bytes,{headers});
}
