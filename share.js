/* ---------- สิ่งที่ทุกรายการมีเหมือนกัน: ชื่อคนกรอก แก้ ลบ กู้คืน แจ้งผิด ประวัติ รูป ---------- */
const KIND = { task: 'งาน', exam: 'วันสอบ', period: 'คาบเรียน', subject: 'วิชา', question: 'โจทย์', deck: 'ชุดการ์ด', note: 'โน้ต', say: 'ความเห็น', part: 'งานย่อย', explain: 'วิธีคิด', room: 'สนามสอบ', set: 'ชุดสอบ', round: 'รอบอ่าน', notice: 'ประกาศ' };
const DAYS = ['', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสฯ', 'ศุกร์', 'เสาร์', 'อาทิตย์'];
const LETTERS = ['1', '2', '3', '4', '5']; // เลขหน้าตัวเลือก ใช้ตัวเลขตามหนังสือ เพราะคำอธิบายเฉลยอ้างเป็นเลข

/* ---------- ข้อความที่มีสูตร: $…$ ---------- */
const MATH = /(\$[^\s$](?:[^$\n]*[^\s$])?\$(?!\d))/;
const isMath = p => p.length > 2 && p[0] === '$' && p.at(-1) === '$' && !/[ก-๙]/.test(p.replace(/\\text\{[^}]*\}/g, '')); // มีภาษาไทยอยู่ข้างในคือเครื่องหมายเงิน ไม่ใช่สูตร
const SIGNS = { times: '×', theta: 'θ', alpha: 'α', pi: 'π', approx: '≈', varepsilon: 'ε', Delta: 'Δ', ell: 'ℓ', cdot: '·', sqrt: '√', infty: '∞', circ: '°', left: '', right: '', text: '', vec: '' };
const plainTex = s => s.replace(/\\d?frac(\{(?:[^{}]|\{[^{}]*\})*\}|.)(\{(?:[^{}]|\{[^{}]*\})*\}|.)/g, '($1)/($2)').replace(/\\([a-z]+)/gi, (_, n) => SIGNS[n] ?? ' ').replace(/\\./g, ' ').replace(/[{}]/g, '');
const plain = s => s.split(MATH).map(p => isMath(p) ? plainTex(p.slice(1, -1)) : p).join('');
let texRun = null, texWait = [];
const drawTex = (e, x) => { try { katex.render(x, e, { throwOnError: true, strict: false }); } catch { e.textContent = plainTex(x); } };
const needTex = () => texRun ??= new Promise(done => { // โหลดตัวเขียนสูตรเมื่อเจอสูตรแรก ระหว่างนั้นหรือโหลดไม่ได้ก็อ่านเป็นข้อความ
  const v = /\?.*/.exec($('css').href)?.[0] ?? '';
  document.head.append(h('link', { rel: 'stylesheet', href: 'katex/katex.min.css' + v }), h('script', { src: 'katex/katex.min.js' + v, onload: done, onerror: () => { texRun = null; } }));
}).then(() => { for (const [e, x] of texWait) drawTex(e, x); texWait = []; });
const rich = s => s.split(MATH).filter(Boolean).map(p => {
  if (!isMath(p)) return p;
  const x = p.slice(1, -1), e = h('span', { class: 'tex' });
  if (window.katex) drawTex(e, x); else { e.textContent = plainTex(x); texWait.push([e, x]); needTex(); }
  return e;
});
const richWhy = s => { // คำอธิบายเฉลย บรรทัดที่เป็นหัวข้อจัดให้เด่น นอกนั้นแสดงตามที่พิมพ์
  const out = [];
  let text = [];
  const flush = () => { if (text.length) out.push(h('p', { class: 'text' }, rich(text.join('\n')))); text = []; };
  for (const line of s.split('\n')) {
    const head = /^(สรุปให้เข้าใจง่าย|วิธีทำ)$/.test(line.trim()), note = /^(จำไว้|หมายเหตุ) (.+)$/.exec(line);
    if (!head && !note) { text.push(line); continue; }
    flush();
    out.push(head ? h('h3', {}, line.trim()) : h('p', { class: note[1] === 'จำไว้' ? 'tip' : 'warn' }, h('b', {}, note[1] + ' '), rich(note[2])));
  }
  flush();
  return out;
};
const quote = s => { const t = cutTo(str(s).replace(/\s+/g, ' ').trim(), 48); return t && `“${t}”`; };
const dayText = key => thai(toDate(key), { weekday: 'short', day: 'numeric', month: 'short' });
const clockText = t => t ? t + ' น.' : 'ไม่ระบุ';
const stampText = ms => `${dayText(iso(new Date(ms)))} ${hhmm(ms)} น.`;
const TITLE = {
  task: v => `${v.subject} ${quote(v.detail)}`, exam: v => v.name, period: v => `${v.subject} วัน${DAYS[v.day]} ${v.from}`, subject: v => v.name, question: v => `${v.subject} ${quote(plain(str(v.ask)))}`,
  deck: v => v.title, note: v => v.title || quote(v.body), say: v => quote(v.text), part: v => quote(v.text), explain: v => quote(v.text), room: v => v.name, set: v => v.name, round: v => `อ่าน ${v.read} พัก ${v.rest} นาที ${v.loops} รอบ`, notice: v => quote(v.text),
};
const titleOf = (kind, v) => (TITLE[kind]?.(v ?? {}) ?? '').trim();

/* ---------- แปลบรรทัดประวัติเป็นภาษาคน ---------- */
const warnText = w => { const far = w.filter(n => n), last = w.includes(0) ? 'วันส่ง' : ''; return !w.length ? 'ไม่เตือน' : [far.length && `${far.length > 1 ? far.slice(0, -1).join(', ') + ' และ ' : ''}${far.at(-1)} วันก่อนส่ง`, last].filter(Boolean).join(' กับ'); };
const FIELDS = {
  task: [['subject', 'วิชา'], ['detail', 'รายละเอียด'], ['date', 'วันส่ง', dayText], ['time', 'เวลาส่ง', clockText], ['imgs', 'รูป', x => arr(x).length + ' รูป'], ['warn', 'เตือนก่อนส่ง', x => warnText(warnDays(x))]],
  exam: [['name', 'ชื่อ'], ['date', 'วันสอบ', dayText], ['time', 'เวลา', clockText]],
  period: [['subject', 'วิชา'], ['day', 'วัน', d => DAYS[d]], ['from', 'เริ่ม'], ['to', 'จบ'], ['room', 'ห้อง'], ['teacher', 'ครู']],
  subject: [['name', 'ชื่อ'], ['color', 'สี', i => COLORS[i]?.[0]]],
  question: [['subject', 'วิชา'], ['ask', 'โจทย์', x => plain(str(x))], ['choices', 'ตัวเลือก', c => arr(c).map((x, i) => `${LETTERS[i]}. ${plain(str(x))}`).join('  ')], ['answer', 'เฉลย', i => 'ข้อ ' + LETTERS[i]], ['why', 'คำอธิบาย', x => plain(str(x)) || 'ว่าง'], ['img', 'รูป', x => x ? 'มีรูป' : 'ไม่มีรูป']],
  deck: [['title', 'ชื่อชุด'], ['subject', 'วิชา'], ['cards', 'การ์ด', c => arr(c).length + ' ใบ']],
  note: [['title', 'หัวข้อ'], ['subject', 'วิชา'], ['body', 'เนื้อหา']],
  say: [['text', 'ข้อความ']], explain: [['text', 'ข้อความ']], notice: [['text', 'ข้อความ']],
  part: [['text', 'งาน'], ['who', 'คนทำ', u => u ? nameOf(u) : 'ยังไม่มี'], ['done', 'สถานะ', d => d ? 'เสร็จแล้ว' : 'ยังไม่เสร็จ']],
  room: [['close', 'เวลาปิด', stampText]],
  set: [['name', 'ชื่อ'], ['min', 'เวลา', n => n + ' นาที'], ['mixq', 'ลำดับโจทย์', x => x ? 'สุ่ม' : 'เรียงตามไฟล์'], ['mixc', 'ตัวเลือก', x => x ? 'สุ่ม' : 'เรียงตามไฟล์']],
  members: [['name', 'ชื่อ'], ['hue', 'สี', i => HUES[i]?.[0]], ['form', 'ต้นไม้', i => FORMS[i]?.[0]]],
  club: [['goal', 'เป้าอ่านรวม', x => `${x} ชม. ต่อสัปดาห์`]],
};
const diffs = (kind, a, b) => (FIELDS[kind] ?? []).flatMap(([k, label, show = x => str(x) || 'ว่าง']) => {
  if (sameData(a?.[k], b?.[k])) return [];
  if (k === 'cards') {
    const x = new Map(arr(a?.cards).map(c => [c.id, c])), y = new Map(arr(b?.cards).map(c => [c.id, c])), plusN = [...y.keys()].filter(i => !x.has(i)).length, minus = [...x.keys()].filter(i => !y.has(i)).length, edit = [...y].filter(([i, c]) => x.has(i) && (x.get(i).f !== c.f || x.get(i).b !== c.b)).length;
    return [{ label, to: [plusN && `เพิ่ม ${plusN} ใบ`, minus && `ลบ ${minus} ใบ`, edit && `แก้ ${edit} ใบ`].filter(Boolean).join(' ') || 'สลับลำดับ' }];
  }
  const from = show(a?.[k]), to = show(b?.[k]);
  return [from === to ? { label, to: 'เปลี่ยนใหม่' } : { label, from, to }];
});
const ADDED = { say: 'แสดงความเห็น', explain: 'เขียนวิธีคิด', room: 'เปิดสนามสอบ', set: 'สร้างชุดสอบ', round: 'เปิดรอบอ่านพร้อมกัน', deck: 'ทำชุดการ์ด', note: 'แบ่งโน้ต', notice: 'ส่งประกาศ' };
const verbOf = (act, kind, v, was) => act === 'add' ? ADDED[kind] ?? 'เพิ่ม' + KIND[kind] : act === 'edit' ? kind === 'room' ? 'เลื่อนเวลาปิดสนามสอบ' : 'แก้' + KIND[kind]
  : act === 'trash' ? kind === 'round' ? 'ปิดรอบอ่าน' : kind === 'note' ? 'เลิกแบ่ง' + KIND[kind] : 'ลบ' + KIND[kind] : act === 'back' ? 'กู้คืน' + KIND[kind]
  : act === 'flag' ? `แจ้งว่า${KIND[kind]}นี้ผิด` : act === 'unflag' ? 'ถอนคำแจ้งใน' + KIND[kind] : act === 'fine' ? `ยืนยันว่า${KIND[kind]}นี้ถูกแล้ว`
  : act === 'part' ? !was ? 'อัปเดตงานย่อย' : was.who !== v.who ? v.who ? 'รับทำงานย่อย' : 'คืนงานย่อย' : v.done ? 'ทำงานย่อยเสร็จ' : 'เปลี่ยนงานย่อยเป็นยังไม่เสร็จ'
  : act === 'open' ? 'เปิดบึงอ่านหนังสือ' : act === 'goal' ? 'ตั้งเป้าอ่านรวม' : act === 'me' ? 'เปลี่ยนชื่อหรือต้นไม้ของตัวเอง' : act;
const logs = new Map(); // บรรทัดประวัติที่โหลดแล้ว
const renamed = e => e.act === 'join' && e.why === 'name'; // เจ้าของเปลี่ยนชื่อให้เพื่อน กติกาในฐานข้อมูลให้ใช้คำว่า join จึงแยกด้วย why
const fillPrev = async list => { // หาว่าก่อนแก้เป็นอะไร จากบรรทัดก่อนหน้าของรายการเดียวกัน
  const need = [...new Set(list.filter(e => e.prev && (['edit', 'part', 'me', 'goal'].includes(e.act) || renamed(e)) && !logs.has(e.prev)).map(e => e.prev))];
  await Promise.all(need.map(id => Cloud.read('log/' + id).then(x => x && logs.set(id, x)).catch(() => {})));
};
const longText = s => s.length > 160 ? h('details', { class: 'long' }, h('summary', {}, cutTo(s, 120)), h('span', {}, s)) : h('span', {}, s);
const deedOf = (e, was) => renamed(e) ? `เปลี่ยนชื่อให้ ${nameOf(e.item)}` : e.act === 'join' ? (e.by === e.item ? 'เข้ามาเป็นคนแรก' : `รับ ${nameOf(e.item)} เข้ากลุ่ม`) : e.act === 'out' ? `เอา ${nameOf(e.item)} ออกจากกลุ่ม` : verbOf(e.act, e.kind, e.v ?? {}, was);
const logRow = (e, n = 1, under) => { // under = อยู่ใต้หัวข้อวันแล้ว บอกแค่เวลา
  const was = logs.get(e.prev)?.v, kind = e.kind ?? e.col, parent = e.of && items.get(e.of), x = items.get(e.item);
  const what = deedOf(e, was);
  const list = was && (['edit', 'me', 'goal'].includes(e.act) || renamed(e)) ? diffs(kind, was, e.v) : e.act === 'goal' ? diffs(kind, {}, e.v).map(d => ({ label: d.label, to: d.to })) : [];
  return h('li', { class: 'log act-' + e.act }, face(e.by), h('div', {},
    h('p', {}, h('b', {}, nameOf(e.by)), ` ${what} `, e.kind && h('span', { class: 'thing' }, n > 1 ? `${n} รายการ` : titleOf(e.kind, e.v)), parent && h('span', { class: 'when' }, ` ใน${KIND[parent.kind]} ${titleOf(parent.kind, parent.v)}`)),
    e.act === 'flag' && e.why && h('p', { class: 'why-line' }, e.why),
    list.length > 0 && h('dl', { class: 'diff' }, list.map(d => h('div', {}, h('dt', {}, d.label), h('dd', {}, d.from !== undefined && [h('del', {}, longText(d.from)), h('span', { class: 'arrow', 'aria-label': 'เปลี่ยนเป็น' }, '→')], h('ins', {}, longText(d.to)))))),
    h('p', { class: 'when' }, under ? `${hhmm(e.at)} น.` : stampOf(e.at), alive(x) && n === 1 && OPEN[e.kind] && h('button', { class: 'link', onclick: () => openThing(x) }, 'เปิดดู'))));
};
const stampOf = ms => { const d = iso(new Date(ms)); return (d === today ? 'วันนี้' : d === plus(today, -1) ? 'เมื่อวาน' : dayText(d)) + ` ${hhmm(ms)} น.`; };
const OPEN = { task: x => openTask(x.id), say: x => openTask(x.of), part: x => openTask(x.of), exam: x => openExam(x), period: x => openPeriod(x), question: x => openQuestion(x.id), explain: x => openQuestion(x.of), deck: x => openDeck(x), room: () => openTests(), set: () => openTests(), notice: x => openNotice(x) };
const openTests = () => { topSheet()?.close(); setQuiz('test'); goTo('#quiz'); };
const openThing = x => OPEN[x.kind]?.(x);
const openHistory = async x => {
  const box = h('ul', { class: 'logs' }, h('li', { class: 'empty' }, 'กำลังโหลด')), d = sheet('ประวัติของ' + KIND[x.kind], [h('p', { class: 'sub' }, titleOf(x.kind, x.v)), box]);
  try {
    const { rows } = await Cloud.list('log', { where: [['item', '==', x.id]] });
    for (const e of rows) logs.set(e.id, e);
    box.replaceChildren(...rows.sort((a, b) => b.at - a.at).map(e => logRow(e)));
  } catch (e) { box.replaceChildren(); d.err.textContent = 'โหลดประวัติไม่สำเร็จ ลองอีกครั้ง'; }
};

/* ---------- ลบ กู้คืน แจ้งผิด ---------- */
const trash = async (x, more) => {
  const ops = []; change(ops, x, 'trash', { gone: Cloud.NOW }); more?.(ops);
  if (!await send(ops)) return false;
  toast(`ลบ${KIND[x.kind]}แล้ว อยู่ในถังขยะ 30 วัน`, { label: 'กู้คืน', run: () => restore(x.id) });
  return true;
};
const restore = async id => {
  const x = items.get(id); if (!x?.gone) return;
  const ops = []; change(ops, x, 'back', { gone: null });
  if (mine.has(id) && !mine.get(id).gone) ops.push(['merge', mineAt('mine/' + id), { up: Cloud.NOW, gone: Cloud.NOW, moved: true }]); // เลิกแบ่งไปแล้วเปลี่ยนใจ
  if (await send(ops)) toast(`กู้คืน${KIND[x.kind]}แล้ว`);
};
const askFlag = x => {
  const why = h('textarea', { rows: 3, required: true, maxlength: 300, id: 'flag-why', placeholder: x.kind === 'question' ? 'เช่น คิดได้ข้อ 3 เพราะ...' : 'เช่น ครูเลื่อนเป็นวันจันทร์' });
  const d = sheet(x.kind === 'question' ? 'แจ้งว่าเฉลยผิด' : 'แจ้งว่าข้อมูลผิด', h('form', { onsubmit: async e => {
    e.preventDefault(); const text = why.value.trim(); if (!text) return;
    const ops = []; change(ops, items.get(x.id), 'flag', { ['flags.' + me.uid]: text }, text);
    if (await send(ops)) { d.close(); toast(`แจ้ง ${nameOf(x.by)} แล้ว`); }
  } }, field('ผิดตรงไหน', why), h('p', { class: 'sub' }, `${nameOf(x.by)} กับเจ้าของเว็บจะเห็นและเข้ามาแก้ได้`), h('button', { class: 'main' }, 'แจ้ง')));
  why.focus();
};
const flagsOf = x => Object.entries(x.flags ?? {});
const flagBox = x => { // ป้ายเตือน อยู่จนกว่าคนกรอกหรือเจ้าของเว็บจะแก้หรือยืนยัน
  const list = flagsOf(x);
  return list.length > 0 && h('div', { class: 'flagged' }, list.map(([uid, why]) => h('p', {}, icon('flag'), h('span', {}, h('b', {}, nameOf(uid)), ' แจ้งว่า: ', str(why)))),
    can(x) && h('button', { type: 'button', class: 'small', id: 'fine-' + x.id, onclick: async () => { const ops = []; change(ops, items.get(x.id), 'fine', { flags: {} }); await send(ops); } }, 'ตรวจแล้ว ข้อมูลถูกอยู่'));
};
const actsOf = (x, { edit, closed, spot = 'd', log = true } = {}) => { // ปุ่มที่คนนี้มีสิทธิ์กดเท่านั้น
  const id = act => `${spot}-${act}-${x.id}`, del = h('button', { type: 'button', class: 'small', id: id('del') }, 'ลบ');
  del.onclick = sure(del, async () => { if (await trash(items.get(x.id))) closed?.(); });
  return [can(x) && edit && h('button', { type: 'button', class: 'small', id: id('edit'), onclick: edit }, 'แก้'), can(x) && del,
    log && x.by !== me.uid && !['say', 'explain', 'part', 'room', 'set', 'round', 'notice'].includes(x.kind) && (x.flags[me.uid] === undefined
      ? h('button', { type: 'button', class: 'small', id: id('flag'), onclick: () => askFlag(x) }, x.kind === 'question' ? 'แจ้งเฉลยผิด' : 'แจ้งว่าข้อมูลผิด')
      : h('button', { type: 'button', class: 'small', id: id('unflag'), onclick: async () => { const ops = []; change(ops, items.get(x.id), 'unflag', { ['flags.' + me.uid]: Cloud.DEL }); await send(ops); } }, 'ถอนคำแจ้ง')),
    log && isOwner() && h('button', { type: 'button', class: 'small', id: id('log'), onclick: () => openHistory(x) }, 'ประวัติ')].filter(Boolean);
};

/* ---------- รูป: ย่อในเครื่องก่อนส่ง และโหลดเมื่อเปิดดูเท่านั้น ---------- */
const pics = new Map();
const picURL = id => {
  if (!pics.has(id)) pics.set(id, (async () => {
    let data = await kv.get('img:' + id);
    if (!data) { data = (await Cloud.read('images/' + id))?.data; if (!data) throw new Error('no image'); kv.set('img:' + id, data); }
    return URL.createObjectURL(new Blob([data], { type: 'image/jpeg' }));
  })().catch(e => { pics.delete(id); throw e; }));
  return pics.get(id);
};
const showPic = url => { const d = h('dialog', { class: 'full', 'aria-label': 'รูปขนาดเต็ม', onclick: () => d.close(), onclose: () => d.remove() }, h('p', { class: 'err' }), h('img', { src: url, alt: 'รูปขนาดเต็ม' }), h('button', { class: 'x', 'aria-label': 'ปิด' }, '✕')); document.body.append(d); d.showModal(); };
const thumb = (id, label = 'ดูรูปใหญ่') => {
  const img = h('img', { alt: '' }), b = h('button', { type: 'button', class: 'pic', 'aria-label': label }, img);
  picURL(id).then(u => { img.src = u; b.onclick = () => showPic(u); }, () => { b.disabled = true; b.textContent = 'โหลดรูปไม่ได้'; });
  return b;
};
const squeeze = async (src, big = 1600) => { // ลดขนาดจนไม่เกิน 200 KB
  const pic = src instanceof HTMLCanvasElement ? src : await createImageBitmap(src, { imageOrientation: 'from-image' });
  for (const [side, q] of [[big, .72], [big, .55], [1280, .6], [1280, .45], [1000, .5], [800, .45], [600, .4]]) {
    const k = Math.min(1, side / Math.max(pic.width, pic.height)), c = h('canvas', { width: Math.max(1, Math.round(pic.width * k)), height: Math.max(1, Math.round(pic.height * k)) }), g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(pic, 0, 0, c.width, c.height);
    const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', q));
    if (blob && blob.size <= 200000) return { id: Cloud.newId(), data: new Uint8Array(await blob.arrayBuffer()), w: c.width, h: c.height, url: URL.createObjectURL(blob) };
  }
  throw new Error('too big');
};
const addPic = (ops, p, of) => { ops.push(['set', 'images/' + p.id, { by: me.uid, at: Cloud.NOW, of, w: p.w, h: p.h, data: p.data }]); pics.set(p.id, Promise.resolve(p.url)); };

/* ---------- ช่องแนบรูปในฟอร์ม ---------- */
const picBox = (ids, max) => {
  const list = ids.map(id => ({ id })), box = h('div', { class: 'pics' }), note = h('p', { class: 'when', role: 'status' });
  const input = h('input', { type: 'file', accept: 'image/*', multiple: max > 1, id: 'pic-file', 'aria-label': 'แนบรูป' });
  const add = h('label', { class: 'addpic' }, input, icon('photo'), h('span', {}, 'แนบรูป'));
  const paint = () => box.replaceChildren(...list.map((p, i) => h('div', { class: 'picwrap' }, p.url ? h('img', { src: p.url, alt: 'รูปที่ ' + (i + 1) }) : thumb(p.id),
    h('button', { type: 'button', class: 'x', 'aria-label': 'เอารูปที่ ' + (i + 1) + ' ออก', onclick: () => { list.splice(i, 1); paint(); } }, '✕'))), ...(list.length < max ? [add] : []));
  const take = async files => {
    for (const f of [...files].filter(f => f.type.startsWith('image/'))) {
      if (list.length >= max) { put(note, `แนบได้ไม่เกิน ${max} รูป`); break; }
      put(note, 'กำลังย่อรูป');
      try { list.push(await squeeze(f)); put(note, ''); } catch { put(note, 'เปิดรูปนี้ไม่ได้ ลองรูปที่เป็น JPG หรือ PNG'); }
      paint();
    }
  };
  input.onchange = () => { take(input.files); input.value = ''; };
  paint();
  return { el: h('div', { class: 'line' }, h('span', {}, `รูปกระดานหรือใบงาน (ไม่เกิน ${max} รูป)`), box, note), list, take };
};
