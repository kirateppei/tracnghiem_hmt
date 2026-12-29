# Áp dụng các bản sửa trong tools/question-gen/len4/*.json vào docs/questions.js. Chạy từ gốc repo:
#   python3 tools/question-gen/len4_apply.py          -> xem trước (không ghi), in các câu bị đổi
#   python3 tools/question-gen/len4_apply.py --write  -> ghi
# Mỗi file JSON: { "id": { "0": "đáp án mới ở vị trí 0", "2": "...",           (thay đáp án theo vị trí)
#                          "options": [...4], "c": 1,                          (thay cả bộ đáp án và chỉ số đúng — chỉ khi đổi có chủ ý)
#                          "q": "câu hỏi mới", "e": "giải thích mới", "e_sub": [["cũ", "mới"]], "d": "tb", "g": "nhóm" } }
# Các file áp dụng theo thứ tự tên; một câu có thể được file sau sửa tiếp. Không có "c" thì chỉ số đáp án đúng giữ nguyên. Chạy lại nhiều lần cho kết quả như nhau.
import json, sys, glob, os, re, unicodedata
WRITE = '--write' in sys.argv
HERE = os.path.dirname(os.path.abspath(__file__))
P = 'docs/questions.js'; src = open(P, encoding='utf-8').read(); a = src.index('['); b = src.index('];\n') + 1
bank = json.loads(src[a:b]); by = {q['id']: q for q in bank}; orig = {q['id']: json.dumps(q, ensure_ascii=False) for q in bank}
key = lambda s: re.sub(r'\s+', ' ', unicodedata.normalize('NFC', s)).strip().lower()
seen = {}; changed = 0; over = []
for f in sorted(glob.glob(HERE + '/len4/*.json')):
    for qid, ch in json.load(open(f, encoding='utf-8')).items():
        assert qid in by, (f, qid)
        if qid in seen: over.append(qid)  # file sau (theo tên) sửa tiếp câu đã có ở file trước
        seen[qid] = os.path.basename(f); q = by[qid]; before = json.dumps(q, ensure_ascii=False)
        if 'options' in ch:
            assert 'c' in ch and len(ch['options']) == 4, qid
            q['options'] = list(ch['options']); q['correct'] = ch['c']
        for k, v in ch.items():
            if k.isdigit(): q['options'][int(k)] = v
        if 'q' in ch: q['question'] = ch['q']
        if 'e' in ch: q['explanation'] = ch['e']
        for old, new in ch.get('e_sub', []):
            if new not in q['explanation']:
                assert old in q['explanation'], (qid, old); q['explanation'] = q['explanation'].replace(old, new)
        if 'd' in ch: assert ch['d'] in ('de', 'tb', 'kho'); q['difficulty'] = ch['d']
        if 'g' in ch: q['group'] = ch['g']
        o = q['options']; assert len(o) == 4 and all(isinstance(x, str) and x.strip() for x in o), qid
        assert len({key(x) for x in o}) == 4, ('đáp án trùng', qid, o)
        assert 0 <= q['correct'] < 4, qid
changed = sum(json.dumps(by[i], ensure_ascii=False) != orig[i] for i in seen)
print(f'{len(seen)} câu trong file sửa ({len(over)} câu được file sau sửa tiếp), {changed} câu thay đổi so với docs/questions.js hiện tại')
if WRITE:
    open(P, 'w', encoding='utf-8').write(src[:a] + json.dumps(bank, ensure_ascii=False, separators=(',', ':')) + src[b:]); print('đã ghi', P)
