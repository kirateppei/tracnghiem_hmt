// Kiểm thử "Xác nhận và gửi quản lý": app thật (jsdom) gửi tới script thật tools/gui-phieu/Code.gs chạy với dịch vụ Google giả.
// KHÔNG kiểm được: Apps Script và Gmail thật, đường mạng thật từ trình duyệt, app APK.
// Chạy: NODE_PATH=<như phieu.test.cjs> node tools/app-test/phieu-gui.test.cjs [thư mục lưu HTML từng màn]
const fs = require('fs'), path = require('path'), vm = require('vm'); const { ngu, errs, trang, anhGia } = require('./phieu-dom.cjs');
let pass = 0, fail = 0; const ok = (n, c, x) => { c ? pass++ : fail++; console.log(c ? 'ok  ' : 'LỖI', n, c ? '' : JSON.stringify(x)); };

/* Google giả: Firestore nhận mã có chữ ký 'thật', luật như firestore.rules (chỉ đọc hồ sơ của mình) */
const b64u = (o) => Buffer.from(JSON.stringify(o)).toString('base64url'), ma = (email, ky = 'thật', con = 3000) => `${b64u({ alg: 'RS256' })}.${b64u({ email, exp: Date.now() / 1000 + con })}.${Buffer.from(ky).toString('base64url')}`;
function google() {
  const thu = [], kho = {}, goi = []; let quota = 100, ngay = '2026-12-30';
  const allowed = { 'tho@mau.vn': { name: { stringValue: 'Thợ Mẫu' }, active: { booleanValue: true } }, 'khoa@mau.vn': { active: { booleanValue: false } } };
  const g = { console: { error: (e) => goi.push('LỖI ' + e) }, JSON, Date, String, Number, encodeURIComponent,
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: (t) => ({ t, setMimeType() { return this; } }) },
    Utilities: { base64Decode: (s) => [...new Int8Array(Buffer.from(s, 'base64'))], base64DecodeWebSafe: (s) => { if (s.length % 4) throw new Error('sai độ dài'); return Buffer.from(s, 'base64url'); }, newBlob: (b, ty, ten) => ({ b: Buffer.from(b), ty, ten, getDataAsString: () => Buffer.from(b).toString() }), formatDate: () => ngay },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => (k in kho ? kho[k] : null), setProperties: (o) => { Object.values(o).forEach((v) => { if (v.length > 9000) throw new Error('quá 9 KB'); }); Object.assign(kho, o); } }) },
    Session: { getEffectiveUser: () => ({ getEmail: () => 'chu-script@mau.vn' }) },
    MailApp: { getRemainingDailyQuota: () => quota, sendEmail: (m) => { quota--; thu.push(m); } },
    UrlFetchApp: { fetch: (u, o) => { goi.push(u); const m = /allowed\/([^/?]+)$/.exec(u), t = o.headers.Authorization.slice(7).split('.'), tra = (c, b) => ({ getResponseCode: () => c, getContentText: () => JSON.stringify(b || {}) });
      if (Buffer.from(t[2], 'base64url').toString() !== 'thật') return tra(403); const e = JSON.parse(Buffer.from(t[1], 'base64url')).email.toLowerCase(), d = decodeURIComponent(m[1]); if (e !== d) return tra(403); return allowed[d] ? tra(200, { fields: allowed[d] }) : tra(404); } } };
  vm.createContext(g); vm.runInContext(fs.readFileSync(path.resolve(__dirname, '../gui-phieu/Code.gs'), 'utf8'), g);
  return { thu, kho, goi, post: (body) => JSON.parse(g.doPost({ postData: { contents: typeof body === 'string' ? body : JSON.stringify(body) } }).t), get: () => JSON.parse(g.doGet().t), quota: (n) => { quota = n; }, ngay: (n) => { ngay = n; } };
}
const PDF = Buffer.from('%PDF-1.4 thử').toString('base64'), dung = (x = {}) => ({ token: ma('tho@mau.vn'), id: 'abc123xyz', sua: 1, ten: 'Nhà mẫu', kq: 'Đạt', tom: 'x', file: 'a.pdf', pdf: PDF, ...x });

(async () => {
  // 1. Script nhận
  let g = google(); ok('script: nhân viên trong danh sách gửi được, thư tới chủ script', g.post(dung()).ok && g.thu.length === 1 && g.thu[0].to === 'chu-script@mau.vn' && g.thu[0].replyTo === 'tho@mau.vn' && g.thu[0].attachments[0].b.toString() === '%PDF-1.4 thử', g.thu);
  ok('script: gửi lại cùng một bản thì không có thư thứ hai; bản sửa thì có', g.post(dung()).trung && g.thu.length === 1 && g.post(dung({ sua: 2 })).ok && g.thu.length === 2);
  const xau = [['không mã', { token: '' }, 'dang-nhap'], ['mã tự bịa', { token: ma('tho@mau.vn', 'giả') }, 'khong-quyen'], ['mã hết hạn', { token: ma('tho@mau.vn', 'thật', -5) }, 'dang-nhap'], ['người ngoài danh sách', { token: ma('la@mau.vn') }, 'khong-quyen'], ['người bị khoá', { token: ma('khoa@mau.vn') }, 'khong-quyen'], ['email lách đường dẫn', { token: ma('../config/access@x.y') }, 'dang-nhap'], ['không phải PDF', { pdf: Buffer.from('<html>').toString('base64') }, 'sai'], ['mã phiếu lạ', { id: '../x' }, 'sai'], ['nặng quá', { pdf: 'JVBERi0' + 'A'.repeat(23e6) }, 'qua-lon']];
  g = google(); for (const [n, x, m] of xau) { const r = g.post(dung(x)); ok(`script chặn: ${n}`, !r.ok && r.ma === m && !g.thu.length, r); }
  ok('script chặn: nội dung không phải JSON', g.post('{{').ma === 'sai' && g.post('null').ma === 'sai' && !g.thu.length);
  ok('script: mở bằng trình duyệt không lộ gì', JSON.stringify(g.get()) === '{"ok":true,"dichVu":"phieu-lap-dat"}');
  g.post(dung({ ten: 'Nhà\r\nBcc: la@x.vn', file: '../../a b"\r\n.exe', tom: 'a'.repeat(9000) })); const t0 = g.thu[0]; ok('script: xuống dòng trong tên không chen được tiêu đề thư, tên file sạch, nội dung cắt ngắn', !/[\r\n]/.test(t0.subject) && /^[\w.-]+\.pdf$/.test(t0.attachments[0].ten) && t0.body.length < 4300 && !t0.htmlBody, [t0.subject, t0.attachments[0].ten]);
  g = google(); let r; for (let i = 1; i <= 21; i++) r = g.post(dung({ sua: i })); ok('script: mỗi người 20 thư một ngày, sang ngày thì gửi tiếp', r.ma === 'het-luot' && g.thu.length === 20 && (g.ngay('2026-12-31'), g.post(dung({ sua: 99 })).ok));
  g = google(); g.quota(0); ok('script: Gmail hết hạn mức thì báo, không lỗi', g.post(dung()).ma === 'het-luot');

  // 2. App gửi tới script
  const mang = (g) => { const m = { tat: false, loi: '', cham: 0, lan: 0, den: [], fetch0: null }; m.truoc = (w) => { w.PHIEU_GUI_URL = 'https://script.thu/exec'; Object.defineProperty(w.navigator, 'onLine', { get: () => !m.tat, configurable: true }); w.FileReader = class { readAsDataURL(b) { b.arrayBuffer().then((a) => { this.result = 'data:x;base64,' + Buffer.from(a).toString('base64'); this.onload(); }); } };
    const goc = w.fetch; w.fetch = async (u, o) => { if (u !== 'https://script.thu/exec') return goc(u, o); m.lan++; m.den.push(o); if (m.cham) await ngu(m.cham); if (m.tat) throw new TypeError('Failed to fetch'); if (m.loi === 'html') return { json: async () => { throw new SyntaxError('<html>'); } }; const kq = g.post(o.body); if (m.loi === 'mat-tra-loi') throw new TypeError('Failed to fetch'); return { json: async () => kq }; }; }; return m; };
  const vao = (p, email = 'tho@mau.vn') => p.w.eval(`fbAuth = { currentUser: { getIdToken: async () => ${JSON.stringify(ma(email))} } }`);
  const lap = async (p, ten) => { await p.bam('#pl-muc .toc-head'); await p.bam('[data-pl="moi"]'); await ngu(100); p.go('[data-f="info.ten"]', ten); await p.bam('.pl-buoc [data-b="xuat"]'); };
  const xn = async (p, dongY = true) => { p.$('[data-pl="xac-nhan"]').click(); await ngu(50); const c = p.$('#confirm-modal-text').textContent; p.w.eval(`resolveConfirm(${dongY})`); return c; };
  const doi = async (f, n = 60) => { for (let i = 0; i < n && !f(); i++) await ngu(100); return f(); };

  g = google(); let m = mang(g), p = trang({ truoc: m.truoc }); vao(p); await lap(p, 'Nhà gửi thử');
  ok('chưa gửi gì thì không thấy nút Gửi lại (CSS của nút không được đè hidden)', p.w.getComputedStyle(p.$('#pl-thu-lai')).display === 'none');
  await p.bam('[data-pl="xac-nhan"]'); ok('chưa chọn kết luận thì chưa cho xác nhận', /Chọn kết luận/.test(p.$('#toast').textContent) && !m.lan);
  await p.bam('[data-pl="kl"][data-v="dat"]'); const cau = await xn(p, false); await ngu(200); ok('hỏi lại rõ tên, kết luận, số ảnh; bấm Huỷ thì không gửi', /Nhà gửi thử/.test(cau) && /Đạt, bàn giao được/.test(cau) && /0 ảnh/.test(cau) && !m.lan, cau);
  m.cham = 400; await xn(p); await doi(() => m.lan === 1); ok('đang gửi: ghi "Đang gửi", chưa ghi "Đã gửi"', /Đang gửi/.test(p.$('#pl-gui').textContent) && !/Đã gửi/.test(p.$('#pl-gui').textContent), p.$('#pl-gui').textContent);
  await doi(() => /Đã gửi quản lý lúc/.test(p.$('#pl-gui').textContent)); m.cham = 0;
  ok('script trả lời rồi mới ghi "Đã gửi quản lý"', /Đã gửi quản lý lúc \d\d:\d\d/.test(p.$('#pl-gui').textContent) && g.thu.length === 1 && g.thu[0].attachments[0].b.toString('latin1', 0, 5) === '%PDF-' && /Nhà gửi thử \(Đạt, bàn giao được\)/.test(g.thu[0].subject) && /Cần xem lại/.test(g.thu[0].body), [p.$('#pl-gui').textContent, g.thu.length]);
  ok('yêu cầu gửi dạng đơn giản (text/plain, POST) để khỏi vướng CORS', m.den[0].method === 'POST' && Object.keys(m.den[0].headers).join() === 'Content-Type' && /^text\/plain/.test(m.den[0].headers['Content-Type']));
  p.go('[data-f="kl.ton"]', 'thêm ghi chú'); await ngu(50); ok('sửa sau khi gửi: báo cần xác nhận lại', /đã sửa sau đó/.test(p.$('#pl-gui').textContent)); await p.bam('[data-pl="lui"]'); await ngu(200); ok('danh sách cũng báo vậy', /đã sửa sau đó/.test(p.$('.pl-ds').textContent));

  // Mất mạng, tắt app, mở lại có mạng
  g = google(); m = mang(g); m.tat = true; p = trang({ truoc: m.truoc }); vao(p); await lap(p, 'Nhà mất mạng'); await p.bam('[data-pl="kl"][data-v="con"]'); await xn(p); await doi(() => /chờ mạng/.test(p.$('#pl-gui').textContent));
  ok('mất mạng: ghi "Đang chờ mạng", không gọi máy chủ', /Đang chờ mạng/.test(p.$('#pl-gui').textContent) && !m.lan && !g.thu.length, p.$('#pl-gui').textContent); await p.chup('g1-cho-mang'); await p.bam('[data-pl="lui"]'); await ngu(100);
  const m2 = mang(g), q = trang({ idb: p.idb, truoc: m2.truoc }); vao(q); await doi(() => g.thu.length === 1, 80); await ngu(200); ok('mở lại app khi có mạng: tự gửi, không cần vào phiếu', g.thu.length === 1 && /Đã gửi phiếu "Nhà mất mạng"/.test(q.$('#toast').textContent), [g.thu.length, q.$('#toast').textContent]);
  await q.bam('#pl-muc .toc-head'); await ngu(200); ok('danh sách ghi đã gửi quản lý', /Đã gửi quản lý lúc/.test(q.$('.pl-ds').textContent));

  // Trả lời bị rớt giữa đường: gửi lại không ra hai thư; có mạng lại thì gửi ngay
  g = google(); m = mang(g); m.loi = 'mat-tra-loi'; p = trang({ truoc: m.truoc }); vao(p); await lap(p, 'Nhà rớt'); await p.bam('[data-pl="kl"][data-v="dat"]'); await xn(p); await doi(() => /Chưa gửi được/.test(p.$('#pl-gui').textContent));
  ok('mất trả lời: không dám ghi đã gửi, có nút Gửi lại', /Chưa nhận được trả lời/.test(p.$('#pl-gui').textContent) && !p.$('#pl-thu-lai').hidden && g.thu.length === 1, p.$('#pl-gui').textContent);
  m.loi = ''; p.w.dispatchEvent(new p.w.Event('online')); await doi(() => /Đã gửi quản lý/.test(p.$('#pl-gui').textContent)); ok('có mạng lại: xong, quản lý chỉ nhận 1 thư', /Đã gửi quản lý/.test(p.$('#pl-gui').textContent) && g.thu.length === 1);

  // Người ngoài danh sách, script hỏng
  g = google(); m = mang(g); p = trang({ truoc: m.truoc }); vao(p, 'la@mau.vn'); await lap(p, 'Nhà lạ'); await p.bam('[data-pl="kl"][data-v="dat"]'); await xn(p); await doi(() => /Chưa gửi được/.test(p.$('#pl-gui').textContent)); ok('người chưa có trong danh sách: báo rõ lý do, dừng', /chưa có trong danh sách nhân viên/.test(p.$('#pl-gui').textContent) && !g.thu.length); await p.chup('g2-loi');
  vao(p); await p.bam('[data-pl="thu-lai"]'); await doi(() => /Đã gửi quản lý/.test(p.$('#pl-gui').textContent)); ok('được thêm email rồi bấm Gửi lại ngay: gửi được', g.thu.length === 1);
  m = mang(google()); m.loi = 'html'; p = trang({ truoc: m.truoc }); vao(p); await lap(p, 'Nhà hỏng'); await p.bam('[data-pl="kl"][data-v="dat"]'); await xn(p); await doi(() => /Chưa gửi được/.test(p.$('#pl-gui').textContent)); await p.w.PhieuLapDat._thu.guiHang(); ok('máy nhận trả về trang lạ: giữ phiếu trong hàng chờ, chờ một lát mới thử lại', m.lan === 1 && p.w.PhieuLapDat._thu.hang()[p.T().cur().id].lan === 1);

  // Xác nhận bản mới trong lúc bản cũ đang gửi; xoá phiếu khi đang chờ
  g = google(); m = mang(g); m.cham = 1500; p = trang({ truoc: m.truoc }); vao(p); await lap(p, 'Nhà đổi'); await p.bam('[data-pl="kl"][data-v="dat"]'); await xn(p); await doi(() => m.lan === 1); p.go('[data-f="kl.ton"]', 'bản hai'); await ngu(500); await xn(p); m.cham = 0; await ngu(2500); await p.w.PhieuLapDat._thu.guiHang(true); await doi(() => g.thu.length === 2);
  ok('xác nhận bản mới khi bản cũ đang gửi: cả hai bản đều tới, trạng thái theo bản mới', g.thu.length === 2 && /bản hai/.test(g.thu[1].body) && /^Đã gửi quản lý lúc [^,]*\.$/.test(p.$('#pl-gui').textContent), [g.thu.length, p.$('#pl-gui').textContent]);
  g = google(); m = mang(g); m.tat = true; p = trang({ truoc: m.truoc }); vao(p); await lap(p, 'Nhà xoá'); await p.bam('[data-pl="kl"][data-v="dat"]'); await xn(p); await doi(() => /chờ mạng/.test(p.$('#pl-gui').textContent)); await p.bam('[data-pl="lui"]'); await ngu(200); p.$('[data-pl="xoa"]').click(); await ngu(50); ok('xoá phiếu đang chờ: cảnh báo', /đang chờ gửi quản lý/.test(p.$('#confirm-modal-text').textContent)); p.w.eval('resolveConfirm(true)'); await ngu(200); m.tat = false; await p.w.PhieuLapDat._thu.guiHang(true); ok('xoá rồi thì không gửi nữa', !g.thu.length && !m.lan);

  // Tài khoản khác trên cùng máy không gửi hộ; chưa có địa chỉ script thì không hiện gì
  g = google(); m = mang(g); m.tat = true; p = trang({ truoc: m.truoc }); vao(p); await lap(p, 'Nhà A'); await p.bam('[data-pl="kl"][data-v="dat"]'); await xn(p); await ngu(300); const m3 = mang(g), k = trang({ idb: p.idb, truoc: m3.truoc, user: { uid: 'u2', name: 'B', role: 'member' } }); vao(k); await k.w.PhieuLapDat._thu.guiHang(true); ok('người khác đăng nhập trên máy không gửi hộ phiếu của người trước', !m3.lan && !g.thu.length);
  p = trang(); await lap(p, 'Không địa chỉ'); ok('chưa có địa chỉ script: chỉ còn nút tạo PDF như cũ', !p.$('[data-pl="xac-nhan"]') && !!p.$('.primary[data-pl="pdf"]'));
  // Máy đã có kho bản 1 (đang chạy trên app) nâng lên bản 2 không mất phiếu
  const { FDB } = require('./phieu-dom.cjs'), idb = new FDB.IDBFactory(); await new Promise((s) => { const o = idb.open('hmt-phieu', 1); o.onupgradeneeded = () => { o.result.createObjectStore('phieu', { keyPath: 'id' }); o.result.createObjectStore('anh', { keyPath: 'id' }).createIndex('pid', 'pid'); }; o.onsuccess = () => { const cu = JSON.parse(JSON.stringify(p.T().phieuMoi(false))); cu.info.ten = 'Phiếu bản cũ'; const t = o.result.transaction('phieu', 'readwrite'); t.objectStore('phieu').put(cu); t.oncomplete = () => { o.result.close(); s(); }; }; });
  const n = trang({ idb }); await n.bam('#pl-muc .toc-head'); await ngu(300); ok('phiếu đã lập bằng bản trên app hiện nay còn nguyên sau khi cập nhật', /Phiếu bản cũ/.test((n.$('.pl-ds') || {}).textContent || ''), n.$('#pl-man').textContent.slice(0, 200));
  ok('không có lỗi trang', !errs.length, errs);
  console.log(`\n${pass} đạt, ${fail} lỗi`); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error('DỪNG:', e, errs); process.exit(1); });
