import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url));
const suites=['accounts','api','fans-295','history','league-33','profiles-331','president-34','simulator-34','career-35','manager-36','touchline-37','matchday-38','dugout-39','lights-310','duels-311','room-312','portraits-313','match-centre-31','media','pwa-293','rating-32','rc294','release-30','security-292','sports'];
for(const name of suites){
  const file=join(root,'admin-tools','test-'+name+'.mjs');
  const r=spawnSync(process.execPath,[file],{cwd:root,stdio:'inherit'});
  if(r.error||r.status!==0)throw r.error||Error('Не прошла проверка '+name+'.');
}
console.log('Готово. Успешно пройдены все локальные наборы проверок ('+suites.length+').');
