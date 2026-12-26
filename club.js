/* ---------- ของใหม่ และเรื่องที่รอจัดการ ---------- */
const asks = new Map(); // คำขอเข้ากลุ่ม เห็นแค่เจ้าของเว็บ
const seenAt = () => keep.me.seen ?? people.get(me.uid)?.at ?? 0;
const QUIET = ['round', 'note']; // note คือของเก่า ไม่มีหน้าแล้ว ข้อมูลยังเก็บไว้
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
  const n = newWarnings().length + freshNews().length + asks.size + flagged().length;
  if (n > bellWas) ringBell(); bellWas = n;
  put('bell-n', n > 99 ? '99+' : String(n)); $('bell-n').hidden = !n;
  $('bell').setAttribute('aria-label', n ? `ของใหม่ ${n} อย่าง` : 'ของใหม่');
};
$('bell').onclick = () => {
  const since = seenAt(), old = wasWarned(), todo = h('div'), list = h('ul', { class: 'news' }), d = sheet('ของใหม่', [todo, list]);
  d.paint = () => {
    const a = [...asks.values()], f = flagged(), all = news().slice(0, 40);
    const w = warnings();
    todo.replaceChildren(...(w.length ? [h('h3', {}, 'ข้อความเตือนส่งงาน'), h('ul', { class: 'news', id: 'bell-warns' }, w.map(y => warnRow(y, 'bwarn', y.at > old)))] : []), ...(a.length || f.length ? [h('h3', {}, 'รอคุณจัดการ'), h('ul', { class: 'news' }, a.map(askRow), f.map(x => h('li', {}, h('span', { class: 'face bad' }, icon('flag')), h('button', { class: 'open', id: 'todo-' + x.id, onclick: () => openThing(x) }, h('span', {}, `มีคนแจ้งว่า${KIND[x.kind]}ผิด `, h('span', { class: 'thing' }, titleOf(x.kind, x.v))), h('span', { class: 'when' }, flagsOf(x).map(([u, w]) => `${nameOf(u)}: ${cutTo(str(w), 60)}`).join(' ')))))), h('h3', {}, 'ที่เพื่อนเพิ่มหรือแก้')] : []));
    list.replaceChildren(...(all.length ? all.map(x => newsRow(x, 'news', x.mod > since)) : [h('li', { class: 'empty' }, 'ยังไม่มีอะไรใหม่')]));
  };
  d.paint();
  const top = Math.max(0, ...news().map(x => x.mod));
  if (top > since || newWarnings().length) send([['merge', mineAt('keep/me'), { seen: Math.max(top, since), warned: now() }]]); // เปิดดูแล้ว ตัวเลขหายไป
};

/* ---------- หน้าบึง: ส่วนล่าง ---------- */
const renderPond = () => {
  drawPond();
  const n = renderRounds($('hero-rounds'));
  $('hero-rounds').hidden = !n;
  put('home-goal', goalText(goalRow($('goal-row'))));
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
const olderLog = async () => {
  if (logBusy) return;
  logBusy = true;
  try {
    const last = Math.min(...[...logsAt.ids].map(id => logs.get(id)?.at ?? Infinity)), { rows } = await Cloud.list('log', { where: [['at', '<', new Date(last)]], order: ['at', 'desc'], limit: 40 });
    for (const e of rows) logs.set(e.id, e);
    await fillPrev(rows); logsAt.add(rows.map(e => e.id)); logMore = rows.length === 40;
  } catch (e) { toast(trouble(e)); }
  logBusy = false; refresh();
};
const LOG_KINDS = [['', 'ทุกอย่าง'], ['task', 'งาน'], ['exam', 'วันสอบ'], ['period', 'ตารางเรียน'], ['question', 'โจทย์'], ['deck', 'การ์ด'], ['room', 'สนามและชุดสอบ'], ['say', 'ความเห็น'], ['people', 'สมาชิกและกลุ่ม']];
const FAMILY = { set: 'room', part: 'task', explain: 'question', subject: 'period', round: 'people' };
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
  const list = [...logsAt.ids].map(id => logs.get(id)).filter(e => e && (!logWho || e.by === logWho) && (!logKind || (e.kind ? FAMILY[e.kind] ?? e.kind : 'people') === logKind)).sort((a, b) => b.at - a.at), groups = [];
  for (const e of list) { // ทำอย่างเดียวกันติด ๆ กันรวมเป็นบรรทัดเดียว
    const g = groups.at(-1), a = g?.[0];
    if (a && a.by === e.by && a.act === e.act && a.kind === e.kind && a.act === 'add' && !['task', 'say', 'room', 'round'].includes(e.kind) && g.at(-1).at - e.at < 6e5) g.push(e); else groups.push([e]);
  }
  let day = '';
  const rows = [];
  for (const g of groups) {
    const d = iso(new Date(g[0].at));
    if (d !== day) { day = d; rows.push(h('li', { class: 'dayhead' }, d === today ? 'วันนี้' : d === plus(today, -1) ? 'เมื่อวาน' : fullDay(toDate(d)))); }
    rows.push(g.length === 1 ? logRow(g[0], 1, true) : h('li', { class: 'group' }, h('details', {}, h('summary', {}, h('ul', { class: 'logs' }, logRow(g[0], g.length, true))), h('ul', { class: 'logs' }, g.map(e => logRow(e, 1, true))))));
  }
  const open = new Set([...$('logs').querySelectorAll('.group details')].map((d, i) => d.open ? i : -1));
  $('logs').replaceChildren(...rows);
  $('logs').querySelectorAll('.group details').forEach((d, i) => { d.open = open.has(i); });
  if (!rows.length) $('logs').append(h('li', { class: 'empty' }, logsAt.ids.size ? 'ไม่มีรายการที่ตรงกันในช่วงที่โหลดมา กดดูย้อนหลังเพื่อค้นต่อ' : 'กำลังโหลด'));
  $('log-more').hidden = !logMore || logsAt.ids.size < 30;
};
$('log-who').onchange = e => { logWho = e.target.value; renderLog(); };
$('log-kind').onchange = e => { logKind = e.target.value; renderLog(); };
$('log-more').onclick = olderLog;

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
  const old = [...items.values()].filter(x => (x.gone && now() - x.gone > MONTH + 36e5) || (x.kind === 'round' && now() - x.v.start > 2 * 864e5 + 6e5)).slice(0, 6);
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

/* ---------- บัวประจำตัว ---------- */
const lotusPicker = v => { // เห็นบัวที่เลือกบานตรงหน้า
  const show = h('div', { class: 'preview', 'aria-hidden': 'true' }), hues = h('fieldset', { class: 'hues' }, h('legend', {}, 'สีบัว')), forms = h('fieldset', { class: 'forms' }, h('legend', {}, 'ทรงบัว')), taken = h('p', { class: 'when', role: 'status' });
  const name = h('input', { id: 'me-name', required: true, maxlength: 20, autocomplete: 'off', value: v.name, placeholder: 'ชื่อที่เพื่อนเรียก' }), now = { ...v };
  const paint = () => {
    show.innerHTML = `<svg viewBox="-110 -90 220 130"><ellipse cx="0" cy="8" rx="92" ry="20" fill="#1f5a50"/><ellipse cx="-18" cy="16" rx="64" ry="13" fill="#2b7061"/>${lotusArt(1, now.hue, now.form)}</svg>`;
    forms.querySelectorAll('svg').forEach((s, i) => { s.innerHTML = faceArt(now.hue, i).replace(/^<svg[^>]*>|<\/svg>$/g, ''); });
    const twin = crew().find(p => p.id !== me?.uid && p.v.hue === now.hue && p.v.form === now.form);
    put(taken, twin ? `บัวแบบนี้เหมือนของ ${twin.v.name}` : '');
  };
  hues.insertAdjacentHTML('beforeend', HUES.map(([n, , c], i) => `<label><input type="radio" name="hue" id="hue-${i}" value="${i}" aria-label="${n}"><span style="background:${c}"></span></label>`).join(''));
  forms.insertAdjacentHTML('beforeend', FORMS.map(([n], i) => `<label><input type="radio" name="form" id="form-${i}" value="${i}"><svg viewBox="-62 -76 124 108" aria-hidden="true"></svg><span>${n}</span></label>`).join(''));
  hues.onchange = e => { now.hue = +e.target.value; paint(); };
  forms.onchange = e => { now.form = +e.target.value; paint(); };
  hues.querySelector(`#hue-${now.hue}`).checked = true; forms.querySelector(`#form-${now.form}`).checked = true;
  paint();
  return { el: [show, field('ชื่อเล่น', name), hues, forms, taken], get: () => ({ name: name.value.trim(), hue: now.hue, form: now.form }) };
};
const PRIVACY = [
  ['เพื่อนในกลุ่มเห็น', 'ชื่อเล่นกับบัวของคุณ สิ่งที่คุณเพิ่มหรือแก้ เวลาอ่านรวมแต่ละสัปดาห์ ตอนที่คุณกำลังจับเวลา จำนวนโจทย์ที่ทำและที่ทำถูก คะแนนในสนามสอบของกลุ่ม และคะแนนในชุดสอบกลาง ทั้งรอบแรก รอบล่าสุด เวลาที่ใช้ และจำนวนข้อที่เคยทำมาก่อน'],
  ['ไม่ขึ้นให้เพื่อนเห็น', 'งานที่ติ๊กว่าส่งแล้ว วิชาที่กำลังอ่าน สมุดข้อผิดว่าผิดข้อไหน คิวทบทวนการ์ด การ์ดที่ไม่ได้แบ่ง และผลสอบคนเดียว'],
  ['เจ้าของเว็บ', 'อ่านประวัติของกลุ่มได้คนเดียว ว่าใครเพิ่ม แก้ หรือลบอะไร เมื่อไร เห็นอีเมล Google ของคุณตอนกดรับ และในฐานะคนดูแลฐานข้อมูล เปิดดูข้อมูลทุกอย่างในระบบได้ รวมถึงของส่วนตัว'],
];
const privacyBox = () => h('dl', { class: 'privacy' }, PRIVACY.map(([a, b]) => h('div', {}, h('dt', {}, a), h('dd', {}, b))));

/* ---------- หน้ากลุ่ม ---------- */
let picker = null;
const renderClub = () => {
  const my = people.get(me.uid);
  if (!picker && my) {
    picker = lotusPicker(my.v);
    $('me-form').replaceChildren(...picker.el, h('div', { class: 'btns' }, h('button', { class: 'main' }, 'บันทึกบัวของฉัน')));
  }
  $('asks').replaceChildren(...[...asks.values()].map(askRow));
  $('asks-box').hidden = !asks.size;
  put('crew-n', `สมาชิก ${crew().length} คน`);
  $('crew').replaceChildren(...crew().map(p => {
    const out = isOwner() && p.id !== me.uid && h('button', { class: 'small', id: 'out-' + p.id }, 'เอาออก');
    if (out) out.onclick = sure(out, async () => { const ops = [], log = entry(ops, 'members', p.id, null, null, 'out', p.log, p.v); ops.push(['update', 'members/' + p.id, { ok: false, v: p.v, up: Cloud.NOW, log }]); if (await send(ops)) toast(`เอา ${p.v.name} ออกจากกลุ่มแล้ว สิ่งที่เขาเพิ่มไว้ยังอยู่`); }, 'กดอีกครั้งเพื่อยืนยัน');
    return h('li', {}, face(p.id), h('div', {}, h('b', {}, p.v.name, p.id === me.uid ? ' (คุณ)' : ''), h('span', { class: 'when' }, `${club?.owner === p.id ? 'เจ้าของเว็บ ' : ''}เข้ากลุ่ม ${shortDay(iso(new Date(p.at)))}`)), out);
  }));
  put('club-mail', me.email ? `ล็อกอินด้วย ${me.email}` : '');
  $('club-goal').hidden = !isOwner(); put('club-goal-n', `ตอนนี้ตั้งไว้ ${club?.v.goal ?? 50} ชม. ต่อสัปดาห์`);
};
$('me-form').onsubmit = async e => {
  e.preventDefault();
  const v = picker.get(), old = people.get(me.uid), ops = [];
  if (!v.name) return;
  if (JSON.stringify(v) === JSON.stringify({ name: old.v.name, hue: old.v.hue, form: old.v.form })) return toast('ยังไม่มีอะไรเปลี่ยน');
  const log = entry(ops, 'members', me.uid, null, null, 'me', old.log, v);
  ops.push(['update', 'members/' + me.uid, { v, up: Cloud.NOW, log }]);
  if (await send(ops)) toast(v.name !== old.v.name ? 'เปลี่ยนชื่อแล้ว เจ้าของเว็บยังเห็นชื่อเดิมในประวัติ' : 'เปลี่ยนบัวแล้ว');
};
$('club-goal-set').onclick = goalForm;
$('club-link').onclick = async () => {
  const url = location.origin + location.pathname + '?openExternalBrowser=1'; // ให้ LINE เปิดในเบราว์เซอร์จริง เพราะ Google ไม่ให้ล็อกอินใน LINE
  try { await navigator.clipboard.writeText(url); toast('คัดลอกลิงก์แล้ว ส่งให้เพื่อนได้เลย'); } catch { const d = sheet('ลิงก์สำหรับเพื่อน', [h('p', { class: 'sub' }, 'คัดลอกลิงก์นี้ส่งให้เพื่อน'), h('input', { readonly: true, value: url, onfocus: e => e.target.select(), 'aria-label': 'ลิงก์' })]); d.querySelector('input').focus(); }
};
$('logout').onclick = async () => { reset(); await Cloud.logout(); location.reload(); };
