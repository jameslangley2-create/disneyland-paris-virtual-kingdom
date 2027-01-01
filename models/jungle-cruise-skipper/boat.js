// Compact mahogany launch plus a stylised skipper. The park avatar is left
// alone because other work is in flight on that rig.
export function buildSkipperBoat(scene){
 const B=globalThis.BABYLON,root=new B.TransformNode("skipper-boat",scene);
 const mat=(name,hex,spec=.08,em=0)=>{const m=new B.StandardMaterial("skipper-boat-"+name,scene);m.diffuseColor=B.Color3.FromHexString(hex);m.specularColor=new B.Color3(spec,spec,spec);m.emissiveColor=m.diffuseColor.scale(em);return m;};
 const hull=mat("hull","#8d3b2f",.12),trim=mat("trim","#efe0b8",.1),wood=mat("wood","#b08958",.08),dark=mat("dark","#5a3a22",.06),brass=mat("brass","#d0a654",.45),canvas=mat("canvas","#c44536",.04),cream=mat("cream","#f3e6c4",.04),skin=mat("skin","#d6a27e",.05),shirt=mat("shirt","#d8c48a",.04),hat=mat("hat","#c2a15a",.06),pants=mat("pants","#6b5a3a",.04);
 canvas.backFaceCulling=false;
 const add=(mesh,material,parent=root)=>{mesh.parent=parent;mesh.material=material;mesh.isPickable=false;return mesh;};
 const box=(n,x,y,z,w,h,d,m,p=root)=>{const q=add(B.MeshBuilder.CreateBox(n,{width:w,height:h,depth:d},scene),m,p);q.position.set(x,y,z);return q;};
 const cyl=(n,x,y,z,h,d,m,p=root,top=d)=>{const q=add(B.MeshBuilder.CreateCylinder(n,{height:h,diameterBottom:d,diameterTop:top,tessellation:12},scene),m,p);q.position.set(x,y,z);return q;};
 const sph=(n,x,y,z,sx,sy,sz,m,p=root)=>{const q=add(B.MeshBuilder.CreateSphere(n,{diameter:1,segments:10},scene),m,p);q.position.set(x,y,z);q.scaling.set(sx,sy,sz);return q;};

 const hullMesh=add(B.MeshBuilder.CreateSphere("hull",{diameter:1,segments:12},scene),hull);hullMesh.scaling.set(1.15,.42,2.55);hullMesh.position.y=.12;
 box("deck",0,.28,0,.92,.08,2.15,wood);
 box("gunwale-l",-.52,.34,0,.08,.12,2.2,trim);box("gunwale-r",.52,.34,0,.08,.12,2.2,trim);
 box("bench-a",0,.46,-.35,.78,.08,.28,dark);box("bench-b",0,.46,-.85,.78,.08,.28,dark);
 box("helm",0,.62,.72,.28,.42,.22,cream);cyl("wheel-post",0,.92,.78,.28,.07,brass);
 const wheel=add(B.MeshBuilder.CreateTorus("wheel",{diameter:.28,thickness:.035,tessellation:16},scene),brass);wheel.position.set(0,.98,.78);wheel.rotation.x=Math.PI/2;
 for(const x of [-.42,.42]){cyl("stanchion-"+x,x,.72,.1,.7,.05,brass); }
 const roof=box("canopy",0,1.18,-.15,1.05,.05,1.55,canvas);roof.rotation.x=0;
 box("canopy-stripe",0,1.21,-.15,.18,.02,1.55,cream);
 cyl("stack",.28,.78,-1.05,.55,.16,dark);
 sph("lamp",0,.58,1.18,.12,.12,.12,brass);

 const skipper=new B.TransformNode("skipper-figure",scene);skipper.parent=root;skipper.position.set(0,.34,.42);
 cyl("leg-l",-.08,.18,0,.36,.09,pants,skipper);cyl("leg-r",.08,.18,0,.36,.09,pants,skipper);
 box("torso",0,.52,0,.28,.34,.18,shirt,skipper);
 sph("head",0,.82,0,.22,.24,.22,skin,skipper);
 cyl("hat-brim",0,.94,0,.04,.34,hat,skipper);cyl("hat-crown",0,1.04,0,.16,.22,hat,skipper);
 box("arm-l",-.2,.52,.04,.08,.28,.08,shirt,skipper);box("arm-r",.2,.52,.04,.08,.28,.08,shirt,skipper);

 const wake=mat("wake","#d7f4ea",0,.25);wake.alpha=.38;wake.disableLighting=true;wake.backFaceCulling=false;
 const wakeMesh=add(B.MeshBuilder.CreateDisc("wake",{radius:1.1,tessellation:16},scene),wake);wakeMesh.rotation.x=Math.PI/2;wakeMesh.position.set(0,.04,-1.5);wakeMesh.scaling.z=1.8;

 return {root,wheel,skipper,wake:wakeMesh};
}
