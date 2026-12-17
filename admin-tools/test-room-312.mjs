import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import seed from '../worker/seed.mjs';
const hook=registerHooks({resolve(spec,ctx,next){
 if(/^\.\/[a-z0-9]+$/.test(spec)&&ctx.parentURL?.includes('/fans/president/'))return next(spec+'.ts',ctx);
 return next(spec,ctx);
}});
const old=await import('../app/fans/president/duels.ts');
const g=await import('../app/fans/president/locker.ts');
const {motion,duration}=await import('../app/fans/president/play.ts');
const {metrics}=await import('../app/fans/president/analysis39.ts');
const {mismatch}=await import('../app/fans/president/alignment.ts');
const {moveNames,finalBall}=await import('../app/fans/president/highlights.ts');
const social=await import('../app/fans/president/room.ts');
hook.deregister();
const rows=g.catalog(seed.players);
const run=(s,...cmds)=>cmds.reduce((state,c)=>{const n=g.step(state,c);assert.notEqual(n,state,c);return n;},s);
const begin=s=>run(s,'choose:'+g.dilemma(s).options.findIndex(o=>o.cash>=0),'play:1');
const copy=s=>assert.deepEqual(g.restore(g.persist(s)),s);
function complete(s,fn=run){
 for(let k=0;k<2;k++)s=fn(s,g.command(g.planFor(s.live39),0));
 if(s.live39)s=fn(s,'corner:1');
 return s;
}
const raw=g.initial(23,rows);
assert.equal(g.step(raw,'room:1'),raw);
const start=run(raw,'coach:1');
const q=social.issue(start);
assert.equal(q.a.id,4);
assert.equal(q.b.id,8);
assert.equal(social.trust(start.room,4),50);
assert.equal(new Set(start.roster.map(p=>social.nature(p).celebrate)).size,9);
for(const bad of ['room:3','chat:8:1','chat:0:1','room:-1'])assert.equal(g.step(start,bad),start);
const pair=run(start,'room:2');
assert.equal(g.player(pair,8).energy,g.player(start,8).energy-4);
assert.equal(social.bond(pair.room,8,4),62);
assert.equal(social.chemistry(pair.room,4,8),1);
assert.equal(social.bond(begin(start).room,8,4),47);
const pick=run(start,'room:0');
assert.equal(pick.room.pledge,4);assert.equal(social.trust(pick.room,4),57);
assert.equal(social.trust(pick.room,8),47);assert.equal(social.bond(pick.room,4,8),43);
assert.equal(social.trust(start.room,4),50);
for(const bad of ['room:1','chat:4:0'])assert.equal(g.step(pick,bad),pick);
copy(pick);copy(pair);
const live=begin(pick);
assert.equal(g.step(live,'room:1'),live);copy(live);
const kept=complete(live);
assert.match(kept.room.outcome,/90 из обещанных 30 мин. Слово сдержано/);copy(kept);
const satOut=complete(begin(run(pick,'swap:4:5')));
assert.match(satOut.room.outcome,/0 из обещанных 30 мин. Обещание нарушено/);
assert.equal(social.trust(satOut.room,4),42);copy(satOut);
const after=run(kept,'next','buy:-1');
assert.equal(social.issue(after),null);assert.equal(g.step(after,'chat:900:0'),after);
const talk=run(after,'chat:-1:1');
assert.equal(talk.room.pledge,-1);copy(talk);
const sold=run(talk,'sell:-1');
assert.equal(sold.room.pledge,undefined);assert.equal(sold.room.trust[-1],undefined);copy(sold);
const older=(s,...commands)=>commands.reduce((a,c)=>old.step(a,c),s);
const before=older(old.initial(25,rows),'coach:1');
const previous=older(before,'choose:'+old.dilemma(before).options.findIndex(o=>o.cash>=0),'play:1');
const imported=g.restore(old.persist(previous));
assert.equal(imported.room,undefined);copy(imported);
const result=complete(imported),reference=complete(previous,older);
assert.deepEqual(result.films,reference.films);assert.deepEqual(result.rounds,reference.rounds);assert(result.room);copy(result);
assert.equal(g.restore(JSON.stringify({...JSON.parse(g.persist(start)),from312:999})),null);
let count=0,frames=0,goals=0,chem=0;
const found=new Set(),characters=new Set();
for(let n=1;n<=5;n++){
 let s=run(g.initial(n*71,rows),'coach:1');
 for(let season=0;season<2;season++){
  for(let j=0;j<14;j++){
   const q=social.issue(s);
   s=q?run(s,'room:'+(n+j)%3):run(s,'chat:'+s.line[2]+':0');
   const t=complete(begin(s)),f=t.films[j].detail,r=t.rounds[j].results[0];
   assert.deepEqual(metrics(f).goals,[r.ga,r.gb]);count++;
   for(const e of f.clips){
    const h=g.at(f,e.minute);
    if(e.kind==='goal'){
     assert.equal(e.party,social.nature(h.cast[e.slot]).celebrate);
     assert(social.showNames[e.party]);characters.add(e.party);goals++;
    }else assert.equal(e.party,undefined);
    if(e.pair){assert(Math.abs(e.pair)<=3);assert.notEqual(e.slot,e.passer);chem++;}
    if(e.move!=='heel'&&e.move!=='scoop')continue;
    found.add(e.move);
    for(let x=0;x<=60;x++){
     const a=motion(e,x/60);frames++;
     assert([...a.pos.flat(),...a.ball,a.height].every(Number.isFinite));
     assert(a.height>=-.001&&a.pos[7][0]>=647);
     if(e.move==='heel')assert.equal(a.helper,e.passer);
     if(x===60&&e.kind==='goal')assert(a.ball[0]>674);
    }
   }
   assert(Object.values(t.room.trust).concat(Object.values(t.room.links)).every(v=>v>=0&&v<=100));
   assert(t.room.notes.length<=16);s=run(t,'next');
  }
  const {trust,links}=s.room;
  s=run(s,'season');copy(s);
  assert.deepEqual(s.room.trust,trust);assert.deepEqual(s.room.links,links);
 }
}
// A specific late corner exercises the rare keeper celebration without changing its odds.
const lucky=complete(begin(run(g.initial(453,rows),'coach:1','room:2','swap:8:4')));
const winner=lucky.films[0].detail.clips.find(e=>e.slot===0&&e.kind==='goal');
assert.equal(winner?.party,3);assert.equal(winner.minute,90);characters.add(winner.party);copy(lucky);
assert.equal(characters.size,9);
assert.equal(found.size,2);assert(chem>0);assert(goals>0);
console.log('PASS 3.12',{count,goals,chem,frames,styles:characters.size});
