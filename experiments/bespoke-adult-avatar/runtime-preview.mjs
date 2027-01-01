/** Isolated guest rig preview adapter. It intentionally does not map or mutate
 * the live wardrobe/player inventory. Template geometry/material/texture data is
 * shared; independent cloned skeletons and animation groups drive each guest.
 */
export class GuestPrototypeCache {
  constructor(BABYLON, scene, source) {
    this.B=BABYLON;this.scene=scene;this.source=source;this.templates=new Map();this.guests=new Set();this.closed=false;this.serial=0;this.legacyParkLighting=null;
  }
  async template(gender,lod) {
    if(this.closed)throw Error('Guest cache disposed');if(!['male','female'].includes(gender)||!['desktop','mobile','crowd'].includes(lod))throw Error('Unsupported guest prototype');
    const key=`${gender}-${lod}`;
    if(!this.templates.has(key)){
      const pending=Promise.resolve(this.source(key)).then(input=>typeof input==='string'?this.B.SceneLoader.LoadAssetContainerAsync('',input,this.scene,null,'.glb'):this.B.SceneLoader.LoadAssetContainerAsync('',input,this.scene,null,'.glb')).then(container=>{
        if(this.closed){container.dispose();throw Error('Guest cache disposed during load')}
        if(container.skeletons.length!==1||container.skeletons[0].bones.length!==40){container.dispose();throw Error('Wrong rig')}
        if(this.legacyParkLighting)this.legacyParkLighting.apply(container.materials);
        return container;
      }).catch(error=>{this.templates.delete(key);throw error});this.templates.set(key,pending);
    }
    return this.templates.get(key);
  }
  /** The live park predates GLTF PBR and has no image-based diffuse light.
   * Preview-only opt-in: a tiny per-guest material ambient probe compensates
   * in that legacy scene without replacing scene lights, environment or
   * textures on any other asset. The original GLBs remain unchanged. */
  async enableLegacyParkLighting(){
    if(this.closed)throw Error('Guest cache disposed');
    if(this.legacyParkLighting)return this.legacyParkLighting;
    const lighting=createLegacyParkMaterialLighting(this.B,this.scene);
    this.legacyParkLighting=lighting;
    try{for(const pending of this.templates.values())lighting.apply((await pending).materials);return lighting}
    catch(error){this.legacyParkLighting=null;lighting.dispose();throw error}
  }
  async spawn({gender,lod='mobile',id,x=0,y=0,z=0,facing=0}) {
    const container=await this.template(gender,lod);if(this.closed)throw Error('Guest cache disposed');
    const prefix=`guest:${id||++this.serial}:`;const clone=container.instantiateModelsToScene(name=>prefix+name,false,{doNotInstantiate:true});
    const anchor=new this.B.TransformNode(prefix+'root',this.scene);anchor.position.set(x,y,z);anchor.rotation.y=facing;
    for(const node of clone.rootNodes)node.parent=anchor;
    const meshes=anchor.getChildMeshes(false),slots=new Map();for(const m of meshes){if(m.getTotalVertices()<=0)continue;const extras=m.metadata?.gltf?.extras||{};const slot=extras.vk_slot||m.name.split('|')[0].split(':').at(-1).trim();if(!slots.has(slot))slots.set(slot,[]);slots.get(slot).push(m)}
    let disposed=false,active=null,paused=false;
    const guest={id,gender,lod,anchor,meshes,slots,skeleton:clone.skeletons[0],groups:clone.animationGroups,
      play(name,{speed=1,loop=true,frame=null}={}){if(disposed)return false;const clip=clone.animationGroups.find(g=>g.name.endsWith('VK '+name));if(!clip)return false;if(active!==clip){for(const g of clone.animationGroups)g.stop();active=clip;clip.start(loop,speed);paused=false}else clip.speedRatio=speed;if(frame!==null){clip.goToFrame(frame);clip.pause();paused=true}else if(paused){clip.play(loop);paused=false}return true},
      move(px,py,pz,angle){if(disposed)return;anchor.position.set(px,py,pz);if(Number.isFinite(angle))anchor.rotation.y=angle},
      dispose:()=>{if(disposed)return;disposed=true;for(const g of clone.animationGroups)g.dispose();for(const s of clone.skeletons)s.dispose();anchor.dispose(false,false);this.guests.delete(guest)}
    };this.guests.add(guest);guest.play('Idle');return guest;
  }
  async dispose(){if(this.closed)return;this.closed=true;for(const g of [...this.guests])g.dispose();const values=await Promise.allSettled([...this.templates.values()]);this.legacyParkLighting?.dispose();this.legacyParkLighting=null;for(const v of values)if(v.status==='fulfilled')v.value.dispose();this.templates.clear()}
}
/** Explicit isolated material compatibility profile; never scene-global. */
export function createLegacyParkMaterialLighting(B,scene){
  const width=4;
  // Tiny authored low-frequency environment, deliberately not a photograph
  // or an external HDR. Blue sky above, warm paving below, soft daylight sides.
  const shades=[[98,107,120],[92,102,115],[134,153,177],[75,66,53],[103,111,124],[94,105,118]];
  const faces=shades.map(rgb=>{const data=new Uint8Array(width*width*4);for(let i=0;i<data.length;i+=4){data[i]=rgb[0];data[i+1]=rgb[1];data[i+2]=rgb[2];data[i+3]=255}return data});
  const probe=new B.RawCubeTexture(scene,faces,width,B.Constants.TEXTUREFORMAT_RGBA,B.Constants.TEXTURETYPE_UNSIGNED_BYTE,true,false,B.Texture.TRILINEAR_SAMPLINGMODE);
  probe.name='VK guest isolated legacy daylight probe';probe.gammaSpace=false;probe.coordinatesMode=B.Texture.CUBIC_MODE;
  const irradiance=new B.SphericalPolynomial();irradiance.addAmbient(new B.Color3(.43,.435,.46));irradiance.y.set(.065,.075,.09);probe.sphericalPolynomial=irradiance;
  const touched=new Map();let closed=false;
  return {probe,apply(materials){if(closed)throw Error('Guest material lighting disposed');for(const m of materials||[]){if(!(m instanceof B.PBRMaterial)||touched.has(m))continue;touched.set(m,{reflectionTexture:m.reflectionTexture,directIntensity:m.directIntensity,environmentIntensity:m.environmentIntensity});m.reflectionTexture=probe;m.directIntensity=1.28;m.environmentIntensity=.94;}return touched.size},get materialCount(){return touched.size},dispose(){if(closed)return;closed=true;for(const [m,prior] of touched){if(m.isDisposed?.())continue;m.reflectionTexture=prior.reflectionTexture;m.directIntensity=prior.directIntensity;m.environmentIntensity=prior.environmentIntensity;}touched.clear();probe.dispose()}};
}
