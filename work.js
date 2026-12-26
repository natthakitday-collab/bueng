/* ---------- งานส่ง: แถวในรายการ ---------- */
const byDate = (a, b) => a.v.date.localeCompare(b.v.date) || (a.v.time || '99').localeCompare(b.v.time || '99') || a.at - b.at;
const tasks = () => cached('tasks', () => [...kinds('task')].sort(byDate));
const exams = () => cached('exams', () => [...kinds('exam')].sort(byDate));
const sent = id => !!keep.ticks[id]; // ติ๊กของตัวเอง ไม่มีใครเห็น
const inDays = date => { const n = daysTo(date); return n < 0 ? `เลยกำหนด ${-n} วัน` : n === 0 ? 'วันนี้' : n === 1 ? 'พรุ่งนี้' : `อีก ${n} วัน`; };
const dueText = v => [inDays(v.date), dayText(v.date), v.time && `ก่อน\u00a0${v.time}\u00a0น.`].filter(Boolean).join(' ');

const tickBox = (x, spot, big) => { // ติ๊กแล้วต้นของตัวเองบาน
  const v = people.get(me.uid)?.v, box = h('input', { type: 'checkbox', id: `${spot}-tick-${x.id}`, 'aria-label': `ติ๊กทำงานแล้ว ${x.v.subject}` }), art = h('span', { class: 'tick' });
  art.innerHTML = `<svg viewBox="-60 -64 120 78" aria-hidden="true">${lotusArt(0, v?.hue, v?.form, { top: true, few: true })}</svg>`;
  box.checked = sent(x.id);
  let wait;
  box.onchange = () => { // รอให้บัวบานจบก่อนรายการจะขยับ
    clearTimeout(wait);
    wait = setTimeout(async () => {
      const on = box.checked;
      if (on !== sent(x.id) && await remember('ticks', x.id, on || undefined) && on && !big) toast('ติ๊กว่าทำงานแล้ว เห็นแค่คุณ', { label: 'เอาออก', run: () => remember('ticks', x.id) });
    }, calm.matches ? 0 : 750);
  };
  return h('label', { class: 'tickbox', title: 'ติ๊กเมื่อทำงานนี้แล้ว (เห็นแค่คุณ)' }, box, art, h('span', { class: 'said' }, h('span', { class: 'no' }, h('span', {}, 'ติ๊ก'), h('span', {}, 'ทำงานแล้ว')), h('span', { class: 'yes' }, 'ทำงานแล้ว'), big && h('span', { class: 'when' }, ' เห็นแค่คุณ')));
};
const count = (name, text, label) => h('span', { title: label, 'aria-label': label }, icon(name), text);
const taskRow = (x, spot, when = dueText(x.v)) => {
  const late = daysTo(x.v.date) < 0 && !sent(x.id), talk = under(x.id, 'say').length, parts = under(x.id, 'part'), fin = parts.filter(p => p.v.done).length;
  return h('li', { class: 'task' + (sent(x.id) ? ' sent' : '') }, tickBox(x, spot),
    h('button', { class: 'open', id: `${spot}-open-${x.id}`, onclick: () => openTask(x.id) },
      h('span', {}, chip(x.v.subject), when && h('span', { class: 'when' + (late ? ' late' : '') }, when)),
      x.v.detail && h('span', { class: 'text' }, cutTo(x.v.detail, 160)),
      h('span', { class: 'meta' }, face(x.by), h('span', {}, `กรอกโดย ${nameOf(x.by)} ${ago(x.at)}`),
        x.v.imgs.length > 0 && count('photo', String(x.v.imgs.length), `รูป ${x.v.imgs.length} รูป`), talk > 0 && count('talk', String(talk), `ความเห็น ${talk} ข้อความ`),
        parts.length > 0 && count('parts', `${fin}/${parts.length}`, `งานย่อยเสร็จ ${fin} จาก ${parts.length}`), flagsOf(x).length > 0 && h('span', { class: 'bad' }, icon('flag'), 'มีคนแจ้งว่าผิด'))),
    spot !== 'home' && can(x) && h('div', { class: 'acts' }, actsOf(x, { edit: () => taskForm(x), spot, log: false })));
};

/* ---------- รายละเอียดงาน: รูป แบ่งงาน ถามตอบ ---------- */
const partRow = p => {
  const self = p.v.who === me.uid, free = !p.v.who;
  const set = patch => { // ของตัวเองหรือที่ยังว่าง ใครก็รับได้ นอกนั้นต้องเป็นคนกรอกหรือเจ้าของเว็บ
    const cur = items.get(p.id), v = { ...cur.raw, ...patch }, own = ['', me.uid].includes(cur.raw.who) && ['', me.uid].includes(v.who), ops = [];
    change(ops, cur, own ? 'part' : 'edit', own ? { v } : { v, flags: {} });
    return send(ops);
  };
  const box = h('input', { type: 'checkbox', id: 'part-' + p.id, disabled: !(self || free || can(p)), 'aria-label': `${p.v.text} เสร็จแล้ว` });
  box.checked = p.v.done;
  box.onchange = () => set({ done: box.checked, ...(free && box.checked && { who: me.uid }) });
  const pick = can(p) && h('select', { id: 'part-who-' + p.id, 'aria-label': 'คนทำ ' + p.v.text, onchange: e => set({ who: e.target.value }) }, h('option', { value: '' }, 'ยังไม่มีคนรับ'), crew().map(c => h('option', { value: c.id }, c.v.name)));
  if (pick) pick.value = p.v.who;
  const del = can(p) && h('button', { type: 'button', class: 'x', id: 'part-del-' + p.id, 'aria-label': 'ลบ ' + p.v.text }, '✕');
  if (del) del.onclick = sure(del, () => trash(items.get(p.id)), 'ลบ?');
  return h('li', { class: p.v.done ? 'done' : '' }, box, h('label', { for: 'part-' + p.id }, p.v.text),
    pick || (!free && h('span', { class: 'by' }, face(p.v.who), nameOf(p.v.who))),
    free && !pick ? h('button', { type: 'button', class: 'small', id: 'part-take-' + p.id, onclick: () => set({ who: me.uid }) }, 'รับทำ') : self && !p.v.done && !pick && h('button', { type: 'button', class: 'small', id: 'part-back-' + p.id, onclick: () => set({ who: '' }) }, 'คืนงาน'), del);
};
const talkRow = x => {
  const del = can(x) && h('button', { type: 'button', class: 'link', id: 'say-del-' + x.id }, 'ลบ');
  if (del) del.onclick = sure(del, () => trash(items.get(x.id)));
  return h('li', {}, face(x.by), h('div', {}, h('p', { class: 'when' }, h('b', {}, nameOf(x.by)), ' ', ago(x.at), ' ', del), h('p', { class: 'text' }, x.v.text)));
};
const openTask = id => {
  if (!items.get(id)) return toast('งานนี้ไม่อยู่แล้ว');
  const info = h('div'), parts = h('ul', { class: 'parts' }), talks = h('ul', { class: 'talks' }), more = h('div');
  const pText = h('input', { id: 'p-text', maxlength: 200, autocomplete: 'off', placeholder: 'เช่น ทำสไลด์หน้า 1 ถึง 5', 'aria-label': 'งานย่อย' });
  const pWho = h('select', { id: 'p-who', 'aria-label': 'ใครทำ' }, h('option', { value: '' }, 'ยังไม่ระบุคน'), crew().map(c => h('option', { value: c.id }, c.v.name)));
  const sText = h('input', { id: 's-text', maxlength: 1000, autocomplete: 'off', placeholder: 'ถามหรือบอกเพื่อนเรื่องงานนี้', 'aria-label': 'ข้อความ' });
  const add = (kind, input, v) => async e => {
    e.preventDefault();
    const text = input.value.trim(), ops = [];
    if (!text) return;
    addItem(ops, kind, { text, ...v?.() }, { of: id });
    input.value = '';
    if (!await send(ops)) input.value = text;
    d.dirty = false;
  };
  more.append(h('h3', {}, 'แบ่งงานกันทำ'), parts, h('form', { class: 'row', onsubmit: add('part', pText, () => ({ who: pWho.value, done: false })) }, pText, pWho, h('button', {}, 'เพิ่ม')),
    h('h3', {}, 'ถามตอบ'), talks, h('form', { class: 'row', onsubmit: add('say', sText) }, sText, h('button', { class: 'main' }, 'ส่ง')));
  const d = sheet('', [info, more], { wide: true });
  let sig = '';
  d.paint = () => {
    const x = items.get(id);
    if (!x) return d.close();
    d.head.replaceChildren(chip(x.v.subject), ' ', x.gone ? 'ถูกลบแล้ว' : inDays(x.v.date));
    more.hidden = !!x.gone;
    const pics = sig === x.id + x.v.imgs ? info.querySelector('.pics') : x.v.imgs.length > 0 && h('div', { class: 'pics' }, x.v.imgs.map((p, i) => thumb(p, `ดูรูปที่ ${i + 1} แบบใหญ่`)));
    sig = x.id + x.v.imgs;
    info.replaceChildren(...[h('p', { class: 'due' }, `ส่ง ${fullDay(toDate(x.v.date))}${x.v.time ? ` ก่อน ${x.v.time} น.` : ''}`), x.v.detail && h('p', { class: 'text' }, x.v.detail), pics,
      !x.gone && h('p', { class: 'when', id: 'd-warn' }, x.v.warn.length ? `เตือนทุกคน ${warnText(x.v.warn)}` : 'ไม่มีข้อความเตือน'), byline(x), x.gone && h('p', { class: 'late' }, `ลบโดย ${nameOf(x.ed)} ${ago(x.mod)}`), flagBox(x), !x.gone && tickBox(x, 'd', true),
      h('div', { class: 'btns' }, x.gone ? can(x) && h('button', { type: 'button', class: 'small', onclick: () => restore(id) }, 'กู้คืน') : actsOf(x, { edit: () => taskForm(items.get(id)), closed: () => d.close() }))].filter(Boolean));
    const ps = under(id, 'part'), ts = under(id, 'say');
    parts.replaceChildren(...(ps.length ? ps.map(partRow) : [h('li', { class: 'empty' }, 'งานกลุ่มใส่งานย่อยไว้ตรงนี้ แล้วเลือกว่าใครทำ')]));
    talks.replaceChildren(...ts.map(talkRow));
  };
  d.paint();
};

/* ---------- เตือนก่อนส่ง ---------- */
const soonTasks = () => { const end = plus(today, 14); return tasks().filter(x => x.v.date <= end); };
const wasWarned = () => Math.max(keep.me.warned ?? 0, S.heard ?? 0); // เวลาที่กดรับทราบล่าสุด จำในเครื่องด้วย เผื่อปิดหน้าก่อนบันทึกถึง
// งานที่ถึงวันเตือนแล้วและยังไม่ติ๊กส่ง งานที่เพิ่งเพิ่มหลังวันเตือนไม่นับ เพราะขึ้นในของใหม่อยู่แล้ว
const warnings = () => soonTasks().filter(x => x.v.date >= today && !sent(x.id)).flatMap(x => {
  const n = Math.min(...x.v.warn.filter(n => n >= daysTo(x.v.date))), date = isFinite(n) && plus(x.v.date, -n);
  return date && date > iso(new Date(x.at)) ? [{ x, at: +toDate(date) }] : [];
}).sort((a, b) => byDate(a.x, b.x));
const newWarnings = () => warnings().filter(w => w.at > wasWarned());
const heard = () => { S.heard = now(); save(); badgeBell(); return send([['merge', mineAt('keep/me'), { warned: S.heard }]]); };
const warnRow = ({ x, at }, spot, fresh) => h('li', { class: fresh ? 'new' : '' }, face(x.by), h('button', { class: 'open', id: `${spot}-${x.id}`, onclick: () => openTask(x.id) },
  h('span', {}, h('b', {}, `${inDays(x.v.date)}ต้องส่งงาน${x.v.subject}`), x.v.detail && ' ' + cutTo(x.v.detail, 90)), h('span', { class: 'when' }, `ส่ง${fullDay(toDate(x.v.date))}${x.v.time ? ` ก่อน ${x.v.time} น.` : ''}`)));
const warnBox = $('warns');
let warnSig = '';
const showWarnings = () => { // ข้อความเด้งตอนเปิดเว็บ ไม่ขึ้นระหว่างสอบ
  const on = ready && !S.exam, tell = on ? newNotices() : [], list = on ? newWarnings() : [], ask = on && askRing(), sig = [...tell.map(x => x.id + nameOf(x.by)), ...list.map(w => w.x.id + w.x.mod + w.at), ask, ring].join() + today;
  warnBox.hidden = !list.length && !tell.length && !ask;
  if (warnBox.hidden || sig === warnSig) return;
  warnSig = sig;
  if (!tell.length && !list.length) return warnBox.replaceChildren(h('div', { class: 'cap', 'data-k': 'due' }, h('b', {}, icon('bell')), h('div', {}, h('h2', {}, 'เปิดแจ้งเตือนไหม'), h('p', {}, 'จะได้ไม่พลาดประกาศของกลุ่ม'))),
    h('p', { class: 'text' }, 'ประกาศจะเด้งบนเครื่องนี้ แม้ไม่ได้เปิดเว็บ'), h('div', { class: 'btns' }, ringBtn(), h('button', { class: 'small', id: 'ask-later', onclick: ringLater }, 'ไว้ทีหลัง')));
  warnBox.replaceChildren(...[h('div', { class: 'cap', 'data-k': 'due' }, h('b', {}, icon('bell')), h('div', {}, h('h2', {}, tell.length ? 'ประกาศ' : 'ข้อความเตือน'), h('p', {}, tell.length ? `จาก ${nameOf(tell[0].by)} ${ago(tell[0].at)}` : list.length > 1 ? `มี ${list.length} งานใกล้ส่ง` : 'มีงานใกล้ส่ง'))),
    ...tell.slice(0, 3).map(x => h('p', { class: 'text notice' }, linked(x.v.text))), tell.length > 3 && h('p', { class: 'when' }, `และอีก ${tell.length - 3} ประกาศ ดูได้ที่กระดิ่ง`), tell.length > 0 && list.length > 0 && h('h3', {}, 'งานใกล้ส่ง'),
    list.length > 0 && h('ul', { class: 'news' }, list.slice(0, 3).map(w => warnRow(w, 'warn')), list.length > 3 && h('li', { class: 'empty' }, `และอีก ${list.length - 3} งาน ดูได้ที่กระดิ่ง`)),
    h('div', { class: 'btns' }, h('button', { class: 'main small', id: 'warn-ok', onclick: () => { warnBox.hidden = true; heard(); } }, 'รับทราบ'), tell.length > 0 && ring === 'off' && h('button', { class: 'small', id: 'warn-ring', onclick: openRing }, 'ให้เด้งบนเครื่องนี้'))].filter(Boolean));
};
const warnPick = value => { // เลือกว่าจะเตือนไหม และเตือนวันไหนบ้าง
  const on = h('input', { type: 'checkbox', id: 'f-warn' }), days = h('div', { class: 'picks' }, [14, 7, 5, 3, 2, 1, 0].map(n => h('label', {}, h('input', { type: 'checkbox', id: 'f-warn-' + n, value: String(n) }), h('span', {}, n ? `${n} วัน` : 'วันส่ง'))));
  const boxes = [...days.querySelectorAll('input')], note = h('p', { class: 'when' }), get = () => on.checked ? boxes.filter(b => b.checked).map(b => +b.value) : [];
  const paint = () => { days.hidden = !on.checked; put(note, on.checked ? `${warnText(get()) === 'ไม่เตือน' ? 'เลือกอย่างน้อย 1 วัน' : `ทุกคนที่ยังไม่ติ๊กส่งจะได้ข้อความ ${warnText(get())}`}` : 'ไม่มีข้อความเตือนงานนี้'); };
  on.checked = value.length > 0;
  for (const b of boxes) b.checked = (value.length ? value : WARN).includes(+b.value);
  on.onchange = paint; days.onchange = () => { if (!boxes.some(b => b.checked)) { on.checked = false; for (const b of boxes) b.checked = WARN.includes(+b.value); } paint(); };
  paint();
  return { get, el: h('fieldset', { class: 'warnset' }, h('legend', {}, 'ข้อความเตือน'), h('label', { class: 'check' }, on, 'เตือนทุกคนในกลุ่มก่อนส่ง'), days, note) };
};

/* ---------- ฟอร์มงาน ---------- */
const classDays = subject => kinds('period').filter(p => p.v.subject === subject);
const nextClass = subject => { // คาบถัดไปของวิชานี้ นับจากพรุ่งนี้
  const list = classDays(subject);
  for (let n = 1; n <= 7 && list.length; n++) {
    const date = plus(today, n), hit = list.filter(p => p.v.day === (toDate(date).getDay() || 7)).sort((a, b) => a.v.from.localeCompare(b.v.from))[0];
    if (hit) return { date, time: hit.v.from };
  }
};
const colorPick = (value, onpick) => {
  const box = h('fieldset', { class: 'colors', onchange: e => onpick?.(+e.target.value) }, h('legend', {}, 'สีของวิชานี้'));
  box.insertAdjacentHTML('beforeend', COLORS.map(([name, hex], i) => `<label><input type="radio" name="color" id="color-${i}" value="${i}" aria-label="${name}"><span style="background:${hex}"></span></label>`).join(''));
  box.set = i => { const r = box.querySelector(`#color-${i}`); if (r) r.checked = true; };
  box.get = () => +(box.querySelector(':checked')?.value ?? 7);
  box.set(value);
  return box;
};
const subjectBox = (name, onchange) => { // ช่องวิชา วิชาใหม่เลือกสีได้เลย
  let touched = false;
  const input = h('input', { id: 'f-subject', list: 'subjects', required: true, maxlength: 40, autocomplete: 'off', value: name ?? '' }), colors = colorPick(0, () => { touched = true; });
  const sync = () => {
    const s = input.value.trim(), known = subjectMap().get(s);
    colors.hidden = !s || (known && !can(known));
    if (known) { touched = false; colors.set(known.v.color); } else if (!touched) colors.set(freeColor());
    onchange?.(s);
  };
  input.oninput = sync;
  return { input, colors, sync, name: () => input.value.trim(), write: ops => {
    const s = input.value.trim(), known = subjectMap().get(s), color = colors.get();
    if (!known) useSubject(ops, s, color); else if (known.v.color !== color && can(known)) change(ops, known, 'edit', { v: { ...known.raw, color }, flags: {} });
  } };
};
const taskForm = (x, init = {}) => {
  const v = x?.v ?? { detail: '', date: '', time: '', imgs: [], warn: WARN, ...init }, warn = warnPick(v.warn), hint = h('div', { class: 'dup', role: 'status' });
  const detail = h('textarea', { id: 'f-detail', rows: 3, maxlength: 1000, value: v.detail }), date = h('input', { type: 'date', id: 'f-date', required: true, value: v.date }), time = h('input', { type: 'time', id: 'f-time', value: v.time });
  const next = h('button', { type: 'button', class: 'small', id: 'f-next', hidden: true }), pics = picBox(v.imgs, 4), save = h('button', { class: 'main' }, 'บันทึก');
  const look = () => { // มีงานวิชาเดียวกัน ส่งวันเดียวกันอยู่แล้วหรือยัง
    const s = subject.name(), hits = tasks().filter(t => t.id !== x?.id && t.v.subject === s && t.v.date === date.value), when = nextClass(s);
    next.hidden = !when;
    if (when) { put(next, `ส่งคาบหน้า ${dayText(when.date)}${when.time ? ` ${when.time} น.` : ''}`); next.onclick = () => { date.value = when.date; time.value = when.time; d.dirty = true; look(); }; }
    hint.replaceChildren(...(hits.length ? [h('p', {}, `มีงาน${s}ที่ส่งวันนี้อยู่แล้ว ดูก่อนว่าซ้ำไหม`), ...hits.map(t => h('button', { type: 'button', class: 'small', onclick: () => openTask(t.id) }, `${t.v.detail ? cutTo(t.v.detail, 40) : 'ไม่มีรายละเอียด'} (${nameOf(t.by)})`))] : []));
  };
  const subject = subjectBox(x?.v.subject ?? init.subject, look);
  date.onchange = look;
  const d = sheet(x ? 'แก้งาน' : 'เพิ่มงาน', h('form', { onsubmit: async e => {
    e.preventDefault();
    if (!subject.name()) return say('ใส่ชื่อวิชาก่อน');
    const id = x?.id ?? Cloud.newId(), ops = [], list = pics.list, data = { subject: subject.name(), detail: detail.value.trim(), date: date.value, time: time.value, imgs: list.map(p => p.id) };
    if (warn.get().join() !== WARN.join()) data.warn = warn.get(); // ค่าปกติไม่ต้องเขียน
    subject.write(ops);
    for (const p of list) if (p.data) addPic(ops, p, id);
    for (const old of v.imgs) if (!data.imgs.includes(old)) ops.push(['del', 'images/' + old]);
    if (!x) addItem(ops, 'task', data, { id }); else if (!revise(ops, x, data)) return;
    save.disabled = true;
    const ok = await send(ops);
    save.disabled = false;
    if (!ok) { if (data.warn && d.querySelector('.err').textContent === TROUBLE['permission-denied']) say(isOwner() ? 'บันทึกวันเตือนแบบนี้ไม่ได้ ต้องวางกติกาใหม่จากไฟล์ firestore.rules ใน Firebase ก่อน ระหว่างนี้ใช้ 7 กับ 3 วันได้' : 'วันเตือนแบบนี้ยังใช้ไม่ได้ รอเจ้าของเว็บเปิดใช้ก่อน ระหว่างนี้ใช้ 7 กับ 3 วันได้'); return; }
    view = monthOf(toDate(data.date));
    d.close(); toast(x ? 'แก้งานแล้ว' : 'เพิ่มงานแล้ว ทุกคนในกลุ่มเห็นแล้ว'); refresh();
  } }, field('วิชา', subject.input), subject.colors, field('รายละเอียด', detail),
    h('div', { class: 'two' }, field('วันส่ง', date), field('เวลาส่ง (ไม่ใส่ก็ได้)', time)), next, hint, warn.el, pics.el, h('div', { class: 'btns' }, save, h('button', { type: 'button', onclick: () => d.close() }, 'ยกเลิก'))), { wide: true });
  d.addEventListener('paste', e => { if (e.clipboardData.files.length) { e.preventDefault(); d.dirty = true; pics.take(e.clipboardData.files); } });
  subject.sync();
  (x ? detail : subject.input).focus();
};

/* ---------- วันสอบ ---------- */
const openExam = x => {
  const info = h('div'), d = sheet('', info);
  d.paint = () => {
    const e = items.get(x.id);
    if (!alive(e)) return d.close();
    put(d.head, 'สอบ ' + e.v.name);
    info.replaceChildren(...[h('p', { class: 'due' }, `${fullDay(toDate(e.v.date))}${e.v.time ? ` ${e.v.time} น.` : ''} (${inDays(e.v.date).replace('เลยกำหนด', 'ผ่านมาแล้ว')})`), byline(e), flagBox(e), h('div', { class: 'btns' }, actsOf(e, { edit: () => examForm(items.get(x.id)), closed: () => d.close() }))].filter(Boolean));
  };
  d.paint();
};
const examForm = x => {
  const name = h('input', { id: 'x-name', required: true, maxlength: 60, autocomplete: 'off', value: x?.v.name ?? '', placeholder: 'เช่น กลางภาค คณิต' }), date = h('input', { type: 'date', id: 'x-date', required: true, value: x?.v.date ?? '' }), time = h('input', { type: 'time', id: 'x-time', value: x?.v.time ?? '' });
  const d = sheet(x ? 'แก้วันสอบ' : 'เพิ่มวันสอบ', h('form', { onsubmit: async e => {
    e.preventDefault();
    const v = { name: name.value.trim(), date: date.value, time: time.value }, ops = [];
    if (!v.name) return;
    if (!x) addItem(ops, 'exam', v); else if (!revise(ops, x, v)) return;
    if (await send(ops)) { d.close(); toast(x ? 'แก้วันสอบแล้ว' : 'เพิ่มวันสอบแล้ว ทุกคนเห็นวันนับถอยหลังนี้'); }
  } }, field('สอบอะไร', name), h('div', { class: 'two' }, field('วันสอบ', date), field('เวลา (ไม่ใส่ก็ได้)', time)), h('div', { class: 'btns' }, h('button', { class: 'main' }, 'บันทึก'), h('button', { type: 'button', onclick: () => d.close() }, 'ยกเลิก'))));
  name.focus();
};

/* ---------- ปฏิทิน ---------- */
let workTab = 'cal', view = null;
const monthOf = d => new Date(d.getFullYear(), d.getMonth(), 1);
const openDay = key => {
  const list = h('ul', { class: 'tasks' }), d = sheet(fullDay(toDate(key)), [list, h('div', { class: 'btns' }, h('button', { class: 'main', onclick: () => taskForm(null, { date: key }) }, 'เพิ่มงานส่งวันนี้'))]);
  d.paint = () => {
    const rows = [...exams().filter(x => x.v.date === key).map(x => h('li', { class: 'task' }, h('button', { class: 'open', id: 'day-exam-' + x.id, onclick: () => openExam(x) }, h('span', {}, h('span', { class: 'chip moonchip' }, 'สอบ ' + x.v.name), x.v.time && h('span', { class: 'when' }, x.v.time + ' น.')), h('span', { class: 'meta' }, face(x.by), `กรอกโดย ${nameOf(x.by)} ${ago(x.at)}`)))),
      ...tasks().filter(x => x.v.date === key).map(x => taskRow(x, 'day', x.v.time ? `ก่อน ${x.v.time} น.` : ''))];
    list.replaceChildren(...(rows.length ? rows : [h('li', { class: 'empty' }, 'ยังไม่มีงาน')]));
  };
  d.paint();
};
const renderCalendar = () => {
  $('tip').hidden = true;
  view ??= monthOf(new Date());
  put('cal-today', fullDay(toDate(today)));
  put('cal-month', thai(view, { month: 'long', year: 'numeric' }));
  const y = view.getFullYear(), m = view.getMonth(), lead = (view.getDay() + 6) % 7, on = new Map(); // สัปดาห์เริ่มวันจันทร์
  for (const x of [...exams(), ...tasks()]) on.set(x.v.date, [...(on.get(x.v.date) ?? []), x]);
  $('cal-days').replaceChildren(...Array.from({ length: 42 }, (_, i) => {
    const d = new Date(y, m, 1 - lead + i), key = iso(d), list = on.get(key) ?? [];
    const marks = list.map(x => { const c = x.kind === 'exam' ? h('span', { class: 'chip moonchip' }, 'สอบ ' + x.v.name) : chip(x.v.subject, sent(x.id) ? ' sent' : ''); c.dataset.id = x.id; return c; });
    return h('button', { class: `day${d.getMonth() === m ? '' : ' out'}${key === today ? ' now' : ''}`, id: 'd-' + key, onclick: () => openDay(key),
      'aria-label': [fullDay(d), ...list.map(x => x.kind === 'exam' ? 'สอบ ' + x.v.name : x.v.subject + (sent(x.id) ? ' (ทำแล้ว)' : ''))].join(', ') },
      h('span', { class: 'num' }, String(d.getDate())), marks.slice(0, 2), marks.length > 2 && h('span', { class: 'more' }, '+' + (marks.length - 2)));
  }));
  const due = tasks().filter(x => !sent(x.id) && daysTo(x.v.date) >= -14); // เลยกำหนดเกินสองสัปดาห์ไม่ตามแล้ว ยังดูในปฏิทินได้
  $('due').replaceChildren(...(due.length ? due.map(x => taskRow(x, 'due')) : [h('li', { class: 'empty' }, 'ไม่มีงานค้าง ใครได้งานใหม่กดเพิ่มงานไว้ เพื่อนจะเห็นทันที')]));
};
const flipTo = (month, way) => { // เดือนใหม่เลื่อนเข้ามาทีละสัปดาห์ ตามทิศลูกศร
  view = month; renderCalendar();
  if (!way || calm.matches) return;
  $('cal-month').animate([{ transform: `translateY(${way * 14}px)`, opacity: 0 }, {}], { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' });
  [...$('cal-days').children].forEach((d, i) => d.animate([{ transform: `translateY(${way * 34}px)`, opacity: 0 }, {}], { duration: 420, delay: (way > 0 ? i / 7 | 0 : 5 - (i / 7 | 0)) * 34, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
};
$('cal-prev').onclick = () => flipTo(new Date(view.getFullYear(), view.getMonth() - 1, 1), -1);
$('cal-next').onclick = () => flipTo(new Date(view.getFullYear(), view.getMonth() + 1, 1), 1);
$('cal-today').onclick = () => { const now = monthOf(new Date()); flipTo(now, Math.sign(now - view)); };

// กล่องรายละเอียดตอนชี้: เลื่อนเมาส์เข้าไปในกล่องได้ กด Esc ปิดได้
let tipTimer;
const hideTip = () => { tipTimer = setTimeout(() => { $('tip').hidden = true; }, 200); };
$('cal-days').addEventListener('mouseover', e => {
  const x = items.get(e.target.dataset.id);
  if (!x) return;
  clearTimeout(tipTimer);
  const tip = $('tip'), at = e.target.getBoundingClientRect(), exam = x.kind === 'exam';
  tip.replaceChildren(exam ? h('b', {}, 'สอบ ' + x.v.name) : chip(x.v.subject), h('span', { class: 'when' }, [x.v.time && (exam ? '' : 'ก่อน ') + x.v.time + ' น.', !exam && sent(x.id) && 'ทำงานแล้ว'].filter(Boolean).join(' ')),
    ...(exam ? [] : [h('p', {}, x.v.detail ? cutTo(x.v.detail, 220) : 'ไม่ได้ใส่รายละเอียด')]), h('p', { class: 'when' }, `กรอกโดย ${nameOf(x.by)} ${ago(x.at)}`));
  tip.hidden = false;
  tip.style.left = Math.max(8, Math.min(at.left, document.documentElement.clientWidth - tip.offsetWidth - 8)) + 'px';
  tip.style.top = (at.bottom + 6 + tip.offsetHeight > innerHeight ? at.top - tip.offsetHeight - 6 : at.bottom + 6) + 'px';
});
$('cal-days').addEventListener('mouseout', hideTip);
$('tip').onmouseenter = () => clearTimeout(tipTimer);
$('tip').onmouseleave = hideTip;
addEventListener('keydown', e => { if (e.key === 'Escape') $('tip').hidden = true; });
addEventListener('scroll', () => { $('tip').hidden = true; });

/* ---------- ตารางเรียน: กรอกครั้งเดียวใช้ทั้งกลุ่ม ---------- */
let tableDay = 0; // วันที่เปิดดูบนมือถือ 0 = วันนี้
const openPeriod = x => {
  const info = h('div'), d = sheet('', info);
  d.paint = () => {
    const p = items.get(x.id);
    if (!alive(p)) return d.close();
    d.head.replaceChildren(chip(p.v.subject), ` วัน${DAYS[p.v.day]}`);
    info.replaceChildren(...[h('p', { class: 'due' }, `${p.v.from} ถึง ${p.v.to} น.`), (p.v.room || p.v.teacher) && h('p', {}, [p.v.room && 'ห้อง ' + p.v.room, p.v.teacher].filter(Boolean).join(' ')), byline(p), flagBox(p),
      h('div', { class: 'btns' }, actsOf(p, { edit: () => periodForm(items.get(x.id)), closed: () => d.close() }))].filter(Boolean));
  };
  d.paint();
};
const periodForm = (x, init = {}) => {
  const v = x?.v ?? { day: tableDay || Math.min(5, new Date().getDay() || 7), from: '', to: '', room: '', teacher: '', ...init }, subject = subjectBox(x?.v.subject, s => { // วิชาเดิมใช้ห้องกับครูเดิม
    const old = !x && classDays(s)[0]?.v; if (old) { room.value ||= old.room; teacher.value ||= old.teacher; }
  });
  const day = h('select', { id: 'pd-day' }, DAYS.slice(1).map((n, i) => h('option', { value: i + 1 }, 'วัน' + n))), from = h('input', { type: 'time', id: 'pd-from', required: true, value: v.from }), to = h('input', { type: 'time', id: 'pd-to', required: true, value: v.to });
  const room = h('input', { id: 'pd-room', maxlength: 40, autocomplete: 'off', value: v.room }), teacher = h('input', { id: 'pd-teacher', maxlength: 40, autocomplete: 'off', value: v.teacher });
  day.value = v.day;
  const file = tableFile('pd-file', () => { d.dirty = false; d.close(); });
  const d = sheet(x ? 'แก้คาบเรียน' : 'เพิ่มคาบเรียน', h('form', { onsubmit: async e => {
    e.preventDefault();
    const data = { subject: subject.name(), day: +day.value, from: from.value, to: to.value, room: room.value.trim(), teacher: teacher.value.trim() }, ops = [], more = e.submitter?.value === 'more';
    if (!data.subject) return say('ใส่ชื่อวิชาก่อน');
    if (data.to <= data.from) return say('เวลาจบต้องหลังเวลาเริ่ม');
    subject.write(ops);
    if (!x) addItem(ops, 'period', data); else if (!revise(ops, x, data)) return;
    if (!await send(ops)) return;
    tableDay = data.day; d.dirty = false; d.close(); refresh();
    if (more) periodForm(null, { day: data.day, from: data.to }); else toast(x ? 'แก้คาบเรียนแล้ว' : 'เพิ่มคาบเรียนแล้ว');
  } }, !x && h('div', { class: 'btns tight' }, h('label', { class: 'fake' }, file, 'ใส่ทั้งตารางจากไฟล์')), field('วิชา', subject.input), subject.colors, field('วัน', day), h('div', { class: 'two' }, field('เริ่ม', from), field('จบ', to)), h('div', { class: 'two' }, field('ห้อง (ไม่ใส่ก็ได้)', room), field('ครู (ไม่ใส่ก็ได้)', teacher)),
    h('div', { class: 'btns' }, h('button', { class: 'main' }, 'บันทึก'), !x && h('button', { value: 'more' }, 'บันทึกแล้วเพิ่มคาบต่อไป'))));
  subject.sync();
  subject.input.focus();
};
// ทั้งตารางจากไฟล์: {"bueng":1,"periods":[{subject,day,from,to,room,teacher}],"colors":{"ชื่อวิชา":0-7}}
const readTable = text => {
  let got;
  try { got = JSON.parse(text.trim()); } catch { throw 'อ่านไม่ออก ให้ใช้ไฟล์จาก Claude โดยไม่แก้'; }
  const clock = t => /^([01]\d|2[0-3]):[0-5]\d$/.test(t), name = s => str(s).trim().slice(0, 40), out = [];
  for (const p of arr(got?.periods).slice(0, 120)) {
    const v = { subject: name(p?.subject), day: p?.day, from: p?.from, to: p?.to, room: name(p?.room), teacher: name(p?.teacher) };
    if (v.subject && Number.isInteger(v.day) && v.day > 0 && v.day < 8 && clock(v.from) && clock(v.to) && v.from < v.to) out.push(v);
  }
  if (!out.length) throw 'ไม่พบคาบเรียนในไฟล์นี้';
  return { list: out.sort((a, b) => a.day - b.day || a.from.localeCompare(b.from)), colors: got.colors ?? {} };
};
const tableFile = (id, before) => h('input', { type: 'file', id, class: 'ghost', accept: '.json,application/json,text/plain', onchange: async e => {
  const f = e.target.files[0]; e.target.value = '';
  if (f) try { const got = readTable(await f.text()); before?.(); openTable(got); } catch (x) { say(typeof x === 'string' ? x : 'เปิดไฟล์นี้ไม่ได้'); }
} });
$('table-file').append(tableFile('table-pick'), 'ใส่ทั้งตารางจากไฟล์');
$('table-one').onclick = () => periodForm();
$('table-art').innerHTML = `${pic('book', FINDS.book, 150)}<div class="swim" data-n="scholar" style="--sec:5s">${pic('fish', ART.scholar, 116)}</div>`;
const openTable = ({ list, colors }) => { // ให้ดูทั้งตารางก่อน แล้วใส่รวดเดียว
  const clash = p => kinds('period').find(x => x.v.day === p.day && x.v.from < p.to && p.from < x.v.to), left = list.filter(p => !clash(p)), total = left.length, skip = list.length - total;
  const bar = h('progress', { max: total, value: 0, hidden: true, 'aria-label': 'ใส่ไปแล้ว' }), state = h('p', { class: 'sub', role: 'status' }), go = h('button', { class: 'main', disabled: !total }, `ใส่ทั้ง ${total} คาบ`);
  const days = [...new Set(list.map(p => p.day))].map(n => h('section', {}, h('h3', {}, 'วัน' + DAYS[n]), h('ul', { class: 'readtable' }, list.filter(p => p.day === n).map(p => { const old = clash(p); return h('li', { class: old ? 'skip' : '' }, h('span', { class: 'when' }, `${p.from} ถึง ${p.to}`), h('b', {}, p.subject), h('span', { class: 'when' }, old ? `ไม่ใส่ มี ${old.v.subject} อยู่แล้ว` : [p.room && 'ห้อง ' + p.room, p.teacher].filter(Boolean).join(' '))); }))));
  const d = sheet('ใส่ตารางเรียนจากไฟล์', [h('p', {}, total ? `อ่านได้ ${list.length} คาบ ตรวจดูข้างล่างก่อน แล้วค่อยกดใส่` : 'ทุกคาบในไฟล์นี้มีอยู่ในตารางแล้ว'), h('p', { class: 'sub' }, `${skip && total ? `ข้าม ${skip} คาบที่เวลาชนกับคาบที่มีอยู่แล้ว ` : ''}${total ? 'ทุกคนในกลุ่มจะเห็นตารางนี้ แก้ทีละคาบได้ทีหลัง' : ''}`), bar, state, h('div', { class: 'btns' }, go), days], { wide: true });
  go.onclick = async () => {
    go.disabled = true; bar.hidden = false; d.err.textContent = ''; d.dirty = true;
    while (left.length && d.open) { // หยุดกลางทางแล้วเลือกไฟล์เดิมซ้ำได้ คาบที่ใส่แล้วจะถูกข้าม
      const p = left[0], ops = [], c = colors[p.subject];
      put(state, `ใส่แล้ว ${total - left.length} จาก ${total} คาบ อย่าเพิ่งปิดหน้านี้`);
      useSubject(ops, p.subject, Number.isInteger(c) && COLORS[c] ? c : undefined);
      addItem(ops, 'period', p);
      if (!await send(ops)) break;
      left.shift(); bar.value = total - left.length;
    }
    d.dirty = false;
    if (left.length) { put(state, `ใส่แล้ว ${total - left.length} จาก ${total} คาบ`); put(go, 'ทำต่อ'); go.disabled = false; if (!d.open) toast(`หยุดไว้ที่ ${total - left.length} จาก ${total} คาบ เลือกไฟล์เดิมเพื่อใส่ต่อ`); return; }
    d.close(); refresh(); toast(`ใส่ตารางเรียน ${total} คาบแล้ว`);
  };
};
const renderTable = () => {
  const list = kinds('period'), wd = new Date().getDay() || 7, clock = hhmm(Date.now()), last = Math.max(5, ...list.map(p => p.v.day)), days = Array.from({ length: last }, (_, i) => i + 1), shown = tableDay || Math.min(wd, last);
  segs($('table-days'), days.map(d => [d, ['จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส', 'อา'][d - 1]]), shown, d => { tableDay = d; renderTable(); });
  $('table').style.setProperty('--n', last);
  $('table').replaceChildren(...days.map(d => {
    const rows = list.filter(p => p.v.day === d).sort((a, b) => a.v.from.localeCompare(b.v.from));
    return h('div', { class: `col${d === wd ? ' now' : ''}${d === shown ? ' shown' : ''}` }, h('h3', {}, DAYS[d]), rows.map(p => h('button', { class: 'period' + (d === wd && p.v.from <= clock && clock < p.v.to ? ' on' : ''), id: 'period-' + p.id, onclick: () => openPeriod(p) },
      h('span', { class: 'when' }, `${p.v.from} ถึง ${p.v.to}`), chip(p.v.subject), p.v.room && h('span', {}, 'ห้อง ' + p.v.room), p.v.teacher && h('span', { class: 'when' }, p.v.teacher), flagsOf(p).length > 0 && h('span', { class: 'bad' }, icon('flag'), 'มีคนแจ้งว่าผิด'))),
      !rows.length && h('p', { class: 'empty' }, 'ไม่มีคาบ'));
  }));
  $('table').hidden = $('table-days').hidden = !list.length; $('table-none').hidden = !!list.length;
  put('table-note', list.length ? 'กดที่คาบเพื่อดูว่าใครกรอก แก้ หรือแจ้งว่าผิด เวลาเพิ่มงาน ปุ่ม ส่งคาบหน้า จะดูวันจากตารางนี้' : '');
};
const renderWork = () => {
  segs($('work-seg'), [['cal', 'ปฏิทิน'], ['table', 'ตารางเรียน']], workTab, v => { workTab = v; renderWork(); });
  $('work-cal').hidden = workTab !== 'cal'; $('work-table').hidden = workTab !== 'table';
  put('work-add', workTab === 'cal' ? 'เพิ่มงาน' : 'เพิ่มคาบ');
  $('exam-add').hidden = workTab !== 'cal';
  if (workTab === 'cal') renderCalendar(); else renderTable();
};
$('work-add').onclick = () => workTab === 'cal' ? taskForm() : periodForm();
$('exam-add').onclick = () => examForm();
