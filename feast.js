// ของขวัญระหว่างอ่าน: อ่านครบ 30 60 90 นาทีมีอะไรขึ้นมาในบึงครั้งละ 10 วินาที และเกิน 600 นาทีบึงกลายเป็นทะเลสีดำจนกว่าจะหยุดอ่าน
// นาทีนับรวมทุกช่วงที่อ่านต่อกันโดยพักไม่เกินครึ่งชั่วโมง คนที่จับเวลาเป็นรอบสั้น ๆ จึงได้เห็นด้วย
const TOO_MUCH = 600, TOO_LONG = 'อ่านมาเกิน 10 ชั่วโมงแล้ว หยุดพักได้แล้วนะ', NUDGE = 40 * 6e4, LASTS = 1e4;
const sitSec = () => {
  if (!S.end || S.mode !== 'read' || !S.from) return 0;
  let at = S.from - S.acc, ms = S.acc + Math.max(0, Date.now() - S.from);
  for (const s of reads().sort((a, b) => b.at - a.at)) {
    if (s.at > at + 6e4 || s.id === S.sid) continue;
    if (at - s.at > 18e5) break;
    ms += s.sec * 1000; at = s.at - s.sec * 1000;
  }
  return ms / 1000;
};
const make = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
const svgIn = (box, html, props = {}) => { const g = shapeOf('g', props); g.innerHTML = html; box.append(g); return g; };
const between = (a, b) => a + Math.random() * (b - a);

/* ---------- 30 นาที: พลุจากหลังทิวไม้ ---------- */
const NIGHT_SPARKS = ['#ff93a8', '#f6d27a', '#8eb3ff', '#9be3b4', '#e3b6ff', '#ffb27a', '#a8eee8'], DAY_SPARKS = ['#c5353a', '#d96604', '#365db8', '#037649', '#724aab', '#b9486a', '#02736e'];
const fireworks = (pond, lasts = LASTS) => {
  pond.host.querySelector('.sparkle')?.remove();
  const c = make('canvas', 'sparkle'), W = pond.host.clientWidth, H = pond.host.clientHeight, k = Math.min(devicePixelRatio, 1.5), water = pond.px(0, pond.HORIZON).y, g = c.getContext('2d'), day = Sky.now().day, tints = mixUp(day ? DAY_SPARKS : NIGHT_SPARKS);
  c.width = W * k; c.height = H * k; pond.host.querySelector('.pond').after(c);
  const big = Math.min(W * .3, water * .6, 300), n = W < 700 ? 15 : 24;
  const shots = Array.from({ length: n }, (_, i) => {
    const kind = ['ball', 'ring', 'willow', 'ball', 'twin'][i % 5], far = big * between(.62, 1), count = kind === 'ring' ? 40 : 72;
    return { at: i < n - 4 ? i * (lasts - 3400) / (n - 4) + between(0, 260) : lasts - 3000 + (i - n + 4) * 130, x: W * ((i * .37 + .12) % .84 + .08), y: Math.max(far * .45, water * between(.16, .52)), kind, far, tint: tints[i % tints.length], second: tints[(i + 3) % tints.length],
      bits: Array.from({ length: count }, (_, j) => { const a = j / count * 6.283 + between(-.05, .05), r = kind === 'ring' ? 1 : kind === 'willow' ? between(.35, 1) : Math.sqrt(between(.08, 1)); return [Math.cos(a) * r, Math.sin(a) * r * (kind === 'ring' ? .45 : 1)]; }) };
  });
  const scene = t => {
    for (const s of shots) {
      const a = t - s.at;
      if (a < 0 || a > 2700) continue;
      if (a < 700) { // ลูกพลุวิ่งขึ้น
        const p = 1 - (1 - a / 700) ** 2.4, y = water - 26 + (s.y - water + 26) * p, x = s.x + Math.sin(a / 60) * 1.5;
        g.globalAlpha = .9; g.strokeStyle = day ? '#8a5a2c' : '#f6e6b4'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x, Math.min(water - 22, y + 34 * (1 - a / 900))); g.lineTo(x, y); g.stroke();
        continue;
      }
      const q = (a - 700) / 1000, slow = s.kind === 'willow' ? 2 : 1.45, fade = Math.max(0, 1 - q / slow), at = u => { const e = 1 - Math.exp(-3.4 * u), drop = (s.kind === 'willow' ? 105 : 46) * u * u * big / 200; return [e, drop]; }, [e1, d1] = at(q), [e0, d0] = at(Math.max(0, q - (s.kind === 'willow' ? .22 : .1)));
      if (q < .28) { const glow = g.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.far); glow.addColorStop(0, s.tint); glow.addColorStop(1, 'transparent'); g.globalAlpha = (day ? .28 : .4) * (1 - q / .28); g.fillStyle = glow; g.fillRect(s.x - s.far, s.y - s.far, s.far * 2, s.far * 2); }
      for (const half of [0, 1]) {
        g.globalAlpha = fade ** 1.2 * (q > .8 && half ? between(.35, 1) : 1); g.strokeStyle = half && s.kind === 'twin' ? s.second : s.kind === 'willow' ? (day ? '#b8741c' : '#f6d27a') : s.tint; g.lineWidth = s.kind === 'willow' ? 2 : 3; g.beginPath();
        for (let j = half; j < s.bits.length; j += 2) { const [bx, by] = s.bits[j], f = s.far * (half && s.kind === 'twin' ? .55 : 1); g.moveTo(s.x + bx * f * e0, s.y + by * f * e0 + d0); g.lineTo(s.x + bx * f * e1, s.y + by * f * e1 + d1); }
        g.stroke();
      }
    }
  };
  const t0 = performance.now();
  const frame = now => {
    const t = now - t0;
    if (t > lasts || !c.isConnected) return c.remove();
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.lineCap = 'round';
    g.save(); g.setTransform(k, 0, 0, k, 0, 0); g.beginPath(); g.rect(0, 0, W, water - 14); g.clip(); g.globalCompositeOperation = day ? 'source-over' : 'lighter'; scene(t); g.restore();
    g.save(); g.setTransform(1, 0, 0, -.62, 0, water * k * 1.62); g.globalAlpha = day ? .16 : .3; g.drawImage(c, 0, 0, c.width, (water - 14) * k, 0, 0, c.width, (water - 14) * k); g.restore(); // เงาพลุในน้ำ
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
};

/* ---------- 60 นาที: ปลาแทบทุกชนิดกระโดดขึ้นจากน้ำ ---------- */
const leapOnce = (pond, name, x, y, z, left) => {
  const [vw, vh, body] = ART[name], f = FISH_WIDE[name] / vw * .92, wide = between(120, 190), high = between(105, 175) * (FISH_WIDE[name] > 160 ? .85 : 1), deep = Math.max(vw, vh) * f * .62, time = between(1050, 1350);
  const g = svgIn(pond.layer('leaps'), `<g clip-path="${pond.clip}"><g class="leap"><g transform="scale(${f.toFixed(3)})translate(${-vw / 2} ${-vh / 2})">${body}</g></g></g>`, { transform: `translate(${x} ${y})scale(${left ? -z : z} ${z})` }), fish = g.querySelector('.leap');
  const frames = Array.from({ length: 13 }, (_, i) => { const t = i / 12, rise = 4 * t * (1 - t), slope = Math.atan2(-(high + deep) * 4 * (1 - 2 * t), wide) * 180 / Math.PI; return { transform: `translate(${(wide * (t - .5)).toFixed(1)}px,${(deep - (high + deep) * rise).toFixed(1)}px) rotate(${(slope * .82).toFixed(1)}deg)` }; });
  const splash = side => {
    pond.wave(x + (left ? -1 : 1) * side * wide * .42 * z, y, z);
    for (let i = 0; i < 6; i++) {
      const d = shapeOf('circle', { cx: x + (left ? -1 : 1) * side * wide * .42 * z, cy: y, r: between(1.6, 3.8) * z, fill: '#dff2ee' });
      pond.layer('leaps').append(d);
      const dx = between(-34, 34) * z, up = between(24, 62) * z;
      d.animate([{ transform: 'none', opacity: .95 }, { transform: `translate(${dx * .55}px,${-up}px)`, opacity: .95, offset: .42, easing: 'ease-in' }, { transform: `translate(${dx}px,4px)`, opacity: .2 }], { duration: between(520, 760), easing: 'ease-out' }).onfinish = () => d.remove();
    }
  };
  splash(-1);
  fish.animate(frames, { duration: time }).onfinish = () => { g.remove(); splash(1); };
};
const leaping = (pond, lasts = LASTS) => {
  const v = pond.view, small = v.w < 700, end = v.y + v.h, names = mixUp(Object.keys(FISH_NAMES).filter(n => n !== 'eel')), n = small ? 24 : 40, dance = ++leaping.turn;
  for (let i = 0; i < n; i++) setTimeout(() => {
    if (dance !== leaping.turn || !pond.host.clientWidth) return;
    const f = [.2, .62, .4, .85, .1, .7, .5, .95, .3][i % 9], y = pond.HORIZON + 50 + (end - pond.HORIZON - 96) * f, z = (small ? .6 : .72) + (small ? .34 : .66) * f;
    leapOnce(pond, names[i % names.length], v.x + v.w * (((i * .381 + .16) % 1) * .8 + .1), y, z, i % 2 === 1);
  }, i * (lasts - 1500) / n + between(0, 160));
};
leaping.turn = 0;

/* ---------- 90 นาที: คนพายเรือทิ้งจดหมายในขวด ---------- */
const BOAT = '<path d="M-124-20C-78-4 66-4 124-25 116 6 92 16 64 16H-70C-98 16-116 4-124-20Z" fill="#6d4426"/><path d="M-124-20C-78-4 66-4 124-25L120-16C66 5-76 5-119-11Z" fill="#a06a3e"/><path d="M-74 4V15M-18 6V16M40 5V15" stroke="#4d2e18" stroke-width="2.500"/><path d="M-118 12Q0 22 116 8" stroke="#cfe9e4" stroke-width="2" fill="none" opacity=".6"/>';
const ngob = (x, y, z = 1) => `<g transform="translate(${x} ${y})scale(${z})"><path d="M-25 2C-12-4 12-4 25 2 13 7-13 7-25 2Z" fill="#a8803f"/><path d="M-24 1C-15-8-9-15-7-19H7C9-15 15-8 24 1 12-3-12-3-24 1Z" fill="#dcb566"/><path d="M-18-4C-8-8 8-8 18-4M-12-11C-5-13 5-13 12-11" stroke="#a8803f" stroke-width="1.300" fill="none"/></g>`;
const ROWER = `${BOAT}<g class="rowman"><path d="M-78-6C-80-16-62-22-44-14L-30-6Z" fill="#2c3f5e"/><path d="M-76-10C-80-30-74-50-62-56-50-60-42-52-42-40L-46-10Z" fill="#4a6fa8"/><path d="M-75-20Q-60-14-45-19V-13Q-60-8-76-13Z" fill="#c5353a"/><circle cx="-53" cy="-68" r="10.500" fill="#c98f63"/><path d="M-44-68l3.500 3-3.500 1.500" fill="#c98f63"/><path d="M-48-64.500q3 2 5.500.500" stroke="#7d4b2a" stroke-width="1.600" fill="none" stroke-linecap="round"/><circle cx="-46.500" cy="-69.500" r="1.400" fill="#2a1a10"/>${ngob(-53, -76)}<g class="oar"><path d="M-34-62L-6 22" stroke="#8a5a34" stroke-width="4" stroke-linecap="round"/><path d="M-11 6C-4 4 3 14 4 30-4 32-12 24-13 10Z" fill="#a87344"/><path d="M-58-48Q-44-42-30-50M-56-42Q-38-30-21-24" stroke="#4a6fa8" stroke-width="8" stroke-linecap="round" fill="none"/><circle cx="-30" cy="-50" r="4.500" fill="#c98f63"/><circle cx="-21" cy="-24" r="4.500" fill="#c98f63"/></g></g>`;
const sail = (pond, art, { f = .4, z = 1, lasts = LASTS, left = false, cls = '', bob = true, half = 140, pace = t => t } = {}) => { // แล่นผ่านจากขอบหนึ่งไปอีกขอบ   pace: เวลา 0-1 ไปได้ไกลเท่าไร
  const v = pond.view, y = pond.HORIZON + 14 + (v.y + v.h - pond.HORIZON - 14) * f, far = half * z, a = v.x - far, b = v.x + v.w + far, at = t => left ? b + (a - b) * pace(t) : a + (b - a) * pace(t), g = svgIn(pond.layer('flowers'), `<g transform="scale(${left ? -z : z} ${z})"><g class="${bob ? 'boatbob' : ''}">${art}</g></g>`, { class: 'passer ' + cls });
  pond.place(g, y);
  const go = g.animate(Array.from({ length: 25 }, (_, i) => ({ transform: `translate(${at(i / 24).toFixed(1)}px,${y}px)` })), { duration: lasts });
  const wake = setInterval(() => { pond.wave(at((go.currentTime ?? 0) / lasts) - (left ? -60 : 60) * z, y + 10 * z, .75 * z); }, 620);
  go.onfinish = go.oncancel = () => { clearInterval(wake); g.remove(); };
  return { y, at };
};
const BOTTLE = `<svg viewBox="0 0 74 104" aria-hidden="true"><ellipse cx="37" cy="90" rx="34" ry="8" fill="none" stroke="#cfe9e4" stroke-width="1.600" opacity=".7"/><g transform="rotate(20 37 58)"><rect x="29.500" y="4" width="15" height="17" rx="3.500" fill="#b07a45"/><path d="M29.500 10h15M29.500 15h15" stroke="#7d5229" stroke-width="1.200"/><path d="M29 18H45V32C45 41 57 45 57 60V88A9 9 0 0 1 48 97H26A9 9 0 0 1 17 88V60C17 45 29 41 29 32Z" fill="#bfe6dd" fill-opacity=".42" stroke="#e2f6f0" stroke-width="2.400"/><g transform="rotate(-6 37 68)"><rect x="27" y="47" width="20" height="42" rx="4" fill="#f8efd6"/><path d="M27 51q10 5 20 0" stroke="#d9c694" stroke-width="1.600" fill="none"/><rect x="26" y="64" width="22" height="6" rx="1.500" fill="#c5353a"/><circle cx="37" cy="67" r="4.200" fill="#de6f6a"/></g><path d="M23 60V84" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".75"/></g><path d="M4 90Q20 84 37 90T70 90V104H4Z" fill="#9fd0cb" opacity=".28"/></svg>`;
const bottles = [['hero', hero], ['focus', deep]].map(([id, pond]) => {
  const b = h('button', { type: 'button', class: 'bottle', id: 'bottle-' + id, hidden: true, 'aria-label': 'ขวดใส่จดหมายลอยอยู่ กดเพื่ออ่าน' }), say = h('span', { class: 'saytap', role: 'status', hidden: true }, 'สามารถกดดูได้');
  b.innerHTML = BOTTLE; b.append(say); $(id).append(b);
  b.onclick = () => openLetter(b);
  return { b, say, pond, hush: 0 };
});
let tryBottle = false;
const hasBottle = () => !!S.bottle || tryBottle;
const nudge = () => { // สั่นแล้วบอกว่ากดได้
  for (const x of bottles) {
    x.say.hidden = false; x.b.classList.remove('nudge'); void x.b.offsetWidth; x.b.classList.add('nudge');
    clearTimeout(x.hush); x.hush = setTimeout(() => { x.say.hidden = true; x.b.classList.remove('nudge'); }, 9000);
  }
  if (S.bottle) { S.bottle.said = Date.now(); save(); }
};
const showBottles = () => { for (const { b } of bottles) if (b.hidden === hasBottle()) b.hidden = !hasBottle(); };
const drop = (pond, from) => { // โยนจากเรือลงมาลอยตรงมุม
  showBottles(); nudge();
  if (calm.matches || !from) return;
  const x = bottles.find(x => x.pond === pond), r = x.b.getBoundingClientRect(), box = pond.host.getBoundingClientRect(), dx = box.x + from.x - r.x - r.width / 2, dy = box.y + from.y - r.y - r.height / 2;
  x.b.firstChild.animate([{ transform: `translate(${dx}px,${dy}px) scale(.35) rotate(-60deg)`, opacity: 0 }, { transform: `translate(${dx * .55}px,${dy * .55 - 90}px) scale(.7) rotate(160deg)`, opacity: 1, offset: .5, easing: 'ease-in' }, { transform: 'translate(0,14px) scale(1) rotate(352deg)', offset: .86, easing: 'ease-out' }, { transform: 'translate(0,0) rotate(360deg)' }], { duration: 1300 });
  setTimeout(() => pond.ringAt(r.x + r.width / 2, r.bottom - 12, .8), 1050);
};
const rowBy = (pond, lasts = LASTS) => {
  if (calm.matches) return drop(pond, null);
  const small = pond.view.w < 700, z = small ? .8 : 1.15, trip = sail(pond, ROWER, { f: small ? .3 : .3, z, lasts, cls: 'rower' });
  setTimeout(() => { if (hasBottle() && pond.host.clientWidth) drop(pond, pond.px(trip.at(.52), trip.y - 40)); }, lasts * .52);
};
const openLetter = b => {
  const pop = () => {
    S.bottle = null; tryBottle = false; save(); showBottles();
    const d = sheet('จดหมายในขวด', h('div', { class: 'paper' }, h('p', { class: 'praise' }, 'คุณเก่งมาก'), h('p', {}, 'อ่านมาครบ 90 นาทีแล้ว พักสายตาสักครู่แล้วค่อยไปต่อนะ')), { id: 'letter' });
    if (!calm.matches) d.querySelector('.paper').animate([{ clipPath: 'inset(46% 0 46% 0 round 14px)', transform: 'scale(.7)' }, { clipPath: 'inset(46% 0 46% 0 round 14px)', transform: 'none', offset: .3 }, { clipPath: 'inset(0 0 0 0 round 14px)', transform: 'none' }], { duration: 900, easing: 'cubic-bezier(.3,.8,.3,1)' });
  };
  if (calm.matches) return pop();
  b.firstChild.animate([{ transform: 'none' }, { transform: 'translateY(-26px) rotate(-16deg) scale(1.15)', offset: .45 }, { transform: 'translateY(-34px) rotate(10deg) scale(1.3)', opacity: 0 }], { duration: 480, easing: 'ease-in-out' }).onfinish = pop;
};

/* ---------- ถึงนาทีไหนมีอะไร (120 ถึง 600 นาทีต่ออยู่ใน gala.js) ---------- */
const FEAST = [
  { at: 30, name: 'พลุ', cheer: 'อ่านครบ 30 นาทีแล้ว', play: fireworks },
  { at: 60, name: 'ปลากระโดด', cheer: 'อ่านครบ 60 นาทีแล้ว', play: leaping },
  { at: 90, name: 'จดหมายในขวด', cheer: 'อ่านครบ 90 นาทีแล้ว', play: rowBy, still: true, keep: () => { S.bottle ??= { at: Date.now(), said: 0 }; }, preview: () => { tryBottle = false; showBottles(); tryBottle = true; } },
];
let due = null, told = false, trying = false, tryBlack = false, tooLong = false;
const black = () => tooLong || tryBlack;
const stage = () => !$('focus').hidden ? deep : page === 'pond' && scrollY < $('hero').offsetHeight * .5 && !topSheet() ? hero : null; // บึงที่คนกำลังมองอยู่
const play = (x, pond) => { if (calm.matches && !x.still) toast(x.cheer + ' เก่งมาก'); else x.play(pond); };
const feastTick = () => {
  if (!me || !ready || $('app').hidden) return;
  const min = sitSec() / 60, was = tooLong;
  if (min) {
    if ((S.fest ?? 0) > min) { S.fest = FEAST.findLast(x => x.at <= min)?.at ?? 0; S.gifts = null; } // เริ่มนั่งอ่านครั้งใหม่
    const next = FEAST.findLast(x => x.at <= min && x.at > (S.fest ?? 0));
    if (next) { due?.keep?.(); S.fest = next.at; save(); due = next; told = false; }
  }
  if (due && !document.hidden) {
    const pond = stage();
    if (pond) { const x = due; due = null; x.keep?.(); save(); play(x, pond); if (x.at === 90) return; }
    else if (due.last) due = null; // ไม่ได้มองบึงอยู่ ไม่ต้องรอป้าย เตือนเลย
    else if (!told) { told = true; toast(`${due.cheer} มี${due.name}รออยู่ที่บึง`, page === 'pond' ? null : { label: 'ไปดู', run: () => { goTo('#pond'); scrollTo(0, 0); } }); }
  }
  tooLong = min >= TOO_MUCH && !due?.last && Date.now() >= staysCalm; Sky.omen(black());
  if (tooLong && !was) toast(TOO_LONG);
  if (S.bottle?.said && !document.hidden && stage() && Date.now() - S.bottle.said >= NUDGE) nudge();
  if (!document.querySelector('.passer.rower')) showBottles();
};
setInterval(feastTick, 1000);

/* ---------- เจ้าของเว็บลองดูได้ทุกอย่างโดยไม่ต้องรอ ---------- */
const endTry = () => { trying = tryBlack = tryBottle = false; $('fo-show').hidden = true; $('focus').classList.remove('trying'); document.querySelector('.sparkle')?.remove(); for (const g of document.querySelectorAll('.passer')) g.getAnimations().forEach(a => a.cancel()); leaping.turn++; tryGifts.clear(); endGala(); Sky.omen(black()); showBottles(); giftTick(); endShows(); };
$('feast-try').onclick = () => {
  trying = true; $('focus').classList.add('trying');
  $('fo-show').replaceChildren(...FEAST.map(x => h('button', { type: 'button', id: 'try-' + x.at, onclick: () => { x.preview?.(); play(x, deep); } }, `${x.at} นาที ${x.name}`)),
    ...SHOWS.map(([k, name, run]) => h('button', { type: 'button', id: 'try-' + k, onclick: () => run(deep) }, name)),
    h('button', { type: 'button', id: 'try-black', 'aria-pressed': 'false', onclick: e => { tryBlack = !tryBlack; e.currentTarget.setAttribute('aria-pressed', String(tryBlack)); Sky.omen(black()); draw(); } }, `เกิน ${TOO_MUCH} นาที ทะเลสีดำ`),
    h('button', { type: 'button', class: 'main', id: 'try-exit', onclick: closeFocus }, 'ออก'));
  $('fo-show').hidden = false;
  openFocus();
};
