import {ARTIFACTS,RARITIES,trophySummary} from './artifacts.js';
import {artifactArt,rarityTag} from './artifact-view.js';
import {trophyCounts} from './profile.js';
import {endTurn,discardCard} from './engine.js';
import {chooseMove,applyMove} from './ai.js';
import {validateSave,normalizeConfig,defaultConfig} from './saves.js';
import {collection,newlyUnlocked} from './cosmetics.js';
import {createProfileStore,summarize,matchReward,normalizePreferences,PROFILE_KEY} from './profile.js';
const $=id=>document.getElementById(id);
const KEY='naivete:v2.3:autosave', SLOTS='naivete:v2.3:slots', CFG='naivete:v2.3:config';
let profileStore=null,profile=null,profileMatch=null,profileError='',matchFeedback='';
let api=null,config={...defaultConfig},restoring=false,busy=false,aiTimer=null,menuPage='home',quit=false;
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
const write=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true}catch(e){notice('Storage unavailable: '+e.message);return false}};
const notice=msg=>{if($('menuNotice'))$('menuNotice').textContent=msg};
const storedSlots=()=>{const slots=read(SLOTS,[]);return Array.isArray(slots)?slots.filter(x=>x&&typeof x==='object'):[]};
function snapshot(){return {version:2,savedAt:new Date().toISOString(),state:structuredClone(api.getState()),config:{...config},ui:api.getSettings(),profileMatch}}
function profileFailure(e){profileError='Profile storage unavailable or invalid. XP is not confirmed. '+e.message;notice(profileError);updateProfileHUD()}
function refreshProfile(){
 try{profile=profileStore?.read()||null;if(!profile)throw Error('Profile missing.');profileError='';updateProfileHUD();return true}
 catch(e){profileFailure(e);return false}
}
function updateProfileHUD(){
 const stats=summarize(profile);
 document.body.dataset.profileSide=String(config.human);
 document.body.dataset.avatarSkin=profile?.cosmetics?.avatar||'classic';
 document.body.dataset.backSkin=profile?.cosmetics?.back||'classic';
 $('profileName').textContent=profile?.name||'Player';
 $('profileLevel').textContent=String(stats.level);
 $('headerXP').value=stats.levelXP;
 $('profileBtn').title=profileError||`${profile?.name||'Player'} · Level ${stats.level} · ${stats.levelXP}/100 XP`;
 $('profileBtn').setAttribute('aria-label',profileError?'Player profile — storage problem':`Player profile, level ${stats.level}, ${stats.levelXP} of 100 XP`);
 $('profileBtn').classList.toggle('profile-warning',!!profileError);
}
function updatePreferences(patch={}){
 if(!profileStore||!refreshProfile())return false;
 try{
  const current=profile.preferences;
  profile=profileStore.preferences({config:{...current.config,...patch.config},ui:{...current.ui,...patch.ui}});
  profileError='';updateProfileHUD();return true;
 }catch(e){profileFailure(e);return false}
}
function beginProfileMatch(){
 profileMatch=null;matchFeedback='';$('matchXP').hidden=true;
 try{if(profileStore&&refreshProfile())profileMatch=profileStore.issue(config)}
 catch(e){profileFailure(e)}
}
function syncProgress(){
 const state=api.getState(),el=$('matchXP');
 if(!state.over){matchFeedback='';el.hidden=true;return}
 if(!profileMatch){el.textContent=config.mode==='cvc'?'Spectator match · no XP':profileError?'Profile unavailable · no XP':'Practice or imported match · no XP';el.hidden=false;return}
 try{
  if(!profileStore)throw Error('Profile unavailable.');
  const reward=profileStore.complete(profileMatch,state,config);
  if(reward){const before=summarize(profile);refreshProfile();const unlocked=newlyUnlocked(before,summarize(profile));matchFeedback=`+${reward.xp} XP${reward.artifacts?' · '+reward.artifacts+' trophies!':''}${reward.levelUp?' · LEVEL '+reward.level+'!':''}${unlocked.length?' · '+unlocked.length+' new rewards!':''}`}
  else if(!matchFeedback&&refreshProfile()){
   const record=profile.matches[profileMatch.id];
   if(record?.result)matchFeedback=`+${matchReward(record.result.prizes,record.result.won,record.result.artifacts?.length||0)} XP · already credited`;
  }
  el.textContent=matchFeedback||profileError||'No XP credited';el.hidden=false;
 }catch(e){profileFailure(e);el.textContent='XP pending · profile storage unavailable';el.hidden=false}
}
function persistConfig(patch){config=normalizeConfig({...config,...patch});write(CFG,config);updatePreferences({config:patch})}
function applyPreferenceUI(patch){updatePreferences({ui:patch});api.applySettings(patch);autosave()}
function createMatch(nextConfig,nextUI){
 restoring=true;clearTimeout(aiTimer);aiMoves=0;
 try{config=normalizeConfig(nextConfig);write(CFG,config);api.applySettings(nextUI);updateProfileHUD();beginProfileMatch();api.newGame()}
 finally{restoring=false}
 autosave();closeMenu();
}
function autosave(){if(!api||restoring)return;syncProgress();if(!config.autosave){$('saveState').textContent='Autosave off';return}const ok=write(KEY,snapshot());$('saveState').textContent=ok?'Autosaved locally':'Autosave failed'}
function restore(data,source='local'){
 let checked;try{checked=validateSave(data)}catch(e){notice(e.message);return false}
 restoring=true;clearTimeout(aiTimer);aiMoves=0;
 try{
  config=normalizeConfig({...checked.config,autosave:profile?.preferences.config.autosave??checked.config.autosave});updateProfileHUD();
  profileMatch=null;matchFeedback='';
  if(source==='local'&&profileStore&&data.profileMatch){
   try{if(profileStore.known(data.profileMatch,config))profileMatch={profileId:data.profileMatch.profileId,id:data.profileMatch.id}}
   catch(e){profileFailure(e)}
  }
  api.applySettings(checked.ui);api.loadState(checked.state);
 }
 finally{restoring=false}
 autosave();scheduleAI();return true;
}
function openMenu(page='home'){clearTimeout(aiTimer);menuPage=page;document.querySelectorAll('.menu-tabs button').forEach(b=>b.classList.toggle('menu-active',b.id==='menu'+({home:'Resume',new:'New',restart:'Restart',save:'Save',load:'Load',settings:'Settings',profile:'Profile',collection:'Collection'}[page]||'')));showPage();if(!$('gameMenu').open)$('gameMenu').showModal()}
function closeMenu(){$('gameMenu').close();scheduleAI()}
function button(label,fn){const b=document.createElement('button');b.className='outline';b.textContent=label;b.onclick=fn;return b}
function line(text){const p=document.createElement('p');p.textContent=text;return p}
function field(label,values,value,onChange){const wrap=document.createElement('label');wrap.textContent=label;const select=document.createElement('select');for(const [v,t] of values){const opt=document.createElement('option');opt.value=v;opt.textContent=t;select.append(opt)}select.value=String(value);select.onchange=()=>onChange(select.value);wrap.append(select);return wrap}
function renderProfile(root){
 refreshProfile();
 const st=summarize(profile),hero=document.createElement('div');hero.className='profile-hero';
 const badge=document.createElement('div');badge.className='profile-level-emblem';const level=document.createElement('strong');level.textContent=String(st.level);badge.append(line('LEVEL'),level);
 const details=document.createElement('div'),name=document.createElement('h3');name.textContent=profile?.name||'Player';
 const xp=document.createElement('div');xp.className='profile-xp-label';xp.textContent=`${st.xp} total XP · ${st.levelXP} / 100 XP to next level`;
 const bar=document.createElement('progress');bar.max=100;bar.value=st.levelXP;bar.setAttribute('aria-label','XP to next level');details.append(name,xp,bar);hero.append(badge,details);
 const stats=document.createElement('div');stats.className='profile-stats';
 for(const [label,value] of [['Matches',st.matches],['Wins',st.wins],['Losses',st.losses],['Prizes',st.prizes],['Trophies',Object.values(trophyCounts(profile)).reduce((a,b)=>a+b,0)],['PvP',st.pvp],['PvC',st.pvc]]){
  const stat=document.createElement('div');stat.className='profile-stat';const n=document.createElement('b');n.textContent=String(value);const caption=document.createElement('span');caption.textContent=label;stat.append(n,caption);stats.append(stat)
 }
 const editor=document.createElement('div');editor.className='profile-edit';const label=document.createElement('label');label.textContent='Display name';const input=document.createElement('input');input.value=profile?.name||'';input.maxLength=24;label.append(input);
 const rename=button('Save name',()=>{try{profile=profileStore.rename(input.value);updateProfileHUD();showPage();notice('Profile name saved.')}catch(e){profileFailure(e)}});rename.disabled=!profile||!!profileError;editor.append(label,rename);
 root.append(hero,stats,editor,button('★ My collection',()=>openMenu('collection')),button('Game settings',()=>openMenu('settings')),button('New match / profile side',()=>openMenu('new')));
 const side=(profile?.preferences.config.human??0)===0?'Cyan':'Pink';
 root.append(line('Default profile side: '+side+'. Choose either side when starting a new match. XP: +25 completed match, +25 per Prize, +15 per artifact, +50 win. Every 100 XP increases your level. Computer vs Computer and imported/legacy matches award no XP. Profile progress stays in this browser.'));
 if(profileError)root.append(line(profileError));
}
function renderCollection(root){
 refreshProfile();
 const owned=profile?.cosmetics||{avatar:'classic',back:'classic'},stats=summarize(profile),items=collection(stats);
 const heading=document.createElement('h3');heading.textContent='My collection';root.append(heading,line('Play matches to earn XP and unlock fun looks!'));
 function section(title,entries,kind){
  const head=document.createElement('h3');head.className='collection-subtitle';head.textContent=title;
  const grid=document.createElement('div');grid.className='collection-grid';
  for(const item of entries){
   const box=document.createElement('div');box.className='collection-card'+(item.unlocked?'':' locked')+(owned[kind]===item.id?' equipped':'');box.dataset.cosmeticId=item.id;
   const art=document.createElement('div');
   if(kind==='badge'){art.className='collection-badge';art.textContent=item.emoji}
   else{
    art.className='collection-art cosmetic-'+kind+'-'+item.id;const img=document.createElement('img');
    img.alt=item.name;img.src=kind==='avatar'?(config.human===0?'./assets/cyan/avatar.webp':`./assets/pink/avatar${api.getSettings().pinkAvatar==='2'?2:1}.webp`):'./assets/cyan/card_back.webp';
    art.append(img)
   }
   const label=document.createElement('strong');label.textContent=item.name;box.append(art,label);
   if(kind==='badge'){
    const note=document.createElement('small');note.textContent=(item.unlocked?'✓ Earned · ':'🔒 ')+item.goal;box.append(note)
   }else{
    const equip=button(owned[kind]===item.id?'✓ Wearing':item.unlocked?'Use':'🔒 Level '+item.level,()=>{
     try{profile=profileStore.equip(kind,item.id);updateProfileHUD();showPage();notice(item.name+' equipped.')}catch(e){profileFailure(e)}
    });equip.disabled=!item.unlocked||owned[kind]===item.id||!!profileError;box.append(equip)
   }
   grid.append(box)
  }
  root.append(head,grid)
 }
 const counts=trophyCounts(profile),summary=trophySummary(counts);
 const trophyTitle=document.createElement('h3');trophyTitle.className='collection-subtitle';trophyTitle.textContent='Treasure cabinet';
 const overview=document.createElement('div');overview.className='trophy-overview';
 for(const [label,value] of [['Types found',summary.unique+'/'+summary.total],['Trophy copies',summary.copies],['Duplicates',summary.duplicates]]){
  const metric=document.createElement('div');metric.className='trophy-metric';
  const n=document.createElement('b');n.textContent=String(value);const caption=document.createElement('span');caption.textContent=label;
  metric.append(n,caption);overview.append(metric);
 }
 const tiers=document.createElement('div');tiers.className='tier-progress';
 for(const r of summary.tiers){
  const panel=document.createElement('article');panel.className='rarity-'+r.id;panel.dataset.collectionTier=r.id;
  const title=document.createElement('strong');title.textContent=r.symbol+' '+r.label;
  const progress=document.createElement('progress');progress.max=r.total;progress.value=r.unique;progress.setAttribute('aria-label',r.label+' collection progress');
  const count=document.createElement('small');count.textContent=r.unique+'/'+r.total+' found · '+r.copies+' copies';
  panel.append(title,progress,count);tiers.append(panel);
 }
 const awards=document.createElement('div');awards.className='trophy-awards';
 for(const a of summary.awards){
  const award=document.createElement('span');award.dataset.earned=String(a.earned);award.dataset.awardId=a.id;
  const icon=document.createElement('b');icon.textContent=a.earned?a.icon:'🔒';
  const label=document.createElement('span');label.textContent=a.name;award.append(icon,label);awards.append(award);
 }
 const awardTitle=document.createElement('h3');awardTitle.className='collection-subtitle';awardTitle.textContent='Collector milestones';
 const cabinet=document.createElement('div');cabinet.className='collection-grid';cabinet.dataset.trophies='true';
 const filterStatus=document.createElement('p');filterStatus.className='trophy-note';filterStatus.setAttribute('aria-live','polite');
 function populate(filter='all'){
  const matching=ARTIFACTS.filter(a=>filter==='all'||filter===a.rarity||filter==='owned'&&counts[a.id]||filter==='missing'&&!counts[a.id]);
  cabinet.replaceChildren();
  for(const a of matching){
   const box=document.createElement('div');box.className='collection-card rarity-'+a.rarity+(counts[a.id]?'':' locked');box.dataset.artifactId=a.id;
   box.title=a.description||a.name;
   const name=document.createElement('strong');name.textContent=a.name;
   const count=document.createElement('small');count.textContent=counts[a.id]?'Collected × '+counts[a.id]:'Not found yet';
   box.append(artifactArt(a),rarityTag(a),name,count);cabinet.append(box);
  }
  filterStatus.textContent=matching.length?'Showing '+matching.length+' of '+summary.total+' artifact types.':'No artifacts match this filter.';
 }
 const filter=field('Show treasures',[['all','All treasures'],...RARITIES.map(r=>[r.id,r.label]),['owned','Collected only'],['missing','Still to discover']],'all',populate);
 populate();
 const odds=line('Spawn weights per draw: Common 70% · Rare 25% · Legendary 5%. Six distinct targets every hunt; weights adjust if a tier runs out. All count equally for victory and XP.');
 odds.className='trophy-legend';
 root.append(trophyTitle,line('Finish a local match to save your captured artifacts as trophies. Each match credits once.'),overview,tiers,odds,awardTitle,awards,filter,filterStatus,cabinet);
 section('Avatar looks',items.avatars,'avatar');section('Card backs',items.backs,'back');section('Achievement badges',items.badges,'badge');
 root.append(button('Back to profile',()=>openMenu('profile')));
 if(profileError)root.append(line(profileError));
}
function showPage(){const root=$('menuContent');root.replaceChildren();if(menuPage==='profile'){renderProfile(root);return}if(menuPage==='collection'){renderCollection(root);return}if(menuPage==='home'){root.append(line('Continue your current match, or select a menu option. Progress is saved in this browser.'));return}
if(menuPage==='restart'){
 root.append(line('Restart this match with the same player/AI configuration, difficulty, draw settings and Avatar selection. Board, hands, scores and discard pile will reset. Named save slots are kept.'));
 root.append(button('Confirm restart match',()=>{
  if(!confirm('Restart this match? Unsaved current progress will be replaced. Named saves will remain available.'))return;
  createMatch(config,{...api.getSettings(),treasure:!!api.getState().artifacts?.length});notice('Match restarted.');
 }));return;
}
if(menuPage==='new'){const pref=profile?.preferences||{config,ui:api.getSettings()};let m=pref.config.mode,d=pref.config.difficulty,h=String(pref.config.human),speed=String(pref.config.speed),treasure=pref.ui.treasure!==false;root.append(field('Victory goals',[['hunt','Treasure hunt · 3 artifacts or 2 Prizes'],['classic','Classic · 2 Prizes']],treasure?'hunt':'classic',v=>treasure=v==='hunt'),field('Match mode',[['pvp','Player vs Player'],['pvc','Player vs Computer'],['cvc','Computer vs Computer']],m,v=>m=v),field('Computer difficulty',[['easy','Easy'],['normal','Normal'],['hard','Hard']],d,v=>d=v),field('Your profile side (PvP / PvC)',[['0','Player 1 · Cyan'],['1','Player 2 · Pink']],h,v=>h=v),field('Computer move delay',[['250','Fast'],['750','Normal'],['1400','Slow']],speed,v=>speed=v));root.append(button('Start new match',()=>{if(!confirm('Start a new match? Current progress will be replaced (saved slots remain).'))return;const next=normalizeConfig({...pref.config,mode:m,difficulty:d,human:Number(h),speed:Number(speed)});updatePreferences({config:next,ui:{treasure}});createMatch(next,{...(profile?.preferences.ui||api.getSettings()),treasure})}));return}
if(menuPage==='settings'){
 const prefs=profile?.preferences||{config,ui:api.getSettings()};
 root.append(button('Back to profile',()=>openMenu('profile')));
 const scenery=window.NaiveteAmbience;
 if(scenery){
  const ambient=scenery.getPreferences();
  const update=(patch,gesture=false)=>{
   scenery.setPreferences(patch,{gesture});
   if(!scenery.getStatus().saved)notice('Background preferences could not be saved. They apply for this session.');
  };
  root.append(
   field('Background pieces',[['on','Animated'],['off','Still']],ambient.motion?'on':'off',v=>update({motion:v==='on'})),
   field('Neighborhood characters',[['on','Animated'],['off','Hidden']],ambient.characters?'on':'off',v=>update({characters:v==='on'})),
   field('Neighborhood time',[['cycle','Day & night cycle'],['day','Always day'],['night','Always night']],ambient.timeMode,v=>update({timeMode:v})),
   field('Season & weather',[['cycle','Automatic seasons'],['spring','Spring'],['summer','Summer'],['autumn','Autumn'],['winter','Winter'],['off','No weather']],ambient.climateMode,v=>update({climateMode:v})),
   field('Playful music',[['off','Muted'],['on','Enabled']],ambient.music?'on':'off',v=>update({music:v==='on'},v==='on')),
   field('Music volume',[['0','0%'],['25','25%'],['50','50%'],['75','75%'],['100','100%']],String(ambient.musicVolume),v=>update({musicVolume:Number(v)})),
   field('Playground sound',[['off','Muted'],['on','Enabled']],ambient.sound?'on':'off',v=>update({sound:v==='on'},v==='on')),
   field('Ambience volume',[['0','0%'],['20','20%'],['35','35%'],['50','50%'],['75','75%'],['100','100%']],String(ambient.volume),v=>update({volume:Number(v)})),
   line('The neighborhood day and night cycle changes every four active minutes; it does not affect the match. Reduced motion keeps automatic lighting in daytime. Sound is simulated, starts only after a sound control tap, and pauses in menus. Weather changes every 45 active seconds; seasons change every 135 seconds. Music is an original little bell tune, independently adjustable. Background preferences are saved separately in this browser.')
  );
 }
 root.append(field('Autosave',[['yes','Enabled'],['no','Disabled']],prefs.config.autosave?'yes':'no',v=>{persistConfig({autosave:v==='yes'});autosave()}),
 field('AI difficulty',[['easy','Easy'],['normal','Normal'],['hard','Hard']],prefs.config.difficulty,v=>{persistConfig({difficulty:v});autosave()}),
 field('Computer move speed',[['250','Fast'],['750','Normal'],['1400','Slow']],String(prefs.config.speed),v=>{persistConfig({speed:Number(v)});autosave()}),
 field('Pink avatar',[['1','Avatar 1'],['2','Avatar 2']],prefs.ui.pinkAvatar,v=>applyPreferenceUI({pinkAvatar:v})),
 field('Treasure hunt (next new game)',[['on','On · 3 artifacts or 2 Prizes'],['off','Classic · 2 Prizes']],prefs.ui.treasure!==false?'on':'off',v=>applyPreferenceUI({treasure:v==='on'})),
 field('Starting hand (next new game)',[['3','3'],['5','5'],['7','7']],String(prefs.ui.handSize),v=>applyPreferenceUI({handSize:Number(v)})),
 field('Draw per turn (next new game)',[['0','0'],['1','1'],['2','2']],String(prefs.ui.drawPerTurn),v=>applyPreferenceUI({drawPerTurn:Number(v)})));
 root.append(line('Settings are saved to your player profile even when match autosave is off. These are your profile defaults. Loading an older match retains its own settings; changes here also update the applicable active-match options.'));return
}
if(menuPage==='save'){const name=document.createElement('input');name.placeholder='Save name (e.g. Pink comeback)';name.maxLength=60;root.append(name,button('Save current game to slot',()=>{const slots=storedSlots();slots.unshift({...snapshot(),name:name.value.trim()||`Match ${new Date().toLocaleString()}`});if(write(SLOTS,slots.slice(0,12))){notice('Game saved.');showPage()}}));showSlots(root,false);root.append(button('Export save file',()=>{const blob=new Blob([JSON.stringify(snapshot(),null,2)],{type:'application/json'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='naivete-save.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}));return}
if(menuPage==='load'){root.append(button('Load latest autosave',()=>{if(restore(read(KEY,null))){notice('Autosave restored.');closeMenu()}}));showSlots(root,true);const inp=document.createElement('input');inp.type='file';inp.accept='.json,application/json';inp.onchange=async()=>{try{if(!inp.files[0])return;if(inp.files[0].size>1000000)throw Error('Save file exceeds 1 MB.');const obj=JSON.parse(await inp.files[0].text());if(restore(obj,'import')){notice('Save imported as practice; no XP is earned from imported saves.');closeMenu()}}catch(e){notice('Unable to import: '+e.message)}};root.append(line('Import save file:'),inp);return}}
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
 const previous=read(KEY,null);
 let legacyUI=api.getSettings();
 try{if(previous)legacyUI=validateSave(previous).ui}catch{}
 restoring=true;
 try{
  profileStore=createProfileStore(localStorage);
  profile=profileStore.initialize(normalizePreferences({config,ui:legacyUI}));
  profileError='';config={...profile.preferences.config};api.applySettings(profile.preferences.ui);updateProfileHUD();
 }catch(e){profileFailure(e)}
 finally{restoring=false}
 api.canInteract=()=>!quit&&!isAI(api.getState().turn);
 if(config.autosave&&previous){
  if(restore(previous))$('saveState').textContent='Restored autosave';
  else { $('saveState').textContent='Invalid autosave — use Load game'; config.autosave=false;write(CFG,config);updatePreferences({config:{autosave:false}}); }
 }else {restoring=true;try{beginProfileMatch();api.newGame()}finally{restoring=false}autosave()}
 $('profileBtn').onclick=()=>openMenu('profile');$('menuProfile').onclick=()=>openMenu('profile');$('menuCollection').onclick=()=>openMenu('collection');$('resultCollection').onclick=()=>openMenu('collection');
 $('menuBtn').onclick=()=>openMenu();$('closeMenu').onclick=closeMenu;$('menuResume').onclick=closeMenu;
 $('menuNew').onclick=()=>openMenu('new');$('menuRestart').onclick=()=>openMenu('restart');$('menuSave').onclick=()=>openMenu('save');
 $('menuLoad').onclick=()=>openMenu('load');$('menuSettings').onclick=()=>openMenu('settings');$('menuQuit').onclick=quitGame;
 $('quitResume').onclick=resumeGame;$('quitNew').onclick=()=>{resumeGame();openMenu('new')};
 for(const id of ['gameMenu','help','statsSidebar','logSidebar'])$(id).addEventListener('close',scheduleAI);
 window.addEventListener('naivete:preferences',e=>{if(!restoring)updatePreferences({ui:e.detail})});
 window.addEventListener('storage',e=>{if(e.key===PROFILE_KEY){refreshProfile();if($('gameMenu').open&&['profile','collection'].includes(menuPage))showPage()}});
 window.addEventListener('naivete:pause',()=>clearTimeout(aiTimer));
 window.addEventListener('naivete:render',()=>{if(!busy&&!restoring){autosave();scheduleAI()}});
 window.addEventListener('pagehide',autosave);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){clearTimeout(aiTimer);autosave()}else scheduleAI()});
 api.render();scheduleAI();
}
if(window.NaiveteGame)init();else window.addEventListener('naivete:ready',init,{once:true});
