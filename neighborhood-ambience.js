// Presentation-only controller for the illustrated scene and optional sound.
import {AMBIENCE_KEY,ambienceStore,normalizeAmbience,makeScene,advanceScene,scenicSnapshot,motionAllowed,charactersAllowed,soundAllowed} from './scenic-scene.js';
import {drawScene} from './scenic-render.js';
import {makeCast,advanceCast,castSnapshot} from './neighborhood-characters.js';
import {ATLAS_URL,atlasReady,drawCharacters} from './character-render.js';
import {CREW_ATLAS_URLS,drawCrew} from './crew-render.js';
import {crewSnapshot} from './neighborhood-crew.js';
import {createPlaygroundAudio} from './playground-audio.js';
const button=document.getElementById('ambienceBtn'),canvas=document.getElementById('neighborhoodScene');
const context=canvas?.getContext('2d');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const store=ambienceStore({getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)});
let prefs=store.read(),saved=true,scene=makeScene(Date.now()>>>0),last=0,frame=0,audioError=false,arming=false;
const audio=createPlaygroundAudio({seed:(Date.now()+129031)>>>0,onStateChange:()=>synchronize()});
let width=0,height=0;
const cast=makeCast();
const atlas=typeof Image==='function'?new Image():null;
const crewAtlases=typeof Image==='function'?Object.fromEntries(Object.keys(CREW_ATLAS_URLS).map(id=>[id,new Image()])):{};
const loadedCrew=()=>Object.keys(crewAtlases).filter(id=>atlasReady(crewAtlases[id]));
const anyCharacterArt=()=>atlasReady(atlas)||loadedCrew().length>0;
const pawnActive=()=>motionAllowed(prefs,reduced.matches,blocked());
const castActive=()=>charactersAllowed(prefs,reduced.matches,blocked())&&anyCharacterArt();
function render(){
 if(!context||!width||!height)return;
 context.clearRect(0,0,width,height);
 if(prefs.characters){drawCrew(context,cast,width,height,crewAtlases);drawCharacters(context,cast,width,height,atlas)}
 if(prefs.motion)drawScene(context,scene,width,height,false);
}
const blocked=()=>document.hidden||!document.getElementById('quitScreen').hidden||
 [...document.querySelectorAll('dialog')].some(d=>d.open)||document.body.classList.contains('reg-visible');
function resize(){
 if(!canvas||!context)return;
 const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(2,Math.max(1,devicePixelRatio||1));
 if(w!==width||h!==height||canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
  width=w;height=h;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
  context.setTransform(dpr,0,0,dpr,0,0);
  render();
 }
}
function paint(now){
 frame=0;
 const pawns=pawnActive(),characters=castActive();
 if(!context||(!pawns&&!characters)){last=0;return}
 if(!last)last=now;
 if(now-last>=32){
  const dt=Math.min(now-last,100);last=now;
  if(pawns){
   const oldRolls=scene.rolls,oldDraws=scene.draws;
   advanceScene(scene,dt);
   if(scene.rolls!==oldRolls)audio.cue('roll');
   if(scene.draws!==oldDraws)audio.cue('draw');
  }
  if(characters)advanceCast(cast,dt);
  render();
 }
 frame=requestAnimationFrame(paint);
}
function updateButton(){
 if(!button)return;
 const ready=prefs.sound&&audio.ready;
 button.setAttribute('aria-pressed',String(ready));
 button.classList.toggle('ambience-on',ready);
 button.querySelector('.ambience-icon').textContent=ready?'🔊':'🔇';
 const label=!audio.supported?'Sound not supported':arming?'Starting sound…':ready?(prefs.volume===0?'Sound at 0%':'Sound on'):prefs.sound?'Tap for sound':'Sound off';
 button.querySelector('.ambience-label').textContent=label;
 button.setAttribute('aria-label',label);
 button.disabled=!audio.supported||arming;
 button.title=audioError?'Sound unavailable — tap to retry':label+' · click to toggle playground ambience';
}
function synchronize(){
 const pause=blocked();
 const moving=!!context&&pawnActive(),charactersMoving=!!context&&castActive();
 if(canvas){
  canvas.dataset.running=String(moving);
  canvas.dataset.charactersRunning=String(charactersMoving);
  canvas.hidden=!(prefs.motion||(prefs.characters&&anyCharacterArt()))||reduced.matches||document.body.classList.contains('reg-visible');
 }
 if(moving||charactersMoving){
  resize();render();
  if(!frame){last=0;frame=requestAnimationFrame(paint)}
 }else{
  if(frame)cancelAnimationFrame(frame);
  frame=0;last=0;render();
 }
 audio.setPlaying(soundAllowed(prefs,audio.ready,pause),prefs.volume);
 updateButton();
}
async function enableSound(){
 if(arming)return false;
 arming=true;audioError=false;updateButton();
 const ok=await audio.unlock();
 arming=false;audioError=!ok;synchronize();return ok;
}
function setPreferences(patch,{gesture=false}={}){
 prefs=normalizeAmbience({...prefs,...patch});
 saved=store.write(prefs);
 if(!prefs.sound)audioError=false;
 synchronize();
 // Never try to circumvent browser autoplay or start on a passive reload.
 if(gesture&&prefs.sound&&!audio.ready)void enableSound();
 return {...prefs};
}
button?.addEventListener('click',()=>{
 if(prefs.sound&&!audio.ready)setPreferences({sound:true},{gesture:true});
 else setPreferences({sound:!prefs.sound},{gesture:true});
});
window.NaiveteAmbience={
 getPreferences:()=>({...prefs}),
 setPreferences,
 getStatus:()=>({saved,reducedMotion:reduced.matches,paused:blocked(),moving:canvas?.dataset.running==='true',soundPlaying:audio.playing,
  soundReady:audio.ready,soundSupported:audio.supported,scene:scenicSnapshot(scene),
  charactersMoving:canvas?.dataset.charactersRunning==='true',charactersReady:atlasReady(atlas),cast:castSnapshot(cast),
  crewReady:loadedCrew().length===Object.keys(CREW_ATLAS_URLS).length,crewAtlases:loadedCrew(),crew:crewSnapshot(cast)})
};
const observer=typeof ResizeObserver==='function'?new ResizeObserver(()=>{resize();synchronize()}):null;
if(canvas)observer?.observe(canvas.parentElement);
const lifecycle=new MutationObserver(synchronize);
for(const dialog of document.querySelectorAll('dialog'))lifecycle.observe(dialog,{attributes:true,attributeFilter:['open']});
lifecycle.observe(document.getElementById('quitScreen'),{attributes:true,attributeFilter:['hidden']});
lifecycle.observe(document.body,{attributes:true,attributeFilter:['class']});
document.addEventListener('visibilitychange',synchronize);
window.addEventListener('resize',()=>{resize();synchronize()});
window.addEventListener('storage',e=>{if(e.key===AMBIENCE_KEY){prefs=store.read();synchronize()}});
window.addEventListener('naivete:pause',synchronize);
reduced.addEventListener?.('change',synchronize);
window.addEventListener('pagehide',()=>{if(frame){cancelAnimationFrame(frame);frame=0}last=0;audio.setPlaying(false,prefs.volume)});
window.addEventListener('pageshow',synchronize);
if(atlas){
 atlas.addEventListener('load',synchronize);
 atlas.addEventListener('error',synchronize);
 atlas.src=ATLAS_URL;
}
for(const [id,image] of Object.entries(crewAtlases)){
 image.addEventListener('load',synchronize);
 image.addEventListener('error',synchronize);
 image.src=CREW_ATLAS_URLS[id];
}
resize();synchronize();
