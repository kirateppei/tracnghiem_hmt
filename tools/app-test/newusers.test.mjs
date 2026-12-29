// Kiểm thử "Báo người mới đăng nhập" từ đầu đến cuối: app thật (docs/index.html) chạy trong jsdom, nối với
// trình giả lập Firebase (Auth + Firestore) dùng đúng firestore.rules. Không đụng dữ liệu thật.
// Chạy trong thư mục tạm ở tools/rules-test/README.md, cài thêm jsdom, chép file này thành newusers.app.mjs:
//   npx firebase emulators:exec --only auth,firestore --project demo-hmt "node newusers.app.mjs <repo>/docs"
// firebase.json cần thêm "auth": { "port": 9099 } trong "emulators". Tham số thứ hai (tuỳ chọn): file luật cũ để thử khi chưa dán luật.
import { JSDOM, VirtualConsole } from 'jsdom';
import { readFileSync } from 'node:fs';
import { initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, setDoc, getDoc, getDocs, collection } from 'firebase/firestore';
const docs = process.argv[2], oldRules = process.argv[3];
const PID = 'demo-hmt', read = (f) => readFileSync(f, 'utf8');
const newRules = read('firestore.rules');
let env = await initializeTestEnvironment({ projectId: PID, firestore: { rules: newRules, host: '127.0.0.1', port: 8089 } });
let pass = 0, fail = 0; const errs = [];
const ok = (n, c, x) => { c ? pass++ : fail++; console.log(c ? 'ok  ' : 'LỖI', n, c ? '' : JSON.stringify(x)); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (f, ms = 8000) => { const t = Date.now(); for (;;) { const v = await f(); if (v) return v; if (Date.now() - t > ms) return v; await sleep(40); } };
const db = (fn) => { let out; return env.withSecurityRulesDisabled(async (c) => { out = await fn(c.firestore()); }).then(() => out); };
const news = () => db(async (d) => (await getDocs(collection(d, 'new_users'))).docs.map((x) => ({ id: x.id, ...x.data() })));
const allowed = (e) => db(async (d) => { const s = await getDoc(doc(d, 'allowed/' + e)); return s.exists() ? s.data() : null; });
const seed = async () => { await env.clearFirestore(); await db(async (d) => { await setDoc(doc(d, 'allowed/boss@x.com'), { role: 'admin', active: true, name: 'Quản trị thử' }); await setDoc(doc(d, 'allowed/nv@x.com'), { role: 'member', active: true, name: '' }); }); };

// ---------- Mở app như một máy riêng ----------
const SDK = ['app', 'auth', 'firestore'].map((n) => read(`node_modules/firebase/firebase-${n}-compat.js`));
function open() {
  const vc = new VirtualConsole(); vc.on('jsdomError', (e) => { if (!/Not implemented|Could not (load|parse)/.test(e.message)) errs.push(e.message); });
  const html = read(docs + '/index.html').replace(/<script src="[^"]*"><\/script>/g, '');
  const dom = new JSDOM(html, { url: 'http://localhost/', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc });
  const w = dom.window;
  w.fetch = (u, o) => /^http:\/\/127\.0\.0\.1/.test(String(u && u.url || u)) ? fetch(u, o) : Promise.reject(new Error('offline'));
  Object.assign(w, { Headers, Request, Response, AbortController, TextEncoder, TextDecoder, scrollTo() {}, matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }) });
  w.Element.prototype.scrollIntoView = () => {}; w.HTMLMediaElement.prototype.play = async () => {}; w.HTMLMediaElement.prototype.pause = () => {};
  const run = (code, name) => { const s = w.document.createElement('script'); s.textContent = code + `\n//# sourceURL=${name}`; w.document.body.appendChild(s); };
  SDK.forEach((c, i) => run(c, 'sdk' + i));
  run(`window.FIREBASE_CONFIG = { apiKey: 'fake', projectId: '${PID}', appId: 'x', authDomain: 'localhost' };
    (function(){ const init = firebase.initializeApp.bind(firebase); firebase.initializeApp = function(c){ const a = init(c); firebase.auth().useEmulator('http://127.0.0.1:9099', { disableWarnings: true }); const f = firebase.firestore(), st = f.settings.bind(f);
      f.settings = (o) => st({ host: '127.0.0.1:8089', ssl: false, ignoreUndefinedProperties: true, experimentalForceLongPolling: true }); return a; }; })();`, 'cfg');
  for (const f of ['questions', 'music', 'study', 'app', 'path', 'leaderboard', 'newusers', 'auth', 'exam', 'progress']) run(read(`${docs}/${f}.js`), f + '.js');
  run(`window.__toasts = []; { const st = showToast; window.showToast = showToast = (m) => { __toasts.push(m); st(m); }; } window.T = { s: () => session, net: (on) => on ? fbDb.enableNetwork() : fbDb.disableNetwork(), login: (t) => fbAuth.signInWithCredential(firebase.auth.GoogleAuthProvider.credential(t)) };`, 'probe');
  const $ = (q) => w.document.querySelector(q), $$ = (q) => [...w.document.querySelectorAll(q)];
  return { w, $, $$, close: () => w.close(),
    login: async (email, name) => { const t0 = Date.now(); await w.T.login(JSON.stringify({ sub: email, email, email_verified: true, name })); await until(() => w.T.s() || $('#denied-box').classList.contains('show')); return { ms: Date.now() - t0, in: !!w.T.s(), denied: $('#denied-text').textContent }; },
    badge: () => { const b = $('#tab-admin .nu-badge'); return b.classList.contains('show') ? b.textContent : ''; },
    rows: () => $$('#nu-list .nu-row').map((r) => ({ name: r.querySelector('.nu-name').textContent, email: r.querySelector('.nu-email').textContent, time: r.querySelector('.nu-time').textContent, seen: r.classList.contains('seen') })),
    card: () => $('#nu-card').style.display !== 'none',
    press: (email, act) => { const r = $$('#nu-list .nu-row').find((x) => x.querySelector('.nu-email').textContent === email); r.querySelector(`[data-nu="${act}"]`).click(); } };
}

await seed();
const boss = open(); let r = await boss.login('boss@x.com', 'Sếp');
await sleep(500);
ok('quản trị viên vào: không số đỏ, không khung báo', r.in && boss.badge() === '' && !boss.card(), { r, b: boss.badge() });

// 1) Người lạ vào khi quản trị viên đang mở app
const la = open(); r = await la.login('la.mat@x.com', 'Người Lạ');
ok('người lạ vẫn vào app với quyền nhân viên', r.in && la.w.T.s().role === 'member' && la.$('#tab-admin').classList.contains('hidden'), r);
await until(() => boss.badge() === '1');
ok('số đỏ hiện 1 ngay, không cần tải lại', boss.badge() === '1' && boss.w.__toasts.some((t) => /Người mới đăng nhập: Người Lạ/.test(t)), { b: boss.badge(), t: boss.w.__toasts });
boss.$('#tab-admin').click();
ok('bấm Quản trị tới thẳng mục Tài khoản', boss.$('#view-accounts').classList.contains('active'));
r = boss.rows(); ok('khung báo có tên, email, giờ vào', r.length === 1 && r[0].name === 'Người Lạ' && r[0].email === 'la.mat@x.com' && /^Vào lần đầu \d\d:\d\d ngày \d+\/\d+ \(/.test(r[0].time), r);

// 2) Nhân viên trong danh sách không bị báo; người lạ mở lại app không bị báo hai lần
const nv = open(); await nv.login('nv@x.com', 'Nhân Viên'); await sleep(700);
ok('nhân viên trong danh sách đăng nhập: không báo', (await news()).length === 1 && boss.badge() === '1', await news());
const t1 = (await news())[0].ts.toMillis();
const la2 = open(); r = await la2.login('la.mat@x.com', 'Đổi Tên'); await sleep(700);
let n = await news(); ok('người lạ mở lại app: vẫn vào được, giữ giờ vào lần đầu, không báo thêm', r.in && n.length === 1 && n[0].ts.toMillis() === t1 && n[0].name === 'Người Lạ' && boss.badge() === '1', n);

// 3) Tên có mã độc
const X = '<img src=x onerror="window.__pwn=1">';
const xss = open(); await xss.login('xss@x.com', X); await until(() => boss.badge() === '2');
ok('tên chứa mã HTML hiện thành chữ, không chạy', boss.badge() === '2' && boss.rows()[0].name.startsWith('<img src=x') && !boss.$('#nu-list img') && !boss.w.__pwn && !boss.$('#nu-list [onclick]'), boss.rows());

// 4) Ba nút
boss.press('xss@x.com', 'seen'); await until(() => boss.badge() === '1');
r = boss.rows(); ok('Đã xem: số giảm, dòng chuyển xuống mục Đã xem', boss.badge() === '1' && r.length === 2 && r[1].seen && r[1].email === 'xss@x.com', r);
boss.press('la.mat@x.com', 'add'); await until(async () => boss.badge() === '' && await allowed('la.mat@x.com'));
await until(async () => (await news()).length === 1);
r = await allowed('la.mat@x.com'); n = await news();
ok('Thêm vào nhân viên: vào danh sách, hết báo, dữ liệu báo được xoá', r && r.role === 'member' && r.active === true && r.name === 'Người Lạ' && n.length === 1 && boss.badge() === '' && boss.$$('#acc-list .acc-row').some((x) => x.dataset.email === 'la.mat@x.com'), { r, n });
boss.press('xss@x.com', 'lock'); await until(async () => (await news()).length === 0);
r = await allowed('xss@x.com'); ok('Khoá: ghi active false, khung báo ẩn', r && r.active === false && !boss.card(), r);
const xss2 = open(); r = await xss2.login('xss@x.com', X); await sleep(400);
ok('người bị khoá không vào được, không báo lại', !r.in && /đang bị khoá/.test(r.denied) && (await news()).length === 0, r);

// 5) Mục Tài khoản cũ vẫn chạy: mở khoá, thêm email bằng tay, chế độ vào app không đổi
boss.$('#acc-list .acc-row[data-email="xss@x.com"] [data-act="toggle"]').click(); await until(async () => (await allowed('xss@x.com')).active === true);
ok('mở khoá ở danh sách Tài khoản', (await allowed('xss@x.com')).active === true);
const moi = open(); await moi.login('moi@x.com', 'Mới'); await until(() => boss.badge() === '1');
boss.$('#acc-new').value = 'moi@x.com'; boss.w.addAccounts(); await until(() => boss.badge() === '');
ok('thêm bằng ô email cũng làm hết báo', boss.badge() === '' && !boss.card(), boss.rows());
ok('app vẫn mở cho mọi tài khoản Google', !(await db(async (d) => (await getDoc(doc(d, 'config/access'))).exists())) && boss.$('#acc-mode').value === 'open');

// 6) Quản trị viên mở app sau: vẫn thấy người vào lúc app tắt
boss.close();
const dem = open(); await dem.login('dem@x.com', ''); await until(async () => (await news()).length === 1);
const boss2 = open(); await boss2.login('boss@x.com', 'Sếp'); await until(() => boss2.badge() === '1');
ok('người vào lúc app quản trị đang tắt: mở app là thấy; không có tên thì ghi rõ', boss2.badge() === '1' && boss2.rows()[0].name === 'Không có tên', boss2.rows());
await boss2.w.logout(); await until(() => !boss2.w.T.s());
ok('đăng xuất: xoá số đỏ và danh sách', boss2.badge() === '' && !boss2.card() && boss2.$('#nu-list').innerHTML === '');

// 7) Mất mạng ngay sau khi vào: app không treo, có mạng lại thì tự gửi
const off = open(); { const rec = off.w.NewUsers.record; off.w.NewUsers.record = (u) => { off.w.T.net(false); rec(u); }; }
r = await off.login('mang@x.com', 'Mất Mạng'); await sleep(400);
const before = (await news()).some((x) => x.email === 'mang@x.com'); off.w.T.net(true);
ok('mất mạng lúc ghi: vẫn vào app, có mạng lại tự gửi', r.in && !before && await until(async () => (await news()).some((x) => x.email === 'mang@x.com')), { r, before });

// 8) Luật mới chưa dán
if (oldRules) {
  await env.cleanup(); env = await initializeTestEnvironment({ projectId: PID, firestore: { rules: read(oldRules), host: '127.0.0.1', port: 8089 } }); await seed();
  const m = open(); r = await m.login('cu@x.com', 'Luật Cũ'); await sleep(600);
  ok('luật cũ: người lạ vẫn vào bình thường, không thấy lỗi', r.in && !!m.w.T.s() && m.w.__toasts.length === 0, { r, t: m.w.__toasts });
  const b = open(); r = await b.login('boss@x.com', 'Sếp'); await sleep(600); b.$('#tab-admin').click(); b.w.switchTab('accounts'); await sleep(300);
  ok('luật cũ: quản trị viên vẫn dùng được, khung nhắc dán luật', r.in && b.badge() === '' && b.card() && /cần dán luật/.test(b.$('#nu-list').textContent) && b.$$('#acc-list .acc-row').length === 2, b.$('#nu-list').textContent);
  await env.cleanup(); env = await initializeTestEnvironment({ projectId: PID, firestore: { rules: newRules, host: '127.0.0.1', port: 8089 } });
}
ok('không có lỗi trang', !errs.length, errs);
await env.cleanup(); console.log(`\n${pass} đạt, ${fail} lỗi`); process.exit(fail ? 1 : 0);
