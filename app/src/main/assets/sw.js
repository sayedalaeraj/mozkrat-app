/* مذكرة التفوق — service worker
   الإصدار 1.7 — 2026-12-20

   قواعد التحديث:
   1) اسم الكاش (CACHE) بيتغير مع كل إصدار، فأول ما الـSW الجديد يتفعّل بيمسح كل الكاش القديم.
   2) skipWaiting + clients.claim: الإصدار الجديد بياخد السيطرة فورًا من غير ما يستنى إغلاق الصفحات.
   3) الصفحات (HTML) والبيانات (data.json / posts.json / version.json) دايمًا من الشبكة أولًا —
      الكاش بيتستخدم بس لو مفيش إنترنت.
   4) الأصول الثابتة (صور/خطوط/CSS/JS) هي الوحيدة اللي cache-first.
*/
const SW_VERSION = '1.7';
const CACHE = 'mozkrat-v1.7';

const SHELL = [
  './',
  'index.html',
  'styles.css',
  'app.js',
  'manifest.webmanifest',
  'icon-192.png',
  'icon-512.png',
  'maskable-512.png',
  'apple-touch-icon.png'
];

/* امتدادات الأصول الثابتة اللي تتخدم من الكاش الأول */
const STATIC_RE = /\.(css|js|mjs|png|jpe?g|webp|gif|svg|ico|woff2?|ttf|eot|mp3|mp4|webmanifest)$/i;

/* ---------- install: تجهيز الكاش الجديد ---------- */
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.allSettled(SHELL.map(u => cache.add(new Request(u, { cache: 'reload' }))));
    await self.skipWaiting();          /* منستناش قفل التطبيقات القديمة */
  })());
});

/* ---------- activate: مسح كل الكاش القديم + السيطرة على الصفحات المفتوحة ---------- */
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
    /* نبلّغ الصفحات المفتوحة إن فيه إصدار جديد ات فعّل */
    try {
      const wins = await self.clients.matchAll({ type: 'window' });
      wins.forEach(c => c.postMessage({ type: 'SW_UPDATED', version: SW_VERSION }));
    } catch (e) { }
  })());
});

/* ---------- رسائل من الصفحة ---------- */
self.addEventListener('message', event => {
  const d = event.data;
  if (d === 'SKIP_WAITING' || (d && d.type === 'SKIP_WAITING')) { self.skipWaiting(); return; }
  /* الصفحة بتسأل: إصدارك إيه؟ (عشان تعرف تعمل تحديث ولا لأ) */
  if (d && d.type === 'GET_VERSION' && event.ports && event.ports[0]) {
    event.ports[0].postMessage({ type: 'VERSION', version: SW_VERSION });
  }
});

/* ---------- استراتيجيات ---------- */
/* شبكة أولًا (بدون كاش المتصفح) — الكاش بس لو مفيش نت */
async function networkFirst(req, key) {
  const cache = await caches.open(CACHE);
  const ck = key || req;
  try {
    const res = await fetch(req, { cache: 'no-store' });
    if (res && res.ok) { try { await cache.put(ck, res.clone()); } catch (e) { } }
    return res;
  } catch (e) {
    const hit = await cache.match(ck, { ignoreSearch: true });
    return hit || Response.error();
  }
}

/* صفحة: شبكة أولًا، ولو مفيش نت نرجّع الصفحة المخزنة */
async function pageFirst(req, url) {
  const cache = await caches.open(CACHE);
  try {
    const res = await fetch(req, { cache: 'no-store' });
    if (res && res.ok) {
      try { await cache.put(new Request(url.origin + url.pathname), res.clone()); } catch (e) { }
    }
    return res;
  } catch (e) {
    const hit = (await cache.match(url.origin + url.pathname, { ignoreSearch: true })) ||
                (await cache.match('index.html')) ||
                (await cache.match('./'));
    return hit || Response.error();
  }
}

/* أصل ثابت: كاش أولًا */
async function cacheFirst(req) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(req, { ignoreSearch: false });
  if (hit) return hit;
  try {
    const res = await fetch(req);
    if (res && res.ok) { try { await cache.put(req, res.clone()); } catch (e) { } }
    return res;
  } catch (e) {
    return hit || Response.error();
  }
}

/* ---------- fetch ---------- */
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  let url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  const sameOrigin = url.origin === location.origin;

  /* 1) الصفحات (HTML): شبكة أولًا — عشان أي تعديل في التصميم/الكود يظهر فورًا */
  if (req.mode === 'navigate' || (sameOrigin && /\.html?$/i.test(url.pathname))) {
    event.respondWith(pageFirst(req, url));
    return;
  }

  /* 2) البيانات: شبكة أولًا — data.json و posts.json و version.json مش من الكاش */
  if (sameOrigin && /\/(data|posts|version)\.json$/i.test(url.pathname)) {
    event.respondWith(networkFirst(req, new Request(url.origin + url.pathname)));
    return;
  }

  /* 3) الأصول الثابتة: كاش أولًا */
  if (sameOrigin && STATIC_RE.test(url.pathname)) {
    event.respondWith(cacheFirst(req));
    return;
  }

  /* 4) باقي طلبات نفس الموقع (ملفات PDF وغيرها): شبكة أولًا مع رجوع للكاش */
  if (sameOrigin) {
    event.respondWith(networkFirst(req, new Request(url.origin + url.pathname)));
    return;
  }

  /* 5) صور خارجية (صور المقالات/التيك توك): كاش أولًا وبعدها الشبكة */
  if (req.destination === 'image') {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const hit = await cache.match(req);
      if (hit) return hit;
      try {
        const res = await fetch(req);
        if (res && (res.ok || res.type === 'opaque')) { try { await cache.put(req, res.clone()); } catch (e) { } }
        return res;
      } catch (e) {
        return hit || Response.error();
      }
    })());
    return;
  }

  /* 6) أي حاجة تانية: شبكة وبس */
});

/* ---------- الضغط على الإشعار بيفتح التطبيق ---------- */
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of all) { if ('focus' in c) return c.focus(); }
    if (self.clients.openWindow) return self.clients.openWindow('./');
  })());
});
