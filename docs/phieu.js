/* ==========================================================================
   Phiếu lắp đặt: đội ghi thông tin công trình, thiết bị, serial, số đo, mục
   nghiệm thu và ảnh ngay trên điện thoại, rồi xuất PDF để gửi.
   - Mọi thứ nằm trong IndexedDB của máy ("hmt-phieu"), không lưu trên máy chủ và
     không có trong mã nguồn: ghi được khi mất mạng, đổi lại phải gửi PDF trước
     khi đổi máy, xoá phiếu hoặc xoá dữ liệu trình duyệt.
   - Bấm "Xác nhận và gửi quản lý" thì PDF được xếp hàng trên máy rồi gửi tới script
     của quản lý (tools/gui-phieu), script gửi thư cho chính chủ của nó. Mất mạng thì
     chờ, có mạng tự gửi lại; chỉ ghi "đã gửi" khi script trả lời.
   - Ảnh được vẽ lại và nén nên không còn thông tin vị trí (GPS) của ảnh gốc.
   - Mục kiểm tra lấy từ CHECKLIST (app.js) và chép vào phiếu lúc tạo, nên sau này
     sửa checklist không làm lệch phiếu cũ.
   - Mốc đánh giá: chỉ dùng mốc app đã có (vocCheck ở app.js; cách điện tối thiểu
     1 MΩ ở guide-more.js). Ô chữ ký luôn để trống.
   - PDF tự ghép từ ảnh từng trang (không dùng thư viện ngoài) để chữ Việt đúng
     trên mọi máy và chạy được khi mất mạng.
   ========================================================================== */
(function(){
  /* true: chỉ quản trị viên thấy mục này (dùng khi chạy thử); false: mọi nhân viên */
  const CHI_QUAN_TRI = false;
  /* Địa chỉ ứng dụng web của script tools/gui-phieu (https://script.google.com/macros/s/…/exec). Trống: ẩn phần gửi quản lý */
  const GUI_URL = 'https://script.google.com/macros/s/AKfycbxUo3VC6BN14wkideYs0RDxlwGF52A6d6n05yroCwSH5-WJOL_a3fd69JdseZ6znCUgOw/exec';
  const guiUrl = () => (window.PHIEU_GUI_URL == null ? GUI_URL : window.PHIEU_GUI_URL);   // bộ thử đặt biến này để không gọi script thật
  const GUI_TOI_DA = 15 * 1048576;             // khớp TOI_DA_MB trong script
  const MOC_CACH_DIEN = 1;                     // MΩ, theo tài liệu trong app
  const ANH_CANH = 1600, ANH_NHO = 320, ANH_TOI_DA = 60;

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const toast = (t) => { if(typeof showToast === 'function') showToast(t); };
  const num = (v) => { const s = String(v == null ? '' : v).trim().replace(',', '.'); return /^[-+]?(\d+\.?\d*|\.\d+)$/.test(s) ? parseFloat(s) : NaN; };
  const fmt = (n, d) => (Math.round(n * Math.pow(10, d)) / Math.pow(10, d)).toLocaleString('vi-VN');
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const ngayMay = () => { const d = new Date(), z = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`; };
  const ngayVN = (s) => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); return m ? `${m[3]}/${m[2]}/${m[1]}` : ''; };
  const co = (v) => String(v == null ? '' : v).trim() !== '';
  const toi = () => (typeof session !== 'undefined' && session ? session : null);
  const duocDung = () => { const s = toi(); return !!s && (!CHI_QUAN_TRI || s.role === 'admin'); };

  const LOAI_TB = { tam: 'Tấm pin', inv: 'Biến tần', pin: 'Pin lưu trữ', khac: 'Thiết bị khác' };
  const NHOM_ANH = [['mai', 'Toàn mái'], ['tem', 'Tem thiết bị'], ['dc', 'Đấu nối DC, nhãn chuỗi'], ['ac', 'Tủ điện'], ['dat', 'Tiếp địa'], ['dot', 'Điểm chống dột'], ['khac', 'Ảnh khác']];
  const TEN_ANH = Object.fromEntries(NHOM_ANH);
  const KQ = [['dat', 'Đạt'], ['loi', 'Chưa đạt'], ['ko', 'Không có']];
  const TEN_KQ = Object.fromEntries(KQ);
  const BUOC = [['ct', 'Công trình'], ['tb', 'Thiết bị'], ['do', 'Số đo'], ['kt', 'Kiểm tra'], ['anh', 'Ảnh'], ['xuat', 'Xuất phiếu']];
  const AC = { '1p': [['ln', 'L – N']], '3p': [['l12', 'L1 – L2'], ['l23', 'L2 – L3'], ['l31', 'L3 – L1'], ['l1n', 'L1 – N'], ['l2n', 'L2 – N'], ['l3n', 'L3 – N']] };

  /* ---------- Kho trên máy ---------- */
  let _db = null;
  function db(){
    if(_db) return _db;
    _db = new Promise((ok, no) => {
      if(!window.indexedDB){ no(new Error('Trình duyệt này không có bộ nhớ để lưu phiếu')); return; }
      const rq = indexedDB.open('hmt-phieu', 2);
      rq.onupgradeneeded = () => {
        const d = rq.result;
        if(!d.objectStoreNames.contains('phieu')) d.createObjectStore('phieu', { keyPath: 'id' });
        if(!d.objectStoreNames.contains('anh')) d.createObjectStore('anh', { keyPath: 'id' }).createIndex('pid', 'pid');
        if(!d.objectStoreNames.contains('cho')) d.createObjectStore('cho', { keyPath: 'id' });   // bản 2: hàng chờ gửi, mỗi phiếu một bản mới nhất
      };
      rq.onblocked = () => toast('Đóng các cửa sổ khác đang mở app rồi thử lại.');
      rq.onsuccess = () => { const d = rq.result; d.onversionchange = () => { d.close(); _db = null; }; d.onclose = () => { _db = null; }; ok(d); };
      rq.onerror = () => no(rq.error);
    });
    _db.catch(() => { _db = null; });
    return _db;
  }
  async function tx(stores, mode, fn){
    const d = await db();
    return new Promise((ok, no) => {
      const t = d.transaction(stores, mode); let out;
      const r = fn(...[].concat(stores).map((s) => t.objectStore(s)));
      if(r && 'onsuccess' in r) r.onsuccess = () => { out = r.result; };
      t.oncomplete = () => ok(out); t.onabort = t.onerror = () => no(t.error || new Error('Không ghi được'));
    });
  }
  const loiKho = (e) => (e && e.name === 'QuotaExceededError' ? 'Máy hết chỗ lưu. Xuất PDF rồi xoá bớt phiếu cũ.' : 'Không lưu được trên máy này: ' + ((e && e.message) || e));

  /* ---------- Trạng thái ---------- */
  let man = null, ds = [], cur = null, anh = [], buoc = 'ct', kq = null, banAnh = '', dangXuat = false;
  let hen = 0, dangGhi = Promise.resolve(), chuaGhi = false, urls = [];
  const url = (blob) => { const u = URL.createObjectURL(blob); urls.push(u); return u; };
  const boUrl = () => { urls.forEach((u) => URL.revokeObjectURL(u)); urls = []; };

  function phieuMoi(tuChecklist){
    const s = toi() || {}, list = CHECKLIST.map((g) => ({ k: g.k, t: g.t, items: g.items.map((x) => [x[0], x[1]]) }));
    list.push(...list.splice(0, list.length).sort((a, b) => (a.k === 'ks') - (b.k === 'ks')));   // Khảo sát làm từ trước, để cuối cho đội lắp đỡ phải kéo qua
    const p = {
      id: uid(), v: 1, uid: s.uid || '', tao: Date.now(), sua: Date.now(), xuat: 0,
      info: { ten: '', khach: '', diachi: '', ngay: ngayMay(), pha: '1p', lap: String(s.name || '').slice(0, 80), doi: '' },
      tb: [{ id: uid(), loai: 'tam' }, { id: uid(), loai: 'inv' }], chuoi: [{ id: uid(), ten: 'Chuỗi 1' }],
      ac: {}, dat: {}, list, kt: {}, note: {}, kl: { kq: '', ton: '' },
    };
    if(tuChecklist){
      const c = cuCheck(), done = c.done || {}, notes = c.notes || {};
      p.info.ten = String(c.name || '').slice(0, 120);
      list.forEach((g) => g.items.forEach((_, i) => { const k = g.k + '-' + i; if(done[k]) p.kt[k] = 'dat'; if(notes[k]) p.note[k] = String(notes[k]).slice(0, 300); }));
      if(notes._) p.kl.ton = String(notes._).slice(0, 1000);
    }
    return p;
  }
  /* Checklist cũ (một công trình, trong localStorage) có gì để lấy sang không */
  const cuCheck = () => { try{ return loadCheck() || {}; }catch(e){ return {}; } };
  function cuCoGi(){
    const c = cuCheck(), keys = CHECKLIST.flatMap((g) => g.items.map((_, i) => g.k + '-' + i));
    const n = keys.filter((k) => (c.done || {})[k]).length, m = keys.filter((k) => (c.notes || {})[k]).length;
    return n || m || (c.notes || {})._ ? { n, m, ten: c.name || '' } : null;
  }

  function ghiSau(){ cur.sua = Date.now(); chuaGhi = true; trangThai('Đang lưu…'); clearTimeout(hen); hen = setTimeout(ghiNgay, 400); }
  function ghiNgay(){
    clearTimeout(hen);
    if(!cur || !chuaGhi) return dangGhi;
    chuaGhi = false;
    const ban = JSON.parse(JSON.stringify(cur));
    dangGhi = dangGhi.then(() => tx('phieu', 'readwrite', (st) => { st.put(ban); }))
      .then(() => { if(!chuaGhi) trangThai('Đã lưu trên máy'); return true; }, (e) => { chuaGhi = true; trangThai('⚠ Chưa lưu được'); toast(loiKho(e)); return false; });
    return dangGhi;
  }
  const trangThai = (t) => { const e = man && man.querySelector('#pl-luu'); if(e) e.textContent = t; };

  /* ---------- Tính và soát ---------- */
  const cacTam = (p) => p.tb.filter((t) => t.loai === 'tam');
  const tamCua = (p, c) => { const l = cacTam(p); return l.find((t) => t.id === c.tam) || l[0] || {}; };
  function kwp(p){ let s = 0; cacTam(p).forEach((t) => { const a = num(t.w) * num(t.sl); if(a > 0) s += a; }); return s / 1000; }
  /* { ok, moc, chu } hoặc null nếu chưa đủ số để so */
  function xetVoc(p, c){
    const t = tamCua(p, c), v = [num(c.n), num(t.voc), num(t.k), num(c.t), num(c.voc)];
    if(v.some(isNaN) || v[0] < 1 || v[1] <= 0) return null;
    const r = vocCheck(...v);
    return { ok: r.ok, moc: r.exp, chu: r.msg.replace(/<[^>]*>/g, '') };
  }
  function xetCachDien(c){ const v = num(c.cd); return isNaN(v) ? null : { ok: v >= MOC_CACH_DIEN, chu: v >= MOC_CACH_DIEN ? `Từ ${MOC_CACH_DIEN} MΩ trở lên` : `Dưới ${MOC_CACH_DIEN} MΩ: tìm chỗ rò trước khi đóng điện` }; }
  const mucKT = (p) => p.list.flatMap((g) => g.items.map((it, i) => ({ g, k: g.k + '-' + i, it })));
  function dem(p){ const m = mucKT(p); return { ghi: m.filter((x) => p.kt[x.k]).length, loi: m.filter((x) => p.kt[x.k] === 'loi').length, tong: m.length }; }
  function soat(p, soAnh){
    const o = [];
    if(!co(p.info.ten)) o.push(['ct', 'Chưa có tên công trình']);
    p.tb.forEach((t) => { if(t.loai !== 'tam' && t.loai !== 'khac' && !co(t.serial)) o.push(['tb', `${LOAI_TB[t.loai]}${co(t.model) ? ' ' + t.model : ''}: chưa có serial`]); });
    const se = {}; p.tb.forEach((t) => String(t.loai === 'tam' ? '' : t.serial || '').split(/[\s,;]+/).filter(Boolean).forEach((s) => { const k = s.toUpperCase(); se[k] = (se[k] || 0) + 1; }));
    Object.keys(se).forEach((s) => { if(se[s] > 1) o.push(['tb', `Serial ${s} ghi ${se[s]} lần`]); });
    const nTam = cacTam(p).reduce((a, t) => a + (num(t.sl) || 0), 0), nCh = p.chuoi.reduce((a, c) => a + (num(c.n) || 0), 0);
    if(nTam && nCh && nTam !== nCh) o.push(['do', `Các chuỗi cộng lại ${fmt(nCh, 0)} tấm, phần thiết bị ghi ${fmt(nTam, 0)} tấm`]);
    p.chuoi.forEach((c, i) => {
      const ten = c.ten || `Chuỗi ${i + 1}`;
      if(!co(c.voc)) o.push(['do', `${ten}: chưa có Voc`]);
      else { const x = xetVoc(p, c); if(x && !x.ok) o.push(['do', `${ten}: ${x.chu}`]); }
      if(!co(c.cd)) o.push(['do', `${ten}: chưa có số đo cách điện`]);
      else { const x = xetCachDien(c); if(x && !x.ok) o.push(['do', `${ten}: cách điện ${c.cd} MΩ. ${x.chu}`]); }
    });
    if(!co(p.dat.r)) o.push(['do', 'Chưa có điện trở đất']);
    mucKT(p).forEach((m) => { if(p.kt[m.k] === 'loi') o.push(['kt', `Chưa đạt: ${m.it[0]}`]); });
    const nt = p.list.find((g) => g.k === '4'); const d = dem(p);
    if(nt){ const c = nt.items.filter((_, i) => !p.kt['4-' + i]).length; if(c) o.push(['kt', `${nt.t}: còn ${c} mục chưa ghi`]); }
    if(d.ghi < d.tong) o.push(['kt', `Cả phiếu còn ${d.tong - d.ghi} mục kiểm tra chưa ghi`]);
    if(!soAnh) o.push(['anh', 'Chưa có ảnh nào']);
    if(!p.kl.kq) o.push(['xuat', 'Chưa chọn kết luận']);
    return o;
  }

  /* ---------- Khung màn hình ---------- */
  function css(){
    if(document.getElementById('pl-css')) return;
    const s = document.createElement('style'); s.id = 'pl-css';
    s.textContent = `
#pl-man{ position:fixed; inset:0; z-index:2147482000; background:var(--card); color:var(--card-ink); display:none; flex-direction:column; font-family:var(--font-body); }
#pl-man.mo{ display:flex; } html.pl-khoa, html.pl-khoa body{ overflow:hidden; }
.pl-dau{ flex:none; display:flex; align-items:center; gap:10px; padding:calc(8px + env(safe-area-inset-top)) 12px 8px; border-bottom:1px solid var(--line); }
.pl-dau b{ display:block; font-size:1.02rem; line-height:1.25; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.pl-dau small{ display:block; font-size:.76rem; color:#5f6b78; } .pl-dau > div{ flex:1; min-width:0; }
.pl-lui{ flex:none; width:46px; height:46px; border-radius:14px; border:1.5px solid var(--line); background:transparent; color:inherit; font-size:1.25rem; cursor:pointer; }
.pl-buoc{ flex:none; display:flex; gap:6px; overflow-x:auto; padding:8px 12px; border-bottom:1px solid var(--line); scrollbar-width:none; }
.pl-buoc::-webkit-scrollbar{ display:none; }
.pl-buoc button{ flex:none; min-height:44px; padding:0 14px; border-radius:99px; border:1.5px solid var(--line); background:transparent; color:inherit; font:inherit; font-size:.88rem; font-weight:700; cursor:pointer; }
.pl-buoc button.on{ background:var(--card-ink); border-color:var(--card-ink); color:var(--card); }
.pl-than{ flex:1; overflow-y:auto; -webkit-overflow-scrolling:touch; padding:14px 14px 28px; } .pl-than > div{ max-width:680px; margin:0 auto; }
.pl-chan{ flex:none; display:flex; gap:10px; padding:10px 14px calc(10px + env(safe-area-inset-bottom)); border-top:1px solid var(--line); }
.pl-chan button{ flex:1; min-height:50px; }
.pl-f{ display:flex; flex-direction:column; gap:5px; font-size:.82rem; font-weight:700; color:#55616d; margin-bottom:12px; min-width:0; }
.pl-f input,.pl-f select,.pl-f textarea,.pl-ghi{ width:100%; box-sizing:border-box; min-height:48px; border:1.5px solid var(--line); border-radius:12px; padding:11px 12px; font:inherit; font-weight:500; font-size:1rem; background:#fff; color:#1D1B3A; }
.pl-f textarea,.pl-ghi{ resize:vertical; line-height:1.45; }
.pl-2{ display:grid; grid-template-columns:1fr 1fr; gap:0 10px; } .pl-2 .pl-f{ justify-content:flex-end; }
.pl-the{ border:1.5px solid var(--line); border-radius:18px; padding:12px; margin-bottom:12px; }
.pl-the-dau{ display:flex; align-items:center; gap:8px; margin-bottom:10px; } .pl-the-dau b{ flex:1; min-width:0; } .pl-the-dau small{ flex:none; white-space:nowrap; font-size:.82rem; color:#55616d; }
.pl-h{ font-size:1rem; font-weight:800; margin:18px 0 10px; } .pl-h:first-child{ margin-top:0; } .pl-h small{ font-weight:600; color:#5f6b78; font-size:.8rem; }
.pl-moc{ border-radius:12px; padding:9px 11px; font-size:.86rem; line-height:1.45; margin:0 0 12px; background:#eef1f5; color:#26323d; } .pl-moc:empty{ display:none; }
.pl-moc.ok{ background:#E3FAF1; color:#0B5237; } .pl-moc.bad{ background:#FFE9EC; color:#8E1526; } .pl-moc.warn{ background:#FFF3D6; color:#5E4300; }
.pl-goi{ font-size:.84rem; line-height:1.5; color:#55616d; margin:0 0 12px; }
.pl-than [hidden]{ display:none !important; }
.pl-nut{ min-height:48px; padding:0 14px; border-radius:14px; border:1.5px solid var(--line); background:transparent; color:inherit; font:inherit; font-size:.92rem; font-weight:700; cursor:pointer; display:inline-flex; align-items:center; justify-content:center; gap:6px; text-align:center; }
.pl-nut input[type=file]{ position:absolute; width:1px; height:1px; opacity:0; } .pl-nut:focus-within{ outline:2px solid var(--accent); }
.pl-nut.nho{ min-height:44px; padding:0 12px; font-size:.84rem; } .pl-nut.xoa{ color:#C22235; } .pl-hang{ display:flex; gap:8px; flex-wrap:wrap; } .pl-hang > *{ flex:1; }
.pl-kt{ border-top:1px solid var(--line); padding:12px 0; } .pl-kt p{ margin:0 0 3px; font-size:.95rem; font-weight:600; line-height:1.4; } .pl-kt small{ display:block; color:#55616d; font-size:.82rem; line-height:1.45; margin-bottom:9px; }
.pl-chon{ display:flex; gap:7px; } .pl-chon button{ flex:1; min-height:46px; border-radius:12px; border:1.5px solid var(--line); background:transparent; color:inherit; font:inherit; font-size:.88rem; font-weight:700; cursor:pointer; }
.pl-chon button.dat{ background:#11734A; border-color:#11734A; color:#fff; } .pl-chon button.loi{ background:#C22235; border-color:#C22235; color:#fff; } .pl-chon button.ko{ background:#55616d; border-color:#55616d; color:#fff; }
.pl-chon button.gc{ flex:0 0 50px; } .pl-chon button.gc.co{ border-color:var(--accent); background:#FFF3D6; } .pl-kt .pl-ghi{ margin-top:8px; }
.pl-luoi{ display:grid; grid-template-columns:repeat(auto-fill,minmax(140px,1fr)); gap:10px; margin:10px 0 4px; }
.pl-anh{ border:1px solid var(--line); border-radius:14px; overflow:hidden; } .pl-anh img{ display:block; width:100%; height:120px; object-fit:cover; background:#eef1f5; cursor:zoom-in; }
.pl-anh input{ width:100%; box-sizing:border-box; min-height:44px; border:0; border-top:1px solid var(--line); padding:8px 10px; font:inherit; font-size:.86rem; background:#fff; color:#1D1B3A; }
.pl-anh button{ width:100%; min-height:42px; border:0; border-top:1px solid var(--line); background:transparent; color:#C22235; font:inherit; font-size:.84rem; font-weight:700; cursor:pointer; }
.pl-ds{ border:1.5px solid var(--line); border-radius:18px; padding:14px; margin-bottom:12px; } .pl-ds b{ font-size:1.02rem; word-break:break-word; } .pl-ds p{ margin:4px 0 10px; font-size:.86rem; color:#55616d; line-height:1.5; }
.pl-thieu{ list-style:none; margin:0 0 14px; padding:0; } .pl-thieu button{ width:100%; min-height:44px; text-align:left; padding:9px 12px; margin-bottom:6px; border-radius:12px; border:1px solid var(--line); background:transparent; color:inherit; font:inherit; font-size:.88rem; line-height:1.4; cursor:pointer; }
.pl-trang img{ display:block; width:100%; border:1px solid #cfd6de; border-radius:6px; margin-bottom:12px; background:#fff; }`;
    document.head.appendChild(s);
  }
  const dangMo = () => !!man && man.classList.contains('mo');
  function khung(){
    css();
    if(man) return;
    man = document.createElement('div'); man.id = 'pl-man'; man.setAttribute('role', 'dialog'); man.setAttribute('aria-label', 'Phiếu lắp đặt');
    document.body.appendChild(man);
    man.addEventListener('click', bam); man.addEventListener('input', nhap); man.addEventListener('change', doi);
  }
  async function mo(){
    if(!duocDung()){ toast('Đăng nhập để dùng phiếu lắp đặt.'); return; }
    khung();
    if(!dangMo()){
      man.classList.add('mo'); document.documentElement.classList.add('pl-khoa');
      try{ history.pushState({ phieu: 1 }, ''); }catch(e){}
    }
    await veDs();
  }
  function dong(tuLui){
    if(!dangMo()) return;
    ghiNgay(); cur = null; boUrl(); kq = null;
    man.classList.remove('mo'); man.innerHTML = ''; document.documentElement.classList.remove('pl-khoa');
    if(!tuLui){ try{ if(history.state && history.state.phieu) history.back(); }catch(e){} }
  }
  /* Nút Back của điện thoại: trong phiếu thì về danh sách, ở danh sách thì đóng */
  function lui(){ if(!dangMo()) return false; if(cur){ veDs(); return true; } dong(); return true; }
  window.addEventListener('popstate', () => {
    if(!dangMo()) return;
    const z = document.getElementById('img-zoom');
    if(z && z.classList.contains('show')){ closeZoom(); try{ history.pushState({ phieu: 1 }, ''); }catch(e){} return; }
    if(cur){ try{ history.pushState({ phieu: 1 }, ''); }catch(e){} veDs(); } else dong(true);
  });
  const dau = (t, sub, nhan) => `<div class="pl-dau"><button type="button" class="pl-lui" data-pl="lui" aria-label="${nhan}">←</button><div><b>${esc(t)}</b><small id="pl-luu">${esc(sub)}</small></div></div>`;

  /* ---------- App APK: bản cũ chưa có plugin gửi file ---------- */
  const plug = (n) => { try{ const c = window.Capacitor; if(!c || !c.isNativePlatform || !c.isNativePlatform()) return null; if(c.isPluginAvailable && !c.isPluginAvailable(n)) return null; return (c.Plugins && c.Plugins[n]) || null; }catch(e){ return null; } };
  const laApk = () => { try{ return !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()); }catch(e){ return false; } };
  const apkGuiDuoc = () => !!(plug('Filesystem') && plug('Share'));

  /* ---------- Danh sách phiếu ---------- */
  async function veDs(){
    const ghi = ghiNgay(); cur = null; kq = null; boUrl();
    let soAnh = {}, nang = 0, khac = 0;
    try{
      await ghi;
      const tat = (await tx('phieu', 'readonly', (st) => st.getAll())) || [], u = (toi() || {}).uid || '';
      ds = tat.filter((p) => !p.uid || p.uid === u).sort((a, b) => b.sua - a.sua); khac = tat.length - ds.length;
      await napHang();
      const d = await db();
      await new Promise((ok, no) => {   // duyệt từng ảnh để đếm, không nạp hết vào bộ nhớ
        const r = d.transaction('anh').objectStore('anh').openCursor(); r.onerror = () => no(r.error);
        r.onsuccess = () => { const c = r.result; if(!c){ ok(); return; } soAnh[c.value.pid] = (soAnh[c.value.pid] || 0) + 1; nang += (c.value.blob && c.value.blob.size) || 0; c.continue(); };
      });
    }catch(e){ if(dangMo()) man.innerHTML = dau('Phiếu lắp đặt', '', 'Đóng') + `<div class="pl-than"><div><div class="pl-moc bad">${esc(loiKho(e))}. Mở app bằng Chrome, không dùng chế độ ẩn danh.</div></div></div>`; return; }
    if(!dangMo() || cur) return;
    const cu = cuCoGi();
    man.innerHTML = dau('Phiếu lắp đặt', ds.length ? `${ds.length} phiếu trên máy này` : 'Ghi được khi mất mạng', 'Đóng') + `<div class="pl-than"><div>
      ${laApk() && !apkGuiDuoc() && !guiUrl() ? '<div class="pl-moc warn">Bản app đang cài chưa gửi được file PDF. Lập phiếu bằng Chrome trên điện thoại, hoặc cài bản app mới rồi hãy lập, vì phiếu ở app không tự chuyển sang Chrome.</div>' : ''}
      <button type="button" class="primary" data-pl="moi" style="width:100%; min-height:54px; margin-bottom:12px;">Lập phiếu mới</button>
      ${cu ? `<button type="button" class="pl-nut" data-pl="moi-cu" style="width:100%; margin-bottom:12px; padding:10px 14px;">Lập từ Checklist đang tích${cu.ten ? ` (${esc(cu.ten)})` : ''}: ${cu.n} mục, ${cu.m} ghi chú</button>` : ''}
      ${ds.map((p) => { const d = dem(p), a = soAnh[p.id] || 0; return `<div class="pl-ds"><b>${esc(p.info.ten || 'Chưa đặt tên')}</b>
        <p>${[ngayVN(p.info.ngay), kwp(p) ? fmt(kwp(p), 2) + ' kWp' : '', `kiểm tra ${d.ghi}/${d.tong}`, `${a} ảnh`].filter(Boolean).join(' · ')}<br><span data-gui="${esc(p.id)}">${esc(chuGui(p))}</span></p>
        <div class="pl-hang"><button type="button" class="pl-nut" data-pl="mo" data-id="${esc(p.id)}">Mở</button><button type="button" class="pl-nut" data-pl="toi-xuat" data-id="${esc(p.id)}">Xuất PDF</button><button type="button" class="pl-nut xoa" data-pl="xoa" data-id="${esc(p.id)}" data-anh="${a}">Xoá</button></div></div>`; }).join('')}
      ${khac ? `<p class="pl-goi">Máy này còn ${khac} phiếu của tài khoản khác. Đăng nhập tài khoản đó để mở.</p>` : ''}
      <div class="pl-moc">Phiếu và ảnh chỉ nằm trên máy này${nang ? `, đang dùng khoảng ${fmt(nang / 1048576, 1)} MB` : ''}. Nhớ xuất PDF trước khi đổi máy, xoá phiếu hoặc xoá dữ liệu trình duyệt.</div>
    </div></div>`;
  }
  async function taoMoi(tuCu){
    const p = phieuMoi(tuCu);
    try{ await tx('phieu', 'readwrite', (st) => { st.put(p); }); }catch(e){ toast(loiKho(e)); return; }
    try{ if(navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); }catch(e){}   // xin trình duyệt đừng tự dọn
    ds.unshift(p); await moPhieu(p.id, 'ct');
  }
  async function moPhieu(id, b){
    try{
      const p = await tx('phieu', 'readonly', (st) => st.get(id)); if(!p){ toast('Không thấy phiếu này.'); return; }
      const a = await tx('anh', 'readonly', (st) => st.index('pid').getAll(id));
      await napHang(); anh = (a || []).sort((x, y) => x.tao - y.tao); cur = p; buoc = b || 'ct'; kq = null; ve();
    }catch(e){ toast(loiKho(e)); }
  }
  async function xoaPhieu(id, soAnh){
    const p = ds.find((x) => x.id === id); if(!p) return;
    const canh = hang[id] && !hang[id].dung ? '\nPhiếu đang chờ gửi quản lý, xoá là không gửi nữa.' : !p.xuat ? '\nPhiếu này CHƯA gửi hay tải PDF.' : p.sua > p.xuat ? '\nPhiếu đã sửa sau lần gửi PDF gần nhất.' : '';
    if(!await showConfirm(`Xoá phiếu "${p.info.ten || 'Chưa đặt tên'}" và ${soAnh} ảnh khỏi máy?${canh}\nXoá rồi không lấy lại được.`)) return;
    try{
      await tx(['phieu', 'anh', 'cho'], 'readwrite', (sp, sa, sc) => { sp.delete(id); sc.delete(id); const r = sa.index('pid').openKeyCursor(IDBKeyRange.only(id)); r.onsuccess = () => { const c = r.result; if(c){ sa.delete(c.primaryKey); c.continue(); } }; });
      delete hang[id]; toast('Đã xoá phiếu.');
    }catch(e){ toast(loiKho(e)); }
    veDs();
  }

  /* ---------- Ô nhập ---------- */
  const lay = (f) => f.split('.').reduce((o, k) => (o == null ? o : o[k]), cur);
  function dat(f, v){ const ks = f.split('.'), c = ks.pop(); const o = ks.reduce((a, k) => (a == null ? a : a[k]), cur); if(o) o[c] = v; }
  const o = (nhan, f, x = {}) => `<label class="pl-f"><span>${nhan}</span><input type="${x.type || 'text'}" data-f="${f}" maxlength="${x.max || 80}" ${x.so ? 'inputmode="decimal"' : ''} ${x.goi ? `placeholder="${esc(x.goi)}"` : ''} ${x.thuong ? 'autocapitalize="off" autocorrect="off" spellcheck="false"' : ''} autocomplete="off" value="${esc(lay(f))}"></label>`;
  const oDai = (nhan, f, max, goi, dong) => `<label class="pl-f"><span>${nhan}</span><textarea data-f="${f}" rows="${dong || 3}" maxlength="${max}" placeholder="${esc(goi || '')}">${esc(lay(f))}</textarea></label>`;
  const oChon = (nhan, f, ls) => `<label class="pl-f"><span>${nhan}</span><select data-f="${f}">${ls.map(([v, t]) => `<option value="${esc(v)}" ${String(lay(f) || '') === v ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;

  const nutAnh = (nhom, ref) => `<div class="pl-hang"><label class="pl-nut">📷 Chụp<input type="file" accept="image/*" capture="environment" data-anh="${nhom}" ${ref ? `data-ref="${esc(ref)}"` : ''}></label><label class="pl-nut">Chọn ảnh có sẵn<input type="file" accept="image/*" multiple data-anh="${nhom}" ${ref ? `data-ref="${esc(ref)}"` : ''}></label></div>`;
  const luoiAnh = (ls) => (ls.length ? `<div class="pl-luoi">${ls.map((a) => `<div class="pl-anh"><img src="${url(a.nho || a.blob)}" alt="${esc(a.chu || TEN_ANH[a.nhom])}" data-pl="xem" data-id="${esc(a.id)}"><input type="text" maxlength="80" placeholder="Chú thích" value="${esc(a.chu)}" data-chu="${esc(a.id)}" aria-label="Chú thích ảnh"><button type="button" data-pl="xoa-anh" data-id="${esc(a.id)}">Xoá ảnh</button></div>`).join('')}</div>` : '');

  const VE = {
    ct: () => `${o('Tên công trình', 'info.ten', { max: 120, goi: 'Ví dụ: Nhà anh Nam, 5 kWp' })}
      <div class="pl-2">${o('Ngày lắp', 'info.ngay', { type: 'date' })}${oChon('Nguồn điện', 'info.pha', [['1p', '1 pha'], ['3p', '3 pha']])}</div>
      ${o('Khách hàng', 'info.khach')}${o('Địa chỉ', 'info.diachi', { max: 160 })}
      ${o('Người lập phiếu', 'info.lap')}${oDai('Đội lắp', 'info.doi', 300, 'Mỗi người một dòng, có thể kèm việc đã làm', 3)}`,
    tb: () => `${cur.tb.map((t, i) => { const f = `tb.${i}.`, la = { tam: 'Hãng và mã tấm pin', inv: 'Hãng và mã biến tần', pin: 'Hãng và mã pin', khac: 'Tên thiết bị' }[t.loai]; return `<div class="pl-the"><div class="pl-the-dau"><b>${LOAI_TB[t.loai] || ''}</b><button type="button" class="pl-nut nho xoa" data-pl="xoa-tb" data-i="${i}">Bỏ</button></div>
        ${o(la, f + 'model', { goi: t.loai === 'khac' ? 'Ví dụ: Smart Logger, công tơ, tủ AC' : 'Theo tem máy' })}
        ${t.loai === 'tam' ? `<div class="pl-2">${o('Công suất mỗi tấm (Wp)', f + 'w', { so: 1 })}${o('Số tấm', f + 'sl', { so: 1 })}${o('Voc trên tem (V)', f + 'voc', { so: 1 })}${o('Hệ số nhiệt Voc (%/°C)', f + 'k', { goi: 'Ví dụ: -0,25', thuong: 1 })}</div><p class="pl-goi">Có Voc và hệ số nhiệt thì app tự so với số đo từng chuỗi.</p>` : ''}
        ${t.loai === 'inv' ? o('Công suất (kW)', f + 'cs', { so: 1 }) : ''}
        ${t.loai === 'pin' ? `<div class="pl-2">${o('Dung lượng (kWh)', f + 'cs', { so: 1 })}${o('Điện áp trước khi đấu (V)', f + 'v', { so: 1 })}</div>` : ''}
        ${t.loai === 'tam' ? oDai('Serial tấm pin (nếu cần ghi)', f + 'serial', 4000, 'Mỗi tấm một dòng', 2) : o('Serial', f + 'serial', { max: 120, goi: 'Chép đúng theo tem', thuong: 1 })}
        ${nutAnh('tem', t.id)}${luoiAnh(anh.filter((a) => a.ref === t.id))}</div>`; }).join('')}
      <p class="pl-h">Thêm thiết bị</p><div class="pl-hang">${Object.keys(LOAI_TB).map((k) => `<button type="button" class="pl-nut" data-pl="them-tb" data-k="${k}">${LOAI_TB[k]}</button>`).join('')}</div>`,
    do: () => { const tam = cacTam(cur); return `<p class="pl-h">Từng chuỗi tấm pin</p>
      ${cur.chuoi.map((c, i) => { const f = `chuoi.${i}.`; return `<div class="pl-the"><div class="pl-the-dau"><b>${esc(c.ten || 'Chuỗi ' + (i + 1))}</b><button type="button" class="pl-nut nho xoa" data-pl="xoa-chuoi" data-i="${i}">Bỏ</button></div>
        <div class="pl-2">${o('Nhãn chuỗi', f + 'ten', { max: 30 })}${o('Đầu vào MPPT', f + 'mppt', { max: 20, goi: 'Ví dụ: MPPT 1' })}${o('Số tấm', f + 'n', { so: 1 })}${o('Nhiệt độ tấm lúc đo (°C)', f + 't', { so: 1 })}</div>
        ${tam.length > 1 ? oChon('Loại tấm', f + 'tam', tam.map((t, j) => [t.id, t.model || 'Loại ' + (j + 1)])) : ''}
        ${o('Voc đo được (V), ngược cực thì ghi số âm', f + 'voc', { thuong: 1 })}<div class="pl-moc" data-moc="voc-${i}"></div>
        ${o('Cách điện so với đất (MΩ)', f + 'cd', { so: 1 })}<div class="pl-moc" data-moc="cd-${i}"></div>
        ${o('Dòng khi đang phát (A)', f + 'a', { so: 1 })}</div>`; }).join('')}
      <button type="button" class="pl-nut" data-pl="them-chuoi" style="width:100%;">Thêm chuỗi</button>
      <p class="pl-h">Điện áp AC tại tủ (V)</p><div class="pl-2">${(AC[cur.info.pha] || AC['1p']).map(([k, t]) => o(t, 'ac.' + k, { so: 1 })).join('')}</div>
      ${o('Công suất lúc nghiệm thu (kW)', 'ac.kw', { so: 1 })}
      <p class="pl-h">Tiếp địa</p><div class="pl-2">${o('Điện trở đất (Ω)', 'dat.r', { so: 1 })}${o('Thời tiết, độ ẩm đất', 'dat.tt', { goi: 'Ví dụ: nắng, đất khô' })}</div>
      <p class="pl-goi">App chưa có mốc đạt cho điện trở đất, nên chỉ ghi số để đối chiếu với thiết kế.</p>`; },
    kt: () => cur.list.map((g) => `<div class="pl-h" style="display:flex; align-items:center; gap:8px;"><span style="flex:1;">${esc(g.t)} <small data-dem="${esc(g.k)}"></small></span><button type="button" class="pl-nut nho" data-pl="ca-nhom" data-k="${esc(g.k)}">Không có cả nhóm</button></div>${g.items.map((it, i) => { const k = g.k + '-' + i, v = cur.kt[k], n = cur.note[k]; return `<div class="pl-kt" data-muc="${esc(k)}"><p>${esc(it[0])}</p><small>${esc(it[1])}</small><div class="pl-chon">${KQ.map(([id, t]) => `<button type="button" class="${v === id ? id : ''}" aria-pressed="${v === id}" data-pl="kt" data-k="${esc(k)}" data-v="${id}">${t}</button>`).join('')}<button type="button" class="gc ${n ? 'co' : ''}" data-pl="gc" data-k="${esc(k)}" aria-label="Ghi chú">📝</button></div><textarea class="pl-ghi" rows="2" maxlength="300" data-gc="${esc(k)}" placeholder="Ghi chú, số đo, việc cần làm lại" ${n || v === 'loi' ? '' : 'hidden'}>${esc(n)}</textarea></div>`; }).join('')}`).join(''),
    anh: () => `<p class="pl-goi">Ảnh được nén và bỏ thông tin vị trí. Tối đa ${ANH_TOI_DA} ảnh mỗi phiếu, đang có ${anh.length}.</p>${NHOM_ANH.map(([k, t]) => { const l = anh.filter((a) => a.nhom === k); return `<div class="pl-the"><div class="pl-the-dau"><b>${t}</b><small>${l.length || 'chưa có'}${l.length ? ' ảnh' : ''}</small></div>${nutAnh(k)}${luoiAnh(l)}</div>`; }).join('')}`,
    xuat: () => { const th = soat(cur, anh.length); return `<p class="pl-h">Kết luận</p>
      <div class="pl-chon" style="margin-bottom:12px;"><button type="button" class="${cur.kl.kq === 'dat' ? 'dat' : ''}" data-pl="kl" data-v="dat">Đạt, bàn giao được</button><button type="button" class="${cur.kl.kq === 'con' ? 'loi' : ''}" data-pl="kl" data-v="con">Còn việc phải làm</button></div>
      ${oDai('Việc còn lại, ghi chú chung', 'kl.ton', 1000, 'Ví dụ: hẹn quay lại đấu tiếp địa, khách yêu cầu dời tủ', 3)}
      ${th.length ? `<p class="pl-h">Xem lại trước khi xuất <small>${th.length} chỗ, vẫn xuất được</small></p><ul class="pl-thieu">${th.map(([b, t]) => `<li><button type="button" data-pl="buoc" data-b="${b}">${esc(t)}</button></li>`).join('')}</ul>` : '<div class="pl-moc ok">Phiếu đã ghi đủ.</div>'}
      ${guiUrl() ? '<button type="button" class="primary" data-pl="xac-nhan" style="width:100%; min-height:54px; margin-bottom:10px;">Xác nhận và gửi quản lý</button><div class="pl-moc" id="pl-gui"></div><button type="button" class="pl-nut" data-pl="thu-lai" id="pl-thu-lai" style="width:100%; margin-bottom:10px;" hidden>Gửi lại ngay</button><button type="button" class="pl-nut" data-pl="pdf" style="width:100%;">Chỉ tạo file PDF</button>'
        : '<button type="button" class="primary" data-pl="pdf" style="width:100%; min-height:54px;">Tạo file PDF</button>'}
      <p class="pl-goi" style="margin-top:10px;">Ô chữ ký để trống cho khách và người lắp ký tay.</p><div id="pl-kq"></div>`; },
  };
  function ve(giuCuon){
    if(!cur || !dangMo()) return;
    const cu = man.querySelector('.pl-than'), cuon = giuCuon && cu ? cu.scrollTop : 0;
    boUrl();
    const i = BUOC.findIndex((b) => b[0] === buoc);
    man.innerHTML = dau(cur.info.ten || 'Phiếu mới', chuaGhi ? 'Đang lưu…' : 'Đã lưu trên máy', 'Về danh sách phiếu')
      + `<div class="pl-buoc">${BUOC.map(([k, t]) => `<button type="button" class="${k === buoc ? 'on' : ''}" data-pl="buoc" data-b="${k}">${t}</button>`).join('')}</div>
      <div class="pl-than"><div>${VE[buoc]()}</div></div>
      <div class="pl-chan">${i ? `<button type="button" class="secondary" data-pl="buoc" data-b="${BUOC[i - 1][0]}">Quay lại</button>` : ''}${i < BUOC.length - 1 ? `<button type="button" class="primary" data-pl="buoc" data-b="${BUOC[i + 1][0]}">${BUOC[i + 1][1]} →</button>` : `<button type="button" class="secondary" data-pl="lui">Về danh sách</button>`}</div>`;
    const than = man.querySelector('.pl-than'); if(than) than.scrollTop = cuon;
    const on = man.querySelector('.pl-buoc .on'); if(on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest', inline: 'center' });
    capMoc(); if(buoc === 'xuat'){ capGui(cur.id); if(kq) veKq(); }
  }
  /* Dòng so sánh cập nhật tại chỗ, không vẽ lại ô đang gõ */
  function capMoc(){
    man.querySelectorAll('[data-moc]').forEach((e) => {
      const [k, i] = e.dataset.moc.split('-'), c = cur.chuoi[+i], x = c && (k === 'voc' ? xetVoc(cur, c) : xetCachDien(c));
      e.className = 'pl-moc' + (x ? (x.ok ? ' ok' : ' bad') : '');
      e.textContent = !x ? '' : k === 'voc' ? `Dự kiến khoảng ${fmt(x.moc, 0)} V. ${x.chu}` : x.chu;
    });
    man.querySelectorAll('[data-dem]').forEach((e) => { const g = cur.list.find((y) => y.k === e.dataset.dem); if(g) e.textContent = `${g.items.filter((_, i) => cur.kt[g.k + '-' + i]).length}/${g.items.length}`; });
  }

  /* ---------- Sự kiện ---------- */
  function doiRoi(){ setTimeout(() => { if(cur) capGui(cur.id); }, 0); if(kq){ kq = null; const e = man.querySelector('#pl-kq'); if(e) e.innerHTML = ''; } ghiSau(); }
  function nhap(e){
    if(!cur) return; const t = e.target;
    if(t.dataset.f){ dat(t.dataset.f, t.value); doiRoi(); capMoc(); if(t.dataset.f === 'info.ten'){ const b = man.querySelector('.pl-dau b'); if(b) b.textContent = t.value || 'Phiếu mới'; } }
    else if(t.dataset.gc){ const k = t.dataset.gc; if(t.value.trim()) cur.note[k] = t.value; else delete cur.note[k]; const b = man.querySelector(`[data-pl="gc"][data-k="${k}"]`); if(b) b.classList.toggle('co', !!cur.note[k]); doiRoi(); }
    else if(t.dataset.chu){ const a = anh.find((x) => x.id === t.dataset.chu); if(a){ a.chu = t.value; clearTimeout(a._h); a._h = setTimeout(() => luuChu(a), 400); doiRoi(); } }
  }
  async function luuChu(a){ clearTimeout(a._h); const b = Object.assign({}, a); delete b._h; delete a._h; try{ await tx('anh', 'readwrite', (st) => { st.put(b); }); }catch(e){ toast(loiKho(e)); } }
  const ghiChuTreo = () => anh.filter((a) => a._h).forEach(luuChu);
  function doi(e){
    const t = e.target;
    if(t.type === 'file'){ const f = [...t.files]; t.value = ''; if(f.length && cur) themAnh(f, t.dataset.anh, t.dataset.ref || ''); return; }
    if(cur && t.tagName === 'SELECT' && t.dataset.f){ dat(t.dataset.f, t.value); doiRoi(); capMoc(); }
  }
  async function bam(e){
    if(e.target.closest('label.pl-nut')){ ghiNgay(); return; }     // ghi trước khi mở máy ảnh, phòng khi Android đóng trang
    const b = e.target.closest('[data-pl]'); if(!b) return;
    const v = b.dataset.pl, i = +b.dataset.i;
    if(v === 'lui') lui();
    else if(v === 'moi' || v === 'moi-cu'){ if(b.disabled) return; b.disabled = true; await taoMoi(v === 'moi-cu'); b.disabled = false; }
    else if(v === 'mo') moPhieu(b.dataset.id);
    else if(v === 'toi-xuat') moPhieu(b.dataset.id, 'xuat');
    else if(v === 'xoa') xoaPhieu(b.dataset.id, +b.dataset.anh || 0);
    else if(!cur) return;
    else if(v === 'buoc'){ ghiChuTreo(); ghiNgay(); buoc = b.dataset.b; ve(); }
    else if(v === 'them-tb'){ cur.tb.push({ id: uid(), loai: b.dataset.k }); doiRoi(); ve(true); }
    else if(v === 'xoa-tb'){
      const t = cur.tb[i], a = anh.filter((x) => x.ref === t.id);
      if((co(t.model) || co(t.serial) || a.length) && !await showConfirm(`Bỏ ${LOAI_TB[t.loai].toLowerCase()}${co(t.model) ? ' ' + t.model : ''} khỏi phiếu?${a.length ? `\n${a.length} ảnh tem vẫn giữ ở mục Ảnh.` : ''}`)) return;
      if(!cur || cur.tb[i] !== t) return; cur.tb.splice(i, 1); doiRoi(); ve(true);
    }
    else if(v === 'them-chuoi'){ const c = cur.chuoi[cur.chuoi.length - 1] || {}; cur.chuoi.push({ id: uid(), ten: 'Chuỗi ' + (cur.chuoi.length + 1), n: c.n || '', t: c.t || '', tam: c.tam || '' }); doiRoi(); ve(true); }
    else if(v === 'xoa-chuoi'){ const c = cur.chuoi[i]; if((co(c.voc) || co(c.cd) || co(c.a)) && !await showConfirm(`Bỏ ${c.ten || 'chuỗi này'} và các số đo của chuỗi?`)) return; if(!cur || cur.chuoi[i] !== c) return; cur.chuoi.splice(i, 1); doiRoi(); ve(true); }
    else if(v === 'kt'){
      const k = b.dataset.k, moi = cur.kt[k] === b.dataset.v ? '' : b.dataset.v; if(moi) cur.kt[k] = moi; else delete cur.kt[k];
      b.parentNode.querySelectorAll('[data-v]').forEach((x) => { const on = x.dataset.v === moi; x.className = on ? moi : ''; x.setAttribute('aria-pressed', on); });
      if(moi === 'loi') b.closest('.pl-kt').querySelector('textarea').hidden = false;
      doiRoi(); capMoc();
    }
    else if(v === 'gc'){ const a = b.closest('.pl-kt').querySelector('textarea'); a.hidden = !a.hidden; if(!a.hidden) a.focus(); }
    else if(v === 'ca-nhom'){ const g = cur.list.find((x) => x.k === b.dataset.k), con = g.items.map((_, j) => g.k + '-' + j).filter((k) => !cur.kt[k]); con.forEach((k) => { cur.kt[k] = 'ko'; }); toast(con.length ? `Đã ghi "Không có" cho ${con.length} mục chưa ghi.` : 'Nhóm này đã ghi hết.'); doiRoi(); ve(true); }
    else if(v === 'kl'){ cur.kl.kq = cur.kl.kq === b.dataset.v ? '' : b.dataset.v; doiRoi(); ve(true); }
    else if(v === 'xem'){ const a = anh.find((x) => x.id === b.dataset.id); if(a && typeof openZoom === 'function') openZoom(url(a.blob)); }
    else if(v === 'xoa-anh'){
      const a = anh.find((x) => x.id === b.dataset.id); if(!a || !await showConfirm('Xoá ảnh này khỏi phiếu?')) return;
      clearTimeout(a._h);
      try{ await tx('anh', 'readwrite', (st) => { st.delete(a.id); }); }catch(er){ toast(loiKho(er)); return; }
      anh = anh.filter((x) => x !== a); if(cur){ doiRoi(); ve(true); }
    }
    else if(v === 'pdf'){ if(await taoPdf(b)) veKq(); }
    else if(v === 'xac-nhan') xacNhan(b);
    else if(v === 'thu-lai') thuLai();
    else if(v === 'gui') gui(b);
    else if(v === 'tai') taiVe();
  }
  /* Màn hình tắt, chuyển app: ghi ngay */
  document.addEventListener('visibilitychange', () => { if(document.visibilityState === 'hidden'){ ghiChuTreo(); ghiNgay(); } });
  window.addEventListener('pagehide', () => { ghiChuTreo(); ghiNgay(); });

  /* ---------- Ảnh ---------- */
  const moAnh = (blob) => new Promise((ok, no) => { const u = URL.createObjectURL(blob), im = new Image(); im.onload = () => { URL.revokeObjectURL(u); ok(im); }; im.onerror = () => { URL.revokeObjectURL(u); no(new Error('Không đọc được ảnh')); }; im.src = u; });
  const raJpg = (cv, q) => new Promise((ok, no) => cv.toBlob((b) => (b ? ok(b) : no(new Error('Không nén được ảnh'))), 'image/jpeg', q));
  async function thuNho(im, canh, q){
    const w0 = im.naturalWidth || im.width, h0 = im.naturalHeight || im.height, s = Math.min(1, canh / Math.max(w0, h0));
    const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round(w0 * s)); cv.height = Math.max(1, Math.round(h0 * s));
    const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(im, 0, 0, cv.width, cv.height);
    const b = await raJpg(cv, q), r = { blob: b, w: cv.width, h: cv.height }; cv.width = cv.height = 0; return r;
  }
  async function themAnh(files, nhom, ref){
    const pid = cur.id; let xong = 0, hong = 0;
    for(const f of files){
      if(!cur || cur.id !== pid) break;
      if(anh.length >= ANH_TOI_DA){ toast(`Mỗi phiếu tối đa ${ANH_TOI_DA} ảnh.`); break; }
      trangThai(files.length > 1 ? `Đang thêm ảnh ${xong + hong + 1}/${files.length}…` : 'Đang thêm ảnh…');
      try{
        const im = await moAnh(f), to = await thuNho(im, ANH_CANH, 0.8), nho = await thuNho(im, ANH_NHO, 0.7);
        const t = cur && ref ? cur.tb.find((x) => x.id === ref) : null;
        const a = { id: uid(), pid, nhom, ref, chu: t ? `Tem ${LOAI_TB[t.loai].toLowerCase()}${co(t.model) ? ' ' + t.model : ''}`.slice(0, 80) : '', tao: Date.now() + xong / 1000, w: to.w, h: to.h, blob: to.blob, nho: nho.blob };
        await tx('anh', 'readwrite', (st) => { st.put(a); });
        if(cur && cur.id === pid) anh.push(a); xong++;
      }catch(e){ hong++; if(e && e.name === 'QuotaExceededError'){ toast(loiKho(e)); break; } }
    }
    if(hong) toast(`Có ${hong} ảnh không thêm được. Thử ảnh JPG hoặc PNG.`);
    if(cur && cur.id === pid){ if(xong) doiRoi(); else trangThai('Đã lưu trên máy'); ve(true); }
  }

  /* ---------- Dựng trang PDF ---------- */
  const TW = 595, TH = 842, LE = 36, RONG = TW - 2 * LE, DAY = TH - 40, TILE = 1654 / TW;
  const CHU = '"Be Vietnam Pro", Roboto, Arial, "Liberation Sans", sans-serif';
  const font = (cx, co, dam) => { cx.font = `${dam ? '700 ' : ''}${co}px ${CHU}`; };
  function ngat(cx, chu, rong){
    const out = [];
    String(chu == null ? '' : chu).split(/\r?\n/).forEach((doan) => {
      let d = '';
      doan.split(/\s+/).filter(Boolean).forEach((w) => {
        const thu = d ? d + ' ' + w : w;
        if(cx.measureText(thu).width <= rong){ d = thu; return; }
        if(d) out.push(d); d = '';
        for(const c of w){ if(d && cx.measureText(d + c).width > rong){ out.push(d); d = ''; } d += c; }   // chuỗi dài không có khoảng trắng (serial)
      });
      out.push(d);
    });
    while(out.length > 1 && !out[out.length - 1]) out.pop();
    return out.length ? out : [''];
  }
  /* Bố cục phiếu: trả về danh sách trang, mỗi trang là các lệnh vẽ (vẽ sau, từng trang một, để không tốn bộ nhớ) */
  function xepTrang(p, ls, logo){
    const cv = document.createElement('canvas'); cv.width = cv.height = 8; const cx = cv.getContext('2d');
    const trang = [[]]; let y = 36;
    const them = (f) => trang[trang.length - 1].push(f), sang = () => { trang.push([]); y = 40; };
    const chu = (t, x, yy, c = 9.5, dam = false, mau = '#111', canh = 'left') => them((k) => { font(k, c, dam); k.fillStyle = mau; k.textAlign = canh; k.fillText(t, x, yy); });
    const ke = (x1, y1, x2, y2, mau = '#B8C0C8', day = 0.6) => them((k) => { k.strokeStyle = mau; k.lineWidth = day; k.beginPath(); k.moveTo(x1, y1); k.lineTo(x2, y2); k.stroke(); });
    const nen = (x, yy, w, h, mau) => them((k) => { k.fillStyle = mau; k.fillRect(x, yy, w, h); });
    const de = (t, can = 60) => { if(y + can > DAY) sang(); else if(y > 60) y += 12; chu(t, LE, y + 11, 11.5, true, '#0B4F9E'); ke(LE, y + 16, LE + RONG, y + 16, '#0B4F9E', 1); y += 22; };
    const doan = (t, c = 9.5, mau = '#111', dam = false) => { font(cx, c, dam); ngat(cx, t, RONG).forEach((d) => { if(y + c * 1.45 > DAY) sang(); chu(d, LE, y + c, c, dam, mau); y += c * 1.45; }); };
    /* bảng: cot = [[tên, tỉ lệ rộng, canh]], hang = [[ô | {t, dam, mau, nen}]] hoặc {nhom} */
    function bang(cot, hang){
      const tong = cot.reduce((a, c) => a + c[1], 0), w = cot.map((c) => c[1] / tong * RONG), C = 9, D = 12.6;
      const dauBang = () => { font(cx, 8.5, true); const d = cot.map((c, i) => ngat(cx, c[0], w[i] - 9)), h = Math.max(...d.map((q) => q.length)) * 11.5 + 7; nen(LE, y, RONG, h, '#E8EEF5'); let x = LE; d.forEach((q, i) => { q.forEach((s, j) => (cot[i][2] === 'right' ? chu(s, x + w[i] - 5, y + 11.5 + j * 11.5, 8.5, true, '#111', 'right') : chu(s, x + 4, y + 11.5 + j * 11.5, 8.5, true))); x += w[i]; }); ke(LE, y, LE + RONG, y); ke(LE, y + h, LE + RONG, y + h); y += h; };
      let mo = false;
      hang.forEach((r, ri) => {
        if(r.nhom != null){ const sau = hang[ri + 1], can = 18 + 9 + D * Math.min(30, sau && !sau.nhom ? Math.max(...sau.map((q, i) => { const g = q && typeof q === 'object' ? q : { t: q }; font(cx, C, g.dam); return ngat(cx, g.t, w[i] - 9).length; })) : 1); if(!mo || y + can > DAY){ if(mo || y + can + 20 > DAY) sang(); dauBang(); mo = true; } nen(LE, y, RONG, 17, '#F4F6F8'); chu(r.nhom, LE + 4, y + 12, 9, true); ke(LE, y + 17, LE + RONG, y + 17); y += 17; return; }
        const o2 = r.map((q) => (q && typeof q === 'object' ? q : { t: q })), d = o2.map((q, i) => { font(cx, C, q.dam); return ngat(cx, q.t, w[i] - 9); });
        let tu = 0; const het = Math.max(...d.map((q) => q.length));
        while(tu < het){
          const cao = Math.floor((DAY - y - 7 - (mo ? 0 : 32)) / D), con = het - tu;
          if(cao < Math.min(con, 40) || cao < 1){ if(y > 45){ sang(); mo = false; continue; } }   // sang trang; hàng quá dài thì cắt làm nhiều phần
          if(!mo){ dauBang(); mo = true; }
          const lay2 = Math.min(con, Math.max(1, Math.floor((DAY - y - 7) / D))), h = lay2 * D + 4.4; let x = LE;
          d.forEach((q, i) => { const s = o2[i]; if(s.nen) nen(x, y, w[i], h, s.nen); q.slice(tu, tu + lay2).forEach((g, j) => (cot[i][2] === 'right' ? chu(g, x + w[i] - 5, y + 11.2 + j * D, C, s.dam, s.mau || '#111', 'right') : chu(g, x + 4, y + 11.2 + j * D, C, s.dam, s.mau || '#111'))); x += w[i]; });
          ke(LE, y + h, LE + RONG, y + h); y += h; tu += lay2;
        }
      });
      y += 4;
    }
    const DO = '#B3261E', XANH = '#0B5237', XAM = '#5B6570', so = (v, dv) => (co(v) ? `${String(v).trim()}${dv ? ' ' + dv : ''}` : '');

    // Đầu phiếu
    if(logo) them((k) => { k.drawImage(logo, LE, 28, 50, 50 * ((logo.naturalHeight || logo.height) / (logo.naturalWidth || logo.width))); });
    const xd = logo ? LE + 62 : LE;
    chu('HIỆP MINH THỊNH', xd, 42, 10, true, '#0B4F9E'); chu('PHIẾU LẮP ĐẶT VÀ NGHIỆM THU', xd, 60, 15, true); chu('Hệ thống điện mặt trời', xd, 75, 10, false, XAM); y = 92;
    const cs = kwp(p);
    bang([['Thông tin', 26], ['Nội dung', 74]], [
      ['Công trình', { t: p.info.ten || 'Chưa ghi', dam: true }], ['Khách hàng', p.info.khach], ['Địa chỉ', p.info.diachi], ['Ngày lắp', ngayVN(p.info.ngay)],
      ['Hệ thống', [cs ? fmt(cs, 3) + ' kWp' : '', p.info.pha === '3p' ? '3 pha' : '1 pha', `${p.chuoi.length} chuỗi`].filter(Boolean).join(', ')],
      ['Người lập phiếu', p.info.lap], ['Đội lắp', p.info.doi]].filter((r) => co(r[1].t || r[1])));

    de('1. Thiết bị');
    const tb = p.tb.filter((t) => co(t.model) || co(t.serial) || co(t.sl) || co(t.w) || co(t.cs));
    if(tb.length) bang([['Loại', 17], ['Hãng, mã', 28], ['Thông số', 25], ['Serial', 30]], tb.map((t) => [LOAI_TB[t.loai] || '', t.model || '',
      (t.loai === 'tam' ? [so(t.sl, 'tấm'), so(t.w, 'Wp'), co(t.voc) ? `Voc ${t.voc} V` : '', co(t.k) ? `${t.k} %/°C` : ''] : t.loai === 'inv' ? [so(t.cs, 'kW')] : t.loai === 'pin' ? [so(t.cs, 'kWh'), co(t.v) ? `đo ${t.v} V` : ''] : []).filter(Boolean).join(', '),
      t.loai === 'tam' ? String(t.serial || '').trim().split(/[\s,;]+/).filter(Boolean).join(', ') : t.serial || '']));
    else doan('Chưa ghi thiết bị.', 9.5, XAM);

    de('2. Số đo chuỗi tấm pin');
    let coVoc = false;
    bang([['Chuỗi', 14], ['MPPT', 12], ['Số tấm', 8, 'right'], ['Nhiệt độ tấm', 10, 'right'], ['Voc đo', 11, 'right'], ['Voc dự kiến', 11, 'right'], ['So với dự kiến', 14], ['Cách điện', 11, 'right'], ['Dòng', 9, 'right']], p.chuoi.map((c, i) => {
      const x = xetVoc(p, c), z = xetCachDien(c); if(x) coVoc = true;
      return [c.ten || 'Chuỗi ' + (i + 1), c.mppt, c.n, so(c.t, '°C'), so(c.voc, 'V'), x ? fmt(x.moc, 0) + ' V' : '', x ? { t: x.ok ? 'Hợp lý' : 'Lệch, xem lại', dam: !x.ok, mau: x.ok ? XANH : DO } : '', z && !z.ok ? { t: so(c.cd, 'MΩ'), dam: true, mau: DO } : so(c.cd, 'MΩ'), so(c.a, 'A')];
    }));
    p.chuoi.forEach((c, i) => { const x = xetVoc(p, c); if(x && !x.ok) doan(`${c.ten || 'Chuỗi ' + (i + 1)}: ${x.chu}`, 8.8, DO); });
    doan(`${coVoc ? 'Voc dự kiến tính từ Voc và hệ số nhiệt trên tem tấm pin, theo nhiệt độ tấm lúc đo. ' : ''}Cách điện: mức tối thiểu ${MOC_CACH_DIEN} MΩ theo tài liệu trong app Trắc nghiệm HMT.`, 8.3, XAM);

    de('3. Điện áp AC và tiếp địa');
    const ac = (AC[p.info.pha] || AC['1p']).filter(([k]) => co(p.ac[k])).map(([k, t]) => [`Điện áp ${t}`, so(p.ac[k], 'V')]);
    if(co(p.ac.kw)) ac.push(['Công suất lúc nghiệm thu', so(p.ac.kw, 'kW')]);
    ac.push(['Điện trở đất', co(p.dat.r) ? so(p.dat.r, 'Ω') + (co(p.dat.tt) ? `, ${p.dat.tt}` : '') : 'Chưa ghi']);
    bang([['Mục đo', 40], ['Kết quả', 60]], ac);

    de('4. Các mục kiểm tra');
    const bo = [], hang = [];
    p.list.forEach((g) => {
      const ks = g.items.map((_, i) => g.k + '-' + i);
      if(ks.every((k) => !p.kt[k] && !p.note[k])){ bo.push(`${g.t} (${ks.length} mục): chưa ghi`); return; }
      if(ks.every((k) => p.kt[k] === 'ko' && !p.note[k])){ bo.push(`${g.t} (${ks.length} mục): không có ở công trình này`); return; }
      hang.push({ nhom: g.t });
      g.items.forEach((it, i) => { const k = ks[i], v = p.kt[k]; hang.push([it[0], v ? { t: TEN_KQ[v] || '', dam: v === 'loi', mau: v === 'loi' ? DO : v === 'dat' ? XANH : XAM } : { t: 'Chưa ghi', mau: XAM }, p.note[k] || '']); });
    });
    if(hang.length) bang([['Mục', 52], ['Kết quả', 14], ['Ghi chú', 34]], hang);
    bo.forEach((t) => doan(t, 9, XAM));

    de('5. Kết luận', 172);
    const kl = p.kl.kq === 'dat' ? ['Đạt, bàn giao được', XANH] : p.kl.kq === 'con' ? ['Còn việc phải làm', DO] : ['Chưa ghi kết luận', XAM];
    doan(kl[0], 11, kl[1], true); if(co(p.kl.ton)){ y += 2; doan(p.kl.ton); }
    doan(ls.length ? `Kèm ${ls.length} ảnh ở các trang sau.` : 'Phiếu không kèm ảnh.', 9, XAM);
    if(y + 104 > DAY) sang(); y += 10;
    [['ĐẠI DIỆN KHÁCH HÀNG', LE], ['NGƯỜI LẮP ĐẶT', LE + RONG / 2 + 6]].forEach(([t, x]) => { const w = RONG / 2 - 6; them((k) => { k.strokeStyle = '#B8C0C8'; k.lineWidth = 0.8; k.strokeRect(x, y0, w, 92); }); chu(t, x + w / 2, y + 15, 9.5, true, '#111', 'center'); chu('Ký, ghi rõ họ tên và ngày', x + w / 2, y + 28, 8.5, false, XAM, 'center'); });
    const y0 = y; y += 98;

    // Ảnh: 2 cột, 3 hàng mỗi trang, theo nhóm
    if(ls.length){
      const xep = NHOM_ANH.flatMap(([k]) => ls.filter((a) => a.nhom === k)), CW = (RONG - 14) / 2, CH = 236;
      xep.forEach((a, i) => {
        if(i % 6 === 0){ sang(); chu(`Ảnh công trình${i ? ' (tiếp)' : ''}`, LE, y + 11, 11.5, true, '#0B4F9E'); ke(LE, y + 16, LE + RONG, y + 16, '#0B4F9E', 1); y += 24; }
        const x = LE + (i % 2) * (CW + 14), yy = y + Math.floor(i % 6 / 2) * (CH + 8), hA = CH - 26;
        them(async (k) => { k.fillStyle = '#F1F3F5'; k.fillRect(x, yy, CW, hA); try{ const im = await moAnh(a.blob), w0 = im.naturalWidth || im.width, h0 = im.naturalHeight || im.height, s = Math.min(CW / w0, hA / h0); k.drawImage(im, x + (CW - w0 * s) / 2, yy + (hA - h0 * s) / 2, w0 * s, h0 * s); }catch(e){ font(k, 9); k.fillStyle = DO; k.textAlign = 'left'; k.fillText('Không đọc được ảnh này', x + 8, yy + 20); } });
        font(cx, 8.8); ngat(cx, `${i + 1}. ${a.nhom === 'tem' && co(a.chu) ? a.chu : TEN_ANH[a.nhom] + (co(a.chu) ? ': ' + a.chu : '')}`, CW).slice(0, 2).forEach((d, j) => chu(d, x, yy + hA + 11 + j * 11, 8.8));
      });
    }
    trang.forEach((t, i) => t.push((k) => { font(k, 8); k.fillStyle = XAM; k.textAlign = 'left'; let ten = p.info.ten || ''; while(ten && k.measureText(ten).width > RONG - 80) ten = ten.slice(0, -1); k.fillText(ten, LE, TH - 20); k.textAlign = 'right'; k.fillText(`Trang ${i + 1}/${trang.length}`, LE + RONG, TH - 20); }));
    return trang;
  }
  /* Ghép các trang JPEG thành một file PDF */
  function ghepPdf(tr, ten){
    const enc = new TextEncoder(), ph = [], vt = []; let n = 0;
    const g = (b) => { const u = typeof b === 'string' ? enc.encode(b) : b; ph.push(u); n += u.size != null ? u.size : u.length; };
    const ob = (i, f) => { vt[i] = n; g(`${i} 0 obj\n`); f(); g('\nendobj\n'); };
    const hex = 'FEFF' + [...Array(ten.length)].map((_, i) => ten.charCodeAt(i).toString(16).padStart(4, '0')).join('').toUpperCase();
    g('%PDF-1.4\n'); g(new Uint8Array([37, 226, 227, 207, 211, 10]));
    ob(1, () => g('<< /Type /Catalog /Pages 2 0 R >>'));
    ob(2, () => g(`<< /Type /Pages /Count ${tr.length} /Kids [${tr.map((_, i) => `${4 + i * 3} 0 R`).join(' ')}] >>`));
    ob(3, () => g(`<< /Title <${hex}> >>`));
    tr.forEach((t, i) => {
      const a = 4 + i * 3, nd = `q ${TW} 0 0 ${TH} 0 0 cm /I Do Q`;
      ob(a, () => g(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${TW} ${TH}] /Resources << /XObject << /I ${a + 1} 0 R >> >> /Contents ${a + 2} 0 R >>`));
      ob(a + 1, () => { g(`<< /Type /XObject /Subtype /Image /Width ${t.w} /Height ${t.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${t.blob.size} >>\nstream\n`); g(t.blob); g('\nendstream'); });
      ob(a + 2, () => g(`<< /Length ${nd.length} >>\nstream\n${nd}\nendstream`));
    });
    const x = n, so = vt.length; g(`xref\n0 ${so}\n0000000000 65535 f \n`); for(let i = 1; i < so; i++) g(String(vt[i]).padStart(10, '0') + ' 00000 n \n');
    g(`trailer\n<< /Size ${so} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${x}\n%%EOF\n`);
    return new Blob(ph, { type: 'application/pdf' });
  }
  const tenFile = (p) => { const t = String(p.info.ten || 'cong-trinh').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 50) || 'cong-trinh'; return `Phieu-lap-dat_${t}_${/^\d{4}-\d\d-\d\d$/.test(p.info.ngay) ? p.info.ngay : ngayMay()}.pdf`; };
  async function dungPdf(p, ls, bao){
    let logo = null; try{ const r = await fetch('logo.png'); if(r.ok) logo = await moAnh(await r.blob()); }catch(e){}
    const trang = xepTrang(p, ls, logo), ra = [];
    for(let i = 0; i < trang.length; i++){
      if(bao) bao(i + 1, trang.length);
      const cv = document.createElement('canvas'); cv.width = 1654; cv.height = Math.round(TH * TILE); const cx = cv.getContext('2d');
      cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height); cx.scale(TILE, TILE); cx.textBaseline = 'alphabetic';
      for(const f of trang[i]) await f(cx);
      ra.push({ blob: await raJpg(cv, 0.86), w: cv.width, h: cv.height }); cv.width = cv.height = 0;
    }
    return { blob: ghepPdf(ra, `Phiếu lắp đặt ${p.info.ten || ''}`.trim()), trang: ra.map((t) => t.blob), ten: tenFile(p) };
  }

  /* ---------- Xuất, gửi, tải ---------- */
  /* Tạo PDF của phiếu đang mở, trả về kq (dùng lại nếu phiếu chưa đổi) hoặc null */
  async function taoPdf(b){
    if(dangXuat) return null;
    if(!co(cur.info.ten)){ toast('Ghi tên công trình trước khi xuất.'); buoc = 'ct'; ve(); return null; }
    if(kq && kq.sua === cur.sua) return kq;
    dangXuat = true; b.disabled = true; const cu = b.textContent, p = cur, sua = p.sua; let ra = null;
    try{
      ghiChuTreo(); await ghiNgay();
      const r = await dungPdf(JSON.parse(JSON.stringify(p)), anh.slice(), (i, n) => { b.textContent = `Đang tạo trang ${i}/${n}…`; });
      if(cur === p && p.sua === sua) ra = kq = Object.assign(r, { id: p.id, sua });
      else if(cur === p) toast('Phiếu vừa đổi, bấm lại lần nữa.');
    }catch(e){ toast('Không tạo được PDF: ' + ((e && e.message) || e)); }
    dangXuat = false; b.disabled = false; b.textContent = cu; return ra;
  }
  function chiaDuoc(){ try{ return !!(navigator.canShare && navigator.canShare({ files: [new File([kq.blob], kq.ten, { type: 'application/pdf' })] })); }catch(e){ return false; } }
  function veKq(){
    const e = cur && buoc === 'xuat' && man.querySelector('#pl-kq'); if(!e || !kq) return;
    const mb = kq.blob.size / 1048576, apk = laApk(), chia = apk ? apkGuiDuoc() : chiaDuoc();
    e.innerHTML = `<div class="pl-moc ok" style="word-break:break-word;">Đã tạo ${esc(kq.ten)}, ${kq.trang.length} trang, ${fmt(mb, 1)} MB.</div>
      ${apk && !chia ? '<div class="pl-moc warn">Bản app đang cài chưa chia sẻ được file. ' + (guiUrl() ? 'Bấm "Xác nhận và gửi quản lý" ở trên' : 'Chụp màn hình các trang bên dưới để gửi tạm') + ', hoặc cài bản app mới. Gỡ app là mất phiếu chưa gửi.</div>' : `<div class="pl-hang" style="margin-bottom:14px;">${chia ? '<button type="button" class="primary" data-pl="gui" style="min-height:52px;">Gửi qua Zalo, app khác</button>' : ''}${apk ? '' : '<button type="button" class="pl-nut" data-pl="tai">Tải về máy</button>'}</div>`}
      <div class="pl-trang">${kq.trang.map((t, i) => `<img src="${url(t)}" alt="Trang ${i + 1}" loading="lazy">`).join('')}</div>`;
    if(e.scrollIntoView) e.scrollIntoView({ block: 'start' });
  }
  /* Sửa vài trường của phiếu mà không tính là đổi nội dung (không đổi `sua`) */
  async function ghiDau(id, f){
    try{
      if(cur && cur.id === id){ f(cur); chuaGhi = true; await ghiNgay(); return; }
      const p = await tx('phieu', 'readonly', (st) => st.get(id)); if(p){ f(p); await tx('phieu', 'readwrite', (st) => { st.put(p); }); const d = ds.find((x) => x.id === id); if(d) f(d); }
    }catch(e){}
  }
  /* Đánh dấu đã gửi theo đúng nội dung của file, sửa sau đó thì danh sách báo lại */
  const daXuat = (k) => ghiDau(k.id, (p) => { p.xuat = k.sua; });
  const base64 = (blob) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = () => no(r.error); r.readAsDataURL(blob); });
  async function gui(b){
    if(!kq || b.disabled) return; const k = kq; b.disabled = true;
    try{
      if(laApk()){
        const f = await plug('Filesystem').writeFile({ path: k.ten, data: await base64(k.blob), directory: 'CACHE' });
        await plug('Share').share({ title: 'Phiếu lắp đặt', files: [f.uri] });
      } else await navigator.share({ files: [new File([k.blob], k.ten, { type: 'application/pdf' })], title: 'Phiếu lắp đặt' });
      await daXuat(k);
    }catch(e){ if(!(e && (e.name === 'AbortError' || /cancel/i.test(e.message || '')))) toast('Không gửi được: ' + ((e && e.message) || e)); }
    b.disabled = false;
  }
  function taiVe(){
    if(!kq) return; const a = document.createElement('a'), u = URL.createObjectURL(kq.blob);
    a.href = u; a.download = kq.ten; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000);
    toast('Đang tải ' + kq.ten); daXuat(kq);
  }

  /* ---------- Xác nhận và gửi quản lý (hàng chờ trên máy) ---------- */
  let hang = {}, dangGui = '', henGui = 0;
  const LOI_GUI = { 'khong-quyen': 'Tài khoản của bạn chưa có trong danh sách nhân viên. Nhờ quản lý thêm email rồi bấm Gửi lại ngay.', 'qua-lon': 'File PDF quá nặng. Bớt ảnh rồi xác nhận lại.', sai: 'Máy nhận không đọc được file. Tạo lại bằng cách xác nhận lần nữa.' };
  const CHO_GUI = { 'het-luot': 'Hôm nay đã hết lượt gửi thư, app sẽ thử lại sau.', 'dang-nhap': 'Phiên đăng nhập hết hạn. App sẽ thử lại, nếu vẫn vậy thì đăng xuất rồi đăng nhập lại.' };
  const gioVN = (t) => { const d = new Date(t), z = (n) => String(n).padStart(2, '0'); return `${z(d.getHours())}:${z(d.getMinutes())} ${z(d.getDate())}/${z(d.getMonth() + 1)}`; };
  async function napHang(){ hang = {}; ((await tx('cho', 'readonly', (st) => st.getAll())) || []).forEach((x) => { hang[x.id] = x; }); }
  function trangGui(p){
    const x = hang[p.id], cu = p.gui && p.gui.sua;
    if(x){
      const moi = p.sua > x.sua ? ' Phiếu đã sửa sau khi xác nhận, muốn gửi bản mới thì xác nhận lại.' : '';
      if(dangGui === p.id) return ['', 'Đang gửi cho quản lý…'];
      if(x.dung) return ['bad', `Chưa gửi được cho quản lý. ${x.loi}${moi}`, true];
      return ['warn', (navigator.onLine === false ? 'Đang chờ mạng để gửi quản lý. Có mạng thì mở app là tự gửi.' : !x.lan ? 'Đang chờ tới lượt gửi quản lý.' : `Chưa gửi được cho quản lý. ${x.loi}`) + moi, true];
    }
    if(!cu) return null;
    return p.sua > cu ? ['warn', `Đã gửi quản lý lúc ${gioVN(p.gui.luc)}, nhưng phiếu đã sửa sau đó. Xác nhận lại để gửi bản mới.`] : ['ok', `Đã gửi quản lý lúc ${gioVN(p.gui.luc)}.`];
  }
  function chuGui(p){ const g = guiUrl() || p.gui || hang[p.id] ? trangGui(p) : null; return g ? g[1] : !p.xuat ? 'Chưa gửi PDF' : p.sua > p.xuat ? 'Đã sửa sau lần gửi PDF gần nhất' : 'Đã gửi PDF'; }
  function capGui(id){
    if(!dangMo()) return;
    if(cur){
      const e = cur.id === id && man.querySelector('#pl-gui'); if(!e) return;
      const g = trangGui(cur); e.className = 'pl-moc' + (g && g[0] ? ' ' + g[0] : ''); e.textContent = g ? g[1] : ''; man.querySelector('#pl-thu-lai').hidden = !(g && g[2]);
    } else { const e = [...man.querySelectorAll('[data-gui]')].find((x) => x.dataset.gui === id), p = ds.find((x) => x.id === id); if(e && p) e.textContent = chuGui(p); }
  }
  async function xacNhan(b){
    if(b.disabled) return;
    if(!co(cur.info.ten)){ toast('Ghi tên công trình trước khi gửi.'); buoc = 'ct'; ve(); return; }
    if(!cur.kl.kq){ toast('Chọn kết luận trước khi xác nhận.'); return; }
    const p = cur, th = soat(p, anh.length), kl = p.kl.kq === 'dat' ? 'Đạt, bàn giao được' : 'Còn việc phải làm';
    if(!await showConfirm(`Xác nhận phiếu "${p.info.ten}" và gửi cho quản lý?\nKết luận: ${kl}. Kèm ${anh.length} ảnh.${th.length ? `\nCòn ${th.length} chỗ cần xem lại.` : ''}`) || cur !== p) return;
    const k = await taoPdf(b); if(!k) return;
    if(k.blob.size > GUI_TOI_DA){ toast(LOI_GUI['qua-lon']); return; }
    const tom = [`Công trình: ${p.info.ten}`, p.info.khach && `Khách hàng: ${p.info.khach}`, p.info.diachi && `Địa chỉ: ${p.info.diachi}`, `Ngày lắp: ${ngayVN(p.info.ngay)}`, kwp(p) ? `Công suất: ${fmt(kwp(p), 2)} kWp` : '', `Người lập phiếu: ${p.info.lap}`, `Kết luận: ${kl}`, co(p.kl.ton) ? `Ghi chú: ${p.kl.ton}` : '', th.length ? `\nCần xem lại (${th.length}):\n` + th.slice(0, 20).map((t) => '- ' + t[1]).join('\n') : ''].filter(Boolean).join('\n');
    const x = { id: p.id, sua: k.sua, uid: p.uid, luc: Date.now(), lan: 0, sau: 0, blob: k.blob, file: k.ten, ten: p.info.ten, kq: kl, tom };
    try{ await tx('cho', 'readwrite', (st) => { st.put(x); }); }catch(e){ toast(loiKho(e)); return; }
    hang[p.id] = x; capGui(p.id); guiHang();
  }
  async function thuLai(){
    const x = cur && hang[cur.id]; if(!x) return; x.dung = 0; x.sau = 0;
    try{ await tx('cho', 'readwrite', (st) => { st.put(x); }); }catch(e){}
    if(navigator.onLine === false) toast('Máy đang mất mạng.'); guiHang();
  }
  /* { ok } | { cho: lời nhắn } (sẽ tự thử lại) | { dung: lời nhắn } (cần người xử lý) */
  async function guiMot(x){
    if(navigator.onLine === false) return { cho: 'Máy đang mất mạng.' };
    let token; try{ token = await fbAuth.currentUser.getIdToken(!!x.moiToken); }catch(e){ return { cho: 'Chưa kiểm được đăng nhập, app sẽ tự thử lại.' }; }
    const ac = new AbortController(), hen = setTimeout(() => ac.abort(), 180000); let r;
    try{
      // text/plain để trình duyệt không phải hỏi trước (Apps Script không trả lời yêu cầu OPTIONS)
      const q = await fetch(guiUrl(), { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, signal: ac.signal, redirect: 'follow', body: JSON.stringify({ token, id: x.id, sua: x.sua, ten: x.ten, kq: x.kq, tom: x.tom, file: x.file, pdf: await base64(x.blob) }) });
      r = await q.json();
    }catch(e){ return { cho: navigator.onLine === false ? 'Máy đang mất mạng.' : 'Chưa nhận được trả lời, app sẽ tự thử lại. Nếu vẫn vậy sau vài lần, gửi file PDF qua Zalo.' }; } finally { clearTimeout(hen); }
    if(r && r.ok === true) return { ok: 1 };
    const ma = String((r && r.ma) || ''); if(LOI_GUI[ma]) return { dung: LOI_GUI[ma] };
    return { cho: CHO_GUI[ma] || 'Máy nhận đang bận, app sẽ tự thử lại.', moiToken: ma === 'dang-nhap' };
  }
  async function guiHang(ep){
    clearTimeout(henGui); const u = (toi() || {}).uid; if(dangGui || !guiUrl() || !u) return;
    let con = 0;
    try{
      const ls = ((await tx('cho', 'readonly', (st) => st.getAll())) || []).filter((x) => x.uid === u && !x.dung).sort((a, b) => a.luc - b.luc);
      for(const x of ls){
        if(!ep && x.sau > Date.now()){ con++; continue; }
        if((toi() || {}).uid !== u) break;
        dangGui = x.id; capGui(x.id);
        const r = await guiMot(x); dangGui = '';
        const nay = await tx('cho', 'readonly', (st) => st.get(x.id));
        if(r.ok) await ghiDau(x.id, (p) => { p.gui = { sua: x.sua, luc: Date.now() }; p.xuat = Math.max(p.xuat || 0, x.sua); });
        if(!nay){ delete hang[x.id]; }                                  // phiếu bị xoá trong lúc gửi
        else if(nay.sua !== x.sua || nay.luc !== x.luc){ hang[x.id] = nay; con++; }   // đã xác nhận bản mới hơn trong lúc gửi: để lượt sau gửi bản mới
        else if(r.ok){ await tx('cho', 'readwrite', (st) => { st.delete(x.id); }); delete hang[x.id]; toast(`Đã gửi phiếu "${x.ten}" cho quản lý.`); }
        else{
          Object.assign(nay, { lan: nay.lan + 1, loi: r.dung || r.cho, dung: r.dung ? 1 : 0, moiToken: r.moiToken ? 1 : 0, sau: navigator.onLine === false ? 0 : Date.now() + Math.min(30, Math.pow(2, nay.lan)) * 60000 });   // lỗi khi có mạng thì giãn dần, tối đa 30 phút
          await tx('cho', 'readwrite', (st) => { st.put(nay); }); hang[x.id] = nay; if(!nay.dung) con++;
        }
        capGui(x.id);
      }
    }catch(e){ dangGui = ''; con++; }
    if(con) henGui = setTimeout(() => guiHang(), 60000);
  }
  window.addEventListener('online', () => guiHang(true));

  /* ---------- Gắn vào tab Công cụ ---------- */
  function gan(){
    const toc = document.getElementById('toc-list'); if(!toc) return;
    let m = document.getElementById('pl-muc');
    if(!m){
      css(); m = document.createElement('div'); m.id = 'pl-muc'; m.className = 'toc-item';
      m.innerHTML = '<div class="toc-head" role="button" tabindex="0"><span class="toc-num">1</span><span class="toc-titles"><div class="toc-title">Phiếu lắp đặt</div><div class="toc-sub">Ảnh, serial, số đo, nghiệm thu · ghi được khi mất mạng · xuất PDF</div></span><span class="toc-chev">›</span></div>';
      const h = m.firstChild; h.onclick = () => mo(); h.onkeydown = (e) => { if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); mo(); } };
      toc.before(m);
    }
    m.style.display = duocDung() ? '' : 'none';
  }
  if(typeof window.enterApp === 'function'){ const goc = window.enterApp; window.enterApp = function(){ const r = goc.apply(this, arguments); try{ gan(); if(guiUrl()) setTimeout(() => guiHang(true), 3000); }catch(e){} return r; }; }

  window.PhieuLapDat = { mo, lui, dangMo, tuChecklist: async () => { await mo(); if(dangMo()) await taoMoi(true); }, _thu: { dungPdf, soat, phieuMoi, xetVoc, xetCachDien, ghiNgay, cur: () => cur, anh: () => anh, kq: () => kq, guiHang, hang: () => hang } };
})();
