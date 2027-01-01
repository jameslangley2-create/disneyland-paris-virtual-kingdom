// Expedition launch for the photo safari. The park avatar stays untouched.
export function buildSafariBoat(scene){
 const B=globalThis.BABYLON,root=new B.TransformNode("safari-boat",scene);
 const mat=(name,hex,spec=.08,em=0)=>{const m=new B.StandardMaterial("safari-boat-"+name,scene);m.diffuseColor=B.Color3.FromHexString(hex);m.specularColor=new B.Color3(spec,spec,spec);m.emissiveColor=m.diffuseColor.scale(em);return m;};
 const hull=mat("hull","#8d3b2f",.14),trim=mat("trim","#efe0b8",.1),wood=mat("wood","#b08958",.08),dark=mat("dark","#5a3a22",.06),brass=mat("brass","#d0a654",.45),canvas=mat("canvas","#c44536",.04),cream=mat("cream","#f3e6c4",.04);
 canvas.backFaceCulling=false;
 const add=(mesh,material,parent=root)=>{mesh.parent=parent;mesh.material=material;mesh.isPickable=false;return mesh;};
 const box=(n,x,y,z,w,h,d,m,p=root)=>{const q=add(B.MeshBuilder.CreateBox(n,{width:w,height:h,depth:d},scene),m,p);q.position.set(x,y,z);return q;};
 const cyl=(n,x,y,z,h,d,m,p=root,top=d)=>{const q=add(B.MeshBuilder.CreateCylinder(n,{height:h,diameterBottom:d,diameterTop:top,tessellation:12},scene),m,p);q.position.set(x,y,z);return q;};
 const sph=(n,x,y,z,sx,sy,sz,m,p=root)=>{const q=add(B.MeshBuilder.CreateSphere(n,{diameter:1,segments:10},scene),m,p);q.position.set(x,y,z);q.scaling.set(sx,sy,sz);return q;};

 const hullMesh=add(B.MeshBuilder.CreateSphere("hull",{diameter:1,segments:14},scene),hull);hullMesh.scaling.set(1.2,.44,2.7);hullMesh.position.y=.12;
 box("deck",0,.28,0,.96,.08,2.25,wood);
 box("gunwale-l",-.54,.34,0,.08,.12,2.3,trim);box("gunwale-r",.54,.34,0,.08,.12,2.3,trim);
 box("bench-a",0,.46,-.35,.8,.08,.28,dark);box("bench-b",0,.46,-.85,.8,.08,.28,dark);
 box("helm",0,.62,.72,.28,.42,.22,cream);cyl("wheel-post",0,.92,.78,.28,.07,brass);
 const wheel=add(B.MeshBuilder.CreateTorus("wheel",{diameter:.28,thickness:.035,tessellation:16},scene),brass);wheel.position.set(0,.98,.78);wheel.rotation.x=Math.PI/2;
 for(const x of [-.44,.44])cyl("stanchion-"+x,x,.72,.1,.7,.05,brass);
 box("canopy",0,1.18,-.15,1.08,.05,1.6,canvas);
 box("canopy-stripe",0,1.21,-.15,.18,.02,1.6,cream);
 cyl("stack",.28,.78,-1.05,.55,.16,dark);
 sph("lamp",0,.58,1.18,.12,.12,.12,brass);

 const wake=mat("wake","#d7f4ea",0,.25);wake.alpha=.38;wake.disableLighting=true;wake.backFaceCulling=false;
 const wakeMesh=add(B.MeshBuilder.CreateDisc("wake",{radius:1.15,tessellation:16},scene),wake);wakeMesh.rotation.x=Math.PI/2;wakeMesh.position.set(0,.04,-1.55);wakeMesh.scaling.z=1.9;
 return {root,wheel,wake:wakeMesh};
}
