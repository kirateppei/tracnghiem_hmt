import json, sys, urllib.request, os
key, out = sys.argv[1], sys.argv[2]
topics = [
 ("Lắp đặt", "lắp đặt tấm pin, khung giá đỡ, mái tôn/ngói/bê tông, đi dây, MC4, tiếp địa"),
 ("An toàn điện", "an toàn khi làm việc trên mái, bảo hộ, điện DC, sơ cứu, PCCC"),
 ("Biến tần", "lắp đặt và vận hành biến tần hòa lưới/hybrid, đèn báo, lỗi thường gặp và cách kiểm tra đầu tiên"),
 ("Vận hành & bảo trì", "bảo trì định kỳ, vệ sinh tấm pin, kiểm tra đầu nối, đọc app giám sát"),
 ("Pin lưu trữ", "pin lưu trữ lithium cho hộ gia đình: lắp đặt, an toàn, sử dụng"),
 ("Kiến thức cơ bản", "kiến thức nền cho nhân viên mới và tư vấn khách hàng: chọn công suất, hòa lưới hay hybrid, kỳ vọng sản lượng"),
]
url = "https://firebasevertexai.googleapis.com/v1beta/projects/hmt-trac-nghiem/models/gemini-3.5-flash-lite:generateContent"
res = {}
for cat, desc in topics:
    prompt = f"""Bạn là kỹ sư đào tạo nhân viên mới của một công ty lắp đặt điện mặt trời mái nhà ở miền Nam Việt Nam.
Soạn 12 câu hỏi trắc nghiệm tiếng Việt về chủ đề: {desc}.
Yêu cầu: thiên về THỰC TẾ hiện trường, lý thuyết đơn giản, dành cho người mới; KHÔNG có câu tính toán; KHÔNG hỏi tiêu chuẩn quốc tế, thương hiệu hay số liệu khó kiểm chứng.
Mỗi câu 4 đáp án, chỉ 1 đáp án đúng, đáp án sai phải hợp lý nhưng sai rõ ràng. Kèm giải thích ngắn 1-2 câu. Mức độ: de, tb hoặc kho.
Chỉ trả về JSON dạng: [{{"q":"...","options":["đúng","sai1","sai2","sai3"],"explain":"...","level":"de"}}] (đáp án đúng luôn đặt ở vị trí đầu)."""
    body = json.dumps({"contents":[{"role":"user","parts":[{"text":prompt}]}],"generationConfig":{"maxOutputTokens":6000,"temperature":0.7,"responseMimeType":"application/json"}}).encode()
    req = urllib.request.Request(url, data=body, headers={"Content-Type":"application/json","x-goog-api-key":key})
    try:
        d = json.load(urllib.request.urlopen(req, timeout=180))
        txt = d["candidates"][0]["content"]["parts"][0]["text"]
        res[cat] = json.loads(txt)
        print(cat, len(res[cat]))
    except Exception as e:
        print(cat, "LỖI", e)
json.dump(res, open(out, "w"), ensure_ascii=False, indent=1)
