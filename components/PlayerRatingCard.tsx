import Image from 'next/image';
import type {Player,PlayerRating} from '@/data/players';
const attributes=[['pace','СКР','Скорость'],['shooting','УДР','Удар'],['passing','ПАС','Пас'],['dribbling','ДРБ','Дриблинг'],['defending','ЗАЩ','Защита'],['physical','ФИЗ','Физическая подготовка']] as const;
export const overall=(rating:PlayerRating)=>Math.round(attributes.reduce((sum,[key])=>sum+rating[key],0)/attributes.length);
const variants={'Клубная':'club','Золотая':'gold','Особая':'special','Легенда':'legend'} as const;
const positions={'Вратарь':'ВРТ','Защитник':'ЗАЩ','Полузащитник':'ПЗ','Нападающий':'НАП'} as const;
export function RatingVisual({player:p}:{player:Player}){
 const r=p.rating;if(!r)return null;
 return <div className={`rating-card rating-${variants[r.category]}`}><div className="rating-serial">RAZRYVATELI / {r.category.toUpperCase()}</div><div className="rating-portrait"><Image src={p.photo} alt="" width={360} height={420} unoptimized/><div className="rating-grade"><b>{overall(r)}</b><span>{positions[p.position]}</span><Image src="/images/crest.webp" alt="" width={38} height={38} unoptimized/></div><span className="rating-number">№ {p.number}</span></div><div className="rating-name">{p.name}</div><dl className="rating-metrics">{attributes.map(([key,short,label])=><div key={key}><dt title={label}>{short}<span className="rating-sr"> — {label}</span></dt><dd>{r[key]}</dd></div>)}</dl></div>;
}
export default function PlayerRatingCard({player:p}:{player:Player}){
 if(!p.rating)return <section className="player-rating"><h2>Клубный рейтинг</h2><p className="muted">Карточка ещё не выпущена.</p></section>;
 const history=p.ratingHistory??[];
 return <section className="player-rating"><div className="eyebrow">РАЗРЫВАТЕЛИ / КОЛЛЕКЦИЯ</div><h2>Клубная карточка.</h2><RatingVisual player={p}/>{p.rating.note&&<p className="rating-note">{p.rating.note}</p>}<p className="muted">Субъективная оценка клубной редакции, не официальная статистика и не рейтинг EA. Общий балл — среднее шести характеристик с округлением; для всех позиций используется одна формула.</p>{history.length>0&&<details className="rating-history"><summary>История публикаций рейтинга ({history.length})</summary><ol>{[...history].reverse().map((entry,i)=><li key={`${entry.at}-${i}`}><time dateTime={entry.at}>{new Date(entry.at).toLocaleDateString('ru-RU',{timeZone:'Europe/Moscow'})}</time><b>{entry.overall}</b><span>{entry.category}</span></li>)}</ol></details>}</section>;
}
