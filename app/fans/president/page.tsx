import ClubCareer from './ClubCareer';
import './president.css';

export const metadata={
 title:'Симулятор президента',
 description:'Три дивизиона, матчи 7 на 7 и решения на поле. Тренируй «Разрывателей» и веди команду к чемпионству.',
 alternates:{canonical:'/fans/president/'}
};
export default function Page(){return <ClubCareer/>;}
