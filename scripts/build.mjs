import {cpSync,mkdirSync,readFileSync,writeFileSync,rmSync} from 'node:fs';
import {createHash} from 'node:crypto';
mkdirSync('dist',{recursive:true});cpSync('src/style.css','dist/style.css');
rmSync('docs/static',{recursive:true,force:true});mkdirSync('docs/static',{recursive:true});
const names={};
for(const [name,file] of Object.entries({core:'dist/index.js',effect:'src/style.css',layout:'demo/layout.css'})){
 const data=readFileSync(file);const ext=file.split('.').pop();const hashed=`${name}.${createHash('sha256').update(data).digest('hex').slice(0,10)}.${ext}`;writeFileSync(`docs/static/${hashed}`,data);names[name]=hashed;
}
let app=readFileSync('demo/app.js','utf8').replace('../dist/index.js',`./${names.core}`);names.app=`app.${createHash('sha256').update(app).digest('hex').slice(0,10)}.js`;writeFileSync(`docs/static/${names.app}`,app);
let html=readFileSync('demo/index.html','utf8').replace('../dist/style.css',`./static/${names.effect}`).replace('./layout.css',`./static/${names.layout}`).replace('./app.js',`./static/${names.app}`).replaceAll('./art/','./art/');
writeFileSync('docs/index.html',html);cpSync('demo/art','docs/art',{recursive:true});
console.log('Built ESM, declarations and static gallery.');
