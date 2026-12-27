# Kiểm thử app bằng trình duyệt
Cần Node.js và Playwright (có Chromium). Firestore được giả lập trong bộ nhớ, không đụng dữ liệu thật.
```
NODE_PATH=<thư mục node_modules có playwright> node tools/app-test/study.test.cjs
```
Kiểm tra: chuyển dữ liệu cũ, đồng bộ hai máy, lịch ôn 1–3–7 ngày, lộ trình 4 tuần, tỉ lệ đề thi.
