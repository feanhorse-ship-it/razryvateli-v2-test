import type {News} from './news';
import type {Player} from './players';
import type {Match} from './matches';
export type Fan={id:number;slug:string;name:string;title:string;description:string;date:string;consent:boolean};
export type ClubContent={news:News[];players:Player[];matches:Match[];fans?:Fan[]};
export type Snapshot={revision:number;content:ClubContent};
export const positions=['Вратарь','Защитник','Полузащитник','Нападающий'] as const;
export const newsPhotos=['/images/crest.webp',...Array.from({length:3},(_,i)=>`/news/news${i+1}.jpg`)];
export const playerPhotos=['/images/crest.webp',...Array.from({length:9},(_,i)=>`/players/player${i+1}.jpg`)];
export function entryHref(kind:'news'|'squad'|'matches',slug:string){return kind==='news'?`/news/${encodeURIComponent(slug)}/`:`/entry/?kind=${kind}&slug=${encodeURIComponent(slug)}`;}
