/* ==========================================================================
   Báo giá nhanh (tab Công cụ → 🧾 Báo giá nhanh) và bảng giá gói (Quản trị → 💰 Bảng giá)
   - Nhập tiền điện → gợi ý gói, tiết kiệm, hoàn vốn → xuất ảnh PNG / PDF A4 có logo để gửi khách.
   - Hoàn vốn của gói in theo tờ gói HMT (trường pay), không phải số app tự tính. Chỉ hệ tự nhập mới dùng số app tính.
   - Cách tính dùng chung với thẻ "Ước tính tiết kiệm và hoàn vốn" trong app.js
     (kwhFromBill, paybackOf, suggestPack, HMT_PACKS). Không viết lại ở đây.
   - Thông tin khách CHỈ nằm trong bộ nhớ lúc lập báo giá: không gửi lên máy chủ, không lưu trên máy.
   - Bảng giá sửa trong app lưu ở Firestore question_edits/cfg-bao-gia: luật hiện có cho mọi thành viên đọc,
     chỉ quản trị ghi, nên không phải dán luật mới. mã BG_CFG_ID ở app.js,
     auth.js tách tài liệu này ra khỏi danh sách câu hỏi đã sửa.
   - Không in lên báo giá điều gì công ty chưa cho: ô nào để trống thì dòng đó không hiện.
   ========================================================================== */
(function(){
  const CACHE_KEY = 'hmt-bao-gia-cfg';
  const BILL = [0.1, 50], PRICE = [10, 5000];          // triệu đồng
  const DEF = {
    packs: HMT_PACKS.map((g) => ({ id: g[0], price: g[1], bat: g[3], n: g[4], w: g[5], from: g[6], to: g[7], inv: g[8], pay: g[9] })),
    includes: 'tủ ATS, giá đỡ, phụ kiện, vận chuyển và lắp đặt', panel: 'JA Solar', batt: 'Powerix LiFePO4',
    warranty: '', phone: '', addr: '', vat: 'chua', staffCustom: false, updatedAt: 0, by: '',
  };
  const VAT_TXT = { '': '', gom: 'Đã gồm VAT', chua: 'Chưa gồm VAT' };
  let cfg = clone(DEF), cfgState = 'goc';               // goc: bảng trong app · luu: bản đã lưu trên máy · may-chu: mới từ máy chủ · loi
  let st = blank(), out = null, seq = 0;

  function clone(o){ return JSON.parse(JSON.stringify(o)); }
  function blank(){ return { name: '', phone: '', addr: '', bill: '', pack: 'auto', cKwp: '', cBat: '', cPrice: '', cInc: '', cDay: '', valid: '', note: '', yld: '1350', vat: '', use: '90' }; }
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const isAdmin = () => typeof session !== 'undefined' && !!session && session.role === 'admin';
  // App mở cho mọi tài khoản Google, nên chỉ người có email trong Quản trị → Tài khoản mới lập được báo giá mang tên công ty
  const allowed = () => isAdmin() || (typeof session !== 'undefined' && !!session && session.listed === true);
  const canCustom = () => isAdmin() || cfg.staffCustom;
  const toast = (t) => { if(typeof showToast === 'function') showToast(t); };
  const clean = (s, max) => Array.from(String(s == null ? '' : s).normalize('NFC')
    .replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u2069\ufeff]/g, ' ').replace(/\s+/g, ' ').trim()).slice(0, max).join('');
  const dong = (x) => Math.round(x).toLocaleString('vi-VN') + ' đ';
  const dmy = (d) => { const p = (n) => String(n).padStart(2, '0'); return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()}`; };
  const isoDay = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const kwpOf = (g) => g.n * g.w / 1000;

  /* ---------- Đọc số gõ kiểu Việt Nam ----------
     "4,375" và "4.375" đều là số lẻ, "1.350" có thể là 1350. Thử cả hai cách hiểu, chỉ nhận khi đúng một cách nằm trong khoảng hợp lý. */
  function readings(s){
    s = String(s == null ? '' : s).trim().replace(/[\s\u00a0]/g, '');
    if(!/^\d+(?:[.,]\d+)*$/.test(s)) return [];
    const r = [];
    if(/^\d+$/.test(s)) r.push(+s);
    if(/^\d+[.,]\d+$/.test(s)) r.push(+s.replace(',', '.'));
    if(/^\d{1,3}(?:\.\d{3})+(?:,\d+)?$/.test(s)) r.push(+s.replace(/\./g, '').replace(',', '.'));
    if(/^\d{1,3}(?:,\d{3})+(?:\.\d+)?$/.test(s)) r.push(+s.replace(/,/g, ''));
    return r;
  }
  function only(list, lo, hi){
    const ok = list.filter((x) => isFinite(x) && x >= lo && x <= hi);
    return ok.length && ok.every((x) => Math.abs(x - ok[0]) < 1e-9 * Math.max(1, ok[0])) ? ok[0] : NaN;
  }
  const vnNumber = (s, lo, hi) => only(readings(s), lo, hi);
  // Tiền → triệu đồng. Nhận: 3,5 · 3500000 · 3.500.000 đ · 3tr5 · 1tr250 · 3,5 triệu · 850k · 850 nghìn
  function vnMoney(s, lo, hi){
    s = String(s == null ? '' : s).normalize('NFC').toLowerCase().replace(/[\s\u00a0]/g, '').replace(/(vnđ|vnd|đồng|đ|d)$/, '');
    let m = /^(\d+)(?:triệu|trieu|tr)(\d{1,3})$/.exec(s);
    if(m) return only([+(m[1] + '.' + m[2])], lo, hi);
    if((m = /^(.+?)(?:triệu|trieu|tr)$/.exec(s))) return only(readings(m[1]), lo, hi);
    if((m = /^(.+?)(?:nghìn|nghin|ngàn|ngan|k)$/.exec(s))) return only(readings(m[1]).map((x) => x / 1000), lo, hi);
    const r = readings(s);
    return only(r.concat(r.map((x) => x / 1000), r.map((x) => x / 1e6)), lo, hi);
  }

  /* ---------- Bảng giá ---------- */
  function sanitizeCfg(raw){
    if(!raw || typeof raw !== 'object' || !Array.isArray(raw.packs)) return null;
    const seen = new Set(), packs = [];
    for(const g of raw.packs.slice(0, 20)){
      if(!g || typeof g !== 'object') return null;
      const id = clean(g.id, 12), v = [g.price, g.bat, g.n, g.w, g.from, g.to, g.pay || 0].map(Number);
      const [price, bat, n, w, from, to, pay] = v;
      if(!id || seen.has(id.toLowerCase()) || v.some((x) => !isFinite(x)) || price < PRICE[0] || price > PRICE[1] || bat < 0 || bat > 500 || n < 1 || n > 500 || n % 1 || w < 100 || w > 1000 || from < 0 || to > BILL[1] || from >= to || pay < 0 || pay > 30) return null;
      seen.add(id.toLowerCase()); packs.push({ id, price, bat, n, w, from, to, inv: clean(g.inv, 80), pay });
    }
    if(!packs.length) return null;
    packs.sort((a, b) => a.from - b.from);
    if(packs.some((g, i) => i && g.from < packs[i - 1].to)) return null;      // mức tiền điện chồng nhau
    return {
      packs, includes: clean(raw.includes, 200), panel: clean(raw.panel, 60), batt: clean(raw.batt, 60), warranty: clean(raw.warranty, 160), phone: clean(raw.phone, 60), addr: clean(raw.addr, 140),
      vat: raw.vat === 'gom' || raw.vat === 'chua' ? raw.vat : '', staffCustom: raw.staffCustom === true,
      updatedAt: +raw.updatedAt > 0 ? +raw.updatedAt : 0, by: clean(raw.by, 60),
    };
  }
  function useCfg(c, state){
    cfg = c; cfgState = state;
    setHmtPacks(c.packs.map((g) => [g.id, g.price, kwpOf(g), g.bat, g.n, g.w, g.from, g.to, g.inv, g.pay]));
    if(st.pack !== 'auto' && st.pack !== 'custom' && !c.packs.some((g) => g.id === st.pack)) st.pack = 'auto';
    if(st.pack === 'custom' && !canCustom()) st.pack = 'auto';
    renderForm(); if($('view-prices') && $('view-prices').classList.contains('active') && !adDirty) renderAdmin();
  }
  // raw: dữ liệu tài liệu cfg-bao-gia, null nếu chưa có. fromCache: Firestore chưa hỏi được máy chủ.
  function onServerConfig(raw, fromCache){
    if(raw == null){
      if(fromCache) return;                             // mất mạng: danh sách rỗng không có nghĩa là chưa có bảng giá
      try{ localStorage.removeItem(CACHE_KEY); }catch(e){}
      useCfg(clone(DEF), 'goc'); return;
    }
    const c = sanitizeCfg(raw);
    if(!c){ cfgState = 'loi'; renderForm(); return; }
    try{ localStorage.setItem(CACHE_KEY, JSON.stringify(c)); }catch(e){}
    useCfg(c, fromCache ? 'luu' : 'may-chu');
  }
  function loadCached(){
    let c = null; try{ c = sanitizeCfg(JSON.parse(localStorage.getItem(CACHE_KEY) || 'null')); }catch(e){}
    if(c) useCfg(c, 'luu'); else useCfg(clone(DEF), 'goc');
  }
  function cfgLine(){
    if(cfgState === 'loi') return '⚠ Bảng giá trên máy chủ bị lỗi, đang dùng bảng trước đó. Báo quản trị viên kiểm tra trước khi gửi khách.';
    if(!cfg.updatedAt) return 'Bảng giá đang dùng: các gói tấm 565 W ngày 30/12/2026, chưa có gói 04.';
    const d = `Bảng giá cập nhật ngày ${dmy(new Date(cfg.updatedAt))}.`;
    return cfgState === 'luu' ? d + ' Đang mất mạng hoặc chưa đồng bộ, giá có thể đã đổi.' : d;
  }

  /* ---------- Tính ---------- */
  // Trả về { err: {ô: lời nhắc} } hoặc dữ liệu đủ để in báo giá
  function compute(s){
    const err = {}, bill = vnMoney(s.bill, BILL[0], BILL[1]);
    if(!String(s.bill).trim()) err.bill = 'Nhập tiền điện mỗi tháng.';
    else if(isNaN(bill)) err.bill = 'Nhập từ 100 nghìn đến 50 triệu, ví dụ 3,5 hoặc 3.500.000.';
    const custom = s.pack === 'custom', a = custom ? s : blank();      // gói không dùng các giả định, ô đó đang ẩn
    const yld = vnNumber(a.yld, 800, 1800), vat = String(a.vat).trim() === '' ? elecVatPct() : vnNumber(a.vat, 0, 15), use = vnNumber(a.use, 10, 100);
    if(isNaN(yld)) err.yld = 'Từ 800 đến 1.800.';
    if(isNaN(vat)) err.vat = 'Từ 0 đến 15.';
    if(isNaN(use)) err.use = 'Từ 10 đến 100.';
    let sys, share = use, loss = 0.08;
    if(custom){
      const kwp = vnNumber(s.cKwp, 0.5, 200), bat = String(s.cBat).trim() === '' ? 0 : vnNumber(s.cBat, 0, 500), price = vnMoney(s.cPrice, PRICE[0], PRICE[1]);
      if(!canCustom()) err.pack = 'Chỉ quản trị viên tự nhập giá.';
      if(isNaN(kwp)) err.cKwp = 'Nhập công suất, từ 0,5 đến 200 kWp.';
      if(isNaN(bat)) err.cBat = 'Từ 0 đến 500 kWh.';
      if(isNaN(price)) err.cPrice = 'Nhập giá, ví dụ 87 hoặc 87.000.000.';
      if(bat === 0){                                     // không pin: chỉ tiết kiệm phần dùng ban ngày, không mất ~8% sạc xả
        loss = 0; share = vnNumber(s.cDay, 5, 100);
        if(isNaN(share)) err.cDay = 'Hệ không có pin: nhập phần điện khách dùng ban ngày, từ 5 đến 100%.';
      }
      sys = { kwp, bat, price, title: bat > 0 ? 'Hệ hòa lưới có lưu trữ' : 'Hệ hòa lưới, không lưu trữ', includes: clean(s.cInc, 200), custom: true };
    }
    if(Object.keys(err).length) return { err };
    const cons = kwhFromBill(bill * 1e6, vat / 100);
    let auto = false, note = '';
    if(!custom){
      const sg = suggestPack(bill); auto = s.pack === 'auto';
      if(auto && !sg.pack) return { err: { pack: sg.note } };
      const g = cfg.packs.find((x) => x.id === (auto ? sg.pack[0] : s.pack));
      if(auto) note = sg.note; else if(g && (bill < g.from || bill > g.to)) note = `Gói ${g.id} dành cho tiền điện ${fmtN(g.from, 2)} đến ${fmtN(g.to, 2)} triệu.` + (sg.pack ? ` Mức này nên dùng gói ${sg.pack[0]}.` : ' ' + sg.note);
      if(!g) return { err: { pack: 'Chọn lại gói.' } };
      sys = { kwp: kwpOf(g), bat: g.bat, price: g.price, n: g.n, w: g.w, id: g.id, inv: g.inv, panel: cfg.panel, batt: cfg.batt, title: `Gói ${g.id}${g.bat > 0 ? ' · Hòa lưới có lưu trữ' : ''}`, includes: cfg.includes, custom: false };
    }
    if(!custom){                                         // gói: chỉ in số hoàn vốn của tờ gói, và chỉ khi tiền điện nằm trong mức của gói đó
      const g = cfg.packs.find((x) => x.id === sys.id), inRange = bill >= g.from && bill <= g.to;
      if(!inRange && g.pay) note += ' Báo giá không in số hoàn vốn, vì số trên tờ gói chỉ đúng cho mức tiền điện của gói.';
      return { bill: bill * 1e6, cons, sys, auto, note: note.trim(), pay: inRange ? g.pay : 0, from: g.from, to: g.to };
    }
    const r = paybackOf(bill * 1e6, sys.kwp, sys.price * 1e6, yld, vat / 100, share / 100, loss);
    const save = Math.min(bill * 1e6, Math.round(r.save / 1e4) * 1e4);     // số ước tính: làm tròn 10.000 đ
    return { bill: bill * 1e6, cons, prod: r.prod, used: r.used, save, after: bill * 1e6 - save, years: r.years, sys, auto, note, own: true, yld, vat, share, loss };
  }

  /* ---------- Vẽ báo giá ---------- */
  const W = 1240, H = 1754, M = 84, INK = '#1D2B3A', SUB = '#5A6875', NAVY = '#163B6D', GREEN = '#147A52', RULE = '#D5DCE4';
  const FONT = '"Be Vietnam Pro", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
  function wrap(cx, text, max){
    const lines = []; let cur = '';
    const push = () => { if(cur) lines.push(cur); cur = ''; };
    for(let word of String(text).split(' ')){
      if(cx.measureText(cur ? cur + ' ' + word : word).width <= max){ cur = cur ? cur + ' ' + word : word; continue; }
      push();
      while(cx.measureText(word).width > max){           // chuỗi dài không có dấu cách: cắt theo ký tự
        const ch = Array.from(word); let k = ch.length;
        while(k > 1 && cx.measureText(ch.slice(0, k).join('')).width > max) k--;
        lines.push(ch.slice(0, k).join('')); word = ch.slice(k).join('');
      }
      cur = word;
    }
    push(); return lines.length ? lines : [''];
  }
  function quoteRows(q){
    const s = q.r.sys, rows = [['Hệ đề xuất', s.title], ['Tấm pin', `${fmtN(s.kwp, 3)} kWp${s.n ? ` (${s.n} tấm ${s.panel ? s.panel + ' ' : ''}${fmtN(s.w, 1)} W)` : ''}`]];
    if(s.inv) rows.push(['Biến tần hybrid', s.inv]);
    if(s.bat > 0) rows.push(['Pin lưu trữ', `${fmtN(s.bat, 1)} kWh${s.batt ? ', ' + s.batt : ''}`]);
    if(s.includes) rows.push(['Đã gồm', s.includes[0].toUpperCase() + s.includes.slice(1)]);
    if(q.cfg.warranty) rows.push(['Bảo hành', q.cfg.warranty]);
    return rows;
  }
  function basisText(r, priceVat){
    const pin = r.sys.bat > 0;
    return `Cách ước tính: giá điện sinh hoạt 5 bậc từ 01/11/2026, VAT tiền điện ${fmtN(r.vat, 1)}%; sản lượng ${fmtN(r.yld, 0)} kWh/kWp/năm${pin ? ', trừ khoảng 8% hao hụt sạc xả pin' : ''}; điện mặt trời thay tối đa ${fmtN(r.share, 0)}% lượng điện đang dùng${pin ? '' : ' (phần dùng ban ngày)'}. Chưa tính tiền bán điện dư, ${pin ? 'chi phí thay pin lưu trữ sau khoảng 10 năm, ' : ''}bóng che và mùa mưa kéo dài.${priceVat === 'chua' ? ' Hoàn vốn tính trên giá chưa gồm VAT.' : ''}`;
  }
  // Vẽ một lần, trả về chiều cao phần nội dung (gọi lần đầu để đo, lần sau để vẽ thật)
  function draw(cx, q, height, logo){
    const r = q.r, R = W - M; let y = 72;
    const f = (w, px) => { cx.font = `${w} ${px}px ${FONT}`; };
    const text = (s, x, yy, col, align) => { cx.fillStyle = col; cx.textAlign = align || 'left'; cx.fillText(s, x, yy); };
    const para = (s, x, max, lh, col) => { wrap(cx, s, max).forEach((l) => { text(l, x, y, col); y += lh; }); };
    const head = (s) => { f(700, 27); text(s, M, y, NAVY); y += 18; cx.fillStyle = NAVY; cx.fillRect(M, y, R - M, 3); y += 46; };
    const row = (k, v) => {
      f(400, 27); text(k, M, y, SUB); f(600, 28);
      const ls = wrap(cx, v, R - M - 320); ls.forEach((l, i) => text(l, M + 320, y + i * 38, INK));
      y += ls.length * 38 + 14;
    };
    cx.textBaseline = 'alphabetic'; cx.fillStyle = '#fff'; cx.fillRect(0, 0, W, height);
    // Đầu trang
    let tx = M;
    if(logo){ const h = 168, w = h * logo.naturalWidth / logo.naturalHeight; cx.drawImage(logo, M, y - 22, w, h); tx = M + w + 36; }
    const top = y; y = top + (q.cfg.addr || q.cfg.phone ? 42 : 74); f(800, 36); text('CÔNG TY TNHH HIỆP MINH THỊNH', tx, y, NAVY); y += 42; f(400, 25);
    if(q.cfg.addr) para(q.cfg.addr, tx, R - tx, 34, SUB);
    if(q.cfg.phone) para('Điện thoại: ' + q.cfg.phone, tx, R - tx, 34, SUB);
    y = Math.max(y, top + 168) + 62;
    f(800, 50); text('BÁO GIÁ ĐIỆN MẶT TRỜI', M, y, INK);
    f(500, 26); text('Ngày ' + dmy(q.date), R, y - (q.valid ? 34 : 0), SUB, 'right'); if(q.valid) text('Hiệu lực đến ' + dmy(q.valid), R, y, SUB, 'right');
    y += 66;
    // Khách hàng
    row('Khách hàng', q.name || 'Quý khách');
    if(q.phone) row('Điện thoại', q.phone);
    if(q.addr) row('Nơi lắp đặt', q.addr);
    row('Tiền điện hiện nay', `${dong(r.bill)} mỗi tháng`);
    y += 26; head('HỆ THỐNG'); quoteRows(q).forEach((x) => row(x[0], x[1]));
    // Giá
    y += 4; const vt = VAT_TXT[q.cfg.vat]; cx.fillStyle = NAVY; cx.fillRect(M, y, R - M, 132);
    f(600, 29); text(r.sys.custom ? 'Giá hệ thống' : 'Giá lắp đặt', M + 36, y + (vt ? 60 : 77), '#fff'); if(vt){ f(700, 29); text(vt, M + 36, y + 100, '#FFD98A'); }
    f(800, 58); text(dong(r.sys.price * 1e6), R - 36, y + 86, '#fff', 'right'); y += 132;
    if(r.own){                                           // hệ tự nhập: số app ước tính theo tiền điện của khách, kèm cách tính
      y += 66; head('ƯỚC TÍNH TIẾT KIỆM');
      const cw = (R - M) / 3, num = [['Tiết kiệm mỗi tháng', dong(r.save), GREEN], ['Tiền điện còn khoảng', dong(r.after), INK], ['Thời gian hoàn vốn', `khoảng ${fmtN(r.years, 1)} năm`, GREEN]];
      num.forEach(([k, v, c], i) => { f(400, 25); text(k, M + i * cw, y, SUB); f(800, 36); text(v, M + i * cw, y + 50, c); });
      y += 102; f(400, 26); para(`Hệ tạo ra khoảng ${fmtN(r.prod, 0)} kWh mỗi tháng${r.prod - r.used < 1 ? '' : `, trong đó dùng được khoảng ${fmtN(r.used, 0)} kWh`}.`, M, R - M, 36, INK); y += 10;
      f(400, 23); para(basisText(r, q.cfg.vat), M, R - M, 34, SUB); y += 12;
    } else if(r.pay){                                    // gói: số hoàn vốn của tờ gói
      y += 16; cx.fillStyle = '#E8F4EE'; cx.fillRect(M, y, R - M, 118);
      f(600, 29); text('Hoàn vốn ước tính', M + 36, y + 52, INK); f(400, 24); text(`Cho nhà trả tiền điện ${fmtN(r.from, 2)} đến ${fmtN(r.to, 2)} triệu mỗi tháng`, M + 36, y + 90, SUB);
      f(800, 48); text(`${r.pay.toLocaleString('vi-VN', { minimumFractionDigits: 1 })} năm`, R - 36, y + 76, GREEN, 'right'); y += 118 + 54;
    } else y += 54;
    // Lưu ý
    f(600, 25); para((r.own ? 'Tiết kiệm và hoàn vốn là số ước tính, không phải cam kết. ' : r.pay ? 'Hoàn vốn là số ước tính, không phải cam kết. ' : '') + 'Giá chốt sau khi khảo sát mái và đường dây tại nhà.', M, R - M, 36, INK);
    if(q.note){ y += 12; f(400, 26); para('Ghi chú: ' + q.note, M, R - M, 37, INK); }
    // Người lập, ghim ở cuối trang
    f(500, 26); const by = [q.by, q.byPhone].filter(Boolean).join(' · '), bl = by ? wrap(cx, 'Người lập: ' + by, R - M) : [];
    const foot = 46 + 36 * Math.max(0, bl.length - 1) + 56, need = y + 24 + (by ? foot : 40);
    if(by){ y = Math.max(y + 24, height - foot); cx.fillStyle = RULE; cx.fillRect(M, y, R - M, 2); y += 46; bl.forEach((l, i) => text(l, M, y + i * 36, INK)); }
    return need;
  }
  function loadImg(src){ return new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; }); }
  const late = (p, ms) => Promise.race([p, new Promise((r) => setTimeout(r, ms))]);
  const toBlob = (cv, type, q) => new Promise((ok, no) => cv.toBlob((b) => (b ? ok(b) : no(new Error('toBlob'))), type, q));
  async function renderQuote(q){
    // chờ phông và logo tối đa vài giây; mạng yếu thì dùng phông của máy, logo nhỏ đã lưu sẵn
    if(document.fonts && document.fonts.load) await late(Promise.all([400, 500, 600, 700, 800].map((w) => document.fonts.load(`${w} 30px "Be Vietnam Pro"`, 'Báo giá ặễộự'))).catch(() => {}), 3000);
    const logo = await late(loadImg('logo.png').catch(() => loadImg('logo.webp')).catch(() => null), 4000) || await late(loadImg('logo.webp').catch(() => null), 1000) || null;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = 8;
    const h = Math.max(H, Math.ceil(draw(cv.getContext('2d'), q, 8, logo))); cv.height = h;
    draw(cv.getContext('2d'), q, h, logo);
    const png = await toBlob(cv, 'image/png'), jpg = await toBlob(cv, 'image/jpeg', 0.93);
    return { png, pdf: pdfFromJpeg(new Uint8Array(await jpg.arrayBuffer()), W, h), h };
  }
  // PDF một trang A4 chứa ảnh báo giá (không cần thư viện ngoài)
  function pdfFromJpeg(jpg, w, h){
    const PW = 595.28, PH = 841.89, k = Math.min(PW / w, PH / h), iw = (w * k).toFixed(2), ih = (h * k).toFixed(2), x = ((PW - w * k) / 2).toFixed(2), yy = (PH - h * k).toFixed(2);
    const enc = new TextEncoder(), parts = [], off = []; let n = 0;
    const add = (d) => { const b = typeof d === 'string' ? enc.encode(d) : d; parts.push(b); n += b.length; };
    const obj = (i, d) => { off[i] = n; add(`${i} 0 obj\n${d}`); };
    const c = `q ${iw} 0 0 ${ih} ${x} ${yy} cm /I Do Q`;
    add('%PDF-1.4\n'); add(new Uint8Array([37, 226, 227, 207, 211, 10]));
    obj(1, '<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
    obj(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');
    obj(3, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /XObject << /I 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`);
    obj(4, `<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`); add(jpg); add('\nendstream\nendobj\n');
    obj(5, `<< /Length ${c.length} >>\nstream\n${c}\nendstream\nendobj\n`);
    const xr = n; add('xref\n0 6\n0000000000 65535 f \n' + [1, 2, 3, 4, 5].map((i) => String(off[i]).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xr}\n%%EOF\n`);
    return new Blob(parts, { type: 'application/pdf' });
  }

  /* ---------- Chia sẻ / tải về ---------- */
  const slug = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40).replace(/-$/, '');
  function nativeKit(){                                  // app Android: chỉ chia sẻ được file khi bản APK có đủ 2 plugin này
    const cap = window.Capacitor;
    try{
      if(!cap || !cap.isNativePlatform || !cap.isNativePlatform()) return null;
      const has = (p) => (typeof cap.isPluginAvailable !== 'function' || cap.isPluginAvailable(p)) && cap.Plugins && cap.Plugins[p];
      return { share: has('Share') || null, fs: has('Filesystem') || null };
    }catch(e){ return null; }
  }
  function shareMode(files){
    const nk = nativeKit();
    if(nk) return nk.share && nk.fs ? 'native' : 'none';
    try{ if(/Android|iPhone|iPad|Macintosh.*Mobile/i.test(navigator.userAgent) && navigator.canShare && navigator.canShare({ files })) return 'web'; }catch(e){}
    return 'download';
  }
  const b64 = (blob) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = no; r.readAsDataURL(blob); });
  function download(file){
    const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000);
    toast('Đã tải ' + file.name);
  }
  async function share(kind){
    if(!out) return; const file = out[kind];
    if(out.mode === 'web'){
      try{ await navigator.share({ files: [file] }); }
      catch(e){ if(!e || e.name !== 'AbortError') download(file); }
    } else if(out.mode === 'native'){
      try{
        const k = nativeKit(), w = await k.fs.writeFile({ path: file.name, data: await b64(file), directory: 'CACHE' });
        await k.share.share({ title: file.name, files: [w.uri] });
      }catch(e){ if(!/cancel/i.test((e && e.message) || '')) toast('Chưa chia sẻ được. Bạn chụp màn hình báo giá để gửi nhé.'); }
    } else download(file);
  }

  /* ---------- Màn lập báo giá ---------- */
  const phoneKey = () => 'hmt-bao-gia-sdt-' + ((session && session.uid) || '');
  let byName = '', byPhone = '';
  const inp = (k, label, o = {}) => `<label class="calc-f${o.wide ? ' bg-wide' : ''}"><span>${label}</span><input data-k="${k}" type="${o.type || 'text'}" ${o.mode ? `inputmode="${o.mode}"` : ''} ${o.min ? `min="${o.min}"` : ''} maxlength="${o.max || 20}" placeholder="${esc(o.ph || '')}" value="${esc(st[k])}" autocomplete="off"><em class="bg-err" data-e="${k}"></em></label>`;
  function renderForm(){
    const box = $('bg-body'), sec = $('bg-section'); if(!box || !sec || !allowed() || !sec.classList.contains('open')) return;
    const act = document.activeElement && box.contains(document.activeElement) ? document.activeElement : null;
    if(act && /INPUT|TEXTAREA/.test(act.tagName)){ fillPacks(); live(); return; }      // đang gõ: chỉ cập nhật danh sách gói, không vẽ lại ô
    const open = [...box.querySelectorAll('details')].map((d) => d.open);
    box.innerHTML = `
      <p class="form-hint" id="bg-cfg"></p>
      <div class="calc-grid bg-form">
        ${inp('name', 'Tên khách', { wide: 1, max: 60, ph: 'Anh Minh' })}
        ${inp('phone', 'Điện thoại khách', { type: 'tel', max: 20, ph: 'Tuỳ chọn' })}
        ${inp('addr', 'Nơi lắp đặt', { max: 120, ph: 'Tuỳ chọn' })}
        ${inp('bill', 'Tiền điện mỗi tháng *', { wide: 1, mode: 'decimal', max: 24, ph: 'Ví dụ 3,5 hoặc 3.500.000' })}
        <label class="calc-f bg-wide"><span>Gói</span><select data-k="pack" id="bg-pack"></select><em class="bg-err" data-e="pack"></em></label>
        <div id="bg-custom" class="bg-wide calc-grid">
          ${inp('cKwp', 'Công suất (kWp) *', { mode: 'decimal' })}${inp('cPrice', 'Giá bán (triệu đ) *', { mode: 'decimal', max: 24, ph: 'Ví dụ 87' })}
          ${inp('cBat', 'Pin lưu trữ (kWh)', { mode: 'decimal', ph: 'Để trống nếu không có' })}${inp('cDay', 'Phần điện dùng ban ngày (%)', { mode: 'decimal', ph: 'Cần khi không có pin' })}
          ${inp('cInc', 'Giá đã gồm những gì', { wide: 1, max: 200, ph: 'Ví dụ: tấm pin, biến tần, công lắp đặt' })}
        </div>
      </div>
      <div id="bg-live" class="calc-out" aria-live="polite"></div>
      <details class="bg-more"><summary>Hiệu lực, ghi chú, người lập</summary><div class="calc-grid">
        ${inp('valid', 'Hiệu lực đến ngày', { type: 'date', min: isoDay(new Date()) })}
        <label class="calc-f"><span>Người lập</span><input id="bg-by" type="text" maxlength="60" value="${esc(byName)}" autocomplete="off"></label>
        <label class="calc-f"><span>Điện thoại người lập</span><input id="bg-by-phone" type="tel" maxlength="20" value="${esc(byPhone)}" placeholder="Nhớ cho lần sau" autocomplete="off"></label>
        <label class="calc-f bg-wide"><span>Ghi chú trên báo giá</span><textarea data-k="note" rows="2" maxlength="240" placeholder="Không bắt buộc">${esc(st.note)}</textarea></label>
      </div></details>
      <details class="bg-more" id="bg-assume"><summary>Giả định khi tính</summary><div class="calc-grid">
        ${inp('yld', 'Sản lượng (kWh/kWp/năm)', { mode: 'decimal' })}${inp('vat', 'VAT tiền điện (%)', { mode: 'decimal', ph: `Tự lấy ${elecVatPct()}%` })}
        ${inp('use', 'Phần điện được thay (%), hệ có pin', { mode: 'decimal' })}
      </div></details>
      <button type="button" class="primary bg-go" data-bg="make">🧾 Tạo báo giá</button>
      <button type="button" class="secondary bg-go" data-bg="clear">Xoá, làm khách khác</button>
      <p class="form-hint">Thông tin khách chỉ nằm trong ảnh và PDF bạn gửi, app không lưu lại.</p>`;
    box.querySelectorAll('details').forEach((d, i) => { d.open = !!open[i]; });
    fillPacks(); live();
  }
  function fillPacks(){
    const sel = $('bg-pack'); if(!sel) return;
    sel.innerHTML = '<option value="auto">Tự gợi ý theo tiền điện</option>' + cfg.packs.map((g) => `<option value="${esc(g.id)}">Gói ${esc(g.id)} · ${fmtN(kwpOf(g), 3)} kWp · ${fmtN(g.price, 3)} triệu</option>`).join('') + (canCustom() ? '<option value="custom">Tự nhập công suất và giá</option>' : '');
    sel.value = st.pack; $('bg-custom').style.display = $('bg-assume').style.display = st.pack === 'custom' ? '' : 'none'; $('bg-cfg').textContent = cfgLine();
  }
  function showErr(err){ document.querySelectorAll('#bg-body [data-e]').forEach((e) => { const t = (err && err[e.dataset.e]) || ''; e.textContent = t; const i = e.parentElement.querySelector('[data-k]'); if(i) i.setAttribute('aria-invalid', t ? 'true' : 'false'); }); }
  function live(){
    const el = $('bg-live'); if(!el) return;
    const r = compute(st);
    if(r.err){
      el.innerHTML = ''; const e = {};                    // lúc đang gõ chỉ nhắc ô đã có chữ
      Object.keys(r.err).forEach((k) => { if(String(st[k] || '').trim() && (k !== 'pack' || String(st.bill).trim())) e[k] = r.err[k]; });
      showErr(e); return;
    }
    showErr();
    const warn = !r.own ? '' : r.save <= 0 ? 'Hệ này không giảm được tiền điện, xem lại số đã nhập.' : r.years > 7 ? 'Hoàn vốn lâu. Hỏi thêm khách có cần điện dự phòng không, hoặc cân nhắc hệ hòa lưới.' : '';
    el.innerHTML = `<div class="calc-line">Tiền điện <b>${dong(r.bill)}</b> mỗi tháng, khoảng <b>${fmtN(r.cons, 0)} kWh</b></div>
      <div class="calc-line">${r.auto ? 'Gợi ý: ' : ''}<b>${esc(r.sys.title)}</b>, ${fmtN(r.sys.kwp, 3)} kWp${r.sys.bat ? `, pin ${fmtN(r.sys.bat, 1)} kWh` : ''}, giá <b>${dong(r.sys.price * 1e6)}</b>${cfg.vat ? ` (${VAT_TXT[cfg.vat].toLowerCase().replace('vat', 'VAT')})` : ''}</div>
      ${!r.own ? (r.pay ? `<div class="calc-res ok">Hoàn vốn ước tính <b>${fmtN(r.pay, 1)} năm</b>, theo tờ gói</div>` : '') : r.save > 0 ? `<div class="calc-res ${r.years <= 4 ? 'ok' : 'warn'}">Tiết kiệm khoảng <b>${dong(r.save)}</b> mỗi tháng, hoàn vốn khoảng <b>${fmtN(r.years, 1)} năm</b></div>` : ''}${r.note ? `<div class="calc-res warn">⚠ ${esc(r.note)}</div>` : ''}${warn ? `<div class="calc-line">⚠ ${warn}</div>` : ''}`;
  }
  async function make(btn){
    if(!allowed()) return;
    const r = compute(st);
    if(r.err){
      showErr(r.err); const k = Object.keys(r.err)[0], i = document.querySelector(`#bg-body [data-k="${k}"]`);
      if(i){ const d = i.closest('details'); if(d) d.open = true; i.focus(); i.scrollIntoView({ block: 'center' }); }
      return;
    }
    if(r.own && r.save <= 0){ toast('Hệ này không giảm được tiền điện, xem lại số đã nhập.'); return; }
    let valid = null;
    if(st.valid){ const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(st.valid); valid = m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; if(!valid || isoDay(valid) !== st.valid || st.valid < isoDay(new Date())){ toast('Ngày hiệu lực phải từ hôm nay trở đi.'); return; } }
    const q = { r, cfg: clone(cfg), date: new Date(), valid, name: clean(st.name, 60), phone: clean(st.phone, 20), addr: clean(st.addr, 120), note: clean(st.note, 240), by: clean(byName, 60), byPhone: clean(byPhone, 20) };
    const my = ++seq; btn.disabled = true; const old = btn.textContent; btn.textContent = 'Đang tạo…';
    try{
      const x = await renderQuote(q); if(my !== seq) return;
      const nm = ['Bao-gia-HMT', slug(q.name), isoDay(q.date).replace(/-/g, '')].filter(Boolean).join('-');
      show(new File([x.png], nm + '.png', { type: 'image/png' }), new File([x.pdf], nm + '.pdf', { type: 'application/pdf' }));
    }catch(e){ toast('Chưa tạo được báo giá. Tải lại app rồi thử lại.'); }
    finally{ btn.disabled = false; btn.textContent = old; }
  }
  function show(png, pdf){
    closeView(); const mode = shareMode([png]);
    out = { png, pdf, mode, url: URL.createObjectURL(png) };
    const v = document.createElement('div'); v.id = 'bg-view'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-label', 'Báo giá');
    const verb = mode === 'download' ? '⬇ Tải' : '📤 Gửi';
    v.innerHTML = `<div class="bg-vbar"><b>Báo giá</b><button type="button" data-bg="close" aria-label="Đóng">✕</button></div>
      <div class="bg-vimg"><img alt="Báo giá điện mặt trời" src="${out.url}"></div>
      <div class="bg-vact">${mode === 'none'
        ? '<p>App Android bản này chưa gửi file được. Chạm vào báo giá để ẩn các nút rồi chụp màn hình, hoặc mở trang này bằng Chrome để gửi ảnh, PDF.</p>'
        : `<button type="button" class="primary" data-bg="png">${verb} ảnh</button><button type="button" class="secondary" data-bg="pdf">${verb} PDF</button>`}</div>`;
    document.body.appendChild(v); document.body.classList.add('bg-lock');
    v.querySelector('[data-bg="close"]').focus();
  }
  function closeView(){ const v = $('bg-view'); if(v) v.remove(); document.body.classList.remove('bg-lock'); if(out){ URL.revokeObjectURL(out.url); out = null; } }

  function openSection(){
    const s = $('bg-section'); if(!s) return;
    if(!s.classList.contains('open')){ s.classList.add('open'); renderForm(); }
    s.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }
  // Nút ở thẻ "Ước tính tiết kiệm và hoàn vốn": mang số đang tính sang
  function fromCalc(){
    const v = (id) => $(id).value;
    const dec = (x) => String(x).replace('.', ',');
    st.bill = dec(v('pb-bill')); st.yld = v('pb-yld'); st.vat = dec(v('pb-vat')); st.use = dec(v('pb-use'));
    st.pack = v('pb-pack') === 'custom' && !canCustom() ? 'auto' : v('pb-pack');
    if(st.pack === 'custom'){ st.cKwp = dec(v('pb-kwp')); st.cPrice = dec(v('pb-price')); }
    renderForm(); openSection();
  }

  /* ---------- Quản trị: bảng giá ---------- */
  let ad = null, adDirty = false;
  const numIn = (g, i, k, label) => `<label class="calc-f"><span>${label}</span><input data-ap="${i}" data-f="${k}" type="text" inputmode="decimal" maxlength="16" value="${esc(g[k])}" autocomplete="off"></label>`;
  const show3 = (x) => String(x).replace('.', ',');
  function renderAdmin(fresh){
    const box = $('prices-box'); if(!box || !isAdmin()) return;
    if(!ad || fresh || !adDirty){ ad = clone(cfg); ad.packs.forEach((g) => { ['price', 'bat', 'n', 'w', 'from', 'to', 'pay'].forEach((k) => { g[k] = show3(g[k]); }); }); adDirty = false; }
    const t = (k, label, max, ph) => `<label class="calc-f bg-wide"><span>${label}</span><input data-ag="${k}" type="text" maxlength="${max}" placeholder="${esc(ph)}" value="${esc(ad[k])}" autocomplete="off"></label>`;
    box.innerHTML = `
      <p class="lb-note" id="ad-state"></p>
      <div id="ad-packs">${ad.packs.map((g, i) => `<div class="card bg-pack"><div class="bg-pack-h"><label>Gói <input data-ap="${i}" data-f="id" type="text" maxlength="12" value="${esc(g.id)}" aria-label="Tên gói" autocomplete="off"></label><span data-kwp="${i}"></span><button type="button" class="icon-btn danger" data-bg="ad-del" data-i="${i}" aria-label="Xoá gói">🗑</button></div>
        <div class="calc-grid">${numIn(g, i, 'from', 'Tiền điện từ (triệu đ)')}${numIn(g, i, 'to', 'Đến (triệu đ)')}${numIn(g, i, 'price', 'Giá (triệu đ)')}${numIn(g, i, 'pay', 'Hoàn vốn in ra (năm)')}${numIn(g, i, 'bat', 'Pin lưu trữ (kWh)')}${numIn(g, i, 'n', 'Số tấm pin')}${numIn(g, i, 'w', 'Công suất tấm (W)')}<label class="calc-f bg-wide"><span>Biến tần</span><input data-ap="${i}" data-f="inv" type="text" maxlength="80" placeholder="Để trống thì không in" value="${esc(g.inv)}" autocomplete="off"></label></div></div>`).join('')}</div>
      <button type="button" class="secondary bg-add" data-bg="ad-add">➕ Thêm gói</button>
      <div class="card"><div class="st-title" style="margin-top:0;">In trên báo giá</div><div class="calc-grid">
        <label class="calc-f bg-wide"><span>Giá gói đã gồm VAT chưa?</span><select data-ag="vat"><option value="">Chưa chọn, không ghi trên báo giá</option><option value="gom">Đã gồm VAT</option><option value="chua">Chưa gồm VAT</option></select></label>
        ${t('includes', 'Giá đã gồm những gì', 200, '')}${t('panel', 'Hãng tấm pin', 60, 'Để trống thì không in')}${t('batt', 'Hãng pin lưu trữ', 60, 'Để trống thì không in')}${t('warranty', 'Bảo hành', 160, 'Để trống thì không in')}
        ${t('phone', 'Điện thoại công ty', 60, 'Để trống thì không in')}${t('addr', 'Địa chỉ công ty', 140, 'Để trống thì không in')}
      </div>
      <label class="bg-check"><input type="checkbox" data-ag="staffCustom" ${ad.staffCustom ? 'checked' : ''}> Cho nhân viên tự nhập công suất và giá</label></div>
      <p class="form-hint bg-ad-err" id="ad-err" role="alert"></p>
      <button type="button" class="primary bg-go" data-bg="ad-save">Lưu bảng giá</button>
      <button type="button" class="secondary bg-add" data-bg="ad-reset">Lấy lại bảng gói ban đầu</button>
      <p class="lb-note">Lưu xong, mọi nhân viên dùng giá mới ngay. Các câu hỏi trắc nghiệm về bảng giá không tự đổi theo.</p>`;
    box.querySelector('[data-ag="vat"]').value = ad.vat;
    $('ad-state').textContent = adDirty ? 'Có thay đổi chưa lưu.' : cfgLine();
    adKwp();
  }
  function adKwp(){ document.querySelectorAll('#ad-packs [data-kwp]').forEach((e) => { const g = ad.packs[+e.dataset.kwp], n = vnNumber(g.n, 1, 500), w = vnNumber(g.w, 100, 1000); e.textContent = isNaN(n) || isNaN(w) ? '' : fmtN(n * w / 1000, 3) + ' kWp'; }); }
  function readAdmin(){
    const packs = [], ids = new Set();
    for(let i = 0; i < ad.packs.length; i++){
      const g = ad.packs[i], id = clean(g.id, 12), nm = id ? 'Gói ' + id : `Gói ở vị trí ${i + 1}`;
      const price = vnMoney(g.price, PRICE[0], PRICE[1]), bat = String(g.bat).trim() === '' ? 0 : vnNumber(g.bat, 0, 500), n = vnNumber(g.n, 1, 500), w = vnNumber(g.w, 100, 1000), from = vnMoney(g.from, 0.1, BILL[1]), to = vnMoney(g.to, 0.1, BILL[1]);
      if(!id) return { err: `${nm}: chưa có tên.` };
      if(/^(auto|custom)$/i.test(id)) return { err: `${nm}: tên này app dùng riêng, đặt tên khác.` };
      if(ids.has(id.toLowerCase())) return { err: `${nm}: trùng tên với gói khác.` };
      if(isNaN(price)) return { err: `${nm}: giá từ 10 đến 5.000 triệu.` };
      if(isNaN(bat)) return { err: `${nm}: pin lưu trữ từ 0 đến 500 kWh.` };
      if(isNaN(n) || n % 1) return { err: `${nm}: số tấm là số nguyên từ 1 đến 500.` };
      if(isNaN(w)) return { err: `${nm}: công suất tấm từ 100 đến 1.000 W.` };
      ids.add(id.toLowerCase()); if(isNaN(from) || isNaN(to) || from >= to) return { err: `${nm}: mức tiền điện phải từ thấp đến cao, ví dụ từ 2 đến 2,5 triệu.` };
      const pay = String(g.pay).trim() === '' ? 0 : vnNumber(g.pay, 0, 30); if(isNaN(pay)) return { err: `${nm}: hoàn vốn từ 0 đến 30 năm, để trống thì không in.` };
      packs.push({ id, price, bat, n, w, from, to, pay, inv: g.inv });
    }
    packs.sort((a, b) => a.from - b.from);
    for(let i = 1; i < packs.length; i++) if(packs[i].from < packs[i - 1].to) return { err: `Gói ${packs[i - 1].id} và gói ${packs[i].id} có mức tiền điện chồng nhau.` };
    if(!packs.length) return { err: 'Cần ít nhất một gói.' };
    const c = sanitizeCfg(Object.assign({}, ad, { packs, updatedAt: Date.now(), by: (session && session.name) || '' }));
    return c ? { c } : { err: 'Bảng giá chưa hợp lệ, xem lại các ô.' };
  }
  function changes(a, b){
    const L = [], tr = (x) => fmtN(x, 3) + ' triệu';
    b.packs.forEach((g) => { const o = a.packs.find((x) => x.id === g.id); if(!o) L.push(`Thêm gói ${g.id}: ${tr(g.price)}`); else { if(o.price !== g.price) L.push(`Gói ${g.id}: ${tr(o.price)} → ${tr(g.price)}`); if(o.n !== g.n || o.w !== g.w || o.bat !== g.bat) L.push(`Gói ${g.id}: ${fmtN(kwpOf(g), 3)} kWp, pin ${fmtN(g.bat, 1)} kWh`); if(o.pay !== g.pay) L.push(`Gói ${g.id}: hoàn vốn in ra ${g.pay ? fmtN(g.pay, 1) + ' năm' : 'để trống'}`); if(o.from !== g.from || o.to !== g.to) L.push(`Gói ${g.id}: tiền điện ${fmtN(g.from, 2)} đến ${fmtN(g.to, 2)} triệu`); } });
    a.packs.forEach((o) => { if(!b.packs.some((g) => g.id === o.id)) L.push(`Bỏ gói ${o.id}`); });
    return L;
  }
  async function saveAdmin(btn){
    const { c, err } = readAdmin(); $('ad-err').textContent = err || ''; if(err) return;
    if(typeof fbDb === 'undefined' || !fbDb || !isAdmin()){ $('ad-err').textContent = 'Chưa kết nối máy chủ, thử lại sau.'; return; }
    const L = changes(cfg, c);
    if(!(await showConfirm('Lưu bảng giá cho mọi nhân viên?' + (L.length ? '\n' + L.join('\n') : '')))) return;
    btn.disabled = true;
    try{
      await Promise.race([fbDb.collection('question_edits').doc(BG_CFG_ID).set(c), new Promise((_, no) => setTimeout(() => no(Object.assign(new Error('timeout'), { code: 'timeout' })), 15000))]);
      adDirty = false; onServerConfig(c, false); renderAdmin(true); toast('Đã lưu bảng giá.');
    }catch(e){
      const code = e && e.code; const m = code === 'permission-denied' ? 'Tài khoản này không có quyền lưu bảng giá.' : code === 'timeout' ? 'Mạng yếu, chưa chắc đã lưu. Giữ app mở, có mạng thì app tự gửi, rồi xem lại dòng ngày cập nhật ở trên.' : 'Chưa lưu được, kiểm tra mạng rồi thử lại.';
      if($('ad-err')) $('ad-err').textContent = m;
    }finally{ btn.disabled = false; }
  }

  /* ---------- Sự kiện ---------- */
  document.addEventListener('input', onEdit); document.addEventListener('change', onEdit);
  function onEdit(e){
    const t = e.target, d = t.dataset || {};
    if(d.k && t.closest('#bg-body')){ st[d.k] = t.value; if(d.k === 'pack') $('bg-custom').style.display = $('bg-assume').style.display = t.value === 'custom' ? '' : 'none'; live(); }
    else if(t.id === 'bg-by') byName = t.value;
    else if(t.id === 'bg-by-phone'){ byPhone = t.value; try{ const v = clean(t.value, 20); if(v) localStorage.setItem(phoneKey(), v); else localStorage.removeItem(phoneKey()); }catch(x){} }
    else if(ad && d.ap != null && d.f && t.closest('#prices-box')){ ad.packs[+d.ap][d.f] = t.value; adDirty = true; $('ad-state').textContent = 'Có thay đổi chưa lưu.'; adKwp(); }
    else if(ad && d.ag && t.closest('#prices-box')){ ad[d.ag] = t.type === 'checkbox' ? t.checked : t.value; adDirty = true; $('ad-state').textContent = 'Có thay đổi chưa lưu.'; }
  }
  document.addEventListener('click', async (e) => {
    if(e.target.closest('#bg-view .bg-vimg')){ $('bg-view').classList.toggle('bare'); return; }
    const b = e.target.closest('[data-bg]'); if(!b) return; const a = b.dataset.bg;
    if(a === 'make') make(b);
    else if(a === 'clear'){ st = blank(); seq++; document.activeElement && document.activeElement.blur(); renderForm(); openSection(); }
    else if(a === 'close') closeView();
    else if(a === 'png' || a === 'pdf') share(a);
    else if(a === 'calc') fromCalc();
    else if(a === 'ad-add'){ ad.packs.push({ id: '', price: '', bat: '', n: '', from: '', to: '', pay: '', inv: '', w: show3((cfg.packs[0] || {}).w || 565) }); adDirty = true; renderAdmin(); const x = document.querySelectorAll('#ad-packs [data-f="id"]'); x[x.length - 1].focus(); }
    else if(a === 'ad-del'){ ad.packs.splice(+b.dataset.i, 1); adDirty = true; renderAdmin(); }
    else if(a === 'ad-reset'){ if(!(await showConfirm('Đưa các gói ban đầu vào các ô? Chưa lưu cho đến khi bấm "Lưu bảng giá".'))) return; ad.packs = clone(DEF.packs).map((g) => { ['price', 'bat', 'n', 'w', 'from', 'to', 'pay'].forEach((k) => { g[k] = show3(g[k]); }); return g; }); adDirty = true; renderAdmin(); }
    else if(a === 'ad-save') saveAdmin(b);
  });
  document.addEventListener('keydown', (e) => { if(e.key === 'Escape' && $('bg-view')) closeView(); });

  function mount(){
    const toc = $('toc-list'); if(!toc || $('bg-section')) return;
    const s = document.createElement('div'); s.className = 'toc-item bg-section'; s.id = 'bg-section'; s.style.display = 'none';
    s.innerHTML = `<div class="toc-head" id="bg-head"><span class="toc-num">2</span><span class="toc-titles"><div class="toc-title">Báo giá nhanh</div><div class="toc-sub">Nhập tiền điện, ra gói, giá và hoàn vốn để gửi khách</div></span><span class="toc-chev">▾</span></div>
      <div class="toc-body" style="max-height:none;"><div class="toc-inner" id="bg-body"></div></div>`;
    toc.before(s);
    s.querySelector('#bg-head').onclick = () => { s.classList.toggle('open'); renderForm(); };
  }
  function start(){
    closeView(); st = blank(); seq++; ad = null; adDirty = false; byName = (session && session.name) || ''; byPhone = '';
    try{ byPhone = clean(localStorage.getItem(phoneKey()), 20); }catch(e){}
    mount(); $('toc-list').before($('bg-section'));      // đứng ngay sau Phiếu lắp đặt (phieu.js gắn mục số 1 lúc vào app)
    $('bg-section').style.display = allowed() ? '' : 'none';
    document.querySelectorAll('#toc-list .toc-num').forEach((e, i) => { e.textContent = i + (allowed() ? 3 : 2); });      // danh sách có thể đã vẽ trước khi đăng nhập
    document.body.classList.toggle('no-bg', !allowed());
    if(cfgState !== 'may-chu') loadCached(); else renderForm();
  }
  function reset(){ closeView(); st = blank(); seq++; ad = null; adDirty = false; byName = byPhone = ''; cfgState = 'goc'; const b = $('bg-body'), p = $('prices-box'), s = $('bg-section'); if(b) b.innerHTML = ''; if(p) p.innerHTML = ''; if(s) s.classList.remove('open'); }

  if(typeof window.enterApp === 'function'){
    const orig = window.enterApp;
    window.enterApp = function(){ const r = orig.apply(this, arguments); try{ start(); }catch(e){} return r; };
  }
  if(document.readyState !== 'loading') mount(); else document.addEventListener('DOMContentLoaded', mount);

  window.BaoGia = { visible: allowed, vatNote: () => (cfg.vat ? ` Giá gói ${VAT_TXT[cfg.vat].toLowerCase().replace('vat', 'VAT')}.` : ''), onServerConfig, reset, renderAdmin, compute, vnMoney, vnNumber, sanitizeCfg, renderQuote, closeView, _state: () => ({ cfg, cfgState, st, out }) };
})();
