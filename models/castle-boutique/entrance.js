// Ground-floor right-hand shop threshold inside the through-passage; no
// change to castle movement boundary because this is an explicit side-room action.
import {boutiqueEntry,castleUpstairsEntry} from './layout.js?v=1';
export function buildBoutiqueEntrance(scene,shadows){
 const B=BABYLON,root=new B.TransformNode('castle-boutique-entrance',scene),z=boutiqueEntry.z,wall=-2.43,PI=Math.PI;
 // Place the merged root only after creating local batches.
 const mats={},mesh=(key,hex,em=0)=>{const m=new B.StandardMaterial('boutique-entry-'+key,scene);m.diffuseColor=B.Color3.FromHexString(hex);m.specularColor.set(.13,.13,.13);if(em)m.emissiveColor=m.diffuseColor.scale(em);mats[key]=m;return m;};
 for(const [key,hex,em] of [['stone','#d6c4a4'],['wood','#654633'],['oak','#8a6040'],['gold','#dbb369'],['black','#392b28'],['green','#244c3e'],['red','#9c394b'],['light','#ffe5a5',.85]])mesh(key,hex,em);
 let target=root;const group=new Map(),put=(m,key,p)=>{m.parent=target;m.position.set(...p);m.material=mats[key];m.isPickable=false;m.receiveShadows=true;if(!group.has(key))group.set(key,[]);group.get(key).push(m);return m;};
 const box=(key,x,y,z,w,h,d)=>put(B.MeshBuilder.CreateBox('boutique-entry-'+key,{width:w,height:h,depth:d},scene),key,[x,y,z]);
 const ball=(key,x,y,z,r)=>put(B.MeshBuilder.CreateSphere('boutique-entry-'+key,{diameter:r*2,segments:5},scene),key,[x,y,z]);
 const rod=(key,a,b,r)=>{const A=B.Vector3.FromArray(a),D=B.Vector3.FromArray(b).subtract(A),m=put(B.MeshBuilder.CreateCylinder('boutique-entry-'+key,{height:D.length(),diameter:r*2,tessellation:6},scene),key,A.add(D.scale(.5)).asArray());m.rotationQuaternion=B.Quaternion.FromUnitVectorsToRef(B.Vector3.Up(),D.normalize(),new B.Quaternion());};
 // Shallow carved portal, dark timber planks and gold curled hinges.
 box('stone',-.04,1.40,0,.13,2.77,2.55);box('black',.03,1.31,0,.035,2.61,2.19);
 for(const s of [-1,1]){
  box('stone',.11,1.15,s*1.20,.15,2.28,.25);box('stone',.13,.15,s*1.21,.22,.26,.34);
  for(let i=0;i<6;i++){const u=s*(.11+i*.16);box('wood',.082,1.19,u,.08,2.36,.15);box('oak',.13,1.19,u,.023,2.35,.028);}
  for(const y of [.55,1.72]){box('black',.145,y,s*.54,.043,.08,1.02);ball('gold',.18,y,s*.22,.032);}
  ball('gold',.19,1.18,s*.10,.072);
 }
 // Round upper arch, shaped carved moulding.
 for(let i=0;i<26;i++){const a=i*PI/26,b=(i+1)*PI/26;const P=t=>[.13,2.20+.74*Math.sin(t),1.20*Math.cos(t)];rod('stone',P(a),P(b),.10);const Q=t=>[.23,2.20+.69*Math.sin(t),1.10*Math.cos(t)];rod('gold',Q(a),Q(b),.025);}
 const tex=new B.DynamicTexture('boutique-door-stained-sign',{width:512,height:160},scene,true),c=tex.getContext();c.fillStyle='#315a4d';c.fillRect(0,0,512,160);c.strokeStyle='#e5bb73';c.lineWidth=6;c.strokeRect(6,6,500,148);c.lineWidth=2;c.strokeRect(15,15,482,130);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff1c3';c.font='bold 36px Georgia';c.fillText('LA BOUTIQUE DU CHÂTEAU',256,62,458);c.font='italic 23px Georgia';c.fillText('NOËL TOUTE L’ANNÉE',256,113);
 for(const x of [35,477]){c.fillStyle='#d9b568';c.beginPath();c.moveTo(x,18);c.lineTo(x+11,30);c.lineTo(x,42);c.lineTo(x-11,30);c.closePath();c.fill();}
 tex.update();const sm=new B.StandardMaterial('boutique-door-stained-sign-material',scene);sm.diffuseTexture=tex;sm.emissiveColor=B.Color3.FromHexString('#5c563d');sm.backFaceCulling=false;
 const sign=B.MeshBuilder.CreatePlane('boutique-door-plaque',{width:2.72,height:.58},scene);sign.parent=root;sign.position.set(.105,3.22,0);sign.rotation.y=-PI/2;sign.material=sm;sign.isPickable=false;
 // Holly stitched around arch with warm points of light, all inside tunnel side.
 for(let i=0;i<23;i++){const t=i*PI/22,x=.19,y=2.24+.77*Math.sin(t),zz=1.24*Math.cos(t);ball('green',x,y,zz,.125);if(i%3===0)ball(i%2?'red':'gold',x+.075,y-.06,zz,.074);if(i%4===0)ball('light',x+.10,y+.045,zz,.032);}
 for(const s of [-1,1])for(let j=0;j<7;j++){const y=.48+j*.23;ball('green',.14,y,s*1.25,.12);if(j%2===0)ball('red',.22,y,s*1.25,.065);}
 for(const [k,ms] of group){const m=B.Mesh.MergeMeshes(ms,true,true);if(m){m.name='boutique-door-'+k+'-batch';m.parent=root;m.isPickable=false;}}
 // Opposite hall wall: an independent, explicitly marked doorway into the
 // upstairs gallery. Fit between existing pilasters at z=-73.97/-77.32.
 group.clear();const gallery=new B.TransformNode('castle-gallery-stair-door',scene);gallery.parent=root;target=gallery;
 mesh('navy','#345779');mesh('blue','#527d99');mesh('ivory','#ead8b9');
 box('stone',-.04,1.42,0,.13,2.81,2.43);box('black',.03,1.35,0,.035,2.65,2.10);
 for(const side of [-1,1]){
  box('stone',.10,1.18,side*1.11,.17,2.29,.22);box('ivory',.13,.16,side*1.11,.22,.27,.33);box('ivory',.13,2.25,side*1.11,.23,.16,.32);
  for(let i=0;i<6;i++){const u=side*(.08+i*.162);box('wood',.083,1.20,u,.08,2.37,.155);box('oak',.13,1.20,u,.025,2.35,.028);}
  for(const y of [.56,1.69]){box('black',.145,y,side*.50,.045,.077,.91);ball('gold',.18,y,side*.18,.033);}
  ball('gold',.19,1.17,side*.10,.066);
 }
 for(let i=0;i<26;i++){const a=i*PI/26,b=(i+1)*PI/26,P=t=>[.13,2.21+.70*Math.sin(t),1.12*Math.cos(t)];rod('stone',P(a),P(b),.103);const Q=t=>[.23,2.21+.65*Math.sin(t),1.02*Math.cos(t)];rod('gold',Q(a),Q(b),.026);}
 // Royal blue crest and directly legible upstairs sign.
 const upstairsTex=new B.DynamicTexture('castle-upstairs-door-label',{width:512,height:176},scene,true),ctx=upstairsTex.getContext();
 ctx.fillStyle='#263f5e';ctx.fillRect(0,0,512,176);ctx.strokeStyle='#e5bf76';ctx.lineWidth=6;ctx.strokeRect(7,7,498,162);ctx.lineWidth=2;ctx.strokeRect(17,17,478,142);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#ffebbd';ctx.font='bold 35px Georgia';ctx.fillText('GALERIE DU CHÂTEAU',256,58,446);ctx.font='bold 23px Georgia';ctx.fillText('CASTLE GALLERY · UPSTAIRS',256,119,440);
 upstairsTex.update();const upstairsMat=new B.StandardMaterial('castle-upstairs-door-sign-mat',scene);upstairsMat.diffuseTexture=upstairsTex;upstairsMat.emissiveColor=B.Color3.FromHexString('#53556c');upstairsMat.backFaceCulling=false;
 const us=B.MeshBuilder.CreatePlane('castle-upstairs-door-label',{width:2.60,height:.60},scene);us.parent=gallery;us.position.set(.13,3.24,0);us.rotation.y=-PI/2;us.material=upstairsMat;us.isPickable=false;
 // Arrow medallion just above the central brass handles.
 box('navy',.17,1.80,0,.041,.50,.47);rod('gold',[.21,1.62,0],[.21,1.98,0],.022,5);rod('gold',[.21,1.98,0],[.21,1.84,-.13],.022,5);rod('gold',[.21,1.98,0],[.21,1.84,.13],.022,5);
 for(const [k,ms] of group){const m=B.Mesh.MergeMeshes(ms,true,true);if(m){m.name='castle-upstairs-door-'+k+'-batch';m.parent=gallery;m.isPickable=false;}}
 gallery.position.set(-wall*2,0,castleUpstairsEntry.z-z);gallery.rotation.y=PI;
 root.position.set(wall,0,z);return root;
}
