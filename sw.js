/* ДРУЗЬЯ: офлайн-кэш */
const VER='druzy-v2';
const SHELL=VER+'-shell';
const DATA=VER+'-data';
const SCOPE=self.registration.scope;
const PRE=[SCOPE,SCOPE+'index.html',SCOPE+'manifest.json',SCOPE+'icon-192.png',SCOPE+'icon-512.png','https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2','https://cdn.jsdelivr.net/npm/chart.js@4'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(SHELL).then(c=>Promise.all(PRE.map(u=>c.add(new Request(u,{mode:'cors'})).catch(()=>{})))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==SHELL&&k!==DATA).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if('focus' in c)return c.focus();}return clients.openWindow(SCOPE);}));});
self.addEventListener('fetch',e=>{
 const req=e.request;
 if(req.method!=='GET')return;
 const url=new URL(req.url);
 const isData=url.hostname.endsWith('supabase.co')&&url.pathname.indexOf('/rest/v1/')>-1;
 const isShell=url.origin===self.location.origin||url.hostname==='cdn.jsdelivr.net';
 if(!isData&&!isShell)return;
 e.respondWith((async()=>{
  try{
   const res=await fetch(req);
   if(res&&res.ok){const c=await caches.open(isData?DATA:SHELL);c.put(req,res.clone()).catch(()=>{});}
   return res;
  }catch(err){
   const hit=await caches.match(req);
   if(hit)return hit;
   if(req.mode==='navigate'){const home=await caches.match(SCOPE+'index.html')||await caches.match(SCOPE);if(home)return home;}
   if(isData)return new Response('{"message":"offline"}',{status:503,headers:{'Content-Type':'application/json'}});
   return Response.error();
  }
 })());
});
