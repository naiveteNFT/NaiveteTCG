// Cosmetic-only catalog. Unlocks derive from the existing immutable match receipts.
export const AVATAR_SKINS=Object.freeze([
 {id:'classic',name:'Classic',emoji:'★',level:1},
 {id:'star',name:'Star Explorer',emoji:'⭐',level:2},
 {id:'rainbow',name:'Rainbow Hero',emoji:'🌈',level:4},
 {id:'champion',name:'Crown Champion',emoji:'👑',level:6}
].map(Object.freeze));
export const CARD_BACKS=Object.freeze([
 {id:'classic',name:'Original',emoji:'✦',level:1},
 {id:'sunburst',name:'Sunburst',emoji:'☀',level:3},
 {id:'galaxy',name:'Galaxy',emoji:'✦',level:5},
 {id:'victory',name:'Victory',emoji:'🏆',level:7}
].map(Object.freeze));
export const BADGES=Object.freeze([
 {id:'first-match',name:'Ready to Play',emoji:'🎮',goal:'Play 1 match',earned:s=>s.matches>=1},
 {id:'first-win',name:'First Victory',emoji:'🏆',goal:'Win 1 match',earned:s=>s.wins>=1},
 {id:'prize-hunter',name:'Star Hunter',emoji:'⭐',goal:'Capture 3 Prizes',earned:s=>s.prizes>=3},
 {id:'five-wins',name:'High Five',emoji:'✋',goal:'Win 5 matches',earned:s=>s.wins>=5},
 {id:'level-five',name:'Super Star',emoji:'🌟',goal:'Reach Level 5',earned:s=>s.level>=5},
 {id:'ten-games',name:'Play Pal',emoji:'🤝',goal:'Play 10 matches',earned:s=>s.matches>=10},
 {id:'both-modes',name:'Versatile',emoji:'🎲',goal:'Finish both PvP and PvC',earned:s=>s.pvp>=1&&s.pvc>=1},
 {id:'level-ten',name:'Legend',emoji:'👑',goal:'Reach Level 10',earned:s=>s.level>=10}
].map(Object.freeze));
export function isUnlocked(item,stats){return item.level==null?!!item.earned(stats):stats.level>=item.level}
export function collection(stats){
 return {avatars:AVATAR_SKINS.map(item=>({...item,unlocked:isUnlocked(item,stats)})),backs:CARD_BACKS.map(item=>({...item,unlocked:isUnlocked(item,stats)})),badges:BADGES.map(item=>({...item,unlocked:isUnlocked(item,stats)}))};
}
export function normalizeCosmetics(raw,stats){
 const pick=(items,id)=>items.some(i=>i.id===id&&isUnlocked(i,stats))?id:'classic';
 return {avatar:pick(AVATAR_SKINS,raw?.avatar),back:pick(CARD_BACKS,raw?.back)};
}
export function newlyUnlocked(before,after){
 return [...AVATAR_SKINS,...CARD_BACKS,...BADGES].filter(i=>!isUnlocked(i,before)&&isUnlocked(i,after)).map(i=>i.name);
}
