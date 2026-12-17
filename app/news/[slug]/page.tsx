import {LiveEntry} from '@/components/LiveEntry';
import {news} from '@/data/news';
import type {Metadata} from 'next';
type Props={params:Promise<{slug:string}>};
export function generateStaticParams(){return news.map(n=>({slug:n.slug}))}
export const metadata:Metadata={robots:{index:false,follow:false},title:'Новость клуба'};
export default async function Page({params}:Props){const {slug}=await params;return <LiveEntry kind="news" slug={slug}/>}
