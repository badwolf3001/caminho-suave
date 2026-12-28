'use strict';

// Cache versionado: ao publicar uma versão nova do app, suba o número.
// A troca de cache nunca apaga os dados do aparelho (localStorage e a listinha no IndexedDB ficam fora daqui)
// e nenhuma atualização força reload no meio da devolução.
const CACHE = 'caminho-suave-v4-5';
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

// Network-first para tudo que é do próprio site (app shell, localizacoes.json,
// chave-equipe.json e nomes-ean.enc quando publicados): online, pega o mais
// novo e guarda; offline, serve a última cópia guardada. O .enc e o registro
// NÃO entram no pré-cache: podem não existir ainda, e 404 no install
// derrubaria a instalação do service worker.
self.addEventListener('fetch', event => {
  const pedido = event.request;
  if (pedido.method !== 'GET') return;
  const url = new URL(pedido.url);
  if (url.origin !== self.location.origin) return;

  // Rede lenta não deixa a tela refém: em 8 s sem resposta, vale o cache.
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 8000);
  event.respondWith(
    fetch(pedido, { signal: ctl.signal })
      .then(resposta => { clearTimeout(timer); return resposta; })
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
