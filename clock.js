// นาฬิกาจมน้ำในหน้าจับเวลา: กดหนึ่งครั้ง เวลาของบึงไปข้างหน้า 1 ชั่วโมง แล้วเลื่อนต่อที่แถบได้ ฟ้า ปลา หมอก และนกเปลี่ยนตาม
// เลื่อนเฉพาะฟ้าของบึงบนเครื่องนี้ ไม่แตะเวลาอ่าน กำหนดส่งงาน หรือประกาศ เปิดเว็บใหม่ก็กลับเวลาจริงเอง
let clockMore = null; // หน้าทดสอบ (lab.js) เพิ่มปุ่มข้ามเวลาอ่านไว้ตรงนี้
const minuteNow = () => { const d = new Date(Sky.time()); return d.getHours() * 60 + d.getMinutes(); };
const partOfDay = m => m < 240 ? 'ดึก' : m < 360 ? 'เช้ามืด' : m < 540 ? 'เช้า' : m < 720 ? 'สาย' : m < 780 ? 'เที่ยง' : m < 960 ? 'บ่าย' : m < 1110 ? 'เย็น' : m < 1320 ? 'ค่ำ' : 'ดึก';
const turnTo = m => { // m = นาทีที่เท่าไรของวันนี้   null = เลิกเลื่อน
  if (m === null) Sky.turn(null); else { const d = new Date(); d.setHours(0, (m + 1440) % 1440, d.getSeconds(), 0); Sky.turn(d - Date.now()); }
  growMine(); hoursTick(); tellClock();
};
const clockBox = h('section', { id: 'dial', hidden: true, 'aria-label': 'เลื่อนเวลาของบึง' },
  h('div', { class: 'dialtop' }, h('b', { id: 'dial-now', role: 'status' }), h('button', { type: 'button', id: 'dial-x', 'aria-label': 'ปิด', onclick: () => { clockBox.hidden = true; } }, '×')),
  h('input', { type: 'range', id: 'dial-at', min: 0, max: 1439, step: 10, 'aria-label': 'เวลาของบึง' }),
  h('div', { class: 'btns' }, h('button', { type: 'button', class: 'small main', id: 'dial-on', onclick: () => leapHour() }, '+1 ชั่วโมง'), h('button', { type: 'button', class: 'small', id: 'dial-back', onclick: () => swap(() => turnTo(null)) }, 'กลับเวลาจริง')),
  h('p', { class: 'when' }, 'เปลี่ยนแค่ฟ้าของบึงในเครื่องนี้ เวลาอ่านและกำหนดส่งงานไม่เปลี่ยน'), h('div', { id: 'dial-more', hidden: true }));
document.body.append(clockBox);
const tellClock = () => {
  if (clockBox.hidden) return;
  const m = minuteNow(), bar = $('dial-at'), s = Sky.sun(), at = ms => { const d = new Date(ms); return ((d.getHours() * 60 + d.getMinutes()) / 14.4).toFixed(1); }, up = +at(s.rise), down = +at(s.set);
  put('dial-now', `${String(m / 60 | 0).padStart(2, '0')}.${String(m % 60).padStart(2, '0')} น. ${partOfDay(m)}`);
  if (document.activeElement !== bar || Math.abs(bar.value - m) > 10) bar.value = m;
  bar.setAttribute('aria-valuetext', $('dial-now').textContent);
  bar.style.setProperty('--sky', `linear-gradient(90deg,#12303a ${up - 5}%,#f0a45c ${up + 1}%,#9ad8ea ${up + 7}%,#9ad8ea ${down - 7}%,#f08a5c ${down - 1}%,#12303a ${down + 5}%)`);
  $('dial-back').disabled = !Sky.turned();
};
$('dial-at').oninput = e => turnTo(+e.target.value);
const openClock = () => { clockBox.hidden = false; const more = clockMore?.(); $('dial-more').hidden = !more; $('dial-more').replaceChildren(...(more ? [more] : [])); tellClock(); };
const leapHour = () => { openClock(); const next = minuteNow() + 60, d = Sky.now(Sky.time() + 36e5).day; d === Sky.now().day ? turnTo(next) : swap(() => turnTo(next)); }; // ฟ้าสลับกลางวันกลางคืนพอดี ให้วงคลื่นกวาดทั้งจอ
TOYS.clock = svg => {
  leapHour();
  if (!calm.matches) svg.animate([0, -9, 9, -7, 6, -3, 0].map(a => ({ transform: `rotate(${a}deg)`, transformOrigin: '50% 92%' })), { duration: 700, easing: 'ease-in-out' });
};
const clockKey = h('button', { type: 'button', class: 'find f3 toykey', id: 'clock-key', 'data-toy': 'clock', 'aria-label': 'นาฬิกาก้นบึง เลื่อนเวลาของบึงไป 1 ชั่วโมง', style: 'left:4%;bottom:78px;width:118px;height:126px' }); // ฉากอยู่หลังเนื้อหา ปุ่มใสนี้ให้คนที่ใช้คีย์บอร์ดกดได้
document.getElementById('scene').after(h('div', { id: 'clock-keys' }, clockKey));
Sky.onChange(tellClock);
setInterval(tellClock, 1000);
