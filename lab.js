// แผงทดสอบของหน้า ?demo: ข้ามเวลาอ่านและเรียกของในบึงออกมาดูทันที ใช้ตัวจับเวลาตัวเดียวกับเว็บจริง
window.openLab = ({ db, hear, bar, day }) => {
  const made = new Set(); // รอบอ่านที่แผงนี้สร้างไว้ หรือรอบสมมติที่ทับกับเวลาที่ข้ามไป
  const clear = () => { // ทิ้งรอบที่ค้างอยู่ ไม่งั้นเว็บจะนับเวลาต่อจากรอบก่อน
    if (busy() || done) { S.sid = null; reset(); }
    for (const [p, x] of db) if (p.includes('/months/')) db.set(p, { ...x, s: x.s.filter(s => !made.has(s.id)) });
    for (const [m, all] of months) if (Array.isArray(all)) months.set(m, all.filter(s => !made.has(s.id)));
    S.queue = S.queue.filter(q => !made.has(q.data?.id));
    S.bottle = S.gifts = null; endGala(); staysCalm = 0; S.fest = 0; due = null; ver++;
    feastTick();
  };
  const shift = ms => { S.from -= ms; S.end -= ms; draw(); };
  const jump = min => { // ไปหยุดก่อนครบสามวินาที แล้วปล่อยให้ครบเอง
    if (min <= TOO_MUCH) for (const x of reads()) if (x.at > Date.now() - (min + 30) * 6e4) made.add(x.id);
    clear(); startOpen(); made.add(S.sid);
    S.fest = FEAST.findLast(x => x.at < min)?.at ?? 0;
    shift((min * 60 - 3 - sitSec()) * 1000); tellLive();
  };
  const read = () => { clear(); S.mode = 'read'; start(); made.add(S.sid); };
  const show = name => SHOWS.find(x => x[0] === name)[2];
  const sky = m => { if (tooLong) clear(); Sky.set(m); };
  const members = () => [...db].filter(([p, x]) => p.startsWith('items/') && x.kind === 'exam' && !x.gone && x.v.date >= today).sort((a, b) => a[1].v.date < b[1].v.date ? -1 : 1);

  const PARTS = [
    ['อ่านแบบไม่กำหนดเวลา ข้ามไปที่', 'เวลาจะไปหยุดก่อนครบ 3 วินาที แล้วเดินต่อเองจนครบ', [
      ['30', '30 นาที พลุ', () => jump(30)], ['60', '60 นาที ปลากระโดด', () => jump(60)], ['90', '90 นาที จดหมายในขวด', () => jump(90)],
      ...FEAST.filter(x => x.at > 90).map(x => [String(x.at), x.last ? '600 นาที ป้ายไปนอน แล้วทะเลสีดำ' : `${x.at} นาที ${x.name}`, () => jump(x.at)]), ['week', '7 วัน หยุดเอง', () => jump(10080)], ['stop', 'หยุดอ่าน', () => { if (busy()) reset(); toast('หยุดแล้ว ดูอันดับอ่านไม่พักได้ในหน้าจับเวลา'); }],
    ]],
    ['จบรอบและพัก', '', [
      ['round', 'จบรอบ ยอยกและเรือกล้วยปิ้ง', () => { read(); shift(S.end - Date.now() - 3000); }],
      ['rest', 'พัก เต่ากับกบนอน', () => { clear(); S.mode = 'rest'; start(); }],
      ['lazy', 'พักนานเกินไป เป็ดมา', () => { read(); pause(); stoppedAt = Date.now() - 11 * 6e4; renderPond(); }],
    ]],
    ['ฟ้าและอากาศ', '', [
      ['morning', 'เช้า หมอกกับพระพายเรือ', pond => { sky('day'); show('monk')(pond); }], ['evening', 'เย็น นกกลับรัง', pond => { sky('day'); birdsHome(pond, 9000); }],
      ['star', 'อ่านดึก ดาวตก', pond => { sky('night'); for (const t of [300, 1700, 3100]) setTimeout(meteor, t, pond); }],
      ['dayrain', 'ฝนกลางวัน มีรุ้ง', () => sky('dayrain')], ['nightrain', 'ฝนกลางคืน', () => sky('nightrain')], ['storm', 'พายุฟ้าผ่า', () => sky('storm')], ['day', 'กลางวัน', () => sky('day')], ['night', 'กลางคืน', () => sky('night')],
    ]],
    ['ของในบึง', 'ขวด บ้าน ตะเกียง และต้นไม้ในบึงแตะได้ทั้งหมด', [
      ['feed', 'ให้อาหารปลา', pond => { if (tooLong) clear(); S.fed = null; mealTick(); $(pond === deep ? 'feed-focus' : 'feed-hero').click(); }],
      ['goal', 'กลุ่มถึงเป้า ต้นไม้แตกกิ่ง หิ่งห้อยเต็มบึง', () => {
        sky('night');
        const week = 'weeks/' + mondayOf(today), all = db.get(week) ?? {}, need = (club?.v.goal ?? 50) * 3600 - sum(Object.values(all), x => x), t = db.get('weeks/tree');
        if (need > 0) db.set(week, { ...all, [me.uid]: (all[me.uid] ?? 0) + need }); else db.set('weeks/tree', { ...t, james: Math.max(...Object.values(t)) + 1 });
        hear(); beat = 0;
      }],
      ['exam', 'พรุ่งนี้สอบ ตะเกียงสว่างสุด', pond => {
        sky('night'); const [path, x] = members()[0] ?? [];
        if (x) { db.set(path, { ...x, v: { ...x.v, date: day(1) } }); hear(); }
        beat = 0; setTimeout(() => $(pond === deep ? 'lantern-focus' : 'lantern-hero').click(), 1300);
      }],
      ['book', 'ปลายืมหนังสือก้นบึง', () => { closeFocus(); setTimeout(() => { scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }); setTimeout(borrowBook, 900); }, 80); }],
    ]],
  ];

  const go = run => {
    topSheet()?.close();
    if (!me || !ready || $('app').hidden) return toast('กด เจ้าของเว็บ หรือ เพื่อนในกลุ่ม บนแถบเหลืองก่อน');
    if (!warnBox.hidden) { ringLater(); $('warn-ok')?.click(); } // ข้อความเตือนบังบึงอยู่ ถือว่ารับทราบ
    const far = $('focus').hidden && page !== 'pond';
    if (far) goTo('#pond');
    setTimeout(() => { if ($('focus').hidden) scrollTo({ top: 0, behavior: 'instant' }); run($('focus').hidden ? hero : deep); }, far ? 1500 : 250); // รอคลื่นเปลี่ยนหน้าผ่านไปก่อน
  };
  const open = () => { if (topSheet()?.id !== 'lab') sheet('ทดสอบของในบึง', PARTS.map(([title, note, keys]) => h('section', {}, h('h3', {}, title), note && h('p', { class: 'when' }, note), h('div', { class: 'btns' }, keys.map(([k, name, run]) => h('button', { type: 'button', class: 'small', id: 'lab-' + k, onclick: () => go(run) }, name))))), { wide: true, id: 'lab' }); };

  // กดนาฬิกาก้นบึงในหน้าทดสอบ ข้ามเวลาอ่านไปของชิ้นถัดไปได้ด้วย เว็บจริงไม่มีปุ่มนี้ อันดับอ่านจะได้ไม่เพี้ยน
  clockMore = () => {
    const next = FEAST.find(x => x.at > (busy() && S.mode === 'read' ? sitSec() / 60 : 0));
    return h('button', { type: 'button', class: 'small', id: 'dial-skip', onclick: () => { clockBox.hidden = true; go(() => jump(next?.at ?? 30)); } }, `ข้ามเวลาอ่านไป ${next?.at ?? 30} นาที ${next?.name ?? 'พลุ'}`);
  };

  // ปุ่มลอยอยู่บนสุดเสมอ รวมทั้งในโหมดโฟกัส
  const key = h('button', { type: 'button', id: 'lab-open', class: 'main small', onclick: open }, 'ข้ามเวลา ลองของในบึง');
  document.body.append(key);
  bar.classList.add('withlab');
};
