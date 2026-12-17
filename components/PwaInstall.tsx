'use client';
import {createContext,useContext,useEffect,useState,useRef,type ReactNode} from 'react';
import Link from 'next/link';

type InstallEvent=Event & {prompt:()=>Promise<unknown>;userChoice:Promise<{outcome:'accepted'|'dismissed'}>};
type InstallState={available:boolean;standalone:boolean;install:()=>Promise<void>};
const PwaContext=createContext<InstallState>({available:false,standalone:false,install:async()=>{}});
export function PwaProvider({children}:{children:ReactNode}){
 const pending=useRef<InstallEvent|null>(null);
 const [available,setAvailable]=useState(false);
 const [standalone,setStandalone]=useState(false);
 useEffect(()=>{
  const media=window.matchMedia('(display-mode: standalone)');
  const sync=()=>setStandalone(media.matches||Boolean((navigator as Navigator & {standalone?:boolean}).standalone));
  const capture=(event:Event)=>{event.preventDefault();pending.current=event as InstallEvent;setAvailable(true);};
  const installed=()=>{pending.current=null;setAvailable(false);sync();};
  sync();media.addEventListener('change',sync);window.addEventListener('beforeinstallprompt',capture);window.addEventListener('appinstalled',installed);
  if('serviceWorker' in navigator&&window.isSecureContext){navigator.serviceWorker.register('/sw.js',{scope:'/',updateViaCache:'none'}).catch(()=>{/* The online site remains usable. */});}
  return()=>{media.removeEventListener('change',sync);window.removeEventListener('beforeinstallprompt',capture);window.removeEventListener('appinstalled',installed);};
 },[]);
 async function install(){const event=pending.current;if(!event)return;pending.current=null;setAvailable(false);try{await event.prompt();await event.userChoice;}catch{/* Manual installation instructions remain available. */}}
 return <PwaContext.Provider value={{available,standalone,install}}>{children}</PwaContext.Provider>;
}
export function PwaFooterLink(){return <Link href="/install/">Приложение клуба ↗</Link>}
export function PwaInstallAction(){const {available,standalone,install}=useContext(PwaContext);return <div className="pwa-install-action" aria-live="polite">{standalone?<p className="pwa-installed">✓ Приложение открыто в отдельном окне.</p>:available?<button type="button" className="btn" onClick={()=>void install()}>Установить приложение ↓</button>:<p>Для установки воспользуйся инструкцией ниже. Если приложение уже установлено, открой его с главного экрана.</p>}</div>}
