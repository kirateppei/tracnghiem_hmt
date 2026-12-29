# Kiểm thử luật Firestore (chạy trên trình giả lập, không đụng dữ liệu thật)

Cần Node.js và Java. Chạy từ một thư mục tạm có cài `firebase-tools`, `@firebase/rules-unit-testing` và `firebase`:

```
mkdir /tmp/rt && cd /tmp/rt && npm init -y && npm i firebase-tools@13 @firebase/rules-unit-testing@3 firebase@10
cp <repo>/firestore.rules . && cp <repo>/tools/rules-test/runner-rules.test.mjs test.mjs
echo '{ "firestore": { "rules": "firestore.rules" }, "emulators": { "firestore": { "port": 8089 }, "ui": { "enabled": false } } }' > firebase.json
npx firebase emulators:exec --only firestore --project demo-hmt "node test.mjs"
```

Thêm từ lần kiểm tra thứ hai (30/12/2026):
- `tighten-rules.test.mjs`: các điều kiện mới (mã báo lỗi 20 ký tự, pct khớp điểm, giá trị cat/wrong, email đúng tài khoản). Chạy như trên, chép file này thành test.mjs.
- `static-check.mjs`: kiểm tĩnh không cần trình giả lập, `node tools/rules-test/static-check.mjs`. Thêm chủ đề mới vào CATEGORIES thì phải thêm mã vào catKeys() trong firestore.rules.
- `new-users.test.mjs`: luật `new_users` (báo người mới đăng nhập): người dùng chỉ tạo được bản của chính mình, chỉ quản trị viên đọc, đánh dấu đã xem, xoá.
