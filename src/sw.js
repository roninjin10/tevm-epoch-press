const prefix='epoch-press-'+self.registration.scope+'-'
const key=prefix+'REVISION'
const home=new URL('./',self.location).href
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const cache=await caches.open(key)
  await cache.add(new Request(home,{cache:'reload'}));await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==key)await caches.delete(k)
  await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
  if(e.request.mode==='navigate' && [home,home+'index.html'].includes(e.request.url.split('?')[0]))
    e.respondWith(caches.open(key).then(c=>c.match(home)).then(r=>r||fetch(e.request)))
})
