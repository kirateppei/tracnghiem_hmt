// Đồ dùng chung cho phieu.test.cjs và phieu-gui.test.cjs: mở index.html thật trong DOM giả lập (jsdom),
// kho IndexedDB giả lập, canvas thật. Xem cách chạy ở README.md.
const fs = require('fs'), path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom'), FDB = require('fake-indexeddb'), NC = require('@napi-rs/canvas');
const docs = path.resolve(__dirname, '../../docs'), out = process.argv[2]; if (out) fs.mkdirSync(out, { recursive: true });
const ngu = (ms) => new Promise((r) => setTimeout(r, ms));
const errs = [];

function trang({ idb = new FDB.IDBFactory(), user = { uid: 'u1', name: 'Nguyễn Văn Thử', role: 'member' }, ls = {}, truoc } = {}) {
  const vc = new VirtualConsole(); vc.on('jsdomError', (e) => { if (!/Not implemented|Could not load/.test(e.message)) errs.push(e.message + ' ' + ((e.detail && e.detail.stack) || '').slice(0, 300)); });
  let html = fs.readFileSync(docs + '/index.html', 'utf8').replace(/<script src="([^"]+)"><\/script>/g, (m, s) => (/^https?:/.test(s) ? '' : `<script>${fs.readFileSync(path.join(docs, s.split('?')[0]), 'utf8').replace(/<\/script/gi, '<\\/script')}</script>`));
  const dom = new JSDOM(html, { url: 'https://thu.local/index.html', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc, beforeParse(w) {
    Object.keys(ls).forEach((k) => w.localStorage.setItem(k, ls[k]));
    w.indexedDB = idb; w.IDBKeyRange = FDB.IDBKeyRange; w.matchMedia = () => ({ matches: false, addEventListener() {}, addListener() {} }); w.scrollTo = () => {}; w.HTMLMediaElement.prototype.play = async () => {}; w.HTMLMediaElement.prototype.pause = () => {}; w.HTMLMediaElement.prototype.load = () => {};
    w.AbortController = AbortController; w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder; w.structuredClone = structuredClone;
    // Blob của Node: đọc được bằng arrayBuffer và chép được vào IndexedDB giả lập
    w.Blob = Blob; w.File = File; const kho = new Map(); let i = 0;
    w.URL.createObjectURL = (b) => { const u = 'blob:thu/' + ++i; kho.set(u, b); return u; }; w.URL.revokeObjectURL = (u) => kho.delete(u); w.__kho = kho;
    w.fetch = async (u) => { const f = path.join(docs, String(u).split('?')[0]); if (!fs.existsSync(f)) throw new Error('mất mạng'); return { ok: true, blob: async () => new Blob([fs.readFileSync(f)]), json: async () => JSON.parse(fs.readFileSync(f, 'utf8')) }; };
    w.Image = class { set src(u) { this._u = u; const b = kho.get(u); if (!b) { setTimeout(() => this.onerror && this.onerror(new Error('x')), 0); return; } b.arrayBuffer().then((a) => NC.loadImage(Buffer.from(a))).then((im) => { this._im = im; this.naturalWidth = this.width = im.width; this.naturalHeight = this.height = im.height; this.onload && this.onload(); }, () => this.onerror && this.onerror(new Error('hỏng'))); } };
    w.PHIEU_GUI_URL = '';   // không bao giờ gọi script thật khi thử
    if (truoc) truoc(w);
    const taoGoc = w.Document.prototype.createElement;
    w.Document.prototype.createElement = function (t, o) {
      if (String(t).toLowerCase() !== 'canvas') return taoGoc.call(this, t, o);
      const c = NC.createCanvas(8, 8), lay = c.getContext.bind(c);
      c.getContext = (k) => { const x = lay(k); if (x && !x._boc) { x._boc = 1; const d = x.drawImage.bind(x); x.drawImage = (im, ...a) => d(im._im || im, ...a); } return x; };
      c.toBlob = (f, ty, q) => c.encode('jpeg', Math.round((q || 0.9) * 100)).then((b) => f(new Blob([b], { type: ty }))); return c;
    };
  } });
  const w = dom.window; w.eval(`session = ${JSON.stringify(user)}; try { enterApp(); } catch (e) { window.__loiVao = e.message; }`);
  const $ = (s) => w.document.querySelector(s), $$ = (s) => [...w.document.querySelectorAll(s)];
  const bam = async (s) => { const e = typeof s === 'string' ? $(s) : s; if (!e) throw new Error('không thấy ' + s); e.click(); await ngu(60); };
  const go = (s, v) => { const e = $(s); if (!e) throw new Error('không thấy ' + s); e.value = v; e.dispatchEvent(new w.Event('input', { bubbles: true })); };
  const file = async (s, files) => { const e = $(s); if (!e) throw new Error('không thấy ' + s); Object.defineProperty(e, 'files', { value: files, configurable: true }); Object.defineProperty(e, 'value', { value: '', writable: true, configurable: true }); e.dispatchEvent(new w.Event('change', { bubbles: true })); await ngu(700); };
  const T = () => w.PhieuLapDat._thu;
  return { w, dom, idb, $, $$, bam, go, file, T, chup: (ten) => { if (out) { const c = w.document.documentElement.cloneNode(true); c.querySelectorAll('script').forEach((x) => x.remove()); { const a = [...w.document.querySelectorAll('#pl-man input, #pl-man textarea')], b = [...c.querySelectorAll('#pl-man input, #pl-man textarea')]; a.forEach((e, i) => (e.tagName === 'TEXTAREA' ? (b[i].textContent = e.value) : e.type !== 'file' && b[i].setAttribute('value', e.value))); } fs.writeFileSync(`${out}/${ten}.json`, JSON.stringify({ html: c.outerHTML, anh: [...new Set([...w.document.querySelectorAll('#pl-man img')].map((i) => i.getAttribute('src')))] })); return Promise.all([...w.document.querySelectorAll('#pl-man img')].map(async (i) => { const b = w.__kho.get(i.getAttribute('src')); if (b) fs.writeFileSync(`${out}/${i.getAttribute('src').replace(/\W/g, '_')}.jpg`, Buffer.from(await b.arrayBuffer())); })); } } };
}
/* Ảnh giả có EXIF kèm GPS để chắc rằng ảnh lưu lại không còn vị trí */
async function anhGia(chu, mau, w = 2400, h = 1800) {
  const c = NC.createCanvas(w, h), x = c.getContext('2d'); x.fillStyle = mau; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = '700 130px "Liberation Sans"'; x.textAlign = 'center'; x.fillText(chu, w / 2, h / 2); x.font = '70px "Liberation Sans"'; x.fillText('ảnh giả để thử', w / 2, h / 2 + 130);
  const j = await c.encode('jpeg', 90), ex = Buffer.from('Exif\0\0GPSLatitude-GIA-10.123', 'latin1'), dau = Buffer.from([0xff, 0xe1, 0, ex.length + 2]);
  return new File([Buffer.concat([j.subarray(0, 2), dau, ex, j.subarray(2)])], chu + '.jpg', { type: 'image/jpeg' });
}
const chuPdf = (b) => Buffer.from(b).toString('latin1');
module.exports = { docs, out, FDB, ngu, errs, trang, anhGia, chuPdf };
