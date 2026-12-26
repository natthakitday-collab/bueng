/* ---------- ของใช้ร่วม ---------- */
const $ = id => document.getElementById(id);
const h = (tag, props = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k.startsWith('on') || k === 'value') e[k] = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...kids.flat(3).filter(k => k !== null && k !== undefined && k !== false && k !== ''));
  return e;
};
const put = (id, text) => { const e = typeof id === 'string' ? $(id) : id; if (e.textContent !== text) e.textContent = text; };
const ICONS = {
  talk: 'M5 5h14v10h-8l-4 4v-4H5Z', photo: 'M4 6h16v13H4ZM4 16l5-5 4 4 3-3 4 4M15.500 9.500h.01', parts: 'M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2', flag: 'M6 21V4h11l-2 4 2 4H6',
  bell: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4ZM10 21h4', join: 'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7ZM3 20c0-4 2.500-6 6-6s6 2 6 6M18 8v6M15 11h6', like: 'M7 11v9H4v-9ZM7 11l4-7c1.500 0 2.500 1 2 3l-.5 3H19c1 0 1.700.9 1.500 2l-1.300 6c-.2 1-1 2-2 2H7',
};
const icon = name => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('class', 'i'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = `<path d="${ICONS[name]}"/>`; return s; };

/* ---------- วันและเวลา ---------- */
let skew = 0; // นาฬิกาเซิร์ฟเวอร์ลบนาฬิกาเครื่องนี้ ใช้เทียบเวลากับเพื่อนให้ตรงกัน
const now = () => Date.now() + skew;
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const toDate = key => { const [y, m, d] = key.split('-').map(Number); return new Date(y, m - 1, d); };
const plus = (key, n) => { const d = toDate(key); d.setDate(d.getDate() + n); return iso(d); };
let today = iso(new Date());
const daysTo = key => Math.round((toDate(key) - toDate(today)) / 864e5);
const mondayOf = key => plus(key, -((toDate(key).getDay() + 6) % 7));
const thai = (d, opt) => d.toLocaleDateString('th-TH', opt); // th-TH ให้ปี พ.ศ. เอง
const fullDay = d => thai(d, { weekday: 'long', day: 'numeric', month: 'long' });
const shortDay = key => { const d = toDate(key); return thai(d, { day: 'numeric', month: 'short', ...(key.slice(0, 4) !== today.slice(0, 4) && { year: '2-digit' }) }); };
const hhmm = ms => new Date(ms).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
const ago = ms => {
  const s = (now() - ms) / 1000, d = iso(new Date(ms));
  return s < 60 ? 'เมื่อกี้' : s < 3600 ? `${Math.floor(s / 60)} นาทีที่แล้ว` : (d === today ? 'วันนี้ ' : d === plus(today, -1) ? 'เมื่อวาน ' : shortDay(d) + ' ') + hhmm(ms);
};
const spell = sec => { const m = Math.round(sec / 60); return m < 60 ? `${m} นาที` : `${Math.floor(m / 60)} ชม.${m % 60 ? ` ${m % 60} นาที` : ''}`; };
const two = n => String(n).padStart(2, '0');
const mmss = ms => { const s = Math.ceil(ms / 1000), m = Math.floor(s / 60); return m < 100 ? `${two(m)}:${two(s % 60)}` : `${Math.floor(m / 60)}:${two(m % 60)}:${two(s % 60)}`; }; // ร้อยนาทีขึ้นไปบอกเป็นชั่วโมง
const minsLeft = ms => spell(Math.ceil(ms / 60000) * 60), soonText = ms => ms < 36e5 ? mmss(ms) + ' นาที' : minsLeft(ms);
const wholeOf = text => { const n = Math.round(parseFloat(String(text).replace(/[๐-๙]/g, d => '๐๑๒๓๔๕๖๗๘๙'.indexOf(d)).replace(/,/g, ''))); return n >= 0 ? Math.min(n, 9999999) : NaN; }; // เลขที่พิมพ์เอง รับเลขไทยด้วย
const sum = (list, f = x => x) => list.reduce((n, x) => n + (f(x) || 0), 0);
const cutTo = (s, n) => s.length > n ? s.slice(0, n).trimEnd() + '…' : s;

/* ---------- ข้อความและหน้าต่าง ---------- */
let toastTimer;
const toast = (text, act) => { // act: {label, run}
  const t = $('toast');
  t.replaceChildren(h('span', {}, text), act ? h('button', { class: 'small', onclick: () => { t.hidden = true; act.run(); } }, act.label) : '');
  (topSheet() ?? document.body).append(t); // อยู่ในหน้าต่างที่เปิดอยู่ จึงยังกดได้
  t.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, act ? 8000 : 5000);
};
const topSheet = () => [...document.querySelectorAll('dialog[open]')].at(-1);
const say = text => { const d = topSheet(); if (d) d.querySelector('.err').textContent = text; else if (text) toast(text); };
const armedAt = new Map(); // จำด้วย id เพราะหน้าถูกวาดใหม่ได้ระหว่างรอกดครั้งที่สอง
const sure = (btn, job, ask = 'กดอีกครั้งเพื่อลบ') => { // กดสองครั้งจึงทำจริง
  const was = btn.textContent, hot = () => armedAt.get(btn.id) > Date.now(), show = () => { btn.classList.toggle('sure', hot()); btn.textContent = hot() ? ask : was; };
  show();
  return () => {
    if (hot()) { armedAt.delete(btn.id); show(); return job(); }
    armedAt.set(btn.id, Date.now() + 4000); show(); setTimeout(show, 4050);
  };
};
const sheet = (title, kids, { wide, id } = {}) => {
  const head = h('h2', {}, title), err = h('p', { class: 'err', role: 'alert' }), back = document.activeElement;
  const d = h('dialog', { class: wide ? 'wide' : '', id, 'aria-label': title || undefined }, h('div', {}, h('div', { class: 'top' }, head, h('button', { class: 'x', type: 'button', 'aria-label': 'ปิด', onclick: () => d.close() }, '✕')), kids, err));
  let warned = false;
  d.addEventListener('input', e => { if (e.target.closest('form')) d.dirty = true; }); // ช่องนอกฟอร์มบันทึกทันทีที่กด ไม่ต้องเตือน
  d.oncancel = e => { if (e.target === d && d.dirty && !warned) { e.preventDefault(); warned = true; err.textContent = 'ยังไม่ได้บันทึก กด Esc อีกครั้งถ้าจะทิ้ง'; setTimeout(() => { warned = false; }, 4000); } };
  d.onclick = e => { if (e.target === d && !d.dirty) d.close(); };
  d.onclose = () => { if (d.contains($('toast'))) document.body.append($('toast')); d.remove(); d.closed?.(); if (back?.isConnected) back.focus({ preventScroll: true }); };
  d.head = head; d.err = err;
  document.body.append(d); d.showModal();
  return d;
};
const field = (label, input) => h('label', {}, label, input);

/* ---------- ข้อมูลของกลุ่มและของตัวเอง ---------- */
// โครงข้อมูลทั้งหมดอธิบายไว้ใน README.md และกติกาอยู่ใน firestore.rules
let Cloud = null, me = null, club = null, ready = false;
const people = new Map(), items = new Map(), mine = new Map(), live = new Map(), months = new Map();
const keep = { ticks: {}, marks: {}, srs: {}, decks: {}, me: {} };
let week = {}, lastWeek = {};
let ver = 0; // เพิ่มทุกครั้งที่ items เปลี่ยน
const memo = new Map();
const cached = (key, make) => { const m = memo.get(key); if (m?.ver === ver) return m.val; const val = make(); memo.set(key, { ver, val }); return val; };

const str = x => typeof x === 'string' ? x : '', arr = x => Array.isArray(x) ? x : [];
const WARN = [7, 3]; // งานที่ไม่ได้ตั้งไว้ เตือนก่อนส่ง 7 กับ 3 วัน
const warnDays = w => Array.isArray(w) ? w.filter(n => Number.isInteger(n) && n >= 0).sort((a, b) => b - a) : WARN;
const NEAT = { // ข้อมูลมาจากคนอื่น จัดรูปให้ครบก่อนใช้ หน้าเว็บจะได้ไม่พังเพราะรายการเดียว
  task: v => ({ subject: str(v.subject), detail: str(v.detail), date: str(v.date), time: str(v.time), imgs: arr(v.imgs).map(String), warn: warnDays(v.warn) }),
  question: v => ({ subject: str(v.subject), ask: str(v.ask), choices: arr(v.choices).map(String), answer: +v.answer || 0, why: str(v.why), img: str(v.img) || null }),
  deck: v => ({ title: str(v.title), subject: str(v.subject), cards: arr(v.cards).filter(c => c?.id).map(c => ({ id: String(c.id), f: String(c.f ?? ''), b: String(c.b ?? '') })) }),
  room: v => ({ ...v, qs: arr(v.qs).map(String) }),
  set: v => ({ name: str(v.name), subject: str(v.subject), qs: arr(v.qs).map(String), min: +v.min || 30, mixq: !!v.mixq, mixc: !!v.mixc }),
  notice: v => ({ text: str(v.text) }),
};
const neat = x => ({ flags: {}, likes: {}, ...x, raw: x.v, v: NEAT[x.kind]?.(x.v ?? {}) ?? x.v ?? {} }); // raw = ของเดิมเป๊ะ ๆ ใช้เขียนประวัติ
const alive = x => !!x && !x.gone && (!x.of || (items.has(x.of) && !items.get(x.of).gone));
const kinds = kind => cached(kind, () => [...items.values()].filter(x => x.kind === kind && alive(x)));
const under = (id, kind) => kinds(kind).filter(x => x.of === id).sort((a, b) => a.at - b.at);
const ownOf = kind => [...mine.values()].filter(x => x.kind === kind && !x.gone && !alive(items.get(x.id))).map(x => ({ ...x, by: me.uid, flags: {}, likes: {}, own: true })); // ของส่วนตัว ยังไม่แบ่งใคร

const isOwner = () => !!club && club.owner === me?.uid;
const can = x => x.by === me.uid || isOwner(); // แก้ ลบ กู้คืน: คนกรอกหรือเจ้าของเว็บ (เซิร์ฟเวอร์ตรวจซ้ำอีกชั้น)
const nameOf = uid => people.get(uid)?.v.name ?? 'คนที่ออกไปแล้ว';
const crew = () => [...people.values()].filter(p => p.ok).sort((a, b) => a.at - b.at);
const face = (uid, cls = '') => { const p = people.get(uid)?.v, e = h('span', { class: 'face ' + cls }); e.innerHTML = faceArt(p?.hue ?? 11, p?.form ?? 0); return e; };
const who = uid => h('span', { class: 'by' }, face(uid), h('b', {}, uid === me.uid ? nameOf(uid) + ' (คุณ)' : nameOf(uid)));
const VERB = { question: 'เพิ่มโดย', deck: 'ทำโดย', note: 'เขียนโดย', room: 'เปิดโดย', set: 'สร้างโดย', notice: 'ประกาศโดย' };
const byline = x => h('p', { class: 'line-by' }, h('span', {}, VERB[x.kind] ?? 'กรอกโดย'), who(x.by), h('span', {}, ago(x.at)), x.act !== 'add' && x.mod - x.at > 60000 && ['edit', 'part'].includes(x.act) && h('span', {}, `แก้ล่าสุดโดย ${nameOf(x.ed)} ${ago(x.mod)}`));

/* ---------- สีประจำวิชา ---------- */
const COLORS = [['ส้ม', '#f2a48a'], ['ฟ้า', '#8cc4f5'], ['เขียว', '#a8d08d'], ['ม่วง', '#c0b0f5'], ['เหลือง', '#f0c674'], ['ชมพู', '#f0a3cf'], ['เขียวน้ำทะเล', '#7fd1c7'], ['เทา', '#c9c5b9']]; // ลำดับห้ามสลับ
const subjectMap = () => cached('subjects', () => new Map([...kinds('subject')].sort((a, b) => b.at - a.at).map(s => [s.v.name, s])));
const colorIdx = name => subjectMap().get(name)?.v.color ?? (name ? [...name].reduce((n, c) => (n * 31 + c.codePointAt(0)) % 997, 7) % 7 : 7);
const colorOf = name => (COLORS[colorIdx(name)] ?? COLORS[7])[1];
const freeColor = () => { const used = new Set([...subjectMap().values()].map(s => s.v.color)), i = COLORS.findIndex((_, i) => !used.has(i)); return i < 0 ? subjectMap().size % COLORS.length : i; };
const chip = (name, cls = '') => h('span', { class: 'chip' + cls, style: `background:${colorOf(name)}` }, name || 'ไม่ระบุวิชา');
const subjectNames = () => [...new Set([...subjectMap().keys(), ...['period', 'question', 'deck'].flatMap(k => kinds(k).map(x => x.v.subject)), ...ownOf('deck').map(x => x.v.subject)])].filter(Boolean);

/* ---------- เขียนของที่ใช้ร่วมกัน ทุกครั้งมีบรรทัดประวัติคู่กันเสมอ ---------- */
const entry = (ops, col, item, kind, of, act, prev, v, why) => {
  const id = Cloud.newId();
  ops.push(['set', 'log/' + id, { by: me.uid, at: Cloud.NOW, act, col, item, kind: kind ?? null, of: of ?? null, prev: prev ?? null, v, why: why ?? null }]);
  return id;
};
const stamp = (act, log) => ({ up: Cloud.NOW, mod: Cloud.NOW, ed: me.uid, act, log });
const addItem = (ops, kind, v, { of = null, id = Cloud.newId() } = {}) => {
  const log = entry(ops, 'items', id, kind, of, 'add', null, v);
  ops.push(['set', 'items/' + id, { kind, of, by: me.uid, at: Cloud.NOW, gone: null, flags: {}, likes: {}, v, ...stamp('add', log) }]);
  return id;
};
const change = (ops, x, act, patch, why) => {
  const log = entry(ops, 'items', x.id, x.kind, x.of, act, x.log, patch.v ?? x.raw, why);
  ops.push(['update', 'items/' + x.id, { ...patch, ...stamp(act, log) }]);
};
const flat = x => Array.isArray(x) ? x.map(flat) : x && typeof x === 'object' ? Object.keys(x).sort().map(k => [k, flat(x[k])]) : x ?? null;
const sameData = (a, b) => JSON.stringify(flat(a)) === JSON.stringify(flat(b)); // ไม่สนลำดับช่อง เพราะเซิร์ฟเวอร์เรียงใหม่
const revise = (ops, x, v) => { // บันทึกฟอร์มแก้: ระหว่างที่พิมพ์มีคนแจ้งผิดก็ยังบันทึกได้ แต่ถ้าเนื้อหาถูกแก้ไปแล้วต้องดูของใหม่ก่อน
  const cur = items.get(x.id), bad = !alive(cur) ? 'รายการนี้ถูกลบไปแล้ว' : !sameData(cur.raw, x.raw) ? 'มีคนแก้รายการนี้ระหว่างที่คุณพิมพ์อยู่ ปิดหน้าต่างนี้แล้วเปิดดูของใหม่ก่อน' : '';
  if (bad) say(bad); else change(ops, cur, 'edit', { v, flags: {} });
  return !bad;
};
const useSubject = (ops, name, color) => { if (name && !subjectMap().has(name)) addItem(ops, 'subject', { name, color: color ?? freeColor() }); };

const TROUBLE = {
  'permission-denied': 'บันทึกไม่ได้ อาจมีคนแก้รายการนี้พร้อมกัน ลองเปิดดูใหม่อีกครั้ง',
  'resource-exhausted': 'วันนี้กลุ่มใช้โควตาฟรีของฐานข้อมูลครบแล้ว จะกลับมาใช้ได้ราวบ่าย 2 ถึงบ่าย 3',
  unavailable: 'ต่ออินเทอร์เน็ตไม่ได้ ลองใหม่เมื่อเน็ตกลับมา', 'not-found': 'รายการนี้ถูกลบจริงไปแล้ว',
};
const trouble = e => TROUBLE[e?.code] ?? 'บันทึกไม่สำเร็จ ลองอีกครั้ง';
const applied = (row, op, data) => {
  const out = op === 'set' ? {} : { ...row };
  for (const [k, v] of Object.entries(data)) {
    const [a, b] = k.split('.'), val = v === Cloud.NOW ? now() : v;
    if (!b) out[a] = val; else { out[a] = { ...out[a] }; if (v === Cloud.DEL) delete out[a][b]; else out[a][b] = val; }
  }
  return out;
};
const echo = ops => { // เซิร์ฟเวอร์ยืนยันแล้วแต่สายฟังมาช้ากว่าเสี้ยววินาที ใส่ผลให้หน้าเว็บก่อน งานต่อไปจะได้ไม่อ้างของเก่า
  for (const [op, path, data] of ops) {
    const p = path.split('/'), all = p[0] === 'items' && p.length === 2 ? items : p[2] === 'mine' ? mine : null, id = p.at(-1);
    if (!all || !data) continue;
    const old = all.get(id), next = applied(old && { ...old, v: old.raw }, op, data);
    if (all === items ? !data.log || old?.log === data.log : JSON.stringify([old?.raw, !!old?.gone]) === JSON.stringify([next.v, !!next.gone])) continue;
    all.set(id, neat({ ...next, id })); ver++;
  }
  refresh();
};
let waiting = 0;
const send = async ops => {
  if (!ready) { say('ยังโหลดข้อมูลไม่เสร็จ รอสักครู่แล้วลองใหม่'); return false; }
  waiting++;
  const job = Cloud.commit(ops).finally(() => { waiting--; });
  try {
    const slow = await Promise.race([job.then(() => false), new Promise(r => setTimeout(r, 9000, true))]);
    if (slow) { toast('เน็ตช้าอยู่ จะส่งให้เองเมื่อเน็ตกลับมา อย่าเพิ่งปิดหน้านี้'); job.catch(e => toast(trouble(e))); }
    echo(ops);
    return true;
  } catch (e) { console.warn(e); send.code = e?.code; say(trouble(e)); return false; }
};
addEventListener('beforeunload', e => { if (waiting) e.preventDefault(); });
const mineAt = (part = '') => `users/${me.uid}/${part}`;
const remember = (box, id, value) => send([['merge', mineAt('keep/' + box), { m: { [id]: value ?? Cloud.DEL } }]]);

/* ---------- โหลดเฉพาะของที่เปลี่ยน เพื่อไม่ให้เกินโควตาฟรี ---------- */
const kv = { // ที่พักในเครื่องนี้ ใช้ไม่ได้ก็แค่โหลดใหม่ทั้งหมด
  open() { return this.db ??= new Promise((ok, no) => { const r = indexedDB.open('bueng', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); },
  async run(mode, job) { if (Cloud.demo) return; const db = await this.open(); return new Promise((ok, no) => { const t = db.transaction('kv', mode), r = job(t.objectStore('kv')); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => no(t.error); }); },
  get(k) { return this.run('readonly', s => s.get(k)).catch(() => undefined); },
  set(k, v) { return this.run('readwrite', s => s.put(v, k)).catch(() => {}); },
};
const bases = new Map();
const follow = async (path, all, changed, lost) => {
  const key = `${path}@${me.uid}`, old = await kv.get(key), base = new Map();
  let last = 0, timer;
  if (old && now() - old.last < 25 * 864e5) { last = old.last; for (const x of old.rows) { base.set(x.id, x); all.set(x.id, neat(x)); } } // หายไปเกิน 25 วันโหลดใหม่หมด กันพลาดของที่ถูกลบจริง
  bases.set(path, base);
  if (base.size) changed();
  const store = () => { clearTimeout(timer); timer = setTimeout(() => kv.set(key, { last, rows: [...base.values()] }), 1500); };
  return new Promise(done => Cloud.watch(path, { where: [['up', '>', new Date(Math.max(0, last - 6e5))]] }, (s, { cache }) => {
    for (const x of s.changed) {
      if (!x._wait) { base.set(x.id, x); if (!cache && x.up > last) last = x.up; }
      all.set(x.id, neat(x));
    }
    for (const id of s.removed) base.has(id) ? all.set(id, neat(base.get(id))) : all.delete(id); // เขียนไม่ผ่าน = กลับเป็นของเดิม
    if (s.changed.length || s.removed.length) { store(); changed(); }
    if (!cache) done();
  }, lost));
};

/* ---------- ที่เก็บในเบราว์เซอร์นี้ แยกตามบัญชี ---------- */
const S = { min: { read: 25, rest: 5 }, mode: 'read', end: null, left: null, ans: {}, open: {}, counted: {}, held: {}, sid: null, from: null, acc: 0, subject: '', round: null, loop: 0, exam: null, result: null, queue: [] };
const storeKey = () => 'bueng-' + (me?.uid ?? '');
const load = () => { try { Object.assign(S, JSON.parse(localStorage.getItem(storeKey()))); } catch {} };
const save = () => { if (Cloud?.demo) return; try { localStorage.setItem(storeKey(), JSON.stringify(S)); } catch {} };

/* ---------- เวลาอ่านและผลโจทย์ของตัวเอง ---------- */
const loadMonth = async (m, again) => { // เก็บเดือนละเอกสาร again = อ่านใหม่ ระหว่างนั้นใช้ของเดิมไปก่อน ตัวเลขจะได้ไม่กะพริบ
  if (months.has(m) && !again) return void await months.get(m);
  const job = Cloud.read(mineAt('months/' + m)).then(d => { months.set(m, arr(d?.s)); }, e => { if (!Array.isArray(months.get(m))) months.delete(m); throw e; });
  if (!Array.isArray(months.get(m))) months.set(m, job);
  await job;
};
const sessions = () => { const all = [...months.values()].filter(Array.isArray).flat(), ids = new Set(all.map(s => s.id)); return [...all, ...S.queue.filter(q => q.k === 'session' && !ids.has(q.data.id)).map(q => q.data)]; };
const reads = () => sessions().filter(s => s.type === 'read');
const mark = id => { const s = keep.marks[id]; if (typeof s !== 'string') return null; const [right, wrong, streak, book] = s.split('.').map(Number); return { right, wrong, streak, book: !!book }; };
const myScore = () => { // จำนวนข้อในคลังที่เคยทำ และที่เคยทำถูก นับข้อละครั้ง
  let right = 0, done = 0;
  for (const id of Object.keys(keep.marks)) if (alive(items.get(id))) { const m = mark(id); if (m) { done++; if (m.right) right++; } }
  return { right, done };
};
let scoreTimer;
const tellScore = (wait = 15000) => { // รวบส่งทีเดียวหลังหยุดทำ ไม่เขียนทุกข้อ
  clearTimeout(scoreTimer);
  scoreTimer = setTimeout(async () => {
    const { right, done } = myScore(), sig = right + '/' + done;
    if (!ready || sig === (S.scored ?? '0/0')) return;
    try { await Cloud.commit([['merge', 'weeks/quiz-right', { [me.uid]: right }], ['merge', 'weeks/quiz-done', { [me.uid]: done }]]); S.scored = sig; save(); }
    catch (e) { console.warn(e); }
  }, wait);
};
let flushing = false;
const flush = async () => { // ผลที่ต้องไม่หายเข้าคิวในเครื่องก่อน แล้วค่อยส่งเมื่อต่อได้
  if (flushing || !ready) return;
  flushing = true;
  while (S.queue.length) {
    const q = S.queue[0], ops = [];
    try {
      if (q.k === 'session') {
        const s = q.data, wk = mondayOf(s.date), m = s.date.slice(0, 7);
        await Promise.all([...new Set([m, wk.slice(0, 7), plus(wk, 6).slice(0, 7)])].map(x => loadMonth(x, true))); // อ่านใหม่ทุกครั้ง เผื่ออีกเครื่องเพิ่งบันทึก
        if (!months.get(m).some(x => x.id === s.id)) months.get(m).push(s);
        ops.push(['merge', mineAt('months/' + m), { s: Cloud.add(s) }]);
        if (s.type === 'read') ops.push(['merge', 'weeks/' + wk, { [me.uid]: Math.min(604800, sum(reads().filter(x => mondayOf(x.date) === wk), x => x.sec)) }]); // เขียนยอดรวม ไม่ใช่บวกเพิ่ม ส่งซ้ำจึงไม่เพี้ยน
      } else if (q.k === 'best') {
        if (q.sec > (+(await Cloud.read('weeks/nonstop'))?.[me.uid] || 0)) ops.push(['merge', 'weeks/nonstop', { [me.uid]: q.sec }]);
      } else if (q.k === 'result') { // ผลสอบในสนาม ส่งได้ครั้งเดียว
        ops.push(['update', `items/${q.room}/results/${me.uid}`, { right: q.right, total: q.total, sec: q.sec, done: Cloud.NOW }]);
      } else if (q.k === 'board') { // ผลชุดสอบกลาง
        const op = await sendBoard(q); if (op) ops.push(op);
      } else {
        const m = {};
        for (const [id, ok] of q.list) {
          const old = mark(id) ?? { right: 0, wrong: 0, streak: 0, book: false }, streak = ok ? old.streak + 1 : 0;
          m[id] = [old.right + (ok ? 1 : 0), old.wrong + (ok ? 0 : 1), streak, +(ok ? old.book && streak < 2 : true)].join('.'); // ถูกสองครั้งติดกันจึงออกจากสมุดข้อผิด
          if (!q.plain && !mark(id) && items.has(id)) ops.push(['merge', 'tally/' + id, { n: Cloud.inc(1), miss: Cloud.inc(ok ? 0 : 1) }]); // นับแค่ครั้งแรกของแต่ละคน
        }
        ops.push(['merge', mineAt('keep/marks'), { m }]);
      }
      await Cloud.commit(ops);
      if (q.k === 'tries') tellScore();
      if (q.k === 'board') loadBoards(true).catch(() => {});
    } catch (e) {
      console.warn(e);
      if (!['permission-denied', 'not-found', 'invalid-argument'].includes(e?.code)) { setTimeout(flush, 20000); break; } // เน็ตหลุดหรือโควตาหมด เก็บไว้ลองใหม่
      if (q.k === 'tries' && !q.plain) { q.plain = true; continue; } // โจทย์ถูกลบจริงไปแล้ว เก็บเฉพาะผลของตัวเอง
      if (q.k === 'result') toast('ส่งผลสอบไม่ทันเวลาปิดสนาม');
      if (q.k === 'board') toast('คะแนนรอบนี้ไม่ได้ขึ้นอันดับ ชุดสอบอาจถูกลบไปแล้ว');
    }
    S.queue.shift(); save();
  }
  flushing = false;
  refresh();
};
const enqueue = (...list) => { S.queue.push(...list); save(); flush(); };
const triesOf = list => Array.from({ length: Math.ceil(list.length / 8) }, (_, i) => ({ k: 'tries', list: list.slice(i * 8, i * 8 + 8) })); // [[รหัสโจทย์, ถูกไหม]] แบ่งส่งทีละ 8 ข้อตามเพดานของกติกา

/* ---------- เสียงเตือน ---------- */
let ctx, osc;
const disarm = () => { try { osc?.stop(); } catch {} osc = null; };
const WEEK_MS = 7 * 864e5, freeRun = () => !!S.free && S.mode === 'read' && !S.round && busy(); // แบบไม่กำหนดเวลา: นับขึ้นจาก 0 นานสุด 7 วัน ข้างในคือการนับถอยหลังจาก 7 วัน
const remaining = () => S.end ? Math.max(0, S.end - Date.now()) : S.left ?? (S.min[S.mode] ?? S.min.read) * 60000;
const arm = () => { // ตั้งเสียงล่วงหน้าบนนาฬิกาเสียง จึงดังตรงเวลาแม้แท็บถูกซ่อน
  disarm();
  if (freeRun()) return; // ไม่มีเวลาจบ ไม่ต้องตั้งเสียง
  try {
    ctx ??= new AudioContext();
    ctx.resume();
    const t = ctx.currentTime + remaining() / 1000, gain = ctx.createGain();
    gain.gain.value = 0;
    for (const i of [0, .5, 1]) { gain.gain.setValueAtTime(.2, t + i); gain.gain.setValueAtTime(0, t + i + .25); }
    osc = ctx.createOscillator();
    osc.frequency.value = 880;
    osc.connect(gain).connect(ctx.destination);
    osc.start(t); osc.stop(t + 1.5);
  } catch {}
};

/* ---------- ตัวจับเวลา ---------- */
// นับจากเวลาสิ้นสุดจริง เพราะเบราว์เซอร์หน่วง setInterval ตอนแท็บถูกซ่อน
const NAME = { read: 'อ่าน', rest: 'พัก', wait: 'รอเริ่มรอบ', exam: 'สอบ' };
let done = false; // หมดเวลาแล้ว รอผู้ใช้กดเริ่มช่วงถัดไป
const busy = () => !!S.end || S.left !== null;
const span = () => freeRun() ? WEEK_MS : (S.round && S.mode !== 'wait' ? S.round[S.mode] : S.min[S.mode] ?? 1) * 60000;
const ran = () => freeRun() ? WEEK_MS - remaining() : 0; // อ่านแบบไม่กำหนดมาแล้วกี่มิลลิวินาที
const progress = () => freeRun() ? Math.min(1, ran() / 36e5) : busy() && S.mode !== 'exam' && S.mode !== 'wait' ? Math.min(1, Math.max(0, 1 - remaining() / span())) : 0;
const readToday = () => reads().filter(s => s.date === today);

// บอกเพื่อนว่ากำลังอ่านถึงเมื่อไร เขียนแค่ตอนเริ่มกับตอนหยุด ที่เหลือเครื่องเพื่อนนับเอง
let tellAgain = 0; // เซิร์ฟเวอร์รับเวลาล่วงหน้าไม่เกินหนึ่งวัน อ่านนานกว่านั้นค่อยบอกใหม่
const tellLive = () => {
  if (!ready) return;
  const on = S.round ? { mode: 'round', round: S.round.id, from: S.round.start, until: S.round.start + roundSpan(S.round) } : S.end && S.mode === 'read' ? freeRun() ? { mode: 'read', round: 'open', from: S.from, until: S.end } : { mode: 'read', round: null, from: S.end - span(), until: S.end } : S.end && S.mode === 'rest' ? { mode: 'rest', round: null, from: S.end - span(), until: S.end } : null, far = Date.now() + 864e5 - 6e4;
  tellAgain = on && on.until > far ? Date.now() + 432e5 : 0;
  Cloud.commit([['set', 'live/' + me.uid, { mode: on?.mode ?? 'read', round: on?.round ?? null, from: on ? Math.round(on.from + skew) : 0, until: on ? Math.round(Math.min(on.until, far) + skew) : 0, up: Cloud.NOW }]]).catch(() => {});
};

// ตารางของรอบอ่านพร้อมกัน: อ่าน พัก อ่าน พัก ... อ่าน (ไม่พักหลังรอบสุดท้าย)
const roundSpan = r => ((r.read + r.rest) * r.loops - r.rest) * 60000;
const phaseAt = (r, t) => {
  const R = r.read * 60000, one = R + r.rest * 60000, d = t - r.start;
  if (d < 0) return { mode: 'wait', loop: 1, from: t, end: r.start };
  if (d >= roundSpan(r)) return { mode: 'over' };
  const i = Math.floor(d / one), x = d - i * one, from = r.start + i * one;
  return x < R ? { mode: 'read', loop: i + 1, from, end: from + R } : { mode: 'rest', loop: i + 1, from: from + R, end: from + one };
};
const enterPhase = (p, from) => { S.mode = p.mode; S.end = p.end; S.left = null; S.loop = p.loop; S.acc = 0; S.sid = p.mode === 'read' ? 's' + p.from + Math.random().toString(36).slice(2, 6) : null; S.from = p.mode === 'read' ? from : null; };
const stepRound = () => { // เครื่องหลับไปหลายช่วงก็ไล่เก็บทีละช่วง
  for (let n = 0; n < 40 && S.round && S.end && Date.now() >= S.end; n++) {
    const at = S.end, p = phaseAt(S.round, at);
    if (S.mode === 'read') closeRound(at, true);
    if (p.mode === 'over') { S.round = null; S.end = S.left = null; S.mode = 'read'; done = true; tellLive(); toast('ครบทุกรอบแล้ว เก่งมากทั้งกลุ่ม'); return; }
    enterPhase(p, p.from);
  }
  arm();
};
const joinRound = x => {
  if (S.mode === 'exam') return say('กำลังสอบอยู่ ส่งข้อสอบก่อน');
  if (busy()) closeRound(Date.now(), false);
  S.free = false;
  S.round = { id: x.id, read: x.v.read, rest: x.v.rest, loops: x.v.loops, start: x.v.start - skew };
  const p = phaseAt(S.round, Date.now());
  if (p.mode === 'over') { S.round = null; return say('รอบนี้จบไปแล้ว'); }
  enterPhase(p, Date.now()); done = false;
  arm(); save(); tellLive(); draw(); refresh();
};
const leaveRound = () => { closeRound(Date.now(), false); S.round = null; S.end = S.left = null; S.mode = 'read'; done = false; disarm(); save(); tellLive(); draw(); refresh(); };

// อ่านรวดเดียวโดยไม่กดหยุดได้นานที่สุดเท่าไร เก็บไว้ที่ weeks/nonstop
let nonstop = null;
const keepBest = at => {
  const sec = S.mode === 'read' && S.from ? Math.min(604800, Math.round((at - S.from) / 1000)) : 0;
  if (sec >= 60 && sec > (nonstop?.[me.uid] ?? 0)) enqueue({ k: 'best', sec });
};
const closeRound = (at, finished) => { // จบรอบอ่าน: เก็บเวลาที่อ่านจริง
  keepBest(at);
  if (S.mode === 'read' && S.sid) {
    const ms = S.acc + (S.from ? Math.max(0, at - S.from) : 0), sec = Math.round(ms / 1000);
    if (sec >= 60) enqueue({ k: 'session', data: { id: S.sid, type: 'read', date: iso(new Date(at)), at: Math.round(at), sec, done: freeRun() ? ms >= 15e5 : finished && ms >= span() / 2, subject: S.subject } });
  }
  S.sid = S.from = null; S.acc = 0;
};
const start = () => {
  if (S.left === null) S.free = false;
  S.end = Date.now() + remaining(); S.left = null; done = false;
  if (S.mode === 'read') { S.sid ??= 's' + Date.now(); S.from = Date.now(); }
  if (S.mode !== 'exam') tellLive();
  arm(); save(); draw(); refresh();
};
const startOpen = () => { S.mode = 'read'; S.free = true; S.sid = null; S.acc = 0; S.left = WEEK_MS; start(); };
const pause = () => {
  S.left = remaining();
  if (freeRun() && Date.now() - S.from >= 6e4) closeRound(Date.now(), false); // แบบไม่กำหนด หยุดเมื่อไรก็เก็บเวลาทันที ไม่ต้องรอรีเซ็ต
  else { keepBest(Date.now()); S.acc += S.from ? Date.now() - S.from : 0; S.from = null; }
  S.end = null; disarm(); save(); tellLive(); draw(); refresh();
};
const reset = () => {
  if (S.round) return leaveRound();
  const telling = S.end || done; // พักเลยเวลาไปแล้วเพื่อนยังเห็นว่าพักอยู่ กดปิดจึงต้องบอกด้วย
  closeRound(Date.now(), false); S.end = S.left = null; S.free = false; done = false; disarm(); save(); if (telling) tellLive(); draw(); refresh();
};
const toggle = () => S.mode === 'exam' ? goTo('#quiz') : S.round ? goTo('#read') : S.end ? pause() : start();
const tick = () => {
  if (S.end && Date.now() >= S.end) {
    const mineEnd = S.end;
    load(); // อีกแท็บอาจจัดการรอบนี้ไปแล้ว
    if (S.end === mineEnd) {
      if (S.mode === 'exam') return ready || S.exam?.ids.every(id => items.has(id)) ? endExam(mineEnd) : draw(); // รอโจทย์โหลดก่อนจึงตรวจได้
      if (S.round) stepRound();
      else {
        closeRound(mineEnd, true);
        S.end = S.left = null;
        S.mode = S.mode === 'read' ? 'rest' : 'read';
        done = true;
      }
      save(); refresh();
    }
  }
  if (tellAgain && Date.now() > tellAgain) tellLive();
  draw();
};

/* ---------- เปลี่ยนหน้า: คลื่นน้ำแผ่จากจุดที่กด ---------- */
const PAGES = ['pond', 'work', 'quiz', 'cards', 'read', 'log', 'club'], scrolls = {};
let page = null, tap = null;
addEventListener('pointerdown', e => { tap = { x: e.clientX, y: e.clientY, t: Date.now() }; }, true);
let turning = null, hurry = null; // ระหว่างภาพเปลี่ยน เบราว์เซอร์ส่งการกดไปไม่ถึงปุ่ม จึงตัดภาพให้จบแล้วกดให้เอง
const swap = job => {
  if (!document.startViewTransition || calm.matches || document.hidden || !tap || Date.now() - tap.t > 900) return job();
  const { x, y } = tap, r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)), v = document.startViewTransition(job);
  turning = v; v.finished.finally(() => { if (turning === v) turning = null; });
  v.ready.then(() => document.documentElement.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
    { duration: 1250, easing: 'cubic-bezier(.4,.1,.3,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
};
addEventListener('pointerdown', e => { hurry = turning && { x: e.clientX, y: e.clientY }; turning?.skipTransition(); }, true);
addEventListener('click', e => {
  const at = hurry; hurry = null;
  if (at && e.isTrusted && e.target === document.documentElement) document.elementFromPoint(at.x, at.y)?.closest('a, button, label, input, summary, [role=button]')?.click();
}, true);
const goTo = hash => { if (location.hash === hash) route(); else location.hash = hash; };
const route = () => {
  if (!me || $('app').hidden) return;
  const next = PAGES.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'pond';
  if (next === page) return;
  const first = !page, job = () => {
    if (page) scrolls[page] = scrollY; // จำตำแหน่งไว้ กลับมาจะได้อยู่ที่เดิม
    page = next;
    document.body.dataset.page = next;
    for (const a of document.querySelectorAll('nav a, #me')) if (a.hash === '#' + next) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    for (const p of PAGES) $('page-' + p).hidden = p !== next;
    dress(next); moveBob(); if (first) restRig();
    renderAll();
    if (!first) scrollTo(0, scrolls[next] ?? 0);
    arrive($('page-' + next));
  };
  first ? job() : swap(job);
};
let renderAll = () => {}, drawing = false; // boot.js ใส่ตัวจริง
const refresh = () => { if (drawing) return; drawing = true; (document.hidden ? setTimeout : requestAnimationFrame)(() => { drawing = false; renderAll(); }); };
const steady = job => { const id = document.activeElement?.id; job(); if (id && document.activeElement?.id !== id) document.getElementById(id)?.focus({ preventScroll: true }); };
const segs = (box, list, now, pick) => {
  const from = box.dataset.now !== String(now) && box.querySelector('[aria-pressed=true]')?.getBoundingClientRect();
  box.replaceChildren(...list.map(([v, text, n]) => h('button', { type: 'button', 'aria-pressed': String(v === now), onclick: async () => { await pick(v); if (v !== now) arrive(box, true); }, id: `${box.id}-${v}` }, text, n ? h('b', {}, String(n)) : '')));
  box.dataset.now = now;
  if (from?.width) glide(box.querySelector('[aria-pressed=true]'), from); // แถบที่เลือกเลื่อนจากปุ่มเก่ามาปุ่มใหม่
};
const same = (box, els) => els.length === box.childNodes.length && els.every((e, i) => e === box.childNodes[i]);
