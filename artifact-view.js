// Small shared presentation helper. Art is a local, offline-capable sprite atlas.
import {rarityInfo} from './artifacts.js';
export function artifactArt(item){
 const art=document.createElement('span');
 art.className='artifact-art'+(item.artIndex!==null?' artifact-illustrated':'');
 art.setAttribute('aria-hidden','true');
 art.textContent=item.icon; // fallback when the atlas is unavailable
 if(item.artIndex!==null){
  art.style.setProperty('--art-x',(item.artIndex%4)*100/3+'%');
  art.style.setProperty('--art-y',Math.floor(item.artIndex/4)*50+'%');
 }
 return art;
}
export function rarityTag(item){
 const tag=document.createElement('span'),r=rarityInfo(item.rarity);
 tag.className='rarity-tag rarity-'+r.id;
 tag.textContent=r.symbol+' '+r.label;
 return tag;
}
