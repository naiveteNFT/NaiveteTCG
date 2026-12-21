import {artifactAt,artifactInfo,collected,matchWinner,winReason,rarityInfo} from './artifacts.js';
import {artifactArt,rarityTag} from './artifact-view.js';
import {AVATARS,coord,same,connectors,registrationPins,inspectPlacement,effectiveRotation,defaultFlip,canRotate,isRotated,createGame,tileAt,legalCells,sceneBounds,occupiedBounds,play,endTurn,discardCard,placementHint,injectionOptions,injectCard,planSequence,playSequence} from './engine.js';
import {fitBoardViewport,boardDisplayBounds,fanHandViewport,fanHandPoses,handPageInfo,MIN_BOARD_ZOOM,MAX_BOARD_ZOOM} from './viewport.js';

const $=id=>document.getElementById(id);
const packName=p=>p===0?'CYAN':'PINK';
const helpOpen=()=>[...document.querySelectorAll('dialog')].some(d=>d.open);
const locked=c=>!canRotate(c);
let state,selected=-1,flip=0,mode='normal',queue=[],plans=[],planIndex=0;
let zoom=1,boardSize={cols:1,rows:3},handPage=0,handCapacity=1,lastHandPlayer=null;
let sceneExtent=null;
let art={},cardBacks={},logClearedAt=null,previousHands=null;
const canAct=()=>!!state&&!state.over&&window.NaiveteGame?.canInteract?.()!==false;
const rotationLabel=(card,p,f)=>locked(card)?'FIXED':isRotated({...card,owner:p,flip:f})?'↻ 180°':'↻ 0°';
function vector(c){
 const points=registrationPins(c);
 return `<svg viewBox="0 0 60 80" aria-hidden="true"><circle cx="30" cy="40" r="9" fill="#ffda76" stroke="#182532" stroke-width="2"/>${points.map(pin=>`<path d="M30 40 L${pin.x*.6} ${pin.y*.8}" stroke="#f6d276" stroke-width="10" stroke-linecap="round"/>`).join('')}<circle cx="30" cy="40" r="5" fill="#fff3c1"/></svg>`;
}
function assetPath(c){
 const key=c.type==='avatar'?`avatar-p${c.owner+1}`:c.type==='deck'?'deck':c.name.toLowerCase().replaceAll(' ','-');
 if(c.type==='avatar'&&c.owner===1&&$('pinkAvatar').value==='2')return './assets/pink/avatar2.webp';
 return art[c.owner===1?'pink':'cyan']?.[key]||null;
}
function artwork(c){
 const path=c.type==='deck'?(cardBacks.cyan||assetPath(c)):assetPath(c);
 return path?`<img class="card-art" src="${path}" alt="" draggable="false" style="transform:rotate(${effectiveRotation(c)*90}deg)" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><span class="art-fallback" hidden>${vector(c)}</span>`:vector(c);
}
function registration(c){return window.NaiveteRegistration?.overlay(c,effectiveRotation(c),registrationPins(c))||''}
function status(text){$('message').textContent=text;$('message').title=text}
function renderMatch(){
 const p=state.turn;
 document.body.dataset.activePack=p===0?'cyan':'pink';
 for(let i=0;i<2;i++){
  $('score'+i).innerHTML=`${state.score[i]} <small>/ 2</small>`;
  $('prizes'+i).innerHTML=Array.from({length:2},(_,n)=>`<span class="prize-token${state.score[i]>n?' earned':''}" aria-hidden="true">★</span>`).join('');
  $('prizes'+i).setAttribute('aria-label',`${state.score[i]} of 2 Prizes captured`);
  const treasure=$('treasure'+i);treasure.hidden=!state.artifacts?.length;
  treasure.textContent='💎 '+collected(state,i).length+'/3';treasure.setAttribute('aria-label',collected(state,i).length+' of 3 artifacts collected');
  $('handCount'+i).textContent=`${state.hands[i].length} cards`;
  $('player'+i).classList.toggle('active',p===i&&!state.over);
 }
 $('round').textContent=String(state.round).padStart(2,'0');
 $('deckCount').textContent=state.deck.length;
 $('discardCount').textContent=state.discard.length;
 const connected=state.connected.map((v,i)=>v?`P${i+1}`:'').filter(Boolean).join('+');
 $('links').textContent=connected||'—';
 $('drawStatus').textContent=state.over?'Match complete.':`${packName(p)} · ${state.hands[p].length} cards in hand · +${state.settings.drawPerTurn} standard start-of-turn draw. ${connected?'Deck link: '+connected+'.':'No active deck link.'}`;
 $('turnLabel').textContent=state.over?`${packName(matchWinner(state))} WINS!`:`${packName(p)}’S TURN`;
 $('pinkPortrait').src=`./assets/pink/avatar${$('pinkAvatar').value==='2'?2:1}.webp`;
 $('matchResult').hidden=!state.over;
 $('winnerLabel').textContent=state.over?`${packName(matchWinner(state))} WINS! · ${winReason(state)==='artifacts'?'3 artifacts':'2 Prizes'}`:'';
}
function applyCamera(){
 const sc=$('boardScroll'),board=$('board');
 const {tileWidth,tileHeight,gap,padding}=fitBoardViewport(sc.clientWidth,sc.clientHeight,boardSize.cols,boardSize.rows,zoom);
 board.style.setProperty('--tile-w',tileWidth+'px');
 board.style.setProperty('--tile-h',tileHeight+'px');
 board.style.setProperty('--tile-gap',gap+'px');
 board.style.setProperty('--board-padding',padding/2+'px');
 board.dataset.micro=String(tileWidth<6);
 $('zoomLabel').textContent=Math.round(zoom*100)+'%';
 $('zoomOut').disabled=zoom<=MIN_BOARD_ZOOM;
 $('zoomIn').disabled=zoom>=MAX_BOARD_ZOOM;
}
function centerBoard(){
 const sc=$('boardScroll');
 sc.scrollTo({left:0,top:0,behavior:'instant'});
}
function setZoom(n){
 zoom=Math.max(MIN_BOARD_ZOOM,Math.min(MAX_BOARD_ZOOM,n));
 applyCamera();centerBoard();
}
function renderBoard(card){
 const p=state.turn,board=$('board');
 const injections=mode==='inject'&&card?injectionOptions(state,p,card,flip):[];
 const positions=mode==='inject'?injections.map(v=>[v.x,v.y]):mode==='batch'?[]:card?legalCells(state,p,card,flip):[];
 const legal=new Set(positions.map(v=>coord(...v)));
 const route=mode==='batch'&&plans.length?plans[planIndex]:[];
 const destinations=mode==='inject'?injections.map(v=>[v.toX,v.toY]):[];
 const destinationKeys=new Set(destinations.map(v=>coord(...v)));
 const candidates=route.length?route.map(v=>[v.x,v.y]):[...positions,...destinations];
 const diagnostic=!!window.NaiveteRegistration?.active?.();
 if(diagnostic&&card&&mode==='normal'){for(const [x,y] of [...AVATARS,...Object.keys(state.board).map(k=>k.split(',').map(Number))])for(const [dx,dy] of [[0,-1],[1,0],[0,1],[-1,0]])candidates.push([x+dx,y+dy])}
 const occupied=occupiedBounds(state),sc=$('boardScroll');
 sceneExtent=sceneBounds(state,[...candidates,...(state.artifacts||[]).filter(a=>a.owner===null).map(a=>[a.x,a.y])]);
 const bounds=boardDisplayBounds(sceneExtent,sc.clientWidth,sc.clientHeight);
 boardSize={cols:bounds.maxX-bounds.minX+1,rows:bounds.maxY-bounds.minY+1};
 board.style.gridTemplateColumns=`repeat(${boardSize.cols},var(--tile-w))`;
 board.style.gridTemplateRows=`repeat(${boardSize.rows},var(--tile-h))`;
 $('gridStatus').textContent=`${occupied.maxX-occupied.minX+1} × ${occupied.maxY-occupied.minY+1}`;
 $('gridStatus').title=`Occupied extent · viewing ${boardSize.cols} × ${boardSize.rows}`;
 board.setAttribute('aria-rowcount',boardSize.rows);board.setAttribute('aria-colcount',boardSize.cols);
 const fragment=document.createDocumentFragment();
 for(let y=bounds.minY;y<=bounds.maxY;y++)for(let x=bounds.minX;x<=bounds.maxX;x++){
  const c=tileAt(state,x,y),k=coord(x,y),cell=document.createElement('div');
  const a=artifactAt(state,x,y),allowed=legal.has(k),step=route.findIndex(v=>v.x===x&&v.y===y);
  cell.className='cell'+(allowed||step>=0?' legal':'')+(c?' occupied':'');
  cell.dataset.x=String(x);cell.dataset.y=String(y);
  // A stable decorative paving color, independent of board resizing and rules.
  cell.dataset.paving=String(((x+2*y)%4+4)%4);
  cell.setAttribute('role','gridcell');
  const capture=(allowed||step>=0)&&same(x,y,AVATARS[1-p]);
  if(capture)cell.classList.add('capture-target');
  cell.setAttribute('aria-label',`Column ${x}, row ${y}${c?', '+c.name:''}${capture?', Prize target':allowed?', legal move':''}${step>=0?', step '+(step+1):''}`);
  if(step>=0){cell.dataset.step=String(step+1);cell.classList.add('preview-only')}
  if(destinationKeys.has(k)&&!allowed){cell.classList.add('injection-preview');cell.title='Possible advanced Hand destination';}
  if(c){
   const cls=c.type==='avatar'?`avatar${c.owner}`:c.type==='deck'?'deck-tile':`owner${c.owner}`;
   const top=c.type==='avatar'?`P${c.owner+1}`:c.type==='deck'?`DECK · ${state.deck.length}`:c.type.toUpperCase();
   cell.innerHTML=`<div class="tile ${cls}">${artwork(c)}${registration(c)}<span class="tile-head">${top}</span><span class="tile-foot">${c.name}</span></div>`;
  }
  if(step>=0&&!c){const planned=route[step],preview=state.hands[p][planned.index];if(preview)cell.innerHTML=`<div class="tile planned-card owner${p}">${artwork({...preview,owner:p,flip:planned.flip})}${registration({...preview,owner:p,flip:planned.flip})}<span class="tile-foot">${preview.name}</span></div>`;}
  if(a){
   const item=artifactInfo(a.id),marker=document.createElement('span');
   const rarity=rarityInfo(item.rarity);
   marker.className='artifact-marker rarity-'+item.rarity;marker.append(artifactArt(item),rarityTag(item));marker.title=item.name+' · '+rarity.label+' — build a legal card here to collect';
   marker.setAttribute('aria-hidden','true');cell.title=item.name+' · '+rarity.label+' — build a legal card here to collect';cell.append(marker);cell.classList.add('artifact-cell');cell.dataset.artifactRarity=item.rarity;
   cell.setAttribute('aria-label',cell.getAttribute('aria-label')+', '+rarity.label+' artifact: '+item.name);
  }
  if(allowed){
   cell.tabIndex=0;
   const action=()=>{if(diagnostic&&card&&mode==='normal')window.NaiveteRegistration?.report?.(inspectPlacement(state,p,card,x,y,flip));return mode==='inject'?injectAt(x,y):placeCard(x,y)};
   cell.addEventListener('click',action);
   cell.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();action()}});
  }else if(diagnostic&&card&&mode==='normal'){
   cell.classList.add('diagnostic-target');cell.tabIndex=0;
   const inspect=()=>{const trace=inspectPlacement(state,p,card,x,y,flip);window.NaiveteRegistration?.report?.(trace);status('Check: '+trace.reason)};
   cell.addEventListener('click',inspect);cell.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();inspect()}});
  }
  fragment.append(cell);
 }
 board.replaceChildren(fragment);applyCamera();
 return {legalCount:legal.size,injections};
}
function renderHand(followSelection=false){
 if(!state)return;
 const p=state.turn,hand=$('hand'),windowEl=$('handWindow'),cards=state.hands[p];
 if(lastHandPlayer!==p){handPage=0;lastHandPlayer=p}
 const computed=getComputedStyle($('floatingDock'));
 const desired=parseFloat(computed.getPropertyValue('--card-h'))||windowEl.clientHeight-8;
 // Computed custom properties may contain clamp(); card height is always
 // bounded by the actual hand viewport rather than parsing the formula.
 const gap=parseFloat(getComputedStyle(hand).gap)||7;
 const geom=fanHandViewport(windowEl.clientWidth,windowEl.clientHeight,Number.isFinite(desired)?desired:windowEl.clientHeight-8,gap,{flat:!!window.NaiveteRegistration?.active?.()});
 if(followSelection&&selected>=0&&geom.capacity!==handCapacity)handPage=Math.floor(selected/geom.capacity);
 handCapacity=geom.capacity;
 const page=handPageInfo(cards.length,handCapacity,handPage);handPage=page.page;
 hand.dataset.fan=String(geom.fan);
 const poses=fanHandPoses(geom,page.end-page.start);
 hand.style.setProperty('--actual-card-w',geom.cardWidth+'px');hand.style.setProperty('--actual-card-h',geom.cardHeight+'px');
 $('handPage').textContent=`${page.page+1} / ${page.pages}`;
 $('handPage').title=cards.length?`Cards ${page.start+1}–${page.end} of ${cards.length}`:'Empty hand';
 $('handPrev').disabled=page.page===0;$('handNext').disabled=page.page>=page.pages-1;
 $('emptyHand').hidden=cards.length>0;
 const focusedId=document.activeElement?.dataset?.cardId;
 const fragment=document.createDocumentFragment();
 for(let i=page.start;i<page.end;i++){
  const c=cards[i],q=queue.find(v=>v.index===i),qi=queue.findIndex(v=>v.index===i);
  const shownFlip=q?.flip??(selected===i?flip:defaultFlip(p,c));
  const btn=document.createElement('button');
  btn.type='button';btn.dataset.cardId=c.id;btn.dataset.name=c.name;btn.dataset.handIndex=String(i);
  btn.className='card'+(selected===i?' selected':'')+(q?' queued':'');
  if(geom.fan){const pose=poses[i-page.start];btn.style.setProperty('--fan-x',pose.x+'px');btn.style.setProperty('--fan-y',pose.y+'px');btn.style.setProperty('--fan-angle',pose.angle+'deg');btn.style.setProperty('--fan-lift',geom.lift+'px');btn.style.setProperty('--fan-order',String(i-page.start+1));}
  btn.setAttribute('aria-pressed',String(selected===i||!!q));
  btn.setAttribute('aria-label',`${c.name}, ${rotationLabel(c,p,shownFlip)}${q?', queued '+(qi+1):''}`);
  btn.title=c.name+' · '+rotationLabel(c,p,shownFlip);
  btn.disabled=!canAct();
  const visual={...c,owner:p,flip:shownFlip};
  btn.innerHTML=`<span class="name">${c.name}</span>${artwork(visual)}${registration(visual)}${q?`<span class="queue-number">${qi+1}</span>`:''}<span class="rotation-indicator">${locked(c)?'FIXED':selected===i||q?rotationLabel(c,p,shownFlip):'↻'}</span>`;
  btn.onclick=()=>{
   if(!canAct())return;
   if(mode==='batch'){
    const existing=queue.findIndex(v=>v.index===i);
    if(existing>=0)queue.splice(existing,1);
    else if(queue.length<8)queue.push({index:i,flip:defaultFlip(p,c)});
    else{status('The sequence queue holds at most eight cards. Remove one to add another.');return}
    plans=[];planIndex=0;
   }else if(selected===i){if(!locked(c))flip=1-flip}
   else {selected=i;flip=defaultFlip(p,c)}
   render();
  };
  fragment.append(btn);
 }
 hand.replaceChildren(fragment);
 if(focusedId){const focused=[...hand.children].find(el=>el.dataset.cardId===focusedId);focused?.focus({preventScroll:true})}
}
function renderActions(card,legalCount){
 const interactive=canAct(),p=state.turn;
 const batch=mode==='batch',inject=mode==='inject';
 $('floatingDock').dataset.mode=mode;$('modeChip').textContent=batch?'PLAN':inject?'EXTEND':'PLAY';
 $('sequenceControls').hidden=!batch&&!inject;
 const queueNames=queue.map((q,i)=>`${i+1}. ${state.hands[p][q.index]?.name||'?'}${isRotated({...state.hands[p][q.index],owner:p,flip:q.flip})?' ↻':''}`);
 $('modeLabel').textContent=batch?`${queue.length}/8 queued${plans.length?' · Route '+(planIndex+1)+'/'+plans.length:''}`:'Injection mode · choose a Limb';
 $('modeLabel').title=queueNames.join('\n');
 const summary=$('queueSummary');summary.hidden=!batch||!queue.length;
 summary.replaceChildren(...queue.map((q,i)=>{
  const c=state.hands[p][q.index],b=document.createElement('button');
  b.type='button';b.className='queue-chip';b.textContent=(i+1)+' · '+c.name.replace('Horizontal','H').replace('Vertical','V').replace('Left','L').replace('Right','R').replace(' Hand','').replace('Boxing Glove','Glove');
  b.title=queueNames[i]+' · remove';b.setAttribute('aria-label','Remove '+queueNames[i]);b.disabled=!interactive;
  b.onclick=()=>{queue.splice(i,1);plans=[];planIndex=0;render()};return b
 }));
 for(const id of ['planBtn','nextPlanBtn','commitBtn','rotateQueueBtn'])$(id).hidden=!batch;
 $('rotateQueueBtn').disabled=!interactive||!queue.length||locked(state.hands[p][queue.at(-1)?.index]);
 $('planBtn').disabled=!interactive||queue.length<2;
 $('nextPlanBtn').disabled=!interactive||plans.length<2;
 $('commitBtn').disabled=!interactive||!plans.length;
 for(const [id,active] of [['injectBtn',inject],['batchBtn',batch]]){
  $(id).classList.toggle('active-mode',active);$(id).setAttribute('aria-pressed',String(active));$(id).disabled=!interactive;
 }
 $('handTitle').textContent=`${packName(p)} · ${state.hands[p].length} CARDS`;
 $('rotateBtn').disabled=!interactive||(!batch&&(!card||locked(card)))||(batch&&(!queue.length||locked(state.hands[p][queue.at(-1)?.index])));
 $('discardBtn').disabled=!interactive||!card||batch||state.discardsThisTurn>=1;
 $('endBtn').disabled=!interactive;
 if(state.over)status('Match complete! '+(winReason(state)==='artifacts'?'Three artifacts collected.':'Two Prizes captured.')+' Play again from the field or menu.');
 else if(!interactive)status('Computer is playing… Your turn is coming!');
 else if(batch)status(plans.length?`Plan ${planIndex+1}/${plans.length} · Tap Play route to play these cards!`:'Pick 2–8 cards in order, then tap Preview.');
 else if(inject)status(card?legalCount?'Tap a glowing hand to extend it!':'No space to extend. Try another card.':'Pick an arm card to extend a hand.');
 else if(card){
  status(legalCount?'Tap a gold spot to play your card! ★ Prize · 💎 artifact.':locked(card)?'No match for this card yet. Pick another card.':'No match yet. Tap Turn or pick another card.');
 }else status(state.artifacts?.length?'Pick a card! Build to 💎 treasures or score 2 Prizes.':'Pick a card! Then tap a glowing gold spot.');
}
function renderLog(){
 const end=logClearedAt===null?25:state.events.includes(logClearedAt)?Math.min(25,state.events.indexOf(logClearedAt)):25;
 $('log').replaceChildren(...state.events.slice(0,end).map(event=>{const el=document.createElement('div');el.className='log-entry';el.textContent=event;return el}));
}
function render(){
 renderMatch();
 const card=canAct()&&selected>=0?state.hands[state.turn][selected]:null;
 const {legalCount}=renderBoard(card);
 renderActions(card,legalCount);
 applyCamera();
 renderHand(true);renderLog();checkDrawAnimations();
 window.dispatchEvent(new Event('naivete:render'));
}
function injectAt(x,y){
 if(!canAct()||selected<0)return;
 const option=injectionOptions(state,state.turn,state.hands[state.turn][selected],flip).find(o=>o.x===x&&o.y===y);
 if(option&&injectCard(state,selected,option,flip)){selected=-1;flip=0;render()}
}
function clearMode(){mode='normal';queue=[];plans=[];planIndex=0;selected=-1;flip=0;render()}
function placeCard(x,y){
 if(!canAct()||selected<0)return;
 if(play(state,selected,x,y,flip)){selected=-1;flip=0;render()}
}
function newMatch(){
 window.dispatchEvent(new Event('naivete:state-reset'));
 previousHands=null;logClearedAt=null;handPage=0;lastHandPlayer=null;zoom=1;
 state=createGame({handSize:Number($('startingHand').value),drawPerTurn:Number($('drawMode').value),artifactHunt:$('treasureMode').value==='on'});
 clearMode();requestAnimationFrame(centerBoard);
}
function rotateSelection(){
 if(!canAct())return;
 if(mode==='batch'){
  const q=queue.at(-1);
  if(q&&!locked(state.hands[state.turn][q.index])){q.flip=1-q.flip;plans=[];planIndex=0;render()}
 }else if(selected>=0&&!locked(state.hands[state.turn][selected])){flip=1-flip;render()}
}
function advanceHand(delta){
 handPage+=delta;renderHand();
 window.NaiveteRegistration?.refresh?.();
}
function preferenceChanged(ui){window.dispatchEvent(new CustomEvent('naivete:preferences',{detail:ui}));render()}
$('pinkAvatar').onchange=()=>preferenceChanged({pinkAvatar:$('pinkAvatar').value});
$('startingHand').onchange=()=>preferenceChanged({handSize:Number($('startingHand').value)});
$('treasureMode').onchange=()=>preferenceChanged({treasure:$('treasureMode').value==='on'});
$('drawMode').onchange=()=>preferenceChanged({drawPerTurn:Number($('drawMode').value)});
$('discardBtn').onclick=()=>{if(canAct()&&mode!=='batch'&&selected>=0&&discardCard(state,selected)){selected=-1;flip=0;render()}};
$('rotateBtn').onclick=rotateSelection;
$('endBtn').onclick=()=>{if(canAct()&&endTurn(state))clearMode()};
$('zoomIn').onclick=()=>setZoom(zoom+.25);
$('zoomOut').onclick=()=>setZoom(zoom-.25);
$('centerBtn').onclick=()=>{zoom=1;applyCamera();centerBoard()};
$('handPrev').onclick=()=>advanceHand(-1);
$('handNext').onclick=()=>advanceHand(1);
$('playAgainBtn').onclick=()=>{$('menuBtn').click();$('menuRestart').click()};
$('clearLog').onclick=()=>{logClearedAt=state.events[0]??null;renderLog()};
$('injectBtn').onclick=()=>{if(!canAct())return;mode=mode==='inject'?'normal':'inject';queue=[];plans=[];planIndex=0;/* Keep selected card and its current rotation */render()};
$('batchBtn').onclick=()=>{if(!canAct())return;if(mode==='batch'){clearMode();return}mode='batch';queue=[];plans=[];planIndex=0;selected=-1;flip=0;render()};
$('planBtn').onclick=()=>{if(!canAct())return;plans=planSequence(state,queue,30);planIndex=0;render();if(!plans.length)status('No complete legal route. Check connector directions and occupancy; nothing was consumed.')};
$('nextPlanBtn').onclick=()=>{if(canAct()&&plans.length){planIndex=(planIndex+1)%plans.length;render()}};
$('commitBtn').onclick=()=>{if(!canAct()||!plans.length)return;if(playSequence(state,queue,plans[planIndex]))clearMode();else{plans=[];render();status('This route is no longer legal. Preview again; no cards were consumed.')}};
$('rotateQueueBtn').onclick=rotateSelection;
$('cancelModeBtn').onclick=clearMode;

document.addEventListener('keydown',e=>{
 if(!canAct()||helpOpen()||!$('quitScreen').hidden||e.target.matches('select,input,textarea,[contenteditable]'))return;
 if(e.key.toLowerCase()==='r'&&!e.repeat){e.preventDefault();rotateSelection()}
 if(e.key==='Escape'){clearMode()}
 if(e.code==='Space'&&!e.repeat&&!e.target.closest('button,[role=gridcell],a')){e.preventDefault();if(endTurn(state))clearMode()}
});

function setupCamera(){
 const sc=$('boardScroll');
 const observer=new ResizeObserver(entries=>{
  for(const entry of entries){
   if(entry.target===sc){
    // Rebuild spare printed slots only if the resize changes the display
    // extent; card state, selection and the set of legal moves are untouched.
    const next=sceneExtent&&boardDisplayBounds(sceneExtent,sc.clientWidth,sc.clientHeight);
    if(next&&(next.maxX-next.minX+1!==boardSize.cols||next.maxY-next.minY+1!==boardSize.rows)){
     const focused=document.activeElement,xy=focused?.dataset;
     const card=canAct()&&selected>=0?state.hands[state.turn][selected]:null;
     renderBoard(card);
     if(xy?.x!==undefined&&xy?.y!==undefined){
      const replacement=$('board').querySelector('[data-x="'+xy.x+'"][data-y="'+xy.y+'"]');
      if(replacement?.tabIndex===0)replacement.focus?.({preventScroll:true});
     }
    }else applyCamera();
    centerBoard();
   }
   else renderHand(true);
  }
  window.NaiveteRegistration?.refresh?.();
 });
 observer.observe(sc);observer.observe($('handWindow'));
}
async function loadAssets(){
 try{
  const res=await fetch('./assets/manifest.json');
  if(res.ok){const json=await res.json();art=json.cardsByPack||{};cardBacks=json.cardBacks||{};render()}
 }catch{/* Placeholder vectors retain playability if fetching assets fails. */}
}
function checkDrawAnimations(){
 const current=state.hands.map(hand=>hand.map(c=>c.id));
 if(previousHands&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const p=state.turn,prior=new Set(previousHands[p]),incoming=current[p].filter(id=>!prior.has(id));
  if(incoming.length)requestAnimationFrame(()=>animateDraws(incoming,p));
 }
 previousHands=current;
}
function animateDraws(newIds,player){
 const source=$('board').querySelector('[data-x="0"][data-y="0"]')||$('deckStack');
 const target=$('hand').lastElementChild||$('handWindow');
 const a=source.getBoundingClientRect(),b=target.getBoundingClientRect();
 const sx=a.left+a.width/2,sy=a.top+a.height/2,dx=b.left+b.width/2-sx,dy=b.top+b.height/2-sy;
 for(const [i] of newIds.slice(0,5).entries()){
  const ghost=document.createElement('div');ghost.className='flying-card';
  ghost.style.backgroundImage=`url("${cardBacks[player===0?'cyan':'pink']||'./assets/cyan/card_back.webp'}")`;
  ghost.style.left=(sx-27)+'px';ghost.style.top=(sy-37)+'px';document.body.append(ghost);
  const anim=ghost.animate([{transform:'translate(0,0) scale(.65) rotate(-8deg)',opacity:1},{transform:`translate(${dx}px,${dy}px) scale(.8) rotate(8deg)`,opacity:0}],{duration:550,delay:i*80,easing:'ease-in-out',fill:'forwards'});
  anim.onfinish=()=>ghost.remove();anim.oncancel=()=>ghost.remove();
 }
 source.classList.remove('draw-flash');void source.offsetWidth;source.classList.add('draw-flash');
}
newMatch();setupCamera();loadAssets();
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{});
window.NaiveteGame={
 effectiveRotation,getState:()=>state,
 loadState:next=>{window.dispatchEvent(new Event('naivete:state-reset'));state=structuredClone(next);previousHands=null;logClearedAt=null;handPage=0;lastHandPlayer=null;zoom=1;clearMode();requestAnimationFrame(centerBoard)},
 newGame:newMatch,
 getSettings:()=>({handSize:Number($('startingHand').value),drawPerTurn:Number($('drawMode').value),pinkAvatar:$('pinkAvatar').value,treasure:$('treasureMode').value==='on'}),
 applySettings:cfg=>{if(cfg.handSize!=null)$('startingHand').value=String(cfg.handSize);if(cfg.drawPerTurn!=null)$('drawMode').value=String(cfg.drawPerTurn);if(cfg.treasure!=null)$('treasureMode').value=cfg.treasure?'on':'off';if(cfg.pinkAvatar!=null)$('pinkAvatar').value=String(cfg.pinkAvatar);render()},
 clearSelection:clearMode,render
};
window.addEventListener('naivete:registration',()=>render());
window.dispatchEvent(new Event('naivete:ready'));
