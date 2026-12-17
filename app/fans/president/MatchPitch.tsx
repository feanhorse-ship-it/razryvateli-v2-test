import {GoalShow} from './GoalShow';
import {build,newMoves} from './build';
import {moveNames} from './highlights';
import {memo} from 'react';
import type {Scene,Cast} from './moments';
import {goal,motion,project,sat} from './play';
const whites=[1,2,4,3,8,10,9];
const hair=['#38241b','#644132','#221a21','#cb8c49','#47251c','#2d1f21','#a85e2d'];
const skin=['#f8bb89','#e9a06e','#f9c69d','#c87e54'];
const AdBoards=memo(function AdBoards(){
 return <g>
  <defs>
   <pattern id="crowd37" width="138" height="27" patternUnits="userSpaceOnUse">
    <rect width="138" height="27" fill="#122b4c"/>
    {Array.from({length:38},(_,i)=><g key={i} transform={'translate('+((i*18+(i%3)*4)%138)+' '+(5+(i%3)*9)+')'}>
     <path d="M-4 5 Q-4 -2 0 -2 Q4 -2 4 5" fill={['#275592','#e4b350','#0b2041','#327bb5','#657991','#194990','#f3efe4'][i%7]}/>
     <circle cy="-2.3" r="2.5" fill={['#a17f6b','#c39879','#516684','#d8a173'][i%4]}/>
    </g>)}
   </pattern>
   <pattern id="grass37" width="110" height="390" patternUnits="userSpaceOnUse"><rect width="110" height="390" fill="#136c50"/><rect width="55" height="390" fill="#1d805b"/></pattern>
   <pattern id="turf38" width="59" height="39" patternUnits="userSpaceOnUse">
    {Array.from({length:38},(_,i)=><path key={i} d={'M'+(i*31%59)+' '+(i*17%39)+'l'+((i%3)-1)+' -1.3'} strokeWidth=".8" stroke={i%2?'#002e20':'#d1ffc4'} opacity=".18"/>)}
    <path d="M0 33H59M0 36H59" stroke="#06342b" opacity=".07"/>
   </pattern>
   <pattern id="mesh37" width="5" height="6" patternUnits="userSpaceOnUse"><path d="M0 3L2.5 0L5 3L2.5 6Z" fill="none" stroke="#edf7ff" strokeWidth=".68" opacity=".69"/></pattern>
   <linearGradient id="beam38" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#fffde1"/><stop offset="1" stopColor="#aacdda"/></linearGradient>
   <radialGradient id="spot38"><stop stopColor="#eafcff" stopOpacity=".9"/><stop offset=".18" stopColor="#ceffff" stopOpacity=".33"/><stop offset="1" stopColor="#85d8ff" stopOpacity="0"/></radialGradient>
   <radialGradient id="sphere38" cx=".3" cy=".25" r=".79"><stop stopColor="white"/><stop offset=".65" stopColor="#fcfcf6"/><stop offset="1" stopColor="#8e9caa"/></radialGradient>
   <linearGradient id="gold38"><stop stopColor="#ffe878"/><stop offset=".46" stopColor="#ffc633"/><stop offset="1" stopColor="#df6d0c"/></linearGradient>
   <linearGradient id="coral38"><stop stopColor="#ff898e"/><stop offset=".46" stopColor="#fc4166"/><stop offset="1" stopColor="#bd234b"/></linearGradient>
   <clipPath id="lens38"><path d="M0 49H700V404H0Z"/></clipPath>
   <radialGradient id="light37" r=".69"><stop stopColor="#c4ffb6" stopOpacity=".14"/><stop offset="1" stopColor="#001a33" stopOpacity=".55"/></radialGradient>
   <linearGradient id="shade37" x1="0" y1="0" x2="1" y2=".65"><stop stopColor="white" stopOpacity=".35"/><stop offset=".48" stopColor="white" stopOpacity="0"/><stop offset="1" stopColor="#00112e" stopOpacity=".55"/></linearGradient>
   <linearGradient id="home37"><stop stopColor="#457de4"/><stop offset=".45" stopColor="#1a55c8"/><stop offset="1" stopColor="#0c2d83"/></linearGradient>
   <linearGradient id="away37"><stop stopColor="#fffff6"/><stop offset=".62" stopColor="#f7f6ef"/><stop offset="1" stopColor="#c6c2b8"/></linearGradient>
  </defs>
  <rect width="700" height="418" fill="#082e32"/><rect width="700" height="32" fill="url(#crowd37)"/>
  {[24,115,220,453,557,647].map((x,i)=><g key={x} transform={'translate('+x+' '+(i%2?5:9)+')'}>
   <path d="M0 16V0" stroke="#a3bfdc" strokeWidth="1.7"/>
   <path d="M1 0Q7 -3 12 0T25 0V10Q18 13 12 10T1 10Z" fill={i%2?'#e5b852':'#214eac'} stroke="#fff3" />
   <path d="M1 5Q7 2 12 5T25 5" stroke={i%2?'#1c4382':'#ffcc59'} strokeWidth="3" fill="none"/>
  </g>)}
  {[66,174,526,634].map(x=><g key={x} transform={'translate('+x+' 4)'}>
   <rect x="-14" y="-3" width="28" height="6" fill="#142e42"/>
   {[-10,-5,0,5,10].map(z=><rect key={z} x={z-1.8} y="-1.5" width="3.6" height="3" fill="white"/>)}
   <ellipse rx="48" ry="27" fill="url(#spot38)"/>
  </g>)}
  <path fill="#102851" stroke="#56769e" d="M0 24H700V49H0Z"/>
  <path fill="#eabc54" d="M0 24H146L132 49H0ZM700 24H554L568 49H700Z"/>
  <g textAnchor="middle" fontWeight="900" fontSize="11" letterSpacing="1" fontStyle="italic">
   <text x="70" y="40" fill="#0a284c">РАЗРЫВАТЕЛИ</text><text x="630" y="40" fill="#0a284c">РАЗРЫВАТЕЛИ</text>
   <text x="350" y="41" fill="#fff" fontSize="14" letterSpacing="2">ТОЛЬКО РАЙОН • ТОЛЬКО ПОБЕДА</text>
  </g>
  {[144,156,168,514,526,538].map(n=><path key={n} d={'M'+n+' 45l9 -17h6l-9 17Z'} fill="#e6bb69"/>)}
  <path d="M0 404H700V418H0Z" fill="#081f3d"/><path d="M0 404H700" stroke="#e6bd61" strokeWidth="2"/>
  {Array.from({length:35},(_,i)=><path key={i} d={'M'+i*20+' 418l8 -12h5l-8 12Z'} fill="#224777"/>)}
 </g>;
});
const Grass=memo(function Grass(){
 return <g>
  <rect y="49" width="700" height="355" fill="#0a5245"/>
  <path d="M42 49H658L706 418H-6Z" fill="url(#grass37)"/>
  <path d="M42 49H658L706 418H-6Z" fill="url(#turf38)"/>
  <rect y="49" width="700" height="369" fill="url(#light37)"/>
  <g opacity=".2" fill="#b1cb7a">
   {[0,1].map(i=><g key={i} transform={i?'translate(700) scale(-1 1)':''}>
    {Array.from({length:27},(_,j)=><ellipse key={j} cx={48+(j*19)%36} cy={207+(j*31)%45} rx={2+j%4} ry={1+j%3}/>)}
   </g>)}
  </g>
  <g fill="none" stroke="#e1fff0" strokeWidth="1.8" opacity=".82">
   <path d="M67 68H633L673 385H27Z M350 68V385"/><ellipse cx="350" cy="226.6" rx="51" ry="46"/>
   <circle cx="350" cy="226.6" r="2.7" fill="#fff"/>
   {[0,1].map(right=><g key={right} transform={right?'translate(700) scale(-1 1)':''}>
    <path d="M59 130H151L135 323H35 M54 175H88L78 279H41 M145 196Q179 226 140 257 M82 68Q79 80 66 80 M29 371Q42 371 41 385"/>
    <circle cx="110" cy="226.6" r="2.7" fill="white"/>
    <path d="M28 177L53 186L41 270L14 282L9 268Z" fill="#001d34" stroke="none" opacity=".35"/>
    <path d="M49 184L26 177L14 276L40 270Z" fill="url(#mesh37)" stroke="#a9c7d3"/>
    <path d="M49 184L28 175L30 153L50 159Z M14 276L17 245L40 246V270Z" fill="url(#mesh37)" stroke="#cfe7fa"/>
    <path d="M50 159L30 153L17 245L40 246Z" fill="url(#mesh37)" stroke="white"/>
    <path d="M50 184V159L40 246V270" stroke="#103c46" strokeWidth="4.8"/>
    <path d="M50 184V159L40 246V270" stroke="url(#beam38)" strokeWidth="3.2"/>
    <path d="M66 68V54L77 58L66 61 M27 385V365L43 370L27 375" fill="#ffda6c" stroke="#fff0ba"/>
   </g>)}
  </g>
 </g>;
});
type Frame=ReturnType<typeof motion>;
type KitProps={i:number;profile?:Cast[number];frame:Frame;e:Scene;no:number;t:number;after:number};
const wave=(n:number)=>Math.sin(Math.PI*sat(n));
function Athlete({i,profile,frame:f,e,no,t,after}:KitProps){
 const body=build(profile??{});
 const blond=profile?.name.trim().toLowerCase()==='илья лопатин';
 const [x,y]=project(f.pos[i]),home=i<7,keeper=i%7===0,main=e.slot===i||f.dodge&&i===0;
 const evade=i===0?f.evade:0;
 const suit=keeper?(home?'url(#gold38)':'url(#coral38)'):home?'url(#home37)':'url(#away37)';
 const trim=keeper?'#102841':home?'#ffda70':'#d5444a',pants=keeper?'#192d3c':home?'#072661':'#b82f46';
 const socks=keeper?'#1b3449':home?'#e7f2ff':'#faf2ec';
 const head=skin[(i*3+no)%4],boots=keeper?'#101d32':i%3===1?'#ff6845':i%3===2?'#e9f965':'#111b2e';
 const attacking=i===f.actor,pass=e.kind==='pass',isShot=attacking&&!pass&&!f.interrupt;
 const m=e.move;
 const plunge=m==='stoop'&&attacking?ramp((t-.47)/.25):0;
 const leap=m==='stoop'&&attacking?wave((t-.47)/.45):0;
 const nod=m==='skyDuel'&&attacking?wave((t-.605)/.235):0;
 const leapRival=m==='skyDuel'&&i===9?wave((t-.47)/.45):0;
 const tip=m==='tip'&&i===f.gk?wave((t-.735)/.33):0;
 const chest=m==='chest'&&attacking?wave((t-.31)/.27):0;
 const shoulder=m==='screen'&&(attacking||i===9)?wave((t-.215)/.47):0;
 const pivot=(m==='spin'||m==='screen')&&attacking?ramp((t-.385)/.292):1;
 const turn=Math.sin(Math.PI*pivot);
 const bike=attacking&&m==='bicycle'?ramp((t-.48)/.23):0;
 const scissor=bike*wave((t-.54)/.35);
 const punch=i===f.gk&&m==='punch'?wave((t-.42)/.36):0;
 const stretch=m==='chip'&&i===f.gk?wave((t-.75)/.21):0;
 const kick=m==='heel'&&i===f.helper?wave((t-.248)/.18):m==='scoop'&&attacking?wave((t-.366)/.19):m==='parry'?(attacking?wave((t+.09)/.19):i===f.helper?wave((t-.61)/.18):0):
  m==='wall'&&i===f.helper?wave((t-.25)/.17):
  m==='line'?(attacking?wave((t-.35)/.18):0):
  m==='bicycle'&&attacking?0:m==='flick'&&attacking?wave((t-.625)/.19):
  m==='punch'||m==='clear'?(i===f.helper?wave(t/.17):0):e.entry||f.cross&&attacking?0:isShot?wave((t-.655)/.2):attacking&&pass?wave((t-.21)/.2):!pass&&i===f.helper&&!f.interrupt?wave(t/.17):0;
 const recover=ramp(after);
 const dive=i===f.gk?f.dive*(1-(f.empty?.91:f.save?0:.3)*recover):0;
 const slide=e.kind==='block'&&main?sat((t-.61)/.19):m==='slide'&&attacking?ramp((t-.51)/.2):0;
 const fall=e.kind==='knock'&&main?sat((t-.42)/.32):0;
 const jump=(m==='scoop'&&attacking?wave((t-.645)/.355)*35:0)+tip*14+leapRival*10+leap*12+punch*13+stretch*9+(m==='bicycle'&&attacking?wave((t-.5)/.44)*17:
  m==='stoop'?0:m==='skyDuel'&&attacking?wave((t-.504)/.432)*17:
  m==='volley'&&attacking?wave((t-.59)/.28)*5:
  m==='flick'?(i===0?wave((t-.25)/.36)*14:0):
  m==='clear'||m==='punch'?(i===9&&m==='clear'?wave((t-.43)/.34)*13:attacking?wave((t-.52)/.30)*8:0):
  f.cross&&attacking?wave((t-.5)/.38)*15:e.restart==='free'&&i>=8&&i<=10?wave((t-.69)/.27)*10:0);
 const dance=(no%3);
 const victory=t>.86&&goal(e)&&attacking?sat((t-.86)/.12):0;
 const regret=attacking&&['empty','reverse','post','dribble'].includes(e.kind)?ramp((t-.91)/.09)*.45+.55*recover:0;
 const cheer=goal(e)&&!keeper&&home!==f.mirror&&!attacking?recover*.94:0;
 const legPhase=(t*(attacking?(e.kind==='dribble'?39:29):21)/body.stride+i*3.9);
 const stride=(1-plunge)*(1-bike)*Math.sin(legPhase)*(keeper?.24:attacking?1:.66)*(1-kick)*(1-dive)*(1-slide)*(1-fall)*(1-victory)*(1-evade)*(1-sat((t-.83)/.17));
 const facing=m==='heel'&&i===f.helper?-1:pivot<.5?-1:keeper?(home?1:-1):attacking?(f.mirror?-1:1):home?1:-1;
 const lean=plunge*77+nod*17-leapRival*9-tip*24-chest*22-shoulder*19+turn*12-bike*(93+28*scissor)+(keeper?3:6)+kick*(m==='volley'?-5:15)+dive*74+slide*(-61)+fall*77-evade*(41-12*recover)-victory*(dance===1?24:9)+regret*6;
 const brace=keeper&&i===f.gk&&!dive&&!evade?wave((t-.32)/.51):0;
 const scale=(.93+f.pos[i][1]/1450)*(profile&&'height' in profile?1.04:main?1.11:1);
 const dy=plunge*11+3*shoulder+9*bike*ramp((t-.76)/.17)+12*dive+11*slide+13*fall-jump-1.7*Math.abs(stride)+4*brace+5*evade-(dance===2?14:5)*victory*wave(after)-3*cheer*wave(after);
 const number=home&&!keeper?'#fff':'#10243c';
 function leg(side:number){
  const wind=side*(stride*body.stride+turn*.7);
  const kneeX=side*3+wind*4+3+side*scissor*5,kneeY=-8+Math.min(0,wind)*2;
  const soleX=side*(4+3*brace+4*evade)+wind*8-(wind<0?4:0)+(side===1?kick*(m==='heel'&&i===f.helper?-15:11):0)+slide*5+side*scissor*10;
  const soleY=-1-Math.max(0,-wind)*7-(side===1?kick*(m==='volley'||m==='flick'?17:11):0)-slide*4-plunge*(side===1?9:3)-(side===1?scissor*8:bike*5);
  return <g strokeLinecap="round">
   <path d={'M'+side*3+' -16L'+kneeX+' '+kneeY+'L'+soleX+' '+soleY} fill="none" stroke={head} strokeWidth="4.6"/>
   <path d={'M'+side*3+' -17L'+lerp2(side*3,kneeX,.61)+' '+lerp2(-17,kneeY,.61)} stroke={pants} strokeWidth="6"/>
   <path d={'M'+lerp2(kneeX,soleX,.25)+' '+lerp2(kneeY,soleY,.25)+'L'+soleX+' '+soleY} stroke={socks} strokeWidth="4.1"/>
   <path d={'M'+lerp2(kneeX,soleX,.33)+' '+lerp2(kneeY,soleY,.33)+'l.1 0'} stroke={trim} strokeWidth="3.9"/>
   <path d={'M'+soleX+' '+soleY+'l4 0.3'} stroke={boots} strokeWidth="3.6"/>
   <path d={'M'+soleX+' '+(soleY+1.6)+'h4'} stroke="#152034" strokeWidth=".95"/>
  </g>;
 }
 function arm(side:number){
  const reach=Math.max(dive,plunge*.94,leapRival*.7,shoulder*.46,turn*.5,punch,stretch,bike*.64,dance===0&&side===-1?victory*.05:victory,slide*.5,cheer,regret);
  const ex=side*(9+3*reach)+side*stride*3,ey=-22-6*reach;
  const hx=lerp2(ex+3+shoulder*4+turn*side*6+2*kick+4*punch-side*8*dive+side*4*brace-evade*7,side*4,regret);
  const hy=lerp2(-16-3*tip-side*stride*6-21*reach-4*brace-8*evade,-40,regret);
  return <g fill="none" strokeLinecap="round">
   <path d={'M'+side*5+' -28L'+ex+' '+ey+'L'+hx+' '+hy} stroke={head} strokeWidth="3.7"/>
   <path d={'M'+side*5+' -28L'+ex+' '+ey} stroke={suit} strokeWidth="5.7"/>
   <path d={'M'+lerp2(side*5,ex,.77)+' '+lerp2(-28,ey,.77)+'L'+lerp2(side*5,ex,.9)+' '+lerp2(-28,ey,.9)} stroke={trim} strokeWidth="5.5"/>
   {keeper?<g transform={'translate('+hx+' '+hy+') rotate('+(side*16+evade*60)+')'}>
    <rect x="-3.3" y="-3.5" width="6.6" height="7.6" rx="2.2" fill="#f5fbff" stroke="#244065" strokeWidth=".9"/>
    <path d="M-2 -1H2M-2 1H2" stroke="#85b3c8" strokeWidth=".75"/>
    <path d="M-2.4 3H2.4" stroke="#123c62" strokeWidth="1.8"/>
   </g>:<circle cx={hx} cy={hy} r="1.95" fill={head}/>}
  </g>;
 }
 const shirt='M-5 -31L-9 -28L-6 -15Q0 -13 6 -15L9 -28L4 -31Z';
 return <g data-height={profile?.height||undefined} data-weight={profile?.weight||undefined} data-player-id={profile?.id} data-kit={home?'home':'away'} data-number={no} transform={'translate('+x+' '+y+') scale('+scale+')'}>
  <ellipse cx={4+facing*4*dive} cy="2" rx={body.broad*(14+7*dive+5*plunge)} ry="4.5" fill="#051d28" opacity=".33"/>
  <path d="M-5 0L-20 10L-11 11L6 2Z" fill="#002334" opacity=".17"/>
  {slide>0&&slide<1&&!after&&<g opacity={wave(slide)} fill={e.sky===2?'#c3ecfa':e.sky===3?'#fafaff':'#b3d469'}>
   {Array.from({length:10},(_,j)=><ellipse key={j} cx={-facing*(12+slide*(j*3+6))} cy={2-wave(slide)*(4+(j*7)%12)} rx={1+j%3} ry="1"/>)}
  </g>}
  {main&&<><ellipse cy="0" rx="16" ry="5.7" fill="none" stroke="#fee26e" strokeWidth="2.2"/><path d="M-6 -53H6L0 -46Z" transform={'translate(0 '+(-jump-45*(body.tall-1))+')'} fill="#ffe173" stroke="#79611f" strokeWidth=".8"/></>}
  <g transform={'translate(0 '+dy+') scale('+(facing*body.broad*(1-turn*.43))+' '+body.tall+') rotate('+lean+' 0 -16)'}>
   {leg(-1)}{leg(1)}
   <path d="M-6 -17H6L7 -12L1 -11L0 -13L-1 -11L-7 -12Z" fill={pants}/>
   {arm(-1)}{arm(1)}
   <path d={shirt} stroke="#0b233e" strokeWidth=".8" fill={suit}/><path d={shirt} fill="url(#shade37)"/>
   <path d="M-7 -29L-3 -30L0 -28L4 -30L7 -29M-5 -16H5" fill="none" stroke={trim} strokeWidth="1.5"/>
   <path d="M-6 -27L-5 -17M6 -27L5 -17" stroke={trim} strokeWidth=".95" opacity=".88"/>
   <path d="M-5 -28L-3 -27H3L5 -28" stroke="white" strokeWidth=".6" fill="none" opacity=".74"/>
   <text transform={'scale('+facing+' 1)'} x="0" y="-18.5" textAnchor="middle" fontWeight="1000" fontSize={no>99?6.5:9} fill={number}>{no}</text>
   <rect x="-2" y="-33" width="4" height="4" rx="1" fill={head}/>
   <path d="M-4 -35Q-5 -42 1 -41Q6 -41 5 -36L6 -34L5 -33L4 -31L0 -31Z" fill={head}/>
   <ellipse cx="-1.9" cy="-35" rx="1.6" ry="2" fill={head}/>
   <path d={no%3===1?'M-4 -33Q-7 -39 -3 -42L2 -43L6 -40L5 -38L1 -38L-1 -35L-2 -32Z':'M-4 -33L-5 -38Q-2 -46 6 -40L5 -37L2 -38L0 -34Z'} fill={blond?'#eac373':hair[no%7]}/>
   <path d="M-3 -40Q0 -42 4 -40" stroke="#fff" strokeWidth="1.1" opacity=".23" fill="none"/>
   <path d="M2 -37.4L4.7 -37" stroke="#463029" strokeWidth=".72"/>
   <path d="M3 -32.9H4.6" stroke="#874632" strokeWidth=".69"/>
   {regret>.2&&<path d="M-4 -39Q-2 -44 4 -40" fill="none" stroke={head} strokeWidth="2.8" strokeLinecap="round" opacity={regret}/>}
   <circle cx="3.6" cy="-35.7" r=".6" fill="#13233b"/>
  </g>
 </g>;
}
const lerp2=(x:number,y:number,t:number)=>x+(y-x)*t;
const ramp=(n:number)=>sat(n)**2*(3-2*sat(n));
function ripple(t:number,after:number){
 const z=5*sat((t-.93)/.07)+after*12;
 return t<.93?0:Math.sin(z-3.5)*Math.exp(-3*after)*ramp((t-.93)/.07)*(1-after);
}
function Net({right,wobble}:{right:boolean;wobble:number}){
 const edge=20-wobble*8;
 return <g transform={right?'translate(700) scale(-1 1)':''}>
  <path d={'M30 153Q'+edge+' 202 17 245L14 276Q'+(edge-6)+' 223 26 177Z'} fill="url(#mesh37)" stroke="#d5eeec" strokeWidth=".8"/>
  {[-2,3,8].map(dx=><path key={dx} d={'M'+(30+dx)+' 153Q'+(edge+dx)+' 202 '+(17+dx)+' 245'} stroke="#e8ffff" strokeWidth=".95" fill="none" opacity=".61"/>)}
 </g>;
}
type PitchProps={e:Scene;cast:Cast;t:number;after:number;party:number;reduced:boolean};
export const MatchPitch=memo(function MatchPitch({e,cast,t,after,party,reduced}:PitchProps){
 const f=motion(e,t);
 const [x0,y]=project(f.ball);
 const x=x0+(f.mirror?1:-1)*(goal(e)?after*5:0);
 const y0=y-6-(goal(e)?f.height*(1-after):f.height)-(goal(e)?wave(after)*4:0);
 const order=f.pos.map((_,i)=>i).sort((a,b)=>f.pos[a][1]-f.pos[b][1]);
 const shot=!f.interrupt&&e.kind!=='pass';
 const special=!!e.move&&(newMoves.includes(e.move)||e.move==='heel'||e.move==='scoop');
 const zoom= !reduced&&(shot||e.move)?(special?.53:e.move==='bicycle'||e.move==='parry'||e.move==='line'?.56:e.move?.40:f.dodge?.49:f.empty?.39:e.kind==='dribble'?.31:.25)*ramp((t-.17)/.53):0;
 const focusX=f.mirror?0:special?646+44*ramp((t-.53)/.36):700;
 const focusY=e.kind==='reverse'?204-f.side*26:218+f.side*(goal(e)?10:32);
 const lens='translate('+(-zoom*focusX)+' '+(-zoom*focusY)+') scale('+(1+zoom)+')';
 const trail=!!e.move&&t>.13&&t<.985||shot&&(t>.724&&t<.99||f.empty&&t<.24);
 const prior=trail?motion(e,t-.033):null;
 const [px,py]=prior?project(prior.ball):[x,y];
 const dx=px-x,dy=py-(prior?.height??0)-6-y0;
 const theta=Math.atan2(dy,dx)*180/Math.PI;
 const length=Math.min(52,Math.hypot(dx,dy));
 const path=trail&&e.move&&!reduced&&length>4?Array.from({length:6},(_,j)=>{
  const a=motion(e,t-(j+1)*.012),[px,py]=project(a.ball);
  return 'L'+px+' '+(py-6-a.height);
 }).join(''):'';
 const [ax,ay]=project(f.pos[Math.max(0,e.slot)]);
 const refX=e.entry?350:350+(f.mirror?-1:1)*(24+90*t);
 const refY=e.entry?172:142+23*Math.sin(t*3+e.minute);
 const stride=5*Math.sin(20*t)*(1-t);
 const rain=e.sky===2,snow=e.sky===3;
 return <svg viewBox="0 0 700 418" className="mc-field" data-move={e.move} role="img" aria-label="Поле. Синие атакуют вправо">
  <AdBoards/>
  {e.kind==='goal'&&(t>.91||after>0)&&!reduced&&<g opacity={wave((t-.91+after)/1.09)*.9}>
   {Array.from({length:28},(_,i)=><g transform={'translate('+(25*i+13)+' '+(2+((1+i%5)*3)+Math.cos(i*5+after*6)*3)+') rotate('+Math.sin(9*i+after*12)*16+')'} key={i}>
    <path d="M-6 8L-7 -1H7L6 8" fill="none" stroke="#f8c398" strokeWidth="2"/>
    <path d="M-8 -1H8" stroke={i%2?'#ffce67':'#4d95ff'} strokeWidth="3"/>
   </g>)}
  </g>}
  <g clipPath="url(#lens38)"><g transform={lens}>
   <Grass/>
   {e.sky===1&&<path d="M0 49H700V404H0Z" fill="#001131" opacity=".28"/>}
   {e.sky===3&&<path d="M0 49H700V404H0Z" fill="#eefbff" opacity=".19"/>}
   {e.sky!==undefined&&<g transform={'translate('+refX+' '+refY+') scale(.89)'} strokeLinecap="round">
    <ellipse cy="2" rx="12" ry="3" fill="#00192788"/>
    <path d={'M-3 -16L'+(-4+stride)+' 0M3 -16L'+(4-stride)+' 0'} stroke="#182130" strokeWidth="5.3"/>
    <path d="M-6 -27L-12 -18M6 -27L11 -20" stroke="#d59261" strokeWidth="4"/>
    <path d="M-6 -17H6V-11H-6Z" fill="#111a29"/>
    <path d="M-5 -31L-10 -26L-7 -23L-5 -24V-17H5V-24L8 -22L10 -27L5 -31Z" fill="#d9fc50" stroke="#193925"/>
    <path d="M-4 -26H0V-23H-4Z" fill="#29333c"/>
    <circle cy="-35" r="5" fill="#d89465"/><path d="M-5 -35Q-6 -43 4 -39L5 -36Z" fill="#27232b"/>
   </g>}
   <Net right={false} wobble={e.kind==='against'?ripple(t,after):0}/>
   <Net right={true} wobble={e.kind==='goal'?ripple(t,after):0}/>
   {order.map(i=><Athlete key={i} i={i} profile={i<7?cast[i]:undefined} no={i<7?cast[i].no:whites[i-7]} frame={f} e={e} t={t} after={after}/>)}
   {special&&t>.72&&t<.824&&!reduced&&e.move!=='tip'&&<g transform={'translate('+x+' '+y0+')'} opacity={.75*(1-sat((t-.72)/.104))}>
    {[65,115,160,203,262].map((a,j)=><path key={j} d={'M'+(9+90*(t-.72))+' 0h'+(4+j%2*3)} transform={'rotate('+a+')'} stroke="#fff5c1" strokeWidth="1.6"/>)}
   </g>}
   {path&&<path d={'M'+x+' '+y0+path} fill="none" stroke="#fffbe7" strokeWidth="3" opacity=".47" strokeLinecap="round"/>}
   {trail&&length>6&&<g transform={'translate('+x+' '+y0+') rotate('+theta+')'} fill="#faffed">
    <path d={'M1 -4L'+length+' 0L1 4Z'} opacity=".47"/>
    <path d={'M6 -6L'+length*.78+' -4M8 5L'+length*.66+' 4'} stroke="#f5ffffa3" strokeWidth="1.05" fill="none"/>
   </g>}
   <ellipse cx={x} cy={y+1} rx={6+f.height*.06} ry="2.85" fill="#001b20" opacity={.52-f.height*.006}/>
   <g transform={'translate('+x+' '+y0+') rotate('+((f.mirror?-1:1)*(t*1050+(goal(e)?after*50:0)))+')'}>
    <circle r="7.1" fill="url(#sphere38)" stroke="#0e2237" strokeWidth="1.2"/>
    <path d="M0 -3.6L3.4 -1L2 3H-2L-3.4 -1Z M-5 -4L-2 -6H0L-2 -4Z M6 0L5 4L4 1Z M-6 0L-5 4L-4 1Z M0 6L-2 5H2Z" fill="#0d203d"/>
    <path d="M0 -3L-2 -5M3 -1L6 0M-3 -1L-5 1M-2 3L-1 5M2 3L1 5" stroke="#18375b" strokeWidth=".6"/>
   </g>
   {f.interrupt&&t>.60&&<g transform={'translate('+ax+' '+Math.max(63,ay-61)+')'}>
    {e.kind==='card'?<rect x="-6" y="-9" width="12" height="17" rx="2" fill="#ffdf32" stroke="#7e6b12" transform="rotate(12)"/>:<path d="M-9 -3H-3V-9H3V-3H9V3H3V9H-3V3H-9Z" fill="#ff6863" stroke="white"/>}
   </g>}
   {(rain||snow)&&<g color="#f1fbff" opacity={rain?.4:.8}>
    {Array.from({length:rain?84:54},(_,i)=>{
     const x=((i*91.3+(rain?-125:28)*t+700)%700);
     const y=49+((i*53.2+t*(rain?810:121)*(1+i%4*.1))%355);
     return rain?<path key={i} d={'M'+x+' '+y+'l-2 10'} stroke="currentColor" strokeWidth=".95"/>:<circle key={i} cx={x} cy={y} r={.95+i%3*.38} fill="currentColor"/>;
    })}
   </g>}
  </g></g>
  {e.move&&t>=.76&&<g transform={'translate(14 '+(63+7*ramp((t-.76)/.09))+')'} opacity={ramp((t-.76)/.09)}>
   <rect width={moveNames[e.move].length*12+48} height="33" rx="5" fill="#041936" opacity=".94"/>
   <path d="M0 2V31" stroke="#ffdb74" strokeWidth="6"/>
   <text x="14" y="23" fontSize="19" fontWeight="800" fill="#f9e6ac">{moveNames[e.move]}</text>
  </g>}
  {e.party!==undefined&&party>0&&<GoalShow kind={e.party} p={cast[e.slot]} keeper={e.slot===0} t={party} minute={e.minute}/>}
 </svg>;
});
