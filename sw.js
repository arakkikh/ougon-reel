// 電波がなくても遊べるように、ゲームのファイルを端末に保存しておく係。
// 番号(?v=)が変わるたびに新しい一式を保存し、そろってから古い方を消す。
const V = new URL(self.location).searchParams.get('v') || '0', NAME = 'ougon-' + V;
self.addEventListener('install', e => e.waitUntil((async () => {
  // 使うファイルの一覧は index.html から読み取るので、ここに書き足す必要はない
  const page = await fetch('./', { cache: 'reload' }); if (!page.ok) throw new Error('ページを読めません');
  const html = await page.clone().text();
  if (!html.includes('js/main.js?v=' + V)) throw new Error('公開の切り替わり途中');
  const files = [...html.matchAll(/(?:src|href)="([^"#:]+)"/g)].map(m => m[1]);
  const css = await (await fetch(files.find(f => f.includes('style.css')), { cache: 'reload' })).text();
  for (const m of css.matchAll(/url\(\.\.\/([^)]+)\)/g)) files.push(m[1]);
  // 仲間などの画像は data/art.js と data/motion.js に書いてある
  for (const art of files.filter(f => /data\/(art|motion)\.js/.test(f))) for (const m of (await (await fetch(art, { cache: 'reload' })).text()).matchAll(/'(images\/[^']+\.png)'/g)) files.push(m[1] + '?v=' + V);
  const c = await caches.open(NAME); await c.addAll([...new Set(files)].map(f => new Request(f, { cache: 'reload' }))); await c.put('./', page);
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('ougon-') && k !== NAME) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const q = e.request; if (q.method !== 'GET' || new URL(q.url).origin !== location.origin) return;
  if (q.mode === 'navigate') {
    // ページ本体は新しいものを優先し、4秒待ってもつながらなければ保存したものを出す
    e.respondWith((async () => {
      const saved = await caches.match('./', { cacheName: NAME });
      try { const r = await Promise.race([fetch(q), new Promise((_, no) => { if (saved) setTimeout(() => no(new Error('時間切れ')), 4000); })]); if (r.ok || !saved) return r; } catch (er) { if (!saved) throw er; }
      return saved;
    })());
  } else e.respondWith(caches.match(q).then(r => r || fetch(q)));
});
