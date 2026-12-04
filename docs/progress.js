/* ==========================================================================
   Báo cáo TIẾN ĐỘ HỌC BÀI
   - Mỗi người mỗi ngày một tài liệu Firestore `learn_daily/{uid}_{YYYY-MM-DD}`:
     số câu Học / Luyện / Thi đã trả lời, số câu đúng, số câu mới thuộc,
     tổng số câu đã thuộc, thời gian học (giây).
   - Ghi dồn trên máy rồi gửi khi xong lượt, khi rời app và mỗi phút (nếu có thay đổi);
     dùng increment nên học trên 2 máy vẫn cộng đúng.
   - Quản trị viên xem báo cáo theo Ngày / Tuần / Tháng ở tab Quản trị → Tài khoản,
     có xuất CSV. Nhân viên chỉ xem được tiến độ của chính mình (tab Học).
   ========================================================================== */
(function(){
  const COL = 'learn_daily', PEND = 'hmt-prog-pend';
  const F = ['learnN', 'learnOk', 'quizN', 'quizOk', 'examN', 'examOk', 'newL', 'sec'];
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const db = () => (typeof fbDb !== 'undefined' && fbDb) ? fbDb : null;
  const me = () => (typeof session !== 'undefined' && session) ? session : null;
  const p2 = (n) => String(n).padStart(2, '0');
  const dayKey = (d) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
  const dmy = (k) => { const [y, m, d] = k.split('-'); return `${d}/${m}`; };
  const fmtDur = (s) => { s = Math.round(s / 60); return s < 60 ? `${s} phút` : `${Math.floor(s / 60)} giờ ${p2(s % 60)}`; };
  const pctOk = (ok, n) => n ? Math.round(ok / n * 100) + '%' : '—';

  /* ---------- Ghi nhận trên máy ---------- */
  function loadPend(){ try{ const o = JSON.parse(localStorage.getItem(PEND) || '{}'); return o && typeof o === 'object' ? o : {}; }catch(e){ return {}; } }
  function savePend(o){ try{ localStorage.setItem(PEND, JSON.stringify(o)); }catch(e){} }
  let lastAt = 0;
  function bump(fields){
    const s = me(); if(!s) return;
    const all = loadPend(), k = `${s.uid}|${dayKey(new Date())}`;
    const r = all[k] || (all[k] = {});
    for(const f in fields) r[f] = (r[f] || 0) + fields[f];
    savePend(all);
  }
  // mode: 'learn' | 'quiz' | 'exam'
  function answer(mode, ok){
    const now = Date.now();
    const sec = lastAt && now - lastAt < 10 * 60000 ? Math.min(120, Math.round((now - lastAt) / 1000)) : 30;
    lastAt = now;
    const f = { sec }; f[mode + 'N'] = 1; if(ok) f[mode + 'Ok'] = 1;
    bump(f);
  }
  function learned(){ bump({ newL: 1 }); }

  /* ---------- Gửi lên Firestore ---------- */
  let flushing = false, rulesMissing = false;
  async function flush(){
    const d = db(), s = me(); if(flushing || !d || !s || rulesMissing) return;
    const all = loadPend(), keys = Object.keys(all).filter((k) => k.startsWith(s.uid + '|'));
    if(!keys.length) return;
    flushing = true;
    const total = typeof loadLearned === 'function' ? loadLearned().size : 0;
    try{
      for(const k of keys){
        const day = k.split('|')[1], r = all[k];
        const data = { uid: s.uid, name: String(s.name || '').slice(0, 80), email: String(s.email || '').slice(0, 120), day, totalL: Math.min(total, 100000), ts: firebase.firestore.FieldValue.serverTimestamp() };
        for(const f of F) data[f] = firebase.firestore.FieldValue.increment(Math.max(0, Math.round(r[f] || 0)));
        await Promise.race([d.collection(COL).doc(`${s.uid}_${day}`).set(data, { merge: true }), new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 15000))]);
        const cur = loadPend(); delete cur[k]; savePend(cur);
      }
    }catch(e){ if(e && e.code === 'permission-denied') rulesMissing = true; }
    finally{ flushing = false; }
  }
  setInterval(flush, 60000);
  document.addEventListener('visibilitychange', () => { if(document.visibilityState === 'hidden') flush(); });
  window.addEventListener('online', flush);

  /* ---------- Kỳ báo cáo ---------- */
  let range = 'week', offset = 0, cache = {}, lastRows = [], lastLabel = '';
  function period(){
    const t = new Date(); t.setHours(0, 0, 0, 0);
    let a, b, label;
    if(range === 'day'){ a = new Date(t); a.setDate(a.getDate() + offset); b = new Date(a); label = (offset === 0 ? 'Hôm nay · ' : offset === -1 ? 'Hôm qua · ' : '') + a.toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' }); }
    else if(range === 'week'){ a = new Date(t); a.setDate(a.getDate() - ((a.getDay() + 6) % 7) + offset * 7); b = new Date(a); b.setDate(b.getDate() + 6); label = `Tuần ${dmy(dayKey(a))} – ${dmy(dayKey(b))}/${b.getFullYear()}`; }
    else { a = new Date(t.getFullYear(), t.getMonth() + offset, 1); b = new Date(a.getFullYear(), a.getMonth() + 1, 0); label = `Tháng ${a.getMonth() + 1}/${a.getFullYear()}`; }
    return { from: dayKey(a), to: dayKey(b), a, b, label };
  }
  function days(a, b){ const out = []; const d = new Date(a); while(d <= b){ out.push(dayKey(d)); d.setDate(d.getDate() + 1); } return out; }

  /* ---------- Báo cáo cho quản trị viên ---------- */
  async function fetchRange(from, to){
    const key = from + to, hit = cache[key];
    if(hit && Date.now() - hit.at < 60000) return hit.rows;
    const snap = await db().collection(COL).where('day', '>=', from).where('day', '<=', to).limit(5000).get();
    const rows = snap.docs.map((x) => x.data());
    cache[key] = { at: Date.now(), rows };
    return rows;
  }
  function aggregate(rows){
    const by = new Map();
    for(const r of rows){
      let o = by.get(r.uid);
      if(!o){ o = { uid: r.uid, name: r.name, email: r.email || '', days: new Set(), totalL: 0, lastDay: '' }; F.forEach((f) => { o[f] = 0; }); by.set(r.uid, o); }
      F.forEach((f) => { o[f] += +r[f] || 0; });
      o.days.add(r.day);
      if(r.day >= o.lastDay){ o.lastDay = r.day; o.totalL = +r.totalL || 0; if(r.name) o.name = r.name; }
    }
    return [...by.values()].map((o) => Object.assign(o, { n: o.learnN + o.quizN + o.examN, ok: o.learnOk + o.quizOk + o.examOk, nd: o.days.size }))
      .sort((x, y) => (y.n - x.n) || (y.sec - x.sec));
  }
  async function renderAdmin(){
    const el = document.getElementById('prog-admin'); const s = me();
    if(!el || !db() || !s || s.role !== 'admin') return;
    const P = period(); lastLabel = P.label;
    const tabs = `<div class="eb-tabs">${[['day', 'Ngày'], ['week', 'Tuần'], ['month', 'Tháng']].map(([k, t]) => `<button type="button" class="${k === range ? 'on' : ''}" onclick="Progress.setRange('${k}')">${t}</button>`).join('')}</div>
      <div class="lb-nav"><button type="button" onclick="Progress.shift(-1)" aria-label="Kỳ trước">‹</button><div class="lb-period">${esc(P.label)}</div><button type="button" onclick="Progress.shift(1)" ${offset >= 0 ? 'disabled' : ''} aria-label="Kỳ sau">›</button></div>`;
    el.innerHTML = tabs + '<p class="form-hint">Đang tải…</p>';
    let rows;
    try{ rows = await fetchRange(P.from, P.to); }
    catch(e){ el.innerHTML = tabs + `<p class="form-hint">${e && e.code === 'permission-denied' ? '⚠ Chưa đọc được: dán lại toàn bộ <b>firestore.rules</b> mới vào Firebase rồi tải lại trang.' : '⚠ Không tải được (mạng). Thử lại sau.'}</p>`; return; }
    const people = aggregate(rows); lastRows = people;
    // người trong danh sách tài khoản nhưng chưa học trong kỳ
    const seen = new Set(people.map((p) => (p.email || '').toLowerCase()));
    const idle = (typeof accountsList !== 'undefined' && Array.isArray(accountsList) ? accountsList : [])
      .filter((a) => a && a.email && a.active !== false && !seen.has(a.email.toLowerCase())).map((a) => a.name || a.email);
    const sum = (f) => people.reduce((t, p) => t + p[f], 0);
    const tot = { n: sum('n'), ok: sum('ok'), sec: sum('sec'), newL: sum('newL') };
    let chart = '';
    if(range !== 'day'){
      const ds = days(P.a, P.b), per = {}; rows.forEach((r) => { per[r.day] = (per[r.day] || 0) + (+r.learnN || 0) + (+r.quizN || 0) + (+r.examN || 0); });
      const mx = Math.max(1, ...ds.map((d) => per[d] || 0));
      chart = `<div class="pg-chart" aria-label="Số câu trả lời theo ngày">${ds.map((d) => `<span title="${dmy(d)}: ${per[d] || 0} câu"><i style="height:${Math.round((per[d] || 0) / mx * 100)}%"></i><small>${range === 'week' ? ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'][ds.indexOf(d)] : (+d.slice(8) % 5 === 1 ? +d.slice(8) : '')}</small></span>`).join('')}</div>`;
    }
    el.innerHTML = tabs + `
      <div class="pg-kpis"><div><b>${people.length}</b><small>người học</small></div><div><b>${tot.n.toLocaleString('vi-VN')}</b><small>câu đã làm</small></div><div><b>${pctOk(tot.ok, tot.n)}</b><small>đúng</small></div><div><b>${fmtDur(tot.sec)}</b><small>thời gian</small></div></div>
      ${chart}
      ${people.length ? `<div class="pb-tbl-wrap"><table class="pb-tbl pg-tbl"><tr><th>Thành viên</th>${range === 'day' ? '' : '<th>Ngày học</th>'}<th>Học</th><th>Luyện</th><th>Thi</th><th>Đúng</th><th>Mới thuộc</th><th>Đã thuộc</th><th>Thời gian</th></tr>
        ${people.map((p) => `<tr${p.uid === s.uid ? ' class="pb-on"' : ''}><td>${esc(p.name || p.email || 'Ẩn danh')}</td>${range === 'day' ? '' : `<td>${p.nd}</td>`}<td>${p.learnN}</td><td>${p.quizN}</td><td>${p.examN}</td><td>${pctOk(p.ok, p.n)}</td><td>${p.newL}</td><td>${p.totalL}</td><td>${fmtDur(p.sec)}</td></tr>`).join('')}</table></div>`
        : '<p class="form-hint">Chưa có ai học trong kỳ này.</p>'}
      ${idle.length ? `<p class="form-hint">😴 Chưa học trong kỳ (${idle.length}): ${idle.map(esc).join(', ')}</p>` : ''}
      ${people.length ? '<button type="button" class="secondary" style="width:100%;" onclick="Progress.csv()">⬇ Xuất Excel (CSV) kỳ này</button>' : ''}
      <p class="form-hint">Học = phần Học (không tính giờ); Luyện = làm bài trắc nghiệm; Thi = bài thi. "Đã thuộc" là tổng số câu người đó đã trả lời đúng ở phần Học tính đến ngày học cuối của kỳ. Thời gian tính theo khoảng cách giữa các câu trả lời (tối đa 2 phút mỗi câu). Chỉ ghi nhận từ phiên bản này trở đi.</p>`;
  }
  function csv(){
    const head = ['Thành viên', 'Email', 'Số ngày học', 'Câu Học', 'Đúng (Học)', 'Câu Luyện', 'Đúng (Luyện)', 'Câu Thi', 'Đúng (Thi)', 'Tỉ lệ đúng', 'Mới thuộc', 'Đã thuộc', 'Phút học'];
    const q = (v) => { v = String(v == null ? '' : v); if(/^[=+\-@]/.test(v)) v = "'" + v; return /[",\n;]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v; };
    const lines = [head].concat(lastRows.map((p) => [p.name, p.email, p.nd, p.learnN, p.learnOk, p.quizN, p.quizOk, p.examN, p.examOk, pctOk(p.ok, p.n), p.newL, p.totalL, Math.round(p.sec / 60)]));
    const blob = new Blob(['﻿' + lines.map((l) => l.map(q).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `tien-do-hoc-${lastLabel.replace(/[^\p{L}\p{N}]+/gu, '-')}.csv`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }

  /* ---------- Tiến độ của chính mình (tab Học) ---------- */
  async function renderMine(){
    const el = document.getElementById('prog-mine'), s = me(); if(!el) return;
    if(!s || !db()){ el.innerHTML = ''; return; }
    await flush();
    let rows = [];
    try{ const snap = await db().collection(COL).where('uid', '==', s.uid).limit(400).get(); rows = snap.docs.map((x) => x.data()); }
    catch(e){ el.innerHTML = ''; return; }
    // cộng phần chưa gửi được
    const pend = loadPend();
    Object.keys(pend).filter((k) => k.startsWith(s.uid + '|')).forEach((k) => { const day = k.split('|')[1]; let r = rows.find((x) => x.day === day); if(!r){ r = { day }; rows.push(r); } F.forEach((f) => { r[f] = (+r[f] || 0) + (pend[k][f] || 0); }); });
    const t = new Date(); t.setHours(0, 0, 0, 0);
    const w = new Date(t); w.setDate(w.getDate() - ((w.getDay() + 6) % 7));
    const m = new Date(t.getFullYear(), t.getMonth(), 1);
    const box = (title, from) => { const rs = rows.filter((r) => r.day >= dayKey(from)); const n = rs.reduce((a, r) => a + (+r.learnN || 0) + (+r.quizN || 0) + (+r.examN || 0), 0), ok = rs.reduce((a, r) => a + (+r.learnOk || 0) + (+r.quizOk || 0) + (+r.examOk || 0), 0), sec = rs.reduce((a, r) => a + (+r.sec || 0), 0), nl = rs.reduce((a, r) => a + (+r.newL || 0), 0);
      return `<div><small>${title}</small><b>${n} câu</b><small>đúng ${pctOk(ok, n)} · mới thuộc ${nl}<br>${fmtDur(sec)}${title === 'Hôm nay' ? '' : ` · ${rs.filter((r) => (+r.learnN || 0) + (+r.quizN || 0) + (+r.examN || 0) > 0).length} ngày`}</small></div>`; };
    el.innerHTML = `<h3>📈 Tiến độ của bạn</h3><div class="pg-mine">${box('Hôm nay', t)}${box('Tuần này', w)}${box('Tháng này', m)}</div>`;
  }

  window.Progress = {
    answer, learned, flush, renderMine, renderAdmin, csv,
    setRange(r){ range = r; offset = 0; renderAdmin(); },
    shift(n){ offset = Math.min(0, offset + n); renderAdmin(); }
  };
})();
