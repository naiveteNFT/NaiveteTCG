/* Read-only engine connector pins + original visual-only registration tuning. */
(()=>{
const KEY='naivete.registration.visual.v1';
const EDGES={N:2,E:3,S:2,W:3};
const defaults={};
let stored={};try{stored=JSON.parse(localStorage.getItem(KEY)||'{}')||{};if(typeof stored!=='object'||Array.isArray(stored))stored={}}catch{}
let visible=false;try{visible=localStorage.getItem(KEY+'.visible')==='true'}catch{}
let edit=false,lastReport=null;
const escapeHtml=s=>String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
function mask(name){const saved=stored?.[name]||defaults[name]||{};return Object.fromEntries(Object.entries(EDGES).map(([edge,count])=>[edge,Array.from({length:count},(_,i)=>saved[edge]?.[i]?1:0)]));}
function save(){try{localStorage.setItem(KEY,JSON.stringify(stored))}catch{}}
function overlay(c,quarterTurns=0,pins=[]){if(!c||!c.name)return '';const name=c.name;const m=mask(name);const rotation=quarterTurns*90;
return `<span class="reg-overlay" data-reg-card="${escapeHtml(name)}" style="--reg-rotation:${rotation}deg" aria-hidden="true"><span class="reg-six">${Array.from({length:6},(_,i)=>`<i>${i+1}</i>`).join('')}</span>${Object.entries(EDGES).map(([edge,count])=>`<span class="reg-edge reg-${edge}">${Array.from({length:count},(_,i)=>`<span class="reg-dot ${m[edge]?.[i]?'on':''}" data-edge="${edge}" data-index="${i}" title="${edge}${i+1}"></span>`).join('')}</span>`).join('')}</span><span class="reg-engine-pins" aria-hidden="true">${pins.map(pin=>`<i class="reg-engine-pin" style="--pin-x:${pin.x}%;--pin-y:${pin.y}%" title="Engine ${escapeHtml(pin.edge)}: ${escapeHtml(pin.lane)}">${escapeHtml(pin.edge)}</i>`).join('')}</span>`;
}
function report(trace){
 lastReport=trace;
 const field=document.getElementById('regReport');
 if(field)field.value=JSON.stringify(trace,null,2);
 const result=document.getElementById('regReportStatus');
 if(result)result.textContent=(trace.legal?'✓ Legal: ':'✕ Rejected: ')+trace.reason;
}
window.NaiveteRegistration={overlay,refresh,active:()=>visible,report,getReport:()=>lastReport};
function refresh(){document.body.classList.toggle('reg-visible',visible);document.body.classList.toggle('reg-edit',edit);const b=document.getElementById('regToggle');if(b){b.textContent=visible?'✓ Guide on':'◎ Guide off';b.setAttribute('aria-pressed',String(visible));}const e=document.getElementById('regEdit');if(e){e.disabled=!visible;e.textContent=edit?'Finish tuning':'Tune dots';}const trigger=document.getElementById('regPanelBtn');if(trigger){trigger.classList.toggle('guide-on',visible);trigger.classList.toggle('guide-edit',edit);trigger.title=edit?'Registration · tuning active':visible?'Registration · on':'Connector guide'}document.querySelectorAll('.reg-overlay').forEach(el=>{const m=mask(el.dataset.regCard);el.querySelectorAll('.reg-dot').forEach(dot=>dot.classList.toggle('on',!!m[dot.dataset.edge]?.[+dot.dataset.index]));});}
function mount(){
 if(document.getElementById('regControls'))return;
 const controls=document.createElement('div');controls.id='regControls';controls.className='reg-controls';
 controls.innerHTML='<button id="regPanelBtn" class="tool" type="button" aria-expanded="false" title="Connector guide">◎ <span class="utility-label">Guide</span></button><div id="regPanel" class="registration-panel" hidden><button id="regToggle" type="button" aria-pressed="false">◎ Guide off</button><button id="regEdit" type="button">Tune dots</button><button id="regReset" type="button" title="Clear visual-only dot adjustments">Reset dots</button><span class="reg-help">Green pins = true game connectors. Red dots = visual tuning marks. Pick a card and tap any square to check it.</span><div id="regReportStatus" class="reg-help" aria-live="polite">No placement checked yet.</div><textarea id="regReport" rows="5" readonly aria-label="Last placement diagnostic" placeholder="Pick a card and inspect a square."></textarea><button id="regCopy" type="button">Copy report</button></div>';
 document.getElementById('registrationMount')?.appendChild(controls);
 const panel=controls.querySelector('#regPanel'),trigger=controls.querySelector('#regPanelBtn');
 const setOpen=open=>{panel.hidden=!open;trigger.setAttribute('aria-expanded',String(open))};
 trigger.onclick=()=>setOpen(panel.hidden);
 controls.querySelector('#regToggle').onclick=()=>{visible=!visible;if(!visible)edit=false;try{localStorage.setItem(KEY+'.visible',String(visible))}catch{}refresh();window.dispatchEvent(new Event('naivete:registration'));setOpen(false)};
 controls.querySelector('#regEdit').onclick=()=>{edit=!edit;refresh();setOpen(false)};
 controls.querySelector('#regCopy').onclick=async()=>{
  const area=controls.querySelector('#regReport');if(!lastReport)return;
  try{await navigator.clipboard.writeText(area.value);controls.querySelector('#regReportStatus').textContent='Copied placement diagnostic.'}
  catch{area.focus();area.select();controls.querySelector('#regReportStatus').textContent='Report selected — press Ctrl+C to copy.'}
 };
 controls.querySelector('#regReset').onclick=()=>{if(confirm('Clear visual registration dot adjustments? Game state and rules will not change.')){stored={};save();refresh()}setOpen(false)};
 document.addEventListener('pointerdown',e=>{if(!controls.contains(e.target))setOpen(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')setOpen(false)});
 refresh();
}
document.addEventListener('click',e=>{const dot=e.target.closest('.reg-dot');if(!dot||!edit||!visible)return;e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();const parent=dot.closest('.reg-overlay');const name=parent?.dataset.regCard;if(!name)return;const next=structuredClone(mask(name));next[dot.dataset.edge][+dot.dataset.index]=next[dot.dataset.edge][+dot.dataset.index]?0:1;stored[name]=next;save();refresh();},true);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();window.addEventListener('naivete:render',refresh);
})();
