import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

const escapeXml = (value: string) => value.replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[char] ?? char));

export const GET: APIRoute = async ({site}) => {
  const origin = site ?? new URL('https://kzlskl.github.io');
  const sections = ['notebook','workshop','shelf'] as const;
  const entries = (await Promise.all(sections.map(async section =>
    (await getCollection(section, ({data}) => !data.draft)).map(entry => ({
      ...entry.data, section, link: new URL('/'+section+'/'+entry.id+'/', origin).href
    }))
  ))).flat().sort((a,b) => b.date.getTime()-a.date.getTime() || a.link.localeCompare(b.link));
  const items = entries.map(entry => '<item><title>'+escapeXml(entry.title)+'</title><description>'+escapeXml(entry.description)+'</description><link>'+escapeXml(entry.link)+'</link><guid isPermaLink="true">'+escapeXml(entry.link)+'</guid><pubDate>'+entry.date.toUTCString()+'</pubDate><category>'+entry.section+'</category></item>').join('');
  const xml = '<?xml version="1.0" encoding="UTF-8"?>' +
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>kzlskl.</title><description>My little corner of the internet.</description><link>'+escapeXml(origin.href)+'</link><language>en</language><atom:link href="'+escapeXml(new URL('/rss.xml',origin).href)+'" rel="self" type="application/rss+xml"/>'+items+'</channel></rss>';
  return new Response(xml,{headers:{'Content-Type':'application/rss+xml; charset=utf-8'}});
};
