import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const game=readFileSync(new URL('../game.js',import.meta.url),'utf8'),html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
assert.match(game,/miniMapExpanded=false/);
assert.match(html,/id="mini-map-toggle"[^>]*aria-expanded="false"/);
assert.match(html,/id="mini-map-open" class="mini-map-open hidden"/);
assert.match(game,/prefs\.map&&miniMapExpanded&&!shopInside/);
const sync=game.slice(game.indexOf('function syncShopMiniMap(){'),game.indexOf('function setShopGraphics(active)'));
const run=new Function('assert',`let miniMapExpanded=false,inside=false;const prefs={map:true};const activeShopRoom=()=>inside;function make(){return {hidden:false,attrs:{},label:{},classList:{toggle(k,value){this.owner.hidden=value}},setAttribute(k,v){this.attrs[k]=v},querySelector(){return this.label}}}const map=make(),toggle=make();map.classList.owner=map;toggle.classList.owner=toggle;const document={getElementById:id=>id==='mini-map-toggle'?toggle:map};${sync}
syncShopMiniMap();assert(map.hidden&&!toggle.hidden);assert.equal(toggle.attrs['aria-expanded'],'false');assert.equal(toggle.label.textContent,'Map');miniMapExpanded=true;syncShopMiniMap();assert(!map.hidden&&!toggle.hidden);assert.equal(toggle.attrs['aria-expanded'],'true');inside=true;syncShopMiniMap();assert(map.hidden&&toggle.hidden);inside=false;syncShopMiniMap();assert(!map.hidden&&!toggle.hidden);miniMapExpanded=false;syncShopMiniMap();assert(map.hidden&&!toggle.hidden);prefs.map=false;syncShopMiniMap();assert(map.hidden&&toggle.hidden);`);
run(assert);console.log('PASS default collapsed, expand/collapse, shop suppression, restore after exit, disable in settings and skipped hidden rendering.');
