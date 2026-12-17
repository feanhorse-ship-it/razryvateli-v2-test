'use client';
import {useClub} from '@/components/ClubContent';
import {sortNews} from '@/data/site';
import {PageHead,NewsTile} from '@/components/ClubUI';
export default function LiveNews(){const {content:{news}}=useClub();const sortedNews=sortNews(news);return <><PageHead label="Пресс-центр" title="Новости" description="Все публикации клуба в одном месте."/><section className="section wrap"><div className="news-grid">{sortedNews.map(item=><NewsTile key={item.id} item={item}/>)}</div></section></>}
