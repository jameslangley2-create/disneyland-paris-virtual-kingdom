export const FORTUNE_INTERVAL=12*60*60*1000;
export const fortunePin=Object.freeze({id:'esmeralda-pin',name:'Esmeralda the Fortune Teller',subtitle:'Main Street · Emporium',series:'Kingdom Characters',rarity:'Visit Reward',glyph:'🔮',shape:'round',colors:['#e1bd69','#50346a','#28887e'],tradeable:true,release:'Emporium Fortune'});
export const fortuneArt='<circle cx="50" cy="46" r="25" fill="#4d346f" stroke="#f3d890" stroke-width="3"/><circle cx="44" cy="38" r="8" fill="#b8b2e7" opacity=".9"/><path d="M30 73Q50 62 70 73L73 80H27Z" fill="#c19b50" stroke="#fff0b5" stroke-width="2"/><path d="M50 23L53 29L60 31L53 34L50 41L47 34L40 31L47 29Z" fill="#fff1bc"/><path d="M24 26L26 31L31 33L26 35L24 40L22 35L17 33L22 31Z" fill="#fff0bd"/><path d="M75 46L77 51L82 53L77 55L75 60L73 55L68 53L73 51Z" fill="#fff0bd"/><path d="M15 83H85L78 92H22Z" fill="#296a65" stroke="#f3d890" stroke-width="2"/><text x="50" y="89.8" font-size="6.4" text-anchor="middle" font-family="Georgia" font-weight="bold" fill="#ffedba">ESMERALDA</text>';
export const fortunes=Object.freeze([
 'A little kindness today will bring you a wonderful new memory.',
 'A new friend awaits beneath the golden lights of Main Street.',
 'The most unexpected path may lead you to your favourite adventure.',
 'A treasured keepsake will remind you of a day full of magic.',
 'Look beyond the castle towers. There is always another story waiting.',
 'A brave heart and a generous spirit are your greatest treasures.'
]);
export function fortuneFor(time=Date.now()){return fortunes[Math.abs(Math.floor(time/ FORTUNE_INTERVAL))%fortunes.length];}
export const COMMON_VISIT_PIN_IDS=Object.freeze(['vmk-aladdin-pin','vmk-alice-wonderland-pin','vmk-autopia-pin','vmk-cinderella-pin','vmk-disney-mgm-studio-pin','vmk-animal-kingdom-pin','vmk-california-adventure-pin','vmk-dumbo-pin','vmk-epcot-pin','vmk-fantasyland-castle-pin','vmk-hong-kong-fantasyland-pin','vmk-hong-kong-main-street-pin','main-street-usa-pin','disney-co-toy-pin','candy-palace-pin','caseys-hotdog-pin','storybook-store-pin','castle-pin','cafe-pin','gifts-pin','bakery-pin']);
function grantPin(state,id){
 if(state.pins.includes(id))return false;
 state.pins.push(id);if(!state.ownedItems.includes(id))state.ownedItems.push(id);
 if(state.displayedPins.length<15){state.displayedPins.push(id);state.activePin??=id;}
 return true;
}
export function claimGuestFortune(state,now=Date.now(),roll=Math.random){
 const last=Number.isFinite(state.esmeraldaVisitAt)&&state.esmeraldaVisitAt>0?state.esmeraldaVisitAt:null;
 if(last!==null&&now<last+FORTUNE_INTERVAL)return {status:'cooldown',nextAt:last+FORTUNE_INTERVAL};
 const first=last===null;state.esmeraldaVisitAt=now;state.coins+=50;
 let bonusPin=null;
 if(first)grantPin(state,fortunePin.id);
 else if(roll()<0.05){
  const pool=COMMON_VISIT_PIN_IDS.filter(id=>!state.pins.includes(id));
  if(pool.length){bonusPin=pool[Math.min(pool.length-1,Math.floor(roll()*pool.length))];grantPin(state,bonusPin);}
 }
 return {status:first?'first':'returned',nextAt:now+FORTUNE_INTERVAL,bonusPin};
}
export function fortuneCopy(result,time=Date.now()){
 const quote=fortuneFor(time);
 if(result.status==='first')return quote+' Your first fortune: 50 Park Coins and my exclusive pin!';
 if(result.status==='returned')return quote+' Welcome back! 50 Park Coins for your visit.'+(result.bonusPin?' A common pin was added to your collection.':'');
 if(result.status==='cooldown'){const tm=typeof result.nextAt==='number'?result.nextAt:Date.parse(result.nextAt);const minutes=Math.max(1,Math.ceil((tm-time)/60000));return quote+' Come back for your next reward in '+(minutes>=60?Math.floor(minutes/60)+'h '+minutes%60+'m':minutes+'m')+'.';}
 return 'The crystal is resting. Please try again in a moment.';
}
