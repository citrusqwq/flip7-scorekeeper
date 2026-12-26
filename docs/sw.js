'use strict';
// Only the app shell is stored. Games stay in localStorage. Never cache a sign-in
// page, a redirect or a URL containing private query parameters.
const version='flip7-shell-2';
const urlFor=file=>new URL(file,self.registration.scope).href;
const home=urlFor('./');
const files=['./','style.css','phone.css','landscape.css','app.js','scoring.js','art.js','outfit.woff2',
  'manifest.webmanifest','apple-touch-icon.png','icon-192.png','icon-512.png','maskable.png'].map(urlFor);
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const entries=await Promise.all(files.map(async url=>{
    const response=await fetch(url,{credentials:'same-origin',cache:'reload',redirect:'error'});
    const html=response.headers.get('Content-Type')?.includes('text/html');
    if(!response.ok||response.redirected||response.url!==url||
        (url===home?!html||!(await response.clone().text()).includes('id="app"'):html)){
      throw new Error('Offline files unavailable');
    }
    return [url,response];
  }));
  const cache=await caches.open(version);
  await Promise.all(entries.map(([url,response])=>cache.put(url,response)));
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys()){
    if(key.startsWith('flip7-shell-')&&key!==version)await caches.delete(key);
  }
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const request=event.request;
  const url=request.url===urlFor('index.html')?home:request.url;
  if(request.method!=='GET'||!files.includes(url))return;
  // Respect login challenges and authorization errors. Only fall back when
  // the network itself is unavailable.
  event.respondWith(fetch(request).catch(async()=>{
    const cache=await caches.open(version);
    return (await cache.match(url))||Response.error();
  }));
});
