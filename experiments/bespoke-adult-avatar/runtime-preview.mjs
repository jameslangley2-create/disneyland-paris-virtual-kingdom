/** Isolated guest rig preview adapter. It intentionally does not map or mutate
 * the live wardrobe/player inventory. Template geometry/material/texture data is
 * shared; independent cloned skeletons and animation groups drive each guest.
 */
export class GuestPrototypeCache {
  constructor(BABYLON, scene, source) {
    this.B=BABYLON;this.scene=scene;this.source=source;this.templates=new Map();this.guests=new Set();this.closed=false;this.serial=0;
  }
  async template(gender,lod) {
    if(this.closed)throw Error('Guest cache disposed');if(!['male','female'].includes(gender)||!['desktop','mobile','crowd'].includes(lod))throw Error('Unsupported guest prototype');
    const key=`${gender}-${lod}`;
    if(!this.templates.has(key)){
      const pending=Promise.resolve(this.source(key)).then(input=>typeof input==='string'?this.B.SceneLoader.LoadAssetContainerAsync('',input,this.scene,null,'.glb'):this.B.SceneLoader.LoadAssetContainerAsync('',input,this.scene,null,'.glb')).then(container=>{
        if(this.closed){container.dispose();throw Error('Guest cache disposed during load')}
        if(container.skeletons.length!==1||container.skeletons[0].bones.length!==40){container.dispose();throw Error('Wrong rig')}
        return container;
      }).catch(error=>{this.templates.delete(key);throw error});this.templates.set(key,pending);
    }
    return this.templates.get(key);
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
  async dispose(){if(this.closed)return;this.closed=true;for(const g of [...this.guests])g.dispose();const values=await Promise.allSettled([...this.templates.values()]);for(const v of values)if(v.status==='fulfilled')v.value.dispose();this.templates.clear()}
}
