'use client';
import {useRef,useState} from 'react';
import type {PointerEvent,KeyboardEvent} from 'react';
import type {Player} from '@/data/players';
import {useClub} from './ClubContent';
import {assign,clamp,defaultFormation,formations,makeSpots,parseSaved} from '@/data/tactics';
import type {Formation,Spot} from '@/data/tactics';
const storageKey='razryvateli:tactics:v1';
export default function TacticsBoard(){const {revision,ready,unavailable,content:{players}}=useClub();return <TacticsInner key={`${revision}:${ready}:${unavailable}`} players={players}/>;}
function TacticsInner({players}:{players:Player[]}){
 const byId=(id:number|null)=>players.find(p=>p.id===id);
 const [formation,setFormation]=useState<Formation>(defaultFormation);
 const [spots,setSpots]=useState<Spot[]>(()=>makeSpots(defaultFormation,players));
 const [selected,setSelected]=useState(1);
 const [status,setStatus]=useState('');
 const pitch=useRef<HTMLDivElement>(null);
 const drag=useRef<{id:number;pointer:number;startX:number;startY:number;x:number;y:number;moved:boolean}|null>(null);
 const current=spots.find(s=>s.id===selected);
 const used=new Set(spots.flatMap(s=>s.playerId===null?[]:[s.playerId]));
 const move=(id:number,x:number,y:number)=>setSpots(prev=>prev.map(s=>s.id===id?{...s,x:clamp(x),y:clamp(y)}:s));
 function change(f:Formation){setFormation(f);setSpots(makeSpots(f,players));setSelected(1);setStatus('Схема изменена. Расстановка — предложенный вариант, не официальный состав.');}
 function start(e:PointerEvent<HTMLButtonElement>,s:Spot){if(e.button!==0)return;e.stopPropagation();setSelected(s.id);setStatus('');drag.current={id:s.id,pointer:e.pointerId,startX:e.clientX,startY:e.clientY,x:s.x,y:s.y,moved:false};e.currentTarget.setPointerCapture(e.pointerId);}
 function moving(e:PointerEvent<HTMLButtonElement>){const d=drag.current;const r=pitch.current?.getBoundingClientRect();if(!d||d.pointer!==e.pointerId||!r||!r.width||!r.height)return;
 const dx=e.clientX-d.startX,dy=e.clientY-d.startY;if(Math.hypot(dx,dy)>3)d.moved=true;if(d.moved)move(d.id,d.x+dx/r.width*100,d.y+dy/r.height*100);}
 function end(e:PointerEvent<HTMLButtonElement>){if(drag.current?.pointer===e.pointerId)drag.current=null;if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);}
 function keyMove(e:KeyboardEvent<HTMLButtonElement>,s:Spot){const directions:Record<string,[number,number]>={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};const d=directions[e.key];if(!d)return;e.preventDefault();setSelected(s.id);move(s.id,s.x+d[0]*(e.shiftKey?5:2),s.y+d[1]*(e.shiftKey?5:2));}
 function save(){try{localStorage.setItem(storageKey,JSON.stringify({formation,spots}));setStatus('Схема сохранена в этом браузере.');}catch{setStatus('Не удалось сохранить схему: браузер ограничивает локальное хранилище.');}}
 function load(){try{const raw=localStorage.getItem(storageKey);const a=raw&&parseSaved(raw,players);if(!a){setStatus('Сохранённая схема не найдена или устарела.');return;}setFormation(a.formation);setSpots(a.spots);setSelected(1);setStatus('Схема восстановлена.');}catch{setStatus('Не удалось прочитать сохранённую схему.');}}
 async function copy(){const text=['ФК «Разрыватели» — тактическая схема',`${formations[formation].size}×${formations[formation].size} / ${formation}`, ...spots.map(s=>{const p=byId(s.playerId);return `${s.id}. ${p?`№${p.number} ${p.name}`:'Свободная позиция'} (${Math.round(s.x)}%, ${Math.round(s.y)}%)`;})].join('\n');try{await navigator.clipboard.writeText(text);setStatus('Состав и координаты скопированы.');}catch{setStatus('Копирование недоступно в этом браузере.');}}
 return <div className="tactics-layout">
 <div className="tactics-main"><div className="tactics-top"><div><div className="eyebrow">РАЗРЫВАТЕЛИ / ТАКТИКА</div><h2>{formation} <span>· {formations[formation].size}×{formations[formation].size}</span></h2></div><div className="tactics-direction">↑ АТАКА</div></div>
 <div className="tactics-pitch" ref={pitch} onClick={e=>{if(!current)return;const r=e.currentTarget.getBoundingClientRect();move(current.id,(e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100);}}>
 <svg className="tactics-lines" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth=".48"><rect x="3" y="3" width="94" height="134" rx=".4"/><path d="M3 70H97 M25 3V25H75V3 M25 137V115H75V137 M39 3V11H61V3 M39 137V129H61V137 M44 3V.5H56V3 M44 137V139.5H56V137"/><circle cx="50" cy="70" r="13"/><path d="M40 25Q50 35 60 25 M40 115Q50 105 60 115"/></g><g fill="currentColor"><circle cx="50" cy="70" r=".8"/><circle cx="50" cy="18" r=".65"/><circle cx="50" cy="122" r=".65"/></g></svg>
 {spots.map(s=>{const p=byId(s.playerId);return <button type="button" key={s.id} aria-label={`${p?.name??'Свободная позиция'}; ${Math.round(s.x)}%, ${Math.round(s.y)}%. Стрелки перемещают игрока.`} aria-pressed={selected===s.id} className={`tactics-marker ${selected===s.id?'is-selected':''} ${!p?'is-empty':''}`} style={{left:`${s.x}%`,top:`${s.y}%`}} onPointerDown={e=>start(e,s)} onPointerMove={moving} onPointerUp={end} onPointerCancel={end} onClick={e=>{e.stopPropagation();setSelected(s.id);}} onKeyDown={e=>keyMove(e,s)}><span className="tactics-number">{p?.number??'+'}</span><span className="tactics-name">{p?.name.split(' ').slice(1).join(' ')||'Свободно'}</span></button>;})}
 </div><p className="tactics-hint">Перетаскивай игроков или выбери игрока и коснись нужного места на поле. На клавиатуре — стрелки, Shift + стрелки для большого шага.</p></div>
 <aside className="tactics-sidebar"><div className="tactics-panel"><div className="eyebrow">01 / ФОРМАТ</div><h3>Расстановка</h3><div className="tactics-formations">{(Object.keys(formations) as Formation[]).map(f=><button type="button" key={f} aria-pressed={formation===f} onClick={()=>change(f)}><b>{f}</b><small>{formations[f].size}×{formations[f].size}</small></button>)}</div><p>При смене схемы позиции сбрасываются. Варианты рассчитаны на текущий состав.</p></div>
 <div className="tactics-panel"><div className="eyebrow">02 / СОСТАВ</div><h3>{byId(current?.playerId??null)?.name??'Свободная позиция'}</h3><label htmlFor="tactics-player">Игрок на позиции {selected}</label><select id="tactics-player" value={current?.playerId??''} onChange={e=>{const id=e.target.value?Number(e.target.value):null;setSpots(prev=>assign(prev,selected,id));setStatus('Состав изменён.');}}><option value="">Свободная позиция</option>{players.map(p=><option key={p.id} value={p.id}>№{p.number} {p.name}{used.has(p.id)&&p.id!==current?.playerId?' (на поле)':''}</option>)}</select><p>Если выбранный футболист уже на поле, игроки поменяются местами.</p><div className="tactics-bench"><strong>Вне поля</strong>{players.filter(p=>!used.has(p.id)).map(p=><button key={p.id} type="button" onClick={()=>{setSpots(prev=>assign(prev,selected,p.id));setStatus('Игрок заменён.');}}><b>{p.number}</b><span>{p.name}</span><span aria-hidden="true">↗</span></button>)}{players.every(p=>used.has(p.id))&&<p>Все футболисты на поле.</p>}</div></div>
 <div className="tactics-panel"><div className="eyebrow">03 / СХЕМА</div><h3>Тренерский штаб</h3><div className="tactics-actions"><button className="btn" type="button" onClick={save}>Сохранить</button><button className="btn secondary" type="button" onClick={load}>Восстановить</button><button className="btn secondary" type="button" onClick={copy}>Копировать состав</button><button className="btn secondary" type="button" onClick={()=>change(formation)}>Сбросить</button></div><p role="status" aria-live="polite">{status||'Сохранение действует только в этом браузере.'}</p></div></aside></div>;
}
