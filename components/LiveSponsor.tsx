'use client';
import Link from 'next/link';
import {useClub} from './ClubContent';
import {PageHead,PlayerTile} from '@/components/ClubUI';
export default function Sponsor(){const {content:{players}}=useClub();const player=players.find(p=>p.slug==='ilya-lopatin');return <><PageHead label="Партнёры" title="Илья Лопатин"/><section className="wrap section"><Link className="text-link" href="/">← На главную</Link><div className="player-grid">{player&&<PlayerTile player={player}/>}</div></section></>}
