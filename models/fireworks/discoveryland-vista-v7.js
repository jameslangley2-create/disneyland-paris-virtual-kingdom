// Original Belle-Epoque Discoveryland scene dressing; no external artwork.
// World-space stage fixtures and matching normalized mobile-cache animation data.
const TAU=2*Math.PI, ORBIT_R=4.45, ORBIT_X=12.6, ORBIT_Z=25.1, ORBIT_Y=3.65;
export const DISCOVERY_ORBIT=Object.freeze({x:ORBIT_X,z:ORBIT_Z,y:ORBIT_Y,r:ORBIT_R,count:12,speed:.29});
export function buildDiscoverylandVista({B,scene,root,g,group,materials,compact,lamps,cx,cz,roofProfile,A,E}){
 const V=B.Vector3, point=(x,y,z)=>new V(x,y,z), stars=[],cannon=[];
 const orbit=DISCOVERY_ORBIT;
 const addLamp=(x,y,z)=>lamps.push(point(x,y,z));
 // Brass stringcourses, riveted arches, monumental moon-and-star reliefs.
 // The reference is the 1995 Paris attraction's retro-future architecture,
 // not a copy of a photograph or a reconstruction of ride mechanisms.
 const seg=compact?16:22;
 function ring(k,x,y,z,r,t=.07,n=seg){
  for(let j=0;j<n;j++){const a=j*TAU/n,b=(j+1)*TAU/n;g.rod(k,[x+Math.cos(a)*r,y,z+Math.sin(a)*r],[x+Math.cos(b)*r,y,z+Math.sin(b)*r],t,5);}
 }
 for(const [radius,y] of [[13.87,1.98],[13.76,2.23],[13.16,2.56],[9.96,4.79],[5.17,8.04]])ring('dCopperLight',cx,y,cz,radius,.072);
 // Alternating amber buttresses, glazed round portholes and ribs at
 // the lower tier form the very recognizable red-bronze observatory.
 for(let i=0;i<18;i++){
  const a=i*TAU/18,xx=Math.cos(a),zz=Math.sin(a),yaw=Math.PI/2-a,X=cx+xx*13.68,Z=cz+zz*13.68;
  g.box('dCopperDeep',X,1.10,Z,.32,1.82,.19,yaw);
  g.box('dGold',X+xx*.13,1.77,Z+zz*.13,.46,.21,.13,yaw);
  g.box('dCopperLight',X+xx*.12,.26,Z+zz*.12,.42,.24,.14,yaw);
  if(i%2===0){const tx=cx+xx*13.79,tz=cz+zz*13.79;g.canopy('dBrass',tx,1.49,tz,.28,.28,.28);g.canopy('dGlassBlue',tx+xx*.105,1.49,tz+zz*.105,.21,.21,.21);}
 }
 // Front-facing celestial emblems sit directly on the sloping roof,
 // not in the playable sky. They are permanently mounted physical décor.
 const glimmer=materials.dDiscoveryGlimmer=new B.StandardMaterial('fw-discovery-glimmer',scene);
 glimmer.disableLighting=true;glimmer.diffuseColor.set(.84,.52,.18);glimmer.emissiveColor.set(.92,.62,.30);glimmer.specularColor.set(0,0,0);
 for(let i=0;i<7;i++){
  const a=-Math.PI*.88+i*Math.PI*.135,ringIdx=i%2?6:4,[r,y]=roofProfile[ringIdx],v=point(cx+Math.cos(a)*(r+.22),y+.13,cz+Math.sin(a)*(r+.22));
  const tangent=[-Math.sin(a),0,Math.cos(a)],up=[-Math.cos(a)*.56,.83,-Math.sin(a)*.56];
  // Gold star profile on the roof plane. Use a slim tube outline and a
  // subdued glowing center so it cannot be mistaken for a firework target.
  const rr=i%2?.59:.75,points=[];
  for(let j=0;j<10;j++){const b=-Math.PI/2+j*Math.PI/5,R=rr*(j%2?.42:1);points.push([v.x+tangent[0]*Math.cos(b)*R+up[0]*Math.sin(b)*R,v.y+up[1]*Math.sin(b)*R,v.z+tangent[2]*Math.cos(b)*R+up[2]*Math.sin(b)*R]);}
  for(let j=0;j<10;j++)g.rod('dGold',points[j],points[(j+1)%10],.055,5);
  g.canopy('dDiscoveryGlimmer',v.x,v.y,v.z,.16,.16,.16);stars.push(v);
 }
 // Finial lantern with tiny warm halo and gold crown.
 for(let i=0;i<8;i++){const a=i*TAU/8,x=cx+.67*Math.cos(a),z=cz+.67*Math.sin(a);g.rod('dGold',[x,10.72,z],[cx+.30*Math.cos(a),11.47,cz+.30*Math.sin(a)],.057,6);g.canopy('dGoldLight',x,10.77,z,.13,.13,.13);}
 g.canopy('dBrass',cx,11.93,cz,.55,.31,.55);g.canopy('dGoldLight',cx,12.15,cz,.22,.24,.22);stars.push(point(cx,12.15,cz));
 // Decorative ride-launch gantry lights. These are scenic bulbs only,
 // not a functioning cannon or projectile. No fire or trajectory effect.
 const side=[(E[2]-A[2])/Math.hypot(E[0]-A[0],E[2]-A[2]),0,-(E[0]-A[0])/Math.hypot(E[0]-A[0],E[2]-A[2])];
 for(let j=0;j<12;j++){
  const f=.065+j*.079,p=A.map((v,i)=>v+(E[i]-v)*f),xx=p[0]+side[0]*.87,zz=p[2]+side[2]*.87;
  g.canopy('dBrass',xx,p[1]+.18,zz,.23,.23,.23);g.canopy('dDiscoveryGlimmer',xx+side[0]*.075,p[1]+.21,zz+side[2]*.075,.13,.14,.13);
  cannon.push(point(xx+side[0]*.075,p[1]+.21,zz+side[2]*.075));
 }
 const tip=E.map((v,i)=>v+(v-A[i])*.066);
 // Distinctive ornate broad copper mouth, gilded ring and warm throat.
 g.rod('dCopperDeep',E,tip,.83,18);g.rod('dCopperLight',E.map((v,i)=>v+(v-A[i])*.040),tip,.92,18);
 g.rod('dGold',E.map((v,i)=>v+(v-A[i])*.061),tip,.94,18);
 g.rod('dDiscoveryGlimmer',E.map((v,i)=>v+(v-A[i])*.062),tip,.65,16);cannon.push(point(...tip));
 // Orbitron: proper circular flying-machine carousel, stately central
 // armillary sculpture, radial arms and twelve copper/teal spacecraft.
 const {x,z,y,r,count}=orbit;
 g.tube('dStone',x,.24,z,5.35,.46,seg);g.tube('dCopperDeep',x,.52,z,5.18,.15,seg);g.tube('dGold',x,.64,z,5.06,.10,seg);g.tube('dTealDeep',x,.75,z,4.87,.14,seg);
 g.tube('dBrass',x,1.0,z,1.24,.54,16,.82);g.tube('dCopperDeep',x,1.65,z,.86,.76,16,.81);g.tube('dGold',x,2.07,z,.77,.14,16);g.tube('dTealLight',x,3.45,z,.50,2.6,14,.82);
 // A pair of small brass lantern pylons and benches frame the central plaza.
 for(const s of [-1,1]){
  const qx=3+s*7.65,qz=18.0;g.tube('dCopperDeep',qx,.23,qz,.40,.46,9);g.tube('dBrass',qx,.53,qz,.29,.18,9);g.rod('dIron',[qx,.6,qz],[qx,2.18,qz],.073,7);
  g.canopy('dGlass',qx,2.27,qz,.29,.40,.29);g.tube('dGold',qx,2.50,qz,.24,.11,9,.18);addLamp(qx,2.27,qz);
  for(let j=0;j<10;j++){const a=j*TAU/10,b=(j+1)*TAU/10;g.rod('dGold',[qx+.29*Math.cos(a),2.27+.38*Math.sin(a),qz],[qx+.29*Math.cos(b),2.27+.38*Math.sin(b),qz],.035,5);}
  const bx=qx+s*1.2,bz=qz+1.8;g.box('dCopperLight',bx,.64,bz,2.1,.12,.59);g.box('dTealDeep',bx,.97,bz+.26,2.06,.34,.10);for(const i of [-1,1]){g.rod('dIron',[bx+i*.82,.11,bz-.19],[bx+i*.82,.65,bz-.19],.07,6);g.rod('dBrass',[bx+i*.82,.11,bz+.23],[bx+i*.82,1.15,bz+.23],.07,6);}
 }
 const globeY=5.0;g.ell('dCopperLight',x,globeY,z,1.55,1.55,1.55);g.ell('dTealLight',x,globeY,z,1.37,1.37,1.37);g.canopy('dGoldLight',x,globeY+.94,z,.17,.17,.17);
 for(let j=0;j<24;j++){
  const a=j*TAU/24,b=(j+1)*TAU/24;
  for(const q of [0,1]){const p=t=>q===0?[x+1.04*Math.cos(t),globeY+.36*Math.sin(t),z+.91*Math.sin(t)]:[x+.82*Math.sin(t),globeY+1.05*Math.cos(t),z+.56*Math.sin(t)];g.rod('dGold',p(a),p(b),.064,5);}
 }
 for(let j=0;j<12;j++){
  const a=j*TAU/12,b=(j+1)*TAU/12,xx=x+5.23*Math.cos(a),zz=z+5.23*Math.sin(a);
  g.tube('dCopperDeep',xx,1.08,zz,.095,.86,8);g.canopy('dGold',xx,1.56,zz,.20,.20,.20);g.rod('dBrass',[xx,1.27,zz],[x+5.23*Math.cos(b),1.27,z+5.23*Math.sin(b)],.045,6);g.rod('dIron',[xx,.91,zz],[x+5.23*Math.cos(b),.91,z+5.23*Math.sin(b)],.035,5);
  if(j%3===0){g.canopy('dGoldLight',xx,1.68,zz,.14,.16,.14);addLamp(xx,1.68,zz);}
 }
 // The rotating group is hidden only during permanent static cache
 // capture. Mobile draws the same projected orbit and cabin colors.
 const rotor=new B.TransformNode('fw-discovery-orbitron-moving',scene);rotor.parent=root;rotor.position.set(x,0,z);const rg=group(rotor);
 for(let i=0;i<count;i++){
  const a=i*TAU/count,xx=Math.cos(a),zz=Math.sin(a),h=y+(i%2?.42:-.12),px=r*xx,pz=r*zz,axis=[-zz,0,xx],cx2=px+axis[0]*.38,cz2=pz+axis[2]*.38;
  rg.rod('dCopperLight',[.66*xx,2.28,.66*zz],[px,h-.39,pz],.092,7);
  rg.rod('dGold',[.71*xx,2.52,.71*zz],[px,h-.18,pz],.057,6);
  rg.rod('dIron',[px,h-.41,pz],[px,h+.08,pz],.12,8);
  // Cabin has an elongated capsule hull, rounded cockpit and flared
  // fins, with a small amber nose lamp. Shapes are original.
  rg.canopy(i%3===0?'dCopperLight':i%3===1?'dTealLight':'dBrass',px,h,pz,.99,.55,.99);
  rg.canopy('dGold',px,h-.13,pz,1.08,.16,1.08);
  rg.canopy('dTealDeep',px-axis[0]*.12,h+.20,pz-axis[2]*.12,.58,.34,.58);
  rg.canopy('dGlassBlue',cx2,h+.06,cz2,.36,.26,.36);
  rg.canopy('dGoldLight',px+axis[0]*.56,h-.035,pz+axis[2]*.56,.18,.16,.18);
  for(const side of [-1,1]){rg.rod('dGold',[px+.26*xx*side,h-.08,pz+.26*zz*side],[px+.63*xx*side-axis[0]*.24,h-.17,pz+.63*zz*side-axis[2]*.24],.09,6);rg.canopy('dCopperDeep',px+.51*xx*side-axis[0]*.25,h-.15,pz+.51*zz*side-axis[2]*.25,.30,.19,.30);}
 }
 rg.finish();for(const m of rotor.getChildMeshes())m.unfreezeWorldMatrix();
 function update(time,reduced){const s=time*.001;rotor.rotation.y=reduced?0:s*orbit.speed;const v=reduced?1:.88+.12*Math.sin(s*.88);glimmer.emissiveColor.set(.92*v,.62*v,.30*v);}
 function cacheVisible(on){rotor.setEnabled(!!on);}
 function projectMetadata(project){
  const sample=(a,high)=>{const p=point(x+r*Math.cos(a),y+(high?.42:-.12),z+r*Math.sin(a)),q=project(p),rgt=project(point(p.x+.70,p.y,p.z));return {...q,size:Math.hypot(q.x-rgt.x,q.y-rgt.y)};};
  const rings=[false,true].map(high=>Array.from({length:48},(_,i)=>sample(i*TAU/48,high)));
  return {version:1,hub:project(point(x,2.45,z)),rings,stars:stars.map(project),cannon:cannon.map(project)};
 }
 return {update,cacheVisible,projectMetadata};
}
