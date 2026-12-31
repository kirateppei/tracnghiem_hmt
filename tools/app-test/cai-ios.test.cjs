// Thử thanh và khung "Cài app" trên iPhone, iPad (cai-ios.js) và phần chống treo khi đăng nhập từ biểu tượng (auth.js).
// Chạy bằng Chromium khai userAgent của iPhone: thử được lúc nào hiện, lời chỉ và nút bấm; KHÔNG thay được việc thử trên iPhone thật.
// Chạy: NODE_PATH=<node_modules có playwright> node tools/app-test/cai-ios.test.cjs [thư-mục-ảnh]
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const D = path.join(__dirname, '../../docs/'), doc = (f) => fs.readFileSync(D + f, 'utf8');
const UPD = doc('update.js'), IOS = doc('cai-ios.js'), AUTH = doc('auth.js'), SHOT = process.argv[2];
const S = (v, os = '18_7') => `Mozilla/5.0 (iPhone; CPU iPhone OS ${os} like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/${v} Mobile/15E148 Safari/604.1`;
const UA = {
  s27: S('27.1'), s26: S('26.2'), s18: S('18.5', '18_5'), s16: S('16.6', '16_6'),
  app: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148',
  zalo: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Zalo iOS/600',
  chrome: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/143.0.0.0 Mobile/15E148 Safari/604.1',
  mac: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.2 Safari/605.1.15',
  android: 'Mozilla/5.0 (Linux; Android 14; SM-A155F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36',
};
let pass = 0, fail = 0; const ok = (n, c, x) => { if(c){ pass++; console.log('ok  ', n); } else { fail++; console.log('LỖI', n, x === undefined ? '' : x); } };
const NGAY = 864e5;
(async () => {
  const b = await chromium.launch();
  async function mo({ ua, standalone, touch = 5, storage, w = 390, h = 700 }){
    const ctx = await b.newContext({ userAgent: ua, viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: true });
    const p = await ctx.newPage();
    p.loi = []; p.on('pageerror', (e) => p.loi.push(e.message));
    await p.clock.install();
    await p.route('**/version.json*', (r) => r.fulfill({ contentType: 'application/json', body: '{"version":"x"}' }));
    await p.route('https://app.test/', (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><meta name="viewport" content="width=device-width,viewport-fit=cover"><style>.modal-backdrop{position:fixed;inset:0;background:rgba(0,0,0,.55);display:none;align-items:flex-end;justify-content:center;z-index:99999}.modal-backdrop.show{display:flex}.modal{box-sizing:border-box;width:100%;max-width:480px;max-height:88vh;overflow-y:auto;position:relative}.close-x{position:absolute;border:0;background:none}*{box-sizing:border-box}</style><body></body>' }));
    await p.addInitScript(({ standalone, touch }) => {
      Object.defineProperty(navigator, 'maxTouchPoints', { get: () => touch });
      Object.defineProperty(navigator, 'standalone', { get: () => standalone, configurable: true });
    }, { standalone, touch });
    await p.goto('https://app.test/');
    await p.evaluate((storage) => { window.showToast = (t) => { window.__toast = t; }; window.showConfirm = async () => true; window.APP_VERSION = 'x'; for(const k in storage || {}) localStorage.setItem(k, storage[k]); }, storage);
    return { p, ctx };
  }
  async function thanh(o){ const r = await mo(o); await r.p.addScriptTag({ content: UPD }); await r.p.addScriptTag({ content: IOS }); await r.p.clock.runFor(3500); return r; }
  const chu = (p, s) => p.$eval(s, (e) => e.innerText).catch(() => ''); const co = async (p, s) => (await p.$(s)) !== null;
  const NUT = '#apk-bar button:not([aria-label])', X = '#apk-bar button[aria-label="Đóng"]';
  const im = (p) => p.evaluate(() => Number(localStorage.getItem('apk-bar-hide-until') || 0) - Date.now());

  for(const [ten, ua, can, khong] of [['Safari 27', UA.s27, /ba gạch bên trái/, /ba chấm/], ['Safari 26', UA.s26, /ba chấm bên phải/, /ba gạch/], ['Safari 18', UA.s18, /ở giữa thanh dưới cùng/, /ba gạch|ba chấm/], ['Safari 16', UA.s16, /ở giữa thanh dưới cùng/, /ba gạch|ba chấm/]]){
    const r = await thanh({ ua });
    ok(ten + ': có thanh Cài app', await co(r.p, NUT));
    await r.p.click(NUT);
    const t = await chu(r.p, '#cai-ios');
    ok(ten + ': đúng chỗ nút Chia sẻ của bản đó', can.test(t) && !khong.test(t), t);
    ok(ten + ': đủ 3 bước', await r.p.$$eval('#cai-ios li', (l) => l.length) === 3 && /Thêm vào Màn hình chính/.test(t) && /Mở dưới dạng ứng dụng web/.test(t));
    if(SHOT) await r.p.screenshot({ path: path.join(SHOT, ten.replace(' ', '-') + '.png') });
    ok(ten + ': không lỗi mã', r.p.loi.length === 0, r.p.loi); await r.ctx.close();
  }
  for(const w of [320, 375, 430]){
    const r = await thanh({ ua: UA.s26, w, h: 560 }); await r.p.click(NUT);
    ok(w + ' px: khung không tràn ngang, bấm được nút cuối', await r.p.$eval('#cai-ios .modal', (e) => e.scrollWidth <= e.clientWidth && [...e.querySelectorAll('li *')].every((x) => x.getBoundingClientRect().right <= innerWidth)));
    if(SHOT) await r.p.screenshot({ path: path.join(SHOT, 'rong-' + w + '.png') });
    await r.p.click('#cai-ios .ci-xong'); ok(w + ' px: bấm Đã thêm xong thì đóng', !(await co(r.p, '#cai-ios'))); await r.ctx.close();
  }
  let r = await thanh({ ua: UA.s26 });
  await r.p.click(NUT); await r.p.click('#cai-ios .close-x');
  ok('đóng khung khi chưa cài: thanh hiện lại, chưa im', await co(r.p, NUT) && await im(r.p) < 0);
  await r.p.click(X); let q = await im(r.p);
  ok('bấm ✕ trên thanh: im 14 ngày', !(await co(r.p, '#apk-bar')) && q > 13.9 * NGAY && q < 14.1 * NGAY); await r.ctx.close();
  r = await thanh({ ua: UA.s26 }); await r.p.click(NUT); await r.p.click('#cai-ios .ci-xong');
  ok('Đã thêm xong: im lâu, có lời nhắc', await im(r.p) > 300 * NGAY && /biểu tượng/.test(await r.p.evaluate(() => window.__toast))); await r.ctx.close();
  r = await thanh({ ua: UA.s26, storage: { 'apk-bar-hide-until': '99999999999999' } }); ok('đang im: không hiện', !(await co(r.p, '#apk-bar'))); await r.ctx.close();

  r = await thanh({ ua: UA.app, standalone: true }); ok('đã mở từ biểu tượng: không hiện', !(await co(r.p, '#apk-bar'))); await r.ctx.close();
  for(const [ten, ua] of [['Zalo', UA.zalo], ['Chrome iPhone', UA.chrome]]){ r = await thanh({ ua }); ok(ten + ': nhắc mở bằng Safari, không có nút', /Safari/.test(await chu(r.p, '#apk-bar')) && !(await co(r.p, NUT))); await r.ctx.close(); }
  r = await thanh({ ua: UA.mac, w: 834, h: 1100 }); await r.p.click(NUT);
  ok('iPad đời mới (khai như máy Mac): chỉ góc trên bên phải', /iPad/.test(await chu(r.p, '#ci-ten')) && /góc trên bên phải/.test(await chu(r.p, '#cai-ios')));
  if(SHOT) await r.p.screenshot({ path: path.join(SHOT, 'iPad.png') }); await r.ctx.close();
  r = await thanh({ ua: UA.mac, touch: 0 }); ok('máy Mac thật: không hiện', !(await co(r.p, '#apk-bar'))); await r.ctx.close();
  r = await thanh({ ua: UA.android }); ok('Android: cai-ios.js không làm gì', !(await co(r.p, '#apk-bar'))); await r.ctx.close();

  /* Đăng nhập khi mở từ biểu tượng */
  async function dangNhap(standalone, ua = UA.app){
    const r = await mo({ ua, standalone });
    await r.p.evaluate(() => {
      document.body.innerHTML = '<div id="login-error"></div><div id="login-notice"></div><button id="google-btn"><span id="google-btn-text"></span></button><div id="denied-box"><p id="denied-text"></p></div>';
      window.escapeHtml = window.escapeAttr = (s) => s; window.APP_CHO = [];
      window.firebase = { auth: { GoogleAuthProvider: function(){ this.setCustomParameters = () => {}; } } };
    });
    await r.p.addScriptTag({ content: 'var session = null; var loadQuestions = () => {};' });
    await r.p.addScriptTag({ content: AUTH.replace(/^(loadQuestions|setupLoginNotice|bindAccountEvents|initFirebase)\(\);\s*$/mg, '').replace(/^window\.addEventListener\('online'.*$/m, '') });
    await r.p.evaluate(() => { fbAuth = { currentUser: null, signInWithPopup: () => new Promise((ok, no) => {
      const truoc = APP_CHO[APP_CHO.length - 1]; if(truoc) truoc.no({ code: 'auth/cancelled-popup-request' });   // Firebase huỷ lần trước
      APP_CHO.push({ ok, no }); }) }; showLoginState('ready'); });
    return r;
  }
  const khoa = (p) => p.$eval('#google-btn', (e) => e.disabled), loi = (p) => chu(p, '#login-error'), bam = (p) => p.evaluate(() => { signInWithGoogle(); }), veLai = (p) => p.evaluate(() => window.dispatchEvent(new Event('focus')));
  r = await dangNhap(true); await bam(r.p);
  ok('đang chờ Google: nút khoá', await khoa(r.p));
  await veLai(r.p); await r.p.clock.runFor(7000); ok('vừa quay lại: còn chờ', await khoa(r.p));
  await r.p.clock.runFor(1500); ok('quay lại mà không có kết quả: mở lại nút, chỉ cách khác', !(await khoa(r.p)) && /bấm đăng nhập lại/.test(await loi(r.p)) && /Safari/.test(await loi(r.p)));
  await bam(r.p); await r.p.waitForTimeout(50); ok('bấm lại: lần cũ bị huỷ không mở khoá nút của lần mới', await khoa(r.p) && await loi(r.p) === '');
  await r.p.evaluate(() => { fbAuth.currentUser = {}; showLoginState('checking'); APP_CHO[1].ok(); }); await veLai(r.p); await r.p.clock.runFor(70000);
  ok('đăng nhập được: không báo lỗi', await loi(r.p) === '' && /Đang kiểm tra/.test(await chu(r.p, '#google-btn-text')));
  ok('đăng nhập: không lỗi mã', r.p.loi.length === 0, r.p.loi); await r.ctx.close();
  r = await dangNhap(true); await bam(r.p); await r.p.clock.runFor(61000); ok('máy không báo quay lại: sau 60 giây vẫn mở lại nút', !(await khoa(r.p))); await r.ctx.close();
  r = await dangNhap(undefined, UA.android); await bam(r.p); await veLai(r.p); await r.p.clock.runFor(70000);
  ok('Android: chờ như cũ, không có hẹn giờ mới', await khoa(r.p) && await loi(r.p) === '');
  await r.p.evaluate(() => APP_CHO[0].no({ code: 'auth/popup-blocked' })); await r.p.waitForTimeout(50);
  ok('Android: câu báo lỗi như cũ', /cho phép cửa sổ bật lên/.test(await loi(r.p)) && !/Safari/.test(await loi(r.p)) && !(await khoa(r.p))); await r.ctx.close();
  await b.close();
  console.log(`\n${pass} đạt, ${fail} lỗi`); process.exit(fail ? 1 : 0);
})();
