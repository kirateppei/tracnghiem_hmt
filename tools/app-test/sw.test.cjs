// Kiểm thử service worker: trang chính lấy mạng trước nhưng chỉ chờ tối đa ~3,5 giây; mạng chậm thì mở bản đã lưu,
// mạng trả về muộn vẫn cập nhật bộ nhớ. Máy chủ http cục bộ, không ra Internet.
// Chạy: NODE_PATH=<thư mục có playwright> node tools/app-test/sw.test.cjs
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'), http = require('http');
const docs = path.resolve(__dirname, '../../docs');
let pass = 0, fail = 0; const ok = (n, c, x) => { c ? pass++ : fail++; console.log(c ? 'ok  ' : 'LỖI', n, c ? '' : JSON.stringify(x)); };
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
let delay = 0, mark = 'v1', hits = 0;
const srv = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x'); let p = u.pathname === '/' ? '/index.html' : u.pathname;
  const f = path.join(docs, decodeURIComponent(p)); if (!f.startsWith(docs) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  const send = () => {
    let body = fs.readFileSync(f);
    if (p === '/index.html') { hits++; body = Buffer.from(body.toString().replace('<title>', `<meta name="test-mark" content="${mark}"><title>`)); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); res.end(body);
  };
  if (p === '/index.html' && delay) setTimeout(send, delay); else send();
});
(async () => {
  await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const base = `http://127.0.0.1:${srv.address().port}/`;
  const b = await chromium.launch(), cx = await b.newContext();
  await cx.route(/^https:/, (r) => r.abort());
  const p = await cx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  const markOf = () => p.evaluate(() => (document.querySelector('meta[name=test-mark]') || {}).content);
  await p.goto(base); await p.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller, null, { timeout: 15000 }).catch(() => {});
  ok('service worker đã điều khiển trang', await p.evaluate(() => !!navigator.serviceWorker.controller));
  await p.reload(); await p.waitForTimeout(500);                       // lần này đi qua SW: lưu bản v1 vào bộ nhớ
  ok('mở bình thường qua service worker', (await markOf()) === 'v1', await markOf());

  // mạng chậm 7 giây: phải mở bản đã lưu sau ~3,5 giây, không treo
  delay = 7000; mark = 'v2'; let t = Date.now();
  await p.reload({ waitUntil: 'domcontentloaded', timeout: 15000 }); const took = Date.now() - t, m = await markOf();
  ok('mạng chậm: mở bản đã lưu trong ~3,5 giây', m === 'v1' && took >= 3000 && took < 6000, { m, took });
  await p.waitForTimeout(5000);                                       // mạng trả về muộn → cập nhật bộ nhớ
  delay = 0; mark = 'v3';
  const cached = await p.evaluate(async () => { const c = await caches.open((await caches.keys()).find((k) => k.startsWith('dmt-static-'))); const r = await c.match(location.origin + location.pathname); return r ? (await r.text()).match(/test-mark" content="(\w+)/)[1] : null; });
  ok('bản trả về muộn vẫn được lưu cho lần sau', cached === 'v2', cached);

  // mạng nhanh: lấy bản mới từ mạng như cũ
  t = Date.now(); await p.reload(); ok('mạng tốt: lấy bản mới từ mạng', (await markOf()) === 'v3' && Date.now() - t < 3000, await markOf());

  // mất mạng hẳn: vẫn mở được bản đã lưu
  await cx.setOffline(true); await p.reload().catch(() => {}); ok('mất mạng: mở bản đã lưu', (await markOf()) === 'v3', await markOf()); await cx.setOffline(false);

  // chưa có bản lưu + mạng chậm: chờ mạng (không trả lỗi)
  const cx2 = await b.newContext(); await cx2.route(/^https:/, (r) => r.abort()); const p2 = await cx2.newPage();
  await p2.goto(base); await p2.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 15000 }).catch(() => {});
  await p2.evaluate(async () => { for (const k of await caches.keys()) await caches.delete(k); });
  delay = 5000; mark = 'v4'; await p2.reload({ timeout: 15000 });
  ok('chưa có bản lưu + mạng chậm: vẫn đợi mạng', (await p2.evaluate(() => (document.querySelector('meta[name=test-mark]') || {}).content)) === 'v4');
  ok('không lỗi trang', !errs.length, errs);
  console.log(`\n${pass} đạt, ${fail} lỗi`); await b.close(); srv.close(); process.exit(fail ? 1 : 0);
})();
