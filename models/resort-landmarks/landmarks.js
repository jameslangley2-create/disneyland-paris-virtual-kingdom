import {isLowMemoryScene,virtualPaint} from "../graphics/low-memory-textures.js?v=1";
// Authored scenic landmarks, deliberately outside the playable Esplanade.
import {loadExplorer} from '../../avatar.js?v=premium-avatar-0053';
const finishes={
 peach:['#d8a376',.07],cream:['#f2e0b5',.11],terracotta:['#a55743',.06],gold:['#d5ae57',.46],
 teal:['#2b746d',.36],metal:['#304447',.35],amber:['#ffe4a0',.17],glass:['#36596f',.48],
 navy:['#223748',.10],stone:['#d7c8aa',.09],shadow:['#283035',.04]
};
export const defaultPlacement={daw:{x:-34,z:160,yaw:-.12},village:{x:34,z:166,yaw:.12}};
const pending=new Map();
export function prepareLandmarks(includeVillage=true){
 const key=includeVillage?'landmarks.glb':'landmarks-daw.glb?v=1';
 if(!pending.has(key))pending.set(key,loadExplorer(new URL('./'+key,import.meta.url),90000).catch(e=>{console.warn('Scenic landmark asset unavailable',e);pending.delete(key);return null;}));
 return pending.get(key);
}
export async function buildLandmarks(scene,placement=defaultPlacement,{includeVillage=true}={}){
  const parts=await prepareLandmarks(includeVillage);if(!parts||scene.isDisposed)return null;
  const B=BABYLON,root=new B.TransformNode('resort-authored-landmarks',scene),roots={};
  for(const key of includeVillage?['daw','village']:['daw']){
    const pos=placement[key],n=new B.TransformNode('resort-'+key+'-landmark',scene);n.parent=root;n.position.set(pos.x,0,pos.z);n.rotation.y=pos.yaw||0;roots[key]=n;
  }
  try{
    for(const [name,p] of Object.entries(parts)){
      const [zone,finish]=name.split('-');if(zone==='village'&&!includeVillage)continue;if(!roots[zone]||!finishes[finish]||!p.positions.length||!p.indices.length)throw Error('Malformed landmark finish '+name);
      const [colour,gloss]=finishes[finish],mat=new B.StandardMaterial('landmark-'+name,scene);mat.diffuseColor=B.Color3.FromHexString(colour);mat.specularColor=new B.Color3(gloss,gloss,gloss);mat.specularPower=gloss>.3?45:18;mat.backFaceCulling=false;
      if(finish==='amber')mat.emissiveColor.set(.35,.22,.07);
      if(finish==='glass')mat.emissiveColor.set(.023,.044,.055);
      const v=new B.VertexData();v.positions=Array.from(p.positions);v.indices=Array.from(p.indices);for(let i=0;i<v.indices.length;i+=3)[v.indices[i],v.indices[i+1]]=[v.indices[i+1],v.indices[i]];v.normals=[];B.VertexData.ComputeNormals(v.positions,v.indices,v.normals);
      const mesh=new B.Mesh('landmark-'+name,scene);mesh.parent=roots[zone];v.applyToMesh(mesh);mesh.material=mat;mesh.isPickable=false;mesh.receiveShadows=false;
    }
    function print(name,w,h,draw,alpha=false){
      let tex;if(isLowMemoryScene(scene)){tex=virtualPaint(scene,name,w,h,draw,name==='daw-arched-lettering'?1024:name==='daw-tank-marking'?512:768);tex.hasAlpha=alpha;}else{tex=new B.DynamicTexture(name,{width:w,height:h},scene,true);draw(tex.getContext(),w,h);tex.hasAlpha=alpha;tex.anisotropicFilteringLevel=4;tex.update();}
      const m=new B.StandardMaterial(name+'-material',scene);m.disableLighting=true;m.emissiveTexture=tex;m.backFaceCulling=false;
      if(alpha){m.opacityTexture=tex;m.transparencyMode=B.Material.MATERIAL_ALPHABLEND;}
      return m;
    }
    function sign(zone,name,x,y,z,w,h,material){
      const plane=B.MeshBuilder.CreatePlane(name,{width:w,height:h},scene);plane.parent=roots[zone];plane.position.set(x,y,z);plane.material=material;plane.isPickable=false;return plane;
    }
    // Arched lettering follows the real sculpted gateway rather than a billboard.
    const arch=print('daw-arched-lettering',2048,640,(c,w,h)=>{
      c.clearRect(0,0,w,h);c.textBaseline='middle';c.textAlign='center';c.font='bold 109px Arial';
      const label='DISNEY ADVENTURE WORLD',units=[...label].map(t=>c.measureText(t).width+8),total=units.reduce((a,b)=>a+b,0);
      let occupied=0;
      for(let i=0;i<label.length;i++){
        const f=(occupied+units[i]*.5)/total;occupied+=units[i];
        const a=(f-.5)*2.10;
        const xx=Math.sin(a)*7.75,yy=13.54-(1-Math.cos(a))*6.50;
        c.save();c.translate((.5+xx/18.4)*w,(.5-(yy-12)/5.6)*h);c.rotate(a);
        c.lineWidth=8;c.strokeStyle='#f5d6a0';c.strokeText(label[i],0,0);
        c.fillStyle='#23464b';c.fillText(label[i],0,0);c.restore();
      }
    },true);
    sign('daw','adventure-world-arched-sign',0,12,-1.19,18.4,5.6,arch);
    const tank=print('daw-tank-marking',1024,352,(c,w,h)=>{
      c.clearRect(0,0,w,h);c.strokeStyle='#305367';c.lineWidth=12;
      c.beginPath();c.arc(w/2,h/2+22,142,-2.8,.45);c.stroke();
      c.textAlign='center';c.fillStyle='#244a63';c.font='italic bold 55px Georgia';c.fillText('Disney',w/2,79);
      c.font='bold 99px Arial';c.fillText('ADVENTURE',w/2,189);c.font='bold 74px Arial';c.fillText('W O R L D',w/2,277);
    },true);
    sign('daw','adventure-world-water-tower-lettering',-10.5,23.88,9.17,6.82,2.43,tank);
    if(includeVillage){const shop=print('world-of-disney-marquee',1024,192,(c,w,h)=>{
      c.fillStyle='#9b382f';c.fillRect(0,0,w,h);c.strokeStyle='#edbe72';c.lineWidth=7;c.strokeRect(9,9,w-18,h-18);
      c.textAlign='center';c.font='bold 88px Georgia';c.lineWidth=8;c.strokeStyle='#672924';c.strokeText('WORLD OF DISNEY',w/2,128);c.fillStyle='#f9dfa5';c.fillText('WORLD OF DISNEY',w/2,128);
    });
    sign('village','world-of-disney-sign',0,5.35,-8.99,6.48,.83,shop);
    const district=print('disney-village-marking',1024,160,(c,w,h)=>{
      c.fillStyle='#224d4e';c.fillRect(0,0,w,h);c.strokeStyle='#d3a85b';c.lineWidth=5;c.strokeRect(6,6,w-12,h-12);
      c.fillStyle='#fff0c5';c.font='bold 87px Georgia';c.textAlign='center';c.fillText('DISNEY VILLAGE',w/2,110);
    });
    // The virtual hub's existing destination label stays legible from its courtyard.
    sign('village','disney-village-destination-sign',-11.5,10.03,-4.94,8.56,.99,district);}
    root.metadata={authored:true,sceneryOnly:true,meshCount:root.getChildMeshes().length};return root;
  }catch(e){root.dispose(false,true);console.warn('Could not construct enhanced landmarks',e);return null;}
}
