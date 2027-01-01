// Original compact primitive helper. Weld only positions and identical
// normals on materials whose UVs are unused/replaced by world projection.
// This preserves every source triangle/surface point and avoids changing
// textured seams. Desktop and existing full-detail models remain untouched.
export function weldUnusedUvs(src){const p=[],n=[],u=[],i=[],map=new Map(),rev=[];for(let j=0;j<src.positions.length/3;j++){const P=src.positions.slice(j*3,j*3+3),N=src.normals.slice(j*3,j*3+3),key=[...P,...N].map(v=>Math.round(v*1e6)).join(',');let a=map.get(key);if(a===undefined){a=p.length/3;map.set(key,a);p.push(...P);n.push(...N);u.push(src.uvs?.[j*2]??0,src.uvs?.[j*2+1]??0);}rev.push(a);}for(const j of src.indices)i.push(rev[j]);return {positions:p,normals:n,uvs:u,indices:i};}
