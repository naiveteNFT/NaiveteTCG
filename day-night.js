// Local presentation clock. This module never imports the match engine or
// reads player state, wall-clock time, storage, game turns or rewards.
export const DAY_LENGTH=240000; // four active minutes
export const TIME_MODES=Object.freeze(['cycle','day','night']);
const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n));
const lerp=(a,b,t)=>a+(b-a)*t;
const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
const wrap=t=>((t%DAY_LENGTH)+DAY_LENGTH)%DAY_LENGTH;
export function normalizeTimeMode(mode){return TIME_MODES.includes(mode)?mode:'cycle'}
export function makeDayClock(){return {elapsed:0}}
export function advanceDayClock(clock,dt){
 clock.elapsed=wrap(clock.elapsed+(Number.isFinite(dt)?clamp(dt,0,60000):0));return clock;
}
// [elapsed, RGB tint, tint alpha, lamp intensity, nighttime activity mix]
// Dawn at the wrap is the same on both sides; interpolation is eased.
const COLORS=[
 [0,[255,181,112],.18,.10,0],
 [25000,[255,232,184],0,0,0],
 [115000,[255,232,184],0,0,0],
 [133000,[246,144,83],.23,.26,0],
 [150000,[42,50,114],.46,.86,1],
 [160000,[18,32,76],.56,1,1],
 [210000,[18,32,76],.56,1,1],
 [225000,[116,79,145],.30,.56,.5],
 [240000,[255,181,112],.18,.10,0]
];
function phase(t){return t<25000||t>=225000?'morning':t<115000?'day':t<150000?'sunset':'night'}
export function dayCycleAllowed(prefs,reduced,paused){return prefs.timeMode==='cycle'&&!reduced&&!paused}
export function dayNightSnapshot(clock,mode='cycle',reduced=false){
 mode=normalizeTimeMode(mode);
 // Reduced motion does not change the saved preference. Automatic mode
 // stays in bright daylight; an explicitly selected night is still static.
 const t=mode==='day'||(reduced&&mode==='cycle')?60000:mode==='night'?180000:wrap(Number.isFinite(clock.elapsed)?clock.elapsed:0);
 let i=0;while(i<COLORS.length-2&&t>=COLORS[i+1][0])i++;
 const a=COLORS[i],b=COLORS[i+1],f=smooth((t-a[0])/(b[0]-a[0]));
 const color=a[1].map((v,j)=>Math.round(lerp(v,b[1][j],f))),shade=lerp(a[2],b[2],f),
 lights=lerp(a[3],b[3],f),mix=lerp(a[4],b[4],f);
 const label=phase(t);
 return {mode,elapsed:t,phase:label,shade,color,lights,mix,
  // Fade each group out before the next appears; no duplicate characters.
  dayOpacity:clamp(1-2*mix),nightOpacity:clamp(2*mix-1),
  fixed:mode!=='cycle'||reduced};
}
