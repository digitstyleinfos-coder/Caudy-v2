/* COUDI DIGITAL IMPACT — service worker : hors-ligne de base + réception des notifications push */
const V='coudi-v4',SHELL=['/','/index.html','/manifest.webmanifest','/icon-192.png','/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(SHELL.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return; // Supabase et CDN passent directement par le réseau
 e.respondWith(fetch(r).then(res=>{if(res.ok){const copy=res.clone();caches.open(V).then(c=>c.put(r,copy))}return res}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('/index.html')||caches.match('/'))))});
/* Notifications push (l'envoi côté serveur sera branché à l'étape suivante) */
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{}}catch(x){d={title:'COUDI DIGITAL IMPACT',body:e.data?e.data.text():''}}
 const show=self.registration.showNotification(d.title||'COUDI DIGITAL IMPACT',{body:d.body||'',icon:'/icon-192.png',badge:'/icon-192.png',tag:'coudi-'+Date.now(),renotify:true,vibrate:[200,100,200],data:{url:d.url||'/'}});
 const tell=clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>l.forEach(c=>c.postMessage('push'))).catch(()=>{});
 e.waitUntil(Promise.all([show,tell]))});
self.addEventListener('pushsubscriptionchange',e=>{e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>l.forEach(c=>c.postMessage('resub'))))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window'}).then(l=>{for(const c of l){if('focus' in c)return c.focus()}return clients.openWindow(e.notification.data?.url||'/')}))});
