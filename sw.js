const CACHE='monkeyline-pro-v1';
const ASSETS=[
  '/', '/index.html','/collections.html','/product.html','/cart.html','/about.html','/contact.html',
  '/blog.html','/privacy.html','/terms.html','/shipping-returns.html',
  '/css/styles.css','/js/app.js','/js/shop.js','/data/products.json',
  '/img/hero.png','/img/col-hoodies.png','/img/col-camisetas.png','/img/col-accesorios.png'
];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k))))) });
self.addEventListener('fetch',e=>{e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))) });
