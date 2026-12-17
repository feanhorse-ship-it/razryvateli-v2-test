'use client';
import {useClub} from '@/components/ClubContent';
import {PageHead,PlayerTile,SectionTitle} from '@/components/ClubUI';
import RatingCollection from './RatingCollection';
export default function LiveSquad(){const {content:{players}}=useClub();return <><PageHead label="Первая команда / 2026–27" title="Состав" description="Футболисты ФК «Разрыватели»."/><div className="wrap"><RatingCollection players={players}/>{(['Вратарь','Защитник','Полузащитник','Нападающий'] as const).map((position,i)=><section className="section squad-group" key={position}><SectionTitle label={`0${i+1} / Состав`} title={['Вратари','Защитники','Полузащитники','Нападающие'][i]}/><div className="player-grid">{players.filter(p=>p.position===position).map(player=><PlayerTile key={player.id} player={player}/>)}</div></section>)}</div></>}
