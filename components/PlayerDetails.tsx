import type {Player} from '@/data/players';
export default function PlayerDetails({player:p}:{player:Player}){
 const facts=[['Прозвище',p.nickname],['Рабочая нога',p.foot],['Дополнительные позиции',p.secondaryPosition],['В клубе с',p.joined]].filter(([,v])=>Boolean(v));
 const stories=[['Футбольный путь',p.career],['Игровой стиль и сильные стороны',p.style],['Достижения',p.achievements]].filter(([,v])=>Boolean(v));
 return <section className="player-dossier"><div className="eyebrow">ЛИЧНОЕ ДЕЛО / ПЕРВАЯ КОМАНДА</div><h2>Ближе к игроку.</h2>{facts.length>0&&<dl className="dossier-facts">{facts.map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}{stories.map(([k,v])=><article key={k}><h3>{k}</h3><p>{v}</p></article>)}{p.quote&&<blockquote><span>Личная цитата</span><p>«{p.quote}»</p></blockquote>}{!facts.length&&!stories.length&&!p.quote&&<p className="muted">Расширенную анкету пока готовит клубная редакция.</p>}</section>;
}
