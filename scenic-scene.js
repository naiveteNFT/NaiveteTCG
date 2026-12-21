import {normalizeClimate} from './climate.js';
import {normalizeTimeMode} from './day-night.js';
// Cosmetic, independent miniature tabletop simulation. No imports from the
// game engine, no card/deck/XP operations, and no shared random generator.
export const ART_WIDTH=1536,ART_HEIGHT=1024;
export const SCENIC_PATHS=Object.freeze([
 // Track centers traced from the bundled art. The runs reverse at their ends
 // rather than teleport across landmarks or turn the illustration into rules.
 [[435,107],[466,126],[496,158],[535,181],[580,188],[627,181],[672,168],[718,150],[758,136],[800,139],[845,154],[886,170],[929,169],[974,152],[1017,138],[1055,141],[1090,137],[1128,108],[1170,105],[1211,125],[1244,157],[1282,174],[1326,172],[1370,177],[1406,199],[1420,239],[1422,279],[1455,307],[1490,330],[1510,358]],
 [[435,264],[397,278],[350,280],[309,282],[267,295],[233,321],[226,350],[236,384],[249,414],[241,440],[205,457],[169,482],[157,507],[173,535],[177,561],[155,586],[131,610],[135,638],[177,650],[223,667],[251,692],[259,726],[265,752],[298,779],[336,803],[356,830],[389,853],[431,864],[471,865],[511,873],[535,898],[549,932],[558,961],[596,983],[641,992],[688,991],[734,980],[771,958],[792,927],[800,895],[834,875],[874,866],[916,874],[955,895],[989,889],[1030,878],[1070,872],[1112,858],[1145,833],[1163,799],[1175,767],[1200,735],[1233,714],[1273,689],[1305,660],[1275,640],[1230,627],[1193,614],[1165,592],[1161,560],[1180,523]]
].map(path=>Object.freeze(path.map(p=>Object.freeze(p)))));
export const PAWN_COLORS=['#16cce1','#f15bb3','#8b6ae8'];
const STEP_MS=340;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export function makeRng(seed=1){
 let x=(Number(seed)>>>0)||1;
 return ()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296};
}
export function makeScene(seed=1){
 return {rng:makeRng(seed),phase:'idle',elapsed:0,active:0,roll:1,route:[],direction:1,rolls:0,draws:0,
  tokens:[{path:0,node:3,direction:1},{path:1,node:9,direction:1},{path:1,node:44,direction:-1}]};
}
export function planWalk(pathLength,node,direction,count){
 const nodes=[node];let d=direction===-1?-1:1;
 for(let i=0;i<count;i++){
  if(node+d<0||node+d>=pathLength)d=-d;
  node+=d;nodes.push(node);
 }
 return {nodes,direction:d};
}
export function phaseLength(s){
 return s.phase==='roll'?780:s.phase==='walk'?s.roll*STEP_MS:s.phase==='draw'?1200:1100;
}
function transition(s){
 const token=s.tokens[s.active];
 if(s.phase==='idle'){
  s.roll=1+Math.floor(s.rng()*6);
  const planned=planWalk(SCENIC_PATHS[token.path].length,token.node,token.direction,s.roll);
  s.route=planned.nodes;s.direction=planned.direction;
  s.phase='roll';s.rolls++;
 }else if(s.phase==='roll')s.phase='walk';
 else if(s.phase==='walk'){
  token.node=s.route.at(-1);token.direction=s.direction;s.phase='draw';s.draws++;
 }else{
  s.phase='idle';s.active=(s.active+1)%s.tokens.length;s.route=[];
 }
 s.elapsed=0;
}
// Only the supplied scenic state is mutated. The caller caps frame dt;
// deterministic tests can advance complete turns without a browser.
export function advanceScene(s,milliseconds){
 let dt=Number.isFinite(milliseconds)?clamp(milliseconds,0,60000):0;
 while(dt>0){
  const span=phaseLength(s)-s.elapsed;
  if(dt<span){s.elapsed+=dt;break}
  dt-=span;transition(s);
 }
 return s;
}
export function sceneTokenPosition(s,index){
 const token=s.tokens[index],path=SCENIC_PATHS[token.path];
 if(s.phase!=='walk'||index!==s.active)return {x:path[token.node][0],y:path[token.node][1],hop:0};
 const step=Math.min(s.roll-1,Math.floor(s.elapsed/STEP_MS)),t=clamp((s.elapsed-step*STEP_MS)/STEP_MS,0,1);
 const a=path[s.route[step]],b=path[s.route[step+1]],ease=t*t*(3-2*t);
 return {x:a[0]+(b[0]-a[0])*ease,y:a[1]+(b[1]-a[1])*ease,hop:Math.sin(t*Math.PI)};
}
export function scenicSnapshot(s){
 return {phase:s.phase,active:s.active,elapsed:s.elapsed,roll:s.roll,rolls:s.rolls,draws:s.draws,tokens:s.tokens.map(t=>({...t})),
  positions:s.tokens.map((_,i)=>sceneTokenPosition(s,i))};
}
export const AMBIENCE_KEY='naivete:neighborhood-ambience:v1';
export const DEFAULT_AMBIENCE=Object.freeze({motion:true,characters:true,sound:false,volume:35,timeMode:'cycle',climateMode:'cycle',music:false,musicVolume:25});
export function normalizeAmbience(value){
 const v=value&&typeof value==='object'?value:{};
 return {motion:typeof v.motion==='boolean'?v.motion:DEFAULT_AMBIENCE.motion,characters:typeof v.characters==='boolean'?v.characters:DEFAULT_AMBIENCE.characters,sound:v.sound===true,timeMode:normalizeTimeMode(v.timeMode),
  climateMode:normalizeClimate(v.climateMode),music:v.music===true,musicVolume:typeof v.musicVolume==='number'&&Number.isFinite(v.musicVolume)?clamp(Math.round(v.musicVolume),0,100):25,
  volume:typeof v.volume==='number'&&Number.isFinite(v.volume)?clamp(Math.round(v.volume),0,100):DEFAULT_AMBIENCE.volume};
}
export function ambienceStore(storage){
 return {
  read(){try{return normalizeAmbience(JSON.parse(storage.getItem(AMBIENCE_KEY)))}catch{return {...DEFAULT_AMBIENCE}}},
  write(value){const prefs=normalizeAmbience(value);try{storage.setItem(AMBIENCE_KEY,JSON.stringify(prefs));return true}catch{return false}}
 };
}
export function motionAllowed(prefs,reduced,paused){return prefs.motion&&!reduced&&!paused}
export function soundAllowed(prefs,ready,paused){return prefs.sound&&ready&&!paused&&prefs.volume>0}

export function charactersAllowed(prefs,reduced,paused){return prefs.characters&&!reduced&&!paused}
