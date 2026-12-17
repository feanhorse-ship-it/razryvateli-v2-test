import {memo} from 'react';
import type {Cast} from './moments';
import {family,showNames} from './room';
import {sat} from './play';
import {Portrait} from './Portrait';
const gold='#ffcf62';
const ease=(x:number)=>sat(x)**2*(3-2*sat(x));
const gradients:Record<string,string[]>={
 home313:['#08205a','#174897','#216bce','#104196','#081b4d'],
 away313:['#db7c10','#ffcc45','#ffe486','#ffc135','#bd690e'],
 face313:['#d06a48','#f8a674','#ffbf87','#ffc992','#db734d'],
 hand313:['#d97c54','#f19a68','#ffbd81','#fcb078','#dc754d'],
 arm313:['#b6553b','#f39662','#ffbd82','#f5a373','#bd5941'],
 sky313:['#030f2c','#052667','#215194','#1261ab','#031840']
};
const Stadium=memo(function Stadium(){
 return <g>
  <defs>
   {Object.entries(gradients).map(([id,stops])=><linearGradient id={id} key={id}>
    {stops.map((c,j)=><stop key={j} offset={j/4} stopColor={c}/>)}
   </linearGradient>)}
   <radialGradient id="shine313"><stop stopColor="#fff"/><stop offset=".35" stopColor="#b8e9ff" stopOpacity=".52"/><stop offset="1" stopColor="#67b6ed" stopOpacity="0"/></radialGradient>
   <pattern id="stand313" width="114" height="64" patternUnits="userSpaceOnUse">
    {Array.from({length:16},(_,j)=><circle key={j} cx={8+(j*41+j*j*13)%100} cy={7+(j*23+j*j*3)%50} r={2+j%6} fill={['#edca82','#2f72cc','#b3d3ff','#7f99ac','#fff'][j%5]}/>)}
   </pattern>
  </defs>
  <rect width="700" height="418" fill="url(#sky313)"/>
  <path d="M0 256L700 94V418H0Z" fill="#041632" opacity=".77"/>
  <path d="M0 267L700 105V418H0Z" fill="url(#stand313)" opacity=".33"/>
  {[330,630].map(x=><g key={x} transform={'translate('+x+' 52) rotate(-9)'}>
   <ellipse rx="165" ry="110" fill="url(#shine313)" opacity=".84"/>
   {Array.from({length:21},(_,i)=><circle key={i} cx={i%7*14-44} cy={Math.floor(i/7)*13-11} r="4.7" fill="#fff"/> )}
  </g>)}
  <path d="M0 0H316L235 418H0Z" fill="#051838" opacity=".94"/>
  <path d="M0 0H337L256 418H0Z" fill="#041633" opacity=".59"/>
  <path d="M0 0H80L0 414ZM88 0H118L37 418H5Z" fill="#114a8c" opacity=".18"/>
  <path d="M316 0L235 418M321 0L240 418" stroke={gold} opacity=".36" fill="none"/>
 </g>;
});
type Props={kind:number;p:Cast[number];keeper:boolean;t:number;minute:number};
export function GoalShow({kind:k,p,keeper,t,minute}:Props){
 const pop=ease(t/.21);
 const words=p.name.trim().split(/\s+/),first=words[0],surname=(words.slice(1).join(' ')||family(p)).toUpperCase();
 const show=showNames[k];
 return <g data-celebration={k} opacity={minute?ease(t/.095):1} fontFamily="Arial, sans-serif">
  <title>{p.name+' · '+show}</title>
  <Stadium/>
  {Array.from({length:30},(_,i)=>{
   const x=284+(i*67)%433+Math.cos(t*7+i)*22,y=(i*109+t*(170+i%4*60))%431;
   return <rect key={i} transform={'translate('+x+' '+y+') rotate('+(i*35+t*410)+')'} width="5" height="11" fill={[gold,'#59b9ff','white'][i%3]} opacity=".85"/>;
  })}
  <Portrait p={p} k={k} t={t} keeper={keeper}/>
  <g transform={'translate('+(-44+44*pop)+' 0)'} fontWeight="900">
   <path d="M28 50H64" stroke={gold} strokeWidth="5"/>
   <text x="76" y="56" fill="#dce9ff" fontSize="15" letterSpacing="1.6">ФК РАЗРЫВАТЕЛИ</text>
   <g transform="translate(24 151) skewX(-10)">
    <text fill={gold} fontSize={minute?75:70} letterSpacing="-3">{minute?'ГОЛ!':'№ '+p.no}</text>
    {!!minute&&<text fill={gold} x="190" fontSize="34">{minute}′</text>}
   </g>
   <text x="29" y="211" fontSize="23" fill="#b9d8ff">{minute?'№'+p.no+' · ':''}{first}</text>
   <text x="26" y="259" fontSize={Math.min(42,326/(.78*surname.length))} fill="#fff" stroke="#021336" strokeWidth="3" paintOrder="stroke">{surname}</text>
   <rect x="0" y="303" width="312" height="70" fill="#041633" opacity=".81"/>
   <path d="M30 311V364" stroke={gold} strokeWidth="5"/>
   <text x="46" y="327" fill="#99c8ff" fontSize="14" letterSpacing="1.9">ПРАЗДНОВАНИЕ</text>
   <text x="46" y="360" fontSize={Math.min(27,468/show.length)} fill="white">{show}</text>
  </g>
 </g>;
}
