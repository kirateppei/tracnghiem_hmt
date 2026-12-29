/* ==========================================================================
   ĐIỂM DANH và KẾT QUẢ HỌC khi mở app
   - Lần đầu mở app trong ngày (giờ trên máy, sang ngày mới lúc 0 giờ): app tự điểm danh, hiện cửa sổ
     "Đã điểm danh" kèm lịch tháng. Đóng cửa sổ đó thì hiện "Kết quả học" với vài câu nhận xét của Nắng.
     Mở lại trong ngày thì không hiện nữa.
   - Xem lại lúc nào cũng được: khung điểm danh trên cùng màn Làm bài, hoặc số "ngày liên tiếp"
     trong "Tiến độ của bạn".
   - Lưu theo tài khoản (study.js, user_state.p), nên đổi máy vẫn còn. Mất mạng thì lưu trên máy, có mạng tự gửi.
     Không đổi luật Firestore. Chỉ chính chủ đọc được.
   - Ngày đã học trước khi có tính năng này được tính là có mặt.
   - Đang làm bài, đang chơi hoặc đang mở cửa sổ khác: vẫn điểm danh, cửa sổ chờ tới khi về màn chính.
   ========================================================================== */
window.DiemDanh = (function(){
  const el = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const me = () => (typeof session !== 'undefined' && session) ? session : null;
  const p2 = (n) => String(n).padStart(2, '0');
  const homNay = () => dayStr(new Date());
  const tuKhoa = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const soNgay = (k) => { const [y, m, d] = k.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
  const lui1 = (k, n) => { const d = tuKhoa(k); d.setDate(d.getDate() - n); return dayStr(d); };
  const THU = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const T7 = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
  const gio = (m) => `${p2(Math.floor(m / 60))}:${p2(m % 60)}`;
  const ten = () => { const s = me(); const p = String((s && s.name) || '').trim().split(/\s+/); return p[p.length - 1] || 'bạn'; };
  const pct = (ok, n) => n ? Math.round(ok / n * 100) : 0;
  const so = (n) => (+n || 0).toLocaleString('vi-VN');

  /* ---------- Lời nhận xét (tự viết): mỗi mức một túi thơ lục bát và một túi câu vui.
     Hai túi của một mức có số câu nguyên tố cùng nhau nên cặp thơ + câu vui rất lâu mới lặp lại.
     Điểm thấp thì chỉ động viên, không chê. ---------- */
  const THO = {
    gioi: [
      ['Nắng lên rọi sáng mái nhà,', 'Bạn làm bài thế, thật là quá hay.'],
      ['Đồng hồ đo đúng từng vôn,', 'Bạn làm chuẩn thế, chẳng còn chỗ chê.'],
      ['Pin đầy nhờ nắng ban mai,', 'Điểm cao nhờ bạn miệt mài sớm hôm.'],
      ['Mái tôn nắng đổ vàng mơ,', 'Điểm cao như thế, nên thơ quá trời.'],
      ['Kiến tha lâu cũng đầy hang,', 'Bạn ôn đều thế, điểm vàng đầy tay.'],
      ['Trời trong, mây trắng, gió hiền,', 'Học hay như thế, Nắng liền vỗ tay.'],
      ['Biến tần chạy mát êm ro,', 'Bạn làm bài cũng chẳng lo câu nào.'],
      ['Ốc nào siết đúng lực rồi,', 'Câu nào cũng đẹp như trời tháng ba.'],
    ],
    kha: [
      ['Mặt trời đã quá ngọn cau,', 'Còn thêm chút nữa, trước sau cũng thành.'],
      ['Dàn pin còn vướng bóng cây,', 'Tỉa vài cành nữa là đầy nắng ngay.'],
      ['Leo thang phải vững từng chân,', 'Ôn thêm chút nữa là gần đỉnh thôi.'],
      ['Cơm ngon thì phải đủ ga,', 'Điểm cao thì phải ôn qua câu nhầm.'],
      ['Đường xa đã quá nửa rồi,', 'Câu sai ôn lại, điểm trồi lên ngay.'],
      ['Nắng vàng trải khắp triền đê,', 'Bạn làm khá thế, Nắng mê lắm rồi.'],
      ['Ắc quy sạc tám phần rồi,', 'Ráng thêm hai vạch là ngồi chiếu trên.'],
      ['Trà còn nóng, chuyện còn dài,', 'Câu sai ôn lại, ngày mai đúng liền.'],
    ],
    on: [
      ['Mưa rồi nắng lại lên thôi,', 'Câu nào chưa nhớ, xem rồi nhớ ngay.'],
      ['Dây dù rối mấy cũng ra,', 'Câu dù khó mấy, xem qua cũng tường.'],
      ['Nghề nào cũng phải tập tành,', 'Sai hôm nay để mai thành thợ hay.'],
      ['Sáng nay mây kéo lưa thưa,', 'Ôn vài câu nữa là vừa nắng lên.'],
      ['Pin còn một nửa chưa sao,', 'Cắm thêm buổi nữa, đầy vào mấy hồi.'],
      ['Siết ren thì phải từ từ,', 'Học hành cũng thế, cứ như siết đều.'],
      ['Ai ơi chớ vội thở dài,', 'Nửa đường đã tới, còn vài bước thôi.'],
      ['Cà phê đắng mấy cũng mê,', 'Câu sai ôn lại, điểm về như chơi.'],
    ],
    len: [
      ['Hạt mầm ngủ dưới đất nâu,', 'Tưới thêm chút nắng, ít lâu thành vườn.'],
      ['Đầu nào cũng có chông gai,', 'Hôm nay mở lối, ngày mai đường bằng.'],
      ['Trời còn lúc nắng lúc râm,', 'Ai mà chẳng có câu nhầm, lo chi.'],
      ['Mặt trời cũng mọc từ từ,', 'Mình ôn từng chút, chần chừ mà chi.'],
      ['Thang cao bước một bước hai,', 'Nắng đi cùng bạn, sợ ai bây giờ.'],
      ['Sai thì ta học lại thôi,', 'Thợ nào mà chẳng có hồi mới vô.'],
      ['Đèn vàng chưa phải lỗi đâu,', 'Chờ thêm chút nữa, lát sau xanh liền.'],
    ],
    nghi: [
      ['Bao ngày vắng bóng người quen,', 'Mái nhà Nắng vẫn bật đèn chờ ai.'],
      ['Tấm pin lâu chẳng ai lau,', 'Vào ôn vài phút, sáng mau lại liền.'],
      ['Nắng ngồi đếm lá vàng rơi,', 'Đếm xong lại hỏi: bạn ơi, học chưa?'],
      ['Biến tần ngủ mấy hôm rồi,', 'Mời vào khởi động, mình ngồi ôn chung.'],
      ['Công trình dẫu bận trăm bề,', 'Năm câu mỗi bữa, nhớ về với nhau.'],
      ['Trăng còn có lúc khuyết tròn,', 'Nghỉ rồi học tiếp, vẫn còn kịp thôi.'],
    ],
    moi: [
      ['Nhà ta vừa có người vào,', 'Nắng mừng vẫy lá, xin chào bạn nha.'],
      ['Đường dài khởi bước đầu tiên,', 'Mười câu thử sức, có phiền gì đâu.'],
      ['Tấm pin mới gắn sáng choang,', 'Giờ mình chạy thử, nắng đang ngập tràn.'],
      ['Trang đầu vẫn trắng như mây,', 'Làm đôi câu nhé, ghi ngay điểm đầu.'],
    ],
  };
  const VUI = {
    gioi: [
      (d) => `Đúng ${d.pct}%. Biến tần mà đạt cỡ này là hãng đem đi quảng cáo rồi.`,
      (d) => `${d.pct}% đúng. Câu hỏi bắt đầu sợ bạn rồi đó.`,
      (d) => d.n > d.ok ? `Làm ${so(d.n)} câu mà sai có ${so(d.n - d.ok)}. Chắc sai cho đề đỡ tủi.` : `${so(d.n)} câu, không sai câu nào. Ngân hàng câu hỏi xin phép về ôn lại.`,
      () => 'Phong độ này đem sạc được cả dàn pin lưu trữ.',
      () => 'Nắng soi mãi mà chưa thấy chỗ nào để chê.',
      () => 'Điểm đẹp thế này, nhớ chụp màn hình gửi về khoe nhà.',
      (d) => `Tỉ lệ đúng ${d.pct}%, cao hơn cả mái nhà ba tầng.`,
    ],
    kha: [
      (d) => `${d.pct}% đúng, ngon như ly cà phê sữa đá, thêm chút đường nữa là chuẩn vị.`,
      (d) => `Còn ${100 - d.pct}% nữa là chạm đỉnh. Thang dựng sẵn rồi, nhớ đeo dây an toàn.`,
      (d) => `Đúng ${so(d.ok)} trên ${so(d.n)} câu. Mấy câu còn lại chắc đang trốn sau tấm pin.`,
      () => 'Phong độ ổn định như điện áp lưới một ngày đẹp trời.',
      () => 'Nắng chấm: đẹp. Ôn thêm câu sai nữa là rất đẹp.',
      () => 'Bạn với câu dễ là bạn thân, với câu khó thì mới quen thôi.',
      (d) => `${d.pct}% rồi, bảng xếp hạng sắp phải kê thêm ghế cho bạn.`,
    ],
    on: [
      (d) => `${d.pct}% đúng, bình nước đã quá nửa. Rót thêm chút nữa là đầy.`,
      () => 'Câu sai không đáng sợ, nó chỉ là câu đúng chưa kịp thay đồ.',
      (d) => `Đúng ${so(d.ok)} câu là có ${so(d.ok)} câu để khoe. Mai mình khoe tiếp.`,
      () => 'Trời hơi nhiều mây mà sản lượng vậy là được rồi.',
      () => 'Mấy câu khó chỉ giỏi làm mặt lạnh, gặp lần hai là quen ngay.',
      () => 'Bạn đang đi lên từ từ, giống đồ thị sản lượng lúc 8 giờ sáng.',
      () => 'Ôn lại câu sai một lượt, lần sau gặp cứ chào nó như hàng xóm.',
    ],
    len: [
      (d) => `Chịu ngồi làm ${so(d.n)} câu là đáng khen rồi. Điểm sẽ theo sau.`,
      () => 'Nắng đọc đề mà còn toát mồ hôi, nên bạn cứ thong thả.',
      () => 'Mỗi câu sai lúc luyện là một câu khỏi sai lúc làm thật.',
      () => 'Sáng nào dàn pin cũng khởi động từ số không, rồi trưa là chạy hết công suất.',
      () => 'Đọc phần Giải thích của vài câu sai thôi, lần tới khác liền.',
      () => 'Nắng đứng về phe bạn. Mấy câu khó kia để Nắng nói chuyện.',
    ],
    nghi: [
      (d) => `${d.cach} ngày rồi mình chưa gặp. Ngân hàng câu hỏi nhớ bạn lắm, nó kể vậy.`,
      () => 'Chắc dạo này công trình bận. Năm câu thôi, nhanh hơn chờ nước sôi.',
      () => 'Kiến thức như ắc quy, lâu lâu cắm sạc một chút là đầy lại.',
      () => 'Câu hỏi vẫn ngồi đúng chỗ cũ chờ bạn, không ai thèm chuyển đi.',
      () => 'Khởi động nhẹ vài câu, coi như giãn cơ cho não.',
    ],
    moi: [
      () => 'Chưa làm câu nào nên chưa sai câu nào. Tranh thủ khoe đi bạn.',
      () => 'Bảng kết quả còn trống trơn, đẹp như mái nhà chờ gắn pin.',
      () => 'Làm thử mười câu, mai Nắng có chuyện để kể cho bạn nghe.',
    ],
    it: [
      (d) => `Mới làm ${so(d.n)} câu, như nếm thử miếng đầu. Ăn thêm miếng nữa đi bạn.`,
      () => 'Khởi động xong rồi đó, giờ vào hiệp chính thôi.',
      () => 'Thêm vài câu nữa là Nắng đủ số liệu để bình luận cho xôm.',
    ],
  };
  const CHUOI = [
    (k) => `Học ${k} ngày liền rồi, chuỗi này đẹp hơn chuỗi pin.`,
    (k) => `${k} ngày học liên tiếp, đều như mặt trời mọc.`,
    (k) => `Giữ được ${k} ngày học liền, Nắng xin ngả mũ.`,
  ];
  // Lời chào ở cửa sổ điểm danh, theo thứ trong tuần (Chủ nhật trước)
  const CHAO = [
    'Chủ nhật vẫn ghé, Nắng cảm động lắm.', 'Đầu tuần, sạc đầy năng lượng nhé.', 'Thứ Ba thong thả, việc đâu vào đó.',
    'Giữa tuần rồi, giữ nhịp nha.', 'Qua nửa tuần, nắng vẫn đẹp.', 'Thứ Sáu nhẹ nhàng, về đích thôi.', 'Thứ Bảy vui, làm vài câu rồi nghỉ.',
  ];
  function mucDo(d){
    if(!d.tong) return 'moi';
    if(d.cach >= 4) return 'nghi';
    if(d.n < 5) return 'it';
    return d.pct >= 90 ? 'gioi' : d.pct >= 75 ? 'kha' : d.pct >= 50 ? 'on' : 'len';
  }
  // Mỗi ngày một cặp khác nhau; hai người ngồi cạnh nhau thường cũng thấy khác nhau
  function loiNhanXet(d, ngay, uid){
    let h = 0; for(const c of String(uid || '')) h = (h * 31 + c.charCodeAt(0)) % 9973;
    const i = soNgay(ngay) + h, m = mucDo(d), T = THO[m === 'it' ? 'moi' : m], tho = m === 'it' ? T[1 + i % (T.length - 1)] : T[i % T.length];
    const vui = [VUI[m][i % VUI[m].length](d)];
    if(d.chuoi >= 3) vui.push(CHUOI[i % CHUOI.length](d.chuoi));
    return { muc: m, tho, vui };
  }

  /* ---------- Số liệu ---------- */
  function chuoiMat(){ return streakDays(Study.attendDays()); }
  function tenNgay(k, nay){
    const c = soNgay(nay) - soNgay(k);
    if(c === 0) return 'Hôm nay'; if(c === 1) return 'Hôm qua';
    const d = tuKhoa(k); return `${THU[d.getDay()]} ${d.getDate()}/${d.getMonth() + 1}`;
  }
  async function soLieu(){
    const nay = homNay(), S = loadStats(), hoc = S.days.filter((x) => x <= nay), cuoi = hoc[hoc.length - 1] || '';
    const tuan = hoc.filter((x) => x >= lui1(nay, 6));
    const can = [...new Set(tuan.concat(cuoi || []))];
    let r = {};
    if(can.length && window.Progress && Progress.mineDays){
      r = await Promise.race([Progress.mineDays(can), new Promise((k) => setTimeout(() => k({}), 4000))]).catch(() => ({}));
    }
    const g = cuoi && r[cuoi] && r[cuoi].n ? r[cuoi] : null;
    const w = tuan.reduce((a, k) => { const v = r[k]; if(v){ a.n += v.n; a.ok += v.ok; a.sec += v.sec; } return a; }, { n: 0, ok: 0, sec: 0 });
    const yeu = weakCategories(S)[0] || null;
    return {
      nay, tong: S.n, tongOk: S.c, cuoi, cach: cuoi ? soNgay(nay) - soNgay(cuoi) : 0, chuoi: streakDays(S.days),
      gan: g, tuan: w.n ? Object.assign(w, { ngay: tuan.length }) : null,
      n: g ? g.n : S.n, ok: g ? g.ok : S.c, pct: g ? pct(g.ok, g.n) : pct(S.c, S.n),
      thuoc: loadLearned().size, yeu: yeu && yeu.pct < 90 ? yeu : null, den: duePool().length,
    };
  }

  /* ---------- Khung cửa sổ dùng chung ---------- */
  let dang = '', tuDong = false, truoc = null, hen = 0;
  const nen = () => el('dd-nen');
  function hien(loai, html, nut){
    const k = el('dd-khung'); if(!k) return;
    if(!dang) truoc = document.activeElement;
    dang = loai; k.innerHTML = `<button type="button" class="dd-x" data-dd="dong" aria-label="Đóng">✕</button>${html}`;
    k.scrollTop = 0; nen().classList.add('show'); document.body.classList.add('dd-mo');
    const b = k.querySelector(nut || '[data-dd="chinh"]'); if(b) try{ b.focus({ preventScroll: true }); }catch(e){}
  }
  function an(){
    dang = ''; soLuot++; clearTimeout(hen);
    if(nen()) nen().classList.remove('show'); document.body.classList.remove('dd-mo');
    if(truoc && truoc.focus && document.contains(truoc)) try{ truoc.focus({ preventScroll: true }); }catch(e){}
    truoc = null;
  }
  // Người dùng đóng: cửa sổ điểm danh tự hiện thì tới kết quả học, còn lại thì đóng hẳn
  function dongTay(){ const tiep = dang === 'diemdanh' && tuDong; tuDong = false; an(); if(tiep) moKetQua(); }
  function dong(){ tuDong = false; cho = ''; an(); }

  /* ---------- Cửa sổ 1: điểm danh ---------- */
  let thang = null;   // tháng đang xem [năm, tháng 0-11]
  function lichHtml(){
    const nay = homNay(), [y, m] = thang, mat = new Set(Study.attendDays()), dau = new Date(y, m, 1), n = new Date(y, m + 1, 0).getDate();
    const lech = (dau.getDay() + 6) % 7, o = []; let co = 0;
    for(let i = 0; i < lech; i++) o.push('<i></i>');
    for(let d = 1; d <= n; d++){
      const k = `${y}-${p2(m + 1)}-${p2(d)}`, c = mat.has(k) && k <= nay; if(c) co++;
      o.push(`<span class="${c ? 'co' : k > nay ? 'sau' : ''}${k === nay ? ' nay' : ''}" aria-label="Ngày ${d}${c ? ', có mặt' : ''}">${d}${c ? '<b>✓</b>' : ''}</span>`);
    }
    const t = tuKhoa(nay), hetCo = y > t.getFullYear() || (y === t.getFullYear() && m >= t.getMonth());
    return `<div class="dd-thang"><button type="button" data-dd="lui" aria-label="Tháng trước">‹</button><b>Tháng ${m + 1}/${y}<small>có mặt ${co} ngày</small></b><button type="button" data-dd="toi" aria-label="Tháng sau"${hetCo ? ' disabled' : ''}>›</button></div>
      <div class="dd-lich">${T7.map((x) => `<em>${x}</em>`).join('')}${o.join('')}</div>`;
  }
  function veDiemDanh(){
    const nay = homNay(), t = tuKhoa(nay), luc = Study.attendAt(nay), k = chuoiMat();
    hien('diemdanh', `
      <div class="dd-dau"><div class="dd-nang">${window.Mascot && Mascot.svg ? Mascot.svg() : '☀️'}<span class="dd-tich">✓</span></div>
        <div><h2 id="dd-tieu-de">${luc === undefined ? 'Điểm danh' : 'Đã điểm danh!'}</h2>
        <p>${THU[t.getDay()]} ${t.getDate()}/${t.getMonth() + 1}/${t.getFullYear()}${luc === undefined ? '' : ` lúc ${gio(luc)}`}</p></div></div>
      <p class="dd-loi">Chào ${esc(ten())}! ${CHAO[t.getDay()]}</p>
      <div class="dd-chuoi"><b>🔥 ${k}</b><span>ngày liên tiếp</span></div>
      <div id="dd-lich-khung">${lichHtml()}</div>
      <button type="button" class="primary dd-nut" data-dd="chinh">📊 Xem kết quả học</button>
      <p class="dd-ghi">${tuDong ? 'App tự điểm danh lần đầu bạn mở trong ngày. Xem lại ở khung trên cùng màn Làm bài.' : 'Ngày bạn đã học trước khi có điểm danh cũng tính là có mặt.'}</p>`);
  }
  function mo(){ const s = me(); if(!s) return; tuDong = false; if(cho){ cho = ''; ghi1(s.uid, homNay()); } const t = new Date(); thang = [t.getFullYear(), t.getMonth()]; veDiemDanh(); }

  /* ---------- Cửa sổ 2: kết quả học ---------- */
  let soLuot = 0;
  let lay = null;     // lượt lấy số liệu đang chạy (lấy trước khi cửa sổ điểm danh còn mở)
  function hopSo(nhan, n, ok, them){ return `<div><small>${nhan}</small><b>${so(n)} câu</b><span>đúng ${pct(ok, n)}%${them ? `<br>${them}` : ''}</span></div>`; }
  function ketQuaHtml(d){
    const s = me(), x = loiNhanXet(d, d.nay, s && s.uid), phut = (sec) => window.Progress ? Progress.fmtDur(sec) : '';
    const hop = [];
    if(d.gan) hop.push(hopSo(tenNgay(d.cuoi, d.nay), d.gan.n, d.gan.ok, phut(d.gan.sec)));
    if(d.tuan) hop.push(hopSo('7 ngày qua', d.tuan.n, d.tuan.ok, `${d.tuan.ngay} ngày học`));
    if(d.tong) hop.push(hopSo('Tất cả', d.tong, d.tongOk, d.gan || d.tuan ? '' : `lần gần nhất: ${tenNgay(d.cuoi, d.nay).toLowerCase()}`));
    const dong = [];
    if(d.thuoc) dong.push(`<li>📖 Đã thuộc <b>${so(d.thuoc)}</b> câu ở phần Học</li>`);
    if(d.yeu) dong.push(`<li>🎯 Nên ôn thêm: <b>${esc(d.yeu.c)}</b> (đúng ${Math.round(d.yeu.pct)}%)</li>`);
    if(d.den) dong.push(`<li>🧠 <b>${so(d.den)}</b> câu tới hạn ôn lại hôm nay</li>`);
    const nut = d.den ? ['den', `🧠 Ôn ${so(d.den)} câu tới hạn`] : d.yeu ? ['yeu', `🎯 Luyện ${esc(d.yeu.c)}`] : ['lam', '📝 Bắt đầu làm bài'];
    return `<h2 id="dd-tieu-de">Kết quả học của ${esc(ten())}</h2>
      ${hop.length ? `<div class="dd-so">${hop.join('')}</div>` : '<p class="dd-loi">Bạn chưa làm câu nào. Làm vài câu là chỗ này có số liệu ngay.</p>'}
      ${dong.length ? `<ul class="dd-y">${dong.join('')}</ul>` : ''}
      <div class="dd-bong"><div class="dd-ai"><span class="dd-nang nho">${window.Mascot && Mascot.svg ? Mascot.svg() : '☀️'}</span>Nắng nhận xét</div><p class="tho">${esc(x.tho[0])}<br>${esc(x.tho[1])}</p>${x.vui.map((v) => `<p>${esc(v)}</p>`).join('')}</div>
      <button type="button" class="primary dd-nut" data-dd="chinh" data-viec="${nut[0]}"${d.yeu ? ` data-cat="${esc(d.yeu.c)}"` : ''}>${nut[1]}</button>
      <button type="button" class="secondary dd-nut" data-dd="dong">Đóng</button>`;
  }
  async function moKetQua(){
    if(!me()) return; const uid = me().uid, p = lay || soLieu(); lay = null; tuDong = false;
    const luot = ++soLuot;      // đóng cửa sổ hoặc mở lượt khác trong lúc chờ thì bỏ lượt này
    clearTimeout(hen);
    hen = setTimeout(() => hien('ketqua', '<h2 id="dd-tieu-de">Kết quả học</h2><p class="dd-loi">Đang lấy số liệu…</p>', '[data-dd="dong"]'), 250);
    const d = await p.catch(() => null);
    if(luot !== soLuot || !me() || me().uid !== uid) return;
    clearTimeout(hen);
    if(d) hien('ketqua', ketQuaHtml(d)); else { an(); showToast('Chưa lấy được kết quả học, thử lại sau.'); }
  }
  function lamViec(b){
    const v = b.dataset.viec, cat = b.dataset.cat; tuDong = false; an();
    switchTab('quiz');
    if(v === 'den' && window.Path) Path.startDue(); else if(v === 'yeu') startCategoryPractice(cat); else startQuiz();
  }

  /* ---------- Khung trên cùng màn Làm bài ---------- */
  function veThe(){
    const o = el('dd-the'); if(!o) return;
    if(!me()){ o.innerHTML = ''; return; }
    const nay = homNay(), luc = Study.attendAt(nay), mat = new Set(Study.attendDays()), k = chuoiMat(), thu = (tuKhoa(nay).getDay() + 6) % 7;
    o.innerHTML = `<button type="button" class="dd-the-tren" data-dd="mo" aria-label="Xem điểm danh">
        <span class="dd-the-chu"><b>${luc === undefined ? '📅 Điểm danh' : '✅ Đã điểm danh hôm nay'}</b><small>${luc === undefined ? 'Đang ghi nhận…' : `lúc ${gio(luc)} · 🔥 ${k} ngày liên tiếp`}</small></span>
        <span class="dd-tuan">${T7.map((x, i) => { const d = lui1(nay, thu - i); return `<span class="${mat.has(d) ? 'co' : ''}${i === thu ? ' nay' : ''}"><i>${mat.has(d) ? '✓' : ''}</i>${x}</span>`; }).join('')}</span></button>
      <div class="dd-the-nut"><button type="button" data-dd="mo">📅 Lịch điểm danh</button><button type="button" data-dd="kq">📊 Kết quả học</button></div>`;
  }

  /* ---------- Tự điểm danh ---------- */
  const KHOA = (uid) => 'hmt-dd-' + uid;     // trên máy: ngày đã hiện cửa sổ; thêm '*' là đã điểm danh mà chưa kịp hiện
  const doc1 = (uid) => { try{ return localStorage.getItem(KHOA(uid)) || ''; }catch(e){ return ''; } };
  const ghi1 = (uid, v) => { try{ localStorage.setItem(KHOA(uid), v); }catch(e){} };
  let cho = '', ngayXet = '', dangXet = false, hienLuc = '';
  function vuong(){      // đang bận việc khác thì chưa hiện cửa sổ
    const thay = (id) => { const x = el(id); return !!x && x.style.display === 'block'; };
    const g = el('view-games'), v = el('view-quiz');
    return (v && v.classList.contains('active') && (thay('quiz-play') || thay('quiz-result')))
      || (typeof examRunning === 'function' && examRunning())
      || (g && g.classList.contains('active'))
      || !!document.querySelector('.modal-backdrop.show, #pl-man.mo, #bg-view, #img-zoom.show, #mascot-chat.show');
  }
  function thuHien(){
    const s = me(); if(!s || cho !== homNay() || document.hidden || vuong()) return;
    cho = ''; ghi1(s.uid, homNay()); hienLuc = homNay();
    lay = soLieu(); lay.catch(() => {});
    tuDong = true; const t = new Date(); thang = [t.getFullYear(), t.getMonth()]; veDiemDanh();
    const k = chuoiMat(); if(k >= 7 && k % 7 === 0 && window.Mascot) try{ Mascot.confetti(80); }catch(e){}   // tròn tuần thì bắn pháo giấy
  }
  async function vaoApp(){
    const s = me(); if(!s || dangXet) return;
    const nay = homNay(), uid = s.uid; ngayXet = uid + nay;
    if(doc1(uid) === nay && Study.attendAt(nay) !== undefined){ veThe(); return; }
    dangXet = true;
    try{
      // chờ tiến độ trên tài khoản về (tối đa 3 giây) để biết hôm nay đã điểm danh ở máy khác chưa
      await Promise.race([Study.sync(), new Promise((k) => setTimeout(k, 3000))]).catch(() => {});
      if(!me() || me().uid !== uid) return;
      const moi = Study.attendAt(nay) === undefined;
      if(moi){ const t = new Date(); Study.attendMark(nay, t.getHours() * 60 + t.getMinutes()); ghi1(uid, nay + '*'); Study.sync(); }
      veThe(); if(typeof renderStatsPanel === 'function') renderStatsPanel();
      if(doc1(uid) === nay + '*') cho = nay; else ghi1(uid, nay);
    } finally { dangXet = false; }
    if(me() && me().uid !== uid){ vaoApp(); return; }
    thuHien();
  }
  function xetLai(){ const s = me(); if(!s || document.hidden) return; if(ngayXet !== s.uid + homNay()) vaoApp(); else thuHien(); }

  /* ---------- Gắn vào app ---------- */
  const boc = (ten, sau) => { const f = window[ten]; if(typeof f !== 'function') return; const g = function(){ const r = f.apply(this, arguments); try{ sau(); }catch(e){} return r; }; if(f.__ms) g.__ms = true; window[ten] = g; };
  boc('enterApp', () => { veThe(); setTimeout(vaoApp, 0); });
  boc('backToSetup', () => { veThe(); setTimeout(thuHien, 350); });
  boc('switchTab', () => setTimeout(thuHien, 350));
  document.addEventListener('visibilitychange', () => setTimeout(xetLai, 300));
  window.addEventListener('focus', () => setTimeout(xetLai, 300));
  const bam = (e) => {
    if(e.target === nen()){ dongTay(); return; }
    const b = e.target.closest('[data-dd]'); if(!b) return;
    const v = b.dataset.dd;
    if(v === 'mo') mo(); else if(v === 'kq') moKetQua(); else if(v === 'dong') dongTay();
    else if(v === 'chinh'){ if(dang === 'diemdanh'){ tuDong = false; an(); moKetQua(); } else lamViec(b); }
    else if(v === 'lui' || v === 'toi'){ const d = new Date(thang[0], thang[1] + (v === 'toi' ? 1 : -1), 1); thang = [d.getFullYear(), d.getMonth()]; el('dd-lich-khung').innerHTML = lichHtml(); const n = el('dd-lich-khung').querySelector(`[data-dd="${v}"]`); if(n && !n.disabled) n.focus(); }
  };
  nen().addEventListener('click', bam); el('dd-the').addEventListener('click', bam);
  document.addEventListener('keydown', (e) => {
    if(!dang) return;
    if(e.key === 'Escape'){ dongTay(); return; }
    if(e.key === 'Tab'){ const f = [...el('dd-khung').querySelectorAll('button:not([disabled])')]; if(!f.length) return; const i = f.indexOf(document.activeElement); if(e.shiftKey ? i <= 0 : i === f.length - 1){ e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); } }
  });

  if(me()){ veThe(); setTimeout(vaoApp, 0); }   // đã vào app trước khi file này kịp nạp

  return {
    mo, ketQua: moKetQua, dong, veThe,
    lui(){ if(!dang) return false; dongTay(); return true; },   // nút Back Android
    vuaHien: () => hienLuc === homNay(),
    _thu: { loiNhanXet, mucDo, THO, VUI, soLieu, vaoApp, dang: () => dang },   // chỉ dùng khi kiểm thử
  };
})();
