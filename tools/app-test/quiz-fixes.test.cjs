// Kiểm thử các lỗi phần làm bài: hẹn giờ tự chuyển câu, nộp điểm hai lần, đồng hồ theo giờ thật,
// chế độ Học "Hiện đáp án", tiếp tục bài đã trả lời hết, giữ màn kết quả thi, bảng xếp hạng ẩn danh, CSV, nhạc nền.
// Firestore giả lập trong bộ nhớ, đồng hồ trang do Playwright điều khiển.
// Chạy: NODE_PATH=<thư mục có playwright> node tools/app-test/quiz-fixes.test.cjs
const { chromium } = require('playwright'); const path = require('path');
const url = 'file://' + path.resolve(__dirname, '../../docs/index.html');
let pass = 0, fail = 0; const ok = (n, c, x) => { c ? pass++ : fail++; console.log(c ? 'ok  ' : 'LỖI', n, c ? '' : JSON.stringify(x)); };
(async () => {
  const b = await chromium.launch(), errs = [];
  const init = (p, opt = {}) => p.evaluate((opt) => {
    window.__writes = window.__writes || [];
    window.firebase = { firestore: { FieldValue: { serverTimestamp: () => 'TS', increment: (x) => x }, Timestamp: { fromDate: (d) => d, fromMillis: (m) => m } } };
    const mk = (c) => { const q = { get: async () => ({ docs: [], size: 0 }), onSnapshot: () => () => {}, where() { return q; }, orderBy() { return q; }, limit() { return q; },
      doc: (id) => ({ id, set: async (d) => { window.__writes.push({ c, id, d }); }, get: async () => ({ exists: false }), onSnapshot: () => () => {}, update: async () => {}, delete: async () => {} }) }; return q; };
    fbDb = { collection: mk, runTransaction: async () => {}, batch: () => ({ set() {}, commit: async () => {} }) };
    session = { uid: 'u1', name: 'Thử', role: opt.admin ? 'admin' : 'member', email: 'a@x.com' }; enterApp();
    window.showConfirmText = () => document.getElementById('confirm-modal-backdrop').classList.contains('show');
  }, opt);
  async function page(opt) {
    const cx = await b.newContext({ viewport: { width: 400, height: 850 }, deviceScaleFactor: 1 });
    await cx.route(/^https?:/, (r) => r.abort());
    const p = await cx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
    await p.clock.install();
    await p.goto(url); await p.clock.runFor(300); await init(p, opt); await p.clock.runFor(100); return p;
  }
  const writes = (p, c) => p.evaluate((c) => window.__writes.filter((w) => w.c === c).length, c);
  const shown = (p, id) => p.evaluate((id) => document.getElementById(id).style.display === 'block', id);
  const setCount = (p, n) => p.evaluate((n) => { const s = document.getElementById('setup-count'); if (![...s.options].some((o) => o.value === String(n))) s.add(new Option(String(n), String(n))); s.value = String(n); }, n);
  const forceTimeout = async (p) => { await p.evaluate(() => { if (typeof qDeadlineIdx === 'number') qDeadline = Date.now(); else timeLeft = 1; }); await p.clock.runFor(1100); };

  // 1) Hết giờ một câu rồi chuyển tab: không chạy ngầm, không nộp điểm
  let p = await page();
  await setCount(p, 10); await p.evaluate(() => startQuiz()); await forceTimeout(p);
  let r = await p.evaluate(() => [answers.length, !!timeoutAdvance]);
  ok('hết giờ câu 1: ghi bỏ trống, có hẹn tự chuyển', r[0] === 1 && r[1], r);
  await p.evaluate(() => switchTab('leaderboard')); await p.clock.runFor(10 * 60000);
  r = await p.evaluate(() => [currentIndex, answers.length, timeoutAdvance, document.getElementById('quiz-result').style.display]);
  ok('chuyển tab: bài không chạy ngầm, không tự kết thúc', r[0] === 0 && r[1] === 1 && r[2] === null && r[3] !== 'block', r);
  ok('chuyển tab: không nộp điểm lên bảng xếp hạng', (await writes(p, 'results')) === 0);
  await p.evaluate(() => { switchTab('quiz'); startQuiz(); }); await forceTimeout(p); await p.evaluate(() => backToSetup()); await p.clock.runFor(60000);
  ok('về màn chọn đề: huỷ hẹn tự chuyển câu', await p.evaluate(() => currentIndex === 0 && timeoutAdvance === null && document.getElementById('quiz-play').style.display === 'none'));

  // 2) + 7) Kết thúc sớm khi câu vừa làm hết giờ: chỉ một lần, không lên bảng xếp hạng, vòng tròn theo đủ đề
  await setCount(p, 20); await p.evaluate(() => { startQuiz(); for (let i = 0; i < 9; i++) { selectAnswer(quizOrder[currentIndex].correct); nextQuestion(); } });
  await forceTimeout(p); await p.evaluate(() => finishEarly()); await p.clock.runFor(20000);
  r = await p.evaluate(() => [document.getElementById('result-fraction').textContent, document.getElementById('result-pct').textContent, document.getElementById('result-msg').textContent, quizOrder.length]);
  ok('kết thúc sớm 9/20: hiện 9/20 = 45%, bỏ trống 10', r[0] === '9/20' && r[1] === '45%' && /bỏ trống 10/.test(r[2]) && r[3] === 20, r);
  ok('kết thúc sớm: không ghi bảng xếp hạng dù có hẹn giờ', (await writes(p, 'results')) === 0);
  ok('kết thúc sớm: màn kết quả không bị chấm lại', await p.evaluate(() => quizDone && document.getElementById('quiz-result').style.display === 'block'));

  // 3) Hết giờ thi khi hộp "Nộp bài" đang mở: nộp một lần, hộp đóng
  await p.evaluate(() => { window.__vib = []; navigator.vibrate = (x) => { window.__vib.push(JSON.stringify(x)); return true; }; switchTab('quiz'); startExam('de'); const q = quizOrder[0]; selectAnswer(q.correct); nextQuestion(); selectAnswer((quizOrder[1].correct + 1) % 4); nextQuestion(); confirmFinishEarly(); });
  ok('hộp xác nhận nộp bài đang mở', await p.evaluate(() => showConfirmText()));
  await p.evaluate(() => { examDeadline = Date.now() - 1; }); await p.clock.runFor(1500);
  r = await p.evaluate(() => [showConfirmText(), document.getElementById('quiz-result').style.display]);
  ok('hết giờ thi: đóng hộp xác nhận, hiện kết quả', !r[0] && r[1] === 'block', r);
  await p.evaluate(() => { resolveConfirm(true); finishEarly(); showResult(); }); await p.clock.runFor(1000);
  ok('điểm thi chỉ ghi một lần', (await writes(p, 'exam_results')) === 1, await writes(p, 'exam_results'));
  // 8) Rung khi thi: một kiểu cho cả đúng và sai
  r = await p.evaluate(() => window.__vib);
  ok('thi: rung giống nhau khi đúng/sai', r.length === 2 && r[0] === r[1], r);

  // 10) Hết giờ thi khi đang ở tab khác: quay lại vẫn thấy kết quả; bấm Làm bài giữa giờ thi thì hỏi
  await p.evaluate(() => { switchTab('quiz'); startExam('de'); selectAnswer(quizOrder[0].correct); nextQuestion(); switchTab('leaderboard'); });
  await p.evaluate(() => switchTab('quiz'));
  ok('quay lại tab Làm bài giữa giờ thi: vẫn đang thi', await shown(p, 'quiz-play') && await p.evaluate(() => !!examInterval));
  await p.evaluate(() => { switchTab('leaderboard'); examDeadline = Date.now() - 1; }); await p.clock.runFor(1500);
  await p.evaluate(() => switchTab('quiz'));
  ok('hết giờ thi ở tab khác: quay lại vẫn thấy kết quả', await shown(p, 'quiz-result') && (await writes(p, 'exam_results')) === 2);
  await p.evaluate(() => { switchTab('leaderboard'); switchTab('quiz'); });
  ok('rời rồi quay lại: về màn chọn đề', await shown(p, 'quiz-setup'));
  await p.evaluate(() => { startExam('de'); selectAnswer(quizOrder[0].correct); nextQuestion(); switchTab('quiz'); });
  ok('bấm Làm bài giữa giờ thi: hỏi trước, chưa bỏ bài', await p.evaluate(() => showConfirmText()) && await shown(p, 'quiz-play'));
  await p.evaluate(() => resolveConfirm(false)); await p.clock.runFor(50);
  ok('chọn Huỷ: vẫn thi tiếp', await shown(p, 'quiz-play') && await p.evaluate(() => !!examInterval));
  await p.evaluate(() => switchTab('quiz')); await p.evaluate(() => resolveConfirm(true)); await p.clock.runFor(50);
  r = await p.evaluate(() => [document.getElementById('quiz-setup').style.display, examInterval, document.getElementById('resume-row').style.display]);
  ok('chọn OK: về màn chọn đề, đồng hồ thi dừng, còn nút tiếp tục', r[0] === 'block' && r[1] === null && r[2] === 'block', r);
  await p.evaluate(() => { examDeadline = 0; }); await p.clock.runFor(3000);
  ok('bỏ bài thi: không tự nộp ngầm', (await writes(p, 'exam_results')) === 2);
  await p.evaluate(() => clearProgress());

  // 11) Ngân hàng dưới 40 câu: không tạo đề, báo đúng lý do
  r = await p.evaluate(() => { const keep = questions; questions = keep.slice(0, 30); startExam('de'); const t = document.getElementById('toast') ? document.getElementById('toast').textContent : document.body.innerText; const play = document.getElementById('quiz-play').style.display; questions = keep; return [t, play]; });
  ok('dưới 40 câu: không tạo đề, báo cần đủ 40', /cần đủ 40 câu/.test(r[0]) && r[1] !== 'block', r);

  // 4) Đồng hồ theo giờ thật, tiếp tục bài giữ hạn chót câu đang làm
  await setCount(p, 10); await p.evaluate(() => { startQuiz(); selectAnswer(quizOrder[0].correct); nextQuestion(); });
  const full = await p.evaluate(() => timeLeft);
  await p.clock.runFor(12000);
  r = await p.evaluate(() => { switchTab('leaderboard'); switchTab('quiz'); resumeQuiz(); return [currentIndex, timeLeft]; });
  ok('tiếp tục bài: giữ đồng hồ của câu đang làm, không cấp lại đủ giờ', r[0] === 1 && r[1] <= full - 11 && r[1] >= full - 13, { full, r });
  await p.evaluate(() => { switchTab('leaderboard'); }); await p.clock.runFor(60000);
  r = await p.evaluate(() => { switchTab('quiz'); resumeQuiz(); return [answers.length, answers[1] && answers[1].chosen, currentIndex]; });
  ok('tiếp tục khi câu đã quá hạn: tính là hết giờ', r[0] === 2 && r[1] === null && r[2] === 1, r);
  await p.evaluate(() => backToSetup());

  // 5) Học: "Hiện đáp án" ghi đúng chữ cái và đúng lời
  r = await p.evaluate(() => { startLearn('de'); const q = quizOrder[0]; const letter = optBtn(q.correct).querySelector('.bullet').textContent; learnReveal(); finishEarly(); const t = document.getElementById('review-list').innerText; return [letter, t]; });
  ok('Học, Hiện đáp án: chữ cái đúng như lúc học', r[1].includes('Đáp án đúng: ' + r[0] + '.'), r);
  ok('Học, Hiện đáp án: ghi "Bạn đã xem đáp án", không ghi hết giờ', /Bạn đã xem đáp án/.test(r[1]) && !/Hết giờ/.test(r[1]), r[1]);
  await p.evaluate(() => switchTab('quiz'));

  // 6) Xáo đáp án
  r = await p.evaluate(() => questions.filter((q) => q.options.some((o) => NO_SHUFFLE_RE.test(String(o)))).map((q) => q.id));
  ok('không bắt nhầm chữ tiếng Việt: 7 câu được xáo', !['tool252', 'hq71', 'hq360', 'hq489', 'hq530', 'hq765', 'hq848'].some((id) => r.includes(id)), r);
  ok('câu chọn ký hiệu A–D vẫn không xáo', ['img2_765', 'img2_767'].every((id) => r.includes(id)), r);

  // 9) Trả lời hết câu cuối rồi tắt app: mở lại vào thẳng kết quả, nộp đúng một lần
  await setCount(p, 10);
  const before = await writes(p, 'results');
  await p.evaluate(() => { startQuiz(); for (let i = 0; i < 10; i++) { selectAnswer(quizOrder[currentIndex].correct); if (i < 9) nextQuestion(); } });
  await p.reload(); await p.clock.runFor(300); await init(p); await p.clock.runFor(100);
  r = await p.evaluate(() => { switchTab('quiz'); return [document.getElementById('resume-row').style.display, document.getElementById('resume-btn').textContent]; });
  ok('mở lại: có nút xem kết quả bài đã làm xong', r[0] === 'block' && /Xem kết quả/.test(r[1]), r);
  await p.evaluate(() => { resumeQuiz(); resumeQuiz(); }); await p.clock.runFor(2000);
  r = await p.evaluate(() => [document.getElementById('quiz-result').style.display, document.getElementById('result-fraction').textContent]);
  ok('vào thẳng màn kết quả 10/10', r[0] === 'block' && r[1] === '10/10', r);
  ok('nộp bảng xếp hạng đúng một lần', (await writes(p, 'results')) === before + 1, await writes(p, 'results'));

  // 12) Bảng xếp hạng ẩn danh không lộ uid trên trang; 14) CSV chặn công thức
  const q = await page({ admin: true });
  r = await q.evaluate(() => {
    const now = Date.now(); lbRows = [{ id: 'x1', uid: 'secretUid9', name: ANON_NAME, pct: 80, score: 8, total: 10, level: '=1+1', ts: now }, { id: 'x2', uid: 'u1', name: '+Thử', pct: 70, score: 7, total: 10, level: 'Dễ', ts: now }];
    switchTab('leaderboard'); lbRows = lbRows.length ? lbRows : []; drawLeaderboard();
    const html = document.getElementById('lb-list').outerHTML; document.querySelector('#lb-list .lb-row.clickable').click();
    return [html.includes('secretUid9'), document.getElementById('lb-detail-backdrop').classList.contains('show'), document.getElementById('lb-detail-body').innerText];
  });
  ok('ẩn danh: trang không chứa uid', r[0] === false, r);
  ok('bấm dòng vẫn mở được chi tiết', r[1] && /câu/.test(r[2]), r);
  r = await q.evaluate(async () => { let blob = null; const o = URL.createObjectURL; URL.createObjectURL = (bl) => { blob = bl; return 'blob:x'; }; HTMLAnchorElement.prototype.click = () => {}; exportLeaderboardCsv(); URL.createObjectURL = o; return blob ? await blob.text() : ''; });
  ok('CSV: ô bắt đầu bằng = + được chặn công thức', r.includes('"\'=1+1"') && r.includes('"\'+Thử"') && !r.includes('",=1+1') , r.slice(0, 400));

  // 15) Nhạc nền nhớ lựa chọn tắt
  r = await q.evaluate(() => { const au = document.getElementById('bg-music'); au.pause(); musicOn = false; localStorage.setItem('quiz-app-music', '0'); autoStartMusic2(); return [musicOn, document.getElementById('bg-music').paused, localStorage.getItem('quiz-app-music'), document.getElementById('music-toggle').textContent]; });
  ok('đã tắt nhạc: đăng nhập lại không tự bật', r[0] === false && r[1] === true && r[2] === '0' && r[3] === '🔇', r);

  ok('không có lỗi JavaScript', !errs.length, errs);
  console.log('\nđạt', pass, ' lỗi', fail); await b.close(); process.exit(fail ? 1 : 0);
})();
