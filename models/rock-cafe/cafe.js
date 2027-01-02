// Future Virtual Kingdom venue teaser. This is not a real-world opening announcement.
// Front faces local -Z. This placement is a closed scenic teaser outside the courtyard.
import {loadExplorer} from '../../avatar.js?v=arrival-hotel-0051';
import {isLowMemoryScene} from '../graphics/low-memory-textures.js?v=1';
export const scenicPlacement={x:55,z:104,yaw:Math.PI/2};
export const footprint={halfW:7.7,halfD:4.9,frontHoarding:{halfW:7.1,halfD:.50,z:-6.12}};
const palette={
 stone:['#cdb592',.13],stoneLight:['#ebd2ad',.21],brick:['#925544',.07],bricklight:['#a96650',.07],brickdark:['#704537',.06],
 roof:['#3f4141',.08],bronze:['#4b3d2f',.39],gold:['#d2ac66',.62],steel:['#b0b5b4',.48],shadow:['#1b1d22',.06],
 red:['#791e2b',.34],glass:['#24383d',.52],guitar:['#9b3028',.5],wood:['#6e482b',.12],bulb:['#ffe7b0',.18],hoarding:['#202b2f',.07]
};
let modelPromise;
function model(){return modelPromise??=loadExplorer(new URL('./rock-cafe.glb',import.meta.url),90000).catch(e=>{console.warn('Rock Café teaser unavailable',e);modelPromise=null;return null;});}
// Start prefetch before the heavy park scene is constructed.
export function prepareRockCafe(){return model();}
export async function buildRockCafe(scene,shadows,{x=0,z=0,yaw=0}={}){
  const B=BABYLON,root=new B.TransformNode('rock-cafe-opening-soon',scene);root.position.set(x,0,z);root.rotation.y=yaw;
  const shape=await model();if(!shape||scene.isDisposed){root.dispose();return null;}
  const made=[];
  try{
    for(const [key,[hex,gloss]] of Object.entries(palette)){
      const p=shape[key];if(!p?.positions.length||!p.indices.length)throw Error('Missing café geometry: '+key);
      const mat=new B.StandardMaterial('cafe-'+key,scene);mat.diffuseColor=B.Color3.FromHexString(hex);mat.specularColor=new B.Color3(gloss,gloss,gloss);mat.specularPower=gloss>.3?58:18;mat.backFaceCulling=false;
      if(key==='bulb')mat.emissiveColor=new B.Color3(1,.69,.32);
      if(key==='glass')mat.emissiveColor=new B.Color3(.019,.032,.034);
      const v=new B.VertexData();v.positions=Array.from(p.positions);v.indices=Array.from(p.indices);for(let i=0;i<v.indices.length;i+=3)[v.indices[i],v.indices[i+1]]=[v.indices[i+1],v.indices[i]];v.normals=[];B.VertexData.ComputeNormals(v.positions,v.indices,v.normals);
      const mesh=new B.Mesh('rock-cafe-'+key,scene);made.push(mesh);v.applyToMesh(mesh);mesh.parent=root;mesh.material=mat;mesh.receiveShadows=!!shadows;mesh.isPickable=false;
      if(shadows&&!['glass','bulb'].includes(key))shadows.addShadowCaster(mesh);
    }
    function print(name,w,h,draw){
      // Retain exact original print artwork on desktop; size the distant scenic
      // signs for low-memory/coarse-pointer devices without changing their geometry.
      const compact=isLowMemoryScene(scene)||!!globalThis.window?.matchMedia?.('(pointer: coarse)')?.matches;
      const ratio=compact?Math.min(1,512/Math.max(w,h)):1,tw=Math.round(w*ratio),th=Math.round(h*ratio);
      const t=new B.DynamicTexture(name,{width:tw,height:th},scene,false);t.anisotropicFilteringLevel=compact?1:4;
      const c=t.getContext();c.save();c.scale(tw/w,th/h);draw(c,w,h);c.restore();t.update();
      const m=new B.StandardMaterial(name+'-material',scene);m.diffuseTexture=t;m.emissiveTexture=t;m.emissiveColor=new B.Color3(.20,.15,.09);m.specularColor=new B.Color3(.06,.06,.06);m.backFaceCulling=false;return m;
    }
    function sign(name,x,y,z,w,h,m){
      const p=B.MeshBuilder.CreatePlane(name,{width:w,height:h},scene);p.parent=root;p.position.set(x,y,z);p.material=m;p.isPickable=false;made.push(p);return p;
    }
    function frame(c,w,h,bg,line){
      c.fillStyle=bg;c.fillRect(0,0,w,h);c.strokeStyle=line;c.lineWidth=Math.max(3,h*.025);c.strokeRect(10,10,w-20,h-20);c.strokeRect(17,17,w-34,h-34);
    }
    function cap(c,text,x,y,size,color,font='Georgia',weight='700'){
      c.font=weight+' '+size+'px '+font;c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(text,x,y);
    }
    const title=print('rock-cafe-lettering',1024,192,(c,w,h)=>{
      frame(c,w,h,'#791e2b','#d9bb79');
      cap(c,'HARD ROCK CAFE',w/2,h/2,90,'#ffdf98','Georgia','bold');
    });
    sign('rock-cafe-title',0,6.92,-5.435,4.87,.74,title);
    const marquee=print('rock-cafe-marquee',1024,160,(c,w,h)=>{
      frame(c,w,h,'#1a2325','#eac67d');cap(c,'OPENING SOON',w/2,h/2,88,'#fff1c2','Arial','bold');
    });
    sign('rock-cafe-coming-soon',0,5.18,-6.87,5.24,.50,marquee);
    const posters=[
      print('rock-cafe-hoarding-left',768,384,(c,w,h)=>{
        frame(c,w,h,'#1c292e','#c6a36b');c.save();c.translate(w/2,h/2);
        for(let i=0;i<28;i++){const a=i*Math.PI/14;c.strokeStyle='rgba(179,157,109,.12)';c.lineWidth=2;c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(a)*430,Math.sin(a)*430);c.stroke();}c.restore();
        cap(c,'VIRTUAL KINGDOM',w/2,45,27,'#c1aa7a','Arial');cap(c,'SOMETHING',w/2,126,65,'#f9dfaa');cap(c,'LOUD',w/2,209,103,'#e8b765');cap(c,'IS COMING',w/2,307,60,'#f9dfaa');
      }),
      print('rock-cafe-hoarding-right',768,384,(c,w,h)=>{
        frame(c,w,h,'#7c2430','#e9c989');cap(c,'NEW DINING VENUE',w/2,50,31,'#e6c990','Arial');
        cap(c,'HARD ROCK',w/2,144,83,'#ffe4aa');cap(c,'CAFÉ',w/2,224,73,'#ffe4aa');
        cap(c,'FUTURE GAME UPDATE',w/2,321,31,'#f1d8a0','Arial');
      })
    ];
    sign('rock-cafe-preview-board-west',-4.95,1.04,-6.22,3.60,1.70,posters[0]);
    sign('rock-cafe-preview-board-east',4.95,1.04,-6.22,3.60,1.70,posters[1]);
    const windowPoster=print('rock-cafe-window-print',256,512,(c,w,h)=>{
      frame(c,w,h,'#ba9f75','#3c2b25');cap(c,'COMING',w/2,72,37,'#3c2b25');cap(c,'SOON',w/2,118,45,'#3c2b25');
      c.save();c.translate(w/2,h*.53);c.rotate(-.42);c.fillStyle='#4a332b';c.beginPath();c.ellipse(0,44,45,62,0,0,Math.PI*2);c.fill();c.fillRect(-9,-101,18,128);c.fillRect(-15,-134,30,37);c.strokeStyle='#decca7';c.lineWidth=2;for(let x=-4;x<=4;x+=4){c.beginPath();c.moveTo(x,-120);c.lineTo(x,85);c.stroke();}c.restore();
      cap(c,'VK',w/2,458,39,'#57362b');
    });
    for(const x of [-6.15,6.15])sign('rock-cafe-window-teaser',x,3.43,-4.62,.76,1.40,windowPoster);
    // The façade has no shop, quest or payment action yet. A future release can
    // replace the boards/doors and register collision and dining interactions.
    root.metadata={venue:'rock-cafe',status:'coming-soon',sceneryOnly:!shadows,footprint,authored:true};
    return root;
  }catch(e){root.dispose(false,true);console.error('Rock Café model construction failed',e);return null;}
}
