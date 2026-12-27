// ของที่กดเล่นได้ก้นบึง: หนังสือพลิกหน้า ไหที่มีปูวิ่งออกมา และโคมไฟเปิดปิด   ภาพหลักอยู่ใน deep.js ที่นี่เพิ่มท่าทางให้
const frames = (ms, draw, end) => { // วาดทีละเฟรมจนครบเวลา ถ้าภาพถูกเปลี่ยนไปแล้วให้เลิก
  let from = 0;
  const step = t => { from ||= t; const u = Math.min(1, (t - from) / ms); if (draw(u, t - from) === false) return; u < 1 ? requestAnimationFrame(step) : end?.(); };
  requestAnimationFrame(step);
};
const smooth = u => u * u * (3 - 2 * u), part = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a))), mix = (a, b, u) => a + (b - a) * u;

/* ---------- หนังสือ: กดหนึ่งครั้ง พลิกหนึ่งหน้า หมดเล่มแล้วกลับไปหน้าแรก ---------- */
const INK = 'fill="none" stroke-linecap="round" stroke-linejoin="round"';
const DOODLES = {
  lotus: `<path d="M-15 4C-9 9 9 9 15 4 9 12-9 12-15 4Z" fill="#2b7061"/><path d="M0 6C-7 0-6-8 0-13 6-8 7 0 0 6Z" fill="#f08aa5"/><path d="M-1 6C-10 5-14-2-13-8-6-7-1-1-1 6ZM1 6C10 5 14-2 13-8 6-7 1-1 1 6Z" fill="#d65f85"/>`,
  fish: '<path d="M-6 0C0-9 13-9 18 0 13 9 0 9-6 0L-16-7C-13-2-13 2-16 7Z" fill="#e07a3f"/><path d="M3-6.500C5-2 5 2 3 6.500" fill="none" stroke="#b4552a" stroke-width="1.600"/><circle cx="12" cy="-1.500" r="1.500" fill="#2a221c"/><circle cx="21" cy="-7" r="1.600" fill="none" stroke="#5a8f95"/><circle cx="19" cy="-12" r="1.100" fill="none" stroke="#5a8f95"/>',
  triangle: `<path d="M-15 10H14V-11Z" fill="#cfe0f7" stroke="#365db8" stroke-width="1.800" stroke-linejoin="round"/><path d="M9 10V5H14" ${INK} stroke="#365db8" stroke-width="1.300"/><path d="M-7 10C-7 7-8 6-9 5.500" ${INK} stroke="#c1503f" stroke-width="1.500"/>`,
  wave: `<path d="M-17 0H18M-14-12V12" ${INK} stroke="#6f6a5b" stroke-width="1.300"/><path d="M-14 0C-10-13-6-13-2 0 2 13 6 13 10 0 12-6 14-8 17-9" ${INK} stroke="#c1503f" stroke-width="2"/>`,
  moon: '<path d="M4-12A11 11 0 1 0 11 6 9 9 0 0 1 4-12Z" fill="#d9a72f"/><path d="M12-10l1.200 2.800 2.800 1.200-2.800 1.200L12-2l-1.200-2.800L8-6l2.800-1.200ZM-14-9l.800 1.800 1.800.800-1.800.800-.800 1.800-.800-1.800-1.800-.800 1.800-.800Z" fill="#365db8"/>',
  atom: `<g ${INK} stroke="#2b7061" stroke-width="1.500"><ellipse rx="16" ry="5.500"/><ellipse rx="16" ry="5.500" transform="rotate(60)"/><ellipse rx="16" ry="5.500" transform="rotate(-60)"/></g><circle r="3" fill="#c1503f"/><circle cx="15" cy="-2" r="1.800" fill="#365db8"/>`,
  crab: '<path d="M-7 2L-15 8M-5 5L-10 11M7 2L15 8M5 5L10 11M-7-2C-13-3-15-7-14-10M7-2C13-3 15-7 14-10" fill="none" stroke="#a63f22" stroke-width="2" stroke-linecap="round"/><ellipse rx="9.500" ry="6.500" fill="#e2643c"/><circle cx="-14" cy="-11" r="3" fill="#e2643c"/><circle cx="14" cy="-11" r="3" fill="#e2643c"/><circle cx="-3" cy="-2" r="1.200" fill="#2a221c"/><circle cx="3" cy="-2" r="1.200" fill="#2a221c"/>',
  cheer: '<text text-anchor="middle" y="4" font-size="13" font-weight="600" fill="#b03a55">สู้ ๆ</text>',
};
const SPREADS = [['', ''], ['lotus', ''], ['', 'fish'], ['triangle', 'wave'], ['', 'moon'], ['atom', ''], ['crab', 'cheer']]; // '' = หน้าที่มีแต่ตัวหนังสือ
const COVER = '<path d="M4 20C26 10 48 12 65 24 82 12 104 10 126 20L122 52C102 44 82 46 65 56 48 46 28 44 8 52Z" fill="#8d3b4e"/>';
const LEAF = ['M10 16C30 7 50 9 65 21L65 50C50 40 32 39 14 46Z', 'M120 16C100 7 80 9 65 21L65 50C80 40 98 39 116 46Z'], WORDS = ['M20 21C32 17 44 18 56 25M21 29C33 25 45 26 57 33M22 37C34 33 46 34 57 41', 'M110 21C98 17 86 18 74 25M109 29C97 25 85 26 73 33M108 37C96 33 84 34 73 41'];
const leafArt = (side, what) => `<path d="${LEAF[side]}" fill="${side ? '#ddd4c0' : '#f1ebdc'}"/>${what ? `<g transform="translate(${side ? 92 : 38} 27) skewY(${side ? -5 : 5})">${DOODLES[what]}</g>` : `<path d="${WORDS[side]}" fill="none" stroke="#8a8472" stroke-width="1.800"/>`}`;
let leaf = 0;
const spread = ([a, b]) => COVER + leafArt(0, a) + leafArt(1, b);
FINDS.book[2] = spread(SPREADS[0]);
const flipBook = svg => {
  const [a0, b0] = SPREADS[leaf], [a1, b1] = SPREADS[leaf = (leaf + 1) % SPREADS.length];
  FINDS.book[2] = spread(SPREADS[leaf]);
  for (const s of document.querySelectorAll('svg.book')) s.innerHTML = FINDS.book[2];
  if (calm.matches) return;
  const shade = side => `<path class="dim" d="${LEAF[side]}" fill="#2a1d12" opacity="0"/>`;
  svg.innerHTML = COVER + leafArt(0, a0) + leafArt(1, b1) + `<g class="turn">${leafArt(1, b0)}${shade(1)}</g><g class="turn" visibility="hidden">${leafArt(0, a1)}${shade(0)}</g>`;
  const [front, back] = svg.querySelectorAll('.turn');
  frames(620, u => {
    if (!front.isConnected) return false; // กดซ้ำก่อนพลิกจบ แผ่นใหม่เริ่มแทน
    const angle = smooth(u) * Math.PI, over = angle > Math.PI / 2, g = over ? back : front, up = Math.sin(angle), x = Math.max(.012, Math.abs(Math.cos(angle)));
    front.setAttribute('visibility', over ? 'hidden' : 'visible'); back.setAttribute('visibility', over ? 'visible' : 'hidden');
    g.setAttribute('transform', `translate(65 0) matrix(${x.toFixed(4)} ${(up * (over ? .42 : -.42)).toFixed(4)} 0 1 0 0) translate(-65 0)`); // ขอบหน้ากระดาษยกสูงสุดตอนตั้งฉาก
    g.querySelector('.dim').setAttribute('opacity', (up * .34).toFixed(3));
  }, () => { svg.innerHTML = FINDS.book[2]; });
  svg.animate([{}, { transform: 'translateY(-4px) rotate(-1.500deg)', offset: .4 }, {}], { duration: 620, easing: 'ease-in-out' });
};

/* ---------- โคมไฟ: กดเปิดปิด จำไว้บนเครื่องนี้ ---------- */
const LAMP = KEPT + 'lamp', lampOn = () => !document.documentElement.classList.contains('lampoff');
try { document.documentElement.classList.toggle('lampoff', localStorage.getItem(LAMP) === '0'); } catch { /* เบราว์เซอร์ไม่ให้เก็บ ก็เปิดไว้ */ }
const flickLamp = svg => {
  const on = !lampOn();
  document.documentElement.classList.toggle('lampoff', !on);
  try { on ? localStorage.removeItem(LAMP) : localStorage.setItem(LAMP, '0'); } catch { /* จำไม่ได้ก็ยังเปิดปิดได้ */ }
  for (const k of document.querySelectorAll('.toykey[data-toy=lamp]')) k.setAttribute('aria-pressed', on);
  if (calm.matches) return;
  svg.previousElementSibling?.animate(on ? [{ opacity: 0 }, { opacity: .8, offset: .2 }, { opacity: .15, offset: .4 }, { opacity: 1 }] : [{ opacity: 1 }, { opacity: 0 }], { duration: on ? 480 : 220 });
  svg.animate([0, 9, -7, 4, -2, 0].map(a => ({ transform: `rotate(${a}deg)`, transformOrigin: '50% 6%' })), { duration: 900, easing: 'ease-in-out' });
};

/* ---------- ไห: ปูวิ่งหนีออกมา เจ้าของตาเหลืองข้างในยื่นหนวดมาม้วนตัวปูลากกลับ ---------- */
const CRAB = `<g class="crab"><g class="legs" fill="none" stroke="#a63f22" stroke-width="2.600" stroke-linecap="round"><path d="M-9 3Q-17 2-18 11M-5 6Q-11 6-11 12M8 5Q13 6 12 12"/><path d="M-7 5Q-14 5-15 12M9 3Q17 2 18 11M5 6Q8 7 7 12"/></g>
  <g class="claw"><path d="M-10-1C-17-2-20-7-19-12" fill="none" stroke="#c44f2b" stroke-width="3.400" stroke-linecap="round"/><path d="M-19-10C-26-12-27-20-21-23-22-19-20-17-18-17-17-19-17-21-18-24-12-21-12-12-19-10Z" fill="#e2643c"/></g>
  <g class="claw"><path d="M10-1C17-2 20-7 19-12" fill="none" stroke="#c44f2b" stroke-width="3.400" stroke-linecap="round"/><path d="M19-10C26-12 27-20 21-23 22-19 20-17 18-17 17-19 17-21 18-24 12-21 12-12 19-10Z" fill="#e2643c"/></g>
  <path d="M-4-7V-13M4-7V-13" stroke="#c44f2b" stroke-width="2"/><path d="M-14 0C-14-8-7-10 0-10 7-10 14-8 14 0 13 7 7 9 0 9-7 9-13 7-14 0Z" fill="#e2643c"/><path d="M-10-3C-8-7-3-8 1-8-3-6-7-4-8 0Z" fill="#f59a72"/><path d="M-4 4Q0 7 4 4" fill="none" stroke="#7d2b14" stroke-width="1.600" stroke-linecap="round"/>
  <g class="stare"><circle cx="-4" cy="-14" r="3.400" fill="#fffdf4"/><circle cx="4" cy="-14" r="3.400" fill="#fffdf4"/><circle cx="-4.600" cy="-14" r="1.500" fill="#1a0f0a"/><circle cx="3.400" cy="-14" r="1.500" fill="#1a0f0a"/></g></g>`;
// หนวดเรียวจากปากไหถึงตัวปู wrap 0-1 = ม้วนรอบตัวแค่ไหน
const feeler = (x, y, wrap, t) => {
  const [bx, by] = [37, 43], mx = mix(bx, x, .42), my = Math.min(by, y) - 24, pts = [];
  for (let i = 0; i <= 20; i++) { const s = i / 20, r = 1 - s, sway = Math.sin(s * 8 - t / 130) * 3.200 * s * (1 - wrap); pts.push([r * r * bx + 2 * r * s * mx + s * s * (x + 15 * wrap), r * r * by + 2 * r * s * my + s * s * y + sway]); }
  for (let i = 1; i <= 14 * wrap; i++) { const a = i / 14 * 4.300; pts.push([x + 15.500 * Math.cos(a), y + 1 + 7.500 * Math.sin(a)]); }
  const left = [], right = [], cups = [], last = pts.length - 1;
  pts.forEach(([px, py], i) => {
    const [ax, ay] = pts[Math.max(0, i - 1)], [cx, cy] = pts[Math.min(last, i + 1)], len = Math.hypot(cx - ax, cy - ay) || 1, nx = -(cy - ay) / len, ny = (cx - ax) / len, w = mix(6.200, 1.700, i / last);
    left.push(`${(px + nx * w).toFixed(1)} ${(py + ny * w).toFixed(1)}`); right.unshift(`${(px - nx * w).toFixed(1)} ${(py - ny * w).toFixed(1)}`);
    if (i % 2 && i > 3 && i < 21) cups.push([px - nx * w * .4, py - ny * w * .4, w * .3]);
  });
  return [`M${left.join('L')}L${right.join('L')}Z`, cups.map(([a, b, r]) => `M${(a - r).toFixed(1)} ${b.toFixed(1)}a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(r * 2).toFixed(1)} 0a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(-r * 2).toFixed(1)} 0`).join('')];
};
const crabRun = jar => {
  const box = jar.parentElement, old = box.querySelector('.jarplay');
  if (old) return;
  const eyes = jar.querySelector('.blink'), size = jar.getBoundingClientRect().width / 150, tilt = Math.tan((parseFloat(getComputedStyle(box).rotate) || 0) * Math.PI / 180);
  const far = -Math.max(40, Math.min(118, (jar.getBoundingClientRect().x - box.parentElement.getBoundingClientRect().x) / size - 34)), ground = x => 110 - (x - 75) * tilt; // ไหเอียง แต่พื้นไม่เอียง
  box.insertAdjacentHTML('beforeend', `<svg class="jarplay" viewBox="0 0 150 124" width="${jar.getAttribute('width')}" height="${jar.getAttribute('height')}"><defs><linearGradient id="jar-arm" gradientUnits="userSpaceOnUse" x1="42" x2="22"><stop stop-color="#170b18"/><stop offset="1" stop-color="#743a60"/></linearGradient></defs>${CRAB}<g class="arm"><path fill="url(#jar-arm)"/><path fill="#f0b9c0"/></g></svg>`);
  const play = box.querySelector('.jarplay'), crab = play.querySelector('.crab'), arm = play.querySelector('.arm'), [skin, cups] = arm.children, claws = play.querySelectorAll('.claw'), legs = play.querySelectorAll('.legs path'), stare = play.querySelector('.stare');
  const pose = (x, y, size = 1, turn = 0) => crab.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn.toFixed(1)}) scale(${size.toFixed(3)})`);
  const reach = (x, y, wrap, t) => { const [a, b] = feeler(x, y, wrap, t); skin.setAttribute('d', a); cups.setAttribute('d', b); };
  const over = () => { play.remove(); eyes.style.translate = eyes.style.scale = ''; };
  if (calm.matches) { pose(far * .6, ground(far * .6) - 12); reach(far * .6, ground(far * .6) - 12, 1, 0); setTimeout(over, 1800); return; }
  const shake = strong => jar.animate([0, -strong, strong, -strong * .6, strong * .4, 0].map(a => ({ transform: `rotate(${a}deg)`, transformOrigin: '56% 96%' })), { duration: 420 });
  shake(4);
  let shut = false;
  frames(3900, (u, t) => {
    if (!play.isConnected) return false;
    const out = part(t, 120, 640), run = smooth(part(t, 640, 1500)), grab = part(t, 2020, 2300), drag = part(t, 2360, 3060) ** 2, swallow = part(t, 3060, 3300), kick = t / 34;
    let x, y, scale = 1, turn = 0;
    if (out < 1) { x = mix(46, -8, out); y = mix(42, ground(-8) - 12, out * out) - Math.sin(out * Math.PI) * 34; scale = mix(.3, 1, Math.min(1, out * 1.6)); turn = -200 * (1 - out); } // กระโดดออกจากปากไห
    else if (!drag) { x = mix(-8, far, run); y = ground(x) - 12 - (run < 1 ? Math.abs(Math.sin(t / 60)) * 3.500 : grab > 0 ? Math.sin(grab * Math.PI) * 9 : Math.abs(Math.sin(t / 95)) * 4); turn = run < 1 ? Math.sin(t / 60) * 5 : 0; } // วิ่ง แล้วดีใจอยู่แป๊บเดียว
    else if (!swallow) { x = mix(far, -4, drag); y = ground(x) - 12 - Math.abs(Math.sin(t / 42)) * 2; turn = Math.sin(t / 38) * 11; } // โดนลาก
    else { const s = smooth(swallow); x = mix(-4, 44, s); y = mix(ground(-4) - 12, 41, s) - Math.sin(s * Math.PI) * 22; scale = mix(1, .25, s); turn = 60 * s; }
    pose(x, y, scale, turn);
    const busy = run < 1 || drag > 0;
    legs.forEach((l, i) => l.setAttribute('transform', `rotate(${busy ? Math.sin(kick + i * 3.140) * 13 : 0})`));
    claws.forEach((c, i) => c.setAttribute('transform', `rotate(${(i ? 1 : -1) * (drag ? Math.sin(t / 45 + i) * 26 : run === 1 ? -8 + Math.sin(t / 95) * 14 : Math.sin(t / 80 + i) * 7)} ${i ? 10 : -10} -1)`));
    stare.setAttribute('transform', grab > 0 ? 'translate(0 -13) scale(1.35) translate(0 13)' : '');
    const go = smooth(part(t, 1380, 2060));
    if (go > 0 && swallow < 1) { grab > 0 ? reach(x, y, swallow ? 1 : smooth(grab), t) : reach(mix(34, x + 18, go), mix(42, y - 6, go), 0, t); arm.setAttribute('opacity', 1); } else arm.setAttribute('opacity', 0);
    crab.setAttribute('opacity', t < 120 || swallow === 1 ? 0 : 1);
    eyes.style.translate = t < 3300 ? `${(-4 * part(t, 700, 1000)).toFixed(1)}px ${(2 * part(t, 700, 1000)).toFixed(1)}px` : ''; // ตาในไหมองตาม
    eyes.style.scale = t > 3300 ? '1 .35' : part(t, 900, 1100) ? '1.25' : '';
    if (swallow === 1 && !shut) { shut = true; shake(7); }
  }, over);
};

/* ---------- กดโดนของชิ้นไหน ---------- */
// ฉากอยู่หลังเนื้อหา จึงดูจากตำแหน่งที่กด ไม่ใช่จากสิ่งที่ถูกกด และไม่แย่งปุ่มหรือกล่องที่อยู่ทับ
const TOYS = { book: flipBook, jar: crabRun, lamp: flickLamp, fish: svg => wakeFish(svg.closest('.dozer')) }, TOY_NAMES = { book: 'หนังสือก้นบึง เปิดหน้าถัดไป', jar: 'ไหก้นบึง กดดูว่ามีอะไร', lamp: 'โคมไฟก้นบึง' };
const pageBox = document.querySelector('main');
const toyAt = e => {
  const key = e.target.closest?.('.toykey');
  if (key?.id === 'clock-key') return document.querySelector('#scene svg.clock');
  if (key) return document.querySelector(key.dataset.bed ? `#under .d${key.dataset.bed} svg.fish` : `#under .find svg.${key.dataset.toy}`);
  if (!e.target.closest || !(pageBox.contains(e.target) || e.target.contains(pageBox)) || document.querySelector('dialog[open]') || e.target.closest('button,a,input,select,textarea,label,summary,article,#cal,.set,.round,.task,.under .goal,.under .quad>div')) return;
  return [...document.querySelectorAll('.sea .dozer:not([data-off]) svg.fish,.sea svg.book,.sea svg.jar,.sea svg.lamp,.sea svg.clock')].find(s => { const r = s.getBoundingClientRect(); return r.width && e.clientX > r.x - 4 && e.clientX < r.right + 4 && e.clientY > r.y - 4 && e.clientY < r.bottom + 4; });
};
addEventListener('click', e => { const toy = toyAt(e); if (toy) TOYS[toy.classList[0]](toy); });
let lit = null, litAt = 0;
addEventListener('pointermove', e => {
  if (e.pointerType === 'touch' || e.timeStamp - litAt < 60) return;
  litAt = e.timeStamp;
  const toy = toyAt(e) ?? null;
  if (toy === lit) return;
  lit?.classList.remove('lit'); toy?.classList.add('lit'); lit = toy;
  document.documentElement.classList.toggle('ontoy', !!toy);
}, { passive: true });
const toyKeys = host => { // หน้าหลักมีปุ่มใสทับไว้ คนที่ใช้คีย์บอร์ดจึงกดได้ด้วย
  const layer = document.createElement('div'); // กรอบนี้ตัดส่วนที่เลยขอบจอ ไหบนมือถืออยู่ชิดขวา
  layer.className = 'toykeys'; host.append(layer);
  for (const n of ['lamp', 'book', 'jar']) {
    const svg = host.querySelector(`.find svg.${n}`), spot = svg.closest('.find'), key = document.createElement('button');
    key.type = 'button'; key.className = `${spot.className} toykey`; key.dataset.toy = n; key.setAttribute('aria-label', TOY_NAMES[n]);
    key.style.cssText = `${spot.style.cssText};width:${svg.getAttribute('width')}px;height:${svg.getAttribute('height')}px`;
    if (n === 'lamp') key.setAttribute('aria-pressed', lampOn());
    layer.append(key);
  }
  for (const [i, bed] of host.querySelectorAll('.dozer').entries()) { // ปลาที่หลับอยู่
    const key = document.createElement('button');
    key.type = 'button'; key.className = `d${i} toykey`; key.dataset.bed = i; key.style.cssText = `${bed.style.cssText};width:${bed.dataset.w}px;height:56px`;
    layer.append(key);
  }
  nameBeds();
};
