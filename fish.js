// ปลาในบึง: คนละชนิดตามเวลาและอากาศ กลางวันชุดหนึ่ง กลางคืนชุดหนึ่ง ฝนแต่ละแบบมีปลาของตัวเองที่ไม่ซ้ำกับชุดไหน
// ชุดที่ไม่ใช่เวลาตื่น สุ่มบางตัวลงไปนอนก้นบึง กดปลุกได้ แล้วว่ายหนีไปเลย   ปลาฝนมาเฉพาะตอนฝนตก ไม่นอนก้นบึง
Object.assign(ART, {
  // กลางคืน
  knife: [170, 78, `<path class="fin" style="transform-origin:90px 50px" d="M122 54C100 74 52 72 6 40 40 45 80 52 122 54Z" fill="#7b9299"/><path d="M90 12L83 0 97 4 101 12Z" fill="#7b9299"/><path d="M6 40C32 28 58 9 94 10 122 12 146 28 160 39 151 51 134 58 114 56 76 54 40 47 6 40Z" fill="#a9bcc0"/><path d="M34 27C58 11 80 7 96 10 122 13 146 28 158 38 130 29 92 22 34 27Z" fill="#6a828a"/><g fill="#14252b" stroke="#e4efec" stroke-width="1.600"><circle cx="40" cy="42" r="4"/><circle cx="57" cy="45" r="4.600"/><circle cx="75" cy="48" r="4.800"/><circle cx="94" cy="50" r="4.400"/></g><path class="tail" style="transform-origin:112px 42px" d="M112 40C104 36 100 38 96 42 102 46 108 46 112 44Z" fill="#7b9299"/><path d="M150 45q6-1 9-5" fill="none" stroke="#4b6169" stroke-width="1.600" stroke-linecap="round"/>${eye(143, 32, 2.8)}`],
  eel: [214, 60, `<path d="M4 44C24 20 48 18 68 30 88 42 108 44 128 32 146 21 168 15 190 19 204 22 210 28 208 33 204 39 190 40 172 38 154 37 142 45 126 52 104 60 82 54 62 44 44 34 24 34 4 44Z" fill="#6d5a34"/><path d="M50 38C72 52 100 58 126 50 142 44 154 36 172 37 190 39 204 38 208 33 208 44 188 45 172 43 154 42 144 50 128 56 104 63 76 56 50 38Z" fill="#c9a659"/><g fill="#4a3c20"><circle cx="54" cy="32" r="1.800"/><circle cx="76" cy="41" r="1.800"/><circle cx="100" cy="46" r="1.800"/><circle cx="124" cy="42" r="1.800"/><circle cx="150" cy="30" r="1.800"/><circle cx="168" cy="27" r="1.800"/></g><path d="M196 34q7 1 11-1" fill="none" stroke="#4a3c20" stroke-width="1.500" stroke-linecap="round"/>${eye(194, 26, 2.3)}`],
  loach: [122, 62, `<path class="tail" style="transform-origin:26px 32px" d="M26 32C16 18 8 12 2 12 8 22 8 26 9 32 8 38 7 44 2 52 12 50 20 44 26 32Z" fill="#d1573a"/><path d="M58 14C62 4 74 0 84 4 80 8 78 12 78 16Z" fill="#d1573a"/><path d="M22 32C36 15 66 8 90 15 106 20 116 29 119 37 106 47 70 50 46 46 34 43 26 39 22 32Z" fill="#e6b95c"/><path d="M36 22C44 18 48 17 52 16 48 26 48 36 52 47 44 46 40 44 36 42 33 36 33 28 36 22ZM66 12C72 11 78 12 82 13 78 24 78 36 82 48 76 49 70 49 65 48 61 36 61 24 66 12ZM94 16C99 18 103 20 106 23 102 29 101 37 103 43 99 45 96 46 92 47 88 36 89 26 94 16Z" fill="#46331f"/><path class="fin" style="transform-origin:88px 46px" d="M90 46C86 56 78 61 68 60 71 54 76 49 82 46Z" fill="#d1573a"/><path d="M116 34q6 0 5-5M117 38q5 3 4 7M113 41q2 4 0 8" fill="none" stroke="#e6b95c" stroke-width="1.500" stroke-linecap="round"/>${eye(109, 30, 2.2)}`],
  // ฝนตกกลางวัน
  perch: [128, 78, `<path class="tail" style="transform-origin:26px 42px" d="M28 42C16 28 8 26 3 30 6 38 6 46 3 54 10 58 18 54 28 42Z" fill="#8a9a55"/><path d="M38 26L42 11 49 20 55 7 62 16 69 4 76 14 84 5 89 15 98 10 101 24C82 15 58 16 38 26Z" fill="#8a9a55"/><path d="M46 58L50 70 57 62 64 71 70 61 78 66 80 58Z" fill="#8a9a55"/><path d="M24 42C36 19 66 13 92 20 110 26 120 37 122 45 110 60 80 65 54 61 38 57 28 51 24 42Z" fill="#6c7c45"/><path d="M40 52C62 62 96 60 116 50 104 62 78 65 54 61Z" fill="#d6c98a"/><path d="M50 24C46 34 46 46 50 58M62 20C58 32 58 48 62 61M75 18C71 32 71 48 74 62" fill="none" stroke="#4a5830" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="42" r="4" fill="#2f3a1e"/><path d="M96 24C90 34 90 48 97 57" fill="none" stroke="#4a5830" stroke-width="2.200"/><path class="fin" style="transform-origin:84px 46px" d="M88 44C80 50 72 52 66 50 70 44 78 41 86 41Z" fill="#d6c98a"/>${eye(108, 36, 2.8)}<path d="M115 47q5 0 7-3" fill="none" stroke="#4a5830" stroke-width="1.600" stroke-linecap="round"/>`],
  gourami: [126, 100, `<path class="tail" style="transform-origin:26px 44px" d="M28 44C18 30 10 26 3 27 9 36 9 40 9 44 9 50 8 54 3 62 12 62 20 56 28 44Z" fill="#7da9b8"/><path d="M58 16C62 4 76 0 90 6 86 12 84 16 84 19Z" fill="#7da9b8"/><path class="fin" style="transform-origin:70px 66px" d="M96 64C84 82 50 84 30 54 50 64 74 68 96 64Z" fill="#e59a5a"/><path d="M24 44C36 20 66 10 92 20 108 27 118 38 121 45 108 62 84 74 58 70 38 65 28 56 24 44Z" fill="#a9cdd2"/><path d="M40 26C46 36 40 48 46 62M56 18C62 32 54 48 62 68M72 15C78 30 70 48 78 69M88 19C92 30 86 48 92 64" fill="none" stroke="#6f9dac" stroke-width="3" stroke-linecap="round"/><path d="M28 44C56 40 84 40 110 40" fill="none" stroke="#33525f" stroke-width="2.600" stroke-dasharray="7 5" stroke-linecap="round"/><path d="M92 66C84 80 66 86 40 97M96 65C90 82 78 90 60 98" fill="none" stroke="#e59a5a" stroke-width="1.600" stroke-linecap="round"/>${eye(106, 37, 2.8)}<path d="M116 48q4-1 5-4" fill="none" stroke="#33525f" stroke-width="1.500" stroke-linecap="round"/>`],
  // ฝนตกกลางคืน
  snakehead: [206, 68, `<path class="tail" style="transform-origin:30px 36px" d="M32 36C22 20 8 20 3 28 1 34 1 40 4 46 10 54 24 52 32 36Z" fill="#3f4434"/><path d="M52 24C60 8 72 12 82 9 96 5 112 10 124 8 136 6 146 10 150 20Z" fill="#3f4434"/><path d="M58 50C70 66 86 62 100 64 112 66 122 60 126 51Z" fill="#3f4434"/><path d="M28 36C50 22 100 16 146 17 174 18 196 26 203 36 196 48 172 54 144 54 98 55 50 50 28 36Z" fill="#5d6349"/><path d="M52 44C98 54 160 54 200 40 190 50 170 54 144 54 104 55 72 52 52 44Z" fill="#d8cfa6"/><path d="M60 26L70 36 62 45M84 22L95 35 86 47M109 20L120 34 111 48M134 19L145 33 136 48" fill="none" stroke="#30352a" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><path class="fin" style="transform-origin:148px 42px" d="M152 41C144 52 134 58 124 56 128 48 136 41 146 38Z" fill="#8b8a63"/><path d="M186 42q10 0 16-6" fill="none" stroke="#30352a" stroke-width="2" stroke-linecap="round"/>${eye(184, 29, 2.8)}`],
  ray: [200, 92, `<path class="tail" style="transform-origin:78px 46px" d="M80 43C54 36 30 56 2 46 30 62 56 50 80 50Z" fill="#53466f"/><path class="fin" style="transform-origin:120px 40px" d="M76 46C88 26 104 8 126 2 140 10 156 24 190 46Z" fill="#6a5a8c"/><path class="fin" style="transform-origin:120px 52px" d="M76 46C88 66 104 84 126 90 140 82 156 68 190 46Z" fill="#5d4e7e"/><ellipse cx="130" cy="46" rx="56" ry="25" fill="#6a5a8c"/><g fill="none" stroke="#cdbdf2" stroke-width="2.400"><circle cx="104" cy="34" r="5"/><circle cx="126" cy="26" r="4"/><circle cx="104" cy="58" r="5"/><circle cx="126" cy="66" r="4"/><circle cx="120" cy="46" r="6"/><circle cx="143" cy="34" r="3.600"/><circle cx="143" cy="58" r="3.600"/></g><path d="M158 34q5-4 9 0M158 58q5 4 9 0" fill="none" stroke="#3d3355" stroke-width="2"/>${eye(163, 37, 2.7)}${eye(163, 55, 2.7)}`],
  // ฝนกระหน่ำ
  mekong: [270, 104, `<path class="tail" style="transform-origin:46px 50px" d="M50 50C34 26 18 14 4 12 14 28 18 40 18 50 18 62 14 76 4 92 20 88 36 74 50 50Z" fill="#6f818c"/><path d="M130 20C136 4 150-2 164 2 158 10 156 16 158 22Z" fill="#6f818c"/><path d="M76 32C82 24 92 22 98 24 96 28 94 31 94 34Z" fill="#6f818c"/><path d="M42 50C78 22 150 10 208 18 240 24 262 40 264 54 258 74 220 86 170 86 116 86 72 74 42 50Z" fill="#8f9fa8"/><path d="M70 66C120 82 210 82 262 62 252 78 216 86 170 86 128 86 96 78 70 66Z" fill="#e3e9e6"/><path d="M96 32C130 20 176 16 210 22" fill="none" stroke="#a9b7be" stroke-width="4" stroke-linecap="round"/><path class="fin" style="transform-origin:206px 72px" d="M212 70C204 90 188 101 170 101 174 88 186 76 202 68Z" fill="#6f818c"/><path d="M110 82C114 94 126 100 138 98 136 92 134 88 134 85Z" fill="#6f818c"/><path d="M238 68q14 0 25-10" fill="none" stroke="#5a6a74" stroke-width="2.400" stroke-linecap="round"/><path d="M214 30C206 42 206 60 214 74" fill="none" stroke="#74858f" stroke-width="2.600"/>${eye(240, 56, 3.2)}`],
  arowana: [218, 78, `<path class="tail" style="transform-origin:34px 40px" d="M36 40C28 26 16 20 6 22 2 32 2 48 6 58 16 60 28 54 36 40Z" fill="#a33a2c"/><path d="M42 30C48 12 64 6 86 10L92 24Z" fill="#a33a2c"/><path d="M42 50C46 68 66 76 92 70L100 58Z" fill="#a33a2c"/><path d="M30 40C44 28 90 22 140 20 170 19 194 20 212 24 208 40 190 56 160 60 110 64 54 56 30 40Z" fill="#cf7b34"/><path d="M50 50C96 62 150 62 184 48 178 54 170 58 160 60 118 63 78 60 50 50Z" fill="#f3c777"/><g fill="none" stroke="#f3c777" stroke-width="2">${[[58, 40], [76, 37], [94, 35], [112, 34], [130, 33], [148, 33], [67, 49], [85, 47], [103, 46], [121, 45], [139, 45]].map(([x, y]) => `<path d="M${x} ${y - 8}q9 8 0 16"/>`).join('')}</g><path class="fin" style="transform-origin:166px 50px" d="M170 50C164 66 148 74 130 72 138 62 150 53 162 48Z" fill="#a33a2c"/><path d="M194 44L212 24M206 34q8 6 6 14M203 36q3 8-1 14" fill="none" stroke="#7a2c20" stroke-width="1.800" stroke-linecap="round"/><path d="M172 24C166 34 166 46 172 56" fill="none" stroke="#a3582a" stroke-width="2.200"/>${eye(192, 30, 3.2)}`],
});
const FISH_SETS = { day: ['red', 'gold', 'minnow', 'betta'], night: ['catfish', 'knife', 'eel', 'loach'], sun: ['perch', 'gourami'], dusk: ['snakehead', 'ray'], storm: ['mekong', 'arowana'] };
const FISH_NAMES = { red: 'ปลาคาร์ปแดง', gold: 'ปลาคาร์ปทอง', minnow: 'ฝูงปลาซิว', betta: 'ปลากัด', catfish: 'ปลาดุก', knife: 'ปลากราย', eel: 'ปลาไหล', loach: 'ปลาหมู', perch: 'ปลาหมอ', gourami: 'ปลากระดี่', snakehead: 'ปลาช่อน', ray: 'ปลากระเบน', mekong: 'ปลาบึก', arowana: 'ปลาตะพัด' };
const FISH_WIDE = { red: 116, gold: 116, minnow: 114, betta: 100, catfish: 168, knife: 140, eel: 172, loach: 100, perch: 112, gourami: 104, snakehead: 176, ray: 150, mekong: 250, arowana: 184 }; // กว้างปกติของแต่ละชนิด
const awake = () => { const { day, rain } = Sky.now(); return { usual: FISH_SETS[day ? 'day' : 'night'], wet: rain ? FISH_SETS[rain] : [], off: FISH_SETS[day ? 'night' : 'day'] }; };
const mixUp = list => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const anyFish = () => { const { usual, wet } = awake(), all = [...usual, ...wet, ...wet]; return all[Math.random() * all.length | 0]; };

// ใครหลับอยู่บ้าง สุ่มใหม่ทุกครั้งที่กลางวันสลับกับกลางคืน ตัวที่ถูกปลุกแล้วไม่กลับมาจนกว่าจะถึงรอบหน้า
let bedtime = null, inBed = [], fled = new Set();
const whoSleeps = () => {
  const { day } = Sky.now();
  if (bedtime !== day) { bedtime = day; fled = new Set(); inBed = mixUp(awake().off).slice(0, 2 + (Math.random() * 2 | 0)); }
  return inBed.filter(n => !fled.has(n));
};
const tuck = (bed, n) => { // ให้ปลาตัวหนึ่งลงนอนในที่นอนนี้   minnow เป็นฝูง หลับทั้งฝูง
  const [w, lean, left] = [+bed.dataset.w, +bed.dataset.lean, bed.dataset.left], wide = Math.min(w, FISH_WIDE[n] * .98), [vw, vh, body] = ART[n];
  bed.dataset.n = n;
  bed.innerHTML = `<div class="lay" style="rotate:${n === 'ray' || n === 'eel' ? 0 : lean}deg${left ? ';scale:-1 1' : ''}">${pic('fish', [vw, vh, shutEye(body)], wide)}</div><svg class="zz" viewBox="0 0 30 46" width="30" height="46" style="${left ? 'left' : 'right'}:${Math.round(wide * .02)}px">${[0, 1, 2].map(k => `<path d="M2 36h7l-7 8h7" style="animation-delay:${k * 1.6 - bed.dataset.i * .9}s"/>`).join('')}</svg>`;
};
const stock = (sea, soft) => { // ใส่ปลาให้ครบทุกที่ในฉาก ตามเวลาและอากาศตอนนี้
  const { usual, wet } = awake();
  let k = 0, r = 0;
  for (const [i, slot] of sea.querySelectorAll('.swim[data-w]').entries()) {
    const rainy = wet.length && i % 2 === (sea.id === 'scene' ? 0 : 1), n = rainy ? wet[r++ % wet.length] : usual[k++ % usual.length];
    if (slot.dataset.n === n) continue;
    slot.dataset.n = n;
    const dart = slot.firstElementChild, wide = FISH_WIDE[n] * slot.dataset.w, fill = () => { dart.innerHTML = pic('fish', ART[n], wide); };
    if (!soft || calm.matches) fill();
    else dart.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: 'forwards' }).onfinish = e => { fill(); e.target.cancel(); dart.animate([{ opacity: 0 }, { opacity: 1 }], 900); };
  }
  const list = whoSleeps(), beds = [...sea.querySelectorAll('.dozer')];
  beds.forEach((bed, i) => { const n = beds.length > 1 ? list[i] : list[(sea.dataset.pick ?? 0) % (list.length || 1)]; if (!n) { bed.replaceChildren(); delete bed.dataset.n; } else if (bed.dataset.n !== n) tuck(bed, n); });
};
const nameBeds = () => { for (const key of document.querySelectorAll('.toykey[data-bed]')) { const n = document.querySelector(`#under .d${key.dataset.bed}.dozer`)?.dataset.n; key.hidden = !n; if (n) key.setAttribute('aria-label', `${FISH_NAMES[n]}หลับอยู่ กดปลุก`); } };
const seas = () => [document.querySelector('#under .sea'), document.getElementById('scene')].filter(Boolean);
Sky.onChange(() => { for (const s of seas()) stock(s, true); nameBeds(); });

// กดปลาที่หลับ: สะดุ้ง ลืมตา แล้วว่ายหนีออกนอกจอ
const wakeFish = bed => {
  const n = bed?.dataset.n;
  if (!n || bed.dataset.off) return;
  bed.dataset.off = 1; fled.add(n);
  const gone = () => { bed.replaceChildren(); delete bed.dataset.n; delete bed.dataset.off; nameBeds(); };
  if (calm.matches) return gone();
  const lay = bed.querySelector('.lay'), left = !!bed.dataset.left, r = bed.getBoundingClientRect(), out = left ? -(r.right + 60) : innerWidth - r.x + 60;
  lay.querySelector('svg').outerHTML = pic('fish fleeing', ART[n], +lay.querySelector('svg').getAttribute('width'));
  bed.querySelector('.zz').remove();
  bed.insertAdjacentHTML('beforeend', `<b class="gasp" style="${left ? 'left' : 'right'}:0">!</b>`);
  bed.querySelector('.gasp').animate([{ transform: 'translateY(8px) scale(.3)', opacity: 0 }, { transform: 'translateY(-8px) scale(1.2)', opacity: 1, offset: .3 }, { transform: 'translateY(-6px)', opacity: 1, offset: .75 }, { transform: 'translateY(-14px)', opacity: 0 }], { duration: 900, fill: 'both', easing: 'ease-out' });
  lay.animate([{ translate: '0 0' }, { translate: '0 -26px', offset: .16, easing: 'ease-out' }, { translate: '0 -14px', offset: .34 }, { translate: `${left ? 26 : -26}px -20px`, offset: .46, easing: 'cubic-bezier(.5,0,.9,.6)' }, { translate: `${out}px -190px` }], { duration: 2300, fill: 'forwards' }).onfinish = gone;
  const sea = bed.closest('.sea'), box = sea.getBoundingClientRect();
  for (let i = 0; i < 9; i++) { // ฟองที่ทิ้งไว้
    const b = document.createElement('i'), s = 5 + Math.random() * 10;
    b.className = 'pop'; b.style.cssText = `left:${r.x - box.x + r.width * (.2 + Math.random() * .6)}px;top:${r.y - box.y + r.height * .4}px;--s:${s}px`; sea.append(b);
    b.animate([{ transform: 'scale(.2)', opacity: 0 }, { opacity: .9, offset: .2 }, { transform: `translate(${Math.random() * 80 - 40}px,${-70 - Math.random() * 110}px)`, opacity: 0 }], { duration: 1200 + Math.random() * 800, delay: 850 + i * 50, easing: 'ease-out', fill: 'both' }).onfinish = () => b.remove();
  }
};
