import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import seed from '../worker/seed.mjs';
const hook=registerHooks({resolve(spec,ctx,next){
 if(/^\.\/[a-z0-9]+$/.test(spec)&&ctx.parentURL?.includes('/fans/president/'))return next(spec+'.ts',ctx);
 return next(spec,ctx);
}});
const old=await import('../app/fans/president/matchday.ts');
const g=await import('../app/fans/president/dugout.ts');
const {motion}=await import('../app/fans/president/play.ts');
const {metrics}=await import('../app/fans/president/analysis39.ts');
hook.deregister();
const rows=g.catalog(seed.players);
const run=(s,...cmds)=>cmds.reduce((state,c)=>{const n=g.step(state,c);assert.notEqual(n,state,c);return n;},s);
const begin=s=>run(s,'choose:'+g.dilemma(s).options.findIndex(o=>o.cash>=0),'play:1');
const copy=s=>assert.deepEqual(g.restore(g.persist(s)),s);
const initial=g.initial(23,rows);
copy(initial);
let legacy=old.step(old.initial(10634,rows),'coach:0');
legacy=old.step(old.step(legacy,'choose:1'),'play:1');
const before=g.restore(old.persist(legacy));
assert(!before.live39&&before.pending!==-1);
copy(before);
const past=run(before,'resolve:1');
assert.deepEqual(past.films,old.step(legacy,'resolve:1').films);
copy(past);copy(begin(run(past,'next')));
const a=begin(run(initial,'coach:1','buy:-1','buy:-4'));
const p=g.planFor(a.live39);
assert.equal(g.step(a,'resolve:0'),a);
assert.equal(g.step(a,'corner:1'),a);
assert.equal(g.step(a,g.command({...p,line:Array(7).fill(1)},0)),a);
assert.equal(g.step(a,g.command({...p,line:[...p.line.slice(0,-1),888]},0)),a);
assert.equal(g.step(a,g.command(g.replace(p,0,p.line[6]),0)),a);
assert.equal(g.step(a,g.command(p,1)),a);
const b=run(a,g.command(g.replace(p,0,-1),0));
assert.equal(g.last(b.live39).line[0],-1);
assert(!g.lineupOptions(b,g.planFor(b.live39),0).some(q=>q.id===p.line[0]));
assert.equal(g.step(b,g.command(p,0)),b);
const c=run(a,g.command({...p,talk:1,plan:0,shape:2},0));
assert.deepEqual(b.live39.clips.filter(e=>e.minute<=45),c.live39.clips.filter(e=>e.minute<=45));
assert(g.forces(a,{...p,talk:1,plan:0,shape:2}).att>g.forces(a,p).att);
assert(g.stamina(b,-1,60)>g.stamina(b,p.line[2],60));
copy(c);copy(b);
const weather=new Set(),special=new Set(),plays=new Set();
let total=0,swaps=0,keeperGoals=0,rushes=0,against=0,frames=0,totalGoals=0,assists=0;
for(let n=0;n<18;n++){
 let s=run(g.initial(105+n*377,rows),'coach:1','buy:-4');
 for(let season=0;season<2;season++){
  for(let j=0;j<14;j++){
   let t=begin(s);
   const replaceOne=(t,slot)=>{
    let p=g.planFor(t.live39);
    const options=g.lineupOptions(t,p,slot).filter(q=>!p.line.includes(q.id));
    if(options.length&&n%3!==2){
     const id=options[0].id;
     p=g.replace(p,slot,id);swaps++;
    }
    p.plan=(j+1)%3;p.shape=j%3;p.orders[slot]=j%4;
    if(t.live39.periods.length===1)p.talk=(n+j)%3;
    return run(t,g.command(p,t.live39.periods.length===1?0:j%2));
   };
   t=replaceOne(t,5);
   t=replaceOne(t,1);
   if(t.live39){
    const score=g.score(t.live39.clips);
    assert([0,1].includes(score[1]-score[0]));
    if(!rushes)copy(t);
    const alt=run(t,'corner:0');
    assert.equal(alt.films[j].detail.rush,false);
    t=run(t,'corner:1');rushes++;
   }
   const film=t.films[j],f=film.detail,stat=metrics(f),r=t.rounds[j];
   assert.equal(t.pending,-1);assert(t.report&&!t.live39);
   assert.equal(f.periods.length,3);
   assert.equal(new Set(f.clips.map(e=>e.minute)).size,f.clips.length);
   assert.deepEqual(stat.goals,[r.results[0].ga,r.results[0].gb]);
   assert.equal(r.events.length,stat.goals[0]+stat.goals[1]);
   totalGoals+=r.events.length;
   assert(stat.share>=0&&stat.share<=100);
   assert.equal(stat.rows.reduce((v,x)=>v+x.minutes,0),630);
   assert.equal(stat.rows.reduce((v,x)=>v+x.goals,0),stat.goals[0]);
   assert(t.line.every(id=>g.ready(t,id)));
   assert.equal(new Set(t.line).size,7);
   for(const row of stat.rows){
    const now=g.player(t,row.id),then=g.player(s,row.id);
    assert.equal(now.goals-then.goals,row.goals);
    assert.equal(now.assists-(then.assists??0),row.assists);
    assert.equal(now.minutes-(then.minutes??0),row.minutes);
    assert.equal(now.games,then.games+1);
    assert(row.rate>=1&&row.rate<=10);assists+=row.assists;
   }
   weather.add(f.sky);
   for(const e of f.clips){
    if(e.trait)special.add(e.trait);
    if(e.restart)plays.add(e.restart);
    const h=g.at(f,e.minute);
    if(e.dodge)assert.equal(h.cast[0].name,'Илья Лопатин');
    if(e.kind==='reverse')assert.equal(h.cast[e.slot].name,'Платон Цветков');
    if(e.assist!==undefined)assert(e.kind==='goal'&&e.slot!==e.assist);
    if(e.restart==='rush'&&e.kind==='goal')keeperGoals++;
    if(e.restart==='counter')against++;
    for(const x of [0,.25,.55,.73,.87,1]){
     const mf=motion(e,x);
     assert([...mf.pos.flat(),...mf.ball,mf.height].every(Number.isFinite));
     assert.equal(mf.pos.length,14);
     assert(mf.pos[7][0]>=647);
     if(e.restart!=='rush'&&e.restart!=='counter')assert(mf.pos[0][0]<=53);
     if(x===1&&e.kind==='goal')assert(mf.ball[0]>674);
     if(x===1&&e.kind==='against')assert(mf.ball[0]<26);
     frames++;
    }
   }
   s=run(t,'next');total++;
  }
  if(n<2)copy(s);
  s=run(s,'season');
 }
 if(n<2)copy(s);
}
assert.equal(weather.size,4);
for(const p of ['rush','corner','penalty','free','header','solo','counter'])assert(plays.has(p),p);
assert(special.has('Бетон')&&special.has('Ещё одного')&&special.has('Хозяин левого фланга'));
assert(keeperGoals>0&&against>0&&swaps>0&&assists>0);
console.log('PASS 3.9',{total,swaps,rushes,keeperGoals,against,assists,frames,totalGoals});
