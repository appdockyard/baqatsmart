const V='1.3.2';
const CACHE='baqat-smart-'+V;
const ASSETS=['./','./index.html','./manifest.json','./icons/icon-192.png','./icons/icon-512.png'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(ASSETS);}).then(function(){return self.skipWaiting();}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){return k!==CACHE;}).map(function(k){return caches.delete(k);}));
  }).then(function(){return self.clients.claim();}));
});
self.addEventListener('fetch',function(e){
  const r=e.request;
  if(r.method!=='GET')return;
  if(r.mode==='navigate'){
    e.respondWith(fetch(r).then(function(res){
      const cp=res.clone();
      caches.open(CACHE).then(function(c){c.put('./index.html',cp);});
      return res;
    }).catch(function(){return caches.match('./index.html').then(function(h){return h||caches.match('./');});}));
    return;
  }
  if(new URL(r.url).origin===location.origin){
    e.respondWith(caches.match(r).then(function(hit){return hit||fetch(r);}));
  }
});
