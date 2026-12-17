/* Local build only. Never contacts Cloudflare, modifies project dependencies or reads secrets. */
const fs=require('node:fs');
const {join,resolve}=require('node:path');
const os=require('node:os');
const {spawnSync}=require('node:child_process');
const root=resolve(__dirname,'..');
const files=['app','components','data','public','next.config.ts','tsconfig.json','postcss.config.mjs'];
for(const name of [...files,'app/page.tsx','components/Header.tsx','data/news.ts','public/images/crest.webp','worker/seed.mjs','worker/history.mjs']){
  if(!fs.existsSync(join(root,name)))throw Error('Не найден '+name+'. Распакуй обновление в корень существующего проекта.');
}
const out=join(root,'out');
if(fs.existsSync(out)&&(!fs.lstatSync(out).isDirectory()||fs.lstatSync(out).isSymbolicLink()))throw Error('Проверь каталог out.');
const work=fs.mkdtempSync(join(os.tmpdir(),'raz-build-33-'));
const stamp=String(Date.now());
const staging=join(root,'.raz-33-'+stamp);
const backup=join(root,'out.before-33-'+stamp);
function npm(...args){
  const win=process.platform==='win32';
  const cmd=win?'npm.cmd':'npm';
  const result=spawnSync(cmd,args,{cwd:work,stdio:'inherit',shell:win,env:{...process.env,NEXT_TELEMETRY_DISABLED:'1'}});
  if(result.error||result.status!==0)throw result.error||Error('Не выполнено npm '+args.join(' ')+'. Старый out сохранён.');
}
function copy(src,dest){
  fs.cpSync(src,dest,{recursive:true,errorOnExist:true,force:false,filter:path=>{
    if(fs.lstatSync(path).isSymbolicLink())throw Error('Проверь символьную ссылку '+path);
    return true;
  }});
}
try{
  for(const name of files)copy(join(root,name),join(work,name));
  fs.copyFileSync(join(__dirname,'build-33','manifest.json'),join(work,'package.json'));
  fs.copyFileSync(join(__dirname,'build-33','lock.json'),join(work,'package-lock.json'));
  npm('ci','--include=dev','--no-fund','--no-audit','--ignore-scripts');
  npm('audit');
  npm('run','build');
  for(const file of ['index.html','fans/league/index.html','fans/president/index.html','images/cup34.svg','matches/index.html','admin/index.html','admin/league/index.html','admin/league/office.js','_headers','images/crest.webp']){
    if(!fs.existsSync(join(work,'out',file)))throw Error('В сборке отсутствует '+file);
  }
  copy(join(work,'out'),staging);
  const old=fs.existsSync(out);
  if(old)fs.renameSync(out,backup);
  try{fs.renameSync(staging,out);}
  catch(e){if(old&&!fs.existsSync(out))fs.renameSync(backup,out);throw e;}
  if(old)console.log('Предыдущая сборка сохранена в '+backup);
  console.log('Готово. Новый сайт собран в out. База и публикация не менялись.');
}finally{
  fs.rmSync(work,{force:true,recursive:true,maxRetries:3});
}
