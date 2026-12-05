const zlib = require('zlib');

function c565(v) {
  return [((v >> 11) & 31) * 255 / 31 | 0, ((v >> 5) & 63) * 255 / 63 | 0, (v & 31) * 255 / 31 | 0];
}

function colorBlock(src, o, out, w, h, bx, by, alphaFn, dxt1) {
  const c0 = src.readUInt16LE(o), c1 = src.readUInt16LE(o + 2);
  const a = c565(c0), b = c565(c1);
  const pal = [a.concat(255), b.concat(255)];
  if (c0 > c1 || !dxt1) {
    pal.push([(2 * a[0] + b[0]) / 3 | 0, (2 * a[1] + b[1]) / 3 | 0, (2 * a[2] + b[2]) / 3 | 0, 255]);
    pal.push([(a[0] + 2 * b[0]) / 3 | 0, (a[1] + 2 * b[1]) / 3 | 0, (a[2] + 2 * b[2]) / 3 | 0, 255]);
  } else {
    pal.push([(a[0] + b[0]) / 2 | 0, (a[1] + b[1]) / 2 | 0, (a[2] + b[2]) / 2 | 0, 255]);
    pal.push([0, 0, 0, 0]);
  }
  const bits = src.readUInt32LE(o + 4);
  for (let i = 0; i < 16; i++) {
    const x = bx + (i & 3), y = by + (i >> 2);
    if (x >= w || y >= h) continue;
    const c = pal[(bits >>> (i * 2)) & 3];
    const p = (y * w + x) * 4;
    out[p] = c[0]; out[p + 1] = c[1]; out[p + 2] = c[2];
    out[p + 3] = alphaFn ? alphaFn(i) : c[3];
  }
}

function decodeDXT(src, off, w, h, kind) {
  const out = Buffer.alloc(w * h * 4);
  let o = off;
  for (let by = 0; by < h; by += 4) {
    for (let bx = 0; bx < w; bx += 4) {
      let alphaFn = null;
      if (kind === 3) {
        const ao = o;
        alphaFn = i => { const v = (src[ao + (i >> 1)] >> ((i & 1) * 4)) & 15; return v * 17; };
        o += 8;
      } else if (kind === 5) {
        const a0 = src[o], a1 = src[o + 1];
        const al = [a0, a1];
        if (a0 > a1) for (let i = 1; i < 7; i++) al.push(((7 - i) * a0 + i * a1) / 7 | 0);
        else { for (let i = 1; i < 5; i++) al.push(((5 - i) * a0 + i * a1) / 5 | 0); al.push(0, 255); }
        let bits = 0n;
        for (let i = 0; i < 6; i++) bits |= BigInt(src[o + 2 + i]) << BigInt(8 * i);
        const idx = [];
        for (let i = 0; i < 16; i++) idx.push(Number((bits >> BigInt(3 * i)) & 7n));
        alphaFn = i => al[idx[i]];
        o += 8;
      }
      colorBlock(src, o, out, w, h, bx, by, alphaFn, kind === 1);
      o += 8;
    }
  }
  return out;
}

function decodeBLP(b) {
  if (b.toString('latin1', 0, 4) !== 'BLP2') throw new Error('Not a BLP2 texture');
  const enc = b[8], alphaSize = b[9], pref = b[10];
  const w = b.readUInt32LE(12), h = b.readUInt32LE(16);
  const off = b.readUInt32LE(20);
  const size = b.readUInt32LE(84);
  let rgba;
  if (enc === 2) {
    const kind = alphaSize <= 1 ? 1 : (pref === 7 ? 5 : 3);
    rgba = decodeDXT(b, off, w, h, kind);
  } else if (enc === 3) {
    rgba = Buffer.alloc(w * h * 4);
    for (let i = 0; i < w * h; i++) {
      rgba[i * 4] = b[off + i * 4 + 2]; rgba[i * 4 + 1] = b[off + i * 4 + 1];
      rgba[i * 4 + 2] = b[off + i * 4]; rgba[i * 4 + 3] = b[off + i * 4 + 3];
    }
  } else if (enc === 1) {
    rgba = Buffer.alloc(w * h * 4);
    const pal = 148, n = w * h, ao = off + n;
    for (let i = 0; i < n; i++) {
      const pi = pal + b[off + i] * 4;
      rgba[i * 4] = b[pi + 2]; rgba[i * 4 + 1] = b[pi + 1]; rgba[i * 4 + 2] = b[pi];
      let a = 255;
      if (alphaSize === 1) a = (b[ao + (i >> 3)] >> (i & 7)) & 1 ? 255 : 0;
      else if (alphaSize === 4) a = ((b[ao + (i >> 1)] >> ((i & 1) * 4)) & 15) * 17;
      else if (alphaSize === 8) a = b[ao + i];
      rgba[i * 4 + 3] = a;
    }
  } else throw new Error('Unsupported BLP encoding ' + enc);
  void size;
  return { width: w, height: h, rgba };
}

const crcTable = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c; }
  return t;
})();
function crc32(buf) { let c = -1; for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; }
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'latin1'), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function encodePNG({ width, height, rgba }) {
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) { raw[y * (width * 4 + 1)] = 0; rgba.copy(raw, y * (width * 4 + 1) + 1, y * width * 4, (y + 1) * width * 4); }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0); ihdr.writeUInt32BE(height, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

module.exports = { decodeBLP, encodePNG };
