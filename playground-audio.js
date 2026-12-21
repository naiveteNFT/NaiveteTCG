// Original, local Web Audio sound design. No samples, microphone, speech,
// recording, network, or dependencies. Quiet stylized playground ambience.
import {makeRng} from './scenic-scene.js';
const LIMIT=.27;
export function createPlaygroundAudio({Context=globalThis.AudioContext||globalThis.webkitAudioContext,
 schedule=(fn,ms)=>setTimeout(fn,ms),cancel=id=>clearTimeout(id),seed=Date.now(),onStateChange=()=>{}}={}){
 const rand=makeRng(seed);
 let ctx=null,master=null,buffer=null,timer=null,playing=false,disposed=false,unlocking=null;
 const sources=new Set();
 const active=()=>!!ctx&&ctx.state==='running'&&!disposed;
 function setGain(volume){
  if(!master||!ctx)return;
  const g=master.gain,t=ctx.currentTime;
  g.cancelScheduledValues(t);g.setTargetAtTime(playing?LIMIT*volume/100:0,t,.035);
 }
 function remember(source,nodes,stopAt){
  const record={source,nodes};sources.add(record);
  source.onended=()=>{sources.delete(record);for(const node of nodes)try{node.disconnect()}catch{}};
  source.stop(stopAt);
 }
 function shape(g,t,d,amp){
  g.setValueAtTime(.0001,t);g.linearRampToValueAtTime(Math.max(.0002,amp),t+Math.min(.025,d*.25));
  g.exponentialRampToValueAtTime(.0001,t+d);
 }
 function tone(t,d,f0,f1,amp,type='sine',formant=0){
  if(!ctx||!playing)return;
  const o=ctx.createOscillator(),g=ctx.createGain(),nodes=[o,g];
  o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);
  shape(g.gain,t,d,amp);
  if(formant){const f=ctx.createBiquadFilter();f.type='bandpass';f.frequency.value=formant;f.Q.value=2.2;o.connect(f);f.connect(g);nodes.push(f)}
  else o.connect(g);
  g.connect(master);o.start(t);remember(o,nodes,t+d+.015);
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
  src.start(t,rand()*.45);remember(src,[src,f,g],t+d+.015);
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
 const motifs=[giggle,birds,ball,steps,giggle,chime];
 function tick(){
  timer=null;
  if(!playing||!active())return;
  const f=motifs[Math.floor(rand()*motifs.length)];f(ctx.currentTime+.04);
  timer=schedule(tick,1100+Math.floor(rand()*2400));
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
   if(!ctx){ctx=new Context();master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);ctx.addEventListener?.('statechange',onStateChange)}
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
  stop();disposed=true;
  if(ctx)try{Promise.resolve(ctx.close()).catch(()=>{})}catch{}
 }
 return {unlock,setPlaying,cue,dispose,get ready(){return active()},get playing(){return playing},get supported(){return !!Context}};
}
