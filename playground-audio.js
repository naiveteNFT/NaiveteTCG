// Original, local Web Audio sound design. No samples, microphone, speech,
// recording, network, or dependencies. Quiet stylized playground ambience.
import {makeRng} from './scenic-scene.js';
const LIMIT=.27;
export const SOUNDSCAPES=Object.freeze(['morning','day','sunset','night']);
export function createPlaygroundAudio({Context=globalThis.AudioContext||globalThis.webkitAudioContext,
 schedule=(fn,ms)=>setTimeout(fn,ms),cancel=id=>clearTimeout(id),seed=Date.now(),onStateChange=()=>{}}={}){
 const rand=makeRng(seed);
 let ctx=null,master=null,buffer=null,timer=null,playing=false,disposed=false,unlocking=null,soundscape='day',lastMotif=null,weather='clear',musicMaster=null,musicTimer=null,musicPlaying=false,musicStep=0;
 const musicSources=new Set();
 const sources=new Set();
 const active=()=>!!ctx&&ctx.state==='running'&&!disposed;
 function setGain(volume){
  if(!master||!ctx)return;
  const g=master.gain,t=ctx.currentTime;
  g.cancelScheduledValues(t);g.setTargetAtTime(playing?LIMIT*volume/100:0,t,.035);
 }
 function remember(source,nodes,stopAt,group=sources){
  const record={source,nodes};group.add(record);
  source.onended=()=>{group.delete(record);for(const node of nodes)try{node.disconnect()}catch{}};
  source.stop(stopAt);
 }
 function shape(g,t,d,amp){
  g.setValueAtTime(.0001,t);g.linearRampToValueAtTime(Math.max(.0002,amp),t+Math.min(.025,d*.25));
  g.exponentialRampToValueAtTime(.0001,t+d);
 }
 function tone(t,d,f0,f1,amp,type='sine',formant=0,music=false){
  if(!ctx||!(music?musicPlaying:playing))return;
  const o=ctx.createOscillator(),g=ctx.createGain(),nodes=[o,g];
  o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);
  shape(g.gain,t,d,amp);
  if(formant){const f=ctx.createBiquadFilter();f.type='bandpass';f.frequency.value=formant;f.Q.value=2.2;o.connect(f);f.connect(g);nodes.push(f)}
  else o.connect(g);
  g.connect(music?musicMaster:master);o.start(t);remember(o,nodes,t+d+.015,music?musicSources:sources);
 }
 function noise(t,d,amp,freq=1800,q=.7,type='bandpass'){
  if(!ctx||!playing)return;
  if(!buffer){
   buffer=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
   const data=buffer.getChannelData(0);
   for(let i=0;i<data.length;i++)data[i]=rand()*2-1;
  }
  const src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();
  src.buffer=buffer;f.type=type;f.frequency.value=freq;f.Q.value=q;
  shape(g.gain,t,d,amp);src.connect(f);f.connect(g);g.connect(master);
  src.start(t,rand()*Math.max(0,Math.min(.45,1-d-.015)));remember(src,[src,f,g],t+d+.015);
 }
 function giggle(t){
  // Cartoon, speech-free distant laughter: irregular little vowel-ish
  // pulses from formant filtered oscillators and a breath texture.
  const notes=3+Math.floor(rand()*3),pitch=255+rand()*140;
  for(let j=0;j<notes;j++){
   const a=t+j*(.12+rand()*.045),f=pitch*(1+.13*Math.sin(j*1.8));
   tone(a,.12,f*1.18,f*.86,.055,'triangle',760);
   tone(a+.008,.105,f*1.1,f*.92,.024,'sawtooth',1850);
   noise(a,.09,.035,1100,1.2);
  }
 }
 function birds(t){
  for(let j=0;j<2+Math.floor(rand()*2);j++){
   const a=t+j*.15,f=1150+rand()*750;
   tone(a,.105,f,f*1.3,.035,'sine');tone(a+.085,.075,f*1.3,f*.82,.02,'sine');
  }
 }
 function ball(t){
  for(let j=0;j<3;j++){
   const a=t+j*.24; tone(a,.14,132-j*13,47,.085/(j+1),'sine');
   noise(a,.075,.04/(j+1),560,.8,'lowpass');
  }
 }
 function steps(t){
  for(let j=0;j<4;j++)noise(t+j*.17,.09,.04,530+rand()*400,.7,'lowpass');
 }
 function chime(t){tone(t,.15,620,585,.027,'sine');tone(t+.16,.23,805,730,.024,'sine')}
 function dice(t){for(let j=0;j<5;j++)noise(t+j*.078,.043,.045,720+rand()*1050,1.7)}
 function paper(t){noise(t,.16,.046,2500,.8);noise(t+.17,.095,.025,1700,.8)}
 // Gentle natural textures, still entirely synthesized and local.
 function wind(t){
  noise(t,.70,.033,420,.45,'lowpass');
  noise(t+.22,.55,.017,1100,.65);
 }
 function water(t){
  noise(t,.60,.024,720,.65);
  tone(t+.18,.12,410,265,.017,'sine');
  tone(t+.42,.19,310,190,.014,'sine');
 }
 function crickets(t){
  const pitch=2180+rand()*340;
  for(let j=0;j<3;j++){
   const a=t+j*.20;
   for(let k=0;k<2;k++)tone(a+k*.055,.04,pitch,pitch*1.015,.019,'sine');
  }
 }
 function nightChime(t){tone(t,.30,470,448,.015);tone(t+.28,.38,620,586,.012)}
 const motifTable={
  morning:[birds,birds,birds,steps,chime,wind],
  day:[giggle,birds,ball,steps,giggle,chime],
  sunset:[birds,steps,wind,chime,water,wind],
  night:[crickets,crickets,water,wind,nightChime,crickets]
 };
 function setSoundscape(value){
  soundscape=SOUNDSCAPES.includes(value)?value:'day';
  // Existing short motifs are allowed to decay; next scheduled motif
  // follows the new environment. Never start, unlock or add a timer here.
 }
 function rain(t){noise(t,.75,.043,2100,.52);noise(t+.23,.65,.028,3100,.7);for(let i=0;i<4;i++)noise(t+i*.18,.06,.025,1800+rand()*700,.8)}
 function snow(t){noise(t,.65,.014,380,.5,'lowpass');tone(t+.38,.34,520,495,.009)}
 function leafRustle(t){for(let i=0;i<4;i++)noise(t+i*.14,.19,.024,1000+rand()*800,.5)}
 function setWeather(value){weather=['rain','snow','leaves','breeze','blossoms','sunshine','clear'].includes(value)?value:'clear'}
 // Original eight-bar melody, not sampled or based on an existing song.
 // Sparse plucked bells + softly alternating bass; slower at night.
 const melody=[[72,76,79,76],[74,77,81,77],[76,79,84,79],[74,77,79,0],
 [72,76,81,76],[71,74,79,74],[69,72,76,74],[72,0,72,0]];
 const roots=[48,50,48,55,45,47,53,48],hz=n=>440*2**((n-69)/12);
 function musicTick(){
  musicTimer=null;if(!musicPlaying||!active())return;
  const beat=soundscape==='night'?.64:.43,bar=musicStep++%melody.length,t=ctx.currentTime+.055;
  melody[bar].forEach((n,i)=>{if(n)tone(t+i*beat,.28,hz(n),hz(n),.10,'sine',0,true)});
  for(let i=0;i<2;i++)tone(t+i*beat*2,.48,hz(roots[bar]+i*7),hz(roots[bar]+i*7),.055,'triangle',0,true);
  musicTimer=schedule(musicTick,beat*4000);
 }
 function stopMusic(){
  if(musicTimer!==null){cancel(musicTimer);musicTimer=null}
  musicPlaying=false;
  if(musicMaster&&ctx){musicMaster.gain.cancelScheduledValues(ctx.currentTime);musicMaster.gain.setTargetAtTime(0,ctx.currentTime,.035)}
  for(const r of [...musicSources]){musicSources.delete(r);r.source.onended=null;try{r.source.stop()}catch{}for(const n of r.nodes)try{n.disconnect()}catch{}}
 }
 function setMusic(shouldPlay,volume){
  if(!shouldPlay||!active()||!(volume>0)){if(musicPlaying||musicTimer!==null)stopMusic();return}
  const g=musicMaster.gain,t=ctx.currentTime;g.cancelScheduledValues(t);g.setTargetAtTime(.18*Math.min(100,volume)/100,t,.035);
  if(!musicPlaying){musicPlaying=true;musicTick()}
 }
 function tick(){
  timer=null;
  if(!playing||!active())return;
  const motifs=weather==='rain'?[rain,rain,rain,wind,chime]:weather==='snow'?[snow,snow,wind,nightChime]:weather==='leaves'||weather==='breeze'?[leafRustle,wind,...motifTable[soundscape]]:motifTable[soundscape],f=motifs[Math.floor(rand()*motifs.length)];
  lastMotif=f.name;f(ctx.currentTime+.04);
  const wait=soundscape==='night'?2300+Math.floor(rand()*2500):soundscape==='sunset'?1700+Math.floor(rand()*2200):1100+Math.floor(rand()*2400);
  timer=schedule(tick,wait);
 }
 function stop(){
  if(timer!==null){cancel(timer);timer=null}
  playing=false;setGain(0);
  for(const record of [...sources]){
   sources.delete(record);
   record.source.onended=null;
   try{record.source.stop()}catch{}
   for(const node of record.nodes)try{node.disconnect()}catch{}
  }
 }
 async function unlock(){
  if(disposed||!Context)return false;
  if(active())return true;
  if(unlocking)return unlocking;
  // Instantiation and resume happen directly within the user gesture.
  try{
   if(!ctx){ctx=new Context();master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);musicMaster=ctx.createGain();musicMaster.gain.value=0;musicMaster.connect(ctx.destination);ctx.addEventListener?.('statechange',onStateChange)}
   const request=ctx.state==='running'?Promise.resolve():ctx.resume();
   unlocking=Promise.resolve(request).then(()=>active()).catch(()=>false).finally(()=>unlocking=null);
   return unlocking;
  }catch{return false}
 }
 function setPlaying(shouldPlay,volume){
  const want=!!shouldPlay&&active()&&volume>0;
  if(!want){if(playing||timer!==null||sources.size)stop();return}
  if(!playing){playing=true;setGain(volume);tick()}
  else setGain(volume);
 }
 function cue(kind){
  if(!playing||!active())return;
  if(kind==='roll')dice(ctx.currentTime+.025);
  if(kind==='draw')paper(ctx.currentTime+.025);
 }
 function dispose(){
  if(disposed)return;
  stop();stopMusic();disposed=true;
  if(ctx)try{Promise.resolve(ctx.close()).catch(()=>{})}catch{}
 }
 return {unlock,setPlaying,setMusic,setWeather,setSoundscape,cue,dispose,get musicPlaying(){return musicPlaying},get weather(){return weather},get soundscape(){return soundscape},get lastMotif(){return lastMotif},get ready(){return active()},get playing(){return playing},get supported(){return !!Context}};
}
