// Pure, responsive layout helpers. No gameplay state is changed.
const finite=(value,fallback)=>Number.isFinite(value)?value:fallback;
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
export const CARD_ASPECT=750/550;
export const MIN_BOARD_ZOOM=.65;
export const MAX_BOARD_ZOOM=1;
// The playing surface includes the floating dock, but the actual board
// receives only its clear, unobstructed grid area. Fit is the upper limit:
// every occupied cell, placement target and route remains inside that area.
export function fitBoardViewport(width,height,cols,rows,zoom=1){
 width=Math.max(0,finite(width,0));height=Math.max(0,finite(height,0));
 cols=Math.max(1,Math.floor(finite(cols,1)));rows=Math.max(1,Math.floor(finite(rows,1)));
 zoom=clamp(finite(zoom,1),MIN_BOARD_ZOOM,MAX_BOARD_ZOOM);
 const spacing=.055,down=n=>Math.floor(Math.max(0,n)*64)/64;
 // Reserve room for outlines and shadows on normal screens, but keep
 // an actual fit even for very tiny or temporarily hidden viewports.
 const padding=down(Math.min(20,width*.1,height*.1));
 const availableWidth=Math.max(0,width-padding),availableHeight=Math.max(0,height-padding);
 const maxFit=Math.min(availableWidth/(cols+spacing*(cols-1)),availableHeight/(rows*CARD_ASPECT+spacing*(rows-1)));
 const tileWidth=down(maxFit*zoom),tileHeight=down(tileWidth*CARD_ASPECT),gap=down(tileWidth*spacing);
 return {tileWidth,tileHeight,gap,padding,zoom};
}
// Pad the visible grid with symmetric, real coordinate cells only when
// doing so does not reduce the maximum fitted card size. Empty spaces are
// presentation only, never a claim that a card is legal there.
export function boardDisplayBounds(bounds,width,height){
 const result={...bounds};
 const cols=bounds.maxX-bounds.minX+1,rows=bounds.maxY-bounds.minY+1;
 const baseline=fitBoardViewport(width,height,cols,rows,1);
 if(baseline.tileWidth<12)return result;
 let c=cols,r=rows;
 for(let pair=0;pair<4;pair++){
  if(fitBoardViewport(width,height,c+2,r,1).tileWidth<baseline.tileWidth)break;
  c+=2;result.minX--;result.maxX++;
 }
 for(let pair=0;pair<4;pair++){
  if(fitBoardViewport(width,height,c,r+2,1).tileWidth<baseline.tileWidth)break;
  r+=2;result.minY--;result.maxY++;
 }
 return result;
}
export function handViewport(width,height,desiredHeight,gap=7){
 width=Math.max(1,finite(width,1));height=Math.max(1,finite(height,1));
 const inset=12;
 const availableWidth=Math.max(1,width-inset);
 const availableHeight=Math.max(1,height-8);
 const cardHeight=Math.max(1,Math.floor(Math.min(availableHeight,finite(desiredHeight,140),availableWidth*CARD_ASPECT)));
 const cardWidth=Math.max(1,Math.min(Math.floor(cardHeight/CARD_ASPECT),availableWidth));
 const capacity=clamp(Math.floor((availableWidth+gap)/(cardWidth+gap)),1,48);
 return {cardWidth,cardHeight,capacity};
}
export function handPageInfo(length,capacity,page=0){
 length=Math.max(0,Math.floor(finite(length,0)));capacity=clamp(Math.floor(finite(capacity,1)),1,48);
 const pages=Math.max(1,Math.ceil(length/capacity));
 page=clamp(Math.floor(finite(page,0)),0,pages-1);
 return {page,pages,start:page*capacity,end:Math.min(length,(page+1)*capacity)};
}

// A modest, readable fan. Card paging remains governed by the familiar
// non-overlapping capacity; the fan never creates tiny, buried hit targets.
// Return geometry in pixels so CSS, mouse/touch and test bounds agree.
export function fanHandViewport(width,height,desiredHeight,gap=7,{flat=false}={}){
 width=Math.max(1,finite(width,1));height=Math.max(1,finite(height,1));
 const base=handViewport(width,height,desiredHeight,gap);
 if(flat||width<100||height<62||base.cardWidth<35){
  return {...base,fan:false,angle:0,arc:0,lift:0,gap,width,height};
 }
 const angle=9,rad=angle*Math.PI/180,cos=Math.cos(rad),sin=Math.sin(rad);
 const arc=Math.min(9,Math.floor(height*.065)),lift=3;
 const h=Math.max(1,Math.floor(Math.min(base.cardHeight,(height-8-arc-2*lift)/(cos+sin/CARD_ASPECT))));
 const w=Math.max(1,Math.floor(h/CARD_ASPECT));
 if(w<35)return {...base,fan:false,angle:0,arc:0,lift:0,gap,width,height};
 return {cardWidth:w,cardHeight:h,capacity:base.capacity,fan:true,angle,arc,lift,gap,width,height};
}
export function fanHandPoses(geometry,count){
 const {cardWidth:w,cardHeight:h,capacity,fan,angle,arc,width,gap}=geometry;
 count=clamp(Math.floor(finite(count,0)),0,capacity);
 if(!count)return [];
 const radians=angle*Math.PI/180;
 const outer=w*Math.cos(radians)+h*Math.sin(radians);
 const span=Math.max(0,width-12-outer);
 // At standard viewport sizes this creates a gentle fan with full-size
 // tap regions. The center of every card is outside every other card.
 const step=count===1?0:Math.min(fan?w+Math.min(3,gap):w+gap,span/(count-1));
 return Array.from({length:count},(_,i)=>{
  const t=count===1?0:(i/(count-1)*2-1);
  return {x:(i-(count-1)/2)*step,y:fan?arc*(t*t-.5):0,angle:fan?angle*t:0};
 });
}
