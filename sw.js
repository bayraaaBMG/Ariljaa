'use strict';
const CACHE='ariljaa-study-v11',PAGES=["/","/index.html","/learning.html","/dashboard.html","/exam.html","/practical.html","/faq.html","/mt-guide.html","/offline.html","/backup.html","/install.html","/demo-terminal.html","/replay.html","/backtest.html","/journal.html","/c01.html","/c02.html","/c03.html","/c04.html","/c05.html","/c06.html","/c07.html","/c08.html","/c09.html","/c10.html","/c11.html","/c12.html"],ASSETS=["/style.css","/site.css","/site.js","/backup.js","/pwa.js","/pwa.css","/manifest.webmanifest","/icons/icon-192.png","/icons/icon-512.png","/question-bank.js","/exam.js","/coach-engine.js","/dashboard.js","/backtest-engine.js","/backtest.js","/journal-engine.js","/journal.js","/mt-guide.js"],ALLOW=new Set([...PAGES,...ASSETS]);
self.addEventListener('install',e=>{e.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll([...ALLOW].map(url=>new Request(url,{cache:'reload'})));})());});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('ariljaa-study-')&&k!==CACHE)await caches.delete(k);await self.clients.claim();})());});
self.addEventListener('message',e=>{if(e.data?.type==='ACTIVATE_UPDATE')self.skipWaiting();});
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==self.location.origin||u.pathname.startsWith('/api/')||u.pathname==='/sw.js')return;
 const key=u.pathname;
 if(!ALLOW.has(key)&&r.mode!=='navigate')return;
 e.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  try{
   const res=await fetch(r,{cache:'no-store'});
   if(res.ok&&res.type==='basic'&&ALLOW.has(key)){try{await cache.put(key,res.clone());}catch(_){}}
   return res;
  }catch(_){
   if(ALLOW.has(key)){const hit=await cache.match(key);if(hit)return hit;}
   if(r.mode==='navigate')return (await cache.match('/offline.html'))||new Response('Offline',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
   return new Response('',{status:503});
  }
 })());
});