const { encodePNG } = require('./blp');
function tgaToPNG(b) {
  const idLen = b[0], cmapType = b[1], type = b[2];
  const cmapLen = b.readUInt16LE(5), cmapDepth = b[7];
  const w = b.readUInt16LE(12), h = b.readUInt16LE(14), bpp = b[16], desc = b[17];
  let p = 18 + idLen + (cmapType ? cmapLen * (cmapDepth >> 3) : 0);
  const px = bpp >> 3, n = w * h;
  const src = Buffer.alloc(n * px);
  if (type === 2 || type === 3) b.copy(src, 0, p, p + n * px);
  else if (type === 10 || type === 11) {
    let i = 0;
    while (i < n * px) {
      const c = b[p++];
      const cnt = (c & 127) + 1;
      if (c & 128) { for (let k = 0; k < cnt; k++) { b.copy(src, i, p, p + px); i += px; } p += px; }
      else { b.copy(src, i, p, p + cnt * px); i += cnt * px; p += cnt * px; }
    }
  } else throw new Error('Unsupported TGA');
  const rgba = Buffer.alloc(n * 4);
  const top = desc & 0x20;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const si = ((top ? y : h - 1 - y) * w + x) * px, di = (y * w + x) * 4;
    if (px === 1) { rgba[di] = rgba[di + 1] = rgba[di + 2] = src[si]; rgba[di + 3] = 255; }
    else { rgba[di] = src[si + 2]; rgba[di + 1] = src[si + 1]; rgba[di + 2] = src[si]; rgba[di + 3] = px === 4 ? src[si + 3] : 255; }
  }
  return encodePNG({ width: w, height: h, rgba });
}
module.exports = { tgaToPNG };
