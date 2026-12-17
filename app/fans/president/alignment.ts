import type {Footballer} from './career';

export const slots=['ВР','ЛЗ','ЦЗ','ПЗ','ЛВ','ПВ','ЦФ'];
export const positionNames=['Вратарь','Левый защитник','Центральный защитник','Правый защитник','Левый вингер','Правый вингер','Центральный нападающий'];
export const slotGroup=[0,1,1,1,2,2,3];
const club:Record<string,number>={
 'артем третьяков':4, 'даниил яворский':5, 'платон цветков':6,
 'дмитрий барменков':2, 'иван кутленков':2, 'всеволод сергеев':2,
 'ростислав порошин':2,'александр еловего':3,'илья лопатин':0
};
export const identity=(p:{id:number;name:string})=>p.id>0?p.name.trim().toLowerCase().replaceAll('ё','е').replace(/\s+/g,' '):'';
export function preferred(p:Footballer){
 const n=identity(p);
 return Object.hasOwn(club,n)?club[n]:p.id===-5?4:p.id===-6?5:-1;
}
export const natural=(p:Footballer)=>slotGroup[preferred(p)]??p.pos;
export function mismatch(p:Footballer,i:number,classic=false){
 if(!classic&&i===0&&p.pos===0)return 0;
 const role=preferred(p);
 if(role===i)return 0;
 if(i===0)return identity(p)==='ростислав порошин'?5:18;
 const unit=natural(p);
 if(unit===0)return 18;
 if(i<4)return unit===1?(role===3?2:0):unit===2?6:10;
 if(unit===1)return role===3?7:12;
 if(unit===slotGroup[i])return role<0?0:2;
 return 4;
}
// Optimize all seven slots together. Only the previous / best state for each
// subset of the seven slots is necessary, even in a large transfer squad.
export function arrange(players:Footballer[],keep:number[]=[],equalKeepers=false){
 type Plan={score:number;line:number[]};
 const dp:(Plan|undefined)[]=Array(128);
 dp[0]={score:0,line:Array(7).fill(0)};
 const keeper=players.some(p=>p.pos===0);
 const substitute=!keeper&&players.some(p=>identity(p)==='ростислав порошин');
 const enough=players.filter(p=>p.pos!==0).length>=6;
 for(const p of players){
  const pref=preferred(p),role=natural(p),name=identity(p);
  const [pace,shot,pass,dribble,defence,phys]=p.skills;
  const costs=slots.map((_,i)=>{
   if(i===0&&(keeper?p.pos!==0:substitute&&name!=='ростислав порошин'))return -Infinity;
   if(i&&p.pos===0&&enough)return -Infinity;
   const grade=i<=3?defence*.50+phys*.26+pace*.14+pass*.10:i===6?shot*.55+dribble*.2+pace*.25:dribble*.32+pace*.28+pass*.23+shot*.17;
   const fit=role===slotGroup[i]?360:role>=2&&i>=4?240:role===1&&i<4?200:0;
   const side=equalKeepers&&i===0&&p.pos===0?95:pref===i?(i===2?6:95):pref===3&&(i===5||i===4)?35:0;
   const protect=name==='дмитрий барменков'&&i>=4?-160:0;
   const centre=name==='дмитрий барменков'&&i===2?24:0;
   return fit+side+protect+centre+grade+.45*p.energy+(keep[i]===p.id?55:0);
  });
  for(let mask=126;mask>=0;mask--){
   const cur=dp[mask];if(!cur)continue;
   for(let i=0;i<7;i++){
    const bit=1<<i;
    if(mask&bit)continue;
    const score=cur.score+costs[i],next=mask|bit;
    if(score<=(dp[next]?.score??-Infinity))continue;
    const line=cur.line.slice();line[i]=p.id;
    dp[next]={score,line};
   }
  }
 }
 return dp[127]!.line;
}
