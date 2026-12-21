// Presentation-only cast. All coordinates are in the 1536 × 1024 playmat.
// No match/player imports, event dispatches, storage, or random state.
import {SCENIC_PATHS} from './scenic-scene.js';
export const CAST_CYCLE=360000; // common multiple of the four routine lengths
export const BIKE_TRAIL=SCENIC_PATHS[0].slice(0,21);
export const SKATE_TRAIL=[[1206,312],[1231,318],[1258,313],[1282,298],[1306,275],[1324,250],[1336,230]];
export const BENCH_TRAIL=[[817,184],[844,178],[868,169],[887,152]];
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const phase=(t,span)=>((t%span)+span)%span;
function track(points,t){
 const lengths=points.slice(1).map((p,i)=>Math.hypot(p[0]-points[i][0],p[1]-points[i][1]));
 const total=lengths.reduce((a,b)=>a+b,0);let left=clamp(t,0,1)*total;
 for(let i=0;i<lengths.length;i++){
  if(left<=lengths[i]||i===lengths.length-1){
   const a=points[i],b=points[i+1],f=clamp(left/lengths[i],0,1);
   return {x:lerp(a[0],b[0],f),y:lerp(a[1],b[1],f)};
  }left-=lengths[i];
 }
 return {x:points[0][0],y:points[0][1]};
}
function biker(time){
 const t=phase(time,24000),out=t<10000,rest=t>=10000&&t<12000,back=t>=12000&&t<22000;
 const progress=out?t/10000:rest?1:back?1-(t-12000)/10000:0;
 return {id:'cyclist',row:0,...track(BIKE_TRAIL,progress),direction:out||rest?1:-1,
  frame:out||back?Math.floor(t/115)%4:1,activity:out||back?'pedal':rest?'bridge-stop':'arcade-stop',hop:0};
}
function skater(time){
 const t=phase(time+1400,12000);
 // Slow at the top of the ramp, ride back down, and reset without teleporting.
 const up=t<4000,top=t>=4000&&t<5000,down=t>=5000&&t<9000;
 const progress=up?t/4000:top?1:down?1-(t-5000)/4000:0;
 const jump=up&&t>=3100&&t<4000;
 const hop=jump?Math.sin((t-3100)/900*Math.PI)*24:0;
 const frame=jump?3:up?(t<900?0:t>2500?2:1):top?2:down?1:2;
 return {id:'skateboarder',row:1,...track(SKATE_TRAIL,progress),direction:up||top?1:-1,frame,
  activity:jump?'ollie':up?(t<900?'push':'climb'):top?'ramp-pause':down?'coast':'rest',hop};
}
function ballPlayer(time){
 const t=phase(time+500,8000),x=1110,y=508;
 let frame=1,activity='ready',ball=null,hop=0;
 if(t<1000){frame=0;activity='wind-up'}
 else if(t<2600){
  frame=2;activity='bounce';
  const f=(t-1000)/1600;
  // Release and return to the outstretched hands, bouncing on the grass.
  const bounce=1-Math.abs(2*f-1);
  ball={x:x+34+Math.sin(f*Math.PI)*46,y:y-50+50*bounce};
 }else if(t<3600){frame=1;activity='catch'}
 else if(t<4800){frame=3;activity='cheer';hop=Math.sin((t-3600)/1200*Math.PI)*13;ball={x:x+54,y:y-5}}
 else if(t<6200){frame=0;activity='retrieve'}
 return {id:'ball-player',row:2,x,y,direction:1,frame,activity,hop,ball};
}
function visitor(time){
 const t=phase(time+3000,15000),walk=t<3000,home=t>=11000&&t<14000;
 const progress=walk?t/3000:home?1-(t-11000)/3000:t<11000?1:0;
 const sitting=t>=3000&&t<11000;
 const waving=t>=6000&&t<8500;
 return {id:'bench-visitor',row:3,...track(BENCH_TRAIL,progress),
  direction:home?-1:1,frame:sitting?(waving?2:1):0,
  activity:walk||home?'walk':waving?'wave':sitting?'bench-rest':'wait',
  hop:walk||home?Math.abs(Math.sin(t/125))*5:0};
}
export function makeCast(){return {elapsed:0}}
export function advanceCast(cast,dt){
 cast.elapsed=phase(cast.elapsed+(Number.isFinite(dt)?clamp(dt,0,60000):0),CAST_CYCLE);
 return cast;
}
export function castSnapshot(cast){
 return {elapsed:cast.elapsed,characters:[biker(cast.elapsed),skater(cast.elapsed),ballPlayer(cast.elapsed),visitor(cast.elapsed)]};
}
