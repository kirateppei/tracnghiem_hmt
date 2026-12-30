/* ---------- Thông báo và cập nhật bản mới ----------
   Trang đọc version.json (luôn lấy mới từ máy chủ) rồi so với phiên bản đang chạy (version.js).
   Khác nhau thì hiện thanh thông báo; bấm "Cập nhật ngay" để tải lại bản mới nhất.
   Với app Android: version.json còn có thể báo bản app mới (apk) để tải về cài đặt.
   Không bao giờ tự tải lại, để khỏi mất bài đang làm dở. */

const UPDATE_CHECK_MS = 5 * 60 * 1000;
const UPDATE_THROTTLE_MS = 30 * 1000;
let updateDismissed = '';   // phiên bản web đã bấm "Để sau" (chỉ nhắc lại khi có bản mới hơn)
let apkDismissed = '';      // phiên bản app đã bấm "Để sau"
let lastUpdateCheck = 0;

// So sánh số phiên bản dạng 1.2.3 (trả về 1, 0 hoặc -1)
function cmpVersion(a, b){
  const pa = String(a || '').split('.').map((x) => parseInt(x, 10) || 0);
  const pb = String(b || '').split('.').map((x) => parseInt(x, 10) || 0);
  for(let i = 0; i < Math.max(pa.length, pb.length); i++){
    const d = (pa[i] || 0) - (pb[i] || 0);
    if(d) return d > 0 ? 1 : -1;
  }
  return 0;
}

async function fetchLatestVersion(){
  const r = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' });
  if(!r.ok) throw new Error('http ' + r.status);
  return r.json();
}

// Phiên bản app Android đang cài (chỉ có khi chạy trong app); rỗng nếu không lấy được
async function installedApkVersion(){
  try{
    const cap = window.Capacitor;
    if(!cap || !(typeof cap.isNativePlatform === 'function' && cap.isNativePlatform())) return '';
    const info = (cap.Plugins && cap.Plugins.App && typeof cap.Plugins.App.getInfo === 'function')
      ? await cap.Plugins.App.getInfo()
      : await cap.nativePromise('App', 'getInfo', {});
    return (info && info.version) || '';
  }catch(e){ return ''; }
}

function hideUpdateBanner(){
  const b = document.getElementById('update-banner');
  if(b) b.remove();
}

function showUpdateBanner(opts){
  hideUpdateBanner();
  const bar = document.createElement('div');
  bar.id = 'update-banner';
  bar.className = 'update-banner';
  bar.setAttribute('role', 'status');
  const msg = document.createElement('span');
  msg.textContent = opts.text;
  const go = document.createElement('button');
  go.type = 'button';
  go.className = 'update-primary';
  go.textContent = opts.primary;
  go.onclick = opts.onPrimary;
  const later = document.createElement('button');
  later.type = 'button';
  later.className = 'update-later';
  later.textContent = 'Để sau';
  later.onclick = () => { hideUpdateBanner(); if(opts.onLater) opts.onLater(); };
  bar.append(msg, go, later);
  document.body.appendChild(bar);
}

// Tải lại bản mới nhất. Đổi địa chỉ (?v=...) để chắc chắn không dùng bản lưu tạm cũ.
async function applyUpdate(v){
  const playing = document.getElementById('quiz-play') && document.getElementById('quiz-play').style.display === 'block';
  if(playing){
    const ok = await showConfirm('Bạn đang làm bài dở. Cập nhật sẽ tải lại trang và mất bài đang làm. Vẫn cập nhật?');
    if(!ok) return;
  }
  const url = new URL(location.href);
  url.searchParams.set('v', v.version);
  location.replace(url.toString());
}

async function checkForUpdate(manual){
  lastUpdateCheck = Date.now();
  let v;
  try{
    v = await fetchLatestVersion();
  }catch(e){
    if(manual) showToast('Không kiểm tra được bản mới (mất mạng?).');
    return false;
  }
  maybeShowApkBar(v);
  const current = window.APP_VERSION || '';
  if(v && v.version && current && v.version !== current){
    if(manual || updateDismissed !== v.version){
      showUpdateBanner({
        text: 'Có bản cập nhật mới' + (v.notes ? ' — ' + v.notes : '') + '.',
        primary: 'Cập nhật ngay',
        onPrimary: () => applyUpdate(v),
        onLater: () => { updateDismissed = v.version; },
      });
    }
    return true;
  }
  const apk = v && v.apk;
  if(apk && apk.version && apk.url){
    const installed = await installedApkVersion();
    if(installed && cmpVersion(apk.version, installed) > 0 && (manual || apkDismissed !== apk.version)){
      showUpdateBanner({
        // reinstall: bản mới ký bằng khoá khác, Android không cho cài đè → phải gỡ app cũ trước
        text: `Có bản app Android mới ${apk.version}` + (apk.notes ? ' — ' + apk.notes : '') + '.'
          + (apk.reinstall ? ' Bản này phải GỠ app cũ rồi mới cài được (tiến độ học vẫn giữ vì đã lưu theo tài khoản; bài đang làm dở sẽ mất).' : ''),
        primary: 'Tải về',
        onPrimary: () => { location.href = apk.url; }, // app Android mở liên kết ngoài bằng trình duyệt hệ thống
        onLater: () => { apkDismissed = apk.version; },
      });
      return true;
    }
  }
  if(manual) showToast('Bạn đang dùng bản mới nhất.');
  return false;
}

/* ---------- Mời tải app Android khi mở trang bằng trình duyệt trên điện thoại Android ----------
   Chỉ hiện khi version.json có apk.ready = true (bản APK ký bằng khoá mới đã kiểm xong),
   không hiện trong app (Capacitor), bấm ✕ thì im 14 ngày. */
const APK_BAR_KEY = 'apk-bar-hide-until';
const APK_BAR_QUIET_MS = 14 * 24 * 3600 * 1000;
function isAndroidBrowser(){
  const ua = navigator.userAgent || '';
  if(!/Android/i.test(ua)) return false;
  const cap = window.Capacitor;
  if(cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform()) return false;   // đang ở trong app
  if(/; wv\)/.test(ua)) return false;   // WebView của app khác
  return true;
}
function maybeShowApkBar(v){
  try{
    const apk = v && v.apk;
    if(!apk || apk.ready !== true || !/^https:\/\//.test(String(apk.url || ''))) return;
    if(!isAndroidBrowser() || document.getElementById('apk-bar')) return;
    if(Date.now() < Number(localStorage.getItem(APK_BAR_KEY) || 0)) return;
    const bar = document.createElement('div');
    bar.id = 'apk-bar';
    bar.setAttribute('role', 'status');
    bar.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;z-index:9998;display:flex;align-items:center;gap:8px;padding:10px 12px;border-radius:12px;background:#1E5B3A;color:#fff;font-size:15px;box-shadow:0 4px 16px rgba(0,0,0,.25)';
    const msg = document.createElement('span');
    msg.style.flex = '1';
    msg.textContent = 'Có app Android: nhận nhắc học và mở nhanh hơn.';
    const go = document.createElement('a');
    go.href = apk.url;
    go.textContent = 'Tải app';
    go.rel = 'noopener';
    go.style.cssText = 'background:#F59E0B;color:#1B1B1B;font-weight:700;text-decoration:none;padding:10px 14px;border-radius:10px;min-height:40px;display:inline-flex;align-items:center';
    const close = document.createElement('button');
    close.type = 'button';
    close.setAttribute('aria-label', 'Đóng');
    close.textContent = '✕';
    close.style.cssText = 'background:transparent;border:0;color:#fff;font-size:20px;min-width:40px;min-height:40px;cursor:pointer';
    const quiet = () => { try{ localStorage.setItem(APK_BAR_KEY, String(Date.now() + APK_BAR_QUIET_MS)); }catch(e){} bar.remove(); };
    close.onclick = quiet;
    go.addEventListener('click', () => { setTimeout(quiet, 0); });
    bar.append(msg, go, close);
    document.body.appendChild(bar);
  }catch(e){}
}

function maybeCheckForUpdate(){
  if(Date.now() - lastUpdateCheck >= UPDATE_THROTTLE_MS) checkForUpdate(false);
}

function startUpdateChecks(){
  const line = document.getElementById('app-version-line');
  if(line && window.APP_VERSION){
    line.textContent = 'Phiên bản ' + String(window.APP_DATE || '').slice(0, 10) + ' · ' + String(window.APP_VERSION).slice(0, 6);
  }
  setTimeout(maybeCheckForUpdate, 4000);
  setInterval(() => { if(document.visibilityState === 'visible') maybeCheckForUpdate(); }, UPDATE_CHECK_MS);
  document.addEventListener('visibilitychange', () => { if(document.visibilityState === 'visible') maybeCheckForUpdate(); });
  window.addEventListener('online', maybeCheckForUpdate);
}
startUpdateChecks();


/* ---------- Chế độ offline: đăng ký service worker (sw.js) ---------- */
if('serviceWorker' in navigator && /^https?:$/.test(location.protocol)){
  window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => {}); });
}
