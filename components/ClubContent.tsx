'use client';
import {createContext,useContext,useEffect,useState} from 'react';
import {type Snapshot} from '@/data/content';
const empty:Snapshot={revision:0,content:{news:[],players:[],matches:[]}};
const ClubContext=createContext<Snapshot & {ready:boolean;unavailable:boolean}>({...empty,ready:false,unavailable:false});
export function ClubContentProvider({children}:{children:React.ReactNode}){
 const [snapshot,setSnapshot]=useState(empty);const [ready,setReady]=useState(false);const [unavailable,setUnavailable]=useState(false);
 useEffect(()=>{let active=true;let serial=0;async function refresh(){const request=++serial;try{const r=await fetch('/api/content',{cache:'no-store'});if(!r.ok)throw Error();const s=await r.json();if(active&&request===serial&&Number.isSafeInteger(s.revision)&&Array.isArray(s.content?.news)&&Array.isArray(s.content?.players)&&Array.isArray(s.content?.matches)){setSnapshot(s);setUnavailable(false);}else throw Error();}catch{if(active&&request===serial){setSnapshot(empty);setUnavailable(true);}}finally{if(active&&request===serial)setReady(true);}}void refresh();const onFocus=()=>{if(document.visibilityState==='visible')void refresh();};document.addEventListener('visibilitychange',onFocus);const timer=window.setInterval(onFocus,60000);return()=>{active=false;document.removeEventListener('visibilitychange',onFocus);window.clearInterval(timer);};},[]);
 return <ClubContext.Provider value={{...snapshot,ready,unavailable}}>{unavailable&&<div role="status" className="wrap section">Данные клуба временно недоступны. Попробуй обновить страницу.</div>}{children}</ClubContext.Provider>;
}
export function useClub(){return useContext(ClubContext);}
