// Independent, active-play climate clock. No engine or profile dependencies.
export const SEASONS=Object.freeze(['spring','summer','autumn','winter']);
export const CLIMATE_MODES=Object.freeze(['cycle','off',...SEASONS]);
export const WEATHER_LENGTH=45000,SEASON_LENGTH=WEATHER_LENGTH*3,CLIMATE_LENGTH=SEASON_LENGTH*4;
const WEATHER={spring:['blossoms','rain','breeze'],summer:['sunshine','breeze','rain'],autumn:['leaves','rain','breeze'],winter:['snow','clear','snow']};
export const normalizeClimate=v=>CLIMATE_MODES.includes(v)?v:'cycle';
export const makeClimateClock=()=>({elapsed:0});
export const advanceClimate=(clock,dt)=>{clock.elapsed=(clock.elapsed+Math.max(0,Math.min(60000,Number.isFinite(dt)?dt:0)))%CLIMATE_LENGTH;return clock};
export function climateSnapshot(clock,mode='cycle',reduced=false){
 mode=normalizeClimate(mode);
 if(mode==='off'||reduced&&mode==='cycle')return {season:'off',weather:'clear',elapsed:0,activity:'normal',animated:false};
 const elapsed=reduced?0:clock.elapsed,season=mode==='cycle'?SEASONS[Math.floor(elapsed/SEASON_LENGTH)]:mode;
 const weather=WEATHER[season][Math.floor(elapsed/WEATHER_LENGTH)%3];
 const activity=weather==='rain'?'shelter':weather==='snow'?'snow-play':season==='autumn'?'leaf-play':season==='spring'?'kite-play':season==='winter'?'winter-walk':'normal';
 return {season,weather,elapsed,activity,animated:!reduced};
}
export const climateAllowed=(prefs,reduced,paused)=>normalizeClimate(prefs.climateMode)!=='off'&&!reduced&&!paused;
