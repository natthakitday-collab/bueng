// ฟ้าเหนือบึง: กลางวัน กลางคืน หรือตามเวลาจริง และพระจันทร์ตามข้างขึ้นข้างแรมจริง
// โหลดใน <head> ก่อนวาดหน้า หน้าเว็บจะได้ไม่กะพริบเปลี่ยนสี   สีของกลางวันอยู่ใน day.css
const Sky = (() => {
  const KEY = 'bueng-sky', DAY = 864e5, root = document.documentElement, rad = Math.PI / 180, sin = d => Math.sin(d * rad), cos = d => Math.cos(d * rad), changed = [];
  const mode = () => { try { const m = localStorage.getItem(KEY); return ['day', 'night'].includes(m) ? m : 'real'; } catch { return trial ?? 'real'; } };
  let trial = null, face = '';

  // ตะวันขึ้นและตกที่กรุงเทพฯ ของวันนั้น คลาดเคลื่อนไม่เกิน 2 นาที
  const sun = (ms = Date.now()) => {
    const n = Math.floor((ms + 7 * 36e5) / DAY) - 10957, m = 357.5291 + .98560028 * n, far = m + 1.9148 * sin(m) + .02 * sin(2 * m) + 282.9372, up = sin(far) * .39782, half = Math.acos((-.01454 - sin(13.75) * up) / (cos(13.75) * Math.sqrt(1 - up * up))) / rad / 360;
    const noon = Date.UTC(2000, 0, 1, 12) + (n - 100.5 / 360 + .0053 * sin(m) - .0069 * sin(2 * far)) * DAY;
    return { rise: noon - half * DAY, noon, set: noon + half * DAY };
  };
  // 0 เดือนมืด .5 เต็มดวง   คลาดเคลื่อนไม่เกิน 2 ชั่วโมง
  const phase = ms => {
    const t = (ms / DAY + 2440587.5 - 2451545) / 36525, d = 297.8502 + 445267.1115 * t, m = 357.5291 + 35999.0503 * t, k = 134.9634 + 477198.8676 * t;
    return ((d + 6.289 * sin(k) - 2.1 * sin(m) + 1.274 * sin(2 * d - k) + .658 * sin(2 * d) - .214 * sin(2 * k) - .11 * sin(d)) / 360 % 1 + 1) % 1;
  };
  const nextPhase = (want, from = Date.now()) => { // ครั้งต่อไปที่ดวงจันทร์ถึงเสี้ยวนั้น
    const gap = ms => ((phase(ms) - want) % 1 + 1.5) % 1 - .5;
    let a = from;
    while (!(gap(a) < 0 && gap(a + 36e5 * 6) >= 0 && gap(a) > -.1)) a += 36e5 * 6;
    let b = a + 36e5 * 6;
    while (b - a > 6e4) { const c = (a + b) / 2; if (gap(c) < 0) a = c; else b = c; }
    return b;
  };
  // จันทรุปราคาที่มองเห็นจากไทย ตอนเงาโลกบังดวง: [วันเวลาที่มืดสุดตามเวลาไทย, นาทีจากเริ่มถึงมืดสุด, ส่วนที่ถูกบัง (1 = ทั้งดวง)]
  const RAHU = [['2028-07-07T01:19', 71, .33], ['2028-12-31T23:51', 104, 1], ['2029-12-21T05:41', 107, 1], ['2030-06-16T01:33', 72, .47], ['2032-04-25T22:13', 106, 1], ['2032-10-19T02:02', 98, 1], ['2033-04-15T02:12', 108, 1], ['2033-10-08T17:55', 101, 1], ['2036-02-12T05:11', 101, 1], ['2037-01-31T21:00', 99, 1], ['2039-06-07T01:53', 90, .93], ['2039-11-30T23:55', 103, .98], ['2040-05-26T18:44', 105, 1], ['2040-11-19T02:03', 110, 1], ['2043-03-25T21:30', 108, 1], ['2044-03-14T02:37', 104, 1], ['2044-09-07T18:19', 103, 1]]
    .map(([at, half, part]) => { const peak = Date.parse(at + ':00+07:00'); return { peak, from: peak - half * 6e4, to: peak + half * 6e4, part }; });
  const nightOf = ms => Math.floor((ms + 7 * 36e5 - DAY / 2) / DAY); // คืนเดียวกันนับจากเที่ยงถึงเที่ยง
  const rahu = (ms = Date.now()) => RAHU.find(e => nightOf(e.peak) === nightOf(ms));
  const nextRahu = (ms = Date.now()) => RAHU.find(e => e.to > ms);

  let faces = 0;
  const moon = (r, ms = Date.now(), e = rahu(ms)) => { // e = ราหู: วาดเงาโลกสีแดงทับ บังมากน้อยตามจริง
    if (e) {
      const id = 'rahu' + ++faces, big = r * 2.6, off = e.part === 1 ? r * 1.15 : big + r - 2 * r * e.part ** .85;
      return `<defs><radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${(-off * .8).toFixed(1)}" cy="${(off * .6).toFixed(1)}" r="${big.toFixed(1)}"><stop offset="0" stop-color="#5a1712"/><stop offset=".55" stop-color="#94291c"/><stop offset=".9" stop-color="#d24d30"/><stop offset=".98" stop-color="#e87c4f"/><stop offset="1" stop-color="#f3a274"/></radialGradient></defs><circle r="${r}" fill="url(#${id})"/><g fill="#3a0d0a" opacity=".16"><circle cx="${-.32 * r}" cy="${-.28 * r}" r="${.24 * r}"/><circle cx="${.22 * r}" cy="${.12 * r}" r="${.3 * r}"/><circle cx="${-.2 * r}" cy="${.48 * r}" r="${.15 * r}"/></g>`;
    }
    const f = phase(ms), flip = f > .5, g = flip ? 1 - f : f, rx = (Math.abs(Math.cos(2 * Math.PI * g)) * r).toFixed(2);
    return `<path transform="scale(${flip ? -1 : 1} 1)" d="M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${rx} ${r} 0 0 ${g > .25 ? 1 : 0} 0 ${-r}Z" fill="#f6e6b4"/>`;
  };
  const luna = r => `<g class="luna" data-r="${r}">${moon(r)}</g>`;

  const now = (ms = Date.now()) => { const m = trial ?? mode(); if (m !== 'real') return { m, day: m === 'day', gold: false }; const s = sun(ms), day = ms > s.rise && ms < s.set; return { m, day, gold: day && Math.min(ms - s.rise, s.set - ms) < 45 * 6e4, s }; };
  const paint = () => { // เรียกบ่อยได้ เปลี่ยนเฉพาะตอนที่ฟ้าเปลี่ยนจริง
    const { day, gold } = now(), was = root.classList.contains('bright'), shape = Math.round(phase(Date.now()) * 200) + (rahu() ? 'r' : '');
    root.classList.toggle('bright', day); root.classList.toggle('golden', gold); root.classList.toggle('rahu', !!rahu());
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', day ? '#eef6f3' : '#0c1b20');
    if (shape !== face) { face = shape; for (const g of document.querySelectorAll('.luna')) g.innerHTML = moon(+g.dataset.r); }
    if (day !== was) for (const f of changed) f(day);
  };
  const set = m => { try { m === 'real' ? localStorage.removeItem(KEY) : localStorage.setItem(KEY, m); } catch { trial = m; } paint(); };
  paint();
  setInterval(() => { if (!document.hidden) paint(); }, 30e3);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) paint(); });
  addEventListener('storage', e => { if (e.key === KEY) paint(); }); // เปิดไว้หลายแท็บ เปลี่ยนพร้อมกัน
  return { mode, set, now, sun, phase, nextPhase, rahu, nextRahu, moon, luna, paint, RAHU, onChange: f => changed.push(f) };
})();

// หน้าต่างเลือกโหมดฟ้า เปิดจากปุ่มบนแถบบน
const openSky = () => {
  const when = (ms, o) => new Intl.DateTimeFormat('th-TH', { timeZone: 'Asia/Bangkok', ...o }).format(ms), clock = ms => when(ms, { hour: '2-digit', minute: '2-digit', hour12: false }), date = ms => when(ms, { day: 'numeric', month: 'short', year: 'numeric' });
  const palm = '<path d="M0 0C1-9 3-15 5-20l1.500 .3C3.500-14 2-8 2 0ZM5.500-20C-1-24-7-23-10-18-5-20 0-20 5.500-19ZM5.500-20C1-27-3-29-8-28-3-26 1-24 5.500-19ZM5.500-20C8-27 13-29 17-27 12-26 9-23 5.500-19ZM5.500-20C12-23 18-21 20-16 15-19 10-19 5.500-19Z"/>';
  const half = (day, clip = '') => `<g${clip}><rect width="120" height="76" fill="${day ? '#a9ddea' : '#12303a'}"/><rect y="20" width="120" height="30" fill="${day ? '#fbeecb' : '#2a5a60'}" opacity=".55"/>${day ? '<circle cx="34" cy="21" r="10" fill="#ffd45e"/><path d="M68 18q5-7 11-3 7-3 9 4h-21Z" fill="#fff"/>' : '<g fill="#f1ebdc"><circle cx="66" cy="10" r="1"/><circle cx="104" cy="16" r="1"/><circle cx="76" cy="26" r=".9"/></g><g transform="translate(88 20)"><path d="M0-9A9 9 0 1 1-6 7 9 9 0 0 0 0-9Z" fill="#f6e6b4"/></g>'}<path d="M0 44Q30 34 60 42T120 38V52H0Z" fill="${day ? '#7dbd9b' : '#0f2c32'}"/><g transform="translate(20 46)" fill="${day ? '#3f8a68' : '#081f24'}">${palm}</g><rect y="49" width="120" height="27" fill="${day ? '#5fbcc0' : '#17383f'}"/><path d="M52 62C46 57 47 50 60 45 73 50 74 57 68 62Z" fill="#ff93a8"/><path d="M53 62C52 55 55 50 60 46 65 50 68 55 67 62Z" fill="#ffc3cc"/><ellipse cx="60" cy="63" rx="20" ry="4" fill="${day ? '#3f9a76' : '#2b7061'}"/></g>`;
  const pics = { day: half(true), night: half(false), real: `<defs><clipPath id="skyA"><path d="M0 0H72L48 76H0Z"/></clipPath><clipPath id="skyB"><path d="M72 0H120V76H48Z"/></clipPath></defs>${half(true, ' clip-path="url(#skyA)"')}${half(false, ' clip-path="url(#skyB)"')}` };
  const says = h('p', { class: 'when', role: 'status' }), box = h('fieldset', { class: 'skies' }, h('legend', {}, 'ตอนนี้ให้บึงเป็น')), t = Date.now();
  box.insertAdjacentHTML('beforeend', [['day', 'กลางวัน'], ['night', 'กลางคืน'], ['real', 'ตามเวลาจริง']].map(([k, name]) => `<label><input type="radio" name="sky" id="sky-${k}" value="${k}"${Sky.mode() === k ? ' checked' : ''}><svg viewBox="0 0 120 76" aria-hidden="true">${pics[k]}</svg><span>${name}</span></label>`).join(''));
  const tell = () => { const s = Sky.sun(); says.textContent = Sky.mode() === 'real' ? `วันนี้สว่าง ${clock(s.rise)} น. มืด ${clock(s.set)} น. ตามดวงอาทิตย์ที่กรุงเทพฯ บึงเปลี่ยนให้เอง` : 'ค้างแบบนี้ไว้จนกว่าจะเลือกใหม่ จำเฉพาะเครื่องนี้'; };
  box.onchange = e => swap(() => { Sky.set(e.target.value); tell(); });

  const f = Sky.phase(t), lit = Math.round((1 - Math.cos(2 * Math.PI * f)) * 50), full = Sky.nextPhase(.5, t), dark = Sky.nextPhase(0, t), e = Sky.nextRahu(t), tonight = Sky.rahu(t);
  const name = tonight ? 'คืนนี้ราหูอมจันทร์' : lit >= 99 ? 'คืนนี้พระจันทร์เต็มดวง' : lit <= 1 ? 'คืนนี้เดือนมืด' : `คืนนี้ข้าง${f < .5 ? 'ขึ้น' : 'แรม'} สว่าง ${lit}%`;
  const face = h('div', { class: 'moonpic', 'aria-hidden': 'true' }), head = h('h3', {}, name), note = h('ul', { class: 'when' }), look = h('button', { type: 'button', class: 'small', id: 'rahu-look' });
  let red = !!tonight;
  const show = () => {
    const x = tonight ?? e;
    face.innerHTML = `<svg viewBox="-60 -60 120 120"><g fill="#f1ebdc"><circle cx="-46" cy="-34" r="1"/><circle cx="44" cy="-44" r="1.200"/><circle cx="50" cy="30" r=".9"/><circle cx="-40" cy="42" r="1.100"/></g><circle r="38" fill="#0f262c"/>${Sky.moon(38, red && x ? x.peak : t, red ? x : null)}</svg>`;
    head.textContent = red && !tonight ? 'พระจันทร์คืนราหู' : name;
    look.textContent = red ? 'กลับไปดูคืนนี้' : 'ดูพระจันทร์คืนราหู'; look.hidden = !e || !!tonight;
    const eve = x && when(x.from - 432e5, { day: 'numeric', month: 'short' }), late = x && !date(x.from).startsWith(eve); // หลังเที่ยงคืนนับเป็นคืนของวันก่อน
    note.replaceChildren(...(red && x ? [late ? `คืนวันที่ ${eve} เข้าวันที่ ${date(x.from)}` : `คืนวันที่ ${date(x.from)}`, `เงาโลกบัง${x.part === 1 ? 'ทั้งดวง' : 'บางส่วน'} ${clock(x.from)} ถึง ${clock(x.to)} น.`, `มืดสุด ${clock(x.peak)} น.`] : [`เต็มดวง ${date(full)}`, `เดือนมืด ${date(dark)}`, e && `ราหูครั้งต่อไปที่เห็นจากไทย ${date(e.from)}`]).filter(Boolean).map(line => h('li', {}, line)));
  };
  look.onclick = () => { red = !red; show(); };
  show(); tell();
  sheet('ฟ้าเหนือบึง', [box, says, h('div', { class: 'moonbox' }, face, h('div', {}, head, note, look))], { id: 'sky-sheet' });
};
