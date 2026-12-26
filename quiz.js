/* ---------- คลังโจทย์ของกลุ่ม ---------- */
let quizTab = 'practice', quizSubject = '', quizCount = 20, onlyNew = false, kept = new Set(), often = null;
const bank = () => cached('bank', () => [...kinds('question')].sort((a, b) => b.at - a.at)); // ใหม่สุดก่อน
const book = () => Object.keys(keep.marks).filter(id => mark(id)?.book && alive(items.get(id)));
const retry = id => { delete S.ans[id]; delete S.open[id]; delete S.counted[id]; };
const figure = q => q.v.img && h('figure', {}, thumb(q.v.img, 'ดูรูปโจทย์แบบใหญ่'));
const optionRows = (q, name, pick, onpick, order = q.v.choices.map((_, i) => i)) => h('fieldset', { 'aria-label': 'ตัวเลือก', onchange: e => onpick(+e.target.value) }, order.map((i, at) => { // i = เลขเดิมของตัวเลือก at = ตำแหน่งที่เห็น
  const c = q.v.choices[i], radio = h('input', { type: 'radio', name, id: `${name}-${i}`, value: i }), k = h('span', { class: 'k' }, LETTERS[at]);
  radio.checked = i === pick;
  k.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 26 26" aria-hidden="true"><path d="M4 4 22 22"/><path d="M22 4 4 22"/></svg>');
  return h('label', { class: 'opt' }, radio, k, h('span', {}, rich(c)), h('span', { class: 'tag' }));
}));

/* ---------- วิธีคิดของเพื่อน ---------- */
const likesOf = x => Object.values(x.likes).filter(v => v === true).length;
const explainRow = (x, edit) => {
  const on = x.likes[me.uid] === true, n = likesOf(x), mineX = x.by === me.uid;
  const del = can(x) && h('button', { type: 'button', class: 'link', id: 'ex-del-' + x.id }, 'ลบ');
  if (del) del.onclick = sure(del, () => trash(items.get(x.id)));
  return h('li', {}, face(x.by), h('div', {}, h('p', { class: 'when' }, h('b', {}, nameOf(x.by)), ' ', ago(x.at), mineX && h('button', { type: 'button', class: 'link', onclick: () => edit(x) }, 'แก้'), del), h('p', { class: 'text' }, x.v.text),
    h('button', { type: 'button', class: 'small like', id: 'like-' + x.id, 'aria-pressed': String(on), onclick: () => send([['update', 'items/' + x.id, { ['likes.' + me.uid]: on ? Cloud.DEL : true, up: Cloud.NOW }]]) }, icon('like'), 'เข้าใจง่าย', n > 0 && h('b', {}, String(n)))));
};
const explainBox = id => { // กล่องอยู่ตัวเดิมตลอด ข้อความที่พิมพ์ค้างจึงไม่หาย
  const list = h('ul', { class: 'talks' }), text = h('textarea', { rows: 3, maxlength: 4000, id: 'explain-' + id, 'aria-label': 'วิธีคิดของฉัน', placeholder: 'อธิบายแบบที่คุณเข้าใจ' }), open = h('button', { type: 'button', class: 'small' }, 'เขียนวิธีคิดของฉัน'), title = h('h3', {}, 'วิธีคิดของเพื่อน');
  let old = null;
  const show = x => { old = x ?? null; text.value = x?.v.text ?? text.value; form.hidden = false; open.hidden = true; text.focus(); };
  const form = h('form', { hidden: true, onsubmit: async e => {
    e.preventDefault();
    const v = { text: text.value.trim() }, ops = [];
    if (!v.text) return;
    if (old) change(ops, items.get(old.id), 'edit', { v, flags: {} }); else addItem(ops, 'explain', v, { of: id });
    if (await send(ops)) { text.value = ''; form.hidden = true; open.hidden = false; old = null; if (topSheet()) topSheet().dirty = false; }
  } }, text, h('div', { class: 'btns' }, h('button', { class: 'main small' }, 'บันทึก'), h('button', { type: 'button', class: 'small', onclick: () => { form.hidden = true; open.hidden = false; old = null; text.value = ''; } }, 'ยกเลิก')));
  open.onclick = () => show();
  return { el: h('div', { class: 'friends' }, title, list, open, form), paint: () => {
    const all = under(id, 'explain').sort((a, b) => likesOf(b) - likesOf(a) || a.at - b.at);
    title.hidden = !all.length;
    list.replaceChildren(...all.map(x => explainRow(x, show)));
  } };
};

/* ---------- การ์ดโจทย์ ---------- */
const qCards = new Map();
const qCard = (q, spot = 'q', head) => {
  const id = q.id, sig = JSON.stringify(q.raw), hit = qCards.get(spot + id);
  if (hit?.sig === sig) { hit.paint(head); return hit.el; }
  const key = h('button', { class: 'small', id: `${spot}-key-${id}` }), top = h('div', { class: 'by' }), text = h('div'), foot = h('div'), acts = h('div', { class: 'btns', hidden: true }), badge = h('p', { class: 'bad', hidden: true }, icon('flag'), 'มีคนแจ้งว่าเฉลยข้อนี้อาจผิด'), flags = h('div'), friends = explainBox(id);
  const set = optionRows(q, `${spot}-${id}`, undefined, i => { S.ans[id] = i; save(); paint(); });
  const redo = h('button', { class: 'small', onclick: () => { retry(id); save(); paint(); } }, 'ทำใหม่');
  const menu = h('button', { class: 'small', id: `${spot}-menu-${id}`, 'aria-expanded': 'false', onclick: () => { acts.hidden = !acts.hidden; menu.setAttribute('aria-expanded', String(!acts.hidden)); } }, isOwner() ? 'แก้ ลบ ประวัติ' : can(q) ? 'แก้ ลบ' : 'แจ้งเฉลยผิด');
  const why = h('div', { class: 'why' }, text, flags, h('div', { class: 'btns' }, redo), friends.el);
  const el = h('article', {}, h('div', { class: 'top' }, top, key), badge, h('p', { class: 'ask' }, rich(q.v.ask)), figure(q), set, why, h('div', { class: 'foot' }, foot, menu), acts);
  let label = head;
  const paint = next => {
    label = next ?? label;
    const x = items.get(id) ?? q, pick = S.ans[id], open = !!S.open[id], flagged = flagsOf(x).length > 0;
    top.replaceChildren(chip(x.v.subject), ...(label ? [h('span', { class: 'when' }, label)] : []));
    key.hidden = pick === undefined && !open;
    key.textContent = open ? 'ซ่อนเฉลย' : 'เฉลย';
    key.setAttribute('aria-expanded', open);
    set.disabled = open;
    set.querySelectorAll('label').forEach((row, i) => {
      const right = open && i === x.v.answer, wrong = open && i === pick && !right;
      row.firstChild.checked = i === pick;
      row.className = 'opt' + (right ? ' right' : wrong ? ' wrong' : '');
      row.lastChild.textContent = right ? 'ข้อที่ถูก' : wrong ? 'ที่เลือก' : '';
    });
    badge.hidden = !flagged || open; // เหตุผลที่แจ้งอาจเฉลยคำตอบ จึงโชว์หลังเปิดเฉลย
    why.hidden = !open;
    why.classList.toggle('miss', pick !== x.v.answer);
    if (open) {
      text.replaceChildren(h('p', {}, h('strong', {}, pick === x.v.answer ? 'ถูกต้อง' : pick === undefined ? 'ไม่ได้ตอบ' : 'ยังไม่ถูก'), ` ตอบข้อ ${LETTERS[x.v.answer]}`), ...(x.v.why ? richWhy(x.v.why) : []));
      flags.replaceChildren(...[flagBox(x)].filter(Boolean));
      friends.paint();
    }
    foot.replaceChildren(byline(x));
    acts.replaceChildren(...actsOf(x, { edit: () => openDrafts([draftOf(items.get(id))], items.get(id)), spot }));
  };
  key.onclick = () => {
    S.open[id] = !S.open[id];
    el.classList.toggle('pop', S.open[id]);
    if (S.open[id] && !S.counted[id]) { S.counted[id] = 1; enqueue(...triesOf([[id, S.ans[id] === (items.get(id) ?? q).v.answer]])); }
    save(); paint();
  };
  paint();
  qCards.set(spot + id, { sig, el, paint });
  return el;
};
const openQuestion = id => {
  if (!alive(items.get(id))) return toast('โจทย์ข้อนี้ถูกลบแล้ว');
  const box = h('div'), d = sheet('โจทย์', box, { wide: true });
  d.paint = () => { const q = items.get(id); if (!alive(q)) return d.close(); const el = qCard(q, 's'); if (box.firstChild !== el) box.replaceChildren(el); };
  d.paint();
};

/* ---------- หน้าข้อสอบ ---------- */
const setQuiz = v => {
  quizTab = v; kept = new Set(); quizCount = 20;
  if (v === 'wrong') { for (const id of book()) if (S.counted[id]) retry(id); save(); }
  if (v === 'often') loadOften();
  if (v === 'rank') { tellScore(0); loadScores(); }
  if (v !== 'test') setMenu = null;
  renderQuiz();
};
const loadOften = async () => { // นับแค่จำนวน ไม่มีชื่อคน
  if (often && Date.now() - often.at < 6e5) return;
  often = { at: Date.now(), rows: null };
  try { often.rows = (await Cloud.list('tally', { where: [['miss', '>', 0]], order: ['miss', 'desc'], limit: 80 })).rows.filter(r => r.n >= 3 && r.miss / r.n >= .3).sort((a, b) => b.miss / b.n - a.miss / a.n || b.n - a.n); }
  catch (e) { often = null; toast(trouble(e)); }
  refresh();
};
let scores = null;
const loadScores = async () => { // อ่านตอนเปิดหน้านี้เท่านั้น ไม่ฟังค้างไว้ เพราะเปลืองโควตา
  if (scores && Date.now() - scores.at < 6e4) return;
  const old = scores;
  scores = { ...old, at: Date.now() };
  try { const [right, done] = await Promise.all(['right', 'done'].map(k => Cloud.read('weeks/quiz-' + k))); scores = { at: Date.now(), right: right ?? {}, done: done ?? {} }; }
  catch (e) { scores = old; toast(trouble(e)); }
  refresh();
};
const renderScores = () => {
  const my = myScore(), list = !scores?.right ? [] : crew().map(p => p.id === me.uid ? { id: p.id, ...my } : { id: p.id, right: +scores.right[p.id] || 0, done: +scores.done[p.id] || 0 }).map(x => ({ ...x, done: Math.max(x.done, x.right) })).filter(x => x.done).sort((a, b) => b.right - a.right || a.done - b.done);
  const at = list.findIndex(x => x.id === me.uid), up = list[at - 1], top = list.filter(x => x.right).slice(0, 3);
  podium($('q-podium'), top.map(x => ({ id: x.id, n: x.right, text: `ถูก ${x.right} ข้อ` })), Math.max(5, top[0]?.right ?? 0));
  $('q-ranks').replaceChildren(...list.map((x, i) => h('li', { class: x.id === me.uid ? 'me' : '' }, h('span', { class: 'no' }, String(i + 1)), face(x.id), h('b', {}, x.id === me.uid ? 'คุณ' : nameOf(x.id)), h('span', { class: 'got' }, `ถูก ${x.right} ข้อ`, h('span', { class: 'when' }, `ทำไป ${x.done} ข้อ`)))));
  return !scores?.right ? 'กำลังนับ' : !list.length ? 'ยังไม่มีใครทำโจทย์ ทำข้อแรกแล้วกดเฉลยก็ขึ้นอันดับเลย' : at < 0 ? 'คุณยังไม่ได้ทำโจทย์ ทำข้อแรกแล้วกดเฉลยก็ขึ้นอันดับเลย'
    : !up ? (list.length > 1 ? 'คุณนำอยู่' : 'ตอนนี้มีคุณคนเดียว เพื่อนจะขึ้นหลังเปิดเว็บและทำโจทย์') : `คุณอยู่อันดับ ${at + 1} ทำถูกอีก ${up.right - my.right + 1} ข้อจะแซง ${nameOf(up.id)}`;
};
const fillSubjects = (id, names, value) => {
  const box = $(id), opts = ['', ...new Set(names.filter(Boolean))], sig = opts.join('|');
  if (box.dataset.sig !== sig) { box.dataset.sig = sig; box.replaceChildren(...opts.map(n => h('option', { value: n }, n || 'ทุกวิชา'))); }
  box.value = opts.includes(value) ? value : '';
  return box.value;
};
$('q-subject').onchange = e => { quizSubject = e.target.value; quizCount = 20; kept = new Set(); renderQuiz(); };
$('q-new').onchange = e => { onlyNew = e.target.checked; quizCount = 20; kept = new Set(); renderQuiz(); };
const renderQuiz = () => {
  const running = !!S.exam, wrong = book();
  if (running) quizTab = 'test';
  segs($('quiz-seg'), [['practice', 'ฝึกทำ'], ['wrong', 'ข้อผิด', wrong.length], ['often', 'ผิดบ่อย'], ['test', 'สอบ', openRooms().length], ['rank', 'อันดับ']], quizTab, setQuiz);
  $('quiz-bar').hidden = $('quiz-head').hidden = running;
  $('q-pick').hidden = quizTab === 'test' || quizTab === 'rank'; $('q-rank').hidden = quizTab !== 'rank'; $('q-only').hidden = quizTab !== 'practice';
  quizSubject = fillSubjects('q-subject', bank().map(q => q.v.subject), quizSubject);
  $('test').hidden = quizTab !== 'test';
  if (quizTab === 'test') renderTest();
  let list = [];
  if (quizTab === 'practice') list = bank().filter(q => !onlyNew || !mark(q.id) || kept.has(q.id));
  if (quizTab === 'wrong') { wrong.forEach(id => kept.add(id)); list = [...kept].map(id => items.get(id)).filter(alive); }
  if (quizTab === 'often') list = (often?.rows ?? []).map(r => items.get(r.id)).filter(alive);
  const review = quizTab === 'test' && !running && S.result;
  if (review) list = S.result.ids.map(id => items.get(id)).filter(Boolean);
  else list = list.filter(q => !quizSubject || q.v.subject === quizSubject);
  const all = list.length, shown = review ? list : list.slice(0, quizCount);
  if (quizTab === 'practice') shown.forEach(q => kept.add(q.id));
  put('q-sub', quizTab === 'test' ? '' : quizTab === 'rank' ? renderRankTab() : quizTab === 'wrong' ? (all ? 'ข้อที่คุณเคยตอบผิด เห็นแค่คุณ ตอบถูกสองครั้งติดกันแล้วจะออกจากสมุดเอง' : 'ยังไม่มีข้อผิด ข้อที่ตอบผิดแล้วกดเฉลยจะมาอยู่ที่นี่เอง')
    : quizTab === 'often' ? (!often?.rows ? 'กำลังนับ' : all ? 'ข้อที่คนในกลุ่มทำครั้งแรกแล้วผิดกันมาก ไม่บอกว่าใครผิด' : 'ยังไม่มีข้อที่ผิดกันบ่อย ต้องมีคนทำข้อนั้นอย่างน้อย 3 คนก่อน')
    : bank().length ? (all ? `มี ${all} ข้อ กดเลือกคำตอบก่อน ปุ่มเฉลยจะขึ้นที่มุมขวาบนของข้อนั้น` : 'ไม่มีข้อที่ตรงกับตัวเลือกนี้') : 'คลังยังว่าง กดเพิ่มโจทย์เพื่อใส่ข้อแรก');
  const rate = new Map((often?.rows ?? []).map(r => [r.id, r])), els = shown.map((q, i) => qCard(q, review ? 'r' : 'q', review ? `ข้อ ${i + 1}` : quizTab === 'often' ? `ทำครั้งแรกผิด ${rate.get(q.id).miss} จาก ${rate.get(q.id).n} คน` : ''));
  if (!same($('list'), els)) $('list').replaceChildren(...els);
  $('q-more').hidden = shown.length >= all;
  put('q-more', `ดูต่ออีก ${Math.min(20, all - shown.length)} ข้อ`);
};
$('q-more').onclick = () => { quizCount += 20; renderQuiz(); };

/* ---------- สอบคนเดียว และสนามของกลุ่ม ---------- */
const openRooms = () => kinds('room').filter(r => r.v.close > now());
const roomMine = new Map(); // ผลของตัวเองในแต่ละสนาม: undefined ยังไม่รู้ null ยังไม่เข้า
const checkRoom = id => {
  if (roomMine.has(id)) return roomMine.get(id);
  roomMine.set(id, undefined);
  Cloud.read(`items/${id}/results/${me.uid}`).then(r => { roomMine.set(id, r); refresh(); }, () => roomMine.delete(id));
};
const settle = (id, p) => { // เก็บผลลงสมุดข้อผิดและสถิติ
  enqueue(...triesOf(p.ids.filter(q => items.has(q)).map(q => [q, p.ans[q] === items.get(q).v.answer])), { k: 'session', data: { id, type: 'mock', date: iso(new Date(p.at)), at: p.at, sec: p.sec, right: p.right, total: p.ids.length, subject: p.subject } });
};
const showPaper = (id, p) => { // เปิดเฉลยทั้งชุดให้ทบทวน
  for (const q of p.ids) { retry(q); if (p.ans[q] !== undefined) S.ans[q] = p.ans[q]; S.open[q] = true; S.counted[q] = 1; }
  S.result = { id, ids: p.ids, right: p.right, total: p.ids.length, sec: p.sec, late: p.late, room: p.room, set: p.set, was: p.was, mixed: p.mixed };
  save();
};
const settleRooms = () => { // สนามปิดแล้วจึงเก็บผล เพราะก่อนหน้านั้นยังไม่ควรรู้ว่าข้อไหนผิด
  for (const [id, p] of Object.entries(S.held)) {
    const r = items.get(id);
    if (p.settled || (r && now() <= r.v.close)) continue;
    p.settled = true; settle(id, p);
  }
};
const shuffled = (list, rnd = Math.random) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const startExam = (ids, min, subject, room, more) => { // more = ชุดสอบกลาง
  if (S.round) leaveRound(); else if (busy()) reset(); // กำลังอ่านอยู่ก็เก็บเวลาอ่านไว้ก่อน
  S.exam = { id: 'e' + Date.now(), ids, ans: {}, min, subject, at: Date.now(), room: room?.id ?? null, name: room?.v.name ?? '', ...more };
  S.result = null; S.mode = 'exam'; S.end = Math.min(Date.now() + min * 60000, room ? room.v.close - skew : Infinity); S.left = null; done = false;
  arm(); save(); draw(); quizTab = 'test'; renderQuiz(); scrollTo(0, 0);
};
const enterRoom = async id => {
  const r = items.get(id);
  if (S.exam) return toast('กำลังสอบอยู่ ส่งชุดนี้ก่อน');
  if (!r || r.v.close <= now()) return toast('สนามนี้ปิดแล้ว');
  if (!await send([['set', `items/${id}/results/${me.uid}`, { at: Cloud.NOW }]])) { roomMine.delete(id); return refresh(); }
  roomMine.set(id, { at: now() });
  const seed = [...me.uid + id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 2147483647, 7);
  startExam(shuffled(r.v.qs, seeded(seed)), r.v.min, r.v.subject, r); // ลำดับข้อของแต่ละคนไม่เหมือนกัน
};
const endExam = at => {
  const x = S.exam;
  S.mode = 'read'; S.end = S.left = null; S.exam = null; disarm();
  if (x) {
    const right = x.ids.filter(id => items.has(id) && x.ans[id] === items.get(id).v.answer).length, p = { ids: x.ids, ans: x.ans, right, sec: Math.max(0, Math.round((at - x.at) / 1000)), at, subject: x.subject, late: at >= x.at + x.min * 60000, room: x.room, set: x.set, was: x.was, mixed: !!x.mix };
    if (x.room) {
      S.held[x.room] = p;
      roomMine.set(x.room, { at: x.at, done: now() });
      enqueue({ k: 'result', room: x.room, right, total: x.ids.length, sec: p.sec });
      toast('ส่งข้อสอบแล้ว คะแนนของทุกคนจะขึ้นพร้อมกันตอนสนามปิด');
    } else { showPaper(x.id, p); settle(x.id, p); if (x.set) enqueue({ k: 'board', set: x.set, e: x.id, right, total: x.ids.length, sec: p.sec, old: x.old }); }
  }
  quizTab = 'test'; save(); draw(); refresh();
  if (page === 'quiz') scrollTo(0, 0);
};
let testSig = '';
const renderTest = () => {
  const run = $('t-run'), sig = S.exam ? 'run' + S.exam.id + S.exam.ids.filter(id => items.has(id)).length : S.result ? 'res' + S.result.id : 'home';
  $('t-home').hidden = sig !== 'home';
  if (sig === 'home') { testSig = sig; run.replaceChildren(); renderSets(); return renderRooms(); }
  if (sig === testSig) return;
  testSig = sig;
  if (S.exam) {
    const list = S.exam.ids.map(id => items.get(id)).filter(Boolean), arts = [], jumps = [], submit = h('button', { class: 'main' }, 'ส่งข้อสอบ'), warn = h('p', { class: 'sub', role: 'status' });
    list.forEach((q, i) => {
      jumps.push(h('button', { class: S.exam.ans[q.id] !== undefined ? 'on' : '', 'aria-label': 'ไปข้อ ' + (i + 1), onclick: () => arts[i].scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'center' }) }, String(i + 1)));
      arts.push(h('article', {}, h('div', { class: 'top' }, h('h2', {}, `ข้อ ${i + 1}`)), h('p', { class: 'ask' }, rich(q.v.ask)), figure(q),
        optionRows(q, 'm-' + q.id, S.exam.ans[q.id], n => { if (!S.exam) return; S.exam.ans[q.id] = n; save(); jumps[i].className = 'on'; warn.textContent = ''; submit.textContent = 'ส่งข้อสอบ'; }, S.exam.mix ? mixedOrder(q, S.exam.mix) : undefined)));
    });
    submit.onclick = () => {
      const left = list.filter(q => S.exam.ans[q.id] === undefined).length;
      if (left && submit.textContent === 'ส่งข้อสอบ') { warn.textContent = `ยังไม่ได้ตอบ ${left} ข้อ`; submit.textContent = 'ส่งเลย'; return; }
      endExam(Date.now());
    };
    return run.replaceChildren(h('h1', {}, S.exam.name || 'กำลังสอบ'), h('div', { class: 'jump' }, jumps), ...arts, warn, submit);
  }
  const r = S.result;
  run.replaceChildren(h('p', { class: 'sub' }, r.set && !r.late ? 'ส่งแล้ว ' + (items.get(r.set)?.v.name ?? '') : r.room ? 'เฉลยของสนาม ' + (items.get(r.room)?.v.name ?? '') : r.late ? 'หมดเวลา ระบบส่งให้แล้ว' : 'ส่งข้อสอบแล้ว'), h('div', { class: 'score' }, `${r.right}/${r.total}`),
    h('p', {}, `ใช้เวลา ${spell(r.sec)} ${r.right < r.total ? 'ข้อที่ผิดอยู่ในสมุดข้อผิดแล้ว' : 'ถูกทุกข้อ'}`),
    r.set && h('p', {}, setNote(r)), r.mixed && h('p', { class: 'when' }, 'เฉลยข้างล่างเรียงตัวเลือกตามไฟล์ เลขข้อในคำอธิบายจึงตรงกัน'),
    h('div', { class: 'btns', style: 'margin-bottom:28px' }, r.set && h('button', { class: 'main', id: 't-rank', onclick: () => { S.result = null; save(); showRank(r.set); } }, 'ดูอันดับ'), h('button', { class: r.set ? '' : 'main', onclick: () => { S.result = null; save(); renderQuiz(); } }, 'กลับไปหน้าสอบ')));
};
const roomState = r => {
  const closed = r.v.close <= now(), res = S.held[r.id] ? { done: 1 } : checkRoom(r.id);
  return S.exam?.room === r.id ? 'run' : closed ? 'closed' : res?.done ? 'sent' : res?.at ? 'left' : res === null ? 'new' : 'load';
};
const renderRooms = () => {
  const list = [...kinds('room')].sort((a, b) => (b.v.close > now()) - (a.v.close > now()) || (a.v.close > now() ? a.v.close - b.v.close : b.v.close - a.v.close)).slice(0, 30), n = bank().filter(q => !$('m-subject').value || q.v.subject === $('m-subject').value).length;
  fillSubjects('m-subject', bank().map(q => q.v.subject), $('m-subject').value);
  $('m-num').max = n; $('m-go').disabled = !n; put('m-pool', n ? `มีให้สุ่ม ${n} ข้อ` : 'คลังยังไม่มีโจทย์');
  $('room-add').disabled = !n;
  $('rooms').replaceChildren(...list.map(r => {
    const st = roomState(r), left = r.v.close - now(), move = can(r) && left > 0 && h('button', { class: 'small', id: 'room-move-' + r.id, onclick: () => moveRoom(items.get(r.id)) }, 'เลื่อนเวลาปิด');
    return h('li', { class: 'room' + (left > 0 ? ' open' : '') }, h('div', {}, h('h3', {}, r.v.name), h('p', { class: 'when' }, r.v.subject ? chip(r.v.subject) : 'ทุกวิชา', ` ${r.v.qs.length} ข้อ ${r.v.min} นาที`),
      h('p', {}, left > 0 ? `ปิด ${stampOf(r.v.close)} (อีก ${spell(left / 1000)})` : `ปิดแล้ว ${stampOf(r.v.close)}`), byline(r)),
      h('div', { class: 'btns' }, st === 'new' ? h('button', { class: 'main', id: 'room-go-' + r.id, onclick: () => confirmRoom(items.get(r.id)) }, 'เข้าสอบ') : st === 'closed' ? h('button', { class: 'main', id: 'room-res-' + r.id, onclick: () => openResults(items.get(r.id)) }, 'ดูผล')
        : h('span', { class: 'when' }, st === 'sent' ? 'คุณส่งแล้ว รอผลตอนสนามปิด' : st === 'left' ? 'คุณเข้าสอบแล้วแต่ยังไม่ได้ส่ง ถ้าเริ่มไว้ในอีกเครื่อง ให้ทำต่อที่เครื่องนั้น' : ''), move, actsOf(r, { spot: 'room' })));
  }));
  if (!list.length) $('rooms').append(h('li', { class: 'empty' }, 'ยังไม่มีสนาม เปิดสนามแล้วทุกคนได้ข้อเดียวกัน ทำตอนไหนก็ได้ก่อนเวลาปิด'));
};
$('m-subject').onchange = () => { const n = bank().filter(q => !$('m-subject').value || q.v.subject === $('m-subject').value).length; $('m-num').value = Math.min(20, n); renderRooms(); };
$('solo').onsubmit = e => {
  e.preventDefault();
  const pool = bank().filter(q => !$('m-subject').value || q.v.subject === $('m-subject').value);
  startExam(shuffled(pool).slice(0, Math.max(1, +$('m-num').value || 1)).map(q => q.id), Math.min(240, Math.max(1, +$('m-min').value || 30)), $('m-subject').value);
};
const confirmRoom = r => {
  const min = Math.min(r.v.min, Math.floor((r.v.close - now()) / 60000)), d = sheet(r.v.name, [h('p', {}, `${r.v.qs.length} ข้อ คุณมีเวลา ${Math.max(1, min)} นาที นับตั้งแต่กดเริ่ม`), h('p', { class: 'sub' }, 'เข้าได้ครั้งเดียว หยุดเวลาไม่ได้ หมดเวลาแล้วส่งให้เอง พอสนามปิด ทุกคนในกลุ่มจะเห็นชื่อกับคะแนนของทุกคน'),
    h('div', { class: 'btns' }, h('button', { class: 'main', onclick: () => { d.close(); enterRoom(r.id); } }, 'เริ่มสอบ'), h('button', { onclick: () => d.close() }, 'ยังก่อน'))]);
};
const localTime = ms => { const d = new Date(ms); return `${iso(d)}T${hhmm(ms)}`; };
const closePick = value => { // เวลาปิด พร้อมปุ่มลัด
  const input = h('input', { type: 'datetime-local', id: 'r-close', required: true, value: localTime(value) }), at = (n, hour) => { const d = toDate(plus(today, n)); d.setHours(hour); return d.getTime(); };
  const quick = [['คืนนี้ 3 ทุ่ม', at(0, 21)], ['พรุ่งนี้ 3 ทุ่ม', at(1, 21)], ['อีก 3 วัน', at(3, 21)]].filter(([, t]) => t > Date.now() + 6e5);
  return { input, el: [field('ปิดสนามเมื่อ', input), h('div', { class: 'btns tight' }, quick.map(([n, t]) => h('button', { type: 'button', class: 'small', onclick: () => { input.value = localTime(t); } }, n)))], get: () => new Date(input.value).getTime() };
};
$('room-add').onclick = () => {
  const name = h('input', { id: 'r-name', required: true, maxlength: 60, autocomplete: 'off', placeholder: 'เช่น ติวคณิตก่อนกลางภาค' }), subject = h('select', { id: 'r-subject' }, ['', ...new Set(bank().map(q => q.v.subject).filter(Boolean))].map(n => h('option', { value: n }, n || 'ทุกวิชา')));
  const pool = () => bank().filter(q => !subject.value || q.v.subject === subject.value), num = h('input', { type: 'number', id: 'r-num', min: 1, max: 100, required: true, inputmode: 'numeric' }), min = h('input', { type: 'number', id: 'r-min', min: 1, max: 240, required: true, value: 30, inputmode: 'numeric' }), close = closePick(Date.now() + 864e5);
  const fit = () => { num.max = Math.min(100, pool().length); num.value = Math.min(20, pool().length); };
  subject.value = $('m-subject').value; subject.onchange = fit; fit();
  const d = sheet('เปิดสนามให้ทุกคน', h('form', { onsubmit: async e => {
    e.preventDefault();
    const at = close.get(), ops = [];
    if (!name.value.trim()) return;
    if (!(at > now() + 3e5)) return say('เวลาปิดต้องห่างจากตอนนี้อย่างน้อย 5 นาที');
    addItem(ops, 'room', { name: name.value.trim(), subject: subject.value, qs: shuffled(pool()).slice(0, Math.min(100, +num.value)).map(q => q.id), min: +min.value, close: at });
    if (await send(ops)) { d.close(); toast('เปิดสนามแล้ว ทุกคนเห็นในหน้าข้อสอบ'); }
  } }, h('p', { class: 'sub' }, 'สุ่มโจทย์จากคลังหนึ่งชุด ทุกคนได้ข้อเดียวกันแต่สลับลำดับ คะแนนขึ้นพร้อมกันตอนสนามปิด'), field('ชื่อสนาม', name), field('วิชา', subject), h('div', { class: 'two' }, field('กี่ข้อ', num), field('กี่นาที', min)), close.el, h('div', { class: 'btns' }, h('button', { class: 'main' }, 'เปิดสนาม'))));
  name.focus();
};
const moveRoom = r => {
  const close = closePick(r.v.close), d = sheet('เลื่อนเวลาปิด ' + r.v.name, h('form', { onsubmit: async e => {
    e.preventDefault();
    const at = close.get(), ops = [];
    if (!(at > now() + 6e4)) return say('เวลาปิดต้องอยู่หลังจากนี้');
    if (revise(ops, r, { ...r.raw, close: at }) && await send(ops)) d.close();
  } }, close.el, h('div', { class: 'btns' }, h('button', { class: 'main' }, 'บันทึก'))));
};
const roomScores = async r => { // อ่านทีละคนแบบสด เพราะกติกาดูเวลาปิดตอนที่ขอ
  const old = await kv.get('room:' + r.id);
  if (old) return old;
  const got = (await Promise.all(crew().map(p => Cloud.read(`items/${r.id}/results/${p.id}`, { fresh: true }).then(x => x && { ...x, id: p.id })))).filter(Boolean);
  if (now() > r.v.close + 6e5) kv.set('room:' + r.id, got); // พ้นช่วงส่งท้ายแล้ว ผลไม่เปลี่ยนอีก
  return got;
};
const openResults = async r => {
  const box = h('ul', { class: 'scores' }, h('li', { class: 'empty' }, 'กำลังรวมคะแนน')), mineP = S.held[r.id], d = sheet('ผลสอบ ' + r.v.name, [box, mineP && h('div', { class: 'btns' }, h('button', { class: 'main', onclick: () => { showPaper(r.id, { ...mineP, room: r.id }); d.close(); quizTab = 'test'; renderQuiz(); scrollTo(0, 0); } }, 'ดูเฉลยข้อที่ฉันทำ'))]);
  try {
    const rows = await roomScores(r), sent = rows.filter(x => x.done).sort((a, b) => b.right - a.right || a.sec - b.sec), left = rows.filter(x => !x.done);
    box.replaceChildren(...sent.map(x => h('li', { class: x.id === me.uid ? 'me' : '' }, face(x.id), h('div', {}, h('p', {}, h('b', {}, nameOf(x.id)), h('span', { class: 'when' }, ' ใช้เวลา ' + spell(x.sec))), h('u', {}, h('i', { style: `width:${100 * x.right / x.total}%` }))), h('strong', {}, `${x.right}/${x.total}`))),
      ...(left.length ? [h('li', { class: 'empty' }, `เข้าแล้วแต่ไม่ได้ส่ง: ${left.map(x => nameOf(x.id)).join(', ')}`)] : []), ...(rows.length ? [] : [h('li', { class: 'empty' }, 'ไม่มีใครเข้าสอบสนามนี้')]));
  } catch (e) { box.replaceChildren(); d.err.textContent = 'โหลดคะแนนไม่สำเร็จ ลองอีกครั้ง'; }
};

/* ---------- เพิ่ม แก้ และวางโจทย์ ---------- */
const blankQ = (subject = quizSubject) => ({ subject, ask: '', choices: ['', '', '', ''], answer: null, why: '', img: null, pic: null });
const draftOf = q => ({ ...q.v, choices: [...q.v.choices, '', '', '', ''].slice(0, Math.max(4, q.v.choices.length)), pic: null });
const pickPart = async file => { // ลากกรอบเลือกเฉพาะส่วนของรูป
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }), k = Math.min(1, 1800 / Math.max(bmp.width, bmp.height)), src = h('canvas', { width: Math.round(bmp.width * k), height: Math.round(bmp.height * k) });
  src.getContext('2d').drawImage(bmp, 0, 0, src.width, src.height);
  return new Promise(done => {
    const frame = h('i', { hidden: true }), area = h('div', { class: 'crop' }, src, frame), part = h('button', { type: 'button', class: 'main', disabled: true }, 'ใช้ส่วนที่เลือก');
    let from = null, r = null;
    const at = e => { const b = area.getBoundingClientRect(); return [Math.min(1, Math.max(0, (e.clientX - b.left) / b.width)), Math.min(1, Math.max(0, (e.clientY - b.top) / b.height))]; };
    area.onpointerdown = e => { from = at(e); area.setPointerCapture(e.pointerId); };
    area.onpointermove = e => { if (!from) return; const [x, y] = at(e); r = { x: Math.min(x, from[0]), y: Math.min(y, from[1]), w: Math.abs(x - from[0]), h: Math.abs(y - from[1]) }; frame.hidden = false; frame.style.cssText = `left:${r.x * 100}%;top:${r.y * 100}%;width:${r.w * 100}%;height:${r.h * 100}%`; };
    area.onpointerup = () => { from = null; part.disabled = !(r?.w > .02 && r.h > .02); };
    part.onclick = () => { const c = h('canvas', { width: Math.max(1, Math.round(r.w * src.width)), height: Math.max(1, Math.round(r.h * src.height)) }); c.getContext('2d').drawImage(src, r.x * src.width, r.y * src.height, c.width, c.height, 0, 0, c.width, c.height); out = c; d.close(); };
    let out = null;
    const d = sheet('เลือกรูปประกอบ', [h('p', { class: 'sub' }, 'ลากกรอบคลุมเฉพาะส่วนที่ต้องการ หรือใช้ทั้งรูปก็ได้'), area, h('div', { class: 'btns' }, part, h('button', { type: 'button', onclick: () => { out = src; d.close(); } }, 'ใช้ทั้งรูป'))], { wide: true });
    d.closed = () => done(out);
  });
};
const whole = d => !!d.ask.trim() && d.choices.filter(c => c.trim()).length >= 2 && d.answer !== null && !!d.choices[d.answer]?.trim();
const saveDraft = async (d, old) => { // บันทึกหนึ่งข้อ
  const id = old?.id ?? Cloud.newId(), ops = [], subject = d.subject.trim();
  const v = { subject, ask: d.ask.trim(), choices: d.choices.map(c => c.trim()).filter(Boolean), answer: d.choices.slice(0, d.answer).filter(c => c.trim()).length, why: d.why.trim(), img: d.pic?.id ?? d.img ?? null };
  useSubject(ops, subject);
  if (d.pic) addPic(ops, d.pic, id);
  if (old?.v.img && old.v.img !== v.img) ops.push(['del', 'images/' + old.v.img]);
  if (!old) addItem(ops, 'question', v, { id }); else if (!revise(ops, old, v)) return false;
  return send(ops);
};
const openBulk = (all, skip) => { // ชุดใหญ่จากไฟล์: ไม่เปิดให้แก้ทีละข้อ ใส่รวดเดียว
  const drafts = all.filter(whole), bad = all.length - drafts.length, total = drafts.length, names = [...new Set(drafts.map(d => d.subject.trim() || 'ไม่ระบุวิชา'))];
  const bar = h('progress', { max: total, value: 0, hidden: true, 'aria-label': 'ใส่ไปแล้ว' }), state = h('p', { class: 'sub', role: 'status' }), go = h('button', { class: 'main', disabled: !total }, `ใส่ทั้ง ${total} ข้อ`);
  const d = sheet('ใส่โจทย์จากไฟล์', [h('p', {}, `อ่านได้ ${total} ข้อ มีรูป ${drafts.filter(x => x.pic).length} ข้อ`), h('p', {}, names.slice(0, 6).map(n => chip(n))), h('p', { class: 'sub' }, `${skip ? `ข้าม ${skip} ข้อที่มีในคลังแล้ว ` : ''}${bad ? `ไม่ใส่ ${bad} ข้อที่ไม่มีเฉลยหรือตัวเลือกไม่ครบ ` : ''}ทุกคนในกลุ่มจะเห็นโจทย์ชุดนี้`), bar, state, h('div', { class: 'btns' }, go)]);
  go.onclick = async () => {
    go.disabled = true; bar.hidden = false; d.err.textContent = ''; d.dirty = true;
    while (drafts.length && d.open) { // เริ่มจากข้อท้าย ข้อแรกจะได้อยู่บนสุดของคลัง หยุดกลางทางแล้วเลือกไฟล์เดิมซ้ำได้ ข้อที่ใส่แล้วจะถูกข้าม
      put(state, `ใส่แล้ว ${total - drafts.length} จาก ${total} ข้อ อย่าเพิ่งปิดหน้านี้`);
      if (!await saveDraft(drafts.at(-1))) break;
      drafts.pop(); bar.value = total - drafts.length;
    }
    d.dirty = false;
    if (drafts.length) { put(state, `ใส่แล้ว ${total - drafts.length} จาก ${total} ข้อ`); put(go, 'ทำต่อ'); go.disabled = false; if (!d.open) toast(`หยุดไว้ที่ ${total - drafts.length} จาก ${total} ข้อ เลือกไฟล์เดิมเพื่อใส่ต่อ`); return; }
    quizSubject = names.length === 1 && names[0] !== 'ไม่ระบุวิชา' ? names[0] : ''; kept = new Set(); quizCount = 20; quizTab = 'practice';
    d.close(); refresh(); toast(`ใส่โจทย์ ${total} ข้อเข้าคลังแล้ว`);
  };
};
const openDrafts = (drafts, old, note = '') => {
  const box = h('div'), save = h('button', { class: 'main' }), more = h('button', { type: 'button', hidden: !!old, onclick: () => { drafts.push(blankQ(drafts.at(-1)?.subject)); render(); box.lastChild.scrollIntoView({ block: 'start' }); } }, 'เพิ่มอีกข้อ');
  const render = () => {
    put(save, old ? 'บันทึก' : `บันทึก ${drafts.length} ข้อ`);
    box.replaceChildren(...drafts.map((d, n) => {
      const cell = (tag, key, label, props = {}) => field(label, h(tag, { id: `d${n}-${key}`, value: d[key] ?? '', oninput: e => { d[key] = e.target.value; }, ...props }));
      const file = h('input', { type: 'file', accept: 'image/*', id: `d${n}-file`, class: 'ghost', onchange: async () => { try { const c = file.files[0] && await pickPart(file.files[0]); if (c) { d.pic = await squeeze(c, 1200); d.img = null; sh.dirty = true; } } catch { say('เปิดรูปนี้ไม่ได้ ลองรูปที่เป็น JPG หรือ PNG'); } render(); } });
      return h('div', { class: 'draft' }, h('div', { class: 'top' }, h('h2', {}, old ? '' : `ข้อ ${n + 1}`), !old && h('button', { type: 'button', class: 'small', onclick: () => { drafts.splice(n, 1); if (drafts.length) render(); else sh.close(); } }, 'ไม่เอาข้อนี้')),
        cell('textarea', 'ask', 'โจทย์', { rows: 3, required: true, maxlength: 4000 }),
        d.choices.map((c, i) => {
          const r = h('input', { type: 'radio', name: `d${n}-ans`, id: `d${n}-ans${i}`, 'aria-label': `ข้อที่ถูกคือ ${LETTERS[i]}`, onchange: () => { d.answer = i; } }), k = h('span', { class: 'k' }, LETTERS[i]);
          r.checked = d.answer === i;
          k.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 26 26" aria-hidden="true"><path d="M4 4 22 22"/><path d="M22 4 4 22"/></svg>');
          return h('div', { class: 'c' }, h('label', {}, r, k), h('input', { id: `d${n}-c${i}`, value: c, 'aria-label': 'ตัวเลือก ' + LETTERS[i], maxlength: 1000, autocomplete: 'off', oninput: e => { d.choices[i] = e.target.value; } }));
        }),
        cell('textarea', 'why', 'คำอธิบายเฉลย', { rows: 2, maxlength: 4000 }), cell('input', 'subject', 'วิชา', { list: 'subjects', maxlength: 40, autocomplete: 'off' }),
        (d.pic || d.img) && h('div', { class: 'pics' }, d.pic ? h('div', { class: 'picwrap' }, h('img', { src: d.pic.url, alt: 'รูปประกอบ' })) : thumb(d.img)),
        h('div', { class: 'btns tight' }, h('label', { class: 'fake small' }, file, d.pic || d.img ? 'เปลี่ยนรูป' : 'ใส่รูปประกอบ'), (d.pic || d.img) && h('button', { type: 'button', class: 'small', onclick: () => { d.pic = d.img = null; render(); } }, 'ไม่ใช้รูป')));
    }));
  };
  const sh = sheet(old ? 'แก้โจทย์' : 'เพิ่มโจทย์', h('form', { onsubmit: async e => {
    e.preventDefault();
    const bad = drafts.findIndex(d => !whole(d));
    if (bad >= 0) { say(`ข้อ ${bad + 1} ยังไม่ครบ ต้องมีโจทย์ ตัวเลือกอย่างน้อย 2 ข้อ และกดวงกลมหน้าข้อที่ถูก`); box.children[bad].scrollIntoView({ block: 'start' }); return; }
    save.disabled = true;
    const total = drafts.length;
    let n = 0;
    while (drafts.length) { // บันทึกทีละข้อ พลาดกลางทางแล้วกดซ้ำจะไม่ได้ข้อซ้ำ เริ่มจากข้อท้ายเพื่อให้ข้อแรกอยู่บนสุดของคลัง
      if (total > 1) put(save, `กำลังบันทึก ${n + 1} จาก ${total}`);
      if (!await saveDraft(drafts.at(-1), old)) break;
      drafts.pop(); n++;
    }
    save.disabled = false;
    if (drafts.length) return render();
    if (old) { retry(old.id); for (const s of 'qsr') qCards.delete(s + old.id); }
    sh.close(); toast(old ? 'แก้โจทย์แล้ว' : `เพิ่มโจทย์ ${n} ข้อเข้าคลังแล้ว`);
  } }, note && h('p', { class: 'sub' }, note), h('p', { class: 'sub' }, 'กดวงกลมหน้าข้อที่ถูก เขียนสูตรได้โดยใส่ระหว่าง $ กับ $'), box, h('div', { class: 'btns' }, save, more)), { wide: true });
  render();
};
// รูปแบบข้อความจากปุ่ม คัดลอกไปเว็บกลุ่ม ในลิงก์ Claude: {"bueng":1,"questions":[{ask,choices,answer,why,subject,img:"data:image/..."}]}
const readPaste = async text => {
  let got;
  try { got = JSON.parse(text.trim()); } catch { throw 'อ่านไม่ออก ให้ใช้ไฟล์หรือข้อความจาก Claude โดยไม่แก้'; }
  const list = Array.isArray(got) ? got : got?.questions, have = new Set(bank().map(q => q.v.ask.trim()));
  if (!Array.isArray(list) || !list.length) throw got?.periods ? 'ไฟล์นี้เป็นตารางเรียน ใส่ที่ ปฏิทินส่งงาน แท็บ ตารางเรียน ปุ่ม เพิ่มคาบ' : 'ไม่พบโจทย์ในข้อความนี้';
  const out = [];
  let skip = 0;
  for (const q of list.slice(0, 500)) {
    const choices = arr(q?.choices).slice(0, 5).map(c => String(c).slice(0, 1000)), ask = str(q?.ask).slice(0, 4000);
    if (!ask.trim()) continue;
    if (have.has(ask.trim())) { skip++; continue; }
    while (choices.length < 4) choices.push('');
    const d = { subject: str(q.subject).slice(0, 40), ask, choices, answer: Number.isInteger(q.answer) && choices[q.answer] ? q.answer : null, why: str(q.why).slice(0, 4000), img: null, pic: null };
    if (/^data:image\/(jpeg|png|webp);base64,/.test(q.img)) { // แปลงเองทีละไบต์ ไม่เปิดลิงก์จากข้อความที่วาง
      try { const [head, body] = q.img.split(','), bin = atob(body), bytes = Uint8Array.from(bin, c => c.charCodeAt(0)); d.pic = await squeeze(new Blob([bytes], { type: head.slice(5, head.indexOf(';')) }), 1200); } catch { d.why = d.why || ''; }
    }
    out.push(d);
  }
  if (!out.length) throw skip ? 'โจทย์ทุกข้อในนี้มีอยู่ในคลังแล้ว' : 'ไม่พบโจทย์ในข้อความนี้';
  return { out, skip };
};
$('q-add').onclick = () => {
  const text = h('textarea', { id: 'paste', rows: 3, placeholder: 'วางตรงนี้', 'aria-label': 'วางโจทย์ที่คัดลอกมา' }), take = async raw => {
    d.err.textContent = ''; text.value = 'กำลังอ่านโจทย์ที่วาง'; text.disabled = true;
    try { const { out, skip } = await readPaste(raw); d.close(); if (out.length > 20) openBulk(out, skip); else openDrafts(out, null, `อ่านได้ ${out.length} ข้อ ตรวจเฉลยก่อนบันทึก${skip ? ` ข้าม ${skip} ข้อที่มีในคลังแล้ว` : ''}`); }
    catch (e) { text.disabled = false; text.value = ''; d.err.textContent = typeof e === 'string' ? e : 'อ่านไม่สำเร็จ ลองวางใหม่'; }
  };
  text.onpaste = e => { const t = e.clipboardData.getData('text'); if (t) { e.preventDefault(); take(t); } };
  text.onchange = () => { if (text.value.trim()) take(text.value); };
  const file = h('input', { type: 'file', id: 'q-file', class: 'ghost', accept: '.json,application/json,text/plain', onchange: async () => { const f = file.files[0]; file.value = ''; if (f) take(await f.text()); } });
  const d = sheet('เพิ่มโจทย์', h('div', {}, h('div', { class: 'btns tight' }, h('button', { class: 'main', onclick: () => { d.close(); openDrafts([blankQ()]); } }, 'พิมพ์โจทย์เอง'), h('label', { class: 'fake' }, file, 'เลือกไฟล์โจทย์')), h('h3', {}, 'วางโจทย์ที่คัดลอกมา'),
    h('p', { class: 'sub' }, isOwner() ? 'ถ่ายรูปโจทย์ให้ Claude อ่านในลิงก์ Claude ของคุณ กดคัดลอกไปเว็บกลุ่ม แล้วมาวางในช่องนี้' : `มีรูปหน้าหนังสือ ส่งให้ ${nameOf(club?.owner)} ช่วยอ่านโจทย์จากรูปได้ แล้วเอาข้อความที่ได้มาวางในช่องนี้`), text));
};
