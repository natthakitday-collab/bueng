// ซานตาว่ายน้ำอยู่ท้ายบึงในหน้าหลัก ลากถุงของขวัญมาบนใบบัว กดแล้วของขวัญกระเด็นออกมาลอยน้ำ   ถ้าหมดเทศกาลแล้ว เอาบรรทัด santa.js ใน index.html ออกได้เลย
const lane = document.createElement('div');
lane.className = 'lane';
{
  const arm = (cls, red, more = '') => `<g class="stroke ${cls}"><path d="M137 60Q152 40 166 37" stroke="${red}" stroke-width="12" stroke-linecap="round" fill="none"/><path d="M163 32L167 43" stroke="#f1ebdc" stroke-width="6" stroke-linecap="round"/><circle cx="173" cy="36" r="6" fill="#2b7061"/>${more}</g>`;
  lane.innerHTML = `<div class="lap"><button id="santa" type="button" aria-label="ซานตากำลังว่ายน้ำ กดรับของขวัญ"><svg viewBox="0 0 200 78" aria-hidden="true">
    <g class="float"><ellipse cx="34" cy="75" rx="34" ry="7" fill="#2b7061"/>
      <g class="sack"><rect x="20" y="24" width="13" height="13" rx="2" fill="#5285f8" transform="rotate(-12 26 30)"/><path d="M26 23L29 37" stroke="#f1ebdc" stroke-width="3"/><rect x="34" y="25" width="12" height="12" rx="2" fill="#f0c551" transform="rotate(14 40 31)"/><path d="M42 24L38 38" stroke="#b9486a" stroke-width="3"/>
      <path d="M12 74C4 54 14 42 25 38L22 33H48L45 38C58 43 66 58 57 74Z" fill="#8a5a3c"/><path d="M12 74C4 54 14 42 25 38 18 50 18 62 24 74Z" fill="#6f452d"/><path d="M23 38Q35 43 47 38" stroke="#f6e6b4" stroke-width="3.500" fill="none" stroke-linecap="round"/><path d="M37 52l3 6 6.500.900-4.700 4.500 1.100 6.400L37 66.800l-5.900 3 1.100-6.400-4.700-4.500 6.500-.900Z" fill="#f6e6b4"/></g></g>
    <path class="rope" d="M52 62Q74 74 96 62" stroke="#d9b56a" stroke-width="2" fill="none"/>
    <g class="kick"><path d="M88 74C84 66 78 64 72 66L74 78H92Z" fill="#23272c"/></g>
    <g class="sbody">${arm('far', '#97262b')}
      <path d="M84 80C84 60 104 48 126 53 142 56 150 66 152 80Z" fill="#d63b3f"/><path d="M103 53C99 60 98 70 99 80" stroke="#23272c" stroke-width="8" fill="none"/><rect x="95" y="61" width="9" height="9" rx="2" fill="none" stroke="#f0c551" stroke-width="2.500"/>
      <circle cx="158" cy="52" r="14.500" fill="#e8b591"/><path d="M143 53C140 68 150 79 162 77 173 75 178 66 174 57 170 62 164 59 160 61 153 63 147 60 143 53Z" fill="#f7f3e8"/><path d="M160 60Q167 55 175 60 168 65 160 60Z" fill="#fff"/><circle cx="173" cy="54" r="3.400" fill="#de8468"/><path class="blink" d="M165.500 48v2.500" stroke="#23272c" stroke-width="2.800" stroke-linecap="round"/><path d="M162 44.500q3.500-2 6.500 0" stroke="#fff" stroke-width="2.200" stroke-linecap="round" fill="none"/>
      <g class="cap2"><path d="M144 44C140 26 128 24 121 34 130 16 160 14 172 41Z" fill="#d63b3f"/><circle cx="121" cy="35" r="5.500" fill="#fff"/></g><rect x="141" y="38" width="35" height="8.500" rx="4.200" fill="#fff" transform="rotate(-5 158 42)"/>
      ${arm('near', '#e14a4d')}</g>
    <g class="foam" fill="none" stroke="#cfe9e4" stroke-width="2" stroke-linecap="round"><path d="M70 76q8-4 16 0t16 0 16 0 16 0 16 0 16 0 16 0"/><path d="M2 77q8-3 16 0t16 0 16 0 14 0" opacity=".6"/></g>
    <g class="spray" fill="#cfe9e4"><circle cx="78" cy="66" r="2.200"/><circle cx="70" cy="68" r="1.600"/><circle cx="84" cy="62" r="1.500"/></g></svg></button></div>`;
}
$('hero').querySelector('.over').before(lane);
const WRAPS = [['#d63b3f', '#f6e6b4'], ['#2f8f6b', '#ffc3cc'], ['#5285f8', '#f1ebdc'], ['#f0c551', '#b9486a'], ['#9e6de7', '#f6e6b4']], CHEERS = ['โฮ่ โฮ่ โฮ่', 'เอาไปเลย ของขวัญ', 'อ่านหนังสือกันเก่งมาก', 'น้ำเย็นแต่ใจอุ่น', 'พักบ้างนะเด็ก ๆ'];
// จอเตี้ยปุ่มจะลงมาชิดผิวน้ำ ให้ซานตาว่ายต่ำลงหน่อย จะได้ไม่ลอดหลังปุ่ม
new ResizeObserver(() => { const H = lane.clientHeight; if (H) lane.style.setProperty('--low', Math.max(0, Math.min(46, $('hero').querySelector('.over .btns').getBoundingClientRect().bottom - lane.getBoundingClientRect().y + 72 - H * .45 - 32)) + 'px'); }).observe(lane);
let gave = 0;
const giftArt = ([box, tie]) => `<svg viewBox="0 0 48 50" aria-hidden="true"><path d="M7 20H41V46a3 3 0 0 1-3 3H10a3 3 0 0 1-3-3Z" fill="${box}"/><path d="M7 20H41V25H7Z" fill="#0003"/><rect x="4" y="13" width="40" height="9" rx="2.500" fill="${box}"/><path d="M24 13V49M4 17.500H44" stroke="${tie}" stroke-width="5"/><path d="M24 13C14 14 9 9 12 5 16 1 23 6 24 13 25 6 32 1 36 5 39 9 34 14 24 13Z" fill="none" stroke="${tie}" stroke-width="3.500" stroke-linejoin="round"/></svg>`;
const toss = (from, to, i) => { // ลอยขึ้นเป็นโค้ง ตกน้ำ ลอยอยู่พักหนึ่งแล้วค่อยจม
  const g = document.createElement('i'), up = document.createElement('i'), H = lane.clientHeight, size = 26 + 26 * (to.y / H), still = calm.matches;
  g.className = 'gift'; g.style.cssText = `left:${to.x}px;top:${to.y}px;width:${size}px;margin:${-size}px 0 0 ${-size / 2}px`;
  up.innerHTML = giftArt(WRAPS[(gave + i) % WRAPS.length]); g.append(up); lane.append(g);
  const sink = () => { if (calm.matches) return g.remove(); up.animate([{}, { transform: 'translateY(55%) rotate(12deg)', opacity: 0 }], { duration: 1100, easing: 'ease-in', fill: 'forwards' }).onfinish = () => g.remove(); };
  setTimeout(sink, 5200 + i * 350);
  if (still) return;
  const time = 900 + i * 110, peak = Math.min(from.y, to.y) - 60 - Math.random() * 50;
  g.animate([{ transform: `translateX(${from.x - to.x}px)` }, { transform: 'none' }], { duration: time });
  up.animate([{ transform: `translateY(${from.y - to.y}px) scale(.3) rotate(0)`, easing: 'cubic-bezier(.2,.7,.5,1)' }, { transform: `translateY(${peak - to.y}px) scale(1) rotate(${i % 2 ? 200 : -200}deg)`, offset: .42, easing: 'cubic-bezier(.5,0,.8,.4)' }, { transform: `rotate(${i % 2 ? 360 : -360}deg)` }], { duration: time }).onfinish = () => {
    const r = lane.getBoundingClientRect();
    hero.ringAt(r.x + to.x, r.y + to.y, .7);
    up.classList.add('afloat');
  };
};
$('santa').onclick = () => {
  if (lane.querySelectorAll('.gift').length > 11) return;
  const r = lane.getBoundingClientRect(), s = $('santa').getBoundingClientRect(), left = lane.querySelector('.lap').getBoundingClientRect(), back = new DOMMatrix(getComputedStyle(lane.querySelector('.lap')).transform).a < 0;
  const from = { x: left.x - r.x + left.width * (back ? .82 : .18), y: s.y - r.y + 10 }, mid = left.x - r.x + left.width / 2, reach = Math.min(300, r.width * .34), low = s.bottom - r.y + 44, deep = r.height - 78 - low;
  const n = 3 + gave % 2;
  for (let i = 0; i < n; i++) toss(from, { x: Math.max(30, Math.min(r.width - 30, mid + (i / (n - 1) * 2 - 1) * reach + (Math.random() - .5) * 40)), y: low + deep * ((i * .37 + Math.random() * .3) % 1) }, i);
  lane.querySelector('.hoho')?.remove();
  const say = document.createElement('span');
  say.className = 'hoho'; say.setAttribute('role', 'status'); say.textContent = CHEERS[gave++ % CHEERS.length];
  lane.append(say);
  const w = say.offsetWidth, tall = say.offsetHeight, keys = $('hero').querySelector('.over .btns').getBoundingClientRect();
  let x = Math.max(6, Math.min(r.width - w - 6, mid - w / 2)), y = s.y - r.y - tall - 6;
  if (y < keys.bottom - r.y + 4 && x < keys.right - r.x + 8 && x + w > keys.left - r.x - 8) { // ข้างบนติดปุ่ม ย้ายไปพูดข้างหน้าแทน
    const sides = [s.right - r.x + 8, s.left - r.x - w - 8].filter(v => v > 6 && v + w < r.width - 6);
    if (back) sides.sort((a, b) => a - b);
    y = Math.max(s.y - r.y + 10, keys.bottom - r.y + 5);
    if (sides.length) x = sides[0]; else y = s.bottom - r.y + 8; // จอแคบ ไม่มีที่ข้าง ๆ พูดข้างล่าง
  }
  say.style.cssText = `left:${x}px;top:${y}px`;
  setTimeout(() => say.remove(), 2400);
  if (!calm.matches) {
    lane.querySelector('.sbody').animate([{}, { transform: 'translateY(-12px) rotate(-7deg)', offset: .35 }, {}], { duration: 720, easing: 'cubic-bezier(.3,1.4,.5,1)' });
    lane.querySelector('.sack').animate([{}, { transform: 'scale(1.16,.82)', offset: .2 }, { transform: 'scale(.9,1.16)', offset: .45 }, {}], { duration: 620, easing: 'ease-out' });
  }
};
