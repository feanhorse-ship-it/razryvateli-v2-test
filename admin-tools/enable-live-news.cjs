const fs=require('node:fs');const file='wrangler.jsonc';const original=fs.readFileSync(file,'utf8');
// Only accept a known route array; fail closed if config layout is unexpected.
const pattern=/"run_worker_first"\s*:\s*(\[[^\]]*\]|true)/g;const matches=[...original.matchAll(pattern)];if(matches.length!==1)throw Error('Не удалось однозначно определить assets.run_worker_first. Настройки не изменены.');
if(matches[0][1]==='true'){console.log('Worker уже обрабатывает все маршруты.');process.exit(0);}
let arr;try{arr=JSON.parse(matches[0][1].replace(/,\s*\]$/,']'));}catch{throw Error('Массив маршрутов содержит комментарии или иной формат. Настройки не изменены.');}
if(!arr.includes('/api/*')||!arr.every(x=>typeof x==='string'))throw Error('Неожиданный список маршрутов. Настройки не изменены.');
for(const r of ['/news/*','/sitemap.xml','/players/*','/images/match-poster.png'])if(!arr.includes(r))arr.push(r);if(arr.some(x=>x.startsWith('!')))throw Error('Есть исключения маршрутизации. Настройки не изменены.');
const next=original.replace(pattern,'"run_worker_first": '+JSON.stringify(arr));if(next!==original){fs.writeFileSync(file+'.before-live-news.bak',original,{flag:'w'});fs.writeFileSync(file,next);}console.log('Маршруты новостей включены; остальные настройки сохранены.');
