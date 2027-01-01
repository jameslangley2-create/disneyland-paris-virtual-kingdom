// Isolated Magic slot, usable by the existing or refreshed Lanyard editor.
// State/ownership/activation always comes from the supplied account handlers.
import {fireworksMagicPinArt} from '../models/pins/fireworks-magic.js?v=magic1';
import {GOLD_SCORE} from '../models/fireworks/rules-v7.js?v=finale7';
const fmt=n=>Number(n).toLocaleString('en-GB');
export function renderMagicSection({document:doc=globalThis.document,enabled=false,loading=false,owned=false,equipped=false,goldStreak=0,cooldownSeconds=0,canEquip=false,canActivate=false,reason='',onEquip=()=>{},onActivate=()=>{}}={}){
 const node=(tag,cls,text)=>{const el=doc.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=String(text);return el;};
 const section=node('section','lanyard-magic-section');section.dataset.magicSection='1';
 const header=node('div','lanyard-magic-header');header.append(node('span','lanyard-magic-kicker','MAGIC PIN'),node('span','lanyard-magic-badge',equipped?'EQUIPPED':owned?'OWNED':'LOCKED'));section.append(header);
 const body=node('div','lanyard-magic-body'),art=node('div','lanyard-magic-art');art.innerHTML=fireworksMagicPinArt();body.append(art);
 const copy=node('div','lanyard-magic-copy');copy.append(node('h3','','Fireworks Magic'),node('p','',owned?'Raise your hands and launch colourful stars into a giant Mickey firework. Cosmetic only.':'Earn five consecutive verified Gold-ranked Castle Fireworks shows at '+fmt(GOLD_SCORE)+'+ points.'));
 if(!owned){const streak=node('div','lanyard-magic-streak'),n=Math.max(0,Math.min(5,Number(goldStreak)||0));for(let i=0;i<5;i++)streak.append(node('span',i<n?'earned':'','✦'));streak.setAttribute('aria-label',n+' of five consecutive Gold shows');copy.append(streak,node('small','',loading?'Checking ranked progress…':enabled?n+' / 5 consecutive Gold shows':'Ranked online reward'));}
 else copy.append(node('small','','60-second recharge · Outdoor park areas only'));body.append(copy);section.append(body);
 const controls=node('div','lanyard-magic-actions');
 const equip=node('button','pin-action secondary',equipped?'Unequip magic':'Equip magic');equip.type='button';equip.dataset.magicEquip='1';equip.hidden=!owned;equip.disabled=!enabled||!owned||!canEquip||loading;equip.addEventListener('click',()=>onEquip(!equipped));
 const activate=node('button','pin-action magic-cast',cooldownSeconds>0?'Ready in '+cooldownSeconds+'s':'✦ Cast Magic');activate.type='button';activate.dataset.magicActivate='1';activate.hidden=!owned||!equipped;activate.disabled=!enabled||!owned||!equipped||!canActivate||cooldownSeconds>0||loading;activate.addEventListener('click',()=>onActivate());
 controls.append(equip,activate);if(owned)section.append(controls);const note=node('p','lanyard-magic-note',reason||(!owned?'Practice and pre-start cancellations do not count. A below-Gold or abandoned started ranked show breaks the streak.':''));note.setAttribute('role','status');note.dataset.magicNote='1';if(note.textContent)section.append(note);else{note.hidden=true;section.append(note);}return section;
}
export function updateMagicCooldown(section,{cooldownSeconds=0,canActivate=false,reason=''}={}){const button=section?.querySelector('[data-magic-activate]');if(!button||button.hidden)return;button.textContent=cooldownSeconds>0?'Ready in '+cooldownSeconds+'s':'✦ Cast Magic';button.disabled=!canActivate||cooldownSeconds>0;const note=section.querySelector('[data-magic-note]');if(note){note.textContent=reason;note.hidden=!reason;}}
