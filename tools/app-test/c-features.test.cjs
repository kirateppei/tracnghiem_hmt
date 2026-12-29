// Kiểm thử phần C: tải tài liệu/trò chơi khi cần, đề thi cân theo chủ đề, báo cáo theo chủ đề, nhập câu hỏi từ Excel.
// Firestore giả lập trong bộ nhớ. Chạy: NODE_PATH=<thư mục có playwright> node tools/app-test/c-features.test.cjs
const { chromium } = require('playwright'); const path = require('path');
const docs = path.resolve(__dirname, '../../docs'), url = 'file://' + docs + '/index.html';
let pass = 0, fail = 0; const ok = (n, c, x) => { c ? pass++ : fail++; console.log(c ? 'ok  ' : 'LỖI', n, c ? '' : JSON.stringify(x)); };
(async () => {
  const b = await chromium.launch(), errs = [];
  async function page(opt = {}) {
    const cx = await b.newContext({ viewport: { width: 380, height: 820 }, deviceScaleFactor: 1 });
    await cx.route(/^https?:/, (r) => r.abort());
    const p = await cx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(url); await p.waitForTimeout(200);
    await p.evaluate((opt) => {
      window.__writes = []; window.__rows = opt.rows || [];
      window.firebase = { firestore: { FieldValue: { serverTimestamp: () => 'TS', increment: (x) => ({ inc: x }) }, Timestamp: { fromDate: (d) => d } } };
      const q = { get: async () => ({ docs: window.__rows.map((r) => ({ id: r.uid + '_' + r.day, data: () => r })), size: window.__rows.length }), onSnapshot: () => () => {}, where() { return q; }, orderBy() { return q; }, limit() { return q; },
        doc: (id) => ({ id, set: async (d, o) => { if (opt.denyTopic && (d.cat || d.wrong)) { const e = new Error('denied'); e.code = 'permission-denied'; throw e; } window.__writes.push({ id, d, o }); }, get: async () => ({ exists: false }), onSnapshot: () => () => {}, update: async () => {}, delete: async () => {} }) };
      fbDb = { collection: (c) => Object.assign({}, q, { __c: c }), runTransaction: async () => {}, batch: () => ({ set: (r, d) => window.__writes.push({ batch: true, d }), commit: async () => {} }) };
      session = { uid: 'u1', name: 'Thử', role: opt.admin ? 'admin' : 'member', email: 'a@x.com' }; enterApp();
    }, opt);
    return p;
  }

  // 1) Mở app: các file tài liệu và trò chơi chưa tải
  let p = await page();
  let r = await p.evaluate(() => ({ inv: typeof GUIDE_INVERTERS, games: typeof window.renderGames, scripts: [...document.scripts].map((s) => s.src.split('/').pop().split('?')[0]) }));
  ok('lúc mở app chưa tải inverters.js, games.js', r.inv === 'undefined' && r.games === 'undefined' && !r.scripts.includes('inverters.js') && !r.scripts.includes('games.js'), r);
  r = await p.evaluate(() => getComputedStyle(document.body, '::before').backgroundImage);
  ok('ảnh nền lấy từ file riêng, không nhúng trong trang', /photo-bg\.webp/.test(r), r);
  await p.evaluate(() => { switchTab('guide'); document.getElementById('doc-search').value = 'RS485'; docSearch('RS485'); });
  await p.waitForTimeout(800);
  r = await p.evaluate(() => ({ ready: guideReady, toc: document.querySelectorAll('#toc-list .toc-item').length, hits: (window.__docHits || []).length }));
  ok('vào tab Tài liệu: tự tải, đủ 8 mục, tìm kiếm chạy', r.ready && r.toc === 8 && r.hits > 0, r);
  await p.evaluate(() => switchTab('games')); await p.waitForTimeout(800);
  r = await p.evaluate(() => ({ g: typeof window.renderGames, html: document.getElementById('view-games').innerText.length, loading: !!document.getElementById('games-loading') }));
  ok('vào tab Chơi: tự tải trò chơi', r.g === 'function' && r.html > 20 && !r.loading, r);

  // 2) Đề thi cân theo chủ đề
  r = await p.evaluate(() => { let minC = 99, minS = 99, bad = 0; const mins = examTopicMins(questions); for (let t = 0; t < 300; t++) for (const lv of ['de', 'kho']) { const e = buildExam(lv, 40), by = {}; e.forEach((q) => { by[q.category] = (by[q.category] || 0) + 1; }); for (const c in mins) minC = Math.min(minC, by[c] || 0); minS = Math.min(minS, by['An toàn điện'] || 0); if (e.length !== 40 || new Set(e.map((q) => q.group || q.id)).size !== 40) bad++; } return { minC, minS, bad, cats: Object.keys(mins).length }; });
  ok('600 đề: chủ đề nào cũng ≥2 câu, An toàn điện ≥6, không trùng nhóm', r.minC >= 2 && r.minS >= 6 && !r.bad && r.cats >= 11, r);

  // 3) Báo cáo theo chủ đề: ghi nhận khi trả lời
  await p.evaluate(async () => { const qs = questions.filter((q) => q.category === 'An toàn điện').slice(0, 3); Progress.answer('quiz', true, qs[0]); Progress.answer('quiz', false, qs[1]); Progress.answer('exam', false, qs[1]); Progress.answer('learn', true, questions.find((q) => q.category === 'Biến tần')); await Progress.flush(); });
  r = await p.evaluate(() => window.__writes.filter((w) => w.id && /^u1_/.test(w.id)).map((w) => w.d));
  const d = r[0] || {}, wid = d.wrong && Object.keys(d.wrong)[0];
  ok('gửi lên số câu theo chủ đề và câu sai', r.length === 1 && d.cat && d.cat.an_toan_dien && d.cat.an_toan_dien.n.inc === 3 && d.cat.an_toan_dien.ok.inc === 1 && d.cat.bien_tan.ok.inc === 1 && wid && d.wrong[wid].inc === 2 && d.quizN.inc === 2, d);
  await p.close();
  // luật Firestore cũ: vẫn ghi tiến độ, bỏ phần chủ đề
  p = await page({ denyTopic: true });
  await p.evaluate(async () => { Progress.answer('quiz', false, questions[0]); await Progress.flush(); });
  r = await p.evaluate(() => window.__writes.filter((w) => w.id && /^u1_/.test(w.id)).map((w) => w.d));
  ok('luật cũ chưa dán: vẫn ghi được tiến độ', r.length === 1 && !r[0].cat && r[0].quizN.inc === 1, r);
  await p.close();
  // màn quản trị
  const qa = await (async () => { const t = await page(); const v = await t.evaluate(() => questions.slice(0, 3).map((q) => q.id)); await t.close(); return v; })();
  const today = new Date(); const day = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const rows = [
    { uid: 'a', name: 'Anh A', email: 'a@x.com', day, learnN: 10, learnOk: 6, quizN: 10, quizOk: 8, examN: 0, examOk: 0, newL: 2, totalL: 5, sec: 600, cat: { an_toan_dien: { n: 10, ok: 4 }, bien_tan: { n: 10, ok: 9 } }, wrong: { [qa[0]]: 3, [qa[1]]: 1 } },
    { uid: 'b', name: 'Chị B', email: 'b@x.com', day, learnN: 5, learnOk: 5, quizN: 0, quizOk: 0, examN: 0, examOk: 0, newL: 1, totalL: 3, sec: 300, cat: { an_toan_dien: { n: 5, ok: 5 } }, wrong: { [qa[0]]: 2 } }];
  p = await page({ admin: true, rows });
  await p.evaluate(() => switchTab('accounts')); await p.waitForTimeout(600);
  r = await p.evaluate(() => { const el = document.getElementById('prog-admin'); return { t: el.innerText, w: document.documentElement.scrollWidth, li: el.querySelectorAll('.pg-wrong li').length }; });
  ok('quản trị thấy tỉ lệ đúng theo chủ đề', /Tỉ lệ đúng theo chủ đề/.test(r.t) && /An toàn điện/.test(r.t) && /60%/.test(r.t) && /Anh A · 40%/.test(r.t), r.t.slice(0, 600));
  ok('quản trị thấy câu bị sai nhiều nhất, xếp đúng thứ tự', r.li === 2 && /sai 5 lần · 2 người/.test(r.t), r.t.slice(-700));
  ok('màn quản trị không tràn ngang trên điện thoại', r.w <= 380, r.w);

  // 4) Nhập câu hỏi từ Excel
  await p.evaluate(() => { switchTab('manage'); qSyncMode = 'shared'; dbNS = fbDb; window.__writes = []; });
  await p.evaluate(() => loadScript('import-excel.js'));
  await p.setInputFiles('#excel-file-input', path.join(__dirname, 'fixtures/cau-hoi-thu.xlsx')); await p.waitForTimeout(700);
  r = await p.evaluate(() => ({ show: document.getElementById('xl-backdrop').classList.contains('show'), t: document.getElementById('xl-body').innerText, w: document.documentElement.scrollWidth }));
  ok('đọc file .xlsx: 3 câu hợp lệ, 3 dòng lỗi, có cảnh báo', r.show && /\b3\s*\n?\s*câu hợp lệ/.test(r.t) && /\b3\s*\n?\s*dòng lỗi/.test(r.t), r.t);
  ok('báo lỗi đúng dòng và lý do', /Dòng 6: thiếu đáp án B/.test(r.t) && /Dòng 7: .*Đáp án đúng phải là A, B, C hoặc D.*|Dòng 7: chủ đề "Chủ đề lạ"/.test(r.t) && /Dòng 8: .*hai đáp án giống nhau/.test(r.t) && /Dòng 8: .*cột Ảnh/.test(r.t), r.t);
  ok('cảnh báo câu trùng trong file, đáp án đúng dài hơn hẳn', /Dòng 9: trùng câu hỏi với dòng 4/.test(r.t) && /dễ đoán/.test(r.t), r.t);
  ok('bỏ qua hai dòng mẫu', /Bỏ qua 2 dòng mẫu/.test(r.t), r.t);
  await p.evaluate(() => ImportExcel.save()); await p.waitForTimeout(300);
  r = await p.evaluate(() => window.__writes.filter((w) => w.batch).map((w) => Object.assign({ valid: validQuestion(w.d) }, w.d)));
  ok('lưu 3 câu lên máy chủ, đúng chủ đề, độ khó, đáp án', r.length === 3 && r[1].category === 'An toàn điện' && r[1].difficulty === 'tb' && r[1].correct === 0 && r[0].group === 'x_cach_dien' && r.every((q) => q.valid), r);
  // CSV dấu chấm phẩy (Excel tiếng Việt hay lưu kiểu này)
  r = await p.evaluate(() => { const rows = ImportExcel._readCsv('\ufeffChủ đề;Độ khó;Câu hỏi;Đáp án A;Đáp án B;Đáp án C;Đáp án D;Đáp án đúng\r\nLắp đặt;Dễ;"Câu có dấu ; và ""ngoặc""";Một;Hai;Ba;Bốn;C\r\n'); const v = ImportExcel._validate(rows); return { n: v.ok.length, q: v.ok[0] && v.ok[0].q.question, c: v.ok[0] && v.ok[0].q.correct }; });
  ok('đọc được CSV dấu chấm phẩy, có ngoặc kép', r.n === 1 && r.q === 'Câu có dấu ; và "ngoặc"' && r.c === 2, r);
  r = await p.evaluate(() => ImportExcel._validate([['Tên', 'Tuổi'], ['a', 'b']]));
  ok('file sai mẫu: báo thiếu dòng tiêu đề', !!r.fatal, r);

  // 5) Nhập Excel khó: ô gộp, ô kiểu số, phiên âm, nhiều sheet, cột STT, ô lạc, ảnh không có thật, trùng ngân hàng (fixtures/nhap-kho.xlsx, tạo bằng make-xlsx-fixtures.py)
  await p.evaluate(() => { window.__writes = []; });
  await p.setInputFiles('#excel-file-input', path.join(__dirname, 'fixtures/nhap-kho.xlsx')); await p.waitForTimeout(1500);
  r = await p.evaluate(() => document.getElementById('xl-body').innerText);
  ok('nhiều sheet: đọc sheet "Câu hỏi"; ô lạc dòng 2000 và cột STT không chặn file', /câu hợp lệ/.test(r) && !/File có/.test(r) && !/Dòng 10:/.test(r) && !/Dòng 2000/.test(r), r);
  ok('ô gộp Chủ đề/Độ khó: các dòng sau không báo thiếu', !/Dòng [34]:/.test(r), r);
  ok('đáp án chỉ khác dấu +/−, ≥/≤ không bị coi là trùng', !/Dòng 5:/.test(r), r);
  ok('ô kiểu số được chuyển và báo trong bảng kết quả', /Dòng 6: đáp án A "15%", đáp án B "01\/01\/2024", đáp án C "0\.3", đáp án D "25%" là ô kiểu số/.test(r) && !/Dòng 14:/.test(r), r);
  ok('ảnh không có thật và giải thích quá dài bị báo lỗi', /Dòng 11: không tìm thấy file media\/khongcothat\.webp/.test(r) && /Dòng 12: giải thích dài quá 2\.000 ký tự/.test(r), r);
  ok('câu trùng hẳn với ngân hàng được bỏ qua mặc định', /Bỏ qua 1 câu trùng hẳn với ngân hàng/.test(r) && /Dòng 13: trùng hẳn/.test(r), r);
  r = await p.evaluate(async () => { await ImportExcel.save(); await new Promise((f) => setTimeout(f, 300)); return window.__writes.filter((w) => w.batch).map((w) => w.d); });
  const byQ = (t) => r.find((q) => q.question.startsWith(t)) || {};
  ok('lưu 9 câu (bỏ câu trùng); ô gộp chép đúng chủ đề, độ khó', r.length === 9 && ['Câu gộp thứ nhất', 'Câu gộp thứ hai', 'Câu gộp thứ ba'].every((t) => byQ(t).category === 'An toàn điện' && byQ(t).difficulty === 'de'), r.map((q) => [q.question, q.category, q.difficulty]));
  ok('bỏ <rPh>, chuẩn hoá NFC', byQ('Câu có').question === 'Câu có phiên âm' && byQ('Câu có').options[0] === 'Hòa lưới điện'.normalize('NFC') && byQ('Câu có').options[1] === 'Một', byQ('Câu có'));
  ok('ô kiểu số thành chữ: 15%, 01/01/2024, 0.3, 25%; ô Text giữ nguyên', JSON.stringify(byQ('Ô kiểu số').options) === '["15%","01/01/2024","0.3","25%"]' && byQ('Ô định dạng Text').options[0] === '0.15', [byQ('Ô kiểu số').options, byQ('Ô định dạng Text').options]);
  ok('nhóm "!!!" và "???" ra hai khoá khác nhau', /^x_h/.test(byQ('Câu nhóm dấu chấm').group) && byQ('Câu nhóm dấu chấm').group !== byQ('Câu nhóm dấu hỏi').group, [byQ('Câu nhóm dấu chấm').group, byQ('Câu nhóm dấu hỏi').group]);
  // so trùng mới vẫn nhận toàn bộ ngân hàng câu hỏi có sẵn
  r = await p.evaluate(() => {
    const keep = questions; questions = [];
    try {
      const D = { de: 'Dễ', tb: 'Trung bình', kho: 'Khó' }, all = DEFAULT_QUESTIONS, out = { n: all.length, ok: 0, errors: [], inFile: 0 };
      for (let i = 0; i < all.length; i += 900) {
        const rows = [['Chủ đề', 'Độ khó', 'Câu hỏi', 'Đáp án A', 'Đáp án B', 'Đáp án C', 'Đáp án D', 'Đáp án đúng', 'Giải thích']]
          .concat(all.slice(i, i + 900).map((q) => [q.category, D[q.difficulty], q.question, ...q.options, 'ABCD'[q.correct], q.explanation || '']));
        const v = ImportExcel._validate(rows); out.ok += v.ok.length; out.errors.push(...v.errors.map((e) => e.msg)); out.inFile += v.warns.filter((w) => /trùng câu hỏi/.test(w.msg)).length;
      }
      return out;
    } finally { questions = keep; }
  });
  ok(`toàn bộ ${r.n} câu trong questions.js qua kiểm tra (không báo hai đáp án giống nhau)`, r.n >= 1206 && r.ok === r.n && !r.errors.length, r);
  // tích "Vẫn lưu cả câu trùng"
  await p.evaluate(() => { window.__writes = []; }); await p.setInputFiles('#excel-file-input', path.join(__dirname, 'fixtures/nhap-kho.xlsx')); await p.waitForTimeout(1500);
  r = await p.evaluate(async () => { const c = document.getElementById('xl-incdup'); c.checked = true; ImportExcel.toggleDup(); const t = document.getElementById('xl-save').textContent; await ImportExcel.save(); await new Promise((f) => setTimeout(f, 300)); return { t, n: window.__writes.filter((w) => w.batch).length }; });
  ok('tích ô "Vẫn lưu cả câu trùng" thì lưu cả câu đó', r.t === 'Lưu 10 câu' && r.n === 10, r);
  // ảnh có thật nhưng chưa câu nào dùng: thử tải được thì nhận
  r = await p.evaluate(async () => { const keep = questions; questions = []; try { const one = (img) => ({ line: 2, q: { mediaData: img } }); const res = await ImportExcel._checkMedia({ ok: [one(keep.find((q) => q.mediaType === 'image').mediaData), one('media/khongcothat.webp')], errors: [], dupes: [] }); return { ok: res.ok.length, err: res.errors.length }; } finally { questions = keep; } });
  ok('ảnh có thật trong thư mục media thì nhận, ảnh không có thì báo lỗi', r.ok === 1 && r.err === 1, r);
  // lưu lên máy chủ: lỗi một phần thì liệt kê dòng; treo quá thời hạn thì báo rõ
  r = await p.evaluate(async () => {
    const csv = 'Chủ đề;Độ khó;Câu hỏi;A;B;C;D;Đáp án đúng\n' + Array.from({ length: 401 }, (_, i) => `Lắp đặt;Dễ;Câu thử lưu số ${i}?;Một;Hai;Ba;Bốn;A`).join('\n');
    const f = new File([csv], 'thu.csv', { type: 'text/csv' });
    let n = 0; fbDb.batch = () => ({ set() {}, commit: () => (++n === 1 ? Promise.resolve() : Promise.reject(Object.assign(new Error('x'), { code: 'permission-denied' }))) });
    ImportExcel._setSaveTimeout(200);
    await ImportExcel.handleFile({ target: { files: [f], value: '' } });
    await ImportExcel.save();
    const partial = document.getElementById('xl-body').innerText;
    fbDb.batch = () => ({ set() {}, commit: () => new Promise(() => {}) });   // máy chủ không trả lời
    await ImportExcel.handleFile({ target: { files: [f], value: '' } });
    const t0 = Date.now(); await ImportExcel.save();
    return { partial, hang: document.getElementById('xl-body').innerText, ms: Date.now() - t0 };
  });
  ok('lưu lỗi một phần: báo số câu đã lưu và liệt kê dòng lỗi', /Đã lưu 400\/401 câu/.test(r.partial) && /1 câu bị máy chủ từ chối.*dòng 402/.test(r.partial), r.partial);
  ok('máy chủ treo: hết thời hạn chờ thì báo rõ, không treo mãi', /chờ quá 0\.2 giây chưa thấy máy chủ trả lời/.test(r.hang) && r.ms < 3000, r);
  await p.close();
  // lưu trên máy: bộ nhớ đầy thì không báo thành công
  p = await page({ admin: true });
  await p.evaluate(() => loadScript('import-excel.js'));
  r = await p.evaluate(async () => {
    qSyncMode = 'local'; const n0 = questions.length;
    const csv = 'Chủ đề;Độ khó;Câu hỏi;A;B;C;D;Đáp án đúng\nLắp đặt;Dễ;Câu thử bộ nhớ đầy?;Một;Hai;Ba;Bốn;A';
    const f = new File([csv], 'thu.csv', { type: 'text/csv' });
    const set = Storage.prototype.setItem; Storage.prototype.setItem = function (k) { if (/delta|question/i.test(k)) throw new DOMException('full', 'QuotaExceededError'); return set.apply(this, arguments); };
    await ImportExcel.handleFile({ target: { files: [f], value: '' } }); await ImportExcel.save();
    const full = { toast: document.getElementById('toast').textContent, n: questions.length - n0, open: document.getElementById('xl-backdrop').classList.contains('show') };
    Storage.prototype.setItem = set;
    const keep = window.saveQuestions; window.saveQuestions = () => false;   // bản app.js mới trả true/false
    await ImportExcel.handleFile({ target: { files: [f], value: '' } }); await ImportExcel.save();
    const falsy = { toast: document.getElementById('toast').textContent, n: questions.length - n0 };
    window.saveQuestions = keep;
    await ImportExcel.handleFile({ target: { files: [f], value: '' } }); await ImportExcel.save();
    return { full, falsy, good: { toast: document.getElementById('toast').textContent, n: questions.length - n0 } };
  });
  ok('bộ nhớ đầy (saveQuestions cũ trả undefined): báo chưa lưu, không thêm câu', /Chưa lưu được/.test(r.full.toast) && r.full.n === 0 && r.full.open, r.full);
  ok('saveQuestions trả false: báo chưa lưu', /Chưa lưu được/.test(r.falsy.toast) && r.falsy.n === 0, r.falsy);
  ok('lưu được thì báo đã lưu', /Đã lưu 1 câu trên thiết bị/.test(r.good.toast) && r.good.n === 1, r.good);
  await p.close();

  // 6) Tiến độ học: mạng chậm (quá thời hạn chờ) không được gửi lại cùng phần đó → không đếm đôi
  p = await page();
  r = await p.evaluate(async () => {
    const landed = []; let mode = 'slow';
    const docRef = (id) => ({ set: (d) => new Promise((ok, no) => {
      if (mode === 'reject') { mode = 'slow'; const e = new Error('x'); e.code = 'unavailable'; return no(e); }
      setTimeout(() => { landed.push(d); ok(); }, mode === 'slow' ? 500 : 0);   // SDK vẫn gửi lần ghi dù đã quá hạn chờ
    }) });
    fbDb = { collection: () => ({ doc: docRef }) };
    Progress._setTimeout(100);
    const q = questions.find((x) => x.category === 'An toàn điện');
    Progress.answer('quiz', false, q); Progress.answer('quiz', true, q);
    await Progress.flush();                              // hết hạn chờ 100 ms, lần ghi vẫn đang đi
    Progress.answer('quiz', false, q);                   // trả lời thêm trong lúc lần ghi trước chưa xong
    await Progress.flush(); await new Promise((f) => setTimeout(f, 800));
    mode = 'fast'; await Progress.flush();
    mode = 'reject'; Progress.answer('exam', true, q); await Progress.flush();   // bị từ chối thật: giữ lại
    mode = 'fast'; await Progress.flush(); await new Promise((f) => setTimeout(f, 50));
    const sum = (f) => landed.reduce((t, d) => t + (d[f] ? d[f].inc : 0), 0);
    const cat = landed.reduce((t, d) => t + (d.cat && d.cat.an_toan_dien ? d.cat.an_toan_dien.n.inc : 0), 0);
    const wrong = landed.reduce((t, d) => t + (d.wrong && d.wrong[q.id] ? d.wrong[q.id].inc : 0), 0);
    return { writes: landed.length, quizN: sum('quizN'), quizOk: sum('quizOk'), examN: sum('examN'), cat, wrong, pend: localStorage.getItem('hmt-prog-pend') };
  });
  ok('mạng chậm: không đếm đôi số câu, câu sai, số theo chủ đề', r.quizN === 3 && r.quizOk === 1 && r.cat === 4 && r.wrong === 2, r);
  ok('bị từ chối thật: cộng trả lại rồi gửi lần sau, không mất', r.examN === 1 && r.pend === '{}', r);
  await p.close();

  ok('không có lỗi trang', !errs.length, errs);
  await b.close(); console.log(`\n${pass} đạt, ${fail} lỗi`); process.exit(fail ? 1 : 0);
})();
