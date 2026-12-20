// Pure AI move enumeration used by all three computer difficulty settings.
import {AVATARS,coord,connectors,legalCells,rotations,injectionOptions,play,injectCard,handWins,isHand,reachable} from './engine.js';
function distance(x,y,p){const [tx,ty]=AVATARS[1-p];return Math.abs(x-tx)+Math.abs(y-ty)}
function scoreMove(s,p,card,flip,x,y,old){
 const d=distance(x,y,p),ports=connectors({...card,owner:p,flip});
 if(d===0)return 10000;
 let score=card.type==='limb'?18:4;
 score+=Math.max(0,18-d*3);
 if(old?.owner===1-p)score+=isHand(old)?19:16;
 if(old?.owner===p){
  score-=18;
  if(old.name===card.name&&old.flip===flip)return -100;
  if(old.type==='limb'&&isHand(card))score-=24;
  if(isHand(old)&&card.type==='limb')score+=18;
 }
 // A continuation pointing toward the enemy tile is more useful than an
 // equally near dead end. Rewards both routes around the starting deck.
 if(card.type==='limb'){
  const [tx,ty]=AVATARS[1-p];
  if(tx>x&&ports.includes(1)||tx<x&&ports.includes(3))score+=7;
  if(ty>y&&ports.includes(2)||ty<y&&ports.includes(0))score+=9;
  if(d===1&&ty===y&&((tx>x&&ports.includes(1))||(tx<x&&ports.includes(3))))score+=25;
 }
 return score;
}
export function candidateMoves(s){
 if(s.over)return [];
 const options=[],p=s.turn;
 for(let i=0;i<s.hands[p].length;i++){
  const c=s.hands[p][i];
  for(const flip of rotations(p,c)){
   for(const [x,y] of legalCells(s,p,c,flip)){
    const old=s.board[coord(x,y)],score=scoreMove(s,p,c,flip,x,y,old);
    options.push({index:i,x,y,flip,score});
   }
   for(const option of injectionOptions(s,p,c,flip)){
    const score=16+Math.max(0,18-distance(option.toX,option.toY,p)*3)+(option.challenge?16:0);
    options.push({index:i,flip,option,score});
   }
  }
 }
 return options;
}
export function chooseMove(s,difficulty='normal',random=Math.random){
 const options=candidateMoves(s);
 if(!options.length)return null;
 if(difficulty==='easy')return options[Math.floor(random()*options.length)];
 options.sort((a,b)=>b.score-a.score);
 if(options[0].score>=10000)return options[0];
 // Avoid burning a card on an identical self-replacement when no real
 // progress is available. Easy remains intentionally unstrategic.
 const useful=options.filter(o=>o.score>=0);
 if(!useful.length)return null;
 if(difficulty==='normal')return useful[Math.floor(random()*Math.min(5,useful.length))];
 return useful[0];
}
export function applyMove(s,move){
 if(!move)return false;
 return move.option?injectCard(s,move.index,move.option,move.flip):play(s,move.index,move.x,move.y,move.flip);
}
