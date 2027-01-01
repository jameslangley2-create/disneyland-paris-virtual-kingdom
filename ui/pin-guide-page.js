import {pinGuideEntries,filterPins,AVAILABILITY} from '../models/pins/guide.js?v=authentic-review1';
import {pinArtwork} from '../models/pins/catalogue.js?v=authentic-review1';
const entries=pinGuideEntries(),form=document.getElementById('pin-filters'),grid=document.getElementById('pin-grid'),results=document.getElementById('results'),empty=document.getElementById('empty');
const node=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const currency=n=>n.toLocaleString('en-GB');
function addOption(id,value,label=value){const option=node('option',null,label);option.value=value;document.getElementById(id).append(option);}
for(const [k,v] of Object.entries(AVAILABILITY))addOption('availability',k,v);
for(const [id,items] of [['rarity',entries.map(e=>e.rarity)],['series',entries.map(e=>e.series)],['where',entries.flatMap(e=>e.places)],['origin',entries.map(e=>e.source)]])for(const value of [...new Set(items)].filter(Boolean).sort((a,b)=>a.localeCompare(b,'en-GB')))addOption(id,value);
const counts=Object.fromEntries(Object.keys(AVAILABILITY).map(status=>[status,entries.filter(e=>e.availability===status).length]));
for(const [id,count] of [['total-count',entries.length],['buyable-count',counts.buyable],['reward-count',entries.filter(e=>e.availability==='reward'||e.treasureEligible).length],['other-count',counts.fallback+counts.unavailable]])document.getElementById(id).textContent=count;
function detail(dl,label,value){const box=node('div'),dt=node('dt',null,label),dd=node('dd');if(value instanceof Node)dd.append(value);else dd.textContent=value;box.append(dt,dd);dl.append(box);}
function card(e){
 const article=node('article','pin-card');article.dataset.pinId=e.id;article.dataset.availability=e.availability;
 const art=node('div','art-wrap');art.innerHTML=pinArtwork(e.pin);article.append(art);
 const head=node('header','pin-header'),badge=node('span','pin-status',AVAILABILITY[e.availability]);badge.dataset.availability=e.availability;
 head.append(badge,node('h3','pin-name',e.name),node('p','collection',e.series+' · '+e.rarity));article.append(head);
 const info=node('div','pin-information'),price=node('div','price');
 if(e.prices.length)price.textContent=(e.prices.length===1?currency(e.prices[0]):currency(e.prices[0])+'–'+currency(e.prices.at(-1)))+' Park Coins';else price.textContent=e.availability==='reward'?'Earned reward':'Not on sale';info.append(price);
 const dl=node('dl','pin-details');if(e.offers.length){const list=node('ul','offer-list');for(const o of e.offers){const li=node('li');li.append(node('strong',null,o.shop),node('small',null,o.location+(e.prices.length>1?' · '+currency(o.price)+' coins':'')+(o.fallbackOnly?' · fallback only':'')));list.append(li);}detail(dl,'Where to buy',list);}else{detail(dl,e.availability==='reward'?'Where to earn':'Collection',e.places.join(' · ')||e.release||'No current location');detail(dl,e.availability==='reward'?'How to unlock':'Availability',e.unlock);}
 if(e.artReference){detail(dl,'Reference pin',e.artReference.name);detail(dl,'Original series',e.artReference.series);detail(dl,'Artwork context',e.artReference.relationship);const a=node('a',null,'View reference source');a.href=e.artReference.sourceURL;a.target='_blank';a.rel='noopener noreferrer';detail(dl,'Reference',a);}
 if(e.treasureEligible&&e.availability!=='reward')detail(dl,'Also earn','Pirates Treasure Room · possible random unowned-pin reward from a Rare chest (18% tier chance).');info.append(dl);if(e.description)info.append(node('p','pin-description',e.description));info.append(node('span','source-label',e.source));article.append(info);return article;
}
function draw(){const params=Object.fromEntries(new FormData(form));const pins=filterPins(entries,params);grid.replaceChildren(...pins.map(card));empty.hidden=pins.length!==0;grid.hidden=pins.length===0;results.textContent=`Showing ${pins.length} of ${entries.length} pins`;}
function clear(){form.reset();draw();document.getElementById('query').focus();}
form.addEventListener('submit',e=>{e.preventDefault();draw();});form.addEventListener('input',draw);form.addEventListener('change',draw);document.getElementById('clear-filters').addEventListener('click',clear);document.getElementById('empty-clear').addEventListener('click',clear);draw();
