# BẢNG CŨ. Từ 30/12/2026 các câu này đã sửa theo bảng gói tấm 565 W ngay trong docs/questions.js; đừng chạy lại file này để ghi đè.
# Câu hỏi tư vấn giá: bảng 6 gói Hybrid có lưu trữ của HMT (bài đăng Tết 2027, phiên "Lặt vặt, video, nlmt")
# Gói: 01 79tr 4,375kWp 16kWh (tiền điện 1,5–2tr) · 02 87tr 6,25kWp 16kWh (2–3tr) · 03 97tr 8,75kWp 16kWh (3–4tr)
#      04 125tr 10kWp 21,5kWh (4–5tr) · 05 133tr 11,25kWp 21,5kWh (5–6tr) · 06 172tr 13,75kWp 37kWh (6–7tr)
C = "Kiến thức cơ bản"
NOTE = " (Bảng 6 gói Hybrid có lưu trữ của HMT, chương trình Tết 2027; giá có thể thay đổi, luôn kiểm tra bảng giá mới nhất trước khi báo khách.)"
Q = [
(None,C,"de","Theo bảng gói Hybrid có lưu trữ của HMT (chương trình Tết 2027), gói thấp nhất có giá bao nhiêu?",
 ["79 triệu đồng","49 triệu đồng","125 triệu đồng","172 triệu đồng"],
 "Gói 01: 79 triệu, 4,375 kWp tấm pin và 16 kWh pin lưu trữ, phù hợp hộ có tiền điện khoảng 1,5–2 triệu/tháng."+NOTE),
(None,C,"de","Các gói Hybrid trọn gói của HMT đã bao gồm những gì ngoài tấm pin, biến tần và pin lưu trữ?",
 ["Tủ ATS, giá đỡ, phụ kiện và công lắp đặt","Chỉ thiết bị, khách tự thuê thợ lắp","Chỉ tấm pin, biến tần mua riêng","Thêm cả máy phát điện dự phòng"],
 "Bảng giá ghi rõ: trọn gói gồm tủ ATS, giá đỡ, phụ kiện, lắp đặt."+NOTE),
(None,C,"tb","Khách cho biết tiền điện hằng tháng khoảng 2,5 triệu đồng và muốn có điện dự phòng khi mất lưới. Theo bảng gói Hybrid của HMT, gói nào phù hợp để giới thiệu trước?",
 ["Gói 02: 6,25 kWp, pin 16 kWh, 87 triệu","Gói 01: 4,375 kWp, pin 16 kWh, 79 triệu","Gói 05: 11,25 kWp, pin 21,5 kWh, 133 triệu","Gói 06: 13,75 kWp, pin 37 kWh, 172 triệu"],
 "Gói 02 dành cho tiền điện 2–3 triệu/tháng; sau đó vẫn cần khảo sát mái và thói quen dùng điện để chốt."+NOTE),
(None,C,"tb","Khách trả khoảng 4,5 triệu tiền điện mỗi tháng. Theo bảng gói Hybrid của HMT, gói gợi ý là gì?",
 ["Gói 04: 10 kWp, pin 21,5 kWh, 125 triệu","Gói 02: 6,25 kWp, pin 16 kWh, 87 triệu","Gói 03: 8,75 kWp, pin 16 kWh, 97 triệu","Gói 06: 13,75 kWp, pin 37 kWh, 172 triệu"],
 "Gói 04 tương ứng tiền điện 4–5 triệu/tháng."+NOTE),
(None,C,"de","Gói Hybrid lớn nhất trong bảng của HMT (gói 06) có cấu hình thế nào?",
 ["13,75 kWp tấm pin, 37 kWh pin lưu trữ, 172 triệu","10 kWp tấm pin, 21,5 kWh pin lưu trữ, 125 triệu","4,375 kWp tấm pin, 16 kWh pin lưu trữ, 79 triệu","20 kWp tấm pin, không có pin lưu trữ"],
 "Gói 06 phù hợp hộ có tiền điện khoảng 6–7 triệu/tháng."+NOTE),
(None,C,"tb","Trong bảng gói Hybrid của HMT, gói 01 (4,375 kWp) và gói 03 (8,75 kWp) cùng dùng pin lưu trữ 16 kWh. Hai gói khác nhau chủ yếu ở điểm nào?",
 ["Công suất tấm pin: gói 03 gấp đôi nên tạo nhiều điện ban ngày hơn","Dung lượng pin lưu trữ","Gói 03 không có tủ ATS","Gói 01 không có biến tần"],
 "Cùng dung lượng pin nhưng gói 03 có công suất tấm pin gấp đôi (14 tấm so với 7 tấm 625W)."+NOTE),
(None,C,"tb","Các gói trong bảng có công suất 4,375 – 6,25 – 8,75 – 10 – 11,25 – 13,75 kWp. Vì sao công suất lại lẻ như vậy?",
 ["Vì tính theo số tấm pin 625W (7, 10, 14, 16, 18, 22 tấm)","Vì biến tần chỉ chạy ở các mức lẻ","Vì điện lực quy định","Vì làm tròn theo giá tiền"],
 "Công suất hệ = số tấm × công suất mỗi tấm; ví dụ 7 × 625 W = 4,375 kWp."+NOTE),
(None,C,"kho","So sánh trong bảng: gói 01 giá 79 triệu cho 4,375 kWp, gói 06 giá 172 triệu cho 13,75 kWp. Nhận xét nào đúng?",
 ["Hệ lớn hơn có giá tính trên mỗi kWp thấp hơn","Hệ lớn hơn có giá trên mỗi kWp cao hơn hẳn","Giá tỉ lệ đúng theo số kWp","Hai gói có giá trên mỗi kWp bằng nhau"],
 "Một số chi phí như tủ ATS, biến tần, nhân công đi dây không tăng theo số tấm, nên hệ lớn thường rẻ hơn tính trên mỗi kWp."+NOTE),
(None,C,"tb","Khách so sánh giá gói Hybrid của HMT với báo giá hệ hòa lưới cùng công suất ở nơi khác và thấy hệ Hybrid đắt hơn nhiều. Giải thích đúng là gì?",
 ["Hệ Hybrid có thêm pin lưu trữ, biến tần hybrid và tủ ATS để dùng điện buổi tối và dự phòng khi mất lưới","Vì HMT tính giá cao hơn","Vì tấm pin của hệ Hybrid khác loại","Hai hệ giống hệt nhau, chỉ khác tên gọi"],
 "Pin lưu trữ là phần chiếm chi phí lớn; nếu khách chỉ cần giảm tiền điện ban ngày thì có thể tư vấn hệ hòa lưới."+NOTE),
(None,C,"de","Khách hỏi giá qua mạng xã hội. Theo chương trình Tết 2027 của HMT, nhân viên hướng dẫn khách làm gì để nhận dự toán miễn phí?",
 ["Bình luận 'TẾT' kèm số tiền điện hằng tháng","Gửi ảnh căn cước","Chuyển khoản đặt cọc trước","Gửi mật khẩu tài khoản điện lực"],
 "Từ số tiền điện có thể gợi ý gói phù hợp; sau đó khảo sát miễn phí tận nơi để chốt."+NOTE),
(None,C,"tb","Khi báo giá theo bảng gói cho khách, việc nào nhân viên KHÔNG nên làm?",
 ["Chốt giá cuối cùng khi chưa khảo sát mái nhà và chưa kiểm tra bảng giá mới nhất","Hỏi số tiền điện và giờ dùng điện chủ yếu","Giải thích gói đã bao gồm những gì","Hẹn khảo sát miễn phí tận nơi"],
 "Mái nhà, khoảng cách đi dây, kết cấu có thể làm thay đổi vật tư; bảng gói chỉ là giá tham khảo theo chương trình."+NOTE),
]
