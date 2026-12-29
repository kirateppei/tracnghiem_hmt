// Kiểm thử Phiếu lắp đặt trên index.html thật, bằng DOM giả lập (jsdom), không cần trình duyệt.
// Kho IndexedDB giả lập (fake-indexeddb), vẽ PDF bằng canvas thật (@napi-rs/canvas).
// KHÔNG kiểm được: bố cục màn hình, máy ảnh, bảng chia sẻ của điện thoại (phải thử trên máy thật).
// Chạy: NODE_PATH=<node_modules có jsdom, fake-indexeddb, @napi-rs/canvas> node tools/app-test/phieu.test.cjs [thư mục lưu PDF và HTML từng màn]
const fs = require('fs'); const { out, ngu, errs, trang, anhGia, chuPdf } = require('./phieu-dom.cjs');
let pass = 0, fail = 0; const ok = (n, c, x) => { c ? pass++ : fail++; console.log(c ? 'ok  ' : 'LỖI', n, c ? '' : JSON.stringify(x)); };

(async () => {
  let p = trang(); ok('app mở được, không lỗi khi vào', !p.w.__loiVao, p.w.__loiVao);
  ok('tab tên Công cụ, Phiếu lắp đặt là số 1, các mục sau từ số 2', p.$('[data-tab="guide"] .tl').textContent === 'Công cụ' && p.$('#pl-muc .toc-num').textContent === '1' && /toc-num">2</.test(p.w.eval("TOC_SECTIONS = [{ id: 'x', title: 'X', sub: '' }]; renderTOC(); const h = document.getElementById('toc-list').innerHTML; TOC_SECTIONS = []; h")) && p.$('#pl-muc').style.display === '' && p.$('#pl-muc').nextElementSibling.id === 'bg-section' && p.$('#bg-section').nextElementSibling.id === 'toc-list');
  await p.bam('#pl-muc .toc-head'); ok('mở danh sách, chưa có phiếu', p.$('#pl-man.mo') && !p.$('.pl-ds') && !p.$('[data-pl="moi-cu"]')); await p.chup('1-danh-sach-trong');

  // Lập phiếu, gõ, tự lưu
  await p.bam('[data-pl="moi"]'); ok('phiếu mới: có ngày hôm nay, người lập là người đăng nhập', p.$('[data-f="info.ngay"]').value.length === 10 && p.$('[data-f="info.lap"]').value === 'Nguyễn Văn Thử');
  p.go('[data-f="info.ten"]', 'Nhà mẫu số 1 (thử)'); p.go('[data-f="info.khach"]', 'Khách Mẫu'); p.go('[data-f="info.diachi"]', 'Số 0, đường Mẫu, xã Thử'); p.go('[data-f="info.doi"]', 'Thợ Mẫu A: đấu nối DC\nThợ Mẫu B: khung giàn'); await p.chup('2-cong-trinh');
  await p.bam('.pl-buoc [data-b="tb"]');
  const tb = (i, o) => Object.keys(o).forEach((k) => p.go(`[data-f="tb.${i}.${k}"]`, o[k]));
  tb(0, { model: 'Hãng Mẫu 550', w: '550', sl: '20', voc: '49,5', k: '-0,27' }); tb(1, { model: 'Biến tần Mẫu 10K', cs: '10', serial: 'THU0000001' });
  await p.bam('[data-pl="them-tb"][data-k="pin"]'); tb(2, { model: 'Pin Mẫu', cs: '16', v: '52,8' });
  await p.file('input[data-ref][capture]', [await anhGia('TEM TẤM PIN', '#30506e')]);
  ok('chụp tem: ảnh gắn đúng thiết bị, có chú thích', p.T().anh().length === 1 && /Tem tấm pin Hãng Mẫu 550/.test(p.T().anh()[0].chu) && p.T().anh()[0].nhom === 'tem', p.T().anh().map((a) => a.chu)); await p.chup('3-thiet-bi');
  const a0 = p.T().anh()[0], raw = chuPdf(await a0.blob.arrayBuffer());
  ok('ảnh được nén còn 1600 px và không còn GPS', a0.w === 1600 && a0.h === 1200 && !/GPS|Exif/.test(raw), [a0.w, a0.h]);

  // Số đo
  await p.bam('.pl-buoc [data-b="do"]'); const ch = (i, o) => Object.keys(o).forEach((k) => p.go(`[data-f="chuoi.${i}.${k}"]`, o[k]));
  ch(0, { mppt: 'MPPT 1', n: '10', t: '45', voc: '468', cd: '200', a: '9,8' }); await p.bam('[data-pl="them-chuoi"]');
  ok('chuỗi mới chép số tấm và nhiệt độ của chuỗi trước', p.$('[data-f="chuoi.1.n"]').value === '10' && p.$('[data-f="chuoi.1.t"]').value === '45' && p.$('[data-f="chuoi.1.voc"]').value === '');
  ch(1, { mppt: 'MPPT 2', voc: '421', cd: '0,4' }); p.go('[data-f="ac.ln"]', '231'); p.go('[data-f="dat.r"]', '3,2'); p.go('[data-f="dat.tt"]', 'nắng, đất khô');
  const moc = p.$$('[data-moc]').map((e) => [e.className, e.textContent]);
  ok('chuỗi đủ tấm: hợp lý, cách điện đạt', / ok/.test(moc[0][0]) && /468/.test(moc[0][1]) && / ok/.test(moc[1][0]), moc);
  ok('chuỗi thiếu 1 tấm và rò: báo đỏ', / bad/.test(moc[2][0]) && /Thấp hơn khoảng 1/.test(moc[2][1]) && / bad/.test(moc[3][0]) && /Dưới 1 MΩ/.test(moc[3][1]), moc); await p.chup('4-so-do');
  ok('số âm: ngược cực', (() => { ch(1, { voc: '-468' }); const t = p.$('[data-moc="voc-1"]').textContent; ch(1, { voc: '421' }); return /ngược cực/.test(t); })());
  ok('gõ chữ vào ô số: không đánh giá bừa', (() => { ch(1, { cd: 'abc' }); const t = p.$('[data-moc="cd-1"]').textContent; ch(1, { cd: '0,4' }); return t === ''; })());

  // Kiểm tra
  await p.bam('.pl-buoc [data-b="kt"]'); ok('đủ 35 mục lấy từ checklist của app', p.$$('.pl-kt').length === 35 && p.w.eval('CHECKLIST.flatMap(g => g.items).length') === 35);
  for (const g of ['0', '1', '2', 'pin', '3', '4']) for (let i = 0; i < 5; i++) await p.w.eval(`document.querySelector('[data-pl="kt"][data-k="${g}-${i}"][data-v="dat"]').click()`);
  await p.bam('[data-pl="kt"][data-k="2-3"][data-v="loi"]'); p.go('[data-gc="2-3"]', 'Khung dãy 2 chưa nối đất, hẹn làm lại');
  ok('đếm mục và ghi chú khi chưa đạt', p.$('[data-dem="2"]').textContent === '5/5' && p.$('[data-dem="ks"]').textContent === '0/5' && !p.$('[data-gc="2-3"]').hidden && p.T().cur().kt['2-3'] === 'loi'); await p.chup('5-kiem-tra');
  await p.bam('[data-pl="kt"][data-k="3-4"][data-v="dat"]'); ok('bấm lại lần nữa thì bỏ chọn', !('3-4' in p.T().cur().kt));

  // Ảnh
  await p.bam('.pl-buoc [data-b="anh"]');
  await p.file('input[data-anh="mai"][multiple]', [await anhGia('TOÀN MÁI', '#2f7d5b'), await anhGia('TOÀN MÁI, ẢNH DỌC', '#7a5b2f', 1500, 2000)]);
  await p.file('input[data-anh="ac"][multiple]', [await anhGia('TỦ ĐIỆN', '#6e3040'), new File(['không phải ảnh'], 'x.jpg', { type: 'image/jpeg' })]);
  ok('thêm nhiều ảnh một lúc, file hỏng bị bỏ qua có báo', p.T().anh().length === 4 && /1 ảnh không thêm được/.test(p.$('#toast').textContent), [p.T().anh().length, p.$('#toast').textContent]); await p.chup('6-anh');

  // Xuất
  await p.bam('.pl-buoc [data-b="xuat"]'); const th = p.$$('.pl-thieu button').map((e) => e.textContent);
  ok('soát trước khi xuất: thiếu serial pin, chuỗi lệch, cách điện thấp, mục chưa đạt, chưa kết luận', [/Pin lưu trữ Pin Mẫu: chưa có serial/, /Chuỗi 2: Thấp hơn/, /Chuỗi 2: cách điện 0,4/, /Chưa đạt: Tiếp địa khung/, /Chưa chọn kết luận/].every((r) => th.some((t) => r.test(t))), th);
  await p.bam('[data-pl="kl"][data-v="con"]'); p.go('[data-f="kl.ton"]', 'Hẹn quay lại nối đất khung dãy 2 và đo lại cách điện Chuỗi 2.'); await p.chup('7-xuat');
  await p.bam('[data-pl="pdf"]'); for (let i = 0; i < 60 && !p.T().kq(); i++) await ngu(200);
  const kq = p.T().kq(), pdf = Buffer.from(await kq.blob.arrayBuffer()), t = chuPdf(pdf); if (out) fs.writeFileSync(`${out}/${kq.ten}`, pdf);
  ok('tên file không dấu, có ngày', /^Phieu-lap-dat_Nha-mau-so-1-thu_\d{4}-\d\d-\d\d\.pdf$/.test(kq.ten), kq.ten);
  const xr = +/startxref\n(\d+)/.exec(t)[1], off = t.slice(xr).split('\n').filter((l) => / 00000 n/.test(l)).map((l) => +l.slice(0, 10));
  ok('PDF đúng cấu trúc: bảng xref trỏ đúng từng đối tượng, đủ trang', t.slice(xr, xr + 4) === 'xref' && off.every((o, i) => t.startsWith(`${i + 1} 0 obj`, o)) && +/\/Count (\d+)/.exec(t)[1] === kq.trang.length && kq.trang.length >= 3, [off.length, kq.trang.length]);
  ok('không có share: chỉ có nút tải về', !p.$('[data-pl="gui"]') && !!p.$('[data-pl="tai"]')); await p.chup('8-da-tao');
  p.w.navigator.canShare = () => true; let chia = null; p.w.navigator.share = async (x) => { chia = x; };
  await p.bam('[data-pl="pdf"]'); await ngu(100); for (let i = 0; i < 60 && !p.$('[data-pl="gui"]'); i++) await ngu(200);
  await p.bam('[data-pl="gui"]'); await ngu(200); ok('gửi: bảng chia sẻ nhận đúng 1 file PDF', chia && chia.files.length === 1 && chia.files[0].type === 'application/pdf' && chia.files[0].size > 5e4);
  await p.bam('[data-pl="lui"]'); await ngu(200); ok('danh sách ghi "Đã gửi PDF", đếm ảnh', /Đã gửi PDF/.test(p.$('.pl-ds').textContent) && /4 ảnh/.test(p.$('.pl-ds').textContent), p.$('.pl-ds').textContent);

  // Mở lại trên trang mới (tải lại app): dữ liệu còn nguyên
  let q = trang({ idb: p.idb }); await q.bam('#pl-muc .toc-head'); await ngu(200); await q.bam('[data-pl="mo"]'); await ngu(100);
  ok('tải lại app: phiếu, số đo, ghi chú, ảnh còn nguyên', q.T().cur().chuoi[1].cd === '0,4' && q.T().cur().note['2-3'].startsWith('Khung') && q.T().anh().length === 4);
  q.go('[data-f="info.khach"]', 'Khách Mẫu 2'); q.w.dispatchEvent(new q.w.Event('pagehide')); await ngu(100);
  let r = trang({ idb: p.idb }); await r.bam('#pl-muc .toc-head'); await ngu(200); ok('tắt trang ngay sau khi gõ vẫn lưu, danh sách báo đã sửa sau lần gửi', /Đã sửa sau lần gửi/.test(r.$('.pl-ds').textContent)); await r.bam('[data-pl="mo"]'); await ngu(100); ok('giá trị vừa gõ còn', r.$('[data-f="info.khach"]').value === 'Khách Mẫu 2');

  // Nút Back
  ok('Back: trong phiếu về danh sách, rồi đóng', r.w.PhieuLapDat.lui() && !r.T().cur() && (await ngu(200), r.w.PhieuLapDat.dangMo()) && r.w.PhieuLapDat.lui() && !r.w.PhieuLapDat.dangMo() && !r.w.PhieuLapDat.lui());

  // Tài khoản khác trên cùng máy
  const k = trang({ idb: p.idb, user: { uid: 'u2', name: 'Người Khác', role: 'member' } }); await k.bam('#pl-muc .toc-head'); await ngu(200);
  ok('tài khoản khác không thấy phiếu, chỉ thấy số lượng', !k.$('.pl-ds') && /còn 1 phiếu của tài khoản khác/.test(k.$('#pl-man').textContent) && !/Nhà mẫu/.test(k.$('#pl-man').textContent));

  // Lấy từ checklist cũ
  const cu = JSON.stringify({ name: 'Nhà cũ', done: { '0-0': 1, '4-4': 1, 'bt1-0': 1 }, notes: { '1-1': '745 V', _: 'chung', _bt: 'bảo trì' } });
  const c = trang({ ls: { 'hmt-checklist': cu } }); await c.bam('#pl-muc .toc-head'); await ngu(100); ok('mời lấy dấu tích từ checklist đang có', /Nhà cũ\): 2 mục, 1 ghi chú/.test(c.$('[data-pl="moi-cu"]').textContent), c.$('[data-pl="moi-cu"]') && c.$('[data-pl="moi-cu"]').textContent);
  await c.bam('[data-pl="moi-cu"]'); await ngu(100); const f = c.T().cur();
  ok('chép đúng tên, dấu tích, ghi chú; checklist cũ giữ nguyên', f.info.ten === 'Nhà cũ' && f.kt['0-0'] === 'dat' && f.kt['4-4'] === 'dat' && Object.keys(f.kt).length === 2 && f.note['1-1'] === '745 V' && f.kl.ton === 'chung' && c.w.localStorage.getItem('hmt-checklist') === cu);

  await c.bam('.pl-buoc [data-b="kt"]'); c.$('[data-pl="kt"][data-k="pin-0"][data-v="dat"]').click(); await c.bam('[data-pl="ca-nhom"][data-k="pin"]');
  ok('"Không có cả nhóm" chỉ điền mục chưa ghi, không đè mục đã ghi', f.kt['pin-0'] === 'dat' && ['1', '2', '3', '4'].every((i) => f.kt['pin-' + i] === 'ko'), f.kt);

  // Chèn mã ở mọi ô
  const x = trang(), ma = '"><img src=x onerror="window.__bi=1"><script>window.__bi=1</script>\'`'; await x.bam('#pl-muc .toc-head'); await x.bam('[data-pl="moi"]'); await ngu(100);
  for (const b of ['ct', 'tb', 'do', 'kt', 'xuat']) { await x.bam(`.pl-buoc [data-b="${b}"]`); x.$$('#pl-man input[data-f]:not([type=date]), #pl-man textarea').forEach((e) => { e.value = ma; e.dispatchEvent(new x.w.Event('input', { bubbles: true })); }); }
  await x.bam('.pl-buoc [data-b="anh"]'); await x.file('input[data-anh="mai"][multiple]', [await anhGia('X', '#333')]); x.go('[data-chu]', ma);
  let xau = 0; for (const b of ['ct', 'tb', 'do', 'kt', 'anh', 'xuat']) { await x.bam(`.pl-buoc [data-b="${b}"]`); xau += x.$$('#pl-man [onerror], #pl-man script, #pl-man img[src="x"]').length; }
  await x.bam('[data-pl="lui"]'); await ngu(200); xau += x.$$('#pl-man [onerror], #pl-man script').length;
  ok('chèn mã ở mọi ô: chỉ hiện thành chữ', !xau && !x.w.__bi && x.$('.pl-ds b').textContent.includes('<img src=x'), xau);

  // Phiếu dài: chữ dài, nhiều dòng, 60 chuỗi, chữ không khoảng trắng → không tràn, không treo
  const th2 = x.T(), dai = th2.phieuMoi(false); dai.info.ten = 'Tên rất dài '.repeat(10); dai.chuoi = Array.from({ length: 60 }, (_, i) => ({ id: 'c' + i, ten: 'Chuỗi ' + (i + 1), n: '16', voc: '745' })); dai.tb[0].serial = Array.from({ length: 200 }, (_, i) => 'SERIALTHU' + i).join('\n'); dai.tb[1].serial = 'X'.repeat(120); dai.kl.ton = ('dòng\n').repeat(150); dai.list.forEach((g) => g.items.forEach((_, i) => { dai.kt[g.k + '-' + i] = 'loi'; dai.note[g.k + '-' + i] = 'ghi chú dài '.repeat(25); }));
  const d2 = await th2.dungPdf(dai, []); ok('phiếu rất dài vẫn ra PDF', d2.trang.length > 6 && d2.trang.length < 40, d2.trang.length); if (out) fs.writeFileSync(`${out}/dai.pdf`, Buffer.from(await d2.blob.arrayBuffer()));

  // Xoá phiếu: hỏi trước, xoá cả ảnh
  const z = trang({ idb: p.idb }); await z.bam('#pl-muc .toc-head'); await ngu(200); z.$('[data-pl="xoa"]').click(); await ngu(50);
  ok('xoá: hỏi lại, nói rõ tên và số ảnh', /Nhà mẫu số 1.*4 ảnh/s.test(z.$('#confirm-modal-text').textContent) && /sửa sau lần gửi/.test(z.$('#confirm-modal-text').textContent), z.$('#confirm-modal-text').textContent);
  z.w.eval('resolveConfirm(false)'); await ngu(100); ok('bấm Huỷ thì còn', !!z.$('.pl-ds')); z.$('[data-pl="xoa"]').click(); await ngu(50); z.w.eval('resolveConfirm(true)'); await ngu(300);
  const dem = await new Promise((s) => { const o = p.idb.open('hmt-phieu'); o.onsuccess = () => { const g = o.result.transaction(['phieu', 'anh']), a = g.objectStore('phieu').count(), b = g.objectStore('anh').count(); g.oncomplete = () => s([a.result, b.result]); }; });
  ok('đồng ý thì xoá cả phiếu lẫn ảnh', !z.$('.pl-ds') && dem[0] === 0 && dem[1] === 0, dem);

  // App APK
  const apk = (pl) => ({ isNativePlatform: () => true, isPluginAvailable: (n) => !!pl[n], Plugins: pl });
  const m = trang(); m.w.Capacitor = apk({}); await m.bam('#pl-muc .toc-head'); await ngu(100); ok('APK chưa có plugin: báo trước khi lập phiếu', /chưa gửi được file PDF/.test(m.$('#pl-man').textContent));
  const ghi = [], g = trang(); g.w.Capacitor = apk({ Filesystem: { writeFile: async (o) => { ghi.push(o); return { uri: 'file:///cache/' + o.path }; } }, Share: { share: async (o) => { ghi.push(o); } } });
  await g.bam('#pl-muc .toc-head'); await g.bam('[data-pl="moi"]'); await ngu(100); g.go('[data-f="info.ten"]', 'APK'); await g.bam('.pl-buoc [data-b="xuat"]');
  g.w.FileReader = class { readAsDataURL(b) { b.arrayBuffer().then((a) => { this.result = 'data:x;base64,' + Buffer.from(a).toString('base64'); this.onload(); }); } };
  await g.bam('[data-pl="pdf"]'); for (let i = 0; i < 60 && !g.$('[data-pl="gui"]'); i++) await ngu(200); await g.bam('[data-pl="gui"]'); await ngu(200);
  ok('APK có plugin: ghi file tạm rồi mở bảng chia sẻ', ghi.length === 2 && Buffer.from(ghi[0].data, 'base64').toString('latin1', 0, 5) === '%PDF-' && ghi[1].files[0].endsWith('.pdf') && !g.$('[data-pl="tai"]'), ghi.length);

  // Nút trong Checklist
  ok('Checklist lắp mới có nút lập phiếu, bảo trì thì không', /PhieuLapDat\.tuChecklist/.test(p.w.eval('checklistHtml()')) && !/PhieuLapDat/.test(p.w.eval("ckMode = 'bt'; checklistHtml()")));
  const cc = trang({ ls: { 'hmt-checklist': cu } }); await cc.w.PhieuLapDat.tuChecklist(); await ngu(100); ok('bấm nút đó: mở thẳng phiếu mới có sẵn dấu tích', cc.T().cur() && cc.T().cur().info.ten === 'Nhà cũ' && cc.T().cur().kt['0-0'] === 'dat');

  // Công cụ Voc cũ vẫn như trước
  const v = p.w.eval('[vocCheck(16,49.5,-0.27,45,745), vocCheck(16,49.5,-0.27,45,-745), vocCheck(16,49.5,-0.27,45,2)].map(r => [r.ok, r.msg])'); ok('vocCheck dùng chung cho công cụ và phiếu', v[0][0] && /ngược cực/.test(v[1][1]) && /hở mạch/.test(v[2][1]), v);
  ok('không có lỗi trang', !errs.length, errs);
  console.log(`\n${pass} đạt, ${fail} lỗi`); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error('DỪNG:', e); console.log(errs); process.exit(1); });
