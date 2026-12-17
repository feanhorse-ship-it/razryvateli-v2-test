import {LiveEntry} from '@/components/LiveEntry';
import {matches} from '@/data/matches';
import type {Metadata} from 'next';
type Props={params:Promise<{slug:string}>};
export function generateStaticParams(){return matches.map(m=>({slug:m.slug}))}
export const metadata:Metadata={robots:{index:false,follow:false},title:'Матч клуба'};
export default async function Page({params}:Props){const {slug}=await params;return <LiveEntry kind="matches" slug={slug}/>}
