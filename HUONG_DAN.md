# Trắc nghiệm ĐMT — hướng dẫn đưa lên mạng

- Thư mục `docs/` là trang web. File `firestore.rules` là luật bảo vệ dữ liệu.
- Đăng nhập bằng **Google**. Mặc định **mọi tài khoản Google đều vào được**; quản trị viên có thể chuyển sang "chỉ email trong danh sách" bất cứ lúc nào (**Quản trị → 👥 Tài khoản**).
- Kết quả làm bài lưu trực tuyến nên bảng xếp hạng dùng chung (Ngày / Tuần / Tháng / Năm).
- Địa chỉ trang sau khi bật GitHub Pages: `https://kirateppei.github.io/tracnghiem_hmt/`

Làm một lần, khoảng 30 phút, theo thứ tự 0 → 7.

## 0. Chuyển repo sang công khai và bật GitHub Pages
1. GitHub → repo `tracnghiem_hmt` → **Settings → General** → kéo xuống **Danger Zone → Change repository visibility → Make public** → gõ tên repo để xác nhận.
2. **Settings → Pages → Build and deployment → Source: Deploy from a branch** → Branch: `trang-web`, thư mục `/docs` → **Save**.
3. Sau 1–2 phút trang chạy tại địa chỉ ở trên. Sửa file trên GitHub xong thì chờ 1–10 phút mới thấy bản mới.

Repo công khai nghĩa là **mọi file ai cũng xem được**, kể cả bộ câu hỏi và đáp án (`docs/questions.js`). Repo không chứa mật khẩu hay email cá nhân.

## 1. Tạo dự án Firebase
Vào <https://console.firebase.google.com>, đăng nhập bằng tài khoản Google quản trị → **Add project** → đặt tên (ví dụ `hmt-trac-nghiem`) → tắt Google Analytics → **Create project**.

## 2. Bật đăng nhập Google
**Build → Authentication → Get started → Sign-in method → Google → Enable** → chọn email hỗ trợ (email của bạn) → **Save**.

## 3. Tạo Firestore và dán luật
1. **Build → Firestore Database → Create database** → vị trí `asia-southeast1 (Singapore)` → **Production mode** → **Create**.
2. Tab **Rules** → xoá nội dung cũ → dán toàn bộ file `firestore.rules` → **Publish**.

## 4. Tạo hồ sơ quản trị viên đầu tiên (làm tay một lần)
Quyền quản trị lưu trong dữ liệu, nên hồ sơ đầu tiên phải tạo trong Firebase Console:

**Firestore Database → Data → Start collection** → Collection ID: `allowed` → Document ID: **email quản trị của bạn, viết thường** (ví dụ `ten@gmail.com`) → thêm 3 trường:

| Field | Type | Value |
|---|---|---|
| `role` | string | `admin` |
| `active` | boolean | `true` |
| `name` | string | tên hiển thị (để trống cũng được) |

→ **Save**. Các quản trị viên khác sau này đặt trong phần mềm ở **Quản trị → Tài khoản**.

## 5. Đăng ký ứng dụng web và điền cấu hình
**Project settings (⚙) → Your apps → biểu tượng `</>` (Web)** → đặt tên → **Register app** (không cần bật Hosting) → sao chép khối `firebaseConfig`.

Trên GitHub mở `docs/firebase-config.js` → biểu tượng bút chì → thay 6 giá trị `DIEN_...` → **Commit changes** (commit thẳng vào nhánh `trang-web`). Đây không phải mật khẩu nên để công khai là bình thường; an toàn nằm ở luật Firestore.

## 6. Cho phép tên miền đăng nhập
**Firebase → Authentication → Settings → Authorized domains → Add domain** → `kirateppei.github.io` (chỉ tên miền, không kèm đường dẫn).

## 7. Dùng thử rồi mời mọi người
1. Mở trang bằng **Chrome hoặc Safari** (đừng mở trong Zalo hoặc Messenger, Google chặn đăng nhập ở đó) → **Đăng nhập bằng Google** bằng email quản trị. Bạn sẽ thấy **Quản trị → 👥 Tài khoản** và **Thêm câu**.
2. Thử bằng một tài khoản Google khác để chắc nhân viên vào được.
3. Gửi link cho nhân viên. Ai có tài khoản Google đều vào được; tên trên bảng xếp hạng là tên Google (hoặc tên bạn đặt trong tab Tài khoản).

## Làm bài và giao diện
- Màn hình làm bài chọn bằng **nút bấm**: độ khó (Hỗn hợp, Dễ, Trung bình, Khó, Cực khó, Xuất sắc), số câu (10 đến 100), công tắc **Làm bài ẩn danh**. Phần mềm **nhớ lựa chọn lần trước** trên từng máy.
- **Làm bài ẩn danh:** tên không hiện trên bảng xếp hạng, kết quả vẫn được tính và hiện là "Ẩn danh" (riêng bạn vẫn thấy dòng của mình có chữ "bạn"). Các lượt ẩn danh của một người không bị gộp với các lượt có tên. Về kỹ thuật, quản trị viên có quyền vào Firebase vẫn tra được mã tài khoản phía sau.
- **Tab 🎮 Chơi:** 5 mini game giải trí, chơi trên máy từng người, không lưu kết quả và không ảnh hưởng bảng xếp hạng: *Khám răng cá sấu* (chọn nhân vật cá sấu, hà mã hoặc cá mập, 8 đến 20 răng ở hàm dưới (răng to khi ít răng, nhỏ khi nhiều răng; hàm trên chỉ để trang trí), ba nhân vật vẽ kiểu đồ chơi nhựa bóng với sàn miệng hồng, số răng phạt từ 1 đến toàn bộ răng; bấm ⚙ để đổi khi đang chơi) và *Thùng gỗ* (thùng gỗ xoay được bằng cách vuốt ngang, chọn 6 đến 16 khe, nhân viên điện mặt trời bật ra khi nhét trúng khe bí mật; 1 đến 6 người thay phiên, ai chạm trúng ô "đau" thì thua), *Lắc xí ngầu* (khối xúc xắc 3D có số, 4 kiểu, 1 đến 6 viên, bấm nút hoặc bật lắc điện thoại), *Đá gà mini* (2 đến 8 chú gà vẽ chi tiết với 13 skin màu sắc, tên gà đổi theo skin, 14 skin chia 5 hạng sao (số sao được ẩn, chỉ lộ sau trận); hạng càng cao càng hiếm: 1 sao 45%, 2 sao 30%, 3 sao 16%, 4 sao 7%, 5 sao (Gà Thần Đế) 2%; skin càng đẹp gà càng mạnh nhưng gà yếu vẫn có cửa thắng nhờ tuyệt chiêu; có âm thanh khi đá và hoạt ảnh riêng cho từng tuyệt chiêu; mỗi con có sức mạnh, tốc độ, máu, năng lượng và một tuyệt chiêu, tất cả đều ẩn, chỉ lộ dần khi ra đòn và sau trận; đấu cặp hoặc giải đấu loại trực tiếp, chỉ để vui, không cá cược), *Vòng quay may mắn* (vành vàng có đèn nhấp nháy, kim gạt kêu tách tách, ô trúng nhấp nháy kèm pháo giấy; tự nhập các ô, nhớ danh sách trên máy). Mã nằm ở `docs/games.js`.
- **Công cụ → Bản vẽ NLMT:** có ô tìm kiếm, bấm vào hình để xem toàn màn hình và phóng to, hoặc tải PDF. Muốn thêm bản vẽ: gom các file PDF vào một thư mục rồi chạy `python3 tools/add_drawings.py <thư mục>` (tự bỏ file trùng, tạo ảnh nét `banve/hd/` cạnh dài 5000 px và ảnh nhỏ `banve/t/`, thêm vào danh sách; cần `pip install pillow numpy`; vẽ lại tất cả: `python3 tools/add_drawings.py --redraw`). Sau đó mở `docs/drawings.js` để sửa tên hiển thị (`title`) cho đẹp, rồi chạy `python3 tools/bump_version.py --notes "..."` và commit/push.
- **Tài liệu bổ sung (29/12/2026):** các bài hướng dẫn thực tế của từng mục nằm trong `docs/guide-more.js` (`GUIDE_MORE`, sửa chữ ở đó là được, tự vào ô tìm kiếm). 107 khái niệm và 23 nguyên tắc an toàn có thêm dòng "Thực tế" (`tip` trong `docs/app.js`). Checklist có cách làm từng mục, thêm Khảo sát, Pin lưu trữ và danh sách riêng **Bảo trì định kỳ** (dấu tích và ghi chú cũ giữ nguyên). Công cụ có thêm "Pin dùng được bao lâu" và "Kiểm tra số đo Voc". Kiểm thử: `tools/app-test/docs.test.cjs`.
- **29 câu hỏi từ bản vẽ hq957–hq985 (29/12/2026):** 10 Dễ, 13 Trung bình, 6 Khó, hình cắt từ bản vẽ thật (bỏ khung tên, tên chủ đầu tư, địa chỉ, số serial), mỗi câu 60 giây (`time` trong câu hỏi). Ngân hàng thành **1.164 câu**.
- **Công cụ → Cài đặt biến tần:** 9 hãng (SMA, Huawei, GoodWe, Sungrow, Solis, Deye, LuxPower, Senergy, PowerMaster), mỗi hãng có 3 loại: hòa lưới, lưu trữ, độc lập. Nội dung nằm trong `docs/inverters.js`; mỗi loại có các bước nhỏ, bảng thông số, mã lỗi hay gặp và danh sách nghiệm thu (trước khi bật, sau khi bật, bàn giao). Bước có nhãn "tuỳ model" là chưa đối chiếu được với tài liệu hãng; Senergy (APD Senergy) và PowerMaster chưa có các bước vì chưa truy cập được sách hướng dẫn (cần sách hoặc model chính xác).
- **Tải nhanh và dùng khi mất mạng:** ảnh/video của câu hỏi nằm riêng trong `docs/media/`, nhạc nền trong `docs/audio/` (không còn nhúng vào `questions.js`/`music.js`), nên trang mở nhanh hơn nhiều. Lần đầu có mạng, app tự lưu lại (service worker `docs/sw.js`); sau đó mở lại và làm bài được cả khi mất mạng (ảnh chỉ hiện nếu đã xem trước đó; điểm tự gửi lại khi có mạng). Nếu thêm nhiều ảnh mới vào `questions.js` dạng nhúng, chạy `python3 tools/slim_media.py` để tách ra file riêng (cần Pillow); nhạc mới thì `python3 tools/slim_music.py`.
- **Nâng cấp 30/12/2026:**
  - **Nhập câu hỏi từ Excel:** Quản trị → Quản lý câu hỏi → "📊 Nhập từ Excel". Tải "⬇ File mẫu" (`docs/mau-nhap-cau-hoi.xlsx`), mỗi dòng một câu (Chủ đề, Độ khó, Câu hỏi, Đáp án A–D, Đáp án đúng, Giải thích, Nhóm, Ảnh). App đọc file ngay trên máy, báo lỗi theo số dòng và chỉ lưu các dòng hợp lệ. Nhận cả file .csv (Excel → Lưu thành CSV UTF-8). Mã: `docs/import-excel.js`.
  - **Đề thi cân theo chủ đề:** mỗi đề 40 câu có ít nhất 2 câu mỗi chủ đề, An toàn điện ít nhất 6, vẫn giữ tỉ lệ Dễ/TB/Khó. Đổi mức tối thiểu ở `EXAM_TOPIC_MIN` trong `docs/app.js`.
  - **Báo cáo theo chủ đề cho quản lý:** Quản trị → Tài khoản → Tiến độ học: tỉ lệ đúng theo chủ đề, chủ đề yếu nhất của từng người, 20 câu bị sai nhiều nhất trong kỳ (chọn Tháng để xem cả tháng), xuất Excel. Số liệu lưu thêm trong `learn_daily` (trường `cat`, `wrong`). **Cần dán lại toàn bộ `firestore.rules`** (mục 3); chưa dán thì app vẫn ghi tiến độ như cũ, chỉ chưa có phần theo chủ đề. Kiểm thử luật: `tools/rules-test/learn-rules.test.mjs`.
  - **Mở app nhanh hơn:** ảnh nền tách ra `docs/photo-bg.webp` (trang chính từ 373 KB còn 115 KB, tải lại mỗi lần mở app); tài liệu biến tần, bài hướng dẫn, bản vẽ và trò chơi tải sau khi app mở xong hoặc khi vào tab đó.
- **Báo giá nhanh (30/12/2026, `docs/baogia.js`):** Công cụ → số 2 Báo giá nhanh. Nhập tiền điện là ra gói gợi ý, giá, tiết kiệm, hoàn vốn; bấm "Tạo báo giá" ra ảnh và PDF A4 có logo để gửi khách. Chỉ hiện với người có email trong Quản trị → Tài khoản; tài khoản Google lạ vẫn vào app nhưng không thấy mục này.
  - **Bảng gốc** (`HMT_PACKS` trong `docs/app.js`): 9 gói tấm JA Solar 565 W ngày 30/12/2026, giá chưa gồm VAT (gói 04 chưa có tờ gói, số do quản trị duyệt). Hoàn vốn in trên báo giá lấy theo tờ gói, chỉ khi tiền điện của khách nằm trong mức của gói. Gói gợi ý theo mức tiền điện in trên tờ gói, đúng mức giáp ranh thì lấy gói nhỏ hơn; dưới 1 hoặc trên 7 triệu thì nhắc khảo sát.
  - **Bảng giá:** Quản trị → 💰 Bảng giá: sửa giá, mức tiền điện, số tấm, biến tần, pin, thêm hoặc bỏ gói; điền hãng tấm pin, hãng pin lưu trữ, bảo hành, điện thoại, địa chỉ công ty, giá đã gồm VAT chưa. Ô để trống thì không in lên báo giá. Lưu xong mọi máy dùng giá mới, thẻ "Hoàn vốn gói Hybrid HMT" cũng đổi theo. Câu hỏi trắc nghiệm về bảng giá (hq438–hq454) không tự đổi theo; đã sửa theo bảng 565 W ngày 30/12/2026.
  - **Tự nhập công suất và giá:** chỉ quản trị viên, trừ khi bật "Cho nhân viên tự nhập công suất và giá". Đây là giới hạn trên giao diện, không phải khoá bảo mật.
  - **Dữ liệu:** bảng giá lưu ở Firestore `question_edits/cfg-bao-gia` (luật hiện có đã cho thành viên đọc, chỉ quản trị ghi, nên không phải dán luật mới). Thông tin khách không lưu ở máy chủ hay trên máy.
  - **VAT tiền điện** tự lấy 8% đến hết 31/12/2026, 10% từ 01/01/2027 (`elecVatPct` trong `docs/app.js`).
  - **App Android:** muốn gửi file thẳng từ APK thì phải cài bản APK có plugin `@capacitor/share` và `@capacitor/filesystem` (thêm từ 30/12/2026); bản cũ hơn thì chụp màn hình báo giá hoặc mở bằng Chrome.
  - Kiểm thử: `tools/app-test/baogia.test.cjs`.
- **Tiến độ lưu theo tài khoản (27/12/2026, `docs/study.js`):** câu đã thuộc, câu sai, câu ⭐, lịch ôn, lộ trình và chuỗi ngày học lưu ở Firestore `user_state/{uid}`, đổi điện thoại đăng nhập lại là thấy; mất mạng vẫn học, có mạng tự gửi. Dữ liệu cũ trên máy tự chuyển sang ở lần mở đầu tiên. **Cần dán lại toàn bộ `firestore.rules`** (mục 3); chưa dán thì tiến độ chỉ nằm trên máy và tab Học có dòng nhắc. Chỉ chính chủ đọc được dữ liệu này.
- **Ôn thông minh:** câu trả lời sai tự quay lại sau 1, 3, rồi 7 ngày; đúng cả ba lần thì thôi, sai thì hẹn lại từ đầu. Nút "🧠 Ôn thông minh" ở màn Làm bài và đầu tab Học. Khoảng ngày sửa ở `STEP` trong `docs/study.js`.
- **Lộ trình nhân viên mới (`docs/path.js`):** 4 tuần × 5 bài × 15 câu ở tab Học, không tính giờ, thuộc từ 80% (12/15 câu) là xong bài. Xong 5 bài thì mở bài kiểm tra tuần (20 câu, tuần 4 tổng kết 30 câu); đạt từ 80% thì mở tuần sau. Danh sách câu từng bài nằm ở `WEEKS`. Không tính vào bảng xếp hạng.
- **Gộp câu viết lại (27/12/2026):** bỏ 273 câu chỉ là cách viết khác của câu khác, ngân hàng còn **1.135 câu** (445 Dễ, 501 Trung bình, 189 Khó). Viết lại đáp án sai của 286 câu cũ để không đoán được theo độ dài. Mã câu cũ được nối sang câu giữ lại ở `QUESTION_ALIAS` (cuối `docs/questions.js`) nên không mất tiến độ đã học.
- **Ôn lại câu đã sai:** app nhớ các câu bạn làm sai (theo tài khoản); ở màn hình chọn đề có nút "🔁 Ôn lại câu đã sai". Trả lời đúng thì câu đó được gỡ khỏi danh sách. Lượt ôn không tính vào bảng xếp hạng.
- **Tiến độ cá nhân:** mục "📈 Tiến độ của bạn" ở màn chọn đề cho thấy chuỗi ngày học liên tiếp, tỉ lệ đúng theo chủ đề, huy hiệu và nút "🎯 Luyện chủ đề yếu nhất" (lưu theo tài khoản; luyện chủ đề không tính bảng xếp hạng).
- **Giảm câu tính toán (31/10/2026):** chủ đề "Tính toán hệ thống" từ 1.038 câu xuống 284 câu (các câu cùng mẫu chỉ khác số được rút lại, mỗi mẫu giữ vài câu trải đều các mức; giữ cả 8 câu có video). Ngân hàng còn 2.720 câu; 138 ảnh không còn câu nào dùng đã xoá khỏi `docs/media/`.
- **Bộ câu hỏi bổ sung hq1–hq150 (31/10/2026):** 150 câu không có câu tính toán: 109 câu chữ về an toàn, lắp đặt, biến tần, tấm pin, pin lưu trữ, đo lường, vận hành, giám sát; 38 câu có hình và 3 câu có video. Hình/video là **mô phỏng** (vẽ lại màn hình biến tần báo lỗi, ảnh nhiệt, ảnh EL, đồng hồ đo, lỗi lắp đặt…), không phải ảnh chụp thật. Công cụ tạo nằm ở `tools/question-gen/`. Ảnh/video thật từ công trình nên thêm qua tab Quản trị → Thêm câu hỏi.
- **Bổ sung câu hỏi có nguồn và có Gemini hỗ trợ (30/11/2026):** 45 câu thực tế cho nhân viên mới do Gemini gợi ý (`tools/question-gen/gen.py`, qua Firebase AI Logic của app) rồi được kiểm tra thủ công: bỏ 24 câu trùng hoặc không chính xác, sửa vài đáp án (`sel.py` → `gem_q.py`). 17 câu chủ đề mới **"Chính sách & pháp luật"** (`law_q.py`) lấy từ tra cứu web: Nghị định 135/2024, Luật Điện lực 2024, Nghị định 58/2025 và 243/2026 (bán điện dư tối đa 50%), thủ tục thông báo (nay gửi UBND cấp xã), PCCC, giá điện 5 bậc từ 01/11/2026. Lưu ý: Gemini trả lời câu pháp luật không ổn định nên câu pháp luật KHÔNG lấy từ Gemini. Quy định thay đổi thường xuyên, cần rà lại định kỳ.
- **Thêm 500 câu mới hq457–hq956 (26/12/2026):** 200 Dễ, 200 Trung bình, 100 Khó, ngân hàng thành 1.408 câu. Thiên về thực tế thi công, an toàn, xử lý sự cố, tư vấn khách; không có bài tính toán. Nguồn và cách tạo ở `tools/question-gen/README.md`. Cùng đợt này sửa câu hq429: theo Nghị định 243/2026/NĐ-CP, hộ gia đình đấu nối hạ áp thông báo cho **UBND cấp xã** (trước đây là Sở Công Thương).
- **Lọc câu lý thuyết, thêm câu hiện trường (30/11/2026):** bộ câu sinh tự động cũ (mã g/tool/sma) thực chất là 189 ý, mỗi ý viết lại 10 kiểu gần giống nhau. Bỏ 66 ý thuần lý thuyết (tiêu chuẩn IEC/UL, PPA/FIT, các loại hiệu suất, công nghệ cell, thương hiệu, hoá học pin, hiệu ứng quang điện, STC…); 123 ý thực tế giữ 3 cách hỏi mỗi ý. Câu đọc biểu đồ/sơ đồ mẫu (img) giữ 2–4 câu mỗi dạng. Thêm 46 câu tình huống hiện trường (`tools/question-gen/field_q.py`: khảo sát, thi công DC/AC, chạy thử, bàn giao, xử lý sự cố, an toàn trên mái, đo kiểm, tác phong tại nhà khách). Ngân hàng còn 827 câu; xoá 309 ảnh không còn dùng.
- **Chỉ giữ câu tính toán dễ (28/11/2026):** chủ đề "Tính toán hệ thống" bỏ hết câu mức Trung bình/Khó (88 câu, gồm 8 câu video tính toán), còn 45 câu (44 câu Dễ: cộng Voc nối tiếp, cộng Isc song song, định luật Ôm, P = U×I; và 1 câu tra bảng chọn kWp trên poster). Ngân hàng còn 2.614 câu; xoá 18 ảnh/video không còn dùng.
- **Bỏ mức Cực khó và Xuất sắc (28/11/2026):** xoá 154 câu (đều là câu tính toán), ngân hàng còn 2.702 câu ở 3 mức Dễ / Trung bình / Khó. Chọn độ khó, phần Học, form thêm/sửa câu hỏi chỉ còn 3 mức; "Hỗn hợp" trộn 40% Dễ · 35% Trung bình · 25% Khó. Bộ lọc bảng xếp hạng vẫn giữ 2 mức cũ để xem kết quả trước đây.
- **Học (tab "📖 Học" trên thanh menu, giữa Làm bài và Xếp hạng):** chọn chủ đề (hoặc tất cả) rồi bấm một mức Dễ / Trung bình / Khó. **Không tính giờ**; trả lời xong thấy ngay đáp án đúng và giải thích (cả khi trả lời đúng), có nút "💡 Xem đáp án" khi chưa biết. Câu trả lời đúng được đánh dấu **đã thuộc** (lưu trên máy, theo tài khoản), mỗi lượt ưu tiên câu chưa thuộc; thanh tiến độ "Đã thuộc x/y" cho từng mức. Không ghi bảng xếp hạng; câu sai vẫn vào danh sách "Ôn lại câu đã sai".
- **Thi (`docs/exam.js`, tách khỏi luyện trắc nghiệm):** khung "🎓 Thi" ở màn Làm bài có 2 đề, mỗi đề 40 câu · 45 phút, trộn 3 mức và xếp từ dễ đến khó; không dùng câu Cực khó / Xuất sắc.
  - **Bài thi mức Dễ:** 50% Dễ · 35% Trung bình · 15% Khó (20 / 14 / 6 câu). **Bài thi mức Khó:** 20% Dễ · 40% Trung bình · 40% Khó (8 / 16 / 16 câu). Tỉ lệ sửa ở `EXAMS` trong `docs/app.js`.
  - **Chấm điểm thang 10:** câu Dễ 1 điểm, Trung bình 1,5, Khó 2, quy đổi về 10. Xếp loại: từ 9 Xuất sắc, từ 8 Giỏi, từ 6,5 Khá, từ 5 Đạt, dưới 5 Chưa đạt. Màn kết quả hiện điểm, xếp loại và số câu đúng từng mức. Đang thi không lộ đáp án; hết giờ tự nộp.
  - **Bảng điểm thi:** tab Xếp hạng → "🎓 Bảng điểm thi", chọn đề Dễ/Khó và Tháng này / Năm nay / Tất cả; mỗi người lấy điểm cao nhất, bằng điểm thì ai làm nhanh hơn xếp trên (top 100). Điểm thi lưu ở Firestore `exam_results`, không trộn vào bảng luyện trắc nghiệm; mạng yếu thì tự gửi lại sau. **Cần dán lại `firestore.rules`** để ghi và đọc được bảng điểm thi. Kiểm thử luật: `tools/rules-test/exam-rules.test.mjs`.
- **Báo câu hỏi sai:** sau khi trả lời có nút "⚑ Báo lỗi" (và dấu ⚑ cạnh mỗi câu sai ở màn kết quả). Báo lỗi gửi vào bộ sưu tập `reports` của Firestore; quản trị viên xem và xoá ở tab Quản trị → Tài khoản (cuối trang). Cần dán lại `firestore.rules` mới (mục 3) để báo lỗi vào được Firestore và hiện trong danh sách của quản trị viên; chưa dán thì app tự chuyển sang gửi báo lỗi qua chia sẻ/email tới quản trị viên (địa chỉ nhận đặt ở `REPORT_EMAIL` trong `docs/app.js`).
- **Xuất Excel:** quản trị viên có nút "⬇ Xuất Excel (CSV) kỳ này" ở tab Xếp hạng (file CSV mở được bằng Excel, gồm tổng hợp từng người và chi tiết từng lượt). Trên điện thoại app sẽ mở bảng chia sẻ để gửi file.
- **Làm bài tiện hơn:** bài làm dở được lưu, mở lại có nút "▶ Tiếp tục bài đang làm" (lưu 12 giờ); chạm vào ảnh câu hỏi để phóng to; sao ☆/★ để đánh dấu câu và ôn riêng ("⭐ Ôn câu đã đánh dấu"); khi làm sai có nút "📚 Xem tài liệu liên quan"; ở màn kết quả bấm "Xem cả câu đúng" để xem lại toàn bộ; hết giờ không tự nhảy sang câu sau ngay (8 giây, hoặc bấm "Câu tiếp theo"); máy rung nhẹ khi đúng/sai.
- **Xếp hạng:** người có ít hơn 3 bài trong kỳ được xếp sau người đủ 3 bài (không đánh số hạng) khi xếp theo điểm; xếp theo "số bài" thì không áp dụng. Muốn đổi số bài tối thiểu, sửa `LB_MIN_GAMES` trong `docs/leaderboard.js`.
- **Báo cáo tiến độ học bài** (tab Quản trị → Tài khoản, thẻ "📈 Tiến độ học bài của thành viên"): xem theo **Ngày / Tuần / Tháng**, lùi về kỳ trước bằng nút ‹. Mỗi thành viên có số ngày học, số câu Học / Luyện / Thi, tỉ lệ đúng, số câu mới thuộc, tổng câu đã thuộc, thời gian học; có biểu đồ số câu theo ngày, danh sách người trong mục Tài khoản **chưa học** trong kỳ và nút xuất CSV. Nhân viên thấy tiến độ của riêng mình (hôm nay, tuần này, tháng này) ở cuối tab Học. Dữ liệu lưu ở Firestore `learn_daily` (mỗi người mỗi ngày một dòng), chỉ quản trị viên đọc được của mọi người. **Cần dán lại toàn bộ firestore.rules** vào Firebase Console → Firestore → Rules → Publish thì mới ghi và xem được. Chỉ tính từ phiên bản này trở đi.
- **Tài liệu: Công cụ tính nhanh** (**hoàn vốn gói Hybrid HMT**: nhập tiền điện hằng tháng ra gói gợi ý và số hoàn vốn in trên tờ gói, chỉ hiện khi tiền điện nằm trong mức của gói; hệ tự nhập thì app tự ước tính theo giá điện 5 bậc từ 01/11/2026 và ghi rõ như vậy; số tấm tối đa/tối thiểu mỗi chuỗi theo Voc lạnh, tỉ lệ DC/AC, dòng điện, CB và sụt áp dây), **Checklist lắp đặt** (tích từng bước, lưu trên máy, chia sẻ được) và nút **"Tải trước tất cả bản vẽ"** để xem khi mất mạng. Các công cụ chỉ để tham khảo; luôn đối chiếu sách hướng dẫn và quy định.
- **Trò chơi 3D:** 5 mini game dùng đồ họa 3D (thư viện Three.js nằm sẵn trong `docs/vendor/`, mã cảnh 3D trong `docs/g3d.js`, tải khi mở tab Chơi lần đầu): xúc xắc lăn trên bàn nỉ có đổ bóng, vòng quay may mắn nghiêng phối cảnh có đèn LED, cá sấu 3D (chạm răng, hàm cạp), thùng gỗ cướp biển 3D (vuốt để xoay, chạm khe để cắm dao), gà chọi 3D theo skin và hạng sao. Nút "🧊 3D" ở menu trò chơi để tắt/bật; máy không có WebGL, bộ nhớ thấp hoặc bật "giảm chuyển động" sẽ tự dùng bản 2D cũ.
- **Run now: HMT (game thứ 6):** kiểu Subway Surfers, 3 làn giữa các tòa nhà điện mặt trời. Chỉ điều khiển bằng vuốt (không còn chạm = nhảy): vuốt trái/phải đổi làn, vuốt lên nhảy (vuốt lên lần nữa trên không = nhảy đôi), vuốt xuống trượt; nhặt xe đạp 🚲 để đạp xe 10 giây: tốc độ x2, kWh mỗi mét x2, tia nắng x2, đâm chướng ngại chỉ hỏng xe chứ không thua; nhặt tia nắng, nam châm, khiên, huy hiệu logo x2; chọn nhân vật Nam/Nữ đồng phục vàng cam. Chướng ngại nhảy qua hoặc nhảy lên được là biến tần (inverter) vẽ theo ảnh thật: GoodWe nắp đỏ, Sungrow trắng có nhãn "INVERTER n", Huawei màu kem; chạy trên mặt biến tần được, hết thì rơi xuống. Từ 120 m có máng đi dây điện vắt ngang cả 3 làn (phải trượt qua), hai đầu máng nối ra ngoài đường với dàn pin mặt trời và biến tần. Mọi game mini đều chơi ở giao diện riêng toàn màn hình, nút ✕ Thoát ở góc trên bên trái để về menu trò chơi. Tòa nhà thấp (cao 1,3 m, mái là tấm pin): nhảy lên mái để chạy trên đó và nhặt thêm tia nắng, hết mái thì rơi xuống đất; đâm thẳng vào tường thì thua. Từ khoảng 150 m có **tia sét giật**: trên đường hiện vòng cảnh báo, rồi sét giáng xuống làn đó, không nhảy hay trượt qua được, chỉ đổi làn (khiên đỡ được một lần). Điểm = kWh (1 kWh mỗi 10 m) + tia nắng/2; bảng xếp hạng **Top 100** theo **Tháng này / Năm nay / Tất cả**, mỗi trang 10 dòng; mỗi ván lọt top là một dòng riêng nên một người có thể có nhiều dòng (một collection `runner_scores`; bảng tháng/năm lọc theo thời gian ghi, nên các điểm cũ cũng tự vào đúng bảng). Có 7 skin (trang phục): 2 skin có sẵn (Đồng phục vàng cam, Điện lực cam đậm), 5 skin mở khóa khi đạt kỷ lục 600 / 1200 / 2000 / 3000 / 5000 điểm (xanh HMT, chiến binh mặt trời, xanh pin, ca đêm phản quang, vàng kim); chọn ở màn chờ, nhớ trên máy. Thêm skin mới: thêm một mục vào `SKINS` đầu `docs/runner.js` (trường `need` là điểm mở khóa). Chướng ngại trên không là **kền kền**: bay ngang từ ngoài đường rồi lao vào một làn trước mặt, kêu to khi tới gần (trượt hoặc nhảy hết cỡ để qua), xuất hiện từ khoảng 110 m và thường xuyên hơn mọi chướng ngại khác. Hết pin có **một cơ hội hồi sinh mỗi ván**: trả lời đúng một câu trắc nghiệm lấy từ ngân hàng câu hỏi (20 giây) thì chạy tiếp, sai là hết pin. Game đã tăng độ khó (tốc độ 9,5 → 23 m/s trong khoảng 2 phút, chướng ngại dày và xuất hiện sớm hơn). Mã ở `docs/runner.js` và `docs/runner-logic.js`, hướng dẫn chi tiết ở `INTEGRACION_RUNNER.md`. **Phải dán lại `firestore.rules` vào Firebase (Rules → Publish) thì điểm mới lên bảng chung (luật mới thêm các đường dẫn bảng theo tháng/năm)**, chưa dán thì kỷ lục chỉ lưu trên máy.
- **Giao diện v3 "Nắng mới" (mặc định):** chủ đề màu tím – hồng – cam, chữ Be Vietnam Pro, thanh tab nằm dưới đáy màn hình trên điện thoại (máy tính vẫn ở trên), thẻ bo tròn lớn, nút gradient có ánh sáng chạy, đáp án đúng nảy lên và đáp án sai rung. Các chủ đề cũ vẫn chọn được ở nút 🎨. CSS nằm trong khối `<style id="ui-v3">` ở `docs/index.html`.
- **Linh vật "Nắng" (trợ lý kiểu AI, `docs/mascot.js`):** mặt trời đội mũ bảo hộ ở góc dưới bên phải, biết chớp mắt, đổi nét mặt, nói bằng bong bóng. Nắng chào khi vào app, gợi ý khi đổi tab, cổ vũ khi trả lời đúng/sai, khen kèm pháo giấy khi được điểm cao, ngủ gật khi để yên lâu. Khi làm bài toàn màn hình, Nắng thu nhỏ ở góc trên. Bấm vào Nắng để mở khung chat: hỏi mã lỗi hay kiến thức (tìm trong tài liệu và ngân hàng câu hỏi có sẵn, chạy ngay trên máy, không gửi dữ liệu đi), "đố mình một câu", "gợi ý ôn tập" (dựa vào phần làm sai nhiều), "mẹo an toàn", "thành tích", "chơi gì". Nút ⤡ trong khung chat để thu nhỏ Nắng.
- **Nhạc của bạn:** trong hộp "Chọn nhạc nền" (nút 🎼) có mục **💿 Nhạc của bạn** → **➕ Thêm nhạc từ máy** để chọn file mp3/m4a trên máy (tối đa 30 MB/bài). Nhạc lưu trong bộ nhớ của app trên chính máy đó (IndexedDB), không tải lên GitHub hay máy chủ, nên không lo bản quyền khi phát hành; máy khác muốn nghe thì tự thêm. Có nút ✏️ đổi tên và 🗑 xoá. Nhạc có bản quyền (bài hát thương mại) không đưa vào thư mục `docs/audio/` vì trang web công khai.
- **Danh sách hệ khách lẻ (chỉ quản trị viên, `docs/khachle.js`):** mục 🔒 cuối tab Công cụ, chỉ hiện với tài khoản quản trị.
  - Dữ liệu (tên, SĐT, địa chỉ, mã KH, thông số hệ, bảng vật tư) lưu ở Firestore `private_docs/khach_le`, **không nằm trong mã nguồn GitHub**. Luật Firestore chỉ cho quản trị viên đọc/ghi; nhân viên và người ngoài không đọc được. Mục này không vào ô tìm kiếm tài liệu và không gửi cho Nắng AI.
  - **Cần dán lại toàn bộ `firestore.rules`** vào Firebase (Firestore → Rules → Publish) để dùng được mục này.
  - **Nhập từ Excel** (chọn được nhiều file một lúc): file danh sách hệ khách lẻ (cột KHÁCH HÀNG, SĐT, Công suất…; dòng phụ không tên = loại tấm pin thứ 2 của hệ phía trên) và file **bảng vật tư công trình** (dòng "Dự án: …", cột STT / VẬT TƯ / ĐƠN VỊ / SỐ LƯỢNG / NGUỒN / GHI CHÚ). Nhập là ghép theo tên khách (bỏ qua dấu, hoa thường, chữ Anh/Chị/Cô/Chú…): hệ có sẵn thì cập nhật, hệ mới thì thêm, không xoá hệ nào.
  - Mỗi hệ: bấm SĐT để gọi, địa chỉ mở Google Maps, nút **📦 Vật tư** xem bảng vật tư (in / lưu PDF), nút **✏️ Sửa** để sửa, thêm ghi chú hoặc xoá. Nút **➕ Thêm hệ** để thêm tay.
  - Kiểm thử luật: `tools/rules-test/private-docs.test.mjs` (cách chạy như README trong thư mục đó).
- **Điểm danh và Kết quả học (`docs/diemdanh.js`):** lần đầu mở app trong ngày (tính theo giờ trên máy, sang ngày lúc 0 giờ) app tự điểm danh và hiện cửa sổ lịch tháng; đóng cửa sổ đó thì hiện kết quả học kèm thơ và câu nhận xét của Nắng. Mở lại trong ngày thì không hiện nữa.
  - Xem lại: khung trên cùng màn Làm bài, hoặc bấm số "ngày liên tiếp" trong "📈 Tiến độ của bạn". Số "ngày liên tiếp" đếm theo điểm danh; huy hiệu chuỗi 3 / 7 / 30 ngày vẫn đếm ngày có làm bài. Ngày đã học trước khi có điểm danh được tính là có mặt.
  - Lưu theo tài khoản trong `user_state` (trường `p`, khoá `d20261230` = số phút trong ngày lúc mở app), giữ 200 ngày gần nhất. Không đổi luật Firestore. Chỉ chính chủ đọc được, quản trị viên chưa xem được của người khác.
  - Đang làm bài hoặc đang chơi thì vẫn điểm danh, cửa sổ chờ tới khi về màn chính. Sửa hoặc thêm lời nhận xét ở `THO` và `VUI` đầu file.
  - Kiểm thử: `tools/app-test/diemdanh.test.mjs` (không cần trình duyệt).
- **Phiếu lắp đặt (`docs/phieu.js`):** mục số 1 của tab Công cụ (và nút "Lập phiếu lắp đặt từ checklist này" cuối Checklist lắp mới).
  - Mỗi công trình một phiếu: thông tin công trình, thiết bị và serial, ảnh tem, số đo từng chuỗi (Voc, cách điện, dòng), điện áp AC, điện trở đất, 35 mục kiểm tra lấy từ `CHECKLIST` trong `docs/app.js` (Đạt / Chưa đạt / Không có, kèm ghi chú), ảnh theo nhóm, kết luận. Xong bấm **Tạo file PDF** rồi gửi hoặc tải về. Ô chữ ký để trống.
  - **Phiếu và ảnh chỉ nằm trên máy** (IndexedDB `hmt-phieu`), không gửi lên máy chủ, ghi được khi mất mạng. Xoá dữ liệu trình duyệt, gỡ app hoặc đổi máy là mất, nên phải xuất PDF trước. Mỗi tài khoản chỉ thấy phiếu của mình trên máy đó. Ảnh nén còn cạnh dài 1600 px, bỏ GPS, tối đa 60 ảnh mỗi phiếu.
  - Mốc đánh giá: Voc theo `vocCheck` (dùng chung với ô "Kiểm tra số đo Voc"), cách điện tối thiểu 1 MΩ. Điện trở đất chưa có mốc nên chỉ ghi số.
  - **Xác nhận và gửi quản lý qua mail:** script `tools/gui-phieu/Code.gs` chạy trong tài khoản Google của người quản lý và gửi thư kèm PDF cho chính tài khoản đó (không ghi địa chỉ mail nào trong mã). App xếp hàng trên máy, mất mạng thì chờ, chỉ ghi "Đã gửi" khi script trả lời. Script chỉ nhận người có trong mục Tài khoản và chưa bị khoá, file tối đa 15 MB, mỗi người 20 thư và cả đội 60 thư mỗi ngày.
    - Cài một lần: script.google.com → dự án mới → dán `Code.gs` → chạy `thuGui` để cấp quyền (nhận được thư thử) → triển khai dạng Ứng dụng web, thực thi bằng tài khoản của bạn, ai cũng truy cập được → dán địa chỉ `/exec` vào `GUI_URL` đầu `docs/phieu.js`. Để trống `GUI_URL` thì app ẩn phần này. Sửa script thì phải Triển khai → Quản lý → phiên bản mới mới có tác dụng, địa chỉ giữ nguyên.
    - Sửa `Code.gs` rồi thì phải tạo phiên bản triển khai mới trên cùng địa chỉ. Kiểm thử: `tools/app-test/phieu-gui.test.cjs`.
  - Muốn chỉ quản trị viên thấy (chạy thử): đặt `CHI_QUAN_TRI = true` đầu file.
  - App APK cần hai plugin `@capacitor/filesystem` và `@capacitor/share` để gửi PDF; bản APK chưa có thì app báo dùng Chrome. Kiểm thử: `tools/app-test/phieu.test.cjs` (không cần trình duyệt).
- **Nhắc học mỗi ngày (`docs/reminder.js`):** mục "🔔 Nhắc học mỗi ngày" ở màn Làm bài.
  - **App Android (từ bản 1.2.0):** bật công tắc, chọn giờ → app đặt sẵn thông báo cho 14 ngày tới (plugin `@capacitor/local-notifications`, chạy trên máy, không cần máy chủ, kể cả khi không mở app). Hôm nào đã làm bài thì không nhắc; thông báo ghi chuỗi ngày học ("🔥 Giữ chuỗi 5 ngày học!"). Mỗi lần mở app lịch được xếp lại; bỏ app quá 14 ngày thì thông báo cuối là "Lâu rồi không gặp!". Bấm thông báo → mở tab Làm bài. Android 13+ sẽ hỏi quyền thông báo; nếu đã từ chối, vào Cài đặt điện thoại → Ứng dụng → Trắc Nghiệm ĐMT → Thông báo. Có nút "Gửi thử 1 thông báo".
  - **Trình duyệt / iPhone:** web không tự hẹn giờ được, nên có nút "📅 Thêm nhắc học vào Lịch" tải file `.ics` lặp mỗi ngày (có báo nhắc) để Lịch điện thoại/Google Calendar tự nhắc.
  - **Trong app:** khi hôm nay chưa học, Nắng nhắc giữ chuỗi ngày học. App Android bản cũ (chưa có plugin) sẽ được nhắc cập nhật.
- **Nắng AI (Gemini, miễn phí):** câu hỏi tự do được gửi tới Google Gemini qua **Firebase AI Logic** (mô hình `gemini-flash-lite-latest` tự lên đời theo Google, dự phòng `gemini-3.5-flash-lite` và `gemini-flash-latest`; các đời cũ như 2.5 Google đã đóng với dự án mới). Không có khóa API trong mã: app dùng chính dự án Firebase. Nắng kèm đoạn tài liệu và câu hỏi liên quan trong app vào câu hỏi để trả lời đúng chuyên môn, nhớ 8 lượt chat gần nhất, giới hạn 40 câu AI/người/ngày. Nếu AI chưa bật, hết lượt hoặc mất mạng, Nắng tự quay về trả lời từ tài liệu như trước. Thư viện đóng gói sẵn ở `docs/vendor/firebase-ai-12.19.0.mjs` (không tải từ gstatic).
  - **Bật AI (làm 1 lần):** Firebase Console → dự án → **Build → AI Logic** → **Get started** → chọn **Gemini Developer API** (gói Spark miễn phí, không cần thẻ) → bấm bật API. Chờ vài phút rồi hỏi Nắng thử.
  - **Nên bật App Check** (AI Logic → Settings / App Check với reCAPTCHA Enterprise cho web, Play Integrity cho APK) để người ngoài không lấy cấu hình Firebase dùng chùa hạn mức AI.
  - Hạn mức miễn phí của Gemini Developer API có giới hạn số lượt/phút và /ngày; vượt quá thì Nắng tự trả lời từ tài liệu.
- **Nền chủ đề năng lượng mặt trời:** giao diện toàn màn hình của mọi game mini và của phần làm trắc nghiệm dùng nền vector `docs/bg-solar.svg` (dọc, cho điện thoại) và `docs/bg-solar-wide.svg` (ngang, cho máy tính): bầu trời hoàng hôn, mặt trời, mây, đồng pin mặt trời, cột điện cao thế. Ảnh tập thể nhân viên (`docs/hmt-bg.jpg`) làm nền mờ (phủ màu xanh đậm) cho sân xúc xắc, vòng quay, khám răng, thùng gỗ và đá gà. Đá gà có sân thi đấu 3D: nền cát có vòng phấn, hàng rào gỗ, băng rôn "ĐẤU TRƯỜNG HMT", cờ hiệu, đèn pha và bó rơm.
- **Giao diện thương hiệu cho mini game:** logo Hiệp Minh Thịnh (`docs/logo.png`) nằm ở dải đầu menu trò chơi, làm dấu mờ ở góc sân chơi, trên mặt bàn xúc xắc, tâm vòng quay, mũ bảo hộ cá sấu, thùng gỗ cướp biển và sàn đấu gà. Màu theo thương hiệu (xanh dương, vàng, cam, xanh lá); xúc xắc có tia nắng thay cung hoàng đạo; ô mặc định vòng quay là câu hỏi về điện mặt trời. Ảnh tập thể công ty (`docs/hmt-bg.jpg`) chỉ làm nền tối mờ ở sân đấu gà, không dán lên đồ vật.
- **Tìm trong Tài liệu:** ô tìm kiếm ở đầu tab Công cụ, tìm được cả tên hãng, mã lỗi, thuật ngữ (không cần gõ dấu).
- **Ảnh đại diện:** lấy từ ảnh tài khoản Google, hiện cạnh tên ở đầu trang và ở bảng xếp hạng (không có ảnh thì hiện chữ cái đầu; lượt làm ẩn danh không kèm ảnh). Để ảnh hiện cho **mọi người** trong bảng xếp hạng, cần dán lại `firestore.rules` mới vào Firebase (mục 3, bước Rules → Publish) vì luật có thêm trường `photo`. Chưa dán thì app vẫn chạy bình thường, chỉ là ảnh của người khác chưa hiện.
- Thanh tab gồm **Làm bài, Xếp hạng, Công cụ** (tên cũ của tab Công cụ là Tài liệu, đổi ngày 30/12/2026) và, với quản trị viên, **Quản trị** (Thêm câu, Quản lý, Tài khoản).

## Quản lý quyền truy cập
**Quản trị → 👥 Tài khoản → Ai được vào làm bài?**
- **Mọi tài khoản Google** (mặc định): ai cũng vào được, trừ email bị **Khoá**.
- **Chỉ email trong danh sách**: dán email nhân viên (mỗi dòng một email) rồi **Thêm vào danh sách**; người ngoài đăng nhập Google được nhưng không vào được phần mềm.
- Mỗi dòng có: sửa tên hiển thị, đổi vai trò (Nhân viên / Quản trị viên), **Khoá**, **Xoá**.

**Báo người mới đăng nhập (`docs/newusers.js`):** khi một email chưa có trong danh sách vào app, tab Quản trị của quản trị viên hiện số đỏ (hiện ngay nếu đang mở app), kèm tên, email và giờ vào lần đầu ở đầu mục Tài khoản. Chọn **Thêm vào nhân viên**, **Khoá** hoặc **Đã xem**. App vẫn mở cho mọi tài khoản Google.
- Báo chỉ hiện khi mở app; đẩy thông báo lúc app đang tắt cần Cloud Functions (gói Blaze trả phí) nên chưa làm.
- Dữ liệu ở Firestore `new_users/{uid}` (email, tên Google, giờ vào), chỉ quản trị viên đọc được, tự xoá khi thêm hoặc khoá. **Cần dán lại toàn bộ `firestore.rules`** (mục 3); chưa dán thì mọi người vẫn đăng nhập bình thường, chỉ chưa có báo.
- Bản ghi do app của người đăng nhập gửi, nên người rành kỹ thuật dùng mã riêng có thể tránh bị báo. Danh sách đầy đủ luôn có ở Firebase → Authentication → Users.

Nếu thấy người lạ làm bài: chuyển sang "Chỉ email trong danh sách", hoặc khoá email đó, hoặc vào Firebase → Authentication → Users → **Disable account**. Lượt làm bài lạ xoá được trong bảng xếp hạng (bấm tên → 🗑).

## Bảng xếp hạng
- Chọn **Ngày / Tuần / Tháng / Năm**; nút ‹ › xem kỳ trước hoặc kỳ sau; tuần tính từ thứ Hai đến Chủ nhật.
- Mỗi người hiện **số bài, điểm trung bình (%), điểm cao nhất (%)**. Xếp theo Trung bình, Cao nhất hoặc Số bài.
- **Độ khó:** chọn Tất cả / Dễ / Trung bình / Khó / Cực khó / Xuất sắc / Hỗn hợp để xếp hạng riêng từng mức. "Hỗn hợp" là các lượt làm bài chọn "Tất cả mức độ". Các lượt làm trước đó cũng lọc được.
- Quản trị viên bấm vào tên để xem từng lượt làm bài và xoá lượt thử. Nhân viên chỉ mở được lượt của chính mình.
- Ngày giờ do máy chủ ghi nên không sửa được từ máy nhân viên.
- Ở chế độ mở, **mọi người đăng nhập đều xem được bảng xếp hạng** (tên Google và điểm của người đã làm bài). Muốn kín hơn thì chuyển sang "Chỉ email trong danh sách".

## iPhone, iPad: nút "Cài app" có hình chỉ dẫn
Mở trang bằng **Safari**: sau vài giây hiện thanh **Cài app** như bên Android. Safari không cho trang web tự bật hộp cài, nên bấm vào thì mở khung chỉ 3 bước (Chia sẻ → Thêm vào Màn hình chính → Thêm), hình khác nhau theo bản Safari 27, 26 và cũ hơn. Bấm ✕ trên thanh thì ẩn 14 ngày, bấm "Đã thêm xong" thì ẩn một năm. Mở trong Zalo, Facebook hoặc trình duyệt khác thì nhắc mở bằng Safari. Không hiện khi mở từ biểu tượng. Mã ở `docs/cai-ios.js`, thử bằng `tools/app-test/cai-ios.test.cjs`. Apple đổi chỗ nút thì sửa hàm `ciBuocMot`.

App mở từ biểu tượng không dùng chung đăng nhập với Safari nên phải đăng nhập Google lại một lần. Google không trả kết quả về thì nút đăng nhập tự mở lại sau vài giây kèm cách khác: dùng trong Safari, hoặc xoá biểu tượng rồi thêm lại và tắt dòng "Mở dưới dạng ứng dụng web". Chưa thử trên iPhone thật (31/12/2026).

## Android: nút "Cài app" từ Chrome
Mở trang bằng **Chrome** trên Android: khi Chrome báo trang cài được, dưới màn hình hiện thanh **Cài app**, bấm là app có biểu tượng trên màn hình chính, không cần file APK hay khoá ký. Thanh không hiện trong app APK cũ và khi đã cài; mở link trong Zalo, Facebook thì hiện nhắc "mở trang này bằng Chrome". Bấm ✕ thì thanh ẩn 14 ngày. Mã ở `docs/update.js`, thử bằng `tools/app-test/apk-bar.test.cjs`.

## Nút quay lại của điện thoại
Bấm một lần thì lùi một bước: đóng cửa sổ đang mở, từ phần nhỏ ra phần lớn, rồi về trang chủ (tab **Làm bài**). Ở trang chủ, bấm lần đầu hiện "Bấm lần nữa để thoát", bấm liền lần nữa mới thoát. Đang làm bài thì app hỏi trước, bài được lưu để làm tiếp; đang nhập phiếu lắp đặt thì phiếu tự lưu rồi về danh sách phiếu. Mã nằm ở `docs/lui.js`. Giới hạn: máy có Chrome cũ, nếu vừa mở app mà chưa chạm vào màn hình lần nào thì Chrome không cho app chặn, bấm quay lại là thoát.

## App Android (APK) — dựng tự động trên GitHub (không còn dùng, giữ cho người đang có APK)
APK cũ chứa bản web cũ, kèm mật khẩu admin cũ: **gỡ bản cũ khỏi điện thoại** (khoá ký bản mới khác bản cũ nên không cài đè được). Bản mới mở thẳng trang web (sửa web là mọi người tự có bản mới) và đăng nhập Google bằng plugin gốc của Android. Mã dự án nằm trong thư mục `android-app/`; GitHub tự dựng file APK, không cần Android Studio.

**Làm một lần (khoảng 5 phút):**
1. Vào Firebase → **Project settings (Cài đặt dự án) → Your apps**. Nếu chưa có app Android thì **Add app → Android**, tên gói `com.hiepminhthinh.tracnghiem`. Trong app Android đó bấm **Add fingerprint** và dán SHA-1 của khoá ký mới:
   `48:0E:61:34:59:F5:E1:A4:54:79:19:62:B1:DD:52:B9:57:99:B7:C4`
   (có thể giữ thêm SHA-1 cũ nếu đang có).
2. Bấm **Download google-services.json**.
3. Vào repo trên GitHub → thư mục `android-app/android/app` → **Add file → Upload files** → kéo file `google-services.json` vào → Commit (nhánh `trang-web`).
4. GitHub tự chạy **Actions → Dựng APK Android** (khoảng 5–10 phút). Xong thì file nằm ở **Releases → "Ứng dụng Android (APK) mới nhất"** (tên `trac-nghiem-dmt.apk`), tải về điện thoại và cài. Android sẽ hỏi cho phép cài từ nguồn ngoài.
Nếu quy trình đỏ chữ "Thiếu google-services.json" nghĩa là chưa làm bước 3.

**Hoặc dựng ngay trên máy tính có Android Studio** (không cần chờ GitHub): tải repo về, đặt `google-services.json` vào `android-app/android/app/`, mở terminal trong `android-app` rồi chạy:
```
npm ci
npx cap sync android
cd android
gradlew assembleRelease      # Mac/Linux: ./gradlew assembleRelease
```
File APK nằm ở `android-app/android/app/build/outputs/apk/release/app-release.apk`. Hoặc mở thư mục `android-app/android` bằng Android Studio → Build → Build APK(s) (chọn biến thể `release`). Cần JDK 17 (Android Studio có sẵn).

**Khoá ký APK (từ 30/12/2026):** khoá ký KHÔNG nằm trong repo. Nó nằm trong GitHub Secrets của repo (Settings → Secrets and variables → Actions) với 4 tên: `ANDROID_KEYSTORE_BASE64` (file khoá .jks mã hoá base64), `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`. Thiếu Secrets thì workflow bỏ qua bước dựng APK. Mỗi lần dựng, log của bước "Kiểm tra khoá ký" in SHA-1 và SHA-256 của khoá; hai mã này phải được khai báo trong Firebase (Cài đặt dự án → ứng dụng Android) thì đăng nhập Google trong app mới chạy. Cất một bản sao file .jks và mật khẩu ở nơi an toàn (ví dụ trình quản lý mật khẩu): mất khoá thì mọi người phải gỡ app và cài lại. Dựng thử tự chạy khi sửa android-app/; muốn đăng bản mới lên Releases thì bấm tay Actions → Dựng APK Android → Run workflow (nhánh trang-web). Khoá cũ từng nằm trong repo đã bị bỏ vì công khai.

**Khi cập nhật app:** sửa số `versionCode`/`versionName` trong `android-app/android/app/build.gradle`, đẩy lên; sau khi có APK mới, chạy
`python3 tools/bump_version.py --apk-version <số mới> --apk-url https://github.com/kirateppei/tracnghiem_hmt/releases/download/apk-latest/trac-nghiem-dmt.apk --apk-notes "Nội dung"`
để app cũ báo có bản mới.

## Cập nhật phần mềm cho mọi người (kể cả app Android)
- **Cách hoạt động:** sau mỗi lần có bản mới trên GitHub (chờ Pages build xong), người đang mở trang hoặc app sẽ thấy **thanh vàng ở đầu màn hình**: "Có bản cập nhật mới — nội dung". Thanh hiện trong vòng 5 phút hoặc ngay khi mở lại app. Bấm **Cập nhật ngay** để tải bản mới, **Để sau** thì chưa nhắc lại cho tới khi có bản mới hơn.
- Phần mềm **không tự tải lại** để khỏi mất bài đang làm; nếu đang làm bài dở sẽ hỏi xác nhận. Cuối trang có dòng "Phiên bản … · Kiểm tra cập nhật" để kiểm tra bằng tay.
- **Áp dụng cho:** trang web, iPhone (thêm vào Màn hình chính) và app Android **sau khi cài APK mới** theo mục trên (app mở thẳng trang web). APK cũ chứa bản web cũ bên trong nên không có tính năng này.
- **Người cập nhật (chủ phần mềm hoặc Claude):** trước mỗi lần commit có sửa trong `docs/`, chạy
  `python3 tools/bump_version.py --notes "Nội dung bản mới"`
  Script tự đóng dấu phiên bản theo nội dung (không phải tăng số tay) và cập nhật `docs/version.js`, `docs/version.json`, `docs/index.html`. Quên chạy thì điện thoại sẽ không biết có bản mới.
- **Khi nào phải cài lại file APK:** chỉ khi đổi phần vỏ Android (ví dụ thêm plugin hoặc đổi biểu tượng); xem mục "App Android (APK)" ở trên.

## Giới hạn cần biết
- **Gói miễn phí (Spark)** cho 50.000 lượt đọc và 20.000 lượt ghi mỗi ngày, dư cho 20 người. Xem bảng xếp hạng cả **Năm** tải nhiều dữ liệu nhất nên chỉ tải khi mở và nhớ tạm 5 phút (bấm lại nút kỳ để làm mới).
- **Chế độ mở không giới hạn tần suất ghi.** Luật chỉ kiểm tra từng lượt có hợp lệ (đúng người, đúng giờ, điểm không vượt tổng số câu). Nếu có người gửi hàng loạt, hãy chuyển sang "Chỉ email trong danh sách".
- **Điểm do trình duyệt gửi lên**, nên người rành kỹ thuật vẫn gửi được điểm giả hợp lệ. Đây là bảng kiểm tra nội bộ, không dùng làm bằng chứng thi cử nghiêm ngặt.
- **Phần Firebase thật chưa được thử** khi viết (đăng nhập Google, đọc/ghi Firestore, luật); mới kiểm tra giao diện và logic bằng trình duyệt giả lập với bộ câu hỏi demo. Hãy thử với 1–2 tài khoản ở mục 7 trước khi mời cả nhóm.
- Câu hỏi tự thêm có video lớn hơn khoảng 1 MB không lưu được lên máy chủ (giới hạn của Firestore); phần mềm sẽ báo và lưu tạm trên máy đó.
