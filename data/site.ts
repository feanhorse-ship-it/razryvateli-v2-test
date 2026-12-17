import type { Match } from './matches';
import type { News } from './news';
export const siteUrl = 'https://fc-razryvateli-v2.feanhorse.workers.dev';
export const telegram = 'https://t.me/fcrazrivateli';
export const tiktok = 'https://www.tiktok.com/@razryvatelyfc';
const months = ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
export function dateISO(date: string) {
  const [day, month, year] = date.split(' ');
  const index = months.indexOf(month);
  return index >= 0 ? `${year}-${String(index+1).padStart(2,'0')}-${day.padStart(2,'0')}` : '';
}
export const sortMatches=(items:Match[])=>[...items].sort((a,b)=>(dateISO(b.date)+b.time).localeCompare(dateISO(a.date)+a.time));
export const sortNews=(items:News[])=>[...items].sort((a,b)=>dateISO(b.date).localeCompare(dateISO(a.date)) || b.id-a.id);
export function upcoming(date: string, time: string) { return Date.parse(`${dateISO(date)}T${time}:00+03:00`) > Date.now(); }
export const ticket = 'https://t.me/ilusuas?text='+encodeURIComponent('Здравствуйте! Хочу узнать о билетах на матчи ФК «Разрыватели».');
