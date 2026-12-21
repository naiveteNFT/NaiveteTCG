// Draw the extra sprite atlases and shared props in the same inert canvas.
// No new DOM elements, event handlers, audio contexts or animation loops.
import {ART_WIDTH,ART_HEIGHT} from './scenic-scene.js';
import {FRAME_HEIGHT,atlasReady} from './character-render.js';
import {CREW_ATLASES,crewSnapshot} from './neighborhood-crew.js';
export const CREW_ATLAS_URLS=Object.freeze(Object.fromEntries(CREW_ATLASES.map(id=>[id,new URL('./assets/board/crew-'+id+'.png',import.meta.url).href])));
// The generated group sheet has slightly taller halo and uneven group rows.
// Crop to its inspected transparent gutters, rather than cutting off feet.
const FRIEND_ROWS=[[0,280],[280,512],[512,756],[756,1024]];
export function crewFrameRect(atlas,row,frame){
 const [top,bottom]=atlas==='friends'?FRIEND_ROWS[row]:[row*FRAME_HEIGHT,(row+1)*FRAME_HEIGHT];
 const columns=atlas==='friends'&&row===2?[0,380,768,1145,1536]:[0,384,768,1152,1536];
 return [columns[frame],top,columns[frame+1]-columns[frame],bottom-top];
}
const INK='#26304a';
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const line=(c,x1,y1,x2,y2)=>{c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()};
function oval(c,x,y,rx,ry,color){
 c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=color;c.fill();
}
function star(c,x,y,r,color){
 c.beginPath();
 for(let i=0;i<8;i++){const a=Math.PI*i/4,rad=i%2?r*.38:r;const xx=x+Math.cos(a)*rad,yy=y+Math.sin(a)*rad;i?c.lineTo(xx,yy):c.moveTo(xx,yy)}
 c.closePath();c.fillStyle=color;c.fill();
}
function paintProp(c,p,x,y,s,toX,toY){
 c.save();c.globalAlpha=p.alpha;c.translate(x,y);c.lineWidth=Math.max(.8,s*1.5);c.strokeStyle=INK;c.lineCap='round';c.lineJoin='round';
 if(p.kind==='high-five'||p.kind==='camera-glint'){
  // Single small gentle sparkle, not a full-screen flash.
  star(c,0,0,Math.max(2,s*(8+8*p.pulse)),p.kind==='high-five'?'#ffda48':'#fdf4ba');
 }else if(p.kind==='toy-car'){
  const sz=clamp(s,0.24,1.4);
  c.scale(p.direction*sz,sz);
  oval(c,0,4,20,5,'#26304a38');
  oval(c,-12,3,6,6,INK);oval(c,12,3,6,6,INK);
  c.fillStyle=p.color;c.strokeStyle=INK;c.lineWidth=2;c.beginPath();
  c.moveTo(-20,-3);c.lineTo(-14,-11);c.lineTo(4,-11);c.lineTo(10,-6);c.lineTo(19,-6);c.lineTo(20,1);c.lineTo(-20,1);c.closePath();c.fill();c.stroke();
  c.fillStyle='#fff4c2';c.fillRect(-9,-9,10,5);
 }else if(p.kind==='finish-marker'){
  c.strokeStyle='#fff8d9';c.lineWidth=Math.max(1,s*3);line(c,0,-26*s,0,26*s);
  c.strokeStyle=INK;c.lineWidth=Math.max(1,s*1.4);
  for(let i=-2;i<=2;i++)if(i%2===0)line(c,0,i*10*s,0,(i+1)*10*s);
 }else if(p.kind==='kite'){
  const aX=toX(p.anchorX)-x,aY=toY(p.anchorY)-y,r=clamp(s*17,4,18);
  c.strokeStyle='#fff3cc';line(c,aX,aY,0,0);
  c.beginPath();c.moveTo(0,-r);c.lineTo(r*.77,0);c.lineTo(0,r*1.28);c.lineTo(-r*.77,0);c.closePath();
  c.fillStyle='#f84caa';c.fill();c.strokeStyle=INK;c.stroke();
  c.beginPath();c.moveTo(0,-r);c.lineTo(r*.77,0);c.lineTo(0,r*1.28);c.closePath();c.fillStyle='#ffe55a';c.fill();
  c.strokeStyle='#ffdf8b';line(c,0,r*1.28,r*.7,r*2);
 }else if(p.kind==='chalk-art'&&p.progress>0){
  c.globalAlpha=p.alpha*0.85;
  const size=clamp(s*16,3,16);
  c.strokeStyle='#fbe9ff';c.lineWidth=Math.max(1,s*2.5);
  for(let i=0;i<Math.floor(4*p.progress);i++)c.strokeRect((i%2)*size-size*.6,Math.floor(i/2)*size*.6-size*.35,size,size*.6);
  star(c,0,-size*.65,size*.45,'#ffdb8b');
 }
 c.restore();
}
export function drawCrew(c,cast,w,h,atlases,opacity=1){
 if(!w||!h||!atlases||opacity<=0)return;
 const scene=crewSnapshot(cast),s=Math.min(w/ART_WIDTH,h/ART_HEIGHT);
 const toX=x=>x/ART_WIDTH*w,toY=y=>y/ART_HEIGHT*h;
 for(const p of scene.props)if(p.alpha>0&&p.requires.every(id=>atlasReady(atlases[id])))paintProp(c,{...p,alpha:p.alpha*opacity},toX(p.x),toY(p.y),s,toX,toY);
 for(const a of scene.actors.sort((a,b)=>a.y-b.y)){
  const image=atlases[a.atlas];if(a.alpha<=0||!atlasReady(image))continue;
  const rect=crewFrameRect(a.atlas,a.row,a.frame);
  const height=clamp(s*(a.group?110:100),19,85),width=height*rect[2]/rect[3];
  const x=toX(a.x),y=toY(a.y);
  c.save();c.globalAlpha=a.alpha*opacity;
  oval(c,x,y,height*(a.group?.55:.28),height*.06,'#233e5035');
  c.translate(x,y-a.hop*s);c.scale(a.direction,1);
  c.drawImage(image,...rect,-width/2,-height,width,height);
  c.restore();
 }
}
