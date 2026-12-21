// Match-local collectible targets. They never participate in card connectivity.
export const ARTIFACTS=Object.freeze([
 ['acorn','🏆','Golden Acorn'],['marble','🔮','Rainbow Marble'],
 ['token','🪙','Arcade Token'],['racer','🏎️','Mini Racer'],
 ['crown','👑','Crown Pin'],['dice','🎲','Lucky Dice'],
 ['kite','🪁','Glow Kite'],['skate','🛹','Skate Sticker'],
 ['rocket','🚀','Toy Rocket'],['star','⭐','Star Charm']
].map(([id,icon,name])=>Object.freeze({id,icon,name})));
export const ARTIFACT_GOAL=3;
export const artifactInfo=id=>ARTIFACTS.find(a=>a.id===id);
const shuffle=(items,random)=>{const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
// Three mirrored pairs on the two base rows, 2–3 slots from an Avatar.
export function makeArtifacts(random=Math.random){
 const pairs=shuffle([[2,-1],[-2,-1],[3,-1],[-3,-1]],random).slice(0,3);
 const places=pairs.flatMap(([x,y])=>[[x,y],[-x,-y]]);
 return shuffle(ARTIFACTS,random).slice(0,6).map((a,i)=>({id:a.id,x:places[i][0],y:places[i][1],owner:null}));
}
export const artifactAt=(s,x,y)=>s.artifacts?.find(a=>a.owner===null&&a.x===x&&a.y===y);
export const collected=(s,p)=>Array.isArray(s.artifacts)?s.artifacts.filter(a=>a.owner===p):[];
export const matchWinner=s=>s.over?(s.score[0]===2?0:s.score[1]===2?1:collected(s,0).length>=ARTIFACT_GOAL?0:collected(s,1).length>=ARTIFACT_GOAL?1:null):null;
export const winReason=s=>s.over?(s.score.includes(2)?'prizes':'artifacts'):null;
// Validate symmetric targets, unique catalog IDs, claim counts and terminal state.
export function validateArtifacts(raw){
 if(raw===undefined)return undefined;
 if(!Array.isArray(raw)||![0,6].includes(raw.length))throw Error('Invalid treasure hunt targets.');
 const ids=new Set(),coords=new Set();
 const sites=raw.map(a=>{
  if(!a||!artifactInfo(a.id)||ids.has(a.id)||![2,3].includes(Math.abs(a.x))||![-1,1].includes(a.y)||!Number.isInteger(a.x)||![null,0,1].includes(a.owner)||coords.has(a.x+','+a.y))throw Error('Invalid artifact identity or coordinate.');
  ids.add(a.id);coords.add(a.x+','+a.y);return {id:a.id,x:a.x,y:a.y,owner:a.owner};
 });
 if(sites.some(a=>!coords.has(-a.x+','+-a.y))||[0,1].some(p=>sites.filter(a=>a.owner===p).length>ARTIFACT_GOAL))throw Error('Invalid treasure hunt layout or score.');
 return sites;
}
