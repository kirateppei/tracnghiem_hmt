// Kiểm thử các điều kiện luật mới: id báo lỗi, pct khớp score/total, giá trị cat/wrong và email trong learn_daily.
// Đã chạy trên trình giả lập ngày 30/12/2026: đạt hết. Chạy theo README.md, thay tên file test.
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import { readFileSync } from 'node:fs';
import { serverTimestamp, doc, setDoc, addDoc, collection, increment } from 'firebase/firestore';
const env = await initializeTestEnvironment({ projectId: 'demo-hmt', firestore: { rules: readFileSync('firestore.rules', 'utf8'), host: '127.0.0.1', port: 8089 } });
const ctx = (u, e) => env.authenticatedContext(u, { email: e, email_verified: true }).firestore();
const me = ctx('uA', 'a@x.com'), upper = ctx('uU', 'Up@X.com');
let pass = 0, fail = 0;
const t = async (name, fn) => { try { await fn(); pass++; console.log('ok  ', name); } catch (e) { fail++; console.log('LỖI', name, '->', String(e.message || e).split('\n')[0].slice(0, 140)); } };

// ---------- reports: app gửi bằng .add() (id tự sinh 20 ký tự) ----------
const rep = (o = {}) => ({ qid: 'g288', q: 'Câu hỏi', note: 'sai đáp án', uid: 'uA', name: 'An', ts: serverTimestamp(), ...o });
await t('báo lỗi bằng .add() như app', () => assertSucceeds(addDoc(collection(me, 'reports'), rep())));
await t('báo lỗi id 20 ký tự tự đặt', () => assertSucceeds(setDoc(doc(me, 'reports/abcdefghijABCDEFGH12'), rep())));
await t("báo lỗi id chứa mã độc -> chặn", () => assertFails(setDoc(doc(me, "reports/x');alert(1);('"), rep())));
await t('báo lỗi id ngắn -> chặn', () => assertFails(setDoc(doc(me, 'reports/abc'), rep())));
await t('báo lỗi id 21 ký tự -> chặn', () => assertFails(setDoc(doc(me, 'reports/abcdefghijABCDEFGH123'), rep())));

// ---------- results: pct = Math.round(score / total × 100) như app ----------
const res = (score, total, o = {}) => ({ uid: 'uA', name: 'An', score, total, pct: Math.round(score / total * 100), level: 'Tất cả mức độ', ts: serverTimestamp(), ...o });
await t('kết quả 7/20 (pct 35)', () => assertSucceeds(addDoc(collection(me, 'results'), res(7, 20))));
await t('kết quả 2/30 (pct làm tròn 7)', () => assertSucceeds(addDoc(collection(me, 'results'), res(2, 30))));
await t('kết quả 1/200 (pct 1, lệch 0,5)', () => assertSucceeds(addDoc(collection(me, 'results'), res(1, 200))));
await t('kết quả 20/20 (pct 100)', () => assertSucceeds(addDoc(collection(me, 'results'), res(20, 20))));
await t('kết quả 0/10 (pct 0)', () => assertSucceeds(addDoc(collection(me, 'results'), res(0, 10))));
await t('pct 100 mà chỉ đúng 3/20 -> chặn', () => assertFails(addDoc(collection(me, 'results'), res(3, 20, { pct: 100 }))));
await t('pct lệch 2 -> chặn', () => assertFails(addDoc(collection(me, 'results'), res(10, 20, { pct: 52 }))));

// ---------- learn_daily ----------
// Giá trị trong cat không được kiểm (vượt giới hạn 1000 biểu thức khi đủ 13 chủ đề); chỉ kiểm khoá chủ đề.
const day = '2026-12-29';
const base = (uid, email, o = {}) => ({ uid, name: 'Tên do quản trị đặt', email, day, learnN: increment(1), learnOk: increment(1), quizN: increment(0), quizOk: increment(0), examN: increment(0), examOk: increment(0), newL: increment(0), totalL: 3, sec: increment(30), ts: serverTimestamp(), ...o });
const D = (db, uid) => doc(db, `learn_daily/${uid}_${day}`);
await t('ghi như app: cat {n,ok} bằng increment, wrong bằng increment', () => assertSucceeds(setDoc(D(me, 'uA'), base('uA', 'a@x.com', { cat: { an_toan_dien: { n: increment(2), ok: increment(1) }, khac: { n: increment(1), ok: increment(0) } }, wrong: { g288: increment(1), q1735000000000abcdefghijkl: increment(2) } }), { merge: true })));
await t('cộng dồn lần sau (giá trị sau cộng vẫn hợp lệ)', () => assertSucceeds(setDoc(D(me, 'uA'), base('uA', 'a@x.com', { cat: { an_toan_dien: { n: increment(3), ok: increment(3) } }, wrong: { g288: increment(5) } }), { merge: true })));
await t('email rỗng (tài khoản không có email) vẫn ghi', () => assertSucceeds(setDoc(doc(me, 'learn_daily/uA_2026-12-28'), Object.assign(base('uA', ''), { day: '2026-12-28' }), { merge: true })));
await t('email chữ hoa trong token, app ghi chữ thường', () => assertSucceeds(setDoc(D(upper, 'uU'), base('uU', 'up@x.com'), { merge: true })));
await t('tên hiển thị khác tên Google vẫn ghi (không ràng buộc name)', () => assertSucceeds(setDoc(doc(me, 'learn_daily/uA_2026-12-27'), Object.assign(base('uA', 'a@x.com', { name: 'Biệt danh' }), { day: '2026-12-27' }), { merge: true })));
await t('email người khác -> chặn', () => assertFails(setDoc(doc(me, 'learn_daily/uA_2026-12-26'), Object.assign(base('uA', 'b@x.com'), { day: '2026-12-26' }), { merge: true })));
await t('cat khoá chủ đề lạ -> chặn', () => assertFails(setDoc(doc(me, 'learn_daily/uA_2026-12-25'), Object.assign(base('uA', 'a@x.com', { cat: { chu_de_la: { n: 1, ok: 1 } } }), { day: '2026-12-25' }), { merge: true })));
await t('wrong giá trị chuỗi -> chặn', () => assertFails(setDoc(doc(me, 'learn_daily/uA_2026-12-25'), Object.assign(base('uA', 'a@x.com', { wrong: { g1: 'x' } }), { day: '2026-12-25' }), { merge: true })));
await t('wrong giá trị âm -> chặn', () => assertFails(setDoc(doc(me, 'learn_daily/uA_2026-12-25'), Object.assign(base('uA', 'a@x.com', { wrong: { g1: -3 } }), { day: '2026-12-25' }), { merge: true })));
await t('wrong giá trị số thực -> chặn', () => assertFails(setDoc(doc(me, 'learn_daily/uA_2026-12-25'), Object.assign(base('uA', 'a@x.com', { wrong: { g1: 1.5 } }), { day: '2026-12-25' }), { merge: true })));
await t('wrong > 200 lần/ngày -> chặn', () => assertFails(setDoc(doc(me, 'learn_daily/uA_2026-12-25'), Object.assign(base('uA', 'a@x.com', { wrong: { g1: 201 } }), { day: '2026-12-25' }), { merge: true })));
await t('wrong 3000 câu, mỗi câu 1 lần (biên)', () => assertSucceeds(setDoc(doc(me, 'learn_daily/uA_2026-12-24'), Object.assign(base('uA', 'a@x.com', { wrong: Object.fromEntries(Array.from({ length: 3000 }, (_, i) => ['q' + i, 1 + (i % 200)])) }), { day: '2026-12-24' }), { merge: true })));

const allCat = Object.fromEntries(['kien_thuc_co_ban', 'tam_pin_quang_dien', 'bien_tan', 'pin_luu_tru', 'lap_dat', 'an_toan_dien', 'van_hanh_bao_tri', 'dau_noi_luoi_dien', 'tinh_toan_he_thong', 'dung_cu_do_luong', 'giam_sat_van_hanh', 'chinh_sach_phap_luat', 'khac'].map((k) => [k, { n: increment(50), ok: increment(30) }]));
const bigWrong = () => Object.fromEntries(Array.from({ length: 3000 }, (_, i) => ['q' + i, increment(1 + (i % 100))]));
await t('ghi đủ 13 chủ đề + 3000 câu sai bằng increment (nặng nhất)', () => assertSucceeds(setDoc(doc(me, 'learn_daily/uA_2026-12-23'), Object.assign(base('uA', 'a@x.com', { cat: allCat, wrong: bigWrong() }), { day: '2026-12-23' }), { merge: true })));
await t('cộng dồn lần hai lên tài liệu nặng nhất', () => assertSucceeds(setDoc(doc(me, 'learn_daily/uA_2026-12-23'), Object.assign(base('uA', 'a@x.com', { cat: allCat, wrong: bigWrong() }), { day: '2026-12-23' }), { merge: true })));
await t('lần ghi dự phòng không kèm cat/wrong lên tài liệu nặng nhất', () => assertSucceeds(setDoc(doc(me, 'learn_daily/uA_2026-12-23'), Object.assign(base('uA', 'a@x.com'), { day: '2026-12-23' }), { merge: true })));

await env.cleanup(); console.log(`\n${pass} đạt, ${fail} lỗi`); process.exit(fail ? 1 : 0);
