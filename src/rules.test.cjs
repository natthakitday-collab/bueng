// ทดสอบ firestore.rules กับฐานข้อมูลจำลองในเครื่อง รันด้วย sh src/test-rules.sh ทุกครั้งที่แก้กติกา ก่อนกด Publish
const { initializeTestEnvironment, assertFails, assertSucceeds } = require('@firebase/rules-unit-testing');
const { doc, getDoc, getDocs, runTransaction, setDoc, updateDoc, deleteDoc, writeBatch, collection, query, where, orderBy, limit, serverTimestamp, deleteField, increment, Timestamp, Bytes, setLogLevel } = require('firebase/firestore');
const fs = require('fs'); setLogLevel('silent');
let env, pass = 0, bad = [];
const T = async (name, want, p) => { try { await (want ? assertSucceeds(p()) : assertFails(p())); pass++; } catch (e) { bad.push(name + ' :: ' + String(e.message).trim().replace(/\s+/g,' ').slice(0, 500)); } };
const yes = (n, p) => T(n, true, p), no = (n, p) => T(n, false, p);
const NOW = serverTimestamp;
const U = (id, mail) => env.authenticatedContext(id, { email: mail ?? id + '@x.test' }).firestore();
let n = 0; const nid = p => (p ?? 'x') + ++n;
const FACE = { name: 'เอ', hue: 1, form: 0 };
// สร้างชุดคำสั่งแบบเดียวกับที่เว็บใช้
const log = (b, db, me, id, o) => b.set(doc(db, 'log/' + id), { by: me, at: NOW(), kind: null, of: null, prev: null, why: null, ...o });
const add = (db, me, kind, v, o = {}) => { const id = o.id ?? nid('i'), l = nid('l'), b = writeBatch(db);
  b.set(doc(db, 'items/' + id), { kind, of: o.of ?? null, by: me, at: NOW(), up: NOW(), mod: NOW(), ed: me, act: 'add', log: l, gone: null, flags: {}, likes: {}, v, ...o.over });
  if (!o.nolog) log(b, db, me, l, { act: 'add', col: 'items', item: id, kind, of: o.of ?? null, v, ...o.log });
  return { id, l, go: () => b.commit() }; };
const chg = async (db, me, id, act, patch, o = {}) => { let cur; await env.withSecurityRulesDisabled(async c => { cur = (await getDoc(doc(c.firestore(), 'items/' + id))).data(); });
  const l = nid('l'), b = writeBatch(db), v = patch.v ?? cur.v;
  b.update(doc(db, 'items/' + id), { up: NOW(), mod: NOW(), ed: me, act, log: l, ...patch, ...o.over });
  if (!o.nolog) log(b, db, me, l, { act, col: 'items', item: id, kind: cur.kind, of: cur.of, prev: cur.log, v, ...o.log });
  return b.commit(); };
const raw = f => env.withSecurityRulesDisabled(c => f(c.firestore()));
const TASK = { subject: 'คณิต', detail: 'หน้า 45', date: '2026-12-25', time: '16:00', imgs: [] };
const Q = { subject: 'คณิต', ask: '1+1', choices: ['1', '2'], answer: 1, why: '', img: null };
(async () => {
  env = await initializeTestEnvironment({ projectId: 'demo-rules', firestore: { host: '127.0.0.1', port: 8085, rules: fs.readFileSync(__dirname + '/../firestore.rules', 'utf8') } });
  await env.clearFirestore();
  const O = U('own'), A = U('ann'), B = U('bob'), X = U('out'), N = env.unauthenticatedContext().firestore();
  /* เปิดกลุ่ม */
  const open = (db, me) => { const b = writeBatch(db), l1 = nid('l'), l2 = nid('l');
    b.set(doc(db, 'club/main'), { owner: me, up: NOW(), log: l1, v: { goal: 50 } }); log(b, db, me, l1, { act: 'open', col: 'club', item: 'main', v: { goal: 50 } });
    b.set(doc(db, 'members/' + me), { ok: true, at: NOW(), up: NOW(), log: l2, v: FACE }); log(b, db, me, l2, { act: 'join', col: 'members', item: me, v: FACE }); return b.commit(); };
  await yes('first visitor can see club is missing', () => getDoc(doc(O, 'club/main')));
  await no('not signed in cannot read club', () => getDoc(doc(N, 'club/main')));
  await no('member without club', () => { const b = writeBatch(O), l = nid('l'); b.set(doc(O, 'members/own'), { ok: true, at: NOW(), up: NOW(), log: l, v: FACE }); log(b, O, 'own', l, { act: 'join', col: 'members', item: 'own', v: FACE }); return b.commit(); });
  await yes('first login becomes owner', () => open(O, 'own'));
  await no('second login cannot take over', () => open(A, 'ann'));
  await no('outsider reads club', () => getDoc(doc(X, 'club/main')));
  /* ขอเข้า */
  const ask = (db, me, o = {}) => setDoc(doc(db, 'asks/' + me), { at: NOW(), email: me + '@x.test', v: { ...FACE, name: me }, ...o });
  await yes('ask', () => ask(A, 'ann')); await yes('ask b', () => ask(B, 'bob')); await yes('ask again', () => ask(X, 'out'));
  await no('ask with fake email', () => ask(X, 'out', { email: 'own@x.test' }));
  await no('ask for another', () => setDoc(doc(X, 'asks/zed'), { at: NOW(), email: 'out@x.test', v: FACE }));
  await no('ask with long name', () => ask(X, 'out', { v: { ...FACE, name: 'x'.repeat(21) } }));
  await no('friend reads others ask', () => getDoc(doc(A, 'asks/bob'))); await no('friend lists asks', () => getDocs(collection(A, 'asks')));
  await yes('owner lists asks', () => getDocs(collection(O, 'asks')));
  await yes('own member doc missing is readable', () => getDoc(doc(A, 'members/ann')));
  const join = (db, by, who, face = FACE) => { const b = writeBatch(db), l = nid('l'); b.set(doc(db, 'members/' + who), { ok: true, at: NOW(), up: NOW(), log: l, v: face }); log(b, db, by, l, { act: 'join', col: 'members', item: who, v: face }); b.delete(doc(db, 'asks/' + who)); return b.commit(); };
  await no('self approve', () => join(A, 'ann', 'ann')); await no('outsider approves friend', () => join(A, 'ann', 'bob'));
  await yes('owner approves ann', () => join(O, 'own', 'ann', { ...FACE, name: 'ann' })); await yes('owner approves bob', () => join(O, 'own', 'bob', { ...FACE, name: 'bob' }));
  await no('friend approves outsider', () => join(A, 'ann', 'out'));
  /* คนนอก */
  const t1 = add(A, 'ann', 'task', TASK); await yes('friend adds task', t1.go);
  for (const c of ['items', 'members', 'log', 'live', 'weeks', 'tally', 'asks', 'boards']) { await no('outsider lists ' + c, () => getDocs(collection(X, c))); await no('anon lists ' + c, () => getDocs(collection(N, c))); }
  await no('outsider gets task', () => getDoc(doc(X, 'items/' + t1.id))); await no('outsider adds task', add(X, 'out', 'task', TASK).go); await no('anon gets task', () => getDoc(doc(N, 'items/' + t1.id)));
  await no('outsider gets a member', () => getDoc(doc(X, 'members/ann')));
  await yes('member lists items', () => getDocs(query(collection(B, 'items'), where('up', '>', Timestamp.fromMillis(0))))); await yes('member lists members', () => getDocs(collection(B, 'members'))); await yes('owner reads log', () => getDocs(query(collection(O, 'log'), orderBy('at', 'desc'), limit(30)))); await yes('owner reads log of one item', () => getDocs(query(collection(O, 'log'), where('item', '==', t1.id)))); await yes('owner gets a line', () => getDoc(doc(O, 'log/' + t1.l)));
  await no('member reads log', () => getDocs(query(collection(B, 'log'), orderBy('at', 'desc'), limit(30)))); await no('member reads log of one item', () => getDocs(query(collection(B, 'log'), where('item', '==', t1.id)))); await no('author reads own lines', () => getDocs(query(collection(A, 'log'), where('by', '==', 'ann')))); await no('author gets own line', () => getDoc(doc(A, 'log/' + t1.l)));
  /* เพิ่มแบบโกง */
  await no('add without log', add(A, 'ann', 'task', TASK, { nolog: 1 }).go);
  await no('add as someone else', add(A, 'ann', 'task', TASK, { over: { by: 'bob' } }).go);
  await no('log as someone else', add(A, 'ann', 'task', TASK, { log: { by: 'bob' } }).go);
  await no('log says different content', add(A, 'ann', 'task', TASK, { log: { v: { ...TASK, date: '2026-12-31' } } }).go);
  await no('log says different action', add(A, 'ann', 'task', TASK, { log: { act: 'edit' } }).go);
  await no('fake time on item', add(A, 'ann', 'task', TASK, { over: { at: Timestamp.fromMillis(1e12) } }).go);
  await no('fake time on log', add(A, 'ann', 'task', TASK, { log: { at: Timestamp.fromMillis(1e12) } }).go);
  await no('unknown kind', add(A, 'ann', 'boom', {}).go); await no('extra field', add(A, 'ann', 'task', { ...TASK, x: 1 }).go); await no('bad date', add(A, 'ann', 'task', { ...TASK, date: '<b>' }).go); await no('empty subject', add(A, 'ann', 'task', { ...TASK, subject: '' }).go); await no('too many photos', add(A, 'ann', 'task', { ...TASK, imgs: ['1', '2', '3', '4', '5'] }).go);
  await no('born flagged', add(A, 'ann', 'task', TASK, { over: { flags: { ann: 'x' } } }).go);
  /* แก้ */
  const T2 = { ...TASK, date: '2026-12-26' };
  await yes('creator edits', () => chg(A, 'ann', t1.id, 'edit', { v: T2 })); await yes('owner edits', () => chg(O, 'own', t1.id, 'edit', { v: TASK }));
  await no('friend edits', () => chg(B, 'bob', t1.id, 'edit', { v: T2 })); await no('friend edits pretending', () => chg(B, 'ann', t1.id, 'edit', { v: T2 }));
  await no('edit without log', () => chg(A, 'ann', t1.id, 'edit', { v: T2 }, { nolog: 1 })); await no('edit with wrong prev', () => chg(A, 'ann', t1.id, 'edit', { v: T2 }, { log: { prev: 'l1' } }));
  await no('edit reusing old log', async () => { let c; await raw(async d => { c = (await getDoc(doc(d, 'items/' + t1.id))).data(); }); return updateDoc(doc(A, 'items/' + t1.id), { v: T2, up: NOW(), mod: NOW(), ed: 'ann', act: 'edit', log: c.log }); });
  await no('change creator', () => chg(A, 'ann', t1.id, 'edit', { v: T2 }, { over: { by: 'bob' } })); await no('change created time', () => chg(A, 'ann', t1.id, 'edit', { v: T2 }, { over: { at: NOW() } }));
  await no('plain update', () => updateDoc(doc(A, 'items/' + t1.id), { v: T2 }));
  /* ลบ */
  await no('friend trashes', () => chg(B, 'bob', t1.id, 'trash', { gone: NOW() })); await no('friend deletes for real', () => deleteDoc(doc(B, 'items/' + t1.id))); await no('creator deletes for real', () => deleteDoc(doc(A, 'items/' + t1.id))); await no('owner deletes for real', () => deleteDoc(doc(O, 'items/' + t1.id)));
  await no('trash with old date', () => chg(A, 'ann', t1.id, 'trash', { gone: Timestamp.fromMillis(1e12) }));
  await yes('creator trashes', () => chg(A, 'ann', t1.id, 'trash', { gone: NOW() })); await no('edit in trash', () => chg(A, 'ann', t1.id, 'edit', { v: T2 })); await no('friend restores', () => chg(B, 'bob', t1.id, 'back', { gone: null })); await no('delete before 30 days', () => deleteDoc(doc(A, 'items/' + t1.id)));
  await yes('owner restores', () => chg(O, 'own', t1.id, 'back', { gone: null })); await yes('owner trashes', () => chg(O, 'own', t1.id, 'trash', { gone: NOW() })); await yes('creator restores', () => chg(A, 'ann', t1.id, 'back', { gone: null }));
  /* ประวัติ */
  await no('owner edits log', () => updateDoc(doc(O, 'log/' + t1.l), { act: 'x' })); await no('owner deletes log', () => deleteDoc(doc(O, 'log/' + t1.l))); await no('author edits log', () => updateDoc(doc(A, 'log/' + t1.l), { why: 'x' }));
  await no('log of nothing', () => setDoc(doc(A, 'log/fake'), { by: 'ann', at: NOW(), act: 'trash', col: 'items', item: t1.id, kind: 'task', of: null, prev: null, v: TASK, why: null }));
  /* แจ้งผิด */
  await yes('friend flags', () => chg(B, 'bob', t1.id, 'flag', { 'flags.bob': 'ครูเลื่อน' }, { log: { why: 'ครูเลื่อน' } })); await no('flag as another', () => chg(B, 'bob', t1.id, 'flag', { 'flags.own': 'x' }, { log: { why: 'x' } })); await no('flag with other reason in log', () => chg(B, 'bob', t1.id, 'flag', { 'flags.bob': 'a' }, { log: { why: 'b' } })); await no('flag plus edit', () => chg(B, 'bob', t1.id, 'flag', { 'flags.bob': 'a', v: T2 }, { log: { why: 'a' } }));
  await no('friend confirms', () => chg(O === B ? O : B, 'bob', t1.id, 'fine', { flags: {} })); await yes('creator confirms', () => chg(A, 'ann', t1.id, 'fine', { flags: {} })); await yes('flag again', () => chg(B, 'bob', t1.id, 'flag', { 'flags.bob': 'a' }, { log: { why: 'a' } })); await yes('take flag back', () => chg(B, 'bob', t1.id, 'unflag', { 'flags.bob': deleteField() })); await yes('flag 3', () => chg(B, 'bob', t1.id, 'flag', { 'flags.bob': 'a' }, { log: { why: 'a' } })); await yes('edit clears flag', () => chg(A, 'ann', t1.id, 'edit', { v: T2, flags: {} }));
  /* ความเห็น งานย่อย */
  const s1 = add(B, 'bob', 'say', { text: 'ส่งที่ไหน' }, { of: t1.id }); await yes('comment', s1.go); await no('comment without parent', add(B, 'bob', 'say', { text: 'x' }).go); await no('comment on missing', add(B, 'bob', 'say', { text: 'x' }, { of: 'nope' }).go); await no('other deletes comment', () => chg(A, 'ann', s1.id, 'trash', { gone: NOW() })); await yes('own comment delete', () => chg(B, 'bob', s1.id, 'trash', { gone: NOW() }));
  const p1 = add(A, 'ann', 'part', { text: 'หาข้อมูล', who: '', done: false }, { of: t1.id }); await yes('part', p1.go);
  await no('assign another', () => chg(B, 'bob', p1.id, 'part', { v: { text: 'หาข้อมูล', who: 'own', done: false } })); await yes('claim part', () => chg(B, 'bob', p1.id, 'part', { v: { text: 'หาข้อมูล', who: 'bob', done: false } })); await yes('tick part', () => chg(B, 'bob', p1.id, 'part', { v: { text: 'หาข้อมูล', who: 'bob', done: true } })); await no('change text of part', () => chg(B, 'bob', p1.id, 'part', { v: { text: 'อื่น', who: 'bob', done: true } })); await no('creator ticks by part act', () => chg(A, 'ann', p1.id, 'part', { v: { text: 'หาข้อมูล', who: 'bob', done: false } })); await yes('creator edits part', () => chg(A, 'ann', p1.id, 'edit', { v: { text: 'หาข้อมูล', who: 'bob', done: false } }));
  /* โจทย์ */
  const q1 = add(A, 'ann', 'question', Q); await yes('question', q1.go); await no('answer out of range', add(A, 'ann', 'question', { ...Q, answer: 2 }).go);
  const e1 = add(B, 'bob', 'explain', { text: 'นับนิ้ว' }, { of: q1.id }); await yes('explain', e1.go); await yes('like', () => updateDoc(doc(A, 'items/' + e1.id), { 'likes.ann': true, up: NOW() })); await no('like for another', () => updateDoc(doc(A, 'items/' + e1.id), { 'likes.own': true, up: NOW() })); await yes('unlike', () => updateDoc(doc(A, 'items/' + e1.id), { 'likes.ann': deleteField(), up: NOW() })); await no('like a task', () => updateDoc(doc(A, 'items/' + t1.id), { 'likes.ann': true, up: NOW() }));
  await yes('tally first', () => setDoc(doc(A, 'tally/' + q1.id), { n: increment(1), miss: increment(1) }, { merge: true })); await yes('tally second', () => setDoc(doc(B, 'tally/' + q1.id), { n: increment(1), miss: increment(0) }, { merge: true })); await no('tally jump', () => setDoc(doc(B, 'tally/' + q1.id), { n: increment(5), miss: increment(5) }, { merge: true })); await no('tally names', () => setDoc(doc(B, 'tally/' + q1.id), { n: increment(1), miss: increment(0), who: 'bob' }, { merge: true })); await no('tally of nothing', () => setDoc(doc(B, 'tally/zz'), { n: 1, miss: 0 })); await yes('top missed', () => getDocs(query(collection(B, 'tally'), orderBy('miss', 'desc'), limit(20))));
  /* สนามสอบ */
  const soon = Date.now() + 3600e3, R = { name: 'สนาม 1', subject: '', qs: [q1.id], min: 10, close: soon };
  const r1 = add(A, 'ann', 'room', R); await yes('room', r1.go); const res = (db, w) => doc(db, `items/${r1.id}/results/${w}`);
  await yes('start', () => setDoc(res(B, 'bob'), { at: NOW() })); await no('start for another', () => setDoc(res(B, 'own'), { at: NOW() })); await no('start with a score', () => setDoc(res(O, 'own'), { at: NOW(), right: 1 }));
  await no('score too high', () => updateDoc(res(B, 'bob'), { right: 2, total: 1, sec: 9, done: NOW() })); await yes('hand in', () => updateDoc(res(B, 'bob'), { right: 1, total: 1, sec: 9, done: NOW() })); await no('hand in twice', () => updateDoc(res(B, 'bob'), { right: 0, total: 1, sec: 9, done: NOW() })); await no('redo', () => setDoc(res(B, 'bob'), { at: NOW() }));
  await no('peek one before close', () => getDoc(res(A, 'bob'))); await no('peek all before close', () => getDocs(collection(A, `items/${r1.id}/results`))); await no('owner peeks before close', () => getDocs(collection(O, `items/${r1.id}/results`))); await yes('see own', () => getDoc(res(B, 'bob'))); await yes('see own missing', () => getDoc(res(O, 'own')));
  await no('change questions', () => chg(A, 'ann', r1.id, 'edit', { v: { ...R, min: 20 } })); await yes('move close time', () => chg(A, 'ann', r1.id, 'edit', { v: { ...R, close: soon + 1000 } }));
  await yes('close early', () => chg(A, 'ann', r1.id, 'edit', { v: { ...R, close: Date.now() + 2500 } })); await no('peek 2 seconds before close', () => runTransaction(O, t => t.get(res(O, 'bob')))); await new Promise(r => setTimeout(r, 3000));
  await yes('friend sees result after close', () => runTransaction(A, t => t.get(res(A, 'bob')))); await yes('owner sees result after close', () => runTransaction(O, t => t.get(res(O, 'bob')))); await yes('list on a new connection', () => getDocs(collection(U('ann'), `items/${r1.id}/results`))); await no('outsider reads result after close', () => runTransaction(X, t => t.get(res(X, 'bob')))); await no('outsider sees results', () => getDocs(collection(X, `items/${r1.id}/results`))); await no('reopen room', () => chg(A, 'ann', r1.id, 'edit', { v: { ...R, close: soon + 5000 } })); await no('start after close', () => setDoc(res(O, 'own'), { at: NOW() }));
  /* ชุดสอบกลาง */
  const SET = { name: 'ชุด 1', subject: 'คณิต', qs: [q1.id, 'q2', 'q3'], min: 6, mixq: false, mixc: true }, set1 = add(B, 'bob', 'set', SET); await yes('any member makes a set', set1.go);
  await no('set without questions', add(A, 'ann', 'set', { ...SET, qs: [] }).go); await no('set with 101 questions', add(A, 'ann', 'set', { ...SET, qs: Array(101).fill('q') }).go); await no('set with extra field', add(A, 'ann', 'set', { ...SET, x: 1 }).go); await no('outsider makes a set', add(X, 'out', 'set', SET).go);
  await yes('creator changes time and order', () => chg(B, 'bob', set1.id, 'edit', { v: { ...SET, min: 9, mixq: true } })); await no('friend edits set', () => chg(A, 'ann', set1.id, 'edit', { v: SET })); await no('change questions of a set', () => chg(B, 'bob', set1.id, 'edit', { v: { ...SET, qs: ['q9'] } })); await no('move set to another subject', () => chg(B, 'bob', set1.id, 'edit', { v: { ...SET, subject: 'อื่น' } })); await yes('owner edits set', () => chg(O, 'own', set1.id, 'edit', { v: SET }));
  const R1 = (right, o = {}) => ({ at: NOW(), right, total: 3, sec: 60, old: 1, n: 1, last: right, lsec: 60, lat: NOW(), e: 'e1', ...o }), put = (db, who, row, id = set1.id) => () => setDoc(doc(db, 'boards/' + id), { [who]: row }, { merge: true }), more = (n, last, o = {}) => ({ n, last, lsec: 50, lat: NOW(), e: 'e' + n, ...o });
  await no('first score above total', put(A, 'ann', R1(4))); await no('first score as text', put(A, 'ann', R1('3'))); await no('first with a better latest', put(A, 'ann', R1(1, { last: 3 }))); await no('first as second try', put(A, 'ann', R1(1, { n: 2 }))); await no('first with extra field', put(A, 'ann', R1(1, { x: 1 }))); await no('first with old time', put(A, 'ann', R1(1, { at: Timestamp.fromMillis(1e12) }))); await no('score for another', put(A, 'bob', R1(1))); await no('score of a question', put(A, 'ann', R1(1), q1.id)); await no('score of nothing', put(A, 'ann', R1(1), 'zz')); await no('outsider scores', put(X, 'out', R1(1)));
  await yes('first score', put(A, 'ann', R1(1))); await yes('friend first score', put(B, 'bob', R1(2))); await no('first score again', put(A, 'ann', R1(3))); await no('raise first score', put(A, 'ann', more(2, 3, { right: 3 }))); await no('erase practice note', put(A, 'ann', more(2, 3, { old: 0 }))); await no('skip a try', put(A, 'ann', more(3, 3))); await no('latest above total', put(A, 'ann', more(2, 4))); await no('latest of another', put(A, 'bob', more(2, 0)));
  await yes('second try', put(A, 'ann', more(2, 3))); await yes('third try', put(A, 'ann', more(3, 0))); await no('take score back', () => updateDoc(doc(A, 'boards/' + set1.id), { ann: deleteField() })); await no('wipe the board', () => setDoc(doc(A, 'boards/' + set1.id), { ann: R1(3) })); await no('delete the board', () => deleteDoc(doc(O, 'boards/' + set1.id)));
  await yes('everyone reads boards', () => getDocs(collection(O, 'boards'))); await no('outsider reads boards', () => getDocs(collection(X, 'boards'))); await no('anon reads board', () => getDoc(doc(N, 'boards/' + set1.id)));
  await yes('trash set', () => chg(B, 'bob', set1.id, 'trash', { gone: NOW() })); await no('score in trashed set', put(O, 'own', R1(1)));
  await raw(d => updateDoc(doc(d, 'items/' + set1.id), { gone: Timestamp.fromMillis(Date.now() - 31 * 864e5) })); await yes('purge set with its board', () => { const b = writeBatch(A); b.delete(doc(A, 'items/' + set1.id)); b.delete(doc(A, 'boards/' + set1.id)); return b.commit(); });
  { const b = writeBatch(A); for (let i = 0; i < 5; i++) { const id = nid('i'), l = nid('l'); b.set(doc(A, 'items/' + id), { kind: 'set', of: null, by: 'ann', at: NOW(), up: NOW(), mod: NOW(), ed: 'ann', act: 'add', log: l, gone: null, flags: {}, likes: {}, v: SET }); log(b, A, 'ann', l, { act: 'add', col: 'items', item: id, kind: 'set', v: SET }); } await yes('five sets in one go', () => b.commit()); }
  /* ถามเพื่อน หมวดวิชา งานที่ยังไม่รู้วัน */
  const h1 = add(B, 'bob', 'help', { text: '', done: false }, { of: q1.id }); await yes('ask about a question', h1.go); await no('ask about nothing', add(B, 'bob', 'help', { text: 'x', done: false }).go); await yes('answer an ask', add(A, 'ann', 'say', { text: 'ลองนับนิ้ว' }, { of: h1.id }).go); await yes('asker marks done', () => chg(B, 'bob', h1.id, 'edit', { v: { text: '', done: true } })); await no('friend marks done', () => chg(A, 'ann', h1.id, 'edit', { v: { text: '', done: false } }));
  await yes('chapter under a subject', add(A, 'ann', 'subject', { name: 'ไฟฟ้าสถิต', color: 1, under: 'ฟิสิกส์' }).go); await no('chapter under a list', add(A, 'ann', 'subject', { name: 'ไฟฟ้าสถิต', color: 1, under: ['x'] }).go);
  const VAGUE = { ...TASK, date: '', time: '', month: '2026-12' }; await yes('task without a date', add(A, 'ann', 'task', VAGUE).go); await no('no date and no month', add(A, 'ann', 'task', { ...TASK, date: '' }).go); await no('date and month together', add(A, 'ann', 'task', { ...VAGUE, date: '2026-12-25' }).go); await no('odd month', add(A, 'ann', 'task', { ...VAGUE, month: 'ธันวา' }).go);
  await yes('task with reminders', add(A, 'ann', 'task', { ...TASK, warn: [7, 1, 0] }).go); await yes('task without reminders', add(A, 'ann', 'task', { ...TASK, warn: [] }).go); await no('odd reminder day', add(A, 'ann', 'task', { ...TASK, warn: [99] }).go); await no('reminder is not a list', add(A, 'ann', 'task', { ...TASK, warn: 7 }).go); await no('reminder is text', add(A, 'ann', 'task', { ...TASK, warn: ['<b>'] }).go);
  { const w = add(A, 'ann', 'task', { ...TASK, warn: [7] }); await yes('own reminders', w.go); await no('friend changes reminders', () => chg(B, 'bob', w.id, 'edit', { v: { ...TASK, warn: [] } })); await yes('creator changes reminders', () => chg(A, 'ann', w.id, 'edit', { v: { ...TASK, warn: [3, 1] } })); await yes('owner changes reminders', () => chg(O, 'own', w.id, 'edit', { v: { ...TASK, warn: [] } })); }
  const t9 = add(A, 'ann', 'task', VAGUE); await yes('vague task', t9.go); await yes('date found later', () => chg(A, 'ann', t9.id, 'edit', { v: TASK }));
  /* รอบอ่าน อันดับ */
  const rd = add(B, 'bob', 'round', { read: 25, rest: 5, loops: 4, start: Date.now() }); await yes('round', rd.go); await no('edit round', () => chg(B, 'bob', rd.id, 'edit', { v: { read: 50, rest: 5, loops: 4, start: 1 } })); await no('friend closes round', () => chg(A, 'ann', rd.id, 'trash', { gone: NOW() })); await yes('opener closes round', () => chg(B, 'bob', rd.id, 'trash', { gone: NOW() }));
  const huge = add(B, 'bob', 'round', { read: 5000, rest: 0, loops: 300, start: Date.now() }); await yes('round of any length', huge.go);
  for (const [name, v] of [['no minutes', { read: 0 }], ['half minute', { read: 1.5 }], ['negative rest', { rest: -1 }], ['no loops', { loops: 0 }], ['text', { read: '25' }], ['too large', { loops: 1e7 }]]) await no('round with ' + name, add(B, 'bob', 'round', { read: 25, rest: 5, loops: 4, start: Date.now(), ...v }).go);
  const aged = (id, v) => raw(d => updateDoc(doc(d, 'items/' + id), { v })), ago = Date.now() - 5 * 864e5;
  await aged(huge.id, { read: 600, rest: 0, loops: 20, start: ago }); await no('delete long round that is still running', () => deleteDoc(doc(A, 'items/' + huge.id)));
  await aged(huge.id, { read: 600, rest: 0, loops: 4, start: ago }); await yes('delete round that ended two days ago', () => deleteDoc(doc(A, 'items/' + huge.id)));
  const live = { from: Date.now(), until: Date.now() + 1500e3, mode: 'read', round: null, up: NOW() };
  await yes('live', () => setDoc(doc(A, 'live/ann'), live)); await no('live for another', () => setDoc(doc(A, 'live/bob'), live)); await no('live for a year', () => setDoc(doc(A, 'live/ann'), { ...live, until: Date.now() + 9e10 })); await yes('live list', () => getDocs(query(collection(B, 'live'), where('until', '>', Date.now()))));
  await yes('week mine', () => setDoc(doc(A, 'weeks/2026-12-21'), { ann: 3600 }, { merge: true })); await yes('week bob', () => setDoc(doc(B, 'weeks/2026-12-21'), { bob: 60 }, { merge: true })); await no('week of another', () => setDoc(doc(B, 'weeks/2026-12-21'), { ann: 0 }, { merge: true })); await no('week too long', () => setDoc(doc(B, 'weeks/2026-12-21'), { bob: 604801 }, { merge: true })); await no('week overwrite', () => setDoc(doc(B, 'weeks/2026-12-21'), { bob: 70 }));
  /* ส่วนตัว */
  await yes('private write', () => setDoc(doc(A, 'users/ann/keep/ticks'), { m: { a: 1 } })); await yes('private read', () => getDoc(doc(A, 'users/ann/keep/ticks'))); await no('friend reads private', () => getDoc(doc(B, 'users/ann/keep/ticks'))); await no('owner reads private', () => getDoc(doc(O, 'users/ann/keep/ticks'))); await no('friend writes private', () => setDoc(doc(B, 'users/ann/keep/ticks'), { m: {} })); await no('owner lists private notes', () => getDocs(collection(O, 'users/ann/mine')));
  /* รูป */
  const pic = (db, me, of, size, o = {}) => setDoc(doc(db, 'images/' + nid('m')), { by: me, at: NOW(), of, w: 10, h: 10, data: Bytes.fromUint8Array(new Uint8Array(size)), ...o });
  await yes('photo on own task', () => pic(A, 'ann', t1.id, 200000)); await no('photo too big', () => pic(A, 'ann', t1.id, 400001)); await no('photo on others task', () => pic(B, 'bob', t1.id, 100)); await yes('owner photo', () => pic(O, 'own', t1.id, 100)); await no('photo as text', () => pic(A, 'ann', t1.id, 1, { data: 'abc' }));
  await yes('task with photo in one go', () => { const t = add(B, 'bob', 'task', { ...TASK, imgs: ['mm1'] }), b = writeBatch(B), l = nid('l'), id = nid('i'); b.set(doc(B, 'items/' + id), { kind: 'task', of: null, by: 'bob', at: NOW(), up: NOW(), mod: NOW(), ed: 'bob', act: 'add', log: l, gone: null, flags: {}, likes: {}, v: { ...TASK, imgs: ['mm1'] } }); log(b, B, 'bob', l, { act: 'add', col: 'items', item: id, kind: 'task', v: { ...TASK, imgs: ['mm1'] } }); b.set(doc(B, 'images/mm1'), { by: 'bob', at: NOW(), of: id, w: 1, h: 1, data: Bytes.fromUint8Array(new Uint8Array(10)) }); return b.commit(); });
  await yes('see photo', () => getDoc(doc(A, 'images/mm1'))); await no('outsider sees photo', () => getDoc(doc(X, 'images/mm1'))); await no('friend deletes photo', () => deleteDoc(doc(A, 'images/mm1'))); await no('list photos', () => getDocs(collection(A, 'images'))); await yes('own photo delete', () => deleteDoc(doc(B, 'images/mm1')));
  /* ครบ 30 วัน */
  await raw(async d => { await updateDoc(doc(d, 'items/' + t1.id), { gone: Timestamp.fromMillis(Date.now() - 31 * 864e5) }); await setDoc(doc(d, 'images/old'), { by: 'ann', at: Timestamp.now(), of: t1.id, w: 1, h: 1, data: Bytes.fromUint8Array(new Uint8Array(1)) }); });
  await no('delete photo of others while item exists', () => deleteDoc(doc(B, 'images/old'))); await yes('anyone purges after 30 days with children', () => { const b = writeBatch(B); b.delete(doc(B, 'items/' + t1.id)); b.delete(doc(B, 'items/' + p1.id)); b.delete(doc(B, 'images/old')); return b.commit(); });
  /* เปลี่ยนชื่อ เอาออก เป้า */
  const me = async (db, by, who, act, patch) => { let c; await raw(async d => { c = (await getDoc(doc(d, 'members/' + who))).data(); }); const l = nid('l'), b = writeBatch(db); b.update(doc(db, 'members/' + who), { up: NOW(), log: l, ...patch }); log(b, db, by, l, { act, col: 'members', item: who, prev: c.log, v: patch.v ?? c.v }); return b.commit(); };
  await yes('rename self', () => me(A, 'ann', 'ann', 'me', { v: { name: 'แอน', hue: 2, form: 1 } })); await no('rename another', () => me(A, 'ann', 'bob', 'me', { v: FACE })); await no('friend removes friend', () => me(A, 'ann', 'bob', 'out', { ok: false })); await no('self made owner', () => updateDoc(doc(A, 'club/main'), { owner: 'ann' })); await no('owner removes self', () => me(O, 'own', 'own', 'out', { ok: false }));
  const goal = async (db, by, g) => { let c; await raw(async d => { c = (await getDoc(doc(d, 'club/main'))).data(); }); const l = nid('l'), b = writeBatch(db); b.update(doc(db, 'club/main'), { up: NOW(), log: l, v: { goal: g } }); log(b, db, by, l, { act: 'goal', col: 'club', item: 'main', prev: c.log, v: { goal: g } }); return b.commit(); };
  await yes('owner sets goal', () => goal(O, 'own', 60)); await no('friend sets goal', () => goal(A, 'ann', 10)); await no('delete club', () => deleteDoc(doc(O, 'club/main')));
  await yes('owner removes bob', () => me(O, 'own', 'bob', 'out', { ok: false })); await no('removed reads', () => getDocs(collection(B, 'items'))); await no('removed adds', add(B, 'bob', 'task', TASK).go); await no('removed returns alone', () => me(B, 'bob', 'bob', 'join', { ok: true })); await yes('removed asks again', () => ask(B, 'bob')); await yes('owner takes back', () => me(O, 'own', 'bob', 'join', { ok: true })); await yes('back in', () => getDocs(collection(B, 'items')));
  /* ชุดการ์ดและโน้ตใหญ่ */
  const big = { title: 'ศัพท์', subject: '', cards: Array.from({ length: 200 }, (_, i) => ({ id: 'c' + i, f: 'คำ' + i, b: 'ความหมาย' + i })) }; await yes('big deck', add(A, 'ann', 'deck', big).go); await no('deck too big', add(A, 'ann', 'deck', { ...big, cards: [...big.cards, { id: 'z', f: 'a', b: 'b' }] }).go); await yes('long note', add(A, 'ann', 'note', { title: 'ก', subject: '', body: 'ก'.repeat(20000) }).go); await no('note too long', add(A, 'ann', 'note', { title: 'ก', subject: '', body: 'ก'.repeat(20001) }).go);
  await yes('period', add(A, 'ann', 'period', { subject: 'คณิต', day: 1, from: '08:30', to: '09:20', room: '', teacher: '' }).go); await yes('exam', add(A, 'ann', 'exam', { name: 'ปลายภาค', date: '2027-02-22', time: '' }).go); await yes('subject', add(A, 'ann', 'subject', { name: 'คณิต', color: 0 }).go); await yes('subject and task at once', () => { const b = writeBatch(A), a1 = nid('i'), a2 = nid('i'), l1 = nid('l'), l2 = nid('l'); for (const [id, l, kind, v] of [[a1, l1, 'subject', { name: 'วิทย์', color: 1 }], [a2, l2, 'task', TASK]]) { b.set(doc(A, 'items/' + id), { kind, of: null, by: 'ann', at: NOW(), up: NOW(), mod: NOW(), ed: 'ann', act: 'add', log: l, gone: null, flags: {}, likes: {}, v }); log(b, A, 'ann', l, { act: 'add', col: 'items', item: id, kind, v }); } return b.commit(); });
  console.log('passed', pass, 'failed', bad.length); for (const x of bad) console.log(' -', x);
  await env.cleanup(); process.exit(bad.length ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2); });
