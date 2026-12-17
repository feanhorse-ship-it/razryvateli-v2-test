import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import seed from '../worker/seed.mjs';
const hook=registerHooks({resolve(spec,ctx,next){
 if(/^\.\/[a-z0-9]+$/.test(spec)&&ctx.parentURL?.includes('/fans/president/'))return next(spec+'.ts',ctx);
 return next(spec,ctx);
}});
const old=await import('../app/fans/president/locker.ts');
const g=await import('../app/fans/president/portraits.ts');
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
const start=run(g.initial(23,rows),'coach:1');
const champion=p=>social.nature(p).celebrate;
const home=new Set(rows.map(champion)),visitors=new Set();
assert.equal(home.size,9);
assert.equal(social.showNames[champion(g.player(start,3))],'Маска');
for(let season=1;season<=15;season++){
 for(const {pl} of g.market({...start,season})){
  const k=champion(pl);
  assert(k>=9&&!home.has(k)&&social.showNames[k]);visitors.add(k);
  if(!pl.pos)assert.notEqual(social.nature(pl).order,1);
 }
}
assert.equal(visitors.size,5);
assert(champion({id:-70,name:'Артём Третьяков'})>=9);
const pick=run(start,'room:0');
assert.equal(social.trust(pick.room,8),48);
const miss=complete(begin(run(pick,'swap:4:5')));
assert.match(miss.room.outcome,/−12/);assert.equal(social.trust(miss.room,4),45);
const replaced=begin(pick);
const changed=g.replace(g.planFor(replaced.live39),5,5);
let mid=run(replaced,g.command(changed,0));
let done=run(mid,g.command(g.planFor(mid.live39),0));
if(done.live39)done=run(done,'corner:1');
assert.match(done.room.reactions.find(p=>p.id===4).why,/Ранняя замена -3/);
copy(done);
const older=(s,...cmds)=>cmds.reduce((a,b)=>old.step(a,b),s);
const prior=older(old.initial(42,rows),'coach:1','room:0','swap:4:5');
const unfinished=older(prior,'choose:'+old.dilemma(prior).options.findIndex(d=>d.cash>=0),'play:1');
const paused=g.restore(old.persist(unfinished));
assert.equal(paused.rules313,false);copy(paused);
const oldResult=complete(unfinished,older),up=complete(paused);
assert(up.rules313);assert.match(up.room.outcome,/−15/);
for(const item of ['rounds','films','roster','mood','room','log'])assert.deepEqual(up[item],oldResult[item]);
copy(up);
const upgraded=g.restore(old.persist(oldResult));
assert.deepEqual(upgraded.room,oldResult.room);copy(upgraded);
assert.equal(g.restore(JSON.stringify({...JSON.parse(g.persist(up)),from313:-1})),null);
const lines=new Set(),seen=new Set();
let matches=0,bench=0,negative=0,loss=0,replies=0;
for(let n=1;n<=8;n++){
 let s=run(g.initial(n*777,rows),'coach:1','buy:-2','swap:8:-2');
 for(let season=0;season<3;season++){
  for(let j=0;j<14;j++){
   if(social.issue(s))s=run(s,'room:2');
   const options=g.dilemma(s).options;
   options.forEach((d,i)=>{
    const orig=g.dilemma({...s,rules313:false}).options[i];
    if(orig.mood< -1)negative++;
    assert.equal(d.mood,orig.mood+(orig.mood< -1?1:0));
   });
   const chosen=options.findIndex(o=>o.cash>=0);
   const t=run(s,'choose:'+chosen,'play:1');
   assert.equal(t.mood,Math.min(100,Math.max(0,s.mood+options[chosen].mood)));
   const out=complete(t);
   const r=out.rounds[j],{ga,gb}=r.results[0];
   if(ga<gb)loss++;
   assert.equal(out.mood,Math.min(100,Math.max(0,t.mood+(ga>gb?6:ga<gb?-6:-1))));
   const f=out.films[j].detail;
   assert.deepEqual(metrics(f).goals,[ga,gb]);
   for(const e of f.clips)if(e.kind==='goal'){
    const p=g.at(f,e.minute).cast[e.slot];
    assert.equal(e.party,champion(p));seen.add(e.party);
   }
   const unique=new Set();
   for(const a of out.room.reactions){
    assert(a.quote&&!unique.has(a.quote));unique.add(a.quote);lines.add(a.quote);replies++;
    if(!a.minutes){bench++;assert.match(a.why,/запасе подряд · \d+ -3/);}
    assert.equal(out.room.lastLines[a.id][0],a.quote);
    assert(out.room.lastLines[a.id].length<=3);
   }
   matches++;s=run(out,'next');
  }
  s=run(s,'season');copy(s);
 }
}
assert(lines.size>=50);assert(bench&&negative&&loss&&seen.has(10));
console.log('PASS 3.13',{matches,replies,quotes:lines.size,bench,loss,negative,home:home.size,visitors:visitors.size});
