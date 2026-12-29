// Kiểm NO_SHUFFLE_RE (app.js) trên toàn bộ docs/questions.js, không cần trình duyệt.
// Chạy: node tools/app-test/no-shuffle.test.cjs
const fs = require('fs'), vm = require('vm'), path = require('path');
const docs = path.resolve(__dirname, '../../docs');
const app = fs.readFileSync(path.join(docs, 'app.js'), 'utf8');
const line = app.split('\n').find((l) => l.startsWith('const NO_SHUFFLE_RE ='));
const RE = vm.runInNewContext(line.replace(/^const NO_SHUFFLE_RE =/, '').replace(/;\s*$/, ''));
const ctx = {}; vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(docs, 'questions.js'), 'utf8') + ';this.Q = DEFAULT_QUESTIONS;', ctx);
const fixed = ctx.Q.filter((q) => q.options.some((o) => RE.test(String(o)))).map((q) => q.id);
let fail = 0; const ok = (n, c, x) => { if (!c) fail++; console.log(c ? 'ok  ' : 'LỖI', n, c ? '' : JSON.stringify(x)); };
const mustShuffle = ['tool252', 'hq71', 'hq360', 'hq489', 'hq530', 'hq765', 'hq848'];
ok('7 câu bị bắt nhầm trước đây nay được xáo', mustShuffle.every((id) => ctx.Q.some((q) => q.id === id) && !fixed.includes(id)), fixed);
// Câu thật sự là nhãn chữ cái trên hình / nhắc "A và B": giữ thứ tự
ok('câu chọn ký hiệu A–D vẫn không xáo', ['img2_765', 'img2_767', 'img2_791', 'img2_815'].every((id) => fixed.includes(id)), fixed);
const samples = { 'B': true, 'Đáp án A và C': true, 'Cả A và B đều đúng': true, 'đáp án trên': true, 'Tất cả các ý trên': true, 'tất cả đáp án': true,
  'mức và cách ly': false, 'thực và cảnh báo': false, 'b và c': false, 'Ab và Cd': false, 'Ba và Da': false };
for (const [s, want] of Object.entries(samples)) ok(`"${s}" → ${want ? 'không xáo' : 'xáo'}`, RE.test(s) === want);
console.log('Các câu không xáo:', fixed.join(', '));
process.exit(fail ? 1 : 0);
