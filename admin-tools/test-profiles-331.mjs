import assert from 'node:assert/strict';
import worker from '../worker/index.mjs';
import {origin,env,db,schema,call,get,content,publish} from './league-fixture.mjs';
import {nickname} from '../worker/league-office.mjs';

for(const name of ['#001','Ан','42','12345','Admin','АДМИН','пРЕЗидент','<html>','юзер\nфанат','А'.repeat(21),'__я','👑Клуб','JJ\u200BJJ']){
 assert.equal(nickname(name),null,name);
}
assert.equal(nickname('  Артём   21  ').key,'артем 21');
const path='/api/admin/league';
async function req(route,cookie='',body,status=200,extra={}){
 const res=await worker.fetch(new Request(origin+route,{method:body?'POST':'GET',
  headers:{Origin:origin,Cookie:cookie,'Content-Type':'application/json',...extra},body:body?JSON.stringify(body):undefined}),env);
 const data=await res.json();
 assert.equal(res.status,status,route+' '+(data.error||''));
 return {data,cookie:(res.headers.get('Set-Cookie')||'').split(';')[0]};
}
const access={Authorization:'Bearer '+env.ADMIN_TOKEN};
await req(path,'',null,403,access);
const president={login:'chief',key:'a'.repeat(64),name:'Chief'};
await req('/api/staff/setup','',president,201,access);
const chief=(await req('/api/staff/login','',president)).cookie;
const users={};
for(const [i,role] of ['admin','moderator','press','statistician','coach'].entries()){
 const person={login:role,key:String(i+1).repeat(64),role,name:role};
 await req('/api/staff/users',chief,{action:'create',...person});
 users[role]=(await req('/api/staff/login','',person)).cookie;
 if(role!=='admin'){
  await req(path,users[role],null,403);
  await req(path,users[role],{action:'block',id:1,version:1,reason:'test',days:7},403);
 }
}
const admin=users.admin;
// Backfill preserves the duplicate labels that were valid in 3.3.
for(const hash of ['old1','old2'])db.prepare("INSERT INTO fan33_members(alias,login_hash,expires) VALUES ('Белая ночь',?,0)").run(hash);
schema('-3.3.1');schema('-3.3.1');
assert.equal((await req(path+'?q='+encodeURIComponent('БЕЛАЯ'),chief)).data.items.length,2);
await call('register',{alias:'белая НОЧЬ',listed:true},'',409);
const user=await call('register',{alias:'Артём_21',listed:true,badge:'staff',role:'admin'},'',201);
const fan=user.cookie;
const me=async(c=fan)=>(await get(c)).me;
const id=(await me()).id;
assert.equal((await me()).badge,null);
await req(path,fan,null,403);
await call('register',{alias:'аРтеМ_21',listed:false},'',409);
await call('register',{alias:'Ник занят',listed:false},'',201);
await call('rename',{alias:'Ник занят',version:1},fan,409);
await call('rename',{alias:'Мой ФК',version:1},fan);
assert.equal((await me()).alias,'Мой ФК');
await call('rename',{alias:'Устаревший',version:1},fan,409);
const pick={club:2,rival:1,matchId:1,revision:1,version:0};
await call('pick',pick,fan);
Object.assign(content.matches[0],{played:true,score:'2:1'});publish();
assert.equal((await get()).leaders[0].points,3);
async function request(role){
 await call('request',{role,version:(await me()).version},fan);
 return me();
}
await call('request',{role:'admin',version:2},fan,400);
const player=await request('player');
const board=(await req(path+'?filter=pending',admin)).data;
assert.equal(board.items[0].id,id);assert.equal(board.counts.pending,1);
assert.ok(!JSON.stringify(board).includes(player.code));
assert.ok(!JSON.stringify(await get()).includes(player.code));
assert.ok(!JSON.stringify(board).includes(user.json.key));
assert.equal((await req(path+'?q=%230003',admin)).data.items[0].alias,'Мой ФК');
const approve={action:'approve',id,version:player.version,role:'player',code:player.code};
await req(path,admin,approve,403,{Origin:'https://other.example'});
await req(path,admin,{...approve,role:'staff'},409);
await req(path,admin,{...approve,code:'XXXXXXXXXX'},400);
await req(path,admin,approve);
await req(path,chief,approve,409);
assert.equal((await get()).leaders[0].badge,'player');
await call('request',{role:'staff',version:(await me()).version},fan,409);
await req(path,chief,{action:'revoke',id,version:(await me()).version});
assert.equal((await me()).badge,null);
const staff=await request('staff');
await req(path,chief,{action:'reject',id,version:staff.version});
assert.equal((await me()).decision,'rejected');
const again=await request('staff');
await call('cancel',{version:again.version},fan);
assert.equal((await me()).code,null);
const expired=await request('player');
db.prepare('UPDATE fan331_profiles SET request_until=1 WHERE member_id=?').run(id);
await req(path,admin,{...approve,code:expired.code,version:expired.version},409);
assert.equal((await me()).pending,null);
const accepted=await request('staff');
await req(path,chief,{...approve,role:'staff',code:accepted.code,version:accepted.version});
assert.equal((await me()).badge,'staff');
assert.equal((await get()).leaders[0].badge,'staff');
await call('rename',{alias:'Новый ник',version:(await me()).version},fan);
assert.equal((await me()).badge,null);
assert.equal((await get()).leaders[0].points,3);
const active=await request('player');
const ban={id,action:'block',reason:'Нарушение правил',days:7,version:active.version};
await req(path,chief,{...ban,days:-1},400);
await req(path,admin,{...ban,reason:' '},400);
await req(path,admin,ban);
assert.equal((await me()),null);
assert.equal((await get()).leaders.length,0);
assert.ok(!JSON.stringify(await get()).includes(ban.reason));
await call('pick',{...pick,matchId:2,revision:2},fan,401);
await call('visibility',{listed:true},fan,401);
assert.match((await call('login',user.json,'',403)).json.error,/Нарушение правил/);
const blocked=(await req(path+'?filter=blocked',chief)).data.items[0];
assert.equal(blocked.pending,null);
assert.equal(blocked.reason,ban.reason);
await req(path,chief,{action:'unblock',id,version:blocked.version});
const renewed=(await call('login',user.json)).cookie;
assert.equal((await me(renewed)).listed,false);
await call('visibility',{listed:true},renewed);
assert.equal((await get()).leaders[0].points,3);
await req(path,chief,{...ban,days:0,version:(await me(renewed)).version});
assert.match((await call('login',user.json,'',403)).json.error,/без срока/);
db.prepare('UPDATE fan331_profiles SET blocked_until=1 WHERE member_id=?').run(id);
const last=(await call('login',user.json)).cookie;
await call('delete',user.json,last);
assert.equal(db.prepare('SELECT * FROM fan331_profiles WHERE member_id=?').get(id),undefined);
assert.equal(db.prepare("SELECT count(*) n FROM club_staff_log WHERE action LIKE 'Лига%'").get().n,7);
console.log('PASS 3.3.1: upgrade, nicknames, moderation roles, both badges, expiry, consent, suspension, session invalidation, private reasons, audit and preservation of points.');
