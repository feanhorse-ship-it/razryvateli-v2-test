import Link from 'next/link';
import {PageHead} from '@/components/ClubUI';
export default function NotFound(){return <><PageHead label="404" title="Страница не найдена"/><div className="wrap section"><Link className="btn" href="/">На главную →</Link></div></>}
