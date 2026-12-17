import {memo} from 'react';
import type {Cast} from './moments';
import {build} from './build';
import {sat} from './play';

const ink='#27182a',warm='#af503d',skin='#f5a576',light='#ffcc96',rim='#ffdfb4';
const navy='#091e46',gold='#ffd16d';
const ease=(x:number)=>sat(x)**2*(3-2*sat(x));
const mix=(a:number,b:number,s:number)=>a+(b-a)*s;
const sides=[-1,1];
const trims=[
 'M-51 0L-56 -48L-69 -63L-50 -60L-55 -78L-26 -72Q-8 -95 44 -77L35 -69L62 -65L50 -54L57 -39L49 0L42 -36Q18 -31 5 -50L11 -34Q-14 -35 -23 -46L-24 -37L-43 -32Z',
 'M-52 1Q-58 -32 -56 -49Q-49 -79 -14 -80Q23 -87 43 -67Q62 -55 49 -3L42 -36L22 -48L35 -32Q13 -34 -9 -54Q-13 -32 -41 -27Z',
 'M-50 -2Q-66 -18 -57 -40Q-77 -63 -44 -64Q-46 -90 -18 -78Q-1 -97 16 -77Q41 -90 44 -68Q73 -65 55 -39L50 -2L42 -32Q23 -27 19 -44Q0 -23 -10 -41Q-32 -25 -42 -37Z',
 'M-49 1L-57 -39Q-56 -58 -43 -64L-48 -81Q-19 -73 5 -85Q27 -94 57 -73L46 -71L63 -61L54 -42L49 3L42 -33Q29 -48 13 -46Q-21 -34 -38 -44Z',
 'M-51 -1Q-59 -47 -41 -61Q-10 -82 34 -66Q59 -56 50 -1L43 -24L33 -40Q19 -45 -7 -42L-34 -40L-44 -29Z',
 'M-50 0L-57 -34L-51 -60L-61 -65L-44 -66Q-18 -91 14 -77Q48 -87 57 -59L50 1L41 -35L27 -41L33 -32Q16 -32 -2 -44L-24 -33L-18 -46L-42 -34Z'
];
const hair=['#42211c','#251821','#874630','#e2a147','#321e24','#6c3826','#351f1e','#60352a','#2a1a1c'];
const Face=memo(function Face({look,blink,shout}:{look:number;blink:boolean;shout:boolean}){
 const cut=[0,1,2,3,4,5,4,1,0][look],blond=look===3,brow=blond?'#75482a':hair[look];
 const jaw=[34,32,38,31,37,35,41,30,36][look],eyes=[22,21,23,23,20,24,21,22,23][look];
 return <g>
  {sides.map(side=><g key={side} transform={'scale('+side+' 1)'}>
   <path d="M45 -6C69 -26 63 19 51 23Q43 25 42 15" fill={skin} stroke={warm} strokeWidth="2"/>
   <path d="M53 1Q61 -9 54 11L49 14" stroke={warm} strokeWidth="3" fill="none"/>
  </g>)}
  <path d={'M-50 -24Q-53 -68 0 -68Q54 -68 50 -24L47 15L'+jaw+' 39Q13 62 4 62H-7Q-17 60 -'+jaw+' 40L-47 16Z'} fill="url(#face313)" stroke="#70312c" strokeWidth="2"/>
  <path d="M-48 -18L-42 9L-33 14L-31 35L-14 53L-9 59L-34 39L-46 15ZM45 -31L43 6L31 13L39 26L47 11Z" fill="#c45e41" opacity=".64"/>
  <path d="M-42 -30L-31 -23L-5 -26L21 -23L36 -30L34 -47H-35Z" fill={rim} opacity=".42"/>
  <path d="M-43 8L-34 3L-15 7L-34 12ZM15 8L31 4L41 9L30 12Z" fill="#ffdaa3" opacity=".79"/>
  {sides.map(side=><g key={side} transform={'scale('+side+' 1) translate('+eyes+' 0)'}>
   <path d="M-15 -9L-5 -11L12 -15L20 -6L13 6L-9 5Z" fill="#b25242" opacity=".48"/>
   <path d="M-16 -13Q-12 -20 8 -21L20 -16L8 -16Q-12 -9 -16 -13" fill={brow}/>
   {!blink&&<><path d="M-13 0Q-2 -13 14 -3Q4 7 -11 3Z" fill="#fff7e9"/>
    <ellipse cy="-2" rx="6.5" ry="6.7" fill={ink}/><circle cy="-1" r="4.6" fill={look%3===0?'#457684':'#895238'}/>
    <circle cy="-2" r="3.5" fill="#171632"/><circle cx={side*2} cy="-4" r="1.8" fill="white"/></>}
   <path d={blink?'M-11 1Q0 5 13 -2':'M-13 0Q-3 -13 15 -3L18 -5'} stroke={ink} fill="none" strokeWidth="2.5" strokeLinecap="round"/>
   <path d="M-5 7Q4 9 9 4" stroke="#be6747" fill="none" strokeWidth="1.3"/>
  </g>)}
  <path d="M-5 -5L-9 16L-4 19L8 17L-1 13Z" fill="#cf714e"/>
  <path d="M1 -4L6 14L-2 14Z" fill="#ffe1ac"/>
  <path d="M-9 17Q-3 22 9 17" stroke="#873e34" strokeWidth="2" fill="none"/>
  <path d={shout?'M-25 25Q-2 32 25 24Q18 49 1 49Q-15 49 -25 25':'M-24 25Q-5 32 25 24Q2 50 -24 25'} fill="#631e2a" stroke="#813128" strokeWidth="1.5"/>
  {shout&&<path d="M-12 42Q1 36 13 41Q2 52 -12 42" fill="#ed7469"/>}
  <path d="M-21 27Q-3 32 21 26L14 32Q-1 37 -15 32Z" fill="#fffcee"/>
  <path d="M-8 50Q0 53 8 50" stroke="#b65b41" strokeWidth="2" fill="none"/>
  <path d={trims[cut]} fill={hair[look]} stroke={blond?'#ae632c':ink} strokeLinejoin="round" strokeWidth="2"/>
  <path d={cut===4?'M-38 -52Q-12 -70 31 -55L9 -57L16 -53L-22 -55L-31 -48Z':cut===2?'M-52 -56Q-51 -72 -27 -60Q-25 -75 -9 -68Q-2 -77 12 -68Q24 -73 33 -62L15 -63L-9 -56L-23 -57Z':'M-47 -58Q-23 -72 6 -72L-5 -65Q13 -72 39 -65L20 -63L33 -55Q8 -64 -19 -55L-13 -61Z'} fill={blond?'#fff0a2':'#ffb26d'} opacity={blond?.85:.23}/>
  <path d="M-48 -38L-49 -22M46 -35L47 -19" stroke="#ffe8bd" strokeWidth="2" opacity=".38"/>
 </g>;
});

type Finger=[number,number,number,number,number,number];
const mask:Finger[]=[[-17,-17,-34,-26,-44,-48],[-15,-37,-26,-66,-34,-91],[-5,-40,-9,-72,-11,-101],[6,-39,13,-70,17,-98],[16,-33,29,-58,39,-77]];
const fan:Finger[]=[[-14,-16,-31,-22,-39,-38],[-14,-37,-22,-58,-24,-77],[-5,-39,-9,-64,-9,-84],[6,-38,10,-61,13,-78],[15,-33,22,-51,28,-65]];
const flat:Finger[]=[[-16,-16,-21,-26,-23,-45],[-15,-36,-16,-61,-16,-76],[-5,-38,-5,-65,-5,-82],[6,-38,6,-60,6,-77],[16,-35,16,-55,16,-68]];
const fist:Finger[]=[[-17,-14,-27,-32,-14,-41],[-15,-35,-14,-49,-12,-33],[-5,-36,-4,-51,-3,-34],[6,-35,7,-49,7,-32],[16,-32,18,-45,16,-28]];
const forms={mask,fan,flat,fist,point:[fist[0],flat[1],...fist.slice(2)],call:[fan[0],...fist.slice(1,4),fan[4]],
 heart:[[ -13,-14,-26,-4,-41,9],[-15,-34,-30,-48,-41,-36],[-6,-35,-18,-42,-21,-34],[6,-34,-6,-33,-7,-26],[15,-30,7,-27,4,-21]] as Finger[]};
type HandName=keyof typeof forms;
function Hand({form,unfurl,glove}:{form:HandName;unfurl:number;glove:boolean}){
 const fingers=forms[form],filling=glove?'#f4faff':'url(#hand313)',edge=glove?'#163465':'#a65039';
 return <g strokeLinejoin="round" strokeLinecap="round" data-hand={form}>
  <path d="M-15 3L-21 -19L-20 -38L-7 -44L15 -42L21 -35L20 -17L15 3Z" fill={filling} stroke={edge} strokeWidth="1.7"/>
  {fingers.map((values,i)=>{
   const [a,b,c,d,x,y]=values.map((v,k)=>mix(fist[i][k],v,unfurl));
   const w=(i===0?13:i===4?9:10.6)+(glove?2:0);
   const path='M'+a+' '+b+'L'+c+' '+d+'L'+x+' '+y;
   const angle=Math.atan2(y-d,x-c)*180/Math.PI+90;
   return <g key={i} data-digit={i}>
    <path d={path} fill="none" stroke={edge} strokeWidth={w+2}/>
    <path d={path} fill="none" stroke={glove?'#f3fbff':skin} strokeWidth={w-.2}/>
    <path d={path} fill="none" stroke={glove?'#b8d5ea':light} strokeWidth={w*.34} transform="translate(1 -1)"/>
    <g transform={'translate('+x+' '+y+') rotate('+angle+')'}>
     <rect x={-w*.34} y={-w*.3} rx={w*.24} width={w*.68} height={w*.8} fill={glove?navy:'#ffcfac'} stroke={edge} strokeWidth=".7"/>
     {Math.hypot(x-c,y-d)>15&&<path d="M-3 11Q0 10 3 11M-2 13H2" stroke={edge} strokeWidth=".9" fill="none"/>}
    </g>
   </g>;
  })}
  <path d="M-17 -36L-9 -35L-3 -38L3 -35L11 -36L17 -31L13 -15L6 -7L-8 -9L-16 -18Z" fill={filling}/>
  {glove?<path d="M-15 -28L0 -16L15 -31M-12 -17L0 -8L11 -19" fill="none" stroke="#134993" strokeWidth="5"/>:
   <path d="M-13 -32L-9 -18M-4 -34L-3 -15M5 -33L2 -12M14 -29L8 -18" stroke={warm} opacity=".4" strokeWidth="1.4" fill="none"/>}
  <path d="M-16 -2H16V7H-16Z" fill={glove?gold:'#f5f4ed'} stroke={navy} strokeWidth="1"/>
  <path d="M-16 3H16" stroke={glove?navy:'#becdd9'} strokeWidth="2"/>
 </g>;
}
// Camera-space elbow, wrist, wrist rotation and foreshortening. The hand's local thumb faces the body.
type Pose=[number,number,number,number,number,number,HandName];
function pose(k:number,side:number,w:number,beat:number):Pose{
 const a=side===-1;
 const rest:Pose=[136,212,112,289,157,.88,'fist'];
 switch(k){
  case 0:return a?[94,169,2,78,1,1.03,'mask']:[133,59,161,12,20,.7,'fan'];
  case 1:return [142,165,82,81,-29,.78,'fist'];
  case 2:return [124,194,64,113+w*6,18,.93,'fist'];
  case 3:return [144,82,128,9+w*6,4+10*w,.84,'fan'];
  case 4:return a?rest:[151,113,67,33,27,.88,'call'];
  case 5:return a?[157,75,101,-39,-85,.74,'flat']:rest;
  case 6:return [108,199,-39,157+(a?14:-14),-85,.8,'flat'];
  case 7:return [134,97+5*w,166,87+10*w,79,.66,'flat'];
  case 8:return [131,195,41,144,0,1,'heart'];
  case 9:return a?[138,87,114,6-28*beat,8,.97,'fist']:rest;
  case 10:return [128,199,14+53*beat,150,-6-20*beat,.81,'flat'];
  case 11:return a?rest:[151,130,80,44,4+6*w,.84,'fan'];
  case 12:return a?rest:[151,110,112,23+5*w,12,.95,'point'];
  default:return [155,104,151,18+5*w,10,.76,'fan'];
 }
}
type ArmProps={k:number;t:number;side:number;keeper:boolean;rear:boolean};
function Arm({k,t,side,keeper,rear}:ArmProps){
 const w=Math.sin(t*13),beat=(1+Math.cos((t-.48)*Math.PI*9))/2;
 const f=ease((t-.06-(k===8||k===10||k===1?0:side*.023))/.42);
 const [ex,ey,wx,wy,ang,size,form]=pose(k,side,w,beat);
 const bend=Math.sin(f*Math.PI),x=mix(125,ex,f)+13*bend,y=mix(206,ey,f);
 const u=mix(98,wx,f)+(k===1?6:40)*bend,v=mix(241,wy,f)-21*bend;
 const ax=x-76,ay=y-107,bx=u-x,by=v-y;
 const upper=Math.hypot(ax,ay),lower=Math.hypot(bx,by);
 const rot=(a:number,b:number)=>Math.atan2(b,a)*180/Math.PI-90;
 const trim=keeper?navy:gold;
 return <g transform={'scale('+side+' 1)'}>
  {rear?<g transform={'translate(76 107) rotate('+rot(ax,ay)+')'}>
   <path d={'M-25 2H25L20 '+upper+'q-22 35 -40 0Z'} fill="url(#arm313)" stroke="#743820" strokeWidth="2"/>
   <path d={'M-35 4Q-25 -37 1 -32Q33 -34 37 9L30 '+upper*.59+'Q0 '+upper*.67+' -30 '+upper*.59+'Z'} fill={keeper?'url(#away313)':'url(#home313)'}/>
   <path d={'M-30 '+upper*.58+'Q0 '+upper*.68+' 30 '+upper*.58} stroke={trim} strokeWidth="6" fill="none"/>
   <path d={'M-30 '+upper*.51+'Q0 '+upper*.61+' 30 '+upper*.51} stroke={navy} strokeWidth="3" fill="none"/>
   <path d={'M20 -22Q38 -6 29 '+upper*.5+'L19 '+upper*.52+'L24 5Z'} fill="#fff" opacity=".15"/>
  </g>:<g>
   <g transform={'translate('+x+' '+y+') rotate('+rot(bx,by)+')'}>
    <path d={'M-20 0Q-20 -25 0 -22Q20 -20 21 0Q23 '+lower*.24+' 15 '+(lower+2)+'H-15Q-26 '+lower*.3+' -20 0Z'} fill="url(#arm313)" stroke="#9c4d36" strokeWidth="1.6"/>
    <path d={'M-12 -10Q-21 4 -10 '+lower*.76+'L-13 '+(lower-3)+'Q-19 '+lower*.3+' -18 5Z'} fill={rim} opacity=".56"/>
   </g>
   <g transform={'translate('+u+' '+v+') rotate('+mix(ang*.24,ang,f)+') scale('+(size*(.89+.11*f))+')'}>
    <g transform={form==='mask'?'scale(-1 1)':k===10?'scale(.57 1)':undefined}><Hand form={form} unfurl={ease((t-.12)/.35)} glove={keeper}/></g>
   </g>
  </g>}
 </g>;
}
function Camera({t}:{t:number}){
 const f=ease((t-.06)/.42);
 const flash=sat(1-Math.abs(t-.68)*15);
 return <g transform={'translate(0 '+(mix(211,66,f)-21*Math.sin(f*Math.PI))+') scale('+(1.28-.28*f)+')'}>
  <rect width="138" height="80" x="-69" y="-39" rx="11" fill="#102342" stroke="#060e1a" strokeWidth="5"/>
  <path d="M-68 -25V-38H-24L-15 -53H16L24 -38H68V-25Z" fill="#bac7da"/>
  <rect x="32" y="-34" width="29" height="16" rx="2" fill="#f8fdff"/>
  {[39,34,30,24,18,13].map((r,i)=><circle key={r} r={r} fill={['#020f24','#8092ad','#09172c','#115391','#041425','#2692bc'][i]}/>)}
  <circle r="10" cx="-5" cy="-6" fill="#071427"/><circle r="5" cx="-9" cy="-10" fill="white"/>
  <circle cx="46" cy="-26" r="116" fill="url(#shine313)" opacity={flash}/>
 </g>;
}
function Kit({keeper,no}:{keeper:boolean;no:number}){
 const trim=keeper?navy:gold;
 return <g>
  <path d="M-83 78L-31 66H31L83 78Q100 105 89 159L84 203L89 306H-89L-84 203L-89 159Q-100 105 -83 78Z" fill={keeper?'url(#away313)':'url(#home313)'}/>
  <path d="M-85 107L0 159L85 107V130L0 180L-85 130ZM-84 138L0 190L84 138V142L0 194L-84 142Z" fill="white" opacity=".10"/>
  {sides.map(i=><g key={i} transform={'scale('+i+' 1)'}>
   <path d="M92 85L82 118L89 142L63 161L86 157L65 190L84 183L79 222L47 250L86 231L88 300H96Z" fill={navy} opacity=".32"/>
   <path d="M36 72L84 81L101 94M39 80L80 88L94 99" fill="none" stroke={trim} strokeWidth="3"/>
   <path d="M83 96L69 118L91 108M67 174L42 190L76 184" fill="white" opacity=".12"/>
   <path d="M84 210L77 245L79 295" stroke={trim} strokeWidth="4" fill="none"/>
  </g>)}
  <path d="M-41 70L-26 58H26L41 70Q32 101 0 113Q-33 100 -41 70" fill={navy} stroke={trim} strokeWidth="4"/>
  <path d="M-26 26L-27 75Q-9 96 0 97Q15 92 27 75L26 28Z" fill="#c86b4a"/>
  <path d="M-23 41L-8 81L17 62L26 44V32Z" fill="#88352e"/>
  <path d="M-27 61L-20 82L-28 74ZM25 59L13 83L24 75Z" fill="#ffbe85"/>
  <path d="M-62 126L-50 119L-38 126L-50 124ZM-62 131L-50 125L-38 131" fill={trim}/>
  <image href="/images/crest.webp" x="30" y="106" width="41" height="47" preserveAspectRatio="xMidYMid meet"/>
  <text y="232" textAnchor="middle" fill={keeper?navy:'#f7fbff'} fontSize={no>99?57:78} fontWeight="900" stroke={keeper?navy:'#fff'} strokeWidth="2">{no}</text>
  <text y="259" textAnchor="middle" fill={trim} letterSpacing="2.2" fontWeight="800" fontSize="11">РАЗРЫВАТЕЛИ</text>
 </g>;
}
export function Portrait({p,k,t,keeper}:{p:Cast[number];k:number;t:number;keeper:boolean}){
 const shape=build(p),look=k<9?k:(Math.abs(p.id)*5+2)%9;
 const wave=Math.sin(12*t),f=ease(t/.49),zoom=.81+.17*ease(t/.5)+.027*t;
 const tilt=k===0?-8*f:k===7?Math.sin(6*t)*9:k===4?6*f:k===2?4*wave:1.6*wave;
 const x=502+8*(1-f)+(k===7?-18:0)+wave*2;
 const y=134+(1-shape.tall)*56+Math.sin(t*11)*3+(1-f)*21+(k===0?6:0);
 const scale=(1+.42*(shape.broad-1))*zoom*(k===7?.88:k===13?.91:k===3?.94:1);
 const blink=Math.abs(t-.235-(look%5)*.058)<.024;
 return <g transform={'translate('+x+' '+y+') scale('+scale+' '+zoom+') rotate('+tilt+' 0 110)'}>
  {sides.map(i=><Arm key={i} k={k} t={t} side={i} keeper={keeper} rear/>)}
  <Kit keeper={keeper} no={p.no}/>
  <g transform={'rotate('+(k===2?wave*8:k===0?3*f:wave*2)+')'}>
   <Face look={look} blink={blink} shout={[0,2,3,7,9,13].includes(k)}/>
  </g>
  {sides.map(i=><Arm key={i} k={k} t={t} side={i} keeper={keeper} rear={false}/>)}
  {k===1&&<Camera t={t}/>}
  {k===8&&<path d="M0 -4C-15 -24 -29 -7 0 13C29 -7 15 -24 0 -4" transform={'translate(0 119) scale('+(1.23+.12*wave)+')'} fill="#f34360" stroke="#ffb5a4" strokeWidth="1.6" opacity={ease((t-.44)/.17)}/>}
 </g>;
}
