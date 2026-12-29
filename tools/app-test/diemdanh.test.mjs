// Kiểm thử Điểm danh và Kết quả học trên index.html thật, bằng DOM giả lập (happy-dom), không cần trình duyệt.
// Firestore giả lập trong bộ nhớ. KHÔNG kiểm được bố cục màn hình.
// Chạy: cài happy-dom ở một thư mục ngoài repo, chép file này vào đó rồi: node diemdanh.test.mjs <repo>/docs [thư mục lưu HTML]
import { Window } from 'happy-dom'; import fs from 'node:fs'; import path from 'node:path';
const docs = path.resolve(process.argv[2]), out = process.argv[3]; if (out) fs.mkdirSync(out, { recursive: true });
let pass = 0, fail = 0; const ok = (n, c, x) => { c ? pass++ : fail++; console.log(c ? 'ok  ' : 'LỖI', n, c ? '' : JSON.stringify(x)); };
const ngu = (ms) => new Promise((r) => setTimeout(r, ms)), errs = [];
const NEN = new Date(2026, 11, 30, 5, 12).getTime();      // 5:12 sáng thứ Tư 30/12/2026

// Mỗi lần gọi là một máy (ls = bộ nhớ máy, giữ lại để "mở lại app"); kho = Firestore dùng chung
async function may({ kho = {}, ls = {}, ngay = 0, phut = 0, user = { uid: 'u1', name: 'Nguyễn Văn Thử', role: 'member', email: 'a@x.com' }, cham = 0, matMang = false, truoc = '', vao = true, cho = 700 } = {}) {
  const win = new Window({ url: 'https://thu.local/index.html', width: 390, height: 844, settings: { enableJavaScriptEvaluation: true, suppressInsecureJavaScriptEnvironmentWarning: true, disableJavaScriptFileLoading: true, disableCSSFileLoading: true, handleDisabledFileLoadingAsSuccess: true, errorCapture: 'processLevel' } });
  Object.keys(ls).forEach((k) => win.localStorage.setItem(k, ls[k]));
  win.__lech = NEN + ngay * 864e5 + phut * 6e4 - Date.now();
  win.__kho = { get: async (c, id) => { if (cham) await ngu(cham); if (matMang) throw Object.assign(new Error('unavailable'), { code: 'unavailable' }); const d = kho[c + '/' + id]; if (!d && c === 'learn_daily') throw Object.assign(new Error('permission-denied'), { code: 'permission-denied' }); return d; }, set: (c, id, v) => { if (matMang) throw new Error('unavailable'); kho[c + '/' + id] = JSON.parse(JSON.stringify(v)); } };
  const html = fs.readFileSync(docs + '/index.html', 'utf8'), scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]).filter((s) => !/^https?:/.test(s)).map((s) => s.split('?')[0]);
  win.document.write(html.replace(/<script[\s\S]*?<\/script>/g, ''));
  const chay = (code, ten) => { try { return win.eval(code); } catch (e) { errs.push(ten + ': ' + e.message); } };
  chay(`{ const D = Date, n = D.now.bind(D); window.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(n() + window.__lech); } static now() { return n() + window.__lech; } }; }
    HTMLMediaElement.prototype.play = async () => {}; HTMLMediaElement.prototype.pause = () => {}; window.scrollTo = () => {}; window.fetch = async () => { throw new Error('mất mạng'); };`, 'chuẩn bị');
  // ghép một khối để let/const dùng chung như trên trang thật; sau đó là phần nối thử
  const ma = scripts.map((s) => fs.readFileSync(path.join(docs, s), 'utf8')).join('\n;\n');
  chay(ma + `
    ;window.__chay = (c) => eval(c);
    window.firebase = { firestore: { FieldValue: { serverTimestamp: () => 'TS', increment: (x) => x } } };
    const __none = { get: async () => ({ docs: [], size: 0 }), onSnapshot: () => () => {}, where() { return __none; }, orderBy() { return __none; }, limit() { return __none; } };
    const __doc = (c, id) => ({ c, id, onSnapshot: () => () => {}, set: async (v) => __kho.set(c, id, v), get: async () => { const d = await __kho.get(c, id); return { exists: !!d, data: () => d }; } });
    fbDb = { collection: (c) => Object.assign({}, __none, { doc: (id) => __doc(c, id) }), async runTransaction(fn) { let w = null; const v = await fn({ get: (r) => r.get(), set: (r, d) => { w = [r, d]; } }); if (w) await w[0].set(w[1]); return v; } };`, 'app');
  const w = win, js = (c) => w.__chay(c), $ = (s) => w.document.querySelector(s);
  const m = { w, js, $, kho, ls: () => { const o = {}; for (let i = 0; i < w.localStorage.length; i++) { const k = w.localStorage.key(i); o[k] = w.localStorage.getItem(k); } return o; },
    dang: () => (w.document.querySelector('#dd-nen').classList.contains('show') ? js('DiemDanh._thu.dang()') : ''), chu: (s) => ($(s) ? $(s).textContent.replace(/\s+/g, ' ').trim() : ''),
    bam: async (s, t = 450) => { const e = $(s); if (!e) throw new Error('không thấy ' + s); e.click(); await ngu(t); }, dong: () => win.happyDOM.close(),
    chup: (ten) => { if (out) fs.writeFileSync(`${out}/${ten}.html`, '<!DOCTYPE html>' + w.document.documentElement.outerHTML); } };
  if (truoc) js(truoc);
  if (vao) { js(`session = ${JSON.stringify(user)}; enterApp(); Study.sync(); 0`); await ngu(cho); }
  return m;
}
const hoc = (o) => JSON.stringify({ q: {}, s: { may1: o }, p: {}, dirty: true });
const LS = { 'hmt-study-u1': hoc({ cats: { 'An toàn điện': { n: 40, c: 22 }, 'Biến tần': { n: 60, c: 54 } }, days: ['2026-12-21', '2026-12-28', '2026-12-29'], n: 100, c: 76 }) };
const NGAY = (d, a) => ({ uid: 'u1', day: d, learnN: 0, learnOk: 0, quizN: a[0], quizOk: a[1], examN: 0, examOk: 0, newL: 0, sec: a[2] });

// 1) Lần đầu trong ngày
const kho = { 'learn_daily/u1_2026-12-29': NGAY('2026-12-29', [40, 34, 1500]), 'learn_daily/u1_2026-12-28': NGAY('2026-12-28', [20, 14, 700]) };
let a = await may({ kho, ls: LS });
ok('mở app: cửa sổ điểm danh tự hiện, đã ghi giờ', a.dang() === 'diemdanh' && /Đã điểm danh!/.test(a.chu('#dd-khung')) && /Thứ Tư 30\/12\/2026 lúc 05:12/.test(a.chu('#dd-khung')), a.chu('#dd-khung'));
ok('chuỗi ngày liên tiếp tính cả ngày đã học trước đó', /🔥 3\s*ngày liên tiếp/.test(a.chu(".dd-chuoi")) && /Tháng 12\/2026có mặt 4 ngày/.test(a.chu('.dd-thang')), a.chu('#dd-khung'));
ok('đã gửi lên tài khoản, đúng khuôn luật', JSON.parse(kho['user_state/u1'].p).d20261230 === 312 && Object.keys(kho['user_state/u1']).sort().join() === 'p,q,s,ts,v', kho['user_state/u1']);
ok('khung trên màn Làm bài', /Đã điểm danh hôm nay/.test(a.chu('#dd-the')) && /lúc 05:12 · 🔥 3 ngày liên tiếp/.test(a.chu('#dd-the')) && a.w.document.querySelectorAll('.dd-tuan .co').length === 3, a.chu('#dd-the'));
a.chup('1-diem-danh');
await a.bam('.dd-x');
ok('đóng điểm danh thì hiện kết quả học', a.dang() === 'ketqua' && /Kết quả học của Thử/.test(a.chu('#dd-khung')), a.chu('#dd-khung'));
const kq = a.chu('#dd-khung');
ok('số liệu hôm qua, 7 ngày, tất cả', /Hôm qua40 câuđúng 85%25 phút/.test(kq) && /7 ngày qua60 câuđúng 80%2 ngày học/.test(kq) && /Tất cả100 câuđúng 76%/.test(kq), kq);
ok('chủ đề yếu, nhận xét có thơ', /Nên ôn thêm: An toàn điện \(đúng 55%\)/.test(kq) && a.$('.dd-bong .tho').innerHTML.includes('<br>') && a.w.document.querySelectorAll('.dd-bong p').length >= 2, kq);
a.chup('2-ket-qua');
await a.bam('#dd-khung .secondary'); ok('đóng kết quả là hết, không nhảy gì nữa', a.dang() === '');
ok('số ngày liên tiếp ở Tiến độ của bạn = điểm danh', /^3🔥 ngày liên tiếp/.test(a.chu('.st-dd')), a.chu('.st-dd'));
await a.bam('.st-dd'); ok('bấm ngày liên tiếp: mở điểm danh', a.dang() === 'diemdanh');
await a.bam('[data-dd="lui"]', 50); ok('xem tháng trước', /Tháng 11\/2026có mặt 0 ngày/.test(a.chu('.dd-thang')), a.chu('.dd-thang')); await a.bam('[data-dd="toi"]', 50); ok('không đi quá tháng này', a.$('[data-dd="toi"]').disabled);
await a.bam('.dd-x'); ok('mở tay rồi đóng: không hiện kết quả học', a.dang() === '');
await a.bam('.dd-the-nut [data-dd="kq"]'); ok('nút Kết quả học ở màn đầu', a.dang() === 'ketqua'); a.w.document.dispatchEvent(new a.w.KeyboardEvent('keydown', { key: 'Escape' })); ok('phím Esc đóng', a.dang() === '');
await a.bam('.dd-the-tren'); ok('nút Back Android đóng cửa sổ', a.js('DiemDanh.lui()') === true && a.dang() === '' && a.js('DiemDanh.lui()') === false);
await a.bam('.dd-the-nut [data-dd="kq"]'); await a.bam('[data-dd="chinh"]'); ok('nút luyện chủ đề yếu: vào làm bài đúng chủ đề', a.dang() === '' && a.$('#quiz-play').style.display === 'block' && a.js('quizOrder.every(q => q.category === "An toàn điện")'));
const lsA = a.ls(); await a.dong();

// 2) Mở lại trong ngày, cùng máy và máy khác
let b = await may({ kho, ls: lsA, phut: 60 }); ok('mở lần 2 cùng ngày: không hiện', b.dang() === '' && /lúc 05:12/.test(b.chu('#dd-the')), b.dang()); await b.dong();
b = await may({ kho, phut: 120 }); ok('máy khác cùng ngày: không hiện, thấy đúng giờ cũ', b.dang() === '' && /lúc 05:12/.test(b.chu('#dd-the')), [b.dang(), b.chu('#dd-the')]); await b.dong();
b = await may({ kho, phut: 120, cham: 400, cho: 2200 }); ok('máy khác, mạng chậm: chờ rồi vẫn không hiện', b.dang() === '', b.dang()); await b.dong();

// 3) Hôm sau
b = await may({ kho, ls: lsA, ngay: 1 }); ok('hôm sau: hiện lại, chuỗi 4', b.dang() === 'diemdanh' && /🔥 4\s*ngày/.test(b.chu('.dd-chuoi')), b.chu('.dd-chuoi')); const lsB = b.ls(); await b.dong();
b = await may({ kho, ls: lsB, ngay: 3 }); ok('bỏ một ngày (1/1): chuỗi về 1, sang năm mới', /🔥 1\s*ngày/.test(b.chu('.dd-chuoi')) && /Tháng 1\/2027có mặt 1 ngày/.test(b.chu('.dd-thang')), b.chu('#dd-khung')); await b.dong();

// 4) Để app mở qua đêm rồi quay lại
b = await may({ kho: {}, ls: LS }); await b.bam('.dd-x'); await b.bam('#dd-khung .secondary'); b.w.__lech += 864e5; b.w.dispatchEvent(new b.w.Event('focus')); await ngu(700);
ok('app mở qua đêm, quay lại: điểm danh ngày mới', b.dang() === 'diemdanh' && /31\/12\/2026/.test(b.chu('.dd-dau')), b.chu('#dd-khung')); await b.dong();

// 5) Đang bận thì chờ
b = await may({ kho: {}, ls: LS, vao: false }); b.js(`session = { uid: 'u1', name: 'Thử', role: 'member', email: 'a@x.com' }; enterApp(); startQuiz(); 0`); await ngu(700);
ok('đang làm bài: đã điểm danh nhưng chưa bật cửa sổ', b.dang() === '' && b.js('Study.attendAt("2026-12-30")') === 312, b.dang());
b.js('backToSetup()'); await ngu(600); ok('về màn chính mới hiện', b.dang() === 'diemdanh', b.dang()); await b.dong();
b = await may({ kho: {}, ls: LS, vao: false }); b.js(`session = { uid: 'u1', name: 'Thử', role: 'member', email: 'a@x.com' }; enterApp(); startQuiz(); 0`); await ngu(700); const lsC = b.ls(); await b.dong();
b = await may({ kho: {}, ls: lsC, phut: 5 }); ok('tắt app khi đang làm bài: lần sau vẫn được xem', b.dang() === 'diemdanh', b.dang()); await b.dong();

// 6) Người mới, mất mạng, đăng xuất
b = await may({ kho: {} }); await b.bam('[data-dd="chinh"]'); ok('người chưa có kết quả: lời chào thay số liệu', b.dang() === 'ketqua' && /Bạn chưa làm câu nào/.test(b.chu('#dd-khung')) && /Bắt đầu làm bài/.test(b.chu('#dd-khung')), b.chu('#dd-khung')); b.chup('3-nguoi-moi'); await b.dong();
b = await may({ kho: {}, ls: LS, matMang: true }); ok('mất mạng: vẫn điểm danh', b.dang() === 'diemdanh'); await b.bam('[data-dd="chinh"]', 700); ok('mất mạng: kết quả vẫn có tổng', /Tất cả100 câuđúng 76%lần gần nhất: hôm qua/.test(b.chu('#dd-khung')), b.chu('#dd-khung'));
b.js('teardownSession()'); ok('đăng xuất: đóng cửa sổ', b.dang() === ''); b.js(`session = { uid: 'u2', name: 'Người Hai', role: 'member', email: 'b@x.com' }; enterApp(); 0`); await ngu(700); ok('tài khoản khác trên cùng máy: điểm danh riêng', b.dang() === 'diemdanh' && /Chào Hai!/.test(b.chu('#dd-khung')) && /🔥 1\s*ngày/.test(b.chu('.dd-chuoi')), b.chu('#dd-khung')); await b.dong();
b = await may({ kho: {}, user: { uid: 'u9', name: '<img src=x onerror=alert(1)>', role: 'member', email: 'c@x.com' } }); ok('tên có mã HTML: không chèn được', !b.$('#dd-khung img') && !b.$('#dd-the img')); await b.dong();

// 7) Gộp, giới hạn dung lượng, nhận xét
b = await may({ vao: false });
const g = b.js(`(() => { const p = {}, q = {}; for (let i = 0; i < 400; i++) { const d = new Date(2026, 0, 1 + i); p['d' + dayStr(d).replace(/-/g, '')] = 1439; } for (let w = 1; w < 5; w++) { p['t' + w] = 100; for (let l = 1; l < 6; l++) p['l' + w + '-' + l] = 20817; } q.d20270204 = 300; q.t1 = 50; const m = Study.merge({ q: {}, s: {}, p }, { q: {}, s: {}, p: q }); return [JSON.stringify(m.p).length, m.p.d20270204, m.p.t1, Object.keys(m.p).filter(k => k[0] === 'd').length, m.p['l4-5']]; })()`);
ok('400 ngày: còn 200, dưới 5000 ký tự, giữ giờ sớm hơn, không đụng lộ trình', g[0] < 4500 && g[1] === 300 && g[2] === 100 && g[3] === 200 && g[4] === 20817, g);
const nx = b.js(`(() => { const F = DiemDanh._thu, r = {}; for (const [m, d] of Object.entries({ gioi: [40, 38, 0], kha: [40, 33, 1], on: [40, 24, 1], len: [40, 12, 1], nghi: [40, 30, 9], moi: [0, 0, 0], it: [3, 1, 1] })) { const o = { tong: d[0], n: d[0], ok: d[1], pct: d[0] ? Math.round(d[1] / d[0] * 100) : 0, cach: d[2], chuoi: 0 }; const l = []; for (let i = 0; i < 30; i++) l.push(F.loiNhanXet(o, dayStr(new Date(2027, 0, 1 + i)), 'u1')); r[m] = { dung: l.every(x => x.muc === m), lien: l.every((x, i) => !i || (x.tho[0] !== l[i - 1].tho[0] && x.vui[0] !== l[i - 1].vui[0])), cap: new Set(l.map(x => x.tho[0] + x.vui[0])).size, la: l.some(x => /undefined|NaN/.test(x.tho.join() + x.vui.join())) }; } return r; })()`);
ok('mỗi mức: đúng túi câu, hai ngày liền không trùng, không lỗi chữ', Object.values(nx).every((x) => x.dung && x.lien && !x.la), nx);
ok('30 ngày liền không lặp cặp thơ + câu vui (4 mức chính)', ['gioi', 'kha', 'on', 'len'].every((k) => nx[k].cap === 30), nx);
await b.dong();
ok('không có lỗi mã', !errs.length, errs.slice(0, 5));
console.log('\nđạt', pass, ' lỗi', fail); process.exit(fail ? 1 : 0);
