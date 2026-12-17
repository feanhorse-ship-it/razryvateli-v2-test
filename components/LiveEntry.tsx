'use client';
import {useSearchParams} from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {useClub} from './ClubContent';
import {PageHead,MatchTile} from './ClubUI';
import PlayerStats from './PlayerStats';
import PlayerDetails from './PlayerDetails';
import PlayerRatingCard from './PlayerRatingCard';
import MatchCentre from './MatchCentre';
type Kind='news'|'squad'|'matches';
export function LiveEntry({kind,slug}:{kind:Kind;slug:string}){const {content,ready,unavailable}=useClub();
const missing=<section className="wrap section"><h1>{unavailable?"Данные временно недоступны":ready?"Запись не найдена":"Загрузка записи…"}</h1><p>{unavailable?"Попробуй обновить страницу.":ready?"Запись отсутствует в доступном архиве.":"Получаем данные клуба."}</p><Link className="text-link" href={`/${kind}/`}>← Вернуться к списку</Link></section>;
if(kind==='news'){const article=content.news.find(n=>n.slug===slug);if(!article)return missing;return <article className="wrap article"><Link className="text-link" href="/news">← Все новости</Link><div className="eyebrow">{article.category} / {article.date}</div><h1>{article.title}</h1><p className="lead">{article.excerpt}</p><Image src={article.cover} alt={article.title} width={1200} height={800} unoptimized className="article-image"/><div className="prose">{article.content.map((text,i)=><p key={i}>{text}</p>)}</div></article>}
if(kind==='squad'){const player=content.players.find(p=>p.slug===slug);if(!player)return missing;return <section className="wrap section profile"><Link href="/squad" className="text-link">← Весь состав</Link><div className="profile-grid"><div className="profile-photo"><Image src={player.photo} alt={player.name} width={700} height={900} priority unoptimized/><span>{player.number}</span></div><div className="profile-info"><div className="eyebrow">ПЕРВАЯ КОМАНДА / № {player.number}</div><div className="eyebrow profile-position">{player.position}{player.captain?' / Капитан':''}</div><h1>{player.name}</h1><p className="lead">{player.description}</p><div className="profile-stats">{[['Номер',player.number],['Возраст',player.age?`${player.age} лет`:'—'],['Рост',player.height?`${player.height} см`:'—'],['Вес',player.weight?`${player.weight} кг`:'—']].map(([label,value])=><div key={label}><small>{label}</small><b>{value}</b></div>)}</div><p className="muted">Анкетные данные из клубного архива.</p><PlayerRatingCard player={player}/><PlayerStats id={player.id}/><PlayerDetails player={player}/></div></div></section>}
const match=content.matches.find(m=>m.slug===slug);if(!match)return missing;return <><PageHead label="Матч-центр" title={`Разрыватели — ${match.opponent}`} description={`${match.date} · ${match.stadium}`}/><section className="wrap section detail"><Link className="text-link" href="/matches">← Все матчи</Link><MatchTile match={match}/>{match.poster&&<Image src={match.poster} alt={`Постер матча — ${match.opponent}`} width={1000} height={1000} unoptimized className="article-image"/>}<div className="prose"><h2>О матче</h2><p>{match.description}</p>{!match.played&&!match.live&&<p>Итоговый счёт пока не внесён.</p>}</div><MatchCentre match={match}/></section></>;
}
export function QueryEntry(){const q=useSearchParams();const kind=q.get('kind');const slug=q.get('slug');return (kind==='news'||kind==='squad'||kind==='matches')&&slug&&/^[a-z0-9-]+$/.test(slug)?<LiveEntry kind={kind} slug={slug}/>:<section className="wrap section"><h1>Запись не найдена</h1><Link href="/">На главную</Link></section>}
