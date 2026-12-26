// ใต้บึง: ฉากหลังส่วนล่างของหน้าหลัก จากผิวน้ำลงไปถึงก้นบึง ยิ่งเลื่อนลงยิ่งลึก
// สัตว์แต่ละตัว: [ชื่อ, ตำแหน่งซ้าย %, ความลึก % หรือสูงจากก้นบึง px, กว้าง px, ระยะว่ายเป็นสัดส่วนจอ, วินาทีต่อรอบ, หันซ้าย]
const eye = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#081317"/><circle cx="${x + r * .3}" cy="${y - r * .35}" r="${r * .34}" fill="#f1ebdc"/>`;
const koi = (body, spot, fin) => [132, 60, `<path class="tail" style="transform-origin:32px 31px" d="M33 31C18 13 9 8 3 10 9 20 11 27 10 32 8 38 5 45 4 51 13 49 23 43 33 31Z" fill="${fin}"/><path d="M50 17C58 4 78 1 92 11 84 13 80 15 78 18Z" fill="${fin}"/><path d="M27 31C41 12 78 8 104 19 117 24 124 28 126 32 119 42 98 49 74 49 52 49 37 43 27 31Z" fill="${body}"/><path d="M52 16C61 12 72 11 81 13 78 26 63 30 52 26ZM29 31C36 24 42 20 46 18 50 27 45 38 38 41 34 38 31 35 29 31ZM97 17C104 18 110 21 114 24 110 31 101 31 96 27Z" fill="${spot}"/><path class="fin" style="transform-origin:86px 41px" d="M88 41C82 53 72 58 64 58 65 50 71 43 79 39Z" fill="${fin}"/>${eye(113, 28, 2.6)}<path d="M122 35q5 3 3 8" fill="none" stroke="${fin}" stroke-width="1.4"/>`];
const ART = {
  red: koi('#ece3d2', '#d8573a', '#e9b9a4'),
  gold: koi('#d99a3a', '#f0c871', '#e8b763'),
  minnow: [150, 60, [[8, 12], [44, 4], [78, 16], [112, 8], [28, 34], [66, 40], [100, 34]].map(([x, y]) => `<path transform="translate(${x} ${y})" d="M0 1L8 6C14 0 26 0 32 7 26 13 14 13 8 8L0 13 3 7Z" fill="#a9cfca"/>`).join('')],
  betta: [128, 96, `<g class="tail" style="transform-origin:66px 46px"><path d="M68 46C44 12 20 8 4 20 11 30 8 37 2 45 11 54 7 64 6 76 28 84 50 72 68 49Z" fill="#7a3f9d"/><path d="M66 46C48 26 30 20 16 24 22 36 18 42 14 47 21 56 19 62 18 70 36 70 52 62 66 49Z" fill="#c14f8f"/></g><path d="M80 36C76 17 60 6 44 7 49 20 56 33 68 42Z" fill="#9b4aa6"/><path d="M98 54C89 78 68 91 46 88 54 75 60 62 68 50Z" fill="#9b4aa6"/><path d="M62 45C74 33 98 32 113 43 104 56 80 59 62 48Z" fill="#4d62b8"/><path d="M70 43C80 37 92 37 100 41 92 47 80 48 70 46Z" fill="#7f95e6"/><path d="M92 52C92 64 88 74 84 80 83 70 84 60 87 53Z" fill="#c14f8f"/>${eye(104, 42, 2.4)}`],
  turtle: [136, 86, `<path class="fin" style="transform-origin:46px 52px" d="M50 52C44 64 32 72 20 70 23 60 32 52 44 48Z" fill="#6c935a"/><path d="M28 48L12 52 28 53Z" fill="#6c935a"/><path d="M104 44C110 28 128 26 132 40 134 52 120 58 102 54Z" fill="#7ea866"/><path d="M30 50C34 22 62 8 86 16 102 22 111 36 110 50 84 58 52 58 30 50Z" fill="#35614a"/><path d="M50 20L62 30 58 46 40 46M62 30L82 28 92 16M82 28L88 46 58 46M88 46L108 40" fill="none" stroke="#5b8c66" stroke-width="2.4" stroke-linejoin="round"/><path d="M30 50C52 58 84 58 110 50 104 61 90 64 70 64 48 64 36 60 30 50Z" fill="#cdb77e"/><path class="fin" style="transform-origin:94px 54px" d="M98 54C102 68 94 82 82 85 76 74 80 62 88 54Z" fill="#7ea866"/>${eye(122, 38, 2.5)}`],
  catfish: [176, 62, `<g class="tail" style="transform-origin:44px 30px"><path d="M46 20C30 24 16 18 4 10 9 22 9 38 5 50 18 42 32 40 46 40Z" fill="#33474d"/></g><path d="M66 16C82 4 100 3 112 13Z" fill="#33474d"/><path d="M40 21C70 14 110 9 138 13 156 16 167 25 167 32 164 44 144 49 114 48 80 47 54 42 40 38Z" fill="#4a6269"/><path d="M80 45C104 50 140 49 160 40 148 46 120 40 96 40Z" fill="#8fa6a4"/><path class="fin" style="transform-origin:128px 42px" d="M132 42C128 54 118 60 108 60 110 52 116 45 124 41Z" fill="#33474d"/><path d="M162 28C170 22 174 14 172 6M164 32C172 34 176 42 173 50M160 37C164 44 162 52 156 58" fill="none" stroke="#8fa6a4" stroke-width="1.6" stroke-linecap="round"/>${eye(149, 24, 2.6)}`],
  shrimp: [104, 58, `<path d="M78 20C92 10 100 6 103 1M78 22C92 18 100 18 103 20" fill="none" stroke="#e7a58e" stroke-width="1.3"/><path d="M34 34l-4 12M44 38l-2 13M54 39l0 13M64 37l4 12" stroke="#e7a58e" stroke-width="2" stroke-linecap="round"/><path d="M88 21C78 10 56 10 40 18 24 26 16 34 8 46 20 46 32 42 42 40 60 42 80 36 88 21Z" fill="#d9826a"/><path d="M40 18C44 26 44 34 42 40M52 14C57 24 57 32 54 40M64 12C70 20 71 30 68 38M29 25C33 32 34 38 32 43" fill="none" stroke="#a9563f" stroke-width="1.8"/><path class="tail" style="transform-origin:12px 44px" d="M12 42L0 40 4 48 0 56 14 48Z" fill="#a9563f"/>${eye(80, 20, 2.4)}`],
  scholar: [120, 86, `<path class="tail" style="transform-origin:28px 38px" d="M28 38C14 20 6 18 2 20 7 30 7 44 3 56 12 56 22 50 28 38Z" fill="#c9713f"/><path d="M46 18C56 5 74 6 82 16Z" fill="#c9713f"/><path d="M22 38C36 14 72 8 94 24 104 31 107 38 104 44 90 60 48 62 22 38Z" fill="#f0a25c"/><path d="M30 38C46 52 80 56 100 48 84 62 48 60 30 38Z" fill="#fbd9a8"/><path class="fin" style="transform-origin:60px 48px" d="M64 48C60 60 52 66 44 66 44 58 50 50 58 46Z" fill="#c9713f"/>${eye(88, 33, 3)}<g fill="none" stroke="#f1ebdc" stroke-width="2"><circle cx="88" cy="33" r="8.500"/><path d="M96 31L104 29M79.500 32L68 27"/></g>`],
};
// ของที่ก้นบึง: [ชื่อ, ตำแหน่งซ้าย %, สูงจากก้น px, กว้าง px, ซ่อนบนมือถือ]
const FINDS = {
  boat: [330, 120, '<path d="M14 40C60 74 240 92 322 58 304 104 250 118 160 112 80 108 34 84 14 40Z" fill="#3b3028"/><path d="M14 40C60 74 240 92 322 58 316 74 306 82 296 88 210 104 80 90 24 56Z" fill="#544335"/><path d="M70 66L64 96M120 76L117 108M176 80L176 113M232 78L238 110" stroke="#2a221c" stroke-width="5"/><path d="M150 92L172 88 186 98 176 108 156 107Z" fill="#0a1a1e"/><path d="M196 74L292 6 300 12 208 80Z" fill="#6b563f"/><path d="M286 10C296-4 312-2 318 6 320 16 308 24 298 20Z" fill="#6b563f"/><path d="M34 60q8 16 24 20M250 84q14 2 26-8" stroke="#2b7061" stroke-width="6" stroke-linecap="round" fill="none"/>'],
  jar: [150, 124, '<path d="M24 52C16 92 42 122 84 122 122 122 142 96 134 62 126 34 100 18 72 22 46 26 28 34 24 52Z" fill="#7a4a30"/><path d="M27 62C60 78 104 74 134 60L135 72C106 88 58 92 25 78Z" fill="#b57f4c"/><path d="M36 74q8-10 16 0t16 0 16-1 16-3 16-5" fill="none" stroke="#7a4a30" stroke-width="3"/><ellipse cx="52" cy="38" rx="34" ry="17" transform="rotate(-24 52 38)" fill="#8f5a3a"/><ellipse cx="51" cy="38" rx="26" ry="12" transform="rotate(-24 51 38)" fill="#081317"/><g class="blink" fill="#f6d77f"><circle cx="44" cy="40" r="3.200"/><circle cx="56" cy="35" r="3.200"/></g>'],
  lamp: [70, 116, '<path d="M35 4a9 9 0 0 1 9 9v7H26v-7a9 9 0 0 1 9-9Z" fill="none" stroke="#a58a4d" stroke-width="3"/><path d="M18 28L26 18H44L52 28Z" fill="#a58a4d"/><path class="glass" d="M20 30H50L54 96H16Z" fill="#f6d77f"/><path class="flame" d="M27 34H43L45 92H25Z" fill="#fff3c9"/><path d="M20 30L16 96M35 30V96M50 30L54 96" stroke="#7c6738" stroke-width="3"/><rect x="10" y="95" width="50" height="10" rx="3" fill="#a58a4d"/>'],
  book: [130, 60, ''], // ปกกับหน้ากระดาษอยู่ใน toys.js เพราะพลิกได้
  root: [240, 70, '<path d="M4 50C16 30 46 30 58 46 70 32 104 30 116 46 130 32 162 32 174 46 188 34 222 36 236 54 226 70 190 72 176 60 160 72 130 72 116 60 102 72 70 72 58 60 44 72 14 70 4 50Z" fill="#cdb39a"/><path d="M58 44V62M116 44V62M175 44V62" stroke="#8a6f59" stroke-width="3"/><g fill="#5c4637"><circle cx="24" cy="50" r="3"/><circle cx="36" cy="44" r="3"/><circle cx="36" cy="57" r="3"/><circle cx="12" cy="51" r="2"/></g><path d="M58 40C54 22 62 12 58 0M116 40C122 24 114 14 118 2M176 42C172 26 182 16 178 4" fill="none" stroke="#2b7061" stroke-width="4"/>'],
  snail: [54, 40, '<path d="M4 38C14 30 34 32 50 36 54 30 50 24 46 24 40 26 36 32 30 32H14C8 32 4 34 4 38Z" fill="#a8906a"/><circle cx="22" cy="20" r="16" fill="#6e5a3c"/><path d="M22 20a4 4 0 1 1-4 4 8 8 0 1 1 12 2 12 12 0 1 1-2-17" fill="none" stroke="#c3a56b" stroke-width="2.600"/><path d="M47 24V16M50 26L54 18" stroke="#a8906a" stroke-width="1.800" stroke-linecap="round"/>'],
};
// หน้าปัดนาฬิกาจมน้ำ เดินตามเวลาจริง
FINDS.clock = [140, 150, '<path d="M34 128L22 146M106 128L118 146" stroke="#7c6738" stroke-width="9" stroke-linecap="round"/><path d="M22 44C14 24 34 8 52 20ZM118 44C126 24 106 8 88 20Z" fill="#a58a4d"/><path d="M70 22V10M60 9H80" stroke="#7c6738" stroke-width="6" stroke-linecap="round"/><circle cx="70" cy="84" r="58" fill="#7c6738"/><circle cx="70" cy="84" r="49" fill="#e6dcc2"/><path d="M70 41V50M70 118V127M27 84H36M104 84H113" stroke="#54452a" stroke-width="4" stroke-linecap="round"/><path class="hour" d="M70 88V60" stroke="#241d08" stroke-width="6" stroke-linecap="round"/><path class="minute" d="M70 90V48" stroke="#241d08" stroke-width="4" stroke-linecap="round"/><circle cx="70" cy="84" r="5" fill="#d8573a"/><path d="M18 108C34 142 62 146 84 140 58 136 40 124 30 100Z" fill="#2b7061"/>'];
FINDS.trap = [230, 92, '<path d="M8 46C40 6 120 2 176 24L222 8C214 34 214 58 222 84L176 68C120 90 40 86 8 46Z" fill="#6b563f"/><path d="M8 46C40 14 120 8 176 28V64C120 84 40 78 8 46Z" fill="#8a6f4c"/><path d="M34 26C28 40 28 54 34 66M62 15C54 34 54 58 62 77M94 11C86 34 86 60 94 82M126 12C120 34 120 58 126 80M154 18C150 34 150 58 154 74M178 24C174 38 174 54 178 68" fill="none" stroke="#3b3028" stroke-width="4"/><path d="M12 46C60 34 130 34 218 22M12 46C60 46 130 46 216 46M12 46C60 58 130 58 218 72" fill="none" stroke="#b1946a" stroke-width="2.500"/><path d="M40 20q14 6 30-2M150 76q14-4 24-2" stroke="#2b7061" stroke-width="6" stroke-linecap="round" fill="none"/>'];
const weed = (x, h, c, d, slim) => `<svg class="weed" viewBox="0 0 60 200" preserveAspectRatio="none" style="left:${x}%;height:${h}px;width:${h * .3}px;animation-delay:-${d}s"><path fill="${c}" d="${slim ? 'M12 200C4 140 20 100 10 40 26 96 20 150 24 200ZM34 200C30 150 46 120 40 70 56 120 48 160 46 200Z' : 'M24 200C10 170 18 150 8 128 24 136 24 112 14 92 32 100 32 74 24 50 40 66 40 34 40 6 54 40 40 66 54 88 40 92 44 116 56 128 42 134 44 170 38 200Z'}"/></svg>`;

const pic = (n, [w, h, body], width) => `<svg class="${n}" viewBox="0 0 ${w} ${h}" width="${width}" height="${(width * h / w).toFixed(1)}">${body}</svg>`;
const swimmer = ([n, x, y, w, far, sec, left], late, more = '') => `<div class="swim${more}" data-n="${n}" style="left:${x}%;top:${y}%;--far:${far * 100}vw;--sec:${sec}s;animation-delay:-${late}s"><div class="dart"${left ? ' style="scale:-1 1"' : ''}>${pic('fish', ART[n], w)}</div></div>`;
// ปลาหลับก้นบึง เห็นเฉพาะตอนฟ้ามืด: [ชื่อ, ซ้าย %, สูงจากก้น px, กว้าง px, เอียงกี่องศา, หันซ้าย]   ตัวเดียวกันนี้กลางวันว่ายอยู่ข้างบน (ใส่ ' roost' ใน swimmer)
const shutEye = body => body.replace(/<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)" fill="#081317"\/><circle[^>]*\/>/, (m, x, y, r) => `<path d="M${x - r * 1.4} ${y}q${r * 1.4} ${r * 1.7} ${r * 2.8} 0" fill="none" stroke="#081317" stroke-width="1.800" stroke-linecap="round"/>`);
const sleeper = ([n, x, y, w, lean, left], i = 0) => { const [vw, vh, body] = ART[n]; return `<div class="dozer d${i}" style="left:${x}%;bottom:${y}px"><div style="rotate:${lean}deg${left ? ';scale:-1 1' : ''}">${pic('fish', [vw, vh, shutEye(body)], w)}</div><svg class="zz" viewBox="0 0 30 46" width="30" height="46" style="${left ? 'left' : 'right'}:${Math.round(w * .02)}px">${[0, 1, 2].map(k => `<path d="M2 36h7l-7 8h7" style="animation-delay:${k * 1.6 - i * .9}s"/>`).join('')}</svg></div>`; };
const findOf = ([n, x, y, w, wide], i) => `<div class="find f${i}${wide ? ' wide' : ''}" style="left:${x}%;bottom:${y}px">${n === 'lamp' ? '<i class="shine"></i>' : ''}${pic(n, FINDS[n], w)}</div>`;
const streamOf = ([x, y], i) => `<div class="stream" style="left:${x}%;bottom:${y}%">${[0, 1, 2, 3].map(k => `<i style="--s:${5 + (k * 5 + i * 3) % 9}px;left:${(k * 7) % 16}px;animation-delay:-${(k * 2.3 + i * 1.1).toFixed(1)}s"></i>`).join('')}</div>`;
const underPond = host => {
  const rnd = seeded(77), pick = (a, b) => a + (b - a) * rnd();
  const swims = [
    ['minnow', 26, 3, 120, .24, 34], ['red', 58, 6, 118, .32, 46], ['minnow', 72, 15, 96, .2, 41, 1], ['turtle', 8, 24, 118, .1, 58], ['gold', 40, 34, 128, .42, 52, 1], ['betta', 91, 30, 92, .05, 30, 1],
    ['red', 46, 49, 104, .44, 60], ['shrimp', 4, 52, 70, .03, 26], ['minnow', 88, 56, 110, .1, 38, 1], ['gold', 90, 68, 92, .1, 47, 1], ['catfish', 34, 74, 168, .3, 66],
  ].map((f, i) => swimmer(f, (rnd() * f[5]).toFixed(1), i > 8 || i === 6 ? ' roost' : '')).join('');
  const finds = [['boat', 5, 74, 300, 1], ['root', 60, 20, 210], ['jar', 80, 78, 142], ['lamp', 44, 74, 54], ['book', 50.5, 62, 122], ['snail', 33, 50, 42], ['snail', 87, 174, 34]].map(findOf).join('');
  const dots = Array.from({ length: 46 }, (_, i) => `<circle class="${i % 3 ? '' : 'speck'}" style="animation-delay:-${i * .7}s" cx="${pick(0, 100).toFixed(1)}%" cy="${(6 + 92 * rnd() ** .7).toFixed(1)}%" r="${pick(.8, 2.1).toFixed(1)}"/>`).join('');
  const streams = [[12, 22], [31, 60], [84, 20], [66, 48], [95, 70]].map(streamOf).join('');
  const stems = [[3.5, 0], [21, 1], [49, 0], [69, 1], [96.5, 0]].map(([x, f], i) => `<svg class="stem2" viewBox="0 0 40 1000" preserveAspectRatio="none" style="left:${x}%"><path d="${f ? 'M20 0C4 220 36 420 18 640 6 800 24 900 20 1000' : 'M20 0C36 200 6 440 24 660 34 820 16 920 20 1000'}"/></svg><svg class="under-pad" viewBox="0 0 160 40" style="left:${x}%;width:${[150, 110, 170, 120, 150][i]}px"><path d="M2 12C30-2 130-2 158 12 140 24 100 30 80 38 60 30 20 24 2 12Z"/><path d="M80 36L30 10M80 36L58 5M80 36L102 5M80 36L130 10" stroke="#2c6a5e" stroke-width="1.500" fill="none"/></svg>`).join('');
  host.insertAdjacentHTML('afterbegin', `<div class="sea" aria-hidden="true">
    <svg class="wave" viewBox="0 0 1600 26" preserveAspectRatio="none"><path d="M0 14${'q100-13 200 0t200 0'.repeat(4)}V26H0Z"/><path class="crest" d="M0 14${'q100-13 200 0t200 0'.repeat(4)}"/></svg>
    ${[8, 24, 43, 62, 82].map((x, i) => `<i class="ray" style="left:${x}%;width:${[90, 150, 70, 170, 100][i]}px;animation-delay:-${i * 2.4}s"></i>`).join('')}
    ${stems}<svg class="dots">${dots}</svg>${swims}${streams}
    <svg class="mud back" viewBox="0 0 1000 200" preserveAspectRatio="none"><path d="M0 70C120 20 220 60 330 84 450 108 540 40 660 52 780 64 860 20 1000 60V200H0Z"/></svg>
    ${[[2, 190, '#17463f', 1], [17, 230, '#1b5047', 3, 1], [38, 170, '#17463f', 5], [57, 250, '#1b5047', 2, 1], [75, 200, '#17463f', 4], [93, 260, '#1b5047', 6]].map(w => weed(...w)).join('')}
    <svg class="mud" viewBox="0 0 1000 200" preserveAspectRatio="none"><path d="M0 96C90 70 200 84 320 108 430 128 520 92 640 100 770 108 860 74 1000 92V200H0Z"/></svg>${finds}
    <div class="swim" data-n="scholar" style="left:59%;bottom:104px;--far:.6vw;--sec:9s"><div class="dart" style="scale:-1 1">${pic('fish', ART.scholar, 92)}</div></div>
    ${[[-1, 130, '#0e3630', 2], [25, 104, '#0f3b34', 4, 1], [71, 120, '#0e3630', 1, 1], [97, 150, '#0f3b34', 5]].map(w => weed(...w)).join('')}
    ${[['catfish', 13, 24, 172, 4], ['red', 76, 26, 112, 9, 1], ['gold', 91.5, 40, 104, -8, 1]].map(sleeper).join('')}
    <svg class="mud front" viewBox="0 0 1000 200" preserveAspectRatio="none"><path d="M0 150C140 120 240 168 390 158 540 148 640 176 780 160 880 148 940 130 1000 140V200H0Z"/></svg></div>`);
  lively(host, host.querySelector('.sea'), '.quad>div,.goal,.round');
};
// ปลาว่ายหนีเมื่อเมาส์หรือนิ้วเข้าใกล้ แตะน้ำแล้วมีฟองลอยขึ้น   skip: แตะตรงไหนที่ไม่นับว่าแตะน้ำ
const lively = (host, sea, skip, on = () => true) => {
  const busy = new WeakSet();
  let last = 0;
  host.addEventListener('pointermove', e => {
    if (calm.matches || e.timeStamp - last < 120 || !on()) return;
    last = e.timeStamp;
    for (const f of sea.querySelectorAll('.dart')) {
      if (busy.has(f)) continue;
      const r = f.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2;
      if (!r.width || Math.hypot(e.clientX - x, e.clientY - y) > r.width * .5 + 46) continue;
      busy.add(f);
      f.animate([{ easing: 'cubic-bezier(.1,.8,.3,1)' }, { translate: `${x < e.clientX ? -90 : 90}px ${y < e.clientY ? -34 : 34}px`, offset: .3, easing: 'ease-in-out' }, {}], { duration: 2600 }).onfinish = () => busy.delete(f);
    }
  });
  host.addEventListener('pointerdown', e => {
    if (calm.matches || !on() || e.target.closest?.(skip) || sea.querySelectorAll('.pop').length > 30) return;
    const r = sea.getBoundingClientRect();
    for (let i = 0; i < 6; i++) {
      const b = document.createElement('i'), s = 5 + Math.random() * 9;
      b.className = 'pop'; b.style.cssText = `left:${e.clientX - r.x - s / 2}px;top:${e.clientY - r.y - s / 2}px;--s:${s}px`; sea.append(b);
      b.animate([{ transform: 'scale(.2)', opacity: 0 }, { opacity: .9, offset: .15 }, { transform: `translate(${Math.random() * 60 - 30}px,${-90 - Math.random() * 110}px)`, opacity: 0 }], { duration: 1300 + Math.random() * 900, delay: i * 60, easing: 'ease-out', fill: 'both' }).onfinish = () => b.remove();
    }
  });
};
