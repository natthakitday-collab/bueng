// สิ่งที่เกิดขึ้นในบึงตามเวลาของคนอ่าน: ไฟบ้าน หิ่งห้อยและต้นไม้ของกลุ่ม ยอที่ยกเมื่อจบรอบ และเรือกล้วยปิ้งตอนพัก   ภาพของที่อยู่ประจำอยู่ใน bank.js
const pondsHere = [['hero', hero], ['focus', deep]];

/* ---------- ที่ให้กดบนภาพ ---------- */
const spotOn = (id, pond, key, name, run) => { // ปุ่มใสทับของในภาพ ตามไปเมื่อจอเปลี่ยนขนาด
  const b = h('button', { type: 'button', class: 'spot', id: `${key}-${id}`, 'aria-label': name, onclick: () => run(b) }), box = $(id);
  id === 'hero' ? box.querySelector('.over').before(b) : $('focus-pond').after(b);
  pond.onFit(() => {
    const [x, y, w, tall] = pond.spots[key], a = pond.px(x - w / 2, y - tall / 2), c = pond.px(x + w / 2, y + tall / 2), W = Math.max(44, c.x - a.x), H = Math.max(44, c.y - a.y);
    b.style.cssText = `left:${((a.x + c.x - W) / 2).toFixed(0)}px;top:${((a.y + c.y - H) / 2).toFixed(0)}px;width:${W.toFixed(0)}px;height:${H.toFixed(0)}px`;
  });
  return b;
};

/* ---------- แตะบ้าน ไฟหน้าต่างเปิดหรือปิด จำไว้บนเครื่องนี้ ---------- */
const HOMELIGHT = 'bueng-home', homeLit = () => !document.documentElement.classList.contains('homedark');
try { document.documentElement.classList.toggle('homedark', localStorage.getItem(HOMELIGHT) === '0'); } catch { /* เบราว์เซอร์ไม่ให้เก็บ ก็เปิดไว้ */ }
const homeKeys = pondsHere.map(([id, pond]) => spotOn(id, pond, 'house', 'ไฟหน้าต่างบ้านริมบึง', () => {
  const on = !homeLit();
  document.documentElement.classList.toggle('homedark', !on);
  try { on ? localStorage.removeItem(HOMELIGHT) : localStorage.setItem(HOMELIGHT, '0'); } catch { /* จำไม่ได้ก็ยังเปิดปิดได้ */ }
  for (const k of homeKeys) k.setAttribute('aria-pressed', String(on));
}));
for (const k of homeKeys) k.setAttribute('aria-pressed', String(homeLit()));

/* ---------- ต้นไม้ของกลุ่ม ---------- */
// weeks/tree เก็บ { uid: เลขสัปดาห์ * 1000 + จำนวนกิ่ง } ใครเห็นว่ากลุ่มถึงเป้าก่อนก็เป็นคนจด ค่ามากสุดคือค่าจริง จึงจดพร้อมกันหลายคนได้โดยไม่นับซ้ำ
let treeDoc = null, treeBusy = 0;
const weekNo = m => Math.round((Date.parse(m) - Date.parse('2026-12-14')) / 6048e5);
const treeTop = () => Object.values(treeDoc ?? {}).reduce((a, b) => Math.max(a, +b || 0), 0);
const twigs = () => treeTop() % 1000;
const growTree = () => {
  if (!treeDoc || !club || Date.now() < treeBusy) return;
  const goal = (club.v.goal ?? 50) * 3600, was = treeTop(), monday = mondayOf(today);
  let top = was;
  for (const [m, w] of [[plus(monday, -7), lastWeek], [monday, week]]) if (weekNo(m) > Math.floor(top / 1000) && sum(ranking(w), x => x.sec) >= goal) top = weekNo(m) * 1000 + top % 1000 + 1;
  if (top === was) return;
  treeBusy = Date.now() + 6e4;
  Cloud.commit([['merge', 'weeks/tree', { [me.uid]: top }]]).catch(e => console.warn(e));
};
const treeSays = n => n ? `ต้นไม้ของกลุ่มมี ${n} กิ่ง เพราะอ่านถึงเป้ามาแล้ว ${n} สัปดาห์` : 'ต้นไม้ของกลุ่มยังเป็นต้นกล้า สัปดาห์ไหนอ่านรวมกันถึงเป้า จะแตกกิ่งใหม่หนึ่งกิ่ง';
for (const [id, pond] of pondsHere) spotOn(id, pond, 'tree', 'ต้นไม้ของกลุ่ม', () => toast(treeSays(twigs())));

/* ---------- จบรอบจับเวลา: ยอยกขึ้น แล้วเรือกล้วยปิ้งพายผ่านถ้าถึงเวลาพัก ---------- */
const banana = (x, y, a) => `<path transform="translate(${x} ${y})rotate(${a})" d="M-9-2C-5 4 5 4 9-3L10-5C12 0 6 9-1 8-7 8-10 2-9-2Z" fill="#f2c94c"/>`;
const SELLER = ROWER.replaceAll('#4a6fa8', '#c2557a').replaceAll('#2c3f5e', '#6b4a7a').replaceAll('#c5353a', '#f0b84a').replace('<g class="rowman">', `<g class="cargo"><g class="smoke" fill="#e9efe9">${[0, 1, 2].map(i => `<circle style="animation-delay:-${i * .9}s" cx="${26 + i * 5}" cy="-34" r="6"/>`).join('')}</g><path d="M12-26H52L46 0H18Z" fill="#a9512f"/><path d="M20-18H44L42-6H22Z" fill="#4d1f10"/><path d="M24-8Q28-16 32-8 36-15 40-8Z" fill="#ff9a3d"/><path d="M8-28H56" stroke="#3b3b3b" stroke-width="3" stroke-linecap="round"/>${banana(17, -33, 8)}${banana(32, -33, -4)}${banana(47, -33, 6)}<path d="M62-12H100L96 0H66Z" fill="#8a6a3c"/>${[[70, -15, 20], [80, -16, -8], [90, -15, 14], [75, -20, 0], [86, -20, -14]].map(b => banana(...b)).join('')}<path d="M106-6V-58" stroke="#5b3a22" stroke-width="3"/><rect x="78" y="-74" width="58" height="22" rx="3" fill="#f7ead0" stroke="#8a5a34" stroke-width="2"/><text x="107" y="-58" text-anchor="middle" font-size="14" font-weight="600" fill="#8d1920">กล้วยปิ้ง</text></g><g class="rowman">`);
const bananaBoat = (pond, lasts = LASTS) => calm.matches ? null : sail(pond, SELLER, { f: pond.view.w < 700 ? .22 : .24, z: pond.view.w < 700 ? .74 : 1.05, lasts, cls: 'banana' });
let yoDown = 0;
const raiseNet = pond => { pond.lift(true); clearTimeout(yoDown); yoDown = setTimeout(() => { for (const [, p] of pondsHere) p.lift(false); }, 14000); };
let ended = null, hadRead = false; // ended: { rest, at } รอบที่เพิ่งจบ รอให้คนหันมามองบึงก่อน
const roundsTick = () => {
  if (hadRead && (S.mode === 'rest' || (done && !S.end))) ended = { rest: S.mode === 'rest', at: Date.now() };
  hadRead = S.mode === 'read' && !!S.end;
  if (!ended) return;
  if (Date.now() - ended.at > 6e5 || hadRead) { ended = null; return; }
  const pond = document.hidden ? null : stage();
  if (!pond || document.querySelector('.passer')) return;
  raiseNet(pond);
  if (ended.rest) setTimeout(() => { if (pond.host.clientWidth && !document.querySelector('.passer')) bananaBoat(pond); }, 2600);
  ended = null;
};

/* ---------- ทุกวินาที ---------- */
let beat = 0;
const guestTick = () => {
  if (!me || !ready || $('app').hidden) return;
  roundsTick();
  if (beat++ % 5) return;
  growTree();
  const part = sum(ranking(), x => x.sec) / 3600 / (club?.v.goal ?? 50);
  for (const [, pond] of pondsHere) { pond.fireflies(part); pond.tree(twigs()); }
};
setInterval(guestTick, 1000);

// ให้เจ้าของเว็บกดดูจากหน้าจับเวลาได้ด้วย (feast.js วางปุ่ม)
const SHOWS = [['net', 'จบรอบ ยอกับเรือกล้วยปิ้ง', pond => { raiseNet(pond); setTimeout(() => { if (trying) bananaBoat(pond); }, 1500); }]];
