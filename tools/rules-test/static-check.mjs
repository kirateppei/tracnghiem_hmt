// Kiểm tra TĨNH (không cần trình giả lập) các điều kiện luật mới so với dữ liệu app thật sự ghi.
// Chạy từ gốc repo: node tools/rules-test/static-check.mjs
// Đây chỉ là đối chiếu bằng tay các điều kiện; cần chạy thêm tighten-rules.test.mjs trên trình giả lập.
import { readFileSync } from 'node:fs';
const rules = readFileSync('firestore.rules', 'utf8'), app = readFileSync('docs/app.js', 'utf8'), prog = readFileSync('docs/progress.js', 'utf8');
let pass = 0, fail = 0; const ok = (n, c, x) => { c ? pass++ : fail++; console.log(c ? 'ok  ' : 'LỖI', n, c ? '' : JSON.stringify(x)); };

// 1) Khoá chủ đề trong luật = catKey(CATEGORIES) của app
const CATEGORIES = JSON.parse(app.match(/const CATEGORIES = (\[[^\]]*\]);/)[1]);
const catKeySrc = prog.match(/const catKey = (\(c\) => [^\n]*);\n/)[1];
const catKey = eval(catKeySrc);
const ruleKeys = [...rules.match(/function catKeys\(\) \{\s*return \[([^\]]*)\]/)[1].matchAll(/'([a-z0-9_]+)'/g)].map((m) => m[1]);
const appKeys = CATEGORIES.map(catKey);
ok('luật catKeys() khớp đúng mã chủ đề của app', JSON.stringify([...ruleKeys].sort()) === JSON.stringify([...appKeys].sort()), { ruleKeys, appKeys });
const checked = [...rules.matchAll(/catOk\(c, '([a-z0-9_]+)'\)/g)].map((m) => m[1]);
ok('validCat kiểm từng chủ đề trong catKeys()', JSON.stringify([...checked].sort()) === JSON.stringify([...ruleKeys].sort()), checked);

// 2) Giá trị wrong cho phép 0…200
const vals = rules.match(/function wrongVals\(\) \{\s*return \[([^\]]*)\]/)[1].split(',').map((x) => +x.trim());
ok('wrongVals() là đúng dãy 0…200', vals.length === 201 && vals.every((v, i) => v === i), vals.length);

// 3) results: app ghi pct = Math.round(score / total * 100) (app.js showResult) — luật cho lệch ≤ 1
ok('app làm tròn pct bằng Math.round(score/total*100)', /const pct = Math\.round\(\(score\/total\)\*100\);/.test(app));
let worst = 0; for (let t = 10; t <= 200; t++) for (let s = 0; s <= t; s++) worst = Math.max(worst, Math.abs(Math.round(s / t * 100) - s * 100 / t));
ok('mọi score/total 10…200: |pct − score×100/total| ≤ 1', worst <= 1 && /math\.abs\(d\.pct - d\.score \* 100\.0 \/ d\.total\) <= 1/.test(rules), worst);

// 4) reports: app chỉ tạo bằng .add() (id tự sinh 20 ký tự [A-Za-z0-9])
ok("app gửi báo lỗi bằng collection('reports').add(", /collection\('reports'\)\.add\(/.test(app) && !/collection\('reports'\)\.doc\([^)]*\)\.set\(/.test(app));
ok('luật reports chặn id khác 20 ký tự chữ/số', /allow create: if isMember\(\) && id\.matches\('\^\[A-Za-z0-9\]\{20\}\$'\) && validReport\(\);/.test(rules));
const AUTO = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const autoId = () => Array.from({ length: 20 }, () => AUTO[Math.floor(Math.random() * 62)]).join('');   // như AutoId.newId() của SDK
ok('mã tự sinh kiểu SDK khớp ^[A-Za-z0-9]{20}$', Array.from({ length: 1000 }, autoId).every((x) => /^[A-Za-z0-9]{20}$/.test(x)));

// 5) learn_daily: dựng đúng đối tượng progress.js gửi (increment đã cộng xong) và kiểm theo luật mới (viết lại bằng JS)
const cnt = (v, m) => Number.isInteger(v) && v >= 0 && v <= m;
const validCat = (c) => c && typeof c === 'object' && Object.keys(c).length <= 30 && Object.keys(c).every((k) => ruleKeys.includes(k))
  && Object.values(c).every((v) => v && typeof v === 'object' && Object.keys(v).every((f) => f === 'n' || f === 'ok') && cnt(v.n ?? 0, 20000) && cnt(v.ok ?? 0, 20000) && (v.ok ?? 0) <= (v.n ?? 0));
const validWrong = (w) => w && typeof w === 'object' && Object.keys(w).length <= 3000 && Object.values(w).every((v) => vals.includes(v));
const validEmail = (e, token) => typeof e === 'string' && e.length <= 120 && (e === '' || e === token.toLowerCase());
// giống progress.js bumpTopic + flush: r.cat[ck] = [n, ok], r.wrong[id] = số lần
const pend = { cat: { [catKey('An toàn điện')]: [3, 1], [catKey('Vận hành & bảo trì')]: [2, 2], [catKey(undefined)]: [1, 0] }, wrong: { g288: 2, q1735000000000abcdefghijkl: 1 } };
const sent = { cat: {}, wrong: {} };
for (const ck in pend.cat) sent.cat[ck] = { n: pend.cat[ck][0], ok: pend.cat[ck][1] };
for (const id in pend.wrong) sent.wrong[id] = pend.wrong[id];
ok('progress.js gửi cat {n,ok} số nguyên: hợp lệ', validCat(sent.cat), sent.cat);
ok('progress.js gửi wrong số nguyên: hợp lệ', validWrong(sent.wrong), sent.wrong);
ok('progress.js ghi email = session.email (đã chữ thường) hoặc ""', /email: String\(s\.email \|\| ''\)\.slice\(0, 120\)/.test(prog) && validEmail('a@x.com', 'A@x.com') && validEmail('', 'a@x.com') && !validEmail('b@x.com', 'a@x.com'));
ok('auth.js đặt session.email = user.email chữ thường', /email: \(user\.email \|\| ''\)\.toLowerCase\(\)/.test(readFileSync('docs/auth.js', 'utf8')));
ok('progress.js dùng increment cho cat/wrong (luật kiểm giá trị SAU cộng)', /extra\.cat\[ck\] = \{ n: inc\(/.test(prog) && /extra\.wrong\[id\] = inc\(/.test(prog));
ok('cat giá trị chuỗi / âm / ok>n / khoá lạ bị chặn', !validCat({ bien_tan: { n: '<x>', ok: 0 } }) && !validCat({ bien_tan: { n: -1, ok: 0 } }) && !validCat({ bien_tan: { n: 1, ok: 2 } }) && !validCat({ la: { n: 1, ok: 1 } }) && !validCat({ bien_tan: 5 }));
ok('wrong chuỗi / âm / số thực / >200 bị chặn', !validWrong({ a: 'x' }) && !validWrong({ a: -1 }) && !validWrong({ a: 1.5 }) && !validWrong({ a: 201 }));
console.log(`\n${pass} đạt, ${fail} lỗi`); process.exit(fail ? 1 : 0);
