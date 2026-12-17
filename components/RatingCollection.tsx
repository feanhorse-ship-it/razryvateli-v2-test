'use client';
import {useState} from 'react';
import Link from 'next/link';
import type {Player} from '@/data/players';
import {entryHref} from '@/data/content';
import {RatingVisual,overall} from './PlayerRatingCard';
export default function RatingCollection({players}:{players:Player[]}){
 const [category,setCategory]=useState('Все');const [sort,setSort]=useState('number');
 const rated=players.filter(p=>p.rating);const cards=rated.filter(p=>category==='Все'||p.rating?.category===category).sort((a,b)=>sort==='overall'?overall(b.rating!)-overall(a.rating!)||a.number-b.number:a.number-b.number);
 return <section className="section rating-collection" id="cards"><div className="eyebrow">КЛУБНАЯ КОЛЛЕКЦИЯ</div><h2>Карточки футболистов.</h2><p className="muted">Редакционные оценки и специальные выпуски. Не официальные рейтинги EA.</p>{rated.length? <><div className="rating-filters"><label>Категория<select value={category} onChange={e=>setCategory(e.target.value)}>{['Все','Клубная','Золотая','Особая','Легенда'].map(x=><option key={x}>{x}</option>)}</select></label><label>Сортировка<select value={sort} onChange={e=>setSort(e.target.value)}><option value="number">По номеру</option><option value="overall">По рейтингу</option></select></label></div><div className="rating-collection-grid">{cards.map(p=><Link className="rating-link" href={entryHref('squad',p.slug)} key={p.id} aria-label={`Карточка: ${p.name}`}><RatingVisual player={p}/></Link>)}</div>{!cards.length&&<p>В этой категории пока нет карточек.</p>}</>:<p className="rating-note">Первый выпуск готовит редакция клуба. Оценки появятся после согласования с футболистами.</p>}</section>;
}
