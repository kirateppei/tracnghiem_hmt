#!/usr/bin/env python3
"""Nhập bản vẽ PDF vào mục Tài liệu → Bản vẽ NLMT.

Cách dùng:
  python3 tools/add_drawings.py <thư mục chứa PDF>

Với mỗi PDF mới (bỏ file trùng nội dung): chép vào docs/banve/<slug>.pdf, vẽ ảnh nét
docs/banve/hd/<slug>.png (cạnh dài 5000 px) và ảnh nhỏ docs/banve/t/<slug>.webp, rồi ghi vào docs/drawings.js (danh sách GUIDE_DRAWINGS).
Tên hiển thị mặc định lấy từ tên file; sửa title/note trong docs/drawings.js cho đẹp.
Cần: pdftoppm (poppler-utils), pip install pillow numpy.
Vẽ lại ảnh cho mọi bản vẽ đã có: python3 tools/add_drawings.py --redraw
"""
import hashlib, json, pathlib, re, shutil, subprocess, sys, tempfile, unicodedata
from concurrent.futures import ProcessPoolExecutor

import numpy as np
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
BANVE = ROOT / 'docs' / 'banve'
LIST = ROOT / 'docs' / 'drawings.js'
HEAD = '/* Danh sách bản vẽ (tạo bởi tools/add_drawings.py; sửa tay title/note được). */\nconst GUIDE_DRAWINGS = '


def load():
    if not LIST.exists():
        return []
    s = LIST.read_text(encoding='utf-8')
    return json.loads(s[s.index('['):].strip().rstrip(';'))


def save(items):
    LIST.write_text(HEAD + json.dumps(items, ensure_ascii=False, indent=1) + ';\n', encoding='utf-8')


def slug(name):
    name = re.sub(r'^[0-9a-f]{8}-', '', name.rsplit('.', 1)[0])
    s = unicodedata.normalize('NFKD', name).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-') or 'ban-ve'


def draw(name):
    """PDF → ảnh nét (làm đậm nét vàng, xanh nhạt cho dễ đọc trên nền trắng) + ảnh nhỏ. Trả về (rộng, cao)."""
    Image.MAX_IMAGE_PIXELS = None
    with tempfile.TemporaryDirectory() as tmp:
        out = pathlib.Path(tmp) / 'p'
        subprocess.run(['pdftoppm', '-scale-to', '7500', '-png', '-singlefile', str(BANVE / (name + '.pdf')), str(out)],
                       check=True, stderr=subprocess.DEVNULL)
        x = np.asarray(Image.open(str(out) + '.png').convert('RGB')).astype(np.float32) / 255
    sat = x.max(2) - x.min(2)
    lum = x @ np.array([.299, .587, .114], np.float32)
    k = np.where((sat > .25) & (lum > .5), 1 - (1 - np.clip(.5 / np.maximum(lum, .01), 0, 1)) * np.clip((sat - .25) / .35, 0, 1), 1)
    im = Image.fromarray((x * k[..., None] * 255).astype(np.uint8))
    im.thumbnail((5000, 5000), Image.LANCZOS)
    for d in ('hd', 't'):
        (BANVE / d).mkdir(exist_ok=True)
    im.quantize(48, dither=0).save(BANVE / 'hd' / (name + '.png'), optimize=True)
    small = im.copy()
    small.thumbnail((640, 640), Image.LANCZOS)
    small.save(BANVE / 't' / (name + '.webp'), quality=78, method=6)
    return im.size


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    if sys.argv[1] == '--redraw':
        names = [d['file'] for d in load()]
        with ProcessPoolExecutor(4) as ex:
            for n, size in zip(names, ex.map(draw, names)):
                print(n, size)
        return
    src = pathlib.Path(sys.argv[1])
    items = load()
    known = {d['md5'] for d in items if d.get('md5')}
    BANVE.mkdir(parents=True, exist_ok=True)
    added = 0
    for pdf in sorted(src.glob('*.pdf')):
        h = hashlib.md5(pdf.read_bytes()).hexdigest()
        if h in known:
            continue
        base = slug(pdf.name)
        n, k = base, 2
        while (BANVE / (n + '.pdf')).exists():
            n, k = f'{base}-{k}', k + 1
        shutil.copyfile(pdf, BANVE / (n + '.pdf'))
        w, hgt = draw(n)
        items.append({'file': n, 'title': n.replace('-', ' ').title(), 'note': '', 'landscape': w > hgt, 'md5': h})
        known.add(h)
        added += 1
        print('thêm', n)
    for p in BANVE.rglob('*'):
        if p.is_file():
            p.chmod(0o644)
    save(items)
    print(f'Đã thêm {added} bản vẽ; tổng {len(items)}.')


if __name__ == '__main__':
    main()
