# In câu hỏi để soạn bản sửa độ dài đáp án. Chạy từ gốc repo:
#   python3 tools/question-gen/len4_dump.py kho [từ] [số_câu]      -> câu độ khó kho có đáp án đúng trong 2 dài nhất
#   python3 tools/question-gen/len4_dump.py ids hq1,hq2            -> in các câu theo id
import json, sys, unicodedata, re
src = open('docs/questions.js', encoding='utf-8').read(); a = src.index('['); b = src.index('];\n') + 1
bank = json.loads(src[a:b]); by = {q['id']: q for q in bank}
L = lambda s: len(re.sub(r'\s+', ' ', unicodedata.normalize('NFC', s)).strip())
def rank(q):
    ls = [L(o) for o in q['options']]; c = ls[q['correct']]
    return sum(y > c for y in ls) + 1, sum(y >= c for y in ls)
def show(q):
    r = rank(q)
    print(f"## {q['id']} {q['difficulty']} {q['category']} hạng{r} {'[media]' if q.get('mediaType') else ''}")
    print('Q:', q['question'])
    for i, o in enumerate(q['options']): print(f" {i}{'*' if i == q['correct'] else ' '}({L(o)}) {o}")
    print('E:', q['explanation'][:int(__import__('os').environ.get('EL', '260'))])
if sys.argv[1] == 'ids':
    for i in sys.argv[2].split(','): show(by[i])
else:
    d = sys.argv[1]; s = int(sys.argv[2]) if len(sys.argv) > 2 else 0; n = int(sys.argv[3]) if len(sys.argv) > 3 else 30
    R = int(__import__('os').environ.get('R', '2')); qs = [q for q in bank if q['difficulty'] == d and rank(q)[1] <= R and rank(q)[0] >= int(__import__('os').environ.get('RMIN', '1'))]
    print('#', len(qs), 'câu')
    for q in qs[s:s + n]: show(q)
