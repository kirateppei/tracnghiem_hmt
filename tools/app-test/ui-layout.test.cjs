// Kiểm thử bố cục trên điện thoại (320x640, 360x740, 390x844): chữ nút đủ tương phản trong thẻ làm bài,
// bong bóng linh vật không đè đồng hồ/điểm, nút nổi không che công tắc, vùng bấm ≥40px, tên xếp hạng không bị cắt cụt.
// Firestore giả lập. Chạy: NODE_PATH=<thư mục có playwright> node tools/app-test/ui-layout.test.cjs [thư mục ảnh] [thư mục docs]
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const shots = process.argv[2], docs = path.resolve(process.argv[3] || path.resolve(__dirname, '../../docs')), url = 'file://' + docs + '/index.html';
if (shots) fs.mkdirSync(shots, { recursive: true });
let pass = 0, fail = 0; const ok = (n, c, x) => { c ? pass++ : fail++; console.log(c ? 'ok  ' : 'LỖI', n, c ? '' : JSON.stringify(x)); };
const SIZES = [[320, 640], [360, 740], [390, 844]];
const NAMES = ['Nguyễn Thị Phương Thảo', 'Trần Văn Minh Khôi', 'Lê Hoàng Bảo Ngọc', 'Phạm Quốc Trung Hiếu'];
(async () => {
  const b = await chromium.launch(), errs = [];
  async function page(w, h, opt = {}) {
    const cx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await cx.route(/^https?:/, (r) => r.abort());
    const p = await cx.newPage(); await p.addInitScript(() => document.addEventListener('DOMContentLoaded', () => document.head.insertAdjacentHTML('beforeend', '<style>#dd-nen{display:none !important}</style>'))); p.on('pageerror', (e) => errs.push(`${w}: ${e.message}`));
    p.on('dialog', (d) => d.accept());
    await p.goto(url); await p.waitForTimeout(250);
    if (opt.login) return p;
    await p.evaluate(({ names, admin }) => {
      const now = Date.now(), rows = [];
      names.forEach((n, i) => { for (let k = 0; k < 4; k++) rows.push({ id: 'r' + i + k, uid: 'x' + i, name: n, score: 15 - i, total: 20, pct: (15 - i) * 5, level: 'Hỗn hợp', ts: now - (i * 4 + k) * 6e4 }); });
      const ts = { fromMillis: (x) => x, fromDate: (d) => +d };
      window.firebase = { firestore: { FieldValue: { serverTimestamp: () => 'TS', increment: (x) => x }, Timestamp: ts } };
      const snap = { docs: rows.map((r) => ({ id: r.id, data: () => r })), size: rows.length };
      const q = { get: async () => snap, onSnapshot: (f) => { setTimeout(() => f(snap), 0); return () => {}; }, where() { return q; }, orderBy() { return q; }, limit() { return q; },
        doc: (id) => ({ id, set: async () => {}, get: async () => ({ exists: false }), onSnapshot: () => () => {}, update: async () => {}, delete: async () => {} }) };
      fbDb = { collection: () => q, runTransaction: async (fn) => fn({ get: async () => ({ exists: false }), set() {} }), batch: () => ({ set() {}, commit: async () => {} }) };
      session = { uid: 'u1', name: 'Nguyễn Thị Phương Thảo', role: admin ? 'admin' : 'member', email: 'a@x.com' }; enterApp();
    }, { names: NAMES, admin: !!opt.admin });
    await p.waitForTimeout(300);
    return p;
  }
  const shot = async (p, name) => { if (shots) await p.screenshot({ path: `${shots}/${name}.png` }); };
  const rect = (p, sel) => p.evaluate((sel) => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height, r: r.right, b: r.bottom, vis: getComputedStyle(e).visibility !== 'hidden' && getComputedStyle(e).display !== 'none' && r.width > 0 }; }, sel);
  const hit = (a, c) => a && c && a.vis && c.vis && a.x < c.r && c.x < a.r && a.y < c.b && c.y < a.b;
  // độ tương phản chữ/nền theo WCAG (nền: màu nền đầu tiên không trong suốt của phần tử cha)
  const contrast = (p, sel) => p.evaluate((sel) => {
    const e = document.querySelector(sel); if (!e || !e.offsetWidth) return null;
    const rgb = (s) => (s.match(/[\d.]+/g) || []).map(Number);
    const lum = ([r, g, b]) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
    let bg = null; for (let n = e; n; n = n.parentElement) { const c = rgb(getComputedStyle(n).backgroundColor); if (c.length === 3 || (c.length === 4 && c[3] > 0.5)) { bg = c.slice(0, 3); break; } }
    const fgA = rgb(getComputedStyle(e).color), a = fgA.length === 4 ? fgA[3] : 1, base = bg || [255, 255, 255];
    const fg = fgA.slice(0, 3).map((v, i) => v * a + base[i] * (1 - a));
    const L1 = lum(fg), L2 = lum(base); return Math.round((Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05) * 10) / 10;
  }, sel);
  const size = (p, sel) => p.evaluate((sel) => [...document.querySelectorAll(sel)].filter((e) => e.offsetWidth).map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; }), sel);
  const small = (arr) => arr.filter(([w, h]) => w < 40 || h < 40);

  for (const [w, h] of SIZES) {
    const tag = `${w}x${h}`;
    // Màn đăng nhập
    let p = await page(w, h, { login: true }); await shot(p, `${tag}-0-login`); await p.close();

    p = await page(w, h);
    // 1) Màn chọn đề: nút nổi 🎨🎼🎵 không che công tắc ẩn danh / nút Bắt đầu
    await p.evaluate(() => { document.querySelector('#mascot') && document.querySelector('#mascot').classList.remove('ms-say'); });
    await shot(p, `${tag}-1-setup`);
    const floats = ['#fab-more', '#theme-picker-btn', '#music-picker-btn', '#music-toggle'];
    const targets = ['#setup-anon + .switch', '#quiz-setup > button.primary:not(#resume-btn)'];
    let over = [];
    for (const t of targets) {
      // cuộn từng mục vào giữa màn hình rồi kiểm tra đè
      await p.evaluate((t) => document.querySelector(t).scrollIntoView({ block: 'center' }), t); await p.waitForTimeout(80);
      const r = await rect(p, t); for (const f of floats) if (hit(await rect(p, f), r)) over.push([f, t]);
      await p.evaluate((t) => document.querySelector(t).scrollIntoView({ block: 'end' }), t); await p.waitForTimeout(80);
      const r2 = await rect(p, t); for (const f of floats) if (hit(await rect(p, f), r2)) over.push([f, t, 'end']);
    }
    await shot(p, `${tag}-1b-setup-bottom`);
    ok(`${tag}: nút nổi không che công tắc ẩn danh / nút Bắt đầu`, !over.length, over);
    // menu 🎛 mở ra đủ 3 nút, chạm ra ngoài thì thu lại
    const vis = () => p.evaluate(() => ['theme-picker-btn', 'music-picker-btn', 'music-toggle'].map((id) => !!document.getElementById(id).offsetWidth));
    const v0 = await vis(); if (await p.$('#fab-more')) await p.tap('#fab-more'); await p.waitForTimeout(250); const v1 = await vis();
    if (w === 360) await shot(p, `${tag}-1c-fab-open`);
    await p.tap('#quiz-setup .hero-title'); await p.waitForTimeout(250); const v2 = await vis();
    ok(`${tag}: nút 🎛 mở/thu menu nhạc và giao diện`, v0.every((x) => !x) && v1.every((x) => x) && v2.every((x) => !x), { v0, v1, v2 });
    const hello = await p.evaluate(() => { const e = document.querySelector('#session-info > span:last-child') || document.getElementById('session-info'); return e.scrollWidth <= e.clientWidth + 1 && e.scrollHeight <= e.clientHeight + 1; });
    ok(`${tag}: lời chào không bị cắt`, hello, null);

    // 2) Làm bài (toàn màn hình)
    await p.evaluate(() => startQuiz()); await p.waitForTimeout(450);
    const t0 = await rect(p, '#q-timer'), bub = await rect(p, '#mascot.ms-say .ms-bubble');
    ok(`${tag}: bong bóng linh vật không đè đồng hồ`, !hit(bub, t0), { t0, bub });
    await shot(p, `${tag}-2-quiz`);
    await p.evaluate(() => { const q = quizOrder[currentIndex]; selectAnswer((q.correct + 1) % 4); });
    await p.waitForTimeout(300);
    const pts = await rect(p, '#q-score-live'), bub2 = await rect(p, '#mascot.ms-say .ms-bubble');
    ok(`${tag}: bong bóng không đè điểm/đồng hồ khi vừa trả lời`, !hit(bub2, pts) && !hit(bub2, await rect(p, '#q-timer')), { pts, bub2 });
    await p.evaluate(() => { document.getElementById('report-btn').style.display = 'inline-block'; const d = document.getElementById('q-doc-btn'); d.style.display = 'block'; document.getElementById('q-explain-box').classList.add('show'); });
    await p.evaluate(() => document.querySelector('.quiz-footer').scrollIntoView({ block: 'end' }));
    await shot(p, `${tag}-3-quiz-answered`);
    const cs = {}; for (const s of ['.quiz-footer .ghost', '#report-btn', '#q-doc-btn']) cs[s] = await contrast(p, s);
    ok(`${tag}: chữ nút phụ trong thẻ làm bài đủ tương phản (≥4.5)`, Object.values(cs).every((c) => c >= 4.5), cs);
    let sm = small(await size(p, '#quiz-play .quiz-footer .ghost, #q-star, #qz-exit'));
    ok(`${tag}: nút trong thẻ làm bài ≥40px`, !sm.length, sm);
    // học: nút Xem đáp án
    await p.evaluate(() => { document.getElementById('learn-reveal-btn').style.display = 'inline-block'; });
    ok(`${tag}: nút Xem đáp án đủ tương phản`, (await contrast(p, '#learn-reveal-btn')) >= 4.5, await contrast(p, '#learn-reveal-btn'));

    // 3) Kết quả
    await p.evaluate(() => { finishEarly(); }); await p.waitForTimeout(700);
    const ring = await rect(p, '.score-ring'), bub3 = await rect(p, '#mascot.ms-say .ms-bubble');
    ok(`${tag}: bong bóng không đè điểm ở màn kết quả`, !hit(bub3, ring), { ring, bub3 });
    await shot(p, `${tag}-4-result`);
    sm = small(await size(p, '#review-list .rp-link'));
    ok(`${tag}: nút ⚑ ở phần xem lại ≥40px`, !sm.length, sm);
    await p.evaluate(() => document.getElementById('review-list').scrollIntoView({ block: 'start' }));
    await shot(p, `${tag}-4b-review`);
    await p.evaluate(() => backToSetup()); await p.waitForTimeout(200);

    // 4) Xếp hạng
    await p.evaluate(() => switchTab('leaderboard')); await p.waitForTimeout(500);
    await shot(p, `${tag}-5-leaderboard`);
    await p.evaluate(() => document.getElementById('lb-list').scrollIntoView({ block: 'start' })); await shot(p, `${tag}-5b-leaderboard-list`);
    const lb = await p.evaluate(() => [...document.querySelectorAll('#lb-list .lb-name')].map((e) => ({ t: e.textContent, cut: e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1, w: Math.round(e.clientWidth) })));
    ok(`${tag}: tên trên bảng xếp hạng hiện đủ (tối đa 2 dòng)`, lb.length === 4 && lb.every((x) => !x.cut), lb);
    sm = small(await size(p, 'header .session-row button, .lb-range-tabs button, .lb-nav button'));
    ok(`${tag}: nút Đăng xuất, tab kỳ, ‹ › ≥40px`, !sm.length, sm);
    await p.evaluate(() => { const e = document.getElementById('lbm-exam'); if (e) e.click(); }); await p.waitForTimeout(300);
    sm = small(await size(p, '#exam-board .eb-tabs button, .lb-mode button'));
    ok(`${tag}: tab bảng điểm Thi ≥40px`, !sm.length, sm);
    await shot(p, `${tag}-6-exam-board`);

    // 5) Chơi
    await p.evaluate(() => switchTab('games')); await p.waitForTimeout(900);
    await shot(p, `${tag}-7-games`);
    sm = small(await size(p, '#view-games button'));
    ok(`${tag}: nút trong tab Chơi ≥40px`, !sm.length, sm.slice(0, 6));
    await p.close();

    // 6) Quản lý câu hỏi (quản trị viên)
    p = await page(w, h, { admin: true });
    await p.evaluate(() => switchTab('manage')); await p.waitForTimeout(400);
    await shot(p, `${tag}-8-manage`);
    sm = small(await size(p, '#view-manage .icon-btn'));
    ok(`${tag}: nút ✎/🗑 trong Quản lý ≥40px`, !sm.length, sm.slice(0, 4));
    const gap = await p.evaluate(() => { const a = document.querySelector('#view-manage .icon-btn'), c = a && a.nextElementSibling; if (!a || !c) return 99; return Math.round(c.getBoundingClientRect().left - a.getBoundingClientRect().right); });
    ok(`${tag}: nút ✎ và 🗑 cách nhau ≥6px`, gap >= 6, gap);
    const hscroll = await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
    ok(`${tag}: không tràn ngang`, hscroll, null);
    // từng tab và hai cửa sổ điểm danh, cỡ chữ thường và 130%: trang không rộng hơn màn hình
    await p.evaluate(() => document.querySelectorAll('style').forEach((x) => { if (x.textContent.startsWith('#dd-nen{display:none')) x.remove(); }));   // cho cửa sổ điểm danh hiện lại để đo
    for (const chu of ['', '130%']) {
      const rong = [];
      for (const t of ['quiz', 'learn', 'leaderboard', 'guide', 'games', 'accounts', 'manage', 'add', 'prices', 'mo', 'ketQua']) {
        await p.evaluate(({ t, chu }) => { document.documentElement.style.fontSize = chu; DiemDanh.dong(); if (t === 'mo' || t === 'ketQua') DiemDanh[t](); else switchTab(t); }, { t, chu });
        await p.waitForTimeout(400);
        const r = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]); if (r[0] > r[1] + 1) rong.push([t, ...r]);
      }
      ok(`${tag}: mọi tab và cửa sổ điểm danh vừa bề ngang${chu ? ', chữ to 130%' : ''}`, !rong.length, rong);
    }
    await p.close();
  }
  ok('không lỗi trang', !errs.length, errs);
  console.log(`\n${pass} đạt, ${fail} lỗi`); await b.close(); process.exit(fail ? 1 : 0);
})();
