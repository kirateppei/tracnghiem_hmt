/* ---------- Bảng xếp hạng dùng chung (Firestore) ----------
   Mỗi lượt làm bài là một tài liệu trong collection `results`. Bảng xếp hạng lọc theo
   ngày / tuần / tháng / năm rồi gom theo từng người: số bài, điểm trung bình (%), điểm cao nhất (%). */

let lbRange = 'week';          // 'day' | 'week' | 'month' | 'year'
let lbAnchor = Date.now();     // một thời điểm nằm trong kỳ đang xem
let lbLevel = 'all';          // 'all' | 'de' | 'tb' | 'kho' | 'cuckho' | 'xuatsac' | 'mix'
const LB_MIN_GAMES = 3;        // cần tối thiểu từng này bài trong kỳ mới được xếp hạng theo điểm
let lbSort = 'avg';            // 'avg' | 'best' | 'n'
let lbRows = [];               // các lượt làm bài của kỳ đang xem
let lbUnsub = null;
let lbSeq = 0;
let lbLive = false;
const lbCache = {};
const LB_CACHE_MS = 5 * 60 * 1000;
const PENDING_KEY = 'quiz-app-pending-results-v1';
const SEND_TIMEOUT_MS = 8000;
const ANON_NAME = 'Ẩn danh';
const LB_MAX_ROWS = 3000;      // giới hạn số lượt đọc mỗi kỳ (mới nhất trước) để không tải cả collection
let lbShown = [];              // danh sách đang vẽ; dòng trên giao diện chỉ mang chỉ số cục bộ, không mang uid
// Lượt làm bài ẩn danh gom riêng, không nhập chung với các lượt có tên của cùng một người
function rowKey(r){ return (r.name === ANON_NAME ? 'anon:' : '') + (r.uid || r.name || '?'); }

/* ---------- Tính kỳ (giờ máy người xem, tuần bắt đầu từ thứ Hai) ---------- */
function periodRange(range, anchorMs){
  const a = new Date(anchorMs);
  let start, end;
  if(range === 'day'){
    start = new Date(a.getFullYear(), a.getMonth(), a.getDate());
    end = new Date(a.getFullYear(), a.getMonth(), a.getDate() + 1);
  } else if(range === 'week'){
    const back = (a.getDay() + 6) % 7;
    start = new Date(a.getFullYear(), a.getMonth(), a.getDate() - back);
    end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 7);
  } else if(range === 'month'){
    start = new Date(a.getFullYear(), a.getMonth(), 1);
    end = new Date(a.getFullYear(), a.getMonth() + 1, 1);
  } else {
    start = new Date(a.getFullYear(), 0, 1);
    end = new Date(a.getFullYear() + 1, 0, 1);
  }
  return { start: start.getTime(), end: end.getTime() };
}

function shiftAnchor(range, anchorMs, delta){
  const a = new Date(anchorMs);
  if(range === 'day') return new Date(a.getFullYear(), a.getMonth(), a.getDate() + delta, 12).getTime();
  if(range === 'week') return new Date(a.getFullYear(), a.getMonth(), a.getDate() + 7 * delta, 12).getTime();
  if(range === 'month') return new Date(a.getFullYear(), a.getMonth() + delta, 15, 12).getTime();
  return new Date(a.getFullYear() + delta, 5, 15, 12).getTime();
}

function pad2(n){ return String(n).padStart(2, '0'); }
function fmtDate(ms){ const d = new Date(ms); return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()}`; }
function fmtDayMonth(ms){ const d = new Date(ms); return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}`; }
function fmtDateTime(ms){ const d = new Date(ms); return `${pad2(d.getHours())}:${pad2(d.getMinutes())} ${fmtDate(ms)}`; }
function fmtPct(x){
  const r = Math.round(x * 10) / 10;
  return (Number.isInteger(r) ? String(r) : r.toFixed(1).replace('.', ',')) + '%';
}
function timeAgoVi(ts){
  if(!ts) return '';
  const mins = Math.floor(Math.max(0, Date.now() - ts) / 60000);
  if(mins < 1) return 'vừa xong';
  if(mins < 60) return `${mins} phút trước`;
  const hrs = Math.floor(mins / 60);
  if(hrs < 24) return `${hrs} giờ trước`;
  return `${Math.floor(hrs / 24)} ngày trước`;
}

function periodLabel(range, start, end){
  const now = Date.now();
  const cur = (now >= start && now < end) ? ' · hiện tại' : '';
  const s = new Date(start);
  if(range === 'day') return `Ngày ${fmtDate(start)}${cur}`;
  if(range === 'week') return `Tuần ${fmtDayMonth(start)} – ${fmtDate(end - 1)}${cur}`;
  if(range === 'month') return `Tháng ${pad2(s.getMonth() + 1)}/${s.getFullYear()}${cur}`;
  return `Năm ${s.getFullYear()}${cur}`;
}

/* ---------- Độ khó của lượt làm bài ---------- */
const LEVEL_NAMES = { all: 'Tất cả', de: 'Dễ', tb: 'Trung bình', kho: 'Khó', cuckho: 'Cực khó', xuatsac: 'Xuất sắc', mix: 'Hỗn hợp', other: 'Khác' };
// Kết quả lưu nhãn độ khó người làm bài đã chọn (ví dụ "Cực khó", "Tất cả mức độ"); quy về mã cố định để lọc.
function levelKey(label){
  const s = String(label || '').toLowerCase().trim();
  if(!s || s.includes('tất cả') || s.includes('hỗn hợp')) return 'mix';
  if(s.includes('xuất sắc')) return 'xuatsac';
  if(s.includes('cực khó')) return 'cuckho';
  if(s.includes('khó')) return 'kho';
  if(s.includes('trung bình')) return 'tb';
  if(s.includes('dễ')) return 'de';
  return 'other';
}
function lbFiltered(){
  return lbLevel === 'all' ? lbRows : lbRows.filter((r) => levelKey(r.level) === lbLevel);
}

/* ---------- Gom theo từng người ---------- */
function aggregateResults(rows, sortKey){
  const by = new Map();
  rows.forEach((r) => {
    const key = rowKey(r);
    let a = by.get(key);
    if(!a){
      a = { key, uid: r.uid || key, name: r.name || ANON_NAME, photo: '', n: 0, sumPct: 0, best: 0, last: 0, items: [] };
      by.set(key, a);
    }
    a.n++;
    a.sumPct += r.pct;
    a.best = Math.max(a.best, r.pct);
    if(r.ts >= a.last){ a.last = r.ts; a.name = r.name || a.name; }
    if(r.photo && r.name !== ANON_NAME && r.ts >= (a.photoTs || 0)){ a.photo = r.photo; a.photoTs = r.ts; }
    a.items.push(r);
  });
  const out = Array.from(by.values()).map((a) => Object.assign(a, { avg: a.sumPct / a.n }));
  const cmp = {
    avg: (x, y) => (y.avg - x.avg) || (y.best - x.best) || (y.n - x.n),
    best: (x, y) => (y.best - x.best) || (y.avg - x.avg) || (y.n - x.n),
    n: (x, y) => (y.n - x.n) || (y.avg - x.avg) || (y.best - x.best),
  }[sortKey] || null;
  out.sort((x, y) => (cmp ? cmp(x, y) : 0) || String(x.name).localeCompare(String(y.name), 'vi'));
  return out;
}

/* ---------- Giao diện ---------- */
function lbSyncControls(){
  document.querySelectorAll('#lb-range-tabs button').forEach((b) => b.classList.toggle('active', b.dataset.range === lbRange));
  const sortSel = document.getElementById('lb-sort-sel'); if(sortSel) sortSel.value = lbSort;
  const levelSel = document.getElementById('lb-level-sel'); if(levelSel) levelSel.value = lbLevel;
  const { start, end } = periodRange(lbRange, lbAnchor);
  document.getElementById('lb-period-label').textContent = periodLabel(lbRange, start, end);
  document.getElementById('lb-next').disabled = end > Date.now();
}

function setLbRange(r){
  if(r === lbRange) lbInvalidate(); // bấm lại đúng nút đang chọn = làm mới
  lbRange = r;
  lbAnchor = Date.now();
  renderLeaderboard();
}
function setLbSort(k){ lbSort = k; lbSyncControls(); drawLeaderboard(); }
function setLbLevel(k){ lbLevel = k; lbSyncControls(); drawLeaderboard(); }
function lbShift(delta){
  const next = shiftAnchor(lbRange, lbAnchor, delta);
  if(delta > 0 && periodRange(lbRange, next).start > Date.now()) return;
  lbAnchor = next;
  renderLeaderboard();
}

function renderLeaderboard(){
  lbSyncControls();
  lbLoad();
}

function stopLb(){
  if(lbUnsub){ try{ lbUnsub(); }catch(e){} lbUnsub = null; }
  lbLive = false;
  lbSeq++;
}
function lbInvalidate(){ Object.keys(lbCache).forEach((k) => { delete lbCache[k]; }); }

function docToRow(d){
  const v = d.data({ serverTimestamps: 'estimate' });
  return {
    id: d.id, uid: v.uid, name: v.name, photo: v.photo || '', score: v.score, total: v.total, pct: v.pct, level: v.level,
    ts: v.ts && typeof v.ts.toMillis === 'function' ? v.ts.toMillis() : (v.ts || 0),
  };
}

function lbError(err){
  const note = document.getElementById('lb-note');
  if(err && err.code === 'permission-denied'){ note.textContent = 'Không có quyền xem bảng xếp hạng. Hãy đăng nhập lại.'; return; }
  note.textContent = 'Không tải được bảng xếp hạng: ' + ((err && (err.code || err.message)) || 'lỗi không rõ');
}

function lbLoad(){
  stopLb();
  const note = document.getElementById('lb-note');
  if(!fbDb || !session){ note.textContent = 'Hãy đăng nhập để xem bảng xếp hạng.'; return; }
  const { start, end } = periodRange(lbRange, lbAnchor);
  const seq = ++lbSeq;
  const Timestamp = firebase.firestore.Timestamp;
  const query = fbDb.collection('results')
    .where('ts', '>=', Timestamp.fromMillis(start))
    .where('ts', '<', Timestamp.fromMillis(end))
    .orderBy('ts', 'desc')
    .limit(LB_MAX_ROWS);
  const now = Date.now();
  lbLive = now >= start && now < end && lbRange !== 'year';
  note.textContent = 'Đang tải bảng xếp hạng...';
  if(lbLive){
    lbUnsub = query.onSnapshot(
      (snap) => { if(seq !== lbSeq) return; lbRows = snap.docs.map(docToRow); drawLeaderboard(); },
      (err) => { if(seq === lbSeq) lbError(err); }
    );
    return;
  }
  const key = lbRange + ':' + start;
  const hit = lbCache[key];
  if(hit && Date.now() - hit.t < LB_CACHE_MS){ lbRows = hit.rows; drawLeaderboard(); return; }
  query.get().then((snap) => {
    if(seq !== lbSeq) return;
    lbRows = snap.docs.map(docToRow);
    lbCache[key] = { t: Date.now(), rows: lbRows };
    drawLeaderboard();
  }).catch((err) => { if(seq === lbSeq) lbError(err); });
}

function exportLeaderboardCsv(){
  if(!session || session.role !== 'admin'){ return; }
  const rows = lbFiltered();
  const list = aggregateResults(rows, lbSort);
  const { start, end } = periodRange(lbRange, lbAnchor);
  const q = (v) => { v = String(v == null ? '' : v); if(/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };   // chặn công thức khi mở bằng Excel
  const fmtDt = (ms) => { const d = new Date(ms); const p = (n) => String(n).padStart(2, '0'); return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`; };
  const lines = [
    ['Hạng', 'Họ tên', 'Số bài', 'Điểm trung bình (%)', 'Cao nhất (%)', 'Làm gần nhất'].map(q).join(','),
    ...list.map((a, i) => [i + 1, a.name, a.n, Math.round(a.avg), Math.round(a.best), fmtDt(a.last)].map(q).join(',')),
    '', ['Chi tiết từng lượt'].map(q).join(','), ['Họ tên', 'Thời gian', 'Đúng', 'Tổng', '%', 'Loại đề'].map(q).join(','),
    ...rows.slice().sort((x, y) => y.ts - x.ts).map((r) => [r.name, fmtDt(r.ts), r.score, r.total, Math.round(r.pct), r.level].map(q).join(',')),
  ];
  const blob = new Blob(['\ufeff' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const name = 'xep-hang-' + new Date(start).toISOString().slice(0, 10) + '.csv';
  try{
    const file = new File([blob], name, { type: 'text/csv' });
    if(navigator.canShare && navigator.canShare({ files: [file] }) && /Android|iPhone|iPad/i.test(navigator.userAgent)){
      navigator.share({ files: [file], title: 'Bảng xếp hạng' }).catch(() => {}); return;
    }
  }catch(e){}
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  showToast('Đã tạo file ' + name);
}

function drawLeaderboard(){
  const exp = document.getElementById('lb-export-row');
  if(exp) exp.style.display = (session && session.role === 'admin') ? 'block' : 'none';
  const note = document.getElementById('lb-note');
  const wrap = document.getElementById('lb-list');
  const emptyEl = document.getElementById('lb-empty');
  const rows = lbFiltered();
  let list = aggregateResults(rows, lbSort);
  if(lbSort !== 'n'){   // xếp theo điểm: người chưa đủ số bài đứng sau, không đánh số hạng
    list = list.filter((a) => a.n >= LB_MIN_GAMES).concat(list.filter((a) => a.n < LB_MIN_GAMES));
  }
  const { start, end } = periodRange(lbRange, lbAnchor);
  const isCurrent = Date.now() >= start && Date.now() < end;
  note.textContent = `${rows.length} lượt làm bài · ${list.length} người` +
    (lbLevel !== 'all' ? ` · độ khó: ${LEVEL_NAMES[lbLevel]}` : '') +
    (lbSort !== 'n' ? ` · xếp hạng từ ${LB_MIN_GAMES} bài` : '') +
    (lbRows.length >= LB_MAX_ROWS ? ` · chỉ tính ${LB_MAX_ROWS} lượt gần nhất` : '') +
    (lbLive ? ' · cập nhật trực tiếp' : (isCurrent ? ' · bấm lại nút kỳ để làm mới' : ''));
  wrap.innerHTML = '';
  lbShown = list;
  if(list.length === 0){ emptyEl.style.display = 'block'; return; }
  emptyEl.style.display = 'none';
  const me = session && session.uid;
  let rank = 0, shownDivider = false;
  list.forEach((a, idx0) => {
    const unranked = lbSort !== 'n' && a.n < LB_MIN_GAMES;
    if(unranked && !shownDivider){
      shownDivider = true;
      const d = document.createElement('div'); d.className = 'lb-divider';
      d.textContent = `Chưa đủ ${LB_MIN_GAMES} bài trong kỳ (chưa xếp hạng)`;
      wrap.appendChild(d);
    }
    if(!unranked) rank++;
    const idx = unranked ? 99 : rank - 1;
    const isMe = a.uid === me;
    const canOpen = !!session && (session.role === 'admin' || isMe);
    const row = document.createElement('div');
    row.className = 'lb-row' + (idx === 0 ? ' top1' : idx === 1 ? ' top2' : idx === 2 ? ' top3' : '') +
      (isMe ? ' me' : '') + (canOpen ? ' clickable' : '');
    row.dataset.i = String(idx0);
    row.innerHTML = `
      <div class="lb-rank">${unranked ? '·' : rank}</div>
      ${avatarHtml(a.name === ANON_NAME ? '?' : a.name, a.name === ANON_NAME ? '' : a.photo, 38)}
      <div class="lb-info">
        <div class="lb-name">${escapeHtml(a.name)}${isMe ? ' (bạn)' : ''}</div>
        <div class="lb-meta">${a.n} bài · gần nhất ${timeAgoVi(a.last)}</div>
      </div>
      <div class="lb-stats">
        <div class="lb-stat"><b>${fmtPct(a.avg)}</b><span>Trung bình</span></div>
        <div class="lb-stat"><b>${fmtPct(a.best)}</b><span>Cao nhất</span></div>
      </div>`;
    wrap.appendChild(row);
  });
}

/* ---------- Chi tiết từng lượt làm bài (quản trị viên xem mọi người, nhân viên xem của mình) ---------- */
function openLbDetail(i){
  const a = lbShown[+i]; if(!a) return;
  const key = a.key;
  const items = lbFiltered().filter((r) => rowKey(r) === key).sort((a, b) => b.ts - a.ts);
  if(!items.length) return;
  const isAdmin = !!session && session.role === 'admin';
  document.getElementById('lb-detail-title').textContent = items[0].name || 'Chi tiết';
  document.getElementById('lb-detail-body').innerHTML = items.map((r) => `
    <div class="detail-row">
      <div><b>${r.score}/${r.total} câu · ${fmtPct(r.pct)}</b><small>${fmtDateTime(r.ts)} · ${escapeHtml(r.level || '')}</small></div>
      ${isAdmin ? `<button type="button" data-del="${escapeAttr(escapeHtml(r.id))}" title="Xoá lượt này">🗑</button>` : ''}
    </div>`).join('');
  document.getElementById('lb-detail-backdrop').classList.add('show');
}
function closeLbDetail(){ document.getElementById('lb-detail-backdrop').classList.remove('show'); }

async function deleteResult(id){
  const ok = await showConfirm('Xoá lượt làm bài này khỏi bảng xếp hạng?');
  if(!ok) return;
  try{
    await fbDb.collection('results').doc(id).delete();
    lbInvalidate();
    closeLbDetail();
    lbLoad();
    showToast('Đã xoá lượt làm bài.');
  }catch(e){
    showToast('Không xoá được: ' + ((e && (e.code || e.message)) || 'lỗi không rõ'));
  }
}

document.getElementById('lb-list').addEventListener('click', (ev) => {
  const row = ev.target.closest('.lb-row.clickable');
  if(row) openLbDetail(row.dataset.i);
});
document.getElementById('lb-detail-body').addEventListener('click', (ev) => {
  const btn = ev.target.closest('button[data-del]');
  if(btn) deleteResult(btn.dataset.del);
});
document.getElementById('lb-detail-backdrop').addEventListener('click', (ev) => {
  if(ev.target.id === 'lb-detail-backdrop') closeLbDetail();
});

/* ---------- Ghi kết quả lên máy chủ ---------- */
function withTimeout(promise, ms){
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject({ code: 'app/timeout' }), ms);
    promise.then((v) => { clearTimeout(t); resolve(v); }, (e) => { clearTimeout(t); reject(e); });
  });
}
function loadPending(){
  try{
    const list = JSON.parse(localStorage.getItem(PENDING_KEY) || '[]');
    return Array.isArray(list) ? list.filter((r) => r && r.id && r.uid) : [];
  }catch(e){ return []; }
}
function savePending(list){
  try{ localStorage.setItem(PENDING_KEY, JSON.stringify(list.slice(-50))); }catch(e){}
}
function sendResult(rec){
  const data = {
    uid: rec.uid, name: rec.name, score: rec.score, total: rec.total, pct: rec.pct, level: rec.level,
    ts: firebase.firestore.FieldValue.serverTimestamp(), // giờ do máy chủ ghi, không sửa được từ máy người dùng
  };
  // Dùng id cố định để gửi lại không tạo bản trùng
  const photo = safePhotoUrl(rec.photo);
  const ref = fbDb.collection('results').doc(rec.id);
  if(!photo) return withTimeout(ref.set(data), SEND_TIMEOUT_MS);
  // Luật Firestore cũ chưa cho phép trường "photo": nếu bị từ chối thì ghi lại không kèm ảnh.
  return withTimeout(ref.set(Object.assign({ photo }, data)), SEND_TIMEOUT_MS).catch((e) => {
    if(e && e.code === 'permission-denied') return withTimeout(ref.set(data), SEND_TIMEOUT_MS);
    throw e;
  });
}

async function submitLeaderboardEntry(entry){
  if(!session || !fbDb) return;
  const rec = {
    id: `${session.uid}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    uid: session.uid,
    name: entry.anon ? ANON_NAME : session.name,
    photo: entry.anon ? '' : (session.photo || ''),
    score: entry.score,
    total: entry.total,
    pct: entry.pct,
    level: String(entry.category || '').slice(0, 60),
  };
  try{
    await sendResult(rec);
    lbInvalidate();
    showToast(entry.anon ? 'Đã ghi kết quả ẩn danh vào bảng xếp hạng.' : 'Đã ghi kết quả vào bảng xếp hạng.');
  }catch(e){
    if(e && e.code === 'permission-denied'){
      showToast('Không ghi được điểm: tài khoản không còn quyền.');
      return;
    }
    const p = loadPending(); p.push(rec); savePending(p);
    showToast('Chưa gửi được điểm (mạng yếu?). Điểm sẽ tự gửi lại khi có mạng.');
  }
}

let flushingPending = false;
async function flushPendingResults(){
  if(flushingPending || !session || !fbDb) return;
  flushingPending = true;
  try{
    let list = loadPending();
    for(const rec of list.filter((r) => r.uid === session.uid)){
      try{
        await sendResult(rec);
      }catch(e){
        // Lỗi mạng hoặc quá thời gian: để lần sau. permission-denied: bản gốc đã được ghi hoặc hết quyền → bỏ.
        if(!(e && e.code === 'permission-denied')) break;
      }
      list = list.filter((r) => r.id !== rec.id);
      savePending(list);
    }
    lbInvalidate();
  } finally {
    flushingPending = false;
  }
}
