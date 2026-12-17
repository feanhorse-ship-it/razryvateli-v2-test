// Offline recovery preparation. Does NOT connect to Cloudflare or execute SQL.
// Run only on a trusted device with the real Cloudflare account owner.
import {randomBytes,createHash} from 'node:crypto';
import {mkdirSync,writeFileSync,mkdtempSync} from 'node:fs';
import {homedir} from 'node:os';
import {join} from 'node:path';
const login=(process.argv[2]||'').trim().toLowerCase();
if(!/^[a-z0-9][a-z0-9_-]{2,31}$/.test(login)){console.error('Usage: node admin-tools/recover-president.mjs <president-login>');process.exit(1);}
const parent=join(homedir(),'razryvateli-private-backups');mkdirSync(parent,{recursive:true,mode:0o700});
const dir=mkdtempSync(join(parent,'recovery-'));const key=randomBytes(32).toString('hex');
const digest=createHash('sha256').update('raz-staff-v1:'+login+':'+key).digest('hex');
// All substitutions are restricted to ASCII login characters or hex. No raw key in SQL.
const sql=`UPDATE club_staff SET digest='${digest}', generation=generation+1 WHERE role='president' AND login='${login}';\nDELETE FROM club_staff_mfa WHERE login IN (SELECT login FROM club_staff WHERE role='president' AND login='${login}' AND digest='${digest}');\nDELETE FROM club_sessions WHERE login IN (SELECT login FROM club_staff WHERE role='president' AND login='${login}' AND digest='${digest}');\nINSERT INTO club_staff_log(at,actor,action) SELECT CAST(strftime('%s','now') AS INTEGER)*1000,login,'Восстановление президента через Cloudflare' FROM club_staff WHERE role='president' AND login='${login}' AND digest='${digest}';\n`;
writeFileSync(join(dir,'new-key.txt'),`Login: ${login}\nNew key: ${key}\n`,{mode:0o600,flag:'wx'});
writeFileSync(join(dir,'recover.sql'),sql,{mode:0o600,flag:'wx'});
console.log('PRIVATE directory:',dir);console.log('Save new-key.txt in a password manager; do not share it. The SQL has NOT been executed.');
console.log(`npx wrangler d1 execute CLUB_DB --config wrangler.jsonc --remote --file="${join(dir,'recover.sql')}"`);
console.log('Run only if the binding points to the intended beta database. Verify login, re-enable 2FA, delete BOTH recovery files.');
