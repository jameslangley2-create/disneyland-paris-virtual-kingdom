// Ground-floor right-hand shop threshold inside the through-passage; no
// change to castle movement boundary because this is an explicit side-room action.
import {buildOpenShopfront} from "../shopfront/display.js?v=1";
import {boutiqueEntry} from './layout.js?v=hall1';
export function buildBoutiqueEntrance(scene,shadows){
 const B=BABYLON,root=new B.TransformNode('castle-boutique-entrance',scene),z=boutiqueEntry.z,wall=-6.02,PI=Math.PI;
 // Place the merged root only after creating local batches.
 const mats={},mesh=(key,hex,em=0)=>{const m=new B.StandardMaterial('boutique-entry-'+key,scene);m.diffuseColor=B.Color3.FromHexString(hex);m.specularColor.set(.13,.13,.13);if(em)m.emissiveColor=m.diffuseColor.scale(em);mats[key]=m;return m;};
 for(const [key,hex,em] of [['stone','#d6c4a4'],['wood','#654633'],['oak','#8a6040'],['gold','#dbb369'],['black','#392b28'],['green','#244c3e'],['red','#9c394b'],['light','#ffe5a5',.85]])mesh(key,hex,em);
 let target=root;const group=new Map(),put=(m,key,p)=>{m.parent=target;m.position.set(...p);m.material=mats[key];m.isPickable=false;m.receiveShadows=true;if(!group.has(key))group.set(key,[]);group.get(key).push(m);return m;};
 const box=(key,x,y,z,w,h,d)=>put(B.MeshBuilder.CreateBox('boutique-entry-'+key,{width:w,height:h,depth:d},scene),key,[x,y,z]);
 const ball=(key,x,y,z,r)=>put(B.MeshBuilder.CreateSphere('boutique-entry-'+key,{diameter:r*2,segments:5},scene),key,[x,y,z]);
 const rod=(key,a,b,r)=>{const A=B.Vector3.FromArray(a),D=B.Vector3.FromArray(b).subtract(A),m=put(B.MeshBuilder.CreateCylinder('boutique-entry-'+key,{height:D.length(),diameter:r*2,tessellation:6},scene),key,A.add(D.scale(.5)).asArray());m.rotationQuaternion=B.Quaternion.FromUnitVectorsToRef(B.Vector3.Up(),D.normalize(),new B.Quaternion());};
 // Stone portal surrounds remain; its centre is the modelled open
 // shop reveal, with festive vitrines on either side.
 for(const side of [-1,1]){box('stone',.075,1.15,side*1.22,.13,2.28,.20);box('stone',.09,.15,side*1.22,.17,.26,.27);}
 // Round upper arch, shaped carved moulding.
 for(let i=0;i<26;i++){const a=i*PI/26,b=(i+1)*PI/26;const P=t=>[.13,2.20+.74*Math.sin(t),1.20*Math.cos(t)];rod('stone',P(a),P(b),.10);const Q=t=>[.23,2.20+.69*Math.sin(t),1.10*Math.cos(t)];rod('gold',Q(a),Q(b),.025);}
 const tex=new B.DynamicTexture('boutique-door-stained-sign',{width:512,height:160},scene,true),c=tex.getContext();c.fillStyle='#315a4d';c.fillRect(0,0,512,160);c.strokeStyle='#e5bb73';c.lineWidth=6;c.strokeRect(6,6,500,148);c.lineWidth=2;c.strokeRect(15,15,482,130);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff1c3';c.font='bold 36px Georgia';c.fillText('LA BOUTIQUE DU CHÂTEAU',256,62,458);c.font='italic 23px Georgia';c.fillText('NOËL · OUVERT / ENTER',256,113);
 for(const x of [35,477]){c.fillStyle='#d9b568';c.beginPath();c.moveTo(x,18);c.lineTo(x+11,30);c.lineTo(x,42);c.lineTo(x-11,30);c.closePath();c.fill();}
 tex.update();const sm=new B.StandardMaterial('boutique-door-stained-sign-material',scene);sm.diffuseTexture=tex;sm.emissiveColor=B.Color3.FromHexString('#5c563d');sm.backFaceCulling=false;
 const sign=B.MeshBuilder.CreatePlane('boutique-door-plaque',{width:2.72,height:.58},scene);sign.parent=root;sign.position.set(.105,3.22,0);sign.rotation.y=-PI/2;sign.material=sm;sign.isPickable=false;
 // Holly stitched around arch with warm points of light, all inside tunnel side.
 for(let i=0;i<23;i++){const t=i*PI/22,x=.19,y=2.24+.77*Math.sin(t),zz=1.24*Math.cos(t);ball('green',x,y,zz,.095);if(i%3===0)ball(i%2?'red':'gold',x+.075,y-.06,zz,.074);if(i%4===0)ball('light',x+.10,y+.045,zz,.032);}
 for(const s of [-1,1])for(let j=0;j<7;j++){const y=.48+j*.23;ball('green',.14,y,s*1.25,.12);if(j%2===0)ball('red',.22,y,s*1.25,.065);}
 for(const [k,ms] of group){const m=B.Mesh.MergeMeshes(ms,true,true);if(m){m.name='boutique-door-'+k+'-batch';m.parent=root;m.isPickable=false;}}
 root.position.set(wall,0,z);
 buildOpenShopfront(scene,root,{id:"boutique",x:0,z:0,yaw:PI/2,width:5.12,doorW:2.17,depth:.56,front:.025,yMap:y=>y,doorTop:2.73,windowBottom:.60,windowTop:2.49,showPlaque:false});
 root.scaling.y=1.18;root.metadata={authored:true,openShopfronts:1,festiveWindows:true};return root;
}
