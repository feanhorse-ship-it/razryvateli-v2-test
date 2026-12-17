import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import seed from '../worker/seed.mjs';
const hook=registerHooks({resolve(spec,ctx,next){
 if(/^\.\/[a-z0-9]+$/.test(spec)&&ctx.parentURL?.includes('/fans/president/'))return next(spec+'.ts',ctx);
 return next(spec,ctx);
}});
const old=await import('../app/fans/president/lights.ts');
const g=await import('../app/fans/president/duels.ts');
const {motion,duration}=await import('../app/fans/president/play.ts');
const {metrics}=await import('../app/fans/president/analysis39.ts');
const {mismatch}=await import('../app/fans/president/alignment.ts');
const {moveNames,finalBall}=await import('../app/fans/president/highlights.ts');
const {build,influence,newMoves}=await import('../app/fans/president/build.ts');
hook.deregister();
const rows=g.catalog(seed.players);
const run=(s,...cmds)=>cmds.reduce((state,c)=>{const n=g.step(state,c);assert.notEqual(n,state,c);return n;},s);
const begin=s=>run(s,'choose:'+g.dilemma(s).options.findIndex(o=>o.cash>=0),'play:1');
const copy=s=>assert.deepEqual(g.restore(g.persist(s)),s);
const raw=rows.map(({id,name,pos,no,captain,rating})=>({id,name,pos,no,captain,rating}));
const first=g.initial(407,rows);
copy(first);
for(const q of seed.players){
 const p=g.player(first,q.id);
 assert.equal(p.height,q.height);assert.equal(p.weight,q.weight);
}
const neutral=build({});
assert.deepEqual(build({height:0,weight:0}),neutral);
assert.equal(neutral.tall,1);assert.equal(neutral.broad,1);
const p=g.player(first,3);
assert(build({height:190}).tall>build({height:170}).tall);
assert(build({weight:90}).broad>build({weight:63}).broad);
assert(influence({...p,height:200}).air>influence({...p,height:165}).air);
assert(influence({...p,weight:90}).power>influence({...p,weight:63}).power);
assert(influence({...p,weight:63}).turn>influence({...p,weight:90}).turn);
assert(influence({...p,height:195}).reach>influence({...p,height:173}).reach);
for(const bad of ['size:3:300:50','size:3:182:-5','size:0:1:1','size:222:12:24','size:3:170:NaN'])assert.equal(g.step(first,bad),first);
const wrong=rows.map(q=>q.id===3?{...q,name:'Другой игрок',weight:74}:q);
assert.equal(g.syncCards(first,wrong),first);
let legacy=old.initial(21,raw);
for(const cmd of ['coach:1','choose:1','play:1'])legacy=old.step(legacy,cmd);
let past=g.restore(old.persist(legacy));
assert(past.live39&&!past.rules311);
assert.equal(g.syncCards(past,rows),past);
copy(past);
while(legacy.live39){
 const cmd=legacy.live39.periods.length===3?'corner:1':old.command(old.planFor(legacy.live39),0);
 legacy=old.step(legacy,cmd);past=run(past,cmd);
}
assert.deepEqual(past.films,legacy.films);
const next=g.syncCards(past,rows);
assert(next.rules311);assert.deepEqual(next.films,legacy.films);
assert.equal(g.player(next,3).height,185);
copy(next);
const firstTeam=run(first,'coach:1','choose:1');
const seq=run(firstTeam,'play:1:3');
const plan=g.planFor(seq.live39);
assert.equal(plan.target,3);
assert.equal(g.step(firstTeam,'play:1:'+first.line[0]),firstTeam);
assert.equal(g.step(firstTeam,'play:1:7777'),firstTeam);
assert.equal(g.step(seq,g.command({...plan,target:plan.line[0]},0)),seq);
assert.equal(g.step(seq,'size:3:182:60'),seq);
const j=plan.line.indexOf(3);
const swap=g.replace(plan,j,plan.line[5]);
assert.equal(swap.target,3);
const sub=g.lineupOptions(seq,plan,j).find(q=>!plan.line.includes(q.id));
assert.equal(g.replace(plan,j,sub.id).target,undefined);
const edit=run(seq,g.command(swap,0));
assert.equal(g.last(edit.live39).target,3);
copy(edit);
for(const slot of [1,2,3,4,5,6]){
 for(const flip of [.1,.7]){
  const e=finalBall(g.last(edit.live39).cast,true,5,flip,.3,slot);
  assert.equal(e.slot,slot);assert.notEqual(e.assist,slot);
  assert.notEqual(motion(e,.4).helper,e.slot);
  assert.equal(finalBall(g.last(edit.live39).cast,true,.99,flip,.3,slot).slot,0);
 }
}
let count=0,marked=0,frames=0,headers=0;
const found=new Set(),situations=new Set();
for(let n=0;n<8;n++){
 let s=run(g.initial(n*431+1,rows),'coach:1');
 for(let season=0;season<2;season++){
  for(let j=0;j<14;j++){
   let t=run(s,'choose:'+g.dilemma(s).options.findIndex(o=>o.cash>=0),'play:1:'+s.line[1+j%6]);
   for(let k=0;k<2;k++){
    const a=g.planFor(t.live39);a.target=a.line[1+(j+n+k)%6];
    t=run(t,g.command(a,k?j%2:0));
   }
   if(t.live39)t=run(t,'corner:1');
   const f=t.films[j].detail,stat=metrics(f),r=t.rounds[j].results[0];
   assert.deepEqual(stat.goals,[r.ga,r.gb]);count++;
   for(const e of f.clips){
    const h=g.at(f,e.minute);
    if(e.restart==='header'){headers++;assert.equal(h.target,h.line[e.slot]);}
    if(e.contest){marked++;situations.add(e.contest);assert(Math.abs(e.edge)<=5);}
    if(e.assist!==undefined)assert.notEqual(e.assist,e.slot);
    if(e.kind==='goal'&&e.slot===0)assert.equal(e.minute,90);
    if(e.move)found.add(e.move);
    for(const i of h.cast)assert.deepEqual([i.height,i.weight],[g.player(s,i.id).height,g.player(s,i.id).weight]);
    const steps=newMoves.includes(e.move)?60:6;
    for(let x=0;x<=steps;x++){
     const a=motion(e,x/steps);frames++;
     assert([...a.pos.flat(),...a.ball,a.height].every(Number.isFinite));
     assert(a.height>-.001&&a.pos[7][0]>=647);
     if(!e.keeperUp)assert(a.pos[0][0]<=53);
     if(x===steps&&e.kind==='goal')assert(a.ball[0]>674);
     if(x===steps&&e.kind==='against')assert(a.ball[0]<26);
    }
   }
   s=run(t,'next');
   if(n===0&&season===0&&j===1){
    const revised=rows.map(q=>q.id===3?{...q,height:191,weight:79}:q);
    const change=g.syncCards(s,revised);
    assert.equal(g.player(change,3).height,191);
    assert.deepEqual(change.films,s.films);
    assert.equal(g.syncCards(change,rows,true),change);
    assert.equal(g.syncCards(change,raw),change);
    s=change;copy(s);
   }
  }
  if(n<2)copy(s);
  s=run(s,'season');
 }
 if(n<2)copy(s);
}
for(const name of newMoves)assert(found.has(name),name);
assert.equal(situations.size,4);assert(headers>0);
console.log('PASS 3.11',{count,headers,marked,frames,newMoves:newMoves.length});
