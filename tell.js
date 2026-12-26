/* ---------- ประกาศถึงทุกคน: เจ้าของเว็บพิมพ์ครั้งเดียว ขึ้นในเว็บของทุกคน และเปิดอีเมลที่ใส่ผู้รับไว้ให้แล้ว ---------- */
const RULES = 14; // รุ่นของ firestore.rules ต้องตรงกับเลขใน match /rules/{n} แก้กติกาเมื่อไรเพิ่มทั้งสองที่
const siteUrl = () => location.origin + location.pathname;
const linked = s => s.split(/(https?:\/\/[^\s<>"']+)/).map((p, i) => i % 2 ? h('a', { href: p, target: '_blank', rel: 'noopener' }, p) : p);
const notices = () => kinds('notice').filter(x => x.at > now() - 30 * 864e5).sort((a, b) => b.at - a.at);
const newNotices = () => notices().filter(x => x.by !== me.uid && x.at > Math.max(wasWarned(), people.get(me.uid)?.at ?? 0)); // คนเพิ่งเข้ากลุ่มไม่ต้องเห็นประกาศก่อนหน้า
const noticeRow = (x, spot, fresh) => h('li', { class: fresh ? 'new' : '' }, face(x.by), h('button', { class: 'open', id: `${spot}-${x.id}`, onclick: () => openNotice(x) }, h('span', {}, h('b', {}, nameOf(x.by)), ' ' + cutTo(x.v.text, 160)), h('span', { class: 'when' }, ago(x.at))));
const openNotice = x => {
  const d = sheet('ประกาศ', []);
  d.append(h('p', { class: 'text' }, linked(x.v.text)), byline(x), h('div', { class: 'btns' }, actsOf(x, { closed: () => d.close() })));
};

/* ---------- อีเมลของสมาชิก: เห็นได้แค่เจ้าตัวกับเจ้าของเว็บ ---------- */
const keepMail = async () => { // กติการุ่นเก่ายังไม่มีที่เก็บ พลาดก็ลองใหม่ตอนเปิดเว็บครั้งหน้า
  try { if (me.email && (await Cloud.read('mails/' + me.uid))?.email !== me.email) await Cloud.commit([['set', 'mails/' + me.uid, { email: me.email, at: Cloud.NOW }]]); } catch { /* ไม่กระทบอย่างอื่น */ }
};
const dropMail = uid => Cloud.commit([['del', 'mails/' + uid]]).catch(() => {});
const mailLink = (to, text) => { // คอมเปิดหน้าเขียนของ Gmail มือถือเปิดแอปอีเมล ผู้รับอยู่ในช่อง ถึง เพราะส่งเป็นสำเนาลับแล้วไปตกในสแปม เพื่อนจึงเห็นอีเมลของกัน
  const web = matchMedia('(hover:hover) and (pointer:fine)').matches, all = to.map(x => encodeURIComponent(x).replace('%40', '@')).join(','), chars = [...text];
  const make = n => {
    const cut = n < chars.length, body = `${chars.slice(0, n).join('')}${cut ? '… อ่านต่อในเว็บ' : ''}\n\n${nameOf(me.uid)}\n${siteUrl()}`, title = encodeURIComponent(`${cutTo(text.split('\n')[0], 60)} (บึงอ่านหนังสือ)`);
    return web ? `https://mail.google.com/mail/?authuser=${encodeURIComponent(me.email)}&view=cm&fs=1&to=${all}&su=${title}&body=${encodeURIComponent(body)}` : `mailto:${all}?subject=${title}&body=${encodeURIComponent(body)}`;
  };
  let n = chars.length;
  while (n > 40 && make(n).length > 7000) n -= 40; // ลิงก์ยาวเกินแล้ว Gmail ไม่เปิด
  return make(n);
};

const tellForm = async () => {
  const text = h('textarea', { rows: 4, maxlength: 600, id: 'tell-text', placeholder: 'เช่น พรุ่งนี้เอาใบงานเคมีมาด้วย' }), mail = h('input', { type: 'checkbox', id: 'tell-mail', disabled: true });
  const known = h('p', { class: 'when', id: 'tell-who', role: 'status' }, 'กำลังดูอีเมลของเพื่อน'), hint = h('p', { class: 'sub', id: 'tell-hint' }), go = h('a', { class: 'button main', id: 'tell-go', role: 'button', tabindex: '0', href: '#' }, 'ประกาศ'), copy = h('button', { type: 'button', class: 'small', id: 'tell-copy', hidden: true }, 'คัดลอกอีเมลทุกคน');
  let to = [], sending = false;
  const d = sheet('ประกาศถึงทุกคน', [field('ข้อความ', text), h('label', { class: 'check' }, mail, 'ส่งเข้าอีเมลด้วย'), known, hint, h('div', { class: 'btns' }, go, copy)], { id: 'tell' });
  const paint = () => {
    const word = text.value.trim(), by = mail.checked && to.length > 0;
    go.setAttribute('aria-disabled', String(!word || sending));
    if (word && by) { go.href = mailLink(to, word); go.target = '_blank'; go.rel = 'noopener'; } else { go.href = '#'; go.removeAttribute('target'); }
    put(hint, by ? 'กดแล้วทุกคนเห็นในเว็บทันที และหน้าเขียนอีเมลจะเปิดขึ้นมาพร้อมข้อความกับผู้รับ ให้กดส่งในนั้นอีกครั้ง เพื่อนที่ได้รับจะเห็นอีเมลของกัน' : 'กดแล้วทุกคนเห็นในเว็บทันที คนที่ยังไม่ได้เปิดเว็บจะเห็นตอนเปิดครั้งหน้า');
  };
  text.oninput = () => { d.dirty = !!text.value.trim(); say(''); paint(); };
  mail.onchange = paint;
  go.onkeydown = e => { if (e.key === ' ') { e.preventDefault(); go.click(); } };
  go.onclick = async e => { // เป็นลิงก์จริง อีเมลจึงเปิดในจังหวะที่กด เบราว์เซอร์ไม่กัน
    const word = text.value.trim(), by = go.target === '_blank';
    if (!word || sending) { e.preventDefault(); if (!word) { say('พิมพ์ข้อความก่อน'); text.focus(); } return; }
    if (!by) e.preventDefault();
    sending = true;
    const ops = []; addItem(ops, 'notice', { text: word });
    const sent = await send(ops);
    sending = false;
    if (!sent) { if (send.code === 'permission-denied') say(OLD_RULES); return paint(); }
    d.dirty = false; d.close(); refresh();
    toast(by ? 'ประกาศในเว็บแล้ว เหลือกดส่งในหน้าอีเมลที่เปิดขึ้นมา' : 'ประกาศแล้ว ทุกคนเห็นในเว็บ');
  };
  copy.onclick = async () => { try { await navigator.clipboard.writeText(to.join(', ')); toast('คัดลอกแล้ว วางในช่อง ถึง ของอีเมล'); } catch { say('คัดลอกไม่ได้ ลองใน Chrome หรือ Safari'); } };
  paint(); text.focus();
  try {
    const { rows } = await Cloud.list('mails'), mails = new Map(rows.map(r => [r.id, str(r.email)])), friends = crew().filter(p => p.id !== me.uid), none = friends.filter(p => !mails.get(p.id));
    to = friends.map(p => mails.get(p.id)).filter(Boolean);
    put(known, !friends.length ? 'ยังไม่มีเพื่อนในกลุ่ม' : `มีอีเมลแล้ว ${to.length} จาก ${friends.length} คน${none.length ? ` ที่เหลือจะมาเองเมื่อเขาเปิดเว็บครั้งหน้า: ${none.map(p => p.v.name).join(', ')}` : ''}`);
    mail.disabled = !to.length; mail.checked = to.length > 0; copy.hidden = !to.length;
  } catch (e) { put(known, e?.code === 'permission-denied' ? OLD_RULES : 'โหลดอีเมลไม่สำเร็จ ปิดแล้วลองใหม่'); known.classList.toggle('bad', e?.code === 'permission-denied'); }
  paint();
};

/* ---------- กติกาฐานข้อมูล: บอกเจ้าของเว็บว่าวางรุ่นล่าสุดหรือยัง ---------- */
const OLD_RULES = 'ฐานข้อมูลยังใช้กติการุ่นเก่า วางรุ่นใหม่ก่อน วิธีอยู่ในหน้า ฉันและกลุ่ม';
let rulesState = '', rulesText = '';
const checkRules = async () => {
  rulesState = 'wait'; renderRules();
  try { await Cloud.read('rules/' + RULES, { fresh: true }); rulesState = 'ok'; } catch (e) { rulesState = e?.code === 'permission-denied' ? 'old' : 'fail'; }
  if (rulesState === 'old' && !rulesText) try { const r = await fetch('firestore.rules?v=' + RULES); if (r.ok) rulesText = await r.text(); } catch { /* ปุ่มคัดลอกจะพาไปเปิดไฟล์แทน */ }
  renderRules();
};
const renderRules = () => {
  const box = $('club-rules');
  box.hidden = !isOwner();
  if (box.hidden || box.dataset.state === rulesState + !!rulesText) return;
  if (!rulesState) return void checkRules();
  box.dataset.state = rulesState + !!rulesText;
  const again = h('button', { class: 'small', id: 'rules-again', onclick: checkRules }, 'ตรวจอีกครั้ง'), id = window.CONFIG?.projectId;
  const copy = h('button', { class: 'main small', id: 'rules-copy', onclick: async () => { try { if (!rulesText) throw 0; await navigator.clipboard.writeText(rulesText); toast('คัดลอกกติกาแล้ว ไปวางใน Firebase ได้เลย'); } catch { window.open('firestore.rules?v=' + RULES, '_blank', 'noopener'); } } }, 'คัดลอกกติกาทั้งหมด');
  box.replaceChildren(h('div', { class: 'head' }, h('h2', {}, 'กติกาฐานข้อมูล'), rulesState === 'fail' && again),
    ...(rulesState === 'old' ? [h('p', { class: 'bad' }, 'ยังเป็นรุ่นเก่า ประกาศถึงทุกคนและรอบอ่านแบบไม่จำกัดจะใช้ได้หลังวางรุ่นใหม่'),
      h('ol', { class: 'howto' }, h('li', {}, copy), h('li', {}, h('a', { href: `https://console.firebase.google.com/project/${id ?? '_'}/firestore/rules`, target: '_blank', rel: 'noopener', id: 'rules-open' }, 'เปิดหน้า Rules ของ Firebase')), h('li', {}, 'ลบของเดิมในช่องนั้นทั้งหมด วางของใหม่ แล้วกด Publish'), h('li', {}, 'รอสักครู่ แล้วกลับมา ', again))]
      : [h('p', { class: 'when', id: 'rules-now', role: 'status' }, { wait: 'กำลังตรวจ', ok: 'ใช้รุ่นล่าสุดแล้ว', fail: 'ตรวจไม่ได้ อาจต่อเน็ตไม่ติด' }[rulesState])]));
};
$('club-tell').onclick = tellForm;

/* ---------- ลิงก์ที่มีตารางเรียนอยู่ข้างใน (#table=...) ข้อมูลอยู่ในลิงก์เท่านั้น ไม่ส่งไปไหน ---------- */
let gift = '';
const takeGift = () => {
  const got = /^#table=([\w-]+)$/.exec(location.hash)?.[1];
  if (!got) return false;
  gift = got; history.replaceState(null, '', location.pathname + location.search + '#work');
  return true;
};
const openGift = async () => {
  if (!gift || !ready) return;
  const code = gift; gift = '';
  try {
    const bytes = Uint8Array.from(atob(code.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
    const got = readTable(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text());
    workTab = 'table'; goTo('#work'); refresh(); openTable(got);
  } catch (e) { console.info(e); toast(typeof e === 'string' ? e : 'ลิงก์ตารางเรียนนี้ไม่ครบ คัดลอกมาใหม่ทั้งลิงก์'); }
};
takeGift();
