import json, sys
d = json.load(open(sys.argv[1])); flat = []
for c, l in d.items():
    for q in l: flat.append((c, q))
DROP = {9,13,14,15,16,17,18,22,24,26,28,29,33,34,38,39,40,42,43,44,49,55,62,66}
FIX = {
 12: dict(options=["Trượt ngã, bỏng do mặt tôn nóng và say nắng","Tôn bị nhiễm điện xoay chiều từ lưới điện quốc gia","Tôn tự phát ra tia lửa điện do ma sát với không khí","Tôn bị tan chảy do nhiệt độ quá cao"], explain="Mặt tôn giữa trưa có thể nóng trên 60–70 °C; cần giày bảo hộ, găng tay, nghỉ và uống nước thường xuyên, tránh làm giờ nắng gắt."),
 19: None, 30: None,
 41: dict(options=["Báo cáo, nhờ người có chuyên môn xử lý tổ (nhất là ong), vệ sinh khu vực và kiểm tra dây có bị gặm nhấm","Bỏ mặc vì không ảnh hưởng gì đến hiệu suất","Phun nước trực tiếp vào tổ ong khi biến tần đang chạy","Cắt toàn bộ dây điện xung quanh tổ"]),
}
out = []
for i, (c, q) in enumerate(flat):
    if i in DROP: continue
    q = dict(q)
    if i in FIX and FIX[i]: q.update(FIX[i])
    q['q'] = q['q'].replace('cột thu lồng', 'cột thu lôi')
    q['options'] = [o.replace('hoặcắt', 'hoặc dắt').rstrip('.') for o in q['options']]
    lv = q.get('level', 'tb'); lv = lv if lv in ('de', 'tb', 'kho') else 'tb'
    out.append((None, c, lv, q['q'], q['options'], q.get('explain', '')))
print(len(out))
open(sys.argv[2], 'w').write('Q = ' + repr(out) + '\n')
