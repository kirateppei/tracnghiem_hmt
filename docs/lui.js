/* ---------- Nút quay lại của điện thoại ----------
   Bấm một lần: đóng thứ đang mở, rồi lùi từ phần nhỏ ra phần lớn, về trang chủ (tab Làm bài). Ở trang chủ bấm hai lần liền mới thoát.
   - Trình duyệt và app cài từ Chrome: trong lịch sử luôn có đúng hai mục, mục gốc (lui: 0) và mục canh (lui: 1). App đứng ở mục canh;
     bấm quay lại thì rơi về mục gốc, app xử lý xong tự tiến lên lại mục canh (history.forward).
     KHÔNG thêm mục mới (pushState) lúc này: Chrome bỏ qua mọi mục được thêm khi chưa có cú chạm mới, lần bấm sau sẽ thoát luôn.
   - Chrome cũng bỏ qua mục canh khi người dùng chưa chạm lần nào từ lúc mở app. Lúc đó dùng CloseWatcher (Chrome Android mới có), tới cú chạm đầu tiên thì bỏ.
   - Đang toàn màn hình (làm bài, trò chơi): Android dùng lần bấm này để thoát toàn màn hình, nên coi việc đó là một lần bấm.
   - App APK cũ (Capacitor): dùng sự kiện backButton. */
(function(){
  const CHO = 2200;                                  // bấm lần hai trong khoảng này thì thoát (bằng thời gian hiện lời nhắc)
  const $ = (id) => document.getElementById(id);
  const hien = (id) => { const e = $(id); return !!e && e.classList.contains('show'); };
  const goi = (ten) => { if(typeof window[ten] === 'function') window[ten](); };

  /* ---------- Cửa sổ có ô nhập: đã gõ gì thì hỏi trước khi đóng ---------- */
  const daGo = new WeakSet();
  document.addEventListener('input', (e) => {
    const m = e.target && e.target.closest && e.target.closest('.modal-backdrop'); if(!m || daGo.has(m)) return;
    daGo.add(m);
    const mo = new MutationObserver(() => { if(!m.classList.contains('show')){ daGo.delete(m); mo.disconnect(); } });
    mo.observe(m, { attributes: true, attributeFilter: ['class'] });
  }, true);
  const DONG = { 'lb-detail-backdrop': 'closeLbDetail', 'drawing-backdrop': 'closeDrawing', 'report-backdrop': 'closeReport', 'theme-modal-backdrop': 'closeThemePicker',
    'music-modal-backdrop': 'closeMusicPicker', 'export-backdrop': 'closeExportModal', 'edit-backdrop': 'closeEdit' };
  function dongCuaSo(m){
    if(DONG[m.id]) goi(DONG[m.id]);
    else { const x = m.querySelector('.close-x'); if(x) x.click(); }   // cửa sổ của khachle.js, import-excel.js
    if(m.classList.contains('show')) m.classList.remove('show');
  }

  /* Lùi một bước. Trả về false khi đang ở trang chủ hoặc màn đăng nhập (không còn gì để lùi). */
  function mot(){
    if(hien('confirm-modal-backdrop')){ resolveConfirm(false); return true; }
    if(hien('img-zoom')){ closeZoom(); return true; }
    if($('bg-view')){ BaoGia.closeView(); return true; }
    if(window.DiemDanh && DiemDanh.lui()) return true;
    const cs = [...document.querySelectorAll('.modal-backdrop.show')].pop();
    if(cs){
      if(daGo.has(cs)) showConfirm('Bỏ phần đang nhập?\nNội dung vừa gõ chưa được lưu.').then((ok) => { if(ok) dongCuaSo(cs); });
      else dongCuaSo(cs);
      return true;
    }
    if(window.PhieuLapDat && PhieuLapDat.lui()) return true;        // phiếu đang mở: tự lưu rồi về danh sách phiếu, bấm nữa thì về Công cụ
    if(hien('mascot-chat')){ const x = document.querySelector('#mascot-chat .mc-x'); if(x){ x.click(); return true; } }

    const app = $('app-main'); if(!app || app.classList.contains('hidden')) return false;
    const v = document.querySelector('section.view.active'), ten = v ? v.id.slice(5) : 'quiz';
    if(ten === 'games' && window.gamesBack && window.gamesBack()) return true;
    if(ten === 'guide' && luiCongCu()) return true;
    if(ten !== 'quiz'){ switchTab('quiz'); return true; }
    if($('quiz-play').style.display === 'block'){ exitQuiz(); return true; }     // hỏi trước, bài được lưu để làm tiếp
    if($('quiz-result').style.display === 'block'){ if(lastWasLearn || lastTag) switchTab('learn'); else backToSetup(); return true; }
    return false;
  }
  /* Tab Công cụ: hãng đang mở, rồi mục đang mở, rồi về câu hỏi (nếu mở tài liệu từ bài làm) hoặc xoá ô tìm */
  function luiCongCu(){
    const h = document.querySelector('#view-guide .guide-brand.open');
    if(h){ toggleGuideBrand(h.id); cuon(h); return true; }
    const ds = [...document.querySelectorAll('#view-guide .toc-item.open')];
    if(ds.length){
      ds.forEach((x) => { x.classList.remove('open'); const b = x.querySelector('.toc-body[id^="toc-body-"]'); if(b) b.style.maxHeight = ''; });
      cuon(ds[ds.length - 1]); return true;
    }
    const o = $('doc-search'), xoa = () => { if(o && o.value){ o.value = ''; docSearch(''); return true; } return false; };
    if(veBaiTuTaiLieu()){ xoa(); return true; }
    return xoa();
  }
  function cuon(e){ if(e.scrollIntoView) e.scrollIntoView({ block: 'nearest' }); }

  /* ---------- Nhận cú bấm ---------- */
  const cap = window.Capacitor, AppPlugin = cap && cap.Plugins && cap.Plugins.App;
  let choThoat = 0, tuLui = false, roi = null, hen = 0, truoc = 0, nguonTruoc = '';
  const oCanh = () => { const s = history.state; return !!(s && s.lui === 1); };
  function dat(){ try{ history.scrollRestoration = 'manual'; history.replaceState({ lui: 0 }, ''); history.pushState({ lui: 1 }, ''); }catch(e){} }
  function canh(){                                   // về lại mục canh để đón cú bấm sau
    if(AppPlugin || roi || oCanh()) return;
    history.forward(); clearTimeout(hen);
    hen = setTimeout(() => { if(!oCanh() && !choThoat && !roi) dat(); }, 600);
  }
  function thoiCho(){ if(!choThoat) return; clearTimeout(choThoat); choThoat = 0; canh(); gac(); }
  function nhan(nguon){
    const nay = Date.now();
    if(nguonTruoc && nguon !== nguonTruoc && nay - truoc < 250){ if(nguon === 'lichsu') canh(); return; }   // một cú bấm mà máy báo hai đường
    truoc = nay; nguonTruoc = nguon;
    let co = false; try{ co = mot(); }catch(e){}
    if(co){ if(choThoat){ clearTimeout(choThoat); choThoat = 0; } canh(); gac(); return; }
    if(choThoat){ if(AppPlugin) AppPlugin.exitApp(); return; }
    showToast('Bấm lần nữa để thoát');
    choThoat = setTimeout(thoiCho, CHO);
    if(nguon === 'cua' && oCanh()){ tuLui = true; history.back(); }   // đứng sẵn ở mục gốc để cú bấm kế tiếp thoát hẳn
  }

  /* Chưa chạm lần nào từ lúc mở app */
  let gacCua = null;
  const daCham = () => !!(navigator.userActivation && navigator.userActivation.hasBeenActive);
  const mayCamUng = () => { try{ return window.matchMedia('(pointer: coarse)').matches; }catch(e){ return false; } };
  function gac(){
    if(AppPlugin || gacCua || choThoat || !window.CloseWatcher || !navigator.userActivation || daCham() || !mayCamUng()) return;
    try{ gacCua = new CloseWatcher(); gacCua.onclose = () => { gacCua = null; nhan('cua'); }; }catch(e){ gacCua = null; }
  }
  function cham(){
    if(gacCua && daCham()){ const g = gacCua; gacCua = null; g.onclose = null; try{ g.destroy(); }catch(e){} }
    thoiCho();                                       // đang chờ thoát mà chạm vào app thì thôi thoát
  }

  function toanManHinh(){
    if(document.fullscreenElement || document.hidden) return;
    const q = $('view-quiz');
    if((q && q.classList.contains('qz-fs')) || (window.gamesFull && window.gamesFull())) nhan('manhinh');
  }

  /* Tải lại bản mới: bỏ mục canh trước, nếu không trang cũ còn nằm dưới và phải bấm thêm lần nữa mới thoát */
  function roiDi(f){
    if(AppPlugin || !oCanh()){ f(); return; }
    let xong = false; roi = () => { if(!xong){ xong = true; f(); } };
    history.back(); setTimeout(roi, 700);
  }

  if(AppPlugin){ try{ AppPlugin.addListener('backButton', () => nhan('app')); }catch(e){} }
  else {
    if(!oCanh()) dat();
    window.addEventListener('popstate', () => {
      if(roi){ roi(); return; }
      if(oCanh()) return;                            // vừa tiến lên lại mục canh
      if(tuLui){ tuLui = false; return; }
      if(choThoat){ history.back(); return; }        // còn mục cũ bên dưới: đi tiếp cho thoát hẳn
      nhan('lichsu');
    });
    ['click', 'touchend', 'pointerup', 'keydown'].forEach((t) => window.addEventListener(t, cham, true));
    window.addEventListener('pageshow', (e) => { if(e.persisted) canh(); });
    document.addEventListener('fullscreenchange', toanManHinh);
    gac();
  }
  window.Lui = { mot, roiDi };
})();
