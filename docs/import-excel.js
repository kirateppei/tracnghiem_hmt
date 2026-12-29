/* ==========================================================================
   Nhập câu hỏi từ Excel (.xlsx) hoặc CSV, trong tab Quản trị → Quản lý câu hỏi.
   - Đọc file ngay trên máy (không gửi file đi đâu), kiểm tra từng dòng và báo lỗi theo số dòng
     trước khi lưu. Chỉ các dòng hợp lệ được lưu, như khi thêm câu bằng tay.
   - File mẫu: mau-nhap-cau-hoi.xlsx (cột Chủ đề, Độ khó, Câu hỏi, Đáp án A–D, Đáp án đúng,
     Giải thích, Nhóm, Ảnh). Dòng có câu hỏi bắt đầu bằng "[Mẫu]" được bỏ qua.
   - File .xlsx là tệp nén zip chứa XML; giải nén bằng DecompressionStream của trình duyệt.
   ========================================================================== */
(function(){
  'use strict';
  const MAX_ROWS = 1000;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => String(s == null ? '' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const toast = (t) => { if(typeof showToast === 'function') showToast(t); };

  /* ---------- Đọc file zip ---------- */
  async function inflateRaw(bytes){
    if(typeof DecompressionStream === 'undefined') throw new Error('nozip');
    const ds = new DecompressionStream('deflate-raw');
    const out = new Response(new Blob([bytes]).stream().pipeThrough(ds));
    return new Uint8Array(await out.arrayBuffer());
  }
  async function readZip(buf){
    const u8 = new Uint8Array(buf), dv = new DataView(buf);
    let eocd = -1;
    for(let i = u8.length - 22; i >= Math.max(0, u8.length - 65557); i--){ if(dv.getUint32(i, true) === 0x06054b50){ eocd = i; break; } }
    if(eocd < 0) throw new Error('notzip');
    const count = dv.getUint16(eocd + 10, true); let p = dv.getUint32(eocd + 16, true);
    const files = {}, dec = new TextDecoder('utf-8');
    for(let n = 0; n < count; n++){
      if(dv.getUint32(p, true) !== 0x02014b50) throw new Error('badzip');
      const method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true);
      const nlen = dv.getUint16(p + 28, true), elen = dv.getUint16(p + 30, true), clen = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
      const name = dec.decode(u8.subarray(p + 46, p + 46 + nlen));
      files[name] = { method, csize, off };
      p += 46 + nlen + elen + clen;
    }
    return {
      has: (name) => !!files[name],
      async text(name){
        const f = files[name]; if(!f) return null;
        const lnl = dv.getUint16(f.off + 26, true), lel = dv.getUint16(f.off + 28, true);
        const data = u8.subarray(f.off + 30 + lnl + lel, f.off + 30 + lnl + lel + f.csize);
        const raw = f.method === 0 ? data : f.method === 8 ? await inflateRaw(data) : null;
        if(!raw) throw new Error('method');
        return dec.decode(raw);
      }
    };
  }
  const xml = (t) => new DOMParser().parseFromString(t, 'application/xml');
  const byTag = (node, tag) => Array.from(node.getElementsByTagNameNS('*', tag));
  const colIndex = (ref) => { const m = /^([A-Z]+)/.exec(ref || ''); if(!m) return -1; let n = 0; for(const ch of m[1]) n = n * 26 + (ch.charCodeAt(0) - 64); return n - 1; };
  const cellText = (si) => byTag(si, 't').map((t) => t.textContent).join('');

  async function readXlsx(buf){
    const z = await readZip(buf);
    const wb = await z.text('xl/workbook.xml'); if(!wb) throw new Error('notxlsx');
    const first = byTag(xml(wb), 'sheet')[0]; if(!first) throw new Error('nosheet');
    const rid = first.getAttribute('r:id') || first.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id');
    let path = 'xl/worksheets/sheet1.xml';
    const rels = await z.text('xl/_rels/workbook.xml.rels');
    if(rels && rid){
      const r = byTag(xml(rels), 'Relationship').find((x) => x.getAttribute('Id') === rid);
      if(r){ const t = r.getAttribute('Target'); path = t.startsWith('/') ? t.slice(1) : 'xl/' + t.replace(/^\.\//, ''); }
    }
    const ssT = await z.text('xl/sharedStrings.xml');
    const shared = ssT ? byTag(xml(ssT), 'si').map(cellText) : [];
    const sheet = await z.text(path); if(!sheet) throw new Error('nosheet');
    const rows = [];
    byTag(xml(sheet), 'row').forEach((row) => {
      const ri = (+row.getAttribute('r') || rows.length + 1) - 1, out = [];
      let next = 0;
      byTag(row, 'c').forEach((c) => {
        let ci = colIndex(c.getAttribute('r')); if(ci < 0) ci = next; next = ci + 1;
        const t = c.getAttribute('t'), v = byTag(c, 'v')[0];
        let val = '';
        if(t === 's') val = shared[+(v && v.textContent)] || '';
        else if(t === 'inlineStr'){ const is = byTag(c, 'is')[0]; val = is ? cellText(is) : ''; }
        else if(t === 'b') val = v && v.textContent === '1' ? 'TRUE' : 'FALSE';
        else val = v ? v.textContent : '';
        out[ci] = val;
      });
      rows[ri] = out;
    });
    return rows.map((r) => (r || []).map((x) => x == null ? '' : String(x)));
  }
  function readCsv(text){
    text = text.replace(/^\ufeff/, '');
    const firstLine = text.split(/\r?\n/)[0] || '';
    const delim = [';', '\t', ','].map((d) => [d, firstLine.split(d).length]).sort((a, b) => b[1] - a[1])[0][0];
    const rows = []; let row = [], cur = '', q = false;
    for(let i = 0; i < text.length; i++){
      const ch = text[i];
      if(q){ if(ch === '"'){ if(text[i + 1] === '"'){ cur += '"'; i++; } else q = false; } else cur += ch; continue; }
      if(ch === '"') q = true;
      else if(ch === delim){ row.push(cur); cur = ''; }
      else if(ch === '\n' || ch === '\r'){ if(ch === '\r' && text[i + 1] === '\n') i++; row.push(cur); rows.push(row); row = []; cur = ''; }
      else cur += ch;
    }
    if(cur !== '' || row.length){ row.push(cur); rows.push(row); }
    return rows;
  }

  /* ---------- Kiểm tra từng dòng ---------- */
  const HEAD = {
    cat: ['chu de', 'chude', 'category', 'linh vuc'],
    diff: ['do kho', 'muc do', 'difficulty', 'cap do'],
    q: ['cau hoi', 'noi dung', 'noi dung cau hoi', 'question'],
    a: ['dap an a', 'a', 'phuong an a', 'lua chon a'],
    b: ['dap an b', 'b', 'phuong an b', 'lua chon b'],
    c: ['dap an c', 'c', 'phuong an c', 'lua chon c'],
    d: ['dap an d', 'd', 'phuong an d', 'lua chon d'],
    ok: ['dap an dung', 'dung', 'correct', 'dap an'],
    ex: ['giai thich', 'explanation', 'ghi chu'],
    grp: ['nhom', 'group', 'nhom cau'],
    img: ['anh', 'hinh', 'hinh anh', 'media', 'image', 'file anh']
  };
  function mapHeader(row){
    const m = {};
    row.forEach((h, i) => { const n = norm(h); for(const k in HEAD){ if(m[k] === undefined && HEAD[k].includes(n)){ m[k] = i; break; } } });
    return m;
  }
  const DIFF = { 'de': 'de', 'tb': 'tb', 'trung binh': 'tb', 'binh thuong': 'tb', 'vua': 'tb', 'kho': 'kho', 'easy': 'de', 'medium': 'tb', 'hard': 'kho' };
  function parseCorrect(v){
    const s = norm(v).toUpperCase();
    if(/^[ABCD]$/.test(s)) return 'ABCD'.indexOf(s);
    if(/^[1-4]$/.test(s)) return +s - 1;
    return -1;
  }
  function validate(rows){
    const cats = typeof CATEGORIES !== 'undefined' ? CATEGORIES : [];
    const catBy = new Map(cats.map((c) => [norm(c), c]));
    // tìm dòng tiêu đề trong 5 dòng đầu
    let hi = -1, map = null;
    for(let i = 0; i < Math.min(5, rows.length); i++){ const m = mapHeader(rows[i] || []); if(m.q !== undefined && m.a !== undefined && m.ok !== undefined){ hi = i; map = m; break; } }
    if(!map) return { fatal: 'Không thấy dòng tiêu đề. Dòng đầu cần có các cột: Chủ đề, Độ khó, Câu hỏi, Đáp án A, Đáp án B, Đáp án C, Đáp án D, Đáp án đúng. Hãy dùng file mẫu.' };
    const missing = ['cat', 'diff', 'q', 'a', 'b', 'c', 'd', 'ok'].filter((k) => map[k] === undefined);
    if(missing.length) return { fatal: 'File thiếu cột: ' + missing.map((k) => ({ cat: 'Chủ đề', diff: 'Độ khó', q: 'Câu hỏi', a: 'Đáp án A', b: 'Đáp án B', c: 'Đáp án C', d: 'Đáp án D', ok: 'Đáp án đúng' }[k])).join(', ') + '.' };
    const existing = new Set((typeof questions !== 'undefined' ? questions : []).map((q) => norm(q.question)));
    const seen = new Map(), ok = [], errors = [], warns = [];
    let skipped = 0, blank = 0;
    const body = rows.slice(hi + 1);
    if(body.length > MAX_ROWS) return { fatal: `File có ${body.length} dòng, mỗi lần chỉ nhập tối đa ${MAX_ROWS} dòng. Hãy chia nhỏ file.` };
    body.forEach((r, i) => {
      const line = hi + 2 + i, get = (k) => map[k] === undefined ? '' : String(r[map[k]] == null ? '' : r[map[k]]).trim();
      if(!r || r.every((x) => !String(x || '').trim())){ blank++; return; }
      const text = get('q');
      if(/^\[\s*m[aẫ]u\s*\]/i.test(text)){ skipped++; return; }
      const e = [];
      if(!text) e.push('thiếu câu hỏi');
      else if(text.length > 1000) e.push('câu hỏi dài quá 1.000 ký tự');
      const opts = ['a', 'b', 'c', 'd'].map(get);
      opts.forEach((o, j) => { if(!o) e.push('thiếu đáp án ' + 'ABCD'[j]); else if(o.length > 400) e.push('đáp án ' + 'ABCD'[j] + ' dài quá 400 ký tự'); });
      const on = opts.map(norm); if(opts.every(Boolean) && new Set(on).size < 4) e.push('có hai đáp án giống nhau');
      const ci = parseCorrect(get('ok')); if(ci < 0) e.push('cột Đáp án đúng phải là A, B, C hoặc D' + (get('ok') ? ` (đang ghi "${get('ok')}")` : ''));
      const rawCat = get('cat'), cat = catBy.get(norm(rawCat));
      if(!rawCat) e.push('thiếu chủ đề'); else if(!cat) e.push(`chủ đề "${rawCat}" không có trong danh sách`);
      const rawD = get('diff'), diff = DIFF[norm(rawD)];
      if(!rawD) e.push('thiếu độ khó'); else if(!diff) e.push(`độ khó "${rawD}" phải là Dễ, Trung bình hoặc Khó`);
      let media = null;
      const img = get('img');
      if(img){
        const path = /^https?:/i.test(img) ? '' : (img.startsWith('media/') ? img : 'media/' + img.replace(/^\/+/, ''));
        const src = path && typeof safeMediaSrc === 'function' ? safeMediaSrc(path) : '';
        if(!src) e.push('cột Ảnh phải là tên file trong thư mục media, ví dụ media/ten-anh.webp');
        else media = { type: /\.(mp4|webm)$/i.test(path) ? 'video' : 'image', data: path };
      }
      if(e.length){ errors.push({ line, msg: e.join('; ') }); return; }
      const key = norm(text);
      if(seen.has(key)) warns.push({ line, msg: `trùng câu hỏi với dòng ${seen.get(key)} trong file` });
      else if(existing.has(key)) warns.push({ line, msg: 'trùng nội dung với một câu đã có trong ngân hàng' });
      seen.set(key, line);
      const grp = get('grp');
      const q = { id: uid(), category: cat, difficulty: diff, question: text, options: opts, correct: ci,
        group: grp ? 'x_' + norm(grp).replace(/ /g, '_').slice(0, 50) : null,
        mediaType: media ? media.type : null, mediaData: media ? media.data : null, explanation: get('ex') };
      if(!q.group) q.group = q.id;
      const lens = opts.map((o) => o.length), cl = lens[ci];
      if(lens.every((l, j) => j === ci || cl > l * 1.3)) warns.push({ line, msg: 'đáp án đúng dài hơn hẳn các đáp án sai, người làm dễ đoán' });
      ok.push({ line, q });
    });
    return { ok, errors, warns, skipped, blank };
  }

  /* ---------- Giao diện ---------- */
  let pending = null;
  function modal(){
    let bd = document.getElementById('xl-backdrop');
    if(bd) return bd;
    bd = document.createElement('div'); bd.className = 'modal-backdrop'; bd.id = 'xl-backdrop';
    bd.innerHTML = '<div class="modal" style="position:relative; max-height:88vh; overflow-y:auto;"><button class="close-x" type="button" onclick="ImportExcel.close()">✕</button><h2>Nhập câu hỏi từ Excel</h2><div id="xl-body"></div></div>';
    bd.addEventListener('click', (e) => { if(e.target === bd) close(); });
    document.body.appendChild(bd);
    return bd;
  }
  function close(){ const bd = document.getElementById('xl-backdrop'); if(bd) bd.classList.remove('show'); pending = null; }
  function show(html){ const bd = modal(); document.getElementById('xl-body').innerHTML = html; bd.classList.add('show'); }
  function report(res, name){
    if(res.fatal){ show(`<p class="form-hint">📄 ${esc(name)}</p><p>⚠ ${esc(res.fatal)}</p><div class="form-actions"><a class="secondary" style="display:block; text-align:center; width:100%;" href="mau-nhap-cau-hoi.xlsx" download>⬇ Tải file mẫu</a></div>`); return; }
    pending = res.ok;
    const list = (arr, icon) => arr.slice(0, 200).map((x) => `<li>${icon} Dòng ${x.line}: ${esc(x.msg)}</li>`).join('') + (arr.length > 200 ? `<li>… còn ${arr.length - 200} dòng nữa</li>` : '');
    const byCat = {}; res.ok.forEach((x) => { byCat[x.q.category] = (byCat[x.q.category] || 0) + 1; });
    const dn = { de: 0, tb: 0, kho: 0 }; res.ok.forEach((x) => { dn[x.q.difficulty]++; });
    show(`<p class="form-hint">📄 ${esc(name)}</p>
      <div class="pg-kpis" style="grid-template-columns:repeat(3,1fr);"><div><b>${res.ok.length}</b><small>câu hợp lệ</small></div><div><b>${res.errors.length}</b><small>dòng lỗi</small></div><div><b>${res.warns.length}</b><small>cần xem lại</small></div></div>
      ${res.ok.length ? `<p class="form-hint">Dễ ${dn.de} · Trung bình ${dn.tb} · Khó ${dn.kho} · ${Object.keys(byCat).map((c) => `${esc(c)} ${byCat[c]}`).join(' · ')}</p>` : ''}
      ${res.errors.length ? `<h4 style="margin:12px 0 4px;">Dòng lỗi (không được lưu)</h4><ul class="pg-weak">${list(res.errors, '❌')}</ul>` : ''}
      ${res.warns.length ? `<h4 style="margin:12px 0 4px;">Cần xem lại (vẫn lưu được)</h4><ul class="pg-weak">${list(res.warns, '⚠')}</ul>` : ''}
      ${res.skipped ? `<p class="form-hint">Bỏ qua ${res.skipped} dòng mẫu.</p>` : ''}
      <div class="form-actions" style="display:flex; gap:8px;">
        <button type="button" class="secondary" style="flex:1;" onclick="ImportExcel.close()">Huỷ</button>
        ${res.ok.length ? `<button type="button" class="primary" style="flex:2;" id="xl-save" onclick="ImportExcel.save()">Lưu ${res.ok.length} câu hợp lệ</button>` : ''}
      </div>
      ${res.errors.length && res.ok.length ? '<p class="form-hint">Có thể sửa các dòng lỗi trong file rồi nhập lại riêng các dòng đó.</p>' : ''}`);
  }
  async function handleFile(ev){
    const file = ev.target.files && ev.target.files[0]; ev.target.value = '';
    if(!file) return;
    if(file.size > 15 * 1024 * 1024){ toast('File quá lớn (trên 15 MB).'); return; }
    let rows;
    try{
      if(/\.csv$/i.test(file.name) || /csv|text\/plain/.test(file.type)) rows = readCsv(await file.text());
      else if(/\.xlsx$/i.test(file.name)) rows = await readXlsx(await file.arrayBuffer());
      else { show('<p>⚠ Chỉ nhận file Excel .xlsx hoặc .csv. File .xls đời cũ hãy mở bằng Excel rồi lưu lại dạng .xlsx.</p>'); return; }
    }catch(e){
      const why = e && e.message === 'nozip' ? 'Trình duyệt này chưa đọc được file .xlsx. Hãy cập nhật trình duyệt, hoặc trong Excel chọn Lưu thành (Save As) dạng CSV UTF-8 rồi nhập file .csv.' : 'Không đọc được file. Hãy kiểm tra đúng file Excel .xlsx (không đặt mật khẩu), hoặc lưu dạng CSV UTF-8 rồi thử lại.';
      show(`<p>⚠ ${esc(why)}</p>`); return;
    }
    report(validate(rows), file.name);
  }
  async function save(){
    if(!pending || !pending.length) return;
    const list = pending.map((x) => x.q); const btn = document.getElementById('xl-save');
    if(btn){ btn.disabled = true; btn.textContent = 'Đang lưu…'; }
    if(typeof qSyncMode !== 'undefined' && qSyncMode === 'shared' && typeof dbNS !== 'undefined' && dbNS){
      let done = 0, fail = 0;
      for(let i = 0; i < list.length; i += 400){
        const batch = dbNS.batch();
        list.slice(i, i + 400).forEach((q) => batch.set(dbNS.collection('custom_questions').doc(q.id), q));
        try{ await batch.commit(); done += Math.min(400, list.length - i); }
        catch(e){ fail += Math.min(400, list.length - i); }
        if(btn) btn.textContent = `Đang lưu… ${done + fail}/${list.length}`;
      }
      close();
      toast(fail ? `Đã lưu ${done} câu, ${fail} câu chưa lưu được lên máy chủ. Thử nhập lại các câu đó.` : `Đã lưu ${done} câu mới cho mọi người.`);
    } else {
      if(typeof applyDeltaLocally === 'function') applyDeltaLocally(list, {}, []);
      close();
      toast(`Đã lưu ${list.length} câu trên thiết bị này (chưa đồng bộ trực tuyến).`);
    }
  }
  window.ImportExcel = { handleFile, save, close, _validate: validate, _readXlsx: readXlsx, _readCsv: readCsv };
})();
