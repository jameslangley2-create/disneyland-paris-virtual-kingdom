// Five explicit favorite slots, shared by public player interaction cards.
// Artwork is supplied exclusively by the existing trusted pin catalogue.
export const FAVORITE_PIN_LIMIT=5;
export function normalizeFavorites(input,owned=null){
 return [...new Set((Array.isArray(input)?input:[]).filter(id=>typeof id==='string'&&/^[a-z0-9][a-z0-9-]{0,63}$/.test(id)&&(!owned||owned.includes(id))))].slice(0,FAVORITE_PIN_LIMIT);
}
export function makeFavoritePinCard({favorites,renderPin,pinName,loading=false,unavailable=false,doc=document}){
 const section=doc.createElement('section');section.className='vk-social-favorite-card';section.setAttribute('aria-label','Favorite pins');section.style.cssText='border:1px solid #b99c624d;border-radius:12px;padding:10px;margin:8px 0;background:#142337';
 const h=doc.createElement('strong');h.textContent='Top five favorite pins';section.append(h);
 const grid=doc.createElement('div');grid.className='vk-social-favorite-grid';grid.style.cssText='display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px;margin-top:8px';
 const ids=normalizeFavorites(favorites);
 for(let i=0;i<FAVORITE_PIN_LIMIT;i++){
  const id=ids[i],slot=doc.createElement('div');slot.className='vk-social-favorite-slot';slot.style.cssText='aspect-ratio:1;display:grid;place-items:center;min-width:0;border:1px solid #9c8258;border-radius:8px;background:#0d1a2a;overflow:hidden;padding:2px';
  slot.setAttribute('aria-label',id?(pinName?.(id)||id.replace(/-/g,' ')):'Empty favorite slot');
  if(id){slot.title=pinName?.(id)||id;const art=renderPin?.(id);if(typeof art==='string'&&art.trim()){slot.innerHTML=art;const wrapper=slot.firstElementChild;if(wrapper)wrapper.style.cssText='width:100%;height:100%;min-width:0;max-width:100%;display:grid;place-items:center;margin:0';const svg=slot.querySelector('svg,img');if(svg)svg.style.cssText='display:block;width:100%;height:100%;max-width:100%;object-fit:contain';}else if(art&&doc.defaultView?.Node&&art instanceof doc.defaultView.Node)slot.append(art);else slot.textContent='✦';}
  else {slot.textContent='—';slot.style.borderStyle='dashed';slot.style.opacity='.55';}
  grid.append(slot);
 }
 section.append(grid);const status=doc.createElement('small');status.style.cssText='display:block;margin-top:7px;color:#bdc7d6';status.setAttribute('role','status');status.textContent=loading?'Loading favorite pins…':unavailable?'Favorite pins unavailable while this guest is not nearby.':`${ids.length} / 5 favorite pins`;section.append(status);return section;
}
