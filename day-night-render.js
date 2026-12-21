// Lighting is painted onto the same pointer-inert canvas BELOW the cards.
// Original illustration, grid coordinates, legal highlights, cards and dock
// remain untouched. Gradient centers refer to landmarks on the playmat.
import {ART_WIDTH,ART_HEIGHT} from './scenic-scene.js';
import {FRAME_WIDTH,FRAME_HEIGHT,atlasReady} from './character-render.js';
import {crewFrameRect} from './crew-render.js';
import {eveningSnapshot} from './evening-activities.js';
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const LIGHTS=[
 [86,101,78,'255,226,143'],[428,45,80,'255,226,143'],[165,355,78,'255,226,143'],[1381,877,95,'255,226,143'],
 [285,99,124,'255,206,100'],[271,217,95,'243,123,220'],[1303,808,110,'151,229,255'],
 [612,91,38,'255,235,160'],[735,68,34,'255,235,160'],[998,55,36,'255,235,160'],
 [1425,107,36,'255,235,160'],[1475,142,40,'255,235,160'],[88,394,49,'255,235,160'],[63,484,42,'255,235,160'],
 [1160,127,58,'124,199,255'],[1047,907,65,'124,199,255']
];
const FIREFLIES=[[266,539],[346,615],[247,699],[322,804],[1124,498],[1179,676],[1055,820],[920,194],[769,203],[1284,591]];
function oval(c,x,y,rx,ry,color){
 c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=color;c.fill();
}
function gradientAt(c,x,y,r,rgb,alpha){
 const gradient=c.createRadialGradient(x,y,0,x,y,r);
 gradient.addColorStop(0,'rgba('+rgb+','+alpha+')');
 gradient.addColorStop(.30,'rgba('+rgb+','+(alpha*.58)+')');
 gradient.addColorStop(1,'rgba('+rgb+',0)');
 return gradient;
}
function pool(c,x,y,r,rgb,alpha){
 if(alpha<=0||r<=0)return;
 c.fillStyle=gradientAt(c,x,y,r,rgb,alpha);c.fillRect(x-r,y-r,r*2,r*2);
}
// Static landmark gradients are reused until the canvas geometry/DPR changes.
const lampCache=new WeakMap();
function landmarkPools(c,w,h,s,x,y){
 const key=[w,h,c.canvas?.width??0,c.canvas?.height??0].join(':');
 const prior=lampCache.get(c);if(prior?.key===key)return prior.pools;
 const pools=LIGHTS.map(([lx,ly,rad,rgb])=>{
  const px=x(lx),py=y(ly),r=Math.max(6,rad*s);
  return {gradient:gradientAt(c,px,py,r,rgb,.56),px,py,r};
 });
 lampCache.set(c,{key,pools});return pools;
}
export function drawEveningCharacters(c,cast,w,h,atlas,atlases,opacity=1){
 if(!w||!h||opacity<=0)return;
 const scene=eveningSnapshot(cast),s=Math.min(w/ART_WIDTH,h/ART_HEIGHT);
 const toX=x=>x/ART_WIDTH*w,toY=y=>y/ART_HEIGHT*h;
 for(const a of scene.actors.sort((a,b)=>a.y-b.y)){
  const image=a.atlas==='base'?atlas:atlases?.[a.atlas];if(!atlasReady(image)||a.alpha<=0)continue;
  const rect=a.atlas==='base'?[a.frame*FRAME_WIDTH,a.row*FRAME_HEIGHT,FRAME_WIDTH,FRAME_HEIGHT]:crewFrameRect(a.atlas,a.row,a.frame);
  const size=clamp(s*(a.group?110:100),19,85),width=size*rect[2]/rect[3],x=toX(a.x),y=toY(a.y);
  c.save();c.globalAlpha=a.alpha*opacity;
  oval(c,x,y,size*(a.group?.55:.28),size*.06,'#17283d54');
  c.translate(x,y-a.hop*s);c.scale(a.direction,1);
  c.drawImage(image,...rect,-width/2,-size,width,size);c.restore();
 }
 // Miniature lanterns are scenic, not real inventory or prizes.
 for(const p of scene.props){
  if(p.alpha<=0)continue;
  const x=toX(p.x),y=toY(p.y),r=clamp(s*10,3,10);
  c.save();c.globalAlpha=p.alpha*opacity;
  c.strokeStyle='#242545';c.lineWidth=1.2;
  c.fillStyle='#ffcf70';c.fillRect(x-r*.65,y-r,r*1.3,r*1.5);c.strokeRect(x-r*.65,y-r,r*1.3,r*1.5);
  c.fillStyle='#fff4c7';c.fillRect(x-r*.36,y-r*.68,r*.72,r*.85);c.restore();
 }
}
export function drawDayLighting(c,time,w,h,animationElapsed=0,animateFireflies=true,evening=null){
 if(!w||!h||(!time.shade&&!time.lights))return;
 const s=Math.min(w/ART_WIDTH,h/ART_HEIGHT),x=v=>v/ART_WIDTH*w,y=v=>v/ART_HEIGHT*h;
 c.save();c.globalAlpha=1;
 if(time.shade>0){
  c.fillStyle='rgba('+time.color.join(',')+','+time.shade+')';c.fillRect(0,0,w,h);
 }
 if(time.lights>0){
  // Gold and candy-colored pools bloom over the existing street lamps,
  // house windows, market/arcade signs and bridge. No full-screen filter.
  c.globalAlpha=time.lights;
  for(const {gradient,px,py,r} of landmarkPools(c,w,h,s,x,y)){c.fillStyle=gradient;c.fillRect(px-r,py-r,r*2,r*2)}
  c.globalAlpha=1;
  for(const p of evening?.props??[])if(p.alpha>0)pool(c,x(p.x),y(p.y),Math.max(7,48*s),'255,225,140',time.lights*p.alpha*time.nightOpacity*p.glow*.45);
  if(time.nightOpacity>0){
   const elapsed=animateFireflies?animationElapsed:0;
   for(const [i,[fx,fy]] of FIREFLIES.entries()){
    const a=elapsed/1900+i*1.7,px=x(fx+Math.sin(a)*12),py=y(fy+Math.cos(a*.7)*8);
    const brightness=(.68+.22*Math.sin(a*.72))*time.nightOpacity;
    // Slowly breathing, tiny lights; never full-screen flashes.
    pool(c,px,py,Math.max(4,12*s),'220,255,156',brightness*.36);
    oval(c,px,py,clamp(s*2.8,1,3),clamp(s*2.8,1,3),'rgba(250,255,193,'+brightness+')');
   }
  }
 }
 c.restore();
}
