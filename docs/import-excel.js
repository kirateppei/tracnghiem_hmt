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
  const MAX_ROWS = 1000, MAX_Q = 1000, MAX_OPT = 400, MAX_EX = 2000;
  let SAVE_TIMEOUT = 30000;   // thời hạn chờ mỗi đợt lưu lên máy chủ (đổi được khi kiểm thử)
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => String(s == null ? '' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  // Khoá so trùng: giữ dấu và ký hiệu (+/−, ≥/≤, %, °…), chỉ bỏ khác biệt hoa/thường, khoảng trắng và cách mã hoá Unicode
  const dupKey = (s) => String(s == null ? '' : s).normalize('NFC').trim().toLowerCase().replace(/\s+/g, ' ');
  const nfc = (s) => String(s == null ? '' : s).normalize('NFC');
  const hash = (s) => { let h = 0x811c9dc5; for(let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(36); };
  const toast = (t) => { if(typeof showToast === 'function') showToast(t); };

  /* ---------- Đọc file zip ---------- */
  async function inflateRaw(bytes){
    if(typeof DecompressionStream === 'undefined') throw new Error('nozip');
    let ds;
    try{ ds = new DecompressionStream('deflate-raw'); }catch(e){ throw new Error('nozip'); }   // trình duyệt cũ chỉ có gzip/deflate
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
  // Chỉ lấy <t> trực tiếp của <si>/<is> và <t> trong các đoạn <r>; bỏ <rPh> (phiên âm tiếng Nhật/Trung)
  const cellText = (si) => Array.from(si.childNodes).map((n) => n.localName === 't' ? n.textContent : n.localName === 'r' ? Array.from(n.childNodes).filter((x) => x.localName === 't').map((x) => x.textContent).join('') : '').join('');
  const refRC = (ref) => { const m = /^([A-Z]+)(\d+)$/.exec(ref || ''); return m ? [+m[2] - 1, colIndex(m[1])] : null; };

  /* ---------- Định dạng ô số theo styles.xml ---------- */
  // Bỏ phần trong ngoặc kép và [..] (màu, điều kiện, mã vùng) rồi xem mã định dạng có ký tự ngày/giờ hay %
  const fmtBare = (code) => String(code || '').replace(/"[^"]*"/g, '').replace(/\[[^\]]*\]/g, '').replace(/\\./g, '');
  function numKind(id, code){
    if(id === 9 || id === 10) return 'pct';
    if((id >= 14 && id <= 22) || (id >= 45 && id <= 47)) return (id >= 18 && id <= 21) || id >= 45 ? 'time' : id === 22 ? 'datetime' : 'date';
    if(id === 49) return 'text';
    const b = fmtBare(code);
    if(!b || /^general$/i.test(b)) return '';
    if(b.includes('%')) return 'pct';
    const t = /[hs]/i.test(b);
    if(/[dy]/i.test(b)) return t ? 'datetime' : 'date';
    if(t) return 'time';            // m đi cùng h/s là phút
    if(/m/i.test(b)) return 'date'; // chỉ có tháng, ví dụ "mmm"
    return '';
  }
  const clean = (n) => String(Number(n.toPrecision(15)));   // 0.1+0.2 → "0.3", giữ đủ số có 13–15 chữ số
  function fmtNum(raw, kind, d1904){
    const n = Number(raw); if(!isFinite(n)) return raw;
    if(kind === 'pct') return clean(n * 100) + '%';
    if(kind === 'date' || kind === 'datetime' || kind === 'time'){
      const ms = Math.round((n + (d1904 ? 1462 : 0)) * 864e5) + Date.UTC(1899, 11, 30), d = new Date(ms), p = (x) => String(x).padStart(2, '0');
      const dd = `${p(d.getUTCDate())}/${p(d.getUTCMonth() + 1)}/${d.getUTCFullYear()}`, tt = `${p(d.getUTCHours())}:${p(d.getUTCMinutes())}`;
      return kind === 'time' ? (n >= 1 ? dd + ' ' + tt : tt) : kind === 'datetime' ? dd + ' ' + tt : dd;
    }
    return clean(n);
  }

  async function readXlsx(buf){
    const z = await readZip(buf);
    const wb = await z.text('xl/workbook.xml'); if(!wb) throw new Error('notxlsx');
    const wbx = xml(wb), sheets = byTag(wbx, 'sheet'); if(!sheets.length) throw new Error('nosheet');
    const pr = byTag(wbx, 'workbookPr')[0], d1904 = !!pr && /^(1|true)$/.test(pr.getAttribute('date1904') || '');
    const relsT = await z.text('xl/_rels/workbook.xml.rels'), rels = relsT ? byTag(xml(relsT), 'Relationship') : [];
    const pathOf = (sh, i) => {
      const rid = sh.getAttribute('r:id') || sh.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id');
      const r = rid && rels.find((x) => x.getAttribute('Id') === rid);
      if(r){ const t = r.getAttribute('Target'); return t.startsWith('/') ? t.slice(1) : 'xl/' + t.replace(/^\.\//, ''); }
      return `xl/worksheets/sheet${i + 1}.xml`;
    };
    const ssT = await z.text('xl/sharedStrings.xml');
    const shared = ssT ? byTag(xml(ssT), 'si').map(cellText) : [];
    // styles.xml: s="n" → cellXfs[n].numFmtId → định dạng có sẵn hoặc <numFmt> tự tạo
    const stT = await z.text('xl/styles.xml'), kinds = [];
    if(stT){
      const st = xml(stT), codes = {};
      byTag(st, 'numFmt').forEach((f) => { codes[+f.getAttribute('numFmtId')] = f.getAttribute('formatCode'); });
      const cx = byTag(st, 'cellXfs')[0];
      if(cx) Array.from(cx.childNodes).filter((n) => n.localName === 'xf').forEach((xf) => { const id = +xf.getAttribute('numFmtId') || 0; kinds.push(numKind(id, codes[id])); });
    }
    async function readSheet(path){
      const sheet = await z.text(path); if(!sheet) return null;
      const sx = xml(sheet), rows = [], numCells = new Map();
      byTag(sx, 'row').forEach((row) => {
        const ri = (+row.getAttribute('r') || rows.length + 1) - 1, out = [];
        let next = 0;
        byTag(row, 'c').forEach((c) => {
          let ci = colIndex(c.getAttribute('r')); if(ci < 0) ci = next; next = ci + 1;
          const t = c.getAttribute('t'), v = byTag(c, 'v')[0];
          let val = '';
          if(t === 's') val = shared[+(v && v.textContent)] || '';
          else if(t === 'inlineStr'){ const is = byTag(c, 'is')[0]; val = is ? cellText(is) : ''; }
          else if(t === 'b') val = v && v.textContent === '1' ? 'TRUE' : 'FALSE';
          else if(t === 'str' || t === 'e') val = v ? v.textContent : '';
          else if(v && v.textContent !== ''){   // ô số (có thể là kết quả công thức)
            const raw = v.textContent, kind = kinds[+c.getAttribute('s') || 0] || '';
            if(kind === 'text') val = raw;   // ô định dạng Text (@): giữ nguyên
            else { val = fmtNum(raw, kind, d1904); numCells.set(ri + ':' + ci, raw); }
          }
          out[ci] = val;
        });
        rows[ri] = out;
      });
      // Ô gộp: chép giá trị ô góc trên-trái vào mọi ô trong vùng (ví dụ cột Chủ đề gộp cho nhiều dòng)
      byTag(sx, 'mergeCell').forEach((m) => {
        const [a, b] = String(m.getAttribute('ref') || '').split(':').map(refRC); if(!a || !b) return;
        const v = (rows[a[0]] || [])[a[1]]; if(v == null || v === '') return;
        const raw = numCells.get(a[0] + ':' + a[1]);
        for(let r = a[0]; r <= Math.min(b[0], a[0] + 5000); r++) for(let c = a[1]; c <= Math.min(b[1], a[1] + 50); c++){
          if(r === a[0] && c === a[1]) continue;
          const row = rows[r] || (rows[r] = []); row[c] = v;
          if(raw != null) numCells.set(r + ':' + c, raw);
        }
      });
      const res = Array.from(rows, (r) => Array.from(r || [], (x) => x == null ? '' : nfc(x)));
      res.numCells = numCells;
      return res;
    }
    // Ưu tiên sheet tên "Câu hỏi"; không có thì lấy sheet đầu tiên có dòng tiêu đề nhận diện được; cuối cùng là sheet đầu
    const named = sheets.findIndex((sh) => norm(sh.getAttribute('name')) === 'cau hoi');
    const order = named >= 0 ? [named].concat(sheets.map((_, i) => i).filter((i) => i !== named)) : sheets.map((_, i) => i);
    let firstRows = null;
    for(const i of order){
      const rows = await readSheet(pathOf(sheets[i], i)); if(!rows) continue;
      if(!firstRows) firstRows = rows;
      if(findHeader(rows).map) return rows;
    }
    if(!firstRows) throw new Error('nosheet');
    return firstRows;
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
  // tìm dòng tiêu đề trong 5 dòng đầu
  function findHeader(rows){
    for(let i = 0; i < Math.min(5, rows.length); i++){ const m = mapHeader(rows[i] || []); if(m.q !== undefined && m.a !== undefined && m.ok !== undefined) return { hi: i, map: m }; }
    return { hi: -1, map: null };
  }
  const COLNAME = { q: 'câu hỏi', a: 'đáp án A', b: 'đáp án B', c: 'đáp án C', d: 'đáp án D', ok: 'đáp án đúng', ex: 'giải thích' };
  function validate(rows){
    const cats = typeof CATEGORIES !== 'undefined' ? CATEGORIES : [];
    const catBy = new Map(cats.map((c) => [norm(c), c]));
    const { hi, map } = findHeader(rows);
    if(!map) return { fatal: 'Không thấy dòng tiêu đề. Dòng đầu cần có các cột: Chủ đề, Độ khó, Câu hỏi, Đáp án A, Đáp án B, Đáp án C, Đáp án D, Đáp án đúng. Hãy dùng file mẫu.' };
    const missing = ['cat', 'diff', 'q', 'a', 'b', 'c', 'd', 'ok'].filter((k) => map[k] === undefined);
    if(missing.length) return { fatal: 'File thiếu cột: ' + missing.map((k) => ({ cat: 'Chủ đề', diff: 'Độ khó', q: 'Câu hỏi', a: 'Đáp án A', b: 'Đáp án B', c: 'Đáp án C', d: 'Đáp án D', ok: 'Đáp án đúng' }[k])).join(', ') + '.' };
    const existing = new Set((typeof questions !== 'undefined' ? questions : []).map((q) => dupKey(q.question)));
    const seen = new Map(), ok = [], errors = [], warns = [], dupes = [];
    let skipped = 0, blank = 0;
    const cols = Object.values(map), numCells = rows.numCells || null;
    // Dòng trống: chỉ xét các cột đã nhận diện (cột STT điền sẵn hay ô lạc ở cột khác không tính)
    const isBlank = (r) => !r || cols.every((ci) => !String(r[ci] == null ? '' : r[ci]).trim());
    const body = rows.slice(hi + 1), used = body.filter((r) => !isBlank(r)).length;
    if(used > MAX_ROWS) return { fatal: `File có ${used} dòng câu hỏi, mỗi lần chỉ nhập tối đa ${MAX_ROWS} dòng. Hãy chia nhỏ file.` };
    body.forEach((r, i) => {
      const line = hi + 2 + i, get = (k) => map[k] === undefined ? '' : nfc(r[map[k]]).trim();
      if(isBlank(r)){ blank++; return; }
      const text = get('q');
      if(/^\[\s*m[aẫ]u\s*\]/i.test(text)){ skipped++; return; }
      const e = [];
      if(!text) e.push('thiếu câu hỏi');
      else if(text.length > MAX_Q) e.push(`câu hỏi dài quá ${MAX_Q.toLocaleString('vi-VN')} ký tự (đang ${text.length})`);
      const opts = ['a', 'b', 'c', 'd'].map(get);
      opts.forEach((o, j) => { if(!o) e.push('thiếu đáp án ' + 'ABCD'[j]); else if(o.length > MAX_OPT) e.push(`đáp án ${'ABCD'[j]} dài quá ${MAX_OPT} ký tự (đang ${o.length})`); });
      const on = opts.map(dupKey); if(opts.every(Boolean) && new Set(on).size < 4) e.push('có hai đáp án giống nhau');
      const ci = parseCorrect(get('ok')); if(ci < 0) e.push('cột Đáp án đúng phải là A, B, C hoặc D' + (get('ok') ? ` (đang ghi "${get('ok')}")` : ''));
      const rawCat = get('cat'), cat = catBy.get(norm(rawCat));
      if(!rawCat) e.push('thiếu chủ đề'); else if(!cat) e.push(`chủ đề "${rawCat}" không có trong danh sách`);
      const rawD = get('diff'), diff = DIFF[norm(rawD)];
      if(!rawD) e.push('thiếu độ khó'); else if(!diff) e.push(`độ khó "${rawD}" phải là Dễ, Trung bình hoặc Khó`);
      const ex = get('ex'); if(ex.length > MAX_EX) e.push(`giải thích dài quá ${MAX_EX.toLocaleString('vi-VN')} ký tự (đang ${ex.length})`);
      let media = null;
      const img = get('img');
      if(img){
        const path = /^https?:/i.test(img) ? '' : (img.startsWith('media/') ? img : 'media/' + img.replace(/^\/+/, ''));
        const src = path && typeof safeMediaSrc === 'function' ? safeMediaSrc(path) : '';
        if(!src) e.push('cột Ảnh phải là tên file trong thư mục media, ví dụ media/ten-anh.webp');
        else media = { type: /\.(mp4|webm)$/i.test(path) ? 'video' : 'image', data: path };
      }
      if(e.length){ errors.push({ line, msg: e.join('; ') }); return; }
      // Ô kiểu số trong Excel (15%, ngày, kết quả công thức) đã được chuyển thành chữ: báo để người nhập xem lại
      if(numCells){
        const conv = ['q', 'a', 'b', 'c', 'd', 'ex'].filter((k) => map[k] !== undefined && numCells.has((hi + 1 + i) + ':' + map[k]));
        if(conv.length) warns.push({ line, msg: `${conv.map((k) => `${COLNAME[k]} "${get(k)}"`).join(', ')} là ô kiểu số trong Excel, đã chuyển thành chữ như trên. Kiểm tra lại; nên đặt định dạng Text cho các cột này` });
      }
      const key = dupKey(text);
      const grp = get('grp'), gk = grp ? norm(grp).replace(/ /g, '_').slice(0, 50) : '';
      const q = { id: uid(), category: cat, difficulty: diff, question: text, options: opts, correct: ci,
        group: grp ? 'x_' + (gk || 'h' + hash(dupKey(grp))) : null,   // nhóm toàn dấu câu ("!!!", "???") vẫn có khoá riêng
        mediaType: media ? media.type : null, mediaData: media ? media.data : null, explanation: ex };
      if(!q.group) q.group = q.id;
      if(existing.has(key)){ dupes.push({ line, q, msg: 'trùng hẳn câu hỏi với một câu đã có trong ngân hàng' }); return; }
      if(seen.has(key)) warns.push({ line, msg: `trùng câu hỏi với dòng ${seen.get(key)} trong file` });
      seen.set(key, line);
      const lens = opts.map((o) => o.length), cl = lens[ci];
      if(lens.every((l, j) => j === ci || cl > l * 1.3)) warns.push({ line, msg: 'đáp án đúng dài hơn hẳn các đáp án sai, người làm dễ đoán' });
      ok.push({ line, q });
    });
    return { ok, errors, warns, dupes, skipped, blank };
  }
  // Ảnh/video ở cột Ảnh phải có thật trong thư mục media: thử tải trước khi nhận
  function mediaExists(path, type){
    return new Promise((done) => {
      let el, t;
      const end = (v) => { clearTimeout(t); if(el){ el.onload = el.onerror = el.onloadedmetadata = null; if(type === 'video'){ el.removeAttribute('src'); try{ el.load(); }catch(e){} } } done(v); };
      t = setTimeout(() => end(false), 10000);
      if(type === 'video'){ el = document.createElement('video'); el.preload = 'metadata'; el.muted = true; el.onloadedmetadata = () => end(true); el.onerror = () => end(false); el.src = path; }
      else { el = new Image(); el.onload = () => end(el.naturalWidth > 0); el.onerror = () => end(false); el.src = path; }
    });
  }
  async function checkMedia(res){
    if(!res || res.fatal) return res;
    const known = new Set((typeof questions !== 'undefined' ? questions : []).map((q) => q.mediaData).filter(Boolean));
    const need = [...new Set(res.ok.concat(res.dupes || []).map((x) => x.q.mediaData).filter((p) => p && !known.has(p)))];
    const found = new Map(await Promise.all(need.map(async (p) => [p, await mediaExists(p, /\.(mp4|webm)$/i.test(p) ? 'video' : 'image')])));
    const bad = (x) => x.q.mediaData && found.get(x.q.mediaData) === false;
    res.ok.concat(res.dupes || []).filter(bad).forEach((x) => res.errors.push({ line: x.line, msg: `không tìm thấy file ${x.q.mediaData} trong thư mục media` }));
    res.ok = res.ok.filter((x) => !bad(x)); if(res.dupes) res.dupes = res.dupes.filter((x) => !bad(x));
    res.errors.sort((a, b) => a.line - b.line);
    return res;
  }

  /* ---------- Giao diện ---------- */
  let pending = null, pendingDup = null;
  function modal(){
    let bd = document.getElementById('xl-backdrop');
    if(bd) return bd;
    bd = document.createElement('div'); bd.className = 'modal-backdrop'; bd.id = 'xl-backdrop';
    bd.innerHTML = '<div class="modal" style="position:relative; max-height:88vh; overflow-y:auto;"><button class="close-x" type="button" onclick="ImportExcel.close()">✕</button><h2>Nhập câu hỏi từ Excel</h2><div id="xl-body"></div></div>';
    bd.addEventListener('click', (e) => { if(e.target === bd) close(); });
    document.body.appendChild(bd);
    return bd;
  }
  function close(){ const bd = document.getElementById('xl-backdrop'); if(bd) bd.classList.remove('show'); pending = null; pendingDup = null; }
  function show(html){ const bd = modal(); document.getElementById('xl-body').innerHTML = html; bd.classList.add('show'); }
  const list = (arr, icon) => arr.slice(0, 200).map((x) => `<li>${icon} Dòng ${x.line}: ${esc(x.msg)}</li>`).join('') + (arr.length > 200 ? `<li>… còn ${arr.length - 200} dòng nữa</li>` : '');
  function report(res, name){
    if(res.fatal){ show(`<p class="form-hint">📄 ${esc(name)}</p><p>⚠ ${esc(res.fatal)}</p><div class="form-actions"><a class="secondary" style="display:block; text-align:center; width:100%;" href="mau-nhap-cau-hoi.xlsx" download>⬇ Tải file mẫu</a></div>`); return; }
    pending = res.ok; pendingDup = res.dupes || [];
    const byCat = {}; res.ok.forEach((x) => { byCat[x.q.category] = (byCat[x.q.category] || 0) + 1; });
    const dn = { de: 0, tb: 0, kho: 0 }; res.ok.forEach((x) => { dn[x.q.difficulty]++; });
    const nd = pendingDup.length;
    show(`<p class="form-hint">📄 ${esc(name)}</p>
      <div class="pg-kpis" style="grid-template-columns:repeat(3,1fr);"><div><b>${res.ok.length}</b><small>câu hợp lệ</small></div><div><b>${res.errors.length}</b><small>dòng lỗi</small></div><div><b>${res.warns.length}</b><small>cần xem lại</small></div></div>
      ${res.ok.length ? `<p class="form-hint">Dễ ${dn.de} · Trung bình ${dn.tb} · Khó ${dn.kho} · ${Object.keys(byCat).map((c) => `${esc(c)} ${byCat[c]}`).join(' · ')}</p>` : ''}
      ${res.errors.length ? `<h4 style="margin:12px 0 4px;">Dòng lỗi (không được lưu)</h4><ul class="pg-weak">${list(res.errors, '❌')}</ul>` : ''}
      ${res.warns.length ? `<h4 style="margin:12px 0 4px;">Cần xem lại (vẫn lưu được)</h4><ul class="pg-weak">${list(res.warns, '⚠')}</ul>` : ''}
      ${nd ? `<h4 style="margin:12px 0 4px;">Bỏ qua ${nd} câu trùng hẳn với ngân hàng</h4><ul class="pg-weak">${list(pendingDup, '⏭')}</ul><label class="form-hint" style="display:flex; gap:6px; align-items:center;"><input type="checkbox" id="xl-incdup" onchange="ImportExcel.toggleDup()"> Vẫn lưu cả ${nd} câu trùng này</label>` : ''}
      ${res.skipped ? `<p class="form-hint">Bỏ qua ${res.skipped} dòng mẫu.</p>` : ''}
      <div class="form-actions" style="display:flex; gap:8px;">
        <button type="button" class="secondary" style="flex:1;" onclick="ImportExcel.close()">Huỷ</button>
        ${res.ok.length || nd ? `<button type="button" class="primary" style="flex:2;" id="xl-save" onclick="ImportExcel.save()" ${res.ok.length ? '' : 'disabled'}>Lưu ${res.ok.length} câu hợp lệ</button>` : ''}
      </div>
      ${res.errors.length && res.ok.length ? '<p class="form-hint">Có thể sửa các dòng lỗi trong file rồi nhập lại riêng các dòng đó.</p>' : ''}`);
  }
  const withDup = () => { const c = document.getElementById('xl-incdup'); return !!(c && c.checked); };
  function toggleDup(){
    const btn = document.getElementById('xl-save'); if(!btn || !pending) return;
    const n = pending.length + (withDup() ? pendingDup.length : 0);
    btn.textContent = `Lưu ${n} câu`; btn.disabled = !n;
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
      const why = e && e.message === 'nozip' ? 'Trình duyệt quá cũ nên chưa đọc được file .xlsx. Hãy cập nhật trình duyệt hoặc dùng máy khác. Cách khác: trong Excel chọn Lưu thành (Save As) dạng CSV UTF-8 rồi nhập file .csv.' : 'Không đọc được file. Hãy kiểm tra đúng file Excel .xlsx (không đặt mật khẩu), hoặc lưu dạng CSV UTF-8 rồi thử lại.';
      show(`<p>⚠ ${esc(why)}</p>`); return;
    }
    show('<p class="form-hint">Đang kiểm tra file…</p>');
    report(await checkMedia(validate(rows)), file.name);
  }
  // Chờ có thời hạn: SDK Firestore có thể treo rất lâu khi mạng chập chờn
  const withTimeout = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(Object.assign(new Error('timeout'), { code: 'timeout' })), ms))]);
  function done(html){ show(html + '<div class="form-actions"><button type="button" class="primary" style="width:100%;" onclick="ImportExcel.close()">Đóng</button></div>'); }
  async function save(){
    if(!pending) return;
    const rowsToSave = pending.concat(withDup() ? pendingDup : []), skippedDup = withDup() ? 0 : pendingDup.length;
    if(!rowsToSave.length) return;
    const list = rowsToSave.map((x) => x.q); const btn = document.getElementById('xl-save');
    if(btn){ btn.disabled = true; btn.textContent = 'Đang lưu…'; }
    const dupNote = skippedDup ? ` Bỏ qua ${skippedDup} câu trùng hẳn với ngân hàng.` : '';
    if(typeof qSyncMode !== 'undefined' && qSyncMode === 'shared' && typeof dbNS !== 'undefined' && dbNS){
      let saved = 0; const failed = [], unsure = [];
      for(let i = 0; i < rowsToSave.length; i += 400){
        const part = rowsToSave.slice(i, i + 400), batch = dbNS.batch();
        part.forEach((x) => batch.set(dbNS.collection('custom_questions').doc(x.q.id), x.q));
        try{ await withTimeout(batch.commit(), SAVE_TIMEOUT); saved += part.length; }
        catch(e){ (e && e.code === 'timeout' ? unsure : failed).push(...part); }
        if(btn) btn.textContent = `Đang lưu… ${saved + failed.length + unsure.length}/${rowsToSave.length}`;
      }
      if(!failed.length && !unsure.length){ close(); toast(`Đã lưu ${saved} câu mới cho mọi người.${dupNote}`); return; }
      const lines = (arr) => arr.map((x) => x.line).join(', ');
      done(`<p>Đã lưu ${saved}/${rowsToSave.length} câu lên máy chủ.${esc(dupNote)}</p>
        ${failed.length ? `<p>❌ ${failed.length} câu bị máy chủ từ chối, chưa lưu (dòng ${esc(lines(failed))}). Kiểm tra quyền quản trị và mạng rồi nhập lại riêng các dòng này.</p>` : ''}
        ${unsure.length ? `<p>⏳ ${unsure.length} câu chờ quá ${SAVE_TIMEOUT / 1000} giây chưa thấy máy chủ trả lời (dòng ${esc(lines(unsure))}). Có thể chúng vẫn được lưu khi mạng ổn định: đợi một lúc, xem danh sách câu hỏi rồi mới nhập lại các dòng còn thiếu, để khỏi nhập trùng.</p>` : ''}`);
    } else {
      // Lưu trên máy: dùng kết quả của saveQuestions() (true/false); bản cũ trả undefined thì đọc lại bộ nhớ để kiểm
      const before = typeof questions !== 'undefined' ? questions.slice() : [];
      let okSave;
      try{
        list.forEach((q) => { const idx = questions.findIndex((x) => x.id === q.id); if(idx >= 0) questions[idx] = q; else questions.push(q); });
        okSave = typeof saveQuestions === 'function' ? saveQuestions() : false;
        if(typeof okSave !== 'boolean'){
          const d = typeof loadLocalDelta === 'function' ? loadLocalDelta() : null, ids = new Set(((d && d.custom) || []).map((q) => q.id));
          okSave = !!d && list.every((q) => ids.has(q.id));
        }
      }catch(e){ okSave = false; }
      if(!okSave){
        questions = before;   // trả lại như cũ để khớp với dữ liệu đang có trong bộ nhớ máy
        if(btn){ btn.disabled = false; btn.textContent = `Lưu ${list.length} câu`; }
        toast('Chưa lưu được: bộ nhớ trình duyệt trên máy này đã đầy. Hãy xuất câu hỏi ra file để sao lưu, xoá bớt câu không dùng hoặc bật đồng bộ trực tuyến rồi nhập lại.');
        return;
      }
      if(typeof manageRenderLimit !== 'undefined') manageRenderLimit = 30;
      if(typeof renderManage === 'function') renderManage();
      close();
      toast(`Đã lưu ${list.length} câu trên thiết bị này (chưa đồng bộ trực tuyến).${dupNote}`);
    }
  }
  window.ImportExcel = { handleFile, save, close, toggleDup, _validate: validate, _checkMedia: checkMedia, _readXlsx: readXlsx, _readCsv: readCsv, _dupKey: dupKey, _setSaveTimeout(ms){ SAVE_TIMEOUT = ms; } };
})();
