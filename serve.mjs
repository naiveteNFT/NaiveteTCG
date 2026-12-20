// Dependency-free local static server. Run npm run dev or npm run preview.
import {createServer} from 'node:http';
import {createReadStream,existsSync,statSync} from 'node:fs';
import {resolve,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
const preview=process.argv.includes('--preview'),root=fileURLToPath(new URL(preview?'./dist/':'./',import.meta.url));
const port=Number(process.env.PORT??(preview?4173:8080));
if(!existsSync(resolve(root,'index.html'))){console.error('Missing index.html. Run npm run build before preview.');process.exit(1)}
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.webmanifest':'application/manifest+json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml'};
const server=createServer((req,res)=>{
 if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end();return;}
 let path;try{path=decodeURIComponent(new URL(req.url,'http://localhost').pathname)}catch{res.writeHead(400);res.end();return;}
 if(path==='/')path='/index.html';
 const file=resolve(root,'.'+path);
 if(!file.startsWith(resolve(root)+sep)||!existsSync(file)||!statSync(file).isFile()){res.writeHead(404);res.end('Not found');return;}
 res.writeHead(200,{'Content-Type':mime[extname(file)]??'application/octet-stream','Cache-Control':'no-cache','Content-Length':statSync(file).size});
 if(req.method==='HEAD')res.end();else createReadStream(file).pipe(res);
});
server.listen(port,'127.0.0.1',()=>console.log('NAÏVETÉ running at http://localhost:'+port));
