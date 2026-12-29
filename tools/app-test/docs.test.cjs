// Kiểm thử tab Tài liệu: 8 mục mở được, tìm kiếm mở đúng bài, checklist giữ dữ liệu cũ, công cụ tính, ảnh bản vẽ.
// Chạy: NODE_PATH=<thư mục có playwright> node tools/app-test/docs.test.cjs [thư mục lưu ảnh chụp]
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const docs = path.resolve(__dirname, '../../docs'), url = 'file://' + docs + '/index.html', shots = process.argv[2];
let pass = 0, fail = 0; const ok = (n, c, x) => { c ? pass++ : fail++; console.log(c ? 'ok  ' : 'LỖI', n, c ? '' : JSON.stringify(x)); };
(async () => {
  const b = await chromium.launch(), errs = [];
  const cx = await b.newContext({ viewport: { width: 380, height: 800 }, deviceScaleFactor: 1 });
  await cx.route(/^https?:/, (r) => r.abort());
  const p = await cx.newPage(); await p.addInitScript(() => document.addEventListener('DOMContentLoaded', () => document.head.insertAdjacentHTML('beforeend', '<style>#dd-nen{display:none !important}</style>'))); p.on('pageerror', (e) => errs.push(e.message));
  await p.addInitScript(() => { if (!sessionStorage.i) { sessionStorage.i = 1; localStorage.setItem('hmt-checklist', JSON.stringify({ name: 'Nhà mẫu', done: { '0-0': 1, '4-4': 1 }, notes: { '1-1': '745 V', _: 'chung' } })); } });
  await p.goto(url); await p.waitForTimeout(300);
  await p.evaluate(() => { const n = { get: async () => ({ docs: [], size: 0 }), onSnapshot: () => () => {}, where() { return n; }, orderBy() { return n; }, limit() { return n; }, doc: (id) => ({ id, set: async () => {}, get: async () => ({ exists: false }) }) }; fbDb = { collection: () => n, runTransaction: async () => {} }; session = { uid: 'u', name: 'Thử', role: 'member', email: 'a@x.com' }; enterApp(); switchTab('guide'); });
  await p.evaluate(() => loadGuideData());   // tài liệu tải sau khi app mở
  const ids = await p.evaluate(() => TOC_SECTIONS.map((s) => s.id));
  ok('đủ 8 mục', ids.length === 8, ids);
  for (const id of ids) {
    await p.evaluate((id) => toggleTocSection(id), id); await p.waitForTimeout(350);
    const r = await p.evaluate((id) => { document.querySelectorAll('#view-guide details').forEach((d) => { d.open = true; }); const w = document.documentElement.scrollWidth, n = (GUIDE_MORE[id] || []).length; return { w, n, seen: document.querySelectorAll(`[id^="more-${id}-"]`).length, bad: /undefined|\[object|NaN/.test(document.getElementById('view-guide').innerText) }; }, id);
    ok(`mục ${id}: ${r.n} bài, không tràn ngang, không chữ lỗi`, r.w <= 380 && r.n === r.seen && !r.bad, r);
    if (shots) { await p.waitForTimeout(150); await p.locator('#view-guide').screenshot({ path: `${shots}/${id}.png` }); }
    await p.evaluate((id) => toggleTocSection(id), id);
  }
  const hit = (q, want) => p.evaluate(async ([q, want]) => { document.querySelectorAll('#view-guide details').forEach((d) => { d.open = false; }); docSearch(q); const i = window.__docHits.findIndex((e) => e.title.includes(want)); openDocHit(i); await new Promise((r) => setTimeout(r, 700)); const e = window.__docHits[i], el = e && e.more && document.getElementById(e.more); return { i, open: !!el && el.open, groups: document.querySelectorAll('.gl-group[open]').length }; }, [q, want]);
  let r = await hit('điện giật', 'Có người bị điện giật'); ok('tìm "điện giật" ra bài và mở sẵn', r.i >= 0 && r.open, r);
  r = await hit('đổi router', 'Khách đổi router'); ok('tìm "đổi router" ra bài và mở sẵn', r.i >= 0 && r.open, r);
  const term = await p.evaluate(() => GUIDE_BASICS[60].term); r = await hit(term, 'Kiến thức · ' + term); ok('mở khái niệm: nhóm tự bung', r.i >= 0 && r.groups === 1, r);
  // checklist
  r = await p.evaluate(() => { toggleTocSection('checklist'); const a = [document.querySelectorAll('.ck-item input:checked').length, document.getElementById('ck-note-1-1').value, document.getElementById('ck-gnote').value, ckText()]; ckSetMode('bt'); ckToggle('bt1-0', true); a.push(document.getElementById('ck-gnote').value, ckText(), document.getElementById('ck-progress').textContent); ckReset(); ckSetMode('lap'); a.push(document.querySelectorAll('.ck-item input:checked').length, document.getElementById('ck-g-0').textContent); return a; });
  ok('checklist: dấu tích, ghi chú cũ còn nguyên', r[0] === 2 && r[1] === '745 V' && r[2] === 'chung' && /☑ Kiểm tra hàng/.test(r[3]) && /☑ Lập biên bản/.test(r[3]), r);
  ok('checklist bảo trì tách riêng, xóa không ảnh hưởng lắp mới', r[4] === '' && /^Checklist bảo trì/.test(r[5]) && /☑ Hỏi khách/.test(r[5]) && /1\/21/.test(r[6]) && r[7] === 2 && r[8] === '1/5', r.slice(4));
  // công cụ
  r = await p.evaluate(() => { toggleTocSection('tools'); const o = [document.getElementById('bt-out').textContent, document.getElementById('cv-out').textContent]; const s = (v) => { document.getElementById('cv-m').value = v; calcVoc(); return document.getElementById('cv-out').textContent; }; return o.concat(s(-745), s(0), s(702), s(795), s(749)); });
  ok('pin 16 kWh, 80→20%, tải 800 W: 11 giờ 2 phút', /11 giờ 2 phút/.test(r[0]), r[0]);
  ok('Voc chuỗi: đúng, ngược cực, hở mạch, thiếu tấm, thừa tấm', /Hợp lý/.test(r[1]) && /ngược cực/.test(r[2]) && /hở mạch/.test(r[3]) && /Thấp hơn khoảng 1/.test(r[4]) && /Cao hơn khoảng 1/.test(r[5]) && /Hợp lý/.test(r[6]), r);
  // bản vẽ
  r = await p.evaluate(async () => { openDrawing(0); await new Promise((r) => setTimeout(r, 1500)); const i = document.getElementById('drawing-img'); setDrawingZoom(99); const z = drawingZoom; closeDrawing(); return { w: Math.max(i.naturalWidth, i.naturalHeight), z, note: GUIDE_DRAWINGS.filter((d) => !d.note).length, f: GUIDE_DRAWINGS.map((d) => d.file) }; });
  ok('bản vẽ: ảnh nét 5000 px, phóng 8 lần, bản nào cũng có mô tả', r.w === 5000 && r.z === 8 && r.note === 0, { ...r, f: 0 });
  ok('đủ file PDF, ảnh nét, ảnh nhỏ', r.f.every((f) => ['.pdf', 'hd/.png', 't/.webp'].every((x) => fs.existsSync(`${docs}/banve/${x.includes('/') ? x.replace('/', '/' + f) : f + x}`))));
  // phóng to hình câu hỏi khi đang làm bài toàn màn hình
  await p.evaluate(() => { switchTab('quiz'); quizOrder = DEFAULT_QUESTIONS.filter((q) => q.id === 'hq970'); currentIndex = 0; document.getElementById('quiz-play').style.display = 'block'; renderQuestion(); }); await p.waitForTimeout(500);
  await p.click('#q-media img'); r = await p.evaluate(() => { const e = document.elementFromPoint(190, 30); return [!!e.closest('#img-zoom'), timerDuration]; }); await p.click('#img-zoom-img'); r.push(await p.evaluate(() => document.getElementById('img-zoom-img').getBoundingClientRect().width)); await p.screenshot(shots ? { path: shots + '/zoom.png' } : {}); await p.click('#img-zoom .zm-close');
  ok('bấm hình câu hỏi: khung phóng to nằm trên bài làm, câu bản vẽ có thêm giờ', r[0] && r[1] >= 60 && r[2] > 1000 && !(await p.evaluate(() => document.getElementById('img-zoom').classList.contains('show'))), r);
  const im = await p.evaluate(() => DEFAULT_QUESTIONS.filter((q) => q.mediaData && !/^data:|^https?:/.test(q.mediaData)).map((q) => q.mediaData)); ok('đủ file hình/video của câu hỏi', im.every((f) => fs.existsSync(docs + '/' + f)), im.filter((f) => !fs.existsSync(docs + '/' + f)));
  ok('không có lỗi trang', !errs.length, errs);
  await b.close(); console.log(`\n${pass} đạt, ${fail} lỗi`); process.exit(fail ? 1 : 0);
})();
