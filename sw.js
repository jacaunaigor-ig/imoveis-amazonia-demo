// Funcionamento sem internet. Preços e fichas nunca saem do cache: sem rede, aparece a página "casca".
// Mude o nome ao trocar ícones ou a versão do MapLibre: esses arquivos não têm versão no endereço.
const CACHE = "ia-v1";
const casca = new URL(new URL(location.href).searchParams.get("casca") ?? "offline.html", location.href).href;
const ESTATICO = /\/(_next\/static|assets|maplibre|icones)\//;

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.add(casca)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  if (e.request.mode === "navigate") {
    e.respondWith(fetch(e.request).catch(() => caches.match(casca)));
  } else if (ESTATICO.test(url.pathname)) {
    e.respondWith(caches.match(e.request).then((achado) => achado ?? fetch(e.request).then((r) => {
      if (r.ok) { const copia = r.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request, copia))); }
      return r;
    })));
  }
});
