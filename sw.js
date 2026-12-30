// Service Worker cho B1 VSTEP Portal (hỗ trợ học offline trên iPhone/iPad)
const CACHE_NAME = 'b1-vstep-cache-v13';
const CORE_ASSETS = [
  './',
  './index.html',
  './week2.js',
  './week3.js',
  './vocab627.js',
  './vstep4skills.js',
  './exams_data.js',
  './exams_ui.js',
  './cheatsheet_data.js',
  './cheatsheet_ui.js',
  './mindmap_data.js',
  './mindmap_ui.js',
  './sync.js',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
      .catch(() => {})
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Không cache API đồng bộ Supabase hay Gemini AI
  if (url.hostname.includes('supabase.co') || url.hostname.includes('googleapis.com')) {
    return;
  }

  // Network-first cho các file cùng origin để luôn nhận bản mới từ GitHub Pages khi có mạng
  if (url.origin === self.location.origin) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(req).then((cached) => cached || caches.match('./index.html')))
    );
    return;
  }

  // Cache-first cho CDN (Tailwind, Fonts)
  event.respondWith(
    caches.match(req).then((cached) => cached || fetch(req).then((res) => {
      if (res && res.status === 200) {
        const clone = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {});
      }
      return res;
    }).catch(() => cached))
  );
});
