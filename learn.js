/* ---------- ชุดการ์ดส่วนตัวจากรุ่นก่อน ---------- */
// ชุดที่ทำใหม่ทุกคนเห็นทันที ส่วนชุดที่ทำไว้ตอนเว็บยังบอกว่า "เห็นแค่คุณ" ยังเป็นความลับ จนกว่าเจ้าตัวจะกดแบ่งเอง
const putMine = (ops, id, kind, v, at) => ops.push(['set', mineAt('mine/' + id), { kind, v, at: at ?? Cloud.NOW, up: Cloud.NOW, gone: null }]);
const share = async (x, quiet) => { // ใช้รหัสเดิม คิวทบทวนของการ์ดจึงไม่หาย
  const old = items.get(x.id), ops = [];
  if (old) change(ops, old, 'back', { gone: null }); else addItem(ops, x.kind, x.raw, { id: x.id });
  ops.push(['merge', mineAt('mine/' + x.id), { up: Cloud.NOW, gone: Cloud.NOW, moved: true }]);
  if (x.kind === 'deck') ops.push(['merge', mineAt('keep/srs'), { decks: { [x.id]: true } }]);
  if (!await send(ops)) return false;
  if (old && JSON.stringify(old.raw) !== JSON.stringify(x.raw)) { const more = []; change(more, items.get(x.id), 'edit', { v: x.raw, flags: {} }); await send(more); }
  if (!quiet) toast(`แบ่ง${KIND[x.kind]}ให้กลุ่มแล้ว`);
  return true;
};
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
let cDeck = '', cBy = '', cNow = null, flipped = false;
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
    box.replaceChildren(h('p', { class: 'empty' }, !inUse.length ? 'ยังไม่มีชุดที่กำลังทบทวน ทำชุดใหม่ หรือกดหยิบมาทบทวนที่ชุดของเพื่อนด้านล่าง' : `วันนี้หมดแล้ว${next ? ` รอบต่อไป ${dayText(next)}` : ''}`));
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
  const old = all.filter(x => x.own), makers = [...new Set(all.map(x => x.by))].sort((a, b) => (b === me.uid) - (a === me.uid) || nameOf(a).localeCompare(nameOf(b), 'th')), many = id => all.filter(x => x.by === id).length;
  if (!makers.includes(cBy)) cBy = '';
  const by = $('c-by'), names = makers.map(id => `${id === me.uid ? 'ของฉัน' : nameOf(id)} (${many(id)})`), mark = makers.join() + names.join();
  if (by.dataset.sig !== mark) { by.dataset.sig = mark; by.replaceChildren(h('option', { value: '' }, `ทุกคน (${all.length})`), ...makers.map((id, i) => h('option', { value: id }, names[i]))); }
  by.value = cBy; by.parentNode.hidden = makers.length < 2;
  $('c-old').hidden = !old.length;
  if (old.length) $('c-old').replaceChildren(h('p', {}, `มี ${old.length} ชุดที่คุณทำไว้ก่อนหน้านี้ เพื่อนยังไม่เห็น`), h('button', { class: 'small', id: 'c-share-all', onclick: async e => { e.currentTarget.disabled = true; let n = 0; for (const x of old) { if (!await share(x, true)) break; n++; } if (n) toast(`แบ่งให้กลุ่มแล้ว ${n} ชุด`); refresh(); } }, 'แบ่งให้เพื่อนเห็นทั้งหมด'));
  $('decks').replaceChildren(...all.filter(x => !cBy || x.by === cBy).map(x => {
    const n = x.own || picked(x.id) ? queueOf(x).filter(c => c.due <= today).length : 0;
    return h('li', { class: 'task' }, h('button', { class: 'open', id: 'deck-open-' + x.id, onclick: () => openDeck(x) }, h('span', {}, h('b', {}, x.v.title), ' ', x.v.subject && chip(x.v.subject)),
      h('span', { class: 'meta' }, x.own ? h('span', {}, 'ของฉัน เพื่อนยังไม่เห็น') : [face(x.by), h('span', {}, `ทำโดย ${nameOf(x.by)} ${ago(x.at)}`)], h('span', {}, `${x.v.cards.length} ใบ${n ? ` ถึงคิววันนี้ ${n}` : ''}`), flagsOf(x).length > 0 && h('span', { class: 'bad' }, icon('flag'), 'มีคนแจ้งว่าผิด'))),
      h('div', { class: 'acts' }, x.own ? h('button', { class: 'small', id: 'deck-share-' + x.id, onclick: () => share(x) }, 'แบ่งให้กลุ่ม') : h('button', { class: 'small', id: 'deck-pick-' + x.id, 'aria-pressed': String(picked(x.id)), onclick: () => send([['merge', mineAt('keep/srs'), { decks: { [x.id]: picked(x.id) ? Cloud.DEL : true } }]]) }, picked(x.id) ? 'เลิกทบทวน' : 'หยิบมาทบทวน')));
  }));
  if (!all.length) $('decks').append(h('li', { class: 'empty' }, 'ยังไม่มีชุดการ์ด'));
};
$('c-by').onchange = e => { cBy = e.target.value; renderCards(); };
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
      h('div', { class: 'btns' }, (now.own ? ownActs : actsOf)(now, { edit: () => deckForm(deckOf(x.id)), closed: () => d.close() }))].filter(Boolean));
    list.replaceChildren(...now.v.cards.map(c => h('li', {}, h('span', {}, c.f), h('span', {}, c.b))));
  };
  d.paint();
};
const deckForm = (x, start) => { // start = การ์ดที่ได้มาจากโน้ตหรือไฟล์ ให้ตรวจก่อนบันทึก
  const cards = x ? x.v.cards.map(c => ({ ...c })) : start ? start.cards.map(c => ({ ...c })) : [{ f: '', b: '' }, { f: '', b: '' }, { f: '', b: '' }], box = h('div', { class: 'cardrows' });
  const title = h('input', { id: 'k-title', required: true, maxlength: 80, autocomplete: 'off', value: x?.v.title ?? start?.title ?? '', placeholder: 'เช่น ศัพท์บทที่ 4' }), subject = h('input', { id: 'k-subject', list: 'subjects', maxlength: 40, autocomplete: 'off', value: x?.v.subject ?? '' });
  const row = c => h('div', { class: 'cardrow' }, h('textarea', { rows: 2, maxlength: 500, 'aria-label': 'ด้านหน้า', placeholder: 'ด้านหน้า (คำถาม)', value: c.f, oninput: e => { c.f = e.target.value; } }), h('textarea', { rows: 2, maxlength: 1000, 'aria-label': 'ด้านหลัง', placeholder: 'ด้านหลัง (คำตอบ)', value: c.b, oninput: e => { c.b = e.target.value; } }),
    h('button', { type: 'button', class: 'x', 'aria-label': 'เอาใบนี้ออก', onclick: e => { cards.splice(cards.indexOf(c), 1); e.target.closest('.cardrow').remove(); d.dirty = true; } }, '✕'));
  const more = list => { for (const c of list) { if (cards.length >= 200) return say('หนึ่งชุดใส่ได้ 200 ใบ'); cards.push(c); box.append(row(c)); } };
  const bulk = h('textarea', { rows: 4, id: 'k-bulk', 'aria-label': 'พิมพ์หลายใบ', placeholder: 'photosynthesis = การสังเคราะห์ด้วยแสง\nroot = ราก' });
  const d = sheet(x ? 'แก้ชุดการ์ด' : start ? `ตรวจการ์ด ${cards.length} ใบ` : 'ทำชุดการ์ด', h('form', { onsubmit: async e => {
    e.preventDefault();
    const v = { title: title.value.trim(), subject: subject.value.trim(), cards: cards.filter(c => c.f.trim() && c.b.trim()).map(c => ({ id: c.id ?? 'c' + Math.random().toString(36).slice(2, 9), f: c.f.trim(), b: c.b.trim() })) }, ops = [];
    if (!v.title) return say('ใส่ชื่อชุดก่อน');
    if (!v.cards.length) return say('ใส่การ์ดอย่างน้อยหนึ่งใบ ต้องมีทั้งด้านหน้าและด้านหลัง');
    if (x?.own) putMine(ops, x.id, 'deck', v, x.at);
    else { useSubject(ops, v.subject); if (x) { if (!revise(ops, x, v)) return; } else { const id = Cloud.newId(); addItem(ops, 'deck', v, { id }); ops.push(['merge', mineAt('keep/srs'), { decks: { [id]: true } }]); } }
    if (await send(ops)) { d.close(); start?.saved(); toast(x ? 'แก้ชุดการ์ดแล้ว' : `ทำชุดการ์ดแล้ว ${v.cards.length} ใบ เพื่อนทุกคนเห็นและหยิบไปทบทวนได้`); }
  } }, !x && h('p', { class: 'sub' }, 'บันทึกแล้วเพื่อนทุกคนในกลุ่มเห็นชุดนี้ แก้หรือลบได้แค่คุณกับเจ้าของเว็บ'), h('div', { class: 'two' }, field('ชื่อชุด', title), field('วิชา', subject)), box, h('button', { type: 'button', class: 'small', onclick: () => { more([{ f: '', b: '' }]); box.lastChild.querySelector('textarea').focus(); } }, 'เพิ่มอีกใบ'),
    h('details', {}, h('summary', {}, 'พิมพ์หลายใบพร้อมกัน'), h('p', { class: 'sub' }, 'บรรทัดละใบ คั่นด้านหน้ากับด้านหลังด้วยเครื่องหมาย ='), bulk, h('button', { type: 'button', class: 'small', onclick: () => {
      const got = bulk.value.split('\n').map(l => l.split(/\s*=\s*(.*)/s)).filter(p => p[0]?.trim() && p[1]?.trim()).map(p => ({ f: p[0].trim().slice(0, 500), b: p[1].trim().slice(0, 1000) }));
      if (!got.length) return say('ยังไม่มีบรรทัดที่มีเครื่องหมาย =');
      for (let i = cards.length - 1; i >= 0; i--) if (!cards[i].f && !cards[i].b) { cards.splice(i, 1); box.children[i].remove(); }
      more(got); bulk.value = '';
    } }, 'ใส่เป็นการ์ด')), h('div', { class: 'btns' }, h('button', { class: 'main' }, 'บันทึก'), h('button', { type: 'button', onclick: () => d.close() }, 'ยกเลิก'))), { wide: true });
  box.append(...cards.map(row));
  if (start) d.dirty = true;
  title.focus();
};
$('c-add').onclick = () => deckForm();
