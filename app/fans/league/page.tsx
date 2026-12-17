import League from './League';
import './league.css';

export const metadata = {
  title:'Лига прогнозов',
  description:'Личный кабинет болельщика ФК «Разрыватели». Прогнозы, рейтинг и награды.',
  robots:{index:false,follow:false}
};

export default function Page() {
  return <League/>;
}
