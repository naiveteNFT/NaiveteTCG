// A quiet alternative to the daytime cast. These use the supplied atlases
// and the decorative cast clock, never the actual gameplay clock.
export const EVENING_CYCLE=60000;
const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n));
const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
const lerp=(a,b,t)=>a+(b-a)*t;
const actor=(id,atlas,row,x,y,frame,activity,direction=1,hop=0,group=false)=>({id,atlas,row,x,y,frame,activity,direction,hop,group});
export function eveningSnapshot(cast){
 const t=((cast.elapsed%EVENING_CYCLE)+EVENING_CYCLE)%EVENING_CYCLE,slot=Math.floor(t/20000),p=t-slot*20000;
 const alpha=Math.min(1,p/1000,(20000-p)/1000);
 let actors,props=[],stage;
 if(slot===0){
  stage='arcade-meetup';
  const approach=ease((p-1600)/4000)*(1-ease((p-15000)/4000)),walk=(p>=1600&&p<5600)||(p>=15000&&p<19000),greet=p>=6500&&p<10500;
  const frame=walk?1:greet?2:0,activity=walk?'stroll':greet?'greet-friend':'chat';
  const bob=walk?Math.abs(Math.sin(p/260))*3:0;
  actors=[
   actor('milo','main',0,lerp(270,336,approach),304,frame,activity,p>=15000?-1:1,bob),
   actor('brick','main',1,lerp(478,395,approach),304,frame,activity,p>=15000?1:-1,bob),
   actor('dance-friends','friends',1,311,374,greet?2:0,greet?'quiet-clap':'chat',1,0,true)
  ];
  if(greet)props.push({kind:'lantern',x:365,y:271,glow:.8});
 }else if(slot===1){
  stage='bridge-photography';
  const approach=ease((p-1300)/5200)*(1-ease((p-14000)/5000)),shoot=p>=8000&&p<11800,watch=p>=6500&&p<14000;
  actors=[
   actor('june','main',2,lerp(965,1090,approach),lerp(164,154,approach),watch?2:1,watch?'point-at-lights':'consult-map',p>=14000?-1:1),
   actor('glasses-mascot','main',3,lerp(1018,1160,approach),lerp(179,158,approach),shoot?2:watch?1:0,shoot?'night-photo':watch?'aim-camera':'stroll',p>=14000?-1:1)
  ];
  props.push({kind:'lantern',x:1125,y:126,glow:.9});
 }else{
  stage='garden-fireflies';
  const wave=p>=9000&&p<13000,admire=p>=4000&&p<15500;
  actors=[
   actor('chalk-artist','mascots',1,274,741,wave?3:2,wave?'wave-to-friend':'watch-fireflies',1),
   actor('halo-mascot','friends',0,373,756,wave?3:admire?1:0,wave?'wave-to-friend':'watch-fireflies',-1),
   actor('bench-visitor','base',3,329,916,wave?2:1,wave?'wave-from-bench':'bench-rest',1)
  ];
  props.push({kind:'lantern',x:343,y:774,glow:.65});
 }
 return {stage,elapsed:t,actors:actors.map(a=>({...a,alpha})),props:props.map(p=>({...p,alpha}))};
}
