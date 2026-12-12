import { readFile, access } from 'node:fs/promises';
import assert from 'node:assert/strict';
const files=['index.html','404.html','workshop/index.html','notebook/index.html','shelf/index.html','rss.xml','sitemap.xml','robots.txt','favicon.svg'];
for(const file of files) await access('dist/'+file);
const home=await readFile('dist/index.html','utf8');
assert.match(home,/Hey, I(?:'|&#39;|&#x27;|&apos;)m kzlskl\./);
for(const route of ['/workshop/','/notebook/','/shelf/','/rss.xml']) assert.ok(home.includes('href="'+route+'"'), 'Missing '+route);
const rss=await readFile('dist/rss.xml','utf8');
assert.ok(rss.includes('<rss version="2.0"'));
const sitemap=await readFile('dist/sitemap.xml','utf8');
assert.ok(sitemap.includes('<urlset'));
for(const section of ['workshop','notebook','shelf']){
 const html=await readFile('dist/'+section+'/index.html','utf8');
 assert.ok(!html.includes('Example draft'),'Draft leaked into '+section);
 assert.ok(!rss.includes('/'+section+'/example/'),'Draft leaked into RSS');
 assert.ok(!sitemap.includes('/'+section+'/example/'),'Draft leaked into sitemap');
}
console.log('Static output smoke checks passed.');
