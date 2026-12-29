// Mở app khi mạng chậm: đăng nhập xong trước khi các script cuối trang tải về. Trang thật (docs/index.html) chạy trong jsdom,
// script lấy qua máy chủ nhỏ có độ trễ, Firebase giả. Không đụng dữ liệu thật, không cần trình duyệt.
// Chạy: NODE_PATH=<node_modules có jsdom, fake-indexeddb> node tools/app-test/khoi-dong.test.cjs [thư-mục-docs]
const fs = require('fs'), path = require('path'), http = require('http');
const { JSDOM, VirtualConsole } = require('jsdom'), FDB = require('fake-indexeddb');
const docs = path.resolve(process.argv[2] || path.resolve(__dirname, '../../docs'));
const ngu = (ms) => new Promise((r) => setTimeout(r, ms));
let dat = 0, loi = 0; const ok = (n, c, x) => { c ? dat++ : loi++; console.log(c ? 'ok  ' : 'LỖI ', n, c ? '' : JSON.stringify(x)); };
const CUOI = ['mascot', 'reminder', 'khachle', 'phieu', 'baogia', 'exam', 'progress', 'diemdanh'];   // các script sau auth.js có móc vào lúc vào app

const FB = `(function(){
  const hs = {}, nghe = []; let user = null, san = false;
  const rong = { docs: [], size: 0, empty: true, exists: false, data: () => undefined, metadata: {} };
  const cho = () => new Promise((r) => setTimeout(r, 30));
  const nut = (duong) => new Proxy({}, { get: (_, k) => {
    if(k === 'then') return undefined;
    if(k === 'collection' || k === 'doc') return (id) => nut(duong + '/' + (id || 'moi'));
    if(k === 'id') return duong.split('/').pop();
    if(k === 'onSnapshot') return () => () => {};
    if(k === 'get') return async () => { await cho(); if(window.__matMang) throw { code: 'unavailable' }; const d = window.__db[duong.slice(1)]; return d ? { exists: true, data: () => d } : rong; };
    if(['set', 'update', 'delete', 'add', 'commit'].includes(k)) return async () => {};
    return () => nut(duong);
  } });
  const auth = { onAuthStateChanged: (f) => { nghe.push(f); setTimeout(() => { san = true; f(user); }, 10); }, signOut: async () => { __vao(null); }, get currentUser(){ return user; } };
  window.__vao = (u) => { user = u; if(san) nghe.forEach((f) => f(u)); };
  const fs = () => { const d = nut(''); return new Proxy(d, { get: (t, k) => (k === 'settings' ? () => {} : d[k]) }); };
  const A = () => auth; A.GoogleAuthProvider = function(){}; const F = fs(); const Fs = () => F;
  Fs.FieldValue = { serverTimestamp: () => 0, increment: (n) => n, delete: () => 0, arrayUnion: () => 0 }; Fs.Timestamp = { now: () => ({ toMillis: () => 0 }), fromMillis: () => ({}) }; Fs.FieldPath = { documentId: () => 'id' };
  window.firebase = { initializeApp(){}, auth: A, firestore: Fs };
})();`;

/* tre: { tên script: ms }, hong: [script trả 404], ket: [script không bao giờ trả lời cho tới khi nha()] */
async function mo({ email = 'a@x.com', db = {}, tre = {}, hong = [], ket = [], mat = false, ls = {}, sua } = {}) {
  const giu = [];
  const sv = http.createServer((q, r) => {
    const f = q.url.split('?')[0].slice(1), ten = f.replace(/\.js$/, ''), tra = () => { try { r.setHeader('Content-Type', 'text/javascript; charset=utf-8'); let s = fs.readFileSync(path.join(docs, f)); if (sua && sua[ten]) s = sua[ten](s.toString()); r.end(s); } catch (e) { r.statusCode = 404; r.end(); } };
    if (hong.includes(ten)) { r.statusCode = 404; r.end(); return; }
    if (ket.includes(ten)) { giu.push(tra); return; }
    setTimeout(tra, tre[ten] || 0);
  });
  await new Promise((k) => sv.listen(0, '127.0.0.1', k)); const goc = `http://127.0.0.1:${sv.address().port}/`;
  const errs = [], vc = new VirtualConsole(); vc.on('jsdomError', (e) => { if (!/Not implemented|Could not (load|parse)/.test(e.message)) errs.push(e.message); });
  const html = fs.readFileSync(docs + '/index.html', 'utf8').replace(/<script src="https:[^"]*app-compat\.js"><\/script>/, () => `<script>${FB}</script>`).replace(/<script src="https:[^"]*"><\/script>/g, '').replace(/<link [^>]*>|<(img|video|audio|source)\b[^>]*src="[^"]*"/g, (m, t) => (t ? `<${t}` : ''));
  const dom = new JSDOM(html, { url: goc, runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, virtualConsole: vc, beforeParse(w) {
    Object.keys(ls).forEach((k) => w.localStorage.setItem(k, ls[k]));
    w.__db = db; w.__matMang = mat; w.indexedDB = new FDB.IDBFactory(); w.IDBKeyRange = FDB.IDBKeyRange; w.PHIEU_GUI_URL = '';
    w.fetch = async () => { throw new Error('mất mạng'); };
    Object.assign(w, { AbortController, TextEncoder, TextDecoder, structuredClone, scrollTo() {}, matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }) });
    w.Element.prototype.scrollIntoView = () => {}; w.HTMLMediaElement.prototype.play = async () => {}; w.HTMLMediaElement.prototype.pause = () => {}; w.HTMLMediaElement.prototype.load = () => {};
    w.document.addEventListener('readystatechange', () => { if (w.document.readyState === 'interactive' && !w.__luc) w.__luc = Date.now(); });
  } });
  const w = dom.window, $ = (s) => w.document.querySelector(s); const cu = Date.now();
  const doi = async (f, ms = 6000) => { for (const t = Date.now(); Date.now() - t < ms;) { try { if (f()) return true; } catch (e) {} await ngu(20); } return false; };
  await doi(() => w.__vao); const nguoi = (m) => ({ uid: 'u-' + m, email: m, displayName: 'Người Thử', photoURL: '' }); if (email) w.__vao(nguoi(email));
  const trong = () => !$('#app-main').classList.contains('hidden');
  /* Danh sách trong tab Công cụ đúng như người dùng thấy: [số, tên] */
  const muc = async () => { w.switchTab('guide'); await doi(() => w.document.querySelector('#toc-list .toc-item'), 3000); await ngu(60); return [...w.document.querySelectorAll('.toc-item')].filter((e) => { for (let x = e; x && x.id !== 'view-guide'; x = x.parentElement) if (w.getComputedStyle(x).display === 'none') return false; return true; }).map((e) => { const n = e.querySelector('.toc-num'), t = e.querySelector('.toc-title'); return [(n ? n.textContent : '').trim(), (t ? t.textContent : '').trim()]; }).filter((x) => /^\d+$/.test(x[0])); };
  return { w, $, trong, muc, doi, errs, nguoi, nha: () => giu.splice(0).forEach((f) => f()), xong: () => doi(() => w.document.readyState === 'complete' || w.document.readyState === 'interactive', 15000), tat: () => { w.close(); sv.close(); sv.closeAllConnections && sv.closeAllConnections(); } };
}
const TEN = (m) => m.slice(0, 3).map((x) => x.join(' ')).join(' | ');
const DU3 = '1 Phiếu lắp đặt | 2 Báo giá nhanh | 3 Cấu hình WiFi', DU2 = '1 Phiếu lắp đặt | 2 Cấu hình WiFi | 3 Smart Logger';
const DB = { 'allowed/sep@x.com': { role: 'admin', active: true, name: 'Sếp' }, 'allowed/nv@x.com': { role: 'member', active: true, name: 'Nhân viên' } };
const CHAM = Object.fromEntries(CUOI.map((t) => [t, 700]));

(async () => {
  let a;
  for (const [ai, email, can] of [['quản trị', 'sep@x.com', DU3], ['nhân viên trong danh sách', 'nv@x.com', DU3], ['người chưa có trong danh sách', 'la@x.com', DU2]]) {
    a = await mo({ email, db: DB, tre: CHAM }); await a.doi(() => a.trong()); await a.xong(); await ngu(300);
    ok(`mạng chậm, ${ai}: đủ mục 1, 2, 3 đúng thứ tự`, a.trong() && TEN(await a.muc()) === can, TEN(await a.muc()));
    if (email === 'sep@x.com') {
      ok('mạng chậm: điểm danh, nhắc học, ô thi, khách lẻ cũng chạy', await a.doi(() => a.w.Study.attendAt(a.w.eval('(() => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); })()')) !== undefined) && !!a.$('#exam-box') && a.$('#exam-box').innerHTML.length > 50, a.$('#exam-box') && a.$('#exam-box').innerHTML.length);
      a.w.eval('logout()'); await a.doi(() => !a.trong()); ok('đăng xuất: về màn đăng nhập, nút bấm được', !a.trong() && !a.$('#google-btn').disabled);
      a.w.__vao(a.nguoi('la@x.com')); await a.doi(() => a.trong()); ok('đăng nhập lại bằng tài khoản lạ: ẩn Báo giá, đánh số lại', TEN(await a.muc()) === DU2, TEN(await a.muc()));
      a.w.eval('logout()'); await a.doi(() => !a.trong()); a.w.__vao(a.nguoi('nv@x.com')); await a.doi(() => a.trong()); ok('đổi lại nhân viên: đủ 3 mục', TEN(await a.muc()) === DU3, TEN(await a.muc()));
    }
    ok(`không lỗi trang (${ai})`, !a.errs.length, a.errs); a.tat();
  }
  a = await mo({ email: 'sep@x.com', db: DB }); await a.doi(() => a.trong()); await a.xong(); await ngu(200); ok('mạng nhanh: vẫn đủ 3 mục', TEN(await a.muc()) === DU3, TEN(await a.muc())); a.tat();
  a = await mo({ email: 'sep@x.com', mat: true, tre: CHAM, ls: { 'hmt-access-cache': JSON.stringify({ uid: 'u-sep@x.com', role: 'admin', name: 'Sếp', listed: true }) } }); await a.doi(() => a.trong()); await a.xong(); await ngu(200); ok('mất mạng, dùng quyền đã nhớ: vào được và đủ 3 mục', a.trong() && TEN(await a.muc()) === DU3, TEN(await a.muc())); a.tat();
  a = await mo({ email: null, tre: CHAM }); ok('chưa đăng nhập: nút đăng nhập hiện ngay, không phải chờ script cuối', await a.doi(() => !a.$('#google-btn').disabled, 500)); a.tat();
  a = await mo({ email: 'sep@x.com', db: DB, hong: ['exam', 'khachle'], tre: CHAM }); ok('một script hỏng: không treo màn đăng nhập, các mục khác vẫn đủ', await a.doi(() => a.trong()) && await a.xong() && (await ngu(200), TEN(await a.muc()) === DU3), TEN(await a.muc())); a.tat();
  // Một script kẹt mãi: vào app sau thời gian chờ tối đa, script về muộn thì tự gắn nốt mà không đổi tab đang xem
  a = await mo({ email: 'sep@x.com', db: DB, ket: ['phieu'], sua: { auth: (s) => s.replace(/SCRIPT_WAIT = \d+/, 'SCRIPT_WAIT = 400') } });
  ok('script kẹt: vẫn vào app sau thời gian chờ', await a.doi(() => a.trong(), 3000)); a.w.switchTab('learn'); a.nha(); await a.xong(); await ngu(300);
  ok('script về muộn: không đẩy người dùng khỏi tab đang xem', a.$('#view-learn').classList.contains('active')); ok('script về muộn: mục 1, 2, 3 tự đủ', TEN(await a.muc()) === DU3, TEN(await a.muc())); a.tat();
  console.log(`\n${dat} đạt, ${loi} lỗi`); process.exit(loi ? 1 : 0);
})();
