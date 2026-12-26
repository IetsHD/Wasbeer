export const sources = [
 {name:'Dexerto',url:'https://www.dexerto.com/dead-by-daylight/how-to-redeem-dead-by-deadlight-codes-1664016/',head:/active.*codes/i},
 {name:'TimeSaver',url:'https://timesaver.gg/blog/dbd-codes-october-2026',head:/codes are working right now|codes never expire/i},
 {name:'UrGameTips',url:'https://urgametips.com/dead-by-daylight-codes/',head:/working.*codes/i},
 {name:'HowToVideoGame',url:'https://howtovideogame.com/dead-by-daylight-codes/',head:/^Active Dead by Daylight Codes$|^Reported by code sites/i}
];
const ents={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' ',rsquo:'’',lsquo:'‘',rdquo:'”',ldquo:'“',ndash:'–',mdash:'—'};
export const clean=s=>s.replace(/<[^>]*>/g,' ').replace(/&(#x[\da-f]+|#\d+|\w+);/gi,(m,k)=>{if(k[0]==='#'){let n=k[1].toLowerCase()==='x'?parseInt(k.slice(2),16):parseInt(k.slice(1));return n>0&&n<=0x10ffff?String.fromCodePoint(n):''}return ents[k]??m}).replace(/\s+/g,' ').trim();
const MONTHS={january:1,february:2,march:3,april:4,may:5,june:6,july:7,august:8,september:9,october:10,november:11,december:12};
export function expiry(s=''){
 let m=s.match(/\b([A-Za-z]+)\s+(\d{1,2}),?\s+(20\d\d)\b/i), y,d,mon;
 if(m){mon=MONTHS[m[1].toLowerCase()]; d=+m[2]; y=+m[3]}else{m=s.match(/\b(\d{1,2})\s+([A-Za-z]+)\s+(20\d\d)\b/i);if(m){d=+m[1];mon=MONTHS[m[2].toLowerCase()];y=+m[3]}}
 if(!mon||!d||d>31)return null;return `${y}-${String(mon).padStart(2,'0')}-${String(d).padStart(2,'0')}`
}
export function parse(html,source){
 let found=[], heading='';
 for(const m of html.matchAll(/<h[234]\b[^>]*>([\s\S]*?)<\/h[234]>|<table\b[^>]*>([\s\S]*?)<\/table>/gi)){
  if(m[1]!==undefined){heading=clean(m[1]);continue}
  if(!source.head.test(heading)||/expired|not working/i.test(heading)) continue;
  const rows=[...m[2].matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)].map(r=>[...r[1].matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi)].map(c=>clean(c[1])));
  if(!rows.length||rows[0][0]?.toLowerCase()!=='code')continue;
  for(const [raw,reward,end] of rows.slice(1)){
   const code=raw?.replace(/\s+NEW$/i,'').trim().toUpperCase();
   if(!code||!/^[A-Z0-9][A-Z0-9_-]{1,49}$/.test(code)||!reward)continue;
   const date=/none confirmed|no confirmed|unknown|not confirmed/i.test(end||'')?null:expiry(end);found.push({code,reward,expiry:date,source:source.name,url:source.url});
  }
 }
 return found;
}
export function merge(lists){const map=new Map();for(const list of lists)for(const x of list){let e=map.get(x.code);if(!e){map.set(x.code,{...x,sources:[x.source]});continue}if(!e.expiry&&x.expiry)e.expiry=x.expiry;if(!e.sources.includes(x.source))e.sources.push(x.source)}return [...map.values()]}
const escape=s=>String(s??'').replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'}[c]));
export function rss(items, origin, checked){const e=escape;return `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>DBD Codes – Dead by Daylight</title><link>${e(origin)}</link><description>Redeemcodes voor Dead by Daylight. Beloningen, vervaldata en bronnen.</description><language>nl</language><ttl>60</ttl><atom:link href="${e(origin+'/rss.xml')}" rel="self" type="application/rss+xml"/>${checked?`<lastBuildDate>${new Date(checked).toUTCString()}</lastBuildDate>`:''}${items.map(i=>`<item><title>${e(i.code+' — '+i.reward)}</title><link>${e(i.url)}</link><guid isPermaLink="false">dbd-code:${e(i.code)}</guid><pubDate>${new Date(i.first_seen).toUTCString()}</pubDate><description>${e('Code: '+i.code+' | Beloning: '+i.reward+' | Vervaldatum: '+(i.expiry||'Onbekend')+' | Bron: '+i.sources.join(', '))}</description></item>`).join('')}</channel></rss>`}
