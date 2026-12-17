import type {Player} from './players';

export const scenarios = [
 {label:'Победа', lines:[
  'Мы не стали менять победную тактику по ходу матча. Особенно после того, как она начала работать.',
  'Главное сегодня — три очка. Остальные арифметические операции обсудим на тренировке.',
  'Команда выполнила установку на игру. Установка, правда, окончательно сформировалась на 85-й минуте.'
 ]},
 {label:'Ничья',lines:[
  'Мы взяли одно очко. Вопрос о двух остальных передан в аналитический отдел.',
  'Обе команды были достойны победы. Табло придерживается более консервативного мнения.',
  'Стратегически это не потеря двух очков, а инвестиция в интригу чемпионата.'
 ]},
 {label:'Поражение',lines:[
  'По итогам встречи выявлены перспективные направления для улучшения счёта.',
  'Соперник оказался сильнее в одном статистическом показателе. К сожалению, именно его вывели на табло.',
  'Результат не соответствует амбициям клуба. Амбиции остаются в силе.'
 ]},
 {label:'Матч перенесён',lines:[
  'Команда сохранила ворота в неприкосновенности. Подробный разбор игры не запланирован.',
  'Игроки успешно прошли теоретическую часть матча. Практическая состоится позднее.',
  'В рамках подготовки к сезону принято решение пока не раскрывать сопернику нашу тактику.'
 ]}
];

export type ClubQuestion = {prompt:string;options:string[];correct:string;explanation:string};
// Questions are generated from the same roster displayed on the site.
export function makeQuestions(players:Player[]=[]):ClubQuestion[]{
 const questions:ClubQuestion[]=[];
 const roster=players.filter(p=>players.filter(x=>x.number===p.number).length===1);
 for(const [i,p] of roster.slice(0,5).entries()){
  const distractors=roster.filter(x=>x.id!==p.id).slice(i%2,i%2+3);
  if(distractors.length!==3)continue;
  const options=distractors.map(x=>String(x.number));
  options.splice((i*3+1)%4,0,String(p.number));
  questions.push({prompt:`Под каким номером играет ${p.name}?`,options,correct:String(p.number),explanation:`${p.name} — №${p.number}, ${p.position.toLowerCase()}.`});
 }
 return questions;
}
