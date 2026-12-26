// サービスワーカー：アプリのファイルをスマホ内に保存し、オフラインでもそこから表示する。
// ★改良版を公開するときは、下の番号（v1）を v2、v3… と1つ上げてください。
//   番号が変わると、スマホは次にオンラインで開いたときに新しいファイルを取り込みます。
const CACHE_NAME = "guitar-tuner-en-v1";

const FILES = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
];

// インストール時：必要なファイルをまとめて保存する
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(FILES)));
  self.skipWaiting();
});

// 新しい版に切り替わったとき：この言語版の古い保存分だけを消す（日本語版など他の版の保存分は残す）
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k.startsWith("guitar-tuner-en-") && k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// ページがファイルを求めたとき：保存してあればそれを返し、なければネットから取る
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then(
      (hit) => hit || fetch(event.request)
    )
  );
});
