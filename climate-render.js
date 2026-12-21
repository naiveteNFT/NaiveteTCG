// Decorative weather and seasonal activities, painted beneath actual cards.
import {atlasReady} from './character-render.js';
import {crewFrameRect} from './crew-render.js';
const COLORS={spring:'rgba(149,238,158,.075)',summer:'rgba(255,213,110,.065)',autumn:'rgba(237,136,58,.14)',winter:'rgba(179,222,255,.16)'};
const frac=n=>n-Math.floor(n),clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
function ellipse(c,x,y,rx,ry,fill){
 c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill();
}
export function drawSeasonalActivities(c,climate,w,h,atlases,opacity){
 if(!w||!h||!opacity||climate.activity==='normal'||!climate.animated)return;
 const t=climate.elapsed/1000,phase=(t%8)/8;
 const row=climate.activity==='shelter'?2:climate.activity==='snow-play'?0:climate.activity==='leaf-play'?1:climate.activity==='winter-walk'?2:0;
 const art=atlases.main;if(!atlasReady(art))return;
 const sz=clamp(Math.min(w,h)*.15,24,82),p=Math.sin(phase*Math.PI);
 // Edge of the playmat: two friends meet and play, leaving grid center clear.
 const x=w*(.12+.065*p),y=h*.57,x2=w*(.27-.035*p),y2=h*.57;
 const draw=(row,fr,x,y,dir,bob)=>{const rect=crewFrameRect('main',row,fr),wd=sz*rect[2]/rect[3];c.save();ellipse(c,x,y,sz*.25,sz*.045,'#25345255');c.translate(x,y-bob);c.scale(dir,1);c.drawImage(art,...rect,-wd/2,-sz,wd,sz);c.restore()};
 c.save();c.globalAlpha=opacity;
 if(climate.activity==='shelter'){
  draw(2,0,x,y,1,0);draw(3,0,x2,y2,-1,0);
  // A shared striped umbrella shelter visually follows the two friends.
  const mid=(x+x2)/2,top=y-sz*.98,rad=Math.max(sz*.72,(x2-x)*.64);
  c.fillStyle='#f776b3';c.strokeStyle='#27334c';c.lineWidth=2;
  c.beginPath();c.arc(mid,top,rad,Math.PI,0);c.closePath();c.fill();c.stroke();
  c.beginPath();c.moveTo(mid,top);c.lineTo(mid,top+sz*.65);c.stroke();
 }else{
  const jump=Math.abs(Math.sin(t*5))*sz*.06;
  draw(row,phase<.35?1:phase<.65?2:3,x,y,1,jump);draw((row+1)%3,phase<.35?0:phase<.65?2:3,x2,y2,-1,jump*.5);
  if(climate.activity==='snow-play'){
   const flight=(t%2)/2,bx=x+(x2-x)*flight,by=y-sz*.52-Math.sin(flight*Math.PI)*sz*.58;
   ellipse(c,bx,by,sz*.087,sz*.087,'#fff');ellipse(c,w*.18,y+sz*.12,sz*.23,sz*.20,'#f4fcff');ellipse(c,w*.18,y-sz*.11,sz*.17,sz*.15,'#fff');
  }else if(climate.activity==='leaf-play'){
   for(let i=0;i<7;i++){const q=frac(phase+i*.143);ellipse(c,w*.19+Math.sin(q*8+i)*sz*.5,y-sz*.5+q*sz*.7,sz*.07,sz*.035,i%2?'#f6a13d':'#d96343')}
  }else if(climate.activity==='kite-play'){
   const kx=x+sz*(.4+Math.sin(t)*.28),ky=y-sz*1.5;
   c.strokeStyle='#27334c';c.beginPath();c.moveTo(x,y-sz*.45);c.lineTo(kx,ky);c.stroke();
   c.fillStyle='#f268c2';c.beginPath();c.moveTo(kx,ky-sz*.2);c.lineTo(kx+sz*.19,ky);c.lineTo(kx,ky+sz*.25);c.lineTo(kx-sz*.19,ky);c.closePath();c.fill();c.stroke();
  }
 }
 c.restore();
}
export function drawClimate(c,climate,w,h){
 if(!w||!h||climate.season==='off')return;
 c.save();c.fillStyle=COLORS[climate.season];c.fillRect(0,0,w,h);
 if(climate.weather==='rain'){c.fillStyle='rgba(57,92,135,.11)';c.fillRect(0,0,w,h)}
 const moving=climate.animated,t=moving?climate.elapsed/1000:0;
 if(climate.season==='winter'){
  for(let i=0;i<8;i++)ellipse(c,w*(.05+i*.13),h*(i%2?.98:.04),w*.061,h*.035,'rgba(244,252,255,.61)');
 }
 // Bounded particle count and deterministic positions, no full-screen flashes.
 const count=climate.weather==='rain'?58:climate.weather==='snow'?40:climate.weather==='leaves'||climate.weather==='blossoms'?24:climate.weather==='breeze'?15:0;
 if(moving)for(let i=0;i<count;i++){
  let x=frac(i*.61803399+t*(climate.weather==='rain'?.04:.009))*w;
  const y=frac(i*.371+t*(climate.weather==='rain'?.36:.06))*h;
  if(x>w*.30&&x<w*.70&&y>h*.16&&y<h*.85)continue;
  const r=clamp(w/360,1.7,4);
  if(climate.weather==='rain'){
   c.strokeStyle='rgba(205,241,255,.75)';c.lineWidth=1.4;c.beginPath();c.moveTo(x,y);c.lineTo(x-r*1.2,y+r*4);c.stroke();
  }else if(climate.weather==='snow')ellipse(c,x,y,r*(.6+i%3*.2),r*(.6+i%3*.2),'rgba(255,255,255,.9)');
  else ellipse(c,x+Math.sin(t+i)*r*3,y,r*1.6,r*.75,climate.weather==='leaves'?(i%2?'#e8a53e':'#dc7049'):climate.weather==='blossoms'?'#ffc4e4':'#f4ffe0a0');
 }
 c.restore();
}
