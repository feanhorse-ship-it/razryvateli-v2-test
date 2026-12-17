import Link from 'next/link';
import {PageHead} from '@/components/ClubUI';
import {telegram,tiktok} from '@/data/site';
import Image from 'next/image';
export const metadata={alternates:{canonical:'/about'},title:'О клубе'};
export default function About(){return <><PageHead label="Санкт-Петербург" title="О клубе"/><section className="wrap section profile-grid"><Image src="/images/logo.png" alt="Эмблема клуба" width={480} height={480} unoptimized/><div className="prose"><h2>ФК «Разрыватели»</h2><p>Сине-золотые — футбольная команда из Санкт-Петербурга. На официальном сайте собраны новости, состав команды и клубный календарь сезона 2026/27.</p><h2>Клубный музей</h2><p>Летопись клуба, архив результатов, зал славы и особый фонд.</p><div className="hero-actions"><Link className="btn" href="/museum/">Открыть музей →</Link></div><h2>Клубные соцсети</h2><div className="hero-actions"><a className="btn" href={telegram} target="_blank" rel="noopener noreferrer">Telegram ↗</a><a className="btn secondary" href={tiktok} target="_blank" rel="noopener noreferrer">TikTok ↗</a></div></div></section></>}
