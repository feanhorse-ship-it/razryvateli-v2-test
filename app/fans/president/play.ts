import type {Scene} from './moments';
export type Pt=[number,number];
export const sat=(x:number)=>Math.max(0,Math.min(1,x));
const ease=(x:number)=>sat(x)**2*(3-2*sat(x));
const lerp=(x:number,y:number,t:number)=>x+(y-x)*sat(t);
const mix=([x,y]:Pt,[a,b]:Pt,t:number):Pt=>[lerp(x,a,t),lerp(y,b,t)];
const shape:Pt[]=[[45,195],[160,83],[138,195],[160,307],[304,83],[300,305],[323,195]];
const models:Pt[][]=[shape,
 [[45,195],[161,125],[161,265],[260,195],[316,68],[316,322],[350,197]],
 [[45,195],[155,118],[155,272],[264,255],[264,102],[354,263],[354,137]]];
const initial=(i:number,form:number):Pt=>i<7?models[form][i]:[700-shape[i-7][0],390-shape[i-7][1]];
export const goal=(e:Scene)=>e.kind==='goal'||e.kind==='against';
export function duration(e:Scene){
 const action=e.entry?1320:e.move==='scoop'||e.move==='heel'?2220:e.move==='stoop'||e.move==='spin'||e.move==='chest'?2360:
  e.move==='skyDuel'||e.move==='screen'||e.move==='tip'?2240:e.move==='parry'?2670:e.move==='bicycle'?2430:
  e.move==='wall'||e.move==='flick'||e.move==='line'?2320:e.move?2040:e.dodge?2360:e.kind==='dribble'?2780:e.openNet?2350:
  e.kind==='card'||e.kind==='knock'?1420:e.kind==='pass'?1650:e.kind==='reverse'?2300:2020;
 // The clock starts when the full commentary is revealed. No rounding up to whole seconds.
 const chars=e.text.trim().length;
 const reading=e.entry?0:Math.min(5800,Math.max(1400,650+27*chars))+(chars>=80?500:0);
 return {action,reading};
}
export function project([x,y]:Pt):Pt{return [350+(x-350)*(.87+.13*y/390),55+.88*y];}

// Simulate in ground coordinates first. Project depth and ball height separately.
export function motion(e:Scene,progress:number){
 const k=e.kind,t=sat(progress),mirror=e.away||['against','save','block'].includes(k);
 const base=(i:number)=>initial(i,e.formation??0);
 const rush=e.restart==='rush',counter=e.restart==='counter',free=e.restart==='free',pen=e.restart==='penalty';
 const fast=free||pen,solo=e.restart==='solo';
 const style=e.style??e.minute%4,slot=e.slot,dribble=k==='dribble',empty=e.openNet||k==='empty'||k==='reverse';
 const m=e.move,service=m==='bicycle'||m==='volley'||m==='slide',broken=m==='punch'||m==='clear';
 const interrupt=k==='card'||k==='knock',cross=!fast&&(rush||e.restart==='header'||e.restart==='corner'||!m&&slot>=1&&slot<=3&&['goal','wide','post','catch'].includes(k));
 const actor=mirror?13:slot,gk=mirror?0:7;
 const flank=actor===4?-1:actor===5?1:style%2?-1:1;
 const side=style<2?flank:-flank;
 const local=([x,y]:Pt):Pt=>mirror?[700-x,y]:[x,y];
 const helper=m==='flick'||broken||e.keeperUp!==undefined&&!mirror?(actor===4?5:4):e.assist??e.passer??((actor===4?5:actor===5?4:flank<0?5:4)+(mirror?7:0));
 const pos=Array.from({length:14},(_,i):Pt=>{
  const [x,y]=local(base(i)),keeper=i%7===0;
  const ours=i<7,going=ours!==mirror,back=i%7>=1&&i%7<=3;
  const push=keeper?0:(going?(back?78:162):back?62:80)*ease(t/.85);
  return [x+push+(keeper?0:Math.sin(e.minute+i+t*4)*9),y+Math.sin(i+t*4)*(keeper?6:23)];
 });
 const start:Pt=empty?[454,195-side*125]:cross?[651,195-flank*170]:style===1?[364,195-flank*129]:style===2?[306,195-flank*53]:[286,195-flank*116];
 const receive:Pt=fast?[pen?576:442,195]:dribble?[388,195+flank*68]:empty?[563,195+side*58]:cross?[562,195+flank*53]:[414+style*24,195+flank*(style===2?115:77)];
 const aim:Pt=m==='skyDuel'||m==='stoop'?[m==='stoop'?576:556,195+flank*27]:
  m==='screen'||m==='spin'||m==='chest'?[548,195+flank*27]:service?[m==='slide'?607:565,195+flank*18]:m==='flick'?[608,195+flank*33]:fast?[pen?590:462,195]:empty?[627,195+side*16]:dribble?[620,195+flank*10]:k==='block'?[482,195+flank*38]:cross?[583,195+flank*24]:[521+style*21,195+flank*(style===0?18:48)];
 const passEnd=empty?.45:cross?.56:.33,impact=.72;
 const run=sat((t-passEnd)/(impact-passEnd)),shot=sat((t-impact)/(1-impact));
 const carrier=mix(receive,aim,run);
 const fixed=new Set<number>([actor,0,7]);
 const save=k==='save'||k==='catch',dodge=k==='against'&&e.dodge===true;
 const contact=empty?.206:.95;
 // Keep the keeper at the near post after parrying the first ball. For a regular
 // shot, push off toward its path. Only the authored dodge moves away at impact.
 const evade=dodge?ease((t-.73)/.158):0;
 let dive=counter||interrupt||k==='pass'||k==='block'||dodge?0:
  empty?ease((t-.046)/.166)*(1-.35*ease((t-.70)/.30)):
  ease((t-.735)/.224)*(goal(e)?.86:save?1:.73);
 const track=9*flank*ease(t/.44)*(1-ease((t-.53)/.215));
 let ball:Pt=[0,0],height=0;
 if(e.entry){
  for(let i=0;i<14;i++){
   const j=i%7,x=i<7?305:395;
   pos[i]=mix([x,40+j*21],base(i),ease((t-j*.039)*1.32));
  }
  ball=[350,195];
 }else if(interrupt){
  const origin=local(base(slot));
  const meet:Pt=[origin[0]+(slot===0?5:45),origin[1]+16*side];
  pos[slot]=mix(origin,meet,ease(t*1.9));
  const rival=slot===0?13:slot<=3?11:9;
  pos[rival]=mix([meet[0]+85,meet[1]-56*side],[meet[0]+28,meet[1]+side*24],ease(t*2));
  ball=mix([origin[0]+15,origin[1]], [meet[0]+58,meet[1]-side*17],ease(t*1.25));
 }else if(k==='pass'){
  const target=slot===4?5:4;
  const origin=local(base(slot)),end:Pt=[Math.min(562,origin[0]+(slot<=3?251:186)),slot===4?288:84];
  pos[slot]=mix(origin,[origin[0]+(slot?42:5),origin[1]+flank*22],ease(t/.28));
  pos[target]=mix(local(base(target)),end,ease(t/.94));fixed.add(target);
  const f=sat((t-.28)/.7);
  ball=mix([pos[slot][0]+11,pos[slot][1]],[end[0]-10,end[1]],f);
  height=Math.sin(Math.PI*f)*(style%2?8:42);
 }else{
  if(dribble||solo){
   carrier[1]+=Math.sin(run*3*Math.PI)*41*flank;
   for(let j=0;j<3;j++){
    const u=(j+.5)/3;
    pos[8+j]=[lerp(receive[0],aim[0],u)+10-48*ease((run-u)*4),lerp(receive[1],aim[1],u)+flank*(j%2?-2:2)];
   }
  }else if(!cross)carrier[1]+=Math.sin(run*Math.PI)*(style%2?17:-11)*flank;
  pos[helper]=[start[0]-10+Math.min(88,Math.max(0,t-.08)*95),start[1]+Math.sin(t*2)*flank*23];
  const runFrom:Pt=[receive[0]-(cross?102:74),receive[1]+flank*25];
  pos[actor]=t<passEnd?mix(runFrom,receive,t/passEnd):carrier;
  const keeper:Pt=dodge?[657+5*evade,195+37*evade]:
   empty?[658-8*dive,195-side*(5+30*ease((t-.035)/.167))]:
   [658-8*dive,195+track+side*(save?36:goal(e)?21:39)*dive];
  pos[gk]=counter?[100+145*t,260-45*t]:keeper;
  if(fast){
   pos[helper]=local(base(helper));
   pos[actor]=mix([aim[0]-59,218],aim,ease(t/.72));
   for(let j=0;j<3;j++){
    pos[8+j]=free?[551,169+j*26]:[470,136+j*60];
    fixed.add(8+j);
   }
   if(pen)for(const id of [1,2,3,4,5,6,11,12,13])if(id!==actor)pos[id][0]=Math.min(pos[id][0],478);
  }
  if(k==='block'){pos[slot]=mix(local(base(slot)),[539,195+flank*33],ease(t*1.22));fixed.add(slot);}
  const from:Pt=[aim[0]+12,aim[1]],end:Pt=dodge?[688,195]:goal(e)?[688,195+side*38]:
   k==='post'?[674,195+side*49]:save?[628,195+side*36]:
   k==='block'?[515,195+flank*31]:k==='reverse'?[323,195-flank*96]:[692,195+side*(102+style*9)];
  // Meet the cross at the top of the jump, with one uninterrupted arc to the forehead.
  const header=cross&&e.sky!==undefined;
  const headHeight=header?52:34;
  if(header&&t<impact){
   const flight=t/impact;
   ball=mix(start,from,flight);
   height=headHeight*flight+145*flight*(1-flight);
  }else if(fast&&t<impact){ball=from;}else if(empty&&t<passEnd){
   const palm:Pt=[627,195-side*35];
   const f=t<contact?t/contact:(t-contact)/(passEnd-contact);
   ball=t<contact?mix(start,palm,f):mix(palm,[receive[0]+11,receive[1]],1-(1-f)**1.35);
   height=8*Math.sin(Math.PI*f)+(t<contact?f:1-f)*6;
  }else if(t<passEnd){
   ball=mix(start,[receive[0]+11,receive[1]],t/passEnd);
   height=Math.sin(t/passEnd*Math.PI)*(cross?59:style===1?26:6);
  }else if(t<impact){
   ball=[carrier[0]+11+Math.sin(run*20)*2,carrier[1]+Math.sin(run*16)*4];
   height=cross?Math.sin(run*Math.PI/2)*34:Math.abs(Math.sin(run*Math.PI*3))*3;
  }else{
   const travel=k==='post'||k==='block'?sat(shot/.75):save||goal(e)?sat(shot/.90):shot;
   ball=mix(from,end,1-(1-travel)**1.28);
   ball[1]+=Math.sin(travel*Math.PI)*(dodge||empty?0:style===1?13:style===2?-14:3);
   height=(cross?headHeight*(1-travel):0)+Math.sin(travel*Math.PI)*(k==='reverse'?38:style===0?4:style===1?20:10);
   if(e.contest==='reach'&&!m)height+=Math.sin(travel*Math.PI)*14+travel*(goal(e)?15:8);
   if(free)height+=28*Math.sin(Math.PI*travel);
   if(dodge)height=30*Math.sin(travel*2.49);
   if(save)height+=travel*4;
   if(k==='post'&&shot>.75)ball=mix(end,[603,195+side*97],(shot-.75)*4);
   if(k==='block'&&shot>.75)ball=mix(end,[438,195+flank*76],(shot-.75)*4);
  }
 }
 // Choreograph the contacts in the attacking team's coordinate system.
 // The rebound and the next pass start at the exact previous contact.
 if(e.keeperUp&&actor!==0&&!counter){
  pos[0]=mix([464,195-flank*90],[552,195-flank*41],ease(t/.43));
 }
 const from:Pt=[aim[0]+12,aim[1]];
 const travel=k==='post'?sat(shot/.75):save||goal(e)?sat(shot/.90):shot;
 if(service||m==='flick'){
  const flick=m==='flick',low=m==='slide';
  const source:Pt=flick?[651,195-flank*170]:[471,195-flank*139];
  pos[helper]=[source[0]-12+30*sat(t),source[1]+14*flank*t];fixed.add(helper);
  const v=sat(t/impact),h=m==='bicycle'?41:m==='volley'?15:low?1:20;
  pos[actor]=mix([aim[0]-(low?152:108),aim[1]+flank*57],aim,low?v:ease(v));
  if(low)pos[actor][0]+=shot*26;
  if(t<impact){
   if(flick){
    const nod:Pt=[555,195-flank*41];
    const u=t<.43?t/.43:(t-.43)/.29;
    ball=t<.43?mix(source,nod,u):mix(nod,from,u);
    height=t<.43?49*u+120*u*(1-u):lerp(49,h,u)+32*u*(1-u);
   }else{
    ball=mix(source,from,v);
    ball[0]+=18*Math.sin(Math.PI*v);
    height=h*v+4*v*(1-v)*(low?2:41);
   }
  }else height+=(h-(flick?(e.sky!==undefined?52:34):0))*(1-travel);
 }else if(m==='wall'){
  const start:Pt=[320,195+flank*36],back:Pt=[465,195-flank*59],touch:Pt=[start[0]+12,start[1]];
  pos[helper]=mix([415,195-flank*90],[back[0]-9,back[1]],ease(t/.335));fixed.add(helper);
  pos[actor]=mix(start,aim,sat(t/impact));
  if(t<impact){
   const u=t<.335?t/.335:(t-.335)/(impact-.335);
   ball=t<.335?mix(touch,back,u):mix(back,from,u);
   height=4*Math.sin(Math.PI*u);
  }
 }else if(m==='chip'){
  dive=0;
  pos[gk]=[658-11*ease(t/.64),195+side*20*ease((t-.54)/.38)];
  height+=56*Math.sin(Math.PI*travel);
 }else if(m==='curl'){
  ball[1]-=side*51*Math.sin(travel*Math.PI);
  height+=14*Math.sin(travel*Math.PI);
 }else if(m==='bar'&&t>=impact){
  const post:Pt=[674,195+side*13];
  const u=sat(shot/.63),v=sat((shot-.63)/.37);
  ball=shot<.63?mix(from,post,u):mix(post,[535,195-side*21],v);
  height=20*(u-v)+Math.sin(Math.PI*u)*13+Math.sin(Math.PI*v)*17;
 }else if(m==='parry'){
  const first:Pt=[535,195-flank*40],glove:Pt=[628,195-flank*31];
  const follow:Pt=[540,195+flank*65],last:Pt=[628,195+flank*34];
  const u=sat(t/.4),v=sat((t-.4)/.30),z=sat((t-.70)/.26);
  pos[actor]=[first[0]-12+31*u,first[1]];
  pos[helper]=mix([435,195+flank*122],[follow[0]-11,follow[1]],ease(t/.70));fixed.add(helper);
  ball=t<.4?mix(first,glove,u):t<.70?mix(glove,follow,v):mix(follow,last,z);
  height=6*(u-v+z)+12*Math.sin(Math.PI*v)+4*Math.sin(Math.PI*z);
  const lunge=ease((t-.155)/.24)*(1-ease((t-.42)/.25)),second=ease((t-.70)/.26);
  dive=lunge+second;
  pos[gk]=[659-10*dive,195+flank*(34*second-31*lunge)];
 }else if(m==='line'){
  const start:Pt=[390,195+flank*46],strike:Pt=[539,195-flank*23],foot:Pt=[657,195+side*39];
  const u=sat(t/.44),v=sat((t-.44)/.36),z=sat((t-.8)/.2);
  pos[actor]=mix([379,start[1]],[527,strike[1]],u);
  pos[slot]=mix([580,195+side*96],[645,foot[1]],ease((t-.23)/.57));fixed.add(slot);
  pos[slot][0]+=z*12;
  dive=ease((t-.35)/.3);pos[gk]=[648,195-side*34*dive];
  ball=t<.44?mix(start,strike,u):t<.8?mix(strike,foot,v):mix(foot,[481,195+side*113],z);
  height=4*Math.sin(Math.PI*v)+26*Math.sin(Math.PI*z);
 }else if(broken){
  const punch=m==='punch',defender=punch?7:9;
  const target:Pt=[punch?645:580,195-flank*26],serve:Pt=[651,195-flank*170];
  const u=sat(t/.6),v=sat((t-.6)/.4);
  pos[actor]=mix([476,195+flank*38],[604,195+flank*23],ease(u));
  pos[helper]=[639-25*t,serve[1]+flank*18*t];fixed.add(helper);
  pos[defender]=mix([punch?663:542,195+flank*25],[target[0]+6,target[1]],ease(u));fixed.add(defender);
  ball=t<.6?mix(serve,target,u):mix(target,[380,195+flank*99],v);
  height=(punch?51:47)*(u-v)+35*Math.sin(Math.PI*u)+36*Math.sin(Math.PI*v);
 }
 // Keep the same impact and release frames for live play and slow motion.
 if(m==='skyDuel'||m==='stoop'){
  const low=m==='stoop',u=sat(t/impact),shift=low?24:7;
  const contact:Pt=[aim[0]+shift,aim[1]];
  const wing:Pt=[low?466:443,195-flank*144];
  pos[helper]=[wing[0]-10+34*t,wing[1]+flank*22*t];fixed.add(helper);
  pos[actor]=mix([407,195+flank*91],aim,u);
  pos[actor][0]+=shot*(low?34:13);
  pos[9]=mix([486,195+flank*50],[aim[0]+(low?29:21),aim[1]-flank*(low?45:22)],ease(u));
  pos[9][0]+=11*shot;fixed.add(9);
  const head=(low?18:58)*(e.contact??1);
  if(t<impact){
   ball=mix(wing,contact,u);
   ball[0]+=22*Math.sin(u*Math.PI);
   height=head*u+4*u*(1-u)*(low?13:43);
  }else{
   ball[0]+=(shift-12)*(1-travel)**1.28;
   height+=(head-(e.sky!==undefined?52:34))*(1-travel);
  }
 }else if(m==='screen'||m==='spin'){
  const screen=m==='screen',pass=.29;
  const receive:Pt=[screen?471:453,195+flank*66];
  const u=sat(t/pass),v=sat((t-pass)/(impact-pass)),turn=ease((v-.22)/.7);
  const run=mix(receive,aim,v),swing=Math.sin(Math.PI*turn);
  run[1]-=flank*(screen?15:35)*swing;
  pos[actor]=t<pass?mix([405,receive[1]+22*flank],receive,u):run;
  if(t>=impact)pos[actor][0]+=shot*10;
  const foe:Pt=screen?[run[0]+21-41*turn,run[1]+flank*(9+27*turn)]:
   [receive[0]+53-43*turn,receive[1]+flank*(11*turn-15)];
  pos[9]=t<pass?mix([506,195+flank*109],foe,u):foe;fixed.add(9);
  const touch:Pt=[receive[0]-11,receive[1]];
  if(t<impact){
   ball=t<pass?mix(start,touch,u):[run[0]-11+23*turn,run[1]-flank*(screen?11:20)*swing];
   height=t<pass?5*Math.sin(Math.PI*u):2*Math.abs(Math.sin(v*Math.PI*3));
  }
 }else if(m==='chest'){
  const feed:Pt=[294,195-flank*109],body:Pt=[511,aim[1]-14*flank],chest:Pt=[514,body[1]];
  const bounce:Pt=[540,aim[1]],a=sat(t/.44),b=sat((t-.44)/.18),c=sat((t-.62)/.10);
  pos[helper]=[feed[0]-10+48*t,feed[1]+flank*23*t];fixed.add(helper);
  pos[actor]=t<.44?mix([417,195+flank*65],body,a):mix(body,aim,ease((t-.44)/.28));
  if(t<impact){
   ball=t<.44?mix(feed,chest,a):t<.62?mix(chest,bounce,b):mix(bounce,from,c);
   height=t<.44?25*a+36*Math.sin(Math.PI*a):t<.62?25*(1-b*b):11*c+5*Math.sin(Math.PI*c);
  }else height+=11*(1-travel);
 }else if(m==='tip'){
  const u=sat(shot/.62),v=sat((shot-.62)/.38);
  const glove:Pt=[620,195+side*36];
  const reach=(e.contact??1)*25;
  dive=ease((t-.711)/.184);
  pos[gk]=[658-10*dive,195+side*35*dive];
  if(t>=impact){
   ball=shot<.62?mix(from,glove,u):mix(glove,[696,195+side*65],v);
   height=reach*u+9*Math.sin(Math.PI*u)+15*v+8*Math.sin(Math.PI*v);
  }
 }
 if(m==='heel'){
  const send:Pt=[331,195-flank*111],touch:Pt=[458,195+flank*5];
  const left=sat(t/.34),right=sat((t-.34)/.38);
  const third=[1,2,3,4,5,6].find(i=>i!==helper&&i!==actor)!;
  pos[third]=[send[0]-10+36*t,send[1]+flank*18*t];fixed.add(third);
  pos[helper]=mix([505,195-flank*59],[touch[0]+7,touch[1]],left);
  pos[helper][0]-=right*28;pos[helper][1]-=right*flank*23;fixed.add(helper);
  pos[actor]=mix([347,195+flank*99],aim,sat(t/impact));
  if(t<impact){
   ball=t<.34?mix(send,touch,left):mix(touch,from,right);
   ball[1]+=flank*13*Math.sin(Math.PI*right);
   height=3*Math.sin(Math.PI*(t<.34?left:right));
  }
 }else if(m==='scoop'){
  const send:Pt=[354,195-flank*100],first:Pt=[526,195+flank*23],catchAt:Pt=[624,195+flank*21];
  const u=sat(t/.46),v=sat((t-.46)/.29),z=sat((t-.75)/.25);
  pos[helper]=[send[0]-11+63*t,send[1]+flank*12*t];fixed.add(helper);
  pos[actor]=mix([421,195+flank*68],[661,195+flank*23],t);
  dive=ease((t-.48)/.27);
  pos[gk]=[662-14*dive,195+flank*21*dive];
  ball=t<.46?mix(send,first,u):mix(first,catchAt,v);
  ball[0]+=3*z; height=5*Math.sin(u*Math.PI)+4*Math.sin(v*Math.PI)+z*2;
 }
 // Keep a player in the foreground of a duel without stacking bodies.
 for(let sweep=0;sweep<5;sweep++){
  for(let i=0;i<pos.length;i++)for(let j=0;j<i;j++){
   const a=pos[i],b=pos[j],dx=a[0]-b[0],dy=(a[1]-b[1])*.76,r=Math.hypot(dx,dy);
   if(r>=36)continue;
   const n=(36-r)/Math.max(.001,r)/(fixed.has(i)||fixed.has(j)?1:2);
   if(!fixed.has(i)){a[0]+=dx*n;a[1]+=dy*n;}
   if(!fixed.has(j)){b[0]-=dx*n;b[1]-=dy*n;}
  }
  for(const [i,p] of pos.entries()){
   if(i%7===0&&!e.entry&&!(i===0&&(rush||counter||e.keeperUp))){
    const left=(i===0)!==mirror;
    p[0]=left?Math.max(33,Math.min(53,p[0])):Math.max(647,Math.min(667,p[0]));
    p[1]=Math.max(155,Math.min(235,p[1]));
   }else{
    p[0]=Math.max(30,Math.min(666,p[0]));p[1]=Math.max(21,Math.min(367,p[1]));
   }
  }
 }
 return {ball:local(ball),height,dive,evade,dodge,save,run,pos:pos.map(local),actor,helper,gk,mirror,cross,empty,style,side,interrupt};
}
