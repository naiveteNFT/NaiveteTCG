// Expanded neighborhood routines. All times and positions are presentation-only.
// The clock is the original scenic cast clock, not any match/XP clock.
import {castSnapshot} from './neighborhood-characters.js';
export const CREW_CYCLE=60000;
export const CREW_ROSTER=Object.freeze([
 'milo','brick','june','glasses-mascot','cyan-visor','chalk-artist','headband-mascot','pink-visor','halo-mascot',
 'dance-friends','rope-friends','race-friends'
]);
export const CREW_ATLASES=Object.freeze(['main','mascots','friends']);
const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n));
const lerp=(a,b,t)=>a+(b-a)*t;
const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
const bob=t=>Math.abs(Math.sin(t/125))*4;
const person=(id,atlas,row,x,y,frame,activity,direction=1,hop=0,group=false)=>({id,atlas,row,x,y,frame,activity,direction,hop,group});
const prop=(kind,requires,data)=>({kind,requires,...data});
function backyardRace(t){
 // Two rivals converge at the same rendezvous, high-five, cheer, then run back.
 const arriving=t>=1800&&t<5800,meeting=t>=5800&&t<7600,cheering=t>=7600&&t<9800,returning=t>=9800&&t<13700;
 const travel=t<1800?0:arriving?smooth((t-1800)/4000):t<9800?1:returning?1-smooth((t-9800)/3900):0;
 const frame=arriving||returning?1:meeting?2:cheering?3:0;
 const action=arriving?'racing':meeting?'high-five':cheering?'celebrate':returning?'returning':'ready';
 const hop=arriving||returning?bob(t):cheering?Math.abs(Math.sin((t-7600)/260))*10:0;
 const actors=[
  person('milo','main',0,lerp(310,382,travel),410,frame,action,returning?-1:1,hop),
  person('brick','main',1,lerp(520,442,travel),410,frame,action,returning?1:-1,hop),
  person('dance-friends','friends',1,410,310,meeting?2:cheering?3:t>1800&&t<5800?1:0,meeting?'clap':cheering?'cheer':arriving?'dance':'watch',1,0,true)
 ];
 const props=meeting&&t>=6200&&t<7040?[prop('high-five',['main'],{x:412,y:352,pulse:Math.sin((t-6200)/840*Math.PI)})]:[];
 return {stage:'backyard-race',actors,props};
}
function photoSession(t){
 // June's map points the photographer toward the friends, who pose for a picture.
 const reading=t<4200,posing=t>=4200&&t<8000,photo=t>=8000&&t<9800,waving=t>=9800&&t<13200;
 const approach=smooth((t-1200)/2400)*(1-smooth((t-12400)/2000));
 const actors=[
  person('june','main',2,lerp(510,470,approach),683,reading?1:posing||photo?2:waving?3:0,reading?'read-map':posing||photo?'direct-photo':waving?'wave':'fold-map',-1),
  person('glasses-mascot','main',3,lerp(443,417,approach),685,reading?0:posing?1:photo?2:waving?3:0,reading?'ready-camera':posing?'aim-camera':photo?'take-photo':waving?'thank-friends':'rest',-1),
  person('rope-friends','friends',2,302,648,reading?1:posing?0:photo?2:waving?3:0,reading?'jump-rope':posing?'pose':photo?'laugh':waving?'wave':'rest',1,reading?bob(t)*.6:0,true)
 ];
 const props=photo&&t>=8420&&t<8940?[prop('camera-glint',['main','friends'],{x:380,y:623,pulse:Math.sin((t-8420)/520*Math.PI)})]:[];
 return {stage:'photo-session',actors,props};
}
function toyRace(t){
 const racing=t>=1600&&t<7900,finish=t>=7900&&t<10400,returning=t>=10400&&t<13900;
 const progress=t<1600?0:racing?(t-1600)/6300:t<10400?1:returning?1-(t-10400)/3500:0;
 const frame=racing?1:finish?3:returning?2:0;
 const action=racing?'steer-car':finish?'celebrate-race':returning?'check-car':'ready-car';
 const actors=[
  person('cyan-visor','mascots',0,355,746,frame,action,1,finish?bob(t):0),
  person('pink-visor','mascots',3,457,746,frame,action,1,finish?bob(t+70):0),
  person('race-friends','friends',3,525,849,racing?2:finish?3:returning?2:0,racing?'watch-race':finish?'cheer-race':returning?'clap':'watch',-1,0,true)
 ];
 const drive=(progress,offset)=>clamp(progress+Math.sin(progress*Math.PI)*offset);
 const props=[
  prop('toy-car',['mascots'],{x:lerp(335,578,drive(progress,.09)),y:774,color:'#31d7da',direction:returning?-1:1}),
  prop('toy-car',['mascots'],{x:lerp(335,578,drive(progress,-.07)),y:805,color:'#ed66b6',direction:returning?-1:1}),
  prop('finish-marker',['mascots'],{x:590,y:790})
 ];
 return {stage:'toy-car-race',actors,props};
}
function parkPlay(t,cast){
 const lift=smooth((t-1600)/3500)*(1-smooth((t-11200)/3000)),fly=t>=1600&&t<14200;
 const greeting=t>=8600&&t<10900;
 const ball=castSnapshot(cast).characters.find(p=>p.id==='ball-player');
 // The headband friend faces the original ball player. React to their live
 // shared phase and move toward the ball when it bounces near them.
 const bounce=ball.activity==='bounce',cheer=ball.activity==='cheer';
 const reach=bounce?clamp((ball.ball?.x-1144)/46):0;
 const actors=[
  person('chalk-artist','mascots',1,249,578,t<3000?0:t<7900?1:greeting?3:2,t<3000?'ready-chalk':t<7900?'draw-chalk':greeting?'wave-to-kite':'admire-art',greeting?1:-1),
  person('halo-mascot','friends',0,395,592,greeting?3:fly?(lift>.7?0:1):0,greeting?'wave-to-artist':fly?'fly-kite':'hold-spool',1),
  person('headband-mascot','mascots',2,1198-reach*12,510,bounce?2:cheer?3:0,bounce?'reach-for-ball':cheer?'cheer-with-friend':'watch-ball',-1,cheer?ball.hop*.8:0)
 ];
 const props=[
  prop('chalk-art',['mascots'],{x:208,y:578,progress:clamp((t-3000)/4900)}),
  prop('kite',['friends'],{x:427+Math.sin(t/780)*14*lift,y:541-lift*(114+Math.sin(t/1100)*12),anchorX:411,anchorY:543,lift})
 ];
 return {stage:'park-play',actors,props};
}
export function crewSnapshot(cast){
 const elapsed=Number.isFinite(cast.elapsed)?((cast.elapsed%CREW_CYCLE)+CREW_CYCLE)%CREW_CYCLE:0;
 const slot=Math.floor(elapsed/15000),t=elapsed-slot*15000;
 const scene=[backyardRace,photoSession,toyRace,parkPlay][slot](t,cast);
 // Soft hand-offs: no sudden pop/scenery warp. At any time only one new
 // activity group is visible to protect the central playfield from clutter.
 const alpha=Math.min(1,t/750,(15000-t)/750);
 return {elapsed,stage:scene.stage,actors:scene.actors.map(a=>({...a,alpha})),props:scene.props.map(p=>({...p,alpha})),roster:[...CREW_ROSTER]};
}
