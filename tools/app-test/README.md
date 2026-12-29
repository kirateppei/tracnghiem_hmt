# Kiểm thử app bằng trình duyệt
Cần Node.js và Playwright (có Chromium). Firestore được giả lập trong bộ nhớ, không đụng dữ liệu thật.
```
NODE_PATH=<thư mục node_modules có playwright> node tools/app-test/study.test.cjs
```
Kiểm tra: chuyển dữ liệu cũ, đồng bộ hai máy, lịch ôn 1–3–7 ngày, lộ trình 4 tuần, tỉ lệ đề thi.

Các bộ khác: `docs.test.cjs` (tab Tài liệu), `c-features.test.cjs` (tải tài liệu/trò chơi khi cần, đề thi cân theo chủ đề, báo cáo theo chủ đề, nhập Excel với file `fixtures/cau-hoi-thu.xlsx`).
