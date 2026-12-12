import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
export const GET: APIRoute = async ({site}) => {
 const origin=site ?? new URL('https://kzlskl.github.io');
 const sections=['notebook','workshop','shelf'] as const;
 const paths=['/',...sections.map(s=>'/'+s+'/')];
 for(const section of sections){for(const entry of await getCollection(section,({data})=>!data.draft)){paths.push('/'+section+'/'+entry.id+'/');}}
 const xml='<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+paths.map(path=>'<url><loc>'+new URL(path,origin).href.replace(/&/g,'&amp;')+'</loc></url>').join('')+'</urlset>';
 return new Response(xml,{headers:{'Content-Type':'application/xml; charset=utf-8'}});
};
