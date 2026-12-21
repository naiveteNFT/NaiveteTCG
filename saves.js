import {validateArtifacts,collected,ARTIFACT_GOAL} from './artifacts.js';
// Browser save validation and v2.7.2 compatibility. No storage writes here.
import {makeDeck,rotations,defaultFlip,behindAvatar,AVATARS,DECK,same,reachable,discardBrokenLinks,note} from './engine.js';
const canonical=new Map(makeDeck(()=>0).map(c=>[c.id,c]));
const whole=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
const object=x=>x&&typeof x==='object'&&!Array.isArray(x);
export const defaultConfig={mode:'pvp',difficulty:'normal',human:0,speed:750,autosave:true};
export function normalizeConfig(c={}){
 c=object(c)?c:{};
 return {mode:['pvp','pvc','cvc'].includes(c.mode)?c.mode:'pvp',difficulty:['easy','normal','hard'].includes(c.difficulty)?c.difficulty:'normal',
 human:[0,1].includes(c.human)?c.human:0,speed:[250,750,1400].includes(c.speed)?c.speed:750,autosave:typeof c.autosave==='boolean'?c.autosave:true};
}
export function validateSave(data){
 if(!object(data)||![1,2].includes(data.version)||!object(data.state))throw Error('Unsupported save version or missing state.');
 const s=data.state;
 if(!object(s.board)||!Array.isArray(s.deck)||!Array.isArray(s.discard)||!Array.isArray(s.hands)||s.hands.length!==2||!s.hands.every(Array.isArray)||
 !Array.isArray(s.score)||s.score.length!==2||!s.score.every(n=>whole(n,0,2))||!whole(s.turn,0,1)||!whole(s.round,1,3)||typeof s.over!=='boolean'||
 
 !Array.isArray(s.events)||!s.events.every(e=>typeof e==='string')||!object(s.settings)||
 !whole(s.settings.handSize,3,7)||!whole(s.settings.drawPerTurn,0,2)||!whole(s.moves,0,Number.MAX_SAFE_INTEGER))throw Error('Invalid match state.');
 const artifacts=validateArtifacts(s.artifacts);
 const victories=s.score.filter(n=>n===2).length+[0,1].filter(p=>collected({artifacts},p).length===ARTIFACT_GOAL).length;
 if(victories>1||s.over!==(victories===1))throw Error("Invalid match victory state.");
 const seen=new Set();
 function card(raw,location="pile"){
  const c=canonical.get(raw?.id);
  if(!c||seen.has(c.id)||raw.name!==c.name||raw.type!==c.type)throw Error('Unknown or duplicated card identity.');
  seen.add(c.id);
  if(location==="pile"||location==="discard"&&!whole(raw.owner,0,1))return {...c,ports:[...c.ports]};
  if(!whole(raw.owner,0,1))throw Error('Invalid board owner.');
  const flip=rotations(raw.owner,c).includes(raw.flip)?raw.flip:defaultFlip(raw.owner,c);
  return {...c,ports:[...c.ports],owner:raw.owner,flip};
 }
 const state={board:{},deck:s.deck.map(c=>card(c)),discard:s.discard.map(c=>card(c,"discard")),hands:s.hands.map(h=>h.map(c=>card(c))),score:[...s.score],turn:s.turn,
 round:s.round,over:s.over,connected:[false,false],events:s.events.slice(0,70),settings:{handSize:s.settings.handSize,drawPerTurn:s.settings.drawPerTurn},
 moves:s.moves,reshuffles:whole(s.reshuffles,0,Number.MAX_SAFE_INTEGER)?s.reshuffles:0,discardsThisTurn:whole(s.discardsThisTurn,0,1)?s.discardsThisTurn:0};
 if(artifacts!==undefined)state.artifacts=artifacts;
 for(const [k,v] of Object.entries(s.board)){
  const coords=k.split(',').map(Number);
  if(coords.length!==2||coords.join(',')!==k||!coords.every(n=>whole(n,-49,49))||[...AVATARS,DECK].some(p=>same(...coords,p)))throw Error('Invalid board coordinates.');
  state.board[k]=card(v,"board");
 }
 if(seen.size!==canonical.size)throw Error('Card conservation check failed (expected 48 distinct cards).');
 const removed=discardBrokenLinks(state);
 state.connected=[reachable(state,0).deck,reachable(state,1).deck];
 if(data.version===1||removed.length)note(state,(data.version===1?'Legacy save loaded. ':'')+'Save checked against v2.7.6 connector orientation. Invalid links moved to discard: '+removed.length+'.');
 if(state.over&&state.score.includes(2)){state.discard.push(...Object.values(state.board));state.board={};state.connected=[false,false];}
 const ui=object(data.ui)?data.ui:{};
 return {version:2,state,config:normalizeConfig(data.config),ui:{
  handSize:[3,5,7].includes(Number(ui.handSize))?Number(ui.handSize):s.settings.handSize,
  drawPerTurn:whole(Number(ui.drawPerTurn),0,2)?Number(ui.drawPerTurn):s.settings.drawPerTurn,
  pinkAvatar:String(ui.pinkAvatar)==='2'?'2':'1',treasure:ui.treasure!==false
 }};
}
