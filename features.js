import {endTurn,discardCard} from './engine.js';
import {chooseMove,applyMove} from './ai.js';
import {validateSave,normalizeConfig,defaultConfig} from './saves.js';
const $=id=>document.getElementById(id);
const KEY='naivete:v2.3:autosave', SLOTS='naivete:v2.3:slots', CFG='naivete:v2.3:config';
let api=null,config={...defaultConfig},restoring=false,busy=false,aiTimer=null,menuPage='home',quit=false;
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
const write=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true}catch(e){notice('Storage unavailable: '+e.message);return false}};
const notice=msg=>{if($('menuNotice'))$('menuNotice').textContent=msg};
const storedSlots=()=>{const slots=read(SLOTS,[]);return Array.isArray(slots)?slots.filter(x=>x&&typeof x==='object'):[]};
function snapshot(){return {version:2,savedAt:new Date().toISOString(),state:structuredClone(api.getState()),config:{...config},ui:api.getSettings()}}
function autosave(){if(!api||restoring)return;if(!config.autosave){$('saveState').textContent='Autosave off';return}const ok=write(KEY,snapshot());$('saveState').textContent=ok?'Autosaved locally':'Autosave failed'}
function restore(data){
 let checked;try{checked=validateSave(data)}catch(e){notice(e.message);return false}
 restoring=true;clearTimeout(aiTimer);aiMoves=0;
 try{config=checked.config;write(CFG,config);api.applySettings(checked.ui);api.loadState(checked.state)}
 finally{restoring=false}
 autosave();scheduleAI();return true;
}
function openMenu(page='home'){clearTimeout(aiTimer);menuPage=page;document.querySelectorAll('.menu-tabs button').forEach(b=>b.classList.toggle('menu-active',b.id==='menu'+({home:'Resume',new:'New',restart:'Restart',save:'Save',load:'Load',settings:'Settings'}[page]||'')));showPage();if(!$('gameMenu').open)$('gameMenu').showModal()}
function closeMenu(){$('gameMenu').close();scheduleAI()}
function button(label,fn){const b=document.createElement('button');b.className='outline';b.textContent=label;b.onclick=fn;return b}
function line(text){const p=document.createElement('p');p.textContent=text;return p}
function field(label,values,value,onChange){const wrap=document.createElement('label');wrap.textContent=label;const select=document.createElement('select');for(const [v,t] of values){const opt=document.createElement('option');opt.value=v;opt.textContent=t;select.append(opt)}select.value=String(value);select.onchange=()=>onChange(select.value);wrap.append(select);return wrap}
function showPage(){const root=$('menuContent');root.replaceChildren();if(menuPage==='home'){root.append(line('Continue your current match, or select a menu option. Progress is saved in this browser.'));return}
if(menuPage==='restart'){
 root.append(line('Restart this match with the same player/AI configuration, difficulty, draw settings and Avatar selection. Board, hands, scores and discard pile will reset. Named save slots are kept.'));
 root.append(button('Confirm restart match',()=>{
  if(!confirm('Restart this match? Unsaved current progress will be replaced. Named saves will remain available.'))return;
  clearTimeout(aiTimer);aiMoves=0;api.newGame();autosave();closeMenu();notice('Match restarted.');
 }));return;
}
if(menuPage==='new'){let m=config.mode,d=config.difficulty,h=String(config.human),speed=String(config.speed);root.append(field('Match mode',[['pvp','Player vs Player'],['pvc','Player vs Computer'],['cvc','Computer vs Computer']],m,v=>m=v),field('Computer difficulty',[['easy','Easy'],['normal','Normal'],['hard','Hard']],d,v=>d=v),field('Human player (PvC)',[['0','Player 1 · Cyan'],['1','Player 2 · Pink']],h,v=>h=v),field('Computer move delay',[['250','Fast'],['750','Normal'],['1400','Slow']],speed,v=>speed=v));root.append(button('Start new match',()=>{if(!confirm('Start a new match? Current progress will be replaced (saved slots remain).'))return;config=normalizeConfig({...config,mode:m,difficulty:d,human:Number(h),speed:Number(speed)});aiMoves=0;write(CFG,config);api.newGame();autosave();closeMenu()}));return}
if(menuPage==='settings'){root.append(field('Autosave',[['yes','Enabled'],['no','Disabled']],config.autosave?'yes':'no',v=>{config.autosave=v==='yes';write(CFG,config);autosave()}),field('AI difficulty',[['easy','Easy'],['normal','Normal'],['hard','Hard']],config.difficulty,v=>{config.difficulty=v;write(CFG,config);autosave()}),field('Computer move speed',[['250','Fast'],['750','Normal'],['1400','Slow']],String(config.speed),v=>{config.speed=Number(v);write(CFG,config);autosave()}),field('Pink avatar',[['1','Avatar 1'],['2','Avatar 2']],api.getSettings().pinkAvatar,v=>{api.applySettings({pinkAvatar:v});autosave()}),field('Starting hand (next new game)',[['3','3'],['5','5'],['7','7']],String(api.getSettings().handSize),v=>api.applySettings({handSize:Number(v)})),field('Draw per turn (next new game)',[['0','0'],['1','1'],['2','2']],String(api.getSettings().drawPerTurn),v=>api.applySettings({drawPerTurn:Number(v)})));return}
if(menuPage==='save'){const name=document.createElement('input');name.placeholder='Save name (e.g. Pink comeback)';name.maxLength=60;root.append(name,button('Save current game to slot',()=>{const slots=storedSlots();slots.unshift({...snapshot(),name:name.value.trim()||`Match ${new Date().toLocaleString()}`});if(write(SLOTS,slots.slice(0,12))){notice('Game saved.');showPage()}}));showSlots(root,false);root.append(button('Export save file',()=>{const blob=new Blob([JSON.stringify(snapshot(),null,2)],{type:'application/json'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='naivete-save.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}));return}
if(menuPage==='load'){root.append(button('Load latest autosave',()=>{if(restore(read(KEY,null))){notice('Autosave restored.');closeMenu()}}));showSlots(root,true);const inp=document.createElement('input');inp.type='file';inp.accept='.json,application/json';inp.onchange=async()=>{try{if(!inp.files[0])return;if(inp.files[0].size>1000000)throw Error('Save file exceeds 1 MB.');const obj=JSON.parse(await inp.files[0].text());if(restore(obj)){notice('Save imported.');closeMenu()}}catch(e){notice('Unable to import: '+e.message)}};root.append(line('Import save file:'),inp);return}}
function showSlots(root,canLoad){const slots=storedSlots();slots.forEach((slot,i)=>{const row=document.createElement('div');row.className='save-entry';const label=document.createElement('span');label.textContent=`${slot.name||'Save'} · ${new Date(slot.savedAt).toLocaleString()}`;row.append(label);if(canLoad)row.append(button('Load',()=>{if(restore(slot))closeMenu()}));row.append(button('Delete',()=>{if(!confirm('Delete this save slot?'))return;slots.splice(i,1);if(write(SLOTS,slots))showPage()}));root.append(row)});if(!slots.length)root.append(line('No named save slots yet.'))}
function isAI(p){return config.mode==='cvc'||config.mode==='pvc'&&p!==config.human}
const paused=()=>quit||$('gameMenu').open||$('help').open||$('statsSidebar').open||$('logSidebar').open||document.hidden;
function scheduleAI(){clearTimeout(aiTimer);if(!api||restoring||paused()||busy)return;const s=api.getState();if(s.over||!isAI(s.turn))return;aiTimer=setTimeout(stepAI,config.speed)}
function stepAI(){
 if(!api||restoring||paused()||busy)return;
 const s=api.getState();if(s.over||!isAI(s.turn))return;
 busy=true;
 try{
  const p=s.turn,round=s.round,move=chooseMove(s,config.difficulty);
  if(move){
   const success=applyMove(s,move);
   if(success){aiMoves++;if(s.round!==round)aiMoves=0;}
   else{endTurn(s);aiMoves=0;}
  }else{
   if(s.hands[p].length&&s.discardsThisTurn===0)discardCard(s,0);
   endTurn(s);aiMoves=0;
  }
  if(s.turn===p&&!s.over&&s.round===round&&aiMoves>=3){endTurn(s);aiMoves=0;}
  api.clearSelection();autosave();
 }finally{busy=false;scheduleAI()}
}
let aiMoves=0;
function quitGame(){autosave();quit=true;closeMenu();clearTimeout(aiTimer);$('quitScreen').hidden=false}
function resumeGame(){quit=false;$('quitScreen').hidden=true;scheduleAI()}
function init(){
 api=window.NaiveteGame;if(!api)return;
 config=normalizeConfig(read(CFG,{}));
 api.canInteract=()=>!quit&&!isAI(api.getState().turn);
 const previous=read(KEY,null);
 if(config.autosave&&previous){
  if(restore(previous))$('saveState').textContent='Restored autosave';
  else { $('saveState').textContent='Invalid autosave — use Load game'; config.autosave=false;write(CFG,config); }
 }else autosave();
 $('menuBtn').onclick=()=>openMenu();$('closeMenu').onclick=closeMenu;$('menuResume').onclick=closeMenu;
 $('menuNew').onclick=()=>openMenu('new');$('menuRestart').onclick=()=>openMenu('restart');$('menuSave').onclick=()=>openMenu('save');
 $('menuLoad').onclick=()=>openMenu('load');$('menuSettings').onclick=()=>openMenu('settings');$('menuQuit').onclick=quitGame;
 $('quitResume').onclick=resumeGame;$('quitNew').onclick=()=>{resumeGame();openMenu('new')};
 for(const id of ['gameMenu','help','statsSidebar','logSidebar'])$(id).addEventListener('close',scheduleAI);
 window.addEventListener('naivete:pause',()=>clearTimeout(aiTimer));
 window.addEventListener('naivete:render',()=>{if(!busy&&!restoring){autosave();scheduleAI()}});
 window.addEventListener('pagehide',autosave);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){clearTimeout(aiTimer);autosave()}else scheduleAI()});
 api.render();scheduleAI();
}
if(window.NaiveteGame)init();else window.addEventListener('naivete:ready',init,{once:true});
