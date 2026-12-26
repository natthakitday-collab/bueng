// ดอกบัวและพืชในบึงที่แต่ละคนเลือกเป็น วาดจากโค้ดทั้งหมด จุด 0,0 คือผิวน้ำตรงกลางต้น
// ลำดับสีและชนิดห้ามสลับ เพราะเก็บเป็นเลขลำดับของแต่ละคน เพิ่มต่อท้ายได้
const HUES = [
  ['ชมพู', '#b9486a', '#e56c8b', '#ff93a8', '#ffc3cc'], ['แดง', '#8d1920', '#c5353a', '#de6f6a', '#eeb3ae'], ['ส้ม', '#9c4700', '#d96604', '#fb985d', '#ffd4bc'], ['เหลือง', '#906f02', '#cb9e07', '#f0c551', '#f1dca9'],
  ['เขียวอ่อน', '#4d7002', '#6e9e05', '#9ac55e', '#d1e8b6'], ['เขียว', '#037649', '#00a768', '#58cf92', '#b8edcd'], ['เขียวน้ำทะเล', '#02736e', '#04a19b', '#0acec7', '#a8eee8'], ['ฟ้า', '#006d91', '#0999c9', '#35c4fc', '#b6e6ff'],
  ['น้ำเงิน', '#365db8', '#5285f8', '#8eb3ff', '#cedeff'], ['ม่วง', '#724aab', '#9e6de7', '#c29fff', '#e3d6fe'], ['บานเย็น', '#943b84', '#cb5ab7', '#eb90d7', '#fccdf1'], ['ขาว', '#8c9a9b', '#c3cdca', '#e6e9e2', '#fffdf4'],
];
const blend = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');

/* ---------- สีไล่ในกลีบ: โคนอ่อน ปลายเข้ม ใช้ร่วมกันทั้งเว็บ ---------- */
const dye = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
dye.setAttribute('width', 0); dye.setAttribute('height', 0); dye.setAttribute('aria-hidden', 'true'); dye.style.position = 'absolute';
const ramp = (id, y, stops) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${y}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
dye.innerHTML = '<defs>' + HUES.map(([, a, b, c, d], i) => ramp(`p${i}-1`, -58, [[.1, blend(b, a, .55)], [.62, b], [1, blend(b, a, .3)]]) + ramp(`p${i}-2`, -58, [[.12, b], [.6, c], [1, blend(c, b, .75)]]) + ramp(`p${i}-3`, -58, [[.05, c], [.55, d], [1, blend(c, b, .3)]]) + ramp(`p${i}-4`, -54, [[0, d], [.5, blend(d, '#fffdf4', .72)], [.78, d], [1, c]])).join('')
  + ramp('leaf-1', -80, [[0, '#17523f'], [1, '#3f8f63']]) + ramp('leaf-2', -80, [[0, '#1f6a4c'], [1, '#6db877']]) + ramp('leaf-3', -40, [[0, '#2f8059'], [1, '#93cf87']]) + '</defs>';
document.body.prepend(dye);

/* ---------- ชิ้นส่วน ---------- */
// บานได้: หมุนออกจากตรงกลาง (turn) หรือค่อย ๆ โต (swell) ตามค่า --b ของต้น ถ้า live เป็นเท็จคือรูปนิ่งที่บานแล้ว
const Kit = live => ({
  turn: (a, z, art, x = 0, y = 0) => live ? `<g${x || y ? ` transform="translate(${x} ${y})"` : ''}><g class="petal" style="--a:${a}deg;--z:${z}">${art}</g></g>` : `<g transform="translate(${x} ${y})rotate(${a})scale(${z})">${art}</g>`,
  leaf: (a, z, skin) => live ? `<path class="petal" style="--a:${a}deg;--z:${z}" ${skin}` : `<path transform="rotate(${a})scale(${z})" ${skin}`,
  swell: (art, x = 0, y = 0, z = 1, least = .2) => live ? `<g transform="translate(${x} ${y})scale(${z})"><g class="swell" style="--m:${least}">${art}</g></g>` : `<g transform="translate(${x} ${y})scale(${z})">${art}</g>`,
});
const tint = (hue, n) => `url(#p${HUES[hue] ? hue : 0}-${n})`, tone = (hue, n) => (HUES[hue] ?? HUES[0])[n];
const leafy = (d, n) => `<path d="${d}" fill="url(#leaf-${n})"/>`;

/* ---------- ดอกบัว 5 ทรง: [ชื่อ, กลีบตั้ง, กลีบข้าง (เอนขวา ปลายงอนขึ้น), ชั้น] ชั้น = [มุม, โทน, ขนาด] 0 = เกสร ---------- */
const flipX = d => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${-x} ${y}`);
const LOTUS = [
  ['M0 2 C-10 -4 -19 -19 -15.500 -34 C-13 -45 -4.500 -50 0 -59 C4.500 -50 13 -45 15.500 -34 C19 -19 10 -4 0 2Z', 'M0 2 C-13 -2 -21 -17 -19 -32 C-17.500 -44 -14 -50 -12 -60 C-4 -53 6 -46 10 -34 C15 -19 10 -4 0 2Z',
    [[[84, 63, 42, 21, 0], 1, 1.06], [[74, 52, 31, 10], 2, .98], 0, [[92, 66], 3, .76], [[44, 22], 3, .74], [[11], 4, .64], [[0], 4, .56]]],
  ['M0 2 C-15 -3 -25 -17 -22 -33 C-20 -45 -9 -51 0 -52 C9 -51 20 -45 22 -33 C25 -17 15 -3 0 2Z', 'M0 2 C-17 -2 -27 -16 -25 -32 C-23 -44 -16 -51 -7 -53 C4 -50 15 -44 18 -31 C21 -17 13 -3 0 2Z',
    [[[80, 53, 26, 0], 1, 1.1], [[67, 40, 13], 2, 1], 0, [[84, 54], 3, .78], [[27], 3, .76], [[0], 4, .66]]],
  ['M0 2 C-6 -5 -11 -20 -9 -36 C-7.500 -48 -2.500 -56 0 -64 C2.500 -56 7.500 -48 9 -36 C11 -20 6 -5 0 2Z', 'M0 2 C-8 -3 -13 -18 -12 -35 C-11 -48 -9 -56 -8 -64 C-2 -56 4 -48 6 -36 C9 -20 6 -5 0 2Z',
    [[[88, 74, 60, 45, 30, 15, 0], 1, 1.02], [[81, 67, 52, 37, 22, 7], 2, .94], 0, [[94, 78, 60], 3, .8], [[43, 27], 3, .74], [[12], 4, .66], [[0], 4, .58]]],
  ['M0 2 C-9 -3 -16 -15 -14 -29 C-12 -39 -5 -44 0 -50 C5 -44 12 -39 14 -29 C16 -15 9 -3 0 2Z', 'M0 2 C-11 -2 -18 -14 -17 -28 C-15 -39 -12 -44 -9 -51 C-2 -46 6 -40 9 -29 C13 -15 9 -3 0 2Z',
    [[[86, 69, 52, 35, 17, 0], 1, 1.26], [[78, 60, 43, 26, 9], 2, 1.16], [[88, 70, 52, 34, 17, 0], 2, 1.0], [[80, 60], 3, .88], [[42, 25, 8], 3, .86], 0, [[90, 68, 48], 3, .68], [[28, 10], 4, .62], [[0], 4, .5]]],
  ['M0 2 C-15 -3 -25 -18 -23 -34 C-21 -47 -8 -55 0 -45 C8 -55 21 -47 23 -34 C25 -18 15 -3 0 2Z', 'M0 2 C-17 -2 -27 -17 -26 -34 C-25 -47 -12 -57 -5 -46 C4 -54 16 -46 18 -33 C21 -18 13 -3 0 2Z',
    [[[80, 53, 26, 0], 1, 1.1], [[67, 40, 13], 2, 1], 0, [[84, 54], 3, .78], [[27], 3, .76], [[0], 4, .66]]],
].map(([up, side, layers]) => ({ up, right: side, left: flipX(side), layers }));
const FAN = [-66, -52, -39, -26, -13, 0, 13, 26, 39, 52, 66];
const xy = (x, y) => `${x.toFixed(1)} ${y.toFixed(1)}`;
const oval = (cx, cy, t, a, b) => { // วงรีเอียง t เรเดียน เป็นเส้น path
  const s = Math.sin(t), c = Math.cos(t), p = (u, v) => xy(cx + u * c - v * s, cy + u * s + v * c);
  return `M${p(0, -b)}C${p(a * 1.33, -b)} ${p(a * 1.33, b)} ${p(0, b)}C${p(-a * 1.33, b)} ${p(-a * 1.33, -b)} ${p(0, -b)}Z`;
};
const HEART = `<path d="${FAN.map(a => { const r = a * Math.PI / 180, x = Math.sin(r), y = -Math.cos(r); return `M${xy(x * 9, -24 + y * 5)}L${xy(x * 21, -25 + y * 17)}`; }).join('')}" stroke="#e9b63c" stroke-width="1.300" fill="none"/><path d="${FAN.map(a => { const r = a * Math.PI / 180; return oval(Math.sin(r) * 21, -25 - Math.cos(r) * 17, r, 1.6, 2.8); }).join('')}" fill="#fbe08a"/><path d="M-10 -30C-9 -20 -5 -14 0 -14S9 -20 10 -30Z" fill="#b9b04a"/><ellipse cy="-30" rx="10" ry="3.600" fill="#e2d878"/><path d="M-5.500 -30.500h.1M-1.800 -31.600h.1M2 -29.300h.1M5.700 -30.600h.1M-2.500 -28.800h.1" stroke="#8a8a34" stroke-width="1.500" stroke-linecap="round"/>`;
const heart = k => k.swell(HEART);
const lotus = (k, hue, form, { fine, few } = {}) => { // fine = เส้นกลีบ ใช้ตอนเห็นใหญ่   few = กลีบน้อยลง ใช้กับดอกจิ๋วที่มีหลายดอกในหน้าเดียว
  const f = LOTUS[form], rim = tone(hue, 4);
  return (few ? f.layers.slice(1) : f.layers).map(l => !l ? heart(k) : l[0].flatMap(a => a ? [a, -a] : [0]).map(a => {
    const d = Math.abs(a) < 34 ? f.up : a > 0 ? f.right : f.left, bend = Math.abs(a) < 34 ? 0 : a > 0 ? -8 : 8;
    const skin = `d="${d}" fill="${tint(hue, l[1])}" stroke="${rim}" stroke-width=".7" stroke-opacity=".55"/>`;
    return !fine ? k.leaf(a, l[2], skin) : k.turn(a, l[2], `<path ${skin}<path d="M0 -4Q${bend * .1} -28 ${bend} -48M-3 -6Q${-9 + bend * .2} -24 ${-5 + bend} -42M3 -6Q${9 + bend * .2} -24 ${5 + bend} -42" fill="none" stroke="${tone(hue, l[1] > 2 ? 2 : 0)}" stroke-width=".6" stroke-opacity="${l[1] > 2 ? .4 : .3}"/>`);
  }).join('')).join('');
};

/* ---------- พืชอื่นในบึง: base = ใบที่ลอยน้ำ เห็นตลอด  head = ดอก ---------- */
const SIX = [0, 1, 2, 3, 4, 5].map(i => { const t = i * Math.PI / 3; return oval(Math.sin(t) * 5.8, -Math.cos(t) * 5.8, t, 3.5, 6); }).join('');
const six = (hue, n, r) => `<path transform="scale(${r / 10})" d="${SIX}" fill="${tone(hue, n)}" stroke="${tone(hue, n - 1)}" stroke-width="${6 / r}" stroke-opacity=".7"/>`;
const OTHERS = [
  { // ผักตบชวา: ก้านพองเป็นทุ่น ใบมนเป็นมัน ช่อดอกตั้ง
    base: () => [[-34, -10, -34, 1, 1], [32, -8, 32, 1, 1], [-20, -18, -14, .96, 2], [21, -17, 15, .96, 2], [-42, 0, -62, .74, 2], [42, 1, 62, .74, 2]].map(([x, y, a, z, n]) => `<g transform="translate(${x * .55} 6)rotate(${a})scale(${z})"><path d="M0 0C-9 -4 -8 -18 -2.500 -26H2.500C8 -18 9 -4 0 0Z" fill="#79b36a"/><path d="M-3 -4C-6 -10 -4.500 -17 -1.500 -21" stroke="#b5dc9a" stroke-width="1.600" fill="none" stroke-linecap="round" opacity=".7"/><path d="M0 -24C-17 -25 -21 -38 -15 -47C-10 -54 -4 -55 0 -58C4 -55 10 -54 15 -47C21 -38 17 -25 0 -24Z" fill="url(#leaf-${n})"/><path d="M0 -25V-54M-5 -27C-12 -33 -12 -42 -8 -49M5 -27C12 -33 12 -42 8 -49" stroke="#b5dc9a" stroke-width=".8" fill="none" opacity=".5"/></g>`).join(''),
    head: (k, hue) => `<path d="M0 6C-1 -14 1 -34 0 -58" stroke="#5c9a63" stroke-width="3.400" fill="none" stroke-linecap="round"/>` + [[-12, -28, 1], [12, -31, 1], [0, -26, 2], [-14, -43, 2], [13, -46, 2], [0, -42, 3], [-9, -57, 2], [9, -59, 2], [0, -67, 3]].map(([x, y, n]) => k.swell(`${six(hue, n, 11.500)}<path d="M0 -10C-3.600 -7 -3.600 -3 0 -1C3.600 -3 3.600 -7 0 -10Z" fill="${tone(hue, 1)}"/><circle cy="-5.400" r="1.900" fill="#ffd95e"/>`, x, y, 1, .3)).join(''),
  },
  { // ไอริสน้ำ: ใบดาบ กลีบตั้งสาม กลีบห้อยสาม
    base: () => [['M-6 8C-22 -16 -40 -34 -52 -40C-44 -22 -26 0 -4 8Z', 1], ['M6 8C22 -14 42 -30 56 -34C46 -16 28 2 4 8Z', 1], ['M-8 8C-20 -20 -28 -44 -30 -64C-20 -46 -8 -18 0 8Z', 2], ['M8 8C18 -22 25 -46 34 -60C31 -38 18 -10 0 8Z', 2], ['M-3 8C-10 -10 -14 -28 -13 -42C-6 -28 1 -8 3 8Z', 3]].map(([d, n]) => leafy(d, n)).join(''),
    head: (k, hue) => `<path d="M0 8V-36" stroke="#4f9464" stroke-width="3.600" stroke-linecap="round"/><path d="M-4 -24C-7 -31 -5 -38 0 -42C5 -38 7 -31 4 -24Z" fill="#6db877"/>`
      + [[-30, .62, 2], [30, .62, 2], [0, .66, 3]].map(([a, z, n]) => k.turn(a, z, `<path d="M0 2C-9 -6 -20 -20 -17 -34C-15 -45 -7 -47 -3 -53C0 -49 5 -49 8 -45C18 -40 21 -26 14 -14C10 -7 5 -3 0 2Z" fill="${tint(hue, n)}"/>`, 0, -38)).join('')
      + [[-104, 1], [104, -1]].map(([a, m]) => k.turn(a, .74, `<path transform="scale(${m} 1)" d="M0 3C-9 -4 -15 -14 -20 -27C-25 -40 -22 -52 -8 -56C6 -57 14 -48 15 -36C15 -22 8 -5 0 3Z" fill="${tint(hue, 2)}" stroke="${tone(hue, 4)}" stroke-width=".8" stroke-opacity=".5"/><path transform="scale(${m} 1)" d="M0 0C-5 -10 -8 -20 -8 -32C-2 -22 1 -10 0 0Z" fill="#ffd95e"/>`, 0, -38)).join('')
      + k.turn(179, .7, `<path d="M0 3C-9 -6 -19 -20 -19 -36C-19 -50 -8 -57 0 -57C8 -57 19 -50 19 -36C19 -20 9 -6 0 3Z" fill="${tint(hue, 3)}" stroke="${tone(hue, 1)}" stroke-width=".7" stroke-opacity=".5"/><path d="M0 0C-5 -12 -5 -22 0 -34C5 -22 5 -12 0 0Z" fill="#ffd95e"/><path d="M-3 -34C-8 -40 -9 -45 -8 -49M3 -34C8 -40 9 -45 8 -49M0 -36V-51" stroke="${tone(hue, 1)}" stroke-width=".9" fill="none" opacity=".55"/>`, 0, -38),
  },
  { // ธูปฤๅษี: ใบยาวเรียว ช่อดอกเหมือนธูป (รูปจิ๋ว: ใบสว่างขึ้น ช่อหนาขึ้น)
    base: (k, hue, how) => [['M-4 8C-16 -20 -34 -46 -56 -52C-38 -40 -18 -16 1 8Z', 1], ['M4 8C16 -18 34 -40 57 -44C40 -32 20 -12 -1 8Z', 1], ['M-7 8C-17 -20 -26 -48 -40 -72C-27 -56 -10 -22 -1 8Z', 2], ['M7 8C15 -24 26 -50 42 -68C34 -46 18 -16 1 8Z', 2], ['M-2 8C-8 -20 -12 -46 -10 -76C-5 -50 1 -22 3 8Z', 3], ['M1 8C7 -14 13 -36 22 -52C19 -30 11 -8 5 8Z', 3]].map(([d, n]) => leafy(d, how.few ? 3 : n)).join(''),
    head: (k, hue, { few }) => [[-17, 6, -7, .84], [16, 6, 8, .9], [0, 8, 0, 1]].map(([x, y, a, z]) => `<g transform="translate(${x} ${y})rotate(${few ? a * 1.6 : a})scale(${z})"><path d="M0 0V-74" stroke="#7fae6c" stroke-width="${few ? 4 : 2.600}" stroke-linecap="round"/>${k.swell(`<path d="M0 0V-41" stroke="#d9c27a" stroke-width="1.800" stroke-linecap="round"/><rect x="${few ? -7.500 : -5.200}" y="-31" width="${few ? 15 : 10.400}" height="31" rx="${few ? 7.500 : 5.200}" fill="${blend(tone(hue, 1), '#6b3f26', .42)}"/><rect x="-3.400" y="-28.500" width="3" height="26" rx="1.500" fill="${tone(hue, 3)}" opacity=".5"/>`, 0, -40, 1, .45)}</g>`).join(''),
  },
  { // กกอียิปต์: ก้านตั้ง ปลายแตกเป็นพู่
    base: () => [['M-3 8C-14 -8 -30 -18 -44 -18C-30 -12 -14 0 -1 8Z', 1], ['M3 8C14 -8 30 -16 45 -14C31 -9 15 1 1 8Z', 1], ['M-2 8C-7 -6 -14 -16 -23 -22C-17 -12 -8 0 0 8Z', 3], ['M2 8C7 -6 14 -17 24 -24C18 -12 9 0 0 8Z', 3]].map(([d, n]) => leafy(d, n)).join(''),
    head: (k, hue, { few }) => [[-24, -34, -13, .72, -5], [25, -38, 14, .74, 5], [0, -46, 0, 1, 0]].map(([x, y, a, z, foot]) => `<path d="M${foot} 8Q${foot + (x - foot) * .25} ${y * .4} ${x} ${y}" stroke="#5fa267" stroke-width="${2.900 * z + (few ? 1.600 : .5)}" fill="none" stroke-linecap="round"/>` + (few ? [-108, -76, -46, -16, 16, 46, 76, 108] : [-112, -92, -74, -57, -41, -26, -12, 0, 12, 26, 41, 57, 74, 92, 112]).map((t, i) => k.turn(t + a, z, `<path d="M0 0Q${t > 0 ? -3 : t < 0 ? 3 : 0} -16 0 -31" stroke="${i % 2 ? '#8fcf7e' : '#63ad69'}" stroke-width="${few ? 3 : 1.700}" fill="none" stroke-linecap="round"/><ellipse cy="-31" rx="${few ? 4.600 : 2.300}" ry="${few ? 6 : 3.900}" fill="${tone(hue, i % 2 ? 3 : 2)}"/>`, x, y)).join('')).join(''),
  },
  { // บัวกระด้ง: ใบใหญ่ขอบยกเหมือนกระด้ง ดอกกลางใบ
    base: (k, hue) => `<path d="M-63 -8C-64 6 -34 17 0 17S64 6 63 -8Z" fill="${blend(tone(hue, 1), '#3d5a3a', .55)}"/><ellipse cy="-8" rx="63" ry="17.500" fill="#8fce7c"/><ellipse cy="-6.500" rx="58.500" ry="15" fill="#3c8f5c"/><path d="M0 -6L-56 -6M0 -6L56 -6M0 -6L-42 -14.500M0 -6L42 -14.500M0 -6L-42 3M0 -6L42 3M0 -6L-15 -20M0 -6L15 -20M0 -6L-15 8M0 -6L15 8" stroke="#7cc47a" stroke-width="1.100" opacity=".75"/><ellipse cy="-6.500" rx="34" ry="8.600" fill="none" stroke="#7cc47a" stroke-width=".9" opacity=".5"/>`,
    head: (k, hue, how) => how.top ? lotus(k, hue, 3, how) : `<g transform="translate(0 -7)scale(.8)">${lotus(k, hue, 3, how)}</g>`,
  },
  { // แว่นแก้ว: ใบกลมขอบหยัก ชูสูงต่ำไม่เท่ากัน ดอกเล็กเป็นพุ่ม
    base: () => [[-39, -14, 15, 1], [40, -12, 14, 1], [-20, -34, 16, 2], [23, -32, 17, 2], [-49, 4, 10, 2], [50, 5, 10, 2], [2, -13, 18, 3]].map(([x, y, r, n]) => { const w = r / 16; return `<path d="M${x * .2} 9Q${x * .8} ${y * .1 + 6} ${x} ${y}" stroke="#4f9464" stroke-width="1.900" fill="none"/><g transform="translate(${x} ${y})scale(${w} ${w * .78})"><path d="${Array.from({ length: 10 }, (_, i) => { const a = i * 36 * Math.PI / 180, b = (i * 36 + 36) * Math.PI / 180, m = (i * 36 + 18) * Math.PI / 180, p = (t, q) => `${(Math.sin(t) * q).toFixed(1)} ${(-Math.cos(t) * q).toFixed(1)}`; return `${i ? '' : 'M' + p(a, 15)}Q${p(m, 19.500)} ${p(b, 15)}`; }).join('')}Z" fill="${['', '#2b7a56', '#48a068', '#79c47c'][n]}"/><path d="${Array.from({ length: 10 }, (_, i) => { const a = i * 36 * Math.PI / 180; return `M0 0L${(Math.sin(a) * 13).toFixed(1)} ${(-Math.cos(a) * 13).toFixed(1)}`; }).join('')}" stroke="#d3f0bd" stroke-width=".8" opacity=".6"/><circle r="2" fill="#d3f0bd"/></g>`; }).join(''),
    head: (k, hue) => [[-31, -52, 8, .86], [34, -50, 8, .86], [2, -62, 8, 1.1]].map(([x, y, foot, z]) => `<path d="M${x * .15} ${foot}Q${x * .3} ${y * .5} ${x} ${y}" stroke="#6db877" stroke-width="1.700" fill="none"/>` + k.swell([[0, 0], [-7, 3], [7, 3], [-4.500, -5.500], [4.500, -5.500], [0, 6.500]].map(([a, b], i) => `<g transform="translate(${a} ${b})">${six(hue, i % 2 ? 2 : 3, 5.600)}<circle r="1.500" fill="#ffe59a"/></g>`).join(''), x, y, z, .3)).join(''),
  },
];
const FORMS = ['กลีบแหลม', 'กลีบมน', 'กลีบเรียว', 'กลีบซ้อน', 'กลีบหัวใจ', 'ผักตบชวา', 'ไอริสน้ำ', 'ธูปฤๅษี', 'กกอียิปต์', 'บัวกระด้ง', 'แว่นแก้ว'].map(n => [n]);
const plantOf = (k, hue, form, how = {}) => { const x = OTHERS[form - 5]; return x ? how.top && form !== 9 ? `<g transform="scale(.74)">${x.head(k, hue, how)}</g>` : (how.top ? '' : x.base(k, hue, how)) + x.head(k, hue, how) : lotus(k, hue, LOTUS[form] ? form : 0, how); };
// b: 0 = ตูม 1 = บานเต็มที่   how: {top: เอาแค่ดอก ไม่เอาใบ, fine, few}
const lotusArt = (b, hue = 0, form = 0, how = {}) => `<g class="bloom" style="--b:${b}">${plantOf(Kit(true), hue, form, how)}</g>`;
const faceArt = (hue, form, few = true) => `<svg viewBox="-66 -80 132 112" aria-hidden="true"><path d="M0 12A54 13 0 1 0 1 12Z" transform="translate(0-8)" fill="#2b7061"/>${plantOf(Kit(false), hue, form, { few })}</svg>`; // รูปประจำตัวขนาดเล็ก ไม่มีการเคลื่อนไหว
