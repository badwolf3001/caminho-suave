'use strict';

// Cache versionado: ao publicar uma versão nova do app, suba o número.
// A troca de cache nunca apaga os dados do aparelho (localStorage fica fora daqui)
// e nenhuma atualização força reload no meio da devolução.
const CACHE = 'caminho-suave-v1';
const PRE_CACHE = [
  './',
  'index.html',
  'manifest.webmanifest',
  'localizacoes.json',
  'icons/icon.svg'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(PRE_CACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(nomes => Promise.all(
        nomes.filter(nome => nome !== CACHE).map(nome => caches.delete(nome))))
      .then(() => self.clients.claim())
  );
});

// Network-first para tudo que é do próprio site (app shell, localizacoes.json
// e, quando existir, nomes-ean.tsv.gz): online, pega o mais novo e guarda;
// offline, serve a última cópia guardada.
self.addEventListener('fetch', event => {
  const pedido = event.request;
  if (pedido.method !== 'GET') return;
  const url = new URL(pedido.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(pedido)
      .then(resposta => {
        if (resposta && resposta.ok) {
          const copia = resposta.clone();
          caches.open(CACHE).then(cache => cache.put(pedido, copia));
        }
        return resposta;
      })
      .catch(() => caches.match(pedido, { ignoreSearch: true }).then(guardado => {
        if (guardado) return guardado;
        if (pedido.mode === 'navigate') return caches.match('index.html');
        throw new Error('offline e sem cópia guardada de ' + url.pathname);
      }))
  );
});
