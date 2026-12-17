import {ClubContentProvider} from '@/components/ClubContent';
import './globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import type {Metadata,Viewport} from 'next';
import {PwaProvider} from '@/components/PwaInstall';
export const viewport:Viewport={themeColor:'#08182e'};
import {siteUrl} from '@/data/site';
export const metadata:Metadata={metadataBase:new URL(siteUrl),manifest:'/manifest.webmanifest',applicationName:'ФК «Разрыватели»',appleWebApp:{capable:true,title:'Разрыватели',statusBarStyle:'black'},robots:{index:true,follow:true},title:{default:'ФК «Разрыватели» — официальный сайт',template:'%s | ФК «Разрыватели»'},description:'Официальный сайт футбольного клуба «Разрыватели», Санкт-Петербург. Новости, матчи, состав команды.',openGraph:{siteName:'ФК «Разрыватели»',locale:'ru_RU',type:'website',images:[{url:'/images/logo.png',alt:'Эмблема клуба'}]},twitter:{card:'summary',images:['/images/logo.png']},icons:{icon:{url:'/favicon.png',type:'image/png',sizes:'64x64'},apple:{url:'/pwa/apple-touch-icon.png',sizes:'180x180',type:'image/png'}}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="ru"><body><a className="skip-link" href="#content">К содержанию</a><PwaProvider><ClubContentProvider><Header/><main id="content">{children}</main><Footer/></ClubContentProvider></PwaProvider></body></html>}
