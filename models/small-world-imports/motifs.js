export const colors={ivory:'#fff0cf',cream:'#fce6b5',white:'#fffae5',gold:['#d2a64c',.48],brass:['#efce80',.45],pink:'#e78f9d',rose:'#c75f80',aqua:'#68abc0',teal:'#387b92',navy:'#304c7a',lilac:'#9b8fc1',purple:'#76639d',green:'#85ae85',mint:'#c1d8b5',red:'#b94d55',sky:['#81b5d1',.18,.15],glass:['#afdae5',.30,.17],glow:['#fff1c4',.14,.6],wood:'#ad794d',deep:'#18445b',paper:'#eedcac',black:'#363450'};
const PI=Math.PI;
export function diamond(d,key,x,y,z,w,h,depth=.05){d.box(key,x,y,z,w,h,depth,0);/* use sculpted face triangles via rods below */ }
export function star(d,key,x,y,z,r,n=8,depth=.067){
 const a=i=>[x+Math.sin(i*PI/n)*(i%2?r*.43:r),y+Math.cos(i*PI/n)*(i%2?r*.43:r),z];
 for(let i=0;i<n*2;i++)d.rod(key,a(i),a((i+1)%(n*2)),depth,5);
 d.sphere('gold',x,y,z,depth*1.3);
}
export function clock(d,x,y,z,r){
 // Radial face, raised hands and applied brass numerals.
 d.rod('gold',[x,y,z-.11],[x,y,z+.10],r,40);d.rod('ivory',[x,y,z+.09],[x,y,z+.13],r*.89,40);
 for(let i=0;i<12;i++){const a=i*PI/6;const v=(s)=>[x+Math.sin(a)*r*s,y+Math.cos(a)*r*s,z+.155];
  d.rod('navy',v(i%3===0?.65:.73),v(.82),r*.022,6);}
 for(const [angle,l] of [[-PI/3,.65],[PI/4,.45]])d.rod('navy',[x,y,z+.18],[x+r*l*Math.sin(angle),y+r*l*Math.cos(angle),z+.18],r*.045,6);
 d.sphere('gold',x,y,z+.2,r*.07);
}
export function sign(d,name,title,subtitle,w=1024,h=256){
 return d.paint(name,w,h,(c,w,h)=>{c.fillStyle='#264f76';c.fillRect(0,0,w,h);c.strokeStyle='#f0d98f';c.lineWidth=12;c.strokeRect(13,13,w-26,h-26);c.lineWidth=3;c.strokeRect(29,29,w-58,h-58);c.fillStyle='#f9e7b5';c.textAlign='center';c.textBaseline='middle';c.font='bold '+Math.floor(h*.26)+'px Georgia';c.fillText(title,w/2,h*.40,w-90);c.font='italic '+Math.floor(h*.16)+'px Georgia';c.fillText(subtitle,w/2,h*.73,w-100);});
}
export function panel(d,x,y,z,w,h,color){
 d.box('gold',x,y,z,w+.12,h+.12,.14);d.box(color,x,y,z+.09,w,h,.13);
 for(const s of [-1,1])d.box('ivory',x+s*w*.43,y,z+.17,.045,h*.83,.04);
 star(d,'gold',x,y,z+.18,Math.min(w,h)*.24,4,.025);
}
export function tower(d,x,z,w,h,color,y=0){
 d.box(color,x,y+h/2,z,w,h,w);d.box('ivory',x,y+h-.10,z,w+.16,.19,w+.16);d.box('gold',x,y+h+.07,z,w+.22,.09,w+.22);
 d.cylinder('gold',x,y+h+.59,z,w*.65,1.04,8,0);d.sphere('gold',x,y+h+1.15,z,.10);
}
