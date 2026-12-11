// 오프라인에서도 열리도록 앱 파일을 캐시한다. 앱을 고치면 VER를 올린다.
const VER = 'gy122-v11';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VER).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VER).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  // 임원 보기 자료와 GitHub API는 캐시하지 않는다
  const u = new URL(req.url);
  if (u.pathname.endsWith('share.json') || u.hostname === 'api.github.com') return;
  // 화면(HTML)은 네트워크 우선, 실패하면 캐시
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(VER).then(x => x.put(req, c)); return r; })
      .catch(() => caches.match(req).then(r => r || caches.match('./index.html'))));
    return;
  }
  // 그 밖(아이콘, 글꼴)은 캐시 우선
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(VER).then(x => x.put(req, c)); }
    return r;
  })));
});
