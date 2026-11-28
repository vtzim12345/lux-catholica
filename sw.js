/* Service worker da Lux Catholica: funciona sem internet depois da primeira visita. */
const VERSION='lux-298dd757';const SHELL=["/", "/assets/style.css?v=a00853ed", "/assets/app.js?v=27a42da6", "/assets/data.js?v=4b7769bd", "/assets/map.js?v=a8b6d4c2", "/assets/extra.js?v=f745ae45", "/config.js?v=ae0a499c"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
if(u.origin!==location.origin){if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){e.respondWith(caches.open(VERSION).then(c=>c.match(r).then(m=>m||fetch(r).then(x=>{c.put(r,x.clone());return x}))))}return}
if(r.mode==='navigate'){e.respondWith(fetch(r).then(x=>{const cp=x.clone();caches.open(VERSION).then(c=>c.put(r,cp));return x}).catch(()=>caches.match(r).then(m=>m||caches.match('/'))));return}
e.respondWith(caches.match(r).then(m=>m||fetch(r).then(x=>{if(x.ok){const cp=x.clone();caches.open(VERSION).then(c=>c.put(r,cp))}return x})))});
