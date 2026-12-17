'use client';
import Link from 'next/link';
import {useClub} from './ClubContent';
import {PlayerTile} from './ClubUI';
export default function SponsorProfile(){const {content,ready,unavailable}=useClub();const player=content.players.find(p=>p.slug==='ilya-lopatin');return <section className="wrap section"><Link className="text-link" href="/">← На главную</Link><p className="muted">Шуточное партнёрство — часть клубного лора. Не является заявлением об официальном спонсорстве.</p>{player?<div className="player-grid"><PlayerTile player={player}/></div>:<p>{unavailable?'Данные временно недоступны.':ready?'Карточка футболиста сейчас не опубликована.':'Загружаем клубные данные…'}</p>}</section>}
