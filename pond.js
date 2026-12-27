// บึงบัว: หน้าบึงรวม โหมดโฟกัส และหน้าเข้าใช้   ดอกไม้อยู่ใน plants.js ฟ้ากับพระจันทร์อยู่ใน sky.js
const wantsCalm = matchMedia('(prefers-reduced-motion:reduce)'), STILL = KEPT + 'still';
const setStill = on => { document.documentElement.classList.toggle('still', on); try { on ? localStorage.setItem(STILL, '1') : localStorage.removeItem(STILL); } catch { /* จำไม่ได้ก็ไม่เป็นไร */ } };
try { document.documentElement.classList.toggle('still', localStorage.getItem(STILL) === '1'); } catch { /* เบราว์เซอร์ไม่ให้เก็บ */ }
// ไม่ขยับ: เครื่องตั้งให้ลดการเคลื่อนไหว หรือปิดเองในหน้าบัวของฉัน
const calm = { get matches() { return wantsCalm.matches || document.documentElement.classList.contains('still'); } };

const seeded = s => () => (s = s * 16807 % 2147483647) / 2147483647;
const shapeOf = (name, props) => { const e = document.createElementNS('http://www.w3.org/2000/svg', name); for (const k in props) e.setAttribute(k, props[k]); return e; };

// ของที่มีเฉพาะกลางวัน (day.css เปิดให้เห็น): ดวงอาทิตย์อยู่ที่เดียวกับพระจันทร์ เมฆลอยช้า ๆ และนกสองฝูง
const SUN = '<g class="sun"><circle class="corona" r="118"/><circle class="corona" r="74"/><circle r="38"/></g>';
const CLOUDS = [[120, 60, 1.1, 80], [520, -40, .8, 110], [840, 96, .7, 95], [1130, 20, 1, 125], [330, 170, .55, 140]].map(([x, y, z, sec]) => `<g transform="translate(${x} ${y})scale(${z})"><path class="cloud" style="--sec:${sec}s" d="M-86 18C-104 18-104-6-84-8-84-30-54-38-42-24-32-52 14-54 22-24 38-38 66-28 64-6 86-8 90 18 70 18Z"/></g>`).join('')
  + [[250, 120, 0], [980, 150, -9]].map(([x, y, late]) => `<g transform="translate(${x} ${y})"><path class="flock" style="animation-delay:${late}s" d="M0 0q6-7 11 0 5-7 11 0M30 12q5-6 9 0 4-6 9 0M-24 16q4-5 8 0 4-5 8 0"/></g>`).join('');
// คลื่นของทะเลสีดำ (feast.css เปิดให้เห็นเมื่ออ่านเกิน 600 นาที)
const WAVES = [[352, 60, 5, 9], [382, 84, 8, 7], [424, 120, 12, 8], [482, 160, 17, 6], [556, 220, 24, 7], [650, 280, 32, 6], [770, 340, 40, 7]].map(([y, w, tall, sec], i) => `<g transform="translate(0 ${y})"><path class="surge" style="--w:${-w}px;--sec:${sec}s;animation-delay:-${i * 1.3}s" d="M-1200 0${`q${w / 4} ${-tall} ${w / 2} 0t${w / 2} 0`.repeat(Math.ceil(3600 / w))}V${tall * 5}H-1200Z"/></g>`).join('');
let ponds = 0;
// moving: ดวงจันทร์ลอยตามเวลา   sky: สัดส่วนท้องฟ้า   solo: บัวดอกเดียวกลางบึง
const Pond = (host, { moving, sky, solo, side } = {}) => {
  const id = 'pond' + ++ponds, rnd = seeded(4242), HORIZON = 332;
  const stars = Array.from({ length: 74 }, (_, i) => `<circle cx="${rnd() * 1500 - 150 | 0}" cy="${rnd() * 620 - 350 | 0}" r="${(.7 + rnd() * 1.3).toFixed(1)}" ${i % 4 ? '' : `class="star" style="animation-delay:-${i / 5}s"`}/>`).join('');
  const glints = Array.from({ length: 11 }, (_, i) => `<ellipse class="glint" style="animation-delay:-${i * 1.3}s" cx="${[0, 6, -8, 4][i % 4]}" cy="${344 + i * i * 1.7 + i * 5}" rx="${26 + i * 5}" ry="${1.4 + i * .22}"/>`).join('');
  const palm = (x, y, s) => `<g transform="translate(${x} ${y})scale(${s})"><g class="palm" style="animation-delay:-${Math.abs(x) % 7 / 3}s"><path d="M-3 0C-2-40 4-70 10-96l5 1C10-68 5-38 5 0Z"/>${[-160, -128, -95, -58, -24, 8].map(a => `<path transform="translate(12-96)rotate(${a})" d="M0 0C18-15 40-14 58 6 38-2 18 0 0 4Z"/>`).join('')}</g></g>`;
  host.insertAdjacentHTML('afterbegin', `<svg class="pond" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id="${id}s" x2="0" y2="1"><stop stop-color="#081317"/><stop offset="1" stop-color="#2a5a60"/></linearGradient>
    <linearGradient id="${id}w" x2="0" y2="1"><stop stop-color="#24525a"/><stop offset="1" stop-color="#0c1b20"/></linearGradient>
    <radialGradient id="${id}g"><stop stop-color="#f6e6b4" stop-opacity=".34"/><stop offset="1" stop-color="#f6e6b4" stop-opacity="0"/></radialGradient><clipPath id="${id}c"><rect x="-700" y="-1500" width="1400" height="1500"/></clipPath><clipPath id="${id}n"><rect x="-300" y="-400" width="700" height="404"/></clipPath><radialGradient id="${id}m"><stop stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><radialGradient id="${id}h"><stop stop-color="#ffd98a" stop-opacity=".85"/><stop offset=".25" stop-color="#ffc861" stop-opacity=".4"/><stop offset="1" stop-color="#ffb84a" stop-opacity="0"/></radialGradient></defs>
    <rect x="-900" y="-1400" width="3000" height="1440" fill="#081317"/><rect x="-900" width="3000" height="336" fill="url(#${id}s)"/><g fill="#f1ebdc">${stars}</g>
    <g class="moon"${moving ? ' opacity=".26"' : ''}><circle r="40" fill="#0f262c"/>${Sky.luna(40)}${SUN}</g>
    <g class="heaven"></g><g class="clouds">${CLOUDS}</g>${RAINBOW}
    <path d="M-900 290L0 300C120 262 210 280 330 296 470 250 560 268 680 292 800 262 930 246 1040 280 1110 268 1160 274 1200 284L2100 292V336H-900Z" fill="#1d474e"/>
    <g fill="#0f2c32"><path d="M-900 306L0 312C90 296 180 306 260 318 420 326 560 318 700 322 860 316 1000 304 1200 310L2100 306V336H-900Z"/>${palm(300, 326, .9)}${palm(338, 328, .65)}${palm(1010, 322, 1)}${palm(960, 326, .7)}${palm(-60, 318, .9)}${palm(1290, 318, .85)}</g>
    <rect class="water" x="-900" y="330" width="3000" height="270" fill="url(#${id}w)"/>
    <g class="treebox"></g><g class="home">${HOME}</g><g class="lamphubox">${LAMPHU}</g>
    <g class="moon low" fill="#f6e6b4" opacity=".5">${glints}</g>
    <g class="waves">${WAVES}</g><g class="tails"></g><g class="buffalobox">${BUFFALO}</g><g class="egretbox">${EGRET}</g><g class="loose"></g><g class="rings" fill="none" stroke="#cfe3dd"></g><g class="nearby"></g><g class="mist"></g><g class="flowers"></g><g class="leaps"></g>
    <g class="flies" fill="#f6e6b4"></g>
    <g fill="#071115"><path class="reed" d="M0 0V-170C16-120 20-80 22 0ZM30 0C34-80 52-130 74-160 62-100 56-50 52 0ZM60 0C72-50 96-80 124-94 100-60 88-30 82 0Z"/><path class="reed" d="M0 0V-190C-20-130-24-70-26 0ZM-36 0C-40-70-60-120-88-148-70-90-64-40-60 0Z"/></g></svg>${RAIN}`);
  const svg = host.querySelector('.pond'), find = q => svg.querySelector(q), flowers = find('.flowers'), rings = find('.rings'), water = find('.water'), loose = find('.loose'), reeds = svg.querySelectorAll('.reed'), [moon, low] = svg.querySelectorAll('.moon');
  let box = null, list = [], sig = '', at = new Map(), shine = .5, spots = null, busyness = 0, misty = 0, twigs = -1;
  const fitted = [];
  find('.halo').setAttribute('fill', `url(#${id}h)`);
  find('.yo').setAttribute('clip-path', `url(#${id}n)`);

  const pad = (x, y, s) => `<path transform="translate(${x + 26 * s} ${y + 5})scale(${s} ${s * .34})" d="M0 0L52-22A56 56 0 1 0 55 12Z" fill="#1f5a50"/><path transform="translate(${x - 34 * s} ${y + 9 * s})scale(${s * .8} ${s * .26})" d="M0 0L-50-24A55 55 0 1 1-54 10Z" fill="#2b7061"/>`;
  const seats = n => { // ที่ประจำบนผิวน้ำ แถวหลังเล็กกว่า ที่แรกคือกลางแถวหน้า
    const small = box.w < 700, top = HORIZON + (small ? 62 : 58), bottom = box.y + box.h - (small ? 58 : 84), side = small ? 66 : 110, left = box.x + side, wide = box.w - 2 * side, deep = Math.max(1, bottom - top);
    if (solo) return [{ x: 600, y: top + deep * .62, z: small ? 1.5 : 1.9 }, ...Array.from({ length: 8 }, (_, i) => ({ x: 600 + (i % 2 ? 1 : -1) * wide * (.2 + .09 * (i >> 1)), y: top + deep * [.16, .3, .7, .5, .95, .12, .86, .4][i], z: .5 + .06 * (i % 4) }))].slice(0, n);
    const rows = Math.max(1, Math.min(n, Math.round(deep / (small ? 78 : 130)) + 1)), out = [], r2 = seeded(99);
    for (let r = 0; r < rows; r++) {
      const k = Math.floor(n / rows) + (r < n % rows ? 1 : 0), f = rows === 1 ? .7 : r / (rows - 1);
      for (let c = 0; c < k; c++) out.push({ x: left + wide * ((c + .5) / k + (k > 1 ? (r % 2 ? .2 : -.2) / k : 0)) + (r2() - .5) * (small ? 10 : 30), y: top + deep * f + (r2() - .5) * (small ? 6 : 16), z: (small ? .62 : .66) + (small ? .3 : .42) * f, f });
    }
    const front = out.filter(s => s.f === out.at(-1).f).sort((a, b) => Math.abs(a.x - 600) - Math.abs(b.x - 600))[0];
    front.z *= small ? 1.06 : 1.18;
    return out.sort((a, b) => (a === front ? -1 : Math.hypot(a.x - front.x, (a.y - front.y) * 2)) - (b === front ? -1 : Math.hypot(b.x - front.x, (b.y - front.y) * 2)));
  };
  const build = () => {
    const spots = seats(list.length);
    at = new Map(list.map((m, i) => [m.id, spots[i]]));
    const guests = [...flowers.children].filter(g => !g.matches('.seat'));
    flowers.innerHTML = [...list].sort((a, b) => at.get(a.id).y - at.get(b.id).y).map((m, i) => {
      const { x, y, z } = at.get(m.id);
      return `<g class="seat" data-id="${list.indexOf(m)}"><ellipse class="glow" cx="${x}" cy="${y}" rx="${130 * z}" ry="${46 * z}" fill="url(#${id}g)"/>${pad(x, y, z)}<g transform="translate(${x} ${y})scale(${z})"><g class="lotus" style="animation-delay:-${(i * 1.7) % 6}s">${lotusArt(m.bloom, m.hue, m.form, { fine: solo && m === list[0] })}</g></g><g class="frogbox" transform="translate(${x - (solo ? 92 : 60) * z} ${y + 8 * z})scale(${z * (solo ? .6 : .62)})"></g><g class="duckbox" transform="translate(${x + (m.plant ? 88 : 66) * z} ${y + 14 * z})scale(${z * .8})"></g>${m.plant ? `<g transform="translate(${x + (solo ? 74 : 54) * z} ${y + 4 * z})scale(${z * (solo ? .6 : .46)})"><g class="beside"></g></g>` : ''}<text class="tag" transform="translate(${x} ${y + 30 * z + 8})"><tspan class="who"></tspan><tspan class="left"${box.w < 700 ? ' dx="5"' : ' x="0" dy="19"'}></tspan></text></g>`;
    }).join('');
    for (const g of flowers.children) g.querySelector('.who').textContent = list[g.dataset.id].name ?? '';
    for (const g of guests) place(g, +g.dataset.y);
  };
  const place = (g, y) => { // แทรกของอื่นระหว่างดอกบัว ใกล้ไกลตามความสูงบนผิวน้ำ
    g.dataset.y = y;
    flowers.insertBefore(g, [...flowers.children].find(s => s !== g && (s.matches('.seat') ? at.get(list[s.dataset.id]?.id)?.y : +s.dataset.y) > y) ?? null);
    return g;
  };
  const paint = () => {
    for (const g of flowers.querySelectorAll('.seat')) {
      const m = list[g.dataset.id], bloom = g.querySelector('.bloom'), left = g.querySelector('.left'), b = String(Math.round(m.bloom * 200) / 200);
      if (bloom.style.getPropertyValue('--b') !== b) bloom.style.setProperty('--b', b);
      if (g.dataset.asleep !== String(!!m.asleep)) { g.dataset.asleep = !!m.asleep; g.classList.toggle('lit', !m.asleep); }
      const frog = g.querySelector('.frogbox'), mood = m.frog || '';
      if ((frog.dataset.mood ?? '') !== mood) { if (!mood) frog.replaceChildren(); else if (!frog.dataset.mood) frog.innerHTML = FROG; frog.dataset.mood = mood; frog.setAttribute('class', 'frogbox ' + mood); }
      const duck = g.querySelector('.duckbox');
      if (!!m.duck !== !!duck.firstChild) duck.innerHTML = m.duck ? DUCK : '';
      const plant = g.querySelector('.beside');
      if (plant && plant.dataset.key !== String(m.plant.key)) { plant.dataset.key = m.plant.key; plant.innerHTML = m.plant.art(); }
      if (left.textContent !== (m.note ?? '')) left.textContent = m.note ?? '';
    }
  };
  const moonAt = () => {
    const small = box.w < 700, x = moving ? box.x + box.w * (.3 + .4 * shine) : box.x + box.w * (small ? .8 : .73), y = moving ? HORIZON - 97 - 150 * Math.sin(Math.PI * shine) : small ? HORIZON - 66 : 176;
    moon.style.transform = `translate(${x}px,${y}px) scale(${moving ? 2.4 : small ? .62 : 1.1})`; low.style.transform = `translate(${x}px,0)`;
    svg.style.setProperty('--bow', `translate(${(x > 600 ? box.x + box.w * .34 : box.x + box.w * .66).toFixed(0)}px,${HORIZON}px) scale(${Math.min(1.5, box.w / 1000).toFixed(2)})`); // รุ้งอยู่ตรงข้ามดวงอาทิตย์
  };
  const glow = () => { // หิ่งห้อย: 0 = เริ่มสัปดาห์ 1 = ถึงเป้าของกลุ่ม
    const small = box.w < 700, n = Math.round((small ? 4 : 5) + (small ? 9 : 17) * busyness), r = seeded(1203);
    find('.flies').innerHTML = Array.from({ length: n }, (_, i) => `<circle class="fly" style="animation-delay:-${(i * 2.1).toFixed(1)}s" cx="${(box.x + box.w * (.12 + .8 * r())).toFixed(0)}" cy="${(HORIZON - 24 + (small ? 230 : 150) * r()).toFixed(0)}" r="2.6"/>`).join('');
    find('.glowers').innerHTML = glowers(Math.round(8 + 34 * busyness));
  };
  const fog = () => {
    const e = find('.mist');
    e.innerHTML = misty ? [[.1, 340, 330, 26], [.42, 352, 420, 30], [.78, 338, 360, 24], [.25, 392, 420, 34], [.68, 420, 460, 38], [.95, 372, 340, 30]].map(([x, y, rx, ry], i) => `<ellipse style="animation-delay:-${i * 7}s" cx="${(box.x + box.w * x).toFixed(0)}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${id}m)"/>`).join('') : '';
    e.style.opacity = misty;
  };
  const fit = () => {
    const W = host.clientWidth, H = host.clientHeight;
    if (!W || !H) return;
    const small = W < 700, s = small ? .8 : Math.max(W / 1300, H / 820, .84), part = sky ?? (small ? .445 : .45);
    box = { x: 600 - W / s / 2, w: W / s, y: HORIZON - part * H / s, h: H / s };
    svg.setAttribute('viewBox', `${box.x} ${box.y} ${box.w} ${box.h}`);
    const end = box.y + box.h, k = small ? .62 : 1, r = seeded(7);
    water.setAttribute('height', end - 330 + 2);
    reeds[0].setAttribute('transform', `translate(${box.x} ${end})scale(${k})`); reeds[1].setAttribute('transform', `translate(${box.x + box.w} ${end})scale(${k})`);
    loose.innerHTML = Array.from({ length: small ? 6 : 12 }, () => { const f = r(); return pad(box.x + box.w * r(), 356 + (end - 370) * f, .4 + .5 * f); }).join('');
    spots = bankFit(find, box, { side });
    if (list.length) { build(); paint(); }
    moonAt(); glow(); fog(); for (const f of fitted) f();
  };
  new ResizeObserver(fit).observe(host);
  fit();

  const ring = (x, y, big = 1) => {
    if (calm.matches || y < 336 || rings.childElementCount > 24) return;
    for (const delay of [0, 220]) {
      const e = shapeOf('ellipse', { cx: x, cy: y, rx: 90 * big, ry: 26 * big, 'stroke-width': 1.6 });
      e.style.transformOrigin = `${x}px ${y}px`;
      rings.append(e);
      e.animate([{ transform: 'scale(.05)', opacity: .8 }, { transform: 'none', opacity: 0 }], { duration: 1900, delay, easing: 'ease-out', fill: 'both' }).onfinish = () => e.remove();
    }
  };
  let last = 0;
  const touch = e => {
    if (e.type === 'pointermove' && e.timeStamp - last < 170) return;
    last = e.timeStamp;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    ring(p.x, p.y);
  };
  host.addEventListener('pointermove', touch);
  host.addEventListener('pointerdown', touch);
  return {
    // next: [{id, hue, form, bloom 0-1, asleep, name, note, plant: {key, art} ของที่ปลูกไว้ข้างบัว}] คนแรกคือดอกกลางแถวหน้า   p: ตำแหน่งดวงจันทร์ 0-1
    set(next, p = .5) {
      const s = next.map(m => [m.id, m.hue, m.form, m.name, !!m.plant].join('~')).join('|');
      list = next;
      if (!box) return;
      if (s !== sig || flowers.querySelectorAll('.seat').length !== next.length) { sig = s; build(); }
      paint();
      if (moving && p !== shine) { shine = p; moonAt(); }
    },
    fireflies(part) { const p = Math.round(Math.min(1, part) * 20) / 20; if (p !== busyness) { busyness = p; if (box) glow(); } },
    tree(n) { if (n === twigs) return; const grew = twigs >= 0 && n > twigs && !calm.matches; twigs = n; find('.treebox').innerHTML = groupTree(n); if (grew) find('.newest')?.classList.add('fresh'); },
    lantern(near) { const e = find('.examlamp'); e.classList.toggle('on', near !== null); if (near !== null) e.style.setProperty('--near', near.toFixed(3)); }, // null = ยังไม่ใกล้สอบ
    mist(part) { if (part === misty) return; misty = part; if (box) fog(); }, // หมอกเช้า 0-1
    lift(on) { find('.yo').classList.toggle('up', on); }, // ยกหรือหย่อนยอ
    onFit(f) { fitted.push(f); if (box) f(); }, get spots() { return spots; },
    ring(id, big) { const s = at.get(id); if (s) ring(s.x, s.y, big); },
    // ของที่ผ่านมาในบึง: พิกัดเดียวกับภาพ ผิวน้ำเริ่มที่ 332   px = แปลงเป็นตำแหน่งบนจอนับจากมุมของบึง
    host, HORIZON, clip: `url(#${id}c)`, layer: name => find('.' + name), place, spot: id => at.get(id), get view() { return box; }, wave: ring,
    px: (x, y) => ({ x: (x - box.x) / box.w * host.clientWidth, y: (y - box.y) / box.h * host.clientHeight }),
    ringAt(x, y, big) { const p = new DOMPoint(x, y).matrixTransform(svg.getScreenCTM().inverse()); ring(p.x, p.y, big); }, // ตำแหน่งบนจอ
  };
};
