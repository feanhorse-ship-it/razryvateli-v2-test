'use client';
import {useClub} from '@/components/ClubContent';
import {useMemo} from 'react';
import Simulator from './Simulator';
import {catalog,validRoster} from './career';

export default function ClubCareer(){
 const {content,ready,unavailable}=useClub();
 const source=useMemo(()=>catalog(content.players),[content.players]);
 return <Simulator source={validRoster(source)?source:null} waiting={!ready&&!unavailable}/>;
}
