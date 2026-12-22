import {build} from 'esbuild';
import fs from 'node:fs';
const final=process.argv.includes('--final');
const {outputFiles:[code]}=await build({entryPoints:['src/main.js'],platform:'browser',bundle:true,format:'iife',target:'es2020',minify:final,legalComments:'none',write:false,define:{__DEV__:String(!final)}});
const read=f=>fs.readFileSync(f,'utf8');

const credits=read('node_modules/three/LICENSE');
const html=read('src/index.tpl').replace('@@credits@@',()=>credits)
.replace('@@script@@',()=>code.text.replace(/<\/script/gi,'<\\/script'));
const file=final?'index.html':'dev.html';
fs.writeFileSync(file,html);
console.log(file,(Buffer.byteLength(html)/1024).toFixed(0)+' KiB');

