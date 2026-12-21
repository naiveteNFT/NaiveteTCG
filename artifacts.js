// Match-local collectible targets. They never participate in card connectivity.
// Rarity is cosmetic/collectible only: every valid claim is worth exactly one point.
export const RARITIES=Object.freeze([
 {id:'common',label:'Common',weight:70,symbol:'●'},
 {id:'rare',label:'Rare',weight:25,symbol:'◆'},
 {id:'legendary',label:'Legendary',weight:5,symbol:'★'}
].map(r=>Object.freeze(r)));
export const rarityInfo=id=>RARITIES.find(r=>r.id===id);
const originals=[
 ['acorn','🏆','Golden Acorn'],['marble','🔮','Rainbow Marble'],
 ['token','🪙','Arcade Token'],['racer','🏎️','Mini Racer'],
 ['crown','👑','Crown Pin'],['dice','🎲','Lucky Dice'],
 ['kite','🪁','Glow Kite'],['skate','🛹','Skate Sticker'],
 ['rocket','🚀','Toy Rocket'],['star','⭐','Star Charm']
].map(([id,icon,name])=>Object.freeze({id,icon,name,rarity:'common',artIndex:null}));
const expansion=[
 ['arcade-joystick','🕹️','Arcade Joystick','The neighborhood arcade champion’s favorite controller.'],
 ['remix-boombox','📻','Remix Boombox','A pocket party that brings the whole block together.'],
 ['neon-roller','🛼','Neon Roller','An extra-sparkly skate from the playground race.'],
 ['sky-launcher','🪀','Sky Launcher','A colorful toy from the backyard adventures.'],
 ['lightning-pin','⚡','Lightning Pin','A rainbow bolt earned on a day full of surprises.'],
 ['pixel-pocket','🎮','Pixel Pocket','A tiny console with a big star for exploring.'],
 ['golden-deck','🛹','Golden Deck','A signature skateboard covered in lucky stars.'],
 ['crystal-yoyo','🪀','Crystal Yo-Yo','A glossy crystal toy with a whirlwind of color.'],
 ['royal-rainbow','👑','Royal Rainbow Crown','The fabled crown of the neighborhood’s greatest adventurers.'],
 ['cosmic-compass','🧭','Cosmic Compass','A gem compass that points toward the next adventure.'],
 ['star-cup','🏆','Starlight Cup','The gleaming grand prize of the backyard games.'],
 ['prism-wings','💎','Prism Wings','A radiant rainbow jewel with tiny golden wings.']
].map(([id,icon,name,description],artIndex)=>Object.freeze({id,icon,name,description,rarity:artIndex<8?'rare':'legendary',artIndex}));
export const ARTIFACTS=Object.freeze([...originals,...expansion]);
export function trophySummary(counts={}){
 const tiers=RARITIES.map(r=>{
  const entries=ARTIFACTS.filter(a=>a.rarity===r.id),owned=entries.filter(a=>(counts[a.id]||0)>0);
  return {...r,unique:owned.length,total:entries.length,copies:entries.reduce((n,a)=>n+(counts[a.id]||0),0)};
 });
 const unique=tiers.reduce((n,r)=>n+r.unique,0),copies=tiers.reduce((n,r)=>n+r.copies,0);
 return {tiers,unique,copies,total:ARTIFACTS.length,duplicates:copies-unique,awards:[
  {id:'first',name:'First discovery',icon:'🔎',earned:unique>=1},
  {id:'ten',name:'Treasure explorer',icon:'🗺️',earned:unique>=10},
  ...tiers.map(r=>({id:r.id+'-set',name:r.label+' set complete',icon:r.symbol,earned:r.unique===r.total})),
  {id:'all',name:'Master collector',icon:'🏆',earned:unique===ARTIFACTS.length}
 ]};
}
export const ARTIFACT_GOAL=3;
export const artifactInfo=id=>ARTIFACTS.find(a=>a.id===id);
const shuffle=(items,random)=>{const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
// Three mirrored pairs on the two base rows, 2–3 slots from an Avatar.
export function makeArtifacts(random=Math.random){
 const pairs=shuffle([[2,-1],[-2,-1],[3,-1],[-3,-1]],random).slice(0,3);
 const places=pairs.flatMap(([x,y])=>[[x,y],[-x,-y]]);
 const pools=Object.fromEntries(RARITIES.map(r=>[r.id,ARTIFACTS.filter(a=>a.rarity===r.id)]));
 return places.map(([x,y])=>{
  const available=RARITIES.filter(r=>pools[r.id].length);
  const total=available.reduce((n,r)=>n+r.weight,0);
  let roll=Math.max(0,Math.min(0.999999999999,random()))*total;
  const rarity=available.find(r=>(roll-=r.weight)<0)||available.at(-1),pool=pools[rarity.id];
  const index=Math.min(pool.length-1,Math.max(0,Math.floor(random()*pool.length))),[a]=pool.splice(index,1);
  return {id:a.id,x,y,owner:null};
 });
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
