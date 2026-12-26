// สับปะรดของเพื่อนคนหนึ่งที่ขอไว้: โตจากเมล็ดตามเวลาที่เจ้าตัวจับอ่าน เห็นแค่เจ้าตัวกับเจ้าของเว็บ (เจ้าของเว็บดูได้อย่างเดียว)
// ความโตคิดจากยอดเวลาอ่านรายสัปดาห์ที่มีอยู่แล้วทุกครั้ง ที่เก็บเพิ่มมีแค่สองตัวเลขของเจ้าตัว: weeks/pine เก็บไปแล้วกี่ผล, weeks/pine-at น้องอยู่หน้าไหนบ้าง (บิตละหน้า)
// สองอันนี้ใช้กติกาเดียวกับเวลาอ่านรายสัปดาห์ แต่ละคนเขียนได้แค่ช่องของตัวเอง จึงไม่ต้องแก้กติกาฐานข้อมูล
const GROWER = 'น้ำขิง', CROP = 20; // ชื่อเล่นในเว็บ และกี่ชั่วโมงต่อหนึ่งลูก
const STEPS = [[0, 'เมล็ด', 'เพิ่งลงเมล็ด'], [.5, 'งอก', 'งอกแล้ว', 'งอก'], [2, 'ใบอ่อน', 'แตกใบอ่อนแล้ว', 'แตกใบ'], [5, 'กอใหญ่', 'เป็นกอใหญ่แล้ว', 'เป็นกอใหญ่'], [9, 'ออกดอก', 'ออกดอกแล้ว', 'ออกดอก'], [12, 'ลูกอ่อน', 'ติดลูกแล้ว', 'ติดลูก'], [15, 'ลูกโต', 'ลูกโตแล้ว', 'เห็นลูกโต'], [18, 'สุก', 'สุกแล้ว', 'สุก'], [CROP]];

/* ---------- รูปสับปะรดตามชั่วโมงที่อ่าน 0 ถึง 20 โคนต้นอยู่ที่ 0,0 ---------- */
const soft = x => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
const blade = (a, l, w, fill, n = 0) => { // ใบหนึ่งใบ เอนไปมุม a องศา ปลายห้อยลงเมื่อใบกางออก
  const r = a * Math.PI / 180, s = Math.sin(r), c = Math.cos(r), f = x => x.toFixed(1), tx = s * l, ty = -c * l * .94 + Math.abs(s) * l * .1, cx = s * l * .48, cy = -c * l * .6 - l * .14, nx = c * w, ny = s * w;
  return `<g class="blade" style="--d:-${(n * .7).toFixed(1)}s"><path d="M${f(-nx)} ${f(-ny)}Q${f(cx - nx * 1.2)} ${f(cy - ny * 1.2)} ${f(tx)} ${f(ty)}Q${f(cx + nx * 1.2)} ${f(cy + ny * 1.2)} ${f(nx)} ${f(ny)}Z" fill="${fill}"/><path d="M0 0Q${f(cx)} ${f(cy)} ${f(tx * .96)} ${f(ty * .96)}" stroke="#c8ebb4" stroke-opacity=".38" stroke-width="${f(Math.max(.8, w * .26))}" fill="none"/></g>`;
};
const LEAVES = [[84, .5], [-84, .6], [70, 1.3], [-70, 1.7], [57, 2.3], [-57, 2.8], [45, 3.4], [-45, 4], [33, 4.700], [-33, 5.300], [21, 6], [-21, 6.600], [8, 7.300], [-8, 7.800]];
const GREENS = ['#2b7457', '#35875f', '#46996a', '#5cae77'];
const pineArt = h => {
  const leaf = ([to, born], i) => { const age = (h - born) / 4; if (age <= 0) return ''; const k = .16 + .84 * soft(age); return blade(to * (.3 + .7 * soft(age * 1.1)), (90 - Math.abs(to) * .08 + (i > 8 ? -16 : 0)) * k, 2.4 + 4.4 * k, GREENS[Math.min(3, i >> 2)], i); };
  const out = LEAVES.map(leaf), inner = out.slice(8).join(''), outer = out.slice(0, 8).reverse().join('');
  let fruit = '';
  if (h >= 9) {
    const g = soft((h - 9) / 9.500), z = .36 + .64 * g, base = -30 - 14 * g, rx = 25 * z, ry = 37 * z, cy = base - ry, warm = soft((h - 14.500) / 3.500), pink = 1 - soft((h - 10.500) / 2);
    const skin = blend(blend('#5e9148', '#efb03a', warm), '#d65f7c', pink), eye = blend(blend('#86b55c', '#ffd772', warm), '#f7b3bd', pink), edge = blend(blend('#39692f', '#b8741c', warm), '#963a5b', pink);
    let eyes = '';
    for (let r = 0; r < 7; r++) {
      const v = (r + .5) / 7 * 2 - 1, half = Math.sqrt(1 - v * v * .86);
      for (let c = -2; c <= 2; c++) {
        const t = (c + (r % 2 ? .5 : 0)) * .56; if (Math.abs(t) > 1.3) continue;
        const x = Math.sin(t) * rx * half, y = cy + v * ry * .94, w = rx * .27 * Math.cos(t) * half, e = ry * .14;
        eyes += `<path d="M${x.toFixed(1)} ${(y - e).toFixed(1)}l${w.toFixed(1)} ${e.toFixed(1)}l${(-w).toFixed(1)} ${e.toFixed(1)}l${(-w).toFixed(1)} ${(-e).toFixed(1)}Z" fill="${eye}"/>` + (pink > .05 ? (r * 2 + c) % 3 ? '' : `<circle cx="${(x + w * .5).toFixed(1)}" cy="${(y - e * .3).toFixed(1)}" r="${(3 * pink).toFixed(1)}" fill="#b7a2ff"/>` : `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(1.3 * z).toFixed(1)}" fill="${edge}"/>`);
      }
    }
    const top = [-58, 58, -38, 38, -19, 19, 0].map((a, i) => blade(a, (30 + (i > 3 ? 8 : 0)) * (.45 + .55 * g), 2 + 2.4 * z, blend(GREENS[1 + i % 3], '#e07a90', pink * .7), i + 3)).join('');
    fruit = `<path d="M0 0V${base + 4}" stroke="#4d8f5d" stroke-width="${(5 + 4 * z).toFixed(1)}"/><g class="fruit"><g transform="translate(0 ${(cy - ry * .9).toFixed(1)})">${top}</g><ellipse cy="${cy.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="${skin}"/>${eyes}<path d="M${(-rx * .62).toFixed(1)} ${(cy - ry * .42).toFixed(1)}Q${(-rx * .84).toFixed(1)} ${cy.toFixed(1)} ${(-rx * .6).toFixed(1)} ${(cy + ry * .4).toFixed(1)}" stroke="#fff" stroke-opacity=".3" stroke-width="${(4 * z).toFixed(1)}" stroke-linecap="round" fill="none"/></g>`;
  }
  const near = h > 6 ? [-34, 30, -4].map((a, i) => blade(a, 38 * soft((h - 6) / 4), 5, GREENS[i % 2], i + 9)).join('') : '';
  const seed = h < 1.4 ? `<g class="seed" opacity="${(1 - soft((h - .7) / .7)).toFixed(2)}"><path d="M0-15C8-11 9-2 0 3-9-2-8-11 0-15Z" fill="#8a5530"/><path d="M-2.500-11.500C-5-8-5-4-3-1.500" stroke="#d9a878" stroke-width="1.600" stroke-linecap="round" fill="none"/>${h > .2 ? `<path d="M0-15Q${(3 * h * 2).toFixed(1)} ${(-18 - 8 * h).toFixed(1)} 1 ${(-19 - 12 * h).toFixed(1)}" stroke="#a9dd8f" stroke-width="2.400" stroke-linecap="round" fill="none"/>` : ''}</g>` : '';
  const zoom = 1 + 1.1 * (1 - soft(h / 6));
  return `<g transform="scale(${zoom.toFixed(3)})">${seed}${inner}${fruit}${outer}${near}</g>`;
};
const moundArt = '<path d="M-62 6C-52-12-24-16 0-16S52-12 62 6C40 16-40 16-62 6Z" fill="#6b4a30"/><path d="M-46-4C-30-12-14-13 0-13S30-12 46-4C24 0-24 0-46-4Z" fill="#855d3b"/><g fill="#4f9468"><path d="M-54 7L-60-6-50 3-49-9-44 4-39-4-39 8Z"/><path d="M40 8L41-3 46 4 51-8 51 4 60-5 54 7Z"/></g><g fill="#a37a50"><circle cx="-22" cy="2" r="2.600"/><circle cx="18" cy="5" r="2"/><circle cx="30" cy="-1" r="1.700"/></g>';
const plantArt = h => `${moundArt}<g transform="translate(0-10)">${pineArt(h)}</g>`;

/* ---------- เวลาอ่านทั้งหมดของเจ้าของต้น ---------- */
const nickOf = s => String(s ?? '').normalize('NFKC').replace(/\s/g, '').replace(/\u0e4d([\u0e48-\u0e4b])/g, '$1\u0e4d');
const planter = () => { const p = crew().find(x => nickOf(x.v.name) === nickOf(GROWER)); return p && (p.id === me?.uid || isOwner()) ? p : null; };
const pals = { who: '', n: null, at: 0, off: [] }; // น้องสับปะรดที่เก็บได้ ฟังสดเพื่อให้สองเครื่องเห็นตรงกัน
const followPals = uid => {
  if (pals.who === uid) return;
  for (const f of pals.off) f();
  const on = (path, set) => Cloud.watch(path, null, (x, m) => { if (pals.who !== uid || m.cache && !x) return; set(+x?.[uid] || 0); refresh(); }, () => {});
  Object.assign(pals, { who: uid, n: null, at: 0 });
  pals.off = [on('weeks/pine', n => { pals.n = n; }), on('weeks/pine-at', n => { pals.at = n; })];
};
const past = { at: '', who: '', sec: null, wait: 0 }; // ยอดของสัปดาห์ก่อน ๆ อ่านครั้งเดียวต่อสัปดาห์
const loadPast = async uid => {
  const monday = mondayOf(today);
  if (past.at === monday && past.who === uid || Date.now() < past.wait) return;
  past.wait = Date.now() + 30000;
  try {
    const { rows } = await Cloud.list('weeks');
    Object.assign(past, { at: monday, who: uid, wait: 0, sec: sum(rows.filter(r => /^\d{4}-\d\d-\d\d$/.test(r.id) && r.id !== monday), r => +r[uid] || 0) });
    refresh();
  } catch (e) { console.warn(e); }
};
const runningSec = uid => { // ช่วงที่กำลังอ่านอยู่ตอนนี้ ยังไม่ได้บันทึก
  if (uid === me.uid) return S.mode === 'read' && busy() ? (S.acc + (S.from ? Math.max(0, Math.min(Date.now(), S.end ?? Infinity) - S.from) : 0)) / 1000 : 0;
  const t = now(), l = live.get(uid), r = l?.mode === 'round' && items.get(l.round);
  if (!l || !(l.until > t)) return 0;
  if (l.mode === 'rest') return 0;
  if (l.mode !== 'round') return Math.max(0, t - l.from) / 1000;
  const q = r && !r.gone ? phaseAt(r.v, t) : null;
  return q?.mode === 'read' ? (t - q.from) / 1000 : 0;
};
const plantNow = () => { // null = ไม่ใช่คนที่ได้เห็น หรือยังโหลดไม่เสร็จ
  const p = ready && planter();
  if (!p) return null;
  loadPast(p.id); followPals(p.id);
  if (past.sec === null || past.who !== p.id || pals.n === null) return null;
  const run = runningSec(p.id), all = past.sec + weekSec(p.id, week) + run, left = Math.max(0, all / 3600 - pals.n * CROP), ripe = left >= CROP, h = ripe ? CROP - .001 : left, step = STEPS.findLastIndex(([at]) => at !== CROP && h >= at);
  return { id: p.id, mine: p.id === me.uid, name: p.v.name, all, run, h, step, ripe, ready: Math.floor(left / CROP), got: pals.n, on: !!liveOf(p.id) && liveOf(p.id).mode === 'read' && !!liveOf(p.id).end };
};
const besideArt = p => ({ key: Math.round(p.h * 40), art: () => plantArt(p.h) }); // ต้นเล็กข้างบัวในบึง

/* ---------- กรอบแปลงสับปะรด: หน้าหลัก และหน้าจับเวลาของเจ้าตัว ---------- */
const plots = [];
const plotCard = (name, host, before) => {
  const e = h('section', { class: 'plot', id: 'plot-' + name, hidden: true, 'aria-labelledby': 'plot-title-' + name });
  e.innerHTML = `<div class="plotsea" aria-hidden="true"><svg viewBox="0 0 320 240" preserveAspectRatio="xMidYMax meet">
      <defs><linearGradient id="plot${name}s" x2="0" y2="1"><stop stop-color="#0a171c"/><stop offset="1" stop-color="#2a5a60"/></linearGradient><linearGradient id="plot${name}w" x2="0" y2="1"><stop stop-color="#24525a"/><stop offset="1" stop-color="#0f262d"/></linearGradient><radialGradient id="plot${name}g"><stop stop-color="#f6e6b4" stop-opacity=".42"/><stop offset="1" stop-color="#f6e6b4" stop-opacity="0"/></radialGradient></defs>
      <rect x="-200" y="-200" width="720" height="362" fill="url(#plot${name}s)"/><g fill="#f1ebdc"><circle class="star" cx="38" cy="34" r="1.400"/><circle cx="84" cy="66" r="1"/><circle class="star" cx="118" cy="22" r="1.200"/><circle cx="206" cy="48" r="1"/><circle class="star" cx="292" cy="92" r="1.300"/><circle cx="22" cy="98" r="1"/></g>
      <g transform="translate(262 44)"><circle r="24" fill="#0f262c"/>${Sky.luna(24)}<g transform="scale(.6)">${SUN}</g></g>
      <path d="M-200 140Q-60 116 40 134T200 128T360 130T520 128V166H-200Z" fill="#17404a"/><rect x="-200" y="160" width="720" height="120" fill="url(#plot${name}w)"/>
      <g fill="#f6e6b4" opacity=".4"><ellipse class="glint" cx="262" cy="170" rx="22" ry="1.500"/><ellipse class="glint" cx="258" cy="180" rx="30" ry="1.700"/><ellipse class="glint" cx="266" cy="194" rx="36" ry="2"/></g>
      <ellipse class="halo" cx="160" cy="120" rx="120" ry="100" fill="url(#plot${name}g)"/><g fill="none" stroke="#cfe3dd" stroke-width="1.400"><ellipse class="lap1" cx="160" cy="214" rx="92" ry="15"/><ellipse class="lap1 b" cx="160" cy="214" rx="92" ry="15"/></g>
      <g transform="translate(160 204)scale(1.200 1)">${moundArt}</g><g transform="translate(160 194)"><g class="crop"></g></g></svg><i class="mote"></i><i class="mote"></i><i class="mote"></i><i class="mote"></i><i class="mote"></i></div>
    <div class="plottext"><h2 id="plot-title-${name}"></h2><p class="when" data-t="sub"></p><p class="stage" data-t="stage"></p><p data-t="next"></p><p class="when" data-t="all"></p></div>
    <ol class="steps">${STEPS.slice(0, -1).map(([at, label], i) => `<li><svg viewBox="-88 -168 176 188" aria-hidden="true">${plantArt([0, .8, 3.600, 7.500, 10.200, 13, 16, 19.500][i])}</svg><span>${label}</span><u><i></i></u></li>`).join('')}</ol>`;
  host.insertBefore(e, before);
  plots.push({ e, crop: e.querySelector('.crop'), steps: [...e.querySelectorAll('.steps li')], t: Object.fromEntries([...e.querySelectorAll('[data-t]')].map(x => [x.dataset.t, x])), title: e.querySelector('h2'), key: null, name });
};
/* ---------- น้องสับปะรด: ผลที่เก็บแล้ว สะสมเป็น x4 และพาไปอยู่หน้าอื่นได้ ---------- */
const palArt = () => `<svg viewBox="0 0 100 132" aria-hidden="true"><g class="palbody"><g fill="none" stroke="#c98a22" stroke-width="5" stroke-linecap="round"><path class="palarm" d="M23 88Q10 84 9 72"/><path d="M77 88Q90 90 92 100"/><path d="M40 119v8M60 119v8"/></g>
  <g><path d="M50 50C36 44 24 30 20 14 34 18 44 28 50 44Z" fill="#35875f"/><path d="M50 50C64 44 76 30 80 14 66 18 56 28 50 44Z" fill="#35875f"/><path d="M50 50C40 38 34 22 36 6 46 14 52 28 52 46Z" fill="#46996a"/><path d="M50 50C60 38 66 22 64 6 54 14 48 28 48 46Z" fill="#46996a"/><path d="M50 50C44 36 44 18 50 2 56 18 56 36 50 50Z" fill="#6cbd84"/></g>
  <ellipse cx="50" cy="84" rx="31" ry="38" fill="#efb03a"/><path d="M50 46C69 46 81 63 81 84S69 122 50 122C62 112 68 100 68 84S62 56 50 46Z" fill="#d98f27" opacity=".55"/>
  <g stroke="#c27f1f" stroke-width="1.700" opacity=".7" fill="none"><path d="M30 57L74 109M22 70L62 119M44 47L80 90M70 57L26 109M78 70L38 119M56 47L20 90"/></g>
  <ellipse cx="50" cy="84" rx="23" ry="17" fill="#ffd772"/><g class="paleyes" fill="#3a2410"><ellipse cx="40" cy="81" rx="3.600" ry="4.800"/><ellipse cx="60" cy="81" rx="3.600" ry="4.800"/><circle cx="41.300" cy="79" r="1.300" fill="#fff"/><circle cx="61.300" cy="79" r="1.300" fill="#fff"/></g><path d="M44 89Q50 95 56 89" stroke="#3a2410" stroke-width="2.500" stroke-linecap="round" fill="none"/><g fill="#ff93a8" opacity=".8"><circle cx="32" cy="89" r="3.600"/><circle cx="68" cy="89" r="3.600"/></g></g></svg>`;
const PAL_AT = [['work', 'ปฏิทินส่งงาน', () => { const n = tasks().filter(x => !sent(x.id) && daysTo(x.v.date) >= 0 && daysTo(x.v.date) <= 7).length; return n ? `7 วันนี้มีงานต้องส่ง ${n} งาน` : '7 วันนี้ไม่มีงานค้างแล้ว'; }],
  ['quiz', 'ข้อสอบ', () => 'ทำโจทย์กันสักข้อไหม'], ['cards', 'แฟลชการ์ด', () => { const n = dueCards().length; return n ? `วันนี้ต้องทบทวน ${n} ใบ` : 'วันนี้ทบทวนครบแล้ว เก่งมาก'; }],
  ['read', 'ตัวจับเวลา', () => { const s = sum(readToday(), x => x.sec); return s ? `วันนี้อ่านไปแล้ว ${spell(s)}` : 'เริ่มจับเวลา ต้นใหม่จะได้โต'; }], ['club', 'ฉันและกลุ่ม', () => `ในบึงมีกัน ${crew().length} คน`]];
const palEls = PAL_AT.map(([to, , talk]) => {
  const e = h('button', { type: 'button', class: 'pal', id: 'pal-' + to, hidden: true }), tag = h('b'), bubble = h('span', { class: 'palsay', role: 'status', hidden: true });
  let quiet;
  e.innerHTML = palArt(); e.append(tag, bubble);
  e.onclick = () => {
    bubble.textContent = talk(); bubble.hidden = false;
    clearTimeout(quiet); quiet = setTimeout(() => { bubble.hidden = true; }, 3200);
    if (!calm.matches) e.firstChild.animate([{ transform: 'none' }, { transform: 'translateY(4px) scale(1.08,.9)', offset: .2 }, { transform: 'translateY(-20px) scale(.95,1.06)', offset: .5 }, { transform: 'translateY(2px) scale(1.06,.94)', offset: .8 }, { transform: 'none' }], { duration: 620, easing: 'ease-out' });
  };
  document.querySelector(`#page-${to} .head.big h1`).after(e);
  return { e, tag };
});
const showPals = p => PAL_AT.forEach(([, name], i) => {
  const { e, tag } = palEls[i], on = !!p && p.got > 0 && !!(pals.at >> i & 1);
  if (e.hidden === on) e.hidden = !on;
  if (on) { put(tag, 'x' + p.got); const l = `น้องสับปะรด x${p.got}`; if (e.getAttribute('aria-label') !== l) e.setAttribute('aria-label', l); }
});
let reaping = false;
const reap = async c => { // เก็บผล: ผลกระโดดจากต้นไปรวมกับน้องที่เก็บไว้
  const p = plantNow();
  if (!p?.mine || !p.ripe || reaping) return;
  reaping = true;
  const n = p.got + 1, a = c.crop.getBoundingClientRect(), saved = await send([['merge', 'weeks/pine', { [me.uid]: n }]]);
  reaping = false;
  if (!saved) return;
  pals.n = Math.max(pals.n, n); grewTo = null; growPlant();
  toast(`เก็บแล้ว น้องสับปะรด x${n}`);
  const to = c.shelf.querySelector('.stack').getBoundingClientRect();
  if (calm.matches || !to.width) return;
  const x = a.x + a.width / 2, y = a.y + a.height * .35, dx = to.x + to.width / 2 - x, dy = to.y + to.height / 2 - y, fly = h('div', { class: 'palfly', 'aria-hidden': 'true', style: `left:${x}px;top:${y}px` });
  fly.innerHTML = palArt(); document.body.append(fly); burst(x, y, true);
  const at = (k, up, s, r) => `translate(-50%,-50%) translate(${dx * k}px,${dy * k - up}px) scale(${s}) rotate(${r}deg)`;
  await fly.animate([{ transform: at(0, 0, .5, 0) }, { transform: at(.1, 90, 1.25, -14), offset: .3, easing: 'ease-in-out' }, { transform: at(.6, 90, 1.05, 200), offset: .7 }, { transform: at(1, 0, .6, 360) }], { duration: 1150, easing: 'cubic-bezier(.3,.7,.4,1)' }).finished.catch(() => {});
  fly.remove();
  c.shelf.querySelector('.stack').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.16)', offset: .4 }, { transform: 'scale(1)' }], { duration: 420, easing: 'cubic-bezier(.3,1.4,.5,1)' });
};
const palHome = (i, on) => { const at = on ? pals.at | 1 << i : pals.at & ~(1 << i); send([['merge', 'weeks/pine-at', { [me.uid]: at }]]).then(ok => { if (ok) pals.at = at; growPlant(); }); };
const shelfOf = (c, p) => { // ชั้นวางน้องใต้แปลง เจ้าตัวเลือกหน้าที่จะพาไปได้ เจ้าของเว็บเห็นอย่างเดียว
  if (c.pick === undefined) {
    c.pick = p.mine && h('button', { type: 'button', class: 'main', id: 'reap-' + c.name, onclick: () => reap(c) }, 'เก็บผล');
    if (c.pick) c.t.stage.after(c.pick);
    c.homes = p.mine && PAL_AT.map(([to, name], i) => h('input', { type: 'checkbox', id: `palhome-${c.name}-${to}`, onchange: e => palHome(i, e.target.checked) }));
    c.where = h('p', { class: 'when' }); c.many = h('b', {}); c.stack = h('span', { class: 'stack', 'aria-hidden': 'true' });
    c.shelf = h('div', { class: 'shelf' }, h('div', { class: 'palbox' }, c.stack, c.many), h('div', {}, c.where, c.homes && h('div', { class: 'picks', role: 'group', 'aria-label': 'หน้าที่จะพาน้องไปอยู่' }, c.homes.map((x, i) => h('label', {}, x, h('span', {}, PAL_AT[i][1]))))));
    c.e.append(c.shelf);
  }
  if (c.pick) { c.pick.hidden = !p.ripe; put(c.pick, p.ready > 1 ? `เก็บผล (สุกแล้ว ${p.ready} ผล)` : 'เก็บผล'); }
  c.shelf.hidden = !p.got;
  if (!p.got) return;
  const show = Math.min(p.got, 5), homes = PAL_AT.filter((_, i) => pals.at >> i & 1).map(x => x[1]);
  if (c.stack.childElementCount !== show) c.stack.innerHTML = Array.from({ length: show }, () => `<i>${palArt()}</i>`).join('');
  put(c.many, `น้องสับปะรด x${p.got}`);
  put(c.where, p.mine ? 'พาน้องไปอยู่หน้าไหนบ้าง แตะเลือกได้หลายหน้า' : homes.length ? `${p.name}พาน้องไปอยู่หน้า ${homes.join(' ')}` : `${p.name}ยังไม่ได้พาน้องไปหน้าไหน`);
  c.homes?.forEach?.((x, i) => { const on = !!(pals.at >> i & 1); if (x.checked !== on) x.checked = on; });
};

plotCard('home', $('goal-link').parentNode, $('goal-link').nextSibling);
plotCard('read', $('read-timer'), $('set-rest').nextSibling);
let grewTo = null; // ขั้นล่าสุดที่เห็นในหน้านี้ ใช้รู้ว่าเพิ่งโตขึ้นอีกขั้น
const minutesUp = sec => spell(Math.ceil(sec / 60) * 60);
const growPlant = () => {
  const p = me ? plantNow() : null;
  showPals(p);
  for (const c of plots) {
    const show = !!p && (c.name === 'home' || p.mine);
    if (c.e.hidden === show) c.e.hidden = !show;
    if (!show || page !== (c.name === 'home' ? 'pond' : 'read')) continue;
    const key = Math.round(p.h * 60), next = STEPS[p.step + 1], who = p.mine ? 'คุณ' : p.name;
    if (c.key !== key) { c.key = key; c.crop.innerHTML = pineArt(p.h); }
    c.e.classList.toggle('growing', p.on);
    put(c.title, 'สับปะรดของ' + who);
    put(c.t.sub, p.mine ? 'ยิ่งอ่านนานยิ่งโต เห็นแค่คุณกับเจ้าของเว็บ' : `โตตามเวลาที่${p.name}อ่าน เห็นแค่คุณกับ${p.name}`);
    put(c.t.stage, STEPS[p.step][2]);
    if (p.ripe) put(c.t.stage, 'สุกเต็มที่แล้ว');
    put(c.t.next, p.ripe ? (p.mine ? 'กดเก็บได้เลย แล้วต้นใหม่จะเริ่มโตต่อ' : `รอ${p.name}กดเก็บผล`) : `${p.mine ? '' : p.name}อ่านอีก ${minutesUp((next[0] - p.h) * 3600)} ${next[3] ? 'จะ' + next[3] : 'จะเก็บผลได้'}`);
    put(c.t.all, p.ripe ? 'ยังไม่เก็บก็อ่านต่อได้ เวลาที่อ่านเกินยกไปให้ต้นถัดไป' : `${p.on ? 'กำลังโตอยู่ตอนนี้ ' : ''}อ่านไปแล้ว ${spell(p.h * 3600)} จาก ${CROP} ชม. ของลูกนี้`);
    shelfOf(c, p);
    c.steps.forEach((li, i) => {
      const [from] = STEPS[i], [to] = STEPS[i + 1], k = Math.min(1, Math.max(0, (p.h - from) / (to - from)));
      li.className = i < p.step ? 'was' : i === p.step ? 'on' : '';
      if (i === p.step) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
      li.querySelector('i').style.transform = `scaleX(${k.toFixed(3)})`;
    });
  }
  if (!p) { grewTo = null; return; }
  const rank = p.got * 10 + (p.ripe ? 9 : p.step), before = grewTo;
  grewTo = rank;
  if (before === null || rank <= before || !p.mine || p.got > Math.floor(before / 10)) return;
  toast(p.ripe ? 'สับปะรดของคุณสุกเต็มที่แล้ว กดเก็บผลได้เลย' : `สับปะรดของคุณ${STEPS[p.step][2]}`);
  const c = plots.find(x => x.e.getClientRects().length), r = c?.crop.getBoundingClientRect();
  if (!r || calm.matches) return;
  burst(r.x + r.width / 2, r.y + r.height / 2, true);
  c.crop.animate([{ transform: 'scale(.86)' }, { transform: 'scale(1.1)', offset: .45 }, {}], { duration: 700, easing: 'cubic-bezier(.3,1.4,.5,1)' });
};
const forgetPlant = () => {
  Object.assign(past, { at: '', who: '', sec: null, wait: 0 }); grewTo = null;
  for (const f of pals.off) f(); Object.assign(pals, { who: '', n: null, at: 0, off: [] });
  for (const c of plots) if (c.shelf) { c.shelf.remove(); if (c.pick) c.pick.remove(); c.pick = undefined; c.shelf = null; } // เปลี่ยนคนดู ปุ่มของเจ้าตัวต้องไม่ค้าง
  showPals(null);
};
