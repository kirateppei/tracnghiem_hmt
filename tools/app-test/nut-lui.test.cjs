// Nút quay lại của điện thoại (docs/lui.js): từng phần của app lùi về đâu, và chỉ thoát khi bấm hai lần liền ở trang chủ.
// Trang thật (docs/index.html) chạy trong jsdom, Firebase giả. Lịch sử trình duyệt được giả lập theo luật của Chrome Android:
//  - mục lịch sử thêm khi chưa có cú chạm mới (kể từ lần bấm quay lại gần nhất) thì nút quay lại bỏ qua, app thoát luôn;
//  - có cú chạm mới thì các mục của trang dùng lại được; history.back()/forward() từ mã trang không bị ảnh hưởng;
//  - đang toàn màn hình thì nút quay lại chỉ thoát toàn màn hình; có CloseWatcher thì nút quay lại đóng nó trước.
//  (chromium: docs/history_manipulation_intervention.md)
// Không thay được việc thử trên điện thoại thật.
// Chạy: NODE_PATH=<node_modules có jsdom, fake-indexeddb> node tools/app-test/nut-lui.test.cjs [thư-mục-docs]
const fs = require('fs'), path = require('path'), http = require('http');
const { JSDOM, VirtualConsole } = require('jsdom'), FDB = require('fake-indexeddb');
const docs = path.resolve(process.argv[2] || path.resolve(__dirname, '../../docs'));
const ngu = (ms) => new Promise((r) => setTimeout(r, ms));
let dat = 0, loi = 0; const ok = (n, c, x) => { c ? dat++ : loi++; console.log(c ? 'ok  ' : 'LỖI ', n, c ? '' : JSON.stringify(x)); };

const FB = `(function(){
  const nghe = []; let user = null, san = false;
  const rong = { docs: [], size: 0, empty: true, exists: false, data: () => undefined, metadata: {} };
  const nut = (duong) => new Proxy({}, { get: (_, k) => {
    if(k === 'then') return undefined;
    if(k === 'collection' || k === 'doc') return (id) => nut(duong + '/' + (id || 'moi'));
    if(k === 'id') return duong.split('/').pop();
    if(k === 'onSnapshot') return () => () => {};
    if(k === 'get') return async () => { const d = window.__db[duong.slice(1)]; return d ? { exists: true, data: () => d } : rong; };
    if(['set', 'update', 'delete', 'add', 'commit'].includes(k)) return async () => {};
    return () => nut(duong);
  } });
  const auth = { onAuthStateChanged: (f) => { nghe.push(f); setTimeout(() => { san = true; f(user); }, 10); }, signOut: async () => { __vao(null); }, get currentUser(){ return user; } };
  window.__vao = (u) => { user = u; if(san) nghe.forEach((f) => f(u)); };
  const d = nut(''), F = new Proxy(d, { get: (t, k) => (k === 'settings' ? () => {} : d[k]) });
  const A = () => auth; A.GoogleAuthProvider = function(){}; const Fs = () => F;
  Fs.FieldValue = { serverTimestamp: () => 0, increment: (n) => n, delete: () => 0, arrayUnion: () => 0 }; Fs.Timestamp = { now: () => ({ toMillis: () => 0 }), fromMillis: () => ({}), fromDate: () => ({}) }; Fs.FieldPath = { documentId: () => 'id' };
  window.firebase = { initializeApp(){}, auth: A, firestore: Fs };
})();`;

/* Lịch sử giả theo luật Chrome Android */
function mayGia(w, { cua = true, fs: coFs = true, cap = false } = {}) {
  const m = { muc: [{ state: null }], i: 0, bo: false, honored: false, active: false, thoat: 0, push: 0, cuas: [], app: null, full: null };
  const H = w.History.prototype, bao = () => setTimeout(() => { const e = new w.Event('popstate'); e.state = m.muc[m.i].state; w.dispatchEvent(e); }, 5);
  Object.defineProperty(H, 'state', { get: () => m.muc[m.i].state, configurable: true });
  H.pushState = (s) => { m.push++; m.muc.length = m.i + 1; m.muc.push({ state: s }); m.i++; if (!m.honored) m.bo = true; };
  H.replaceState = (s) => { m.muc[m.i].state = s; };
  H.back = () => { if (m.i > 0) { m.i--; bao(); } }; H.forward = () => { if (m.i < m.muc.length - 1) { m.i++; bao(); } };
  Object.defineProperty(w.navigator, 'userActivation', { get: () => ({ hasBeenActive: m.active }), configurable: true });
  if (cua) w.CloseWatcher = class { constructor() { m.cuas.push(this); } destroy() { m.cuas = m.cuas.filter((x) => x !== this); } };
  Object.defineProperty(w.document, 'fullscreenElement', { get: () => m.full, configurable: true });
  const doiFs = () => setTimeout(() => w.document.dispatchEvent(new w.Event('fullscreenchange')), 5);
  if (coFs) { w.Element.prototype.requestFullscreen = async function () { m.full = this; doiFs(); }; w.document.exitFullscreen = async () => { m.full = null; doiFs(); }; }
  if (cap) w.Capacitor = { isNativePlatform: () => true, Plugins: { App: { addListener: (t, f) => { if (t === 'backButton') m.app = f; }, exitApp: () => { m.thoat++; }, getInfo: async () => ({ version: '9' }) } } };
  /* một cú bấm nút quay lại của máy */
  m.bam = async (cho = 60) => {
    await ngu(260);   // hai cú bấm của người cách nhau hơn 1/4 giây; ngắn hơn mà báo từ hai đường thì lui.js coi là một
    if (m.app) m.app();
    else if (m.full) { m.full = null; doiFs(); }
    else if (m.cuas.length) { const c = m.cuas.pop(); if (c.onclose) c.onclose(); }
    else if (m.i > 0 && !m.bo) { m.i--; m.honored = false; bao(); }
    else m.thoat++;
    await ngu(cho);
  };
  /* một cú chạm vào màn hình */
  m.cham = async (e, cho = 30) => { m.active = m.honored = true; m.bo = false; e = e || w.document.body; e.dispatchEvent(new w.Event('pointerup', { bubbles: true })); e.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true })); await ngu(cho); };
  return m;
}

async function mo({ vao = true, admin = false, daDiemDanh = true, ...may } = {}) {
  const sv = http.createServer((q, r) => { const f = q.url.split('?')[0].slice(1); try { r.setHeader('Content-Type', 'text/javascript; charset=utf-8'); r.end(fs.readFileSync(path.join(docs, f))); } catch (e) { r.statusCode = 404; r.end(); } });
  await new Promise((k) => sv.listen(0, '127.0.0.1', k)); const goc = `http://127.0.0.1:${sv.address().port}/`;
  const errs = [], vc = new VirtualConsole(); vc.on('jsdomError', (e) => { if (!/Not implemented|Could not (load|parse)/.test(e.message)) errs.push(e.message); });
  const html = fs.readFileSync(docs + '/index.html', 'utf8').replace(/<script src="https:[^"]*app-compat\.js"><\/script>/, () => `<script>${FB}</script>`).replace(/<script src="https:[^"]*"><\/script>/g, '').replace(/<link [^>]*>|<(img|video|audio|source)\b[^>]*src="[^"]*"/g, (m, t) => (t ? `<${t}` : ''));
  let m;
  const dom = new JSDOM(html, { url: goc, runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, virtualConsole: vc, beforeParse(w) {
    w.__db = { 'allowed/a@x.com': { role: admin ? 'admin' : 'staff', name: 'Người Thử' } }; w.indexedDB = new FDB.IDBFactory(); w.IDBKeyRange = FDB.IDBKeyRange; w.PHIEU_GUI_URL = '';
    w.fetch = async () => { throw new Error('mất mạng'); };
    Object.assign(w, { AbortController, TextEncoder, TextDecoder, structuredClone, scrollTo() {}, matchMedia: (q) => ({ matches: /coarse|reduced-motion/.test(q), addEventListener() {}, addListener() {} }) });
    w.confirm = () => { throw new Error('không được dùng confirm() của trình duyệt'); };
    w.Element.prototype.scrollIntoView = () => {}; w.HTMLMediaElement.prototype.play = async () => {}; w.HTMLMediaElement.prototype.pause = () => {}; w.HTMLMediaElement.prototype.load = () => {};
    m = mayGia(w, may);
  } });
  const w = dom.window, $ = (s) => w.document.querySelector(s), js = (s) => w.eval(s);
  const doi = async (f, ms = 8000) => { for (const t = Date.now(); Date.now() - t < ms;) { try { if (f()) return true; } catch (e) {} await ngu(20); } return false; };
  await doi(() => w.document.readyState === 'complete');
  if (vao) { w.__vao({ uid: 'u1', email: 'a@x.com', displayName: 'Người Thử', photoURL: '' }); if (!await doi(() => !$('#app-main').classList.contains('hidden'))) throw new Error('không vào được app'); await ngu(700); }
  const tab = () => $('section.view.active').id.slice(5), hien = (s) => { const e = $(s); return !!e && e.classList.contains('show'); };
  const nhac = () => hien('#toast') && /lần nữa để thoát/.test($('#toast').textContent);
  const nha = () => tab() === 'quiz' && $('#quiz-setup').style.display !== 'none' && $('#quiz-play').style.display !== 'block' && $('#quiz-result').style.display !== 'block';
  if (vao && daDiemDanh) { await doi(() => hien('#dd-nen'), 3000); js('DiemDanh.dong()'); await ngu(30); }   // điểm danh rồi kết quả học tự hiện mỗi ngày một lần: đóng trước
  const bamTab = (t) => m.cham($(`nav.tabs [data-tab="${t}"]`), 120);
  return { w, m, $, js, doi, errs, tab, hien, nhac, nha, bamTab, tat: () => { w.close(); sv.close(); sv.closeAllConnections && sv.closeAllConnections(); } };
}

(async () => {
  let r, a, m;
  // ---------- Trang chủ ----------
  a = await mo(); m = a.m; await m.cham();
  await m.bam(); ok('trang chủ, bấm một lần: chưa thoát, có nhắc', !m.thoat && a.nhac() && a.nha(), m.thoat);
  await m.bam(); ok('bấm lần hai liền: thoát', m.thoat === 1);
  a.tat();
  a = await mo(); m = a.m; await m.cham();
  await m.bam(); await ngu(2600); ok('quá 2 giây: hết chờ thoát, app đứng lại mục canh', m.i === 1 && !m.thoat, m.i);
  await m.bam(); ok('lần bấm sau tính lại từ đầu', !m.thoat && a.nhac()); await m.bam(); ok('rồi bấm liền thì thoát', m.thoat === 1);
  a.tat();
  a = await mo(); m = a.m; await m.cham();
  await m.bam(); await a.bamTab('learn'); await m.bam(); ok('đang nhắc thoát mà vào tab Học rồi bấm: về trang chủ, không thoát', !m.thoat && a.nha(), [m.thoat, a.tab()]);
  // ---------- Từng tab, bấm liền nhiều lần không chạm ----------
  for (const t of ['learn', 'leaderboard', 'guide', 'games']) { await a.bamTab(t); const v = a.tab(); await m.bam(); ok(`tab ${t}: bấm một lần về trang chủ`, v === t && a.nha() && !m.thoat, [v, a.tab(), m.thoat]); }
  // Công cụ: hãng → mục → Công cụ → trang chủ, không chạm giữa chừng
  await a.bamTab('guide'); await a.doi(() => a.$('#toc-inverters')); await m.cham(a.$('#toc-inverters .toc-head')); await m.cham(a.$('#toc-inverters .guide-brand-head'), 80);
  ok('mở mục biến tần, mở một hãng', !!a.$('#toc-inverters.open .guide-brand.open'));
  await m.bam(); ok('bấm 1: đóng hãng', !a.$('.guide-brand.open') && !!a.$('#toc-inverters.open') && a.tab() === 'guide');
  await m.bam(); ok('bấm 2: đóng mục', !a.$('.toc-item.open') && a.tab() === 'guide');
  await m.bam(); ok('bấm 3: về trang chủ', a.nha() && !m.thoat);
  await m.bam(); ok('bấm 4: nhắc', a.nhac() && !m.thoat); await m.bam(); ok('bấm 5 liền: thoát', m.thoat === 1);
  ok('không thêm mục lịch sử nào ngoài lúc mở app', m.push === 1, m.push); ok('không lỗi trang', !a.errs.length, a.errs); a.tat();

  // ---------- Làm bài ----------
  a = await mo(); m = a.m; await m.cham(); m.honored = true; a.js('startQuiz()'); await ngu(60);
  ok('vào bài: toàn màn hình', !!m.full && a.$('#view-quiz').classList.contains('qz-fs'));
  a.js('selectAnswer(quizOrder[0].correct)'); await ngu(40);
  await m.bam(); ok('đang làm bài, bấm một lần: hỏi trước khi thoát, bài còn nguyên', a.hien('#confirm-modal-backdrop') && a.$('#quiz-play').style.display === 'block' && a.js('answers.length') === 1);
  await m.bam(); ok('bấm nữa: đóng hộp hỏi, làm tiếp', !a.hien('#confirm-modal-backdrop') && a.$('#quiz-play').style.display === 'block' && !m.thoat);
  await m.bam(); a.js('resolveConfirm(true)'); await ngu(60); ok('đồng ý: về trang chủ, có nút Tiếp tục bài', a.nha() && a.$('#resume-row').style.display === 'block');
  a.js('resumeQuiz()'); ok('tiếp tục bài: còn câu đã trả lời', a.js('answers.length') === 1);
  a.js('openZoom("x.png")'); await m.bam(); ok('ảnh đang phóng to: đóng ảnh, không rời bài', !a.hien('#img-zoom') && !a.hien('#confirm-modal-backdrop') && a.$('#quiz-play').style.display === 'block');
  a.js('openReport(quizOrder[0])'); await m.bam(); ok('báo lỗi chưa gõ gì: đóng luôn', !a.hien('#report-backdrop'));
  a.js('openReport(quizOrder[0])'); const o = a.$('#report-note'); o.value = 'sai đáp án'; o.dispatchEvent(new a.w.Event('input', { bubbles: true }));
  await m.bam(); ok('báo lỗi đã gõ: hỏi trước, chữ còn nguyên', a.hien('#confirm-modal-backdrop') && a.hien('#report-backdrop') && o.value === 'sai đáp án');
  a.js('resolveConfirm(true)'); await ngu(30); ok('đồng ý bỏ: đóng cửa sổ', !a.hien('#report-backdrop'));
  a.js('openReport(quizOrder[0])'); await ngu(20); await m.bam(); ok('mở lại chưa gõ: không hỏi thừa', !a.hien('#report-backdrop') && !a.hien('#confirm-modal-backdrop'));
  // tài liệu liên quan
  await a.doi(() => a.js('guideReady')); a.js("relatedDocQ = 'biến tần'; openRelatedDoc()"); ok('mở tài liệu từ câu hỏi', a.tab() === 'guide');
  await m.bam(); ok('bấm: về đúng câu đang làm', a.tab() === 'quiz' && a.$('#quiz-play').style.display === 'block' && a.js('answers.length') === 1);
  // sang tab khác giữa chừng
  await a.bamTab('leaderboard'); await m.bam(); ok('đang làm bài mà xem Xếp hạng, bấm: về trang chủ, còn nút Tiếp tục bài', a.nha() && a.$('#resume-row').style.display === 'block');
  a.js('resumeQuiz(); showResult()'); await m.bam(); ok('màn kết quả: về trang chủ', a.nha() && !m.thoat);
  // học
  await a.bamTab('learn'); a.js("startLearn('de')"); await m.bam(); ok('đang học: hỏi trước', a.hien('#confirm-modal-backdrop')); a.js('resolveConfirm(true)'); await ngu(60); ok('đồng ý: về tab Học', a.tab() === 'learn'); await m.bam(); ok('rồi về trang chủ', a.nha());
  // thi thử
  a.js("startExam('de')"); a.js('selectAnswer(0)'); await a.bamTab('leaderboard'); await m.bam(); ok('đang thi mà xem Xếp hạng, bấm: về lại bài thi', a.tab() === 'quiz' && a.js('examRunning()'));
  await m.bam(); ok('đang thi, bấm: hỏi trước', a.hien('#confirm-modal-backdrop') && a.js('examRunning()')); a.js('resolveConfirm(true)'); await ngu(60); ok('đồng ý: bài thi còn để làm tiếp', a.nha() && /thi thử/.test(a.$('#resume-btn').textContent));
  ok('làm bài: không lỗi trang, chưa thoát app', !a.errs.length && !m.thoat, a.errs); a.tat();

  // ---------- Phiếu lắp đặt, báo giá, trò chơi, trợ lý, nhạc ----------
  a = await mo(); m = a.m; await m.cham(); await a.bamTab('guide'); await a.w.PhieuLapDat.tuChecklist(); await a.doi(() => a.w.PhieuLapDat._thu.cur());
  const p = a.w.PhieuLapDat._thu.cur(), id = p.id, oTen = a.$('#pl-man input[type="text"], #pl-man input:not([type])'); oTen.value = 'Nhà thử'; oTen.dispatchEvent(new a.w.Event('input', { bubbles: true }));
  const truoc = JSON.stringify(a.w.PhieuLapDat._thu.cur()); ok('phiếu nhận chữ vừa gõ', /Nhà thử/.test(truoc));
  await m.bam(200); ok('đang nhập phiếu, bấm: về danh sách phiếu', a.w.PhieuLapDat.dangMo() && !a.w.PhieuLapDat._thu.cur());
  ok('phiếu vừa nhập vẫn nằm trong danh sách', /Nhà thử/.test(a.$('#pl-man').textContent), id);
  await m.bam(200); ok('bấm nữa: về Công cụ', !a.w.PhieuLapDat.dangMo() && a.tab() === 'guide'); await m.bam(); ok('bấm nữa: về trang chủ', a.nha() && !m.thoat);
  a.js("switchTab('guide')"); if (a.$('#bg-section') && a.$('#bg-section').style.display !== 'none') {
    await m.cham(a.$('#bg-head')); const b = a.$('#bg-body [data-k="name"]'); b.value = 'Chú Thử'; b.dispatchEvent(new a.w.Event('input', { bubbles: true }));
    await m.bam(); ok('báo giá đang nhập, bấm: đóng mục', !a.$('#bg-section.open') && a.tab() === 'guide'); await m.cham(a.$('#bg-head')); ok('mở lại: chữ còn nguyên', a.$('#bg-body [data-k="name"]').value === 'Chú Thử');
    await m.bam(); }
  else ok('báo giá có hiện để thử', false);
  await a.bamTab('games'); await a.doi(() => a.$('.gm-card[data-g="dice"]')); await m.cham(a.$('.gm-card[data-g="dice"]'), 80); ok('vào trò chơi', !a.$('.gm-menu'));
  await m.bam(); ok('trong trò chơi, bấm: về danh sách trò chơi', !!a.$('.gm-menu') && a.tab() === 'games'); await m.bam(); ok('bấm nữa: về trang chủ', a.nha());
  a.js('openMusicPicker()'); await m.bam(); ok('cửa sổ nhạc: đóng', !a.hien('#music-modal-backdrop')); a.js('openThemePicker()'); await m.bam(); ok('cửa sổ màu nền: đóng', !a.hien('#theme-modal-backdrop'));
  await m.cham(a.$('#mascot .ms-body')); const mo1 = a.hien('#mascot-chat'); await m.bam(); ok('khung chat của Nắng: đóng', mo1 && !a.hien('#mascot-chat') && !m.thoat);
  a.w.DiemDanh && a.$('.dd-the-tren') && await m.cham(a.$('.dd-the-tren')); const dd = a.hien('#dd-nen'); await m.bam(); ok('cửa sổ điểm danh: đóng', dd && !a.hien('#dd-nen'));
  // cập nhật bản mới: bỏ mục canh trước rồi mới tải lại
  let di = 0; a.js('window.__di = 0; Lui.roiDi(() => { window.__di++; })'); await ngu(900); di = a.w.__di; ok('cập nhật bản mới: đứng ở mục gốc rồi mới tải lại, đúng một lần', di === 1 && m.i === 0, [di, m.i]);
  ok('không lỗi trang', !a.errs.length, a.errs); a.tat();

  // ---------- Quản trị ----------
  a = await mo({ admin: true }); m = a.m; await m.cham(); ok('vào bằng quyền quản trị', a.js('session.role') === 'admin'); a.js("switchTab('add')"); a.$('#f-question').value = 'câu đang soạn';
  await m.bam(); ok('đang soạn câu hỏi, bấm: về trang chủ', a.nha()); a.js("switchTab('add')"); ok('quay lại tab: chữ còn nguyên', a.$('#f-question').value === 'câu đang soạn');
  a.js("switchTab('manage'); openEdit(questions[0].id)"); const e1 = a.$('#e-question'); e1.dispatchEvent(new a.w.Event('input', { bubbles: true })); await m.bam(); ok('đang sửa câu hỏi: hỏi trước', a.hien('#confirm-modal-backdrop') && a.hien('#edit-backdrop')); a.js('resolveConfirm(true)'); await ngu(30); ok('đồng ý bỏ: đóng, vẫn ở Quản lý', !a.hien('#edit-backdrop') && a.tab() === 'manage');
  for (const t of ['accounts', 'prices', 'manage']) { a.js(`switchTab('${t}')`); await m.bam(); ok(`Quản trị ${t}: về trang chủ`, a.nha() && !m.thoat); }
  a.tat();

  // ---------- Chưa chạm lần nào từ lúc mở app ----------
  a = await mo(); m = a.m; await m.bam(); ok('chưa chạm, Chrome mới: bấm một lần chưa thoát, có nhắc', !m.thoat && a.nhac(), m.thoat); await m.bam(); ok('bấm liền: thoát', m.thoat === 1); a.tat();
  a = await mo(); m = a.m; await m.bam(); await ngu(2600); await m.bam(); ok('chưa chạm, chờ lâu rồi bấm lại: vẫn nhắc', !m.thoat && a.nhac()); a.tat();
  a = await mo({ daDiemDanh: false }); m = a.m; await a.doi(() => a.hien('#dd-nen'), 3000); if (a.hien('#dd-nen')) { await m.bam(400); await m.bam(); ok('điểm danh rồi kết quả học tự hiện, chưa chạm: bấm hai lần thì đóng cả hai', !a.hien('#dd-nen') && !m.thoat); } a.tat();
  a = await mo({ cua: false }); m = a.m; await m.bam(); ok('(giới hạn đã biết) chưa chạm, Chrome cũ không có CloseWatcher: thoát ngay', m.thoat === 1); a.tat();
  a = await mo({ cua: false }); m = a.m; await m.cham(); await m.bam(); ok('Chrome cũ, đã chạm: nhắc như thường', !m.thoat && a.nhac()); a.tat();

  // ---------- Màn đăng nhập, app APK cũ ----------
  a = await mo({ vao: false }); m = a.m; await m.cham(); await m.bam(); ok('màn đăng nhập: nhắc', !m.thoat && a.nhac()); await m.bam(); ok('bấm liền: thoát', m.thoat === 1); a.tat();
  a = await mo({ cap: true }); m = a.m; ok('APK: không đụng lịch sử', m.push === 0); await a.bamTab('learn'); await m.bam(); ok('APK: tab Học về trang chủ', a.nha() && !m.thoat); await m.bam(); ok('APK: nhắc', !m.thoat && a.nhac()); await m.bam(); ok('APK: bấm liền thì thoát', m.thoat === 1); a.tat();

  console.log(`\n${dat} đạt, ${loi} lỗi`); process.exit(loi ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
