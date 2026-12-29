# Bộ câu hỏi hq1–hq150 (không có câu tính toán)

- `text_q.py`: 109 câu hỏi chữ; `img_q.py`: 38 câu có hình + 3 câu có video (mỗi dòng ghi tên cảnh vẽ).
- `scenes.html`: các cảnh mô phỏng vẽ bằng SVG (màn hình biến tần, ảnh nhiệt, ảnh EL, đồng hồ đo, lắp đặt sai…) và 3 video (`SV`).
- `shot.js` chụp cảnh ra PNG, `vid.js` xuất khung hình rồi ghép video bằng ffmpeg (6 khung/giây, h264).
- `build.py` đổi hình sang webp, chép vào `docs/media/`, xáo đáp án và nối vào `docs/questions.js` (đã chạy một lần, chạy lại sẽ thêm trùng).
Hình là mô phỏng, không phải ảnh chụp thật. Có ảnh/video thật từ công trình thì thêm câu hỏi qua tab Quản trị.

## Bộ hq151–hq181: cách dùng máy đo (31/10/2026)
- `meter_q.py`: 30 câu (1 câu trùng đã bỏ) về ampe kìm, máy đo cách điện, camera nhiệt, máy đo điện trở đất.
- 14 câu dùng **ảnh thật từ công trình** do công ty gửi (đã cắt bỏ dấu thời gian/địa điểm, làm mờ bản đồ, tọa độ GPS và khuôn mặt người) — ảnh gốc không lưu trong repo; 1 ảnh máy Kyoritsu 3005A là ảnh sản phẩm.
- 2 câu dùng hình mô phỏng `earth3p` (đo điện trở đất 3 cực).

## hq182–hq187: ảnh thật ampe kìm SEW 3900 CL đo điện áp DC tại cực tủ pin (`meter_q2.py`, chạy bằng build2.py đổi tên file câu hỏi).
## hq188–hq193: súng đo nhiệt hồng ngoại Hioki FT3700 (`meter_q3.py`, ảnh sản phẩm do công ty gửi).
## hq194–hq198: máy đo điện trở đất Kyoritsu 4105A (`meter_q4.py`, ảnh sản phẩm do công ty gửi).
## hq199–hq207: nhận biết và sử dụng biến tần Huawei, GoodWe (`inv_q.py`, ảnh sản phẩm đã cắt bỏ logo và huy hiệu của đại lý).
## hq208–hq216: hệ hybrid LuxPower/Senergy, đọc app giám sát (`hyb_q.py`; ảnh công trình đã làm mờ mặt người, bản đồ, dấu thời gian; ảnh lắp đặt đã cắt số điện thoại quảng cáo).
## hq217–hq229: tủ tụ bù, tủ phân phối ACB/MCCB, phát quang và phun cỏ nhà máy (`site_q.py`; ảnh công trình đã làm mờ bản đồ, dấu thời gian, cắt watermark Timemark).
## hq230–hq239: máy đo cách điện Hioki IR4053, đo kiểm tại biến tần, đào rãnh, Huawei đang vận hành, đo AC (`site_q2.py`; đã làm mờ mặt người, GPS, bản đồ, cắt dấu thời gian).
## hq240–hq305: 66 câu từ ảnh công trình thật (`site_q3.py`): phòng biến tần, tủ điện, MBA, hệ Solis hybrid, tủ gom chuỗi, Sungrow + app, đầu MC4 cháy/nứt, tấm pin vỡ/cháy, phát quang, đo cách điện, đo nhiệt. Đã làm mờ mặt người, GPS, bản đồ, dấu thời gian/địa điểm; bỏ ảnh trùng.
## hq306–hq329: 24 câu tư vấn khách hàng từ bộ poster 7 ngày của HMT (`sale_q.py`): giá điện bậc thang từ 01/11/2026, chọn kWp theo kWh/tháng, quy trình 4 bước, bán 50% điện dư, hòa lưới vs hybrid, 5 hiểu lầm, bảo hành 10 năm và cú pháp SOLAR.

## hq457–hq956: 500 câu mới (26/12/2026) – 200 Dễ, 200 Trung bình, 100 Khó
- Nội dung ở `bank500/*.txt` (`de*` = Dễ, `tb*` = Trung bình, `kho*` = Khó). Mỗi dòng: `câu hỏi|đáp án đúng|sai 1|sai 2|sai 3|giải thích`, dòng `@…` là danh mục.
- `build500.py`: chạy không có `--write` để xem các cặp nghi trùng (so với ngân hàng cũ và giữa các câu mới, tính cả đáp án) và thống kê độ dài đáp án; thêm `--write` mới ghi vào `docs/questions.js` (đã chạy một lần, chạy lại sẽ thêm trùng).
- Câu pháp luật lấy từ tra cứu web (QCVN 25:2025/BCT, Nghị định 62/2025, 58/2025, 243/2026, Quyết định 768/QĐ-TTg); quy định hay đổi nên cần rà định kỳ.
- Đáp án đúng chỉ là đáp án dài nhất ở khoảng 25% số câu, để không đoán được theo độ dài.

## Gộp câu viết lại và cân độ dài đáp án (27/12/2026)
- Các nhóm (`group`) có nhiều câu cùng ý chỉ giữ 1 câu: 1.408 → 1.135 câu. Mã câu bỏ đi nối sang câu giữ lại qua `QUESTION_ALIAS`.
- Số câu cũ có đáp án đúng dài hơn hẳn (trên 10%) mọi đáp án sai: 171/635 (27%), cả ngân hàng 272/1.135 (24%). Khi thêm câu mới, viết ít nhất một đáp án sai dài ngang đáp án đúng.

## Câu hỏi từ bản vẽ hq957–hq985 (29/12/2026)
- 29 câu, 11 hình cắt từ `docs/banve/hd/`. Khi cắt hình mới: bỏ khung tên, tên chủ đầu tư, địa chỉ, số điện thoại, số serial.
- Trường `time` (giây) cho câu cần thêm thời gian đọc hình; không có thì dùng thời gian mặc định.

## Rà soát và bổ sung (29/12/2026)
- hq986–hq1027: 42 câu mới (soạn tay, không dùng script): 7 câu pháp luật theo Nghị định 58/2025 đã sửa đổi bởi Nghị định 243/2026 (văn bản hợp nhất số 52), 13 câu đọc bản vẽ (Đồng Tâm, Thuận Lợi, Tân Hưng, Minh Hưng, An Phú; ảnh cắt từ `docs/banve/hd/` sau khi đã che khung tên), 9 câu giám sát vận hành, 13 câu tình huống Khó (Kiến thức cơ bản, Đấu nối lưới).
- Sửa hq421, hq422, hq431 (trước đây hỏi theo Nghị định 135/2024 đã hết hiệu lực).
- Viết lại 166 phần giải thích chỉ nhắc lại đáp án; viết lại một đáp án sai ở 45 câu có đáp án đúng dài hơn hẳn.
- Gộp 12 cụm câu cùng đề bài (chỉ khác hình) vào chung `group`, để một đề không ra hai câu giống nhau.
- Bản vẽ trong `docs/banve/`: đã che khung tên, chữ ký, số serial; PDF tạo lại từ ảnh đã che. Khi thêm bản vẽ mới bằng `add_drawings.py`, nhớ che khung tên trước khi đưa lên.

## Cân độ dài đáp án (30/12/2026)
- Viết lại đáp án sai ở 220 câu, rút gọn đáp án đúng ở 36 câu, sửa các cặp đáp án sai gần trùng nhau (một cái là phần đầu của cái kia).
- Đáp án đúng là câu dài nhất: 36,7% → 25,5% (ngẫu nhiên là 25%); là câu ngắn nhất: 6,0% → 9,5%; dài hơn mọi đáp án sai trên 10%: 21,7% → 9,7%.
- Khi thêm câu mới: viết ít nhất một đáp án sai dài ngang đáp án đúng; khi nhập từ Excel, app cảnh báo dòng có đáp án đúng dài hơn hẳn.

## Rà lần 2: đáp án không đoán được theo hình thức (29/12/2026)
- `bias_check.py`: đo hạng độ dài đáp án đúng (1–4), tỉ lệ nằm trong 2 đáp án dài nhất (tổng, theo độ khó, chủ đề), dấu phẩy / "và" / từ tuyệt đối ở đáp án đúng so với sai, "số ở giữa" cho câu đáp án số, vị trí A–D; có thêm dấu hiệu theo dõi ("hoặc", "vì", ngoặc, "/", ";"). Chạy: `python3 tools/question-gen/bias_check.py [file] [--list]`.
- `len4/*.json` + `len4_apply.py`: bản sửa theo id (đáp án theo vị trí, câu hỏi, giải thích, độ khó, nhóm), áp theo thứ tự tên file; không đổi chỉ số đáp án đúng trừ khi ghi `c`. Chạy không `--write` để xem số câu thay đổi. `len4_dump.py` in câu để soạn tiếp.
- `check_struct.py [--orig bản_cũ.js]`: 4 đáp án, chỉ số hợp lệ, id/alias, đáp án trùng sau chuẩn hoá, ảnh tồn tại; so với bản cũ để thấy câu hỏi/nhóm/ảnh nào bị đổi.
- Kết quả: hạng 1–4 của đáp án đúng 24/31/26/19% (trước 29/54/5/12%); nằm trong 2 dài nhất 55% (trước 83%; Khó 94,5% → 55%); chênh dấu phẩy +9 điểm (trước +31), "và" +7 (trước +20). Câu số: thay ×0,85/×1,15 bằng lỗi tính thật (quên nhân số tấm, đếm thiếu, chia nhầm, nhân hệ số 1,25, lấy điện áp sạc đầy, đọc nhầm điểm MPP).
- Khi viết câu mới: đáp án sai là hiểu lầm thật, dài và cấu trúc tương đương đáp án đúng (có thể có dấu phẩy, "và"); đáp án đúng không nên luôn là câu "đầy đủ, liệt kê nhiều ý"; chạy `bias_check.py` trước khi nạp.

### Rà lần 3 (30/12/2026)
- `bias_check.py` đo thêm "dấu hiệu duy nhất" (";", "hoặc", "(", "/"), bộ đoán gộp, tỉ lệ câu Khó chọn đáp án dài thứ hai, thứ tự giá trị ở câu đáp án số.
- `len4/60_*` đến `len4/74_*`: sửa theo lượt soát chéo (câu cụ thể, đáp án số, dấu hiệu dấu câu, cân lại chỉ số). Áp bằng `len4_apply.py --write` như các lô trước.
- Còn lại cho lượt sau: dấu ":" (ít câu) và câu số có đáp án đúng ở giữa 64%.
