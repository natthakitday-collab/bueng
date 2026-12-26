/* ---------- การ์ดและโน้ต: เก็บไว้คนเดียวก่อน แล้วค่อยแบ่งทีละชุดหรือทีละแผ่น ---------- */
const putMine = (ops, id, kind, v, at) => ops.push(['set', mineAt('mine/' + id), { kind, v, at: at ?? Cloud.NOW, up: Cloud.NOW, gone: null }]);
const share = async x => { // ใช้รหัสเดิม คิวทบทวนของการ์ดจึงไม่หาย
  const old = items.get(x.id), ops = [];
  if (old) change(ops, old, 'back', { gone: null }); else addItem(ops, x.kind, x.raw, { id: x.id });
  ops.push(['merge', mineAt('mine/' + x.id), { up: Cloud.NOW, gone: Cloud.NOW, moved: true }]);
  if (x.kind === 'deck') ops.push(['merge', mineAt('keep/srs'), { decks: { [x.id]: true } }]);
  if (!await send(ops)) return false;
  if (old && JSON.stringify(old.raw) !== JSON.stringify(x.raw)) { const more = []; change(more, items.get(x.id), 'edit', { v: x.raw, flags: {} }); await send(more); }
  toast(`แบ่ง${KIND[x.kind]}ให้กลุ่มแล้ว`);
  return true;
};
const unshare = x => trash(x, ops => { if (x.by === me.uid) putMine(ops, x.id, x.kind, x.raw, x.at); }); // ของเจ้าตัวกลับไปอยู่ในส่วนตัว
const dropMine = async x => { // ลบของส่วนตัว อยู่ในถังขยะที่เห็นแค่เจ้าตัว
  if (!await send([['merge', mineAt('mine/' + x.id), { up: Cloud.NOW, gone: Cloud.NOW }]])) return false;
  toast(`ลบ${KIND[x.kind]}แล้ว`, { label: 'กู้คืน', run: () => send([['merge', mineAt('mine/' + x.id), { up: Cloud.NOW, gone: null }]]) });
  return true;
};
const ownActs = (x, { edit, closed, spot = 'd' }) => { // ปุ่มของชิ้นที่ยังไม่ได้แบ่งใคร
  const del = h('button', { type: 'button', class: 'small', id: `${spot}-del-${x.id}` }, 'ลบ');
  del.onclick = sure(del, async () => { if (await dropMine(x)) closed?.(); });
  return [h('button', { type: 'button', class: 'small', id: `${spot}-share-${x.id}`, onclick: () => share(x) }, 'แบ่งให้กลุ่ม'), edit && h('button', { type: 'button', class: 'small', id: `${spot}-edit-${x.id}`, onclick: edit }, 'แก้'), del].filter(Boolean);
};

/* ---------- แฟลชการ์ด: ชุดใช้ร่วมกัน คิวทบทวนเป็นของใครของมัน ---------- */
const GAP = [0, 1, 3, 7, 14, 30]; // จำได้แต่ละครั้ง เว้นนานขึ้น (วัน)
let cDeck = '', cNow = null, flipped = false;
const picked = id => !!keep.srs.decks?.[id];
const decksAll = () => [...ownOf('deck'), ...kinds('deck')].sort((a, b) => b.at - a.at);
const deckOf = id => { const x = mine.get(id); return x && !x.gone ? ownOf('deck').find(d => d.id === id) : alive(items.get(id)) ? items.get(id) : null; };
const queueOf = x => x.v.cards.map(c => { const [box, due, seen] = str(keep.srs.m?.[`${x.id}_${c.id}`]).split('|'); return { ...c, deck: x, key: `${x.id}_${c.id}`, box: +box || 0, due: due || today, seen: +seen || 0 }; });
const dueCards = () => decksAll().filter(x => (x.own || picked(x.id)) && (!cDeck || x.id === cDeck)).flatMap(queueOf).filter(c => c.due <= today).sort((a, b) => a.seen - b.seen);
const grade = async (c, ok) => {
  const box = ok ? Math.min(c.box + 1, GAP.length - 1) : 0, el = $('deck').querySelector('.flip');
  if (el && !calm.matches) await el.animate([{}, { transform: `rotateX(180deg) translate(${ok ? 60 : -60}%, 0) rotate(${ok ? -8 : 8}deg)`, opacity: 0 }], { duration: 260, easing: 'ease-in' }).finished;
  const val = `${box}|${plus(today, GAP[box])}|${Date.now()}`;
  keep.srs.m = { ...keep.srs.m, [c.key]: val }; cNow = null; flipped = false; renderCards();
  remember('srs', c.key, val);
};
const renderCards = () => {
  const all = decksAll(), inUse = all.filter(x => x.own || picked(x.id));
  cDeck = inUse.some(x => x.id === cDeck) ? cDeck : '';
  const sel = $('c-deck'), sig = inUse.map(x => x.id + x.v.title).join('|');
  if (sel.dataset.sig !== sig) { sel.dataset.sig = sig; sel.replaceChildren(h('option', { value: '' }, 'ทุกชุดของฉัน'), ...inUse.map(x => h('option', { value: x.id }, x.v.title))); }
  sel.value = cDeck;
  const due = dueCards(), c = due.find(x => x.key === cNow?.key) ?? due[0], box = $('deck');
  put('c-left', !inUse.length ? '' : due.length ? `ต้องทบทวนวันนี้ ${due.length} ใบ` : 'ทบทวนครบแล้ว');
  if (!c) {
    cNow = null;
    const next = inUse.filter(x => !cDeck || x.id === cDeck).flatMap(queueOf).map(x => x.due).filter(d => d > today).sort()[0];
    box.replaceChildren(h('p', { class: 'empty' }, !inUse.length ? 'ยังไม่มีชุดที่กำลังทบทวน ทำชุดใหม่ หรือกดหยิบชุดของเพื่อนด้านล่างมาทบทวน' : `วันนี้หมดแล้ว${next ? ` รอบต่อไป ${dayText(next)}` : ''}`));
  } else if (JSON.stringify([c.f, c.b, c.box]) !== cNow?.sig || cNow.key !== c.key || !box.querySelector('.flip')) {
    if (cNow?.key !== c.key) flipped = false;
    cNow = { key: c.key, sig: JSON.stringify([c.f, c.b, c.box]) };
    const acts = h('div', { class: 'btns' }), back = h('span', {}, c.b, h('small', {}, 'คำตอบ')), front = h('span', {}, c.f, h('small', {}, 'กดเพื่อพลิก'));
    const flip = h('button', { class: 'flip', id: 'flip', onclick: () => { flipped = !flipped; show(); } }, front, back), next = GAP[Math.min(c.box + 1, GAP.length - 1)];
    const show = () => {
      flip.classList.toggle('back', flipped);
      front.setAttribute('aria-hidden', flipped); back.setAttribute('aria-hidden', !flipped);
      acts.replaceChildren(...(flipped ? [h('button', { onclick: () => grade(c, false) }, 'ยังจำไม่ได้'), h('button', { class: 'main', onclick: () => grade(c, true) }, `จำได้ อีก ${next} วันเจอกัน`)] : []));
    };
    show();
    box.replaceChildren(h('p', { class: 'when' }, chip(c.deck.v.subject), ' ', c.deck.v.title), flip, acts);
    if (!calm.matches) flip.animate([{ transform: 'translateY(30px) scale(.94)', opacity: 0 }, {}], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
  }
  $('decks').replaceChildren(...all.map(x => {
    const n = x.own || picked(x.id) ? queueOf(x).filter(c => c.due <= today).length : 0;
    return h('li', { class: 'task' }, h('button', { class: 'open', id: 'deck-open-' + x.id, onclick: () => openDeck(x) }, h('span', {}, h('b', {}, x.v.title), ' ', x.v.subject && chip(x.v.subject)),
      h('span', { class: 'meta' }, x.own ? h('span', {}, 'ของฉัน ยังไม่ได้แบ่ง') : [face(x.by), h('span', {}, `ทำโดย ${nameOf(x.by)} ${ago(x.at)}`)], h('span', {}, `${x.v.cards.length} ใบ${n ? ` ถึงคิววันนี้ ${n}` : ''}`), flagsOf(x).length > 0 && h('span', { class: 'bad' }, icon('flag'), 'มีคนแจ้งว่าผิด'))),
      h('div', { class: 'acts' }, x.own ? h('button', { class: 'small', id: 'deck-share-' + x.id, onclick: () => share(x) }, 'แบ่งให้กลุ่ม') : h('button', { class: 'small', id: 'deck-pick-' + x.id, 'aria-pressed': String(picked(x.id)), onclick: () => send([['merge', mineAt('keep/srs'), { decks: { [x.id]: picked(x.id) ? Cloud.DEL : true } }]]) }, picked(x.id) ? 'เลิกทบทวน' : 'หยิบมาทบทวน')));
  }));
  if (!all.length) $('decks').append(h('li', { class: 'empty' }, 'ยังไม่มีชุดการ์ด'));
};
$('c-deck').onchange = e => { cDeck = e.target.value; cNow = null; renderCards(); };
addEventListener('keydown', e => { // แป้นลัด: เว้นวรรค = พลิก, 1 = ยังจำไม่ได้, 2 = จำได้
  if (page !== 'cards' || !cNow || topSheet() || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.repeat) return;
  if (e.key === ' ' && !/BUTTON|SUMMARY|A/.test(e.target.tagName)) { e.preventDefault(); $('flip').click(); }
  if (flipped && (e.key === '1' || e.key === '2')) $('deck').querySelectorAll('.btns button')[+e.key - 1]?.click();
});
const openDeck = x => {
  const info = h('div'), list = h('ol', { class: 'pairs' }), d = sheet('', [info, list], { wide: true });
  d.paint = () => {
    const now = deckOf(x.id);
    if (!now) return d.close();
    put(d.head, now.v.title);
    info.replaceChildren(...[h('p', {}, chip(now.v.subject), ` ${now.v.cards.length} ใบ`), now.own ? h('p', { class: 'when' }, 'ชุดนี้เห็นแค่คุณ จนกว่าจะกดแบ่งให้กลุ่ม') : byline(now), flagBox(now),
      h('div', { class: 'btns' }, now.own ? ownActs(now, { edit: () => deckForm(deckOf(x.id)), closed: () => d.close() }) : deckActs(now, () => d.close()))].filter(Boolean));
    list.replaceChildren(...now.v.cards.map(c => h('li', {}, h('span', {}, c.f), h('span', {}, c.b))));
  };
  d.paint();
};
const deckActs = (x, closed) => { // เลิกแบ่ง = ชุดกลับไปอยู่กับคนทำ
  const acts = actsOf(x, { edit: () => deckForm(deckOf(x.id)), closed }), del = acts.find(b => b.id === 'd-del-' + x.id);
  if (del) del.onclick = sure(del, async () => { if (await unshare(items.get(x.id))) closed?.(); }, 'กดอีกครั้งเพื่อยืนยัน');
  return acts;
};
const deckForm = x => {
  const cards = x ? x.v.cards.map(c => ({ ...c })) : [{ f: '', b: '' }, { f: '', b: '' }, { f: '', b: '' }], box = h('div', { class: 'cardrows' });
  const title = h('input', { id: 'k-title', required: true, maxlength: 80, autocomplete: 'off', value: x?.v.title ?? '', placeholder: 'เช่น ศัพท์บทที่ 4' }), subject = h('input', { id: 'k-subject', list: 'subjects', maxlength: 40, autocomplete: 'off', value: x?.v.subject ?? '' });
  const row = c => h('div', { class: 'cardrow' }, h('textarea', { rows: 2, maxlength: 500, 'aria-label': 'ด้านหน้า', placeholder: 'ด้านหน้า (คำถาม)', value: c.f, oninput: e => { c.f = e.target.value; } }), h('textarea', { rows: 2, maxlength: 1000, 'aria-label': 'ด้านหลัง', placeholder: 'ด้านหลัง (คำตอบ)', value: c.b, oninput: e => { c.b = e.target.value; } }),
    h('button', { type: 'button', class: 'x', 'aria-label': 'เอาใบนี้ออก', onclick: e => { cards.splice(cards.indexOf(c), 1); e.target.closest('.cardrow').remove(); d.dirty = true; } }, '✕'));
  const more = list => { for (const c of list) { if (cards.length >= 200) return say('หนึ่งชุดใส่ได้ 200 ใบ'); cards.push(c); box.append(row(c)); } };
  const bulk = h('textarea', { rows: 4, id: 'k-bulk', 'aria-label': 'พิมพ์หลายใบ', placeholder: 'photosynthesis = การสังเคราะห์ด้วยแสง\nroot = ราก' });
  const d = sheet(x ? 'แก้ชุดการ์ด' : 'ทำชุดการ์ด', h('form', { onsubmit: async e => {
    e.preventDefault();
    const v = { title: title.value.trim(), subject: subject.value.trim(), cards: cards.filter(c => c.f.trim() && c.b.trim()).map(c => ({ id: c.id ?? 'c' + Math.random().toString(36).slice(2, 9), f: c.f.trim(), b: c.b.trim() })) }, ops = [];
    if (!v.title) return say('ใส่ชื่อชุดก่อน');
    if (!v.cards.length) return say('ใส่การ์ดอย่างน้อยหนึ่งใบ ต้องมีทั้งด้านหน้าและด้านหลัง');
    if (x && !x.own) { useSubject(ops, v.subject); if (!revise(ops, x, v)) return; } else putMine(ops, x?.id ?? Cloud.newId(), 'deck', v, x?.at);
    if (await send(ops)) { d.close(); toast(x ? 'แก้ชุดการ์ดแล้ว' : 'ทำชุดการ์ดแล้ว ตอนนี้เห็นแค่คุณ กดแบ่งให้กลุ่มได้เมื่อพร้อม'); }
  } }, h('div', { class: 'two' }, field('ชื่อชุด', title), field('วิชา', subject)), box, h('button', { type: 'button', class: 'small', onclick: () => { more([{ f: '', b: '' }]); box.lastChild.querySelector('textarea').focus(); } }, 'เพิ่มอีกใบ'),
    h('details', {}, h('summary', {}, 'พิมพ์หลายใบพร้อมกัน'), h('p', { class: 'sub' }, 'บรรทัดละใบ คั่นด้านหน้ากับด้านหลังด้วยเครื่องหมาย ='), bulk, h('button', { type: 'button', class: 'small', onclick: () => {
      const got = bulk.value.split('\n').map(l => l.split(/\s*=\s*(.*)/s)).filter(p => p[0]?.trim() && p[1]?.trim()).map(p => ({ f: p[0].trim().slice(0, 500), b: p[1].trim().slice(0, 1000) }));
      if (!got.length) return say('ยังไม่มีบรรทัดที่มีเครื่องหมาย =');
      for (let i = cards.length - 1; i >= 0; i--) if (!cards[i].f && !cards[i].b) { cards.splice(i, 1); box.children[i].remove(); }
      more(got); bulk.value = '';
    } }, 'ใส่เป็นการ์ด')), h('div', { class: 'btns' }, h('button', { class: 'main' }, 'บันทึก'), h('button', { type: 'button', onclick: () => d.close() }, 'ยกเลิก'))), { wide: true });
  box.append(...cards.map(row));
  title.focus();
};
$('c-add').onclick = () => deckForm();

/* ---------- โน้ตย่อ ---------- */
let noteTab = 'mine', nNow = null, nTimer = 0, nBusy = false, nDirty = false, nAt = null, cNote = null;
const saveNote = async () => { // ของส่วนตัวบันทึกเองขณะพิมพ์
  clearTimeout(nTimer);
  if (!nNow || !nDirty || nBusy) return;
  const id = nNow, v = { title: $('n-title').value.trim(), subject: $('n-subject').value.trim(), body: $('n-body').value }, ops = [];
  if (!v.title && !v.body.trim()) { nDirty = false; return; }
  nBusy = true; nDirty = false;
  put('n-state', 'กำลังบันทึก');
  putMine(ops, id, 'note', v, nAt);
  const ok = await send(ops);
  nBusy = false;
  if (nNow !== id) return;
  if (!ok) { nDirty = true; put('n-state', 'ยังไม่ได้บันทึก'); } else if (nDirty) saveNote(); else put('n-state', 'บันทึกแล้ว เห็นแค่คุณ');
};
const fillNote = v => { $('n-title').value = v?.title ?? ''; $('n-subject').value = v?.subject ?? ''; $('n-body').value = v?.body ?? ''; };
const openNote = async x => {
  if (nDirty) await saveNote();
  if (x && !x.own) { noteTab = 'club'; cNote = x.id; nNow = null; }
  else { noteTab = 'mine'; nNow = x?.id ?? Cloud.newId(); nAt = x?.at ?? null; nDirty = false; fillNote(x?.v); put('n-state', ''); }
  renderNotes();
  $('notes').classList.add('open');
  if (!x) $('n-title').focus();
};
const closeNote = () => { nNow = cNote = null; nDirty = false; $('notes').classList.remove('open'); renderNotes(); };
const clubNote = x => {
  const acts = actsOf(x, { edit: () => noteForm(items.get(x.id)), spot: 'n' }), del = acts.find(b => b.id === 'n-del-' + x.id);
  if (del) del.onclick = sure(del, async () => { if (await unshare(items.get(x.id))) closeNote(); }, 'กดอีกครั้งเพื่อยืนยัน');
  return [h('h2', { class: 'title' }, x.v.title || 'ไม่มีหัวข้อ'), x.v.subject && chip(x.v.subject), byline(x), flagBox(x), h('p', { class: 'text body' }, x.v.body), h('div', { class: 'btns' }, acts)].filter(Boolean);
};
const noteForm = x => { // โน้ตที่แบ่งแล้วแก้แบบกดบันทึก เพราะทุกครั้งลงประวัติ
  const title = h('input', { id: 'g-title', maxlength: 120, value: x.v.title, autocomplete: 'off' }), subject = h('input', { id: 'g-subject', list: 'subjects', maxlength: 40, value: x.v.subject, autocomplete: 'off' }), body = h('textarea', { id: 'g-body', rows: 14, maxlength: 20000, value: x.v.body });
  const d = sheet('แก้โน้ตของกลุ่ม', h('form', { onsubmit: async e => {
    e.preventDefault();
    const ops = [], v = { title: title.value.trim(), subject: subject.value.trim(), body: body.value };
    useSubject(ops, v.subject);
    if (!revise(ops, x, v)) return;
    if (await send(ops)) { d.close(); toast('แก้โน้ตแล้ว'); }
  } }, h('div', { class: 'two' }, field('หัวข้อ', title), field('วิชา', subject)), field('เนื้อหา', body), h('div', { class: 'btns' }, h('button', { class: 'main' }, 'บันทึก'), h('button', { type: 'button', onclick: () => d.close() }, 'ยกเลิก'))), { wide: true });
};
const renderNotes = () => {
  segs($('note-seg'), [['mine', 'ของฉัน'], ['club', 'ของกลุ่ม']], noteTab, async v => { if (nDirty) await saveNote(); noteTab = v; $('notes').classList.remove('open'); renderNotes(); });
  const find = $('n-search').value.trim().toLowerCase(), all = noteTab === 'mine' ? ownOf('note') : kinds('note');
  const list = all.filter(n => !find || `${n.v.title} ${n.v.subject} ${n.v.body}`.toLowerCase().includes(find)).sort((a, b) => (b.mod ?? b.up) - (a.mod ?? a.up)), now = noteTab === 'mine' ? nNow : cNote;
  $('n-list').replaceChildren(...list.map(n => h('button', { id: 'note-' + n.id, 'aria-current': n.id === now && 'true', onclick: () => openNote(n) }, h('b', {}, n.v.title || 'ไม่มีหัวข้อ'), ' ', n.v.subject && chip(n.v.subject), h('small', {}, n.own ? n.v.body.split('\n')[0] : `เขียนโดย ${nameOf(n.by)} ${ago(n.mod)}`))));
  if (!list.length) $('n-list').append(h('p', { class: 'empty' }, find ? 'ไม่พบโน้ตที่ค้นหา' : noteTab === 'mine' ? 'ยังไม่มีโน้ต' : 'ยังไม่มีใครแบ่งโน้ต เปิดโน้ตของคุณแล้วกดแบ่งให้กลุ่มได้'));
  const own = noteTab === 'mine' && nNow, club = noteTab === 'club' && alive(items.get(cNote)) && items.get(cNote);
  $('n-form').hidden = !own; $('n-read').hidden = !club; $('n-none').hidden = !!(own || club);
  if (!own) $('n-acts').replaceChildren();
  if (!club) $('n-read').replaceChildren(); else $('n-read').replaceChildren(h('button', { type: 'button', class: 'small back', onclick: closeNote }, 'กลับไปรายการ'), ...clubNote(club));
  if (own) {
    const saved = ownOf('note').find(n => n.id === nNow);
    if (saved && !nDirty && !nBusy && !$('n-form').contains(document.activeElement)) fillNote(saved.v); // อีกเครื่องแก้โน้ตนี้ ให้ขึ้นตาม ถ้าไม่ได้กำลังพิมพ์อยู่
    $('n-acts').replaceChildren(...(saved ? ownActs(saved, { closed: closeNote, spot: 'n' }) : []));
    const go = $('n-share-' + nNow); if (go) go.onclick = async () => { if (nDirty) await saveNote(); const x = ownOf('note').find(n => n.id === nNow); if (x && await share(x)) { cNote = x.id; nNow = null; noteTab = 'club'; renderNotes(); } };
  }
};
$('n-add').onclick = () => openNote();
$('n-back').onclick = async () => { await saveNote(); if (!nDirty) closeNote(); };
$('n-search').oninput = renderNotes;
$('n-form').onsubmit = e => { e.preventDefault(); saveNote(); };
$('n-form').oninput = () => { nDirty = true; put('n-state', 'กำลังพิมพ์'); clearTimeout(nTimer); nTimer = setTimeout(saveNote, 2500); };
document.addEventListener('visibilitychange', () => { if (document.hidden) saveNote(); });
