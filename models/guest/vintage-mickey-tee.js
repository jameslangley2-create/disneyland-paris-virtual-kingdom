// Original 1987 print artwork, sourced from the owner's photograph. The
// unprinted cotton is excluded by the source-artwork cutout, no redrawing or text
// reconstruction. A fitted front patch follows the existing cartoon tee.
export const VINTAGE_TEE_STYLE='vintage mickey tee';
export const VINTAGE_PRINT_URL=new URL('./vintage-mickey-tee/original-print.webp',import.meta.url).href;
export function vintagePrintMaterial(B,scene,name='vintage-mickey-print'){
 const m=new B.StandardMaterial(name,scene);
 const t=new B.Texture(VINTAGE_PRINT_URL,scene,false,true,B.Texture.TRILINEAR_SAMPLINGMODE);
 t.hasAlpha=true;t.wrapU=t.wrapV=B.Texture.CLAMP_ADDRESSMODE;t.anisotropicFilteringLevel=4;
 m.diffuseTexture=t;m.useAlphaFromDiffuseTexture=true;
 m.transparencyMode=B.Material.MATERIAL_ALPHATESTANDBLEND;m.alphaCutOff=.055;
 m.backFaceCulling=false;m.specularColor.set(.008,.008,.008);m.specularPower=24;
 m.emissiveColor.set(.075,.075,.075);
 return m;
}
export function buildVintageTeePrint({B,scene,root,torsoRig,meshes,loft,surface,frontSampler,cotton,simple=false,feminine=false}){
 const material=vintagePrintMaterial(B,scene);
 // Authored continuous cotton shell: relaxed body, gentle waist rather than
 // the old ringer's small overlay peplum, shoulder taper and real neckline.
 const bodyProfile=(feminine?[
   [1.225,.375,.245,0,-.005],[1.244,.378,.247,0,-.006],[1.37,.367,.238,0,-.005],
   [1.52,.314,.204,0,-.003],[1.73,.327,.212,0,0],[1.91,.349,.235,0,.002],
   [2.035,.377,.224,0,.001],[2.13,.372,.193,0,0],[2.23,.292,.167,0,0],
   [2.276,.22,.156,0,0],[2.302,.148,.13,0,0]
 ]:[
   [1.225,.335,.222,0,-.005],[1.245,.339,.225,0,-.005],[1.37,.335,.219,0,-.004],
   [1.52,.321,.211,0,-.003],[1.73,.344,.222,0,0],[1.91,.393,.238,0,0],
   [2.035,.420,.227,0,0],[2.13,.416,.203,0,0],[2.23,.315,.177,0,0],
   [2.276,.224,.157,0,0],[2.302,.149,.132,0,0]
 ]);
 const body=loft('vintage-tee-body',bodyProfile,cotton,torsoRig,(x,y,z,a)=>{
   const fold=.0038*Math.exp(-(((y-1.36)/.145)**2))*Math.sin(a*3+y*26)+.002*Math.sin(a*6+y*12);
   return [x+fold*Math.cos(a),y,z+fold*Math.sin(a)];
 },36,32);
 body.metadata={garment:VINTAGE_TEE_STYLE,body:true};
 const depth=frontSampler(body);
 // Shared torso's silhouette is gender-fitted before sampling. The panel
 // sits just off the cotton, and automatically follows skeletal transforms.
 const w=feminine?.57:.61,h=w*621/768;
 const patch=surface('vintage-mickey-print',simple?18:32,simple?18:32,(u,v)=>{
   const x=-(v-.5)*w,y=1.893+(u-.5)*h;
   return [x,y,depth(x,y)+.0038];
 },material,torsoRig,false,true);
 patch.metadata={garment:VINTAGE_TEE_STYLE,sourceArtwork:true,side:'front'};
 const parts=[body,patch];
 const peerAction=root.getChildMeshes().find(m=>m.isPickable&&m.actionManager)?.actionManager;
 if(peerAction)for(const m of parts){m.isPickable=true;m.actionManager=peerAction;}
 let disposed=false;const clean=()=>{if(disposed)return;disposed=true;for(const p of parts)p.dispose(false,false);material.dispose(false,true);};
 const observer=root.onDisposeObservable.add(clean);
 return {patch,body,setEnabled(on){if(!disposed)for(const p of parts)p.setEnabled(!!on);},dispose(){root.onDisposeObservable.remove(observer);clean();for(const p of parts){const i=meshes.indexOf(p);if(i>=0)meshes.splice(i,1);}}};
}
