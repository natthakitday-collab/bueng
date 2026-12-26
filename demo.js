// ฐานข้อมูลจำลองสำหรับหน้าลองเล่น มีคำสั่งชุดเดียวกับ cloud.js แต่เก็บในหน่วยความจำ ปิดหน้าแล้วหายหมด
// เปิดใช้ด้วย window.CONFIG = 'demo' ใน config.js คนและข้อมูลทั้งหมดในไฟล์นี้แต่งขึ้น
window.openDemo = () => {
  const NOW = { $: 'now' }, DEL = { $: 'del' }, db = new Map(), ears = new Set();
  const newId = () => Array.from({ length: 20 }, () => 'abcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(Math.random() * 36)]).join('');
  const isMap = x => !!x && typeof x === 'object' && !Array.isArray(x) && !(x instanceof Uint8Array) && !(x instanceof Date) && x !== NOW && x !== DEL && !('$inc' in x) && !('$add' in x);
  const value = (old, x) => x === NOW ? Date.now() : x instanceof Date ? x.getTime() : x?.$inc !== undefined ? (old ?? 0) + x.$inc : x?.$add ? [...(old ?? []), ...x.$add] : isMap(x) ? into({}, x) : Array.isArray(x) ? x.map(y => value(null, y)) : x;
  const into = (old, x) => { const out = { ...old }; for (const [k, v] of Object.entries(x)) if (v === DEL) delete out[k]; else if (v !== undefined) out[k] = isMap(v) ? into(isMap(out[k]) ? out[k] : {}, v) : value(out[k], v); return out; };
  const patch = (old, x) => {
    const out = { ...old };
    for (const [k, v] of Object.entries(x)) {
      const [a, b] = k.split('.');
      if (b) { out[a] = { ...out[a] }; if (v === DEL) delete out[a][b]; else out[a][b] = value(out[a][b], v); } else if (v === DEL) delete out[a]; else if (v !== undefined) out[a] = value(out[a], v);
    }
    return out;
  };
  const row = (path, x) => ({ ...x, id: path.split('/').at(-1) });
  const found = (path, { where = [], order, limit } = {}) => {
    const deep = path.split('/').length + 1;
    let list = [...db].filter(([p, x]) => p.startsWith(path + '/') && p.split('/').length === deep && where.every(([f, op, v]) => { v = v instanceof Date ? v.getTime() : v; return op === '>' ? x[f] > v : op === '<' ? x[f] < v : x[f] === v; }));
    if (order) list.sort((a, b) => (a[1][order[0]] - b[1][order[0]]) * (order[1] === 'desc' ? -1 : 1));
    return limit ? list.slice(0, limit) : list;
  };
  const tell = ear => {
    if (ear.path.split('/').length % 2 === 0) { const x = db.get(ear.path); if (ear.seen && ear.last === x) return; ear.seen = true; ear.last = x; return ear.cb(x ? row(ear.path, x) : null, { cache: false }); }
    const list = found(ear.path, ear.o), next = new Map(list), old = ear.seen ?? new Map(), changed = list.filter(([p, x]) => old.get(p) !== x), removed = [...old.keys()].filter(p => !next.has(p));
    if (ear.seen && !changed.length && !removed.length) return;
    ear.seen = next;
    ear.cb({ all: () => list.map(([p, x]) => row(p, x)), changed: changed.map(([p, x]) => row(p, x)), removed: removed.map(p => p.split('/').at(-1)) }, { cache: false });
  };
  const hear = () => { for (const e of [...ears]) if (e.on) tell(e); };

  /* ---------- คนสมมติและสิ่งที่ทำไว้ ---------- */
  const T = Date.now(), at = mins => Math.round(T - mins * 60000), day = n => plus(today, n);
  const school = n => { let k = 0; for (let i = 1; ; i++) { const d = toDate(day(i)).getDay(); if (d && d < 6 && ++k === n) return day(i); } }; // วันเรียนที่ n นับจากพรุ่งนี้
  const CREW = [['ton', 'ต้น', 0, 0], ['mind', 'มายด์', 10, 2], ['poom', 'ภูมิ', 7, 1], ['prae', 'แพร', 9, 4], ['james', 'เจมส์', 5, 0], ['fon', 'ฝน', 8, 3], ['ohm', 'โอม', 3, 1], ['nam', 'น้ำ', 6, 2], ['beam', 'บีม', 2, 4], ['ploy', 'พลอย', 11, 3], ['guy', 'กาย', 4, 0], ['aom', 'ออม', 1, 2], ['win', 'วิน', 7, 4], ['june', 'จูน', 10, 0], ['pin', 'ปิ่น', 0, 3]];
  const line = (by, when, act, col, item, kind, of, prev, v, why = null) => { const id = newId(); db.set('log/' + id, { by, at: when, act, col, item, kind, of, prev, v, why }); return id; };
  const add = (by, mins, kind, v, of = null, id = newId()) => { const t = at(mins); db.set('items/' + id, { kind, of, by, at: t, up: t, mod: t, ed: by, act: 'add', gone: null, flags: {}, likes: {}, v, log: line(by, t, 'add', 'items', id, kind, of, null, v) }); return id; };
  const alter = (by, mins, id, act, more, why) => { const x = db.get('items/' + id), t = at(mins); db.set('items/' + id, { ...x, ...more, up: t, mod: t, ed: by, act, log: line(by, t, act, 'items', id, x.kind, x.of, x.log, more.v ?? x.v, why) }); };
  const D = 1440, edit = (by, mins, id, v) => alter(by, mins, id, 'edit', { v: { ...db.get('items/' + id).v, ...v }, flags: {} });
  const like = (id, ...who) => { const x = db.get('items/' + id); db.set('items/' + id, { ...x, likes: Object.fromEntries(who.map(u => [u, true])) }); };
  const flag = (by, mins, id, why) => alter(by, mins, id, 'flag', { flags: { ...db.get('items/' + id).flags, [by]: why } }, why);

  db.set('club/main', { owner: 'ton', up: at(21 * D), v: { goal: 60 }, log: line('ton', at(21 * D), 'open', 'club', 'main', null, null, null, { goal: 40 }) });
  { const c = db.get('club/main'), t = at(6 * D); db.set('club/main', { ...c, up: t, log: line('ton', t, 'goal', 'club', 'main', null, null, c.log, { goal: 60 }) }); }
  CREW.forEach(([id, name, hue, form], i) => { const t = at((21 - i * .7) * D), v = { name, hue, form }; db.set('members/' + id, { ok: true, at: t, up: t, v, log: line('ton', t, 'join', 'members', id, null, null, null, v) }); });
  { const m = db.get('members/ohm'), t = at(4 * D + 90), old = { ...m.v, name: 'โอมเพี้ยง' }, log = db.get('log/' + m.log); db.set('log/' + m.log, { ...log, v: old }); db.set('members/ohm', { ...m, up: t, log: line('ohm', t, 'me', 'members', 'ohm', null, null, m.log, m.v) }); }
  db.set('asks/kan', { at: at(38), email: 'kan@example.com', v: { name: 'ก้าน', hue: 5, form: 3 } });

  ['ชีววิทยา', 'ฟิสิกส์', 'คณิตศาสตร์', 'ภาษาอังกฤษ', 'เคมี', 'ภาษาไทย', 'สังคมศึกษา'].forEach((name, i) => add('nam', 20 * D - i, 'subject', { name, color: [2, 1, 0, 3, 4, 5, 6][i] }));
  const TIME = [['08:30', '09:20'], ['09:20', '10:10'], ['10:30', '11:20'], ['11:20', '12:10'], ['13:00', '13:50'], ['13:50', '14:40']], ROOM = { ชีววิทยา: ['แล็บชีวะ', 'ครูอร'], ฟิสิกส์: ['แล็บฟิสิกส์', 'ครูวิทย์'], คณิตศาสตร์: ['421', 'ครูนิด'], ภาษาอังกฤษ: ['312', 'ครูแอน'], เคมี: ['แล็บเคมี', 'ครูปอ'], ภาษาไทย: ['305', 'ครูดา'], สังคมศึกษา: ['308', 'ครูชัย'] };
  const WEEK = [['คณิตศาสตร์', 'ภาษาไทย', 'ฟิสิกส์', 'ฟิสิกส์', 'ภาษาอังกฤษ'], ['เคมี', 'เคมี', 'คณิตศาสตร์', 'สังคมศึกษา', 'ชีววิทยา'], ['ภาษาอังกฤษ', 'คณิตศาสตร์', 'ภาษาไทย', 'ฟิสิกส์'], ['ชีววิทยา', 'ชีววิทยา', 'ภาษาอังกฤษ', 'เคมี', 'คณิตศาสตร์'], ['สังคมศึกษา', 'ฟิสิกส์', 'คณิตศาสตร์', 'ภาษาไทย', 'ชีววิทยา', 'ภาษาอังกฤษ']];
  const periods = WEEK.flatMap((list, d) => list.map((subject, i) => add('nam', 19.9 * D - d * 6 - i, 'period', { subject, day: d + 1, from: TIME[i][0], to: TIME[i][1], room: ROOM[subject][0], teacher: ROOM[subject][1] })));
  edit('ton', 12 * D, periods[4], { room: '314' });

  const exam1 = add('prae', 9 * D, 'exam', { name: 'กลางภาค คณิต', date: school(9), time: '08:30' }), exam2 = add('james', 8.5 * D, 'exam', { name: 'กลางภาค ฟิสิกส์', date: school(11), time: '13:00' });
  edit('ton', 2 * D + 50, exam1, { date: school(8) });
  add('ton', 8 * D, 'exam', { name: 'TGAT รอบทดลอง', date: day(37), time: '' });

  const bio = add('mind', 3 * D + 20, 'task', { subject: 'ชีววิทยา', detail: 'ใบงานการหายใจระดับเซลล์ ข้อ 1 ถึง 10 เขียนลงสมุด', date: school(2), time: '08:30', imgs: ['board'] });
  db.set('images/board', { by: 'mind', at: at(3 * D + 20), of: bio, w: 1200, h: 780, data: null });
  edit('ton', 2 * D + 200, bio, { detail: 'ใบงานการหายใจระดับเซลล์ ข้อ 1 ถึง 10 ทำในใบงาน ไม่ต้องลอกโจทย์', date: school(1) });
  add('beam', 2 * D + 120, 'say', { text: 'ข้อ 7 ต้องวาดรูปไมโทคอนเดรียด้วยไหม' }, bio);
  add('mind', 2 * D + 95, 'say', { text: 'ครูบอกวาดคร่าว ๆ พอ เน้นชื่อส่วนให้ครบ' }, bio);
  const show = add('ton', 4 * D, 'task', { subject: 'ภาษาอังกฤษ', detail: 'นำเสนอกลุ่ม 5 นาที หัวข้อ Sustainable School ทำสไลด์และแบ่งบทพูด', date: school(4), time: '13:00', imgs: [] });
  [['ทำสไลด์หน้า 1 ถึง 4', 'poom', true], ['ทำสไลด์หน้า 5 ถึง 8', 'ton', false], ['เขียนบทพูดช่วงเปิด', 'prae', true], ['หารูปประกอบ', '', false]].forEach(([text, who, done], i) => { const id = add('ton', 4 * D - 3 - i, 'part', { text, who, done: false }, show); if (done) alter(who, D + 40 * i, id, 'part', { v: { text, who, done } }); });
  add('poom', D + 30, 'say', { text: 'สไลด์ช่วงแรกเสร็จแล้ว ส่งลิงก์ให้ในห้องเรียนนะ' }, show);
  const math = add('fon', 1.6 * D, 'task', { subject: 'คณิตศาสตร์', detail: 'แบบฝึกหัด 3.2 เรื่องลอการิทึม ข้อคู่', date: school(1), time: '', imgs: [] });
  flag('win', 5 * 60, math, 'ครูเลื่อนเป็นข้อคี่ทั้งหมด ข้อคู่ทำในห้องแล้ว');
  add('ohm', 26 * 60, 'task', { subject: 'ฟิสิกส์', detail: 'รายงานการทดลองเรื่องการเคลื่อนที่แนวตรง กลุ่มละ 1 เล่ม', date: school(5), time: '16:00', imgs: [] });
  add('ploy', 7 * 60, 'task', { subject: 'สังคมศึกษา', detail: 'สรุปข่าวสิ่งแวดล้อม 1 หน้า พร้อมที่มา', date: school(6), time: '', imgs: [] });
  add('aom', 55, 'task', { subject: 'เคมี', detail: 'ดูคลิปเรื่องพันธะเคมีแล้วตอบคำถามท้ายคลิป', date: school(3), time: '20:00', imgs: [] });
  const twin = add('guy', 1.4 * D, 'task', { subject: 'คณิตศาสตร์', detail: 'การบ้านลอการิทึม', date: school(1), time: '', imgs: [] });
  alter('ton', 1.3 * D, twin, 'trash', { gone: at(1.3 * D) });
  add('nam', 6 * D, 'task', { subject: 'ภาษาไทย', detail: 'ท่องอาขยานคนละ 2 บท', date: day(-2), time: '', imgs: [] });

  const Q = (by, mins, subject, ask, choices, answer, why) => add(by, mins, 'question', { subject, ask, choices, answer, why, img: null });
  const q = [
    Q('james', 7 * D, 'ฟิสิกส์', 'รถคันหนึ่งเริ่มเคลื่อนที่จากหยุดนิ่งด้วยความเร่งคงตัว 2 m/s² เมื่อเวลาผ่านไป 5 วินาที รถเคลื่อนที่ได้ระยะทางเท่าใด', ['10 เมตร', '20 เมตร', '25 เมตร', '50 เมตร'], 2, 's = ut + ½at² เมื่อ u = 0 จะได้ s = ½ × 2 × 5² = 25 เมตร'),
    Q('james', 7 * D - 4, 'ฟิสิกส์', 'แรงลัพธ์ 12 นิวตันกระทำต่อวัตถุมวล 3 กิโลกรัม วัตถุจะมีความเร่งเท่าใด', ['3 m/s²', '4 m/s²', '9 m/s²', '36 m/s²'], 1, 'จากกฎข้อที่สองของนิวตัน a = F/m = 12/3 = 4 m/s²'),
    Q('james', 7 * D - 9, 'ฟิสิกส์', 'กระแสไฟฟ้า 2 แอมแปร์ไหลผ่านตัวต้านทาน 6 โอห์ม ความต่างศักย์คร่อมตัวต้านทานเป็นเท่าใด', ['3 โวลต์', '4 โวลต์', '8 โวลต์', '12 โวลต์'], 3, 'กฎของโอห์ม V = IR = 2 × 6 = 12 โวลต์'),
    Q('fon', 6 * D, 'คณิตศาสตร์', 'log₂ 32 มีค่าเท่าใด', ['4', '5', '6', '16'], 1, 'เพราะ 2⁵ = 32'),
    Q('fon', 6 * D - 3, 'คณิตศาสตร์', 'ลำดับเลขคณิต 3, 7, 11, ... พจน์ที่ 10 มีค่าเท่าใด', ['36', '39', '40', '43'], 1, 'ผลต่างร่วมเท่ากับ 4 ดังนั้นพจน์ที่ 10 = 3 + 9 × 4 = 39'),
    Q('ton', 5 * D, 'คณิตศาสตร์', 'sin 30° มีค่าเท่าใด', ['½', '√2/2', '√3/2', '1'], 0, 'มุม 30° ในสามเหลี่ยมมุมฉาก ด้านตรงข้ามยาวเป็นครึ่งหนึ่งของด้านตรงข้ามมุมฉาก'),
    Q('mind', 4 * D, 'ชีววิทยา', 'ออร์แกเนลล์ใดผลิต ATP ส่วนใหญ่ให้เซลล์สัตว์', ['ไรโบโซม', 'ไมโทคอนเดรีย', 'กอลจิบอดี', 'ไลโซโซม'], 1, 'ไมโทคอนเดรียเป็นที่เกิดวัฏจักรเครบส์และการถ่ายทอดอิเล็กตรอน ซึ่งได้ ATP มากที่สุด'),
    Q('mind', 4 * D - 2, 'ชีววิทยา', 'ใน DNA เบสที่จับคู่กับอะดีนีน (A) คือเบสใด', ['กวานีน (G)', 'ไซโทซีน (C)', 'ไทมีน (T)', 'ยูราซิล (U)'], 2, 'ใน DNA เบส A จับคู่กับ T และ G จับคู่กับ C ส่วน U พบใน RNA'),
    Q('prae', 3 * D, 'ภาษาอังกฤษ', 'She ____ to school by bus every day.', ['go', 'goes', 'going', 'gone'], 1, 'ประธานเอกพจน์บุรุษที่ 3 กับเหตุการณ์ที่ทำเป็นประจำ ใช้ present simple เติม -es'),
    Q('prae', 3 * D - 2, 'ภาษาอังกฤษ', 'If it ____ tomorrow, we will stay at home.', ['rain', 'rains', 'rained', 'will rain'], 1, 'First conditional: ส่วน if ใช้ present simple'),
    Q('aom', 2 * D, 'เคมี', 'สารละลายที่มี pH เท่ากับ 3 มีความเข้มข้นของ H⁺ กี่โมลต่อลิตร', ['3', '0.3', '10⁻³', '10³'], 2, 'pH = −log[H⁺] ดังนั้น [H⁺] = 10⁻³ โมลต่อลิตร'),
    Q('beam', 1.8 * D, 'เคมี', 'ธาตุที่มีเลขอะตอม 8 คือธาตุใด', ['คาร์บอน', 'ไนโตรเจน', 'ออกซิเจน', 'ฟลูออรีน'], 1, ''),
  ];
  flag('nam', 20 * 60, q[11], 'เลขอะตอม 8 คือออกซิเจน ไนโตรเจนคือ 7');
  const e1 = add('ohm', 5 * D, 'explain', { text: 'วาดกราฟความเร็วกับเวลาก็ได้ พื้นที่ใต้กราฟเป็นสามเหลี่ยม ฐาน 5 สูง 10 ได้ ½ × 5 × 10 = 25' }, q[0]);
  add('poom', 4.5 * D, 'explain', { text: 'ความเร็วสุดท้าย 10 ความเร็วเฉลี่ยก็คือ 5 คูณเวลา 5 วินาที ได้ 25' }, q[0]);
  like(e1, 'fon', 'mind', 'june', 'ton');
  [[0, 9, 6], [3, 8, 3], [4, 7, 4], [9, 9, 5], [10, 6, 4], [7, 10, 2]].forEach(([i, n, miss]) => db.set('tally/' + q[i], { n, miss }));

  const D1 = add('prae', 5 * D, 'deck', { title: 'ศัพท์อังกฤษ บทที่ 4', subject: 'ภาษาอังกฤษ', cards: [['abundant', 'มีมาก อุดมสมบูรณ์'], ['reliable', 'เชื่อถือได้'], ['reluctant', 'ลังเล ไม่เต็มใจ'], ['sustain', 'ทำให้คงอยู่ได้ต่อไป'], ['consequence', 'ผลที่ตามมา'], ['acquire', 'ได้มา เรียนรู้จนเป็น']].map(([f, b], i) => ({ id: 'a' + i, f, b })) });
  add('james', 4 * D, 'deck', { title: 'สูตรการเคลื่อนที่แนวตรง', subject: 'ฟิสิกส์', cards: [['v เมื่อรู้ u, a, t', 'v = u + at'], ['s เมื่อรู้ u, a, t', 's = ut + ½at²'], ['v² เมื่อรู้ u, a, s', 'v² = u² + 2as']].map(([f, b], i) => ({ id: 'b' + i, f, b })) });
  add('ohm', 3 * D, 'note', { title: 'กฎของนิวตัน 3 ข้อ', subject: 'ฟิสิกส์', body: 'ข้อ 1 ถ้าแรงลัพธ์เป็นศูนย์ วัตถุจะอยู่นิ่งหรือเคลื่อนที่ด้วยความเร็วคงตัว\n\nข้อ 2 ΣF = ma ทิศของความเร่งไปทางเดียวกับแรงลัพธ์\n\nข้อ 3 แรงกิริยากับแรงปฏิกิริยามีขนาดเท่ากัน ทิศตรงข้าม แต่กระทำต่อวัตถุคนละก้อน จึงหักล้างกันไม่ได้' });
  add('fon', 2 * D, 'note', { title: 'ไมโทซิสกับไมโอซิสต่างกันตรงไหน', subject: 'ชีววิทยา', body: 'ไมโทซิส แบ่ง 1 ครั้ง ได้ 2 เซลล์ โครโมโซมเท่าเดิม ใช้ตอนเติบโตและซ่อมแซม\n\nไมโอซิส แบ่ง 2 ครั้ง ได้ 4 เซลล์ โครโมโซมลดลงครึ่งหนึ่ง ใช้สร้างเซลล์สืบพันธุ์' });

  const tonight = toDate(day(1)); tonight.setHours(21);
  add('mind', 5 * 60, 'room', { name: 'ติวฟิสิกส์กับเคมี', subject: '', qs: [q[0], q[1], q[2], q[10], q[8]], min: 15, close: tonight.getTime() });
  const past = add('james', 3 * D, 'room', { name: 'ควิซก่อนกลางภาค รอบแรก', subject: '', qs: [q[0], q[1], q[3], q[4], q[5], q[6], q[7]], min: 20, close: at(20 * 60) });
  [['ton', 6, 540], ['mind', 7, 610], ['poom', 5, 480], ['prae', 5, 700], ['james', 6, 390], ['fon', 7, 520], ['ohm', 4, 830], ['june', 6, 660], ['pin', 3, 900]].forEach(([u, right, sec]) => db.set(`items/${past}/results/${u}`, { at: at(2 * D), right, total: 7, sec, done: at(2 * D - sec / 60) }));

  // ชุดสอบกลาง: ฟิสิกส์สองชุด กับเคมีและชีวะชุดที่คละตัวเลือก
  const paper = (by, mins, name, subject, qs, min, mixq, mixc, rows) => {
    const id = add(by, mins, 'set', { name, subject, qs, min, mixq, mixc });
    db.set('boards/' + id, Object.fromEntries(rows.map(([u, right, sec, old = 0, n = 1, last = right], i) => [u, { at: at(2 * D - i * 50), right, total: qs.length, sec, old, n, last, lsec: sec, lat: at(D - i * 30), e: 'd' + i }])));
  };
  paper('james', 3.2 * D, 'ฟิสิกส์ ชุด 1', 'ฟิสิกส์', [q[0], q[1], q[2]], 6, false, false, [['james', 3, 210], ['mind', 3, 250], ['fon', 2, 190, 1], ['poom', 1, 330, 0, 2, 3], ['ton', 2, 260, 2], ['june', 2, 340, 0, 3, 3], ['ohm', 1, 170], ['nam', 0, 400, 0, 2, 2]]);
  paper('mind', 1.5 * D, 'คณิต ก่อนกลางภาค', 'คณิตศาสตร์', [q[3], q[4], q[5]], 6, true, true, [['fon', 3, 230], ['mind', 2, 200, 1], ['james', 2, 280], ['prae', 1, 310, 0, 2, 2], ['poom', 2, 350]]);
  paper('mind', 1.4 * D, 'ชีวะ เซลล์และ DNA', 'ชีววิทยา', [q[6], q[7]], 4, false, true, []);

  const joint = add('ohm', 14, 'round', { read: 25, rest: 5, loops: 3, start: at(11) });
  const liveNow = (id, mode, from, until, round = null) => db.set('live/' + id, { mode, round, from, until, up: Date.now() });
  for (const u of ['ohm', 'fon', 'june']) liveNow(u, 'round', at(11), at(11) + 85 * 60000, joint);
  liveNow('mind', 'read', at(21), at(-9)); liveNow('james', 'read', at(6), at(-39));
  const monday = mondayOf(today), H = 3600;
  db.set('weeks/' + monday, { mind: 8.4 * H, fon: 7.1 * H, james: 6.6 * H, ton: 5.3 * H, june: 4.9 * H, ohm: 4.2 * H, poom: 3.5 * H, prae: 3.1 * H, nam: 2.6 * H, aom: 2.2 * H, win: 1.7 * H, pin: 1.2 * H, beam: .8 * H });
  const solved = { mind: [96, 118], james: [81, 95], fon: [74, 80], ohm: [52, 71], june: [47, 60], poom: [33, 58], prae: [28, 31], aom: [15, 24], beam: [6, 13] };
  db.set('weeks/quiz-right', Object.fromEntries(Object.entries(solved).map(([u, [r]]) => [u, r]))); db.set('weeks/quiz-done', Object.fromEntries(Object.entries(solved).map(([u, [, d]]) => [u, d])));
  db.set('weeks/' + plus(monday, -7), { james: 9.2 * H, mind: 8.8 * H, ton: 6.4 * H, fon: 6.1 * H, prae: 5 * H, ohm: 4.4 * H, june: 4 * H, nam: 3.2 * H, poom: 3 * H, win: 2.4 * H, ploy: 2 * H, aom: 1.5 * H, guy: 1.1 * H, pin: .9 * H });

  // ของส่วนตัวของต้น
  const priv = 'users/ton/', byMonth = {};
  [[0, 25, 'ฟิสิกส์'], [0, 25, 'คณิตศาสตร์'], [1, 50, 'ชีววิทยา'], [1, 25, 'ฟิสิกส์'], [2, 45, 'คณิตศาสตร์'], [3, 25, 'ภาษาอังกฤษ'], [4, 75, 'คณิตศาสตร์'], [6, 50, 'เคมี'], [7, 25, 'ฟิสิกส์'], [8, 60, 'คณิตศาสตร์'], [9, 25, '']].forEach(([n, min, subject], i) => { const date = day(-n), s = { id: 'demo' + i, type: 'read', date, at: at(n * D + 60 + i), sec: min * 60, done: true, subject }; (byMonth[date.slice(0, 7)] ??= []).push(s); });
  (byMonth[day(-2).slice(0, 7)] ??= []).push({ id: past, type: 'mock', date: day(-2), at: at(2 * D), sec: 540, right: 6, total: 7, subject: '' });
  for (const [m, s] of Object.entries(byMonth)) db.set(priv + 'months/' + m, { s });
  db.set(priv + 'keep/ticks', { m: { [math]: true } });
  db.set(priv + 'keep/marks', { m: { [q[0]]: '2.0.2.0', [q[1]]: '1.0.1.0', [q[3]]: '1.1.1.1', [q[4]]: '0.1.0.1', [q[6]]: '1.0.1.0', [q[9]]: '0.2.0.1', [q[8]]: '2.0.2.0' } });
  db.set(priv + 'keep/srs', { decks: { [D1]: true }, m: { [D1 + '_a0']: `2|${day(3)}|${at(D)}`, [D1 + '_a1']: `1|${today}|${at(D)}` } });
  db.set(priv + 'keep/me', { seen: at(8 * 60) }); db.set('users/mind/keep/me', { seen: at(20 * 60) });
  db.set(priv + 'mine/own1', { kind: 'note', up: at(300), gone: null, at: at(600), v: { title: 'ที่ต้องอ่านก่อนสอบคณิต', subject: 'คณิตศาสตร์', body: 'ลอการิทึม สมบัติ 5 ข้อ\nลำดับเลขคณิตกับเรขาคณิต\nทบทวนตรีโกณ มุม 30 45 60' } });
  db.set(priv + 'mine/own2', { kind: 'deck', up: at(400), gone: null, at: at(700), v: { title: 'คำที่ฉันลืมบ่อย', subject: 'ภาษาอังกฤษ', cards: [{ id: 'p0', f: 'affect', b: 'ส่งผลต่อ (กริยา)' }, { id: 'p1', f: 'effect', b: 'ผล (นาม)' }] } });

  const board = async () => { // รูปใบงานสมมติ วาดเอาเดี๋ยวนั้น
    const c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = 1200; c.height = 780; g.fillStyle = '#27453a'; g.fillRect(0, 0, 1200, 780); g.strokeStyle = '#8a6a45'; g.lineWidth = 34; g.strokeRect(0, 0, 1200, 780);
    g.fillStyle = '#f3f0e4'; g.font = '500 62px "IBM Plex Sans Thai", sans-serif'; g.fillText('การหายใจระดับเซลล์', 90, 150);
    g.font = '400 44px "IBM Plex Sans Thai", sans-serif'; ['ใบงานที่ 5 ทำข้อ 1 ถึง 10', 'วาดไมโทคอนเดรีย ระบุชื่อส่วน', '', 'กลูโคส + 6O₂  →  6CO₂ + 6H₂O + ATP'].forEach((t, i) => g.fillText(t, 90, 260 + i * 84));
    g.strokeStyle = '#f0c674'; g.lineWidth = 6; g.beginPath(); g.ellipse(950, 640, 150, 70, -.15, 0, 7); g.stroke(); g.beginPath(); for (let i = 0; i < 6; i++) { g.moveTo(850 + i * 38, 600 - i * 4); g.quadraticCurveTo(870 + i * 38, 650 - i * 4, 850 + i * 38, 685 - i * 6); } g.stroke();
    return new Uint8Array(await (await new Promise(r => c.toBlob(r, 'image/jpeg', .8))).arrayBuffer());
  };

  /* ---------- ให้เพื่อนสมมติขยับบ้าง ---------- */
  const later = (sec, job) => setTimeout(() => { job(); hear(); }, sec * 1000);
  let going = false;
  const stir = () => {
    if (going) return; going = true;
    later(9, () => liveNow('guy', 'read', Date.now(), Date.now() + 25 * 60000));
    later(24, () => { const T2 = (T - Date.now()) / 60000; add('ploy', T2, 'say', { text: 'หัวข้อเลือกเองได้ไหม หรือครูกำหนด' }, show); });
    later(48, () => { const T2 = (T - Date.now()) / 60000, id = add('win', T2, 'round', { read: 25, rest: 5, loops: 2, start: Date.now() + 180000 }); liveNow('win', 'round', Date.now() + 180000, Date.now() + 180000 + 55 * 60000, id); });
    later(66, () => { const r = [...db].find(([p, x]) => p.startsWith('items/') && x.kind === 'round' && x.by === 'win'); if (r && !r[1].gone) liveNow('beam', 'round', r[1].v.start, r[1].v.start + 55 * 60000, r[0].slice(6)); });
  };

  /* ---------- สลับมุมมอง ---------- */
  const EYES = [['ton', 'เจ้าของเว็บ'], ['mind', 'เพื่อนในกลุ่ม'], ['new', 'คนใหม่']], fresh = JSON.stringify(S);
  let cb = null, eye = 'ton';
  const bar = h('div', { id: 'demo' });
  const paint = () => bar.replaceChildren(h('span', {}, 'หน้าลองเล่น คนและข้อมูลสมมติ ไม่มีอะไรถูกบันทึก'), h('div', { class: 'btns' }, EYES.map(([id, name]) => h('button', { class: 'small', id: 'eye-' + id, 'aria-pressed': String(id === eye), onclick: () => look(id) }, name)), window.claude && [h('claude-comment'), h('claude-share')]));
  const look = id => { // ล้างของคนเดิมในหน้า แล้วเข้าใหม่เป็นอีกคน ฐานข้อมูลจำลองยังอยู่ครบ
    if (me && !$('app').hidden) reset();
    eye = id; paint();
    leave(); topSheet()?.close(); askStop?.(); askStop = null; userStop?.(); userStop = null;
    for (const m of [people, items, mine, live, months, asks, logs, bases, memo, roomMine, qCards, greeted, logsAt.ids]) m.clear();
    Object.assign(keep, { ticks: {}, marks: {}, srs: {}, me: {} }); Object.assign(S, JSON.parse(fresh));
    week = {}; lastWeek = {}; club = null; Object.assign(boards, { at: 0, rows: null, shut: false }); setMenu = null; rankTab = rankSet = ''; page = null; picker = null; askMine = null; cNow = null; nNow = null; cNote = null; often = null; wasLit = null; logMore = true; ver++;
    me = null; cb({ uid: id, email: id === 'new' ? 'newfriend@example.com' : id + '@example.com' });
  };
  document.body.prepend(bar); paint();
  new ResizeObserver(() => document.documentElement.style.setProperty('--bar', bar.offsetHeight + 'px')).observe(bar);
  // ลิงก์ลองเล่นบน claude.ai โหลดใหม่เองเมื่อมีเวอร์ชันใหม่ ให้ของที่ลองกรอกไว้ยังอยู่ (ยกเว้นรูป)
  const hot = window.claude?.hot, text = ([p]) => !p.startsWith('images/');
  const back = d => { if (!Array.isArray(d?.db)) return; for (const x of [...db].filter(text)) db.delete(x[0]); for (const [p, x] of d.db) db.set(p, x); hear(); };
  hot?.snapshot?.(() => ({ db: [...db].filter(text) }));
  let started = false;
  const kept = new Promise(ok => { if (!hot?.ready) { back(hot?.data); return ok(); } setTimeout(ok, 1500); hot.ready(d => { if (!started) back(d); ok(); }); });

  return {
    demo: true, NOW, DEL, newId, inc: n => ({ $inc: n }), add: (...x) => ({ $add: x }),
    onUser: f => { cb = f; kept.then(() => { started = true; f({ uid: 'ton', email: 'ton@example.com' }); stir(); }); },
    login: async () => look(eye), logout: async () => { leave(); me = null; cb(null); },
    read: async path => { const x = db.get(path); if (path === 'images/board') return { ...row(path, x), data: await board() }; return x ? row(path, x) : null; },
    list: async (path, o) => ({ rows: found(path, o).map(([p, x]) => row(p, x)), more: null }),
    watch: (path, o, f) => { const ear = { path, o: o ?? {}, cb: f, on: false }; ears.add(ear); setTimeout(() => { if (ears.has(ear)) { ear.on = true; tell(ear); } }); return () => ears.delete(ear); },
    commit: async ops => {
      for (const [op, path, data] of ops) { const old = db.get(path); if (op === 'del') db.delete(path); else if (op === 'update') { if (!old) throw { code: 'not-found' }; db.set(path, patch(old, data)); } else db.set(path, into(op === 'merge' ? old ?? {} : {}, data)); }
      hear();
    },
  };
};
