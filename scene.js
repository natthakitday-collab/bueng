// ฉากหลังของแต่ละหน้า เมนูยิ่งอยู่ล่าง หน้านั้นยิ่งอยู่ลึก: ปฏิทินอยู่ใต้ผิวน้ำ ประวัติอยู่ก้นบึง
// กลางจอมืดกว่าสองข้างเสมอ ตัวหนังสือจึงอ่านง่ายแม้ปลาว่ายผ่าน
/* ก้านบัว: [ซ้าย %, สูงเป็น % ของจอ, สี, ทรง, บาน 0-1, ขนาดดอก, เอน] */
const stalk = ([x, tall, hue, form, bloom, size, lean], i, id = '') => {
  const mid = 60 + lean, z = size / 100;
  return `<div class="stalk${id ? ' mine' : ''}" ${id} style="left:${x}%;height:${tall}vh;animation-delay:-${i * 1.7}s"><svg class="rod2" viewBox="0 0 120 1000" preserveAspectRatio="none"><path d="M${60 - lean * .6} 1000C${mid + 24} 720 ${mid - 34} 380 60 0"/></svg><svg class="bud${id ? '' : ' nap'}" viewBox="-60 -70 120 90" style="width:${120 * z}px;margin-left:${-60 * z}px;top:${-66 * z}px">${lotusArt(bloom, hue, form, { top: true, few: !id })}</svg></div>`;
};
const padsUnder = list => list.map(([x, w]) => `<svg class="under-pad" viewBox="0 0 160 40" style="left:${x}%;width:${w}px"><path d="M2 12C30-2 130-2 158 12 140 24 100 30 80 38 60 30 20 24 2 12Z"/><path d="M80 36L30 10M80 36L58 5M80 36L102 5M80 36L130 10" stroke="#2c6a5e" stroke-width="1.500" fill="none"/></svg>`).join('');
const raysOf = list => list.map(([x, w], i) => `<i class="ray" style="left:${x}%;width:${w}px;animation-delay:-${i * 2.4}s"></i>`).join('');
const bed = `<svg class="mud back" viewBox="0 0 1000 200" preserveAspectRatio="none"><path d="M0 70C120 20 220 60 330 84 450 108 540 40 660 52 780 64 860 20 1000 60V200H0Z"/></svg>`, bedFront = `<svg class="mud front" viewBox="0 0 1000 200" preserveAspectRatio="none"><path d="M0 110C140 60 240 128 390 118 540 108 640 136 780 120 880 108 940 70 1000 84V200H0Z"/></svg>`;
const weeds = list => list.map(w => weed(...w)).join('');
const far = `<svg class="shoal" viewBox="0 0 400 120">${[[20, 40], [70, 18], [96, 66], [150, 34], [184, 80], [236, 50], [290, 26], [318, 74]].map(([x, y]) => `<path transform="translate(${x} ${y})" d="M0 2L14 11C26 0 48 0 60 13 48 25 26 25 14 15L0 24 6 13Z"/>`).join('')}</svg>`; // ฝูงปลาไกล ๆ เห็นเป็นเงา

const SCENES = {
  work: () => `<div class="moonlit"><svg viewBox="-60 -60 120 120"><circle r="44" fill="#173f47"/>${Sky.luna(44)}${SUN}</svg></div>${raysOf([[4, 120], [15, 70], [77, 90], [88, 170]])}
    ${padsUnder([[3, 170], [15, 120], [30, 90], [71, 100], [84, 150], [97, 180]])}${far}
    ${[[5, 58, 0, 0, .34, 118, 14], [11.5, 38, 9, 3, .18, 92, -18], [18, 24, 11, 1, .5, 78, 10], [84, 30, 7, 2, .3, 84, -12], [90, 50, 0, 4, .22, 104, 16], [96, 34, 10, 0, .42, 90, -10]].map((s, i) => stalk(s, i)).join('')}
    ${[['minnow', 6, 26, 120, .07, 30], ['red', 13, 62, 118, .06, 38], ['gold', 86, 40, 116, .06, 44, 1], ['minnow', 80, 74, 104, .08, 34, 1]].map((f, i) => swimmer(f, i * 7)).join('')}
    ${weeds([[-1, 260, '#14463f', 2], [3, 190, '#1b5047', 4, 1], [23, 150, '#14463f', 1], [77, 170, '#14463f', 3, 1], [94, 230, '#1b5047', 5], [98, 280, '#14463f', 2]])}${[[9, 8], [92, 14]].map(streamOf).join('')}`,
  quiz: () => `${raysOf([[7, 100], [86, 130]])}${far}
    ${[[4, 44, 11, 1, .2, 88, 12], [95, 52, 9, 0, .28, 100, -14], [88, 34, 0, 3, .16, 76, 10]].map((s, i) => stalk(s, i)).join('')}
    ${[['betta', 7, 38, 108, .04, 40], ['minnow', 84, 24, 116, .07, 36, 1]].map((f, i) => swimmer(f, i * 9, i ? '' : ' roost')).join('')}
    ${bed}${weeds([[-1, 210, '#17463f', 2], [16, 160, '#1b5047', 4, 1], [80, 170, '#17463f', 3], [96, 240, '#1b5047', 1, 1]])}
    <div class="find f4" style="left:5%;bottom:84px">${pic('book', FINDS.book, 120)}</div><div class="swim" data-n="scholar" style="left:6%;top:calc(100% - 250px);--far:.6vw;--sec:9s"><div class="dart">${pic('fish', ART.scholar, 104)}</div></div>${sleeper(['betta', 88, 30, 104, 12, 1])}${bedFront}${[[14, 10], [90, 12]].map(streamOf).join('')}`,
  cards: () => `${raysOf([[10, 80], [82, 90]])}${far}
    ${[[6, 34, 10, 4, .3, 86, 12], [93, 42, 7, 0, .24, 94, -12]].map((s, i) => stalk(s, i)).join('')}
    ${[['betta', 85, 34, 116, .04, 36, 1], ['shrimp', 7, 58, 84, .03, 26], ['minnow', 5, 28, 112, .07, 33], ['shrimp', 88, 70, 70, .03, 31, 1]].map((f, i) => swimmer(f, i * 8, i ? '' : ' roost')).join('')}
    ${bed}${weeds([[-1, 300, '#17463f', 2], [4, 210, '#1b5047', 5, 1], [11, 260, '#14463f', 1], [19, 150, '#1b5047', 3, 1], [79, 170, '#17463f', 4], [86, 250, '#1b5047', 2, 1], [92, 200, '#14463f', 6], [97, 310, '#17463f', 1]])}
    <div class="find" style="left:9%;bottom:44px">${pic('snail', FINDS.snail, 52)}</div>${sleeper(['betta', 86, 30, 108, 12, 1])}${bedFront}${[[3, 14], [95, 10]].map(streamOf).join('')}`,
  read: () => `${raysOf([[12, 70]])}${far}
    ${[[4, 40, 9, 3, .2, 84, 12], [15.5, 33, 11, 1, .3, 76, -10]].map((s, i) => stalk(s, i)).join('')}${stalk([89, 46, me ? people.get(me.uid)?.v.hue ?? 0 : 0, me ? people.get(me.uid)?.v.form ?? 0 : 0, .12, 190, -16], 2, 'id="scene-mine"')}
    ${[['turtle', 6, 34, 132, .05, 54], ['minnow', 82, 22, 108, .06, 38, 1], ['gold', 9, 66, 112, .05, 46]].map((f, i) => swimmer(f, i * 11, i === 2 ? ' roost' : '')).join('')}
    ${bed}${weeds([[-1, 220, '#17463f', 2], [18, 140, '#1b5047', 4, 1], [80, 160, '#17463f', 3, 1], [97, 210, '#1b5047', 1]])}
    <div class="find f3" id="scene-clock" style="left:4%;bottom:78px">${pic('clock', FINDS.clock, 118)}</div>${sleeper(['gold', 14, 30, 112, 9])}${bedFront}${[[11, 12], [84, 14], [95, 40]].map(streamOf).join('')}`,
  log: () => `${far}${[['catfish', 78, 60, 170, .08, 62, 1], ['turtle', 5, 30, 110, .04, 58], ['minnow', 86, 30, 100, .06, 41, 1]].map((f, i) => swimmer(f, i * 13, i ? '' : ' roost')).join('')}
    ${bed}${weeds([[-1, 200, '#17463f', 2], [19, 150, '#1b5047', 4, 1], [79, 190, '#17463f', 3, 1], [97, 230, '#1b5047', 1]])}
    ${[['boat', 1, 46, 290, 1], ['jar', 88, 48, 140], ['lamp', 80, 44, 56]].map(findOf).join('')}${sleeper(['catfish', 3, 22, 168, 4])}${bedFront}${[[92, 22], [7, 20]].map(streamOf).join('')}`,
  club: () => `${raysOf([[4, 110], [88, 150]])}${padsUnder([[4, 160], [14, 110], [86, 130], [96, 170]])}${far}
    ${[[4, 50, 2, 1, .4, 100, 12], [96, 56, 6, 4, .36, 104, -14]].map((s, i) => stalk(s, i)).join('')}
    ${[['red', 3, 70, 116, .05, 40], ['gold', 88, 34, 112, .05, 47, 1]].map((f, i) => swimmer(f, i * 9, i ? ' roost' : '')).join('')}
    ${bed}${weeds([[-1, 190, '#17463f', 2], [95, 210, '#1b5047', 1, 1]])}<div class="find" style="left:86%;bottom:36px">${pic('trap', FINDS.trap, 210)}</div>${sleeper(['gold', 5, 32, 110, 9])}${bedFront}${[[8, 12]].map(streamOf).join('')}`,
};
const scene = document.createElement('div');
scene.id = 'scene'; scene.className = 'sea'; scene.setAttribute('aria-hidden', 'true');
document.getElementById('app').prepend(scene);
lively(window, scene, 'button,a,input,select,textarea,label,article,dialog,nav,#cal,#table,.set,.round,.task,summary', () => scene.isConnected && !scene.hidden && !document.querySelector('dialog[open]'));
const dress = to => { // เปลี่ยนหน้า = เปลี่ยนฉาก เก็บไว้ทีละฉากเดียว เครื่องจะได้ไม่หนัก
  scene.hidden = !SCENES[to];
  scene.innerHTML = SCENES[to] ? SCENES[to]() + '<i class="veil"></i>' : '';
  growMine(true);
};
let grown = -1, clockAt = '';
const growMine = force => { // หน้าจับเวลา: บัวของคุณข้าง ๆ ค่อย ๆ บานตามเวลาที่อ่าน และนาฬิกาจมน้ำบอกเวลาจริง
  const mine = document.getElementById('scene-mine'), clock = document.getElementById('scene-clock'), d = new Date();
  if (force) { grown = -1; clockAt = ''; }
  if (mine) {
    const b = busy() && S.mode === 'read' ? .12 + progress() * .88 : done || (busy() && S.mode === 'rest') ? 1 : .12, step = Math.round(b * 60) / 60;
    if (step !== grown) { grown = step; mine.querySelector('.bloom').style.setProperty('--b', step); }
  }
  if (clock && clockAt !== d.getHours() + ':' + d.getMinutes()) {
    clockAt = d.getHours() + ':' + d.getMinutes();
    clock.querySelector('.minute').style.rotate = d.getMinutes() * 6 + 'deg'; clock.querySelector('.hour').style.rotate = (d.getHours() % 12 + d.getMinutes() / 60) * 30 + 'deg';
  }
};
