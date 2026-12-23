// A plain ZIP file (stored, not compressed: documents are PDFs and photos, already compressed), written without
// libraries. Used for the closing file's "all the documents" download (src/routes/portal.js).
// files: [{ name, data: Buffer, date: Date }]. Names are UTF-8 (flag 0x0800).

const CRC = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
// MS-DOS time and date, as ZIP keeps them
function dos(d) {
  const t = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
  const y = Math.max(1980, d.getFullYear());
  return [t, ((y - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate()];
}
// Names unique inside the archive: "carta.pdf", "carta (2).pdf"
function uniqueNames(names) {
  const seen = new Map();
  return names.map((n) => {
    const clean = String(n || 'documento').replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_').slice(0, 150) || 'documento';
    const k = clean.toLowerCase(), c = (seen.get(k) || 0) + 1; seen.set(k, c);
    if (c === 1) return clean;
    const dot = clean.lastIndexOf('.');
    return dot > 0 ? `${clean.slice(0, dot)} (${c})${clean.slice(dot)}` : `${clean} (${c})`;
  });
}
function zip(files) {
  const parts = [], central = [];
  let offset = 0;
  for (const f of files) {
    const name = Buffer.from(f.name, 'utf8'), data = f.data, crc = crc32(data), [time, date] = dos(f.date || new Date());
    const h = Buffer.alloc(30);
    h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(0x0800, 6); h.writeUInt16LE(0, 8);
    h.writeUInt16LE(time, 10); h.writeUInt16LE(date, 12); h.writeUInt32LE(crc, 14); h.writeUInt32LE(data.length, 18); h.writeUInt32LE(data.length, 22);
    h.writeUInt16LE(name.length, 26); h.writeUInt16LE(0, 28);
    parts.push(h, name, data);
    const c = Buffer.alloc(46);
    c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); c.writeUInt16LE(20, 6); c.writeUInt16LE(0x0800, 8); c.writeUInt16LE(0, 10);
    c.writeUInt16LE(time, 12); c.writeUInt16LE(date, 14); c.writeUInt32LE(crc, 16); c.writeUInt32LE(data.length, 20); c.writeUInt32LE(data.length, 24);
    c.writeUInt16LE(name.length, 28); c.writeUInt32LE(offset, 42);
    central.push(c, name);
    offset += 30 + name.length + data.length;
  }
  const size = central.reduce((s, b) => s + b.length, 0), end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(size, 12); end.writeUInt32LE(offset, 16);
  return Buffer.concat([...parts, ...central, end]);
}

// The same archive written to a stream one entry at a time, so a large backup never sits in memory whole.
// items: [{ name, file (a path) or data (a Buffer), date }]. Waits when the stream is full. Plain ZIP (no ZIP64):
// the caller keeps the total under 4 GB. Resolves with the bytes written.
async function writeZip(out, items) {
  const fs = require('fs');
  // A download the browser gave up never drains: without watching for that, the caller would wait for good
  const gone = () => new Error('the download was cut off');
  const put = (buf) => {
    if (out.destroyed) throw gone();
    if (out.write(buf)) return null;
    return new Promise((ok, no) => {
      const done = (f, v) => () => { out.off('drain', yes); out.off('close', stop); out.off('error', stop); f(v); };
      const yes = done(ok), stop = done(no, gone());
      out.on('drain', yes); out.on('close', stop); out.on('error', stop);
    });
  };
  const central = [];
  let offset = 0;
  for (const it of items) {
    let data;
    try { data = it.data || fs.readFileSync(it.file); } catch { continue; }   // a file gone missing is skipped
    const name = Buffer.from(it.name, 'utf8'), crc = crc32(data), [time, date] = dos(it.date || new Date());
    const h = Buffer.alloc(30);
    h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(0x0800, 6); h.writeUInt16LE(0, 8);
    h.writeUInt16LE(time, 10); h.writeUInt16LE(date, 12); h.writeUInt32LE(crc, 14); h.writeUInt32LE(data.length, 18); h.writeUInt32LE(data.length, 22);
    h.writeUInt16LE(name.length, 26); h.writeUInt16LE(0, 28);
    await put(h); await put(name); await put(data);
    const c = Buffer.alloc(46);
    c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); c.writeUInt16LE(20, 6); c.writeUInt16LE(0x0800, 8); c.writeUInt16LE(0, 10);
    c.writeUInt16LE(time, 12); c.writeUInt16LE(date, 14); c.writeUInt32LE(crc, 16); c.writeUInt32LE(data.length, 20); c.writeUInt32LE(data.length, 24);
    c.writeUInt16LE(name.length, 28); c.writeUInt32LE(offset, 42);
    central.push(c, name);
    offset += 30 + name.length + data.length;
  }
  const cd = Buffer.concat(central), end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(central.length / 2, 8); end.writeUInt16LE(central.length / 2, 10);
  end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(offset, 16);
  await put(cd); await put(end);
  return offset + cd.length + 22;
}
module.exports = { zip, writeZip, crc32, uniqueNames };
