import {ART_WIDTH,ART_HEIGHT,PAWN_COLORS,phaseLength,sceneTokenPosition} from './scenic-scene.js';
const INK='#17283d', clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function ellipse(c,x,y,rx,ry,fill,stroke=false){
 c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill();
 if(stroke){c.strokeStyle=INK;c.stroke()}
}
function roundRect(c,x,y,w,h,r,fill,outline=INK){
 c.beginPath();if(typeof c.roundRect==='function')c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);c.fillStyle=fill;c.fill();
 if(outline){c.strokeStyle=outline;c.stroke()}
}
function star(c,x,y,r,fill){
 c.beginPath();
 for(let n=0;n<10;n++){const a=-Math.PI/2+n*Math.PI/5,rad=n%2?r*.46:r;const xx=x+Math.cos(a)*rad,yy=y+Math.sin(a)*rad;n?c.lineTo(xx,yy):c.moveTo(xx,yy)}
 c.closePath();c.fillStyle=fill;c.fill();c.strokeStyle=INK;c.stroke();
}
function pawn(c,x,y,size,color,hop,active){
 c.save();c.translate(x,y);c.lineWidth=Math.max(1,size*.055);
 ellipse(c,0,2+size*.06,size*.37,size*.15,'#17283d48');
 c.translate(0,-hop*size*.42);
 if(active)ellipse(c,0,size*.03,size*.43,size*.19,'#fff4becc',true);
 ellipse(c,0,-size*.08,size*.33,size*.13,color,true);
 c.beginPath();c.moveTo(-size*.24,-size*.1);c.quadraticCurveTo(-size*.25,-size*.23,-size*.11,-size*.49);
 c.lineTo(size*.11,-size*.49);c.quadraticCurveTo(size*.24,-size*.23,size*.24,-size*.1);c.closePath();
 c.fillStyle=color;c.fill();c.strokeStyle=INK;c.stroke();
 ellipse(c,0,-size*.56,size*.19,size*.19,color,true);
 ellipse(c,-size*.065,-size*.63,size*.055,size*.05,'#ffffffaa');
 // A printed star on each miniature pawn, not an actual match Prize.
 star(c,0,-size*.25,size*.105,'#fff2ad');
 c.restore();
}
const FACE={
 1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],
 4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],
 6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]
};
function die(c,x,y,s,value,rotation){
 c.save();c.translate(x,y);c.rotate(rotation);c.lineWidth=Math.max(1,s*.065);
 roundRect(c,-s*.48,-s*.48,s*.96,s*.96,s*.16,'#fff8d7');
 for(const [a,b] of FACE[value])ellipse(c,a*s*.25,b*s*.25,s*.075,s*.075,INK);
 c.restore();
}
function tinyCard(c,x,y,s,color,front,tilt,scale=1){
 c.save();c.translate(x,y);c.rotate(tilt);c.scale(scale,1);c.lineWidth=Math.max(.8,s*.05);
 roundRect(c,-s*.32,-s*.47,s*.64,s*.94,s*.075,front?'#ffefc2':color);
 roundRect(c,-s*.25,-s*.39,s*.5,s*.78,s*.045,front?'#fffbe8':'#ffffff30',null);
 star(c,0,0,s*.18,front?'#ffce40':'#fff5c9');c.restore();
}
// Draw into a transparent canvas below the actual playable grid and dock.
// Coordinates scale exactly with the stretched underlying illustration.
export function drawScene(c,s,w,h,clear=true){
 if(!w||!h)return;
 if(clear)c.clearRect(0,0,w,h);
 const size=clamp(Math.min(w,h)*.063,13,39);
 const toScreen=p=>({x:p.x/ART_WIDTH*w,y:p.y/ART_HEIGHT*h});
 for(let i=0;i<s.tokens.length;i++){
  const p=sceneTokenPosition(s,i),point=toScreen(p);
  pawn(c,point.x,point.y,size,PAWN_COLORS[i],p.hop,i===s.active);
 }
 const token=toScreen(sceneTokenPosition(s,s.active));
 const side=token.x>w*.6?-1:1;
 const x=clamp(token.x+side*size*1.12,size*.8,w-size*.8),y=clamp(token.y-size*.38,size*.8,h-size*.8);
 if(s.phase==='roll'){
  const p=s.elapsed/phaseLength(s),t=Math.min(1,p*1.4),face=p<.73?1+Math.floor(p*19)%6:s.roll;
  die(c,x+Math.sin(p*13)*(1-t)*size*.3,y-Math.sin(p*Math.PI)*size*.28,size*.78,face,p<.8?(1-t)*8:0);
 }else if(s.phase==='walk'&&s.elapsed<380){
  c.globalAlpha=1-s.elapsed/380;die(c,x,y,size*.72,s.roll,0);c.globalAlpha=1;
 }else if(s.phase==='draw'){
  const p=s.elapsed/phaseLength(s),color=PAWN_COLORS[s.active];
  c.globalAlpha=p>.86?(1-p)/.14:1;
  tinyCard(c,x-3,y+3,size*.82,color,false,-.2);tinyCard(c,x,y,size*.82,color,false,.1);
  const lift=Math.min(1,p*2.5),flip=Math.min(1,Math.max(0,(p-.28)*4));
  tinyCard(c,x+side*size*.85*lift,y-size*.36*lift,size*.86,color,flip>.5,side*.36*lift,Math.max(.08,Math.abs(Math.cos(flip*Math.PI))));
  c.globalAlpha=1;
 }
}
