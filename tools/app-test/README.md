# Kiểm thử app bằng trình duyệt
Cần Node.js và Playwright (có Chromium). Firestore được giả lập trong bộ nhớ, không đụng dữ liệu thật.
```
NODE_PATH=<thư mục node_modules có playwright> node tools/app-test/study.test.cjs
```
Kiểm tra: chuyển dữ liệu cũ, đồng bộ hai máy, lịch ôn 1–3–7 ngày, lộ trình 4 tuần, tỉ lệ đề thi.

Các bộ khác: `docs.test.cjs` (tab Tài liệu), `c-features.test.cjs` (tải tài liệu/trò chơi khi cần, đề thi cân theo chủ đề, báo cáo theo chủ đề, nhập Excel với file `fixtures/cau-hoi-thu.xlsx`).

Thêm từ lần kiểm tra thứ hai (30/12/2026):
- `quiz-fixes.test.cjs`: đồng hồ bài luyện, kết thúc sớm, nộp bài thi một lần, chế độ Học, tiếp tục bài, ẩn danh, CSV, nhạc nền.
- `admin-xss.test.cjs`: chặn chèn mã ở báo lỗi và tên chủ đề, nhập JSON, đề thi có nhiều chủ đề tự tạo, nén ảnh câu hỏi.
- `ui-layout.test.cjs [thư-mục-ảnh] [thư-mục-docs]`: giao diện điện thoại 320/360/390 px.
- `sw.test.cjs`: service worker khi mạng chậm.
- `privacy.test.cjs` (node thuần): PDF bản vẽ là ảnh phẳng, ảnh không còn metadata, đường dẫn ảnh đủ.
- `no-shuffle.test.cjs` (node thuần): câu nào không được xáo đáp án.
- `newusers.test.mjs`: báo người mới đăng nhập, từ đăng nhập tới thêm/khoá, chạy trong jsdom nối trình giả lập Firebase (Auth + Firestore) với đúng `firestore.rules`; cách chạy ở đầu file.
- `c-features.test.cjs` có thêm ca nhập Excel khó (`fixtures/nhap-kho.xlsx`, tạo bằng `fixtures/make-xlsx-fixtures.py`) và ca mạng chậm khi ghi tiến độ.
- `baogia.test.cjs [thư-mục-ảnh]`: Báo giá nhanh: đọc số kiểu Việt Nam, gói và hoàn vốn (đối chiếu phép tính độc lập), chèn mã, bảng giá quản trị, mất mạng, ảnh PNG và PDF, chia sẻ. Bộ này tự mở máy chủ nhỏ trên máy vì canvas không xuất ảnh được từ `file://`.
- `phieu.test.cjs` (Phiếu lắp đặt) và `phieu-gui.test.cjs` (xác nhận, gửi quản lý, script `tools/gui-phieu`): dùng chung `phieu-dom.cjs`, chạy bằng jsdom nên không cần trình duyệt (`npm i jsdom fake-indexeddb @napi-rs/canvas` ở thư mục ngoài repo rồi đặt `NODE_PATH`). Không thay được việc thử máy ảnh và chia sẻ trên điện thoại thật.

Thêm (đối chiếu sách biến tần, 12/2026):
- `inverters.test.cjs [file-ảnh]`: mục Cài đặt biến tần, nhãn ✓ sách hãng / ⚠ tuỳ model, link sách đối chiếu, câu cảnh báo đầu mục.
- `diemdanh.test.mjs`: Điểm danh và Kết quả học (mỗi ngày một lần, đổi máy, mất mạng, qua đêm, đang làm bài, lời nhận xét), chạy bằng happy-dom; cách chạy ở đầu file.
- `index-sach.test.cjs` (node thuần, chạy trước mỗi lần đưa lên): index.html không còn dấu xung đột, không nạp script hai lần, không có chữ thừa trong body. `bump_version.py` cũng từ chối đóng dấu khi gặp hai lỗi đầu.
- `khoi-dong.test.cjs [thư-mục-docs]`: mở app khi mạng chậm (đăng nhập xong trước khi script cuối trang về), script hỏng hoặc kẹt, mất mạng, đăng xuất rồi vào lại; soát mục 1, 2, 3 của tab Công cụ. Chạy bằng jsdom như `phieu.test.cjs`. Script mới gắn vào app bằng cách bọc `enterApp` thì thêm tên vào `CUOI` trong file này.
- `apk-bar.test.cjs`: thanh "Cài app" (cài thẳng từ Chrome) chỉ hiện trên Chrome Android khi Chrome báo cài được; không hiện trong app cũ hay khi đã cài; trong Zalo/Facebook nhắc mở bằng Chrome; ✕ thì im 14 ngày.
- `cai-ios.test.cjs [thư-mục-ảnh]`: thanh và khung "Cài app" trên iPhone, iPad (`docs/cai-ios.js`) theo từng bản Safari, và nút đăng nhập không bị treo khi app mở từ biểu tượng. Chromium khai userAgent của iPhone, không thay được việc thử trên iPhone thật.
- `nut-lui.test.cjs`: nút quay lại của điện thoại (`docs/lui.js`): từng phần lùi về đâu, đang làm bài hoặc nhập dở thì không mất, chỉ thoát khi bấm hai lần liền ở trang chủ. Lịch sử giả lập theo luật của Chrome Android, chạy bằng jsdom như `khoi-dong.test.cjs`. Thêm cửa sổ hay màn hình mới thì thêm chỗ lùi trong `lui.js` và một ca ở đây.
