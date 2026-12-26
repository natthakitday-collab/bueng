/* ---------- ทำแฟลชการ์ดจากโน้ตหรือไฟล์ ---------- */
// ไฟล์เปิดอ่านในเครื่องของคนทำเท่านั้น ไม่ได้ส่งไปไหนและไม่ได้เก็บ ที่บันทึกลงบึงมีแค่การ์ด
// เว็บไม่มี AI ในตัว การ์ดมาได้สามทาง: หาบรรทัดที่เป็นคู่ถามตอบอยู่แล้ว แตะคำที่จะปิดไว้ถาม หรือให้ AI ที่แต่ละคนใช้อยู่ช่วยคิดแล้ววางคำตอบกลับมา
const ASK = { คือ: 'คืออะไร', หมายถึง: 'หมายถึงอะไร', แปลว่า: 'แปลว่าอะไร', ได้แก่: 'ได้แก่อะไรบ้าง', ประกอบด้วย: 'ประกอบด้วยอะไรบ้าง', ทำหน้าที่: 'ทำหน้าที่อะไร', มีหน้าที่: 'มีหน้าที่อะไร', เรียกว่า: 'เรียกว่าอะไร', เกิดจาก: 'เกิดจากอะไร' };
const ASK_AT = Object.keys(ASK).join('|'), BULLET = /^\s*(?:([-•●▪◦‣*–—])|\(?(?:[0-9๐-๙]{1,3}|[ก-ฮa-zA-Z])[.)])\s+/;
const Q_LINE = /^(?:คำถาม|ถาม|โจทย์|ข้อ(?:ที่)?\s*[0-9๐-๙]+|Q(?:uestion)?\s*\d*)\s*[:.：)]\s*(.+)$/i, A_LINE = /^(?:(?:คำตอบ|ตอบ|เฉลย)\s*[:.：]?|A(?:ns(?:wer)?)?\s*[:.：])\s*(.+)$/i;
const ASKING = /(?:[?？]|อะไร(?:บ้าง)?|อย่างไร(?:บ้าง)?|เท่าไร|เท่าไหร่|ทำไม|ใด(?:บ้าง)?|ที่ไหน|เมื่อไร|เมื่อไหร่|ใคร)\s*$/;
const NOT_A_TERM = /^(?:(?:วิธีทำ|ตัวอย่าง|หมายเหตุ).*|เช่น|ที่มา|อ้างอิง|หน้า|วันที่|ชื่อ|รหัส|เบอร์|note|example|source|page|http|https)$/i, VAGUE = /(?:^(?:it|this|that|there|he|she|they|we|you|which|what)$)|(?:^(?:และ|หรือ|ซึ่ง|โดย|เพื่อ|แต่|เช่น|ของ|จาก|ด้วย|จะ|ก็|กับ|อัน|รวมถึง).*)|(?:นี้|นั้น|นั่น|นี่|ดังกล่าว|ก็|ซึ่ง|ไม่|ที่|อาจ|จะ|ต้อง)$/i;
const bare = s => s.replace(/\*\*(.+?)\*\*/g, '$1').replace(/__(.+?)__/g, '$1').replace(/`/g, '').replace(/^#+\s*/, '').replace(/[ \t\u00a0]+/g, ' ').trim();
const askOf = (term, word) => term + (/[\u0e00-\u0e7f]$/.test(term) ? '' : ' ') + ASK[word];
const meanings = line => { // "ก คือ ข" อาจมีหลายอันในย่อหน้าเดียว
  const marks = [], first = line.match(new RegExp(`^(.{2,60}?)\\s*(${ASK_AT})\\s*`)), re = new RegExp(`(?:\\s)(\\S{2,60}?(?:\\s\\([^)]{1,60}\\))?)\\s?(${ASK_AT})\\s*`, 'g');
  if (first && !VAGUE.test(first[1])) marks.push({ at: 0, term: first[1], word: first[2], to: first[0].length });
  re.lastIndex = marks[0]?.to ?? 0;
  for (let m; (m = re.exec(line));) if (!VAGUE.test(m[1])) marks.push({ at: m.index, term: m[1], word: m[2], to: re.lastIndex });
  const cards = marks.map((m, i) => ({ f: askOf(bare(m.term), m.word), b: cutTo(line.slice(m.to, marks[i + 1]?.at).trim(), 400) })).filter(c => c.b.length > 1);
  if (cards.length) return cards;
  const en = line.match(/^((?:the |an? )?[a-z][\w'’() -]{1,60}?)\s+(is|are|means|refers to|is called)\s+(.{6,})$/i);
  return en && !VAGUE.test(en[1]) ? [{ f: en[2] === 'means' || en[2] === 'refers to' ? `What does ${en[1]} mean?` : `What ${en[2] === 'are' ? 'are' : 'is'} ${en[1]}?`, b: en[3] }] : [];
};
const pairIn = line => { // บรรทัดที่มีตัวคั่นชัดเจน ระหว่างสองด้านของการ์ด
  if (line.includes('||')) { const [f, ...b] = line.split('||'); return f.trim() && b.join('||').trim() ? [{ f, b: b.join('||') }] : []; }
  if (/^\|.*\|$/.test(line)) line = line.slice(1, -1).split('|').map(s => s.trim()).join('\t');
  if (line.includes('\t')) { const c = line.split('\t').map(s => s.trim()).filter(Boolean); return c.length > 1 && !c.every(s => /^[-: ]+$/.test(s)) ? [{ f: c[0], b: c.slice(1).join(', ') }] : []; }
  const word = line.search(new RegExp(ASK_AT)), hit = [/\s*=\s*/, /\s*[:：]\s+|\s*：\s*|(?<![\d\s]):(?![\d/\s])/, /\s+(?:[-–—]|→|->|=>)\s+/].map((re, i) => { const m = line.match(re); return m && m.index > 0 && m.index <= [140, 80, 60][i] && m.index + m[0].length < line.length ? m : null; }).filter(Boolean).sort((a, b) => a.index - b.index)[0];
  if (!hit || word >= 0 && word < hit.index) return null;
  const f = line.slice(0, hit.index), b = line.slice(hit.index + hit[0].length);
  return NOT_A_TERM.test(f.trim()) || /^[\d\s.,]+$/.test(f) && /^[\d\s.,]+$/.test(b) ? null : [{ f, b }];
};
const cardsFrom = text => {
  const lines = text.replace(/\r\n?/g, '\n').split('\n').map(l => l.replace(/\u00a0/g, ' ').trimEnd()), out = [], seen = new Set();
  const add = (f, b) => { f = f.split('\n').map(bare).join('\n').slice(0, 500); b = b.split('\n').map(bare).filter(Boolean).join('\n').slice(0, 1000); const key = f.toLowerCase() + '\n' + b.toLowerCase(); if (f && b && f !== b && !seen.has(key)) { seen.add(key); out.push({ f, b }); return true; } return false; };
  const plain = l => bare(l.replace(BULLET, '').replace(/^[0-9๐-๙]+(?:\.[0-9๐-๙]+)+\.?\s+/, '').replace(/^\s*(?:เมื่อ|โดยที่|โดย)\s+(?=\S+\s*(?:คือ|=))/, '')), kindOf = l => { const m = l?.match(BULLET); return !m ? '' : m[1] ? 'dot' : 'num'; };
  const CHOICE = /^\s*\(?([ก-งa-d1-4๑-๔])[.)]\s*(.+)$/i;
  let above = '';
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim(); if (!line) continue;
    const before = above; above = plain(line);
    let c = i + 1; while (c < lines.length && c < i + 7 && CHOICE.test(lines[c])) c++;
    if (c - i > 3 && /^\s*\(?[กa1๑][.)]/i.test(lines[i + 1])) { // ข้อสอบมีตัวเลือก ใช้เมื่อมีเฉลยบอกข้อ
      while (c < lines.length && !lines[c].trim()) c++;
      const key = plain(lines[c] ?? '').match(A_LINE)?.[1].match(/^(?:ข้อ\s*)?\(?([ก-งa-d1-4๑-๔])(?![\u0e00-\u0e7fa-z0-9])/i)?.[1], pick = key && lines.slice(i + 1, c).find(l => l.match(CHOICE)?.[1].toLowerCase() === key.toLowerCase());
      if (pick) { add([plain(line), ...lines.slice(i + 1, c).filter(l => l.trim()).map(l => l.trim())].join('\n').slice(0, 500), pick.trim()); i = c; continue; }
    }
    const text = /\t|^\|/.test(line) ? line : plain(line), q = text.match(Q_LINE);
    if (q || ASKING.test(text) && !text.includes('\t') && !text.includes('||')) { // คำถามอยู่บรรทัดหนึ่ง คำตอบอยู่บรรทัดถัดไป
      const ask = [q ? q[1] : text], back = []; let j = i + 1, answered = false;
      for (; j < lines.length && j < i + 12; j++) {
        const l = lines[j].trim(), a = plain(l).match(A_LINE);
        if (a && !answered) { answered = true; back.push(a[1]); continue; }
        if (!l && (answered || back.length)) break;
        if (!l) continue;
        if (Q_LINE.test(plain(l)) || ASKING.test(plain(l))) break;
        (q && !answered && lines.slice(j + 1, i + 12).some(x => A_LINE.test(plain(x))) ? ask : back).push(l);
      }
      if (back.length && add(ask.join('\n').slice(0, 500), back.slice(0, 8).join('\n'))) { i = j - 1; continue; }
    }
    const inline = text.match(/^(.+?)\s*(?:ตอบ|เฉลย)\s*[:：]\s*(.+)$/);
    if (inline && !q) { add(inline[1], inline[2]); continue; }
    const kind = kindOf(line), next = kindOf(lines[i + 1]);
    if (next && next !== kind && !(kind === 'dot')) { // หัวข้อที่ตามด้วยรายการย่อย
      let j = i + 1; const list = [];
      while (kindOf(lines[j]) === next) list.push(plain(lines[j++]));
      const own = list.filter(l => (pairIn(l) ?? meanings(l)).length).length, head = text.replace(/\s*[:：]$/, '');
      if (list.length > 1 && own < list.length / 2 && head.length <= 120) { const word = head.match(new RegExp(`^(.+?)\\s*(${ASK_AT})$`)); const open = head.match(new RegExp(`^(${ASK_AT})`)); add(word ? askOf(word[1], word[2]) : open && before && before.length <= 60 ? askOf(before, open[1]) : `${head} มีอะไรบ้าง`, list.map(l => '- ' + l).join('\n')); i = j - 1; continue; }
    }
    for (const c of pairIn(text) ?? meanings(text)) add(c.f, c.b);
  }
  return out;
};

/* ---------- เปิดไฟล์ ---------- */
const unzip = async buf => { // docx pptx xlsx คือไฟล์ zip คืนฟังก์ชันอ่านทีละไฟล์ข้างใน
  const v = new DataView(buf), files = new Map(); let e = buf.byteLength - 22;
  while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('ไฟล์นี้เปิดไม่ได้ อาจเสียหรือเป็นไฟล์แบบเก่า');
  for (let i = v.getUint16(e + 10, true), p = v.getUint32(e + 16, true); i > 0 && v.getUint32(p, true) === 0x02014b50; i--) {
    const n = v.getUint16(p + 28, true);
    files.set(new TextDecoder().decode(new Uint8Array(buf, p + 46, n)), { how: v.getUint16(p + 10, true), size: v.getUint32(p + 20, true), full: v.getUint32(p + 24, true), at: v.getUint32(p + 42, true) });
    p += 46 + n + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
  }
  const xml = async name => {
    const f = files.get(name); if (!f) return null;
    if (f.full > 8e7) throw new Error('ไฟล์นี้ใหญ่เกินไป');
    if (f.how && !window.DecompressionStream) throw new Error('เบราว์เซอร์รุ่นนี้เปิดไฟล์นี้ไม่ได้ อัปเดตก่อน หรือคัดลอกข้อความมาวาง');
    const from = f.at + 30 + v.getUint16(f.at + 26, true) + v.getUint16(f.at + 28, true), raw = new Blob([new Uint8Array(buf, from, f.size)]);
    const text = await new Response(f.how ? raw.stream().pipeThrough(new DecompressionStream('deflate-raw')) : raw).text();
    return new DOMParser().parseFromString(text, 'application/xml');
  };
  return { names: [...files.keys()], xml };
};
const tagged = (e, name) => [...e.getElementsByTagNameNS('*', name)], valOf = (e, name) => { const x = tagged(e, name)[0]; return x ? x.getAttributeNS(x.namespaceURI, 'val') ?? x.getAttribute('val') ?? '' : null; };
const inkOf = p => { let t = ''; for (const e of p.getElementsByTagNameNS('*', '*')) t += e.localName === 't' ? e.textContent : e.localName === 'tab' && e.parentNode.localName === 'r' ? '\t' : e.localName === 'br' ? ' ' : ''; return t; };
const wordText = async z => {
  const doc = await z.xml('word/document.xml'), out = [];
  if (!doc) throw new Error('ไม่เจอเนื้อหาในไฟล์นี้');
  const walk = box => { for (const e of box.children) {
    if (e.localName === 'p') { const t = inkOf(e).trim(), look = valOf(e, 'pStyle') ?? ''; if (t) out.push((/^(heading|title|[1-6]$)/i.test(look) ? '\n# ' : (tagged(e, 'numPr').length || /^list(bullet|number)/i.test(look)) && !BULLET.test(t) ? '- ' : '') + t); else out.push(''); }
    else if (e.localName === 'tbl') { out.push('', ...tagged(e, 'tr').map(r => tagged(r, 'tc').map(c => tagged(c, 'p').map(inkOf).join(' ').replace(/\s+/g, ' ').trim()).join('\t')), ''); }
    else if (['sdt', 'sdtContent', 'body'].includes(e.localName)) walk(e);
  } };
  walk(tagged(doc, 'body')[0]);
  return out.join('\n');
};
const slideText = async z => {
  const out = [], num = n => +n.match(/(\d+)\.xml$/)[1];
  for (const name of z.names.filter(n => /^ppt\/slides\/slide\d+\.xml$/.test(n)).sort((a, b) => num(a) - num(b))) {
    const doc = await z.xml(name); out.push('');
    for (const shape of [...tagged(doc, 'sp'), ...tagged(doc, 'tbl')]) {
      if (shape.localName === 'tbl') { out.push(...tagged(shape, 'tr').map(r => tagged(r, 'tc').map(c => tagged(c, 'p').map(inkOf).join(' ').trim()).join('\t'))); continue; }
      const type = tagged(shape, 'ph')[0]?.getAttribute('type') ?? '', ps = tagged(shape, 'p').map(p => inkOf(p).trim()).filter(Boolean);
      if (/^(sldNum|dt|ftr)$/.test(type)) continue;
      out.push(...(/title/i.test(type) ? [`# ${ps.join(' ')}`] : ps.map(t => ps.length > 1 && !BULLET.test(t) ? '- ' + t : t)));
    }
  }
  return out.join('\n');
};
const sheetText = async z => {
  const shared = await z.xml('xl/sharedStrings.xml'), words = shared ? tagged(shared, 'si').map(inkOf) : [], out = [];
  for (const name of z.names.filter(n => /^xl\/worksheets\/sheet\d+\.xml$/.test(n)).slice(0, 10)) {
    out.push('', ...tagged(await z.xml(name), 'row').map(r => tagged(r, 'c').map(c => { const v = tagged(c, 'v')[0]?.textContent ?? ''; return (c.getAttribute('t') === 's' ? words[+v] ?? '' : c.getAttribute('t') === 'inlineStr' ? inkOf(c) : v).replace(/\s+/g, ' ').trim(); }).join('\t')));
  }
  return out.join('\n');
};
const THAI_PUA = '\u0e10\u0e34\u0e35\u0e36\u0e37\u0e48\u0e49\u0e4a\u0e4b\u0e4c\u0e48\u0e49\u0e4a\u0e4b\u0e4c\u0e0d\u0e31\u0e4d\u0e47\u0e48\u0e49\u0e4a\u0e4b\u0e4c\u0e38\u0e39\u0e3a'; // ฟอนต์ไทยรุ่นเก่าเก็บสระวรรณยุกต์ไว้ที่ U+F700 ถึง U+F71A
const thaiFix = s => s.replace(/[\uf700-\uf71a]/g, c => THAI_PUA[c.charCodeAt(0) - 0xf700]).replace(/\u0e4d([\u0e48-\u0e4b]?) ?\u0e32/g, '$1\u0e33').replace(/\u0e33([\u0e48-\u0e4b])/g, '$1\u0e33').replace(/([\u0e01-\u0e4e]) +(?=[\u0e31\u0e33-\u0e3a\u0e45\u0e47-\u0e4e])/g, '$1');
const pdfRows = (items, [, low, , high]) => { // เรียงชิ้นข้อความกลับเป็นบรรทัด edge = อยู่ขอบบนหรือขอบล่างของหน้า
  const rows = []; let row = null;
  for (const t of items) {
    if (!('str' in t) || !t.str && !t.hasEOL) continue;
    const x = t.transform[4], y = t.transform[5], size = Math.hypot(t.transform[2], t.transform[3]) || t.height || 10;
    if (t.str.trim()) {
      if (!row || Math.abs(row.y - y) > size * .6) rows.push(row = { y, x, size, end: x, text: '' });
      else if (x - row.end > size * 1.8 && row.text) row.text = row.text.trimEnd() + '\t';
      row.text += t.str; row.end = x + t.width; row.size = Math.max(row.size, size);
    } else if (row && t.str && !row.text.endsWith('\t')) row.text += ' ';
  }
  const tall = high - low;
  for (const r of rows) { r.edge = r.y < low + tall * .09 || r.y > high - tall * .09; r.mask = r.text.replace(/[0-9๐-๙]+/g, '#').replace(/\s+/g, ' ').trim(); }
  return rows;
};
const pdfLines = rows => { // ต่อบรรทัดที่ถูกตัดเพราะสุดหน้ากระดาษกลับเป็นย่อหน้าเดียว
  const full = Math.max(0, ...rows.map(r => r.end)), left = Math.min(...rows.map(r => r.x)), out = [];
  rows.forEach((r, i) => {
    const text = r.text.replace(/ {2,}/g, ' ').trim(), up = rows[i - 1], gap = up ? up.y - r.y : 0;
    if (up && out.length && !text.includes('\t') && !out.at(-1).includes('\t') && up.end > left + (full - left) * .86 && Math.abs(up.size - r.size) < 1 && gap > 0 && gap < r.size * 2.3 && !BULLET.test(text + ' ') && !Q_LINE.test(text) && !A_LINE.test(text)) out[out.length - 1] += (/[\u0e00-\u0e7f]$/.test(out.at(-1)) && /^[\u0e00-\u0e7f]/.test(text) && !up.text.endsWith(' ') ? '' : ' ') + text;
    else { if (up && gap > r.size * 2.6) out.push(''); out.push(text); }
  });
  return out;
};
const pdfText = async (buf, tell) => {
  const lib = await import(new URL('pdfjs/pdf.min.js', document.baseURI).href);
  lib.GlobalWorkerOptions.workerSrc = new URL('pdfjs/pdf.worker.min.js', document.baseURI).href;
  const job = lib.getDocument({ data: new Uint8Array(buf) });
  try {
    const doc = await job.promise.catch(e => { throw new Error(e?.name === 'PasswordException' ? 'ไฟล์นี้ล็อกรหัสไว้ ปลดรหัสก่อนแล้วลองใหม่' : 'เปิด PDF ไฟล์นี้ไม่ได้'); }), n = Math.min(doc.numPages, 200), pages = [];
    for (let i = 1; i <= n; i++) { tell(`กำลังอ่านหน้า ${i} จาก ${n}`); const page = await doc.getPage(i); pages.push(pdfRows((await page.getTextContent()).items, page.view)); page.cleanup(); }
    // หัวกระดาษ ท้ายกระดาษ และเลขหน้า ซ้ำทุกหน้า ไม่ใช่เนื้อหา
    const count = new Map();
    for (const p of pages) for (const m of new Set(p.filter(r => r.edge).map(r => r.mask))) count.set(m, (count.get(m) ?? 0) + 1);
    const text = thaiFix(pages.map(p => pdfLines(p.filter(r => !r.edge || !(/^[^\u0e00-\u0e7fa-z]*#[^\u0e00-\u0e7fa-z]*$/i.test(r.mask) || pages.length > 2 && count.get(r.mask) > pages.length / 2))).join('\n')).join('\n'));
    const ink = text.replace(/\s/g, ''), odd = (ink.match(/[\u0000-\u001f\ue000-\uf8ff\ufffd]/g) ?? []).length;
    if (ink.length < n * 15 || odd > ink.length * .02) throw new Error('อ่านตัวหนังสือใน PDF นี้ไม่ออก อาจเป็นรูปสแกน กดใช้ AI ช่วย แล้วแนบไฟล์นี้ให้ AI แทนได้');
    return { text, note: `${n} หน้า${doc.numPages > n ? ` แรกจาก ${doc.numPages}` : ''}` };
  } finally { job.destroy(); }
};
const readNotes = async (file, tell) => {
  const kind = file.name.toLowerCase().split('.').pop();
  if (file.size > 6e7) throw new Error('ไฟล์นี้ใหญ่เกิน 60 MB');
  if (file.type.startsWith('image/')) throw new Error('เว็บอ่านตัวหนังสือจากรูปไม่ได้ กดใช้ AI ช่วย แล้วแนบรูปนี้ให้ AI แทนได้');
  if (['doc', 'ppt', 'xls'].includes(kind)) throw new Error(`ไฟล์ .${kind} เป็นแบบเก่า เปิดแล้วบันทึกเป็น .${kind}x ก่อน`);
  const buf = await file.arrayBuffer();
  if (kind === 'pdf') return pdfText(buf, tell);
  const office = { docx: wordText, pptx: slideText, xlsx: sheetText }[kind];
  if (office) return { text: await office(await unzip(buf)) };
  if (!['txt', 'md', 'csv', 'tsv'].includes(kind) && !file.type.startsWith('text/')) throw new Error('เปิดไฟล์แบบนี้ไม่ได้ ใช้ได้กับ PDF Word PowerPoint Excel และไฟล์ข้อความ');
  const b = new Uint8Array(buf); let text;
  if (b[0] === 0xff && b[1] === 0xfe) text = new TextDecoder('utf-16le').decode(b);
  else try { text = new TextDecoder('utf-8', { fatal: true }).decode(b); } catch { text = new TextDecoder('windows-874').decode(b); } // ไฟล์ไทยจากโปรแกรมเก่า
  if (kind === 'csv') text = text.split('\n').map(l => { const cells = []; l.replace(/\r$/, '').replace(/("(?:[^"]|"")*"|[^,]*)(?:,|$)/g, (_, c) => { cells.push(c.replace(/^"|"$/g, '').replace(/""/g, '"').trim()); return ''; }); while (cells.length && !cells.at(-1)) cells.pop(); return cells.join('\t'); }).join('\n');
  return { text };
};

/* ---------- แตะคำที่จะถาม ---------- */
const wordsOf = line => { const cut = window.Intl?.Segmenter && new Intl.Segmenter('th', { granularity: 'word' }); return cut ? [...cut.segment(line)].map(s => ({ t: s.segment, word: s.isWordLike })) : line.split(/(\s+)/).filter(Boolean).map(t => ({ t, word: !!t.trim() })); };
const holeCards = (line, chosen) => { // คำที่แตะติดกันรวมเป็นช่องว่างเดียว
  const parts = wordsOf(line), out = [];
  for (let i = 0; i < parts.length; i++) {
    if (!chosen.has(i)) continue;
    let j = i; for (;;) { if (chosen.has(j + 1)) j++; else if (!parts[j + 1]?.t.trim() && parts[j + 1] && chosen.has(j + 2)) j += 2; else break; }
    const side = (list, end) => { const s = list.map(p => p.t).join(''); return s.length <= 200 ? s : end ? '…' + s.slice(-200).replace(/^\S*\s/, '') : s.slice(0, 200).replace(/\s\S*$/, '') + '…'; };
    out.push({ f: `${side(parts.slice(0, i), true)}_____${side(parts.slice(j + 1))}`.trim(), b: parts.slice(i, j + 1).map(p => p.t).join('') });
    i = j;
  }
  return out;
};

/* ---------- หน้าต่างทำการ์ด ---------- */
const AI_ASK = text => `ช่วยทำแฟลชการ์ดจากเนื้อหา${text ? 'ด้านล่าง' : 'ในไฟล์หรือรูปที่แนบ'} ให้นักเรียนมัธยมปลายใช้ทบทวนก่อนสอบ
- หนึ่งใบถามเรื่องเดียว คำตอบสั้น จำได้
- ใช้เฉพาะข้อมูลในเนื้อหา ตรงไหนไม่แน่ใจให้ข้าม
- เก็บประเด็นสำคัญให้ครบ ไม่เกิน 40 ใบ
- ตอบเป็นข้อความธรรมดา บรรทัดละใบ รูปแบบ คำถาม || คำตอบ
- ไม่ต้องมีเลขข้อ หัวข้อ หรือคำอธิบายอื่น${text ? '\n\nเนื้อหา:\n' + text : ''}`;
const draft = { text: '', from: '', way: 'auto', reply: '', holes: new Map(), shown: 30 }; // ปิดหน้าต่างไปก็ยังอยู่ จนกว่าจะบันทึกหรือโหลดเว็บใหม่
const openMaker = () => {
  const text = h('textarea', { id: 'mk-text', rows: 7, value: draft.text, placeholder: 'วางโน้ตหรือเนื้อหาตรงนี้' }), note = h('p', { class: 'when', id: 'mk-note', role: 'status' }, draft.from && `จากไฟล์ ${draft.from}`), panel = h('div', { id: 'mk-panel' }), seg = h('div', { class: 'seg', id: 'mk-seg', role: 'group', 'aria-label': 'วิธีทำการ์ด' });
  const file = h('input', { type: 'file', id: 'mk-file', class: 'ghost', accept: '.pdf,.docx,.pptx,.xlsx,.txt,.md,.csv,.tsv,text/plain', onchange: () => { const f = file.files[0]; file.value = ''; if (f) take(f); } });
  const reply = h('textarea', { id: 'mk-reply', rows: 6, value: draft.reply, placeholder: 'หน่วยของแรงคืออะไร || นิวตัน' }), go = h('button', { type: 'button', class: 'main', id: 'mk-go' }), left = h('p', { class: 'sub', id: 'mk-found', role: 'status' });
  const lines = () => draft.text.split('\n').map(l => bare(l.replace(BULLET, '').replace(/\t/g, ' '))).filter(l => l.length > 5);
  const cards = () => draft.way === 'auto' ? cardsFrom(draft.text) : draft.way === 'ai' ? cardsFrom(draft.reply) : lines().flatMap(l => draft.holes.has(l) ? holeCards(l, draft.holes.get(l)) : []);
  const tally = () => {
    const list = cards(), n = list.length;
    go.disabled = !n; put(go, n ? `ตรวจการ์ด ${Math.min(n, 200)} ใบ` : 'ตรวจการ์ด');
    put(left, n > 200 ? `เจอ ${n} ใบ หนึ่งชุดใส่ได้ 200 ใบ จะใช้ 200 ใบแรก` : draft.way === 'auto' ? !draft.text.trim() ? '' : n ? `เจอ ${n} ใบ แก้หรือเอาออกได้ในขั้นต่อไป` : 'ยังหาคู่ถามตอบในเนื้อหานี้ไม่เจอ ลองกดแตะคำ หรือใช้ AI ช่วย'
      : draft.way === 'tap' ? n ? `ได้ ${n} ใบ` : '' : draft.reply.trim() && !n ? 'ยังอ่านไม่ออก แต่ละบรรทัดต้องเป็น คำถาม || คำตอบ' : n ? `อ่านได้ ${n} ใบ` : '');
    return list;
  };
  const pairs = list => h('ol', { class: 'pairs' }, list.map(c => h('li', {}, h('span', {}, c.f), h('span', {}, c.b))));
  const tapLine = l => {
    const box = h('p', { class: 'tapline' }), set = () => draft.holes.get(l) ?? new Set();
    box.append(...wordsOf(l).map((p, i) => !p.word ? p.t : h('button', { type: 'button', 'aria-pressed': String(set().has(i)), onclick: e => { const s = set(); s.has(i) ? s.delete(i) : s.add(i); s.size ? draft.holes.set(l, s) : draft.holes.delete(l); e.currentTarget.setAttribute('aria-pressed', String(s.has(i))); d.dirty = true; tally(); } }, p.t)));
    return box;
  };
  const paint = () => {
    segs(seg, [['auto', 'หาคู่ให้'], ['tap', 'แตะคำ'], ['ai', 'ใช้ AI ช่วย']], draft.way, v => { draft.way = v; paint(); });
    const list = tally();
    if (draft.way === 'auto') panel.replaceChildren(list.length ? pairs(list.slice(0, 6)) : h('div', { class: 'sub' }, h('p', {}, 'เว็บจะหาบรรทัดแบบนี้มาทำเป็นการ์ดให้'), h('ul', {}, ['osmosis = การแพร่ของน้ำ', 'เซลล์ คือ หน่วยเล็กที่สุดของสิ่งมีชีวิต', 'ถาม: หน่วยของแรง แล้วบรรทัดต่อไป ตอบ: นิวตัน', 'หัวข้อที่มีรายการย่อยอยู่ข้างใต้ หรือตารางสองช่อง'].map(t => h('li', {}, t)))), list.length > 6 ? h('p', { class: 'when' }, `และอีก ${Math.min(list.length, 200) - 6} ใบ`) : '');
    else if (draft.way === 'tap') { const all = lines(); panel.replaceChildren(h('p', { class: 'sub' }, all.length ? 'แตะคำสำคัญ คำนั้นจะกลายเป็นช่องว่างให้นึก แตะคำติดกันจะรวมเป็นช่องเดียว' : 'วางเนื้อหาหรือเลือกไฟล์ข้างบนก่อน'), h('div', { class: 'taps' }, all.slice(0, draft.shown).map(tapLine)), all.length > draft.shown ? h('button', { type: 'button', class: 'small', id: 'mk-more', onclick: () => { draft.shown += 40; paint(); } }, `ดูต่ออีก ${all.length - draft.shown} บรรทัด`) : ''); }
    else panel.replaceChildren(h('ol', { class: 'howto' }, h('li', {}, h('p', {}, draft.text.trim() ? 'คัดลอกคำสั่งพร้อมเนื้อหาข้างบน ไปวางใน AI ที่คุณใช้' : 'คัดลอกคำสั่ง ไปวางใน AI ที่คุณใช้ พร้อมแนบรูปหรือไฟล์'), h('button', { type: 'button', class: 'small', id: 'mk-copy', onclick: copy }, 'คัดลอกคำสั่ง')), h('li', {}, h('p', {}, 'วางคำตอบที่ได้ลงตรงนี้'), reply)));
  };
  const copy = async () => {
    const ask = AI_ASK(draft.text.trim());
    try { await navigator.clipboard.writeText(ask); toast('คัดลอกแล้ว ไปวางใน AI ได้เลย'); } catch { const all = h('textarea', { rows: 10, readonly: true, 'aria-label': 'คำสั่ง', value: ask }); sheet('คัดลอกข้อความนี้', [all]); all.select(); }
  };
  const take = async f => {
    say(''); put(note, `กำลังเปิด ${f.name}`); file.disabled = true;
    try {
      const got = await readNotes(f, t => put(note, t)), clean = got.text.replace(/\n{3,}/g, '\n\n').trim();
      if (!clean) throw new Error('ไฟล์นี้ไม่มีตัวหนังสือ');
      draft.text = cutTo(clean, 400000); draft.from = f.name; draft.holes.clear(); draft.shown = 30; text.value = draft.text; d.dirty = true;
      put(note, `อ่าน ${f.name} แล้ว${got.note ? ' ' + got.note : ''}`); paint();
    } catch (e) { put(note, ''); say(/[\u0e00-\u0e7f]/.test(e.message) ? e.message : 'เปิดไฟล์นี้ไม่ได้ ลองคัดลอกข้อความมาวางแทน'); }
    file.disabled = false;
  };
  let wait;
  text.oninput = () => { say(''); draft.text = text.value; d.dirty = !!draft.text.trim(); clearTimeout(wait); wait = setTimeout(paint, 250); };
  reply.oninput = () => { draft.reply = reply.value; d.dirty = true; clearTimeout(wait); wait = setTimeout(tally, 200); };
  go.onclick = () => {
    const list = cards().slice(0, 200); if (!list.length) return;
    d.close(); deckForm(null, { title: cutTo(draft.from.replace(/\.[^.]+$/, ''), 70), cards: list, saved: () => Object.assign(draft, { text: '', from: '', reply: '', way: 'auto', holes: new Map(), shown: 30 }) });
  };
  const d = sheet('ทำการ์ดจากโน้ตหรือไฟล์', [h('p', { class: 'sub' }, 'ไฟล์เปิดอ่านในเครื่องคุณเท่านั้น เว็บเก็บแค่การ์ดที่คุณบันทึก'), text, h('div', { class: 'filerow' }, h('label', { class: 'fake', for: 'mk-file' }, 'เลือกไฟล์'), file, h('span', { class: 'when' }, 'PDF Word PowerPoint Excel หรือไฟล์ข้อความ')), note, seg, panel, left, h('div', { class: 'btns' }, go, h('button', { type: 'button', onclick: () => d.close() }, 'ปิด'))], { wide: true, id: 'maker' });
  d.addEventListener('dragover', e => e.preventDefault());
  d.addEventListener('drop', e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) take(f); });
  paint();
};
$('c-make').onclick = openMaker;
