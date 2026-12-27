/* แจ้งเตือนที่เด้งบนเครื่อง แม้ไม่ได้เปิดเว็บ: แต่ละคนเปิดเองทีละเครื่อง เจ้าของเว็บส่งจากหน้าประกาศ
   ไม่มีเซิร์ฟเวอร์ เบราว์เซอร์ของเจ้าของเว็บสั่ง Firebase Cloud Messaging เอง ด้วยสิทธิ์ที่ Google ให้ตอนกดอนุญาต (จำไว้ในหน้านี้ไม่ถึงชั่วโมง ไม่บันทึกที่ไหน) */
const RING_KEPT = KEPT + 'ring', RING_LATER = KEPT + 'ring-later', ringPath = () => 'pushes/' + me.uid;
const onApple = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let ring = '', ringWhy = ''; // '' ยังไม่รู้ | old กติกายังไม่มีที่เก็บ | demo | no | iphone | denied | off | wait | on
const ringMine = () => { try { const x = JSON.parse(localStorage.getItem(RING_KEPT)); return x?.uid === me?.uid ? x : null; } catch { return null; } };
const ringKeep = x => { try { if (x) localStorage.setItem(RING_KEPT, JSON.stringify(x)); else localStorage.removeItem(RING_KEPT); } catch { /* โหมดไม่ระบุตัวตน */ } };
const setRing = (state, why = '') => { ring = state; ringWhy = why; renderRing(); showWarnings(); };
const ringToken = async () => {
  await navigator.serviceWorker.register('ring-sw.js', { updateViaCache: 'none' });
  const got = await Promise.race([navigator.serviceWorker.ready.then(reg => Cloud.device(reg)), new Promise((_, no) => setTimeout(no, 25000, { code: 'timeout' }))]);
  if (!got) throw { code: 'unsupported' };
  return got;
};
const saveRing = async (dev, t, row) => {
  const d = { [dev]: { t, at: Cloud.NOW } }, old = Object.entries(row?.d ?? {}).filter(([k]) => k !== dev).sort((a, b) => (b[1].at ?? 0) - (a[1].at ?? 0));
  for (const [k, x] of old.filter(([, x], i) => i >= 7 || x.t === t)) d[k] = Cloud.DEL; // คนละไม่เกิน 8 เครื่อง และเครื่องเดียวไม่ซ้ำสองแถว
  await Cloud.commit([['merge', ringPath(), { d, at: Cloud.NOW }]]);
};
const startRing = async () => {
  let row;
  try { row = await Cloud.read(ringPath()); } catch (e) { return setRing(e?.code === 'permission-denied' ? 'old' : ''); }
  if (!inside) return;
  if (Cloud.demo) return setRing('demo');
  if (!('serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window)) return setRing(onApple && !navigator.standalone ? 'iphone' : 'no');
  const x = ringMine(), saved = x && row?.d?.[x.dev], may = Notification.permission;
  if (may !== 'granted' || !saved) { if (saved) dropRing(); return setRing(may === 'denied' ? 'denied' : 'off'); }
  setRing('on');
  try { const t = await ringToken(); if (t !== saved.t) await saveRing(x.dev, t, row); } catch (e) { console.info('ring', e); } // เลขเครื่องเปลี่ยนได้เอง ตรวจทุกครั้งที่เปิดเว็บ
};
const openRing = async () => {
  if (ring === 'iphone') return goTo('#club');
  const may = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
  if (may !== 'granted') { setRing(may === 'denied' ? 'denied' : 'off'); return toast(may === 'denied' ? 'เบราว์เซอร์บล็อกไว้ ดูวิธีแก้ในหน้าฉันและกลุ่ม' : 'ยังไม่ได้เปิด กดเปิดอีกครั้งแล้วเลือกอนุญาต'); }
  setRing('wait');
  try {
    const t = await ringToken(), row = await Cloud.read(ringPath()), dev = ringMine()?.dev ?? 'd' + Math.random().toString(36).slice(2, 10);
    await saveRing(dev, t, row);
    ringKeep({ uid: me.uid, dev }); setRing('on'); toast('เปิดแจ้งเตือนบนเครื่องนี้แล้ว');
  } catch (e) {
    console.info('ring', e);
    setRing(e?.code === 'permission-denied' ? 'old' : 'off', String(e?.code ?? e?.name ?? 'error').replace('messaging/', ''));
    toast('เปิดแจ้งเตือนไม่สำเร็จ ลองใหม่ หรือเปิดเว็บใน Chrome');
  }
};
const dropRing = async () => { // ออกจากระบบหรือปิดเอง เครื่องนี้ต้องไม่ได้รับของบัญชีนี้อีก
  const x = ringMine();
  if (!x) return;
  ringKeep(null);
  await Promise.race([Promise.allSettled([Cloud.commit([['merge', ringPath(), { d: { [x.dev]: Cloud.DEL }, at: Cloud.NOW }]]), navigator.serviceWorker?.getRegistration().then(r => r?.pushManager.getSubscription()).then(s => s?.unsubscribe())]), new Promise(r => setTimeout(r, 3000))]);
};

/* ---------- ปุ่มเปิดในหน้าฉันและกลุ่ม และคำชวนในหน้าหลัก ---------- */
const RING_SAYS = {
  demo: 'หน้าลองเล่นเปิดแจ้งเตือนไม่ได้', wait: 'กำลังเปิด รอสักครู่',
  no: 'เบราว์เซอร์นี้เด้งแจ้งเตือนไม่ได้ เปิดเว็บใน Chrome หรือ Edge แล้วกลับมาหน้านี้',
  denied: 'เบราว์เซอร์บล็อกแจ้งเตือนของเว็บนี้ไว้ กดไอคอนหน้าที่อยู่เว็บ เปลี่ยน การแจ้งเตือน เป็น อนุญาต แล้วรีเฟรช',
  off: 'ประกาศของกลุ่มจะเด้งบนเครื่องนี้ แม้ไม่ได้เปิดเว็บ เปิดทีละเครื่อง',
  on: 'เปิดอยู่ ประกาศของกลุ่มจะเด้งบนเครื่องนี้ แม้ไม่ได้เปิดเว็บ',
};
const renderRing = () => {
  const box = $('club-ring'), sig = ring + ringWhy + isOwner();
  box.hidden = !ring || ring === 'old';
  if (box.hidden || box.dataset.state === sig) return;
  box.dataset.state = sig;
  const test = h('button', { class: 'small', id: 'ring-test', onclick: async () => { test.disabled = true; await testRing(); test.disabled = false; } }, 'ลองเด้งที่เครื่องนี้');
  box.replaceChildren(...[h('div', { class: 'head' }, h('h2', {}, 'แจ้งเตือนบนเครื่องนี้'), ring === 'off' && h('button', { class: 'main small', id: 'ring-on', onclick: openRing }, 'เปิดแจ้งเตือน')),
    ring === 'iphone' ? h('ol', { class: 'howto' }, h('li', {}, 'เปิดเว็บนี้ใน Safari แล้วกดปุ่มแชร์'), h('li', {}, 'เลือก เพิ่มไปยังหน้าจอโฮม'), h('li', {}, 'เปิดเว็บจากไอคอนที่ได้ ล็อกอิน แล้วกลับมาหน้านี้เพื่อกดเปิดแจ้งเตือน ใช้ได้ตั้งแต่ iOS 16.4'))
      : h('p', { class: ring === 'denied' ? 'bad' : 'when', id: 'ring-now', role: 'status' }, RING_SAYS[ring]),
    ringWhy && h('p', { class: 'bad' }, `เปิดไม่สำเร็จ (${ringWhy})`),
    ring === 'on' && h('div', { class: 'btns tight' }, isOwner() && test, h('button', { class: 'small', id: 'ring-off', onclick: async () => { await dropRing(); setRing('off'); toast('ปิดแจ้งเตือนบนเครื่องนี้แล้ว'); } }, 'ปิดบนเครื่องนี้'))].filter(Boolean));
};
const askRing = () => { // ชวนครั้งเดียวต่อเครื่อง หลังจากนั้นเปิดได้ในหน้าฉันและกลุ่ม
  if (page !== 'pond' || !['off', 'iphone', 'wait'].includes(ring)) return false;
  try { return !localStorage.getItem(RING_LATER); } catch { return false; }
};
const ringLater = () => { try { localStorage.setItem(RING_LATER, '1'); } catch { /* ถามใหม่ครั้งหน้า */ } showWarnings(); };
const ringBtn = () => h('button', { class: 'main small', id: 'ask-ring', disabled: ring === 'wait', onclick: () => { if (ring === 'iphone') ringLater(); openRing(); } }, { iphone: 'ดูวิธีบน iPhone', wait: 'กำลังเปิด' }[ring] ?? 'เปิดแจ้งเตือน');

/* ---------- ส่ง: เจ้าของเว็บเท่านั้น ---------- */
let ringPass = null;
const getPass = async () => {
  if (ringPass && Date.now() < ringPass.till) return ringPass.key;
  const key = await Cloud.pushKey();
  if (!key) throw { code: 'none' };
  ringPass = { key, till: Date.now() + 50 * 6e4 };
  return key;
};
const PASS_SAYS = {
  'auth/popup-blocked': 'เบราว์เซอร์กันหน้าต่างของ Google ไว้ อนุญาตป๊อปอัปของเว็บนี้แล้วกดอีกครั้ง', 'auth/user-mismatch': 'เลือกบัญชี Google เดียวกับที่ล็อกอินอยู่ แล้วกดอีกครั้ง',
  'auth/network-request-failed': 'ต่อเน็ตไม่ติด ลองอีกครั้ง',
};
const passTrouble = e => PASS_SAYS[e?.code] ?? 'ยังไม่ได้กดอนุญาตในหน้าต่างของ Google';
const ringOne = async (key, t, word) => {
  try {
    const r = await fetch(`https://fcm.googleapis.com/v1/projects/${window.CONFIG.projectId}/messages:send`, { method: 'POST', headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: { token: t, data: word, webpush: { headers: { TTL: '172800', Urgency: 'high' } } } }) });
    if (r.ok) return '';
    const text = await r.text();
    return /UNREGISTERED/.test(text) ? 'gone' : /SCOPE_INSUFFICIENT/.test(text) ? 'scope' : /SERVICE_DISABLED/.test(text) ? 'closed' : r.status === 401 ? 'scope' : r.status === 403 ? 'right' : 'fail';
  } catch { return 'fail'; }
};
const RING_TROUBLE = {
  gone: 'เครื่องนั้นปิดแจ้งเตือนไปแล้ว ให้เขาเปิดใหม่ในหน้าฉันและกลุ่ม', scope: 'Google ยังไม่ให้สิทธิ์ส่ง กดอีกครั้งแล้วติ๊กอนุญาตให้ครบ', closed: 'ต้องเปิด Firebase Cloud Messaging API ในโปรเจกต์ก่อน',
  right: 'บัญชีนี้ไม่ใช่เจ้าของโปรเจกต์ Firebase จึงส่งแจ้งเตือนไม่ได้', fail: 'ส่งไม่สำเร็จ ลองอีกครั้ง',
};
const ringOut = async (key, devs, word) => { // devs: [{ who, dev, t }] คืนว่าใครได้รับ ใครไม่ได้ เพราะอะไร
  const back = await Promise.all(devs.map(async x => ({ ...x, why: await ringOne(key, x.t, word) })));
  if (back.some(x => x.why === 'scope')) ringPass = null;
  for (const x of back) if (x.why === 'gone') Cloud.commit([['update', 'pushes/' + x.who, { ['d.' + x.dev]: Cloud.DEL }]]).catch(() => {});
  const got = new Set(back.filter(x => !x.why).map(x => x.who)), lost = back.filter(x => x.why && !got.has(x.who));
  return { got: [...got], lost, why: lost[0]?.why ?? '' };
};
const ringWord = (id, text) => ({ id, title: `${nameOf(me.uid)} ประกาศ`, text: cutTo(text, 300) });
const ringList = rows => rows.flatMap(r => Object.entries(r.d ?? {}).filter(([, x]) => x?.t).map(([dev, x]) => ({ who: r.id, dev, t: String(x.t) })));
const testRing = async () => {
  let key;
  try { key = await getPass(); } catch (e) { return toast(passTrouble(e)); }
  const x = ringMine(), row = await Cloud.read(ringPath()).catch(() => null), devs = ringList(row ? [{ ...row, id: me.uid }] : []).filter(y => y.dev === x?.dev);
  const out = await ringOut(key, devs, { ...ringWord('test', ''), title: 'บึงอ่านหนังสือ', text: 'แจ้งเตือนบนเครื่องนี้ใช้ได้แล้ว' });
  if (out.why === 'closed') return closedApi();
  toast(out.got.length ? 'ส่งแล้ว ดูว่ามีแจ้งเตือนเด้งขึ้นมาไหม' : RING_TROUBLE[out.why] ?? 'เปิดแจ้งเตือนบนเครื่องนี้ก่อน');
};
const apiLink = () => h('a', { href: `https://console.cloud.google.com/apis/library/fcm.googleapis.com?project=${window.CONFIG.projectId}`, target: '_blank', rel: 'noopener' }, 'เปิดหน้า Firebase Cloud Messaging API');
const closedApi = () => sheet('เปิดบริการแจ้งเตือนก่อน', [h('ol', { class: 'howto' }, h('li', {}, apiLink()), h('li', {}, 'กด Enable (เปิดใช้)'), h('li', {}, 'รอ 1 ถึง 2 นาที แล้วกลับมาลองอีกครั้ง'))]);
