import {Suspense} from 'react';
import {QueryEntry} from '@/components/LiveEntry';
export const metadata={title:'Клубный архив',robots:{index:false,follow:false}};
export default function Page(){return <Suspense fallback={<section className="wrap section">Загрузка записи…</section>}><QueryEntry/></Suspense>}
