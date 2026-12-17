import type {MetadataRoute} from 'next';
import {siteUrl} from '@/data/site';
export const dynamic='force-static';
export default function sitemap():MetadataRoute.Sitemap{return ['/','/news/','/matches/','/about/','/museum/','/fans/','/install/','/privacy/'].map(path=>({url:siteUrl+path}))}
