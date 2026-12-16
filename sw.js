// 온라인이면 항상 최신 파일을, 오프라인이면 저장해 둔 파일을 씁니다.
const CACHE = 'myo-saju-v26';
// 그림 캐릭터 (www/img/pet-*.webp)
const PETS = ['img/pet-cat-abyssinian.webp', 'img/pet-cat-angora.webp', 'img/pet-cat-bengal.webp', 'img/pet-cat-black.webp', 'img/pet-cat-british.webp', 'img/pet-cat-calico.webp', 'img/pet-cat-cheese.webp', 'img/pet-cat-fold.webp', 'img/pet-cat-gray.webp', 'img/pet-cat-mackerel.webp', 'img/pet-cat-mainecoon.webp', 'img/pet-cat-munchkin.webp', 'img/pet-cat-persian.webp', 'img/pet-cat-ragdoll.webp', 'img/pet-cat-russian.webp', 'img/pet-cat-siam.webp', 'img/pet-cat-tuxedo.webp', 'img/pet-cat-white.webp', 'img/pet-dog-beagle.webp', 'img/pet-dog-bichon.webp', 'img/pet-dog-chihuahua.webp', 'img/pet-dog-corgi.webp', 'img/pet-dog-dachshund.webp', 'img/pet-dog-dmix.webp', 'img/pet-dog-golden.webp', 'img/pet-dog-jindo.webp', 'img/pet-dog-maltese.webp', 'img/pet-dog-pomeranian.webp', 'img/pet-dog-poodle.webp', 'img/pet-dog-shiba.webp', 'img/pet-dog-shihtzu.webp'];
const FILES = ['./', 'index.html', 'css/style.css', 'manifest.webmanifest', 'icons/icon-192.png', 'fonts/jua.css', 'img/hero.webp', ...PETS, ...['native', 'config', 'products', 'content', 'saju', 'reading', 'finder', 'health', 'pet', 'cat', 'goods', 'app'].map(f => `js/${f}.js`)];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); }
    return r;
  }).catch(() => caches.match(e.request).then(r => r || Response.error())));
});
