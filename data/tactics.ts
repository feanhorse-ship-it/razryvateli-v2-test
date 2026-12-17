import type {Player} from './players';
export type Spot={id:number;x:number;y:number;playerId:number|null};
export const formations={
 '1-2-1':{size:5,rows:[1,1,2,1]},
 '2-1-1':{size:5,rows:[1,2,1,1]},
 '2-3-1':{size:7,rows:[1,2,3,1]},
 '3-2-1':{size:7,rows:[1,3,2,1]},
 '3-3-2':{size:9,rows:[1,3,3,2]},
 '4-3-1':{size:9,rows:[1,4,3,1]},
} as const;
export type Formation=keyof typeof formations;
export const defaultFormation:Formation='2-3-1';
export const clamp=(n:number)=>Math.max(7,Math.min(93,n));
export function makeSpots(f:Formation,players:Player[]=[]):Spot[]{
 const groups=[players.filter(p=>p.position==='Вратарь'),players.filter(p=>p.position==='Защитник'),players.filter(p=>p.position==='Полузащитник'),players.filter(p=>p.position==='Нападающий')];
 const used=new Set<number>(); const spots:Spot[]=[];
 formations[f].rows.forEach((count,row)=>{for(let i=0;i<count;i++){
  const p=groups[row].find(p=>!used.has(p.id))??players.find(p=>!used.has(p.id)); if(p)used.add(p.id);
  spots.push({id:spots.length+1,x:count===1?50:17+i*66/(count-1),y:[87,65,41,17][row],playerId:p?.id??null});
 }});return spots;
}
export function assign(spots:Spot[],id:number,playerId:number|null):Spot[]{
 const old=spots.find(s=>s.id===id); if(!old)return spots;
 return spots.map(s=>s.id===id?{...s,playerId}:playerId!==null&&s.playerId===playerId?{...s,playerId:old.playerId}:s);
}
export function parseSaved(raw:string,players:Player[]=[]):{formation:Formation;spots:Spot[]}|null{
 try{const a=JSON.parse(raw); if(!a||!Object.prototype.hasOwnProperty.call(formations,a.formation)||!Array.isArray(a.spots))return null;
 const f=a.formation as Formation;if(a.spots.length!==formations[f].size)return null;
 const used=new Set<number>();for(let i=0;i<a.spots.length;i++){const s=a.spots[i];if(!s||s.id!==i+1||!Number.isFinite(s.x)||!Number.isFinite(s.y)||s.x<7||s.x>93||s.y<7||s.y>93)return null;
 if(s.playerId!==null){if(!players.some(p=>p.id===s.playerId)||used.has(s.playerId))return null;used.add(s.playerId);}}
 return {formation:f,spots:a.spots};}catch{return null;}
}
