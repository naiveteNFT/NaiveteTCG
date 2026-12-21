import {artifactAt,collected,ARTIFACT_GOAL} from './artifacts.js';
// Pure AI move enumeration used by all three computer difficulty settings.
import {AVATARS,coord,connectors,legalCells,rotations,injectionOptions,play,injectCard,handWins,isHand,reachable} from './engine.js';
function distance(x,y,p){const [tx,ty]=AVATARS[1-p];return Math.abs(x-tx)+Math.abs(y-ty)}
function treasureScore(s,p,card,flip,x,y){
 if(artifactAt(s,x,y))return collected(s,p).length===ARTIFACT_GOAL-1?20000:220;
 const targets=s.artifacts?.filter(a=>a.owner===null)||[];
 if(!targets.length||card.type!=='limb')return 0;
 const ports=connectors({...card,owner:p,flip}),reached=reachable(s,p).visited;
 let best=0;
 for(const a of targets){
  const d=Math.abs(a.x-x)+Math.abs(a.y-y);
  const before=Math.min(...[...reached].map(k=>{const [px,py]=k.split(',').map(Number);return Math.abs(a.x-px)+Math.abs(a.y-py)}));
  const toward=ports.some(dir=>{const [dx,dy]=[[0,-1],[1,0],[0,1],[-1,0]][dir];return Math.abs(a.x-x-dx)+Math.abs(a.y-y-dy)<d});
  if(toward&&d<=before)best=Math.max(best,Math.max(0,28-d*5)+(d<before?12:0));
 }
 return best;
}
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
    const old=s.board[coord(x,y)],score=scoreMove(s,p,c,flip,x,y,old)+treasureScore(s,p,c,flip,x,y);
    options.push({index:i,x,y,flip,score});
   }
   for(const option of injectionOptions(s,p,c,flip)){
    const score=16+Math.max(0,18-distance(option.toX,option.toY,p)*3)+(option.challenge?16:0)+(artifactAt(s,option.toX,option.toY)?(collected(s,p).length===ARTIFACT_GOAL-1?20000:220):0);
    options.push({index:i,flip,option,score});
   }
  }
 }
 return options;
}
export function chooseMove(s,difficulty='normal',random=Math.random){
 const options=candidateMoves(s);
 if(!options.length)return null;
 if(difficulty==='easy'){const hunt=options.filter(o=>o.score>=200);const pool=hunt.length&&random()<.65?hunt:options;return pool[Math.floor(random()*pool.length)]}
 options.sort((a,b)=>b.score-a.score);
 if(options[0].score>=10000||options[0].score>=200)return options[0];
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
