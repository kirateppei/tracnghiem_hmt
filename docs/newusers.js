/* ---------- Báo người mới đăng nhập ----------
   App mở cho mọi tài khoản Google. Khi một email CHƯA có trong danh sách Tài khoản (`allowed`) vào app,
   app ghi một tài liệu `new_users/{uid}` = {email, name, ts}. Quản trị viên đang mở app thấy số đỏ ở tab
   Quản trị ngay lúc đó, rồi chọn: Thêm vào nhân viên / Khoá / Đã xem.
   - Người dùng chỉ tạo được bản của chính mình, không đọc, không sửa (xem firestore.rules).
   - Ghi kiểu "gửi rồi thôi": không chờ, không báo lỗi, nên đăng nhập không chậm và không hỏng
     khi mất mạng hoặc khi luật mới chưa được dán.
   - Thêm hoặc khoá xong thì tài liệu được xoá; email đã có trong `allowed` không bao giờ hiện ở đây. */
window.NewUsers = (function(){
  const COL = 'new_users';
  const LIMIT = 100;
  let unsub = null;
  let rows = [];            // [{uid, email, name, ts, seen}] mới nhất trước
  let loaded = false;
  let blocked = false;      // luật chưa cho đọc (chưa dán luật mới)
  let lastCount = 0;
  const busy = new Set();

  const isAdmin = () => !!session && session.role === 'admin';
  const validEmail = (e) => typeof e === 'string' && e.length <= 120 && /^[^\s\/]+@[^\s\/]+$/.test(e);

  /* Người dùng: ghi nhận lần đăng nhập đầu. Lần sau máy chủ từ chối vì tài liệu đã có, bỏ qua là đúng. */
  function record(user){
    try{
      const email = (user.email || '').toLowerCase();
      if(!validEmail(email)) return;
      fbDb.collection(COL).doc(user.uid).set({
        email,
        name: Array.from(String(user.displayName || '')).slice(0, 40).join(''),
        ts: firebase.firestore.FieldValue.serverTimestamp(),
      }).catch(() => {});
    }catch(e){}
  }

  /* Quản trị viên: nghe trực tiếp */
  function start(){
    if(!isAdmin()) return;
    if(unsub){ refresh(); return; }
    watchAccounts();
    unsub = fbDb.collection(COL).orderBy('ts', 'desc').limit(LIMIT).onSnapshot(
      (snap) => {
        rows = snap.docs.map((d) => {
          const v = d.data({ serverTimestamps: 'estimate' });
          return { uid: d.id, email: String(v.email || ''), name: String(v.name || ''), seen: v.seen === true, ts: v.ts && v.ts.toMillis ? v.ts.toMillis() : 0 };
        }).filter((r) => validEmail(r.email));
        loaded = true; blocked = false;
        refresh();
      },
      (e) => { unsub = null; blocked = !!e && e.code === 'permission-denied'; refresh(); }
    );
  }
  function stop(){
    if(unsub){ try{ unsub(); }catch(e){} }
    unsub = null; rows = []; loaded = false; blocked = false; lastCount = 0; busy.clear();
    refresh();
  }

  /* Chưa tải xong danh sách Tài khoản thì chưa kết luận ai là người lạ */
  function pending(){
    if(!loaded || !accountsLoaded || !isAdmin()) return [];
    const known = new Set(accountsList.map((a) => a.email));
    return rows.filter((r) => !known.has(r.email));
  }

  function refresh(){
    const list = pending();
    const n = list.filter((r) => !r.seen).length;
    document.querySelectorAll('.nu-badge').forEach((b) => {
      b.textContent = n > 99 ? '99+' : String(n);
      b.classList.toggle('show', n > 0);
    });
    const tab = gid('tab-admin');
    if(tab) tab.setAttribute('aria-label', n ? `Quản trị, ${n} người mới đăng nhập` : 'Quản trị');
    if(n > lastCount){
      lastAdminView = 'accounts';      // bấm Quản trị là tới thẳng chỗ xử lý
      const newest = list.find((r) => !r.seen);
      showToast(n === 1 ? `Người mới đăng nhập: ${newest.name || newest.email}` : `${n} người mới đăng nhập, xem ở tab Quản trị`);
    }
    lastCount = n;
    draw(list, n);
  }

  const two = (x) => String(x).padStart(2, '0');
  function when(ts){
    if(!ts) return '';
    const d = new Date(ts);
    return `${two(d.getHours())}:${two(d.getMinutes())} ngày ${d.getDate()}/${d.getMonth() + 1} (${timeAgoVi(ts)})`;
  }
  function rowHtml(r){
    const off = busy.has(r.uid) ? ' disabled' : '';
    return `<div class="nu-row${r.seen ? ' seen' : ''}" data-uid="${attr(r.uid)}">
      <div class="nu-who">${avatarHtml(r.name || r.email, '', 34)}<div class="nu-txt">
        <div class="nu-name">${escapeHtml(r.name || 'Không có tên')}</div>
        <div class="nu-email">${escapeHtml(r.email)}</div>
        <div class="nu-time">Vào lần đầu ${escapeHtml(when(r.ts))}</div></div></div>
      <div class="nu-actions">
        <button class="primary" type="button" data-nu="add"${off}>Thêm vào nhân viên</button>
        <button class="secondary nu-lock" type="button" data-nu="lock"${off}>Khoá</button>
        ${r.seen ? '' : `<button class="secondary" type="button" data-nu="seen"${off}>Đã xem</button>`}
      </div>
    </div>`;
  }
  function draw(list, n){
    const card = gid('nu-card');
    if(!card) return;
    const show = isAdmin() && (blocked || list.length > 0);
    card.style.display = show ? '' : 'none';
    if(!show){ gid('nu-list').innerHTML = ''; return; }
    gid('nu-title').textContent = n ? `🔔 Người mới đăng nhập (${n})` : '🔔 Người mới đăng nhập';
    if(blocked){ gid('nu-list').innerHTML = '<p class="form-hint">Chưa xem được người mới đăng nhập (cần dán luật Firestore mới).</p>'; return; }
    const seen = list.filter((r) => r.seen);
    gid('nu-list').innerHTML = '<p class="form-hint nu-hint">Email chưa có trong danh sách. Họ vẫn làm bài được cho tới khi bạn khoá.</p>'
      + list.filter((r) => !r.seen).map(rowHtml).join('')
      + (seen.length ? `<div class="st-title">Đã xem (${seen.length})</div>` + seen.map(rowHtml).join('') : '');
  }

  async function act(uid, kind){
    const r = rows.find((x) => x.uid === uid);
    if(!r || busy.has(uid) || !isAdmin()) return;
    if(!pending().includes(r)){ refresh(); return; }   // vừa được thêm/khoá ở máy khác: không ghi đè hồ sơ đó
    busy.add(uid); draw(pending(), lastCount);
    const ref = fbDb.collection(COL).doc(uid);
    try{
      if(kind === 'seen') await ref.update({ seen: true });
      else{
        // Thêm/khoá và gỡ thông báo cùng lúc: hoặc xong cả hai, hoặc không đổi gì
        const batch = fbDb.batch();
        batch.set(fbDb.collection('allowed').doc(r.email), {
          role: 'member', active: kind !== 'lock', name: r.name.slice(0, 60).replace(/[\uD800-\uDBFF]$/, ''),
          addedAt: firebase.firestore.FieldValue.serverTimestamp(),
        });
        batch.delete(ref);
        await batch.commit();
        showToast(kind === 'lock' ? `Đã khoá ${r.email}.` : `Đã thêm ${r.email} vào nhân viên.`);
      }
    }catch(e){
      showToast('Không lưu được: ' + ((e && (e.code || e.message)) || 'lỗi không rõ'));
    }finally{
      busy.delete(uid);
      refresh();
    }
  }

  // auth.js (có gid) nạp sau file này nên ở đây gọi thẳng document
  document.getElementById('nu-list').addEventListener('click', (ev) => {
    const b = ev.target.closest('button[data-nu]');
    if(b) act(b.closest('.nu-row').dataset.uid, b.dataset.nu);
  });

  return { record, start, stop, refresh };
})();
