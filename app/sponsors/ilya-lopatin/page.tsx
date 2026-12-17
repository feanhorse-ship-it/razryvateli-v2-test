import {PageHead} from '@/components/ClubUI';
import SponsorProfile from '@/components/SponsorProfile';
export const metadata={title:'Илья Лопатин — клубный лор',robots:{index:false,follow:false}};
export default function Page(){return <><PageHead label="Партнёры / Клубный юмор" title="Илья Лопатин" description="Почётный персонаж клубного лора."/><SponsorProfile/></>}
