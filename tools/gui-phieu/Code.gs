/* Gửi Phiếu lắp đặt về Gmail của chủ script (Google Apps Script, triển khai dạng Ứng dụng web).
   - Thư luôn gửi cho chính tài khoản đang giữ script; không ghi địa chỉ nào ở đây.
   - Địa chỉ ứng dụng web nằm trong app công khai, nên script tự kiểm người gửi: dùng mã đăng nhập
     Firebase của họ để đọc hồ sơ `allowed/<email>` trên Firestore. Firestore kiểm chữ ký, hạn dùng của mã,
     và luật chỉ cho mỗi người đọc hồ sơ của mình. Đọc được và đang hoạt động thì đúng là nhân viên trong danh sách.
   - Giới hạn cỡ file và số thư mỗi ngày; cùng một bản phiếu gửi lại thì không gửi thư lần hai.
   - Script không lưu phiếu, không lưu mã đăng nhập. */
const DU_AN = 'hmt-trac-nghiem';
const TOI_DA_MB = 15, MOI_NGUOI = 20, CA_NGAY = 60;   // Gmail cá nhân gửi được khoảng 100 thư mỗi ngày

function doGet() { return tra_({ ok: true, dichVu: 'phieu-lap-dat' }); }
function doPost(e) {
  try { return tra_(xuLy_((e && e.postData && e.postData.contents) || '')); }
  catch (loi) { console.error(String(loi && loi.stack || loi)); return tra_({ ok: false, ma: 'may-chu' }); }
}
function tra_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function xuLy_(tho) {
  if (tho.length > TOI_DA_MB * 1024 * 1024 * 1.4) return { ok: false, ma: 'qua-lon' };
  let d; try { d = JSON.parse(tho); } catch (e) { return { ok: false, ma: 'sai' }; }
  if (!d || typeof d !== 'object') return { ok: false, ma: 'sai' };
  const ng = nguoiGui_(d.token); if (!ng.ok) return ng;                       // kiểm người gửi trước mọi việc khác

  const id = String(d.id || ''), sua = Number(d.sua), b64 = String(d.pdf || '');
  if (!/^[a-z0-9]{6,40}$/.test(id) || !(sua > 0) || !/^JVBERi0/.test(b64)) return { ok: false, ma: 'sai' };   // JVBERi0 = "%PDF-"
  let tep; try { tep = Utilities.base64Decode(b64); } catch (e) { return { ok: false, ma: 'sai' }; }
  if (tep.length > TOI_DA_MB * 1024 * 1024) return { ok: false, ma: 'qua-lon' };

  const khoa = LockService.getScriptLock(); if (!khoa.tryLock(20000)) return { ok: false, ma: 'ban' };
  try {
    const kho = PropertiesService.getScriptProperties(), ban = id + ':' + sua;
    const daGui = JSON.parse(kho.getProperty('daGui') || '[]');
    if (daGui.indexOf(ban) >= 0) return { ok: true, trung: true };            // app chưa nhận được trả lời lần trước nên gửi lại
    const nay = Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'yyyy-MM-dd');
    let dem = JSON.parse(kho.getProperty('dem') || '{}'); if (dem.nay !== nay) dem = { nay: nay, tong: 0, ng: {} };
    if ((dem.ng[ng.email] || 0) >= MOI_NGUOI || dem.tong >= CA_NGAY || MailApp.getRemainingDailyQuota() < 1) return { ok: false, ma: 'het-luot' };

    const ten = dong_(d.ten, 120) || 'Chưa đặt tên', file = String(d.file || '').replace(/[^A-Za-z0-9._-]/g, '').slice(0, 100) || 'phieu-lap-dat.pdf';
    MailApp.sendEmail({
      to: Session.getEffectiveUser().getEmail(),
      subject: 'Phiếu lắp đặt: ' + ten + (dong_(d.kq, 40) ? ' (' + dong_(d.kq, 40) + ')' : ''),
      body: ['Người gửi: ' + (ng.ten ? ng.ten + ', ' : '') + ng.email, '', String(d.tom || '').slice(0, 4000), '', 'Phiếu đầy đủ kèm ảnh ở file PDF đính kèm.'].join('\n'),
      name: 'Phiếu lắp đặt HMT', replyTo: ng.email,
      attachments: [Utilities.newBlob(tep, 'application/pdf', /\.pdf$/i.test(file) ? file : file + '.pdf')],
    });
    dem.tong++; dem.ng[ng.email] = (dem.ng[ng.email] || 0) + 1; daGui.push(ban);
    kho.setProperties({ dem: JSON.stringify(dem), daGui: JSON.stringify(daGui.slice(-200)) });
    return { ok: true };
  } finally { khoa.releaseLock(); }
}
const dong_ = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, ' ').trim().slice(0, n);

/* Trả { ok, email, ten } hoặc { ok: false, ma } */
function nguoiGui_(token) {
  token = String(token || ''); const p = token.split('.');
  if (p.length !== 3 || token.length > 4096 || !/^[\w.-]+$/.test(token)) return { ok: false, ma: 'dang-nhap' };
  let t; try { t = JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(p[1] + '==='.slice((p[1].length + 3) % 4))).getDataAsString()) || {}; } catch (e) { return { ok: false, ma: 'dang-nhap' }; }
  const email = String(t.email || '').toLowerCase();
  if (!(Number(t.exp) * 1000 > Date.now())) return { ok: false, ma: 'dang-nhap' };   // hết hạn: app lấy mã mới rồi gửi lại (Firestore trả 403 chung cho mọi mã không nhận)
  if (!/^[^\s@\/]+@[^\s@\/]+\.[^\s@\/]+$/.test(email)) return { ok: false, ma: 'dang-nhap' };
  // Nội dung mã ở trên chưa đáng tin cho tới khi Firestore nhận mã này và luật cho đọc đúng hồ sơ đó
  const r = UrlFetchApp.fetch('https://firestore.googleapis.com/v1/projects/' + DU_AN + '/databases/(default)/documents/allowed/' + encodeURIComponent(email),
    { headers: { Authorization: 'Bearer ' + token }, muteHttpExceptions: true, followRedirects: false }), ma = r.getResponseCode();
  if (ma === 401) return { ok: false, ma: 'dang-nhap' };
  if (ma === 403 || ma === 404) return { ok: false, ma: 'khong-quyen' };
  if (ma !== 200) return { ok: false, ma: 'may-chu' };
  const f = (JSON.parse(r.getContentText()) || {}).fields || {};
  if (f.active && f.active.booleanValue === false) return { ok: false, ma: 'khong-quyen' };
  return { ok: true, email: email, ten: dong_(f.name && f.name.stringValue, 60) };
}

/* Bấm Chạy hàm này một lần để cấp quyền: bạn sẽ nhận một thư thử. */
function thuGui() {
  UrlFetchApp.fetch('https://firestore.googleapis.com/', { muteHttpExceptions: true });
  MailApp.sendEmail(Session.getEffectiveUser().getEmail(), 'Thử: Phiếu lắp đặt HMT', 'Nhận được thư này là script đã gửi mail được. Bước tiếp theo: Triển khai dạng Ứng dụng web.');
}
