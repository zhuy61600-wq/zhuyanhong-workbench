// Service Worker v3 - 离线缓存（自动清理旧缓存）
const CACHE = 'zyh-workbench-v3';

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll([
      '/', '/index.html', '/manifest.json',
      '/css/style.css',
      '/lib/vue.global.prod.js', '/lib/chart.umd.min.js', '/lib/lucide.js',
      '/js/utils.js?v=2', '/js/store.js?v=2', '/js/app.js?v=2',
      '/js/components/DailyPlan.js?v=2',
      '/js/components/ProductInspiration.js?v=2',
      '/js/components/HotVideoReport.js?v=2',
      '/js/components/VideoReference.js?v=2',
      '/js/components/AIAssistant.js?v=2',
      '/js/components/WeeklySummary.js?v=2',
      '/js/components/ContentReview.js?v=2',
      '/js/components/MemoView.js?v=2',
      '/js/components/DataDashboard.js?v=2',
    ]))
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(k => k !== CACHE).map(k => caches.delete(k))
    ))
  );
});

self.addEventListener('fetch', e => {
  // API 请求不缓存，直接走网络
  if (e.request.url.includes('uapis.cn')) {
    return e.respondWith(fetch(e.request));
  }
  e.respondWith(
    caches.match(e.request).then(r => r || fetch(e.request).catch(() => r))
  );
});
