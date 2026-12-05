STUDY KIT — วิธีขึ้น Vercel + เปิด Login ด้วย Google
====================================================

ทำไมรอบที่แล้วขึ้น 404
- zip เก่ามีโฟลเดอร์ซ้อน (cornell-note-generator/cornell-note-generator/index.html)
- Vercel หา index.html ที่ "ชั้นบนสุด" ไม่เจอ เลยขึ้น 404
- zip นี้แก้แล้ว: แตกไฟล์แล้วต้องเห็น index.html อยู่ชั้นแรกของโฟลเดอร์ทันที

ขั้นที่ 1  ขึ้นเว็บ (ยังไม่ต้องมี Login ก็ใช้ได้)
1. แตก zip จะได้โฟลเดอร์ study-kit-site
2. เปิดดูข้างใน ต้องเห็น index.html, auth.js, generator, planner อยู่ตรงนั้นเลย
3. vercel.com > Add New > Project > ลากโฟลเดอร์ study-kit-site ไปวาง (หรือใช้ GitHub)
   Framework Preset: Other   Build command: เว้นว่าง   Output directory: เว้นว่าง
4. Deploy เสร็จจะได้ลิงก์ เช่น study-kit-xxx.vercel.app
   หน้าแรก /   Generator /generator   Planner /planner

ขั้นที่ 2  เปิด Login ด้วย Google (ฟรี ใช้ Firebase)
1. console.firebase.google.com > Add project (ปิด Google Analytics ได้)
2. Build > Authentication > Get started > Sign-in method > Google > Enable > Save
3. Authentication > Settings > Authorized domains > Add domain
   ใส่โดเมน Vercel ของเรา เช่น study-kit-xxx.vercel.app (และโดเมนจริงถ้ามี)
4. Build > Firestore Database > Create database > เลือก asia-southeast1 > Production mode
   แท็บ Rules > ก๊อปเนื้อหาไฟล์ firestore.rules ไปวางแทน > Publish
5. Project settings (รูปเฟือง) > Your apps > ไอคอน </> (Web) > ตั้งชื่อ > Register
   จะเห็น firebaseConfig ก๊อป apiKey, authDomain, projectId, appId
   ไปวางในไฟล์ firebase-config.js แทน YOUR_...
6. Deploy ขึ้น Vercel ใหม่อีกรอบ (ลากโฟลเดอร์ใหม่ หรือ push GitHub)

หมายเหตุ
- apiKey ของ Firebase เปิดเผยในหน้าเว็บได้ตามปกติ ความปลอดภัยมาจาก Rules ในขั้นที่ 4
- Login ตอนนี้ใช้ซิงก์ Planner ข้ามเครื่อง และเก็บรายชื่อ (ชื่อ+อีเมล) ใน Firestore > users
- Generator ใช้ได้โดยไม่ต้อง Login ไฟล์สไลด์ไม่ถูกอัปโหลด
- แก้ไฟล์ privacy.html ให้ตรงกับการใช้งานจริง และใส่ช่องทางติดต่อ ก่อนเปิดให้คนทั่วไปใช้
- แทนที่ [@YOUR_HANDLE] ใน index.html ด้วยชื่อเพจ


=== ฟังก์ชันสรุปด้วย AI (เฉพาะเจ้าของ) /summary ===
หน้านี้ไม่มีลิงก์จากหน้าแรก ใครเปิดก็ใช้ไม่ได้ถ้าอีเมลไม่อยู่ใน ALLOWED_EMAILS (เซิร์ฟเวอร์ตรวจเอง)

ตั้งค่าใน Vercel: Project > Settings > Environment Variables แล้ว Redeploy
  ANTHROPIC_API_KEY   คีย์จาก console.anthropic.com (ห้ามใส่ในโค้ด)
  ALLOWED_EMAILS      อีเมล Google ของคุณ (หลายอันคั่นด้วย comma)
  FIREBASE_API_KEY    ค่า apiKey เดียวกับใน firebase-config.js
  SUMMARY_MODEL       (ไม่ต้องใส่ก็ได้) ค่าเริ่มต้น claude-sonnet-5-5

กันค่าใช้จ่ายบานปลาย: ตั้ง Spend limit ที่ console.anthropic.com > Settings > Limits
ดูโทเคนที่ใช้ต่อครั้ง: Vercel > Logs ค้นคำว่า summarize
