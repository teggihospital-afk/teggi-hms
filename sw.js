/* Teggi HMS service worker: shows dose alerts and opens the Medicine round when one is tapped.
   It does not cache pages, so staff always get the latest app. */
self.addEventListener("install",e=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("push",e=>{let d={};try{d=e.data?e.data.json():{}}catch(x){d={title:"Teggi HMS",body:e.data?e.data.text():""}}
 e.waitUntil(self.registration.showNotification(d.title||"Teggi HMS",{body:d.body||"",tag:d.tag||"hms",renotify:true,requireInteraction:true,icon:"icon-192.png",badge:"icon-192.png",data:{go:d.go||"round"}}))});
self.addEventListener("notificationclick",e=>{e.notification.close();const go=(e.notification.data||{}).go||"round";
 e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(L=>{for(const c of L){if("focus" in c){c.postMessage({go});return c.focus()}}return self.clients.openWindow("./?go="+go)}))});
