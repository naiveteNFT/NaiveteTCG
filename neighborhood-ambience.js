import {makeClimateClock,advanceClimate,climateSnapshot,climateAllowed} from './climate.js';
import {drawClimate,drawSeasonalActivities} from './climate-render.js';
// Presentation-only controller for the illustrated scene and optional sound.
import {AMBIENCE_KEY,ambienceStore,normalizeAmbience,makeScene,advanceScene,scenicSnapshot,motionAllowed,charactersAllowed,soundAllowed} from './scenic-scene.js';
import {drawScene} from './scenic-render.js';
import {makeCast,advanceCast,castSnapshot} from './neighborhood-characters.js';
import {ATLAS_URL,atlasReady,drawCharacters} from './character-render.js';
import {CREW_ATLAS_URLS,drawCrew} from './crew-render.js';
import {crewSnapshot} from './neighborhood-crew.js';
import {makeDayClock,advanceDayClock,dayNightSnapshot,dayCycleAllowed} from './day-night.js';
import {eveningSnapshot} from './evening-activities.js';
import {drawDayLighting,drawEveningCharacters} from './day-night-render.js';
import {createPlaygroundAudio} from './playground-audio.js';
const button=document.getElementById('ambienceBtn'),canvas=document.getElementById('neighborhoodScene');
const context=canvas?.getContext('2d');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const store=ambienceStore({getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)});
let prefs=store.read(),saved=true,scene=makeScene(Date.now()>>>0),last=0,frame=0,audioError=false,arming=false;
const audio=createPlaygroundAudio({seed:(Date.now()+129031)>>>0,onStateChange:()=>synchronize()});
let width=0,height=0,pageHidden=false;
const cast=makeCast(),dayClock=makeDayClock(),climateClock=makeClimateClock();
const climate=()=>climateSnapshot(climateClock,prefs.climateMode,reduced.matches);
const climateActive=()=>climateAllowed(prefs,reduced.matches,blocked());
const time=()=>dayNightSnapshot(dayClock,prefs.timeMode,reduced.matches);
const atlas=typeof Image==='function'?new Image():null;
const crewAtlases=typeof Image==='function'?Object.fromEntries(Object.keys(CREW_ATLAS_URLS).map(id=>[id,new Image()])):{};
const loadedCrew=()=>Object.keys(crewAtlases).filter(id=>atlasReady(crewAtlases[id]));
const anyCharacterArt=()=>atlasReady(atlas)||loadedCrew().length>0;
const pawnActive=()=>motionAllowed(prefs,reduced.matches,blocked());
const cycleActive=()=>dayCycleAllowed(prefs,reduced.matches,blocked());
const castActive=()=>charactersAllowed(prefs,reduced.matches,blocked())&&anyCharacterArt();
function render(){
 if(!context||!width||!height)return;
 const current=time(),weather=climate();
 context.clearRect(0,0,width,height);
 if(prefs.characters&&!reduced.matches){
  const custom=weather.activity!=='normal'&&atlasReady(crewAtlases.main)&&(weather.activity==='shelter'||weather.elapsed%24000<12000);
  drawCrew(context,cast,width,height,crewAtlases,custom?0:current.dayOpacity);
  drawCharacters(context,cast,width,height,atlas,custom?0:current.dayOpacity);
  if(custom)drawSeasonalActivities(context,weather,width,height,crewAtlases,weather.activity==='shelter'?Math.max(current.dayOpacity,current.nightOpacity*.8):current.dayOpacity);
  if(weather.activity!=='shelter'||!custom)drawEveningCharacters(context,cast,width,height,atlas,crewAtlases,current.nightOpacity);
 }
 if(prefs.motion&&!reduced.matches)drawScene(context,scene,width,height,false);
 // Light affects scenery only, never actual cards, highlights or controls.
 drawClimate(context,weather,width,height);
 drawDayLighting(context,current,width,height,prefs.timeMode==='cycle'?dayClock.elapsed:cast.elapsed,!reduced.matches,prefs.characters&&!reduced.matches?eveningSnapshot(cast):null);
}
const blocked=()=>pageHidden||document.hidden||!document.getElementById('quitScreen').hidden||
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
 const pawns=pawnActive(),characters=castActive(),cycle=cycleActive(),climateCycle=climateActive();
 if(!context||(!pawns&&!characters&&!cycle&&!climateCycle)){last=0;return}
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
  if(cycle)advanceDayClock(dayClock,dt);
  if(climateCycle)advanceClimate(climateClock,dt);
  const environment=time();
  if(canvas)canvas.dataset.timePhase=environment.phase;
  audio.setSoundscape(environment.phase);audio.setWeather(climate().weather);
  updateClimateLabel();
  render();
 }
 frame=requestAnimationFrame(paint);
}
function updateClimateLabel(){
 const env=climate(),label=document.getElementById('climateLabel');
 if(canvas){canvas.dataset.season=env.season;canvas.dataset.weather=env.weather}
 if(label){const name=env.season==='off'?'':env.season[0].toUpperCase()+env.season.slice(1)+' · '+env.weather;if(label.textContent!==name)label.textContent=name;label.hidden=!name}
}
function updateButton(){
 if(!button)return;
 const ready=(prefs.sound||prefs.music)&&audio.ready;
 button.setAttribute('aria-pressed',String(ready));
 button.classList.toggle('ambience-on',ready);
 button.querySelector('.ambience-icon').textContent=ready?'🔊':'🔇';
 const label=!audio.supported?'Sound not supported':arming?'Starting sound…':ready?(prefs.sound&&prefs.volume===0&&!prefs.music?'Sound at 0%':'Sound on'):(prefs.sound||prefs.music)?'Tap for sound':'Sound off';
 button.querySelector('.ambience-label').textContent=label;
 button.setAttribute('aria-label',label);
 button.disabled=!audio.supported||arming;
 button.title=audioError?'Sound unavailable — tap to retry':label+' · click to toggle playground ambience';
}
function synchronize(){
 const pause=blocked();
 const moving=!!context&&pawnActive(),charactersMoving=!!context&&castActive(),cycling=!!context&&cycleActive(),climateCycling=!!context&&climateActive(),current=time();
 if(canvas){
  canvas.dataset.running=String(moving);
  canvas.dataset.charactersRunning=String(charactersMoving);
  canvas.dataset.timePhase=current.phase;
  canvas.dataset.cycling=String(cycling);
  // Fixed night is static even with reduced motion; auto resolves to day.
  const lighting=current.shade>0||current.lights>0||cycling;
  canvas.hidden=document.body.classList.contains('reg-visible')||!((!reduced.matches&&(prefs.motion||(prefs.characters&&anyCharacterArt())))||lighting||climate().season!=='off');
 }
 if(moving||charactersMoving||cycling||climateCycling){
  resize();render();
  if(!frame){last=0;frame=requestAnimationFrame(paint)}
 }else{
  if(frame)cancelAnimationFrame(frame);
  frame=0;last=0;
  if(canvas&&!canvas.hidden)resize();
  render();
 }
 audio.setSoundscape(current.phase);audio.setWeather(climate().weather);
 updateClimateLabel();
 audio.setPlaying(soundAllowed(prefs,audio.ready,pause),prefs.volume);
 audio.setMusic(prefs.music&&audio.ready&&!pause,prefs.musicVolume);
 updateButton();
}
async function enableSound(){
 if(arming)return false;
 arming=true;audioError=false;updateButton();
 const ok=await audio.unlock();
 arming=false;audioError=!ok;synchronize();return ok;
}
function setPreferences(patch,{gesture=false}={}){
 const priorClimate=prefs.climateMode;
 prefs=normalizeAmbience({...prefs,...patch});
 if(priorClimate!==prefs.climateMode)climateClock.elapsed=0;
 saved=store.write(prefs);
 if(!prefs.sound)audioError=false;
 synchronize();
 // Never try to circumvent browser autoplay or start on a passive reload.
 if(gesture&&(prefs.sound||prefs.music)&&!audio.ready)void enableSound();
 return {...prefs};
}
button?.addEventListener('click',()=>{
 if((prefs.sound||prefs.music)&&!audio.ready)void enableSound();
 else if(prefs.sound||prefs.music)setPreferences({sound:false,music:false});
 else setPreferences({sound:true},{gesture:true});
});
window.NaiveteAmbience={
 getPreferences:()=>({...prefs}),
 setPreferences,
 getStatus:()=>({saved,reducedMotion:reduced.matches,paused:blocked(),moving:canvas?.dataset.running==='true',soundPlaying:audio.playing,
  soundReady:audio.ready,soundSupported:audio.supported,scene:scenicSnapshot(scene),
  charactersMoving:canvas?.dataset.charactersRunning==='true',charactersReady:atlasReady(atlas),cast:castSnapshot(cast),
  crewReady:loadedCrew().length===Object.keys(CREW_ATLAS_URLS).length,crewAtlases:loadedCrew(),crew:crewSnapshot(cast),
  dayNight:time(),dayClockElapsed:dayClock.elapsed,cycling:canvas?.dataset.cycling==='true',evening:eveningSnapshot(cast),soundscape:audio.soundscape,climate:climate(),climateElapsed:climateClock.elapsed,musicPlaying:audio.musicPlaying})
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
window.addEventListener('pagehide',()=>{pageHidden=true;synchronize()});
window.addEventListener('pageshow',()=>{pageHidden=false;synchronize()});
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
