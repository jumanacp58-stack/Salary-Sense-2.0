const scope=self.registration.scope
const prefix='salarysense:'+scope
const version=prefix+'-20261217e'
const assets=['index.html','style.css','script.js'].map(p=>new URL(p,scope).href)
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(version)
 await cache.addAll(assets.map(url=>new Request(url,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==version)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const req=e.request,url=new URL(req.url)
 url.search=''
 const key=url.href===scope?assets[0]:url.href
 if(req.method==='GET'&&assets.includes(key))e.respondWith((async()=>{
 const cache=await caches.open(version)
 return (await cache.match(key))||fetch(req)
 })())
})
