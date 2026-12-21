import {collected,artifactInfo,rarityInfo} from './artifacts.js';
// Presentation-only dialogs, rule tabs and match feedback.
(()=>{
 const $=id=>document.getElementById(id);
 const pause=()=>window.dispatchEvent(new Event('naivete:pause'));
 for(const [open,dialog,close] of [['helpBtn','help','closeHelp'],['toggleStats','statsSidebar','closeStats'],['toggleLog','logSidebar','closeLog']]){
  $(open).addEventListener('click',()=>{if(!$(dialog).open){$(dialog).showModal();pause()}});
  $(close).addEventListener('click',()=>$(dialog).close());
 }
 document.querySelectorAll('[data-rule-tab]').forEach(btn=>btn.addEventListener('click',()=>{
  const chosen=btn.dataset.ruleTab;
  document.querySelectorAll('[data-rule-tab]').forEach(el=>el.setAttribute('aria-selected',String(el===btn)));
  document.querySelectorAll('[data-rule-panel]').forEach(el=>el.hidden=el.dataset.rulePanel!==chosen);
 }));
 let previous=null,flashTimer=null,boardSigns=new Map();
 function update(){
  const s=window.NaiveteGame?.getState();if(!s)return;
  const flash=$('prizeFlash'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(previous&&s.score.some((v,i)=>v>previous.score[i])&&s.moves>=previous.moves){
   const p=s.score.findIndex((v,i)=>v>previous.score[i]);
   clearTimeout(flashTimer);
   flash.hidden=true;
   if(!s.over){
    flash.textContent=(p===0?'CYAN':'PINK')+' CAPTURES A PRIZE!';
    flash.hidden=false;void flash.offsetWidth;
    flashTimer=setTimeout(()=>flash.hidden=true,1650);
   }
   }else if(previous&&s.moves>previous.moves&&[0,1].some(p=>collected(s,p).length>previous.treasures[p])){
   const p=[0,1].find(p=>collected(s,p).length>previous.treasures[p]),found=collected(s,p).filter(a=>!previous.claimed.includes(a.id));
   clearTimeout(flashTimer);flash.hidden=true;
   if(!s.over){flash.textContent=(p===0?'CYAN':'PINK')+' FOUND '+found.map(a=>{const item=artifactInfo(a.id);return (item.rarity==='common'?'':rarityInfo(item.rarity).label.toUpperCase()+' · ')+item.name.toUpperCase()}).join(' + ')+'!';flash.hidden=false;void flash.offsetWidth;flashTimer=setTimeout(()=>flash.hidden=true,1650)}
  }else if(previous&&(s.moves<previous.moves||s.score.some((v,i)=>v<previous.score[i]))){clearTimeout(flashTimer);flash.hidden=true;boardSigns.clear()}
  if(!reduced&&previous&&previous.turn!==s.turn&&!s.over)$('turnLabel').animate([{opacity:.4,transform:'translateY(-3px)'},{opacity:1,transform:'translateY(0)'}],{duration:230});
  const current=new Map();
  $('board').querySelectorAll('.cell.occupied').forEach(cell=>{
   const tile=cell.querySelector('.tile'),key=cell.dataset.x+','+cell.dataset.y;
   if(!tile)return;const signature=tile.className+'|'+tile.querySelector('.tile-foot')?.textContent+'|'+tile.querySelector('img')?.getAttribute('style');
   current.set(key,signature);
   if(!reduced&&previous&&s.moves>previous.moves&&boardSigns.get(key)!==signature)tile.animate([{opacity:.35,transform:'scale(.8)'},{opacity:1,transform:'scale(1.04)',offset:.7},{opacity:1,transform:'scale(1)'}],{duration:260});
  });
  boardSigns=current;previous={score:[...s.score],turn:s.turn,moves:s.moves,treasures:[collected(s,0).length,collected(s,1).length],claimed:(s.artifacts||[]).filter(a=>a.owner!==null).map(a=>a.id)};
 }
 window.addEventListener('naivete:state-reset',()=>{previous=null;boardSigns.clear();clearTimeout(flashTimer);$('prizeFlash').hidden=true});
 window.addEventListener('naivete:ready',update);window.addEventListener('naivete:render',update);
})();
