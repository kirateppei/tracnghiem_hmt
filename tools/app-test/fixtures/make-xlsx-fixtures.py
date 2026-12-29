# Tạo file .xlsx thử cho c-features.test.cjs (ô gộp, ô kiểu số, phiên âm <rPh>, nhiều sheet, cột STT, ô lạc).
# Chạy: python3 tools/app-test/fixtures/make-xlsx-fixtures.py  → ghi nhap-kho.xlsx cạnh file này.
import os, zipfile, unicodedata
from xml.sax.saxutils import escape

HERE = os.path.dirname(os.path.abspath(__file__))
NS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'
RNS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'

def col(n):
    s = ''
    n += 1
    while n:
        n, r = divmod(n - 1, 26)
        s = chr(65 + r) + s
    return s

def inline(ref, text, s=None):
    st = f' s="{s}"' if s is not None else ''
    return f'<c r="{ref}"{st} t="inlineStr"><is><t xml:space="preserve">{escape(text)}</t></is></c>'

def sheet_xml(rows, merges=()):
    out = []
    for r, cells in sorted(rows.items()):
        out.append(f'<row r="{r}">' + ''.join(cells) + '</row>')
    mc = ''
    if merges:
        mc = f'<mergeCells count="{len(merges)}">' + ''.join(f'<mergeCell ref="{m}"/>' for m in merges) + '</mergeCells>'
    return f'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="{NS}"><sheetData>{"".join(out)}</sheetData>{mc}</worksheet>'

def write(name, sheets, shared, styles):
    path = os.path.join(HERE, name)
    ct = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
          '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'
          '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
          + ''.join(f'<Override PartName="/xl/worksheets/sheet{i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' for i in range(len(sheets)))
          + '<Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/>'
          '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>')
    rels = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>')
    wb = (f'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="{NS}" xmlns:r="{RNS}"><sheets>'
          + ''.join(f'<sheet name="{escape(n)}" sheetId="{i + 1}" r:id="rId{i + 1}"/>' for i, (n, _) in enumerate(sheets)) + '</sheets></workbook>')
    wbrels = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
              + ''.join(f'<Relationship Id="rId{i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet{i + 1}.xml"/>' for i in range(len(sheets)))
              + f'<Relationship Id="rId{len(sheets) + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings" Target="sharedStrings.xml"/>'
              + f'<Relationship Id="rId{len(sheets) + 2}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>')
    sst = f'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><sst xmlns="{NS}" count="{len(shared)}" uniqueCount="{len(shared)}">' + ''.join(shared) + '</sst>'
    with zipfile.ZipFile(path, 'w', zipfile.ZIP_DEFLATED) as z:
        z.writestr('[Content_Types].xml', ct)
        z.writestr('_rels/.rels', rels)
        z.writestr('xl/workbook.xml', wb)
        z.writestr('xl/_rels/workbook.xml.rels', wbrels)
        z.writestr('xl/sharedStrings.xml', sst)
        z.writestr('xl/styles.xml', styles)
        for i, (_, x) in enumerate(sheets):
            z.writestr(f'xl/worksheets/sheet{i + 1}.xml', x)
    print('đã ghi', path)

# styles: 0 General, 1 = 9 (0%), 2 = 14 (ngày), 3 = 164 "0.0%" tự tạo, 4 = 165 "dd/mm/yyyy" tự tạo, 5 = 49 (Text)
STYLES = (f'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="{NS}">'
          '<numFmts count="2"><numFmt numFmtId="164" formatCode="0.0%"/><numFmt numFmtId="165" formatCode="dd/mm/yyyy;@"/></numFmts>'
          '<fonts count="1"><font><sz val="11"/><name val="Calibri"/></font></fonts><fills count="1"><fill><patternFill/></fill></fills>'
          '<borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
          '<cellXfs count="6"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="9" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>'
          '<xf numFmtId="14" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>'
          '<xf numFmtId="165" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="49" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs></styleSheet>')

HEAD = ['STT', 'Chủ đề', 'Độ khó', 'Câu hỏi', 'Đáp án A', 'Đáp án B', 'Đáp án C', 'Đáp án D', 'Đáp án đúng', 'Giải thích', 'Nhóm', 'Ảnh']
shared = [
    '<si><t>Ghi chú: sheet này không phải câu hỏi</t></si>',                                   # 0
    '<si><r><t>Câu có </t></r><r><rPr><b/></rPr><t>phiên âm</t></r><rPh sb="0" eb="3"><t>ふりがな</t></rPh><phoneticPr fontId="0"/></si>',  # 1
    '<si><t>Một</t><rPh sb="0" eb="1"><t>イチ</t></rPh></si>',                                  # 2
]

def qrow(r, stt, cat, diff, q, opts, ok, ex='', grp='', img='', cells=None):
    vals = [str(stt), cat, diff, q] + opts + [ok, ex, grp, img]
    out = []
    for i, v in enumerate(vals):
        if cells and i in cells:
            out.append(cells[i])
        elif v != '':
            out.append(inline(f'{col(i)}{r}', v))
    return out

rows = {1: [inline(f'{col(i)}1', h) for i, h in enumerate(HEAD)]}
O = ['Phương án một', 'Phương án hai', 'Phương án ba', 'Phương án bốn']
# 1) Ô gộp: Chủ đề B2:B4 và Độ khó C2:C4 gộp cho 3 dòng
rows[2] = qrow(2, 1, 'An toàn điện', 'Dễ', 'Câu gộp thứ nhất kiểm tra ô gộp?', O, 'A')
rows[3] = qrow(3, 2, '', '', 'Câu gộp thứ hai kiểm tra ô gộp?', O, 'B')
rows[4] = qrow(4, 3, '', '', 'Câu gộp thứ ba kiểm tra ô gộp?', O, 'C')
# 3) Đáp án chỉ khác dấu/ký hiệu: không được coi là trùng
rows[5] = qrow(5, 4, 'Tấm pin quang điện', 'Khó', 'Hệ số nhiệt công suất và điện trở cách điện tối thiểu?', ['+0,35 %/°C', '-0,35 %/°C', '≥ 1 MΩ', '≤ 1 MΩ'], 'B')
# 2) Ô kiểu số: 15% (định dạng 9), ngày (14), công thức 0.1+0.2, 25.0% (định dạng tự tạo 164)
rows[6] = qrow(6, 5, 'Kiến thức cơ bản', 'Trung bình', 'Ô kiểu số trong Excel được đọc thế nào?', ['', '', '', ''], 'A', cells={
    4: '<c r="E6" s="1"><v>0.15</v></c>', 5: '<c r="F6" s="2"><v>45292</v></c>',
    6: '<c r="G6"><f>0.1+0.2</f><v>0.30000000000000004</v></c>', 7: '<c r="H6" s="3"><v>0.25</v></c>'})
# 7) <rPh> và chữ dạng NFD (tổ hợp dấu rời)
nfd = unicodedata.normalize('NFD', 'Hòa lưới điện')
rows[7] = qrow(7, 6, 'Kiến thức cơ bản', 'Dễ', '', ['', '', 'Ba', 'Bốn'], 'A', cells={
    3: '<c r="D7" t="s"><v>1</v></c>', 4: inline('E7', nfd), 5: '<c r="F7" t="s"><v>2</v></c>'})
# 7) Nhóm toàn dấu câu: hai nhóm khác nhau phải ra hai khoá khác nhau
rows[8] = qrow(8, 7, 'Lắp đặt', 'Dễ', 'Câu nhóm dấu chấm than?', O, 'A', grp='!!!')
rows[9] = qrow(9, 8, 'Lắp đặt', 'Dễ', 'Câu nhóm dấu hỏi?', O, 'A', grp='???')
# 5) Dòng chỉ có STT: là dòng trống, không báo lỗi
rows[10] = qrow(10, 9, '', '', '', ['', '', '', ''], '')
# 7) Ảnh không có thật
rows[11] = qrow(11, 10, 'Lắp đặt', 'Dễ', 'Câu có ảnh không có thật?', O, 'A', img='media/khongcothat.webp')
# 7) Giải thích quá dài
rows[12] = qrow(12, 11, 'Lắp đặt', 'Dễ', 'Câu có giải thích quá dài?', O, 'A', ex='x' * 2001)
# 6) Trùng hẳn với một câu trong ngân hàng (khác hoa/thường, khoảng trắng)
rows[13] = qrow(13, 12, 'Kiến thức cơ bản', 'Dễ', '  CÔNG TƠ điện hai chiều   trong hệ thống hòa lưới dùng để làm gì?', O, 'B')
# ô Text (định dạng @) chứa số: giữ nguyên, không báo chuyển
rows[14] = qrow(14, 13, 'Kiến thức cơ bản', 'Dễ', 'Ô định dạng Text có số?', O, 'A', cells={4: '<c r="E14" s="5"><v>0.15</v></c>'})
# 5) Ô lạc ở dòng 2000, cột không nhận diện
rows[2000] = ['<c r="N2000" t="inlineStr"><is><t>ô lạc</t></is></c>']

note = sheet_xml({1: ['<c r="A1" t="s"><v>0</v></c>']})
main = sheet_xml(rows, merges=['B2:B4', 'C2:C4'])
write('nhap-kho.xlsx', [('Ghi chú', note), ('Câu hỏi', main)], shared, STYLES)
