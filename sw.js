/* 離線功能。遊戲頁面：有網路時一律拿最新版，斷網或超過 3 秒沒回應才用存起來的版本，
   所以更新 index.html 不必改這個檔案。圖示、字型等其他檔案：先用存起來的，
   換圖、換字型或增減下面的清單時，把 VERSION 加一。 */
const VERSION = 1;
const CACHE = 'riverchess-v' + VERSION;
const FILES = [
  './',
  'manifest.webmanifest',
  'favicon.ico?v=1',
  'icons/icon-32.png?v=1',
  'icons/icon-192.png?v=1',
  'apple-touch-icon.png?v=1',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'fonts/kai.woff2?v=1',
];
const WAIT = 3000;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'}))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(names => Promise.all(names.filter(n => n.startsWith('riverchess-') && n !== CACHE).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (e.request.mode === 'navigate') return page(e, url);
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request)).then(hit => hit || fetch(e.request)));
});

function page(e, url) {
  const home = new URL('./', location).pathname;
  const fresh = fetch(e.request).then(async r => {
    // 只存首頁本身；轉址或錯誤頁（例如公共 Wi-Fi 的登入頁）不能蓋掉存好的遊戲
    if (url.pathname === home && r.ok && r.type === 'basic' && !r.redirected) {
      const copy = r.clone();
      await caches.open(CACHE).then(c => c.put('./', copy)).catch(() => {});
    }
    return r;
  });
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith((async () => {
    const saved = await caches.open(CACHE).then(c => c.match('./')).catch(() => null);
    if (!saved) return fresh;
    const late = new Promise(done => setTimeout(done, WAIT, saved));
    return Promise.race([fresh.catch(() => saved), late]);
  })());
}
