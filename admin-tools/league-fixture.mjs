import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import worker from '../worker/index.mjs';
import seed from '../worker/seed.mjs';
import {kickoff} from '../worker/league.mjs';

export const db=new DatabaseSync(':memory:');
db.exec('PRAGMA foreign_keys=ON');
export const schema=name=>db.exec(readFileSync(new URL('../worker/schema'+name+'.sql',import.meta.url),'utf8'));
for(const version of ['','-2.5','-2.6','-2.7','-2.8','-2.9.2','-2.9.4'])schema(version);
const fixtures=[1,2,3,4,5].map(id=>({...seed.matches[0],id,slug:'match-'+id,opponent:'Команда '+id,
  date:'1 марта 2099',time:'00:15',played:false,score:'-',home:id!==2}));
assert.equal(kickoff(fixtures[0]),Date.parse('2099-02-28T21:15:00Z'));
export const content={...structuredClone(seed),matches:fixtures};
db.prepare('INSERT INTO club_content VALUES (1,1,?)').run(JSON.stringify(content));
const before=db.prepare('SELECT * FROM club_content').get();
schema('-3.3');schema('-3.3');schema('-3.3.1');schema('-3.3.1');schema('-3.4');schema('-3.4');
assert.deepEqual(db.prepare('SELECT * FROM club_content').get(),before);
export const publish=()=>db.prepare('UPDATE club_content SET content=?,revision=revision+1 WHERE id=1').run(JSON.stringify(content));

const adapter={
  prepare(sql){
    const statement=db.prepare(sql);let params=[];
    return {
      bind(...args){params=args;return this;},
      async first(){return statement.get(...params)??null;},
      async all(){
        const write=!statement.columns().length;
        if(write)return this.run();
        return {results:statement.all(...params),meta:{changes:0}};
      },
      async run(){
        const total=()=>db.prepare('SELECT total_changes() n').get().n;
        const before=total();statement.run(...params);
        return {results:[],meta:{changes:total()-before}};
      }
    };
  },
  async batch(statements){
    db.exec('BEGIN');
    try{const results=[];for(const stmt of statements)results.push(await stmt.all());db.exec('COMMIT');return results;}
    catch(e){db.exec('ROLLBACK');throw e;}
  }
};
export const origin='https://club.example',env={CLUB_DB:adapter,ADMIN_TOKEN:'test-only'.repeat(8)};
export async function call(action='',body,cookie='',status=200,extra={}){
  const res=await worker.fetch(new Request(origin+'/api/league'+(action?'/'+action:''),{
    method:body?'POST':'GET',headers:{Origin:origin,Cookie:cookie,'Content-Type':'application/json','CF-Connecting-IP':'192.0.2.9',...extra},
    body:body?JSON.stringify(body):undefined
  }),env);
  const json=await res.json();
  assert.equal(res.status,status,action+' '+(json.error??''));
  assert.match(res.headers.get('Cache-Control'),/no-store/);
  const raw=res.headers.get('Set-Cookie')||'';
  if(raw)for(const flag of ['Secure','HttpOnly','SameSite=Strict','Path=/'])assert.ok(raw.includes(flag));
  return {json,cookie:raw.split(';')[0]};
}
export const get=async c=>(await call('',null,c)).json;
