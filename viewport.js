// Pure, responsive layout helpers. No gameplay state is changed.
const finite=(value,fallback)=>Number.isFinite(value)?value:fallback;
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
export const CARD_ASPECT=750/550;
export function fitBoardViewport(width,height,cols,rows,zoom=1){
 width=Math.max(0,finite(width,0));height=Math.max(0,finite(height,0));
 cols=Math.max(1,Math.floor(finite(cols,1)));rows=Math.max(1,Math.floor(finite(rows,1)));
 zoom=clamp(finite(zoom,1),.65,3);
 const padding=16,spacing=.06;
 const fit=Math.min((width-padding)/(cols+spacing*(cols-1)),(height-padding)/(rows*CARD_ASPECT+spacing*(rows-1)),104);
 // At extreme board extents this floor keeps hit targets nonzero; the field
 // remains pannable rather than enlarging the document.
 let fitted=Math.max(6,Math.floor(fit));
 const dims=w=>({tileHeight:Math.max(8,Math.round(w*CARD_ASPECT)),gap:Math.max(1,Math.floor(w*spacing))});
 while(fitted>6){const {tileHeight,gap}=dims(fitted);if(cols*fitted+(cols-1)*gap+padding<=width&&rows*tileHeight+(rows-1)*gap+padding<=height)break;fitted--}
 const tileWidth=Math.max(6,Math.floor(fitted*zoom));
 return {tileWidth,...dims(tileWidth),padding,zoom};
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
