// Crop the bundled generated pose atlas at render time; no external requests.
import {ART_WIDTH,ART_HEIGHT} from './scenic-scene.js';
import {castSnapshot} from './neighborhood-characters.js';
export const ATLAS_URL=new URL('./assets/board/neighborhood-cast.png',import.meta.url).href;
export const FRAME_WIDTH=384,FRAME_HEIGHT=256;
export const atlasReady=image=>!!image&&image.complete&&image.naturalWidth===1536&&image.naturalHeight===1024;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function shadow(c,x,y,rx,ry){
 c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle='#233e5040';c.fill();
}
export function drawCharacters(c,cast,w,h,image,opacity=1){
 if(!w||!h||!atlasReady(image)||opacity<=0)return;
 const scale=Math.min(w/ART_WIDTH,h/ART_HEIGHT);
 const height=clamp(scale*100,19,85),width=height*FRAME_WIDTH/FRAME_HEIGHT;
 const toX=x=>x/ART_WIDTH*w,toY=y=>y/ART_HEIGHT*h;
 const chars=castSnapshot(cast).characters.sort((a,b)=>a.y-b.y);
 c.save();c.globalAlpha=opacity;
 for(const p of chars){
  const x=toX(p.x),y=toY(p.y);
  // Ground shadows stay put for a jump; pose artwork shares a common baseline.
  shadow(c,x,y,height*.33,height*.07);
  c.save();c.translate(x,y-p.hop*scale);c.scale(p.direction,1);
  c.drawImage(image,p.frame*FRAME_WIDTH,p.row*FRAME_HEIGHT,FRAME_WIDTH,FRAME_HEIGHT,
   -width/2,-height,width,height);
  c.restore();
  if(p.ball){
   const bx=toX(p.ball.x),by=toY(p.ball.y),r=clamp(height*.075,2,6);
   shadow(c,bx,y,r*1.05,r*.35);
   c.beginPath();c.arc(bx,by,r,0,Math.PI*2);c.fillStyle='#ff9a29';c.fill();
   c.lineWidth=Math.max(.7,r*.2);c.strokeStyle='#241d28';c.stroke();
  }
 }
 c.restore();
}
