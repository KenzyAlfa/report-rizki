/* Service worker Report Rizki: jaringan jelek halaman tampil dari
   cache, jaringan bagus network-first supaya versi baru masuk. */
var CACHE='rr-shell-v21-20261228-filter-store-coveran-admin';
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){
    return Promise.all(['./','./index.html'].map(function(u){
      return fetch(u,{cache:'no-store'}).then(function(r){return c.put(u,r)}).catch(function(){});
    }));
  }).then(function(){return self.skipWaiting()}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.map(function(k){return k===CACHE?null:caches.delete(k)}));
  }).then(function(){return self.clients.claim()}));
});
self.addEventListener('fetch',function(e){
  var req=e.request;
  if(req.method!=='GET')return;
  var url=new URL(req.url);
  if(url.origin!==self.location.origin)return;
  if(req.mode==='navigate'||/index\.html$/.test(url.pathname)||url.pathname.endsWith('/')||/sw\.js$/.test(url.pathname)){
    e.respondWith(fetch(req,{cache:'no-store'}).then(function(res){
      if(!/sw\.js$/.test(url.pathname)){
        var copy=res.clone();
        caches.open(CACHE).then(function(c){c.put('./index.html',copy)}).catch(function(){});
      }
      return res;
    }).catch(function(){
      return caches.match('./index.html').then(function(r){return r||caches.match('./')});
    }));
  }
});
