import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import seed from '../worker/seed.mjs';
const hook=registerHooks({resolve(spec,ctx,next){
 if(/^\.\/[a-z0-9]+$/.test(spec)&&ctx.parentURL?.includes('/fans/president/'))return next(spec+'.ts',ctx);
 return next(spec,ctx);
}});
const old=await import('../app/fans/president/dugout.ts');
const g=await import('../app/fans/president/lights.ts');
const {motion,duration}=await import('../app/fans/president/play.ts');
const {metrics}=await import('../app/fans/president/analysis39.ts');
const {mismatch}=await import('../app/fans/president/alignment.ts');
const {moveNames,finalBall}=await import('../app/fans/president/highlights.ts');
hook.deregister();
const rows=g.catalog(seed.players);
const run=(s,...cmds)=>cmds.reduce((state,c)=>{const n=g.step(state,c);assert.notEqual(n,state,c);return n;},s);
const begin=s=>run(s,'choose:'+g.dilemma(s).options.findIndex(o=>o.cash>=0),'play:1');
const copy=s=>assert.deepEqual(g.restore(g.persist(s)),s);
const start=run(g.initial(23,rows),'coach:1','buy:-1');
const club=run(start,'swap:'+start.line[0]+':-1');
assert.equal(club.line[0],-1);
const keeper=g.player(club,-1);
assert.equal(keeper.name,'Роман Створов');
assert.equal(mismatch(keeper,0,true),18);
assert.equal(mismatch(keeper,0),0);
assert.equal(mismatch({...keeper,id:1303,name:'Юниор'},0),0);
assert(mismatch(keeper,1)>0);
copy(club);
for(const n of [2,50,79,80,81,141,235]){
 const before=Math.max(1400,Math.min(5800,650+27*n));
 assert.equal(duration({kind:'wide',text:'я'.repeat(n)}).reading,before+(n<80?0:500));
}
const cast=begin(club).live39.periods[0].cast;
for(const up of [true,false]){
 const sums=[0,0,0,0];
 for(let n=0;n<10000;n++){
  const e=finalBall(cast,up,(n+.5)/100,(n%100)/100,(n%37)/37);
  sums[e.kind==='goal'?+(e.slot!==0):e.kind==='against'?2:3]++;
  if(!up)assert(e.slot!==0&&e.assist!==0);
  if(e.assist===0)assert(e.move==='flick'&&e.kind==='goal'&&e.slot!==0&&up);
 }
 assert.deepEqual(sums,up?[100,700,700,8500]:[0,500,200,9300]);
}
let pending=old.initial(346,rows);
for(const cmd of ['coach:1','buy:-1','swap:'+pending.line[0]+':-1','choose:1','play:1']){
 const prior=pending;pending=old.step(prior,cmd);assert.notEqual(prior,pending,cmd);
}
assert(pending.live39);
let fresh=g.restore(old.persist(pending));
assert(!fresh.rules310);
copy(fresh);
while(pending.live39){
 const cmd=pending.live39.periods.length===3?'corner:1':old.command(old.planFor(pending.live39),0);
 pending=old.step(pending,cmd);fresh=run(fresh,cmd);
}
assert.deepEqual(fresh.films,pending.films);assert(fresh.rules310);
copy(fresh);copy(begin(run(fresh,'next')));
const found=new Set();
let matches=0,frames=0;
for(let n=0;n<8;n++){
 let s=run(g.initial(230+n*43,rows),'coach:1','buy:-1');
 s=run(s,'swap:'+s.line[0]+':-1');
 for(let season=0;season<2;season++){
  for(let j=0;j<14;j++){
   let t=begin(s);
   for(let k=0;k<2;k++)t=run(t,g.command(g.planFor(t.live39),0));
   if(t.live39)t=run(t,'corner:1');
   const f=t.films[j].detail,stat=metrics(f),r=t.rounds[j].results[0];
   matches++;
   assert.deepEqual(stat.goals,[r.ga,r.gb]);
   const used=new Set();
   for(const e of f.clips){
    if(e.move){
     assert(!used.has(e.move));used.add(e.move);found.add(e.move);
     assert(e.text&&!e.text.includes('undefined'));
    }
    if(e.kind==='goal'&&e.slot===0)assert(e.minute===90&&e.keeperUp);
    if(e.dodge)assert.equal(g.at(f,e.minute).cast[0].name,'Илья Лопатин');
    for(let x=0;x<=24;x++){
     const mf=motion(e,x/24);frames++;
     assert([...mf.pos.flat(),...mf.ball,mf.height].every(Number.isFinite));
     assert(mf.pos[7][0]>=647);
     if(!e.keeperUp)assert(mf.pos[0][0]<=53);
     if(x===24&&e.kind==='goal')assert(mf.ball[0]>674);
     if(x===24&&e.kind==='against')assert(mf.ball[0]<26);
    }
   }
   s=run(t,'next');
  }
  if(n<2)copy(s);
  s=run(s,'season');
 }
}
for(const name of ['bicycle','chip','wall','volley','line','parry','bar','slide','flick','punch','clear','curl'])assert(found.has(name),name);
console.log('PASS 3.10',{matches,frames,moves:found.size,corners:20000});
