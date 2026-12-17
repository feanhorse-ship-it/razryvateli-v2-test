import Link from 'next/link';
import {PageHead} from '@/components/ClubUI';
import TacticsBoard from '@/components/TacticsBoard';
import './tactics.css';
export const metadata={robots:{index:false,follow:false},title:'Тактическая доска',description:'Собери свою расстановку ФК «Разрыватели» и подготовь план на матч.',alternates:{canonical:'/fans/tactics/'}};
export default function Tactics(){return <><PageHead label="Тренерская / Клубная тактика" title="Тактическая доска" description="Собери стартовый состав, расставь игроков и сохрани собственный план на матч."/><section className="wrap section tactics-section"><Link href="/fans/" className="text-link">← Фан-зона</Link><TacticsBoard/><p className="tactics-disclaimer">Расстановки — пользовательские варианты, не официальные решения тренерского штаба. Состав взят из существующей базы сайта.</p></section></>}
