import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import seed from '../worker/seed.mjs';
const hooks=registerHooks({resolve(spec,ctx,next){
 if(['./stories','./game','./career','./moments','./alignment','./campaign','./broadcast','./play'].includes(spec)&&ctx.parentURL?.includes('/fans/president/'))return next(spec+'.ts',ctx);
 return next(spec,ctx);
}});
const old=await import('../app/fans/president/campaign.ts');
const {step,persist,initial,restore,preview,player,syncCards,dilemma,ready,catalog}=await import('../app/fans/president/touchline.ts');
const {motion,duration}=await import('../app/fans/president/play.ts');
const {missRate}=await import('../app/fans/president/broadcast.ts');
hooks.deregister();
const rows=catalog(seed.players);
const run=(g,...cmds)=>cmds.reduce((s,a)=>{const n=step(s,a);assert.notEqual(n,s,a);return n;},g);
function begin(s){
 return run(s,'choose:'+dilemma(s).options.findIndex(o=>o.cash>=0),'play:1');
}
const copy=s=>assert.deepEqual(restore(persist(s)),s);
const base=initial(5,rows);
assert.equal(base.line[2],9);assert.equal(base.line[4],3);assert.equal(base.line[5],4);
assert.equal(step(base,'swap:1:4'),base);
const swapped=run(base,'swap:3:9');
assert.equal(swapped.line[4],9);assert.equal(swapped.line[2],3);copy(swapped);
assert.deepEqual(run(swapped,'auto').line,base.line);
const weak=initial(9,rows.map(p=>({...p,rating:Array(6).fill([3,4,8,9].includes(p.id)?12:99)})));
assert.equal(weak.line[4],3);assert.equal(weak.line[6],8);assert(!weak.line.slice(4).includes(9));
const past=old.step(old.step(old.initial(6,rows),'coach:1'),'buy:-3');
const pending=old.step(old.step(past,'choose:1'),'play:1');
const migrated=restore(old.persist(pending));
assert.equal(migrated.modern,false);copy(migrated);
assert.deepEqual(preview(migrated).scenes,old.preview(pending).scenes);
const result=old.step(pending,'resolve:1'),settled=run(migrated,'resolve:1');
assert.deepEqual(settled.rounds,result.rounds);assert.equal(settled.modern,true);copy(settled);
let growing=run(restore(old.persist(result)),'next','train:3:0');
for(let n=0;n<6;n++)growing=run(begin(growing),'resolve:0','next');
const before=player(growing,3),gain=before.skills[0]-before.base[0];
assert(gain>0);
const changed=n=>rows.map(p=>p.id===3?{...p,rating:[n,80,79,84,61,76]}:p);
const cap=syncCards(growing,changed(99));assert.equal(player(cap,3).skills[0],99);
const rated=syncCards(cap,changed(80));assert.equal(player(rated,3).skills[0],80+gain);
assert.equal(player(rated,3).xp,before.xp);assert.equal(rated.cash,growing.cash);
assert.deepEqual(rated.rounds,growing.rounds);assert.deepEqual(rated.deals,growing.deals);
assert.deepEqual(player(rated,-3),player(growing,-3));
assert.equal(syncCards(rated,changed(80)),rated);copy(rated);
assert.equal(syncCards(rated,changed(72).map(p=>({...p,name:'Другой игрок'}))),rated);
assert.equal(syncCards(migrated,changed(86)),migrated);
assert.equal(step(rated,'card:3:100,90,90,90,90,90'),rated);
assert.equal(step(rated,'card:-3:88,88,88,88,88,88'),rated);
assert.equal(catalog([{...seed.players[0],rating:{consent:false,pace:95,shooting:95,passing:95,dribbling:95,defending:95,physical:95}}])[0].rating,null);
assert.equal(missRate(player(base,8))-missRate({...player(base,8),id:-12}),35);
const kinds=new Set(),intro=new Set(),full=new Set();
let total=0,opportunities=0,back=0,miss=0,on=0;
for(let i=0;i<32;i++){
 let s=run(initial(i*1327+9,rows),'coach:0');
 for(let year=0;year<3;year++){
  for(let k=0;k<14;k++){
   if(i%2)s=run(s,'auto');
   if(i%2&&ready(s,3)&&ready(s,4)&&ready(s,8)&&s.roster.length===9&&s.line[0]===1){
    assert.equal(s.line[4],3);assert.equal(s.line[5],4);assert.equal(s.line[6],8);
   }
   assert.equal(new Set(s.line).size,7);
   assert(s.line.every(id=>ready(s,id)));
   if(i%2)assert(!s.line.slice(4).includes(9));
   const state=begin(s),part=preview(state);
   if(year===0&&k===0)assert(part.scenes.some(e=>e.openNet&&e.slot===6));
   const end=run(state,'resolve:'+k%2);
   const film=end.films[k],m=end.rounds[k],score=m.results[0];
   assert.deepEqual(film.clips.filter(e=>e.minute<part.minute),part.scenes.filter(e=>e.minute<part.minute));
   assert.equal(film.clips.filter(e=>e.kind==='goal').length,score.ga);
   assert.equal(film.clips.filter(e=>e.kind==='against').length,score.gb);
   assert.equal(m.events.length,score.ga+score.gb);
   assert.equal(new Set(film.clips.map(e=>e.minute)).size,film.clips.length);
   for(const e of film.clips){
    kinds.add(e.kind);intro.add(e.intro);full.add(e.text);
    assert(e.intro&&e.text&&duration(e).reading>=1400);
    if(e.kind==='goal')assert.equal(m.events.find(c=>c.minute===e.minute).scorerId,s.line[e.slot]);
    if(e.openNet&&s.line[e.slot]===8){opportunities++;if(e.kind==='goal')on++;else miss++;}
    if(e.kind==='reverse'){
     back++;assert.equal(s.line[e.slot],8);
     assert(motion(e,1).ball[0]<motion(e,.72).ball[0]-200);
    }
    if(i<2)for(const time of [0,.15,.33,.57,.72,.95,1]){
     const f=motion(e,time);
     assert.equal(f.pos.length,14);
     assert([...f.pos.flat(),...f.ball,f.height].every(Number.isFinite));
     if(time===1&&e.kind==='goal')assert(f.ball[0]>674);
     if(time===1&&e.kind==='against')assert(f.ball[0]<26);
    }
   }
   assert.equal(end.roster.reduce((v,p)=>v+p.goals-player(s,p.id).goals,0),score.ga);
   if(i===0&&k===6)copy(end);
   s=run(end,'next');total++;
  }
  s=run(s,'season');
 }
 if(i===0)copy(s);
}
assert.equal(kinds.size,13);assert(on>0&&miss>0&&back>0);assert(full.size>115&&intro.size>55);
const bench=begin(run(base,'coach:1','buy:-2','swap:8:-2'));
assert(preview(bench).scenes.every(e=>!e.text.includes('Цветков')&&!e.text.includes('Барбос')&&e.kind!=='reverse'));
console.log('PASS 3.7',{total,opportunities,back,miss,on,actions:kinds.size,openings:intro.size,lines:full.size});
