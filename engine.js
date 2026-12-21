import {makeArtifacts,artifactAt,artifactInfo,collected,ARTIFACT_GOAL} from './artifacts.js';
// NAÏVETÉ v2.7.6: DOM-independent connection and match rules.
export const AVATARS=[[0,-1],[0,1]], DECK=[0,0];
// Unbounded integer coordinates: the initial occupied board is exactly 1 column × 3 rows.
export const SIZE=null;
export const DIRS=[[0,-1],[1,0],[0,1],[-1,0]];
// Canonical P2 (Pink) connection-map profile. Right Elbow = north+west;
// Left Elbow = north+east. Vertical terminals have the single south-facing printed wrist in Pink orientation.
export const SPECS=[
 ['Horizontal Arm',2,'limb',[1,3]],['Vertical Arm',6,'limb',[0,2]],['Right Elbow',7,'limb',[0,3]],['Left Elbow',7,'limb',[0,1]],
 ['Vertical Scissors',3,'scissors',[2]],['Vertical Paper',2,'paper',[2]],['Vertical Rock',2,'rock',[2]],
 ['Left Hand Paper',2,'paper',[1]],['Right Hand Paper',2,'paper',[3]],['Left Hand Rock',2,'rock',[1]],['Right Hand Rock',2,'rock',[3]],
 ['Left Hand Scissors',2,'scissors',[1]],['Right Hand Scissors',3,'scissors',[3]],
 ['Vertical Boxing Glove',2,'glove',[2]],['Left Boxing Glove',2,'glove',[1]],['Right Boxing Glove',2,'glove',[3]]
];
export const coord=(x,y)=>`${x},${y}`;
export const same=(x,y,p)=>p[0]===x&&p[1]===y;
// The map is P2's character-relative orientation. Preserve v2.7.2's numeric
// P1 elbow default (flip=1) for save compatibility; manual rotation is relative
// to that default, not to the raw asset. All Cyan default art is inverted.
export const isHand=c=>!!c&&['rock','paper','scissors','glove'].includes(c.type);
export const isElbow=c=>c?.name==='Left Elbow'||c?.name==='Right Elbow';
export const isVerticalCard=c=>c?.name?.startsWith('Vertical ');
export const isHorizontalRPS=c=>isHand(c)&&!isVerticalCard(c);
export const canRotate=c=>isElbow(c)||isHorizontalRPS(c);
export const defaultFlip=(p,c)=>p===0&&isElbow(c)?1:0;
export const rotations=(p,c)=>canRotate(c)?[defaultFlip(p,c),1-defaultFlip(p,c)]:[0];
export const isRotated=c=>canRotate(c)&&(c.flip??defaultFlip(c.owner,c))!==defaultFlip(c.owner,c);
export const effectiveRotation=c=>c.type==='deck'?0:((c.owner===0?2:0)+(isRotated(c)?2:0))%4;
export const connectorRotation=effectiveRotation;
export const connectors=c=>c.ports.map(d=>(d+connectorRotation(c))%4);
// A horizontal arm is printed at the lower lane on the P2 asset.
// 180° rotates that lane to the upper third. Merely matching the cardinal
// side is insufficient. Vertical arms use the center line of the artwork.
export function connectorLane(c,d){
 if(!c||!connectors(c).includes(d))return null;
 if(c.type==='deck')return 'any';
 return d%2===0?'center':effectiveRotation(c)===2?'upper':'lower';
}
export function connectorsAlign(parent,child,outgoing){
 if(!parent||!child)return false;
 const a=connectorLane(parent,outgoing),b=connectorLane(child,(outgoing+2)%4);
 return !!a&&!!b&&(a===b||a==='any'||b==='any');
}
// Pin geometry is engine-derived and read-only; manual 2×3 marks are visual.
export function registrationPins(c){
 return connectors(c).map(d=>{
  const lane=connectorLane(c,d),row=lane==='upper'?29:lane==='lower'?71:50;
  return {edge:['N','E','S','W'][d],lane,x:d===1?100:d===3?0:50,y:d===0?0:d===2?100:row};
 });
}
export const directlyLinkedToAvatar=(p,x,y)=>Math.abs(x-AVATARS[p][0])+Math.abs(y-AVATARS[p][1])===1;
export function avatarPlacementAllowed(p,card,x,y,flip=defaultFlip(p,card)){
 if(!rotations(p,card).includes(flip))return false;
 return !directlyLinkedToAvatar(p,x,y)||flip===defaultFlip(p,card);
}
export const behindAvatar=(x,y)=> (x===0&&y===-2)||(x===0&&y===2);
export function handWins(a,b){if(a===b)return true;return (a==='rock'&&b==='scissors')||(a==='scissors'&&b==='paper')||(a==='paper'&&(b==='rock'||b==='glove'))||(a==='glove'&&(b==='rock'||b==='scissors'));}
export function makeDeck(random=Math.random){const cards=[];for(const [name,count,type,ports] of SPECS)for(let i=0;i<count;i++)cards.push({id:`${name.toLowerCase().replaceAll(' ','-')}-${i}`,name,type,ports:[...ports]});for(let i=cards.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[cards[i],cards[j]]=[cards[j],cards[i]];}return cards;}
export function createGame({handSize=5,drawPerTurn=1,random=Math.random,artifactHunt=false}={}){const state={board:{},deck:makeDeck(random),hands:[[],[]],score:[0,0],turn:0,round:1,over:false,connected:[false,false],events:[],settings:{handSize,drawPerTurn},moves:0,discard:[],reshuffles:0,discardsThisTurn:0};draw(state,0,handSize);draw(state,1,handSize);note(state,`Opening deal: ${handSize} cards per player.`);const first=draw(state,0,drawPerTurn);note(state,`Player 1 starts and draws ${first} card(s).`);if(artifactHunt){state.artifacts=makeArtifacts(random);note(state,"Treasure hunt! Reach three artifacts or score two Prizes to win.")}return state;}
export function note(s,message){s.events.unshift(message);s.events=s.events.slice(0,70);}
// Recycle only discarded cards; active board and hand cards remain untouched.
// Strip owner/rotation metadata from recycled cards so the next owner receives
// the correct default orientation from the existing card-rendering rules.
export function refreshDeck(s,random=Math.random){
 if(s.deck.length||!s.discard.length)return 0;
 const recycled=s.discard.map(({owner,flip,...card})=>({...card,ports:[...card.ports]}));
 for(let i=recycled.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[recycled[i],recycled[j]]=[recycled[j],recycled[i]];}
 s.deck.push(...recycled);
 s.discard.length=0;
 s.reshuffles=(s.reshuffles||0)+1;
 note(s,`Discard pile reshuffled into shared deck (${recycled.length} cards). Refresh #${s.reshuffles}.`);
 return recycled.length;
}
export function draw(s,p,count=1,random=Math.random){
 let drawn=0;
 while(drawn<count){
  if(!s.deck.length&&!refreshDeck(s,random))break;
  s.hands[p].push(s.deck.pop());drawn++;
 }
 return drawn;
}
export function tileAt(s,x,y){if(same(x,y,AVATARS[0]))return {name:'PLAYER 1',type:'avatar',owner:0,ports:[1,2,3],flip:0};if(same(x,y,AVATARS[1]))return {name:'PLAYER 2',type:'avatar',owner:1,ports:[1,2,3],flip:0};if(same(x,y,DECK))return {name:'GAME DECK',type:'deck',owner:-1,ports:[0,1,2,3],flip:0};return s.board[coord(x,y)]||null;}
// BFS follows only matching edge connectors and cards owned by the player.
// RPS cards are terminal endpoints: a hand can be fed by a limb but cannot feed
// another limb. Own limb stacking replaces the active connector in that cell.
// Qualified links are checked identically during preview, actual placement,
 // traversal, AI, and injection. A rotated lateral hand can receive from a
 // rotated elbow; unrotated lateral hands require a horizontal limb or avatar.
export function extensionAllowed(parent,child,outgoing){
 if(!parent||!child)return false;
 if(parent.type==='avatar')return !isRotated(child);
 if(parent.type!=='limb')return false;
 const vertical=outgoing%2===0;
 // On horizontal lanes, rotated and default art cannot meet at different heights.
 if(!vertical&&isRotated(parent)!==isRotated(child))return false;
 if(isHand(child)){
  if(vertical)return isVerticalCard(child)&&parent.name!=='Horizontal Arm';
  if(!isHorizontalRPS(child))return false;
  return parent.name==='Horizontal Arm'||(isElbow(parent)&&isRotated(parent)&&isRotated(child));
 }
 if(child.type!=='limb')return false;
 if(isElbow(child))return true;
 if(parent.name==='Horizontal Arm')return !vertical&&child.name==='Horizontal Arm';
 if(parent.name==='Vertical Arm'||isElbow(parent))return vertical&&child.name==='Vertical Arm';
 return false;
}

export function reachable(s,p){
 const visited=new Set([coord(...AVATARS[p])]), queue=[AVATARS[p]];
 let deck=false;
 while(queue.length){
  const [x,y]=queue.shift(),c=tileAt(s,x,y);
  if(isHand(c))continue; // A hand is a terminus, never a pass-through pipeline.
  for(const d of connectors(c)){
   const nx=x+DIRS[d][0],ny=y+DIRS[d][1],n=tileAt(s,nx,ny);
   if(!n||!connectorsAlign(c,n,d))continue;
   if(n.type==='deck'){if(c.type!=='avatar')deck=true;continue;}
   if(n.type==='avatar')continue;
   if(n.owner!==p||behindAvatar(nx,ny)||!avatarPlacementAllowed(p,n,nx,ny,n.flip??defaultFlip(p,n))||!extensionAllowed(c,n,d))continue;
   const k=coord(nx,ny);
   if(!visited.has(k)){visited.add(k);queue.push([nx,ny]);}
  }
 }
 return {visited,deck,opponent:false}; // only explicit Avatar overlap scores
}
// An RPS finishes a pipeline by overlapping the OPPONENT avatar tile.
// This is a scoring action, not a persistent board replacement: the avatar
// stays in place and the round resolution handles the attacking RPS card.
export function avatarCaptureAllowed(s,p,card,x,y,flip=defaultFlip(p,card)){
 if(s.over||!isHorizontalRPS(card)||!rotations(p,card).includes(flip)||!same(x,y,AVATARS[1-p]))return false;
 const candidate={...card,owner:p,flip},visited=reachable(s,p).visited;
 return connectors(candidate).some(d=>{
  const nx=x+DIRS[d][0],ny=y+DIRS[d][1],n=tileAt(s,nx,ny),out=(d+2)%4;
  return n?.owner===p&&n.type==='limb'&&visited.has(coord(nx,ny))&&connectorsAlign(n,candidate,out)&&extensionAllowed(n,candidate,out);
 });
}
export function isLegal(s,p,card,x,y,flip=defaultFlip(p,card)){
 if(s.over||!card||![0,1].includes(p)||!Number.isSafeInteger(x)||!Number.isSafeInteger(y)||!rotations(p,card).includes(flip))return false;
 if(same(x,y,AVATARS[1-p]))return avatarCaptureAllowed(s,p,card,x,y,flip);
 if(behindAvatar(x,y)||same(x,y,DECK)||same(x,y,AVATARS[p]))return false;
 if(!avatarPlacementAllowed(p,card,x,y,flip))return false;
 const k=coord(x,y),old=s.board[k],candidate={...card,owner:p,flip};
 if(old&&old.owner!==p&&isHand(old)&&(!isHand(card)||!handWins(card.type,old.type)))return false;
 // Evaluate the pipeline without the old tile, using a separate board.
 const board={...s.board};delete board[k];
 const work={...s,board},reached=reachable(work,p).visited;
 return connectors(candidate).some(d=>{
  const nx=x+DIRS[d][0],ny=y+DIRS[d][1],n=tileAt(work,nx,ny),out=(d+2)%4;
  return n?.owner===p&&reached.has(coord(nx,ny))&&connectorsAlign(n,candidate,out)&&extensionAllowed(n,candidate,out);
 });
}
export function occupiedBounds(s){
 const points=[...AVATARS,DECK,...Object.keys(s.board).map(k=>k.split(',').map(Number))];
 return {minX:Math.min(...points.map(p=>p[0])),maxX:Math.max(...points.map(p=>p[0])),minY:Math.min(...points.map(p=>p[1])),maxY:Math.max(...points.map(p=>p[1]))};
}
export function sceneBounds(s,legal=[]){
 const b=occupiedBounds(s);for(const [x,y] of legal){b.minX=Math.min(b.minX,x);b.maxX=Math.max(b.maxX,x);b.minY=Math.min(b.minY,y);b.maxY=Math.max(b.maxY,y);}return b;
}
export function legalCells(s,p,card,flip=defaultFlip(p,card)){
 if(!card||s.over||!rotations(p,card).includes(flip))return [];
 const cells=new Map();
 for(const k of reachable(s,p).visited){
  const [x,y]=k.split(',').map(Number),parent=tileAt(s,x,y);
  if(isHand(parent))continue;
  for(const d of connectors(parent)){
   const nx=x+DIRS[d][0],ny=y+DIRS[d][1];
   if(isLegal(s,p,card,nx,ny,flip))cells.set(coord(nx,ny),[nx,ny]);
  }
 }
 return [...cells.values()].sort((a,b)=>a[1]-b[1]||a[0]-b[0]);
}
// After any reroute or tile takeover, discard cards whose connector chain no
// longer reaches their owner's Avatar. Evaluate BOTH networks against the same
// board snapshot so a removed card cannot falsely support another card.
export function discardBrokenLinks(s){
 const live=[reachable(s,0).visited,reachable(s,1).visited];
 const broken=Object.entries(s.board).filter(([key,card])=>
  (card.owner===0||card.owner===1)&&!live[card.owner].has(key));
 for(const [key,card] of broken){delete s.board[key];s.discard.push(card);}
 if(broken.length)note(s,`${broken.length} disconnected card(s) discarded after pipeline reroute: ${broken.map(([,c])=>c.name).join(', ')}.`);
 return broken.map(([key,card])=>({key,card}));
}

// Refresh both players' connectivity, but award an immediate deck draw only
// to the player who performed the move that established the connection.
// Opponent connectivity changes never transfer the draw to the opponent.
function updateLinks(s,actor){
 const previous=[...s.connected];
 for(let p=0;p<2;p++){
  const now=reachable(s,p).deck;
  if(now&&!previous[p]){
   if(p===actor){const n=draw(s,p,1);note(s,`P${p+1} activated their deck link — ${n} bonus card(s) to P${p+1}.`);}
   else note(s,`P${p+1}'s deck link became available; no opponent-turn bonus awarded.`);
  }else if(!now&&previous[p])note(s,`P${p+1}'s deck connection was broken.`);
  s.connected[p]=now;
 }
}
// Playtest discard rule: at most one voluntary discard each turn, with no
// replacement draw. Discarded cards are removed from the communal draw deck.
export function discardCard(s,index){
 if(s.over||s.discardsThisTurn>=1||!Number.isInteger(index)||index<0||index>=s.hands[s.turn].length)return false;
 const card=s.hands[s.turn].splice(index,1)[0];
 s.discard.push(card);s.discardsThisTurn++;
 note(s,`P${s.turn+1} discarded ${card.name} (${s.discardsThisTurn}/1 this turn).`);
 return true;
}
export function play(s,index,x,y,flip=defaultFlip(s.turn,s.hands[s.turn][index])){
 const p=s.turn,card=s.hands[p][index];if(!isLegal(s,p,card,x,y,flip))return false;
 if(same(x,y,AVATARS[1-p])){
  // The opponent Avatar is a scoring target, never overwritten.
  s.hands[p].splice(index,1);s.discard.push({...card,owner:p,flip});s.moves++;
  note(s,`P${p+1}: ${card.name} completed an RPS overlap on the opposing Avatar.`);
  resolvePrize(s,p);
  return true;
 }
 const k=coord(x,y),old=s.board[k];
 s.board[k]={...card,owner:p,flip};s.hands[p].splice(index,1);s.moves++;
 if(old)s.discard.push(old);
 const action=!old?'placed':old.owner===p?'replaced allied active card':isHand(old)?'won TIRE BREAK':'trumped exposed opposing limb';
 note(s,`P${p+1}: ${card.name} — ${action}.`);
 discardBrokenLinks(s);
 updateLinks(s,p);
 claimArtifact(s,p,x,y);
 return true;
}
export function endTurn(s){if(s.over)return false;s.turn=1-s.turn;s.discardsThisTurn=0;const p=s.turn;const standard=draw(s,p,s.settings.drawPerTurn);s.connected=[reachable(s,0).deck,reachable(s,1).deck];const bonus=s.connected[p]?draw(s,p,1):0;note(s,`P${p+1}'s turn. Drew ${standard} standard${bonus?` + ${bonus} deck bonus`:''} card(s).`);return true;}
export function validateDeck(){return SPECS.reduce((sum,x)=>sum+x[1],0)===48;}

// Diagnostics for a proposed card placement, including vertical extension tests.
export function placementHint(s,p,card,x,y,flip=defaultFlip(p,card)){
 if(!card)return 'Select a card.';
 if(s.over)return 'The match has ended.';
 if(!rotations(p,card).includes(flip))return 'This card has a fixed orientation.';
 if(behindAvatar(x,y))return 'Cards cannot be played directly behind an Avatar.';
 if(same(x,y,AVATARS[1-p]))return avatarCaptureAllowed(s,p,card,x,y,flip)?'Valid scoring overlap.':'Only a qualifying horizontal RPS or Boxing Glove from a connected limb can overlap the enemy Avatar.';
 if(same(x,y,DECK)||same(x,y,AVATARS[p]))return 'Your Avatar and the deck cannot be overwritten.';
 const old=s.board[coord(x,y)];
 if(old&&old.owner!==p&&isHand(old)&&card.type==='limb')return 'An opposing RPS card cannot be trumped by a limb; use a superior RPS card.';
 if(old&&old.owner!==p&&isHand(old)&&!handWins(card.type,old.type))return 'This RPS hand does not trump the defending hand.';
 if(isLegal(s,p,card,x,y,flip))return 'Valid connection.';
 if(!avatarPlacementAllowed(p,card,x,y,flip))return 'Use the default orientation beside your Avatar.';
 const candidate={...card,owner:p,flip},k=coord(x,y),board={...s.board};delete board[k];
 const visited=reachable({...s,board},p).visited;
 const ports=connectors(candidate);
 const contacts=ports.map(d=>{const nx=x+DIRS[d][0],ny=y+DIRS[d][1],neighbor=tileAt(s,nx,ny);return {d,neighbor,connected:!!neighbor&&connectors(neighbor).includes((d+2)%4),reachable:visited.has(coord(nx,ny))};});
 if(contacts.some(c=>c.connected&&c.reachable&&!connectorsAlign(c.neighbor,candidate,(c.d+2)%4)))return 'Connector height mismatch: upper and lower edge points must meet. Rotate an eligible card or choose a matching limb.';
 if(contacts.some(c=>c.connected&&!c.reachable))return 'Adjacent connector is not connected to your Avatar pipeline.';
 if(contacts.some(c=>c.neighbor&&!c.connected))return 'A neighboring card has no matching connector. Check the specific incoming edge, or rotate an elbow.';
 if(contacts.some(c=>c.connected&&c.reachable))return 'The edge matches, but this card profile is not a qualified extension. Check the connection map.';
 return 'No connected neighboring tile. Match this card to a reachable limb or your Avatar.';
}

export function inspectPlacement(s,p,card,x,y,flip=defaultFlip(p,card)){
 const candidate={...card,owner:p,flip},board={...s.board};delete board[coord(x,y)];
 const visited=reachable({...s,board},p).visited;
 const neighbors=DIRS.map(([dx,dy],d)=>{
  const nx=x+dx,ny=y+dy,n=tileAt({...s,board},nx,ny);
  return {edge:['N','E','S','W'][d],at:coord(nx,ny),card:n?.name||null,owner:n?.owner??null,
   incoming:connectorLane(candidate,d),feeder:n?connectorLane(n,(d+2)%4):null,
   aligned:!!n&&connectorsAlign(n,candidate,(d+2)%4),
   reachable:visited.has(coord(nx,ny)),qualified:!!n&&extensionAllowed(n,candidate,(d+2)%4)};
 });
 return {player:p,card:card.name,target:[x,y],rotation:effectiveRotation(candidate)*90,pins:registrationPins(candidate),legal:isLegal(s,p,card,x,y,flip),reason:placementHint(s,p,card,x,y,flip),neighbors};
}

// Insert a limb between a connected parent limb and its terminal RPS hand.
// The terminal hand is pushed one tile outward; any challenged occupant is
// resolved using the existing trump hierarchy. This is a single atomic move.
export function injectionOptions(s,p,card,flip=defaultFlip(p,card)){
 if(!card||card.type!=='limb'||s.over||!rotations(p,card).includes(flip))return [];
 const options=[],visited=reachable(s,p).visited;
 for(const [key,hand] of Object.entries(s.board)){
  if(hand.owner!==p||!isHand(hand)||!visited.has(key))continue;
  const [x,y]=key.split(',').map(Number);
  for(let d=0;d<4;d++){
   const px=x-DIRS[d][0],py=y-DIRS[d][1],parent=tileAt(s,px,py);
   if(!parent||parent.owner!==p||parent.type!=='limb'||!visited.has(coord(px,py)))continue;
   if(!connectorsAlign(parent,hand,d)||!extensionAllowed(parent,hand,d))continue;
   const newPorts=connectors({...card,owner:p,flip});
   if(!newPorts.includes((d+2)%4)||!newPorts.includes(d))continue;
   const inserted={...card,owner:p,flip};
   if(!connectorsAlign(parent,inserted,d)||!connectorsAlign(inserted,hand,d))continue;
   if(!extensionAllowed(parent,{...card,owner:p,flip},d)||!extensionAllowed({...card,owner:p,flip},hand,d))continue;
   if(!avatarPlacementAllowed(p,card,x,y,flip))continue;
   const tx=x+DIRS[d][0],ty=y+DIRS[d][1],target=tileAt(s,tx,ty);
   if(behindAvatar(tx,ty)||target?.type==='avatar'||target?.type==='deck'||!avatarPlacementAllowed(p,hand,tx,ty,hand.flip))continue;
   if(target?.owner===p)continue;
   if(target?.owner!==undefined&&target.owner!==p&&isHand(target)&&!handWins(hand.type,target.type))continue;
   // The shifted hand must retain its incoming port; any defender is
   // challenged by that hand, never by the injected limb.
   options.push({x,y,toX:tx,toY:ty,d,challenge:!!target&&target.type!=='avatar'});
  }
 }
 return options;
}
export function injectCard(s,index,option,flip=defaultFlip(s.turn,s.hands[s.turn][index])){
 const p=s.turn,card=s.hands[p][index];
 const valid=injectionOptions(s,p,card,flip).find(o=>o.x===option?.x&&o.y===option?.y&&o.toX===option?.toX&&o.toY===option?.toY);
 if(!valid)return false;
 const from=coord(valid.x,valid.y),to=coord(valid.toX,valid.toY);
 const hand=s.board[from],target=tileAt(s,valid.toX,valid.toY);
 if(target?.type==='avatar'&&target.owner!==p){
  // Avatar remains in place; the hand can reach it from the inserted cell
  // only if the insertion itself legally finishes the connection.
  return false;
 }
 if(target)s.discard.push(target);
 s.board[to]={...hand};s.board[from]={...card,owner:p,flip};
 s.hands[p].splice(index,1);s.moves++;
 note(s,`P${p+1} injected ${card.name}; ${hand.name} advanced one tile${target?' and challenged the occupant':''}.`);
 discardBrokenLinks(s);
 updateLinks(s,p);
 claimArtifact(s,p,valid.toX,valid.toY);
 return true;
}
// Claim only following a successful legal move and a surviving connected card.
function claimArtifact(s,p,x,y){
 const a=artifactAt(s,x,y);
 if(!a||s.over||s.board[coord(x,y)]?.owner!==p||!reachable(s,p).visited.has(coord(x,y)))return;
 a.owner=p;const n=collected(s,p).length;
 note(s,`P${p+1} collected ${artifactInfo(a.id).name}! (${n}/${ARTIFACT_GOAL} artifacts)`);
 if(n>=ARTIFACT_GOAL){s.over=true;note(s,`PLAYER ${p+1} WINS THE TREASURE HUNT!`)}
}
function resolvePrize(s,p){
 s.score[p]++;note(s,`P${p+1} captured a Prize with a terminal RPS! (${s.score[p]}/2)`);
 s.discard.push(...Object.values(s.board));s.board={};s.connected=[false,false];
 if(s.score[p]>=2){s.over=true;note(s,`PLAYER ${p+1} WINS THE MATCH!`);}
 else{s.round++;s.turn=p;s.discardsThisTurn=0;const n=draw(s,p,s.settings.drawPerTurn);note(s,`Round ${s.round}. P${p+1} starts and draws ${n} card(s).`);}
}
// Ordered batch previews execute the same moves on a disposable copy. A prize
// may only occur on the last step; no queued card is silently left unplayed.
function sequenceCards(s,selections){
 if(!Array.isArray(selections)||!selections.length||selections.length>8||s.over)return null;
 const hand=s.hands[s.turn],ids=new Set(),cards=[];
 for(const sel of selections){
  const c=hand[sel?.index];
  if(!Number.isInteger(sel?.index)||!c||ids.has(c.id)||!rotations(s.turn,c).includes(sel.flip))return null;
  ids.add(c.id);cards.push(c);
 }
 return cards;
}
export function planSequence(s,selections,maxPlans=16){
 const cards=sequenceCards(s,selections);if(!cards)return [];
 const plans=[],p=s.turn;let visits=0;
 function recurse(work,step,steps,last){
  if(plans.length>=maxPlans||visits++>=10000)return;
  if(step===cards.length){plans.push(steps);return;}
  if(work.over||work.round!==s.round)return;
  const sel=selections[step],card=cards[step],i=work.hands[p].findIndex(c=>c.id===card.id);
  if(i<0)return;
  for(const [x,y] of legalCells(work,p,card,sel.flip)){
   if(last&&Math.abs(x-last[0])+Math.abs(y-last[1])!==1)continue;
   if(steps.some(v=>v.x===x&&v.y===y))continue;
   const next=structuredClone(work);
   if(play(next,i,x,y,sel.flip))recurse(next,step+1,[...steps,{index:sel.index,flip:sel.flip,x,y}],[x,y]);
   if(plans.length>=maxPlans||visits>=10000)break;
  }
 }
 recurse(s,0,[],null);return plans;
}
export function playSequence(s,selections,steps){
 const cards=sequenceCards(s,selections);
 if(!cards||!Array.isArray(steps)||steps.length!==cards.length)return false;
 const work=structuredClone(s),p=s.turn,used=new Set();
 for(let i=0;i<steps.length;i++){
  const step=steps[i],sel=selections[i],last=steps[i-1];
  if(!step||step.index!==sel.index||step.flip!==sel.flip||used.has(coord(step.x,step.y))||work.over||work.round!==s.round||
    (last&&Math.abs(step.x-last.x)+Math.abs(step.y-last.y)!==1))return false;
  const current=work.hands[p].findIndex(c=>c.id===cards[i].id);
  if(current<0||!play(work,current,step.x,step.y,step.flip))return false;
  used.add(coord(step.x,step.y));
 }
 Object.assign(s,work);return true;
}
