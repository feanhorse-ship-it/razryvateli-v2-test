import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import seed from '../worker/seed.mjs';
const hooks=registerHooks({resolve(spec,ctx,next){
 if(['./stories','./game','./career','./moments','./alignment','./campaign','./broadcast','./play','./touchline'].includes(spec)&&ctx.parentURL?.includes('/fans/president/'))return next(spec+'.ts',ctx);
 return next(spec,ctx);
}});
const old=await import('../app/fans/president/touchline.ts');
const {initial,step,preview,persist,restore,catalog,dilemma,table,player,syncCards}=await import('../app/fans/president/matchday.ts');
const {duration,motion}=await import('../app/fans/president/play.ts');
const {dodgeRate}=await import('../app/fans/president/broadcast.ts');
hooks.deregister();
const rows=catalog(seed.players);
const run=(s,...cmds)=>cmds.reduce((x,a)=>{const n=step(x,a);assert.notEqual(n,x,a);return n;},s);
function begin(s){
 return run(s,'choose:'+dilemma(s).options.findIndex(o=>o.cash>=0),'play:1');
}
const copy=s=>assert.deepEqual(restore(persist(s)),s);
const start=initial(9,rows);
const keeper=player(start,start.line[0]);
assert.equal(dodgeRate(keeper),12);
assert.equal(dodgeRate({...keeper,id:-11}),0);
assert.equal(dodgeRate({...keeper,name:'Илья Лопатинов'}),0);
const rates=[12,30,50,80,100,160,300].map(n=>duration({kind:'pass',text:'a'.repeat(n)}).reading);
assert.deepEqual(rates,[1400,1460,2000,3310,3850,5470,6300]);
assert.equal(restore(JSON.stringify({...JSON.parse(persist(start)),from38:1})),null);
assert.equal(restore(JSON.stringify({...JSON.parse(persist(start)),from38:-1})),null);
let attempts=0,dodges=0,frames=0,matches=0,before=0,after=0,together=0;
const sentences=new Set();
let seed38;
const actions=new Set();
for(let n=0;n<36;n++){
 let s=run(initial(91+n*811,rows),'coach:0');
 for(let year=0;year<2;year++){
  for(let week=0;week<14;week++){
   const g=begin(s);
   const d=preview(g),e=d.scenes.find(a=>a.dodge);
   const pure=preview({...g,keeperTrait:false}).scenes.find(a=>a.kind==='save'&&a.slot===0);
   if(pure&&dodgeRate(player(g,g.line[0])))attempts++;
   if(e){
    dodges++;sentences.add(e.text);
    assert.equal(d.cast[0].name,'Илья Лопатин');
    assert.equal(e.minute,pure.minute);assert.equal(e.kind,'against');assert.equal(e.slot,-1);
    if(e.minute<d.minute)before++;else after++;
    if(d.scenes.some(a=>a.kind==='goal'&&a.openNet))together++;
    const replay=restore(persist(g));
    assert.deepEqual(preview(replay).scenes,d.scenes);
    for(const cmd of ['resolve:0','resolve:1']){
     const newGame=step(g,cmd),without=step({...g,keeperTrait:false},cmd);
     const score=newGame.rounds[week].results[0];
     assert.equal(score.gb,without.rounds[week].results[0].gb+1);
     assert.equal(table(newGame).find(a=>a.id===0).against,table(without).find(a=>a.id===0).against+1);
     assert.equal(newGame.rounds[week].events.filter(a=>a.minute===e.minute&&a.side!==0).length,1);
     assert.deepEqual(newGame.films[week].clips.find(c=>c.dodge),e);
    }
    if(!year&&!week&&!seed38)seed38=g.seed;
   }
   const end=run(g,'resolve:'+week%2),film=end.films[week],score=end.rounds[week].results[0];
   assert.equal(film.clips.filter(c=>c.kind==='against').length,score.gb);
   assert.equal(film.clips.filter(c=>c.kind==='goal').length,score.ga);
   for(const clip of film.clips){
    const key=clip.kind+':'+clip.slot+':'+clip.style+':'+!!clip.openNet+':'+!!clip.dodge;
    if(actions.has(key))continue;
    actions.add(key);
    assert(duration(clip).action<2800);
    for(let j=0;j<=100;j++){
     const f=motion(clip,j/100);
     for(const i of [0,7]){
      const [x,y]=f.pos[i],depth=i?700-x:x;
      assert(depth>=33&&depth<=53&&y>=155&&y<=235,key);
     }
     if(f.evade>0)assert(clip.dodge&&f.gk===0&&clip.kind==='against');
     if(clip.dodge&&j===100){
      assert(f.ball[0]<26&&f.ball[1]===195&&f.pos[0][1]>=230&&f.dive===0);
     }
     if((clip.kind==='goal'||clip.kind==='against')&&!clip.openNet&&!clip.dodge&&j===100){
      assert((f.pos[f.gk][1]-195)*(f.ball[1]-195)>0);
     }
     if(clip.openNet&&j===21)assert(f.dive>.99&&f.gk===7);
     frames++;
    }
   }
   s=run(end,'next');matches++;
  }
  s=run(s,'season');
 }
 copy(s);
}
assert(attempts>200&&dodges>25&&before>0&&after>0&&together>0);
assert(sentences.size>=4);
assert(seed38!==undefined);
const alt=rows.map(r=>r.id===keeper.id?{...r,name:'Другой вратарь'}:r);
for(let i=0;i<200;i++){
 const g=begin(run(initial(i===0?seed38:i,alt),'coach:0'));
 assert(!preview(g).scenes.some(a=>a.dodge));
}
const historic=old.step(old.initial(seed38,rows),'coach:0');
const pending=old.step(old.step(historic,'choose:'+dilemma(historic).options.findIndex(o=>o.cash>=0)),'play:1');
const migrated=restore(old.persist(pending));
assert(!migrated.keeperTrait);
assert.deepEqual(preview(migrated).scenes,old.preview(pending).scenes);
copy(migrated);
const end=run(migrated,'resolve:0'),prior=old.step(pending,'resolve:0');
assert.deepEqual(end.films,prior.films);assert.deepEqual(end.rounds,prior.rounds);
assert(end.keeperTrait);copy(end);
const past=restore(old.persist(prior));
assert.deepEqual(past.films,prior.films);
let continuing=run(past,'next');
continuing=syncCards(continuing,rows.map(r=>r.id===keeper.id?{...r,rating:Array(6).fill(86)}:r));
copy(continuing);
for(let w=1;w<14;w++)continuing=run(begin(continuing),'resolve:1','next');
copy(continuing);
console.log('PASS 3.8',{matches,attempts,dodges,before,after,together,frames,seed38});
