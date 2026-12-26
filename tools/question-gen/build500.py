# Nạp ngân hàng câu hỏi dạng văn bản (bank500/*.txt) vào docs/questions.js. Chạy từ thư mục gốc repo.
# Mỗi dòng: câu hỏi|đáp án đúng|sai 1|sai 2|sai 3|giải thích ; dòng '@...' là tên danh mục.
import json, re, random, unicodedata, sys, glob, os
from collections import Counter
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = sys.argv[1] if len(sys.argv) > 1 else HERE + '/bank500'
WRITE = '--write' in sys.argv
LV = [('de', 'de'), ('tb', 'tb'), ('kho', 'kho')]
P = 'docs/questions.js'; src = open(P, encoding='utf-8').read(); a = src.index('['); b = src.rindex(']') + 1
bank = json.loads(src[a:b])
STOP = set('nao khi the dung nen lam gi la cua cho tren duoc trong voi mot cac nhung nay hay khong co thi viec sao bang sau truoc neu can'.split())
def norm(s):
    s = unicodedata.normalize('NFD', s.lower()); s = ''.join(c for c in s if unicodedata.category(c) != 'Mn').replace('đ', 'd')
    return set(w for w in re.findall(r'[a-z0-9]+', s) if len(w) > 1 and w not in STOP)
Q = []
for pre, lv in LV:
    for f in sorted(glob.glob(f'{SRC}/{pre}*.txt')):
        cat = None
        for line in open(f, encoding='utf-8'):
            line = line.strip()
            if not line: continue
            if line[0] == '@': cat = line[1:]; continue
            p = [x.strip() for x in line.split('|')]; assert len(p) == 6, line; Q.append((cat, lv, p[0], p[1:5], p[5]))
cats = {q['category'] for q in bank}; assert all(q[0] in cats for q in Q), {q[0] for q in Q} - cats
j = lambda x, y: len(x & y) / max(1, len(x | y))
pool = [(q['id'], norm(q['question']), norm(q['options'][q['correct']]), q['question'], q['options'][q['correct']]) for q in bank]
rep = []
for i, (c, lv, q, o, e) in enumerate(Q):
    nq, na = norm(q), norm(o[0])
    s, m = max(((0.5 * j(nq, x[1]) + 0.5 * j(na, x[2]), x) for x in pool), key=lambda t: t[0])
    rep.append((round(s, 2), lv, q[:95] + ' => ' + o[0][:60], m[0], m[3][:95] + ' => ' + m[4][:60]))
    pool.append((f'N{i}', nq, na, q, o[0]))
rep.sort(key=lambda t: -t[0])
if not WRITE:
    for r in rep[:int(os.environ.get('N', 60))]: print(*r, sep=' | ')
n = max(int(q['id'][2:]) for q in bank if re.fullmatch(r'hq\d+', q['id'])); rnd = random.Random(20261226); out = []
for c, lv, q, o, e in Q:
    n += 1; assert len(set(o)) == 4, q; order = list(range(4)); rnd.shuffle(order)
    out.append({'id': f'hq{n}', 'category': c, 'question': q, 'options': [o[i] for i in order], 'correct': order.index(0), 'group': f'hq{n}', 'difficulty': lv, 'explanation': e})
print(len(out), Counter(q['difficulty'] for q in out), Counter(q['correct'] for q in out)); print(Counter(q['category'] for q in out))
ln = [(len(o[0]), max(len(x) for x in o[1:])) for _, _, _, o, _ in Q]
print('đúng dài nhất:', sum(x > y for x, y in ln), 'dài hơn hẳn 1.5x:', sum(x > 1.5 * y for x, y in ln))
if WRITE:
    bank += out; open(P, 'w', encoding='utf-8').write(src[:a] + json.dumps(bank, ensure_ascii=False, separators=(',', ':')) + src[b:]); print('tổng', len(bank))
