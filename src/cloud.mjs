// ตัวเชื่อม Firebase หน้าเว็บเรียกผ่านคำสั่งไม่กี่ตัวนี้เท่านั้น (demo.js มีคำสั่งชุดเดียวกันให้หน้าลองเล่น)
// แก้ไฟล์นี้แล้วต้องสร้าง cloud.js ใหม่ ดูวิธีใน README.md
import { initializeApp } from 'firebase/app';
import { getAuth, connectAuthEmulator, onAuthStateChanged, signInWithPopup, signInWithCredential, reauthenticateWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { getMessaging, getToken } from 'firebase/messaging';
import { initializeFirestore, connectFirestoreEmulator, collection, doc, query, where, orderBy, limit, startAfter, getDoc, getDocs, onSnapshot, runTransaction, writeBatch, serverTimestamp, deleteField, arrayUnion, increment, Timestamp, Bytes } from 'firebase/firestore';

const NOW = { $: 'now' }, DEL = { $: 'del' };
const enc = x => x === NOW ? serverTimestamp() : x === DEL ? deleteField() : x instanceof Date ? Timestamp.fromDate(x) : x instanceof Uint8Array ? Bytes.fromUint8Array(x)
  : Array.isArray(x) ? x.map(enc)
  : x && typeof x === 'object' ? ('$inc' in x ? increment(x.$inc) : '$add' in x ? arrayUnion(...x.$add) : Object.fromEntries(Object.entries(x).filter(([, v]) => v !== undefined).map(([k, v]) => [k, enc(v)])))
  : x;
// เวลาเป็นตัวเลขมิลลิวินาที รูปเป็น Uint8Array หน้าเว็บจึงไม่ต้องรู้จัก Firebase
const dec = x => x instanceof Timestamp ? x.toMillis() : x instanceof Bytes ? x.toUint8Array() : Array.isArray(x) ? x.map(dec)
  : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, dec(v)])) : x;
const row = s => ({ ...dec(s.data({ serverTimestamps: 'estimate' })), id: s.id, ...(s.metadata.hasPendingWrites && { _wait: true }) });

window.openCloud = config => {
  const app = initializeApp({ messagingSenderId: config.appId?.split(':')[1], ...config }), auth = getAuth(app), db = initializeFirestore(app, {});
  auth.languageCode = 'th';
  if (config.emulator) { connectAuthEmulator(auth, 'http://127.0.0.1:9095', { disableWarnings: true }); connectFirestoreEmulator(db, '127.0.0.1', 8085); }
  const ask = (path, o = {}, after) => query(collection(db, path), ...(o.where ?? []).map(([f, op, v]) => where(f, op, enc(v))), ...(o.order ? [orderBy(...o.order)] : []), ...(after ? [startAfter(after)] : []), ...(o.limit ? [limit(o.limit)] : []));
  const list = async (path, o = {}, after) => {
    const s = await getDocs(ask(path, o, after)), full = o.limit && s.size === o.limit;
    return { rows: s.docs.map(row), more: full ? () => list(path, o, s.docs.at(-1)) : null };
  };
  return {
    NOW, DEL, inc: n => ({ $inc: n }), add: (...x) => ({ $add: x }),
    newId: () => doc(collection(db, 'x')).id,
    onUser: cb => onAuthStateChanged(auth, u => cb(u && { uid: u.uid, email: u.email })),
    login: () => { const p = new GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); return signInWithPopup(auth, p); },
    logout: () => signOut(auth),
    // แจ้งเตือนบนเครื่อง: เลขเครื่องไว้รับ และสิทธิ์ส่งที่ Google ถามเจ้าของเว็บตอนกด (ใช้ได้ราวหนึ่งชั่วโมง)
    device: reg => getToken(getMessaging(app), { serviceWorkerRegistration: reg }),
    pushKey: async () => {
      const p = new GoogleAuthProvider(); p.addScope('https://www.googleapis.com/auth/firebase.messaging'); p.setCustomParameters({ login_hint: auth.currentUser.email });
      return GoogleAuthProvider.credentialFromResult(await reauthenticateWithPopup(auth.currentUser, p))?.accessToken;
    },
    ...(config.emulator && { testLogin: (sub, email) => signInWithCredential(auth, GoogleAuthProvider.credential(JSON.stringify({ sub, email, email_verified: true }))) }),
    // fresh: อ่านผ่าน transaction เพราะกติกาที่ดูเวลาปัจจุบัน (ผลสอบหลังปิดสนาม) อาจใช้เวลาตอนเปิดสายฟังค้างไว้
    read: async (path, { fresh } = {}) => { const r = doc(db, path), s = fresh ? await runTransaction(db, t => t.get(r)) : await getDoc(r); return s.exists() ? row(s) : null; },
    list,
    watch: (path, o, cb, fail) => path.split('/').length % 2 === 0
      ? onSnapshot(doc(db, path), { includeMetadataChanges: true }, s => cb(s.exists() ? row(s) : null, { cache: s.metadata.fromCache }), fail)
      : onSnapshot(ask(path, o), { includeMetadataChanges: true }, s => {
        const ch = s.docChanges();
        cb({ all: () => s.docs.map(row), changed: ch.filter(c => c.type !== 'removed').map(c => row(c.doc)), removed: ch.filter(c => c.type === 'removed').map(c => c.doc.id) }, { cache: s.metadata.fromCache });
      }, fail),
    commit: ops => {
      const b = writeBatch(db);
      for (const [op, path, data] of ops) {
        const r = doc(db, path);
        if (op === 'set') b.set(r, enc(data)); else if (op === 'merge') b.set(r, enc(data), { merge: true }); else if (op === 'update') b.update(r, enc(data)); else b.delete(r);
      }
      return b.commit();
    },
  };
};
