import { readdir, stat, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import assert from 'node:assert/strict';
async function walk(dir){const result=[];for(const entry of await readdir(dir,{withFileTypes:true})){const path=join(dir,entry.name);if(entry.isDirectory())result.push(...await walk(path));else result.push(path);}return result;}
const files=await walk('dist');
const scripts=files.filter(f=>f.endsWith('.js'));
const styles=files.filter(f=>f.endsWith('.css'));
async function size(list){return (await Promise.all(list.map(async f=>(await stat(f)).size))).reduce((a,b)=>a+b,0);}
const js=await size(scripts),css=await size(styles);
assert.ok(js<=30*1024,'JS budget exceeded: '+js);
assert.ok(css<=30*1024,'CSS budget exceeded: '+css);
console.log('Static asset budgets: JS '+js+' bytes; CSS '+css+' bytes.');

for(const file of files.filter(f=>f.endsWith('.html'))){
 const html=await readFile(file,'utf8');
 const inlineJs=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].reduce((n,m)=>n+Buffer.byteLength(m[1]),0);
 const inlineCss=[...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].reduce((n,m)=>n+Buffer.byteLength(m[1]),0);
 assert.ok(js+inlineJs<=30*1024,'Page JS budget exceeded: '+file);
 assert.ok(css+inlineCss<=30*1024,'Page CSS budget exceeded: '+file);
 console.log(file+': '+inlineJs+' bytes inline JS; '+inlineCss+' bytes inline CSS');
}
