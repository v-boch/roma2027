const V = "roma-v1-20261220";
const CORE = ["./","index.html","app.js","data.js","credits.js","manifest.json","apple-touch-icon.png","icon-192.png","icon-512.png"];
const IMGS = ["img/adriana.jpg","img/agostino.jpg","img/angeli.jpg","img/aranci.jpg","img/argentina.jpg","img/barberini.jpg","img/bocca.jpg","img/boxer.jpg","img/braschi.jpg","img/campidoglio.jpg","img/campo.jpg","img/clemente.jpg","img/colosseo.jpg","img/damascus.jpg","img/doria.jpg","img/emmaus.jpg","img/esposizioni.jpg","img/este.jpg","img/fornarina.jpg","img/forum.jpg","img/gianicolo.jpg","img/innocent.jpg","img/judith.jpg","img/loreto.jpg","img/malta.jpg","img/massimo.jpg","img/matthew.jpg","img/monti.jpg","img/moses.jpg","img/navona.jpg","img/ottavia.jpg","img/pantheon.jpg","img/peter.jpg","img/pincio.jpg","img/popolo.jpg","img/prassede.jpg","img/quirinale.jpg","img/restflight.jpg","img/sabina.jpg","img/sanluigi.jpg","img/scuderie.jpg","img/smmaggiore.jpg","img/tiberina.jpg","img/trajan.jpg","img/trastevere.jpg","img/trevi.jpg","img/vesta.jpg","img/vincoli.jpg"];
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(CORE).then(() => Promise.all(IMGS.map(u => c.add(u).catch(() => {})))))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  if (u.pathname.includes("/img/")) {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => { const cp = res.clone(); caches.open(V).then(c => c.put(e.request, cp)); return res; })));
  } else {
    e.respondWith(fetch(e.request).then(res => { const cp = res.clone(); caches.open(V).then(c => c.put(e.request, cp)); return res; }).catch(() => caches.match(e.request, {ignoreSearch:true}).then(r => r || caches.match("index.html"))));
  }
});
