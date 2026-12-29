// Kiểm thử các lỗi bảo mật / dữ liệu đã sửa: chèn mã qua mã báo lỗi và tên chủ đề, escapeHtml thoát dấu nháy,
// nhập JSON (file null, mã trùng câu có sẵn), saveQuestions báo đúng khi bộ nhớ đầy, uid đủ dài,
// đề thi cân chủ đề (3000 đề), ảnh câu hỏi dài, tìm kiếm chuẩn hoá NFC.
// Firestore giả lập trong bộ nhớ. Chạy: NODE_PATH=<thư mục có playwright> node tools/app-test/admin-xss.test.cjs
const { chromium } = require('playwright'); const path = require('path');
const docs = path.resolve(__dirname, '../../docs'), url = 'file://' + docs + '/index.html';
let pass = 0, fail = 0; const ok = (n, c, x) => { c ? pass++ : fail++; console.log(c ? 'ok  ' : 'LỖI', n, c ? '' : JSON.stringify(x).slice(0, 900)); };
const EVIL_ID = "x');window.__pwn=1;('";
const EVIL_ID2 = '"><img src=x onerror="window.__pwn2=1">';
const EVIL_CAT = "An toàn')+(window.__pwn3=1)+('";
(async () => {
  const b = await chromium.launch(), errs = [];
  async function page(opt = {}) {
    const cx = await b.newContext({ viewport: { width: 380, height: 820 }, deviceScaleFactor: 1 });
    await cx.route(/^https?:/, (r) => r.abort());
    const p = await cx.newPage(); await p.addInitScript(() => document.addEventListener('DOMContentLoaded', () => document.head.insertAdjacentHTML('beforeend', '<style>#dd-nen{display:none !important}</style>'))); p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(url); await p.waitForTimeout(200);
    await p.evaluate((opt) => {
      window.__writes = []; window.__deleted = []; window.__toasts = [];
      const st = showToast; window.showToast = (m) => { window.__toasts.push(m); st(m); };
      window.firebase = { firestore: { FieldValue: { serverTimestamp: () => 'TS', increment: (x) => ({ inc: x }) }, Timestamp: { fromDate: (d) => d } } };
      const reports = (opt.reports || []).map((r) => ({ id: r.id, data: () => Object.assign({ ts: { toMillis: () => Date.now() - 60000 } }, r) }));
      const col = (c) => {
        const q = { get: async () => (c === 'reports' ? { empty: !reports.length, docs: reports, size: reports.length } : { empty: true, docs: [], size: 0 }), onSnapshot: () => () => {}, where() { return q; }, orderBy() { return q; }, limit() { return q; },
          doc: (id) => ({ id, set: async (d, o) => { window.__writes.push({ c, id, d, o }); }, get: async () => ({ exists: false }), onSnapshot: () => () => {}, update: async () => {}, delete: async () => { window.__deleted.push({ c, id }); } }),
          add: async (d) => { window.__writes.push({ c, add: true, d }); return { id: 'auto' }; } };
        return q;
      };
      fbDb = { collection: col, runTransaction: async () => {}, batch: () => ({ set: (r, d) => window.__writes.push({ batch: true, d }), commit: async () => {} }) };
      session = { uid: 'u1', name: 'Thử', role: opt.admin ? 'admin' : 'member', email: 'a@x.com' }; enterApp();
    }, opt);
    return p;
  }

  // 1) Báo lỗi có mã độc trong id: màn quản trị không chạy mã, nút Xoá xoá đúng id
  let p = await page({ admin: true, reports: [
    { id: EVIL_ID, qid: 'g1', q: 'Câu 1', note: 'sai đáp án', name: 'NV', uid: 'u2' },
    { id: EVIL_ID2, qid: 'g2', q: 'Câu 2', note: 'sai chính tả', name: '<b>NV</b>', uid: 'u3' }] });
  await p.evaluate(() => switchTab('accounts')); await p.waitForTimeout(500);
  let r = await p.evaluate(() => { const box = document.getElementById('rp-list'); return { n: box.querySelectorAll('.rp-del').length, inline: box.querySelectorAll('[onclick]').length, img: box.querySelectorAll('img').length, ids: [...box.querySelectorAll('.rp-del')].map((x) => x.dataset.id), html: box.innerHTML.slice(0, 400) }; });
  ok('báo lỗi: hiện 2 nút Xoá, không còn onclick nội tuyến, không chèn được thẻ', r.n === 2 && r.inline === 0 && r.img === 0, r);
  ok('data-id giữ nguyên mã gốc', r.ids[0] === EVIL_ID && r.ids[1] === EVIL_ID2, r.ids);
  await p.click('#rp-list .rp-del >> nth=0'); await p.waitForTimeout(150);
  await p.click('#rp-list .rp-del >> nth=1'); await p.waitForTimeout(150);
  r = await p.evaluate(() => ({ pwn: window.__pwn, pwn2: window.__pwn2, del: window.__deleted }));
  ok('bấm Xoá: mã độc không chạy, xoá đúng tài liệu', r.pwn === undefined && r.pwn2 === undefined && r.del.length === 2 && r.del[0].id === EVIL_ID && r.del[1].id === EVIL_ID2 && r.del.every((d) => d.c === 'reports'), r);
  // lời xác nhận xoá tài khoản ở chế độ mở
  r = await p.evaluate(async () => {
    accountsList = [{ email: 'b@x.com', role: 'member', active: true, name: 'B' }]; accessOpenMode = true; drawAccounts();
    document.querySelector('#acc-list button[data-act="delete"]').click(); await new Promise((s) => setTimeout(s, 50));
    const t1 = document.getElementById('confirm-modal-text').textContent; resolveConfirm(false);
    accessOpenMode = false; drawAccounts();
    document.querySelector('#acc-list button[data-act="delete"]').click(); await new Promise((s) => setTimeout(s, 50));
    const t2 = document.getElementById('confirm-modal-text').textContent; resolveConfirm(false);
    return { t1, t2 };
  });
  ok('xoá tài khoản: chế độ mở nói rõ vẫn đăng nhập được, chỉ Khoá mới chặn', /VẪN đăng nhập được/.test(r.t1) && /Khoá/.test(r.t1) && /không đăng nhập được nữa/.test(r.t2), r);
  await p.close();

  // 2) Tên chủ đề có mã độc
  p = await page({ admin: true });
  r = await p.evaluate(({ EVIL_CAT }) => {
    const good = Object.assign({}, questions[0], { id: 'zz1' });
    return {
      evilCat: validQuestion(Object.assign({}, good, { category: EVIL_CAT })),
      evilDiff: validQuestion(Object.assign({}, good, { difficulty: "tb'><x" })),
      cuckho: validQuestion(Object.assign({}, good, { difficulty: 'cuckho' })),
      noCat: validQuestion(Object.assign({}, good, { category: undefined, difficulty: undefined })),
      good: validQuestion(good),
      merged: applyDelta(questions.slice(0, 2), [Object.assign({}, good, { category: EVIL_CAT })], { [questions[0].id]: { category: EVIL_CAT } }, []).map((q) => q.category),
    };
  }, { EVIL_CAT });
  ok('validQuestion: chặn chủ đề ngoài danh sách và độ khó lạ', !r.evilCat && !r.evilDiff && !r.cuckho && r.noCat && r.good, r);
  ok('applyDelta bỏ câu / bản sửa có chủ đề lạ', r.merged.length === 2 && !r.merged.includes(EVIL_CAT), r.merged);
  // nút "Luyện chủ đề yếu nhất" với tên chủ đề độc (ví dụ dữ liệu cũ trong tiến độ học)
  r = await p.evaluate(({ EVIL_CAT }) => {
    window.__practice = null; window.startCategoryPractice = (c) => { window.__practice = c; };
    window.loadStats = () => ({ n: 20, c: 10, days: [], cats: { [EVIL_CAT]: { n: 10, c: 1 }, 'Biến tần': { n: 10, c: 9 } } });
    renderStatsPanel();
    const btn = document.querySelector('#stats-body .st-weak');
    const inline = btn && btn.getAttribute('onclick');
    btn && btn.click();
    return { has: !!btn, inline, practice: window.__practice, pwn3: window.__pwn3 };
  }, { EVIL_CAT });
  ok('nút luyện chủ đề yếu: không onclick nội tuyến, không chạy mã, truyền đúng tên', r.has && r.inline === null && r.practice === EVIL_CAT && r.pwn3 === undefined, r);
  // escapeHtml thoát " và ' (dùng trong value="…")
  r = await p.evaluate(() => {
    const e = escapeHtml(`a"b'c<d>&`);
    const div = document.createElement('div'); div.innerHTML = `<input value="${escapeHtml('x" autofocus onfocus="window.__pwn4=1')}">`;
    return { e, attrs: div.firstChild.getAttributeNames(), v: div.firstChild.value };
  });
  ok('escapeHtml thoát cả " và \'', r.e === 'a&quot;b&#39;c&lt;d&gt;&amp;' && r.attrs.join() === 'value' && r.v === 'x" autofocus onfocus="window.__pwn4=1', r);
  // ô chọn chủ đề trong tab Học: tên có dấu " vẫn đúng giá trị
  r = await p.evaluate(() => {
    const q0 = Object.assign({}, questions[0], { id: 'zzq', category: 'Ch"ủ đề' }); questions.push(q0);
    renderLearnBox(); const opts = [...document.querySelectorAll('#learn-cat option')].map((o) => o.value);
    questions.pop(); renderLearnBox(); return opts;
  });
  ok('ô chọn chủ đề tab Học: value đúng với tên có dấu "', r.includes('Ch"ủ đề'), r);
  // id câu chỉ có chữ/số/-/_ ; uid đủ dài
  r = await p.evaluate(() => { const a = Array.from({ length: 2000 }, uid); return { len: Math.min(...a.map((x) => x.length)), re: a.every((x) => /^[A-Za-z0-9_-]{1,60}$/.test(x)), uniq: new Set(a).size, rnd: a[0].slice(-12) }; });
  ok('uid(): ≥10 ký tự ngẫu nhiên, hợp lệ, không trùng', r.len >= 'q'.length + 13 + 10 && r.re && r.uniq === 2000 && /^[a-z0-9]{12}$/.test(r.rnd), r);
  // Quản lý câu hỏi: nút Sửa / Xoá không dùng onclick nội tuyến
  r = await p.evaluate(() => { switchTab('manage'); renderManage(); const w = document.getElementById('manage-list'); return { inline: w.querySelectorAll('[onclick]').length, btn: w.querySelectorAll('[data-act="edit"]').length }; });
  ok('Quản lý câu hỏi: nút Sửa/Xoá gắn sự kiện, không onclick nội tuyến', r.inline === 0 && r.btn > 0, r);
  r = await p.evaluate(() => { document.querySelector('#manage-list [data-act="edit"]').click(); const open = document.getElementById('edit-backdrop').classList.contains('show'); const id = editingId; closeEdit(); return { open, id, first: manageFilteredCache[0].id }; });
  ok('bấm Sửa mở đúng câu', r.open && r.id === r.first, r);
  // tìm kiếm chuẩn hoá NFC
  r = await p.evaluate(() => {
    const q = Object.assign({}, questions[0], { id: 'zznfd', question: 'Kiểm tra Điện áp ngưỡng'.normalize('NFD') + ' QZX', options: ['a', 'b', 'c', 'd'] }); questions.push(q);
    const inp = document.getElementById('manage-search');
    inp.value = 'ĐIỆN ÁP NGƯỠNG'.normalize('NFC'); renderManage(); const a = manageFilteredCache.some((x) => x.id === 'zznfd');
    inp.value = 'điện áp ngưỡng qzx'.normalize('NFD'); renderManage(); const b2 = manageFilteredCache.some((x) => x.id === 'zznfd');
    inp.value = ''; questions.pop(); renderManage(); return { a, b2 };
  });
  ok('tìm kiếm Quản lý câu hỏi: NFC/NFD, không phân biệt hoa thường', r.a && r.b2, r);
  await p.close();

  // 3) Nhập JSON
  const imp = async (p, obj, confirm = true) => {
    await p.evaluate(() => { window.__toasts = []; });
    await p.setInputFiles('#import-file-input', { name: 'd.json', mimeType: 'application/json', buffer: Buffer.from(typeof obj === 'string' ? obj : JSON.stringify(obj)) });
    await p.waitForTimeout(200);
    const c = await p.evaluate(() => document.getElementById('confirm-modal-backdrop').classList.contains('show') ? document.getElementById('confirm-modal-text').textContent : null);
    if (c !== null) { await p.evaluate((y) => resolveConfirm(y), confirm); await p.waitForTimeout(200); }
    return { confirm: c, toasts: await p.evaluate(() => window.__toasts.slice()) };
  };
  for (const mode of ['local', 'shared']) {
    p = await page({ admin: true });
    await p.evaluate((mode) => { switchTab('manage'); if (mode === 'shared') { qSyncMode = 'shared'; dbNS = fbDb; } window.__writes = []; }, mode);
    r = await imp(p, 'null');
    ok(`[${mode}] file chỉ có null: báo rõ, không lỗi trang`, r.confirm === null && r.toasts.some((t) => /không phải dữ liệu câu hỏi/.test(t)), r);
    r = await imp(p, '42');
    ok(`[${mode}] file là số: báo rõ`, r.toasts.some((t) => /không phải dữ liệu câu hỏi/.test(t)), r);
    const base = await p.evaluate(() => { const q = DEFAULT_QUESTIONS[0]; return { id: q.id, cat: q.category, n: questions.length }; });
    const dup = { id: base.id, category: 'Biến tần', difficulty: 'kho', question: 'Câu sửa qua file JSON', options: ['A1', 'B1', 'C1', 'D1'], correct: 2, explanation: 'gt' };
    const fresh = { id: 'qnew123456', category: 'Lắp đặt', difficulty: 'de', question: 'Câu mới qua file JSON', options: ['a', 'b', 'c', 'd'], correct: 1 };
    const evil = { id: 'qevil1', category: EVIL_CAT, difficulty: 'tb', question: 'x', options: ['a', 'b', 'c', 'd'], correct: 0 };
    r = await imp(p, { type: 'hmt-quiz-delta', custom: [dup, fresh, evil], edits: {}, deletes: ['khong_co_cau_nay'] });
    ok(`[${mode}] xác nhận đếm đúng: 1 mới, 1 sửa (mã trùng câu gốc), 0 xoá`, /Nhập 1 câu mới, 1 câu sửa, 0 câu xoá/.test(r.confirm || ''), r);
    ok(`[${mode}] báo bỏ qua câu có chủ đề lạ`, r.toasts.some((t) => /Bỏ qua 1 câu/.test(t)), r.toasts);
    if (mode === 'shared') {
      const w = await p.evaluate(() => window.__writes.map((x) => ({ c: x.c, id: x.id, cat: x.d && x.d.category })));
      ok('[shared] mã trùng câu gốc ghi vào question_edits, câu mới vào custom_questions', w.length === 2 && w.some((x) => x.c === 'question_edits' && x.id === base.id) && w.some((x) => x.c === 'custom_questions' && x.id === 'qnew123456') && !w.some((x) => x.c === 'custom_questions' && x.id === base.id), w);
      // giả lập máy chủ trả về dữ liệu vừa ghi rồi gộp như app
      r = await p.evaluate((bid) => { window.__writes.forEach((x) => { if (x.c === 'question_edits') qSyncEdits[x.id] = x.d; if (x.c === 'custom_questions') qSyncCustom[x.id] = x.d; }); recomputeQuestions(); const q = questions.find((y) => y.id === bid); return { q: q.question, cat: q.category, n: questions.length, fresh: !!questions.find((y) => y.id === 'qnew123456') }; }, base.id);
    } else {
      r = await p.evaluate((bid) => { const q = questions.find((y) => y.id === bid); const d = JSON.parse(localStorage.getItem('quiz-app-questions-delta-v1')); return { q: q.question, cat: q.category, n: questions.length, fresh: !!questions.find((y) => y.id === 'qnew123456'), edit: !!d.edits[bid], custom: d.custom.map((x) => x.id) }; }, base.id);
    }
    ok(`[${mode}] kết quả thật: câu gốc được sửa, câu mới được thêm, tổng +1`, r.q === 'Câu sửa qua file JSON' && r.cat === 'Biến tần' && r.fresh && r.n === base.n + 1 && (mode === 'shared' || (r.edit && r.custom.join() === 'qnew123456')), r);
    ok(`[${mode}] thông báo đúng số câu có tác dụng`, (await p.evaluate(() => window.__toasts.slice())).some((t) => /Đã nhập 1 câu mới, 1 câu sửa, 0 câu xoá/.test(t)), await p.evaluate(() => window.__toasts.slice()));
    if (mode === 'local') {
      r = await p.evaluate((bid) => { loadQuestions(); const q = questions.find((y) => y.id === bid); return { q: q.question, orig: DEFAULT_QUESTIONS[0].question }; }, base.id);
      ok('[local] mở lại app (loadQuestions): bản sửa câu gốc vẫn còn, DEFAULT_QUESTIONS không bị đụng', r.q === 'Câu sửa qua file JSON' && r.orig !== r.q, r);
      r = await p.evaluate(() => { const id = DEFAULT_QUESTIONS[5].id; openEdit(id); document.getElementById('e-question').value = 'Sửa tay trên máy'; saveEdit(); loadQuestions(); return { q: questions.find((y) => y.id === id).question, orig: DEFAULT_QUESTIONS[5].question }; });
      ok('[local] sửa câu gốc bằng tay rồi mở lại app: vẫn giữ bản sửa', r.q === 'Sửa tay trên máy' && r.orig !== r.q, r);
    }
    r = await imp(p, { custom: [await p.evaluate(() => DEFAULT_QUESTIONS[9])] });
    ok(`[${mode}] câu giống hệt câu gốc: không tính là sửa`, r.confirm === null && r.toasts.some((t) => /không có câu nào nhập được/.test(t)), r);
    r = await imp(p, { custom: [], edits: {}, deletes: ['khong_co_cau_nay'] });
    ok(`[${mode}] chỉ xoá câu không có: báo không có gì nhập được`, r.confirm === null && r.toasts.some((t) => /không có câu nào nhập được/.test(t)), r);
    await p.close();
  }
  // saveQuestions trả false khi bộ nhớ đầy, nơi gọi không báo "đã lưu"
  p = await page({ admin: true });
  r = await p.evaluate(() => {
    const orig = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === 'quiz-app-questions-delta-v1') { const e = new Error('full'); e.name = 'QuotaExceededError'; throw e; } return orig.call(this, k, v); };
    window.__toasts = []; const a = saveQuestions();
    applyDeltaLocally([{ id: 'qfull1', category: 'Lắp đặt', difficulty: 'de', question: 'q', options: ['a', 'b', 'c', 'd'], correct: 0 }], {}, []);
    const t = window.__toasts.slice(); Storage.prototype.setItem = orig; const b2 = saveQuestions();
    return { a, b2, t };
  });
  ok('saveQuestions: false khi bộ nhớ đầy (và báo lỗi), true khi lưu được', r.a === false && r.b2 === true && r.t.every((x) => /bộ nhớ đầy/.test(x)), r);

  // 4) Đề thi cân theo chủ đề
  r = await p.evaluate(() => {
    const want = { de: { de: 20, tb: 14, kho: 6 }, kho: { de: 8, tb: 16, kho: 16 } };
    const res = { n: 0, bad: [], minS: 99, minC: 99 };
    const mins = examTopicMins(questions.filter((q) => ['de', 'tb', 'kho'].includes(q.difficulty || 'tb')));
    for (let t = 0; t < 3000; t++) {
      const lv = t % 2 ? 'kho' : 'de', e = buildExam(lv, 40), by = {}, d = { de: 0, tb: 0, kho: 0 };
      e.forEach((q) => { by[q.category] = (by[q.category] || 0) + 1; d[q.difficulty || 'tb']++; });
      const why = [];
      if (e.length !== 40) why.push('len');
      if (new Set(e.map((q) => q.id)).size !== 40) why.push('id');
      if (new Set(e.map((q) => q.group || q.id)).size !== 40) why.push('group');
      if (d.de !== want[lv].de || d.tb !== want[lv].tb || d.kho !== want[lv].kho) why.push('diff ' + JSON.stringify(d));
      res.minS = Math.min(res.minS, by['An toàn điện'] || 0);
      for (const c in mins) res.minC = Math.min(res.minC, by[c] || 0);
      if (why.length && res.bad.length < 5) res.bad.push(why.join(','));
      res.n++;
    }
    res.cats = Object.keys(mins).length; res.mins = mins['An toàn điện'];
    return res;
  });
  ok('3000 đề từ ngân hàng thật: đủ 40, không trùng mã/nhóm, đúng tỉ lệ 20/14/6 và 8/16/16, An toàn điện ≥6, mỗi chủ đề ≥2', r.n === 3000 && !r.bad.length && r.minS >= 6 && r.minC >= 2 && r.cats >= 11, r);
  r = await p.evaluate(() => {
    const keep = questions; const extra = [];
    for (let c = 0; c < 25; c++) for (let i = 0; i < 3; i++) extra.push({ id: `zc${c}_${i}`, group: `zc${c}_${i}`, category: 'Chủ đề tự tạo ' + c, difficulty: ['de', 'tb', 'kho'][i], question: 'q', options: ['a', 'b', 'c', 'd'], correct: 0 });
    questions = keep.concat(extra);
    const mins = examTopicMins(questions);
    let minS = 99, bad = 0;
    for (let t = 0; t < 600; t++) { const lv = t % 2 ? 'kho' : 'de', e = buildExam(lv, 40); minS = Math.min(minS, e.filter((q) => q.category === 'An toàn điện').length); if (e.length !== 40 || new Set(e.map((q) => q.group || q.id)).size !== 40) bad++; }
    questions = keep; return { minS, bad, custom: mins['Chủ đề tự tạo 0'] };
  });
  ok('25 chủ đề tự tạo × 3 câu: An toàn điện vẫn ≥6, đề vẫn đủ 40', r.minS >= 6 && !r.bad, r);
  r = await p.evaluate(() => {
    const pool = [{ id: 'a1', group: 'G', category: 'Lắp đặt' }, { id: 'a2', group: 'G', category: 'Lắp đặt' }, { id: 'a3', group: 'G', category: 'Lắp đặt' }, { id: 'b1', category: 'Biến tần' }];
    return examTopicMins(pool);
  });
  ok('examTopicMins đếm theo nhóm câu', r['Lắp đặt'] === 1 && r['Biến tần'] === 1, r);

  // 5) Ảnh câu hỏi dài: giới hạn cạnh, dưới ~900 KB
  const shot = async (w, h, noise) => p.evaluate(async ({ w, h, noise }) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
    if (noise) { const im = x.createImageData(w, h); for (let i = 0; i < im.data.length; i++) im.data[i] = (Math.random() * 256) | 0; x.putImageData(im, 0, 0); }
    else { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#f80'); g.addColorStop(1, '#08f'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#000'; for (let y = 0; y < h; y += 40) x.fillText('Dòng chữ thử ' + y, 10, y + 20); }
    const blob = await new Promise((s) => c.toBlob(s, 'image/png'));
    const file = new File([blob], 'a.png', { type: 'image/png' });
    pendingMedia.f = null; window.__toasts = [];
    handleMediaSelect({ target: { files: [file], value: 'x' } }, 'f');
    for (let i = 0; i < 100 && !pendingMedia.f && !window.__toasts.length; i++) await new Promise((s) => setTimeout(s, 100));
    const m = pendingMedia.f; if (!m) return { none: true, toasts: window.__toasts };
    const im2 = new Image(); im2.src = m.data; await im2.decode();
    return { len: m.data.length, w: im2.width, h: im2.height, valid: safeMediaSrc(m.data) !== '' };
  }, { w, h, noise });
  r = await shot(1200, 9000, false);
  ok('ảnh dài 1200×9000: thu về cao ≤1600, rộng ≤900, < 900 KB', !r.none && r.h <= 1600 && r.w <= 900 && r.len <= 900 * 1024 && r.valid, r);
  r = await shot(900, 1600, true);
  ok('ảnh nhiễu 900×1600 (khó nén nhất): vẫn < 900 KB hoặc báo rõ', r.none ? r.toasts.some((t) => /quá lớn/.test(t)) : r.len <= 900 * 1024, r);
  r = await shot(400, 300, false);
  ok('ảnh nhỏ giữ nguyên kích thước', r.w === 400 && r.h === 300, r);
  await p.close();

  ok('không có lỗi trang', !errs.length, errs);
  await b.close(); console.log(`\n${pass} đạt, ${fail} lỗi`); process.exit(fail ? 1 : 0);
})();
