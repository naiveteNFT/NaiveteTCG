import {artifactInfo,collected,matchWinner,validateArtifacts} from './artifacts.js';
// Local, unranked player progression. Match receipts and settings share one storage record.
import {normalizeConfig} from './saves.js';
import {normalizeCosmetics,AVATAR_SKINS,CARD_BACKS,isUnlocked} from './cosmetics.js';
export const PROFILE_KEY='naivete:player-profile:v1';
const ID=/^[a-zA-Z0-9_-]{1,80}$/;
const obj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const int=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
export function normalizePreferences(value={}){
 const c=normalizeConfig(value?.config);
 const ui=value?.ui||{};
 return {config:c,ui:{handSize:[3,5,7].includes(Number(ui.handSize))?Number(ui.handSize):5,
  treasure:ui.treasure!==false,drawPerTurn:[0,1,2].includes(Number(ui.drawPerTurn))?Number(ui.drawPerTurn):1,pinkAvatar:String(ui.pinkAvatar)==='2'?'2':'1'}};
}
export function normalizeName(value){
 const name=String(value??'').replace(/[\u0000-\u001f\u007f]/g,'').trim().slice(0,24);
 return name||'Player';
}
export function newId(){
 return globalThis.crypto?.randomUUID?.()||'m-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)+'-'+Math.random().toString(36).slice(2);
}
export function matchReward(prizes,won,artifacts=0){
 if(!int(prizes,0,2)||typeof won!=='boolean'||!int(artifacts,0,3)||won!==(prizes===2||artifacts===3))throw Error('Invalid match result.');
 return 25+25*prizes+15*artifacts+(won?50:0);
}
export function summarize(profile){
 const stats={matches:0,wins:0,losses:0,prizes:0,xp:0,pvp:0,pvc:0};
 for(const receipt of Object.values(profile?.matches||{})){
  if(!receipt.result)continue;
  stats.matches++;stats[receipt.result.won?'wins':'losses']++;stats.prizes+=receipt.result.prizes;
  stats.xp+=matchReward(receipt.result.prizes,receipt.result.won,receipt.result.artifacts?.length||0);stats[receipt.mode]++;
 }
 return {...stats,level:Math.floor(stats.xp/100)+1,levelXP:stats.xp%100,nextLevelXP:100};
}
export function validateProfile(value){
 if(!obj(value)||value.version!==1||typeof value.id!=='string'||!ID.test(value.id)||typeof value.name!=='string'||!obj(value.preferences)||!obj(value.matches))throw Error('Player profile is unreadable. Existing data was not replaced.');
 const matches=Object.create(null);
 for(const [id,record] of Object.entries(value.matches)){
  if(!ID.test(id)||!obj(record)||!['pvp','pvc'].includes(record.mode)||![0,1].includes(record.side))throw Error('Invalid profile match record.');
  let result=null;
  if(record.result!==null){
   const items=record.result?.artifacts??[];
   if(!Array.isArray(items)||items.length>3||new Set(items).size!==items.length||items.some(id=>!artifactInfo(id))||!obj(record.result)||!int(record.result.prizes,0,2)||typeof record.result.won!=='boolean'||record.result.won!==(record.result.prizes===2||items.length===3))throw Error('Invalid profile reward receipt.');
   result={prizes:record.result.prizes,won:record.result.won,...(items.length?{artifacts:[...items]}:{})};
  }
  matches[id]={mode:record.mode,side:record.side,result};
 }
 const profile={version:1,id:value.id,name:normalizeName(value.name),preferences:normalizePreferences(value.preferences),matches};
 // v2.7.5 records migrate without resetting any match receipt or preference.
 profile.cosmetics=normalizeCosmetics(value.cosmetics,summarize(profile));
 return profile;
}
export function createProfileStore(storage,makeId=newId){
 const read=()=>{const raw=storage.getItem(PROFILE_KEY);return raw===null?null:validateProfile(JSON.parse(raw))};
 function commit(profile){storage.setItem(PROFILE_KEY,JSON.stringify(profile));return profile}
 function requireProfile(){const p=read();if(!p)throw Error('Player profile is missing.');return p}
 return {
  read,
  initialize(preferences){return read()||commit(validateProfile({version:1,id:makeId(),name:'Player',preferences,matches:{}}))},
  rename(name){const p=requireProfile();p.name=normalizeName(name);return commit(p)},
  preferences(value){const p=requireProfile();p.preferences=normalizePreferences(value);return commit(p)},
  equip(kind,id){
   const p=requireProfile(),catalog=kind==='avatar'?AVATAR_SKINS:kind==='back'?CARD_BACKS:null;
   if(!catalog||!catalog.some(i=>i.id===id&&isUnlocked(i,summarize(p))))throw Error('This cosmetic is not unlocked yet.');
   p.cosmetics={...p.cosmetics,[kind]:id};return commit(p);
  },
  issue(config){
   if(config.mode==='cvc')return null;
   const p=requireProfile(),id=makeId();
   if(!ID.test(id)||Object.hasOwn(p.matches,id))throw Error('Match identity collision.');
   p.matches[id]={mode:config.mode,side:config.human,result:null};commit(p);
   return {profileId:p.id,id};
  },
  known(token,config){
   if(!token||typeof token.id!=='string'||!ID.test(token.id))return false;
   const p=requireProfile(),r=p.matches[token.id];
   return token.profileId===p.id&&!!r&&r.mode===config.mode&&r.side===config.human;
  },
  complete(token,state,config){
   if(!token||!state?.over||!Array.isArray(state.score)||state.score.length!==2||!state.score.every(n=>int(n,0,2))||state.score.filter(n=>n===2).length+[0,1].filter(p=>collected(state,p).length===3).length!==1)return null;
   const p=requireProfile(),r=p.matches[token.id];
   if(token.profileId!==p.id||!r||r.mode!==config.mode||r.side!==config.human||r.result)return null;
   validateArtifacts(state.artifacts);
   const before=summarize(p);
   const items=collected(state,r.side).map(a=>a.id);
   if(items.length>3||new Set(items).size!==items.length||items.some(id=>!artifactInfo(id)))throw Error("Invalid artifact receipt.");
   r.result={prizes:state.score[r.side],won:matchWinner(state)===r.side,...(items.length?{artifacts:items}:{})};
   const xp=matchReward(r.result.prizes,r.result.won,items.length);
   const after=summarize(p);
   commit(p); // never report credit before the durable write succeeds
   return {xp,level:after.level,levelUp:after.level>before.level,won:r.result.won,...(items.length?{artifacts:items.length}:{})};
  }
 };
}

export function trophyCounts(profile){
 const counts=Object.create(null);
 for(const receipt of Object.values(profile?.matches||{}))for(const id of receipt.result?.artifacts||[])counts[id]=(counts[id]||0)+1;
 return counts;
}
