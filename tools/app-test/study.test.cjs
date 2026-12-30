// Kiểm thử ôn thông minh, lộ trình và đồng bộ tiến độ bằng trình duyệt, Firestore giả lập trong bộ nhớ.
// Chạy: NODE_PATH=<thư mục có playwright> node tools/app-test/study.test.cjs
const { chromium } = require('playwright'); const path = require('path');
const url = 'file://' + path.resolve(__dirname, '../../docs/index.html');
let pass = 0, fail = 0; const ok = (n, c, x) => { c ? pass++ : fail++; console.log(c ? 'ok  ' : 'LỖI', n, c ? '' : JSON.stringify(x)); };
(async () => {
  const b = await chromium.launch(), store = {}, errs = [];
  async function device(legacy, days = 0, shared = store) {
    const cx = await b.newContext({ viewport: { width: 400, height: 850 }, deviceScaleFactor: 1 });
    await cx.route(/^https?:/, (r) => r.abort());
    const p = await cx.newPage(); await p.addInitScript(() => document.addEventListener('DOMContentLoaded', () => document.head.insertAdjacentHTML('beforeend', '<style>#dd-nen{display:none !important}</style>'))); p.on('pageerror', (e) => errs.push(e.message));
    await p.exposeFunction('srvGet', (id) => shared[id] || null); await p.exposeFunction('srvSet', (id, v) => { if (shared.deny) throw new Error('deny'); shared[id] = v; });
    await p.addInitScript(({ legacy, days }) => {
      if (!sessionStorage.init) { sessionStorage.init = 1; for (const k in legacy) localStorage.setItem(k, JSON.stringify(legacy[k])); }
      window.__shift = days * 864e5; const D = Date, n = D.now.bind(D);
      window.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(n() + window.__shift); } static now() { return n() + window.__shift; } };
    }, { legacy: legacy || {}, days });
    await p.goto(url); await p.waitForTimeout(300);
    await p.evaluate(() => {
      window.firebase = { firestore: { FieldValue: { serverTimestamp: () => 'TS', increment: (x) => x } } };
      const none = { get: async () => ({ docs: [], size: 0 }), onSnapshot: () => () => {}, where() { return none; }, orderBy() { return none; }, limit() { return none; }, doc: (id) => ({ id, set: async () => {}, get: async () => ({ exists: false }) }) };
      fbDb = { collection: () => none, async runTransaction(fn) { let w = null, v; try { v = await fn({ get: async (r) => { const d = await srvGet(r.id); return { exists: !!d, data: () => d }; }, set: (r, d) => { w = [r.id, d]; } }); if (w) await srvSet(...w); } catch (e) { if (/deny/.test(e.message)) e.code = 'permission-denied'; throw e; } return v; } };
      session = { uid: 'u1', name: 'Thử', role: 'member', email: 'a@x.com' }; enterApp();
    });
    await p.evaluate(() => Study.sync()); return p;
  }
  const play = (p, code) => p.evaluate((code) => { const right = eval(code); let n = 0; while (document.getElementById('quiz-play').style.display === 'block' && n < 200) { const q = quizOrder[currentIndex]; selectAnswer(right(n) ? q.correct : (q.correct + 1) % 4); n++; nextQuestion(); } return [n, document.getElementById('result-msg').textContent]; }, code);
  const old = Object.entries(await (async () => { const p = await device({}, 0, {}); return p.evaluate(() => QUESTION_ALIAS); })())[0];

  // Máy A: dữ liệu kiểu cũ → chuyển sang, gộp mã câu cũ
  const A = await device({ 'hmt-learned-u1': [old[0], 'hq1'], 'hmt-wrong-u1': ['hq2'], 'hmt-star-u1': ['hq3'], 'hmt-stats-u1': { cats: { 'Biến tần': { n: 5, c: 4 } }, days: ['2026-12-25'], n: 5, c: 4 } });
  let r = await A.evaluate(() => ({ l: [...loadLearned()], w: Study.wrong(), s: loadStars(), st: loadStats(), due: duePool().length }));
  ok('chuyển dữ liệu cũ, mã câu gộp', r.l.includes(old[1]) && r.l.includes('hq1') && r.w[0] === 'hq2' && r.s[0] === 'hq3' && r.st.n === 5 && r.due === 1, r);
  ok('đã gửi lên tài khoản', !!store.u1 && JSON.parse(store.u1.q).hq1[0] === 1, store.u1);

  // Lộ trình
  ok('tuần 2 và bài kiểm tra đang khoá', await A.evaluate(() => { switchTab('learn'); const d = document.querySelectorAll('.path-wk'); return d.length === 4 && d[0].open && d[0].querySelector('.test').disabled && d[1].querySelector('.path-l').disabled; }));
  await A.evaluate(() => Path.startLesson(0, 0)); r = await play(A, 'n=>n>=5');
  ok('bài học đúng 10/15: chưa xong', r[0] === 15 && /10\/15/.test(r[1]) && /cần thuộc 12/.test(r[1]), r);
  await A.evaluate(() => retryLast()); r = await play(A, 'n=>true');
  ok('làm lại chỉ hỏi câu chưa thuộc, xong bài', r[0] === 5 && /xong bài/.test(r[1]), r);
  for (let i = 1; i < 5; i++) { await A.evaluate((i) => Path.startLesson(0, i), i); await play(A, 'n=>true'); }
  await A.evaluate(() => Path.startTest(0)); await A.evaluate(() => { const q = quizOrder[0]; selectAnswer(q.correct); finishEarly(); });
  r = await A.evaluate(() => [Study.pathGet('t1'), document.getElementById('result-msg').textContent]);
  ok('kết thúc sớm sau 1 câu đúng: không được tính đạt', r[0] === 5, r);
  await A.evaluate(() => Path.startTest(0)); r = await play(A, 'n=>n>=4');
  ok('kiểm tra 16/20 = 80%: đạt, mở tuần 2', r[0] === 20 && /đạt 80%/.test(r[1]) && await A.evaluate(() => { switchTab('learn'); return !document.querySelectorAll('.path-wk')[1].querySelector('.path-l').disabled; }), r);

  // Lịch 1-3-7: dời ngày
  const sched = await A.evaluate(() => {
    const id = 'hq50', at = (d) => { const base = window.__b === undefined ? (window.__b = window.__shift) : window.__b; window.__shift = base + d * 864e5; }, has = () => Study.dueIds().includes(id), out = [];
    Study.answered(id, false); out.push(has()); Study.answered(id, true); out.push(Study.wrong().includes(id), has());   // đúng ngay hôm đó: không lên bậc
    at(1); out.push(has()); Study.answered(id, true); out.push(has()); at(3); out.push(has()); at(4); out.push(has()); Study.answered(id, true);
    at(10); out.push(has()); at(11); out.push(has()); Study.answered(id, true); at(60); out.push(has()); at(0); return out;
  });
  ok('lịch ôn 1 → 3 → 7 ngày rồi thôi', JSON.stringify(sched) === JSON.stringify([false, false, false, true, false, false, true, false, true, false]), sched);
  await A.evaluate(() => Study.sync());
  const na = await A.evaluate(() => ({ l: loadLearned().size, n: loadStats().n, t: Study.pathGet('t1') }));

  // Máy B mới tinh: thấy lại tiến độ; hai máy cùng học thì cộng dồn
  const B = await device({});
  const nb = await B.evaluate(() => ({ l: loadLearned().size, n: loadStats().n, t: Study.pathGet('t1') }));
  ok('máy mới thấy đủ tiến độ', JSON.stringify(na) === JSON.stringify(nb), { na, nb });
  await A.evaluate(() => { recordStat({ category: 'X' }, true); Study.setLearned('hq60', true); }); await B.evaluate(() => { recordStat({ category: 'X' }, true); recordStat({ category: 'X' }, false); Study.setLearned('hq61', true); });
  await A.evaluate(() => Study.sync()); await B.evaluate(() => Study.sync()); await A.evaluate(() => { Study.setStar('hq62', true); return Study.sync(); });
  r = await A.evaluate(() => [loadStats().n, loadLearned().has('hq60') && loadLearned().has('hq61')]);
  ok('hai máy cùng học: cộng đủ, không mất', r[0] === na.n + 3 && r[1], { r, na });
  await A.evaluate(() => { Study.setStar('hq62', false); return Study.sync(); }); ok('bỏ đánh dấu không bị hiện lại', !(await A.evaluate(() => loadStars().includes('hq62'))));
  await A.reload(); ok('tải lại trang vẫn còn trên máy', await A.evaluate(() => { session = { uid: 'u1', name: 'x', role: 'member' }; return loadLearned().has('hq60'); }));

  // Ôn đến hạn bằng giao diện
  const C = await device({ 'hmt-wrong-u1': ['hq5', 'hq6', 'hq7'] }, 0, {});
  r = await C.evaluate(() => { const b = document.getElementById('btn-due-review'); return [b.style.display, b.textContent]; }); ok('nút ôn hiện ở màn Làm bài', r[0] === 'block' && /3 câu/.test(r[1]), r);
  await C.click('#btn-due-review'); r = await play(C, 'n=>true'); ok('ôn 3 câu đến hạn', r[0] === 3 && /3\/3/.test(r[1]) && /hết câu/.test(r[1]), r);
  await C.evaluate(() => Path.startLesson(0, 1)); await C.evaluate(() => { const q = quizOrder[0]; selectAnswer(q.correct); nextQuestion(); });
  r = await C.evaluate(async () => { const thoat = exitQuiz(); resolveConfirm(true); await thoat; switchTab('quiz'); const v = document.getElementById('resume-row').style.display; resumeQuiz(); return [v, quizTag && quizTag.t, currentIndex]; }); ok('bài lộ trình làm dở, tiếp tục được', r[0] === 'block' && r[1] === 'lesson' && r[2] === 1, r);
  await C.evaluate(() => startQuiz()); ok('vào luyện thường thì bỏ nhãn lộ trình', await C.evaluate(() => quizTag === null && !quizLearn));

  // Chưa dán luật
  const D = await device({ 'hmt-learned-u1': ['hq1'] }, 0, { deny: 1 });
  await D.evaluate(() => switchTab('learn')); ok('chưa dán luật: vẫn học được, có nhắc', await D.evaluate(() => /dán luật/.test(document.getElementById('study-sync').textContent) && loadLearned().has('hq1')));

  const g = await C.evaluate(() => { const c = (a) => a.reduce((m, q) => (m[q.difficulty] = (m[q.difficulty] || 0) + 1, m), {}); return { n: questions.length, bad: questions.filter((q) => q.options.length !== 4 || new Set(q.options).size < 4 || !(q.correct in q.options)).length, de: c(buildExam('de', 40)), kho: c(buildExam('kho', 40)), les: Path.WEEKS.flatMap((w) => w.lessons.map((l) => l[1].split(' ').filter((id) => questions.some((q) => q.id === id)).length)) }; });
  ok('ngân hàng 1.206 câu, đề thi đúng tỉ lệ', g.n === 1206 && !g.bad && g.de.de === 20 && g.de.tb === 14 && g.kho.kho === 16, g); ok('20 bài × 15 câu', g.les.length === 20 && g.les.every((n) => n === 15), g.les);
  if (process.env.SHOT) { await A.evaluate(() => 0); const p = await device({}, 1); await p.evaluate(() => switchTab('learn')); await p.waitForTimeout(500); await p.screenshot({ path: process.env.SHOT, fullPage: true }); }
  ok('không có lỗi JavaScript', !errs.length, errs);
  console.log('\nđạt', pass, ' lỗi', fail); await b.close(); process.exit(fail ? 1 : 0);
})();
