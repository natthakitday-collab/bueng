# บึงอ่านหนังสือ

ที่อ่านหนังสือของกลุ่มเพื่อน: งานที่ต้องส่ง วันสอบ ตารางเรียน คลังโจทย์ แฟลชการ์ด ตัวจับเวลา และการอ่านพร้อมกัน
หน้าเว็บอยู่บน GitHub Pages ข้อมูลอยู่ใน Firebase แผนฟรี (Spark) ล็อกอินด้วยบัญชี Google

## เปิดเว็บครั้งแรก

ทำในคอมครั้งเดียว

1. **GitHub Pages** ใน repo นี้ไปที่ Settings → Pages หัวข้อ Build and deployment เลือก Source เป็น Deploy from a branch เลือก `main` กับ `/ (root)` แล้วกด Save รอไม่เกิน 10 นาทีจะได้ที่อยู่ `https://<ชื่อผู้ใช้>.github.io/<ชื่อ repo>/`
2. **สร้างโปรเจกต์ Firebase** ที่ https://console.firebase.google.com ไม่ต้องเปิด Google Analytics และไม่ต้องเปิด Gemini
3. **เพิ่มเว็บแอป** หน้าแรกของโปรเจกต์กดไอคอนเว็บ `</>` ตั้งชื่ออะไรก็ได้ ไม่ต้องติ๊ก Firebase Hosting กด Register app แล้วคัดลอกส่วน `firebaseConfig = { ... }` มาใส่ใน `config.js`:

   ```js
   window.CONFIG = {
     apiKey: '...',
     authDomain: '...',
     projectId: '...',
     appId: '...',
   };
   ```

4. **เปิดล็อกอิน** เมนู Authentication → Get started → แท็บ Sign-in method → Google → Enable เลือกอีเมลติดต่อ แล้ว Save
5. **อนุญาตโดเมน** Authentication → แท็บ Settings → Authorized domains → Add domain ใส่ `<ชื่อผู้ใช้>.github.io` (ไม่มี https และไม่มีชื่อ repo)
6. **สร้างฐานข้อมูล** เมนู Firestore → Create database เลือก Standard edition, Database ID ปล่อยเป็น `(default)`, ที่ตั้ง `asia-southeast1` (สิงคโปร์), Production mode
7. **วางกติกา** Firestore → แท็บ Rules ลบของเดิมทั้งหมด วางทุกบรรทัดจาก `firestore.rules` แล้วกด Publish
8. **เข้าเว็บเป็นคนแรก** คนแรกที่ล็อกอินจะเป็นเจ้าของเว็บ จึงต้องเข้าเองให้เรียบร้อยก่อนส่งลิงก์ให้ใคร

ค่าใน `config.js` เปิดเผยได้ เป็นแค่ที่อยู่ของโปรเจกต์ ([คำอธิบายจาก Firebase](https://firebase.google.com/docs/projects/api-keys)) สิ่งที่กันข้อมูลคือ `firestore.rules`
อย่าเปิด Gemini หรือบริการอื่นของ Google ในโปรเจกต์เดียวกัน และอย่าใส่ไฟล์ service account หรือรหัสผ่านใดลงใน repo นี้

## ปัญหาที่อาจเจอ

| อาการ | วิธีแก้ |
|---|---|
| ขึ้นว่าเว็บยังไม่ได้ต่อฐานข้อมูล | `config.js` ยังเป็น `null` หรือเว็บยังไม่อัปเดต รอสักครู่แล้วกด Ctrl+Shift+R |
| ขึ้นว่ายังไม่ได้อนุญาตโดเมน | ทำข้อ 5 |
| ขึ้นว่าฐานข้อมูลยังไม่ได้วางกติกา | ทำข้อ 7 |
| เพื่อนใช้บัญชี Google ของโรงเรียนแล้วเข้าไม่ได้ | บัญชีโรงเรียนของคนอายุต่ำกว่า 18 ถูกปิดไม่ให้ล็อกอินเว็บข้างนอกจนกว่าโรงเรียนจะอนุญาต ใช้ Gmail ส่วนตัวแทน ([Google](https://support.google.com/a/answer/13288950)) |
| คนอื่นล็อกอินก่อนจนกลายเป็นเจ้าของ | ใน Firestore แท็บ Data ลบ collection `club` `members` `log` แล้วเข้าเว็บเองเป็นคนแรก |
| เจ้าของเว็บเปลี่ยนบัญชี Google | รับบัญชีใหม่เข้ากลุ่มก่อน แล้วใน Firestore แก้ `club/main` ช่อง `owner` เป็นเลขประจำตัว (uid) ของบัญชีใหม่ ดูได้ในหน้า Authentication |
| ล็อกอินในแอป LINE ไม่ได้ | Google ไม่ให้ล็อกอินในเบราว์เซอร์ของแอป ใช้ลิงก์จากปุ่ม "คัดลอกลิงก์ชวนเพื่อน" ซึ่งต่อท้ายด้วย `?openExternalBrowser=1` |
| ขึ้นว่าวันนี้ใช้ครบโควตา | แผนฟรีอ่านได้วันละ 50,000 ครั้ง เขียน 20,000 ครั้ง เริ่มนับใหม่ช่วงบ่ายตามเวลาไทย |

## ไฟล์

| ไฟล์ | ทำอะไร |
|---|---|
| `index.html` `style.css` | หน้าและหน้าตาทั้งหมด |
| `config.js` | ค่าเชื่อมต่อ Firebase ใส่ `'demo'` แทนจะเป็นหน้าลองเล่นที่ไม่บันทึกอะไร |
| `core.js` | ของใช้ร่วม ที่เก็บข้อมูล ตัวจับเวลา |
| `katex/` | ตัวเขียนสูตร KaTeX 0.19.1 (สัญญาอนุญาต MIT) โหลดเฉพาะตอนเจอสูตร |
| `share.js` | สิ่งที่รายการของกลุ่มทุกแบบมีเหมือนกัน: ใครกรอก แก้ ลบ แจ้งว่าผิด ประวัติ รูป |
| `work.js` `quiz.js` `learn.js` `read.js` `club.js` | หน้างาน ข้อสอบ การ์ด อ่าน ประวัติกับกลุ่ม |
| `sets.js` | ชุดสอบกลาง และอันดับคะแนนสอบ |
| `pond.js` | วาดบึงบัว |
| `deep.js` | วาดใต้บึง ฉากหลังส่วนล่างของหน้าหลัก และปลาที่ว่ายหนีเมาส์ |
| `scene.js` | ฉากหลังของแต่ละหน้า หน้าจับเวลามีบัวของคุณบานตามเวลาที่อ่าน |
| `santa.js` | ซานตาว่ายน้ำในหน้าหลัก กดแล้วมีของขวัญ หมดเทศกาลแล้วลบบรรทัดนี้ใน `index.html` ได้ |
| `angler.js` | คนตกปลาในเมนู ตะขอตามปุ่มที่ชี้ และทุ่นบนเมนูมือถือ |
| `feel.js` | กลีบบัวกระเด็นเมื่อกดปุ่ม หน้าที่ยืดเมื่อเลื่อนสุด และของที่ลอยขึ้นมาตอนเปิดหน้า |
| `boot.js` | หน้าก่อนเข้ากลุ่ม และเริ่มเว็บ (โหลดไฟล์สุดท้าย) |
| `cloud.js` | ตัวเชื่อม Firebase สร้างจาก `src/cloud.mjs` ห้ามแก้ตรง ๆ |
| `demo.js` | ฐานข้อมูลจำลองของหน้าลองเล่น |
| `firestore.rules` | กติกาว่าใครอ่านและแก้อะไรได้ เซิร์ฟเวอร์ของ Google เป็นคนตรวจ |

แก้ไฟล์แล้ว:

- ใส่โจทย์ทีละหลายข้อ: ข้อสอบ > เพิ่มโจทย์ > เลือกไฟล์โจทย์ เป็นไฟล์ JSON แบบ `{"bueng":1,"questions":[{"subject","ask","choices","answer","why","img"}]}` โดย `answer` นับจาก 0 และ `img` เป็น `data:image/...` สูตรเขียนระหว่าง `$` กับ `$` อย่าใส่ไฟล์โจทย์ไว้ใน repo นี้ เพราะใครก็เปิดดูได้
- ใส่ตารางเรียนทั้งสัปดาห์: ปฏิทินส่งงาน > ตารางเรียน > เพิ่มคาบ > ใส่ทั้งตารางจากไฟล์ เป็นไฟล์ JSON แบบ `{"bueng":1,"periods":[{"subject","day","from","to","room","teacher"}],"colors":{"วิชา":0}}` โดย `day` 1 คือวันจันทร์ เวลาเขียนแบบ `08:40` สีเป็นเลข 0 ถึง 7 จะไม่ใส่ก็ได้ คาบที่เวลาชนกับของเดิมจะถูกข้าม ไฟล์ตารางจริงมีชื่อครู อย่าใส่ไว้ใน repo นี้
- เพิ่มเลข `?v=` ใน `index.html` ทุกบรรทัดพร้อมกัน เครื่องของเพื่อนจะได้ไม่ใช้ไฟล์เก่าปนใหม่
- แก้ `src/cloud.mjs` หรืออัปเดต Firebase ให้รัน `sh src/build.sh`
- แก้ `firestore.rules` ให้รัน `sh src/test-rules.sh` ผ่านก่อน แล้วนำไปวางใน Firebase และกด Publish เอง การอัปเดต repo ไม่ได้เปลี่ยนกติกาบนเซิร์ฟเวอร์

## โครงสร้างข้อมูล

เวลาทุกช่องที่เซิร์ฟเวอร์ลงให้คือ `at` (สร้าง) `up` (เปลี่ยนล่าสุด) `mod` (แก้เนื้อหาล่าสุด) ห้ามเปลี่ยนชื่อช่องหรือ id เพราะของที่บันทึกแล้วผูกอยู่

```
club/main                  { owner, up, log, v:{goal} }                 goal = เป้าอ่านรวม ชั่วโมงต่อสัปดาห์
members/{uid}              { ok, at, up, log, v:{name, hue, form} }     ok เป็น false เมื่อถูกนำออก
asks/{uid}                 { at, email, v }                             คำขอเข้ากลุ่ม ลบเมื่อรับหรือไม่รับ
items/{id}                 { kind, of, by, at, up, mod, ed, act, log, gone, flags, likes, v }
items/{room}/results/{uid} { at } แล้วเติม { right, total, sec, done }  ของคนอื่นอ่านได้หลังปิดสนาม
images/{id}                { by, at, of, w, h, data }                   รูปย่อแล้ว ไม่เกิน 400,000 ไบต์
log/{id}                   { by, at, act, col, item, kind, of, prev, v, why }   ประวัติ เพิ่มได้อย่างเดียว อ่านได้เฉพาะเจ้าของเว็บ
live/{uid}                 { from, until, mode, round, up }             ใครกำลังอ่านอยู่
weeks/{วันจันทร์}            { uid: วินาทีที่อ่าน }                         แต่ละคนเขียนได้แค่ช่องของตัวเอง
weeks/quiz-right quiz-done { uid: จำนวนข้อ }                          อันดับโจทย์: ข้อที่เคยทำถูก และข้อที่ทำแล้ว ใช้กติกาเดียวกับ weeks
boards/{id ชุดสอบ}          { uid: {at, right, total, sec, old, n, last, lsec, lat, e} }   คะแนนชุดสอบกลาง right กับ sec คือรอบแรก last กับ lsec คือรอบล่าสุด n จำนวนรอบ old ข้อที่เคยทำมาก่อน e รหัสการสอบรอบล่าสุด
tally/{id โจทย์}            { n, miss }                                  จำนวนครั้งที่ทำและที่ผิด ไม่เก็บว่าใคร
users/{uid}/...            ของส่วนตัว: keep/ticks keep/marks keep/srs keep/me months/{YYYY-MM} mine/{id}
```

`items` ใช้โครงเดียวกันทุกแบบ `by` คือคนกรอก `ed` คือคนแก้ล่าสุด `gone` คือเวลาที่ลงถังขยะ `of` คือ id ของรายการแม่ ส่วน `v` ต่างกันตาม `kind`:

```
task      { subject, detail, date, time, imgs, month?, warn? }   month ใช้แทน date เมื่อยังไม่รู้วันส่ง warn คือเตือนกี่วันก่อนส่ง เช่น [7, 1] ว่าง = ไม่เตือน ไม่มีช่องนี้ = 7 กับ 3
say       { text }             ความเห็นใต้งาน       help    { text, done }       คำถามใต้โจทย์
part      { text, who, done }  งานย่อย               explain { text }             วิธีคิดใต้โจทย์
question  { subject, ask, choices, answer, why, img }                           answer เริ่มนับที่ 0
exam      { name, date, time }                      period  { subject, day, from, to, room, teacher }
subject   { name, color, under? }  under = วิชาแม่    deck    { title, subject, cards:[{id, f, b}] }
note      { title, subject, body }                  round   { read, rest, loops, start }
room      { name, subject, qs, min, close }         สนามสอบ
note คือโน้ตจากรุ่นก่อน ไม่มีหน้าให้เปิดแล้ว แต่ข้อมูลเดิมยังอยู่ อย่าใช้ชื่อนี้ซ้ำ
set       { name, subject, qs, min, mixq, mixc }    ชุดสอบกลาง mixq สุ่มลำดับโจทย์ mixc สุ่มตัวเลือก
```

ทุกครั้งที่เปลี่ยน `items` `members` หรือ `club` ต้องเขียนบรรทัดใหม่ใน `log` มาพร้อมกันในชุดเดียว ไม่อย่างนั้นกติกาไม่ให้บันทึก
