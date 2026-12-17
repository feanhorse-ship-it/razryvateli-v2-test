import {at,minutes,type Flow} from './dugout';

export function metrics(f:Flow,end=90){
 const played=minutes(f,end);
 const rows=[...new Map(f.periods.flatMap(h=>h.cast.map(p=>[p.id,p] as const))).values()]
  .filter(p=>played[p.id]).map(p=>({...p,minutes:played[p.id],goals:0,assists:0,stops:0,rate:6}));
 const row=(id:number)=>rows.find(r=>r.id===id)!;
 const shots=[0,0],target=[0,0],xg=[0,0],goals=[0,0];
 const waves=Array.from({length:9},()=>[0,0]);
 let possession=0;
 f.periods.forEach((h,i)=>{
  const duration=Math.max(0,Math.min(end+1,f.periods[i+1]?.start??91)-h.start);
  possession+=duration*h.control;
 });
 for(const e of f.clips){
  if(e.minute>end)continue;
  const h=at(f,e.minute),p=row(h.line[Math.max(e.slot,0)]);
  const index=Number(!!e.away),g=e.kind==='goal'||e.kind==='against';
  if(e.xg!==undefined){
   if(e.firstXg){
    shots[index]++;target[index]++;xg[index]+=e.firstXg;
    waves[Math.floor((e.minute-1)/10)][index]+=e.firstXg;
    p.stops++;p.rate+=.35;
   }
   xg[index]+=e.xg;shots[index]++;
   if(g||e.kind==='catch'||e.kind==='save'||e.move==='line')target[index]++;
   waves[Math.floor((e.minute-1)/10)][index]+=e.xg;
   if(g)goals[index]++;
  }
  if(e.kind==='goal'){
   p.goals++;p.rate+=1.18;
   if(e.assist!==undefined){const a=row(h.line[e.assist]);a.assists++;a.rate+=.72;}
  }else if(e.kind==='against'){
   row(h.line[0]).rate-=e.dodge?1.32:e.restart==='counter'?.15:.43;
   h.line.slice(1,h.shape?3:4).forEach(id=>row(id).rate-=.13);
  }else if(e.kind==='save'||e.kind==='block'){p.stops++;p.rate+=e.kind==='save'?.47:.34;}
  else if(e.kind==='card')p.rate-=.42;
  else if(e.kind==='pass')p.rate+=e.restart==='solo'?-.18:.15;
  else if(!e.away&&e.xg)p.rate+=e.kind==='catch'?.07:e.kind==='post'?.06:-e.xg*.0065;
 }
 const share=Math.round(possession/Math.max(1,end));
 for(const p of rows){
  const clean=goals[1]===0&&p.minutes>=45&&f.periods.some(h=>h.line.slice(0,h.shape?3:4).includes(p.id))?.45:0;
  p.rate=Math.min(10,Math.max(1,Math.round((p.rate+clean+Math.sign(goals[0]-goals[1])*.24*p.minutes/90)*10)/10));
 }
 rows.sort((a,b)=>b.rate-a.rate||b.goals-a.goals||b.assists-a.assists||b.minutes-a.minutes);
 return {shots,target,xg,goals,waves,share,rows};
}
