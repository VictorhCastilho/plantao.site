/* Plantão Adulto: funciona sem internet. Com internet, sempre busca a versão mais nova. */
const C='plantao-adulto-v1';
const CORE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-180.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
function netFirst(req,key,wait){return new Promise(resolve=>{let done=false;
  const fromCache=()=>caches.match(key,{ignoreSearch:true}).then(m=>m||caches.match('./index.html'));
  const t=setTimeout(()=>{fromCache().then(m=>{if(m&&!done){done=true;resolve(m)}})},wait);
  fetch(req).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(key,cp))}clearTimeout(t);if(!done){done=true;resolve(res)}})
   .catch(()=>{clearTimeout(t);fromCache().then(m=>{if(!done){done=true;resolve(m||Response.error())}})})})}
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(u.origin===self.location.origin){
  if(u.pathname.endsWith('version.json')||u.pathname.endsWith('sw.js'))return;
  if(r.mode==='navigate'){e.respondWith(netFirst(r,'./index.html',4000));return}
  e.respondWith(netFirst(r,r,4000));return}
 if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put(r,cp));return res})))}
});
