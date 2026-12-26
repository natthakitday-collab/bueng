// คนตกปลาในเมนู: เมนูคือภาพตัดขวางของบึง คนนั่งเรืออยู่บนผิวน้ำ ตะขอขึ้นลงตามปุ่มที่ชี้ ชี้ลงไปในน้ำข้างล่างแล้วปลาจะมากินเบ็ด
const navBox = document.querySelector('nav'), navLinks = [...navBox.querySelectorAll('a')], roomy = matchMedia('(hover:hover) and (min-width:601px) and (min-height:560px)');
const HAND = { x: 41, y: 63 }, ROD = 139, SEA_Y = 92, UPRIGHT = 1.36, CAST = .15; // มุมคันเบ็ด: ตั้งขึ้นตอนเมนูหุบ เหวี่ยงออกตอนเมนูกาง
navBox.insertAdjacentHTML('afterbegin', `<div class="sea navsea" aria-hidden="true">
  <svg class="sky" viewBox="0 0 200 92">${[[14, 12], [38, 24], [70, 9], [96, 22], [122, 12], [150, 26], [186, 10], [172, 44], [108, 46], [80, 34]].map(([x, y], i) => `<circle class="${i % 3 ? '' : 'star'}" style="animation-delay:-${i * .8}s" cx="${x}" cy="${y}" r="${i % 2 ? 1 : 1.5}"/>`).join('')}</svg>
  <svg class="wave" viewBox="0 0 1600 26" preserveAspectRatio="none"><path d="M0 14${'q100-13 200 0t200 0'.repeat(4)}V26H0Z"/><path class="crest" d="M0 14${'q100-13 200 0t200 0'.repeat(4)}"/></svg>
  <svg class="boat2" viewBox="0 0 62 70" width="62" height="70"><g class="rock">
    <path d="M12 34V22M8 22h8l1.500 9h-11Z" stroke="#a58a4d" stroke-width="1.500" fill="#f6d77f"/><circle class="halo" cx="12" cy="27" r="11" fill="#f6d77f"/>
    <path d="M25 52C24 40 25 30 32 27 40 26 44 32 44 40L46 52Z" fill="#44619c"/><path d="M36 32C42 34 45 39 47 43L42 46C39 42 36 40 33 39Z" fill="#5876b4"/><circle cx="44" cy="43.500" r="2.700" fill="#d8a27c"/>
    <path d="M28 52C32 46 44 45 52 51L50 55H28Z" fill="#2a3b62"/><path d="M29 20H40V26C40 30 30 30 29 26Z" fill="#d8a27c"/><path d="M36 25.500h3" stroke="#7a4a30" stroke-width="1.200" stroke-linecap="round"/>
    <path d="M17 21C24 17 30 10 34 7 38 10 45 17 52 21 42 26 27 26 17 21Z" fill="#d9b56a"/><path d="M17 21C27 24 42 24 52 21 42 26 27 26 17 21Z" fill="#a9853f"/><path d="M34 7L28 23M34 7L40 23" stroke="#b9954d" stroke-width="1"/>
    <path d="M3 47C14 53 46 53 60 45 57 60 49 66 33 66 16 66 6 60 3 47Z" fill="#6b563f"/><path d="M3 47C14 53 46 53 60 45L59 50C46 57 16 57 4 52Z" fill="#8a6f4c"/></g></svg>
  ${weeds([[-4, 150, '#14463f', 2], [26, 110, '#1b5047', 4, 1], [62, 170, '#14463f', 1], [84, 120, '#1b5047', 3, 1]])}
  <svg class="mud front" viewBox="0 0 1000 200" preserveAspectRatio="none"><path d="M0 110C240 60 440 150 640 118 800 96 900 110 1000 84V200H0Z"/></svg>
</div>`);
navBox.insertAdjacentHTML('beforeend', `<svg class="tackle" width="200" height="100%" aria-hidden="true"><path class="pole"/><path class="string"/>
  <g class="dip" fill="none" stroke="#a8d8d2" stroke-width="1.200"><ellipse rx="9" ry="2.200"/><ellipse rx="15" ry="3.600" opacity=".5"/></g>
  <g class="cork"><path d="M0-12V-7" stroke="#f1ebdc" stroke-width="1.500"/><path d="M-4.500 0A4.500 6.500 0 0 1 4.500 0Z" fill="#e0523f"/><path d="M-4.500 0A4.500 6.500 0 0 0 4.500 0Z" fill="#f1ebdc"/></g>
  <g class="hook"><path d="M0-15V1a5.500 5.500 0 0 1-11 0V-3M-11-3l-3 4" fill="none" stroke="#081317" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M0-15V1a5.500 5.500 0 0 1-11 0V-3M-11-3l-3 4" fill="none" stroke="#f1ebdc" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/><circle cy="-16" r="2.200" fill="none" stroke="#f1ebdc" stroke-width="1.600"/><path d="M-5.500 6C-10 11-7 15-3 13-1 10-3 7-5.500 6Z" fill="#ff93a8"/></g>
  <circle class="nudge" r="13" fill="none" stroke="#ff93a8" stroke-width="2" opacity="0"/></svg>
  <svg class="nibbler" viewBox="0 0 132 60" width="50" height="23" aria-hidden="true"></svg><div class="navrain"><i class="fall mid"></i><i class="fall near"></i></div>
  <i class="bob" aria-hidden="true"><svg viewBox="-12 -20 24 32" width="24" height="32"><path d="M0-18V-10" stroke="#f1ebdc" stroke-width="2" stroke-linecap="round"/><path d="M-7 0A7 10 0 0 1 7 0Z" fill="#e0523f"/><path d="M-7 0A7 10 0 0 0 7 0Z" fill="#f1ebdc"/></svg></i>`);
const tk = Object.fromEntries(['pole', 'string', 'dip', 'cork', 'hook', 'nudge'].map(k => [k, navBox.querySelector('.' + k)])), nibbler = navBox.querySelector('.nibbler');
const rig = { on: false, last: 0, turn: UPRIGHT, turnV: 0, y: 40, yV: 0, sway: 0, swayV: 0, aim: 0, item: null, still: true };
const goldfish = { x: 60, y: 0, vx: 1, state: 'roam', since: 0, cool: 0, tilt: 0 };
const middle = a => a.offsetTop + a.offsetHeight / 2;
const isOpen = () => roomy.matches && (navBox.matches(':hover') || !!navBox.querySelector('a:focus-visible'));
const springTo = (at, to, v, k, c, dt) => { v += ((to - at) * k - v * c) * dt; return [at + v * dt, v]; };
const paintRig = () => {
  const tip = { x: HAND.x + Math.cos(rig.turn) * ROD, y: HAND.y - Math.sin(rig.turn) * ROD }, load = Math.max(-6, Math.min(16, 5 + rig.yV * -.03 + (goldfish.state === 'hooked' ? 9 : 0))); // คันงอตามแรงดึง
  tip.y += load;
  const hx = tip.x + rig.sway, hy = Math.max(tip.y + 18, rig.y), wet = hy > SEA_Y + 16, k = wet ? (SEA_Y - tip.y) / (hy - tip.y) : 0, sx = tip.x + (hx - tip.x) * k * .8;
  tk.pole.setAttribute('d', `M${HAND.x - 5} ${HAND.y + 3}Q${(HAND.x + tip.x) / 2 + 14} ${(HAND.y + tip.y) / 2 - load * 1.3} ${tip.x} ${tip.y}`);
  tk.string.setAttribute('d', wet ? `M${tip.x} ${tip.y}L${sx} ${SEA_Y}Q${sx + (sx - hx) * .3} ${(SEA_Y + hy) / 2} ${hx} ${hy - 17}` : `M${tip.x} ${tip.y}L${hx} ${hy - 17}`);
  tk.hook.setAttribute('transform', `translate(${hx} ${hy})rotate(${rig.sway * .8})`);
  for (const e of [tk.dip, tk.cork]) e.style.opacity = wet ? 1 : 0;
  tk.dip.setAttribute('transform', `translate(${sx} ${SEA_Y + 1})`); tk.cork.setAttribute('transform', `translate(${sx} ${SEA_Y + Math.sin(performance.now() / 480) * 1.3 + Math.min(7, Math.abs(rig.yV) * .02 + (goldfish.state === 'hooked' ? 6 : 0))})rotate(${rig.sway * -.7})`);
  return { hx, hy };
};
const splash = () => { const r = navBox.getBoundingClientRect(); burst(r.x + 178, r.y + SEA_Y); };
const bite = { w: 50, h: 23 };
const newBite = () => { // ปลาที่มากินเบ็ดสุ่มจากชุดที่ตื่นอยู่ตอนนี้
  const all = [...new Set([...awake().usual, ...awake().wet])], pickFrom = all.filter(n => n !== nibbler.dataset.n), n = pickFrom[Math.random() * pickFrom.length | 0], [w, tall, body] = ART[n], wide = Math.min(62, FISH_WIDE[n] * .43);
  nibbler.dataset.n = n; nibbler.innerHTML = body; nibbler.setAttribute('viewBox', `0 0 ${w} ${tall}`); nibbler.setAttribute('width', wide.toFixed(1)); nibbler.setAttribute('height', (wide * tall / w).toFixed(1));
  bite.w = wide; bite.h = wide * tall / w; nibbler.style.transformOrigin = `${bite.w / 2}px ${bite.h / 2}px`;
};
newBite(); Sky.onChange(newBite);
const swimFish = (t, dt, { hx, hy }, open) => {
  const low = navLinks.at(-1).offsetTop + 44, floor = navBox.clientHeight - 74, f = goldfish;
  nibbler.style.display = floor - low > 90 ? '' : 'none';
  if (floor - low <= 90) return;
  if (!f.y) f.y = low + (floor - low) * .55;
  const deep = open && !rig.item && hy > low + 16;
  if (f.state === 'roam' && deep && t > f.cool) f.state = 'chase';
  if (f.state === 'chase' && !deep) f.state = 'roam';
  if (f.state === 'chase') { // ปากปลาอยู่ข้างหน้าตัว
    const side = hx - 8 > f.x ? 1 : -1, dx = hx - 8 - side * (bite.w / 2 - 3) - f.x, dy = hy + 6 - f.y, d = Math.hypot(dx, dy);
    f.vx = side; f.x += dx / (d || 1) * Math.min(d, 120 * dt); f.y += dy / (d || 1) * Math.min(d, 120 * dt);
    if (d < 5) { f.state = 'hooked'; f.since = t; rig.yV += 130; }
  } else if (f.state === 'hooked') {
    f.x = hx - 7; f.y = hy + bite.w / 2 + 1; f.tilt = -86 + Math.sin(t / 45) * 13; f.vx = 1;
    if (hy < SEA_Y + 28 || t - f.since > 2600) { f.state = 'dive'; f.since = t; f.cool = t + 4200; f.tilt = 62; rig.yV -= 60; splash(); }
  } else {
    if (f.state === 'dive') { f.y += 150 * dt; f.x -= 26 * dt; f.tilt *= 1 - dt * .8; if (f.y > low + (floor - low) * .55) { f.state = 'roam'; f.tilt = 0; newBite(); if (!calm.matches) nibbler.animate([{ opacity: 0 }, {}], 700); } }
    else { f.x += f.vx * 22 * dt; if (f.x > 168) f.vx = -1; if (f.x < 30) f.vx = 1; f.y += (low + (floor - low) * .55 + Math.sin(t / 900) * 14 - f.y) * dt; }
  }
  nibbler.style.transform = `translate(${(f.x - bite.w / 2).toFixed(1)}px,${(f.y - bite.h / 2).toFixed(1)}px)rotate(${f.state === 'roam' || f.state === 'chase' ? 0 : f.tilt}deg)scaleX(${f.vx})`;
};
const fish_ = t => { // วาดเฉพาะตอนเมนูกาง หรือยังไม่นิ่ง
  const open = isOpen(), dt = Math.min(.032, (t - rig.last) / 1000 || .016), reel = goldfish.state === 'hooked';
  rig.last = t;
  [rig.turn, rig.turnV] = springTo(rig.turn, open ? CAST : UPRIGHT, rig.turnV, 90, open ? 12 : 17, dt);
  const to = !open ? 20 : reel ? SEA_Y + 14 : rig.aim, was = rig.y;
  [rig.y, rig.yV] = springTo(rig.y, to, rig.yV, reel ? 26 : 150, reel ? 10 : 15, dt);
  [rig.sway, rig.swayV] = springTo(rig.sway, open ? Math.sin(t / 1100) * 1.6 : 0, rig.swayV, 34, 3.2, dt);
  rig.sway = Math.max(-26, Math.min(12, rig.sway));
  if (open && rig.item && rig.fresh && Math.abs(rig.y - to) < 5) { rig.fresh = false; tk.nudge.setAttribute('transform', `translate(${HAND.x + Math.cos(CAST) * ROD - 5} ${to})`); tk.nudge.animate([{ opacity: .9, r: 5 }, { opacity: 0, r: 19 }], { duration: 480, easing: 'ease-out' }); }
  swimFish(t, dt, paintRig(), open);
  if (open || Math.abs(rig.turn - UPRIGHT) > .01 || Math.abs(rig.turnV) > .02 || Math.abs(was - rig.y) > .05 || goldfish.state === 'dive') requestAnimationFrame(fish_); else { rig.on = false; if (reel) goldfish.state = 'roam'; }
};
const wakeRig = () => {
  if (!roomy.matches) return;
  if (calm.matches) { rig.turn = isOpen() ? CAST : UPRIGHT; rig.y = isOpen() ? rig.aim : 20; rig.yV = rig.sway = 0; paintRig(); return; } // ไม่ขยับ: ตะขออยู่ตรงปุ่มเลย
  if (!rig.on) { rig.on = true; rig.last = performance.now(); requestAnimationFrame(fish_); }
};
const aimAt = (a, y) => {
  if (a !== rig.item) { rig.fresh = !!a; rig.item = a; }
  rig.aim = a ? middle(a) + 2 : Math.max(middle(navLinks[0]), Math.min(navBox.clientHeight - 80, y));
  wakeRig();
};
navBox.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; rig.swayV += Math.max(-60, Math.min(60, e.movementX * -3)); aimAt(e.target.closest('a'), e.clientY - navBox.getBoundingClientRect().y); });
navBox.addEventListener('pointerleave', wakeRig); navBox.addEventListener('pointerenter', () => { if (goldfish.state === 'roam') newBite(); });
navBox.addEventListener('transitionrun', e => { if (e.target === navBox) wakeRig(); }); // เมนูเริ่มกางหรือหุบ ไม่ว่าจากเมาส์หรือคีย์บอร์ด
navBox.addEventListener('focusin', e => aimAt(e.target.closest('a'), 0)); navBox.addEventListener('focusout', wakeRig);
navBox.addEventListener('click', e => { if (e.target.closest('a') && roomy.matches && !calm.matches) { rig.yV -= 520; rig.swayV -= 90; splash(); wakeRig(); } }); // กดแล้วสายกระตุกเหมือนปลาฮุบ
// มือถือ: ทุ่นลอยอยู่เหนือปุ่มของหน้าที่เปิดอยู่
const moveBob = () => { const a = navBox.querySelector('a[aria-current]'), bob = navBox.querySelector('.bob'); bob.hidden = !a; if (a) bob.style.transform = `translateX(${a.offsetLeft + a.offsetWidth / 2 - 12}px)`; };
addEventListener('resize', () => { moveBob(); wakeRig(); });
const restRig = () => swimFish(0, 0, paintRig(), false); // ท่าพักตอนเปิดเว็บ เรียกอีกครั้งเมื่อเมนูโผล่
