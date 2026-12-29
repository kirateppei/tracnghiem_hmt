# Đo các dấu hiệu "đoán đáp án mà không cần hiểu" trong docs/questions.js.
# Chạy từ thư mục gốc repo:  python3 tools/question-gen/bias_check.py [đường_dẫn_questions.js] [--list]
# --list: in thêm danh sách id câu có đáp án đúng nằm trong 2 đáp án dài nhất (để sửa theo lô).
# Độ dài = số ký tự sau chuẩn hoá NFC, bỏ khoảng trắng thừa. Hạng 1 = dài nhất; khi bằng độ dài thì chia đều hạng.
import json, re, sys, unicodedata
from collections import Counter, defaultdict

ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
P = ARGS[0] if ARGS else 'docs/questions.js'
LIST = '--list' in sys.argv
src = open(P, encoding='utf-8').read()
a = src.index('['); b = src.index('];\n') + 1 if '];\n' in src else src.rindex(']') + 1
bank = json.loads(src[a:b])

def norm(s):
    return re.sub(r'\s+', ' ', unicodedata.normalize('NFC', s)).strip()
def L(s): return len(norm(s))

ABS = ['chỉ cần', 'không cần', 'luôn', 'mọi', 'bỏ qua', 'không bao giờ', 'tuyệt đối', 'hoàn toàn', 'tất cả', 'chắc chắn']
def has_abs(s, w):
    return re.search(r'(?<![\wÀ-ỹ])' + re.escape(w) + r'(?![\wÀ-ỹ])', norm(s).lower()) is not None

def ranks(opts):
    """Hạng độ dài (1 = dài nhất) cho từng đáp án, chia đều khi bằng nhau -> list các dict hạng->tỉ trọng."""
    ls = [L(o) for o in opts]; out = []
    for i, x in enumerate(ls):
        longer = sum(y > x for y in ls); same = sum(y == x for y in ls)
        out.append({longer + k + 1: 1 / same for k in range(same)})
    return out

NUM = re.compile(r'^[^\d]{0,12}?(\d[\d.,]*)')
def num_of(s):
    m = NUM.match(norm(s))
    if not m: return None
    t = m.group(1).rstrip('.,')
    # 1.234,5 (kiểu Việt) hoặc 1,5 / 1.5
    if re.fullmatch(r'\d{1,3}(\.\d{3})+(,\d+)?', t): t = t.replace('.', '').replace(',', '.')
    else: t = t.replace(',', '.')
    try: return float(t)
    except ValueError: return None
def is_numeric_q(q):
    """Câu đáp án số: cả 4 đáp án ngắn, bắt đầu (gần) bằng một con số và khác nhau về số."""
    ns = [num_of(o) for o in q['options']]
    if any(n is None for n in ns) or len(set(ns)) < 4: return None
    if any(L(o) > 40 for o in q['options']): return None
    return ns

def pct(x, n): return f'{100 * x / n:5.1f}%' if n else '   - '

def report(qs, title):
    n = len(qs)
    rk = Counter(); top2 = 0; longest = shortest = long10 = 0
    for q in qs:
        o = q['options']; c = q['correct']; r = ranks(o)[c]
        for k, w in r.items(): rk[k] += w
        top2 += sum(w for k, w in r.items() if k <= 2)
        lc = L(o[c]); lw = [L(x) for i, x in enumerate(o) if i != c]
        longest += lc > max(lw); shortest += lc < min(lw); long10 += lc > 1.1 * max(lw)
    return n, rk, top2, longest, shortest, long10

# Dấu hiệu duy nhất: chỉ MỘT đáp án có dấu hiệu -> đoán đó là đáp án đúng. Mục tiêu mỗi dấu hiệu <= 40%.
CUES = [('chấm phẩy ;', lambda s: ';' in s), ('"hoặc"', lambda s: has_abs(s, 'hoặc')), ('ngoặc (', lambda s: '(' in s), ('gạch /', lambda s: '/' in s)]
def uniq_cue(q, f):
    hit = [i for i, o in enumerate(q['options']) if f(o)]
    return hit[0] if len(hit) == 1 else None
def guess(q):
    """Bộ đoán gộp -> dict chỉ_số -> tỉ trọng. Dấu hiệu duy nhất trước (theo thứ tự CUES);
    không có thì câu Khó chọn đáp án dài thứ hai, câu khác chọn đáp án có độ dài gần trung vị nhất."""
    for _, f in CUES:
        i = uniq_cue(q, f)
        if i is not None: return {i: 1.0}
    o = q['options']
    if q['difficulty'] == 'kho':
        r = ranks(o); w = {i: r[i].get(2, 0) for i in range(4)}
        return {i: v for i, v in w.items() if v}
    ls = [L(x) for x in o]; s = sorted(ls); med = (s[1] + s[2]) / 2
    d = [abs(x - med) for x in ls]; m = min(d); best = [i for i in range(4) if d[i] == m]
    return {i: 1 / len(best) for i in best}
def cue_report():
    print('\nDấu hiệu duy nhất (chỉ một đáp án có dấu hiệu -> chọn nó; mục tiêu <= 40%):')
    for name, f in CUES:
        qs = [q for q in bank if uniq_cue(q, f) is not None]; ok = sum(uniq_cue(q, f) == q['correct'] for q in qs)
        print(f'  {name:14} {len(qs):4} câu  trúng {pct(ok, len(qs))}')
        if LIST: print('   ', ' '.join(q['id'] for q in qs if uniq_cue(q, f) == q['correct']))
    tot = sum(guess(q).get(q['correct'], 0) for q in bank)
    print(f'  Bộ đoán gộp (dấu hiệu duy nhất -> dài thứ hai cho Khó -> gần trung vị): trúng {pct(tot, len(bank))} (mục tiêu <= 35%)')
    for d in ('de', 'tb', 'kho'):
        qs = [q for q in bank if q['difficulty'] == d]; t = sum(guess(q).get(q['correct'], 0) for q in qs)
        print(f'    {d:4} {pct(t, len(qs))}')
    qs = [q for q in bank if q['difficulty'] == 'kho']; t = sum(ranks(q['options'])[q['correct']].get(2, 0) for q in qs)
    print(f'  Câu Khó, chọn đáp án dài thứ hai: trúng {pct(t, len(qs))} (mục tiêu <= 35%)')

def main():
    n, rk, top2, longest, shortest, long10 = report(bank, 'tổng')
    print(f'Tệp: {P} — {n} câu')
    print(f'Đúng dài nhất hẳn (dài hơn mọi đáp án sai): {pct(longest, n)}   dài hơn mọi sai >10%: {pct(long10, n)}   ngắn nhất hẳn: {pct(shortest, n)}')
    print('Hạng độ dài của đáp án đúng (1 = dài nhất, ngẫu nhiên 25%): ' + '  '.join(f'{k}: {pct(rk[k], n)}' for k in (1, 2, 3, 4)))
    print(f'Đúng nằm trong 2 đáp án dài nhất: {pct(top2, n)} (ngẫu nhiên 50%)')
    print('\nTheo độ khó:')
    for d in ('de', 'tb', 'kho'):
        qs = [q for q in bank if q['difficulty'] == d]; m, rk2, t2, lo, sh, _ = report(qs, d)
        print(f'  {d:4} {m:4} câu  trong 2 dài nhất {pct(t2, m)}  hạng ' + ' '.join(f'{k}:{pct(rk2[k], m)}' for k in (1, 2, 3, 4)) + f'  dài nhất {pct(lo, m)} ngắn nhất {pct(sh, m)}')
    print('\nTheo chủ đề (trong 2 dài nhất):')
    cats = defaultdict(list)
    for q in bank: cats[q['category']].append(q)
    for c, qs in sorted(cats.items(), key=lambda t: -len(t[1])):
        m, rk2, t2, lo, sh, _ = report(qs, c)
        print(f'  {c:26} {m:4} câu  {pct(t2, m)}  dài nhất {pct(lo, m)}')
    print('\nDấu hiệu chữ (tỉ lệ đáp án có dấu hiệu): đúng vs sai')
    oc = [q['options'][q['correct']] for q in bank]
    ow = [x for q in bank for i, x in enumerate(q['options']) if i != q['correct']]
    def row(name, f):
        a1 = sum(map(f, oc)); a2 = sum(map(f, ow))
        print(f'  {name:16} đúng {pct(a1, len(oc))}  sai {pct(a2, len(ow))}  chênh {100 * (a1 / len(oc) - a2 / len(ow)):+5.1f} điểm')
    row('dấu phẩy', lambda s: ',' in s)
    row('"và"', lambda s: has_abs(s, 'và'))
    row('từ tuyệt đối', lambda s: any(has_abs(s, w) for w in ABS))
    for w in ABS:
        a1 = sum(has_abs(s, w) for s in oc); a2 = sum(has_abs(s, w) for s in ow)
        print(f'      {w:14} đúng {a1:4}  sai {a2:4}')
    print('  Dấu hiệu khác (không nằm trong mục tiêu, để theo dõi):')
    for name, f in [('"hoặc"', lambda s: has_abs(s, 'hoặc')), ('"vì"', lambda s: has_abs(s, 'vì')), ('ngoặc (', lambda s: '(' in s), ('gạch /', lambda s: '/' in s), ('chấm phẩy ;', lambda s: ';' in s)]:
        a1 = sum(map(f, oc)); a2 = sum(map(f, ow))
        print(f'      {name:14} đúng {pct(a1, len(oc))}  sai {pct(a2, len(ow))}  chênh {100 * (a1 / len(oc) - a2 / len(ow)):+5.1f} điểm')
    # Câu có từ tuyệt đối: tỉ lệ đáp án đúng là đáp án KHÔNG có từ tuyệt đối khi đúng 1 hay vài đáp án có
    qa = [q for q in bank if any(any(has_abs(x, w) for w in ABS) for x in q['options'])]
    ok = sum(not any(has_abs(q['options'][q['correct']], w) for w in ABS) for q in qa)
    print(f'  Câu có đáp án chứa từ tuyệt đối: {len(qa)}; đáp án đúng không chứa từ tuyệt đối: {pct(ok, len(qa))}')
    print('\nCâu đáp án số (4 đáp án đều là số):')
    nq = []; mid = 0
    for q in bank:
        ns = is_numeric_q(q)
        if ns is None: continue
        s = sorted(ns); pos = s.index(ns[q['correct']]); nq.append((q['id'], pos))
        mid += pos in (1, 2)
    print(f'  {len(nq)} câu; đáp án đúng là số ở giữa (hạng 2 hoặc 3): {mid}/{len(nq)} (ngẫu nhiên 50%)')
    cnt = Counter(p for _, p in nq); print('  tỉ lệ theo thứ tự giá trị (1 = nhỏ nhất; mục tiêu mỗi vị trí <= 40%): ' + '  '.join(f'{k + 1}: {pct(cnt[k], len(nq))}' for k in range(4)))
    print('  vị trí trong dãy tăng dần:', dict(sorted(Counter(p for _, p in nq).items())))
    print('  ' + ' '.join(f'{i}:{p + 1}' for i, p in nq))
    cue_report()
    print('\nVị trí đáp án đúng A–D:', '  '.join(f'{"ABCD"[k]}: {pct(v, n)}' for k, v in sorted(Counter(q['correct'] for q in bank).items())))
    if LIST:
        print('\nCâu có đáp án đúng trong 2 dài nhất (id độ_khó hạng):')
        for q in bank:
            r = ranks(q['options'])[q['correct']]; h = min(r)
            if max(r) <= 2: print(q['id'], q['difficulty'], h)

if __name__ == '__main__':
    main()
