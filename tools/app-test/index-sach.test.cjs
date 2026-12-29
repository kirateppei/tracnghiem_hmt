// Kiểm tra tĩnh index.html (node thuần, không cần trình duyệt): không còn dấu xung đột git, mỗi script nạp một lần,
// không có chữ nằm trực tiếp trong <body>. body là khung flex nên một dòng chữ sót lại sẽ thành một cột, đẩy cả trang
// rộng hơn màn hình điện thoại (đã xảy ra 30/12/2026).
// Chạy: node tools/app-test/index-sach.test.cjs [thư mục docs]
const fs = require('fs'), path = require('path');
const docs = path.resolve(process.argv[2] || path.join(__dirname, '../../docs')), html = fs.readFileSync(docs + '/index.html', 'utf8');
let pass = 0, fail = 0; const ok = (n, c, x) => { c ? pass++ : fail++; console.log(c ? 'ok  ' : 'LỖI', n, c ? '' : JSON.stringify(x)); };
const dau = []; for (const f of fs.readdirSync(docs)) if (/\.(html|js|json|css)$/.test(f)) fs.readFileSync(path.join(docs, f), 'utf8').split('\n').forEach((l, i) => { if (/^(<{7} |>{7} |={7}$)/.test(l)) dau.push(f + ':' + (i + 1)); });
ok('không còn dấu xung đột', !dau.length, dau);
const src = [...html.matchAll(/<script src="([^"?]+)/g)].map((m) => m[1]); ok('mỗi script nạp một lần', new Set(src).size === src.length, src.filter((s, i) => src.indexOf(s) !== i));
const than = html.slice(html.indexOf('<body>') + 6, html.lastIndexOf('</body>')).replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/g, '');
const don = new Set(['img', 'input', 'br', 'hr', 'source', 'meta', 'link']); let sau = 0, am = 0; const chu = [];
for (const m of than.matchAll(/<\/?([a-z][a-z0-9]*)\b(?:"[^"]*"|'[^']*'|[^>"'])*>|[^<]+|</gi)) { if (!m[1]) { if (sau === 0 && m[0].trim()) chu.push(m[0].trim().slice(0, 40)); continue; } if (m[0][1] === '/') { sau--; if (sau < 0) am++; } else if (!don.has(m[1].toLowerCase()) && !m[0].endsWith('/>')) sau++; }
ok('không có chữ nằm trực tiếp trong body', !chu.length, chu); ok('thẻ mở và đóng đủ', sau === 0 && !am, { sau, am });
console.log('\n' + pass + ' đạt, ' + fail + ' lỗi'); process.exit(fail ? 1 : 0);
