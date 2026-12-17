import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import seed from '../worker/seed.mjs';
const hooks=registerHooks({resolve(spec,ctx,next){
 if(['./stories','./game','./career','./moments','./alignment','./broadcast'].includes(spec)&&ctx.parentURL?.includes('/fans/president/'))return next(spec+'.ts',ctx);
 return next(spec,ctx);
}});
const old=await import('../app/fans/president/career.ts');
const {catalog,step,initial,restore,persist,migrate,dilemma,preview,ready,table,league,payroll,summary,destination}=await import('../app/fans/president/campaign.ts');
hooks.deregister();
const origin=catalog(seed.players);
const run=(s,...args)=>args.reduce((g,cmd)=>{const n=step(g,cmd);assert.notEqual(n,g,cmd);return n;},s);
const start=s=>run(s,'choose:'+dilemma(s).options.findIndex(o=>o.cash>=0),'play:1');
const clone=s=>assert.deepEqual(restore(persist(s)),s);
const oldRun=old.step(old.step(old.step(old.step(old.initial(203,origin),'coach:1'),'buy:-2'),'choose:2'),'play:0');
const updated=restore(old.persist(oldRun));
for(const k of ['rounds','roster','cash','ledger','line','history','report','choice'])assert.deepEqual(updated[k],oldRun[k]);
clone(updated);
clone(run(start(run(updated,'next')),'resolve:1'));
clone(migrate(JSON.stringify({seed:101,log:['coach:1','buy:2']}),origin));
for(const bad of ['','{}',JSON.stringify({v:36,start:old.persist(oldRun),log:['resolve:1']})])assert.equal(restore(bad),null);
let g=start(run(initial(9213,origin),'coach:0'));
clone(g);
const d=preview(g);
assert(d.scenes.some(e=>e.kind==='empty'&&e.text.includes('Платон Цветков не попал в пустые')));
assert(d.scenes.some(e=>e.kind==='dribble'&&e.text.includes('Даниил Яворский обыграл троих')));
for(const cmd of ['sell:-1','play:2','auto','next','season','resolve:3','resolve:-1','choose:0','train:2:0'])assert.equal(step(g,cmd),g);
const bench=start(run(initial(71,origin),'coach:1','buy:-2','swap:8:-2','buy:-3','swap:4:-3'));
assert(preview(bench).scenes.every(e=>!/(Цветков|Яворский)/.test(e.text)));
const kinds=new Set(),tiers=new Set(),teams=new Set(),cases=new Set();
let matches=0,injury=0,ban=0,renewals=0,up=0,down=0,changed=0;
for(let seed=1;seed<=22;seed++){
 let s=run(initial(3891*seed,seed===22?origin.slice(0,7):origin),'coach:1');
 if(seed%2===0&&seed!==22)s=run(s,'buy:-2','buy:-3','auto');
 for(let season=0;season<4;season++){
  tiers.add(s.division);league(s).teams.forEach(t=>teams.add(t));
  for(let w=0;w<14;w++){
   assert.equal(s.rounds.length,w);
   assert.equal(new Set(s.line).size,7);assert(s.line.every(id=>ready(s,id)));
   for(const p of s.roster){
    const c=s.deals[p.id];
    assert(c.left>=1&&c.left<=21&&c.wage>0&&c.cards>=0&&c.cards<3);
    if(!ready(s,p.id))assert.equal(step(s,'swap:'+s.line[1]+':'+p.id),s);
   }
   if(w===7&&season===0){
    const deal=s.deals[1],oldCash=s.cash;
    s=run(s,'renew:1');renewals++;
    assert.equal(s.deals[1].left,deal.left+14);assert.equal(s.cash,oldCash-deal.wage*2);
    assert.equal(step(s,'renew:1'),s);
   }
   if(seed%2===0)s=run(s,'auto');
   const before=start(s),pre=preview(before);
   cases.add(pre.label);
   const n=run(before,'resolve:'+(w%2)),m=n.rounds[w],f=n.films[w];
   if(pre.routes[0].scene.kind!==pre.routes[1].scene.kind&&pre.routes.some(x=>['goal','against'].includes(x.scene.kind))){
    changed++;assert.notDeepEqual(run(before,'resolve:'+(1-w%2)).rounds[w].results[0],m.results[0]);
   }
   assert.equal(step(n,'resolve:0'),n);assert.equal(f.salary,payroll(s));
   assert.equal(n.cash,n.startCash+n.ledger.reduce((a,e)=>a+e.amount,0));assert(n.cash>=0);
   assert.deepEqual(f.clips.filter(e=>e.minute<pre.minute),pre.scenes.filter(e=>e.minute<pre.minute));
   assert.deepEqual(f.cast.map(p=>p.id),s.line);
   assert.equal(f.clips.filter(e=>e.kind==='goal').length,m.results[0].ga);
   assert.equal(f.clips.filter(e=>e.kind==='against').length,m.results[0].gb);
   let last=0;
   for(const e of f.clips){
    assert(e.minute>last&&e.minute<=90);last=e.minute;kinds.add(e.kind);
    if(e.kind==='against')assert.equal(e.slot,-1);else assert(f.cast[e.slot]);
    if(e.kind==='goal')assert.equal(f.cast[e.slot].name,m.events.find(q=>q.minute===e.minute).author);
   }
   for(const p of n.roster){
    const c=n.deals[p.id],prev=s.deals[p.id];
    if(c.injury){injury++;assert(!n.line.includes(p.id));}
    if(c.ban){ban++;assert.equal(prev.cards,2);assert(!n.line.includes(p.id));}
    if(prev.injury)assert.equal(c.injury,prev.injury-1);
    if(prev.ban)assert.equal(c.ban,0);
    if(prev.left===1)assert.equal(c.left,14);
   }
   if(seed===1&&w===5)clone(n);
   matches++;
   s=run(n,'next');
  }
  const end=summary(s);
  assert.equal(end.champion,table(s)[0].name);
  const n=run(s,'season');
  assert.equal(n.division,destination(s.division,end.place));
  assert.deepEqual(n.history.at(-1),end);
  assert.equal(n.cash,s.cash);
  if(n.division>s.division)up++;if(n.division<s.division)down++;
  s=n;
 }
 if(seed<=2||seed===22)clone(s);
}
assert.equal(teams.size,22);assert.equal(tiers.size,3);assert.equal(cases.size,7);
assert(injury&&ban&&renewals&&up&&down&&changed);
console.log('PASS 3.6', {matches,injury,ban,renewals,up,down,changed,kinds:kinds.size,leagues:tiers.size});
