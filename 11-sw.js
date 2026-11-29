var C='salat-v1',F=['./','index.html','app.js','manifest.json','icon-192.png','icon-512.png','icon-maskable.png'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(C).then(function(c){return c.addAll(F)}));self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==C&&x!=='salat-cfg'}).map(function(x){return caches.delete(x)}))}));self.clients.claim()});
self.addEventListener('fetch',function(e){e.respondWith(caches.match(e.request).then(function(r){return r||fetch(e.request)}))});
self.addEventListener('message',function(e){if(e.data&&e.data.cfg)e.waitUntil(caches.open('salat-cfg').then(function(c){return c.put('cfg',new Response(JSON.stringify(e.data.cfg)))}))});
self.addEventListener('periodicsync',function(e){if(e.tag==='salat')e.waitUntil(check())});
function check(){return caches.open('salat-cfg').then(function(c){return c.match('cfg')}).then(function(r){return r&&r.json()}).then(function(cfg){
 if(!cfg||!cfg.on)return;var n=new Date(),now=n.getHours()*60+n.getMinutes(),k=n.toDateString();
 return caches.open('salat-cfg').then(function(c){return c.match('last').then(function(l){return l?l.json():{}}).then(function(last){
  var fire=false;cfg.times.forEach(function(t){var m=+t.slice(0,2)*60+ +t.slice(3),key=k+t;if(now>=m&&now-m<=90&&!last[key]){last[key]=1;fire=true}});
  if(!fire)return;return c.put('last',new Response(JSON.stringify(last))).then(function(){return self.registration.showNotification('صلِّ على النبي ﷺ',{body:'اللهم صلِّ وسلِّم على نبينا محمد',icon:'icon-192.png',badge:'icon-192.png',tag:'salat',lang:'ar',dir:'rtl'})})})})})}
self.addEventListener('notificationclick',function(e){e.notification.close();e.waitUntil(clients.matchAll({type:'window'}).then(function(l){if(l.length)return l[0].focus();return clients.openWindow('./')}))});
