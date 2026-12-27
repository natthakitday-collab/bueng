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
const HOMELIGHT = KEPT + 'home', homeLit = () => !document.documentElement.classList.contains('homedark');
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

/* ---------- พักนานเกินไป: เป็ดมาลอยคอข้าง ๆ ---------- */
const LAZY = 20 * 6e4;
let stoppedAt = 0; // เริ่มหยุดเวลาอ่านค้างไว้ หรือหมดเวลาพักแล้วยังไม่เริ่ม ตั้งแต่เมื่อไร
const idles = uid => {
  const t = now();
  if (uid === me.uid) return !!stoppedAt && Date.now() - stoppedAt > (S.left !== null ? 6e5 : 6e4) || S.mode === 'rest' && !!S.end && !S.round && Date.now() - (S.end - span()) > LAZY;
  const l = live.get(uid);
  if (l?.mode === 'rest') return l.until <= t ? t - l.until > 6e4 && t - l.until < 36e5 : t - l.from > LAZY; // หมดเวลาพักเกินหนึ่งนาที หรือพักยาวเกินยี่สิบนาที
  const r = l?.mode === 'round' && l.until > t && items.get(l.round), q = r && !r.gone ? phaseAt(r.v, t) : null;
  return q?.mode === 'rest' && t - q.from > LAZY;
};

/* ---------- เต่าขึ้นมานอนบนใบบัวตอนพัก ---------- */
const turtles = new Map();
const turtle = (pond, on) => {
  let g = turtles.get(pond); const s = pond.spot(pond === deep ? 'me' : me.uid);
  if (!on) { if (g) { turtles.delete(pond); if (calm.matches) g.remove(); else g.animate([{ opacity: 1 }, { opacity: 0 }], 900).onfinish = () => g.remove(); } return; }
  if (!s) return;
  const small = pond.view.w < 700, own = pond !== deep, z = own ? s.z * .62 : small ? 1 : 1.2, x = s.x + (own ? 66 * s.z : small ? 150 : 262), y = s.y + (own ? 4 * s.z : small ? 96 : 52), at = `translate(${x.toFixed(0)} ${y.toFixed(0)})scale(${z.toFixed(2)})`;
  if (!g) {
    g = svgIn(pond.layer('flowers'), NAPPER, { class: own ? 'turtle own' : 'turtle' }); turtles.set(pond, g);
    if (!calm.matches) {
      g.querySelector('.sleeper').animate([{ transform: 'translate(70px,26px) rotate(14deg)', opacity: 0 }, { transform: 'translate(46px,8px) rotate(-10deg)', opacity: 1, offset: .35 }, { transform: 'translate(20px,2px) rotate(3deg)', offset: .7 }, { transform: 'none' }], { duration: 2600, easing: 'ease-out' });
      pond.wave(x + 70 * z, y + 12, z * .7);
    }
  }
  if (g.getAttribute('transform') !== at) { g.setAttribute('transform', at); pond.place(g, y); }
};

/* ---------- ดาวตกตอนอ่านดึก ---------- */
const meteor = pond => {
  if (calm.matches) return;
  const v = pond.view, x = v.x + v.w * between(.45, .95), y = v.y + (pond.HORIZON - v.y) * between(.08, .3), far = Math.min(v.w * .42, 420), g = svgIn(pond.layer('heaven'), '<path d="M0-1.600L-150 0 0 1.600Z" fill="#fdf3cf"/><circle r="2.600" fill="#fffdf2"/>'), way = `translate(${x}px,${y}px) rotate(157deg)`;
  g.animate([{ transform: `${way} translateX(0) scaleX(.1)`, opacity: 0 }, { transform: `${way} translateX(${far * .3}px) scaleX(1)`, opacity: 1, offset: .3 }, { transform: `${way} translateX(${far}px) scaleX(.5)`, opacity: 0 }], { duration: 1250, easing: 'ease-out' }).onfinish = () => g.remove();
};
const late = (d = new Date()) => d.getHours() >= 22 || d.getHours() < 4;
let starAt = 0;
const starTick = () => {
  const on = S.mode === 'read' && S.end && late() && !Sky.now().day && !Sky.now().rain;
  if (!on) { starAt = 0; return; }
  starAt ||= Date.now() + between(4e4, 12e4);
  const pond = Date.now() > starAt && !document.hidden && stage();
  if (pond) { starAt = Date.now() + between(18e4, 42e4); meteor(pond); }
};

/* ---------- ตะเกียงริมบึง: สว่างขึ้นทุกวันในสามสิบวันก่อนสอบ ---------- */
const NEAR = 30;
const nextExam = () => exams().find(x => x.v.date >= today && daysTo(x.v.date) <= NEAR);
const lampKeys = pondsHere.map(([id, pond]) => spotOn(id, pond, 'lantern', 'ตะเกียงบอกวันสอบ', () => { const x = nextExam(), d = x && daysTo(x.v.date); if (x) toast(d ? `อีก ${d} วันสอบ ${x.v.name} ยิ่งใกล้วันสอบ ตะเกียงยิ่งสว่าง` : `วันนี้สอบ ${x.v.name} โชคดีนะ`); }));
const lampTick = () => {
  const x = nextExam(), near = x ? .12 + .88 * (1 - daysTo(x.v.date) / NEAR) : null;
  for (const [, pond] of pondsHere) pond.lantern(near);
  for (const k of lampKeys) k.hidden = !x;
};

/* ---------- ตามเวลาจริง: เช้ามีหมอกกับพระพายเรือ เย็นมีนกบินกลับรัง ---------- */
const MONK = ROWER.replace(ngob(-53, -76), '<path d="M-63-71C-62-80-45-80-43-70-50-74-57-74-63-71Z" fill="#b98258"/>').replaceAll('#4a6fa8', '#e08a2c').replaceAll('#2c3f5e', '#c56f1c').replaceAll('#c5353a', '#b85f14').replace('<g class="rowman">', '<path d="M22-22C22-8 28-2 40-2 52-2 58-8 58-22Z" fill="#4b4138"/><ellipse cx="40" cy="-22" rx="18" ry="5" fill="#6d6156"/><path d="M74-4V-22M80-4V-26M86-4V-20" stroke="#4a8440" stroke-width="2"/><path d="M74-22C68-30 74-36 74-36 74-36 80-30 74-22ZM80-26C73-35 80-42 80-42 80-42 87-35 80-26ZM86-20C80-28 86-34 86-34 86-34 92-28 86-20Z" fill="#f6b9c9"/><g class="rowman">');
const almsBoat = (pond, lasts = 42000) => calm.matches ? null : sail(pond, MONK, { f: .035, z: pond.view.w < 700 ? .34 : .46, lasts, cls: 'monk' });
const birdsHome = (pond, lasts = 12000) => {
  if (calm.matches) return;
  // จอกว้างบินลงมาจากขอบบนฝั่งต้นลำพู จอเล็กบินต่ำใต้ปุ่ม จะได้ไม่บังตัวหนังสือ
  const v = pond.view, [rx, ry] = pond.spots.roost, left = rx > v.x + v.w / 2, small = v.w < 700, low = small || !left, k = small ? .7 : 1, sky = pond.HORIZON - v.y;
  const from = low ? [left ? v.x - 60 : v.x + v.w + 90, pond.HORIZON - (small ? 84 : 60)] : [v.x + v.w * .66, v.y - 60], mid = low ? [from[0] + (rx - from[0]) * .6, from[1] + 8] : [v.x + v.w * .8, v.y + sky * .34], tilt = low ? 0 : 24;
  const g = svgIn(pond.layer('heaven'), [[0, 0], [-17, -8], [-18, 9], [-35, -15], [-36, 17], [-54, -21], [-55, 25], [-74, -29]].map(([x, y], i) => `<g transform="translate(${left ? x : -x} ${y})"><path class="wing" style="animation-delay:-${(i * .13).toFixed(2)}s" d="M-9-3Q-4-8 0 0 4-8 9-3"/></g>`).join(''), { class: 'homing' });
  const at = ([x, y], z) => `translate(${x}px,${y}px) rotate(${tilt}deg) scale(${z * k})`;
  g.animate([{ transform: at(from, 1.1) }, { transform: at(mid, .85), offset: .6 }, { transform: at([rx, ry], .3), opacity: 1, offset: .97 }, { transform: at([rx, ry], .2), opacity: 0 }], { duration: lasts, easing: 'linear' }).onfinish = () => g.remove();
};
const HOURS = { mist: [-40, 85], monk: [-20, 60], birds: [-60, 20] }; // นาทีก่อนและหลังตะวันขึ้นหรือตก
const during = (what, sun, t = Sky.time()) => { const at = what === 'birds' ? sun.set : sun.rise, [a, b] = HOURS[what]; return t > at + a * 6e4 && t < at + b * 6e4; };
let monkAt = 0, birdsAt = 0;
const hoursTick = () => {
  const s = Sky.mode() === 'real' && !Sky.now().rain && !black() ? Sky.sun(Sky.time()) : null, t = Date.now(), m = s ? (Sky.time() - s.rise) / 6e4 : NaN;
  for (const [, pond] of pondsHere) if (!misting) pond.mist(m > -40 && m < 85 ? Math.min(1, (m + 40) / 25, (85 - m) / 40) * .8 : 0);
  if (!s || document.hidden) return;
  const pond = stage();
  if (!pond || document.querySelector('.passer')) return;
  if (during('monk', s) && t > monkAt) { monkAt = t + 3e5; almsBoat(pond); }
  else if (during('birds', s) && t > birdsAt) { birdsAt = t + 7e4; birdsHome(pond); }
};
let misting = 0;

/* ---------- ให้อาหารปลา: อ่านครบทุก 10 นาทีได้โยน 1 ครั้ง ไม่หักเวลาอ่าน ---------- */
const MEAL = 600, readSoFar = () => sum(readToday(), s => s.sec) + runningSec(me.uid);
const meals = () => Math.max(0, Math.floor(readSoFar() / MEAL) - (S.fed?.day === today ? S.fed.n : 0));
const BOWL = '<svg viewBox="0 0 84 62" aria-hidden="true"><path d="M8 26C10 48 24 56 42 56 60 56 74 48 76 26Z" fill="#a9512f"/><path d="M10 34C28 42 56 42 74 34L72 40C56 47 28 47 12 40Z" fill="#d8875a"/><ellipse cx="42" cy="26" rx="34" ry="9" fill="#7c3a20"/><path d="M14 25C20 12 32 8 42 8 54 8 66 13 70 25 60 31 24 31 14 25Z" fill="#c99b52"/><g fill="#e8c27a"><circle cx="30" cy="16" r="3.600"/><circle cx="44" cy="12" r="3.600"/><circle cx="55" cy="18" r="3.600"/><circle cx="38" cy="22" r="3.600"/><circle cx="50" cy="25" r="3.200"/><circle cx="25" cy="24" r="3"/></g></svg>';
const feedFish = (pond, bowl) => {
  const v = pond.view, small = v.w < 700, W = pond.host.clientWidth, H = pond.host.clientHeight, end = v.y + v.h, unit = v.w / W;
  const box = pond.host.getBoundingClientRect(), r = bowl?.getBoundingClientRect(), fx = r?.width ? v.x + (r.x + r.width / 2 - box.x) * unit : v.x + v.w * .1, fy = r?.width ? v.y + (r.y - box.y) * unit : end - 40;
  const x = v.x + v.w * (small ? .5 : .33), y = pond.HORIZON + (end - pond.HORIZON) * (pond === deep ? (small ? .78 : .74) : .56), z = small ? .62 : .95, wide = small ? 74 : 128, layer = pond.layer('leaps');
  const bits = Array.from({ length: 16 }, () => { const e = shapeOf('circle', { r: between(2.4, 3.8) * z, fill: '#c99b52' }), tx = x + between(-wide, wide) * .8, ty = y + between(-16, 18) * z; layer.append(e); e.animate([{ transform: `translate(${fx}px,${fy}px)` }, { transform: `translate(${(fx + tx) / 2}px,${Math.min(fy, ty) - between(70, 130)}px)`, offset: .5, easing: 'ease-in' }, { transform: `translate(${tx}px,${ty}px)` }], { duration: between(700, 1000), easing: 'ease-out', fill: 'forwards' }).onfinish = () => pond.wave(tx, ty, .22); return e; });
  const { usual, wet } = awake(), names = mixUp([...usual, ...wet].filter(n => n !== 'minnow' && n !== 'eel')), n = small ? 5 : 7;
  for (let i = 0; i < n; i++) setTimeout(() => {
    if (!pond.host.clientWidth) return;
    const name = names[i % names.length], [vw, vh, body] = ART[name], f = Math.min(FISH_WIDE[name], 150) / vw * .8, left = i % 2, at = (i - (n - 1) / 2) / n * 2, deepY = Math.max(vw, vh) * f * .62;
    const g = svgIn(layer, `<g clip-path="${pond.clip}"><g class="gulp"><g transform="rotate(-48)scale(${f.toFixed(3)})translate(${-vw * .5} ${-vh / 2})">${body}</g></g></g>`, { transform: `translate(${x + at * wide} ${y + (i % 3 - 1) * 13 * z})scale(${left ? -z : z} ${z})` });
    const up = deepY * .12, bobs = [{ transform: `translateY(${deepY}px)` }];
    for (let k = 0; k < 5; k++) bobs.push({ transform: `translateY(${up}px)` }, { transform: `translateY(${up + 16}px) rotate(${k % 2 ? 5 : -5}deg)` });
    bobs.push({ transform: `translateY(${deepY}px)` });
    g.querySelector('.gulp').animate(bobs, { duration: 5400, easing: 'ease-in-out' }).onfinish = () => g.remove();
    const rings = setInterval(() => pond.wave(x + at * wide, y, .3 * z), 900); setTimeout(() => clearInterval(rings), 5000);
  }, 900 + i * 170);
  bits.forEach((e, i) => setTimeout(() => e.remove(), 1700 + i * 260));
};
const feeders = pondsHere.map(([id, pond]) => {
  const b = h('button', { type: 'button', class: 'feeder', id: 'feed-' + id }), n = h('b'), name = h('span', {}, 'อาหารปลา');
  b.innerHTML = BOWL; b.append(n, name); $(id).append(b);
  b.onclick = () => {
    if (!meals()) { const left = Math.ceil((MEAL - readSoFar() % MEAL) / 60); return toast(`อ่านอีก ${left} นาที ได้ให้อาหารปลา 1 ครั้ง`); }
    S.fed = { day: today, n: (S.fed?.day === today ? S.fed.n : 0) + 1 }; save(); mealTick();
    calm.matches ? toast('ปลาได้กินอาหารแล้ว') : feedFish(pond, b);
  };
  return { b, n };
});
const mealTick = () => { const m = meals(); for (const { b, n } of feeders) { put(n, 'x' + m); b.classList.toggle('none', !m); b.setAttribute('aria-label', m ? `ให้อาหารปลา เหลือ ${m} ครั้ง` : 'ให้อาหารปลา ยังไม่มีอาหาร'); } };

/* ---------- ก้นบึง: ปลาใส่หมวกคาบหนังสือไปอ่าน แล้วเอากลับมาวางที่เดิม ---------- */
let bookOut = false, bookAt = Date.now() + 25000;
const borrowBook = () => {
  const sea = document.querySelector('#under .sea'), dart = sea.querySelector('.swim[data-n=scholar] .dart'), book = sea.querySelector('.find svg.book');
  if (bookOut || calm.matches || !dart || !book) return;
  const a = dart.getBoundingClientRect(), b = book.getBoundingClientRect(), dx = b.x + b.width * .96 - a.x, dy = b.y + b.height * .1 - a.y - a.height * .55, off = -Math.min(250, Math.max(0, b.x - 90)), up = -Math.min(190, innerHeight * .24), T = 15000;
  if (!a.width || !b.width) return;
  bookOut = true;
  const at = (t, x, y, more) => ({ offset: t, translate: `${x.toFixed(0)}px ${y.toFixed(0)}px`, easing: 'ease-in-out', ...more });
  // จอเล็กปลาอยู่ซ้ายของหนังสือและหันขวา ต้องกลับตัวก่อนคาบ แล้วหันคืนเมื่อถึงที่เดิม
  if (!getComputedStyle(dart).scale.startsWith('-1')) dart.firstElementChild.animate([{ scale: '1 1' }, { scale: '1 1', offset: .11 }, { scale: '-1 1', offset: .13 }, { scale: '-1 1', offset: .97 }, { scale: '1 1' }], { duration: T });
  dart.animate([at(0, 0, 0), at(.13, dx, dy), at(.17, dx - 4, dy + 6), at(.36, dx + off, dy + up), at(.42, dx + off + 26, dy + up + 4), at(.55, dx + off + 22, dy + up - 5), at(.68, dx + off + 26, dy + up + 4), at(.73, dx + off, dy + up), at(.88, dx, dy), at(.91, dx + 10, dy - 6), at(1, 0, 0)], { duration: T });
  book.animate([at(0, 0, 0, { rotate: '0deg' }), at(.17, 0, 0, { rotate: '0deg' }), at(.2, 0, -8, { rotate: '9deg' }), at(.36, off, up, { rotate: '7deg' }), at(.42, off, up, { rotate: '0deg' }), at(.68, off, up + 3, { rotate: '0deg' }), at(.73, off, up, { rotate: '7deg' }), at(.87, 0, -8, { rotate: '8deg' }), at(.9, 0, 0, { rotate: '0deg' }), at(1, 0, 0, { rotate: '0deg' })], { duration: T }).onfinish = () => { bookOut = false; };
  for (const t of [.47, .58]) setTimeout(() => { if (bookOut && !document.hidden) flipBook(book); }, T * t);
};
const bookTick = () => {
  if (Date.now() < bookAt || page !== 'pond' || document.hidden || topSheet() || !$('focus').hidden) return;
  const r = document.querySelector('#under .find svg.book').getBoundingClientRect();
  if (!r.width || r.y < 120 || r.bottom > innerHeight) { bookAt = Date.now() + 4000; return; }
  bookAt = Date.now() + 15e4; borrowBook();
};

/* ---------- ทุกวินาที ---------- */
let beat = 0;
const guestTick = () => {
  if (!me || !ready || $('app').hidden) return;
  if (S.left !== null && S.mode === 'read' && !S.round || done && S.mode === 'read' && !S.end) stoppedAt ||= Date.now(); else stoppedAt = 0;
  roundsTick(); starTick(); bookTick(); mealTick();
  if (!trying) { const nap = S.mode === 'rest' && !!S.end; turtle(hero, nap); turtle(deep, nap); }
  if (beat++ % 5) return;
  growTree(); lampTick(); hoursTick();
  const part = sum(ranking(), x => x.sec) / 3600 / (club?.v.goal ?? 50);
  for (const [, pond] of pondsHere) { pond.fireflies(part); pond.tree(twigs()); }
};
setInterval(guestTick, 1000);

// ให้เจ้าของเว็บกดดูจากหน้าจับเวลาได้ด้วย (feast.js วางปุ่ม)   ที่ไม่ใช่กลางคืนก็เห็นดาวตกได้ เพราะเป็นการลองดู
const SHOWS = [
  ['net', 'จบรอบ ยอกับเรือกล้วยปิ้ง', pond => { raiseNet(pond); setTimeout(() => { if (trying) bananaBoat(pond); }, 1500); }],
  ['turtle', 'พัก เต่ามานอน', pond => turtle(pond, !turtles.has(pond))],
  ['star', 'อ่านดึก ดาวตก', meteor],
  ['monk', 'เช้า หมอกกับพระพายเรือ', pond => { pond.mist(.8); clearTimeout(misting); misting = setTimeout(() => { misting = 0; pond.mist(0); }, 2e4); if (!document.querySelector('.monk')) almsBoat(pond, 2e4); }],
  ['birds', 'เย็น นกกลับรัง', pond => birdsHome(pond, 9000)],
  ['feed', 'ให้อาหารปลา', pond => feedFish(pond, $('feed-focus'))],
];
const endShows = () => { clearTimeout(misting); misting = 0; for (const [, pond] of pondsHere) { pond.mist(0); pond.lift(false); turtle(pond, false); } };
