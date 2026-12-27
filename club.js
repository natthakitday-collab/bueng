/* ---------- ของใหม่ และเรื่องที่รอจัดการ ---------- */
const asks = new Map(); // คำขอเข้ากลุ่ม เห็นแค่เจ้าของเว็บ
const seenAt = () => keep.me.seen ?? people.get(me.uid)?.at ?? 0;
const QUIET = ['round', 'note', 'notice']; // ประกาศมีหัวข้อของตัวเองในกระดิ่ง note คือของเก่า ไม่มีหน้าแล้ว ข้อมูลยังเก็บไว้
const BATCH = { set: 'ชุด', question: 'ข้อ', period: 'คาบ', subject: 'วิชา' }, batchN = new Map(); // โจทย์ ชุดสอบ หรือคาบเรียนที่คนเดียวใส่รวดเดียวหลายรายการ นับเป็นข่าวเดียว ไม่กลบงานที่ต้องส่ง
const sameBatch = () => {
  const head = new Map();
  return x => {
    if (!BATCH[x.kind] || (x.kind !== 'set' && (x.act !== 'add' || x.gone))) return true;
    const key = [x.kind, x.act, x.ed, x.kind === 'period' ? '' : x.v.subject].join('|'), first = head.get(key);
    if (first && first.at - x.mod < 6e5) { first.at = x.mod; batchN.set(first.id, batchN.get(first.id) + 1); return false; }
    head.set(key, { id: x.id, at: x.mod }); batchN.set(x.id, 1);
    return true;
  };
};
const news = () => [...items.values()].filter(x => x.ed !== me.uid && !QUIET.includes(x.kind) && x.mod > now() - 30 * 864e5 && (!x.of || alive(items.get(x.of)))).sort((a, b) => b.mod - a.mod).filter(sameBatch());
const freshNews = () => news().filter(x => x.mod > seenAt());
const flagged = () => [...items.values()].filter(x => alive(x) && x.kind !== 'note' && flagsOf(x).length && (x.by === me.uid || isOwner()));
const newsRow = (x, spot, fresh) => h('li', { class: fresh ? 'new' : '' }, face(x.ed), h(alive(x) && OPEN[x.kind] ? 'button' : 'div', { class: 'open', id: `${spot}-${x.id}`, onclick: alive(x) ? () => openThing(x) : null },
  h('span', {}, h('b', {}, nameOf(x.ed)), ` ${verbOf(x.act, x.kind, x.v)} `, h('span', { class: 'thing' }, (x.act === 'add' || x.kind === 'set') && batchN.get(x.id) > 1 ? `${batchN.get(x.id)} ${BATCH[x.kind]}${x.kind === 'period' || !x.v.subject ? '' : ' ' + x.v.subject}` : titleOf(x.kind, x.v))), h('span', { class: 'when' }, x.of && items.get(x.of) ? `ใน${KIND[items.get(x.of).kind]} ${cutTo(titleOf(items.get(x.of).kind, items.get(x.of).v), 40)} ` : '', ago(x.mod))));
const approve = async a => {
  const ops = [], old = people.get(a.id), log = entry(ops, 'members', a.id, null, null, 'join', old?.log, a.v);
  ops.push(old ? ['update', 'members/' + a.id, { ok: true, v: a.v, up: Cloud.NOW, log }] : ['set', 'members/' + a.id, { ok: true, at: Cloud.NOW, up: Cloud.NOW, log, v: a.v }], ['del', 'asks/' + a.id]);
  if (await send(ops)) toast(`รับ ${a.v.name} เข้ากลุ่มแล้ว`);
};
const askRow = a => {
  const no = h('button', { class: 'small', id: 'ask-no-' + a.id }, 'ไม่รับ'), art = h('span', { class: 'face' });
  art.innerHTML = faceArt(a.v.hue, a.v.form);
  no.onclick = sure(no, () => send([['del', 'asks/' + a.id]]), 'กดอีกครั้งเพื่อปฏิเสธ');
  return h('li', { class: 'asker' }, art, h('div', {}, h('p', {}, h('b', {}, a.v.name), ' ขอเข้ากลุ่ม'), h('p', { class: 'when' }, a.email), h('div', { class: 'btns' }, h('button', { class: 'main small', id: 'ask-yes-' + a.id, onclick: () => approve(a) }, 'รับเข้ากลุ่ม'), no)));
};
let bellWas = 0;
const badgeBell = () => {
  const n = newNotices().length + newWarnings().length + freshNews().length + asks.size + flagged().length;
  if (n > bellWas) ringBell(); bellWas = n;
  put('bell-n', n > 99 ? '99+' : String(n)); $('bell-n').hidden = !n;
  $('bell').setAttribute('aria-label', n ? `ของใหม่ ${n} อย่าง` : 'ของใหม่');
};
$('bell').onclick = () => {
  const since = seenAt(), old = wasWarned(), todo = h('div'), list = h('ul', { class: 'news' }), d = sheet('ของใหม่', [todo, list]);
  d.paint = () => {
    const a = [...asks.values()], f = flagged(), all = news().slice(0, 40);
    const w = warnings();
    const told = notices();
    todo.replaceChildren(...(isOwner() ? [h('div', { class: 'btns tight' }, h('button', { class: 'small', id: 'bell-tell', onclick: tellForm }, 'ประกาศถึงทุกคน'))] : []), ...(told.length ? [h('h3', {}, 'ประกาศ'), h('ul', { class: 'news', id: 'bell-told' }, told.map(x => noticeRow(x, 'told', x.by !== me.uid && x.at > old)))] : []), ...(w.length ? [h('h3', {}, 'ข้อความเตือนส่งงาน'), h('ul', { class: 'news', id: 'bell-warns' }, w.map(y => warnRow(y, 'bwarn', y.at > old)))] : []), ...(a.length || f.length ? [h('h3', {}, 'รอคุณจัดการ'), h('ul', { class: 'news' }, a.map(askRow), f.map(x => h('li', {}, h('span', { class: 'face bad' }, icon('flag')), h('button', { class: 'open', id: 'todo-' + x.id, onclick: () => openThing(x) }, h('span', {}, `มีคนแจ้งว่า${KIND[x.kind]}ผิด `, h('span', { class: 'thing' }, titleOf(x.kind, x.v))), h('span', { class: 'when' }, flagsOf(x).map(([u, w]) => `${nameOf(u)}: ${cutTo(str(w), 60)}`).join(' ')))))), h('h3', {}, 'ที่เพื่อนเพิ่มหรือแก้')] : told.length || w.length ? [h('h3', {}, 'ที่เพื่อนเพิ่มหรือแก้')] : []));
    list.replaceChildren(...(all.length ? all.map(x => newsRow(x, 'news', x.mod > since)) : [h('li', { class: 'empty' }, 'ยังไม่มีอะไรใหม่')]));
  };
  d.paint();
  const top = Math.max(0, ...news().map(x => x.mod));
  if (top > since || newWarnings().length || newNotices().length) { S.heard = now(); save(); badgeBell(); send([['merge', mineAt('keep/me'), { seen: Math.max(top, since), warned: S.heard }]]); } // เปิดดูแล้ว ตัวเลขหายไป
};

/* ---------- หน้าบึง: ส่วนล่าง ---------- */
const renderPond = () => {
  drawPond();
  const n = renderRounds($('hero-rounds'));
  $('hero-rounds').hidden = !n;
  goalLine($('home-goal'), goalRow($('goal-row')));
  const due = tasks().filter(x => !sent(x.id) && daysTo(x.v.date) >= -14 && daysTo(x.v.date) <= 7);
  $('home-due').replaceChildren(...due.slice(0, 5).map(x => taskRow(x, 'home')));
  if (!due.length) $('home-due').append(h('li', { class: 'empty' }, 'ไม่มีงานต้องส่งใน 7 วันนี้'));
  if (due.length > 5) $('home-due').append(h('li', { class: 'empty' }, `และอีก ${due.length - 5} งาน`));
  const fresh = freshNews(), list = (fresh.length ? fresh : news()).slice(0, 5);
  $('home-news').replaceChildren(...(list.length ? list.map(x => newsRow(x, 'home-new', x.mod > seenAt())) : [h('li', { class: 'empty' }, 'เพื่อนเพิ่มหรือแก้อะไรจะขึ้นที่นี่')]));
  const tests = exams().filter(x => x.v.date >= today).slice(0, 4);
  $('home-exams').replaceChildren(...tests.map(x => { const d = daysTo(x.v.date); return h('button', { class: 'exam', id: 'home-exam-' + x.id, onclick: () => openExam(x) }, h('b', {}, d ? String(d) : 'วันนี้'), h('span', {}, d ? 'วัน ถึงสอบ ' : 'สอบ ', x.v.name, h('small', {}, `${dayText(x.v.date)} กรอกโดย ${nameOf(x.by)}`))); }));
  if (!tests.length) $('home-exams').append(h('p', { class: 'empty' }, 'ใส่วันสอบครั้งเดียว ทุกคนเห็นวันนับถอยหลัง'));
  const cards = dueCards().length, wrong = book().length, rooms = openRooms().filter(r => roomState(r) === 'new').length;
  $('review').replaceChildren(...[h('a', { href: '#cards' }, h('b', {}, String(cards)), 'การ์ดถึงคิวทบทวน'), h('a', { href: '#quiz', onclick: () => setQuiz('wrong') }, h('b', {}, String(wrong)), 'ข้อในสมุดข้อผิด'), rooms > 0 && h('a', { href: '#quiz', onclick: () => setQuiz('test') }, h('b', {}, String(rooms)), 'สนามสอบที่ยังไม่ได้ทำ')].filter(Boolean));
};
$('news-all').onclick = e => { if (!isOwner()) { e.preventDefault(); $('bell').click(); } }; // คนที่ไม่ใช่เจ้าของเว็บดูของใหม่ทั้งหมดในกระดิ่ง
$('home-exam-add').onclick = () => examForm();
$('home-task-add').onclick = () => taskForm();

/* ---------- ประวัติ ---------- */
let logTab = 'log', logStop = null, logMore = true, logBusy = false, logWho = '', logKind = '';
const openLog = () => { // ฟังสดเฉพาะ 30 บรรทัดล่าสุด และเฉพาะตอนเปิดหน้านี้
  if (logStop) return;
  logStop = Cloud.watch('log', { order: ['at', 'desc'], limit: 30 }, async (s, { cache }) => { // ที่ค้างในเครื่องมีไม่ครบทุกคน รอชุดจริงจากเซิร์ฟเวอร์ก่อนจึงนับว่าโหลดถึงไหน
    for (const e of s.changed) logs.set(e.id, e);
    await fillPrev(s.changed);
    if (!cache) logsAt.add(s.all().map(e => e.id));
    refresh();
  }, () => { logStop = null; });
};
const closeLog = () => { logStop?.(); logStop = null; };
const logsAt = { ids: new Set(), add(list) { for (const id of list) this.ids.add(id); } }; // บรรทัดที่โหลดเรียงต่อกัน ไม่รวมบรรทัดเก่าที่ดึงมาเทียบ
const olderLog = async (n = 40) => {
  if (logBusy) return;
  logBusy = true;
  try {
    const last = Math.min(...[...logsAt.ids].map(id => logs.get(id)?.at ?? Infinity)), { rows } = await Cloud.list('log', { where: [['at', '<', new Date(last)]], order: ['at', 'desc'], limit: n });
    for (const e of rows) logs.set(e.id, e);
    if (n === 40) await fillPrev(rows); // ตอนค้นหาโหลดเรียงไปเรื่อย ๆ อยู่แล้ว ค่อยเติมเฉพาะที่เจอ
    logsAt.add(rows.map(e => e.id)); logMore = rows.length === n;
  } catch (e) { digTo = 0; toast(trouble(e)); }
  logBusy = false; refresh();
};
// ค้นหา: ฐานข้อมูลค้นข้อความไม่ได้ จึงโหลดประวัติมาค้นในเครื่อง ทีละ 300 บรรทัด ไม่เกินรอบละ 1,500
let logFind = '', logDay = '', digTo = 0, dayLog = { day: '', ids: new Set(), more: false, busy: false }, findTimer;
const dig = async () => { while (logFind && !logDay && logMore && !logBusy && logsAt.ids.size < digTo && page === 'log') await olderLog(300); };
const loadDay = async more => {
  const day = logDay, from = toDate(day).getTime(), old = more ? dayLog.ids : new Set(), till = more ? Math.min(...[...old].map(id => logs.get(id).at)) : toDate(plus(day, 1)).getTime();
  dayLog = { day, ids: old, more: false, busy: true }; renderLog();
  try {
    const { rows } = await Cloud.list('log', { where: [['at', '>', new Date(from - 1)], ['at', '<', new Date(till)]], order: ['at', 'desc'], limit: 300 });
    for (const e of rows) logs.set(e.id, e);
    if (day !== logDay) return; // เปลี่ยนวันไปแล้วระหว่างโหลด
    dayLog = { day, ids: new Set([...old, ...rows.map(e => e.id)]), more: rows.length === 300, busy: false };
    await fillPrev(rows);
  } catch (e) { if (day === logDay) dayLog = { day: '', ids: old, more: false, busy: false }; toast(trouble(e)); }
  refresh();
};
const wordsIn = new WeakMap(), low = s => String(s).normalize('NFC').toLowerCase(), HIDE = new Set(['id', 'img', 'imgs', 'qs', 'who', 'color', 'hue', 'form']);
const deepText = v => typeof v === 'string' ? [v] : Array.isArray(v) ? v.flatMap(deepText) : v && typeof v === 'object' ? Object.entries(v).flatMap(([k, x]) => HIDE.has(k) ? [] : deepText(x)) : [];
const logText = e => { // ทุกคำที่ค้นเจอได้ของบรรทัดหนึ่ง: ใคร ทำอะไร กับอะไร ข้อความข้างในทั้งหมด
  let x = wordsIn.get(e);
  if (!x) { const was = logs.get(e.prev)?.v, up = e.of && items.get(e.of); wordsIn.set(e, x = { t: low([nameOf(e.by), deedOf(e, was), titleOf(e.kind, e.v), e.why, ...deepText(e.v), up && titleOf(up.kind, up.v)].filter(Boolean).join('\n')) }); }
  return x;
};
const cutter = window.Intl?.Segmenter && new Intl.Segmenter('th', { granularity: 'word' });
const beginsWord = (x, term) => { // มีคำที่ขึ้นต้นด้วย term ไหม ภาษาไทยไม่เว้นวรรค ให้เบราว์เซอร์ช่วยตัดคำ
  const thaiWord = /[\u0e00-\u0e7f]/.test(term[0]);
  for (let i = x.t.indexOf(term); i >= 0; i = x.t.indexOf(term, i + 1)) {
    if (!i || !(thaiWord ? /[\u0e00-\u0e7f]/ : /[a-z0-9]/).test(x.t[i - 1])) return true;
    if (thaiWord && cutter && (x.at ??= new Set([...cutter.segment(x.t)].map(s => s.index))).has(i)) return true;
  }
  return false;
};
const termsOf = q => low(q).split(/\s+/).filter(Boolean);
const lightUp = (box, terms) => { // แถบสีใต้คำที่เจอ เบราว์เซอร์เก่าไม่มีก็แค่ไม่ระบาย
  if (!window.Highlight || !CSS.highlights) return;
  const spots = [];
  if (terms.length) for (const w = document.createTreeWalker(box, 4); w.nextNode() && spots.length < 600;) { const t = low(w.currentNode.data); if (t.length === w.currentNode.data.length) for (const q of terms) for (let i = t.indexOf(q); i >= 0; i = t.indexOf(q, i + q.length)) { const r = new Range(); r.setStart(w.currentNode, i); r.setEnd(w.currentNode, i + q.length); spots.push(r); } }
  CSS.highlights.set('found', new Highlight(...spots));
};
const LOG_KINDS = [['', 'ทุกอย่าง'], ['task', 'งาน'], ['exam', 'วันสอบ'], ['period', 'ตารางเรียน'], ['question', 'โจทย์'], ['deck', 'การ์ด'], ['room', 'สนามและชุดสอบ'], ['say', 'ความเห็น'], ['people', 'สมาชิกและกลุ่ม']];
const FAMILY = { set: 'room', part: 'task', explain: 'question', subject: 'period', round: 'people', notice: 'people' };
const logView = () => isOwner() ? logTab : 'trash'; // ประวัติอ่านได้เฉพาะเจ้าของเว็บ เซิร์ฟเวอร์กันไว้อีกชั้น คนอื่นใช้หน้านี้กู้คืนของที่ตัวเองลบ
const nameLog = () => {
  const mineOnly = !isOwner(), a = document.querySelector('nav a[href="#log"]');
  put(a.querySelector('span'), mineOnly ? 'ถังขยะ' : 'ประวัติ'); put('log-title', mineOnly ? 'ถังขยะ' : 'ประวัติของกลุ่ม');
  [...a.querySelectorAll('svg')].forEach((s, i) => s.toggleAttribute('hidden', !!i !== mineOnly));
  $('log-bar').hidden = mineOnly;
};
const renderLog = () => {
  const tab = logView();
  segs($('log-seg'), [['log', 'ประวัติ'], ['trash', 'ถังขยะ']], tab, v => { logTab = v; renderLog(); });
  $('log-log').hidden = tab !== 'log'; $('log-trash').hidden = tab !== 'trash';
  if (tab === 'trash') return renderTrash();
  openLog();
  const w = $('log-who'), sig = [...people.values()].map(p => p.id + p.v.name).join('|');
  if (w.dataset.sig !== sig) { w.dataset.sig = sig; w.replaceChildren(h('option', { value: '' }, 'ทุกคน'), ...crew().map(p => h('option', { value: p.id }, p.v.name))); w.value = logWho; }
  if (!$('log-kind').options.length) $('log-kind').replaceChildren(...LOG_KINDS.map(([v, n]) => h('option', { value: v }, n)));
  const terms = termsOf(logFind), dayNow = $('log-day'), onDay = e => iso(new Date(e.at)) === logDay;
  if (dayNow.value !== logDay && document.activeElement !== dayNow) dayNow.value = logDay;
  dayNow.max = today; $('log-next').disabled = !logDay || logDay >= today; $('log-all').setAttribute('aria-pressed', String(!logDay));
  const pool = logDay ? new Set([...(dayLog.day === logDay ? dayLog.ids : []), ...[...logsAt.ids].filter(id => logs.has(id) && onDay(logs.get(id)))]) : logsAt.ids;
  const seen = [...pool].map(id => logs.get(id)).filter(e => e && (!logWho || e.by === logWho) && (!logKind || (e.kind ? FAMILY[e.kind] ?? e.kind : 'people') === logKind)).sort((a, b) => b.at - a.at), busyNow = logDay ? dayLog.busy : logBusy;
  let list = seen, inner = false;
  if (terms.length) {
    list = seen.filter(e => terms.every(q => beginsWord(logText(e), q)));
    if (!list.length && !busyNow) { list = seen.filter(e => terms.every(q => logText(e).t.includes(q))); inner = list.length > 0; }
  }
  const hits = list.length, groups = [];
  if (terms.length) list = list.slice(0, 200);
  for (const e of list) { // ทำอย่างเดียวกันติด ๆ กันรวมเป็นบรรทัดเดียว ตอนค้นหาไม่รวม จะได้เห็นทุกชิ้น
    const g = groups.at(-1), a = g?.[0];
    if (!terms.length && a && a.by === e.by && a.act === e.act && a.kind === e.kind && a.act === 'add' && !['task', 'say', 'room', 'round'].includes(e.kind) && g.at(-1).at - e.at < 6e5) g.push(e); else groups.push([e]);
  }
  const asked = `“${logFind.trim()}”`, back = seen.length && !logDay ? ` ย้อนถึง${dayText(iso(new Date(seen.at(-1).at)))}` : '';
  put('log-found', !terms.length ? (logDay ? `${logDay === today ? 'วันนี้' : fullDay(toDate(logDay))} ${busyNow ? 'กำลังโหลด' : `มี ${hits}${dayLog.more ? '+' : ''} รายการ`}` : '') : (busyNow ? `กำลังค้น ${asked} ดูไปแล้ว ${pool.size} รายการ เจอ ${hits}` : !hits ? `ไม่เจอ ${asked} ใน ${pool.size} รายการ${back}` : inner ? `ไม่มีคำที่ขึ้นต้นด้วย ${asked} แต่มีอยู่กลางคำ ${hits} รายการ` : `เจอ ${hits} รายการที่มีคำขึ้นต้นด้วย ${asked}${hits > 200 ? ' แสดง 200 รายการล่าสุด พิมพ์ต่ออีกนิดให้แคบลง' : ''}${back}`));
  let day = '';
  const rows = [];
  for (const g of groups) {
    const d = iso(new Date(g[0].at));
    if (d !== day) { day = d; rows.push(h('li', { class: 'dayhead' }, d === today ? 'วันนี้' : d === plus(today, -1) ? 'เมื่อวาน' : fullDay(toDate(d)))); }
    const one = g.length === 1 && logRow(g[0], 1, true);
    if (one && terms.length) { // คำที่เจออยู่ในส่วนที่แถวนี้ไม่ได้โชว์ ยกมาให้เห็น
      const shown = low(one.textContent), q = terms.find(x => !shown.includes(x)), t = logText(g[0]).t, i = q ? t.indexOf(q) : -1;
      if (i >= 0) one.lastChild.append(h('p', { class: 'when' }, `พบใน “${i > 24 ? '…' : ''}${t.slice(Math.max(0, i - 24), i + 50).replace(/\s+/g, ' ')}…”`));
    }
    rows.push(one || h('li', { class: 'group' }, h('details', {}, h('summary', {}, h('ul', { class: 'logs' }, logRow(g[0], g.length, true))), h('ul', { class: 'logs' }, g.map(e => logRow(e, 1, true))))));
  }
  const open = new Set([...$('logs').querySelectorAll('.group details')].map((d, i) => d.open ? i : -1));
  $('logs').replaceChildren(...rows);
  $('logs').querySelectorAll('.group details').forEach((d, i) => { d.open = open.has(i); });
  if (!rows.length) $('logs').append(h('li', { class: 'empty' }, busyNow || !logDay && !logsAt.ids.size ? 'กำลังโหลด' : logDay ? (terms.length || logWho || logKind ? 'วันนั้นไม่มีรายการที่ตรงกัน' : 'วันนั้นไม่มีใครเพิ่ม แก้ หรือลบอะไร') : logMore ? 'ยังไม่เจอในช่วงที่โหลดมา กดดูย้อนหลังเพื่อค้นต่อ' : 'ไม่มีรายการที่ตรงกัน'));
  lightUp($('logs'), terms);
  $('log-more').hidden = busyNow || (logDay ? !dayLog.more : !logMore || logsAt.ids.size < 30);
  put('log-more', terms.length && !logDay ? 'ค้นย้อนหลังต่อ' : 'ดูย้อนหลังอีก');
};
$('log-who').onchange = e => { logWho = e.target.value; renderLog(); };
$('log-kind').onchange = e => { logKind = e.target.value; renderLog(); };
$('log-more').onclick = () => { if (logDay) loadDay(true); else if (logFind) { digTo = logsAt.ids.size + 1500; dig(); } else olderLog(); };
$('log-find').oninput = e => { clearTimeout(findTimer); findTimer = setTimeout(() => { logFind = e.target.value.trim(); if (logFind) digTo = Math.max(digTo, 1500); renderLog(); dig(); }, 160); };
const pickDay = d => { logDay = d && d <= today ? d : d ? today : ''; if (logDay && dayLog.day !== logDay) loadDay(); else { renderLog(); dig(); } };
$('log-day').onchange = e => pickDay(e.target.value);
$('log-prev').onclick = () => pickDay(logDay ? plus(logDay, -1) : today);
$('log-next').onclick = () => pickDay(plus(logDay, 1));
$('log-all').onclick = () => { $('log-day').value = ''; pickDay(''); };

/* ---------- ถังขยะ ---------- */
const MONTH = 30 * 864e5;
const trashRow = (x, back, note) => h('li', { class: 'task' }, h('div', {}, h('p', {}, h('b', {}, KIND[x.kind]), ' ', titleOf(x.kind, x.v)), h('p', { class: 'when' }, note, ` ลบจริงใน ${Math.max(1, Math.ceil((x.gone + MONTH - now()) / 864e5))} วัน`)), back && h('div', { class: 'acts' }, h('button', { class: 'small', id: 'back-' + x.id, onclick: back }, 'กู้คืน')));
const renderTrash = () => {
  const live = x => x.gone && now() - x.gone < MONTH, list = [...items.values()].filter(x => live(x) && can(x) && !QUIET.includes(x.kind)).sort((a, b) => b.gone - a.gone), own = [...mine.values()].filter(x => live(x) && !x.moved && x.kind !== 'note').sort((a, b) => b.gone - a.gone);
  $('trash').replaceChildren(...list.map(x => { const up = x.of && !alive(items.get(x.of)); return trashRow(x, can(x) && !up && (() => restore(x.id)), `ลบโดย ${nameOf(x.ed)} ${ago(x.mod)} กรอกโดย ${nameOf(x.by)}${up ? ' อยู่ในรายการที่ถูกลบไปแล้ว' : ''}`); }));
  if (!list.length) $('trash').append(h('li', { class: 'empty' }, 'ถังขยะว่าง'));
  put('trash-note', isOwner() ? 'ของที่ลบอยู่ที่นี่ 30 วันแล้วจึงลบจริง กู้คืนได้เฉพาะคนกรอกกับเจ้าของเว็บ' : 'ของที่คุณกรอกแล้วถูกลบ อยู่ที่นี่ 30 วันแล้วจึงลบจริง ระหว่างนี้คุณกู้คืนเองได้');
  $('trash-own').replaceChildren(...own.map(x => trashRow({ ...x, v: x.v }, () => send([['merge', mineAt('mine/' + x.id), { up: Cloud.NOW, gone: null }]]), 'เห็นแค่คุณ')));
  $('trash-mine').hidden = !own.length;
};
const purge = async () => { // ครบ 30 วันแล้วลบจริง ใครเปิดเว็บก่อนก็เป็นคนกวาด
  const old = [...items.values()].filter(x => (x.gone && now() - x.gone > MONTH + 36e5) || (x.kind === 'round' && now() - x.v.start - roundSpan(x.v) > 2 * 864e5 + 6e5)).slice(0, 6);
  for (const x of old) {
    const kids = [...items.values()].filter(k => k.of === x.id).slice(0, 200), ops = [['del', 'items/' + x.id], ...kids.map(k => ['del', 'items/' + k.id]), ...[...arr(x.v.imgs), x.v.img].filter(Boolean).map(id => ['del', 'images/' + id])];
    try {
      if (x.kind === 'question' && (await Cloud.read('tally/' + x.id))) ops.push(['del', 'tally/' + x.id]);
      if (x.kind === 'room' && now() > x.v.close) for (const p of (await Cloud.list(`items/${x.id}/results`)).rows) ops.push(['del', `items/${x.id}/results/${p.id}`]);
      if (x.kind === 'set') ops.push(['del', 'boards/' + x.id]);
      await Cloud.commit(ops);
    } catch (e) { console.warn(e); }
    for (const id of [x.id, ...kids.map(k => k.id)]) { items.delete(id); bases.get('items')?.delete(id); }
  }
  const priv = [...mine.values()].filter(x => x.gone && now() - x.gone > MONTH + 36e5).slice(0, 50);
  if (priv.length) await Cloud.commit(priv.map(x => ['del', mineAt('mine/' + x.id)])).then(() => { for (const x of priv) { mine.delete(x.id); bases.get(mineAt('mine'))?.delete(x.id); } }, () => {});
  if (old.length) { ver++; refresh(); }
};

/* ---------- ต้นประจำตัว ---------- */
const plantPicker = v => { // เห็นต้นที่เลือกบานตรงหน้า
  const show = h('div', { class: 'preview', 'aria-hidden': 'true' }), hues = h('fieldset', { class: 'hues' }, h('legend', {}, 'สี')), forms = h('fieldset', { class: 'forms' }, h('legend', {}, 'ในบึงนี้ คุณเป็นอะไร')), taken = h('p', { class: 'when', role: 'status' });
  const name = h('input', { id: 'me-name', required: true, maxlength: 20, autocomplete: 'off', value: v.name, placeholder: 'ชื่อที่เพื่อนเรียก' }), now = { ...v };
  const paint = () => {
    show.innerHTML = `<svg viewBox="-110 -88 220 128"><ellipse cx="0" cy="8" rx="92" ry="20" fill="#1f5a50"/><ellipse cx="-18" cy="16" rx="64" ry="13" fill="#2b7061"/>${lotusArt(calm.matches ? 1 : .25, now.hue, now.form, { fine: true })}</svg>`;
    if (!calm.matches) { const b = show.querySelector('.bloom'); b.getBoundingClientRect(); b.style.setProperty('--b', 1); } // บานให้ดูทุกครั้งที่เลือก
    forms.querySelectorAll('svg').forEach((s, i) => { s.innerHTML = faceArt(now.hue, i).replace(/^<svg[^>]*>|<\/svg>$/g, ''); });
    const twin = crew().find(p => p.id !== me?.uid && p.v.hue === now.hue && p.v.form === now.form);
    put(taken, twin ? `แบบนี้เหมือนของ ${twin.v.name}` : '');
  };
  hues.insertAdjacentHTML('beforeend', HUES.map(([n, , c], i) => `<label><input type="radio" name="hue" id="hue-${i}" value="${i}" aria-label="${n}"><span style="background:${c}"></span></label>`).join(''));
  const choice = (n, i) => `<label><input type="radio" name="form" id="form-${i}" value="${i}"><svg viewBox="-66 -80 132 112" aria-hidden="true"></svg><span>${n[0]}</span></label>`, all = FORMS.map(choice);
  forms.insertAdjacentHTML('beforeend', `<p>ดอกบัว</p><div>${all.slice(0, LOTUS.length).join('')}</div><p>พืชอื่นในบึง</p><div>${all.slice(LOTUS.length).join('')}</div>`);
  hues.onchange = e => { now.hue = +e.target.value; paint(); };
  forms.onchange = e => { now.form = +e.target.value; paint(); };
  hues.querySelector(`#hue-${now.hue}`).checked = true; forms.querySelector(`#form-${now.form}`).checked = true;
  paint();
  return { el: [show, field('ชื่อเล่น', name), hues, forms, taken], name, was: v.name, get: () => ({ name: name.value.trim(), hue: now.hue, form: now.form }) };
};
const PRIVACY = [
  ['เพื่อนในกลุ่มเห็น', 'ชื่อเล่นกับต้นไม้ของคุณ สิ่งที่คุณเพิ่มหรือแก้ รวมถึงชุดการ์ดที่คุณทำ เวลาอ่านรวมแต่ละสัปดาห์ ตอนที่คุณกำลังจับเวลา จำนวนโจทย์ที่ทำและที่ทำถูก คะแนนในสนามสอบของกลุ่ม และคะแนนในชุดสอบกลาง ทั้งรอบแรก รอบล่าสุด เวลาที่ใช้ และจำนวนข้อที่เคยทำมาก่อน'],
  ['ไม่ขึ้นให้เพื่อนเห็น', 'งานที่ติ๊กว่าทำแล้ว วิชาที่กำลังอ่าน สมุดข้อผิดว่าผิดข้อไหน คิวทบทวนการ์ด ชุดการ์ดเก่าที่คุณยังไม่ได้กดแบ่ง และผลสอบคนเดียว'],
  ['เจ้าของเว็บ', 'อ่านประวัติของกลุ่มได้คนเดียว ว่าใครเพิ่ม แก้ หรือลบอะไร เมื่อไร เปลี่ยนชื่อเล่นของคุณในกลุ่มได้ เห็นอีเมล Google ของคุณและเครื่องที่คุณเปิดแจ้งเตือนไว้ และใช้ส่งประกาศถึงกลุ่มทางอีเมล ซึ่งเพื่อนที่ได้รับจะเห็นอีเมลของกัน และในฐานะคนดูแลฐานข้อมูล เปิดดูข้อมูลทุกอย่างในระบบได้ รวมถึงของส่วนตัว'],
];
const privacyBox = () => h('dl', { class: 'privacy' }, PRIVACY.map(([a, b]) => h('div', {}, h('dt', {}, a), h('dd', {}, b))));

/* ---------- หน้ากลุ่ม ---------- */
let picker = null;
const renameForm = id => { // เจ้าของเว็บเท่านั้น ฐานข้อมูลกันไว้อีกชั้น
  const p = people.get(id), name = h('input', { id: 'crew-name', required: true, maxlength: 20, autocomplete: 'off', value: p.v.name });
  const d = sheet('เปลี่ยนชื่อ ' + p.v.name, h('form', { onsubmit: async e => {
    e.preventDefault();
    const old = people.get(id), v = { name: name.value.trim(), hue: old.v.hue, form: old.v.form }, ops = [];
    d.err.textContent = '';
    if (!old.ok) { d.close(); return toast(`${old.v.name} ไม่ได้อยู่ในกลุ่มแล้ว`); }
    if (!v.name) { d.err.textContent = 'ใส่ชื่อก่อน'; return; }
    if (v.name === old.v.name) { d.close(); return toast('ยังไม่มีอะไรเปลี่ยน'); }
    if (crew().some(x => x.id !== id && nickOf(x.v.name) === nickOf(v.name))) { d.err.textContent = 'มีคนในกลุ่มใช้ชื่อนี้แล้ว ลองเติมอะไรต่อท้าย'; return; }
    const log = entry(ops, 'members', id, null, null, 'join', old.log, v, 'name');
    ops.push(['update', 'members/' + id, { ok: true, v, up: Cloud.NOW, log }]);
    if (await send(ops)) { d.close(); toast(`เปลี่ยนชื่อ ${old.v.name} เป็น ${v.name} แล้ว`); }
  } }, field('ชื่อที่ทุกคนจะเห็น', name), h('p', { class: 'when' }, 'เปลี่ยนให้ทันทีทุกหน้าของทุกคน เวลาอ่าน คะแนน และงานที่เขากรอกไว้ยังอยู่ครบ'), planter()?.id === id && h('p', { class: 'when', id: 'crew-pine' }, 'ต้นสับปะรดของเขาผูกกับชื่อนี้ ถ้าเปลี่ยน ต้นจะหายจากหน้าเว็บจนกว่าจะเปลี่ยนชื่อกลับ'), h('div', { class: 'btns' }, h('button', { class: 'main' }, 'เปลี่ยนชื่อ'))));
  name.focus(); name.select();
};
const renderClub = () => {
  const my = people.get(me.uid);
  if (!picker && my) {
    picker = plantPicker(my.v);
    $('me-form').replaceChildren(...picker.el, h('div', { class: 'btns' }, h('button', { class: 'main' }, 'บันทึกต้นของฉัน')));
  }
  if (picker && my && picker.was !== my.v.name) { // เจ้าของเพิ่งเปลี่ยนชื่อให้ ช่องชื่อต้องตามด้วย ไม่งั้นกดบันทึกต้นแล้วชื่อเก่าจะกลับมา
    if (picker.name.value.trim() === picker.was) picker.name.value = my.v.name;
    picker.was = my.v.name;
  }
  $('asks').replaceChildren(...[...asks.values()].map(askRow));
  $('asks-box').hidden = !asks.size;
  put('crew-n', `สมาชิก ${crew().length} คน`);
  $('crew').replaceChildren(...crew().map(p => {
    const out = isOwner() && p.id !== me.uid && h('button', { class: 'small', id: 'out-' + p.id }, 'เอาออก');
    if (out) out.onclick = sure(out, async () => { const ops = [], log = entry(ops, 'members', p.id, null, null, 'out', p.log, p.v); ops.push(['update', 'members/' + p.id, { ok: false, v: p.v, up: Cloud.NOW, log }]); if (await send(ops)) { dropMail(p.id); toast(`เอา ${p.v.name} ออกจากกลุ่มแล้ว สิ่งที่เขาเพิ่มไว้ยังอยู่`); } }, 'กดอีกครั้งเพื่อยืนยัน');
    const pen = out && h('button', { class: 'small', id: 'name-' + p.id, 'aria-label': 'เปลี่ยนชื่อ ' + p.v.name, onclick: () => renameForm(p.id) }, 'แก้ชื่อ');
    return h('li', {}, face(p.id), h('div', {}, h('b', {}, p.v.name, p.id === me.uid ? ' (คุณ)' : ''), h('span', { class: 'when' }, `${club?.owner === p.id ? 'เจ้าของเว็บ ' : ''}เข้ากลุ่ม ${shortDay(iso(new Date(p.at)))}`)), pen, out);
  }));
  put('club-mail', me.email ? `ล็อกอินด้วย ${me.email}` : '');
  $('club-tell-box').hidden = !isOwner(); renderRules(); renderRing();
  $('club-goal').hidden = !isOwner(); put('club-goal-n', `ตอนนี้ตั้งไว้ ${club?.v.goal ?? 50} ชม. ต่อสัปดาห์`);
};
$('me-form').onsubmit = async e => {
  e.preventDefault();
  const v = picker.get(), old = people.get(me.uid), ops = [];
  if (!v.name) return;
  if (JSON.stringify(v) === JSON.stringify({ name: old.v.name, hue: old.v.hue, form: old.v.form })) return toast('ยังไม่มีอะไรเปลี่ยน');
  const log = entry(ops, 'members', me.uid, null, null, 'me', old.log, v);
  ops.push(['update', 'members/' + me.uid, { v, up: Cloud.NOW, log }]);
  if (await send(ops)) toast(v.name !== old.v.name ? 'เปลี่ยนชื่อแล้ว เจ้าของเว็บยังเห็นชื่อเดิมในประวัติ' : 'เปลี่ยนต้นแล้ว');
};
$('club-goal-set').onclick = goalForm;
$('club-link').onclick = async () => {
  const url = location.origin + location.pathname + '?openExternalBrowser=1'; // ให้ LINE เปิดในเบราว์เซอร์จริง เพราะ Google ไม่ให้ล็อกอินใน LINE
  try { await navigator.clipboard.writeText(url); toast('คัดลอกลิงก์แล้ว ส่งให้เพื่อนได้เลย'); } catch { const d = sheet('ลิงก์สำหรับเพื่อน', [h('p', { class: 'sub' }, 'คัดลอกลิงก์นี้ส่งให้เพื่อน'), h('input', { readonly: true, value: url, onfocus: e => e.target.select(), 'aria-label': 'ลิงก์' })]); d.querySelector('input').focus(); }
};
$('logout').onclick = async () => { reset(); await dropRing(); await Cloud.logout(); location.reload(); };
