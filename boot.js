/* ---------- วาดหน้าที่เห็นอยู่ ---------- */
const PAINT = { pond: renderPond, work: renderWork, quiz: renderQuiz, cards: renderCards, read: renderRead, log: renderLog, club: renderClub };
renderAll = () => {
  if (!me || $('app').hidden) return;
  steady(() => {
    const names = subjectNames(), sig = names.join('|'), my = people.get(me.uid)?.v;
    if ($('subjects').dataset.sig !== sig) { $('subjects').dataset.sig = sig; $('subjects').replaceChildren(...names.map(n => h('option', { value: n }))); }
    const soon = tasks().filter(x => !sent(x.id) && daysTo(x.v.date) <= 1 && daysTo(x.v.date) >= -14).length;
    put('due-n', String(soon)); $('due-n').hidden = !soon;
    if (my && $('me').dataset.sig !== my.hue + '.' + my.form) { $('me').dataset.sig = my.hue + '.' + my.form; $('me').replaceChildren(face(me.uid)); }
    badgeBell(); showWarnings(); checkRound(); settleRooms();
    nameLog();
    if (page !== 'log' || logView() !== 'log') closeLog();
    PAINT[page]?.();
    for (const d of document.querySelectorAll('dialog[open]')) d.paint?.();
    draw();
  });
};
addEventListener('hashchange', () => { if (takeGift()) openGift(); route(); });
$('goal-link').onclick = () => { readTab = 'rank'; };
$('privacy').append(privacyBox());

/* ---------- หน้าก่อนเข้ากลุ่ม ---------- */
const gatePond = Pond($('gate-pond'), { sky: .5, side: true });
const GUESTS = [[0, 0], [10, 2], [7, 1], [3, 0], [9, 4], [6, 2], [11, 3]].map(([hue, form], i) => ({ id: 'g' + i, hue, form, name: '' }));
const showGuests = b => gatePond.set(GUESTS.map((g, i) => ({ ...g, bloom: b ? .55 + .45 * ((i * 37 % 10) / 10) : .05, asleep: !b })));
showGuests(false); setTimeout(showGuests, 300, true);
const inApp = () => { const u = navigator.userAgent; return / Line\//i.test(u) ? 'LINE' : /FBAN|FBAV|FB_IAB/.test(u) ? 'Facebook' : /Instagram/.test(u) ? 'Instagram' : /BytedanceWebview|musical_ly|TikTok/i.test(u) ? 'TikTok' : null; };
const outBtn = () => h('button', { type: 'button', class: 'small', onclick: () => Cloud.logout() }, `ออกจาก ${me?.email ?? 'บัญชีนี้'}`);
const LOGIN_ERR = {
  'auth/popup-closed-by-user': 'หน้าต่างล็อกอินถูกปิดก่อนเสร็จ ลองอีกครั้ง ถ้าใช้บัญชีของโรงเรียน ให้เปลี่ยนเป็น Gmail ส่วนตัว', 'auth/cancelled-popup-request': '', 'auth/popup-blocked': 'เบราว์เซอร์กันหน้าต่างล็อกอินไว้ อนุญาตป๊อปอัปให้เว็บนี้แล้วลองใหม่',
  'auth/network-request-failed': 'ต่ออินเทอร์เน็ตไม่ได้ ลองใหม่อีกครั้ง', 'auth/unauthorized-domain': `ยังไม่ได้อนุญาตให้ ${location.hostname} ใช้ล็อกอิน เจ้าของเว็บต้องเพิ่มโดเมนนี้ใน Firebase หน้า Authentication แท็บ Settings หัวข้อ Authorized domains`,
  'auth/operation-not-allowed': 'ยังไม่ได้เปิดล็อกอินด้วย Google ใน Firebase หน้า Authentication แท็บ Sign-in method', 'auth/configuration-not-found': 'ยังไม่ได้เปิดระบบล็อกอินใน Firebase หน้า Authentication',
};
const meForm = (v, button, text, job) => {
  const p = plantPicker(v), go = h('button', { class: 'main' }, button);
  return h('form', { onsubmit: async e => { e.preventDefault(); const got = p.get(); if (!got.name) return; go.disabled = true; try { await job(got); } catch (x) { console.warn(x); $('gate-err').textContent = trouble(x); } go.disabled = false; } }, p.el, text, h('div', { class: 'btns' }, go, outBtn()));
};
const guess = () => ({ name: '', hue: Math.floor(Math.random() * HUES.length), form: Math.floor(Math.random() * FORMS.length) });
const GATE = {
  load: () => [h('p', { class: 'wait' }, 'กำลังเปิดบึง')],
  setup: () => [h('p', {}, 'เว็บนี้ยังไม่ได้ต่อฐานข้อมูล ใส่ค่า Firebase ในไฟล์ config.js ก่อน วิธีทำอยู่ใน README.md')],
  webview: app => {
    const url = location.origin + location.pathname + '?openExternalBrowser=1';
    return [h('p', {}, `Google ไม่ให้ล็อกอินจากในแอป ${app} ต้องเปิดเว็บนี้ใน Chrome หรือ Safari`), h('div', { class: 'btns' }, app === 'LINE' && h('a', { class: 'button main', href: url }, 'เปิดในเบราว์เซอร์'), h('button', { onclick: async e => { try { await navigator.clipboard.writeText(location.origin + location.pathname); e.target.textContent = 'คัดลอกแล้ว ไปวางใน Chrome หรือ Safari'; } catch { e.target.textContent = location.origin + location.pathname; } } }, 'คัดลอกลิงก์')),
      app !== 'LINE' && h('p', { class: 'when' }, 'หรือกดเมนูมุมขวาบนของแอป แล้วเลือกเปิดในเบราว์เซอร์')];
  },
  login: () => [h('p', {}, 'งานที่ต้องส่ง คลังโจทย์ การ์ด และการอ่านพร้อมกันของกลุ่มเรา'), h('div', { class: 'btns' }, h('button', { class: 'main', id: 'login', onclick: async () => { // ต้องเปิดหน้าต่างทันทีในจังหวะที่กด
    $('gate-err').textContent = '';
    try { await Cloud.login(); } catch (e) { console.warn(e); $('gate-err').textContent = LOGIN_ERR[e?.code] ?? `ล็อกอินไม่สำเร็จ ลองอีกครั้ง (${e?.code ?? e})`; }
  } }, 'เข้าด้วยบัญชี Google')), h('p', { class: 'when' }, 'เข้าได้เฉพาะคนที่เจ้าของเว็บกดรับ ใช้ Gmail ส่วนตัว เพราะบัญชีของโรงเรียนอาจถูกปิดไว้')],
  first: () => [h('p', {}, 'คุณเป็นคนแรกที่เข้ามา จึงได้เป็นเจ้าของเว็บ คนต่อไปที่ขอเข้าต้องรอคุณกดรับ'), meForm(guess(), 'เปิดบึง', null, async v => {
    const ops = [], a = entry(ops, 'club', 'main', null, null, 'open', null, { goal: 50 }), b = entry(ops, 'members', me.uid, null, null, 'join', null, v);
    ops.push(['set', 'club/main', { owner: me.uid, up: Cloud.NOW, log: a, v: { goal: 50 } }], ['set', 'members/' + me.uid, { ok: true, at: Cloud.NOW, up: Cloud.NOW, log: b, v }]);
    await Cloud.commit(ops);
  })],
  join: note => [note && h('p', { class: 'bad' }, note), h('p', {}, 'ตั้งชื่อเล่นกับเลือกว่าจะเป็นต้นอะไรในบึง แล้วส่งคำขอให้เจ้าของเว็บกดรับ'), meForm(askMine?.v ?? guess(), 'ขอเข้ากลุ่ม', privacyBox(), v => Cloud.commit([['set', 'asks/' + me.uid, { at: Cloud.NOW, email: me.email, v }]]).then(() => { askMine = { v }; gate('wait'); }))],
  wait: () => [h('p', {}, `ส่งคำขอในชื่อ ${askMine?.v.name ?? ''} แล้ว พอเจ้าของเว็บกดรับ หน้านี้จะเปิดให้เอง`), h('div', { class: 'btns' }, h('button', { class: 'small', onclick: () => gate('join') }, 'แก้ชื่อหรือต้นไม้'), outBtn())],
  out: () => [h('p', {}, 'ตอนนี้คุณไม่ได้อยู่ในกลุ่มแล้ว ถ้าคิดว่าผิดพลาด ขอเข้าใหม่ได้'), h('div', { class: 'btns' }, h('button', { class: 'main', onclick: () => gate('join') }, 'ขอเข้าใหม่'), outBtn())],
  error: e => [h('p', {}, e?.code === 'permission-denied' ? 'ฐานข้อมูลยังไม่ได้วางกติกา เจ้าของเว็บต้องคัดลอก firestore.rules ไปวางใน Firebase หน้า Firestore แท็บ Rules แล้วกด Publish' : `ต่อฐานข้อมูลไม่ได้ ${e?.code === 'unavailable' ? 'ตรวจอินเทอร์เน็ตแล้วลองใหม่' : `(${e?.code ?? e})`}`), h('div', { class: 'btns' }, h('button', { class: 'main', onclick: () => location.reload() }, 'ลองใหม่'))],
};
let gateNow = '', askMine = null;
const gate = (kind, data) => {
  gateNow = kind;
  $('gate').hidden = !kind; $('app').hidden = !!kind;
  if (kind) $('gate-box').replaceChildren(h('h1', {}, 'บึงอ่านหนังสือ'), ...GATE[kind](data).filter(Boolean), h('p', { class: 'err', id: 'gate-err', role: 'alert' }));
  clearTimeout(stuck);
  if (kind === 'load') stuck = setTimeout(() => put('gate-err', 'ยังต่อฐานข้อมูลไม่ได้ ตรวจอินเทอร์เน็ต ถ้าใช้ตัวกันโฆษณาอยู่ให้ปิดสำหรับเว็บนี้แล้วเปิดใหม่'), 12000);
};
let stuck;

/* ---------- เข้ากลุ่มแล้ว: ฟังข้อมูล ---------- */
let inside = false, stops = [], stopWeek = null, askStop = null;
const lost = e => { console.warn(e); if (inside && e?.code === 'permission-denied') return; toast('การเชื่อมต่อหลุด ข้อมูลที่เห็นอาจไม่ล่าสุด ลองเปิดหน้านี้ใหม่'); };
const hear = (path, o, cb) => new Promise(ok => stops.push(Cloud.watch(path, o, (s, m) => { cb(s); refresh(); if (!m.cache) ok(); }, lost)));
const watchWeek = () => {
  stopWeek?.();
  const monday = mondayOf(today);
  stopWeek = Cloud.watch('weeks/' + monday, null, x => { week = x ?? {}; refresh(); }, lost);
  Cloud.read('weeks/' + plus(monday, -7)).then(x => { lastWeek = x ?? {}; refresh(); }, () => {});
};
const measure = async () => { // นาฬิกาเครื่องนี้ต่างจากเซิร์ฟเวอร์เท่าไร
  const a = Date.now();
  await Cloud.commit([['merge', mineAt('keep/me'), { ping: Cloud.NOW }]]);
  const b = Date.now(), p = (await Cloud.read(mineAt('keep/me')))?.ping;
  if (p && b - a < 4000) { const s = p - (a + b) / 2; skew = Math.abs(s) > 1500 ? Math.round(s) : 0; }
};
const greeted = new Set();
const callRounds = () => { // มีคนเพิ่งเปิดรอบอ่าน
  for (const r of roundsOpen()) {
    if (greeted.has(r.id)) continue;
    greeted.add(r.id);
    if (r.by !== me.uid && !S.round && S.mode !== 'exam' && now() - r.at < 12e4) toast(`${nameOf(r.by)} ชวนอ่านพร้อมกัน ${r.v.start > now() ? `เริ่มใน ${soonText(r.v.start - now())}` : 'เริ่มแล้ว'}`, { label: 'เข้าร่วม', run: () => joinRound(items.get(r.id)) });
  }
};
const enter = async () => {
  inside = true;
  load();
  $('t-subject').value = S.subject;
  const jobs = [
    hear('members', {}, s => { for (const p of s.changed) people.set(p.id, p); for (const id of s.removed) people.delete(id); }),
    hear('club/main', null, x => { club = x ?? club; }),
    hear(mineAt('keep'), {}, s => { for (const x of s.changed) { if (x.id === 'ticks' || x.id === 'marks') keep[x.id] = x.m ?? {}; else if (x.id === 'srs') keep.srs = { m: x.m ?? {}, decks: x.decks ?? {} }; else if (x.id === 'me') keep.me = x; } }),
    hear('live', {}, s => { for (const x of s.changed) live.set(x.id, x); for (const id of s.removed) live.delete(id); }),
    hear('weeks/nonstop', null, x => { nonstop = x ?? {}; }),
    hear('weeks/tree', null, x => { treeDoc = x ?? {}; }),
    follow('items', items, () => { ver++; refresh(); if (ready) callRounds(); }, lost),
    follow(mineAt('mine'), mine, () => { ver++; refresh(); }, lost),
  ];
  watchWeek();
  await Promise.all(jobs.slice(0, 2));
  if (!inside) return;
  gate(null); route(); renderAll();
  if (isOwner()) stops.push(Cloud.watch('asks', {}, s => { for (const a of s.changed) asks.set(a.id, a); for (const id of s.removed) asks.delete(id); refresh(); }, lost));
  const slow = setTimeout(() => toast('ยังโหลดข้อมูลไม่เสร็จ กำลังลองต่อให้'), 12000);
  await Promise.all(jobs);
  clearTimeout(slow);
  if (!inside) return;
  ready = true;
  for (const r of roundsOpen()) greeted.add(r.id);
  await Promise.all([loadMonth(today.slice(0, 7)), loadMonth(mondayOf(today).slice(0, 7)), measure()]).catch(e => console.warn(e));
  if (S.round || (S.end && S.mode === 'read')) tellLive();
  renderAll(); flush(); tellScore(4000); setTimeout(purge, 9000);
  openGift(); keepMail(); startRing();
};
const leave = () => { inside = ready = false; for (const s of stops) s(); stops = []; stopWeek?.(); closeLog(); forgetPlant(); picker = null; ring = ''; ringPass = null; $('me-form').replaceChildren(); topSheet()?.close(); };
const askOrWait = async () => { // ยังไม่ใช่สมาชิก: เคยส่งคำขอหรือยัง
  askStop?.();
  askStop = Cloud.watch('asks/' + me.uid, null, (x, { cache }) => {
    if (x) { askMine = x; if (gateNow !== 'join' || !$('gate-box').querySelector('form')) gate('wait'); return; }
    if (cache) return;
    if (gateNow === 'wait') setTimeout(() => { if (gateNow === 'wait' && !inside) gate('join', 'เจ้าของเว็บยังไม่ได้รับคำขอนี้ ถ้าเป็นเพื่อนในกลุ่มจริง บอกเขาแล้วส่งใหม่ได้'); }, 2500);
    else if (gateNow !== 'join') gate('join');
  }, e => gate('error', e));
};
let userStop = null;
const onUser = u => {
  if (me && u?.uid !== me.uid) { leave(); return location.reload(); } // เปลี่ยนบัญชี เริ่มใหม่ทั้งหน้า ข้อมูลไม่ปนกัน
  if (!u) { const app = inApp(); return app ? gate('webview', app) : gate('login'); }
  me = u;
  if (gateNow !== 'load') gate('load');
  userStop?.();
  userStop = Cloud.watch('members/' + u.uid, null, async (x, { cache }) => {
    if (x?._wait) return; // รอเซิร์ฟเวอร์ยืนยันก่อน ไม่อย่างนั้นยังอ่านอะไรไม่ได้
    if (x?.ok) { askStop?.(); askStop = null; if (!inside) enter(); return; }
    if (cache) return; // ยังไม่ได้ถามเซิร์ฟเวอร์
    if (inside) leave();
    if (x) { if (gateNow !== 'wait' && gateNow !== 'join') gate('out'); return askWatchOnly(); }
    try { if (!await Cloud.read('club/main')) return gate('first'); } catch (e) { if (e?.code !== 'permission-denied') return gate('error', e); } // อ่านไม่ได้ = มีเจ้าของแล้ว
    askOrWait();
  }, e => gate('error', e));
};
const askWatchOnly = () => { Cloud.read('asks/' + me.uid).then(x => { if (x && !inside) { askMine = x; gate('wait'); } }, () => {}); };

/* ---------- เริ่ม ---------- */
addEventListener('storage', e => { if (me && e.key === storeKey()) { load(); if (!S.end) disarm(); testSig = ''; refresh(); } }); // อีกแท็บเปลี่ยน
document.addEventListener('visibilitychange', () => { if (me) tick(); });
setInterval(() => {
  if (!me || $('app').hidden) return;
  tick();
  if (iso(new Date()) !== today) { const old = mondayOf(today); today = iso(new Date()); if (mondayOf(today) !== old) watchWeek(); refresh(); }
}, 250);
gate(window.CONFIG ? 'load' : 'setup');
if (window.CONFIG) {
  const demo = window.CONFIG === 'demo', s = document.createElement('script');
  s.src = (demo ? 'demo.js' : 'cloud.js') + (/\?.*/.exec(document.currentScript?.src ?? '')?.[0] ?? '');
  s.onload = () => { try { Cloud = demo ? openDemo() : openCloud(window.CONFIG); Cloud.onUser(onUser); } catch (e) { console.warn(e); gate('error', e); } };
  s.onerror = () => gate('error', { code: 'unavailable' });
  document.body.append(s);
}
