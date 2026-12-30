// Thử thanh "Cài app" (update.js): Chrome trên Android báo beforeinstallprompt thì hiện nút Cài app,
// không hiện trên máy tính, trong app Android cũ hay khi đã cài; trong Zalo/Facebook chỉ nhắc mở bằng Chrome;
// bấm ✕ (hoặc từ chối cài) thì im 14 ngày.
// Chạy: NODE_PATH=<node_modules có playwright> node tools/app-test/apk-bar.test.cjs
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const UPD = fs.readFileSync(path.join(__dirname, '../../docs/update.js'), 'utf8');
const ANDROID = 'Mozilla/5.0 (Linux; Android 14; SM-A155F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36';
const DESKTOP = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
const WEBVIEW = 'Mozilla/5.0 (Linux; Android 14; SM-A155F; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0 Mobile Safari/537.36 Zalo android/12';
let pass = 0, fail = 0; const ok = (n, c) => { if(c){ pass++; console.log('ok  ', n); } else { fail++; console.log('LỖI', n); } };
(async () => {
  const b = await chromium.launch();
  async function run({ ua, native, standalone, storage }){
    const ctx = await b.newContext({ userAgent: ua });
    const p = await ctx.newPage();
    await p.route('**/version.json*', (r) => r.fulfill({ contentType: 'application/json', body: '{"version":"x"}' }));
    await p.route('https://app.test/', (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><body></body>' }));
    await p.goto('https://app.test/');
    await p.evaluate(({ native, standalone, storage }) => {
      window.showToast = () => {}; window.showConfirm = async () => true; window.APP_VERSION = 'x';
      if(native) window.Capacitor = { isNativePlatform: () => true };
      if(standalone){ const mm = window.matchMedia.bind(window); window.matchMedia = (q) => /display-mode: standalone/.test(q) ? { matches: true } : mm(q); }
      if(storage) for(const k in storage) localStorage.setItem(k, storage[k]);
    }, { native, standalone, storage });
    await p.addScriptTag({ content: UPD });
    return { p, ctx };
  }
  // giả lập Chrome báo trang cài được
  const fire = (p, outcome = 'accepted') => p.evaluate((outcome) => {
    const e = new Event('beforeinstallprompt', { cancelable: true });
    window.__prompted = 0;
    e.prompt = () => { window.__prompted++; };
    e.userChoice = Promise.resolve({ outcome });
    window.dispatchEvent(e);
    window.__prevented = e.defaultPrevented;
  }, outcome);

  let r = await run({ ua: ANDROID });
  await fire(r.p);
  ok('Chrome Android báo cài được: có thanh Cài app', await r.p.$('#apk-bar') !== null);
  ok('giữ lời mời của Chrome để hiện nút riêng', await r.p.evaluate(() => window.__prevented) === true);
  const sz = await r.p.$eval('#apk-bar button[aria-label="Đóng"]', (e) => { const x = e.getBoundingClientRect(); return [x.width, x.height]; });
  ok('nút ✕ đủ lớn để bấm (≥40px)', sz[0] >= 40 && sz[1] >= 40);
  await r.p.click('#apk-bar button:not([aria-label])');
  ok('bấm Cài app thì Chrome hỏi cài', await r.p.evaluate(() => window.__prompted) === 1);
  ok('sau khi bấm Cài app thanh biến mất', await r.p.$('#apk-bar') === null);
  await r.p.evaluate(() => window.dispatchEvent(new Event('appinstalled')));
  ok('đã cài: im 14 ngày', Number(await r.p.evaluate(() => localStorage.getItem('apk-bar-hide-until'))) > Date.now() + 13 * 864e5);
  await r.ctx.close();

  r = await run({ ua: ANDROID }); await fire(r.p, 'dismissed');
  await r.p.click('#apk-bar button:not([aria-label])'); await r.p.waitForTimeout(100);
  ok('từ chối cài: im 14 ngày', Number(await r.p.evaluate(() => localStorage.getItem('apk-bar-hide-until'))) > Date.now() + 13 * 864e5);
  await r.ctx.close();

  r = await run({ ua: ANDROID }); await fire(r.p);
  await r.p.click('#apk-bar button[aria-label="Đóng"]');
  const until = Number(await r.p.evaluate(() => localStorage.getItem('apk-bar-hide-until')));
  ok('bấm ✕: thanh biến mất và im khoảng 14 ngày', await r.p.$('#apk-bar') === null && until - Date.now() > 13.9 * 864e5 && until - Date.now() < 14.1 * 864e5);
  await r.ctx.close();

  r = await run({ ua: ANDROID, storage: { 'apk-bar-hide-until': String(Date.now() + 864e5) } }); await fire(r.p);
  ok('đang trong 14 ngày im: không hiện', await r.p.$('#apk-bar') === null); await r.ctx.close();
  r = await run({ ua: ANDROID, storage: { 'apk-bar-hide-until': String(Date.now() - 1000) } }); await fire(r.p);
  ok('hết 14 ngày: hiện lại', await r.p.$('#apk-bar') !== null); await r.ctx.close();

  r = await run({ ua: ANDROID });
  await r.p.waitForTimeout(3300);
  ok('Chrome không báo cài được (đã cài, hoặc chưa đủ điều kiện): không hiện gì', await r.p.$('#apk-bar') === null); await r.ctx.close();

  r = await run({ ua: DESKTOP }); await fire(r.p);
  ok('máy tính: không hiện, để Chrome tự xử lý', await r.p.$('#apk-bar') === null && await r.p.evaluate(() => window.__prevented) === false); await r.ctx.close();
  r = await run({ ua: ANDROID, native: true }); await fire(r.p);
  ok('trong app Android cũ (Capacitor): không hiện', await r.p.$('#apk-bar') === null); await r.ctx.close();
  r = await run({ ua: ANDROID, standalone: true }); await fire(r.p);
  ok('đang mở app đã cài: không hiện', await r.p.$('#apk-bar') === null); await r.ctx.close();

  r = await run({ ua: WEBVIEW });
  await r.p.waitForTimeout(3300);
  const txt = await r.p.$eval('#apk-bar', (e) => e.innerText).catch(() => '');
  ok('mở trong Zalo: nhắc mở bằng Chrome, không có nút Cài app', /Chrome/.test(txt) && await r.p.$('#apk-bar button:not([aria-label])') === null);
  await r.ctx.close();
  await b.close();
  console.log(`\n${pass} đạt, ${fail} lỗi`); process.exit(fail ? 1 : 0);
})();
