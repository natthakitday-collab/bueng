// บึงบัว: หน้าบึงรวม โหมดโฟกัส หน้าเข้าใช้ และรูปบัวประจำตัวทั้งเว็บ
const wantsCalm = matchMedia('(prefers-reduced-motion:reduce)'), STILL = 'bueng-still';
const setStill = on => { document.documentElement.classList.toggle('still', on); try { on ? localStorage.setItem(STILL, '1') : localStorage.removeItem(STILL); } catch { /* จำไม่ได้ก็ไม่เป็นไร */ } };
try { document.documentElement.classList.toggle('still', localStorage.getItem(STILL) === '1'); } catch { /* เบราว์เซอร์ไม่ให้เก็บ */ }
// ไม่ขยับ: เครื่องตั้งให้ลดการเคลื่อนไหว หรือปิดเองในหน้าบัวของฉัน
const calm = { get matches() { return wantsCalm.matches || document.documentElement.classList.contains('still'); } };

// ลำดับสีและทรงห้ามสลับ เพราะเก็บเป็นเลขลำดับของแต่ละคน เพิ่มต่อท้ายได้
const HUES = [
  ['ชมพู', '#b9486a', '#e56c8b', '#ff93a8', '#ffc3cc'], ['แดง', '#8d1920', '#c5353a', '#de6f6a', '#eeb3ae'], ['ส้ม', '#9c4700', '#d96604', '#fb985d', '#ffd4bc'], ['เหลือง', '#906f02', '#cb9e07', '#f0c551', '#f1dca9'],
  ['เขียวอ่อน', '#4d7002', '#6e9e05', '#9ac55e', '#d1e8b6'], ['เขียว', '#037649', '#00a768', '#58cf92', '#b8edcd'], ['เขียวน้ำทะเล', '#02736e', '#04a19b', '#0acec7', '#a8eee8'], ['ฟ้า', '#006d91', '#0999c9', '#35c4fc', '#b6e6ff'],
  ['น้ำเงิน', '#365db8', '#5285f8', '#8eb3ff', '#cedeff'], ['ม่วง', '#724aab', '#9e6de7', '#c29fff', '#e3d6fe'], ['บานเย็น', '#943b84', '#cb5ab7', '#eb90d7', '#fccdf1'], ['ขาว', '#8c9a9b', '#c3cdca', '#e6e9e2', '#fffdf4'],
];
// แต่ละชั้น: [มุมของกลีบ, โทนสี, ขนาด]  0 = เกสร
const FORMS = [
  ['กลีบแหลม', 'M0 0C-13-14-12-36 0-52C12-36 13-14 0 0Z', [[-78, 78, -56, 56], 1, 1], [[-36, 36, -17, 17, 0], 2, 1.02], 0, [[-64, 64, -42, 42], 3, .82], [[-22, 22, 0], 4, .7]],
  ['กลีบมน', 'M0 0C-21-9-23-41 0-48C23-41 21-9 0 0Z', [[-76, 76, -48, 48], 1, 1], [[-25, 25, 0], 2, 1.06], 0, [[-60, 60, -34, 34], 3, .8], [[-13, 13], 4, .7]],
  ['กลีบเรียว', 'M0 0C-8-14-7-40 0-59C7-40 8-14 0 0Z', [[-84, 84, -68, 68, -52, 52], 1, 1], [[-38, 38, -24, 24, -9, 9], 2, 1], 0, [[-74, 74, -56, 56, -38, 38], 3, .8], [[-22, 22, -7, 7], 4, .74]],
  ['กลีบซ้อน', 'M0 0C-12-11-12-30 0-42C12-30 12-11 0 0Z', [[-84, 84, -62, 62], 1, 1.2], [[-42, 42, -21, 21, 0], 1, 1.26], [[-72, 72, -50, 50], 2, 1.02], [[-30, 30, -10, 10], 2, 1.06], 0, [[-60, 60, -38, 38], 3, .8], [[-17, 17, 0], 4, .68]],
  ['กลีบหัวใจ', 'M0 0C-20-10-23-42-9-49C-4-51-1-48 0-43C1-48 4-51 9-49C23-42 20-10 0 0Z', [[-76, 76, -48, 48], 1, 1], [[-24, 24, 0], 2, 1.06], 0, [[-60, 60, -34, 34], 3, .8], [[-13, 13], 4, .7]],
];
const blend = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
const tones = (hue, asleep) => { const t = HUES[hue] ?? HUES[0]; return asleep ? t.map((c, i) => i ? blend(c, '#1d474e', .52) : c) : t; }; // หลับ = สีจมลงไปในน้ำ
const petals = (form, draw) => (FORMS[form] ?? FORMS[0]).slice(2).map(l => l ? l[0].map(a => draw(a, l[1], l[2])).join('') : '<ellipse class="core" cy="-13" rx="11" ry="7" fill="#f6d77f"/>').join('');
// b: 0 = ตูม 1 = บานเต็มที่
const lotusArt = (b, hue = 0, form = 0, asleep = false) => {
  const t = tones(hue, asleep), d = (FORMS[form] ?? FORMS[0])[1];
  return `<g class="bloom" style="--b:${b}">${petals(form, (a, n, z) => `<path class="petal" data-t="${n}" style="--a:${a}deg;--z:${z};fill:${t[n]}" d="${d}"/>`)}</g>`;
};
const faceArt = (hue, form) => { // รูปประจำตัวขนาดเล็ก ไม่มีการเคลื่อนไหว
  const t = tones(hue), d = (FORMS[form] ?? FORMS[0])[1];
  return `<svg viewBox="-62 -76 124 108" aria-hidden="true"><path d="M0 12A54 13 0 1 0 1 12Z" transform="translate(0-8)" fill="#2b7061"/>${petals(form, (a, n, z) => `<path transform="rotate(${a})scale(${z})" d="${d}" fill="${t[n]}"/>`)}</svg>`;
};

const moonPhase = d => ((d - Date.UTC(2000, 0, 6, 18, 14)) / 864e5 / 29.530588853 % 1 + 1) % 1; // 0 เดือนมืด .5 เต็มดวง
const moonPath = (f, r) => {
  const flip = f > .5, g = flip ? 1 - f : f, rx = Math.abs(Math.cos(2 * Math.PI * g)) * r;
  return `<path transform="scale(${flip ? -1 : 1} 1)" d="M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${rx} ${r} 0 0 ${g > .25 ? 1 : 0} 0 ${-r}Z" fill="#f6e6b4"/>`;
};
const seeded = s => () => (s = s * 16807 % 2147483647) / 2147483647;
const shapeOf = (name, props) => { const e = document.createElementNS('http://www.w3.org/2000/svg', name); for (const k in props) e.setAttribute(k, props[k]); return e; };

let ponds = 0;
// moving: ดวงจันทร์ลอยตามเวลา   sky: สัดส่วนท้องฟ้า   solo: บัวดอกเดียวกลางบึง
const Pond = (host, { moving, sky, solo } = {}) => {
  const id = 'pond' + ++ponds, rnd = seeded(4242), HORIZON = 332;
  const stars = Array.from({ length: 74 }, (_, i) => `<circle cx="${rnd() * 1500 - 150 | 0}" cy="${rnd() * 620 - 350 | 0}" r="${(.7 + rnd() * 1.3).toFixed(1)}" ${i % 4 ? '' : `class="star" style="animation-delay:-${i / 5}s"`}/>`).join('');
  const glints = Array.from({ length: 11 }, (_, i) => `<ellipse class="glint" style="animation-delay:-${i * 1.3}s" cx="${[0, 6, -8, 4][i % 4]}" cy="${344 + i * i * 1.7 + i * 5}" rx="${26 + i * 5}" ry="${1.4 + i * .22}"/>`).join('');
  const palm = (x, y, s) => `<g transform="translate(${x} ${y})scale(${s})"><path d="M-3 0C-2-40 4-70 10-96l5 1C10-68 5-38 5 0Z"/>${[-160, -128, -95, -58, -24, 8].map(a => `<path transform="translate(12-96)rotate(${a})" d="M0 0C18-15 40-14 58 6 38-2 18 0 0 4Z"/>`).join('')}</g>`;
  host.insertAdjacentHTML('afterbegin', `<svg class="pond" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id="${id}s" x2="0" y2="1"><stop stop-color="#081317"/><stop offset="1" stop-color="#2a5a60"/></linearGradient>
    <linearGradient id="${id}w" x2="0" y2="1"><stop stop-color="#24525a"/><stop offset="1" stop-color="#0c1b20"/></linearGradient>
    <radialGradient id="${id}g"><stop stop-color="#f6e6b4" stop-opacity=".34"/><stop offset="1" stop-color="#f6e6b4" stop-opacity="0"/></radialGradient></defs>
    <rect x="-900" y="-1400" width="3000" height="1440" fill="#081317"/><rect x="-900" width="3000" height="336" fill="url(#${id}s)"/><g fill="#f1ebdc">${stars}</g>
    <g class="moon"${moving ? ' opacity=".26"' : ''}><circle r="40" fill="#0f262c"/>${moonPath(moonPhase(Date.now()), 40)}</g>
    <path d="M-900 290L0 300C120 262 210 280 330 296 470 250 560 268 680 292 800 262 930 246 1040 280 1110 268 1160 274 1200 284L2100 292V336H-900Z" fill="#1d474e"/>
    <g fill="#0f2c32"><path d="M-900 306L0 312C90 296 180 306 260 318 420 326 560 318 700 322 860 316 1000 304 1200 310L2100 306V336H-900Z"/>${palm(300, 326, .9)}${palm(338, 328, .65)}${palm(1010, 322, 1)}${palm(960, 326, .7)}${palm(-60, 318, .9)}${palm(1290, 318, .85)}
    <path d="M400 298 446 268 492 298 484 300V326H480V318H412V326H408V300Z"/></g>
    <rect x="432" y="302" width="12" height="11" fill="#f6e6b4"/><rect x="448" y="302" width="12" height="11" fill="#f6e6b4"/>
    <rect class="water" x="-900" y="330" width="3000" height="270" fill="url(#${id}w)"/><g fill="#f6e6b4" opacity=".5"><rect class="glint" x="434" y="338" width="24" height="2"/><rect class="glint" x="430" y="348" width="30" height="2"/></g>
    <g class="moon low" fill="#f6e6b4" opacity=".5">${glints}</g>
    <g class="loose"></g><g class="rings" fill="none" stroke="#cfe3dd"></g><g class="flowers"></g>
    <g fill="#f6e6b4">${[[520, 400], [640, 380], [760, 410], [880, 372], [450, 430]].map(([x, y], i) => `<circle class="fly" style="animation-delay:-${i * 2.1}s" cx="${x}" cy="${y}" r="2.6"/>`).join('')}</g>
    <g fill="#071115"><path class="reed" d="M0 0V-170C16-120 20-80 22 0ZM30 0C34-80 52-130 74-160 62-100 56-50 52 0ZM60 0C72-50 96-80 124-94 100-60 88-30 82 0Z"/><path class="reed" d="M0 0V-190C-20-130-24-70-26 0ZM-36 0C-40-70-60-120-88-148-70-90-64-40-60 0Z"/></g></svg>`);
  const svg = host.querySelector('.pond'), find = q => svg.querySelector(q), flowers = find('.flowers'), rings = find('.rings'), water = find('.water'), loose = find('.loose'), reeds = svg.querySelectorAll('.reed'), [moon, low] = svg.querySelectorAll('.moon');
  let box = null, list = [], sig = '', at = new Map(), shine = .5;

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
    flowers.innerHTML = [...list].sort((a, b) => at.get(a.id).y - at.get(b.id).y).map((m, i) => {
      const { x, y, z } = at.get(m.id);
      return `<g class="seat" data-id="${list.indexOf(m)}"><ellipse class="glow" cx="${x}" cy="${y}" rx="${130 * z}" ry="${46 * z}" fill="url(#${id}g)"/>${pad(x, y, z)}<g transform="translate(${x} ${y})scale(${z})"><g class="lotus" style="animation-delay:-${(i * 1.7) % 6}s">${lotusArt(m.bloom, m.hue, m.form, m.asleep)}</g></g>${m.plant ? `<g transform="translate(${x + (solo ? 74 : 54) * z} ${y + 4 * z})scale(${z * (solo ? .6 : .46)})"><g class="beside"></g></g>` : ''}<text class="tag" transform="translate(${x} ${y + 30 * z + 8})"><tspan class="who"></tspan><tspan class="left"${box.w < 700 ? ' dx="5"' : ' x="0" dy="19"'}></tspan></text></g>`;
    }).join('');
    for (const g of flowers.children) g.querySelector('.who').textContent = list[g.dataset.id].name ?? '';
  };
  const paint = () => {
    for (const g of flowers.children) {
      const m = list[g.dataset.id], bloom = g.querySelector('.bloom'), left = g.querySelector('.left'), b = String(Math.round(m.bloom * 200) / 200);
      if (bloom.style.getPropertyValue('--b') !== b) bloom.style.setProperty('--b', b);
      if (g.dataset.asleep !== String(!!m.asleep)) { g.dataset.asleep = !!m.asleep; const t = tones(m.hue, m.asleep); for (const p of bloom.querySelectorAll('.petal')) p.style.fill = t[p.dataset.t]; g.classList.toggle('lit', !m.asleep); }
      const plant = g.querySelector('.beside');
      if (plant && plant.dataset.key !== String(m.plant.key)) { plant.dataset.key = m.plant.key; plant.innerHTML = m.plant.art(); }
      if (left.textContent !== (m.note ?? '')) left.textContent = m.note ?? '';
    }
  };
  const moonAt = () => {
    const small = box.w < 700, x = moving ? box.x + box.w * (.3 + .4 * shine) : box.x + box.w * (small ? .8 : .73), y = moving ? HORIZON - 97 - 150 * Math.sin(Math.PI * shine) : small ? HORIZON - 66 : 176;
    moon.style.transform = `translate(${x}px,${y}px) scale(${moving ? 2.4 : small ? .62 : 1.1})`; low.style.transform = `translate(${x}px,0)`;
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
    if (list.length) { build(); paint(); }
    moonAt();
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
      if (s !== sig || flowers.childElementCount !== next.length) { sig = s; build(); }
      paint();
      if (moving && p !== shine) { shine = p; moonAt(); }
    },
    ring(id, big) { const s = at.get(id); if (s) ring(s.x, s.y, big); },
    ringAt(x, y, big) { const p = new DOMPoint(x, y).matrixTransform(svg.getScreenCTM().inverse()); ring(p.x, p.y, big); }, // ตำแหน่งบนจอ
  };
};
