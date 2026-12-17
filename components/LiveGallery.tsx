'use client';
import {useClub} from '@/components/ClubContent';
import {PageHead,PlayerTile} from '@/components/ClubUI';
export default function LiveGallery(){const {content:{players}}=useClub();return <><PageHead label="Медиа" title="Фотогалерея" description="Портреты игроков из клубного архива."/><section className="wrap section"><div className="player-grid">{players.map(player=><PlayerTile key={player.id} player={player}/>)}</div></section></>}
