'use client';
import {useEffect,useRef,useState} from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {usePathname} from 'next/navigation';
import {ticket} from '@/data/site';
const links=[['/','Главная'],['/news','Новости'],['/matches','Матчи'],['/squad','Команда'],['/stats/','Статистика'],['/about','Клуб'],['/fans','Фан-зона']];
export default function Header(){
 const [open,setOpen]=useState(false);const pathname=usePathname();const root=useRef<HTMLElement>(null);const toggle=useRef<HTMLButtonElement>(null);
 useEffect(()=>{if(!open)return;function escape(e:KeyboardEvent){if(e.key==='Escape'){setOpen(false);toggle.current?.focus();}}function outside(e:PointerEvent){if(e.target instanceof Node&&!root.current?.contains(e.target))setOpen(false);}document.addEventListener('keydown',escape);document.addEventListener('pointerdown',outside);return()=>{document.removeEventListener('keydown',escape);document.removeEventListener('pointerdown',outside);};},[open]);
 return <header className="site-header" ref={root}><div className="wrap header-inner"><Link href="/" className="brand" onClick={()=>setOpen(false)}><Image src="/images/crest.webp" width={55} height={55} alt="" unoptimized/><span><b>РАЗРЫВАТЕЛИ</b><small>ФУТБОЛЬНЫЙ КЛУБ • СПБ</small></span></Link><button ref={toggle} className="menu-toggle" type="button" aria-expanded={open} aria-controls="club-nav" aria-label={open?'Закрыть меню':'Открыть меню'} onClick={()=>setOpen(!open)}>{open?'✕':'☰'}</button><nav id="club-nav" aria-label="Основное меню" className={open?'nav open':'nav'}>{links.map(([href,label])=>{const route=href.replace(/\/$/,'');const active=href==='/'?pathname==='/':pathname===route||pathname.startsWith(route+'/');return href==='/stats/'?<a key={href} href={href} onClick={()=>setOpen(false)}>{label}</a>:<Link key={href} href={href} aria-current={active?'page':undefined} onClick={()=>setOpen(false)}>{label}</Link>})}<a className="btn nav-ticket" href={ticket} target="_blank" rel="noopener noreferrer">Билеты ↗</a></nav></div></header>
}
