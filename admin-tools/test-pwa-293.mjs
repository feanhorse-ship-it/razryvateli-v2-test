import {readFileSync,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const manifest=JSON.parse(readFileSync('public/manifest.webmanifest','utf8'));
assert.equal(manifest.display,'standalone');assert.equal(manifest.scope,'/');assert.equal(manifest.start_url,'/');
for(const icon of manifest.icons){const buf=readFileSync('public'+icon.src);const size=icon.sizes.split('x').map(Number);assert.equal(buf.readUInt32BE(16),size[0]);assert.equal(buf.readUInt32BE(20),size[1]);}
assert(manifest.icons.some(i=>i.purpose==='maskable'&&i.sizes==='512x512'));
assert(existsSync('public/pwa/apple-touch-icon.png'));
const origin='https://club.example';const map=new Map();const events={};let fail=false,claimed=false,skipped=false;
const caches={async open(name){if(!map.has(name))map.set(name,new Map());const m=map.get(name);return {async put(k,v){m.set(k,v.clone())},async match(k){return m.get(k)?.clone()}}},async keys(){return [...map.keys()]},async delete(name){return map.delete(name)}};
const self={location:{origin},addEventListener(n,fn){events[n]=fn},async skipWaiting(){skipped=true},clients:{async claim(){claimed=true}}};
const fetch=async(req,opts)=>{if(fail)throw Error('offline');return new Response(typeof req==='string'?'Перерыв связи.':'LIVE:'+req.url,{headers:{'content-type':'text/html'}})};
vm.runInNewContext(readFileSync('public/sw.js','utf8'),{self,caches,fetch,URL,Response,Error});
async function life(name){let p;events[name]({waitUntil(value){p=value}});await p;}
await caches.open('unrelated');await caches.open('razryvateli-pwa-offline-292');await life('install');await life('activate');assert(skipped&&claimed);assert.deepEqual([...map.keys()].sort(),['razryvateli-pwa-offline-300','unrelated']);
function navigate(path,overrides={}){let result;events.fetch({request:{method:'GET',mode:'navigate',url:origin+path,headers:new Headers(),...overrides},respondWith(p){result=p}});return result;}
assert.match(await (await navigate('/')).text(),/^LIVE:/);assert.match(await (await navigate('/news/winter-training-2026/')).text(),/^LIVE:/);
for(const path of ['/admin/','/admin/staff/','/api/content','/api/admin/content','/api/polls','/pwa/offline.html','/news/?_rsc=abc','/entry/?kind=news&slug=abc','/news/%2e%2e/admin/','//admin/'])assert.equal(navigate(path),undefined,path);
assert.equal(navigate('/news/',{method:'POST'}),undefined);assert.equal(navigate('/news/',{mode:'cors'}),undefined);assert.equal(navigate('/news/',{headers:new Headers({authorization:'Bearer test'})}),undefined);assert.equal(navigate('/',{url:'https://other.example/'}),undefined);
fail=true;for(const path of ['/','/news/','/stats/','/install/'])assert.match(await (await navigate(path)).text(),/Перерыв связи/);
assert.deepEqual([...map.get('razryvateli-pwa-offline-300').keys()],['/pwa/offline.html']);
console.log('PASS: manifest, icon dimensions, public navigation network-first, offline fallback, excluded admin/API/RSC/query/auth/write/cross-origin requests, isolated cache lifecycle.');
