/* Lưu sẵn vỏ ứng dụng để mở tức thì và học được khi mất mạng. KHÔNG lưu dữ liệu từ máy chủ. Đổi số phiên bản khi cập nhật. */
var TEN = 'hocky2-11-v1.0.0';
var VO = ['./', 'index.html', 'manifest.webmanifest', 'assets/css/style.css', 'assets/js/boot.js', 'assets/js/config.js', 'assets/js/api.js', 'assets/js/app.js', 'assets/js/export.js', 'assets/images/logo.svg', 'assets/images/icon-180.png', 'assets/images/icon-192.png',
  'assets/data/chung.js', 'assets/data/toan.js', 'assets/data/van.js', 'assets/data/anh.js', 'assets/data/su.js', 'assets/data/li.js', 'assets/data/hoa.js', 'assets/data/dia.js', 'assets/data/tin.js'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(TEN).then(function (c) { return c.addAll(VO.map(function (u) { return new Request(u, { cache: 'reload' }); })); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x.indexOf('hocky2-11-') === 0 && x !== TEN; }).map(function (x) { return caches.delete(x); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (/config\.js$/.test(u.pathname)) { // cấu hình: ưu tiên mạng, chờ tối đa 2,5 giây
    e.respondWith(caches.open(TEN).then(function (c) { return c.match(e.request, { ignoreSearch: true }).then(function (cu) {
      var m = fetch(e.request, { cache: 'no-cache' }).then(function (r) { if (r.ok) c.put(e.request, r.clone()); return r; });
      if (!cu) return m; return Promise.race([m.catch(function () { return cu; }), new Promise(function (ok) { setTimeout(function () { ok(cu.clone()); }, 2500); })]);
    }); })); return;
  }
  e.respondWith(caches.open(TEN).then(function (c) { return c.match(e.request, { ignoreSearch: true }).then(function (r) { return r || fetch(e.request).catch(function () { return e.request.mode === 'navigate' ? c.match('index.html') : Response.error(); }); }); }));
});
