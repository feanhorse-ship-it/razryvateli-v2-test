const fs=require('node:fs');
const ts=(()=>{try{return require('typescript')}catch{return null}})();
const text=fs.readFileSync('wrangler.jsonc','utf8');
// Wrangler config is JSONC. Use the existing TypeScript package (no new dependency).
let config;
if(ts){const r=ts.parseConfigFileTextToJson('wrangler.jsonc',text);if(r.error)throw Error('Не удалось прочитать wrangler.jsonc.');config=r.config;}else config=JSON.parse(text);
if(config.name!=='fc-razryvateli-v2')throw Error('Остановись: основной конфиг должен указывать на fc-razryvateli-v2.');
const db=config.d1_databases?.find(x=>x.binding==='CLUB_DB');
if(!db||db.database_name!=='fc-razryvateli-v2-content'||!/^([a-f0-9]{8}-){1}[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(db.database_id||''))throw Error('Не найдена ожидаемая привязка существующей базы CLUB_DB. Не создавай новую базу.');
if(config.main!=='./worker/index.mjs'&&config.main!=='worker/index.mjs')throw Error('Неожиданный Worker main.');
if(!['./out','out'].includes(config.assets?.directory)||config.assets?.binding!=='ASSETS')throw Error('Неожиданные настройки статических файлов.');
if(process.argv.includes('--routes')){const a=config.assets.run_worker_first;if(a!==true&&(!Array.isArray(a)||!['/api/*','/news/*','/sitemap.xml','/players/*','/images/match-poster.png'].every(r=>a.includes(r))||a.some(r=>typeof r!=='string'||r.startsWith('!'))))throw Error('Маршрутизация не готова. Запусти enable-live-news.cjs.');}
console.log('Проверено: fc-razryvateli-v2, существующая привязка CLUB_DB и настройки Worker.');
