/* ==========================================================================
   Kho TIẾN ĐỘ HỌC theo tài khoản: câu đã thuộc, câu sai, câu đánh dấu ⭐,
   lịch ôn 1–3–7 ngày, lộ trình nhân viên mới, thống kê chuỗi ngày học.
   - Trên máy: localStorage `hmt-study-<uid>` (dùng được khi mất mạng).
   - Trên tài khoản: Firestore `user_state/<uid>`; đăng nhập máy nào cũng thấy lại.
     Hai máy cùng học thì GỘP: mỗi câu lấy lần cập nhật mới nhất, thống kê cộng theo từng máy.
   Mỗi câu lưu gọn [cờ, bậc ôn, ngày đến hạn, giây cập nhật]; cờ: 1 đã thuộc, 2 đang sai, 4 đánh dấu.
   Nạp trước app.js; app.js, path.js chỉ gọi qua window.Study.
   ========================================================================== */
(function(){
  const COL = 'user_state', LEARNED = 1, WRONG = 2, STAR = 4;
  const STEP = [0, 1, 3, 7];                       // bậc ôn 1, 2, 3 → số ngày chờ
  const me = () => (typeof session !== 'undefined' && session) ? session : null;
  const db = () => (typeof fbDb !== 'undefined' && fbDb) ? fbDb : null;
  const uidNow = () => (me() && me().uid) || 'guest';
  const keyOf = (uid) => 'hmt-study-' + uid;
  const alias = (id) => { id = String(id); return (typeof QUESTION_ALIAS !== 'undefined' && QUESTION_ALIAS[id]) || id; };
  const today = () => { const d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000); };
  const now = () => Math.floor(Date.now() / 1000);
  const readJson = (k) => { try{ return JSON.parse(localStorage.getItem(k) || 'null'); }catch(e){ return null; } };
  const isObj = (o) => !!o && typeof o === 'object' && !Array.isArray(o);

  let devId = '';
  function device(){
    if(devId) return devId;
    try{ devId = localStorage.getItem('hmt-dev') || ''; }catch(e){}
    if(!/^[a-z0-9]{6,20}$/.test(devId)){
      devId = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      try{ localStorage.setItem('hmt-dev', devId); }catch(e){}
    }
    return devId;
  }

  /* ---------- Đọc / ghi trên máy ---------- */
  const blank = () => ({ q: {}, s: {}, p: {}, dirty: false });
  function clean(o){
    const r = blank(); if(!isObj(o)) return r;
    if(isObj(o.q)) for(const id in o.q){
      const e = o.q[id]; if(!Array.isArray(e) || e.length !== 4 || !e.every(Number.isFinite)) continue;
      const k = alias(id); r.q[k] = r.q[k] ? pick(r.q[k], e) : e.slice();
    }
    if(isObj(o.s)) for(const d in o.s){ const v = o.s[d]; if(isObj(v) && isObj(v.cats) && Array.isArray(v.days)) r.s[d] = { cats: v.cats, days: v.days, n: +v.n || 0, c: +v.c || 0 }; }
    if(isObj(o.p)) for(const k in o.p) if(Number.isFinite(o.p[k])) r.p[k] = o.p[k];
    r.dirty = !!o.dirty;
    return r;
  }
  // Bản cũ lưu từng danh sách riêng trên máy: chuyển sang một lần (giữ nguyên dữ liệu cũ, không xoá).
  function migrate(uid){
    const r = blank(), put = (id, f) => { const k = alias(id), e = r.q[k] || (r.q[k] = [0, 0, 0, 1]); e[0] |= f; if(f === WRONG){ e[1] = 1; e[2] = today(); } };
    const list = (n) => { const a = readJson(n + uid); return Array.isArray(a) ? a : []; };
    list('hmt-learned-').forEach((id) => put(id, LEARNED));
    list('hmt-wrong-').forEach((id) => put(id, WRONG));
    list('hmt-star-').forEach((id) => put(id, STAR));
    const st = readJson('hmt-stats-' + uid);
    if(isObj(st) && isObj(st.cats) && Array.isArray(st.days)) r.s[device()] = { cats: st.cats, days: st.days, n: +st.n || 0, c: +st.c || 0 };
    r.dirty = Object.keys(r.q).length > 0 || Object.keys(r.s).length > 0;
    return r;
  }
  let mem = null, memUid = null, rev = 0;
  function state(){
    const uid = uidNow();
    if(mem && memUid === uid) return mem;
    const raw = readJson(keyOf(uid));
    mem = raw ? clean(raw) : migrate(uid); memUid = uid;
    if(!raw) write();
    return mem;
  }
  function write(){ try{ localStorage.setItem(keyOf(memUid), JSON.stringify(mem)); }catch(e){} }
  function touch(){ mem.dirty = true; rev++; write(); }
  window.addEventListener('storage', (e) => { if(e.key && e.key === keyOf(memUid)) mem = null; });   // tab khác vừa ghi

  /* ---------- Từng câu ---------- */
  function edit(id, fn){
    const s = state(), k = alias(id), e = (s.q[k] || [0, 0, 0, 0]).slice(); fn(e); e[3] = Math.max(now(), e[3] + 1); s.q[k] = e; touch();
  }
  const ids = (f) => { const q = state().q; return Object.keys(q).filter((k) => q[k][0] & f); };
  // Trả lời một câu: sai → hẹn ôn ngày mai; đúng khi ĐẾN HẠN → lên bậc (3 ngày, 7 ngày) rồi thôi ôn.
  function answered(id, ok){
    const cur = state().q[alias(id)];
    if(ok && !(cur && ((cur[0] & WRONG) || (cur[1] && cur[2] <= today())))) return;   // không có gì thay đổi
    edit(id, (e) => {
      if(!ok){ e[0] |= WRONG; e[1] = 1; e[2] = today() + STEP[1]; return; }
      e[0] &= ~WRONG;
      if(e[1] && e[2] <= today()){ if(e[1] >= 3){ e[1] = 0; e[2] = 0; } else { e[1]++; e[2] = today() + STEP[e[1]]; } }
    });
  }
  function setFlag(id, f, on){ const cur = state().q[alias(id)]; if(!!(cur && (cur[0] & f)) === !!on) return; edit(id, (e) => { if(on) e[0] |= f; else e[0] &= ~f; }); }
  function dueIds(){ const q = state().q, t = today(); return Object.keys(q).filter((k) => q[k][1] && q[k][2] <= t).sort((a, b) => q[a][2] - q[b][2]); }
  function waiting(){ const q = state().q, t = today(); return Object.keys(q).filter((k) => q[k][1] && q[k][2] > t).map((k) => ({ id: k, inDays: q[k][2] - t })); }

  /* ---------- Thống kê (cộng các máy) ---------- */
  function stats(){
    const out = { cats: {}, days: [], n: 0, c: 0 }, days = new Set(), s = state().s;
    for(const d in s){
      out.n += s[d].n; out.c += s[d].c; s[d].days.forEach((x) => days.add(x));
      for(const c in s[d].cats){ const v = s[d].cats[c], o = out.cats[c] || (out.cats[c] = { n: 0, c: 0 }); o.n += +v.n || 0; o.c += +v.c || 0; }
    }
    out.days = [...days].sort();
    return out;
  }
  function recordStat(cat, ok, day){
    const s = state(), d = device(), o = s.s[d] || (s.s[d] = { cats: {}, days: [], n: 0, c: 0 });
    const e = o.cats[cat] || (o.cats[cat] = { n: 0, c: 0 });
    e.n++; o.n++; if(ok){ e.c++; o.c++; }
    if(!o.days.includes(day)) o.days = o.days.concat(day).slice(-120);
    touch();
  }

  /* ---------- Lộ trình: 'l1-2' = ngày xong bài, 't1' = % cao nhất bài kiểm tra tuần ---------- */
  function pathGet(k){ return state().p[k]; }
  function pathSet(k, v){ const p = state().p, old = p[k]; const nv = old === undefined ? v : (k[0] === 't' ? Math.max(old, v) : Math.min(old, v)); if(nv === old) return; p[k] = nv; touch(); }

  /* ---------- Điểm danh: khoá 'd20261230' trong p = phút trong ngày lúc mở app lần đầu (hai máy thì lấy giờ sớm hơn) ----------
     Giữ ATT_KEEP ngày gần nhất để p không vượt 5000 ký tự (firestore.rules). */
  const ATT_KEEP = 200, ATT = /^d\d{8}$/;
  const attKey = (day) => 'd' + day.replace(/-/g, '');
  function trimAttend(p){ const ks = Object.keys(p).filter((k) => ATT.test(k)).sort(); ks.slice(0, Math.max(0, ks.length - ATT_KEEP)).forEach((k) => { delete p[k]; }); return p; }
  function attendMark(day, min){ const p = state().p, k = attKey(day); if(p[k] !== undefined) return false; p[k] = min; trimAttend(p); touch(); return true; }
  function attendAt(day){ return state().p[attKey(day)]; }
  // Ngày có mặt = ngày đã điểm danh + ngày đã học (trước khi có điểm danh, ai học hôm đó tức là có mở app)
  function attendDays(){
    const days = new Set(stats().days);
    Object.keys(state().p).forEach((k) => { if(ATT.test(k)) days.add(`${k.slice(1, 5)}-${k.slice(5, 7)}-${k.slice(7)}`); });
    return [...days].sort();
  }

  /* ---------- Gộp hai bản ---------- */
  function pick(a, b){
    if(a[3] !== b[3]) return (a[3] > b[3] ? a : b).slice();
    const due = [a, b].filter((e) => e[1]).sort((x, y) => (x[2] - y[2]) || (x[1] - y[1]))[0];
    return [a[0] | b[0], due ? due[1] : 0, due ? due[2] : 0, a[3]];
  }
  function merge(a, b){
    const r = blank();
    for(const o of [a, b]){
      for(const k in o.q) r.q[k] = r.q[k] ? pick(r.q[k], o.q[k]) : o.q[k];
      for(const d in o.s) if(!r.s[d] || o.s[d].n > r.s[d].n) r.s[d] = o.s[d];
      for(const k in o.p) r.p[k] = r.p[k] === undefined ? o.p[k] : (k[0] === 't' ? Math.max(r.p[k], o.p[k]) : Math.min(r.p[k], o.p[k]));
    }
    trimAttend(r.p);
    return r;
  }

  /* ---------- Đồng bộ với tài khoản ---------- */
  let busy = false, status = 'local', syncedAt = 0, pulledUid = null;
  const parse = (t) => { try{ return JSON.parse(t); }catch(e){ return {}; } };
  let running = null;
  function sync(){ return running || (running = syncOnce().finally(() => { running = null; })); }   // gọi chồng: chờ chung lượt đang chạy
  async function syncOnce(){
    const d = db(), s = me(); if(busy || !d || !s) return;
    if(!state().dirty && pulledUid === s.uid) return;
    busy = true; const uid = s.uid, startRev = rev, ref = d.collection(COL).doc(uid);
    const run = d.runTransaction(async (tx) => {
      const snap = await tx.get(ref), r = snap.exists ? snap.data() : null;
      const remote = r ? clean({ q: parse(r.q), s: parse(r.s), p: parse(r.p) }) : blank();
      const m = merge(remote, state());
      const out = { q: JSON.stringify(m.q), s: JSON.stringify(m.s), p: JSON.stringify(m.p) };
      if(uidNow() !== uid) throw new Error('đổi tài khoản');
      if(!r || r.q !== out.q || r.s !== out.s || r.p !== out.p) tx.set(ref, Object.assign({ v: 1, ts: firebase.firestore.FieldValue.serverTimestamp() }, out));
      return m;
    });
    try{
      const got = await Promise.race([run, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 15000))]);
      if(uidNow() !== uid) return;
      const still = rev !== startRev;            // vừa trả lời thêm trong lúc gửi
      const m = merge(got, state()); m.dirty = still; mem = m; memUid = uid; write();
      status = 'ok'; syncedAt = Date.now(); pulledUid = uid;
      refresh();
    }catch(e){ if(uidNow() === uid) status = (e && e.code === 'permission-denied') ? 'rules' : 'offline'; renderStatus(); }
    finally{ busy = false; }
  }
  function refresh(){
    renderStatus();
    const play = document.getElementById('quiz-play'); if(play && play.style.display === 'block') return;   // đang làm bài thì không vẽ lại
    try{ if(typeof renderLearnBox === 'function') renderLearnBox(); if(typeof updateWrongButton === 'function') updateWrongButton(); if(typeof renderStatsPanel === 'function') renderStatsPanel(); }catch(e){}
  }
  function renderStatus(){
    const el = document.getElementById('study-sync'); if(!el) return;
    el.textContent = status === 'ok' ? `☁ Tiến độ đã lưu vào tài khoản lúc ${new Date(syncedAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}. Đổi điện thoại, đăng nhập lại là thấy.`
      : status === 'rules' ? '⚠ Tiến độ mới lưu trên máy này: quản trị viên cần dán luật Firestore mới (xem HUONG_DAN.md, mục 3).'
      : status === 'offline' ? '📱 Tiến độ đang lưu trên máy này, sẽ tự gửi lên tài khoản khi có mạng.' : '';
  }
  setInterval(() => { if(status !== 'rules') sync(); }, 90000);
  document.addEventListener('visibilitychange', () => { if(document.visibilityState === 'visible' && Date.now() - syncedAt > 20 * 60000) pulledUid = null;   // mở lại app: lấy phần học trên máy khác
    sync(); });
  window.addEventListener('online', sync);

  window.Study = {
    learned: () => new Set(ids(LEARNED)), setLearned: (id, on) => setFlag(id, LEARNED, on),
    wrong: () => ids(WRONG), answered,
    stars: () => ids(STAR), setStar: (id, on) => setFlag(id, STAR, on),
    dueIds, waiting, stats, recordStat, pathGet, pathSet, attendMark, attendAt, attendDays, today, alias, sync, renderStatus, merge,
  };
})();
