// คราเคนใต้สุดหน้า: ยิ่งเลื่อนลงเกินสุดหน้า ยิ่งโผล่ขึ้นมามาก แล้วเกาะขอบหน้าดึงกลับลงไป   feel.js เป็นคนบอกว่าดึงอยู่กี่พิกเซล
// ไม่มีวันเห็นทั้งตัว: อย่างมากเห็นแค่หนวด กับหัวถึงระดับตา ที่เหลืออยู่ใต้ขอบจอเสมอ
const HEAD_SHOWN = 178; // หัวโผล่ได้ไม่เกินนี้ จากความสูงทั้งหัว 330 (ตาอยู่ราว 142)
const lair = document.createElement('div');
lair.id = 'kraken'; lair.setAttribute('aria-hidden', 'true'); lair.hidden = true;
// [ตำแหน่งจากกลาง -1 ถึง 1, หนวดหน้า, โผล่ช้ากว่าเพื่อนกี่พิกเซล, สูงเลยขอบหน้า, ความอ้วน, ม้วนไปทาง, จังหวะ]
const ARMS_WIDE = [[-.74, 0, 70, 40, 24, 1, .6], [-.2, 0, 96, 30, 22, -1, 2.1], [.24, 0, 84, 36, 22, 1, 4], [.8, 0, 60, 46, 24, -1, 5.2], [-.94, 1, 46, 58, 34, -1, 1.2], [-.52, 1, 0, 88, 38, 1, 0], [.5, 1, 22, 80, 38, -1, 3.1], [.95, 1, 58, 60, 34, 1, 4.4]];
const ARMS_SLIM = [[-.5, 0, 74, 26, 17, 1, .6], [.52, 0, 62, 30, 17, -1, 4], [-.84, 1, 0, 62, 24, 1, 0], [.84, 1, 26, 56, 24, -1, 3.1]];
lair.innerHTML = `<svg><defs><linearGradient id="kr-deep" x2="0" y2="1"><stop stop-color="#07161b"/><stop offset="1" stop-color="#010304"/></linearGradient><linearGradient id="kr-skin" x2="0" y2="1"><stop stop-color="#94507a"/><stop offset=".5" stop-color="#6a3259"/><stop offset="1" stop-color="#351630"/></linearGradient><radialGradient id="kr-glow"><stop stop-color="#ffcf6b" stop-opacity=".5"/><stop offset="1" stop-color="#ffcf6b" stop-opacity="0"/></radialGradient><clipPath id="kr-eye"><ellipse rx="34" ry="26"/></clipPath></defs>
  <g class="k-floor"><path class="k-rock" fill="url(#kr-deep)"/><path class="k-rim" fill="none" stroke="#2f6570" stroke-width="2.500"/></g><g class="k-back"></g>
  <g class="k-head"><path d="M-138 330C-196 214-178 74-104 26-46-9 46-9 104 26 178 74 196 214 138 330Z" fill="url(#kr-skin)"/><path d="M-96 36C-48 8-6 4 24 8-30 18-84 46-118 112-122 84-114 52-96 36Z" fill="#c07fa6" opacity=".5"/>
    <g fill="#4a1f40" opacity=".75"><circle cx="-34" cy="46" r="9"/><circle cx="6" cy="30" r="6"/><circle cx="48" cy="52" r="11"/><circle cx="86" cy="78" r="7"/><circle cx="-82" cy="82" r="8"/><circle cx="14" cy="72" r="7"/><circle cx="-12" cy="92" r="4"/></g>
    <g class="k-eyes">${[-1, 1].map(s => `<g transform="translate(${s * 70} 142)scale(${s} 1)"><circle r="62" fill="url(#kr-glow)"/><ellipse rx="37" ry="29" fill="#2a0f25"/><ellipse class="k-white" rx="31" ry="23" fill="#f6c95c"/><ellipse rx="31" ry="23" fill="none" stroke="#c9782a" stroke-width="4"/><g class="k-pupil"><rect x="-17" y="-5.500" width="34" height="11" rx="5.500" fill="#1a0714"/><circle cx="-9" cy="-9" r="4.500" fill="#fff6d8"/></g><g clip-path="url(#kr-eye)"><path class="k-lid" d="M-60-90H60V-22C24-20-14-10-60 2Z" fill="#5a2a4e"/></g><path d="M-47 4C-18-10 16-24 45-29" stroke="#a86390" stroke-width="8" stroke-linecap="round" fill="none"/></g>`).join('')}</g></g>
  <g class="k-front"></g></svg>`;
$('end').replaceWith(lair);
const den = lair.querySelector('svg'), kPart = c => lair.querySelector('.k-' + c), kHead = kPart('head'), kRock = kPart('rock'), kRim = kPart('rim'), kPupils = lair.querySelectorAll('.k-pupil');
let arms = [], kWide = 0, lookX = 0;
const smoothLine = pts => { let d = ''; for (let i = 1; i < pts.length - 1; i++) d += `Q${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)} ${((pts[i][0] + pts[i + 1][0]) / 2).toFixed(1)} ${((pts[i][1] + pts[i + 1][1]) / 2).toFixed(1)}`; const e = pts.at(-1); return d + `L${e[0].toFixed(1)} ${e[1].toFixed(1)}`; };
const dots = list => list.map(([x, y, r]) => `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(r * 2).toFixed(1)} 0a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(-r * 2).toFixed(1)} 0`).join('');
const moor = () => { // จัดหนวดตามความกว้างจอ และทำขอบหินใหม่
  const W = lair.clientWidth;
  if (!W || W === kWide) return;
  kWide = W;
  for (const c of ['back', 'front']) kPart(c).replaceChildren();
  arms = (W < 700 ? ARMS_SLIM : ARMS_WIDE).map(([at, front, late, over, fat, turn, beat]) => {
    const g = kPart(front ? 'front' : 'back').appendChild(shapeOf('g', {})), add = (fill, more) => g.appendChild(shapeOf('path', { fill, ...more }));
    return { at, late, over, fat, turn, beat, g, body: add(front ? '#743a60' : '#3a1b36'), belly: add(front ? '#a9618a' : '#4d2746'), cups: add(front ? '#f0b9c0' : '#6f4566'), holes: add(front ? '#7d3a5c' : '#3a1b36') };
  });
  const rnd = seeded(77), rock = [[-20, 0]];
  for (let x = 0; x <= W + 60; x += 26 + rnd() * 34) rock.push([x, (rnd() - .5) * 13]);
  const line = `M-20 0${smoothLine(rock)}`;
  kRim.setAttribute('d', line); kRock.setAttribute('d', line + `V900H-20Z`);
};
const drawArm = (a, W, H, pull, p, grip, t) => {
  const tall = pull + a.over * Math.min(1, pull / 90) * (1 - grip * .3) - a.late * (1 - p) * 1.1;
  a.g.style.display = tall < 6 ? 'none' : '';
  if (tall < 6) return;
  const span = Math.min(W * .94, 1180) / 2, N = 24, len = tall * 1.24 + 44, step = len / N, curl = .42 + .2 * Math.sin(t * 1.1 + a.beat) + grip * .75, pts = [];
  let x = W / 2 + a.at * span * .86, y = H + 40;
  for (let i = 0; i <= N; i++) { // ไล่จากโคนไปปลาย มุมเปลี่ยนตามระยะที่เหลือถึงปลาย รูปหนวดจึงคงเดิมตอนโผล่ขึ้นมา
    const d = len - i * step, tip = Math.max(0, 1 - d / 150), wave = Math.sin(t * 2 - d * .021 + a.beat * 2) * (.1 + .3 * Math.max(0, 1 - d / 320)) * (1 - grip * .6), ang = a.at * .3 * (1 - i / N) + wave + a.turn * curl * Math.PI * tip * tip * 1.25;
    pts.push([x, y, ang, Math.min(a.fat, 2.5 + d * .135), d]);
    x += Math.sin(ang) * step; y -= Math.cos(ang) * step;
  }
  const side = k => pts.map(([px, py, an, w]) => [px + Math.cos(an) * w * k, py + Math.sin(an) * w * k]), s = a.turn;
  a.body.setAttribute('d', 'M' + side(-1)[0].map(v => v.toFixed(1)).join(' ') + smoothLine(side(-1)) + smoothLine([side(1).at(-1), ...side(1).reverse()]) + 'Z');
  const near = side(s * .98), mid = side(s * .28);
  a.belly.setAttribute('d', 'M' + near[0].map(v => v.toFixed(1)).join(' ') + smoothLine(near) + 'L' + mid.at(-1).map(v => v.toFixed(1)).join(' ') + smoothLine(mid.reverse()) + 'Z');
  const cups = [];
  for (let d = 16; d < len - 30;) { // ปุ่มดูดเล็กลงไปทางปลาย
    const f = (len - d) / step, i = Math.min(N - 1, Math.floor(f)), k = f - i, [ax, ay, an, w] = pts[i], [bx, by, , w2] = pts[i + 1], ww = w + (w2 - w) * k, r = Math.max(1.3, ww * .27);
    cups.push([ax + (bx - ax) * k + Math.cos(an) * ww * s * .62, ay + (by - ay) * k + Math.sin(an) * ww * s * .62, r]);
    d += r * 2.7 + 2;
  }
  a.cups.setAttribute('d', dots(cups)); a.holes.setAttribute('d', dots(cups.map(([cx, cy, r]) => [cx, cy, r * .45])));
};
const kraken = {
  show(pull, p, grip, ms) { // pull = หน้ายกขึ้นกี่พิกเซล  p = 0-1 ของที่ยกได้มากสุด  grip = 0-1 กำลังเกาะดึง
    if (lair.hidden) { lair.hidden = false; moor(); }
    const W = kWide, H = lair.clientHeight, t = ms / 1000, z = W < 700 ? .7 : 1, up = Math.min(1, Math.max(0, (p - .22) / .78)), rise = up * up * (3 - 2 * up) * HEAD_SHOWN * z;
    kRock.parentNode.setAttribute('transform', `translate(0 ${(H - pull).toFixed(1)})`);
    kHead.setAttribute('transform', `translate(${(W / 2 + Math.sin(t * .9) * 6).toFixed(1)} ${(H - rise + Math.sin(t * 1.3) * 3 + 4).toFixed(1)})scale(${z})`);
    const gaze = Math.max(-1, Math.min(1, (lookX - lair.getBoundingClientRect().x - W / 2) / (W / 2 || 1)));
    kPupils.forEach((e, i) => e.setAttribute('transform', `translate(${(gaze * 11 * (i ? 1 : -1)).toFixed(1)} ${grip ? 2 : 0})`));
    for (const a of arms) drawArm(a, W, H, pull, p, grip, t);
  },
  gone() { lair.hidden = true; },
  sink(big) { // จมหายไป เหลือฟองลอยขึ้นมา
    const W = kWide;
    for (let i = 0; i < big; i++) {
      const b = document.createElement('i'), s = 5 + Math.random() * 11;
      b.className = 'k-bubble'; b.style.cssText = `left:${lair.getBoundingClientRect().x + W * (.2 + Math.random() * .6)}px;width:${s}px;height:${s}px`;
      document.body.append(b);
      b.animate([{ transform: 'translate(0,20px) scale(.4)', opacity: 0 }, { opacity: .8, offset: .2 }, { transform: `translate(${(Math.random() - .5) * 50}px,${-90 - Math.random() * 130}px) scale(1)`, opacity: 0 }], { duration: 1100 + Math.random() * 800, delay: i * 60, easing: 'ease-out', fill: 'both' }).onfinish = () => b.remove();
    }
  },
};
addEventListener('pointermove', e => { lookX = e.clientX; }, { passive: true });
addEventListener('pointerdown', e => { lookX = e.clientX; }, { passive: true });
new ResizeObserver(() => { kWide = 0; if (!lair.hidden) moor(); }).observe(document.documentElement);
