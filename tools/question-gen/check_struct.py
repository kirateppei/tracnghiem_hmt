# Kiểm cấu trúc docs/questions.js. Chạy từ gốc repo: python3 tools/question-gen/check_struct.py [--orig file_cu.js]
# Kiểm: đủ 4 đáp án, chỉ số đúng hợp lệ, id không trùng, không hai đáp án trùng nhau (sau NFC, chữ thường, gộp khoảng trắng),
# không đáp án rỗng, độ khó hợp lệ, alias trỏ tới id có thật, ảnh tồn tại; có --orig thì so id/câu hỏi/nhóm/ảnh không bị đổi ngoài ý muốn.
import json, re, sys, unicodedata, os, collections
def load(p):
    s = open(p, encoding='utf-8').read(); a = s.index('['); b = s.index('];\n') + 1
    return s, json.loads(s[a:b])
src, bank = load('docs/questions.js')
key = lambda x: re.sub(r'\s+', ' ', unicodedata.normalize('NFC', x)).strip().lower()
err = []
ids = collections.Counter(q['id'] for q in bank)
err += [f'id trùng: {i}' for i, n in ids.items() if n > 1]
NO_SHUF = re.compile(r'^\s*[A-D]\s*$|đáp án (trên|[A-D]\b)|\b[A-D] và [A-D]\b|tất cả (các )?(ý|đáp án)', re.I)
noshuf = []
for q in bank:
    o = q.get('options') or []
    if len(o) != 4: err.append(f"{q['id']}: {len(o)} đáp án")
    if not isinstance(q.get('correct'), int) or not 0 <= q['correct'] < len(o): err.append(f"{q['id']}: chỉ số đúng sai")
    if any(not isinstance(x, str) or not x.strip() for x in o): err.append(f"{q['id']}: đáp án rỗng")
    if len({key(x) for x in o}) != len(o): err.append(f"{q['id']}: đáp án trùng nhau")
    if q.get('difficulty') not in ('de', 'tb', 'kho'): err.append(f"{q['id']}: độ khó {q.get('difficulty')}")
    if not q.get('question', '').strip() or not q.get('explanation', '').strip(): err.append(f"{q['id']}: thiếu câu hỏi/giải thích")
    if q.get('mediaData') and not os.path.exists('docs/' + q['mediaData']): err.append(f"{q['id']}: thiếu tệp {q['mediaData']}")
    if any(NO_SHUF.search(x) for x in o): noshuf.append(q['id'])
m = re.search(r'const QUESTION_ALIAS = (\{.*?\});', src)
if m:
    for k, v in json.loads(m.group(1)).items():
        if v not in ids: err.append(f'alias {k} -> {v} không có')
if '--orig' in sys.argv:
    _, old = load(sys.argv[sys.argv.index('--orig') + 1]); ob = {q['id']: q for q in old}
    if set(ob) != set(ids): err.append(f'tập id thay đổi: thêm {set(ids) - set(ob)}, mất {set(ob) - set(ids)}')
    diff = collections.Counter()
    for q in bank:
        p = ob.get(q['id'])
        if not p: continue
        for f in ('question', 'group', 'mediaData', 'mediaType', 'category', 'difficulty'):
            if p.get(f) != q.get(f): diff[f] += 1; print(f'  đổi {f}: {q["id"]}')
        if p['options'][p['correct']] != q['options'][q['correct']]: diff['đáp án đúng (chữ)'] += 1
        if p['correct'] != q['correct']: diff['chỉ số đúng'] += 1; print(f'  đổi chỉ số đúng: {q["id"]}')
    print('So với bản cũ:', dict(diff))
print(f'{len(bank)} câu; câu không xáo đáp án: {noshuf}')
print('LỖI:' if err else 'Cấu trúc đạt.', *err, sep='\n  ')
sys.exit(1 if err else 0)
