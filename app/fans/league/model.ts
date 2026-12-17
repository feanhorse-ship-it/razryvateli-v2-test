export type ClubRole = 'player'|'staff';
export type Member = {
  id:number; alias:string; listed:boolean; version:number; badge:ClubRole|'president'|null;
  decision:'revoked'|'rejected'|null; pending:ClubRole|null; code:string|null; deadline:number|null;
};
export type Leader = {badge:ClubRole|'president'|null;id:number; alias:string; place:number; games:number; exact:number; points:number};
export type Forecast = {club:number; rival:number; points:number|null; version:number};
export type Fixture = {
  id:number; slug:string; date:string; time:string; start:number; opponent:string;
  home:boolean; stadium:string; open:boolean; pick:Forecast|null; result:string|null;
  status:'open'|'live'|'final'|'archived'|'waiting';
};
export type Board = {
  revision:number; now:number; me:Member|null; aliases:string[]; matches:Fixture[]; leaders:Leader[];
};
export type Panel = 'register'|'login'|'profile'|'delete'|'key'|'rename';
export type Action = 'register'|'login'|'logout'|'visibility'|'pick'|'delete'|'rename'|'request'|'cancel';
export type Task = (action:Action, body?:Record<string,unknown>)=>Promise<void>;
export function ticket(id:number) {return String(id).padStart(4,'0');}
export function summarize(matches:Fixture[]){
  const picks=matches.flatMap(m=>m.pick?[m.pick]:[]);
  const finals=picks.filter(p=>p.points!==null);
  return {
    entries:picks.length, games:finals.length, exact:finals.filter(p=>p.points===3).length,
    hits:finals.filter(p=>p.points).length, points:finals.reduce((sum,p)=>sum+(p.points??0),0)
  };
}
export async function api<T>(action?:Action,body?:Record<string,unknown>):Promise<T> {
  const response=await fetch('/api/league'+(action?'/'+action:''),{
    credentials:'same-origin',cache:'no-store',
    ...(action?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body??{})}:{})
  });
  const result=await response.json().catch(()=>null);
  if(!response.ok||!result) throw new Error(result?.error||'Кабинет временно недоступен. Попробуй обновить страницу.');
  return result;
}
