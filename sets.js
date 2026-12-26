/* ---------- ชุดสอบกลาง: ทุกคนได้โจทย์ชุดเดียวกัน สอบตอนไหนก็ได้ อันดับนับจากรอบแรก ---------- */
const sets = () => cached('sets', () => [...kinds('set')].sort((a, b) => a.v.subject.localeCompare(b.v.subject, 'th') || a.v.name.localeCompare(b.v.name, 'th', { numeric: true })));
const numOf = q => { const m = /^\s*(\d{1,4})[.)]\s/.exec(q?.v.ask ?? ''); return m ? +m[1] : null; }; // เลขข้อที่ติดมาหน้าโจทย์ในไฟล์
const inOrder = list => { // เรียงตามไฟล์: ใช้เลขข้อหน้าโจทย์ถ้าไม่ซ้ำกัน ไม่อย่างนั้นใช้ลำดับในคลัง
  const nums = list.map(numOf).filter(n => n !== null);
  return nums.length && new Set(nums).size === nums.length ? [...list].sort((a, b) => (numOf(a) ?? 1e9) - (numOf(b) ?? 1e9)) : list;
};
const hash = s => [...s].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 2147483647, 7) || 1;
const STUCK = /^(รูป|ภาพ|กราฟ|แผนภาพ)(ที่)?\s*\S{1,3}$|ข้อ\s*([1-5๑-๕]|[ก-จ](?![ก-๙]))|(ถูก|ผิด)ทั้ง\s*(ข้อ|[1-5ก-จ](?![ก-๙]))|ตัวเลือก/, TAIL = /ทุกข้อ|ไม่มีข้อ|ทั้งหมด|อย่างอื่น|(all|none) of/i;
const mixedOrder = (q, seed) => { // สุ่มตัวเลือก ยกเว้นข้อที่ตัวเลือกอ้างเลขรูปหรือเลขข้ออื่น ส่วนแบบ "ถูกทุกข้อ" อยู่ที่เดิม
  const c = q.v.choices, all = c.map((_, i) => i);
  if (c.some(x => STUCK.test(plain(x).trim()))) return all;
  const free = all.filter(i => !TAIL.test(c[i])), mix = shuffled(free, seeded(hash(seed + q.id)));
  return all.map(i => TAIL.test(c[i]) ? i : mix.shift());
};

/* ---------- คะแนน: ชุดละเอกสาร อ่านตอนเปิดดูเท่านั้น ไม่ฟังค้างไว้ เพราะเปลืองโควตา ---------- */
const boards = { at: 0, rows: null, shut: false }; // shut = เซิร์ฟเวอร์ยังใช้กติกาเก่า
let boardJob = null;
const loadBoards = again => {
  if (boardJob) return again ? boardJob.catch(() => {}).then(() => loadBoards(true)) : boardJob;
  if (!again && Date.now() - boards.at < 9e4) return Promise.resolve();
  boards.at = Date.now();
  return boardJob = Cloud.list('boards').then(({ rows }) => { boards.rows = new Map(rows.map(r => [r.id, r])); boards.shut = false; },
    e => { if (e?.code !== 'permission-denied') { boards.at -= 6e4; throw e; } boards.shut = true; }) // อ่านไม่ได้เพราะเน็ต ลองใหม่ใน 30 วินาที
    .finally(() => { boardJob = null; refresh(); });
};
const seeBoards = () => { loadBoards().catch(e => toast(trouble(e))); };
const tryOf = (id, uid = me.uid) => { const r = boards.rows?.get(id)?.[uid]; return r && typeof r === 'object' && Number.isFinite(r.right) ? r : null; };
const better = (a, b) => b.right - a.right || a.sec - b.sec;
const ranksOf = id => crew().map(p => ({ id: p.id, r: tryOf(id, p.id) })).filter(x => x.r).map(x => ({ ...x.r, id: x.id })).sort(better);
const totals = () => crew().map(p => { // รวมทุกชุด: บวกคะแนนรอบแรก
  const all = sets().map(x => tryOf(x.id, p.id)).filter(Boolean);
  return { id: p.id, sets: all.length, right: sum(all, r => r.right), total: sum(all, r => r.total), sec: sum(all, r => r.sec) };
}).filter(x => x.sets).sort(better);
const sendBoard = async q => { // เรียกจากคิวส่งผล ส่งซ้ำแล้วไม่นับเพิ่ม
  const old = (await Cloud.read('boards/' + q.set))?.[me.uid];
  if (old?.e === q.e) return null;
  return ['merge', 'boards/' + q.set, { [me.uid]: old ? { n: old.n + 1, last: q.right, lsec: q.sec, lat: Cloud.NOW, e: q.e }
    : { at: Cloud.NOW, right: q.right, total: q.total, sec: q.sec, old: q.old, n: 1, last: q.right, lsec: q.sec, lat: Cloud.NOW, e: q.e } }];
};

/* ---------- รายการชุดสอบในแท็บสอบ ---------- */
const shutSets = new Set();
let setMenu = null;
const setInfo = x => {
  const nums = x.v.qs.map(id => numOf(items.get(id))), run = !nums.includes(null) && nums.every((n, i) => !i || n === nums[i - 1] + 1);
  return [run && nums.length > 1 ? `ข้อ ${nums[0]} ถึง ${nums.at(-1)}` : `${x.v.qs.length} ข้อ`, `${x.v.min} นาที`, x.v.mixq && 'สุ่มลำดับโจทย์', x.v.mixc && 'สุ่มตัวเลือก'].filter(Boolean);
};
const setRow = (x, next) => { // next = ชุดถัดไปที่ควรสอบ ปุ่มเด่นปุ่มเดียว
  const r = tryOf(x.id), list = ranksOf(x.id), n = list.length, on = S.exam?.set === x.id, acts = can(x) && setMenu === x.id && h('div', { class: 'btns' }, actsOf(x, { edit: () => setForm(items.get(x.id)), spot: 'set' }));
  return h('li', {}, h('div', {}, h('h4', {}, x.v.name), h('p', { class: 'meta' }, setInfo(x).map(t => h('span', {}, t)), h('span', {}, 'สร้างโดย ' + nameOf(x.by))),
    h('p', { class: 'meta' }, h('span', {}, !boards.rows ? 'กำลังนับ' : n ? `สอบแล้ว ${n} คน` : 'ยังไม่มีใครสอบ'), r && h('span', { class: 'mine' }, `คุณได้ ${r.right}/${r.total} อันดับ ${list.findIndex(y => y.id === me.uid) + 1}`), r?.last > r?.right && h('span', { class: 'gain' }, `ล่าสุด ${r.last}`))),
    h('div', { class: 'btns' }, !on && h('button', { class: next ? 'main' : '', id: 'set-go-' + x.id, onclick: () => confirmSet(x.id) }, r ? 'สอบอีกรอบ' : 'เข้าสอบ'), n > 0 && h('button', { id: 'set-rank-' + x.id, onclick: () => showRank(x.id) }, 'อันดับ'),
      can(x) && h('button', { id: 'set-menu-' + x.id, 'aria-expanded': String(setMenu === x.id), onclick: () => { setMenu = setMenu === x.id ? null : x.id; refresh(); } }, 'จัดการ')), acts);
};
const renderSets = () => {
  seeBoards();
  const groups = Map.groupBy ? Map.groupBy(sets(), x => x.v.subject) : sets().reduce((m, x) => m.set(x.v.subject, [...(m.get(x.v.subject) ?? []), x]), new Map());
  $('set-add').hidden = boards.shut; $('set-add').disabled = !bank().length;
  $('sets').replaceChildren(...[...groups].map(([name, list]) => {
    const did = list.filter(x => tryOf(x.id)).length, next = list.find(x => !tryOf(x.id));
    return h('details', { open: !shutSets.has(name), ontoggle: e => { if (e.target.open) shutSets.delete(name); else shutSets.add(name); } }, h('summary', {}, chip(name), h('span', { class: 'when' }, `${list.length} ชุด${boards.rows ? ` คุณสอบแล้ว ${did} ชุด` : ''}`)), h('ul', { class: 'setlist' }, list.map(x => setRow(x, x === next))));
  }));
  if (boards.shut) $('sets').replaceChildren(h('p', { class: 'empty' }, isOwner() ? 'ก่อนใช้ชุดสอบกลาง ต้องวางกติกาใหม่จาก firestore.rules ใน Firebase แล้วกด Publish จากนั้นเปิดเว็บนี้ใหม่' : 'เจ้าของเว็บกำลังเปิดใช้ส่วนนี้ แวะมาดูใหม่ทีหลัง'));
  else if (!groups.size) $('sets').append(h('p', { class: 'empty' }, bank().length ? 'ยังไม่มีชุดสอบ กดสร้างชุดสอบ เลือกวิชา แล้วเว็บแบ่งโจทย์เป็นชุดให้' : 'คลังยังไม่มีโจทย์ เพิ่มโจทย์ก่อนแล้วค่อยสร้างชุดสอบ'));
};

/* ---------- เข้าสอบ ---------- */
const confirmSet = async id => {
  if (S.exam) return toast('กำลังสอบอยู่ ส่งชุดนี้ก่อน');
  try { await loadBoards(!boards.rows); } catch (e) { return toast(trouble(e)); }
  const x = items.get(id), r = tryOf(id);
  if (!alive(x)) return toast('ชุดสอบนี้ถูกลบแล้ว');
  const ids = x.v.qs.filter(q => items.has(q)), old = ids.filter(q => mark(q)).length;
  if (!ids.length) return toast('โจทย์ในชุดนี้ถูกลบไปหมดแล้ว');
  const d = sheet(x.v.name, [h('p', {}, `${ids.length} ข้อ มีเวลา ${x.v.min} นาที นับตั้งแต่กดเริ่ม หยุดเวลาไม่ได้ หมดเวลาแล้วส่งให้เอง`),
    h('p', {}, r ? `รอบแรกคุณได้ ${r.right}/${r.total} อันดับนับจากรอบแรกเหมือนเดิม รอบนี้จะขึ้นเป็นคะแนนล่าสุด ให้เห็นว่าดีขึ้นกี่ข้อ` : 'คะแนนรอบแรกใช้จัดอันดับและทุกคนในกลุ่มเห็น ส่งแล้วแก้ไม่ได้ สอบซ้ำได้ไม่จำกัด'),
    !r && old > 0 && h('p', { class: 'sub' }, `คุณเคยทำโจทย์ในชุดนี้มาแล้ว ${old} ข้อ ข้างคะแนนจะมีป้ายบอกไว้`),
    h('div', { class: 'btns' }, h('button', { class: 'main', id: 'set-start', onclick: () => {
      d.close();
      const seed = 'e' + Date.now(), list = x.v.mixq ? shuffled(ids, seeded(hash(seed + me.uid))) : ids;
      startExam(list, x.v.min, x.v.subject, null, { set: id, name: x.v.name, mix: x.v.mixc ? seed + me.uid : null, old, was: r?.right ?? null });
    } }, 'เริ่มสอบ'), h('button', { onclick: () => d.close() }, 'ยังก่อน'))]);
};
const setNote = r => r.was === null ? 'นี่คือรอบแรก คะแนนนี้ขึ้นอันดับแล้ว' : `รอบแรกคุณได้ ${r.was} ${r.right > r.was ? `รอบนี้ดีขึ้น ${r.right - r.was} ข้อ` : r.right === r.was ? 'รอบนี้เท่าเดิม' : 'รอบนี้น้อยกว่ารอบแรก'} อันดับยังนับจากรอบแรก`;

/* ---------- อันดับคะแนนสอบ ---------- */
let rankTab = '', rankSet = ''; // ยังไม่เลือก: มีชุดสอบแล้วเริ่มที่คะแนนสอบ
const showRank = id => { rankTab = 'exam'; rankSet = id; setQuiz('rank'); scrollTo(0, 0); };
$('q-rank-set').onchange = e => { rankSet = e.target.value; renderQuiz(); };
const rankRow = (x, i, side, note, extra) => h('li', { class: x.id === me.uid ? 'me' : '' }, h('span', { class: 'no' }, String(i + 1)), face(x.id), h('div', {}, h('b', {}, x.id === me.uid ? 'คุณ' : nameOf(x.id)), extra), h('span', { class: 'got' }, side, h('span', { class: 'when' }, note)));
const renderRankTab = () => { // คืนข้อความบรรทัดบน
  const all = sets(), tab = rankTab || (all.length ? 'exam' : 'done'), exam = tab === 'exam', box = $('q-rank-set'), sig = all.map(x => x.id + x.v.name).join('|');
  segs($('q-rank-seg'), [['exam', 'คะแนนสอบ'], ['done', 'ข้อที่ทำถูก']], tab, v => { rankTab = v; renderQuiz(); });
  if (rankSet && !all.some(x => x.id === rankSet)) rankSet = '';
  if (box.dataset.sig !== sig) { box.dataset.sig = sig; box.replaceChildren(h('option', { value: '' }, 'รวมทุกชุด'), ...all.map(x => h('option', { value: x.id }, x.v.name))); }
  box.value = rankSet; $('q-rank-pick').hidden = !exam || !all.length;
  put('q-rank-note', exam ? 'นับคะแนนจากรอบแรกของแต่ละคน คะแนนเท่ากันดูเวลาที่ใช้ ป้ายเคยทำมาก่อนคือจำนวนข้อในชุดที่คนนั้นเคยเปิดเฉลยมาแล้วก่อนสอบรอบแรก' : 'นับข้อละครั้ง ข้อที่เคยผิดแล้วกลับมาทำจนถูกก็นับ เพื่อนเห็นแค่จำนวน ไม่เห็นว่าคุณผิดข้อไหน');
  $('q-rank-go').hidden = true;
  if (!exam) return renderScores();
  seeBoards();
  const list = !boards.rows ? [] : rankSet ? ranksOf(rankSet) : totals(), at = list.findIndex(x => x.id === me.uid), top = list.filter(x => x.right).slice(0, 3), left = crew().length - list.length;
  podium($('q-podium'), top.map(x => ({ id: x.id, n: x.right, text: rankSet ? `${x.right}/${x.total}` : `${x.right} คะแนน` })), Math.max(1, rankSet ? top[0]?.total ?? 0 : top[0]?.right ?? 0));
  $('q-ranks').replaceChildren(...list.map((x, i) => rankSet
    ? rankRow(x, i, `${x.right}/${x.total}`, spell(x.sec), (x.old > 0 || x.n > 1) && h('span', { class: 'marks' }, x.old > 0 && h('span', { class: 'seen' }, `เคยทำมาก่อน ${x.old} ข้อ`), x.n > 1 && (x.last > x.right ? h('span', { class: 'gain' }, `ล่าสุด ${x.last}/${x.total} ดีขึ้น ${x.last - x.right} ข้อ`) : h('span', {}, `สอบแล้ว ${x.n} รอบ`))))
    : rankRow(x, i, `${x.right} คะแนน`, `จาก ${x.total} ใน ${x.sets} ชุด`)), ...(list.length && left ? [h('li', { class: 'empty' }, `ยังไม่ได้สอบ ${left} คน`)] : []));
  const mineSet = rankSet && tryOf(rankSet), go = $('q-rank-go');
  if (rankSet && boards.rows && !mineSet && !S.exam) { go.hidden = false; go.onclick = () => confirmSet(rankSet); }
  return boards.shut ? 'ส่วนนี้ยังไม่เปิดใช้' : !boards.rows ? 'กำลังรวมคะแนน' : !all.length ? 'ยังไม่มีชุดสอบ สร้างได้ที่แท็บสอบ' : !list.length ? 'ยังไม่มีใครสอบ สอบเป็นคนแรกได้เลย' : at < 0 ? (rankSet ? 'คุณยังไม่ได้สอบชุดนี้' : 'คุณยังไม่ได้สอบชุดไหนเลย')
    : `คุณอยู่อันดับ ${at + 1} จาก ${list.length} คน`;
};

/* ---------- สร้างและแก้ชุดสอบ ---------- */
const PER = 2; // เวลาที่แนะนำ นาทีต่อข้อ
const tickRow = (id, text, on) => { const box = h('input', { type: 'checkbox', id }); box.checked = !!on; return { box, el: h('label', { class: 'check' }, box, text) }; };
const mixBoxes = (v = {}) => {
  const q = tickRow('s-mixq', 'สุ่มลำดับโจทย์', v.mixq), c = tickRow('s-mixc', 'สุ่มตัวเลือก', v.mixc);
  return { q: q.box, c: c.box, el: [h('h3', {}, 'ตอนสอบ'), q.el, c.el, h('p', { class: 'when' }, 'ถ้าไม่ติ๊ก จะเรียงตามไฟล์เหมือนกันทุกคน ถ้าติ๊ก แต่ละคนเห็นลำดับไม่เหมือนกัน ข้อที่ตัวเลือกเป็นรูปที่ 1 ถึง 4 จะไม่สุ่มตัวเลือก')] };
};
const putSets = async (list, act) => { // กติกาตรวจทีละรายการได้จำกัด จึงแบ่งส่งทีละ 5 ชุด คืนจำนวนที่สำเร็จ
  for (let i = 0; i < list.length; i += 5) { const ops = []; for (const x of list.slice(i, i + 5)) act(ops, x); if (!await send(ops)) return i; }
  return list.length;
};
$('set-add').onclick = () => {
  const names = [...new Set(bank().map(q => q.v.subject))], many = n => bank().filter(q => q.v.subject === n).length;
  const subject = h('select', { id: 's-subject' }, names.map(n => h('option', { value: n }, `${n || 'ไม่ระบุวิชา'} (${many(n)} ข้อ)`))), name = h('input', { id: 's-name', required: true, maxlength: 60, autocomplete: 'off' });
  const size = h('input', { type: 'number', id: 's-size', min: 1, max: 100, required: true, value: 20, inputmode: 'numeric' }), min = h('input', { type: 'number', id: 's-min', min: 1, max: 240, required: true, inputmode: 'numeric' }), count = h('input', { type: 'number', id: 's-count', min: 1, required: true, inputmode: 'numeric' });
  const pick = h('select', { id: 's-pick' }, h('option', { value: '' }, 'เรียงตามไฟล์ ชุดแรกคือข้อแรก ๆ'), h('option', { value: 'mix' }, 'สุ่มคละข้อจากทั้งวิชา')), mix = mixBoxes(), fresh = tickRow('s-fresh', 'ใช้เฉพาะข้อที่ยังไม่อยู่ในชุดไหน', true), says = h('p', { class: 'sub', role: 'status' }), go = h('button', { class: 'main' });
  const inSets = () => new Set(sets().flatMap(x => x.v.qs)), pool = () => { const used = inSets(), all = bank().filter(q => q.v.subject === subject.value), rest = all.filter(q => !used.has(q.id)); return !fresh.el.hidden && fresh.box.checked ? rest : all; };
  const most = () => Math.max(1, Math.min(40, Math.ceil(pool().length / Math.max(1, +size.value || 1))));
  const tell = () => {
    const all = pool().length, per = Math.max(1, +size.value || 1), n = Math.min(most(), Math.max(1, +count.value || 1)), last = Math.min(per, all - per * (n - 1));
    put(says, `${all} ข้อ ได้ ${n} ชุด${last < per ? ` ชุดสุดท้ายมี ${last} ข้อ` : ''}`); put(go, `สร้าง ${n} ชุด`);
  };
  let timed = false;
  const fit = () => { count.max = most(); count.value = most(); if (!timed) min.value = Math.min(240, Math.max(1, Math.min(+size.value || 1, pool().length) * PER)); tell(); };
  const swapSubject = () => { const used = inSets(), all = bank().filter(q => q.v.subject === subject.value), n = all.filter(q => used.has(q.id)).length; fresh.el.hidden = !n || n === all.length; name.value = subject.value.replace(/\s*\d+\s*ข้อ$/, '').slice(0, 40) || 'ชุดสอบ'; fit(); };
  subject.onchange = swapSubject; size.oninput = fit; count.oninput = tell; fresh.box.onchange = fit; min.oninput = () => { timed = true; };
  subject.value = quizSubject && names.includes(quizSubject) ? quizSubject : names.reduce((a, b) => many(b) > many(a) ? b : a, names[0]); swapSubject();
  const d = sheet('สร้างชุดสอบกลาง', h('form', { onsubmit: async e => {
    e.preventDefault();
    const base = name.value.trim(), list = pick.value ? shuffled(pool()) : inOrder(pool()), per = Math.min(100, +size.value), n = Math.min(most(), +count.value);
    if (!base || !list.length) return;
    const taken = Math.max(0, ...sets().filter(x => x.v.name.startsWith(base + ' ชุด ')).map(x => +x.v.name.slice(base.length + 5) || 0)), lone = n === 1 && !taken && !sets().some(x => x.v.name === base);
    const plan = Array.from({ length: n }, (_, i) => { const qs = list.slice(i * per, (i + 1) * per).map(q => q.id); return { id: Cloud.newId(), v: { name: lone ? base : `${base} ชุด ${taken + i + 1}`, subject: subject.value, qs, min: Math.max(1, Math.round(+min.value * qs.length / Math.min(per, list.length))), mixq: mix.q.checked, mixc: mix.c.checked } }; });
    go.disabled = true;
    const done = await putSets(plan, (ops, x) => addItem(ops, 'set', x.v, { id: x.id }));
    go.disabled = false;
    if (done < plan.length) { if (done) say(`สร้างได้ ${done} จาก ${n} ชุด กดสร้างอีกครั้งเพื่อทำต่อ`); fresh.el.hidden = false; fresh.box.checked = true; return fit(); }
    shutSets.delete(subject.value); d.close();
    toast(`สร้างชุดสอบ ${n} ชุดแล้ว ทุกคนเห็นในแท็บสอบ`, { label: 'ยกเลิก', run: async () => { const gone = plan.map(x => items.get(x.id)).filter(alive); if (await putSets(gone, (ops, x) => change(ops, x, 'trash', { gone: Cloud.NOW })) === gone.length) toast('ลบชุดที่เพิ่งสร้างแล้ว'); } });
  } }, field('วิชา', subject), field('ชื่อชุด', name), h('div', { class: 'two' }, field('ชุดละกี่ข้อ', size), field('กี่ชุด', count)), fresh.el, field('โจทย์ในแต่ละชุด', pick), field('เวลาต่อชุด (นาที)', min), h('p', { class: 'when' }, `เว็บแนะนำข้อละ ${PER} นาที เปลี่ยนได้`), mix.el, says, h('div', { class: 'btns' }, go)));
};
const setForm = x => {
  const name = h('input', { id: 's-name', required: true, maxlength: 80, autocomplete: 'off', value: x.v.name }), min = h('input', { type: 'number', id: 's-min', min: 1, max: 240, required: true, inputmode: 'numeric', value: x.v.min }), mix = mixBoxes(x.v);
  const kin = sets().filter(y => y.id !== x.id && y.v.subject === x.v.subject && can(y)), all = tickRow('s-all', `ใช้การสุ่มนี้กับอีก ${kin.length} ชุดในวิชาเดียวกันด้วย`);
  const d = sheet('แก้ชุดสอบ', h('form', { onsubmit: async e => {
    e.preventDefault();
    const ops = [], how = { mixq: mix.q.checked, mixc: mix.c.checked };
    if (!name.value.trim() || !revise(ops, x, { ...x.raw, name: name.value.trim(), min: +min.value, ...how }) || !await send(ops)) return;
    const rest = !all.box.checked ? [] : kin.map(y => items.get(y.id)).filter(y => alive(y) && (y.v.mixq !== how.mixq || y.v.mixc !== how.mixc));
    if (await putSets(rest, (o, y) => change(o, y, 'edit', { v: { ...y.raw, ...how }, flags: {} })) === rest.length) { d.close(); toast('แก้ชุดสอบแล้ว'); }
  } }, field('ชื่อชุด', name), field('เวลา (นาที)', min), mix.el, kin.length > 0 && all.el, h('p', { class: 'when' }, 'เปลี่ยนโจทย์ในชุดไม่ได้ เพราะคะแนนที่มีอยู่แล้วจะเทียบกันไม่ได้ ถ้าจะเปลี่ยนโจทย์ให้สร้างชุดใหม่'), h('div', { class: 'btns' }, h('button', { class: 'main' }, 'บันทึก'))));
};
