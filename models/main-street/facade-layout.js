// Paris Main Street, compressed onto the current world. Visitor faces -z;
// the west (left) side is +x and Liberty Arcade. The east side is -x.
// The shops are intentionally closed scenery. Two contiguous blocks on each
// side leave the six-unit Flower/Market Street cross-passage and rear arcades.
const west=[
 ['emporium','Emporium',3.7,12,'emporium','ochre','#cfa56c','#f1ddb6','#a83f3f','#625b50','DRY GOODS · FANCY GOODS','town'],
 ['emporium-country','Emporium · Country Goods',-4.5,3.7,'veranda','honey','#deb982','#f4e2bd','#a44746','#74654c','COUNTRY GOODS · STATIONERY',''],
 ['emporium-flower','Emporium · Flower Street',-14,-4.5,'mansard','aqua','#85b9ae','#f1dfbc','#367d73','#3d786e','BANGLES & BEADS','south'],
 ['walts',"Walt's – An American Restaurant",-29.2,-20,'walts','salmon','#d59d83','#f4dcb1','#21634e','#8c4139','AN AMERICAN RESTAURANT','north'],
 ['lillys',"Lilly's Boutique",-32.9,-29.2,'boutique','rose','#cbad9c','#ede0cb','#7a4853','#6a626e','HOME COLLECTION',''],
 ['disney-co','Disney & Co.',-41.6,-32.9,'toys','mustard','#d1b170','#dec995','#77583c','#4c6074','TOYS · DOLLS · NOVELTIES',''],
 ['caseys',"Casey's Corner",-49,-41.6,'caseys','butter','#e4c88e','#fff0cf','#a8363b','#635747','AMERICAN BALLPARK CLASSICS','plaza'],
];
const east=[
 ['floras',"New Century Notions · Flora's",5.5,12,'flora','sand','#c8b392','#f1dfbd','#a54747','#5c8b79','NEW CENTURY NOTIONS','town'],
 ['candy','Boardwalk Candy Palace',-1.5,5.5,'candy','teal','#51847d','#bad5cb','#c5677e','#30585a','SWEETS · CONFECTIONERY',''],
 ['clothiers','Disney Clothiers, Ltd.',-8.6,-1.5,'clothiers','ice','#8eb6b5','#f1e6ca','#325d66','#50737a','FINE CLOTHING',''],
 ['motors','Main Street Motors',-14,-8.6,'motors','claret','#99534f','#ebcfa9','#782d35','#5d534e','AUTO SERVICE','south'],
 ['market-deli','Market House Deli',-26.15,-20,'deli','cream','#d6c9aa','#f1e2cb','#b4373e','#a24e42','DELICATESSEN · SANDWICHES','north'],
 ['harringtons',"Harrington's Fine China & Porcelains",-32.1,-26.15,'harrington','pink','#d59496','#f7e4c9','#3a5756','#756f67','FINE CHINA · PORCELAINS',''],
 ['cable-car','Cable Car Bake Shop',-36.7,-32.1,'bakery','sage','#94aba1','#ece3cd','#3e6871','#607975','PASTRIES & COFFEE',''],
 ['cookie-kitchen','Cookie Kitchen',-40.45,-36.7,'cookie','brick','#ae6856','#edd5b1','#75473c','#6f6660','FRESH-BAKED COOKIES',''],
 ['gibson-girl','Gibson Girl Ice Cream Parlour',-46,-40.45,'gibson','terracotta','#ab6550','#f2dbaf','#a8383a','#77534c','ICE CREAM PARLOUR',''],
 ['victorias',"Victoria's Home-Style Restaurant",-49,-46,'victoria','white','#ded7bd','#f7eed5','#478383','#737065','HOME-STYLE RESTAURANT','plaza'],
];
// A building's x range is exactly abs(x)=13..23. Decorative surfaces and
// posts remain in that footprint; rear-wall signs are recessed from arcade.
export const mainStreetBuildings=[...west.map(b=>[1,b]),...east.map(b=>[-1,b])].map(([side,[id,name,z0,z1,style,colourKey,base,trim,accent,roof,subtitle,corner]])=>({id,name,side,x:side*18,z:(z0+z1)/2,halfW:5,halfD:(z1-z0)/2,z0,z1,style,colourKey,base,trim,accent,roof,subtitle,corner}));
export const mainStreetFacadeBlocks=(x,z,pad=.34)=>mainStreetBuildings.some(b=>Math.hypot(Math.max(Math.abs(x-b.x)-b.halfW,0),Math.max(Math.abs(z-b.z)-b.halfD,0))<pad);
export const mainStreetCrossing={z0:-20,z1:-14,street:'Flower/Market Street'};
