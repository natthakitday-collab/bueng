/* ---------- ใครกำลังอ่านอยู่ ---------- */
const liveOf = uid => {
  const t = now(), p = uid === me.uid && busy() && ['read', 'rest', 'wait'].includes(S.mode) ? { mode: S.mode, end: S.end ? S.end + skew : null, bloom: S.mode === 'read' ? progress() : S.mode === 'rest' ? 1 : 0, round: S.round?.id ?? null, ran: freeRun() ? ran() : null, me: true } : null;
  if (uid === me.uid) return p && (S.end || S.mode === 'read') ? p : null;
  const l = live.get(uid);
  if (!l || !(l.until > t)) return null;
  const r = l.mode === 'round' && items.get(l.round);
  if (r && !r.gone) { // เวลาในรอบคิดจากตารางของรอบ ทุกเครื่องจึงตรงกันโดยไม่ต้องส่งข้อมูลเพิ่ม
    const q = phaseAt(r.v, t);
    return q.mode === 'over' ? null : { mode: q.mode, end: q.end, loop: q.loop, bloom: q.mode === 'read' ? (t - q.from) / (r.v.read * 60000) : q.mode === 'rest' ? 1 : 0, round: r.id };
  }
  if (l.round === 'open') return { mode: 'read', end: l.until, bloom: Math.min(1, (t - l.from) / 36e5), round: null, ran: t - l.from };
  if (l.mode === 'rest') return { mode: 'rest', end: l.until, bloom: 1, round: null };
  return { mode: 'read', end: l.until, bloom: Math.min(1, Math.max(0, (t - l.from) / Math.max(1, l.until - l.from))), round: null };
};
const leftText = p => p.mode === 'wait' ? 'รอเริ่มรอบ' : !p.end ? 'หยุดพักอยู่' : p.ran != null ? (p.ran < 6e4 ? 'เพิ่งเริ่มอ่าน' : `อ่านมา ${spell(Math.floor(p.ran / 6e4) * 60)}`) : (p.mode === 'rest' ? 'พัก ' : '') + (p.end - now() < 60000 ? 'ใกล้ครบแล้ว' : `อีก ${minsLeft(p.end - now())}`);
const readers = () => crew().map(p => ({ id: p.id, ...liveOf(p.id) })).filter(p => p.mode);
const inRound = id => readers().filter(p => p.round === id);

/* ---------- รอบอ่านพร้อมกัน ---------- */
const roundsOpen = () => kinds('round').filter(r => now() < r.v.start + roundSpan(r.v) && (r.v.start > now() - 3e5 || inRound(r.id).length)).sort((a, b) => a.v.start - b.v.start);
const checkRound = () => { // คนเปิดปิดรอบไปแล้ว ช่วงอ่านที่ค้างอยู่อ่านต่อคนเดียวได้
  if (!S.round || !ready) return;
  const r = items.get(S.round.id);
  if (r && !r.gone) return;
  toast('รอบนี้ถูกปิดแล้ว');
  if (S.mode !== 'read') return leaveRound();
  S.min.read = S.round.read; S.round = null; save(); tellLive();
};
const roundLine = r => {
  const p = phaseAt(r.v, now()), n = inRound(r.id);
  return h('li', { class: 'round' }, h('div', {}, h('p', {}, h('b', {}, nameOf(r.by)), ` เปิดรอบ อ่าน ${r.v.read} พัก ${r.v.rest} นาที ${r.v.loops} รอบ`),
    h('p', { class: 'when' }, p.mode === 'wait' ? `เริ่มใน ${soonText(p.end - now())}` : p.mode === 'read' ? `กำลังอ่านรอบที่ ${p.loop} อีก ${minsLeft(p.end - now())}` : p.mode === 'rest' ? `พักหลังรอบที่ ${p.loop} อีก ${minsLeft(p.end - now())}` : 'จบแล้ว'),
    n.length > 0 && h('p', { class: 'faces' }, n.map(x => face(x.id)), h('span', {}, n.map(x => x.id === me.uid ? 'คุณ' : nameOf(x.id)).join(' ')))),
    S.round?.id === r.id ? h('button', { class: 'small', id: 'round-out-' + r.id, onclick: leaveRound }, 'ออกจากรอบ') : h('button', { class: 'main small', id: 'round-in-' + r.id, disabled: S.mode === 'exam', onclick: () => joinRound(items.get(r.id)) }, 'เข้าร่วม'),
    can(r) && (() => { const b = h('button', { class: 'small', id: 'round-end-' + r.id }, 'ปิดรอบ'); b.onclick = sure(b, async () => { const ops = []; change(ops, items.get(r.id), 'trash', { gone: Cloud.NOW }); await send(ops); }, 'กดอีกครั้งเพื่อปิด'); return b; })());
};
const numBox = (id, label, unit, value, least, quick) => { // ช่องกรอกเลขเอง มีปุ่มเลขที่ใช้บ่อยให้แตะ ไม่จำกัดว่ามากสุดเท่าไร
  const input = h('input', { id, required: true, inputmode: 'numeric', autocomplete: 'off', maxlength: 9, value, onfocus: e => e.target.select() }), get = () => wholeOf(input.value);
  const tips = quick.map(n => h('button', { type: 'button', class: 'small', onclick: () => { input.value = n; light(); } }, String(n))), light = () => tips.forEach((b, i) => b.setAttribute('aria-pressed', String(quick[i] === get())));
  input.oninput = light; light();
  return { get, bad: () => !(get() >= least) && `ช่อง${label}ต้องเป็นตัวเลขตั้งแต่ ${least} ขึ้นไป`, input, el: h('div', { class: 'numbox' }, field(label, h('span', { class: 'unit' }, input, unit)), h('div', { class: 'tips', role: 'group', 'aria-label': `${label}ที่ใช้บ่อย` }, tips)) };
};
const roundForm = () => {
  const read = numBox('o-read', 'อ่าน', 'นาที', S.min.read, 1, [25, 45, 60]), rest = numBox('o-rest', 'พัก', 'นาที', S.min.rest, 0, [5, 10, 15]), loops = numBox('o-loops', 'จำนวนรอบ', 'รอบ', 2, 1, [1, 2, 4]), wait = numBox('o-wait', 'เริ่มในอีก', 'นาที', 3, 0, [0, 3, 10]), all = [read, rest, loops, wait], note = h('p', { class: 'when', id: 'o-sum', role: 'status' });
  const total = () => { const v = { read: read.get(), rest: rest.get(), loops: loops.get() }; put(note, all.some(x => x.bad()) ? 'กรอกเองได้ทุกช่อง ไม่จำกัดนาทีและจำนวนรอบ' : `รวมทั้งหมด ${spell(roundSpan(v) / 1000)} จบราว ${stampOf(now() + wait.get() * 60000 + roundSpan(v))}`); };
  const d = sheet('เปิดรอบอ่านพร้อมกัน', h('form', { novalidate: true, oninput: total, onclick: () => setTimeout(total), onsubmit: async e => {
    e.preventDefault();
    const wrong = all.find(x => x.bad());
    if (wrong) { say(wrong.bad()); return wrong.input.focus(); }
    const id = Cloud.newId(), ops = [], v = { read: read.get(), rest: rest.get(), loops: loops.get(), start: Math.round(now() + wait.get() * 60000) };
    addItem(ops, 'round', v, { id });
    if (await send(ops)) { d.close(); joinRound(items.get(id)); toast('เปิดรอบแล้ว เพื่อนที่เปิดเว็บอยู่จะเห็นและกดเข้าร่วมได้'); }
    else if (send.code === 'permission-denied' && (v.read < 5 || v.read > 120 || v.rest > 60 || v.loops > 12)) say('ฐานข้อมูลยังใช้กติกาเดิม ตอนนี้เปิดได้แค่ อ่าน 5 ถึง 120 นาที พักไม่เกิน 60 นาที และไม่เกิน 12 รอบ เจ้าของเว็บอัปกติกาใหม่แล้วจะกรอกเท่าไรก็ได้');
  } }, h('p', { class: 'sub' }, 'ทุกคนในรอบเริ่ม พัก และจบพร้อมกัน เข้ามาทีหลังก็ได้'), h('div', { class: 'two' }, read.el, rest.el), h('div', { class: 'two' }, loops.el, wait.el), note, h('div', { class: 'btns' }, h('button', { class: 'main' }, 'เปิดรอบ'))));
  total();
};

/* ---------- เป้าของกลุ่มและอันดับ ---------- */
const weekSec = (uid, w = week) => Math.max(+w?.[uid] || 0, uid === me.uid && w === week ? sum(reads().filter(s => mondayOf(s.date) === mondayOf(today)), s => s.sec) : 0);
const ranking = (w = week) => crew().map(p => ({ id: p.id, sec: weekSec(p.id, w) })).filter(x => x.sec > 0).sort((a, b) => b.sec - a.sec);
const hours = sec => (sec / 3600).toFixed(sec < 36000 ? 1 : 0).replace('.0', '');
const goalRow = box => { // สิบดอกบานตามเวลาที่ทั้งกลุ่มอ่าน
  const goal = club?.v.goal ?? 50, sec = sum(ranking(), x => x.sec), k = sec / 3600 / goal * 10;
  if (box.childElementCount !== 10) box.innerHTML = Array.from({ length: 10 }, (_, i) => `<svg viewBox="-60 -64 120 84" aria-hidden="true" style="--n:${i}"><path d="M0 14A56 12 0 1 0 1 14Z" transform="translate(0-10)" fill="#1f5a50"/>${lotusArt(0)}</svg>`).join('');
  [...box.children].forEach((s, i) => { const b = String(Math.round(Math.min(1, Math.max(0, k - i)) * 100) / 100), g = s.querySelector('.bloom'); s.classList.toggle('dim', +b === 0); if (g.style.getPropertyValue('--b') !== b) g.style.setProperty('--b', b); });
  box.setAttribute('role', 'img'); box.setAttribute('aria-label', `อ่านรวมกัน ${dhms(sec).map(x => x.join(' ')).join(' ')} จากเป้า ${goal} ชั่วโมง`);
  return { sec, goal };
};
const dhms = sec => { const t = Math.max(0, Math.round(sec)); return [[Math.floor(t / 86400), 'วัน'], [Math.floor(t / 3600) % 24, 'ชม.'], [Math.floor(t / 60) % 60, 'นาที'], [t % 60, 'วินาที']]; };
const goalLine = (e, { sec, goal }) => { // เวลาที่อ่านรวมกัน บอกครบทั้งวัน ชั่วโมง นาที วินาที
  const sig = Math.round(sec) + '/' + goal, rest = goal % 24;
  if (e.dataset.sig === sig) return;
  e.dataset.sig = sig;
  e.replaceChildren(h('span', {}, sec / 3600 >= goal ? 'ครบเป้าแล้ว สัปดาห์นี้อ่านรวมกัน ' : 'สัปดาห์นี้อ่านรวมกัน '), h('span', { class: 'dhms' }, dhms(sec).map(([n, unit]) => h('span', { class: n ? '' : 'nil' }, h('b', {}, String(n)), ` ${unit} `))), h('span', {}, `จากเป้า ${goal} ชม.${goal >= 24 ? ` (${Math.floor(goal / 24)} วัน${rest ? ` ${rest} ชม.` : ''})` : ''}`));
};
const goalForm = () => {
  const past = Math.round(sum(ranking(lastWeek), x => x.sec) / 3600), tip = Math.max(5, Math.ceil(past * 1.1 / 5) * 5), num = h('input', { type: 'number', id: 'goal-num', min: 1, max: 2000, required: true, inputmode: 'numeric', value: club.v.goal });
  const d = sheet('เป้าอ่านรวมของกลุ่ม', h('form', { onsubmit: async e => {
    e.preventDefault();
    const v = { goal: +num.value }, ops = [], log = entry(ops, 'club', 'main', null, null, 'goal', club.log, v);
    ops.push(['update', 'club/main', { v, up: Cloud.NOW, log }]);
    if (await send(ops)) { d.close(); toast('ตั้งเป้าใหม่แล้ว'); }
  } }, field('ชั่วโมงต่อสัปดาห์ รวมทุกคน', num), past > 0 ? h('div', { class: 'btns tight' }, h('p', { class: 'when' }, `สัปดาห์ก่อนอ่านรวมกันได้ ${past} ชม.`), h('button', { type: 'button', class: 'small', onclick: () => { num.value = tip; } }, `ลองตั้ง ${tip} ชม.`)) : h('p', { class: 'when' }, 'พอมีข้อมูลครบหนึ่งสัปดาห์ เว็บจะแนะนำตัวเลขจากเวลาอ่านจริงให้'), h('div', { class: 'btns' }, h('button', { class: 'main' }, 'ตั้งเป้า'))));
};
const podium = (box, top, most) => { // บัวสามดอกของสามอันดับแรก
  const sig = JSON.stringify([top, most, top.map(x => people.get(x.id)?.v)]);
  box.hidden = !top.length;
  if (box.dataset.sig === sig) return;
  box.dataset.sig = sig;
  box.replaceChildren(...top.map((x, i) => {
    const v = people.get(x.id)?.v, e = h('li', { class: 'stem' + (x.id === me.uid ? ' today' : ''), style: `--n:${i};order:${[2, 1, 3][i]}` });
    e.append(h('b', { class: 'place' }, String(i + 1)));
    e.insertAdjacentHTML('beforeend', `<svg viewBox="-60 -66 120 72" aria-hidden="true">${lotusArt(.45 + .55 * x.n / most, v?.hue, v?.form, { top: true })}</svg>`);
    e.append(h('i', { style: `height:${Math.max(14, 130 * x.n / most)}px` }), h('span', { class: 'd' }, h('b', {}, x.id === me.uid ? 'คุณ' : nameOf(x.id)), h('span', { class: 'v' }, x.text)));
    return e;
  }));
};
let rankLast = false;
const renderRank = () => {
  const w = rankLast ? lastWeek : week, list = ranking(w), top = list.slice(0, 3), most = Math.max(1800, top[0]?.sec ?? 0), at = list.findIndex(x => x.id === me.uid);
  segs($('rank-seg'), [[false, 'สัปดาห์นี้'], [true, 'สัปดาห์ก่อน']], rankLast, v => { rankLast = v; renderRank(); });
  podium($('podium'), top.map(x => ({ id: x.id, n: x.sec, text: spell(x.sec) })), most);
  const near = (at > 2 ? [list[at - 1], list[at], list[at + 1]] : at === 2 ? [list[3]] : []).filter(Boolean); // ไม่บอกอันดับที่เหลือ และไม่บอกว่าใครอยู่ท้าย
  const mineSec = list[at]?.sec ?? 0;
  $('near').replaceChildren(...near.map(x => h('li', { class: x.id === me.uid ? 'me' : '' }, face(x.id), h('b', {}, x.id === me.uid ? 'คุณ' : nameOf(x.id)), h('span', { class: 'when' }, x.id === me.uid ? spell(x.sec) : `${x.sec >= mineSec ? 'มากกว่า' : 'น้อยกว่า'}คุณ ${spell(Math.abs(x.sec - mineSec))}`))));
  put('rank-me', !list.length ? (rankLast ? 'สัปดาห์ก่อนยังไม่มีใครจับเวลา' : 'สัปดาห์นี้ยังไม่มีใครจับเวลา อ่านครบหนึ่งนาทีก็ขึ้นกระดานแล้ว') : at < 0 ? (rankLast ? 'สัปดาห์ก่อนคุณไม่ได้จับเวลา' : 'สัปดาห์นี้คุณยังไม่ได้จับเวลา อ่านรอบเดียวก็ขึ้นกระดานแล้ว')
    : at === 0 ? (list[1] ? `คุณนำอยู่ ห่างคนถัดไป ${spell(mineSec - list[1].sec)}` : 'คุณนำอยู่') : at <= 2 ? `คุณอยู่อันดับ ${at + 1} อีก ${spell(list[at - 1].sec - mineSec + 60)} จะแซง ${nameOf(list[at - 1].id)}` : 'คนที่เวลาใกล้กับคุณ');
  goalLine($('goal-line'), goalRow($('goal-big')));
  $('goal-set').hidden = !isOwner();
};
$('goal-set').onclick = goalForm;

/* ---------- สถิติของตัวเอง ---------- */
let weekBack = 0, weekSig = '';
const meter = (name, share, text) => h('div', { class: 'meter' }, h('div', {}, h('span', {}, name || 'ไม่ระบุวิชา'), h('span', { class: 'when' }, text)), h('u', {}, h('i', { style: `width:${share * 100}%;background:${colorOf(name)}` })));
const needMonths = list => { for (const m of new Set(list)) if (!months.has(m)) loadMonth(m).then(refresh, () => {}); };
const renderStats = () => {
  const perDay = new Map(), dow = (toDate(today).getDay() + 6) % 7, monday = plus(today, -dow - 7 * weekBack), days = Array.from({ length: 7 }, (_, i) => plus(monday, i));
  needMonths([days[0].slice(0, 7), days[6] > today ? today.slice(0, 7) : days[6].slice(0, 7)]);
  for (const s of reads()) perDay.set(s.date, (perDay.get(s.date) ?? 0) + s.sec);
  const secs = days.map(d => perDay.get(d) ?? 0), most = Math.max(1800, ...secs), total = sum(secs), mineV = people.get(me.uid)?.v;
  put('w-name', `${weekBack ? '' : 'สัปดาห์นี้ '}${shortDay(days[0])} ถึง ${shortDay(days[6])}${total ? '' : ' ยังไม่มีเวลาอ่าน'}`);
  $('w-next').disabled = !weekBack;
  const sig = JSON.stringify([days, secs, mineV]);
  if (sig !== weekSig) {
    weekSig = sig;
    $('week').replaceChildren(...days.map((d, i) => {
      const s = secs[i], e = h('div', { class: 'stem' + (d === today ? ' today' : ''), style: `--n:${i}` });
      if (s) {
        e.append(h('span', { class: 'v' }, s < 3600 ? `${Math.round(s / 60)} นาที` : `${hours(s)} ชม.`));
        e.insertAdjacentHTML('beforeend', `<svg viewBox="-60 -66 120 72" aria-hidden="true">${lotusArt(.35 + .65 * s / most, mineV?.hue, mineV?.form, { top: true, few: true })}</svg>`);
        e.append(h('i', { style: `height:${Math.max(4, 165 * s / most)}px` }));
      }
      e.append(h('span', { class: 'd' }, thai(toDate(d), { weekday: 'short' })));
      return e;
    }));
  }
  let streak = 0, d = perDay.has(today) ? today : plus(today, -1);
  while (perDay.has(d)) { streak++; d = plus(d, -1); }
  if (streak) needMonths([d.slice(0, 7)]); // ต่อเนื่องข้ามเดือน โหลดเดือนก่อนมานับด้วย
  const passed = weekBack ? 7 : dow + 1;
  $('nums').replaceChildren(...[['รวมทั้งสัปดาห์', spell(total)], ['เฉลี่ยต่อวัน', spell(total / passed)], ['อ่านต่อเนื่อง', streak + ' วัน']].map(([a, b]) => h('div', {}, h('dt', {}, a), h('dd', {}, b))));
  const group = new Map(), score = new Map();
  for (const s of reads()) if (days.includes(s.date)) group.set(s.subject ?? '', (group.get(s.subject ?? '') ?? 0) + s.sec);
  const times = [...group].sort((a, b) => b[1] - a[1]);
  $('by-time').replaceChildren(...times.map(([n, s]) => meter(n, s / times[0][1], spell(s))));
  if (!times.length) $('by-time').append(h('p', { class: 'empty' }, 'สัปดาห์นี้ยังไม่มีข้อมูล เริ่มจับเวลาอ่านแล้วจะขึ้นที่นี่'));
  for (const id of Object.keys(keep.marks)) { const m = mark(id), n = items.get(id)?.v.subject; if (!m || n === undefined) continue; const x = score.get(n) ?? [0, 0]; score.set(n, [x[0] + m.right, x[1] + m.right + m.wrong]); }
  $('by-right').replaceChildren(...[...score].sort((a, b) => b[1][1] - a[1][1]).map(([n, [r, t]]) => meter(n, r / t, `ถูก ${r} จาก ${t} ครั้ง`)));
  if (!score.size) $('by-right').append(h('p', { class: 'empty' }, 'ทำโจทย์แล้วกดเฉลย ผลจะขึ้นที่นี่'));
  const mocks = sessions().filter(s => s.type === 'mock').sort((a, b) => b.at - a.at).slice(0, 8);
  $('mocks').replaceChildren(...mocks.map(s => h('li', { class: 'task' }, h('div', {}, s.subject ? chip(s.subject) : 'ทุกวิชา ', h('span', { class: 'when' }, `${shortDay(s.date)} ใช้เวลา ${spell(s.sec)}`)), h('strong', {}, `${s.right}/${s.total}`))));
  if (!mocks.length) $('mocks').append(h('li', { class: 'empty' }, 'ยังไม่เคยสอบ'));
};
$('w-prev').onclick = () => { weekBack++; renderStats(); };
$('w-next').onclick = () => { weekBack--; renderStats(); };

/* ---------- อ่านไม่พักนานที่สุด ---------- */
const upTime = ms => mmss(Math.floor(ms / 1000) * 1000);
const longest = () => crew().map(p => { // สถิติที่บันทึกไว้ หรือช่วงที่กำลังอ่านอยู่ถ้านานกว่า
  const best = +nonstop?.[p.id] || 0, l = live.get(p.id), run = p.id === me.uid ? (S.end && S.mode === 'read' && S.from ? Date.now() - S.from : 0) : l?.round === 'open' && l.until > now() ? now() - l.from : 0, sec = Math.min(604800, Math.floor(run / 1000));
  return { id: p.id, sec: Math.max(best, sec), on: sec >= 60 && sec >= best };
}).filter(x => x.sec >= 60).sort((a, b) => b.sec - a.sec);
const renderNonstop = () => {
  const all = longest(), at = all.findIndex(x => x.id === me.uid), show = all.slice(0, 5), rows = at > 4 ? [...show, all[at]] : show, sig = JSON.stringify([rows.map(x => [x.id, Math.floor(x.sec / 60), x.on, people.get(x.id)?.v]), at]);
  put('nonstop-me', !all.length ? 'ยังไม่มีใครมีสถิติ อ่านรวดเดียวเกินหนึ่งนาทีก็ขึ้นตารางแล้ว' : at < 0 ? 'คุณยังไม่มีสถิติ' : at === 0 ? 'ตอนนี้คุณอ่านได้นานที่สุดในกลุ่ม' : `คุณอยู่อันดับ ${at + 1} อีก ${spell(all[at - 1].sec - all[at].sec + 60)} จะแซง ${nameOf(all[at - 1].id)}`);
  if ($('nonstop').dataset.sig === sig) return;
  $('nonstop').dataset.sig = sig;
  $('nonstop').replaceChildren(...rows.map(x => h('li', { class: x.id === me.uid ? 'me' : '', value: all.indexOf(x) + 1 }, h('i', { class: 'nth' }, String(all.indexOf(x) + 1)), face(x.id), h('b', {}, x.id === me.uid ? 'คุณ' : nameOf(x.id)), x.on && h('span', { class: 'chip on' }, 'กำลังอ่านอยู่'), h('span', { class: 'long' }, spell(Math.floor(x.sec / 60) * 60)))));
};

/* ---------- หน้าอ่าน ---------- */
let readTab = 'timer';
const setRead = v => { readTab = v; renderRead(); };
const renderRounds = box => {
  const list = roundsOpen(), old = [...box.children], els = list.map(r => { // เปลี่ยนแค่เวลา ให้ใช้แถวเดิม ปุ่มจะได้ไม่หายไปใต้นิ้วตอนกำลังกด
    const line = roundLine(r), had = old.find(e => e.dataset.id === r.id), time = had?.querySelector('.when');
    line.dataset.id = r.id;
    if (!time) return line;
    put(time, line.querySelector('.when').textContent);
    return had.isEqualNode(line) ? had : line;
  });
  if (!same(box, els)) box.replaceChildren(...els);
  return list.length;
};
const renderRead = () => {
  segs($('read-seg'), [['timer', 'จับเวลา'], ['rank', 'อันดับและเป้า'], ['stats', 'สถิติของฉัน']], readTab, setRead);
  for (const t of ['timer', 'rank', 'stats']) $('read-' + t).hidden = t !== readTab;
  if (readTab === 'timer') { const n = renderRounds($('rounds')); put('rounds-none', n ? '' : 'ยังไม่มีรอบที่เปิดอยู่ เปิดรอบแล้วเพื่อนที่เข้าเว็บอยู่จะเห็นและกดเข้าร่วมได้'); $('round-add').hidden = !!S.round || S.mode === 'exam'; renderNonstop(); $('feast-try').hidden = !isOwner(); }
  if (readTab === 'rank') renderRank();
  if (readTab === 'stats') renderStats();
};
for (const [m, from, to] of [['read', 10, 60], ['rest', 5, 30]]) {
  for (let n = from; n <= to; n += 5) $('min-' + m).insertAdjacentHTML('beforeend', `<label><input type="radio" name="min-${m}" id="min-${m}-${n}" value="${n}">${n}</label>`);
  const own = h('input', { id: `min-${m}-own`, inputmode: 'numeric', autocomplete: 'off', maxlength: 9, placeholder: 'เช่น 90', 'aria-label': `กรอกนาทีที่จะ${NAME[m]}เอง` });
  $('min-' + m).append(h('label', { class: 'own' }, 'กรอกเอง', own, 'นาที'));
  $('min-' + m).onchange = e => { if (e.target === own) return draw(); S.min[m] = +e.target.value; save(); draw(); };
  own.oninput = () => { const n = wholeOf(own.value); if (n > 0) { S.min[m] = n; save(); draw(); } };
  own.onblur = () => draw();
  own.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); own.blur(); $('start-' + m).focus(); } };
  $('start-' + m).onclick = () => { S.mode = m; S.sid = null; S.acc = 0; start(); $('go').focus(); };
}
$('start-open').onclick = () => { startOpen(); $('go').focus(); };
$('t-subject').oninput = e => { S.subject = e.target.value.trim(); save(); };
$('round-add').onclick = roundForm;
$('go').onclick = $('fo-go').onclick = $('hero-go').onclick = toggle;
$('reset').onclick = $('fo-reset').onclick = reset;
addEventListener('click', () => { if (S.end && !osc) arm(); }); // หลังโหลดใหม่ เบราว์เซอร์ให้เปิดเสียงได้เมื่อผู้ใช้แตะหน้าก่อน

/* ---------- วาดเวลาและบึง ---------- */
underPond($('under')); toyKeys($('under'));
const hero = Pond($('hero')), deep = Pond($('focus-pond'), { moving: true, solo: true, side: true });
const rollTime = time => { // ตัวเลขใหม่ลอยขึ้นแทนตัวเก่า
  const box = $('fo-time'), old = [...box.children];
  box.classList.toggle('long', time.length > 7);
  if (old.length !== time.length) { box.replaceChildren(...[...time].map(c => h('span', c === ':' ? { class: 'colon' } : {}, c))); return; }
  old.forEach((e, i) => { if (e.textContent === time[i]) return; e.textContent = time[i]; if (!calm.matches) e.animate([{ transform: 'translateY(.35em)', opacity: 0 }, {}], { duration: 260, easing: 'ease-out' }); });
};
let heroAt = 0, wasLit = null;
const drawPond = () => { // ทั้งกลุ่มอยู่ในบึงเดียวกัน คนที่กำลังอ่านบัวจะบาน
  const lit = new Set(), resting = new Set(), small = innerWidth < 700, crop = plantNow(), all = crew().sort((a, b) => (b.id === me.uid) - (a.id === me.uid));
  hero.set(all.map(p => {
    const l = liveOf(p.id);
    if (l) (l.mode === 'rest' ? resting : lit).add(p.id);
    return { id: p.id, hue: p.v.hue, form: p.v.form, name: p.id === me.uid ? 'คุณ' : p.v.name, bloom: l ? Math.max(.3, l.bloom) : .06, asleep: !l, note: l ? (small ? leftText(l).replace(/^(อีก|อ่านมา) /, '') : leftText(l)) : '', plant: crop?.id === p.id && besideArt(crop), frog: !l ? '' : l.mode === 'rest' || !l.end ? 'nap' : 'up', duck: idles(p.id) };
  }));
  if (wasLit) for (const p of all) if (lit.has(p.id) !== wasLit.has(p.id)) hero.ring(p.id, 1.4);
  wasLit = lit;
  const n = lit.size, names = [...(n ? lit : resting)].filter(id => id !== me.uid).map(nameOf), sec = sum(readToday(), s => s.sec);
  put('hero-title', !n ? (resting.size ? `ตอนนี้มี ${resting.size} คนกำลังพัก` : 'บึงยังเงียบอยู่') : n === 1 && lit.has(me.uid) ? 'คุณเริ่มก่อนใคร' : `ตอนนี้มี ${n} คนกำลังอ่าน`);
  const eclipse = Sky.rahu(), hm = ms => { const d = new Date(ms); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
  $('hero-sky').hidden = !eclipse || Date.now() > eclipse.to;
  if (eclipse) put('hero-sky', `คืนนี้ราหูอมจันทร์ ${hm(eclipse.from)} ถึง ${hm(eclipse.to)} น. มืดสุด ${hm(eclipse.peak)} น.`);
  put('hero-who', !n && !resting.size ? 'เริ่มอ่านแล้วต้นของคุณจะบานให้เพื่อนเห็น' : names.length ? names.slice(0, 4).join(' ') + (names.length > 4 ? ` และอีก ${names.length - 4} คน` : '') : 'เพื่อนเปิดเข้ามาจะเห็นต้นของคุณกำลังบาน');
  if (black()) put('hero-who', TOO_LONG);
  put('hero-me', sec ? `วันนี้คุณอ่านแล้ว ${spell(sec)}` : 'วันนี้คุณยังไม่ได้จับเวลาอ่าน');
};
const draw = () => {
  growMine(); growPlant();
  if (!me) return;
  const time = freeRun() ? upTime(ran()) : mmss(remaining()), on = busy(), exam = S.mode === 'exam', loop = S.round ? ` รอบ ${S.loop}/${S.round.loops}` : '';
  const label = exam ? S.exam?.name || 'กำลังสอบ' : S.mode === 'wait' ? 'รอเริ่มพร้อมกัน' : S.end ? (S.round ? NAME[S.mode] + 'พร้อมกัน' + loop : 'กำลัง' + NAME[S.mode] + (S.mode === 'read' && S.subject ? ' ' + S.subject : '')) : on ? 'หยุดชั่วคราว' : !done ? 'พร้อมเมื่อไรกดเริ่ม' : S.mode === 'rest' ? 'ครบเวลาอ่านแล้ว' : 'หมดเวลาพักแล้ว';
  const go = S.round ? 'ดูรอบนี้' : S.end ? 'หยุด' : on ? 'ต่อ' : 'เริ่ม' + (NAME[S.mode] ?? 'อ่าน');
  put('time', time); put('label', label); put('go', exam ? 'ไปที่ข้อสอบ' : go); put('reset', S.round ? 'ออก' : on ? 'รีเซ็ต' : 'ปิด');
  put('hint', exam ? 'กำลังสอบอยู่ ส่งข้อสอบก่อนจึงจะจับเวลาอ่านได้' : S.round ? 'อยู่ในรอบอ่านพร้อมกัน กดออกจากรอบก่อนถ้าจะจับเวลาคนเดียว' : on ? 'กำลังจับเวลาอยู่ ถ้าจะเลือกใหม่ให้กดรีเซ็ตที่มุมขวาล่างก่อน' : 'เลือกนาทีแล้วกดเริ่ม เวลาจะนับอยู่ที่มุมขวาล่างของทุกหน้า และต้นของคุณจะบานในบึงให้เพื่อนเห็น');
  $('reset').hidden = exam;
  $('box').hidden = !on && !done || !$('focus').hidden;
  $('box').classList.toggle('done', !on);
  $('set-read').disabled = $('set-rest').disabled = $('set-open').disabled = on;
  $('t-focus').disabled = $('hero-focus').disabled = exam;
  $('hero-round').hidden = !!S.round || exam;
  for (const m of ['read', 'rest']) {
    const n = S.min[m], tile = $(`min-${m}-${n}`), own = $(`min-${m}-own`), typing = document.activeElement === own, was = $('min-' + m).querySelector('input:checked');
    if (tile && !tile.checked) tile.checked = true; else if (!tile && was) was.checked = false;
    if (!typing) { const t = tile ? '' : String(n); if (own.value !== t) own.value = t; }
    own.parentNode.classList.toggle('on', !tile);
  }
  put('hero-go', exam ? 'ไปที่ข้อสอบ' : S.round ? 'ดูรอบนี้' : on ? (S.end ? 'หยุดเวลา' : 'นับต่อ') : `เริ่ม${NAME[S.mode] ?? 'อ่าน'} ${S.min[S.mode] ?? S.min.read} นาที`);
  const title = on && S.end ? `${time} ${label}` : 'บึงอ่านหนังสือ';
  if (document.title !== title) document.title = title;
  const sec = Math.floor(Date.now() / 1000);
  if (page === 'pond' && sec !== heroAt) { heroAt = sec; drawPond(); if (sec % 5 === 0 || roundsOpen().some(r => r.v.start > now())) renderRounds($('hero-rounds')); }
  if (page === 'read' && readTab === 'timer' && sec % 5 === 0 && sec !== roundAt) { roundAt = sec; renderRounds($('rounds')); }
  if (!$('focus').hidden) {
    const v = people.get(me.uid)?.v ?? { hue: 0, form: 0 }, p = progress(), pals = S.round ? inRound(S.round.id).filter(x => x.id !== me.uid).slice(0, 8) : [], fin = S.round ? 0 : Math.min(8, readToday().filter(s => s.done).length);
    const crop = plantNow();
    deep.set([{ id: 'me', ...v, name: '', plant: crop?.mine && besideArt(crop), frog: !on ? '' : S.mode === 'rest' || !S.end ? 'nap' : 'up', bloom: S.mode === 'read' ? p : S.mode === 'rest' ? 1 : 0 }, ...pals.map(x => ({ id: x.id, ...people.get(x.id).v, bloom: Math.max(.25, x.bloom) })), ...Array.from({ length: fin }, (_, i) => ({ id: 'n' + i, hue: v.hue, form: v.form, name: '', bloom: 1 }))], on ? p : .5);
    rollTime(time); put('fo-label', trying ? 'ลองดู เวลายังไม่เดิน' : black() ? TOO_LONG : label + (pals.length ? ` กับเพื่อน ${pals.length} คน` : '')); put('fo-go', go); $('fo-go').hidden = !!S.round; $('fo-reset').hidden = !on; put('fo-reset', S.round ? 'ออกจากรอบ' : 'รีเซ็ต');
  }
};
let roundAt = 0;

/* ---------- โหมดโฟกัส ---------- */
let idle, focusBack;
const wake = () => { $('focus').classList.remove('idle'); clearTimeout(idle); idle = setTimeout(() => { if (S.end) $('focus').classList.add('idle'); }, 4000); };
const openFocus = () => {
  focusBack = document.activeElement;
  $('focus').hidden = false;
  document.body.style.overflow = 'hidden';
  $('app').inert = true;
  document.documentElement.requestFullscreen?.().catch(() => {}); // เปิดเต็มจอไม่ได้ก็ยังเต็มหน้าเว็บ
  if (!busy() && !trying) { if (S.mode !== 'rest') S.mode = 'read'; start(); }
  draw(); wake(); (trying ? $('try-exit') : S.round ? $('fo-exit') : $('fo-go')).focus();
};
const closeFocus = () => {
  if ($('focus').hidden) return;
  $('focus').hidden = true; endTry();
  document.body.style.overflow = '';
  $('app').inert = false;
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  draw(); focusBack?.focus();
};
$('hero-focus').onclick = $('t-focus').onclick = openFocus;
$('hero-round').onclick = roundForm;
$('fo-exit').onclick = closeFocus;
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) closeFocus(); });
$('focus').addEventListener('pointermove', wake);
$('focus').addEventListener('pointerdown', wake);
addEventListener('keydown', e => { if (!$('focus').hidden) { wake(); if (e.key === 'Escape') closeFocus(); } });
