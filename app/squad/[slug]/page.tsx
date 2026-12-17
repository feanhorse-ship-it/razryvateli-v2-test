import {LiveEntry} from '@/components/LiveEntry';
import {players} from '@/data/players';
import type {Metadata} from 'next';
type Props={params:Promise<{slug:string}>};
export function generateStaticParams(){return players.map(p=>({slug:p.slug}))}
export const metadata:Metadata={robots:{index:false,follow:false},title:'Игрок клуба'};
export default async function Page({params}:Props){const {slug}=await params;return <LiveEntry kind="squad" slug={slug}/>}
