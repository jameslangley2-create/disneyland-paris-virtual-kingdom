// Optional downloaded static practice bundle launcher. This has no race
// service, authentication, backend, external traffic, or account data.
import http from 'node:http';import fs from 'node:fs/promises';import path from 'node:path';import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),base='/experiments/big-thunder-racing/';
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.glb':'model/gltf-binary','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml','.mp3':'audio/mpeg'};
const port=Number(process.env.PORT)||8766,server=http.createServer(async(req,res)=>{
 const host=req.headers.host||'';if(!/^(127\.0\.0\.1|localhost)(:\d+)?$/.test(host))return res.writeHead(403).end();
 let u;try{u=decodeURIComponent(new URL(req.url,'http://'+host).pathname);}catch{return res.writeHead(400).end();}
 if(u==='/'){res.writeHead(302,{Location:base});return res.end();}
 if(!['GET','HEAD'].includes(req.method)||!(u.startsWith(base)||u.startsWith('/models/guest/')||u.startsWith('/models/sir-mickeys/')||u==='/models/explorer.glb'||u==='/avatar.js')||u.split('/').some(p=>p==='..'||p.startsWith('.')))return res.writeHead(404).end();
 const f=path.resolve(root,'.'+(u.endsWith('/')?u+'index.html':u)),type=types[path.extname(f)];if(!f.startsWith(root+path.sep)||!type)return res.writeHead(404).end();
 try{const bytes=await fs.readFile(f);res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store'});res.end(req.method==='HEAD'?undefined:bytes);}catch{res.writeHead(404).end();}
});
server.listen(port,'127.0.0.1',async()=>{let audio=false;try{await fs.access(path.join(root,base,'authorized-race-music.mp3'));audio=true;}catch{}console.log('Private offline practice: http://127.0.0.1:'+port+base+(audio?'?authorizedAudio=1':''));});
