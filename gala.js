// ของขวัญชุดอ่านนาน 120 ถึง 600 นาที ต่อจากตาราง FEAST ใน feast.js   ทุกฉากจบใน 10 วินาที มีแค่แก้วชาเย็นกับกระทงใบเล็กที่อยู่ต่อข้างบัวของเรา
// พิกัดของทุกภาพ: ผิวน้ำอยู่ที่ y = 0   ท่าเคลื่อนไหวซ้ำ ๆ อยู่ใน gala.css
let galaTurn = 0;
const endGala = () => { galaTurn++; arriving = null; for (const [, p] of pondsHere) p.host.classList.remove('dusky'); for (const e of document.querySelectorAll('.gala')) { e.getAnimations().forEach(a => a.cancel()); e.remove(); } };
const later = (ms, f) => { const turn = galaTurn; setTimeout(() => { if (turn === galaTurn) f(); }, ms); }; // ฉากถูกปิดก่อน ก็ไม่ต้องทำต่อ
const aglow = (pond, html) => html.replaceAll('class="aura"', `class="aura" fill="${pond.clip.replace('c)', 'h)')}"`); // แสงนวลรอบไฟ ใช้สีไล่ระดับที่มีอยู่แล้วในบึง
const act = (pond, layer, html, cls = '') => svgIn(pond.layer(layer), aglow(pond, html), { class: 'gala ' + cls });
const words = (y, size, text) => `<text y="${y}" text-anchor="middle" style="font-size:${size}px">${text}</text>`;
const foam = (x, w) => `<ellipse class="line foam" cx="${x}" cy="0" rx="${w}" ry="${(w * .13).toFixed(1)}"/>`;
const small = pond => pond.view.w < 700;
const depth = (pond, f) => pond.HORIZON + (pond.view.y + pond.view.h - pond.HORIZON) * f; // f: 0 = ริมฝั่ง 1 = ขอบล่างของจอ
// โผล่จากน้ำที่ (x,y) อยู่จนถึงเวลา off แล้วดำกลับลงไป ส่วนที่อยู่ใต้ผิวน้ำถูกตัดออก
const surface = (pond, art, { x, y, z, tall, on = 0, off = LASTS - 1100, cls = '', layer = 'leaps', wide = .8, foot = '' }) => {
  const g = act(pond, layer, `<g clip-path="${pond.clip}"><g class="riser">${art}</g></g>${foot}`, cls), body = g.querySelector('.riser'), low = `translateY(${tall}px)`;
  g.setAttribute('transform', `translate(${x} ${y})scale(${z})`); body.style.transform = low;
  if (layer === 'flowers') pond.place(g, y);
  later(on, () => { pond.wave(x, y, wide * z); body.animate([{ transform: low }, { transform: 'translateY(-9px)', offset: .72 }, { transform: 'none' }], { duration: 950, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' }); });
  later(off, () => { pond.wave(x, y, wide * z); body.animate([{ transform: 'none' }, { transform: 'translateY(-7px)', offset: .25 }, { transform: low }], { duration: 850, easing: 'ease-in', fill: 'forwards' }).onfinish = () => g.remove(); });
  return g;
};
const board = (x, y, w, tall, text, size) => `<g transform="translate(${x} ${y})"><rect x="${-w / 2 + 3}" y="${-tall / 2 + 4}" width="${w}" height="${tall}" rx="9" fill="#3a2413" opacity=".35"/><rect x="${-w / 2}" y="${-tall / 2}" width="${w}" height="${tall}" rx="9" fill="#f7ead0" stroke="#8a5a34" stroke-width="4"/>${words((size * .34).toFixed(1), size, text)}</g>`;

/* ---------- 120 นาที: หิ่งห้อยบินมาเรียงเป็นตัวหนังสือ ---------- */
const flyWords = (pond, text = '2 ชั่วโมง', lasts = LASTS) => {
  const W = pond.host.clientWidth, H = pond.host.clientHeight, k = Math.min(devicePixelRatio, 1.5), water = pond.px(0, pond.HORIZON).y, sky = pond !== deep && W >= 900, c = make('canvas', 'sparkle gala'), g = c.getContext('2d');
  const room = sky ? W * .4 : W * .86, cx = sky ? W * .76 : W / 2, cy = sky ? water * .5 : water + (H - water) * .36; // จอกว้างเรียงบนฟ้าด้านขวา ที่เหลือเรียงเหนือน้ำ
  const ink = document.createElement('canvas'), pen = ink.getContext('2d', { willReadFrequently: true }), font = s => `600 ${s}px ${getComputedStyle(document.body).fontFamily}`;
  pen.font = font(100);
  const size = Math.min(room / pen.measureText(text).width * 100, sky ? water * .5 : (H - water) * .4, 190), step = Math.max(3.6, size / 21);
  ink.width = room + 20; ink.height = size * 2; pen.font = font(size); pen.textAlign = 'center'; pen.textBaseline = 'middle'; pen.fillText(text, ink.width / 2, ink.height / 2);
  const bits = pen.getImageData(0, 0, ink.width, ink.height).data, flies = [];
  for (let y = 0; y < ink.height; y += step) for (let x = 0; x < ink.width; x += step) if (bits[((y | 0) * ink.width + (x | 0)) * 4 + 3] > 120) {
    const a = between(0, 6.283), far = between(.35, .8) * W;
    flies.push({ x: cx + x - ink.width / 2 + between(-.7, .7), y: cy + y - ink.height / 2 + between(-.7, .7), from: [cx + Math.cos(a) * far, cy + Math.sin(a) * far * .7], to: [cx + Math.cos(a + 2) * far, cy - between(.1, .8) * H], bend: between(-90, 90), at: between(0, 900), wink: between(0, 6.283), r: step * between(.5, .74) });
  }
  const dot = document.createElement('canvas'), d = dot.getContext('2d'), shine = d.createRadialGradient(16, 16, 0, 16, 16, 16); // แสงของตัวเดียว วาดไว้ครั้งเดียวแล้วใช้ซ้ำ
  dot.width = dot.height = 32; shine.addColorStop(0, '#fffde0'); shine.addColorStop(.28, '#fbe98a'); shine.addColorStop(.5, '#f3d24a66'); shine.addColorStop(1, '#f3d24a00'); d.fillStyle = shine; d.fillRect(0, 0, 32, 32);
  c.width = W * k; c.height = H * k; pond.host.querySelector('.pond').after(c);
  const t0 = performance.now(), IN = 2300, OUT = lasts - 2100, ease = p => p < .5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2;
  const frame = now => {
    const t = now - t0;
    if (t > lasts || !c.isConnected) return c.remove();
    g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H);
    const dim = Math.max(0, Math.min(1, t / 1500, (lasts - 300 - t) / 1500)); // เงามืดบาง ๆ หลังตัวหนังสือ จะได้อ่านออกตอนกลางวัน
    g.save(); g.translate(cx, cy); g.scale(room * .62, size * 1.15); const shade = g.createRadialGradient(0, 0, 0, 0, 0, 1); shade.addColorStop(0, '#0a2026'); shade.addColorStop(.55, '#0a2026cc'); shade.addColorStop(1, '#0a202600'); g.globalAlpha = dim * (Sky.now().day ? .6 : .5); g.fillStyle = shade; g.fillRect(-1, -1, 2, 2); g.restore();
    for (const f of flies) {
      const p = ease(Math.max(0, Math.min(1, (t - f.at) / IN))), q = ease(Math.max(0, Math.min(1, (t - OUT - f.at * .8) / 1300))), hum = 1 - p * .82, side = Math.sin(p * Math.PI) * f.bend;
      const x = f.from[0] + (f.x - f.from[0]) * p + (f.to[0] - f.x) * q + side + Math.sin(t / 260 + f.wink) * 9 * hum, y = f.from[1] + (f.y - f.from[1]) * p + (f.to[1] - f.y) * q + side * .5 + Math.cos(t / 310 + f.wink) * 7 * hum;
      g.globalAlpha = Math.min(1, t / 500) * (1 - q) * (.72 + .28 * Math.sin(t / 300 + f.wink));
      const r = f.r * 2.5; g.drawImage(dot, x - r, y - r, r * 2, r * 2);
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
};

/* ---------- ของที่อยู่ต่อข้างบัว: แก้วชาเย็นกับกระทงใบเล็ก ---------- */
const TEA = '<path d="M-13-36L-9.500 0Q0 3 9.500 0L13-36Z" fill="#dd7430"/><path d="M-13-36L-12-24Q-6-18-1-25 5-32 12-22L13-36Z" fill="#f4c793"/><g fill="#fff" opacity=".34"><rect x="-8" y="-20" width="8" height="8" rx="1.500" transform="rotate(14-4-16)"/><rect x="1" y="-14" width="7" height="7" rx="1.500" transform="rotate(-18 4-10)"/></g><path d="M3-40L8.500-64 15-67" fill="none" stroke="#c5353a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M-12-39C-12-51 12-51 12-39Z" fill="#fff" opacity=".45"/><rect x="-15" y="-40" width="30" height="4.500" rx="2" fill="#eef7f4"/><path d="M-9-31L-7-6" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".6"/>';
const leafs = (n, w, tall, tone) => Array.from({ length: n }, (_, i) => { const a = (i / (n - 1) - .5) * 2; return `<path transform="translate(${(a * 27).toFixed(1)} ${(-3 - Math.abs(a) * 2.5).toFixed(1)})rotate(${(a * 30).toFixed(0)})" d="M${-w} 5L0 ${-tall} ${w} 5Z" fill="${tone[i % 2]}"/>`; }).join('');
const KRATHONG = `<ellipse class="line ripple" stroke-width="1.400" cx="0" cy="5" rx="42" ry="7.500"/><circle class="aura" cx="0" cy="-34" r="44"/><path d="M-31-5C-29 9 29 9 31-5Z" fill="#256b3b"/>${leafs(9, 7, 17, ['#2f8a4c', '#46a862'])}${[-22, -11, 0, 11, 22].map((x, i) => `<circle cx="${x}" cy="${-8 - (i % 2) * 2}" r="6" fill="${i % 2 ? '#8e5cc0' : '#f29a2e'}"/><circle cx="${x}" cy="${-9 - (i % 2) * 2}" r="2.600" fill="${i % 2 ? '#c9a2ea' : '#ffc861'}"/>`).join('')}<path d="M0-10C-12-12-16-20-15-26-8-25-3-20 0-14 3-20 8-25 15-26 16-20 12-12 0-10ZM0-10C-6-16-6-24 0-31 6-24 6-16 0-10Z" fill="#f59ab4"/><path class="line" stroke="#a9512f" stroke-width="1.500" d="M-10-18L-13-46M10-18L13-46"/><circle cx="-13" cy="-47" r="1.800" fill="#ff7a3d"/><circle cx="13" cy="-47" r="1.800" fill="#ff7a3d"/><rect x="-2.700" y="-46" width="5.400" height="24" rx="1.500" fill="#fbeec4"/><path class="taper" d="M0-60C5-54 5-49 0-47-5-49-5-54 0-60Z" fill="#ffb03a"/>`;
const GIFTS = { tea: { art: `<g transform="translate(0 2)scale(.8)"><path class="leaf3" d="M4 0L38-9A40 13 0 1 0 40 7Z"/></g>${TEA}`, dx: 57, dy: 24, z: .71, home: { dx: 50, z: .62 } }, krathong: { art: `<g class="drift">${KRATHONG}</g>`, dx: -56, dy: 52, z: .72, home: { dx: -80, dy: 42, z: .48 } } }; // หน้าหลักมีชื่อเพื่อนอยู่ข้าง ๆ จึงวางชิดกว่า
let arriving = null; // ของชิ้นที่กำลังถูกส่งมา ยังไม่วาดจนกว่าจะถึงที่
const tryGifts = new Set();
const giftSpot = (pond, k) => { const s = pond.spot(pond === deep ? 'me' : me.uid), g = pond === deep ? GIFTS[k] : { ...GIFTS[k], ...GIFTS[k].home }; return s && { x: s.x + (g.dx - (k === 'krathong' && pond !== deep && small(pond) ? 18 : 0)) * s.z, y: s.y + g.dy * s.z, z: s.z * g.z }; };
const giftTick = () => {
  if (!me || !ready || $('app').hidden) return;
  for (const [id, pond] of pondsHere) for (const k in GIFTS) {
    const own = `gift ${k}`, on = (trying ? tryGifts.has(k) : !!S.gifts?.[k]) && arriving !== k && !black(), s = on && giftSpot(pond, k);
    let g = pond.layer('flowers').querySelector('.gift.' + k);
    if (!s) { g?.remove(); continue; }
    g ??= svgIn(pond.layer('flowers'), aglow(pond, GIFTS[k].art), { class: own });
    const at = `translate(${s.x.toFixed(0)} ${s.y.toFixed(0)})scale(${s.z.toFixed(2)})`;
    if (g.getAttribute('transform') !== at) { g.setAttribute('transform', at); pond.place(g, s.y); }
  }
};
setInterval(giftTick, 1000);
const give = k => () => { S.gifts = { ...S.gifts, [k]: Date.now() }; };

/* ---------- 150 นาที: นกกระยางคาบชาเย็นมาวางบนใบบัว ---------- */
const wing = cls => `<path class="${cls}" d="M-16-6C-16-36 4-72 44-96 46-80 45-66 41-54 39-34 33-18 24-5Z"/><path class="line" stroke="#8fa5a8" stroke-width="1.800" opacity=".7" d="M8-14C16-34 26-52 41-66M-2-12C6-34 18-56 43-80M17-12C24-26 32-38 40-48"/>`;
const FLYER = `<g class="wingbeat far">${wing('feather')}</g><path class="line leg" stroke-width="2.600" d="M32-2L78 5M32 1L74 10"/><path class="white" d="M-36-5C-26-18 8-20 40-3 22 9-16 10-36-5Z"/><path class="line white" stroke-width="9" d="M-32-7C-46 4-60-4-54-16"/><ellipse class="white" cx="-58" cy="-20" rx="10" ry="6.500"/><path class="beak" d="M-65-23L-94-14-63-16Z"/><circle cx="-60" cy="-21.500" r="1.700"/><g class="cargo"><path d="M-84-17L-96 8M-84-17L-72 8" class="line" stroke="#c5353a" stroke-width="1.400"/><g transform="translate(-84 47)">${TEA}</g></g><g class="wingbeat">${wing('white')}</g>`;
const bringTea = pond => {
  if (calm.matches) return toast('อ่านครบ 2 ชั่วโมงครึ่งแล้ว นกกระยางเอาชาเย็นมาฝาก');
  endGala(); arriving = 'tea'; giftTick();
  const s = giftSpot(pond, 'tea'), v = pond.view, k = small(pond) ? 1.05 : 1.45, g = act(pond, 'leaps', FLYER, 'egretfly'), at = (x, y, r, z = k) => ({ transform: `translate(${x.toFixed(0)}px,${y.toFixed(0)}px) rotate(${r}deg) scale(${z})` });
  if (!s) { arriving = null; return g.remove(); }
  const x = s.x + 84 * k, y = s.y - 47 * k; // ก้นแก้วอยู่ที่ (-84, 47) ของตัวนก
  g.animate([{ ...at(v.x + v.w + 130, pond.HORIZON - 150, -8), easing: 'ease-out' }, { ...at(x + 130, y - 95, -12), offset: .34, easing: 'ease-in-out' }, { ...at(x, y - 24, 4), offset: .46, easing: 'ease-in-out' }, { ...at(x, y, 0), offset: .53 }, { ...at(x, y, 0), offset: .57, easing: 'ease-in' }, { ...at(x - 60, y - 70, 14), offset: .67 }, at(v.x - 150, pond.HORIZON - 190, 10)], { duration: LASTS - 200 }).onfinish = () => g.remove();
  later((LASTS - 200) * .55, () => { g.querySelector('.cargo').remove(); arriving = null; giftTick(); pond.wave(s.x, s.y + 4, .5); });
};

/* ---------- 180 นาที: กบประสานเสียง (ไม่มีเสียงจริง จะได้ไม่รบกวนคนอ่าน) ---------- */
const NOTE = '<path d="M0 0a5.500 4.200 0 1 1-1.500-3.200V-22L11-26V-19L1.500-16V0Z"/>', NOTE2 = '<path d="M0 0a5 4 0 1 1-1.500-3V-22L15-26V-4a5 4 0 1 1-2-3V-19L.8-16V0Z"/>';
const SINGER = FROG.replace(/<path class="line" stroke="#1d3a22" stroke-width="1\.400"[^>]*>/, '<g class="throat"><circle class="frog3" cx="0" cy="-2" r="9"/></g><ellipse class="mouth" cx="0" cy="-9.500" rx="5.500" ry="4.600" fill="#7d2130"/><path d="M0 2L-9-3V7ZM0 2L9-3V7Z" fill="#c5353a"/><circle cy="2" r="2.200" fill="#8d1920"/>').replace(/<g class="napping snore">.*$/, '');
const CHIEF = SINGER.replace('<g class="froggy">', '<g class="froggy"><path d="M-10-24H10L8-40H-8Z" fill="#20252b"/><path d="M-15-24H15" class="line" stroke="#20252b" stroke-width="4"/><g class="baton"><path class="line" stroke="#4a8440" stroke-width="5" d="M12-4L23-15"/><path class="line" stroke="#f7ead0" stroke-width="2.200" d="M23-15L38-38"/></g>');
const choir = pond => {
  endGala();
  const s = small(pond), n = s ? 4 : 7, v = pond.view, cx = v.x + v.w / 2, gap = s ? 104 : 132, z = s ? 1.25 : 1.75, y = depth(pond, s ? .66 : .62), tones = ['#f6d27a', '#ffb3c4', '#a8eee8', '#cbb6ff'];
  for (let i = 0; i < n; i++) {
    const a = (i - (n - 1) / 2) / ((n - 1) / 2), sing = `<g transform="translate(0-13)"><g class="singer" style="--late:${(-.42 * (i % 4)).toFixed(2)}s">${SINGER}</g></g>${[0, 1].map(j => `<g class="tune" style="--late:${(i * .37 + j * 1.3).toFixed(2)}s;--sway:${j ? 16 : -16}px" fill="${tones[(i + j) % 4]}" transform="translate(${j ? 14 : -12}-30)">${(i + j) % 2 ? NOTE : NOTE2}</g>`).join('')}`;
    surface(pond, sing, { x: cx + a * gap * (n - 1) / 2, y: y - (1 - a * a) * (s ? 34 : 50), z, tall: 86, on: 150 + i * 150, off: LASTS - 1300 + i * 50, foot: foam(4, 36) });
  }
  surface(pond, `<g transform="translate(0-13)"><g class="singer">${CHIEF}</g></g>`, { x: cx, y: y + (s ? 66 : 74), z: z * 1.08, tall: 90, foot: foam(4, 36), on: 0, off: LASTS - 1000 });
};

/* ---------- 210 นาที: โคมลอยขึ้นฟ้าจากหลังทิวไม้ ---------- */
const LANTERN = '<circle class="aura" cy="-24" r="54"/><path d="M-17 0C-25-20-23-44-13-52Q0-57 13-52C23-44 25-20 17 0Z" fill="#ffb057"/><path d="M-9 0C-13-20-12-44-6-54Q0-56 6-54C12-44 13-20 9 0Z" fill="#ffd388"/><path d="M-17 0Q0 5 17 0L16-5Q0 0-16-5Z" fill="#c76424"/><path class="taper" d="M0-14C5-7 5-2 0 1-5-2-5-7 0-14Z" fill="#fff3c0"/>';
const lanterns = pond => {
  endGala();
  const v = pond.view, s = small(pond), n = s ? 16 : 24, top = v.y - 90;
  for (let i = 0; i < n; i++) {
    const z = [1.25, .5, .85, .62, 1.05, .42][i % 6] * (s ? .82 : 1), x = v.x + v.w * (((i * .381 + .08) % 1) * .92 + .04), at = i / n * 2900, sway = between(14, 34) * (i % 2 ? 1 : -1), rise = pond.HORIZON - 20 - top, g = act(pond, 'heaven', LANTERN);
    const spot = p => `translate(${(x + Math.sin(p * 5) * sway).toFixed(0)}px,${(pond.HORIZON - 4 - rise * p).toFixed(0)}px) rotate(${(Math.sin(p * 9) * 5).toFixed(1)}deg) scale(${z})`;
    g.animate(Array.from({ length: 11 }, (_, j) => ({ transform: spot(j / 10), opacity: j ? 1 : .2 })), { duration: LASTS - 2950 + (1 - z) * 150, delay: at, fill: 'backwards' }).onfinish = () => g.remove();
  }
};

/* ---------- 240 นาที: กระทงลอยมาข้างบัว ---------- */
const floatKrathong = pond => {
  if (calm.matches) return toast('อ่านครบ 4 ชั่วโมงแล้ว มีกระทงลอยมาอยู่ข้างบัวของคุณ');
  endGala(); arriving = 'krathong'; giftTick();
  const s = giftSpot(pond, 'krathong'), v = pond.view, few = small(pond);
  if (!s) { arriving = null; return; }
  const drift = (y, z, from, to, ms, delay, done, zTo = z) => {
    const g = act(pond, 'flowers', `<g class="drift">${KRATHONG}</g>`); pond.place(g, y);
    const spot = p => `translate(${(from + (to - from) * p).toFixed(0)}px,${(y + Math.sin(p * 7) * (1 - p) * 9).toFixed(0)}px) scale(${(z + (zTo - z) * p).toFixed(3)})`;
    const go = g.animate(Array.from({ length: 13 }, (_, j) => ({ transform: spot(j / 12) })), { duration: ms, delay, fill: 'both', easing: done ? 'cubic-bezier(.3,.5,.4,1)' : 'linear' }), wake = setInterval(() => { const p = ((go.currentTime ?? 0) - delay) / ms; if (p > 0 && p < 1) pond.wave(from + (to - from) * p, y + 4, .4 * z); }, 900);
    go.oncancel = () => clearInterval(wake);
    go.onfinish = () => { clearInterval(wake); done?.(); g.remove(); };
  };
  for (const [f, z, late, back] of few ? [[.12, .5, 0], [.3, .66, 900, 1], [.84, .95, 500]] : [[.1, .55, 0], [.22, .7, 1100, 1], [.4, .85, 500], [.86, 1.25, 900, 1]]) drift(depth(pond, f), z, back ? v.x + v.w + 70 : v.x - 70, back ? v.x - 70 : v.x + v.w + 70, LASTS - 1200, late);
  drift(s.y, few ? 1.1 : 1.5, v.x - 80, s.x, LASTS - 1500, 0, () => { arriving = null; giftTick(); }, s.z);
};

/* ---------- 270 นาที: เต่ายักษ์ถือป้ายว่ายผ่าน ---------- */
const TORTOISE = `<path d="M-104-4C-122-6-138 4-146 14-126 18-108 14-96 8Z" fill="#6c935a"/><path d="M84-6C100-34 112-50 128-56L146-30C132-22 122-8 112 10Z" fill="#7ea866"/><path d="M122-62C126-82 150-90 168-80 184-70 184-46 168-38 150-30 124-36 122-62Z" fill="#8fbb74"/><circle cx="164" cy="-50" r="6" fill="#f2a08c" opacity=".7"/><path class="line" stroke="#24452c" stroke-width="3" d="M160-46Q170-42 177-50"/><g class="line" stroke="#2a1d10" stroke-width="3"><circle cx="150" cy="-64" r="11" fill="#fffdf0"/><circle cx="173" cy="-66" r="9" fill="#fffdf0"/><path d="M161-65H164M139-65L128-68"/></g><g class="blinky"><circle cx="153" cy="-63" r="4.200" fill="#1c1408"/><circle cx="175" cy="-65" r="3.600" fill="#1c1408"/></g><path d="M-118 4C-114-58-60-98 0-98 58-98 106-58 110 4Z" fill="#35614a"/><path d="M-118 4C-114-58-60-98 0-98-56-86-92-46-96 4Z" fill="#2a5140"/><path class="line" stroke="#5f9470" stroke-width="5" d="M-34-60L24-62 44-28 18-2H-36L-58-28ZM-34-60L-50-80M24-62L38-84M44-28L88-36M-58-28L-96-30M18-2L24 6M-36-2L-42 6"/><path d="M-128 2C-84 14 80 14 122 2 122 14 100 22 0 22-100 22-124 14-128 2Z" fill="#cdb77e"/><g class="paddle"><path d="M52 4C66 2 82 8 92 26 74 32 54 24 44 12Z" fill="#7ea866"/></g>`;
const giantTurtle = pond => { endGala(); const s = small(pond); return sail(pond, `<path d="M-46-86V-150M34-86V-150" class="line" stroke="#7d5229" stroke-width="7"/>${board(-6, -160, 252, 62, 'พักสายตาหน่อยนะ', 29)}${TORTOISE}`, { f: s ? .56 : .62, z: s ? 1.02 : 1.22, lasts: LASTS, half: 200, cls: 'gala giant', pace: linger }); };
const linger = t => t + Math.sin(2 * Math.PI * t) * .105; // เข้าออกเร็ว ช้าลงตรงกลางให้อ่านป้ายทัน

/* ---------- 300 นาที: พญานาคขึ้นจากน้ำ พ่นลูกไฟ ---------- */
const SCALE = (x, y, z = 1) => `M${x - 9 * z} ${y}q${9 * z} ${11 * z} ${18 * z} 0`;
const FIN = (x, y, a, z = 1) => `<path transform="translate(${x} ${y})rotate(${a})scale(${z})" d="M-11 4C-8-10-2-20 10-28 7-17 10-8 14 4Z" fill="#e9b83a"/>`;
const HUMP = (x, w, tall) => { const a = w * .36, i = w - a; return `<g transform="translate(${x} 0)">${[-.62, -.2, .22, .64].map(f => FIN(f * w * .8, -tall * (1 - f * f * .72) + 7, f * 52, w / 78)).join('')}<path d="M${-w} 24C${-w} ${-tall * 1.33} ${w} ${-tall * 1.33} ${w} 24H${i}C${i - 6} ${-tall * .52} ${6 - i} ${-tall * .52} ${-i} 24Z" fill="#1f7d5c"/><path d="M${-i - 9} 24C${-i - 9} ${-tall * .74} ${i + 9} ${-tall * .74} ${i + 9} 24H${i}C${i - 6} ${-tall * .52} ${6 - i} ${-tall * .52} ${-i} 24Z" fill="#e3c25e"/><path class="line" stroke="#46b388" stroke-width="2.400" d="${[-.7, -.35, 0, .35, .7].map(f => SCALE(f * (w - a * .55), -tall * (1 - f * f * .85) + 14, w / 90)).join('')}"/></g>`; };
const NAGA = `${HUMP(150, 66, 72)}${HUMP(276, 50, 48)}<g transform="translate(362 0)"><path d="M-22 24C-20-22-6-46 22-58 14-30 20-6 14 24Z" fill="#1f7d5c"/><path d="M14-46C10-66 22-82 44-92 38-76 46-70 60-72 50-58 40-46 22-44Z" fill="#e9b83a"/></g><g class="nagasway">${[[66, -122, 38, 1], [80, -88, 58, 1.05], [85, -50, 76, 1.05], [80, -12, 88, 1]].map(f => FIN(...f)).join('')}<path d="M0 40C32-16 34-66 8-102 0-114-8-120-20-124L-8-172C24-168 52-148 66-118 88-68 82-12 64 40Z" fill="#1f7d5c"/><path d="M0 40C32-16 34-66 8-102 0-114-8-120-20-124L-17-138C2-132 16-120 26-104 48-66 46-16 20 40Z" fill="#e3c25e"/><path class="line" stroke="#b98f33" stroke-width="2" d="M10 14L30 20M22-14L42-10M27-42L46-42M24-68L42-74M13-94L28-103M-3-112L6-125"/><path class="line" stroke="#46b388" stroke-width="2.600" d="${[[54, -14], [70, -30], [52, -46], [70, -62], [50, -80], [62, -94], [40, -110], [48, -130], [28, -140], [60, 10]].map(p => SCALE(...p)).join('')}"/>
<path d="M-18-118C-24-104-18-94-6-86-10-98-4-106 2-112ZM-32-112C-40-100-38-88-28-80-29-91-22-100-16-108Z" fill="#e9b83a"/><path class="jaw" d="M-6-126C-26-112-52-106-80-104-76-114-60-122-34-134Z" fill="#18664b"/><path d="M-10-134C-30-130-52-126-74-116-60-134-40-142-20-146Z" fill="#a4243a"/><path d="M8-128C-8-134-26-138-44-139-66-140-86-138-98-146-100-156-86-160-74-166-56-182-20-190 6-178 24-168 24-138 8-128Z" fill="#23906a"/><path d="M-98-146C-108-150-112-162-102-168-98-172-90-168-92-162-84-164-78-162-74-166-86-160-100-156-98-146Z" fill="#e9b83a"/><path d="M-84-140l3 11 6-10ZM-62-139l2 8 5-8Z" fill="#fffdf0"/><path d="M-66-172C-54-186-34-190-20-182-32-182-44-176-52-168Z" fill="#e9b83a"/><circle cx="-40" cy="-164" r="8" fill="#fffdf0"/><circle cx="-42.500" cy="-163" r="4.200" fill="#8d1920"/><circle cx="-43.500" cy="-163" r="1.900" fill="#1a0a08"/><path d="M-22-180C-36-212-18-236-10-266-2-242 8-232 18-242 24-250 30-264 46-274 38-250 42-236 60-234 70-234 78-240 88-248 80-214 54-178 14-162 2-168-10-176-22-180Z" fill="#e9b83a"/><path d="M-10-182C-16-206-6-220-2-238 4-222 12-216 22-224 28-212 42-212 54-216 46-198 30-182 12-172Z" fill="#cf3f3a"/></g>`;
const BALL = '<circle r="21" fill="#ff5a4a" opacity=".2"/><circle r="13" fill="#ff6a50" opacity=".5"/><circle r="7" fill="#ffd9a0"/>';
const nagaRise = pond => {
  endGala();
  const v = pond.view, s = small(pond), own = pond === deep, z = s ? .8 : own ? 1.12 : 1.35, x = v.x + v.w * (s ? .4 : .62), y = depth(pond, s ? .5 : own ? .66 : .46), sky = pond.HORIZON - v.y;
  surface(pond, NAGA, { x, y, z, tall: 300, off: LASTS - 950, cls: 'naga', layer: 'flowers', wide: 1.4, foot: foam(40, 62) + foam(150, 86) + foam(276, 66) + foam(360, 34) });
  const shoot = (x0, y0, dx, up, big, at) => later(at, () => {
    const g = act(pond, 'leaps', BALL);
    g.animate([{ transform: `translate(${x0}px,${y0}px) scale(${big * .3})`, opacity: 0 }, { transform: `translate(${x0 + dx * .3}px,${y0 - up * .35}px) scale(${big})`, opacity: 1, offset: .25 }, { transform: `translate(${x0 + dx * .8}px,${y0 - up * .85}px) scale(${big * .8})`, opacity: 1, offset: .75 }, { transform: `translate(${x0 + dx}px,${y0 - up}px) scale(${big * .2})`, opacity: 0 }], { duration: 2300, easing: 'ease-out' }).onfinish = () => g.remove();
  });
  for (let i = 0; i < 6; i++) shoot(x - 92 * z, y - 128 * z, -(60 + i % 3 * 70) * z, sky * between(.55, .85), (s ? .9 : 1.3), 1500 + i * 850); // จากปาก
  for (let i = 0; i < (s ? 9 : 18); i++) { const bx = v.x + v.w * ((i * .381 + .1) % 1), by = depth(pond, .08 + (i * .27 % 1) * .5), at = 1300 + i * (s ? 640 : 330); later(at, () => pond.wave(bx, by, .4)); shoot(bx, by, between(-14, 14), by - pond.HORIZON + sky * between(.5, .95), s ? .5 : .72, at); } // บั้งไฟผุดจากผิวน้ำ
};

/* ---------- 400 นาที: เรือยาวแข่งกันสองลำ ---------- */
const oarsman = (x, shirt, band, skin) => `<g transform="translate(${x}-7)"><g class="heave"><path d="M-10 4C-12-14-6-27 3-29 12-27 13-10 10 4Z" fill="${shirt}"/><circle cx="7" cy="-37" r="8.500" fill="${skin}"/><path d="M-1.500-38C-2-48 14-49 15.500-39L8-41Z" fill="#241a14"/><path d="M-1.500-39.500Q7-43 15.500-39.500" class="line" stroke="${band}" stroke-width="3.200"/></g><g class="dig"><path class="line" stroke="#8a5a34" stroke-width="3.200" d="M8-24L25 15"/><path d="M20 8L28 5 33 22 27 25Z" fill="#c79457"/><path class="line" stroke="${skin}" stroke-width="5" d="M2-22L11-17M2-14L17-5"/></g></g>`;
const LONGBOAT = (hull, trim, shirt, shout) => `<path d="M-262-34C-250-14-230-6-200-4H190C226-6 250-28 262-70 268-30 246 10 200 14H-196C-236 12-258-8-262-34Z" fill="${hull}"/><path class="line" stroke="${trim}" stroke-width="3.500" d="M-250-20C-236-2-214 2-196 2H192C222 0 244-16 256-44"/>${Array.from({ length: 9 }, (_, i) => oarsman(-168 + i * 40, shirt, trim, ['#c98f63', '#b67c50', '#d6a077'][i % 3])).join('')}<g class="heave"><path d="M-222-6L-224-44C-222-58-206-58-204-44L-206-6Z" fill="${shirt}"/><circle cx="-213" cy="-66" r="9.500" fill="#c98f63"/><path d="M-223-67C-223-79-203-79-203-67L-212-70Z" fill="#241a14"/></g><path class="line" stroke="#8a5a34" stroke-width="4" d="M-196-52L-268 20"/><path d="M-262 8L-276 28-266 32-254 14Z" fill="#c79457"/><g class="ribbons"><path d="M258-56C244-50 238-36 242-20 232-34 226-44 214-46 230-56 244-64 258-64Z" fill="#f2c94c"/><path d="M260-60C250-44 252-30 258-16 244-26 240-44 246-60Z" fill="#ff8fab"/><path d="M262-62C262-46 268-36 276-26 262-30 252-44 254-62Z" fill="#7fd1ae"/></g><circle cx="259" cy="-64" r="8" fill="#f29a2e"/><circle cx="259" cy="-64" r="3.500" fill="#ffd388"/><g class="shout"><path d="M-46-104H46A12 12 0 0 1 58-92V-80A12 12 0 0 1 46-68H8L0-56-8-68H-46A12 12 0 0 1-58-80V-92A12 12 0 0 1-46-104Z" fill="#fffdf4"/>${words(-78, 24, shout)}</g>`;
const boatRace = pond => {
  endGala();
  const s = small(pond), z = s ? .68 : 1;
  sail(pond, LONGBOAT('#a3262c', '#f2c94c', '#d8453f', 'จ้ำ จ้ำ'), { f: s ? .16 : .13, z: z * .82, half: 290, cls: 'gala racer', pace: t => t });
  sail(pond, LONGBOAT('#20528f', '#f7ead0', '#3f7fd0', 'เร็วเข้า'), { f: s ? .4 : .4, z, half: 290, cls: 'gala racer', pace: t => Math.min(1, t * .8 + Math.max(0, t - .4) ** 1.6 * 1.1) }); // ตามหลังก่อน แล้วแซงตอนท้าย
};

/* ---------- 500 นาที: ฝนดาวตก ---------- */
const starRain = pond => {
  endGala();
  const v = pond.view, s = small(pond), n = s ? 60 : 110, tall = pond.HORIZON - v.y, day = Sky.now().day; // กลางวันฟ้าหรี่ลงครู่หนึ่ง จึงเห็นดาวด้วย ตัวหนังสือบนฟ้าเปลี่ยนเป็นสีอ่อนให้อ่านออก
  const shade = (layer, high, most) => { const g = act(pond, layer, `<rect x="${v.x - 20}" y="${v.y - 20}" width="${v.w + 40}" height="${high}" fill="#0b1f36"/>`); g.animate([{ opacity: 0 }, { opacity: most, offset: .1 }, { opacity: most, offset: .88 }, { opacity: 0 }], { duration: LASTS - 50 }).onfinish = () => g.remove(); };
  shade('heaven', tall + 30, day ? .78 : .35);
  if (day) { shade('loose', v.h + 40, .42); pond.host.classList.add('dusky'); later(LASTS - 1300, () => pond.host.classList.remove('dusky')); }
  for (let i = 0; i < n; i++) later(450 + i * (LASTS - 2700) / n + between(0, 120), () => {
    const big = i % 7 === 3, long = big ? 260 : between(90, 170), far = big ? 560 : between(240, 400), x = v.x + v.w * (((i * .381 + .3) % 1.15) + .02), y = v.y + tall * between(-.05, .55), tint = ['#fffdf0', '#cfe6ff', '#ffe9b0'][i % 3];
    const g = act(pond, 'heaven', `<path d="M0-${big ? 2.6 : 1.5}L${-long} 0 0 ${big ? 2.6 : 1.5}Z" fill="${tint}"/><circle r="${big ? 4 : 2.300}" fill="#fff"/>${big ? `<circle r="13" fill="${tint}" opacity=".25"/>` : ''}`), way = `translate(${x}px,${y}px) rotate(152deg)`;
    g.animate([{ transform: `${way} translateX(0) scaleX(.1)`, opacity: 0 }, { transform: `${way} translateX(${far * .3}px) scaleX(1)`, opacity: 1, offset: .28 }, { transform: `${way} translateX(${far * .8}px) scaleX(.9)`, opacity: .9, offset: .7 }, { transform: `${way} translateX(${far}px) scaleX(.4)`, opacity: 0 }], { duration: big ? 1700 : between(850, 1250), easing: 'ease-out' }).onfinish = () => g.remove();
  });
};

/* ---------- 600 นาที: สัตว์ทั้งบึงชูป้าย แล้วน้ำจึงเปลี่ยนเป็นสีดำ ---------- */
let staysCalm = 0; // บึงยังไม่ดำจนกว่าสัตว์จะดำน้ำกลับไป
const goodnight = pond => {
  if (calm.matches) return toast('อ่านครบ 10 ชั่วโมงแล้ว ไปนอนได้แล้ว');
  endGala();
  if (!trying) staysCalm = Date.now() + LASTS;
  const s = small(pond), v = pond.view, z = s ? .66 : 1.15, gap = s ? 116 : Math.min(230, v.w * .19), y = depth(pond, s ? .5 : .52), plain = DUCK.replace(/<g class="quack">.*$/, '');
  const zzz = '<g class="snore" stroke-width="3" transform="translate(34 -60)scale(1.600)"><path d="M0 0h8l-8 9h8"/><path d="M12-14h6l-6 7h6"/></g>';
  const crowd = [[`<g transform="translate(0-26)scale(2.300)">${FROG.replace(/<g class="napping snore">.*$/, '')}</g>`, 'ไป', -58, 0], [`<g transform="scale(.74)translate(-20 0)">${TORTOISE}</g>`, 'นอน', -72, -14], [`<g transform="scale(2.100)">${plain}</g>`, 'ได้', -52, 6], [`<g transform="translate(-6-9)">${BUFFALO.replace(/<ellipse class="shade"[^>]*>/, '')}</g>`, 'แล้ว', -34, 26]];
  crowd.forEach(([art, word, top, dx], i) => {
    const sign = `<g class="wag" style="--late:${-i * .3}s"><path class="line" stroke="#7d5229" stroke-width="8" d="M${dx} ${top + 16}V-128"/>${board(dx, -146, 138, 78, word, 50)}</g>`;
    surface(pond, `${sign}${art}`, { x: v.x + v.w / 2 + (i - 1.5) * gap, y: y + (i % 2 ? 0 : s ? 26 : 34), z, tall: 240, on: 100 + i * 330, off: LASTS - 1150, foot: foam([4, -4, -6, 4][i], [66, 92, 58, 84][i]) });
  });
  const behind = s ? [[-.36, .16, EGRET, .8], [.34, .2, `<g transform="scale(.9)">${FROG}</g>`, 1]] : [[-.41, .2, EGRET, 1.5], [-.3, .84, `<g transform="scale(1.500)">${FROG}</g>`, 1], [.42, .24, `<g transform="scale(1.400)">${plain}</g>${zzz}`, 1], [.33, .86, `<g transform="scale(1.500)">${FROG}</g>`, 1]];
  behind.forEach(([fx, fy, art, k], i) => surface(pond, `<g class="${i ? 'nap' : ''}"${i ? ' transform="translate(0-16)"' : ''}>${art}</g>`, { x: v.x + v.w * (.5 + fx), y: depth(pond, fy), z: k * (s ? .8 : 1), tall: 130, on: 900 + i * 260, off: LASTS - 1050 }));
};

/* ---------- ต่อเข้าตารางของขวัญ ---------- */
FEAST.push(
  { at: 120, name: 'หิ่งห้อยเรียงคำ', cheer: 'อ่านครบ 2 ชั่วโมงแล้ว', play: pond => { endGala(); flyWords(pond); } },
  { at: 150, name: 'ชาเย็นจากนกกระยาง', cheer: 'อ่านครบ 2 ชั่วโมงครึ่งแล้ว', play: bringTea, still: true, keep: give('tea'), preview: () => tryGifts.add('tea') },
  { at: 180, name: 'กบประสานเสียง', cheer: 'อ่านครบ 3 ชั่วโมงแล้ว', play: choir },
  { at: 210, name: 'โคมลอย', cheer: 'อ่านครบ 3 ชั่วโมงครึ่งแล้ว', play: lanterns },
  { at: 240, name: 'กระทง', cheer: 'อ่านครบ 4 ชั่วโมงแล้ว', play: floatKrathong, still: true, keep: give('krathong'), preview: () => tryGifts.add('krathong') },
  { at: 270, name: 'เต่ายักษ์', cheer: 'อ่านครบ 4 ชั่วโมงครึ่งแล้ว พักสายตาหน่อยนะ', play: giantTurtle },
  { at: 300, name: 'พญานาค', cheer: 'อ่านครบ 5 ชั่วโมงแล้ว', play: nagaRise },
  { at: 400, name: 'แข่งเรือยาว', cheer: 'อ่านครบ 400 นาทีแล้ว', play: boatRace },
  { at: 500, name: 'ฝนดาวตก', cheer: 'อ่านครบ 500 นาทีแล้ว', play: starRain },
  { at: TOO_MUCH, name: 'ป้ายไปนอนได้แล้ว', cheer: 'อ่านครบ 10 ชั่วโมงแล้ว', play: goodnight, still: true, last: true },
);
