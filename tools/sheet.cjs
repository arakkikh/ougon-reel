// 絵の確認用。職業の絵を並べたPNGを作り、昇格前後の輪郭の重なりを出す
// 使い方: node tools/sheet.cjs 保存先.png 拡大率 職業,職業,... (/ で改行)
const fs = require('fs'), path = require('path'), vm = require('vm'), zlib = require('zlib'), root = path.join(__dirname, '..');
globalThis.document = { createElement: () => { const px = new Map(), c = { fillStyle: '', fillRect(x, y) { px.set(x + ',' + y, c.fillStyle); } }; return { px, getContext: () => c }; } };
for (const f of ['data/units.js', ...fs.readdirSync(path.join(root, 'js')).filter(f => /^(figures\d*|heroes\d*)\.js$/.test(f)).sort().map(f => 'js/' + f)]) if (!/mystic/.test(f)) { if (f === 'js/figures.js') vm.runInThisContext('globalThis.G=globalThis.G||{}'); try { vm.runInThisContext(fs.readFileSync(path.join(root, f), 'utf8'), { filename: f }); } catch (e) { if (!/figures[34]/.test(f)) throw e; } }
const [out, scale, list] = [process.argv[2], +process.argv[3] || 6, process.argv[4]];
const spr = (k, f) => ({ n: G.Figures.size(k), px: G.Figures.make(k, f || 0).px });
const mask = k => { const s = spr(k), m = new Set(); for (const p of s.px.keys()) { const [x, y] = p.split(',').map(Number); m.add((x - s.n / 2) + ',' + (y - s.n)); } return m; };
const rows = list.split('/').map(r => r.split(',')), cell = 52, W = Math.max(...rows.map(r => r.length)) * cell, blocks = [[f => f, 0], [() => '#101018', 0], [f => f, 2]];
const H = rows.length * cell * blocks.length, img = Buffer.alloc(W * scale * H * scale * 4); for (let i = 0; i < img.length; i += 4) img.set([111, 150, 84, 255], i);
blocks.forEach(([col, fr], b) => rows.forEach((r, j) => r.forEach((k, i) => { const s = spr(k, fr), ox = i * cell + (cell - s.n) / 2, oy = (b * rows.length + j + 1) * cell - s.n - 1;
  for (const [p, h0] of s.px) { const [x, y] = p.split(',').map(Number), h = col(h0), c = [1, 3, 5].map(q => parseInt(h.slice(q, q + 2), 16)); for (let a = 0; a < scale; a++) for (let d = 0; d < scale; d++) img.set([...c, 255], (((oy + y) * scale + a) * W * scale + (ox + x) * scale + d) * 4); } })));
const crcT = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; }), crc = b => { let c = ~0; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; };
const chunk = (t, d) => { const h = Buffer.alloc(4), e = Buffer.alloc(4), q = Buffer.concat([Buffer.from(t), d]); h.writeUInt32BE(d.length); e.writeUInt32BE(crc(q)); return Buffer.concat([h, q, e]); };
const w = W * scale, h = H * scale, raw = Buffer.alloc((w * 4 + 1) * h), ih = Buffer.alloc(13); for (let y = 0; y < h; y++) img.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4); ih.writeUInt32BE(w); ih.writeUInt32BE(h, 4); ih.set([8, 6, 0, 0, 0], 8);
fs.writeFileSync(out, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
const ids = rows.flat(); for (const a of ids) for (const b of DATA.units[a].next) if (ids.includes(b)) { const A = mask(a), B = mask(b); let n = 0; for (const p of A) if (B.has(p)) n++; console.log(DATA.units[a].name, '→', DATA.units[b].name, '重なり', Math.round(n / (A.size + B.size - n) * 100) + '%'); }
