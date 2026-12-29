// Kiểm thử dữ liệu công khai: PDF bản vẽ là ảnh phẳng (không lớp chữ, không thông tin tác giả),
// ảnh không còn metadata (EXIF/XMP/ICC/chữ trong PNG), mọi đường dẫn ảnh/PDF trỏ tới file có thật.
// Chạy: node tools/app-test/privacy.test.cjs   (không cần trình duyệt)
const path = require('path'), fs = require('fs');
const docs = path.resolve(__dirname, '../../docs');
let pass = 0, fail = 0; const ok = (n, c, x) => { c ? pass++ : fail++; console.log(c ? 'ok  ' : 'LỖI', n, c ? '' : JSON.stringify(x)); };
const list = (f, head) => { const s = fs.readFileSync(path.join(docs, f), 'utf8'); return JSON.parse(s.slice(s.indexOf('['), s.lastIndexOf(']') + 1)); };

// PDF bản vẽ: 1 trang, đúng 1 ảnh, không font/chữ, không /Info, /Metadata
const drawings = list('drawings.js');
const pdfBad = [];
for (const d of drawings) {
  const b = fs.readFileSync(path.join(docs, 'banve', d.file + '.pdf')).toString('latin1');
  const imgs = (b.match(/\/Subtype\s*\/Image/g) || []).length;
  if (imgs !== 1 || /\/Font|\/Info|\/Metadata|\/Author|\/Producer|\/Creator/.test(b) || /BT[\s\S]*?ET/.test(b.replace(/stream[\s\S]*?endstream/g, ''))) pdfBad.push(d.file);
  // nội dung trang chỉ vẽ ảnh
  const m = b.match(/<< \/Length \d+ >>\nstream\n([^\n]*)\nendstream/);
  if (!m || !/^q [\d.]+ 0 0 [\d.]+ 0 0 cm \/Im0 Do Q$/.test(m[1])) pdfBad.push(d.file + ' (nội dung trang)');
}
ok(`${drawings.length} PDF bản vẽ đều là ảnh phẳng, không lớp chữ, không thông tin tác giả`, pdfBad.length === 0, pdfBad);
ok('tên file bản vẽ chỉ gồm chữ thường, số, gạch ngang', drawings.every((d) => /^[a-z0-9-]+$/.test(d.file)), drawings.map((d) => d.file).filter((f) => !/^[a-z0-9-]+$/.test(f)));

// Ảnh không còn metadata
const metaBad = [];
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? (e.name === 'vendor' ? [] : walk(path.join(dir, e.name))) : [path.join(dir, e.name)]);
let n = 0;
for (const f of walk(docs)) {
  const ext = path.extname(f).toLowerCase(); if (!['.webp', '.png', '.jpg', '.jpeg'].includes(ext)) continue;
  const b = fs.readFileSync(f); n++;
  if (ext === '.webp') {
    for (let i = 12; i + 8 <= b.length;) { const t = b.toString('latin1', i, i + 4), L = b.readUInt32LE(i + 4); if (['EXIF', 'XMP ', 'ICCP'].includes(t)) { metaBad.push(path.relative(docs, f) + ' ' + t); break; } i += 8 + L + (L & 1); }
  } else if (ext === '.png') {
    for (let i = 8; i + 8 <= b.length;) { const L = b.readUInt32BE(i), t = b.toString('latin1', i + 4, i + 8); if (['tEXt', 'iTXt', 'zTXt', 'eXIf', 'tIME'].includes(t)) { metaBad.push(path.relative(docs, f) + ' ' + t); break; } i += 12 + L; }
  } else if (b.includes('Exif\0') || b.includes('http://ns.adobe.com/xap')) metaBad.push(path.relative(docs, f));
}
ok(`${n} ảnh không còn metadata`, metaBad.length === 0, metaBad);

// Đường dẫn ảnh/video của câu hỏi và bản vẽ trỏ tới file có thật
const miss = [];
for (const q of list('questions.js')) if (q.mediaData && !q.mediaData.startsWith('data:') && !fs.existsSync(path.join(docs, q.mediaData))) miss.push(q.id);
for (const d of drawings) for (const p of [`banve/${d.file}.pdf`, `banve/hd/${d.file}.png`, `banve/t/${d.file}.webp`]) if (!fs.existsSync(path.join(docs, p))) miss.push(p);
ok('mọi đường dẫn media/ và banve/ đều có file', miss.length === 0, miss);

console.log(`\n${pass} đạt, ${fail} lỗi`); process.exit(fail ? 1 : 0);
