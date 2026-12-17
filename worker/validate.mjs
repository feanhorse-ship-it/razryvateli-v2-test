import {isMediaPath} from './media.mjs';
const positions=['Вратарь','Защитник','Полузащитник','Нападающий'];
const months=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
const coverPaths=['/images/crest.webp',...Array.from({length:3},(_,i)=>`/news/news${i+1}.jpg`)];
const playerPaths=['/images/crest.webp',...Array.from({length:9},(_,i)=>`/players/player${i+1}.jpg`)];
const plain=(v)=>v!==null&&typeof v==='object'&&!Array.isArray(v);
function assert(ok,message){if(!ok)throw new Error(message);}
function text(v,label,max,min=1){assert(typeof v==='string'&&v.trim().length>=min&&v.length<=max&&!/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(v),`${label}: недопустимый текст (до ${max} символов).`);return v.trim();}
function int(v,label,min,max){assert(Number.isSafeInteger(v)&&v>=min&&v<=max,`${label}: число от ${min} до ${max}.`);return v;}
function bool(v,label){assert(typeof v==='boolean',`${label}: требуется да или нет.`);return v;}
function one(v,values,label){assert(values.includes(v),`${label}: неизвестное значение.`);return v;}
function image(v,values,label){return isMediaPath(v)?v:one(v,values,label);}
function date(v,label){v=text(v,label,40);const m=/^(\d{1,2}) ([а-яё]+) (\d{4})$/.exec(v);assert(m&&months.includes(m[2]),`${label}: формат «3 августа 2026».`);const y=Number(m[3]),mo=months.indexOf(m[2]),d=Number(m[1]),dt=new Date(Date.UTC(y,mo,d));assert(y>=1900&&y<=2100&&dt.getUTCFullYear()===y&&dt.getUTCMonth()===mo&&dt.getUTCDate()===d,`${label}: неверная дата.`);return v;}
function common(r,ids,slugs,label){assert(plain(r),`${label}: запись не является объектом.`);const id=int(r.id,label+' ID',1,Number.MAX_SAFE_INTEGER);const slug=text(r.slug,label+' адрес',80);assert(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug),`${label}: адрес — латиница, цифры и дефис.`);assert(!ids.has(id)&&!slugs.has(slug),`${label}: повторяется ID или адрес.`);ids.add(id);slugs.add(slug);return {id,slug};}
function collection(v,label,max,fn){assert(Array.isArray(v)&&v.length<=max,`${label}: допустимо до ${max} записей.`);const ids=new Set(),slugs=new Set();return v.map((r,i)=>{const l=`${label} ${i+1}`;return {...common(r,ids,slugs,l),...fn(r,l)};});}
export const playerDetailKeys=['nickname','foot','secondaryPosition','joined','career','style','achievements','quote'];
const playerDetailLimits={'nickname': 80, 'foot': 30, 'secondaryPosition': 120, 'joined': 80, 'career': 1000, 'style': 800, 'achievements': 800, 'quote': 250};
function playerDetails(r,l){const details={};for(const k of playerDetailKeys){if(r[k]===undefined)continue;const value=text(r[k],l+" "+k,playerDetailLimits[k],0);if(k==="foot"&&value)one(value,["Правая","Левая","Обе"],l+" рабочая нога");if(value)details[k]=value;}return details;}
export const ratingKeys=['pace','shooting','passing','dribbling','defending','physical'];
const ratingCategories=['Клубная','Золотая','Особая','Легенда'];
export function ratingOverall(r){return Math.round(ratingKeys.reduce((sum,k)=>sum+r[k],0)/ratingKeys.length);}
function ratingDetails(r,l){
 if(r.rating===undefined||r.rating===null)return {};
 assert(plain(r.rating)&&r.rating.consent===true,l+': подтвердите согласие игрока на публикацию рейтинга.');
 const rating={};for(const k of ratingKeys)rating[k]=int(r.rating[k],l+' '+k,1,99);
 rating.category=one(r.rating.category,ratingCategories,l+' категория');rating.note=text(r.rating.note??'',l+' комментарий',300,0);rating.consent=true;
 const raw=r.ratingHistory??[];assert(Array.isArray(raw)&&raw.length<=20,l+': до 20 записей истории рейтинга.');
 const history=raw.map(x=>{assert(plain(x)&&typeof x.at==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(x.at)&&Number.isFinite(Date.parse(x.at)),l+': неверная дата рейтинга.');return {at:x.at,overall:int(x.overall,l+' общий рейтинг',1,99),category:one(x.category,ratingCategories,l+' категория истории')};});
 return {rating,...(history.length?{ratingHistory:history}:{})};
}
export const matchDetailKeys=['live','liveScore','lineup','bench','events','report'];
const eventTypes=['Гол Разрывателей','Гол соперника','Жёлтая карточка','Красная карточка','Замена','Начало','Перерыв','Конец','Комментарий'];
function matchDetails(r,l,played,archived,score){
 const d={};const live=r.live===undefined?false:bool(r.live,l+' в эфире');
 assert(!live||(!played&&!archived),l+': завершённый или архивный матч не может быть в эфире.');
 if(live)d.live=true;
 const liveScore=r.liveScore===undefined?'':text(r.liveScore,l+' текущий счёт',9,0);
 assert(!liveScore||(live&&/^\d{1,3}:\d{1,3}$/.test(liveScore)),l+': текущий счёт возможен только в эфире, формат 2:1.');
 if(liveScore)d.liveScore=liveScore;
 for(const k of ['lineup','bench']){if(r[k]===undefined)continue;assert(Array.isArray(r[k])&&r[k].length<=25,l+': до 25 записей в каждом списке состава.');d[k]=r[k].map(x=>text(x,l+' состав',120));if(!d[k].length)delete d[k];}
 if(r.events!==undefined){assert(Array.isArray(r.events)&&r.events.length<=120,l+': до 120 событий.');let goals=0,against=0;
 const events=r.events.map(x=>{x=text(x,l+' событие',400);const m=/^(\d{1,3})(?:\+(\d{1,2}))?\s*\|\s*([^|]+)\|\s*(.+)$/.exec(x);assert(m&&Number(m[1])<=180&&(!m[2]||Number(m[2])<=30),l+': событие в формате 12 | Гол Разрывателей | описание.');const type=m[3].trim();one(type,eventTypes,l+' тип события');const desc=text(m[4],l+' описание события',300);if(type==='Гол Разрывателей')goals++;if(type==='Гол соперника')against++;return {line:`${Number(m[1])}${m[2]?'+'+Number(m[2]):''} | ${type} | ${desc}`,minute:Number(m[1]),extra:Number(m[2]||0)};});
 const known=played?score:liveScore;if(known){const [a,b]=known.split(':').map(Number);assert(goals<=a&&against<=b,l+': число голов в ленте превышает указанный счёт.');}
 if(events.length)d.events=events.sort((a,b)=>a.minute-b.minute||a.extra-b.extra).map(x=>x.line);
 }
 if(r.report!==undefined){const report=text(r.report,l+' отчёт',4000,0);if(report)d.report=report;}
 return d;
}
export function validateContent(v){assert(plain(v),'Неверный формат данных.');const news=collection(v.news,'Новость',300,(r,l)=>{assert(Array.isArray(r.content)&&r.content.length<=60,`${l}: до 60 абзацев.`);return {title:text(r.title,l+' заголовок',180),date:date(r.date,l),category:text(r.category,l+' рубрика',60),cover:image(r.cover,coverPaths,l+' обложка'),excerpt:text(r.excerpt,l+' анонс',500),content:r.content.map(x=>text(x,l+' абзац',3000))};});
const players=collection(v.players,'Игрок',100,(r,l)=>({name:text(r.name,l+' имя',120),number:int(r.number,l+' номер',0,999),position:one(r.position,positions,l+' позиция'),age:int(r.age,l+' возраст',0,120),height:int(r.height,l+' рост',0,250),weight:int(r.weight,l+' вес',0,250),captain:bool(r.captain,l+' капитан'),photo:image(r.photo,playerPaths,l+' фото'),description:text(r.description,l+' описание',2000,0),...playerDetails(r,l),...ratingDetails(r,l)}));
const matches=collection(v.matches,'Матч',300,(r,l)=>{const played=bool(r.played,l+' завершён');const score=text(r.score,l+' счёт',9);assert(played?/^\d{1,3}:\d{1,3}$/.test(score):score==='-',`${l}: счёт должен быть 4:1 либо «-» для матча без результата.`);const time=text(r.time,l+' время',5);assert(/^([01]\d|2[0-3]):[0-5]\d$/.test(time),`${l}: время в формате ЧЧ:ММ.`);const archived=r.archived===undefined?false:bool(r.archived,l+' архивный');return {opponent:text(r.opponent,l+' соперник',120),date:date(r.date,l),time,stadium:text(r.stadium,l+' место',150),home:bool(r.home,l+' домашний'),played,archived,score,poster:image(r.poster,['','/images/match-poster.png'],l+' постер'),description:text(r.description,l+' описание',3000,0),...matchDetails(r,l,played,archived,score)};});
const fans=collection(v.fans===undefined?[]:v.fans,'Болельщик',100,(r,l)=>{assert(r.consent===true,`${l}: подтверди согласие на публикацию имени или псевдонима.`);return {name:text(r.name,l+' имя или псевдоним',100),title:text(r.title,l+' почётное звание',120),description:text(r.description??'',l+' описание',500,0),date:date(r.date,l),consent:true};});
return {news,players,matches,...(fans.length?{fans}:{})};}
