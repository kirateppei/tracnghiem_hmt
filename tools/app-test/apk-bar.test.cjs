// Thử thanh "Tải app Android" (update.js): chỉ hiện trên trình duyệt Android, không hiện trong app,
// chỉ khi version.json có apk.ready = true, bấm ✕ thì im 14 ngày.
// Chạy: NODE_PATH=<node_modules có playwright> node tools/app-test/apk-bar.test.cjs
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const UPD = fs.readFileSync(path.join(__dirname, '../../docs/update.js'), 'utf8');
const ANDROID = 'Mozilla/5.0 (Linux; Android 14; SM-A155F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36';
const DESKTOP = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
const WEBVIEW = 'Mozilla/5.0 (Linux; Android 14; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0 Mobile Safari/537.36'.replace('Android 14; wv', 'Android 14; SM-A155F; wv');
let pass = 0, fail = 0; const ok = (n, c) => { if(c){ pass++; console.log('ok  ', n); } else { fail++; console.log('LỖI', n); } };
(async () => {
  const b = await chromium.launch();
  async function run({ ua, apk, native, storage, wait = 300 }){
    const ctx = await b.newContext({ userAgent: ua });
    const p = await ctx.newPage();
    await p.route('**/version.json*', (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify({ version: 'x', apk }) }));
    await p.route('https://app.test/', (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><body></body>' }));
    await p.goto('https://app.test/');
    await p.evaluate(({ native, storage }) => {
      window.showToast = () => {}; window.showConfirm = async () => true; window.APP_VERSION = 'x';
      if(native) window.Capacitor = { isNativePlatform: () => true };
      if(storage) for(const k in storage) localStorage.setItem(k, storage[k]);
    }, { native, storage });
    await p.addScriptTag({ content: UPD + '\ncheckForUpdate(false);' });
    await p.waitForTimeout(wait);
    return { p, ctx };
  }
  const READY = { version: '1.3.0', url: 'https://example.test/app.apk', ready: true };
  let r = await run({ ua: ANDROID, apk: READY });
  ok('Android + bản mới sẵn sàng: có thanh', await r.p.$('#apk-bar') !== null);
  ok('nút Tải app trỏ đúng file', (await r.p.getAttribute('#apk-bar a', 'href')) === READY.url);
  const box = await r.p.$eval('#apk-bar button', (e) => { const x = e.getBoundingClientRect(); return [x.width, x.height]; });
  ok('nút ✕ đủ lớn để bấm (≥40px)', box[0] >= 40 && box[1] >= 40);
  await r.p.click('#apk-bar button');
  ok('bấm ✕ thì thanh biến mất', await r.p.$('#apk-bar') === null);
  const until = Number(await r.p.evaluate(() => localStorage.getItem('apk-bar-hide-until')));
  ok('im khoảng 14 ngày', until - Date.now() > 13.9 * 864e5 && until - Date.now() < 14.1 * 864e5);
  await r.ctx.close();
  r = await run({ ua: ANDROID, apk: READY, storage: { 'apk-bar-hide-until': String(Date.now() + 864e5) } });
  ok('đang trong 14 ngày im: không hiện', await r.p.$('#apk-bar') === null); await r.ctx.close();
  r = await run({ ua: ANDROID, apk: READY, storage: { 'apk-bar-hide-until': String(Date.now() - 1000) } });
  ok('hết 14 ngày: hiện lại', await r.p.$('#apk-bar') !== null); await r.ctx.close();
  r = await run({ ua: ANDROID, apk: { version: '1.2.0', url: 'https://example.test/app.apk' } });
  ok('chưa có bản khoá mới (không ready): không hiện', await r.p.$('#apk-bar') === null); await r.ctx.close();
  r = await run({ ua: ANDROID, apk: { version: '1.3.0', url: 'http://example.test/app.apk', ready: true } });
  ok('liên kết không phải https: không hiện', await r.p.$('#apk-bar') === null); await r.ctx.close();
  r = await run({ ua: DESKTOP, apk: READY });
  ok('máy tính: không hiện', await r.p.$('#apk-bar') === null); await r.ctx.close();
  r = await run({ ua: ANDROID, apk: READY, native: true });
  ok('trong app Android (Capacitor): không hiện', await r.p.$('#apk-bar') === null); await r.ctx.close();
  r = await run({ ua: WEBVIEW, apk: READY });
  ok('WebView của app khác (Zalo, Facebook): không hiện', await r.p.$('#apk-bar') === null); await r.ctx.close();
  await b.close();
  console.log(`\n${pass} đạt, ${fail} lỗi`); process.exit(fail ? 1 : 0);
})();
