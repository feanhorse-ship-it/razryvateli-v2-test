/* FC Razryvateli 3.0 — cache only a static, public offline notice. */
'use strict';
const PREFIX='razryvateli-pwa-offline-';
const CACHE=PREFIX+'300';
const OFFLINE='/pwa/offline.html';
// Allowlist top-level public navigations. No private routes, API, subresources,
// requests with query strings, votes, or Next RSC fetches enter this cache.
const PUBLIC=/^\/(?:|(?:news|matches|squad|about|museum|gallery|fans|stats|install|privacy|sponsors|entry)(?:\/[a-z0-9-]+)*\/?)$/i;
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 const response=await fetch(OFFLINE,{cache:'reload',credentials:'omit',redirect:'error'});
 if(!response.ok||!(response.headers.get('content-type')||'').includes('text/html'))throw new Error('Offline page unavailable');
 await cache.put(OFFLINE,response);
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith(PREFIX)&&name!==CACHE)await caches.delete(name);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||req.mode!=='navigate')return;
 const url=new URL(req.url);
 if(url.origin!==self.location.origin||url.search||!PUBLIC.test(url.pathname)||req.headers.has('authorization'))return;
 event.respondWith((async()=>{
  try{return await fetch(req);}
  catch{const cache=await caches.open(CACHE);return (await cache.match(OFFLINE))||new Response('Нет подключения к сайту. Попробуйте позже.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}});}
 })());
});
