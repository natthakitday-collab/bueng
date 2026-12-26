// ภาพฝน: เม็ดฝนเหนือบึง วงน้ำที่เม็ดฝนตกกระทบ รุ้ง และฟ้าแลบ   ฝนตกเมื่อไรและแบบไหน sky.js เป็นคนบอกผ่าน <html data-rain>
// ไม่ตก = ซ่อนด้วย CSS (weather.css) และหยุดวาด เครื่องจึงไม่ทำงานเพิ่ม
const drip = seeded(31);
const RAIN = '<div class="rain" aria-hidden="true"><i class="gloom"></i><svg class="boltbox" preserveAspectRatio="none"><path class="bolt"/></svg><i class="flash"></i><canvas></canvas></div>';
const RAINBOW = `<g class="bow" fill="none">${['#e4685a', '#f0a04b', '#f3d35c', '#6fbf7f', '#5aa5d8', '#8a74c9'].map((c, i) => `<circle r="${330 - i * 11}" stroke="${c}" stroke-width="11.500"/>`).join('')}</g>`;
// ใต้น้ำ: เม็ดฝนเจาะผิวน้ำลงมาเป็นเส้นสั้น ๆ
const PELT = `<div class="pelt">${Array.from({ length: 16 }, () => `<i style="left:${(drip() * 100).toFixed(1)}%;--h:${(14 + drip() * 26).toFixed(0)}px;animation-delay:-${(drip() * 1.4).toFixed(2)}s"></i>`).join('')}</div>`;
const Weather = (() => {
  const rnd = (a, b) => a + (b - a) * Math.random(), seen = e => { const r = e.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < innerHeight; };
  let timer = 0;
  const branch = (x, y, to, wild) => { let d = `M${x.toFixed(0)} ${y.toFixed(0)}`; while (y < to) { y += rnd(16, 34); x += rnd(-wild, wild); d += `L${x.toFixed(0)} ${Math.min(y, to).toFixed(0)}`; } return d; };
  // ฟ้าแลบหนึ่งครั้ง: สว่างขึ้นนุ่ม ๆ แล้วค่อย ๆ ดับ ไม่กะพริบถี่ คนแพ้แสงกะพริบจะได้ไม่เป็นอะไร
  const strike = () => {
    if (calm.matches) return;
    for (const f of document.querySelectorAll('.flash')) if (seen(f)) f.animate([{ opacity: 0 }, { opacity: .5, offset: .08 }, { opacity: .22, offset: .3 }, { opacity: .3, offset: .42 }, { opacity: 0 }], { duration: 1100, easing: 'ease-out' });
    for (const b of document.querySelectorAll('.bolt')) {
      const box = b.closest('.rain').previousElementSibling.getAttribute('viewBox'); // พิกัดเดียวกับบึงข้างหลัง
      if (!box || !seen(b.parentNode)) continue;
      b.parentNode.setAttribute('viewBox', box);
      const [x0, y0, w] = box.split(' ').map(Number), x = x0 + w * rnd(.12, .88), mid = rnd(110, 190);
      b.setAttribute('d', branch(x, y0 - 10, 300, 20) + branch(x + rnd(-14, 14), mid, mid + 90, 34));
      b.animate([{ opacity: 0 }, { opacity: 1, offset: .06 }, { opacity: .7, offset: .3 }, { opacity: 0 }], { duration: 900, easing: 'ease-out' });
    }
  };
  const next = () => { clearTimeout(timer); timer = Sky.now().rain === 'storm' ? setTimeout(() => { if (!document.hidden) strike(); next(); }, rnd(5000, 13000)) : 0; };
  // เม็ดฝนและวงน้ำวาดบนผ้าใบผืนเดียวต่อบึง เครื่องเก่าจะได้ไม่หน่วง   [เม็ดละกี่ตารางพิกเซล, ยาว, เร็ว px/วินาที, หนา, ทึบ]
  const FAR = [3300, 11, 330, 1, .42], MID = [6400, 23, 520, 1.3, .5], NEAR = [13500, 42, 790, 1.8, .5];
  const KINDS = { sun: { sheets: [FAR, MID], slant: .12, haste: 1, rings: 13 }, dusk: { sheets: [FAR, MID, NEAR], slant: .12, haste: 1, rings: 16 }, storm: { sheets: [[2500, 12, 450, 1, .42], [5000, 26, 780, 1.4, .5], [9000, 48, 1200, 1.9, .5]], slant: .3, haste: 1.6, rings: 24 } };
  const skies = new Map(); // ผ้าใบ -> เม็ดฝนของมัน
  const fill = (c, kind) => {
    const w = c.clientWidth, h = c.clientHeight, k = KINDS[kind];
    if (!w || !h) return null;
    c.width = w; c.height = h;
    const sky = { w, h, kind, k, sheets: k.sheets.map(([area, long, speed, thick, ink]) => ({ long, speed, thick, ink, drops: Array.from({ length: Math.min(420, w * h / area | 0) }, () => [Math.random() * (w + h * k.slant), Math.random() * (h + long), rnd(.65, 1.3)]) })), rings: Array.from({ length: k.rings }, () => ({ at: -Math.random() })) };
    skies.set(c, sky);
    return sky;
  };
  const paintRain = (c, kind, t, dt) => {
    let sky = skies.get(c);
    if (!sky || sky.kind !== kind || sky.w !== c.clientWidth || sky.h !== c.clientHeight) sky = fill(c, kind);
    if (!sky) return;
    const g = c.getContext('2d'), { w, h, k } = sky, day = document.documentElement.classList.contains('bright');
    g.clearRect(0, 0, w, h); g.lineCap = 'round'; g.strokeStyle = day ? '#3f8199' : '#d3e8ea';
    for (const s of sky.sheets) {
      g.lineWidth = s.thick; g.globalAlpha = s.ink; g.beginPath();
      for (const d of s.drops) {
        d[1] += s.speed * d[2] * dt; d[0] -= s.speed * d[2] * dt * k.slant;
        if (d[1] > h + s.long) { d[1] = -Math.random() * 40; d[0] = Math.random() * (w + h * k.slant); }
        const l = s.long * d[2];
        g.moveTo(d[0], d[1]); g.lineTo(d[0] + l * k.slant, d[1] - l);
      }
      g.stroke();
    }
    g.strokeStyle = day ? '#fff' : '#cfe3dd'; g.lineWidth = 1.2;
    for (const r of sky.rings) { // วงน้ำที่เม็ดฝนตกกระทบ แถวหน้าใหญ่กว่า
      r.at += dt * k.haste * .62;
      if (r.at > 1 || !r.x) { const deep = Math.random(); if (r.at > 1) r.at = -Math.random() * .4; r.x = Math.random() * w; r.y = h * (.55 + deep * .42); r.r = 8 + deep * 24; }
      if (r.at <= 0) continue;
      g.globalAlpha = .8 * (1 - r.at); g.beginPath(); g.ellipse(r.x, r.y, r.r * (.1 + .9 * r.at), r.r * .3 * (.1 + .9 * r.at), 0, 0, 7); g.stroke();
    }
    g.globalAlpha = 1;
  };
  let raf = 0, then = 0;
  const pour = t => {
    raf = 0;
    const kind = Sky.now().rain;
    if (!kind) return skies.clear();
    const dt = then ? Math.min(.05, (t - then) / 1000) : 0; then = t;
    let any = false;
    for (const c of document.querySelectorAll('.rain canvas')) if (seen(c)) { any = true; paintRain(c, kind, t, dt); }
    if (calm.matches) return; // ไม่ขยับ: วาดครั้งเดียวแล้วพอ
    if (any) raf = requestAnimationFrame(pour); else { then = 0; raf = -1; setTimeout(() => { raf = requestAnimationFrame(pour); }, 400); } // เลื่อนพ้นจอแล้วไม่ต้องวาด
  };
  const rain = () => { if (!raf) { then = 0; raf = requestAnimationFrame(pour); } };
  addEventListener('resize', rain);
  new MutationObserver(rain).observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-rain'] });
  rain();
  next(); Sky.onChange(next);
  return { strike };
})();
