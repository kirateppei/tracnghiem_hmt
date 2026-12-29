// Kiểm thử Báo giá nhanh: đọc số kiểu Việt Nam, tính gói/hoàn vốn, chặn chèn mã, bảng giá quản trị, ảnh và PDF, chia sẻ, mất mạng.
// Chạy: NODE_PATH=<thư mục có playwright> node tools/app-test/baogia.test.cjs [thư mục lưu ảnh và báo giá mẫu]
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'), http = require('http');
const docs = path.resolve(__dirname, '../../docs'), shots = process.argv[2]; if (shots) fs.mkdirSync(shots, { recursive: true });
let pass = 0, fail = 0; const ok = (n, c, x) => { c ? pass++ : fail++; console.log(c ? 'ok  ' : 'LỖI', n, c ? '' : JSON.stringify(x)); };
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json', '.svg': 'image/svg+xml' };
// canvas không xuất được ảnh từ file:// nên cần máy chủ nhỏ trên máy
const srv = http.createServer((q, r) => { const f = path.join(docs, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!f.startsWith(docs) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
const near = (a, b, e = 1e-6) => Math.abs(a - b) <= e;
(async () => {
  await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const base = `http://127.0.0.1:${srv.address().port}/`;
  const b = await chromium.launch(), errs = [];
  async function open(opt = {}) {
    const cx = await b.newContext({ viewport: { width: opt.w || 360, height: opt.h || 760 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block', acceptDownloads: true, timezoneId: 'Asia/Ho_Chi_Minh', locale: 'vi-VN', userAgent: opt.ua || 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/130 Mobile' });
    await cx.route((u) => u.hostname !== '127.0.0.1', (r) => r.abort());
    const p = await cx.newPage(); p.setDefaultTimeout(20000); p.on('pageerror', (e) => errs.push(e.message));
    await p.clock.install({ time: new Date(opt.now || '2026-12-30T08:00:00+07:00') });
    await p.addInitScript(() => document.addEventListener('DOMContentLoaded', () => document.head.insertAdjacentHTML('beforeend', '<style>#dd-nen{display:none !important}</style>')));   // cửa sổ điểm danh đầu ngày có bộ thử riêng
    if (opt.init) await p.addInitScript(opt.init, opt.arg);
    await p.goto(base); await p.waitForTimeout(200);
    await p.evaluate(({ admin, edits, cached, name, stranger }) => {
      window.__db = { question_edits: edits || {}, writes: [], subs: {} };
      const snapOf = (n, fc) => { const d = window.__db[n] || {}; return { metadata: { fromCache: !!fc }, size: Object.keys(d).length, docs: Object.keys(d).map((id) => ({ id, data: () => d[id] })) }; };
      window.__push = (n, fc) => (window.__db.subs[n] || (() => {}))(snapOf(n, fc));
      const col = (n) => { const q = { get: async () => snapOf(n), onSnapshot: (f) => { window.__db.subs[n] = f; setTimeout(() => f(snapOf(n, cached)), 0); return () => {}; }, where() { return q; }, orderBy() { return q; }, limit() { return q; },
        doc: (id) => ({ id, set: async (v) => { if (window.__deny) throw Object.assign(new Error('x'), { code: 'permission-denied' }); if (window.__hang) return new Promise(() => {}); window.__db.writes.push([n, id, v]); (window.__db[n] = window.__db[n] || {})[id] = JSON.parse(JSON.stringify(v)); window.__push(n); }, delete: async () => { delete (window.__db[n] || {})[id]; }, get: async () => ({ exists: false }), onSnapshot: () => () => {} }) }; return q; };
      window.firebase = { firestore: { FieldValue: { serverTimestamp: () => 'TS', increment: (x) => x }, Timestamp: { fromMillis: (x) => x, fromDate: (d) => +d } } };
      fbDb = { collection: col, runTransaction: async () => {}, batch: () => ({ set() {}, commit: async () => {} }) };
      session = { uid: 'u1', name: name || 'Lê Thị Mẫu', role: admin ? 'admin' : 'member', listed: !stranger, email: 'a@x.com' }; startSyncListeners(); enterApp(); switchTab('guide');
    }, { admin: opt.admin, edits: opt.edits, cached: opt.cached, name: opt.name, stranger: opt.stranger });
    await p.waitForTimeout(150); return p;
  }
  const go = async (p) => { await p.evaluate(() => { if (!document.getElementById('bg-section').classList.contains('open')) document.getElementById('bg-head').click(); }); };
  const type = (p, k, v) => p.fill(`#bg-body [data-k="${k}"]`, v);
  const live = (p) => p.locator('#bg-live').innerText();

  // ---- 1. Đọc số ----
  let p = await open();
  const money = await p.evaluate(() => [['3,5', 3.5], ['3.5', 3.5], ['3500000', 3.5], ['3.500.000', 3.5], ['3.500.000 đ', 3.5], ['3,500,000', 3.5], ['3.500', 3.5], ['1500', 1.5], ['3tr5', 3.5], ['1tr250', 1.25], ['1 triệu 5', 1.5], ['3,5 triệu', 3.5], ['850k', 0.85], ['850 nghìn', 0.85], ['850.000đ', 0.85], ['50', 50],
    ['', NaN], ['abc', NaN], ['-3', NaN], ['0', NaN], ['51', NaN], ['99999999999', NaN], ['3,5,5', NaN], ['1e6', NaN], ['<b>3</b>', NaN], ['Infinity', NaN]].map(([s, w]) => [s, w, BaoGia.vnMoney(s, 0.1, 50)]).filter(([, w, g]) => !(Number.isNaN(w) ? Number.isNaN(g) : Math.abs(w - g) < 1e-9)));
  ok('tiền điện: 26 kiểu gõ đọc đúng hoặc bị từ chối', !money.length, money);
  const price = await p.evaluate(() => [['87', 87], ['87.000.000', 87], ['87 triệu', 87], ['87000', 87], ['125.000', 125], ['1.250', 1250], ['172,5', 172.5], ['5', NaN], ['6000', NaN]].map(([s, w]) => [s, w, BaoGia.vnMoney(s, 10, 5000)]).filter(([, w, g]) => !(Number.isNaN(w) ? Number.isNaN(g) : w === g)));
  ok('giá hệ: đọc đúng', !price.length, price);
  const nums = await p.evaluate(() => [BaoGia.vnNumber('4,375', 0.5, 200), BaoGia.vnNumber('4.375', 0.5, 200), BaoGia.vnNumber('1.350', 800, 1800), BaoGia.vnNumber('1350', 800, 1800), BaoGia.vnNumber('90', 10, 100)]);
  ok('kWp, sản lượng: dấu phẩy và dấu chấm', JSON.stringify(nums) === '[4.375,4.375,1350,1350,90]', nums);

  // ---- 2. Tính ----
  const st = (o) => Object.assign({ name: '', phone: '', addr: '', bill: '3,5', pack: 'auto', cKwp: '', cBat: '', cPrice: '', cInc: '', cDay: '', valid: '', note: '', yld: '1350', vat: '8', use: '90' }, o);
  const calc = (o) => p.evaluate((s) => BaoGia.compute(s), st(o));
  // gói theo mức tiền điện trên các tờ gói 565 W; giáp ranh lấy gói nhỏ hơn
  const sug = []; for (const [t, g] of [['1', '01'], ['1,2', '01'], ['1,5', '01'], ['1,6', '02'], ['2', '02'], ['2,5', '03'], ['2,8', '04'], ['3', '04'], ['3,2', '05'], ['3,5', '05'], ['3,6', '06'], ['4,5', '07'], ['5', '07'], ['5,5', '08'], ['7', '09']]) { const r = await calc({ bill: t }); sug.push([t, g, r.sys && r.sys.id, r.note]); }
  ok('gợi ý gói đúng mức tiền điện trên tờ gói', sug.every((x) => x[1] === x[2] && !x[3]), sug);
  const g4 = await p.evaluate((s) => { const c = JSON.parse(JSON.stringify(BaoGia._state().cfg)); c.packs = c.packs.filter((g) => g.id !== '04'); BaoGia.onServerConfig(c); const x = BaoGia.compute(s); BaoGia.onServerConfig(null); return x; }, st({ bill: '2,8' })), lo = await calc({ bill: '0,9' }), hi = await calc({ bill: '7,5' }), off = await calc({ bill: '6,5', pack: '02' });
  ok('bảng thiếu một mức: tạm gói kế trên và nhắc', g4.sys.id === '05' && /chưa có gói 04 cho mức trên 2,5 đến dưới 3 triệu/.test(g4.note), g4);
  ok('dưới 1 triệu, trên 7 triệu: không gợi ý, nhắc khảo sát', /khảo sát/.test(lo.err.pack) && /khảo sát/.test(hi.err.pack), [lo, hi]);
  ok('tự chọn gói lệch mức: có nhắc', off.sys.id === '02' && /nên dùng gói 09/.test(off.note), off);
  // bảng gốc khớp từng tờ gói: giá, số tấm × 565 = kWp in trên tờ, pin, biến tần
  const FL = [['01', 74, 3.955, 16, 7, 1, 1.5, '6K ECO II'], ['02', 78, 5.085, 16, 9, 1.5, 2, '6K ECO II'], ['03', 91, 6.215, 21.5, 11, 2, 2.5, '6K ECO II'], ['04', 95, 7.345, 21.5, 13, 2.5, 3, '6K ECO II'], ['05', 99, 8.475, 21.5, 15, 3, 3.5, '6K ECO II'], ['06', 119, 9.605, 21.5, 17, 3.5, 4, '12K PRO G2'], ['07', 152, 10.735, 37, 19, 4, 5, '12K PRO G2'], ['08', 159, 12.43, 37, 22, 5, 6, '12K PRO G2'], ['09', 168, 14.69, 37, 26, 6, 7, '12K PRO G2']];
  const PAY0 = [4.2, 3.2, 3.1, 2.6, 2.2, 2.4, 2.5, 2.2, 2];
  const tb = await p.evaluate(() => HMT_PACKS); ok('bảng giá khớp 9 gói', tb.length === 9 && FL.every((f, i) => { const g = tb[i]; return g[0] === f[0] && g[1] === f[1] && near(g[2], f[2]) && near(f[4] * 565 / 1000, f[2]) && g[3] === f[3] && g[4] === f[4] && g[5] === 565 && g[6] === f[5] && g[7] === f[6] && g[8].includes(f[7]) && g[9] === PAY0[i]; }), tb);
  // số trong câu hỏi trắc nghiệm phải khớp bảng giá gốc
  const qz = await p.evaluate(() => { const bad = []; let n = 0; const num = (x) => +x.replace(',', '.'); for (const q of DEFAULT_QUESTIONS) { const t = [q.question, ...q.options, q.explanation].join(' | '); for (const m of t.matchAll(/[Gg]ói (0\d)[^|]{0,14}?([\d,]+) kWp/g)) { n++; const g = HMT_PACKS.find((x) => x[0] === m[1]); if (!g || g[2] !== num(m[2])) bad.push([q.id, m[0]]); } for (const m of t.matchAll(/([\d,]+) kWp(?: tấm pin)?, (?:pin )?([\d,]+) kWh(?: pin lưu trữ)?, (\d+) triệu/g)) { n++; if (!HMT_PACKS.some((x) => x[2] === num(m[1]) && x[3] === num(m[2]) && x[1] === num(m[3]))) bad.push([q.id, m[0]]); } if (/625 ?W/.test(t) && q.id !== 'hq699') bad.push([q.id, '625 W']); } return { n, bad }; });
  ok('câu hỏi về gói khớp bảng giá (' + qz.n + ' chỗ)', qz.n >= 20 && !qz.bad.length, qz);
  // hoàn vốn in ra: đúng số trên tờ gói, chỉ khi tiền điện nằm trong mức của gói
  const PAY = [['1,2', 4.2], ['1,8', 3.2], ['2,3', 3.1], ['2,8', 2.6], ['3,2', 2.2], ['3,8', 2.4], ['4,5', 2.5], ['5,5', 2.2], ['6,5', 2]], got = []; for (const [t, y] of PAY) { const x = await calc({ bill: t }); got.push([t, y, x.pay, x.save, x.years]); }
  ok('hoàn vốn theo đúng 9 gói, không kèm số app tự tính', got.every((x) => x[1] === x[2] && x[3] === undefined && x[4] === undefined), got);
  ok('tiền điện ngoài mức của gói: bỏ hoàn vốn và nói cho nhân viên', off.pay === 0 && g4.pay === 0 && /không in số hoàn vốn/.test(off.note) && /không in số hoàn vốn/.test(g4.note), [off, g4]);
  let r; ok('nhân viên không tự nhập giá khi quản trị chưa cho', !!(await calc({ pack: 'custom', cKwp: '5', cPrice: '80', cBat: '10' })).err.pack);

  // ---- 3. Màn nhập ----
  ok('Phiếu lắp đặt đứng đầu tab Công cụ, Báo giá nhanh ngay sau', await p.evaluate(() => { const y = (id) => document.getElementById(id).getBoundingClientRect(); return y('pl-muc').height > 0 && y('pl-muc').top < y('bg-section').top && y('bg-section').top < y('toc-list').top; }));
  ok('Báo giá nhanh mang số 2, mục sau từ số 3', (await p.evaluate(async () => { await loadGuideData(); return [document.querySelector('#bg-section .toc-num').textContent, ...[...document.querySelectorAll('#toc-list .toc-num')].slice(0, 2).map((e) => e.textContent)].join(); })) === '2,3,4');
  await go(p); ok('ô chọn không có "tự nhập giá" với nhân viên', !(await p.locator('#bg-pack option[value=custom]').count()));
  await p.click('#bg-head'); ok('bấm lại thì thu gọn', !(await p.locator('#bg-body').isVisible())); await p.click('#bg-head');
  await type(p, 'bill', '3.500.000'); ok('gõ tiền điện ra gợi ý ngay', /Gợi ý: Gói 05[\s\S]*99\.000\.000 đ \(chưa gồm VAT\)[\s\S]*Hoàn vốn ước tính 2,2 năm, theo tờ gói/.test(await live(p)), await live(p));
  if (shots) { await type(p, 'name', 'Khách Mẫu'); await p.locator('#bg-section').scrollIntoViewIfNeeded(); await p.evaluate(() => document.getElementById('bg-section').scrollIntoView()); await p.waitForTimeout(100); await p.screenshot({ path: shots + '/1-lap-bao-gia.png' }); }
  await type(p, 'bill', '2,8'); ok('2,8 triệu ra gói 04', /Gói 04[\s\S]*95\.000\.000 đ[\s\S]*2,6 năm/.test(await live(p))); await type(p, 'bill', '8'); ok('trên 7 triệu: nhắc khảo sát, không ra giá', /khảo sát/.test(await p.locator('[data-e=pack]').innerText()) && !(await live(p)).trim());
  await type(p, 'bill', 'xyz'); ok('gõ sai thì nhắc ngay tại ô, không ra số', /Nhập từ 100 nghìn/.test(await p.locator('[data-e=bill]').innerText()) && !(await live(p)).trim());
  await type(p, 'bill', ''); await p.click('[data-bg=make]'); ok('bỏ trống tiền điện: không tạo, đưa về đúng ô', await p.evaluate(() => document.activeElement.dataset.k === 'bill' && !document.getElementById('bg-view')));
  for (const w of [320, 360, 390]) { await p.setViewportSize({ width: w, height: 760 }); const o = await p.evaluate(() => { document.querySelectorAll('#bg-body details').forEach((d) => { d.open = true; }); const c = document.getElementById('bg-body').getBoundingClientRect(); return { doc: document.documentElement.scrollWidth, out: [...document.querySelectorAll('#bg-body input,#bg-body select,#bg-body button,#bg-body textarea')].filter((e) => e.offsetWidth && (e.getBoundingClientRect().right > c.right + 1 || e.getBoundingClientRect().height < 40)).map((e) => e.dataset.k || e.id || e.textContent) }; }); ok(`màn ${w}px: không tràn ngang, ô và nút cao ≥ 40px`, o.doc <= w && !o.out.length, o); }
  await p.setViewportSize({ width: 360, height: 760 });

  // ---- 4. Tạo, xem, chèn mã ----
  const X = '"><img src=x onerror=window.__xss=1><script>window.__xss=1</script>';
  await type(p, 'bill', '3,5'); await type(p, 'name', X); await type(p, 'addr', X); await type(p, 'note', X + '\u202Eabc'); await p.fill('#bg-by', X); await p.click('[data-bg=make]'); await p.waitForSelector('#bg-view img', { timeout: 15000 });
  const fn = await p.evaluate(() => BaoGia._state().out.png.name);
  ok('chèn mã vào mọi ô: không chạy, tên file sạch', !(await p.evaluate(() => window.__xss)) && /^[A-Za-z0-9.-]+$/.test(fn), fn);
  await p.click('#bg-view [data-bg=close]'); await p.evaluate(() => { document.getElementById('bg-head').click(); document.getElementById('bg-head').click(); }); await p.waitForTimeout(100);
  ok('vẽ lại màn nhập với chữ có mã: không chạy, chữ giữ nguyên', !(await p.evaluate(() => window.__xss)) && (await p.inputValue('#bg-body [data-k=name]')) === X.slice(0, 60));
  await p.click('[data-bg=clear]'); ok('"Khách khác" xoá hết thông tin khách', await p.evaluate(() => ['name', 'phone', 'addr', 'bill', 'note'].every((k) => document.querySelector(`#bg-body [data-k=${k}]`).value === '')));
  const ls = await p.evaluate(() => JSON.stringify(localStorage) + JSON.stringify(sessionStorage) + JSON.stringify(window.__db.writes)); ok('thông tin khách không lưu ở máy hay máy chủ', !/onerror|Khách Mẫu/.test(ls), ls.slice(0, 300));

  // ---- 5. Báo giá mẫu, PDF, tải về ----
  await type(p, 'name', 'Khách Mẫu'); await type(p, 'phone', '0900 000 000'); await type(p, 'addr', 'Địa chỉ mẫu, xã Mẫu, tỉnh Mẫu'); await type(p, 'bill', '3,5'); await p.fill('#bg-by', 'Nhân viên Mẫu'); await p.fill('#bg-by-phone', '0900 111 111');
  await p.click('[data-bg=make]'); await p.waitForSelector('#bg-view img'); await p.waitForTimeout(200);
  if (shots) await p.screenshot({ path: shots + '/2-xem-bao-gia.png' });
  const files = await p.evaluate(async () => { const o = BaoGia._state().out, f = async (x) => Array.from(new Uint8Array(await x.arrayBuffer())); return { mode: o.mode, png: await f(o.png), pdf: await f(o.pdf), pn: o.png.name, dn: o.pdf.name }; });
  const png = Buffer.from(files.png), pdf = Buffer.from(files.pdf);
  if (shots) { fs.writeFileSync(`${shots}/${files.pn}`, png); fs.writeFileSync(`${shots}/${files.dn}`, pdf); }
  ok('ảnh PNG 1240×1754 (A4), dưới 1 MB; tên file không dấu', png.readUInt32BE(16) === 1240 && png.readUInt32BE(20) === 1754 && png.length < 1e6 && files.pn === 'Bao-gia-HMT-Khach-Mau-20261230.png' && files.dn.endsWith('.pdf'), [png.readUInt32BE(16), png.readUInt32BE(20), png.length, files.pn]);
  const ps = pdf.toString('latin1'), xr = +/startxref\n(\d+)/.exec(ps)[1], offs = [...ps.slice(xr).matchAll(/(\d{10}) 00000 n/g)].map((m) => +m[1]);
  ok('PDF: bảng xref trỏ đúng 5 đối tượng, một trang A4', ps.startsWith('%PDF-1.4') && ps.slice(xr, xr + 4) === 'xref' && offs.length === 5 && offs.every((o, i) => ps.slice(o, o + 7) === `${i + 1} 0 obj`) && /MediaBox \[0 0 595.28 841.89\]/.test(ps), [xr, offs]);
  let [dl] = await Promise.all([p.waitForEvent('download'), p.click('#bg-view [data-bg=pdf]')]); ok('máy không chia sẻ được file thì tải về', dl.suggestedFilename() === files.dn);
  ok('SĐT người lập nhớ theo tài khoản', (await p.evaluate(() => localStorage.getItem('hmt-bao-gia-sdt-u1'))) === '0900 111 111');
  await p.evaluate(() => teardownSession()); ok('đăng xuất: đóng báo giá, xoá ô nhập', await p.evaluate(() => !document.getElementById('bg-view') && !document.getElementById('bg-body').innerHTML && BaoGia._state().st.name === '')); await p.context().close();

  // nội dung chữ trên báo giá: ghi lại fillText
  p = await open({ admin: true });
  const words = (o, cfg) => p.evaluate(async ({ s, cfg }) => {
    const t = [], orig = CanvasRenderingContext2D.prototype.fillText; const st = BaoGia._state();
    const c = Object.assign(JSON.parse(JSON.stringify(st.cfg)), cfg);
    CanvasRenderingContext2D.prototype.fillText = function (x, a, b) { if (this.canvas.height > 100) t.push([x, a, b, this.measureText(x).width, this.textAlign]); return orig.apply(this, arguments); };
    const r = BaoGia.compute(s); const q = await BaoGia.renderQuote({ r, cfg: c, date: new Date(), valid: s.validD ? new Date(s.validD) : null, name: s.name, phone: s.phone, addr: s.addr, note: s.note, by: s.by || '', byPhone: '' });
    CanvasRenderingContext2D.prototype.fillText = orig; const bad = t.filter(([, x, y, w, al]) => (al === 'right' ? x - w : x) < 80 || (al === 'right' ? x : x + w) > 1160 || y > q.h - 40);
    const png = Array.from(new Uint8Array(await q.png.arrayBuffer())); return { txt: t.map((x) => x[0]).join('\n'), bad, h: q.h, png };
  }, { s: st(o), cfg: cfg || {} });
  let q = await words({ name: 'Khách Mẫu' });
  ok('ô công ty chưa điền thì không in: bảo hành, địa chỉ, hiệu lực', !/Bảo hành|Hiệu lực|Điện thoại|undefined|NaN|null/.test(q.txt), q.txt);
  ok('có giá, công suất, hoàn vốn, câu ước tính, câu khảo sát', /99\.000\.000 đ/.test(q.txt) && /Giá lắp đặt/.test(q.txt) && /8,475 kWp \(15 tấm JA Solar 565 W\)/.test(q.txt) && /Senergy SE 6K ECO II, 6 kW, 1 pha/.test(q.txt) && /21,5 kWh, Powerix LiFePO4/.test(q.txt) && /Tủ ATS, giá đỡ, phụ kiện, vận chuyển và lắp đặt/.test(q.txt.replace(/\n/g, ' ')) && /^2,2 năm$/m.test(q.txt) && /không phải cam kết/.test(q.txt.replace(/\n/g, ' ')) && /khảo sát/.test(q.txt) && !/Tiết kiệm|còn khoảng|kWh mỗi tháng|Cách ước tính/i.test(q.txt), q.txt);
  { const g = await words({ bill: '2,8', pack: '07' }); ok('ngoài mức: báo giá không có hoàn vốn, lời nhắc nội bộ không in ra', !/chưa có gói|tạm dùng|dành cho|nên dùng|hoàn vốn|tờ gói/i.test(g.txt) && /Giá chốt sau/.test(g.txt), g.txt); }
  ok('mặc định ghi rõ chưa gồm VAT trên báo giá', /^Chưa gồm VAT$/m.test(q.txt), q.txt);
  q = await words({ name: 'Nguyễn Hoàng Phương Khánh Vy và gia đình ông Trần Văn Đức', addr: 'A'.repeat(120), phone: '0900000000', note: 'Ghi chú rất dài có dấu ặễộự '.repeat(9).slice(0, 240), by: 'W'.repeat(60), validD: '2027-01-15T00:00:00+07:00' }, { warranty: 'Bảo hành thử '.repeat(12), phone: '0'.repeat(60), addr: 'Địa chỉ thử '.repeat(11), vat: 'chua', includes: 'tấm pin, '.repeat(22) });
  ok('nội dung dài hết cỡ: không chữ nào ra ngoài lề, trang tự dài thêm', !q.bad.length && q.h > 1754 && /Chưa gồm VAT/.test(q.txt) && /Hiệu lực đến 15\/01\/2027/.test(q.txt), [q.bad, q.h]);
  if (shots) fs.writeFileSync(shots + '/dai-nhat.png', Buffer.from(q.png));

  // ---- 6. Hệ tự nhập (quản trị) ----
  const OWN = { pack: 'custom', cKwp: '8,475', cPrice: '99', cBat: '21,5' };
  // tính lại độc lập ở Node cho hệ tự nhập 8,475 kWp, 99 triệu, 3,5 triệu tiền điện
  const T = [[100, 1901], [100, 2289], [200, 2894], [300, 3456], [1e9, 3844]], cost = (k) => { let s = 0; for (const [n, d] of T) { const u = Math.min(k, n); s += u * d; k -= u; } return s * 1.08; };
  const kwh = 700 + (3.5e6 / 1.08 - (190100 + 228900 + 578800 + 1036800)) / 3844, prod = 8.475 * 1350 / 12 * 0.92, used = Math.min(prod, kwh * 0.9), saved = 3.5e6 - cost(kwh - used);
  r = await calc(OWN);
  ok('hệ tự nhập: kWh, tiết kiệm, hoàn vốn đúng với phép tính độc lập', near(r.cons, kwh, 0.01) && near(r.used, used, 0.01) && near(r.save, saved, 5001) && r.save % 1e4 === 0 && near(r.years, 99e6 / saved / 12, 1e-4) && r.after + r.save === 3.5e6, [r, kwh, saved]);
  ok('kết quả trùng thẻ hoàn vốn sẵn có', await p.evaluate((s) => { const x = paybackOf(3.5e6, 8.475, 99e6, 1350, 0.08, 0.9), y = BaoGia.compute(s); return x.years === y.years; }, st(OWN)));
  r = await p.evaluate((s) => BaoGia.compute(s), st({ pack: 'custom', cKwp: '5', cPrice: '45 triệu', cBat: '' })); ok('hệ không pin: bắt buộc nhập phần dùng ban ngày', !!r.err.cDay && !r.err.cPrice, r);
  r = await p.evaluate((s) => BaoGia.compute(s), st({ pack: 'custom', cKwp: '5', cPrice: '45', cBat: '0', cDay: '40' })); ok('hệ không pin: không trừ hao hụt pin, chỉ thay phần ban ngày', near(r.prod, 5 * 1350 / 12, 1e-6) && near(r.used, Math.min(r.prod, r.cons * 0.4), 1e-6) && /hòa lưới/.test(r.sys.title), r);
  q = await words({ pack: 'custom', cKwp: '5', cPrice: '45', cDay: '40', name: 'A' }, { panel: 'HÃNG THỬ', batt: 'HÃNG THỬ' }); ok('hệ tự nhập: không gán hãng, không ghi "trọn gói" khi chưa điền phần đã gồm', !/HÃNG THỬ|trọn gói|Pin lưu trữ|thay pin/.test(q.txt) && /Giá hệ thống/.test(q.txt) && /Tiết kiệm mỗi tháng/.test(q.txt) && /VAT tiền điện 8%/.test(q.txt) && /Hoàn vốn tính trên giá chưa gồm VAT/.test(q.txt.replace(/\n/g, ' ')), q.txt);
  // từ thẻ hoàn vốn cũ
  await p.evaluate(async () => { await loadGuideData(); toggleTocSection('tools'); document.getElementById('pb-bill').value = '4.5'; calcPayback(); }); await p.click('[data-bg=calc]'); await p.waitForTimeout(600);
  ok('nút ở thẻ hoàn vốn mang số sang', /4\.500\.000 đ[\s\S]*Gói 07/.test(await live(p)), await live(p));

  // thẻ Công cụ tính nhanh: gói dùng số của tờ gói, không có số nào trái nhau; hệ tự nhập dùng số app tính và ghi rõ
  const card = (bill, pack, extra) => p.evaluate(([b, k, x]) => { for (const [i, v] of Object.entries({ 'pb-bill': b, 'pb-pack': k, ...x })) document.getElementById(i).value = v; calcPayback(); const o = document.getElementById('pb-out'); return { txt: o.innerText, res: [...o.querySelectorAll('.calc-res')].map((e) => e.innerText), col: [...o.querySelectorAll('.pb-tbl tr')].slice(1).map((t) => t.lastElementChild.innerText), on: (o.querySelector('.pb-on td') || {}).innerText, use: document.getElementById('pb-use').offsetParent !== null }; }, [String(bill), pack, extra || {}]);
  const PAYS = ['4,2', '3,2', '3,1', '2,6', '2,2', '2,4', '2,5', '2,2', '2'], c9 = []; for (const b of [1.2, 1.8, 2.2, 2.8, 3.2, 3.8, 4.5, 5.5, 6.5]) c9.push(await card(b, 'auto'));
  ok('tính nhanh: 9 gói ra đúng số hoàn vốn của tờ gói, ở kết quả và ở bảng', c9.every((c, i) => c.res.length === 1 && c.res[0] === `Hoàn vốn theo tờ gói: ${PAYS[i]} năm` && c.on === `0${i + 1}` && c.col.join() === PAYS.join() && !/tiết kiệm/i.test(c.txt) && !c.use), c9.map((c) => c.res));
  r = await card(2.8, '07'); ok('tính nhanh: chọn gói ngoài mức thì nói rõ, không đưa số hoàn vốn làm kết quả', r.res.length === 1 && /dành cho tiền điện 4 đến 5 triệu/.test(r.res[0]) && /nên dùng gói 04/.test(r.res[0]) && !/Hoàn vốn theo tờ gói:/.test(r.res[0]), r.res);
  r = [await card(0.6, 'auto'), await card(9, 'auto'), await card(9, '09')]; ok('tính nhanh: dưới 1 hoặc trên 7 triệu thì nhắc khảo sát', r.every((c) => c.res.length >= 1 && /khảo sát/.test(c.res.join()) && !/tờ gói:/.test(c.res.join())), r.map((c) => c.res));
  r = await card(3.5, 'custom', { 'pb-kwp': '8.475', 'pb-price': '99' }); ok('tính nhanh: hệ tự nhập dùng số app tính, ghi rõ, không kèm bảng tờ gói', r.res.length === 1 && r.res[0].startsWith(`Hoàn vốn app tự ước tính: ${(99e6 / saved / 12).toFixed(1).replace('.', ',')} năm`) && !r.col.length && r.use && /không có tờ gói/.test(r.txt), r);
  r = await card(3.5, 'auto', { 'pb-use': '' }); ok('tính nhanh: ô chỉ dành cho hệ tự nhập không chặn gói', r.res[0] === 'Hoàn vốn theo tờ gói: 2,2 năm', r.res);
  r = await p.evaluate(() => { const old = HMT_PACKS, n = old.map((g) => g.slice()); n[4][9] = 2.9; n[5][9] = 0; setHmtPacks(n); const o = [3.2, 3.8].map((b) => { document.getElementById('pb-bill').value = b; calcPayback(); return document.querySelector('#pb-out .calc-res').innerText; }); setHmtPacks(old); return o; }); ok('tính nhanh: theo số hoàn vốn quản trị sửa; để trống thì nói chưa có', r[0] === 'Hoàn vốn theo tờ gói: 2,9 năm' && /chưa có số hoàn vốn/.test(r[1]), r);
  for (const w of [320, 360]) { await p.setViewportSize({ width: w, height: 760 }); await card(2.8, '07'); r = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]); ok(`tính nhanh ${w}px: không tràn ngang`, r[0] <= r[1], r); }
  if (shots) for (const [n, b, k] of [['a', 3.2, 'auto'], ['b', 2.8, '07'], ['c', 3.5, 'custom']]) { await card(b, k); await p.locator('#pb-out').locator('xpath=ancestor::*[contains(@class,"calc-card")]').screenshot({ path: `${shots}/5-tinh-nhanh-${n}.png` }); }
  // ảnh poster: đúng ngày với câu hỏi
  r = await p.evaluate(() => { const by = {}; DEFAULT_QUESTIONS.forEach((x) => { if (/^hq3(1[89]|2\d)$/.test(x.id)) (by[x.mediaData] = by[x.mediaData] || []).push(x.id.slice(2)); }); return by; });
  ok('poster: Ngày 5 (hòa lưới, hybrid) ở hq318–321, Ngày 6 ở hq322–326, Ngày 7 (ưu đãi, SOLAR) ở hq327–329', (r['media/8b9d1e7352a9.webp'] || []).join() === '318,319,320,321' && (r['media/874e61adfcfc.webp'] || []).join() === '322,323,324,325,326' && (r['media/48cc66c3c75a.webp'] || []).join() === '327,328,329', r);

  // ---- 7. Bảng giá quản trị ----
  await p.evaluate(() => switchTab('prices')); await p.waitForTimeout(150);
  if (shots) await p.screenshot({ path: shots + '/3-bang-gia.png' });
  for (const w of [320, 360]) { await p.setViewportSize({ width: w, height: 760 }); const o = await p.evaluate(() => ({ doc: document.documentElement.scrollWidth, cut: [...document.querySelectorAll('#view-prices .subtabs button')].filter((e) => e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().right > innerWidth).length })); ok(`quản trị ${w}px: không tràn ngang, 4 nút con hiện đủ chữ`, o.doc <= w && !o.cut, o); }
  await p.setViewportSize({ width: 360, height: 760 });
  await p.fill('[data-ap="1"][data-f=price]', '890'); await p.fill('[data-ap="2"][data-f=id]', '02'); await p.click('[data-bg=ad-save]'); ok('trùng tên gói: báo lỗi, không lưu', /trùng tên/.test(await p.locator('#ad-err').innerText()) && !(await p.evaluate(() => window.__db.writes.length)));
  await p.fill('[data-ap="2"][data-f=id]', '03'); await p.fill('[data-ap="2"][data-f=from]', '1,8'); await p.click('[data-bg=ad-save]'); ok('mức tiền điện chồng nhau: báo lỗi', /chồng nhau/.test(await p.locator('#ad-err').innerText())); await p.fill('[data-ap="2"][data-f=from]', '2'); await p.fill('[data-ap="1"][data-f=price]', '89,5'); await p.fill('[data-ap="1"][data-f=pay]', '3,4'); await p.selectOption('[data-ag=vat]', 'gom'); await p.click('[data-bg=ad-save]'); await p.waitForTimeout(80);
  ok('hỏi lại, nêu đúng giá đổi', /Gói 02: 78 triệu → 89,5 triệu/.test(await p.locator('#confirm-modal-text').innerText()), await p.locator('#confirm-modal-text').innerText());
  await p.evaluate(() => resolveConfirm(true)); await p.waitForTimeout(150);
  r = await p.evaluate(() => ({ w: window.__db.writes, e: Object.keys(qSyncEdits), n: questions.length, d: DEFAULT_QUESTIONS.length, pk: HMT_PACKS[1], line: document.getElementById('ad-state').textContent }));
  ok('lưu vào question_edits/cfg-bao-gia, không lẫn vào câu hỏi, áp dụng ngay cho cả thẻ hoàn vốn', r.w.length === 1 && r.w[0][0] === 'question_edits' && r.w[0][1] === 'cfg-bao-gia' && r.w[0][2].packs[1].price === 89.5 && r.w[0][2].packs[1].pay === 3.4 && !r.e.length && r.n === r.d && r.pk[1] === 89.5 && /30\/12\/2026/.test(r.line), { ...r, w: r.w.length });
  const saved1 = r.w[0][2]; ok('dữ liệu lưu không có mảng lồng mảng, không undefined (Firestore từ chối)', JSON.stringify(saved1).indexOf('[[') < 0 && Object.values(saved1).every((x) => x !== undefined));
  await p.evaluate(() => { window.__deny = 1; }); await p.fill('[data-ap="0"][data-f=price]', '80'); await p.click('[data-bg=ad-save]'); await p.waitForTimeout(80); await p.evaluate(() => resolveConfirm(true)); await p.waitForTimeout(100);
  ok('máy chủ từ chối: báo rõ, giá cũ giữ nguyên', /không có quyền/.test(await p.locator('#ad-err').innerText()) && (await p.evaluate(() => HMT_PACKS[0][1])) === 74);
  await p.evaluate(() => { window.__deny = 0; confirmResetDefault(); resolveConfirm(true); }); await p.waitForTimeout(200); ok('"Khôi phục mặc định" câu hỏi không xoá bảng giá', await p.evaluate(() => !!window.__db.question_edits['cfg-bao-gia'])); await p.context().close();

  // ---- 8. Nhân viên nhận giá mới; mất mạng; dữ liệu hỏng / độc ----
  p = await open({ edits: { 'cfg-bao-gia': saved1 } }); ok('nhân viên thấy giá mới', (await p.evaluate(() => HMT_PACKS[1][1])) === 89.5); await go(p); ok('hiện ngày cập nhật bảng giá', /30\/12\/2026/.test(await p.locator('#bg-cfg').innerText()));
  ok('nhân viên không mở được trang bảng giá', await p.evaluate(() => { switchTab('prices'); return !document.getElementById('view-prices').classList.contains('active') && !document.getElementById('prices-box').innerHTML; }));
  await p.evaluate(() => { window.__db.question_edits = {}; window.__push('question_edits', true); }); ok('mất mạng (danh sách rỗng từ bộ nhớ tạm): giữ giá đã biết', (await p.evaluate(() => HMT_PACKS[1][1])) === 89.5);
  await p.focus('#bg-body [data-k=bill]'); await p.keyboard.type('1,8'); await p.evaluate((c) => { c.packs[1].price = 91; window.__db.question_edits = { 'cfg-bao-gia': c }; window.__push('question_edits'); }, JSON.parse(JSON.stringify(saved1)));
  ok('đang gõ mà giá đổi: giữ con trỏ, tính theo giá mới', (await p.evaluate(() => document.activeElement.dataset.k)) === 'bill' && /91\.000\.000 đ/.test(await live(p)), await live(p));
  const evil = JSON.parse(JSON.stringify(saved1)); evil.packs[0].id = '<img src=x>'; evil.panel = X; evil.packs[0].inv = X; evil.packs[1].inv = X; evil.warranty = X;
  await p.evaluate(async (c) => { window.__db.question_edits = { 'cfg-bao-gia': c }; window.__push('question_edits'); await loadGuideData(); toggleTocSection('tools'); }, evil); await p.waitForTimeout(150);
  ok('tên gói có mã trong dữ liệu: hiện thành chữ', !(await p.evaluate(() => window.__xss)) && !(await p.locator('#bg-body img, #pb-out img').count()));
  const before = await p.evaluate(() => JSON.stringify(HMT_PACKS)); for (const bad of [{ packs: [] }, { packs: 'x' }, { packs: [{ id: 'a', price: 'NaN', bat: 1, n: 1, w: 600 }] }, { packs: [{ id: 'a', price: 0, bat: 1, n: 1, w: 600 }] }, { packs: [null] }]) await p.evaluate((c) => { window.__db.question_edits = { 'cfg-bao-gia': c }; window.__push('question_edits'); }, bad);
  ok('bảng giá hỏng: giữ bảng trước, có cảnh báo', (await p.evaluate(() => JSON.stringify(HMT_PACKS))) === before && (await p.evaluate(() => { document.activeElement.blur(); BaoGia.onServerConfig({ packs: [] }); const s = document.getElementById('bg-section'); if (!s.classList.contains('open')) document.getElementById('bg-head').click(); return document.getElementById('bg-cfg').textContent; })).includes('bị lỗi')); await p.context().close();
  p = await open({ cached: true, init: (c) => localStorage.setItem('hmt-bao-gia-cfg', c), arg: JSON.stringify(saved1) }); await go(p); ok('mở app khi mất mạng: dùng giá đã lưu trên máy và nói rõ', (await p.evaluate(() => HMT_PACKS[1][1])) === 89.5 && /mất mạng/.test(await p.locator('#bg-cfg').innerText())); await p.context().close();

  // ---- 9. Chia sẻ ----
  p = await open({ init: () => { navigator.canShare = () => true; navigator.share = async (d) => { window.__shared = d.files.map((f) => [f.name, f.type, f.size]); }; } }); await go(p); await type(p, 'bill', '2,5'); await p.click('[data-bg=make]'); await p.waitForSelector('#bg-view img'); await p.click('#bg-view [data-bg=png]'); const s1 = await p.evaluate(() => window.__shared); await p.click('#bg-view [data-bg=pdf]'); const s2 = await p.evaluate(() => window.__shared);
  ok('Chrome Android: mở bảng chia sẻ với ảnh và PDF', s1[0][1] === 'image/png' && s2[0][1] === 'application/pdf' && s2[0][2] > 5e4, [s1, s2]); await p.context().close();
  p = await open({ init: () => { window.Capacitor = { isNativePlatform: () => true, Plugins: {} }; } }); await go(p); await type(p, 'bill', '2,5'); await p.click('[data-bg=make]'); await p.waitForSelector('#bg-view img'); await p.click('#bg-view .bg-vimg');
  ok('app APK chưa có plugin: không có nút chết, chạm để ẩn nút và chụp màn hình', !(await p.locator('#bg-view .bg-vact button').count()) && !(await p.locator('#bg-view .bg-vbar').isVisible())); if (shots) await p.screenshot({ path: shots + '/4-apk-chup-man-hinh.png' }); await p.context().close();
  p = await open({ init: () => { window.Capacitor = { isNativePlatform: () => true, isPluginAvailable: () => true, Plugins: { Filesystem: { writeFile: async (o) => { window.__w = o; return { uri: 'file:///c/' + o.path }; } }, Share: { share: async (o) => { window.__s = o; } } } }; } }); await go(p); await type(p, 'bill', '2,5'); await p.click('[data-bg=make]'); await p.waitForSelector('#bg-view img'); await p.click('#bg-view [data-bg=pdf]'); await p.waitForTimeout(200);
  ok('app APK có plugin: ghi file tạm rồi chia sẻ', await p.evaluate(() => window.__w.directory === 'CACHE' && atob(window.__w.data.slice(0, 8)).startsWith('%PDF') && window.__s.files[0].endsWith('.pdf'))); await p.context().close();

  // ---- 10. Người ngoài danh sách tài khoản ----
  p = await open({ stranger: true }); await p.evaluate(async () => { await loadGuideData(); toggleTocSection('tools'); });
  ok('tài khoản Google lạ không thấy Báo giá nhanh, thẻ hoàn vốn vẫn dùng được', !(await p.locator('#bg-section').isVisible()) && !(await p.locator('[data-bg=calc]').isVisible()) && await p.locator('#pb-out .calc-res').isVisible() && (await p.locator('#toc-list .toc-num').first().innerText()) === '2');
  r = await p.evaluate(async () => { const mk = (d) => { fbDb = { collection: (c) => ({ doc: () => ({ get: async () => (c === 'allowed' ? { exists: !!d, data: () => d } : { exists: false }) }) }) }; }; const u = { uid: 'z', email: 'z@x.com', displayName: 'Z' }, o = []; mk(null); o.push((await resolveAccess(u)).listed); mk({ role: 'member', active: true }); const a = await resolveAccess(u); o.push(a.listed); saveAccessCache('z', a); o.push(loadAccessCache('z').listed); return o; });
  ok('đọc đúng ai có trong danh sách, nhớ cả khi mất mạng', !r[0] && r[1] === true && r[2] === true, r); await p.context().close();

  // ---- 11. Sang năm 2027 ----
  p = await open({ admin: true, now: '2027-01-02T08:00:00+07:00' }); await go(p); await type(p, 'bill', '3,5'); ok('từ 01/01/2027 VAT tiền điện tự lấy 10%', (await p.evaluate(() => BaoGia.compute({ ...BaoGia._state().st, pack: 'custom', cKwp: '5', cPrice: '80', cBat: '10' }).vat)) === 10); ok('báo giá sang năm ghi VAT tiền điện 10%', (await p.evaluate(async () => { const t = [], o = CanvasRenderingContext2D.prototype.fillText; CanvasRenderingContext2D.prototype.fillText = function (x) { t.push(x); }; const s = BaoGia._state(); await BaoGia.renderQuote({ r: BaoGia.compute({ ...s.st, pack: 'custom', cKwp: '5', cPrice: '80', cBat: '10' }), cfg: s.cfg, date: new Date() }); CanvasRenderingContext2D.prototype.fillText = o; return t.join(' '); })).includes('VAT tiền điện 10%')); await p.context().close();
  ok('không có lỗi trang', !errs.length, errs);
  await b.close(); srv.close(); console.log(`\n${pass} đạt, ${fail} lỗi`); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
