/* ==========================================================================
   Báo cáo TIẾN ĐỘ HỌC BÀI
   - Mỗi người mỗi ngày một tài liệu Firestore `learn_daily/{uid}_{YYYY-MM-DD}`:
     số câu Học / Luyện / Thi đã trả lời, số câu đúng, số câu mới thuộc,
     tổng số câu đã thuộc, thời gian học (giây); thêm `cat` (số câu / số đúng theo chủ đề)
     và `wrong` (số lần trả lời sai theo mã câu) để quản lý xem báo cáo theo chủ đề.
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
  // Mã chủ đề không dấu dùng làm khoá trong Firestore (tên chủ đề có dấu, dấu &)
  const catKey = (c) => String(c || 'Khác').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 40) || 'khac';
  const catName = (k) => { const all = typeof CATEGORIES !== 'undefined' ? CATEGORIES : []; return all.find((c) => catKey(c) === k) || k; };
  const qidOk = (id) => typeof id === 'string' && /^[A-Za-z0-9_-]{1,60}$/.test(id);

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
  function answer(mode, ok, q){
    const now = Date.now();
    const sec = lastAt && now - lastAt < 10 * 60000 ? Math.min(120, Math.round((now - lastAt) / 1000)) : 30;
    lastAt = now;
    const f = { sec }; f[mode + 'N'] = 1; if(ok) f[mode + 'Ok'] = 1;
    bump(f);
    if(q) bumpTopic(q, ok);
  }
  // Theo chủ đề và câu sai: để riêng trong r.cat / r.wrong
  function bumpTopic(q, ok){
    const s = me(); if(!s) return;
    const all = loadPend(), k = `${s.uid}|${dayKey(new Date())}`;
    const r = all[k] || (all[k] = {});
    const ck = catKey(q.category);
    const c = (r.cat = r.cat || {})[ck] || (r.cat[ck] = [0, 0]);
    c[0]++; if(ok) c[1]++;
    if(!ok && qidOk(q.id)){ r.wrong = r.wrong || {}; r.wrong[q.id] = (r.wrong[q.id] || 0) + 1; }
    savePend(all);
  }
  function learned(){ bump({ newL: 1 }); }

  /* ---------- Gửi lên Firestore ---------- */
  // Chống đếm đôi: trước khi ghi, lấy phần chờ gửi ra khỏi bộ nhớ máy (giữ một bản "đang gửi" trong biến).
  // - Ghi xong: bỏ bản đang gửi.
  // - Bị từ chối thật (SDK báo lỗi, ví dụ permission-denied): lần ghi đó không được áp dụng → cộng trả lại vào phần chờ gửi.
  // - Quá 15 giây chưa có kết quả: SDK vẫn giữ lần ghi trong hàng đợi và tự gửi khi mạng ổn, nên KHÔNG gửi lại phần đó
  //   (chấp nhận nguy cơ mất ít số liệu nếu đóng app trước khi SDK gửi được, còn hơn cộng hai lần).
  let flushing = false, rulesMissing = false, topicDenied = false;   // topicDenied: luật Firestore cũ chưa nhận cat/wrong
  let TIMEOUT = 15000;
  function addBack(k, r){
    const cur = loadPend(), t = cur[k] || (cur[k] = {});
    for(const f of F) if(r[f]) t[f] = (t[f] || 0) + r[f];
    if(r.cat) for(const ck in r.cat){ const c = (t.cat = t.cat || {})[ck] || (t.cat[ck] = [0, 0]); c[0] += r.cat[ck][0] || 0; c[1] += r.cat[ck][1] || 0; }
    if(r.wrong) for(const id in r.wrong){ t.wrong = t.wrong || {}; t.wrong[id] = (t.wrong[id] || 0) + r.wrong[id]; }
    savePend(cur);
  }
  async function flush(){
    const d = db(), s = me(); if(flushing || !d || !s || rulesMissing) return;
    if(typeof navigator !== 'undefined' && navigator.onLine === false) return;   // mất mạng: giữ số liệu trên máy, có mạng lại thì gửi (sự kiện online)
    const keys = Object.keys(loadPend()).filter((k) => k.startsWith(s.uid + '|'));
    if(!keys.length) return;
    flushing = true;
    const total = typeof loadLearned === 'function' ? loadLearned().size : 0;
    try{
      for(const k of keys){
        // lấy ra và xoá phần chờ gửi của ngày này; câu trả lời mới trong lúc gửi sẽ vào một phần chờ gửi mới
        const cur = loadPend(), r = cur[k]; if(!r) continue;
        delete cur[k]; savePend(cur);
        const day = k.split('|')[1];
        const data = { uid: s.uid, name: String(s.name || '').slice(0, 80), email: String(s.email || '').slice(0, 120), day, totalL: Math.min(total, 100000), ts: firebase.firestore.FieldValue.serverTimestamp() };
        const inc = (v) => firebase.firestore.FieldValue.increment(Math.max(0, Math.round(v || 0)));
        for(const f of F) data[f] = inc(r[f]);
        const extra = {};
        if(r.cat && Object.keys(r.cat).length){ extra.cat = {}; for(const ck in r.cat) extra.cat[ck] = { n: inc(r.cat[ck][0]), ok: inc(r.cat[ck][1]) }; }
        if(r.wrong && Object.keys(r.wrong).length){ extra.wrong = {}; for(const id in r.wrong) if(qidOk(id)) extra.wrong[id] = inc(r.wrong[id]); }
        const put = (obj) => Promise.race([d.collection(COL).doc(`${s.uid}_${day}`).set(obj, { merge: true }), new Promise((_, no) => setTimeout(() => no(Object.assign(new Error('timeout'), { code: 'timeout' })), TIMEOUT))]);
        try{
          if(!topicDenied && (extra.cat || extra.wrong)){
            try{ await put(Object.assign({}, data, extra)); }
            catch(e){
              if(!(e && e.code === 'permission-denied')) throw e;
              topicDenied = true; await put(data);   // luật cũ: vẫn ghi phần tiến độ, bỏ phần chủ đề
            }
          } else await put(data);
        }catch(e){
          if(e && e.code === 'timeout') break;   // SDK còn giữ lần ghi này: không cộng trả lại, dừng lượt gửi (mạng chậm)
          addBack(k, r); throw e;                // bị từ chối thật: số liệu chưa lên máy chủ, giữ lại để gửi lần sau
        }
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
      if(!o){ o = { uid: r.uid, name: r.name, email: r.email || '', days: new Set(), totalL: 0, lastDay: '', cat: {} }; F.forEach((f) => { o[f] = 0; }); by.set(r.uid, o); }
      F.forEach((f) => { o[f] += +r[f] || 0; });
      if(r.cat && typeof r.cat === 'object') for(const ck in r.cat){ const v = r.cat[ck] || {}; const t = o.cat[ck] || (o.cat[ck] = { n: 0, ok: 0 }); t.n += +v.n || 0; t.ok += +v.ok || 0; }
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
      ${topicHtml(rows, people)}
      <p class="form-hint">Học = phần Học (không tính giờ); Luyện = làm bài trắc nghiệm; Thi = bài thi. "Đã thuộc" là tổng số câu người đó đã trả lời đúng ở phần Học tính đến ngày học cuối của kỳ. Thời gian tính theo khoảng cách giữa các câu trả lời (tối đa 2 phút mỗi câu). Chỉ ghi nhận từ phiên bản này trở đi.</p>`;
  }
  /* ---------- Theo chủ đề và câu sai nhiều nhất ---------- */
  let lastWrong = [];
  function topicHtml(rows, people){
    const tot = {};
    people.forEach((p) => { for(const ck in p.cat){ const t = tot[ck] || (tot[ck] = { n: 0, ok: 0 }); t.n += p.cat[ck].n; t.ok += p.cat[ck].ok; } });
    const keys = Object.keys(tot).filter((k) => tot[k].n > 0);
    if(!keys.length) return '<p class="form-hint">📊 Báo cáo theo chủ đề và câu sai nhiều nhất: chưa có số liệu trong kỳ này. Số liệu bắt đầu ghi từ bản cập nhật này, sau khi dán luật Firestore mới.</p>';
    const rate = (t) => t.n ? t.ok / t.n : 1;
    keys.sort((a, b) => rate(tot[a]) - rate(tot[b]));
    const MIN = 5;   // cần ít nhất 5 câu mới xét là yếu
    const weakest = (ck) => { let best = null; people.forEach((p) => { const t = p.cat[ck]; if(t && t.n >= MIN && (!best || rate(t) < rate(best.t))) best = { p, t }; }); return best; };
    const catTbl = `<div class="pb-tbl-wrap"><table class="pb-tbl pg-tbl"><tr><th>Chủ đề</th><th>Số câu</th><th>Đúng</th><th>Thấp nhất (từ ${MIN} câu)</th></tr>
      ${keys.map((ck) => { const t = tot[ck], w = weakest(ck); return `<tr><td>${esc(catName(ck))}</td><td>${t.n}</td><td>${pctOk(t.ok, t.n)}</td><td>${w ? `${esc(w.p.name || w.p.email || 'Ẩn danh')} · ${pctOk(w.t.ok, w.t.n)}` : '—'}</td></tr>`; }).join('')}</table></div>`;
    const perPerson = people.map((p) => {
      const ks = Object.keys(p.cat).filter((ck) => p.cat[ck].n >= MIN).sort((a, b) => rate(p.cat[a]) - rate(p.cat[b])).slice(0, 3);
      if(!ks.length) return '';
      return `<li><b>${esc(p.name || p.email || 'Ẩn danh')}</b>: ${ks.map((ck) => `${esc(catName(ck))} ${pctOk(p.cat[ck].ok, p.cat[ck].n)} (${p.cat[ck].n} câu)`).join(' · ')}</li>`;
    }).join('');
    // câu sai nhiều nhất
    const wr = {};
    rows.forEach((r) => { if(r.wrong && typeof r.wrong === 'object') for(const id in r.wrong){ const n = +r.wrong[id] || 0; if(!n) continue; const o = wr[id] || (wr[id] = { id, n: 0, who: new Set() }); o.n += n; o.who.add(r.uid); } });
    const qs = typeof questions !== 'undefined' && Array.isArray(questions) ? questions : [];
    const byId = new Map(qs.map((q) => [q.id, q]));
    lastWrong = Object.values(wr).sort((a, b) => (b.n - a.n) || (b.who.size - a.who.size)).slice(0, 20).map((o) => { const q = byId.get(o.id); return { id: o.id, n: o.n, people: o.who.size, q: q ? q.question : '(câu đã xoá)', cat: q ? q.category : '', ans: q ? q.options[q.correct] : '' }; });
    const cut = (t, n) => t.length > n ? t.slice(0, n - 1) + '…' : t;
    const wrongList = lastWrong.length ? `<ol class="pg-wrong">${lastWrong.map((w) => `<li><span>${esc(cut(w.q, 150))}</span><small>${esc(w.cat || '')} · sai ${w.n} lần · ${w.people} người · đáp án đúng: ${esc(cut(w.ans, 80))}</small></li>`).join('')}</ol>` : '<p class="form-hint">Chưa có câu nào bị trả lời sai trong kỳ.</p>';
    return `<h4 style="margin:18px 0 6px;">📊 Tỉ lệ đúng theo chủ đề</h4>${catTbl}
      ${perPerson ? `<details style="margin:8px 0;"><summary>Chủ đề yếu nhất của từng người</summary><ul class="pg-weak">${perPerson}</ul></details>` : ''}
      <h4 style="margin:18px 0 6px;">❌ ${lastWrong.length >= 20 ? '20' : lastWrong.length} câu bị sai nhiều nhất trong kỳ</h4>${wrongList}
      <button type="button" class="secondary" style="width:100%;" onclick="Progress.csvTopic()">⬇ Xuất Excel (CSV) theo chủ đề và câu sai</button>
      <p class="form-hint">Tính trên mọi câu trả lời ở Học, Luyện và Thi. Xem theo Tháng để có danh sách câu sai nhiều nhất trong tháng.</p>`;
  }
  function download(lines, name){
    const q = (v) => { v = String(v == null ? '' : v); if(/^[=+\-@]/.test(v)) v = "'" + v; return /[",\n;]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v; };
    const blob = new Blob(['\ufeff' + lines.map((l) => l.map(q).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `${name}-${lastLabel.replace(/[^\p{L}\p{N}]+/gu, '-')}.csv`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  function csvTopic(){
    const all = typeof CATEGORIES !== 'undefined' ? CATEGORIES.slice() : [];
    const used = new Set(); lastRows.forEach((p) => Object.keys(p.cat || {}).forEach((ck) => used.add(ck)));
    const cks = all.map(catKey).filter((k) => used.has(k)).concat([...used].filter((k) => !all.map(catKey).includes(k)));
    const head = ['Thành viên', 'Email'].concat(...cks.map((ck) => [catName(ck) + ' (số câu)', catName(ck) + ' (% đúng)']));
    const lines = [head].concat(lastRows.map((p) => [p.name, p.email].concat(...cks.map((ck) => { const t = (p.cat || {})[ck]; return t && t.n ? [t.n, Math.round(t.ok / t.n * 100)] : ['', '']; }))));
    lines.push([]); lines.push(['Câu bị sai nhiều nhất', 'Chủ đề', 'Số lần sai', 'Số người sai', 'Đáp án đúng', 'Mã câu']);
    lastWrong.forEach((w) => lines.push([w.q, w.cat, w.n, w.people, w.ans, w.id]));
    download(lines, 'theo-chu-de');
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

  /* ---------- Số liệu của chính mình theo từng ngày (cửa sổ kết quả học, diemdanh.js) ----------
     Đọc thẳng từng tài liệu của những ngày đã học, cộng phần chưa gửi. Ngày không có số liệu thì trả null. */
  async function mineDays(list){
    const s = me(); if(!s) return {};
    const out = {};
    await Promise.all(list.map(async (day) => {
      let r = null;
      try{ const snap = db() ? await db().collection(COL).doc(`${s.uid}_${day}`).get() : null; if(snap && snap.exists) r = snap.data(); }catch(e){}
      const p = loadPend()[`${s.uid}|${day}`];
      if(!r && !p){ out[day] = null; return; }
      const v = (f) => (+(r && r[f]) || 0) + (+(p && p[f]) || 0);
      out[day] = { n: v('learnN') + v('quizN') + v('examN'), ok: v('learnOk') + v('quizOk') + v('examOk'), sec: v('sec'), newL: v('newL') };
    }));
    return out;
  }

  window.Progress = {
    mineDays, fmtDur, answer, learned, flush, renderMine, renderAdmin, csv, csvTopic, catKey,
    _setTimeout(ms){ TIMEOUT = ms; },   // chỉ dùng khi kiểm thử
    setRange(r){ range = r; offset = 0; renderAdmin(); },
    shift(n){ offset = Math.min(0, offset + n); renderAdmin(); }
  };
})();
