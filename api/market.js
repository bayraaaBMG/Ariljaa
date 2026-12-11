const SOURCES={fed:'https://www.federalreserve.gov/feeds/press_monetary.xml',bls:'https://www.bls.gov/schedule/news_release/bls.ics'};
function clean(s){return String(s||'').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1').replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").trim();}
function rss(xml){if(!/<rss\b|<channel\b/i.test(xml))throw Error('Invalid RSS');return [...xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)].map(m=>{const field=n=>clean(m[1].match(new RegExp('<'+n+'(?:\\s[^>]*)?>([\\s\\S]*?)</'+n+'>','i'))?.[1]);const title=field('title'),url=field('link'),date=Date.parse(field('pubDate'));return {title,url,date};}).filter(x=>x.title&&/^https:\/\/(?:www\.)?federalreserve\.gov\//i.test(x.url)&&Number.isFinite(x.date)).sort((a,b)=>b.date-a.date).slice(0,20);}
function easternTime(parts){const [y,m,d,h,min,sec]=parts;const target=Date.UTC(y,m-1,d,h,min,sec);let guess=target+5*3600000;const fmt=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});for(let i=0;i<3;i++){const p=Object.fromEntries(fmt.formatToParts(new Date(guess)).map(x=>[x.type,x.value]));const local=Date.UTC(+p.year,+p.month-1,+p.day,+p.hour,+p.minute,+p.second);guess+=target-local;}return guess;}
function ical(text,now=Date.now()){
 if(!/BEGIN:VCALENDAR/.test(text))throw Error('Invalid calendar');
 const blocks=text.replace(/\r?\n[ \t]/g,'').match(/BEGIN:VEVENT[\s\S]*?END:VEVENT/g)||[];
 return blocks.map(b=>{const title=(b.match(/^SUMMARY(?:;[^:\r\n]*)?:(.*)$/m)?.[1]||'').trim().replace(/\\,/g,',').replace(/\\;/g,';').replace(/\\n/gi,' ');
 const m=b.match(/^DTSTART([^:\r\n]*):(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})(Z?)\r?$/m);if(!m||!title)return null;
 const p=m.slice(2,8).map(Number);const tz=m[1];if(!m[8]&&tz&&!/America\/New_York|Eastern Standard Time|US\/Eastern/i.test(tz))return null;
 const date=m[8]?Date.UTC(p[0],p[1]-1,...p.slice(2)):easternTime(p);
 return {title,date};
 }).filter(x=>x&&x.date>=now-3600000&&x.date<now+45*86400000).sort((a,b)=>a.date-b.date).slice(0,50);
}
async function load(url,parse){try{const r=await fetch(url,{signal:AbortSignal.timeout(7000),headers:{'User-Agent':'Ariljaa educational calendar/1.0','Accept':'text/plain, application/xml, text/calendar, */*'}});if(!r.ok)throw Error('HTTP '+r.status);const raw=await r.text();if(raw.length>2000000)throw Error('Oversized feed');return {ok:true,items:parse(raw)};}catch(e){return {ok:false,items:[],error:'Эх сурвалж түр холбогдохгүй байна.'};}}
function monthlySchedule(html,now=Date.now()){
 const months=['January','February','March','April','May','June','July','August','September','October','November','December'];
 if(!/Schedule of (Selected )?Releases|Schedule of News Releases/i.test(html))throw Error('Invalid BLS schedule');
 const strip=s=>s.replace(/<[^>]*>/g,' ').replace(/&nbsp;|&#160;/gi,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
 const events=[];
 for(const row of html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)){
 const cells=[...row[1].matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi)].map(m=>strip(m[1]));
 if(cells.length<3)continue;
 const date=cells[0].match(/(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{1,2}),\s*(\d{4})/i);
 const time=cells[1].match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
 if(!date||!time||!cells[2])continue;
 const month=months.findIndex(m=>m.toLowerCase()===date[1].toLowerCase())+1;
 const day=Number(date[2]),year=Number(date[3]),hh=Number(time[1]),mm=Number(time[2]);
 if(hh<1||hh>12||mm>59||day<1||day>31)continue;
 const t=easternTime([year,month,day,hh%12+(time[3].toUpperCase()==='PM'?12:0),mm,0]);
 if(t>=now-3600000&&t<now+45*86400000)events.push({title:cells[2],date:t});
 }
 if(!events.length)throw Error('No usable upcoming releases');
 return events.sort((a,b)=>a.date-b.date);
}
async function loadBls(){
 const primary=await load(SOURCES.bls,ical);if(primary.ok&&primary.items.length)return {...primary,source:'BLS iCal'};
 const now=Date.now(),months=new Set();for(const shift of [0,20,44]){const d=new Date(now+shift*86400000);months.add(d.getUTCFullYear()+'/'+String(d.getUTCMonth()+1).padStart(2,'0'));}
 const batches=await Promise.all([...months].map(async month=>{for(const host of ['https://www.bls.gov','https://blsmon1.bls.gov']){const url=host+'/schedule/'+month+'_sched_list.htm';const result=await load(url,h=>monthlySchedule(h,now));if(result.ok)return result.items;}return [];}));
 const seen=new Set(),items=batches.flat().sort((a,b)=>a.date-b.date).filter(x=>{const k=x.date+'|'+x.title;if(seen.has(k))return false;seen.add(k);return true;}).slice(0,50);
 return items.length?{ok:true,items,source:'BLS monthly schedule',partial:true}:{ok:false,items:[],error:'BLS хуваарь татагдсангүй.'};
}
async function handler(req,res){if(req.method!=='GET'){res.status(405).json({error:'GET only'});return;}const [fed,bls]=await Promise.all([load(SOURCES.fed,rss),loadBls()]);res.setHeader('Cache-Control',fed.ok&&bls.ok?'s-maxage=120, stale-while-revalidate=60':'no-store');res.status(200).json({fetchedAt:new Date().toISOString(),fed,bls});}
module.exports=handler;module.exports.parsers={rss,ical,easternTime,monthlySchedule};