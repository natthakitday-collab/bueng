// สัมผัสเล็ก ๆ ทั้งเว็บ: กดปุ่มแล้วมีกลีบบัวกับหยดน้ำกระเด็น และเลื่อนเกินสุดหน้าแล้วคราเคนดึงกลับ

/* ---------- กลีบบัวกระเด็นเมื่อกดปุ่ม ---------- */
const sparks = Object.assign(document.createElement('div'), { id: 'sparks', popover: 'manual' }); // popover จึงอยู่เหนือกล่องที่เปิดซ้อนอยู่
sparks.setAttribute('aria-hidden', 'true');
document.body.append(sparks);
const burst = (x, y, strong) => {
  if (calm.matches || sparks.childElementCount > 60) return;
  try { if (sparks.matches(':popover-open')) sparks.hidePopover(); sparks.showPopover(); } catch { return; }
  const n = strong ? 12 : 8, turn = Math.random() * 6.28;
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i'), a = turn + i / n * 6.28 + Math.random() * .4, far = (strong ? 34 : 24) + Math.random() * (strong ? 30 : 18), petal = i % 2 === 0, dx = Math.cos(a) * far, dy = Math.sin(a) * far;
    p.className = petal ? 'petal-bit' : 'drop-bit';
    p.style.cssText = `left:${x}px;top:${y}px;background:${petal ? ['#ff93a8', '#ffc3cc', '#e56c8b'][i / 2 % 3] : ['#a8eee8', '#f6e6b4', '#9bd6a4'][(i >> 1) % 3]}`;
    sparks.append(p);
    p.animate([{ transform: `translate(-50%,-50%) rotate(${a}rad) scale(.3)`, opacity: 1 }, { transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) rotate(${a + 1.5}rad) scale(1)`, opacity: 1, offset: .55 }, { transform: `translate(calc(-50% + ${dx * 1.15}px),calc(-50% + ${dy * 1.15 + 16}px)) rotate(${a + 2.6}rad) scale(.2)`, opacity: 0 }], { duration: 520 + Math.random() * 220, easing: 'cubic-bezier(.15,.8,.4,1)', fill: 'both' }).onfinish = () => { p.remove(); if (!sparks.childElementCount) try { sparks.hidePopover(); } catch { /* ปิดไปแล้ว */ } };
  }
};
addEventListener('click', e => {
  const b = e.target.closest?.('button,.button,.fake,nav a,#me,[role=button],label:has(input[type=checkbox],input[type=radio]),input[type=checkbox]');
  if (!e.isTrusted || !b || b.disabled || (b.matches('label') && e.target.matches('input'))) return;
  const r = b.getBoundingClientRect(), key = !e.detail; // กดด้วยคีย์บอร์ด ไม่มีตำแหน่งเมาส์
  const x = key ? r.x + r.width / 2 : e.clientX, y = key ? r.y + r.height / 2 : e.clientY;
  requestAnimationFrame(() => burst(x, y, b.matches('.main')));
}, true);

/* ---------- ของในหน้าลอยขึ้นมาเรียงกันตอนเปิดหน้า ---------- */
const RISE = { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }, GROUPS = '#table,.tasks,.logs,.news,.quad,.clubgrid,#list,#sets,#rooms,.ranks,#near,.rounds,#crew,.duo,#read-timer,#read-rank,#read-stats,#work-cal,#work-table';
const shownKids = el => [...el.children].filter(e => !e.hidden && e.getClientRects().length && e.getBoundingClientRect().top < innerHeight);
const flatten = els => els.flatMap(e => e.matches(GROUPS) ? flatten(shownKids(e)) : [e]);
const rise = els => { if (!calm.matches) flatten(els).slice(0, 16).forEach((e, i) => e.animate([{ opacity: 0, transform: 'translateY(22px)' }, {}], { ...RISE, delay: Math.min(i * 38, 420) }));
  if (!calm.matches) for (const bar of els.flatMap(e => [...e.querySelectorAll('.meter u i,.scores u i')]).slice(0, 24)) bar.animate([{ transform: 'scaleX(0)', transformOrigin: '0 50%' }, { transform: 'none', transformOrigin: '0 50%' }], { duration: 900, easing: RISE.easing }); };
const arrive = (el, tab) => { // ทั้งหน้า หรือเฉพาะส่วนที่อยู่ใต้แถบที่เพิ่งกด
  if (!tab) return rise(el.id === 'page-pond' ? shownKids($('under').querySelector('.wrap')) : shownKids(el));
  let row = el.closest('.bar,.head') ?? el; const next = [];
  while ((row = row.nextElementSibling)) if (!row.hidden && row.getClientRects().length && row.getBoundingClientRect().top < innerHeight) next.push(row);
  rise(next);
};
const glide = (btn, from) => {
  const to = btn?.getBoundingClientRect();
  if (to?.width && !calm.matches) btn.animate([{ transform: `translate(${from.x - to.x}px,${from.y - to.y}px) scaleX(${from.width / to.width})` }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.3,1.35,.5,1)', pseudoElement: '::before' });
};
const ringBell = () => { if (!calm.matches) $('bell').querySelector('svg').animate([0, 16, -13, 9, -6, 3, 0].map(a => ({ transform: `rotate(${a}deg)` })), { duration: 900, easing: 'ease-in-out' }); };

/* ---------- เลื่อนเกินสุดหน้า: หน้ายกขึ้น คราเคนโผล่ แล้วถูกดึงกลับ (วาดใน kraken.js) ---------- */
const page_ = document.querySelector('main'), STIFF = 430, HOLD = 210; // ยิ่งเลขแรกมากยิ่งต้องเลื่อนเยอะ เลขหลังคือช่วงที่คราเคนเกาะขอบก่อนกระชาก
const apple = CSS.supports('-webkit-touch-callout', 'none') && !CSS.supports('overscroll-behavior-y', 'none'); // iPhone รุ่นเก่าเด้งเอง ปิดไม่ได้
let pull = 0, speed = 0, goal = 0, force = 0, held = false, ticking = 0, rest = 0, fingerY = null, letAt = 0, most = 0;
const reach = () => Math.min(310, innerHeight * .36);
const atEnd = () => scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
const locked = e => calm.matches || $('app').hidden || document.querySelector('dialog[open]') || !$('focus').hidden || e.target.closest?.('textarea,select,nav');
const spring = t => {
  const dt = Math.min(.032, (t - ticking) / 1000 || .016), since = held ? 0 : t - letAt, grab = held ? 0 : Math.min(1, since / HOLD);
  ticking = t;
  if (held || since < HOLD) speed += ((held ? goal : goal + Math.sin(since / 22) * 5) - pull) * 420 * dt - speed * 34 * dt; // เกาะไว้ก่อน ตัวสั่นนิด ๆ
  else speed += -pull * 250 * dt - speed * 13 * dt; // แล้วกระชากกลับ
  pull += speed * dt;
  if (pull < 0) { pull = 0; speed = Math.abs(speed) * .3; }
  most = Math.max(most, pull);
  if (!held && since >= HOLD && pull < .4 && Math.abs(speed) < 14) { pull = speed = ticking = goal = 0; page_.style.transform = ''; if (most > 60) kraken.sink(Math.min(9, Math.round(most / 28))); kraken.gone(); most = 0; return; }
  page_.style.transform = `translateY(${-pull.toFixed(2)}px)`;
  kraken.show(pull, pull / reach(), grab, t);
  requestAnimationFrame(spring);
};
const stretch = by => { // ยิ่งดึงยิ่งหนืด
  force = Math.max(0, by); held = force > 0;
  if (held) goal = reach() * (1 - Math.exp(-force / STIFF));
  if (!ticking && held) { ticking = performance.now(); requestAnimationFrame(spring); }
};
const letGo = () => { if (!held) return; held = false; force = 0; letAt = performance.now(); };
const sofar = () => force || (ticking ? -STIFF * Math.log(1 - Math.min(.98, pull / reach())) : 0); // เลื่อนซ้ำระหว่างที่ยังไม่จม ดึงต่อจากเดิม
addEventListener('wheel', e => {
  if (e.ctrlKey || locked(e) || (e.deltaY <= 0 && !force) || !atEnd()) return;
  stretch(sofar() + e.deltaY * (e.deltaMode === 1 ? 33 : 1));
  clearTimeout(rest); if (held) rest = setTimeout(letGo, 190); else letAt = performance.now();
}, { passive: true });
if (!apple) {
  const still_ = () => { const v = scrollY > 0 ? 'none' : ''; if (document.documentElement.style.overscrollBehaviorY !== v) document.documentElement.style.overscrollBehaviorY = v; }; // บนสุดยังดึงเพื่อโหลดใหม่ได้
  addEventListener('scroll', still_, { passive: true });
  addEventListener('touchstart', () => { fingerY = null; still_(); }, { passive: true });
  addEventListener('touchmove', e => {
    if (e.touches.length > 1 || locked(e)) return;
    const y = e.touches[0].clientY;
    if (!atEnd()) { fingerY = null; return; }
    if (fingerY === null) fingerY = y + sofar() / 2;
    if (fingerY - y > 0) stretch((fingerY - y) * 2); else letGo();
  }, { passive: true });
  for (const k of ['touchend', 'touchcancel']) addEventListener(k, letGo, { passive: true });
}

/* ---------- หยุดภาพเคลื่อนไหวเอง ---------- */
$('sky').onclick = openSky;
$('still-me').checked = document.documentElement.classList.contains('still');
$('still-me').onchange = e => { setStill(e.target.checked); wakeRig(); };
