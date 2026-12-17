import type {Match} from './matches';
import type {News} from './news';
import {entryHref} from './content';
import {dateISO} from './site';

export function museumData(matches:Match[],news:News[]){
const results=matches.flatMap(match=>{
  const score=/^\s*(\d+)\s*[:–-]\s*(\d+)\s*$/.exec(match.score);
  return match.played&&score?[{match,goalsFor:Number(score[1]),goalsAgainst:Number(score[2])}]:[];
});
const archiveStats={
  matches:results.length,
  wins:results.filter(r=>r.goalsFor>r.goalsAgainst).length,
  draws:results.filter(r=>r.goalsFor===r.goalsAgainst).length,
  losses:results.filter(r=>r.goalsFor<r.goalsAgainst).length,
  goalsFor:results.reduce((n,r)=>n+r.goalsFor,0),
  goalsAgainst:results.reduce((n,r)=>n+r.goalsAgainst,0),
  unknown:matches.filter(m=>!results.some(r=>r.match.id===m.id)).length,
};
const biggestWin=results.filter(r=>r.goalsFor>r.goalsAgainst).sort((a,b)=>(b.goalsFor-b.goalsAgainst)-(a.goalsFor-a.goalsAgainst)||b.goalsFor-a.goalsFor||a.match.id-b.match.id)[0];
type ArchiveEvent={id:string;date:string;kind:'Матч'|'Новости'|'Календарь';title:string;description:string;href:string;image?:string};
const archiveEvents:ArchiveEvent[]=[
 ...news.map(n=>({id:`news-${n.id}`,date:n.date,kind:'Новости' as const,title:n.title,description:n.excerpt,href:entryHref("news",n.slug),image:n.cover})),
 ...matches.map(m=>({id:`match-${m.id}`,date:m.date,kind:results.some(r=>r.match.id===m.id)?'Матч' as const:'Календарь' as const,title:`Разрыватели — ${m.opponent}`,description:results.some(r=>r.match.id===m.id)?`Результат: ${m.score}. ${m.description}`:'Запись в календаре. Результат в архиве отсутствует.',href:entryHref("matches",m.slug)}))
].sort((a,b)=>dateISO(a.date).localeCompare(dateISO(b.date))||a.id.localeCompare(b.id));
return {results,archiveStats,biggestWin,archiveEvents};}
export const exhibits=[
 {id:'01',icon:'board',title:'Доска великого плана',subtitle:'Тактическая мысль',description:'На ней была разработана схема, в которой каждый игрок знает, куда бежать. Остаётся согласовать, когда именно.',note:'В особо сложных случаях разрешается перевернуть доску.'},
 {id:'02',icon:'whistle',title:'Свисток последней надежды',subtitle:'Судейское наследие',description:'По легенде, способен остановить матч ровно в тот момент, когда результат устраивает тренерский штаб.',note:'Экспонат не сертифицирован для официальных соревнований.'},
 {id:'03',icon:'cup',title:'Кубок моральной победы',subtitle:'Наградной фонд',description:'Вручается за превосходство по показателям, которые по недосмотру организаторов не попали в протокол.',note:'Физическое наличие кубка не является обязательным.'},
 {id:'04',icon:'file',title:'Протокол о переносе тренировки',subtitle:'Клубная бюрократия',description:'Уникальный документ, позволяющий перенести тренировку на дату следующего согласования тренировки.',note:'Срок хранения: до начала подготовки к подготовке.'},
] as const;
