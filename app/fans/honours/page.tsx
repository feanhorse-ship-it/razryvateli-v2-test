import FanHonours from '@/components/FanHonours';
import {PageHead} from '@/components/ClubUI';
export const metadata={robots:{index:false,follow:false},title:'Легенды трибуны',description:'Шуточная доска почёта болельщиков ФК Разрыватели.',alternates:{canonical:'/fans/honours/'}};
export default function Page(){return <><PageHead label="Территория сине-золотых" title="Самые преданные фанаты" description="Почётные звания от клубной администрации."/><FanHonours/></>}
