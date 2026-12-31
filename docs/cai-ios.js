/* ---------- Mời cài app trên iPhone, iPad ----------
   Safari không cho trang web tự bật hộp cài như Chrome Android (không có beforeinstallprompt), người dùng phải tự bấm
   Chia sẻ → Thêm vào Màn hình chính. Ở đây hiện cùng thanh "Cài app" của update.js, bấm vào thì mở khung chỉ từng bước.
   Chỗ đặt nút khác nhau theo bản Safari (đối chiếu 12/2026): 27: nút ba gạch bên trái ô địa chỉ; 26: nút ••• bên phải;
   cũ hơn: nút Chia sẻ ở giữa thanh dưới. Từ iOS 26 số bản iOS trong userAgent đứng yên ở 18, nên xét Version/NN của Safari.
   Không hiện khi đã mở từ biểu tượng, và trên Android, máy tính. ✕ thì im 14 ngày như Android. */
const CAI_IOS_XONG_MS = 365 * 24 * 3600 * 1000;   // bấm "Đã thêm xong": Safari không biết app đã thêm, nên im lâu
function iosDevice(){
  const ua = navigator.userAgent || '';
  if(/iPhone|iPod/.test(ua)) return 'iphone';
  if(/iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'ipad';   // iPad đời mới khai như máy Mac
  return '';
}
// 'safari': cài được; 'khac': trình duyệt khác hoặc mở trong Zalo, Facebook; '': không phải iPhone, iPad, hoặc đang ở trong app đã thêm
function iosBrowserKind(){
  if(!iosDevice() || navigator.standalone === true || inNativeApp() || inInstalledApp()) return '';
  const ua = navigator.userAgent || '';
  if(/CriOS|FxiOS|EdgiOS|OPiOS|OPT\/|GSA\/|DuckDuckGo|coc_coc|Zalo|FBAN|FBAV|FB_IAB|Messenger|Instagram|Line\/|MicroMessenger|TikTok|musical_ly/i.test(ua)) return 'khac';
  return /Version\/\d+.*Safari\//.test(ua) ? 'safari' : 'khac';   // khung web trong app khác không khai Version/ và Safari/
}
function safariMajor(){ const m = /Version\/(\d+)/.exec(navigator.userAgent || ''); return m ? Number(m[1]) : 0; }

const CI_CHIA_SE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3.5M8 7l4-4 4 4M8 10.5H5.5v10h13v-10H16"/></svg>';
const CI_THEM = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><path d="M12 8v8M8 12h8"/></svg>';
const CI_BA_GACH = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10"/></svg>';
const CI_BA_CHAM = '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="currentColor" stroke="none"><circle cx="5" cy="12" r="2.1"/><circle cx="12" cy="12" r="2.1"/><circle cx="19" cy="12" r="2.1"/></g></svg>';

function ciBuocMot(){
  const v = safariMajor(), o = '<span class="ci-o">' + location.host + '</span>', nut = (i) => '<span class="ci-nut">' + i + '</span>', mo = '<span class="ci-mo"></span>';
  const roi = '<span class="ci-roi" aria-hidden="true">›</span><span class="ci-dong">' + CI_CHIA_SE + 'Chia sẻ</span>';
  if(iosDevice() === 'ipad') return { chu: 'Bấm nút <b>Chia sẻ</b> ở góc trên bên phải.', phu: 'Không thấy thì bấm nút ba gạch hoặc ba chấm cạnh ô địa chỉ, trong đó có Chia sẻ.', hinh: '<div class="ci-thanh">' + mo + o + nut(CI_CHIA_SE) + '</div>' };
  if(v >= 27) return { chu: 'Bấm nút <b>ba gạch</b> bên trái ô địa chỉ, rồi bấm <b>Chia sẻ</b>.', phu: 'Ô địa chỉ đang thu nhỏ thì chạm vào nó trước.', hinh: '<div class="ci-thanh">' + nut(CI_BA_GACH) + o + '</div>' + roi };
  if(v === 26) return { chu: 'Bấm nút <b>ba chấm</b> bên phải ô địa chỉ, rồi bấm <b>Chia sẻ</b>.', phu: 'Thấy sẵn nút Chia sẻ thì bấm luôn. Ô địa chỉ đang thu nhỏ thì chạm vào nó trước.', hinh: '<div class="ci-thanh">' + o + nut(CI_BA_CHAM) + '</div>' + roi };
  return { chu: 'Bấm nút <b>Chia sẻ</b> ở giữa thanh dưới cùng.', phu: 'Thanh dưới đang ẩn thì kéo trang xuống một chút cho nó hiện ra.', hinh: '<div class="ci-thanh">' + mo + mo + nut(CI_CHIA_SE) + mo + mo + '</div>' };
}

const CI_CSS = `
body:has(#login-screen:not(.hidden)) #apk-bar.ci-thanh-moi{ top:calc(8px + env(safe-area-inset-top)); bottom:auto !important; }   /* màn đăng nhập: để trên, khỏi che nút Google */
#cai-ios li small{ margin-top:4px; }
#cai-ios .modal{ padding:20px 18px calc(18px + env(safe-area-inset-bottom)); border-radius:24px 24px 0 0; color:#24312B; background:#FDFBF6; font-family:system-ui,-apple-system,'Be Vietnam Pro',sans-serif; }
#cai-ios h2{ font-family:inherit; font-size:1.25rem; font-weight:800; line-height:1.25; margin:0; padding-right:44px; color:inherit; }
#cai-ios .ci-mau{ margin:4px 0 0; font-size:.9rem; line-height:1.45; color:#55605A; }
#cai-ios .close-x{ top:8px; right:8px; width:44px; height:44px; color:#24312B; }
#cai-ios ol{ list-style:none; margin:12px 0 0; padding:0; display:grid; gap:10px; }
#cai-ios li{ display:grid; grid-template-columns:28px 1fr; gap:2px 10px; padding:12px; border-radius:16px; background:#EEF3EC; }
#cai-ios .ci-so{ width:28px; height:28px; border-radius:50%; background:#1E5B3A; color:#fff; font-weight:800; font-size:.95rem; line-height:28px; text-align:center; }
#cai-ios li p{ margin:0; font-size:1rem; line-height:1.4; align-self:center; }
#cai-ios li small{ grid-column:2; font-size:.84rem; line-height:1.4; color:#55605A; }
#cai-ios .ci-hinh{ grid-column:2; margin-top:8px; display:flex; flex-wrap:wrap; align-items:center; gap:8px; }
#cai-ios svg{ width:20px; height:20px; flex:none; fill:none; stroke:currentColor; stroke-width:1.9; stroke-linecap:round; stroke-linejoin:round; }
#cai-ios .ci-thanh{ flex:1 1 150px; min-width:0; max-width:240px; display:flex; align-items:center; justify-content:space-between; gap:6px; height:42px; padding:0 6px; border-radius:21px; background:#fff; box-shadow:0 1px 4px rgba(0,0,0,.16); }
#cai-ios .ci-o{ flex:1; min-width:0; text-align:center; font-size:.78rem; color:#6A736D; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
#cai-ios .ci-mo{ width:20px; height:20px; border-radius:6px; background:#E3E7E2; }
#cai-ios .ci-nut{ flex:none; width:34px; height:34px; border-radius:50%; display:flex; align-items:center; justify-content:center; background:#F59E0B; color:#1B1B1B; }
#cai-ios .ci-dong{ display:inline-flex; align-items:center; gap:8px; min-height:40px; padding:0 12px; border-radius:12px; background:#fff; box-shadow:0 1px 4px rgba(0,0,0,.16); font-size:.9rem; font-weight:600; }
#cai-ios .ci-roi{ font-size:1.3rem; color:#55605A; }
#cai-ios .ci-bat{ width:42px; height:26px; border-radius:13px; background:#2FA84F; position:relative; flex:none; } #cai-ios .ci-bat::after{ content:""; position:absolute; right:2px; top:2px; width:22px; height:22px; border-radius:50%; background:#fff; }
#cai-ios .ci-xong{ width:100%; min-height:48px; margin-top:14px; border:0; border-radius:14px; background:#1E5B3A; color:#fff; font:inherit; font-weight:700; font-size:1rem; cursor:pointer; }
@media (min-width:600px){ #cai-ios{ align-items:center; } #cai-ios .modal{ border-radius:24px; max-width:440px; } }`;

function ciCss(){ if(document.getElementById('ci-css')) return; const s = document.createElement('style'); s.id = 'ci-css'; s.textContent = CI_CSS; document.head.appendChild(s); }
function dongCaiIos(){ const n = document.getElementById('cai-ios'); if(n) n.remove(); }
function moCaiIos(){
  dongCaiIos();
  ciCss();
  const m = ciBuocMot(), may = iosDevice() === 'ipad' ? 'iPad' : 'iPhone';
  const n = document.createElement('div');
  n.id = 'cai-ios'; n.className = 'modal-backdrop show';
  n.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-labelledby="ci-ten">
    <button type="button" class="close-x" aria-label="Đóng">✕</button>
    <h2 id="ci-ten">Cài app lên ${may}</h2>
    <p class="ci-mau">Làm theo 3 bước, cứ để khung này mở.</p>
    <ol>
      <li><span class="ci-so">1</span><p>${m.chu}</p><div class="ci-hinh">${m.hinh}</div><small>${m.phu}</small></li>
      <li><span class="ci-so">2</span><p>Chọn <b>Thêm vào Màn hình chính</b>.</p><div class="ci-hinh"><span class="ci-dong">${CI_THEM}Thêm vào Màn hình chính</span></div><small>Chưa thấy thì kéo xuống hoặc bấm Xem thêm.</small></li>
      <li><span class="ci-so">3</span><p>Bấm <b>Thêm</b> ở góc trên bên phải.</p><div class="ci-hinh"><span class="ci-dong">Mở dưới dạng ứng dụng web<span class="ci-bat"></span></span></div><small>Máy có dòng này thì để bật. Lần đầu mở từ biểu tượng, bạn đăng nhập Google lại một lần.</small></li>
    </ol>
    <button type="button" class="ci-xong">Đã thêm xong</button></div>`;
  n.querySelector('.close-x').onclick = () => { dongCaiIos(); moiCaiIos(); };            // chưa cài: thanh hiện lại, muốn tắt hẳn thì bấm ✕ trên thanh
  n.querySelector('.ci-xong').onclick = () => {
    dongCaiIos(); hideInstallBar(true);
    try{ localStorage.setItem(APK_BAR_KEY, String(Date.now() + CAI_IOS_XONG_MS)); }catch(e){}
    if(typeof showToast === 'function') showToast('Từ giờ bạn mở app bằng biểu tượng trên màn hình chính.');
  };
  document.body.appendChild(n);
}
function moiCaiIos(){
  const k = iosBrowserKind(); if(!k) return;
  const may = iosDevice() === 'ipad' ? 'iPad' : 'iPhone';
  if(k === 'safari') showInstallBar('Cài app Trắc Nghiệm ĐMT lên ' + may + ': mở nhanh, có biểu tượng riêng.', () => { hideInstallBar(false); moCaiIos(); });
  else showInstallBar('Muốn cài app lên ' + may + ': mở trang này bằng Safari.', null);
  const bar = document.getElementById('apk-bar'); if(!bar) return;
  ciCss();
  bar.classList.add('ci-thanh-moi');
  bar.style.bottom = 'calc(8px + env(safe-area-inset-bottom))';                  // khỏi nằm dưới vạch ngang đáy màn hình
}
setTimeout(moiCaiIos, 3000);
