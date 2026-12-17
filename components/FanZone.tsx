'use client';
import {useRef,useState} from 'react';
import Link from 'next/link';
import {makeQuestions} from '@/data/fanzone';
import {outcomes,topics,responseCount,detectTopic,chooseResponse} from '@/data/pressroom';
import {siteUrl} from '@/data/site';
import {useClub} from './ClubContent';
const categories=['Ошибка на сайте','Дизайн / удобство','Неточная информация','Идея для клуба'];

export function PressRoom(){
 const [outcome,setOutcome]=useState(0);
 const [question,setQuestion]=useState('');
 const [topicChoice,setTopicChoice]=useState('auto');
 const [result,setResult]=useState<{quote:string;topic:string;question:string;fallback:boolean}|null>(null);
 const [copied,setCopied]=useState(false);
 const [copyFailed,setCopyFailed]=useState(false);
 const history=useRef<Record<string,string[]>>({});
 const last=useRef('');
 const quoteRef=useRef<HTMLParagraphElement>(null);
 const detected=detectTopic(question);
 const topic=topicChoice==='auto'?detected:topics.find(t=>t.id===topicChoice);
 function clearResult(){setResult(null);setCopied(false);setCopyFailed(false)}
 function generate(){
  const key=topic?`topic-${topic.id}`:`outcome-${outcome}`;
  const lines=topic?topic.lines:outcomes[outcome].lines;
  const next=chooseResponse(lines,history.current[key]||[],last.current);
  history.current[key]=next.seen;last.current=next.answer;
  setResult({quote:next.answer,topic:topic?.label||outcomes[outcome].label,question:question.trim(),fallback:!!question.trim()&&!topic&&topicChoice==='auto'&&!/побед|пораж|проигр|ничь|итог|результат|матч|счет|счёт|игр/i.test(question)});
  setCopied(false);setCopyFailed(false);
 }
 return <article className="fan-panel" id="press">
  <div className="fan-index">01 / ПРЕСС-СЛУЖБА · {responseCount} РЕПЛИК</div>
  <h2>Послематчевая пресс-конференция</h2>
  <p className="fan-desc">Ты — журналист. Задай неудобный вопрос, а вымышленный тренер найдёт повод для оптимизма.</p>
  <div className="fan-index" style={{marginBottom:8}}>ИСХОД ВСТРЕЧИ</div>
  <div className="fan-options" role="group" aria-label="Исход встречи">{outcomes.map((s,i)=><button key={s.label} className="fan-choice" aria-pressed={i===outcome} onClick={()=>{setOutcome(i);clearResult()}} type="button">{s.label}</button>)}</div>
  <form onSubmit={e=>{e.preventDefault();generate()}}>
   <div className="fan-fields" style={{marginTop:18}}>
    <label className="fan-wide">Вопрос журналиста (необязательно)<textarea rows={2} maxLength={200} value={question} placeholder="Почему выбрали такую тактику?" onChange={e=>{setQuestion(e.target.value);clearResult()}}/><small>{question.length}/200 · Вопрос обрабатывается в браузере. Исход встречи используется для общих комментариев.</small></label>
    <label className="fan-wide">Тема ответа<select value={topicChoice} onChange={e=>{setTopicChoice(e.target.value);clearResult()}}><option value="auto">Определить автоматически</option><option value="general">Итог матча</option>{topics.map(t=><option key={t.id} value={t.id}>{t.label}</option>)}</select></label>
   </div>
   <div className="fan-options" aria-label="Примеры вопросов" style={{marginTop:12}}>{topics.map(t=><button type="button" className="fan-choice" key={t.id} style={{fontSize:12,padding:'8px 10px'}} title={t.example} onClick={()=>{setQuestion(t.example);setTopicChoice('auto');clearResult()}}>{t.label}</button>)}</div>
   <div className="fan-quote" aria-live="polite" aria-atomic="true">
    <div className="fan-index">{result?`ОТВЕЧАЕТ ВЫМЫШЛЕННЫЙ ТРЕНЕР / ${result.topic.toUpperCase()}`:'МИКРОФОН ВКЛЮЧЁН'}</div>
    {result?.question&&<small style={{overflowWrap:'anywhere'}}>Вопрос: {result.question}</small>}
    <span className="fan-quote-mark" aria-hidden="true">“</span>
    <p ref={quoteRef}>{result?.quote||'Пресс-служба готова к вашим вопросам.'}</p>
    {result?.fallback&&<small>Тема не распознана — комментарий подобран по исходу встречи.</small>}
    <small>Пародия. Не заявление реального игрока, тренера или клуба.</small>
   </div>
   <div className="fan-actions"><button className="btn" type="submit">{result?'Ещё ответ':'Задать вопрос'} →</button>{result&&<button className="btn secondary" type="button" onClick={async()=>{try{await navigator.clipboard.writeText(`${result.quote}\n— Вымышленный тренер ФК «Разрыватели» (пародия)`);setCopied(true);setCopyFailed(false)}catch{setCopied(false);setCopyFailed(true);const el=quoteRef.current;if(el){const range=document.createRange();range.selectNodeContents(el);window.getSelection()?.removeAllRanges();window.getSelection()?.addRange(range)}}}}>{copied?'Скопировано':'Копировать'}</button>}</div>
   {copyFailed&&<p className="fan-status" role="status">Текст выделен. Скопируй его вручную; это вымышленная цитата.</p>}
  </form>
  <p className="fan-status">Тематический генератор, не нейросеть. Реплики выбираются без повторов внутри темы до исчерпания её вариантов.</p>
 </article>
}

export function RosterQuiz(){const {revision,ready,unavailable,content:{players}}=useClub();return <RosterQuizInner key={`${revision}:${ready}:${unavailable}`} questions={makeQuestions(players)}/>;}
function RosterQuizInner({questions}:{questions:ReturnType<typeof makeQuestions>}){
 const [index,setIndex]=useState(0);const [selected,setSelected]=useState<string|null>(null);const [score,setScore]=useState(0);
 const finished=index>=questions.length; const question=questions[index];
 const reset=()=>{setIndex(0);setSelected(null);setScore(0)};
 return <article className="fan-panel" id="quiz"><div className="fan-index">02 / ТРИБУНА</div><h2>Знаешь ли ты состав?</h2><p className="fan-desc">Клубный тест по номерам футболистов. Ответы — по составу, опубликованному на сайте.</p>{!questions.length?<p>Тест появится после обновления состава.</p>:finished?<div className="fan-result" aria-live="polite"><div className="fan-index">ИТОГОВЫЙ РЕЗУЛЬТАТ</div><strong>{score} / {questions.length}</strong><p>{score===questions.length?'Скаутский отдел просит ваше резюме.':score>=3?'На трибуне вас знают в лицо.':'Есть повод изучить заявку на сезон.'}</p><div className="fan-actions"><button type="button" className="btn" onClick={reset}>Пройти снова</button><Link className="btn secondary" href="/squad">Состав</Link></div></div>:<><div className="fan-quiz-meta"><span>ВОПРОС {index+1} / {questions.length}</span><span>ВЕРНО: {score}</span></div><div className="fan-progress" role="progressbar" aria-label="Прогресс теста" aria-valuenow={index+(selected!==null?1:0)} aria-valuemin={0} aria-valuemax={questions.length}><span style={{width:`${(index+(selected!==null?1:0))/questions.length*100}%`}}/></div><h3 className="fan-question">{question.prompt}</h3><div className="fan-answers">{question.options.map(option=><button type="button" key={option} disabled={selected!==null} className={`fan-choice ${selected!==null&&option===question.correct?'correct':''} ${selected===option&&option!==question.correct?'wrong':''}`} onClick={()=>{if(selected!==null)return;setSelected(option);if(option===question.correct)setScore(s=>s+1)}}>№ {option}{selected!==null&&option===question.correct?' ✓':selected===option?' ✗':''}</button>)}</div>{selected!==null&&<div className="fan-answer-feedback" role="status"><b>{selected===question.correct?'Верно!':'Не совсем.'}</b> {question.explanation}</div>}<div className="fan-actions"><button className="btn" type="button" disabled={selected===null} onClick={()=>{setIndex(i=>i+1);setSelected(null)}}>{index===questions.length-1?'Показать результат':'Следующий вопрос'} →</button></div></>}</article>
}

export function BetaFeedback(){
 const [category,setCategory]=useState(categories[0]);const [page,setPage]=useState('');const [note,setNote]=useState('');const [device,setDevice]=useState('');const [status,setStatus]=useState('');const output=useRef<HTMLTextAreaElement>(null);
 const message=`ФК «Разрыватели» — бета 2.4\nКатегория: ${category}\nСтраница: ${page.trim()||'Не указана'}\nУстройство / браузер: ${device.trim()||'Не указано'}\nОписание: ${note.trim()||'Не указано'}`;
 const ready=note.trim().length>0;
 function change(){setStatus('')}
 return <article id="feedback" className="fan-panel fan-feedback"><div className="fan-index">03 / ОБРАТНАЯ СВЯЗЬ</div><h2>Помоги улучшить сайт</h2><p className="fan-desc">Нашёл ошибку или придумал новую функцию? Собери сообщение и отправь его руководству клуба. Сайт ничего не отправляет автоматически.</p><div className="fan-fields"><label>Категория<select value={category} onChange={e=>{setCategory(e.target.value);change()}}>{categories.map(c=><option key={c}>{c}</option>)}</select></label><label>Страница сайта<input value={page} maxLength={150} placeholder="Например, /squad/" onChange={e=>{setPage(e.target.value);change()}}/></label><label>Устройство / браузер (необязательно)<input value={device} maxLength={100} placeholder="Например, iPhone / Safari" onChange={e=>{setDevice(e.target.value);change()}}/></label><label className="fan-wide">Что произошло или что предлагаешь?<textarea rows={4} maxLength={500} value={note} onChange={e=>{setNote(e.target.value);change()}} placeholder="Опиши, что ожидал увидеть и что получилось."/><small>{note.length}/500 · Не указывай пароли, телефоны или другие личные данные.</small></label></div><label className="fan-preview-label">Готовое сообщение<textarea readOnly rows={5} ref={output} value={message}/></label><div className="fan-actions"><button className="btn" disabled={!ready} type="button" onClick={async()=>{try{await navigator.clipboard.writeText(message);setStatus('Скопировано. Теперь отправь сообщение руководству клуба.')}catch{output.current?.focus();output.current?.select();setStatus('Выделен текст сообщения. Скопируй его вручную.')}}}>Копировать сообщение</button>{ready&&<a className="btn secondary" href={`https://t.me/share/url?url=${encodeURIComponent(siteUrl+'/fans/#feedback')}&text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer">Поделиться в Telegram ↗</a>}</div><p className="fan-status" role="status">{status||'При отправке через Telegram получателя выбираешь ты.'}</p></article>
}
