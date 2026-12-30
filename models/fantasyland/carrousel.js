// Authored miniature of the Paris Lancelot carousel, scenic only in this
// first courtyard pass. Its platform is solid and its motion cosmetic.
import {fantasylandCarousel} from './layout.js?v=storycourt1';
export function buildFantasylandCarousel(scene,parent,reduced=()=>false){
 const B=BABYLON,M=B.MeshBuilder,V=B.Vector3,Q=B.Quaternion,root=new B.TransformNode('fantasyland-lancelot-carousel',scene),rotor=new B.TransformNode('lancelot-turntable',scene),staticGroups=new Map(),movingGroups=new Map(),materials={};
 rotor.parent=root;const compact=!!globalThis.window?.matchMedia?.('(pointer: coarse)')?.matches;
 for(const [k,col] of Object.entries({cream:'#f5e5b9',gold:'#c8a15a',wood:'#77513b',red:'#a43d4e',blue:'#365e85',teal:'#39796a',pink:'#d3849f',white:'#fff1df',brown:'#85543c',black:'#343b3e',saddle:'#9c343a',lamp:'#ffe3a0'})){
  const m=new B.StandardMaterial('lancelot-'+k,scene);m.diffuseColor=B.Color3.FromHexString(col);m.specularColor.set(k==='gold'?.26:.06,k==='gold'?.23:.06,k==='gold'?.17:.06);if(k==='lamp')m.emissiveColor.set(.52,.36,.15);if(k==='cream')m.emissiveColor.set(.20,.16,.10);if(k==='red')m.emissiveColor.set(.13,.028,.035);materials[k]=m;
 }
 function add(o,k,x,y,z,moving=false){o.position.set(x,y,z);o.material=materials[k];o.isPickable=false;const g=moving?movingGroups:staticGroups;if(!g.has(k))g.set(k,[]);g.get(k).push(o);return o;}
 function box(k,x,y,z,w,h,d,moving=false,yaw=0){const o=add(M.CreateBox('lancelot-box',{width:w,height:h,depth:d},scene),k,x,y,z,moving);o.rotation.y=yaw;return o;}
 function cyl(k,x,y,z,r,h,top=1,n=24,moving=false){return add(M.CreateCylinder('lancelot-round',{height:h,diameterBottom:2*r,diameterTop:2*r*top,tessellation:n},scene),k,x,y,z,moving);}
 function ball(k,x,y,z,rx,ry,rz,moving=false,yaw=0){const o=add(M.CreateSphere('lancelot-orb',{diameter:1,segments:compact?4:6},scene),k,x,y,z,moving);o.scaling.set(rx*2,ry*2,rz*2);o.rotation.y=yaw;return o;}
 function rod(k,a,b,r,moving=false,n=7){const A=new V(...a),D=new V(...b).subtract(A),p=A.add(D.scale(.5));const o=cyl(k,p.x,p.y,p.z,r,D.length(),1,n,moving);o.rotationQuaternion=Q.FromUnitVectorsToRef(V.Up(),D.normalize(),new Q());return o;}
 // Rich, layered polygonal platform, central spindle and gilded canopy.
 cyl('wood',0,.13,0,3.30,.25,1,48);cyl('gold',0,.29,0,3.34,.095,1,48);cyl('cream',0,.35,0,3.18,.06,1,48,true);
 cyl('red',0,1.80,0,.73,2.86,1,16,true);cyl('gold',0,.62,0,.85,.18,1,24,true);cyl('gold',0,3.14,0,.85,.18,1,24,true);
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6,x=Math.cos(a)*2.99,z=Math.sin(a)*2.99;rod('gold',[x,.40,z],[x,3.37,z],.035,false);
  const xx=Math.cos(a)*3.08,zz=Math.sin(a)*3.08;ball('lamp',xx,3.28,zz,.075,.082,.075);box(i%2?'red':'blue',xx,3.13,zz,.40,.22,.07,false,Math.PI/2-a);
 }
 cyl('gold',0,3.42,0,3.42,.15,1,48);cyl('cream',0,3.55,0,3.34,.14,1,48);
 for(let i=0;i<16;i++){
  const a=i*Math.PI/8,x=Math.cos(a)*3.30,z=Math.sin(a)*3.30,yaw=Math.PI/2-a;
  box('gold',x,3.40,z,.62,.42,.10,false,yaw);
  box(i%2?'red':'blue',Math.cos(a)*3.36,3.40,Math.sin(a)*3.36,.49,.30,.07,false,yaw);
  const cx=Math.cos(a)*3.41,cz=Math.sin(a)*3.41;
  ball('gold',cx,3.41,cz,.075,.09,.075);ball('gold',cx,3.52,cz,.053,.054,.053);
  for(const sign of [-1,1]){const u=a+sign*.050;ball('gold',Math.cos(u)*3.41,3.42,Math.sin(u)*3.41,.034,.052,.034);}
 }

 // Curved pavilion roof with alternating red and ivory gores.
 const verts=[[3.43,3.57],[3.32,3.76],[2.90,4.02],[2.28,4.33],[1.47,4.61],[.63,4.9],[.08,5.0]];
 for(let i=0;i<16;i++){
  const p=[],idx=[],uv=[];for(let j=0;j<verts.length;j++)for(let k=0;k<=3;k++){const a=(i+k/3)*Math.PI/8;const [r,y]=verts[j];p.push(r*Math.cos(a),y,r*Math.sin(a));uv.push(k/3,j/(verts.length-1));if(j<verts.length-1&&k<3){const v=j*4+k;idx.push(v,v+4,v+1,v+1,v+4,v+5);}}
  const vd=new B.VertexData();vd.positions=p;vd.indices=idx;vd.uvs=uv;vd.normals=[];B.VertexData.ComputeNormals(p,idx,vd.normals);const o=new B.Mesh('lancelot-canopy-gore',scene);vd.applyToMesh(o);add(o,i%2?'red':'cream',0,0,0);
  const a=i*Math.PI/8;for(let j=0;j<verts.length-1;j++){const [r,y]=verts[j],[q,Y]=verts[j+1];rod('gold',[r*Math.cos(a),y+.018,r*Math.sin(a)],[q*Math.cos(a),Y+.018,q*Math.sin(a)],.021);}
 }
 cyl('gold',0,5.05,0,.15,.28,.58,12);ball('gold',0,5.27,0,.13,.17,.13);
 // Horses are sculpted from rounded bodies, necks and proper leg silhouettes.
 // Their original tiny heraldic caparisons alternate royal colours.
 const count=compact?6:8;
 for(let i=0;i<count;i++){
  const a=i*Math.PI*2/count,px=Math.cos(a)*2.12,pz=Math.sin(a)*2.12,side=i%3?'white':'brown',yaw=-a,cs=Math.cos(yaw),sn=Math.sin(yaw);
  const P=(x,y,z)=>[px+x*cs+z*sn,y,pz-x*sn+z*cs];
  const bb=(k,x,y,z,rx,ry,rz)=>ball(k,...P(x,y,z),rx,ry,rz,true,yaw);
  const rr=(k,a,b,r)=>rod(k,P(...a),P(...b),r,true);
  bb(side,0,1.24,0,.24,.29,.48);bb(side,0,1.45,.31,.17,.35,.21);bb(side,0,1.76,.39,.19,.23,.24);bb(side,0,1.65,.59,.15,.10,.22);
  bb('black',0,1.45,-.40,.15,.23,.10);bb('black',0,1.62,.19,.17,.27,.12);
  for(const sign of [-1,1]){
   rr(side,[sign*.14,1.13,.26],[sign*.15,.80,.35],.09);rr(side,[sign*.15,.80,.35],[sign*.15,.56,.56],.057);bb('black',sign*.15,.55,.58,.08,.07,.10);
   rr(side,[sign*.14,1.12,-.29],[sign*.17,.83,-.38],.10);rr(side,[sign*.17,.83,-.38],[sign*.17,.50,-.51],.06);bb('black',sign*.17,.50,-.51,.08,.07,.10);
   bb(side,sign*.10,1.96,.39,.055,.12,.06);bb('black',sign*.16,1.79,.46,.032,.04,.037);
   bb(i%2?'blue':'red',sign*.23,1.22,-.02,.08,.21,.30);rr('gold',[sign*.24,1.36,-.26],[sign*.24,1.36,.23],.022);
  }
  bb('saddle',0,1.51,-.03,.255,.10,.27);bb('gold',0,1.51,.23,.13,.07,.06);rr('gold',[0,.37,0],[0,3.38,0],.026);
 }
 for(const [groups,node] of [[staticGroups,root],[movingGroups,rotor]])for(const [k,meshes] of groups){const o=B.Mesh.MergeMeshes(meshes,true,true);if(o){o.name='lancelot-'+(node===rotor?'moving-':'static-')+k;o.parent=node;o.isPickable=false;o.receiveShadows=true;}}
 // Double-sided roof gores so the canopy remains visible from every angle.
 materials.cream.backFaceCulling=false;materials.red.backFaceCulling=false;
 root.position.set(fantasylandCarousel.x,0,fantasylandCarousel.z);root.parent=parent;
 const observer=scene.onBeforeRenderObservable.add(()=>{const c=scene.activeCamera?.position;if(c&&Math.abs(c.x)<40&&c.z<-88&&c.z>-130&&!reduced())rotor.rotation.y=(rotor.rotation.y+Math.min(scene.getEngine().getDeltaTime(),70)*.00033)%(2*Math.PI);});
 root.onDisposeObservable.add(()=>scene.onBeforeRenderObservable.remove(observer));
 root.metadata={scenic:true,horses:count,animated:true};return root;
}
