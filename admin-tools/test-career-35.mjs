import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import seed from '../worker/seed.mjs';
import * as old from '../app/fans/president/game.ts';
const hooks=registerHooks({resolve(spec,ctx,next){
 if(['./stories','./game','./alignment'].includes(spec)&&ctx.parentURL?.includes('/fans/president/'))return next(spec+'.ts',ctx);
 return next(spec,ctx);
}});
const {stories,catalog,initial,step,player,threshold,ovr,summary,market,fixture,home,table,persist,restore,migrate,dilemma,strength,validRoster}=await import('../app/fans/president/career.ts');
hooks.deregister();
const base=catalog(seed.players);
assert.equal(base.length,9);assert.ok(validRoster(base));assert.ok(!validRoster([...base,base[0]]));
const club=catalog([{...seed.players[0],rating:{consent:true,pace:78,shooting:33,passing:64,dribbling:58,defending:86,physical:77}},...seed.players.slice(1)]);
assert.equal(ovr(initial(12,club).roster[0].skills),66);
assert.equal(stories.length,70);assert.equal(new Set(stories.map(x=>x.title)).size,stories.length);
for(const d of stories){assert.equal(d.options.length,3);assert.ok(d.options.some(o=>o.cash>=0));}
let s=step(initial(150,base),'coach:1');
assert.equal(s.line.length,7);
const cap=s.line[0],reserve=s.roster.find(q=>!s.line.includes(q.id));
assert.equal(step(s,'swap:'+cap+':'+reserve.id),s);
const stronger=step(s,'buy:-2');
assert.equal(stronger.roster.length,10);assert.equal(stronger.cash,s.cash-300);
assert.equal(step(stronger,'buy:-2'),stronger);
const start=step(stronger,'swap:'+s.line[6]+':-2');
assert.notEqual(strength(start).att,strength(stronger).att);
assert.equal(step(start,'sell:-2'),start);
assert.equal(step(start,'sell:'+reserve.id),start);
const sold=step(stronger,'sell:-2');
assert.equal(sold.cash,stronger.cash+180);assert.equal(sold.roster.length,9);
assert.equal(sold.signed,1);
assert.equal(step(s,'train:'+cap+':9'),s);
assert.equal(step(s,'season'),s);
const run=(x,week)=>step(step(x,'choose:'+dilemma(x).options.findIndex(o=>o.cash>=0)),'play:'+week%3);
s=step(start,'train:'+cap+':4');
const oldDef=player(s,cap).skills[4];
const storiesSeen=new Set();
for(let season=1;season<=6;season++){
 assert.equal(s.season,season);
 const pairs=new Map();
 for(let w=0;w<14;w++){
  const games=fixture(s);
  assert.equal(new Set(games.flat()).size,8);
  for(const [a,b] of games){
   const key=[a,b].sort().join('/');
   pairs.set(key,[...pairs.get(key)??[],home(w)]);
  }
  if(season<=5){assert.ok(!storiesSeen.has(dilemma(s).title));storiesSeen.add(dilemma(s).title);}
  const round=run(s,w);assert.ok(round.report);
  assert.equal(step(round,'play:1'),round);
  assert.ok(round.roster.every(p=>p.skills.every((v,i)=>v<=99&&v>=p.base[i])&&p.energy>=48&&p.energy<=100&&p.xp<threshold(p)));
  assert.equal(round.rounds[w].line.length,7);
  assert.equal(round.roster.reduce((n,p)=>n+p.goals,0),table(round).find(t=>!t.id).for+s.history.reduce((n,t)=>n+t.gf,0));
  assert.equal(round.cash,round.startCash+round.ledger.reduce((n,t)=>n+t.amount,0));
  assert.equal(step(round,'season'),round);
  s=step(round,'next');
  if(w===1&&season===1)assert.equal(player(s,cap).skills[4],oldDef+1);
 }
 assert.equal(pairs.size,28);
 for(const venues of pairs.values()){assert.equal(venues.length,2);assert.equal(new Set(venues).size,2);}
 assert.equal(summary(s).season,season);assert.equal(player(s,cap).games,14*season);
 assert.deepEqual(restore(persist(s)),s);
 const next=step(s,'season');
 assert.equal(next.cash,s.cash);assert.equal(next.coach,s.coach);assert.equal(next.signed,0);
 assert.equal(next.history.length,season);assert.equal(next.rounds.length,0);
 assert.deepEqual(next.line,s.line);assert.deepEqual(next.roster,s.roster.map(p=>({...p,energy:100})));
 assert.deepEqual(restore(persist(next)),next);
 s=next;
}
assert.equal(storiesSeen.size,70);
assert.ok(market(s).some(p=>p.id<-8));
const full=initial(9,club.map(p=>({...p,rating:[99,99,99,99,99,99]})));
let max=step(full,'coach:1');
for(let i=0;i<14;i++)max=step(run(max,i),'next');
assert.ok(max.roster.every(p=>p.skills.every(x=>x===99)));
for(let seed=0;seed<24;seed++){
 let prev=old.step(old.step(old.initial(seed),'coach:2'),'buy:2');
 for(let w=0;w<7;w++){
  const c=old.dilemma(prev).options.findIndex(o=>o.cash>=0);
  prev=old.step(prev,'choose:'+c);
  let m=migrate(old.persist(prev),base);
  assert.equal(m.choice,prev.choice);
  assert.equal(dilemma(m).title,old.dilemma(prev).title);
  assert.equal(m.cash,prev.cash);assert.ok(player(m,-3));
  prev=old.step(prev,'play:1');
  m=migrate(old.persist(prev),base);
  assert.equal(m.report,true);
  assert.deepEqual(table(m),old.table(prev));assert.deepEqual(restore(persist(m)),m);
  prev=old.step(prev,'next');
 }
 let m=migrate(old.persist(prev),base);
 for(let w=7;w<14;w++)m=step(run(m,w),'next');
 assert.deepEqual(restore(persist(m)),m);
 assert.equal(new Set(m.deck).size,14);
 assert.equal(step(m,'season').season,2);
}
assert.equal(restore('bad input'),null);assert.equal(restore('{"v":35,"log":[]}'),null);
assert.equal(restore(JSON.stringify({...JSON.parse(persist(s)),log:['buy:-99']})),null);
console.log('PASS 3.5: club list, development, stamina, starters, transfers, scoring, 70 events, 6 seasons, save/reload, 24 legacy careers.');
