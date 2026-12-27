/* ==========================================================================
   Ôn thông minh (câu sai quay lại sau 1 – 3 – 7 ngày) và Lộ trình nhân viên mới (4 tuần).
   - Mỗi tuần 5 bài học × 15 câu, không tính giờ; thuộc từ 80% là xong bài.
   - Xong 5 bài thì mở bài kiểm tra tuần; đạt từ 80% thì mở tuần sau.
   Câu của từng bài liệt kê theo mã câu hỏi ở WEEKS (câu bị xoá thì tự bỏ qua).
   Tiến độ lưu qua study.js (theo tài khoản).
   ========================================================================== */
(function(){
  const PASS = 80;
  const WEEKS = [
    { name: "An toàn và kiến thức nền", lessons: [
      ["An toàn trên mái, trên cao", 'hq543 hq366 hq390 hq649 hq333 hq388 hq535 hq536 hq533 hq296 hq775 hq389 hq335 hq334 hq9'],
      ["Cháy, điện giật và sơ cứu", 'hq526 hq233 hq551 hq346 hq387 hq525 hq539 hq524 hq647 hq6 hq774 hq757 hq293 hq758 hq240'],
      ["An toàn khi làm với điện", 'hq527 hq648 hq2 hq528 hq541 hq228 hq1 hq549 hq247 hq768 hq391 hq365 hq773 hq259 hq12'],
      ["Kiến thức cơ bản 1", 'hq411 hq101 hq102 hq608 hq598 hq601 hq607 hq619 hq106 hq103 hq308 hq414 hq835 hq313 hq118'],
      ["Kiến thức cơ bản 2", 'hq595 hq597 hq604 hq606 hq412 hq603 hq599 hq600 hq618 hq320 hq832 hq838 hq834 hq830 hq417'] ] },
    { name: "Lắp đặt và đo kiểm", lessons: [
      ["Tấm pin", 'hq495 hq491 hq494 hq480 hq483 hq43 hq492 hq496 hq40 hq698 hq692 hq39 hq706 hq704 hq682'],
      ["Khung, ray, chân đế", 'hq457 hq476 hq137 hq376 hq254 hq640 hq277 hq461 hq468 hq674 hq301 hq662 hq379 hq377 hq30'],
      ["Đi dây và đầu nối MC4", 'hq380 hq482 hq382 hq17 hq216 hq256 hq475 hq465 hq342 hq677 hq676 hq679 hq336 hq331 hq703'],
      ["Đồng hồ và ampe kìm", 'hq563 hq152 hq182 hq564 hq158 hq263 hq369 hq650 hq83 hq786 hq187 hq305 hq151 hq183 hq179'],
      ["Đo cách điện, tiếp địa, nhiệt", 'hq194 hq274 hq304 hq188 hq560 hq170 hq154 hq178 hq79 hq783 hq789 hq196 hq177 hq169 hq788'] ] },
    { name: "Biến tần, pin và lưới", lessons: [
      ["Biến tần cơ bản", 'hq507 hq501 hq509 hq200 hq499 hq113 hq393 hq711 hq283 hq237 hq731 hq110 hq707 hq728 hq883'],
      ["Biến tần: đèn báo và lỗi", 'hq396 hq204 hq504 hq251 hq52 hq505 sma73 hq50 hq712 hq51 hq710 hq730 hq732 hq715 hq60'],
      ["Pin lưu trữ", 'hq518 hq516 hq513 hq521 hq522 hq515 hq520 hq408 hq739 hq255 hq751 hq743 hq737 hq68 hq67'],
      ["Tủ điện và đấu nối lưới", 'hq575 hq70 hq571 hq577 hq568 hq117 hq292 hq238 hq75 hq805 hq812 hq800 hq816 hq813 hq911'],
      ["Giám sát qua app", 'hq120 hq587 hq584 hq203 hq146 hq590 hq98 hq208 hq97 hq817 hq819 hq818 hq144 hq826 hq248'] ] },
    { name: "Bảo trì và tư vấn khách", lessons: [
      ["Vệ sinh, bảo trì", 'hq629 hq271 hq226 hq261 hq623 hq84 hq848 hq398 hq843 hq359 hq397 hq846 hq171 hq955 hq354'],
      ["Xử lý sự cố", 'hq626 hq656 hq620 hq622 hq86 hq95 hq100 hq351 hq234 hq823 hq85 hq87 hq952 hq89 hq937'],
      ["Quy định cần biết", 'hq433 hq637 hq435 hq421 hq632 hq422 hq426 hq855 hq425 hq856 hq434 hq428 hq427 hq942 hq941'],
      ["Tư vấn khách 1", 'hq451 hq207 hq360 hq316 hq309 hq616 hq836 hq808 hq443 hq344 hq352 hq317 hq935 hq419 hq887'],
      ["Tư vấn khách 2", 'hq442 hq330 hq447 hq373 hq456 hq403 hq326 hq420 hq440 hq837 hq448 hq415 hq418 hq918 hq358'] ] }
  ];
  const TEST_N = [20, 20, 20, 30];               // tuần 4 là bài tổng kết: lấy câu của cả 4 tuần
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const bank = () => new Map(questions.map((q) => [String(q.id), q]));
  const lessonQs = (w, i, b) => WEEKS[w].lessons[i][1].split(' ').map((id) => (b || bank()).get(id)).filter(Boolean);
  const lessonDone = (w, i) => Study.pathGet(`l${w + 1}-${i + 1}`) !== undefined;
  const testPct = (w) => Study.pathGet('t' + (w + 1));
  const testOk = (w) => (testPct(w) || 0) >= PASS;
  const weekOpen = (w) => w === 0 || testOk(w - 1);
  const lessonsOk = (w) => WEEKS[w].lessons.every((_, i) => lessonDone(w, i));

  function run(order, tag, learn){
    if(!order.length){ showToast('Không có câu hỏi cho phần này.'); return; }
    switchTab('quiz');
    document.querySelectorAll('nav.tabs button').forEach((b) => b.classList.toggle('active', b.dataset.tab === 'learn'));
    quizLearn = !!learn; quizTag = tag; quizAnon = true; quizReview = true; quizExam = false;
    quizOrder = order; currentIndex = 0; score = 0; answers = [];
    ['quiz-setup', 'quiz-empty', 'quiz-result'].forEach((id) => { document.getElementById(id).style.display = 'none'; });
    document.getElementById('quiz-play').style.display = 'block';
    renderQuestion();
  }

  /* ---------- Ôn câu đến hạn ---------- */
  function startDue(){
    const pool = duePool();
    if(!pool.length){ showToast('Hôm nay không có câu nào đến hạn ôn.'); return; }
    const count = parseInt(document.getElementById('setup-count').value, 10) || 20;
    run(shuffle(pool.slice(0, count)), { t: 'due' }, true);
  }

  /* ---------- Lộ trình ---------- */
  function startLesson(w, i){
    if(!weekOpen(w)){ showToast(`Đạt bài kiểm tra tuần ${w} để mở tuần ${w + 1}.`); return; }
    const learned = Study.learned(), all = lessonQs(w, i), left = all.filter((q) => !learned.has(String(q.id)));
    run(shuffle(left.length ? left : all), { t: 'lesson', w, i }, true);
  }
  function startTest(w){
    if(!weekOpen(w) || !lessonsOk(w)){ showToast('Học xong 5 bài của tuần này để mở bài kiểm tra.'); return; }
    const b = bank(), from = w === WEEKS.length - 1 ? WEEKS.map((_, k) => k) : [w];
    let pool = []; from.forEach((k) => WEEKS[k].lessons.forEach((_, i) => { pool = pool.concat(lessonQs(k, i, b)); }));
    const order = shuffle(pool).slice(0, TEST_N[w]);
    run(order, { t: 'test', w, n: order.length }, false);
  }
  // Gọi khi xong lượt: ghi tiến độ và trả về câu thông báo ở màn kết quả.
  function finish(tag, sc, total){
    if(tag.t === 'due'){
      const left = duePool().length;
      return `🧠 Ôn đến hạn: đúng ${sc}/${total} câu` + (left ? ` · còn ${left} câu đến hạn hôm nay` : ' · hết câu đến hạn hôm nay 🎉');
    }
    if(tag.t === 'lesson'){
      const learned = Study.learned(), all = lessonQs(tag.w, tag.i), n = all.filter((q) => learned.has(String(q.id))).length;
      const ok = all.length && n / all.length * 100 >= PASS;
      if(ok) Study.pathSet(`l${tag.w + 1}-${tag.i + 1}`, Study.today());
      return `🗺 ${WEEKS[tag.w].lessons[tag.i][0]}: đã thuộc ${n}/${all.length} câu` + (ok || lessonDone(tag.w, tag.i) ? ' · xong bài ✅' : ` · cần thuộc ${Math.ceil(all.length * PASS / 100)} câu để xong bài`);
    }
    // Kiểm tra: tính trên số câu của đề, kết thúc sớm thì câu bỏ trống là sai.
    const pct = Math.floor(sc / Math.max(tag.n || total, 1) * 100); Study.pathSet('t' + (tag.w + 1), pct);
    if(pct < PASS) return `🗺 Kiểm tra tuần ${tag.w + 1}: ${pct}% · cần từ ${PASS}% để đạt, ôn lại rồi thử tiếp nhé`;
    return tag.w === WEEKS.length - 1 ? `🏅 Đạt ${pct}%! Bạn đã hoàn thành lộ trình nhân viên mới` : `✅ Kiểm tra tuần ${tag.w + 1}: đạt ${pct}% · đã mở tuần ${tag.w + 2}`;
  }
  function retry(tag){ if(tag.t === 'due') { if(duePool().length) startDue(); else { showToast('Đã ôn hết câu đến hạn hôm nay 🎉'); switchTab('learn'); } } else if(tag.t === 'lesson') startLesson(tag.w, tag.i); else startTest(tag.w); }

  /* ---------- Vẽ ở tab Học ---------- */
  let openWeek = null;
  function render(){
    Study.renderStatus();
    const due = document.getElementById('due-box');
    if(due){
      const n = duePool().length, w = Study.waiting(), t1 = w.filter((x) => x.inDays === 1).length;
      due.innerHTML = `<h3>🧠 Ôn thông minh</h3>
        <p>Câu trả lời sai sẽ tự quay lại sau <b>1, 3, rồi 7 ngày</b>. Đúng cả ba lần thì thôi nhắc; sai thì hẹn lại từ đầu.</p>
        ${n ? `<button type="button" class="primary" style="width:100%;" onclick="Path.startDue()">Ôn ${n} câu đến hạn hôm nay</button>` : '<p>✅ Hôm nay không có câu nào đến hạn.</p>'}
        ${w.length ? `<p>Đang chờ: ${w.length} câu${t1 ? `, trong đó ngày mai ${t1} câu` : ''}.</p>` : ''}`;
    }
    const box = document.getElementById('path-box'); if(!box) return;
    const b = bank(), learned = Study.learned();
    const total = WEEKS.length * 6; let done = 0;
    WEEKS.forEach((wk, w) => { wk.lessons.forEach((_, i) => { if(lessonDone(w, i)) done++; }); if(testOk(w)) done++; });
    let cur = WEEKS.findIndex((_, w) => !testOk(w)); if(cur < 0) cur = -1;
    const show = openWeek === null ? cur : openWeek;
    const row = (cls, dis, click, name, note, pct) => `<button type="button" class="path-l ${cls}" ${dis ? 'disabled' : ''} onclick="${click}"><span>${name}</span><small>${note}</small>${pct === null ? '' : `<span class="learn-bar"><i style="width:${pct}%"></i></span>`}</button>`;
    box.innerHTML = `<h3>🗺 Lộ trình nhân viên mới</h3>
      <p>4 tuần, mỗi tuần 5 bài ngắn (15 câu, không tính giờ) và 1 bài kiểm tra. Đạt từ ${PASS}% thì mở tuần sau. Đã xong <b>${done}/${total}</b> phần${cur < 0 ? ' 🏅' : ''}.</p>
      ${WEEKS.map((wk, w) => {
        const op = weekOpen(w), nd = wk.lessons.filter((_, i) => lessonDone(w, i)).length, tp = testPct(w);
        return `<details class="path-wk" data-w="${w}" ${show === w ? 'open' : ''}><summary><span>${testOk(w) ? '✅' : op ? '📂' : '🔒'} Tuần ${w + 1}: ${esc(wk.name)}</span><small>${testOk(w) ? 'Đạt ' + tp + '%' : nd + '/5 bài'}</small></summary><div class="path-ls">
          ${wk.lessons.map((l, i) => { const qs = lessonQs(w, i, b), n = qs.filter((q) => learned.has(String(q.id))).length, d = lessonDone(w, i);
            return row(d ? 'done' : '', !op, `Path.startLesson(${w},${i})`, `${i + 1}. ${esc(l[0])}`, d ? '✅ Xong' : `${n}/${qs.length}`, Math.round(n / Math.max(qs.length, 1) * 100)); }).join('')}
          ${row('test' + (testOk(w) ? ' done' : ''), !op || !lessonsOk(w), `Path.startTest(${w})`, `<b>📝 Kiểm tra tuần ${w + 1}</b>`, tp === undefined ? (lessonsOk(w) && op ? `${TEST_N[w]} câu` : '🔒 Học xong 5 bài') : `Cao nhất ${tp}%`, null)}
        </div></details>`; }).join('')}`;
    box.querySelectorAll('details').forEach((d) => d.addEventListener('toggle', () => { if(d.open){ openWeek = +d.dataset.w; box.querySelectorAll('details').forEach((o) => { if(o !== d) o.open = false; }); } else if(openWeek === +d.dataset.w) openWeek = -1; }));
  }
  window.Path = { startDue, startLesson, startTest, finish, retry, render, WEEKS };
})();
