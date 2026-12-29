// Kiểm thử mục Cài đặt biến tần: nhãn ✓ sách hãng / ⚠ tuỳ model, danh sách sách đối chiếu, không tràn ngang.
// Chạy: NODE_PATH=<thư mục có playwright> node tools/app-test/inverters.test.cjs [file ảnh chụp]
const { chromium } = require('playwright'); const path = require('path');
const url = 'file://' + path.resolve(__dirname, '../../docs') + '/index.html', shot = process.argv[2];
let pass = 0, fail = 0; const ok = (n, c, x) => { c ? pass++ : fail++; console.log(c ? 'ok  ' : 'LỖI', n, c ? '' : JSON.stringify(x)); };
(async () => {
  const b = await chromium.launch(), errs = [];
  const cx = await b.newContext({ viewport: { width: 380, height: 800 } });
  await cx.route(/^https?:/, (r) => r.abort());
  const p = await cx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(url); await p.waitForTimeout(300);
  await p.evaluate(() => { const n = { get: async () => ({ docs: [], size: 0 }), onSnapshot: () => () => {}, where() { return n; }, orderBy() { return n; }, limit() { return n; }, doc: (id) => ({ id, set: async () => {}, get: async () => ({ exists: false }) }) }; fbDb = { collection: () => n, runTransaction: async () => {} }; session = { uid: 'u', name: 'Thử', role: 'member', email: 'a@x.com' }; enterApp(); switchTab('guide'); });
  await p.evaluate(() => loadGuideData());
  const d = await p.evaluate(() => {
    const st = { v2: 0, v1: 0, v0: 0, bad: [] , srcNoLink: [] };
    GUIDE_INVERTERS.forEach((b) => Object.entries(b.types).forEach(([k, t]) => { if (!t) return;
      t.steps.forEach(([x, v]) => { if (![0, 1, 2].includes(v || 0)) st.bad.push(b.id + k); st['v' + (v || 0)]++; });
      (t.src || []).forEach((s) => { if (!/^https:\/\//.test(s.u) || !s.t) st.srcNoLink.push(b.id + k); }); }));
    return st; });
  ok('nhãn chỉ có 0, 1, 2', d.bad.length === 0, d.bad);
  ok('mỗi sách đối chiếu có tên và link https', d.srcNoLink.length === 0, d.srcNoLink);
  ok('có bước đã đối chiếu sách', d.v2 > 90, d);
  const r = await p.evaluate(async () => {
    toggleTocSection('inverters'); await new Promise((r) => setTimeout(r, 400));
    document.querySelectorAll('#view-guide details').forEach((x) => { x.open = true; });
    document.querySelectorAll('#view-guide .guide-brand').forEach((x) => x.classList.add('open'));
    const v = document.getElementById('view-guide');
    const deye = document.getElementById('inv-deye');
    return { w: document.documentElement.scrollWidth, ok: v.querySelectorAll('.inv-ok').length, unv: v.querySelectorAll('.inv-unv').length,
      src: v.querySelectorAll('.inv-src a').length, blank: [...v.querySelectorAll('.inv-src a')].every((a) => a.target === '_blank' && a.rel === 'noopener'),
      og: /OG03LP1/.test(deye.innerText), rai: /không có đầu vào PV/.test(document.getElementById('inv-solis').innerText),
      bad: /undefined|\[object|NaN/.test(v.innerText), warn: /Senergy và Power Master chưa có sách/.test(v.innerText) };
  });
  ok('hiện nhãn ✓ sách hãng và ⚠ tuỳ model', r.ok > 90 && r.unv > 0, r);
  ok('hiện link sách, mở tab mới', r.src >= 14 && r.blank, r);
  ok('Deye có dòng độc lập OG03LP1; Solis RAI ghi rõ không có đầu vào PV', r.og && r.rai, r);
  ok('câu cảnh báo đầu mục đã viết lại', r.warn, r);
  ok('không tràn ngang, không chữ lỗi', r.w <= 380 && !r.bad, r);
  if (shot) { await p.evaluate(() => document.getElementById('inv-deye').scrollIntoView()); await p.screenshot({ path: shot }); }
  ok('không có lỗi trang', errs.length === 0, errs);
  console.log(`\n${pass} đạt, ${fail} lỗi`); await b.close(); process.exit(fail ? 1 : 0);
})();
