import {cpSync,mkdirSync,rmSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=new URL('.',import.meta.url);
const out=resolve(fileURLToPath(root),'dist');
rmSync(out,{recursive:true,force:true});mkdirSync(out,{recursive:true});
for(const name of ['index.html','rulebook.html','RULEBOOK.md','GITHUB_UPLOAD.md','.nojekyll','viewport.js','legacy-v0.1.html','app.js','engine.js','features.js','profile.js','cosmetics.js','saves.js','ai.js','ui.js','registration.js','style.css','ui.css','comic-board.css','registration.css','manifest.webmanifest','sw.js','assets'])cpSync(new URL(name,root),resolve(out,name),{recursive:true});
console.log('Static deployment built: dist/');
