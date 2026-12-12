import { writeFile, rm, readFile, access } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
const sections=['notebook','workshop','shelf'];
const fixtures=[];
try {
 for(const section of sections){
  for(const [id,date] of [['ci-fixture-a','2020-01-01'],['ci-fixture-b','2020-01-02']]){
   const path='src/content/'+section+'/'+id+'.md';
   await writeFile(path,'---\ntitle: CI fixture '+id+'\ndescription: Synthetic test content only.\ndate: '+date+'\ndraft: false\n---\n\nA **synthetic** test paragraph.\n',{flag:'wx'});
   fixtures.push(path);
  }
 }
 execFileSync('npm',['run','build'],{stdio:'inherit'});
 const rss=await readFile('dist/rss.xml','utf8');
 const sitemap=await readFile('dist/sitemap.xml','utf8');
 const home=await readFile('dist/index.html','utf8');
 for(const section of sections){
  const list=await readFile('dist/'+section+'/index.html','utf8');
  for(const id of ['ci-fixture-a','ci-fixture-b']){
   const url='/'+section+'/'+id+'/';
   for(const [label,doc] of [['list',list],['rss',rss],['sitemap',sitemap]]) assert.ok(doc.includes(url),label+' missing '+url);
   const article=await readFile('dist'+url+'index.html','utf8');
   assert.ok(article.includes('<strong>synthetic</strong>'));
   const other=id.endsWith('-a')?'ci-fixture-b':'ci-fixture-a';
   assert.ok(article.includes('/'+section+'/'+other+'/'));
  }
 }
 assert.ok(home.includes('Lately'));
 assert.ok(home.includes('ci-fixture-b'));
 console.log('Synthetic content integration checks passed.');
} finally {
 for(const file of fixtures) await rm(file,{force:true});
 await rm('dist',{recursive:true,force:true});
 await rm('.astro',{recursive:true,force:true});
}
