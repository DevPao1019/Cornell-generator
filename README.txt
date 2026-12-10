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


=== อัปเดต ธ.ค. 2026: แท็บใหม่ การ์ดจาก PDF และกลุ่ม ===
หน้าใหม่: /today (วันนี้)  /make (สร้าง)  /flashcards (ทบทวน)  /groups (กลุ่ม)  ทุกหน้ามีแถบเมนู 5 แท็บจาก shell.js (ธีมครีม/มืดสลับได้ที่ไอคอนเฟืองมุมขวาบน เก็บในเครื่อง)
ลิงก์เดิม /generator /planner /prompts ใช้ได้เหมือนเดิม ข้อมูล Planner เดิมไม่ได้ย้าย

ต้องทำเองหนึ่งครั้งหลัง deploy (ไม่ทำ กลุ่มจะใช้ไม่ได้ แต่หน้าอื่นใช้ได้ปกติ):
  Firebase console > Firestore Database > แท็บ Rules > ก๊อปเนื้อหาไฟล์ firestore.rules ทั้งไฟล์ไปวางแทน > Publish
  (Vercel ไม่ได้อัปโหลดไฟล์นี้ให้ ต้องวางเองทุกครั้งที่ไฟล์นี้เปลี่ยน)

Flashcards เก็บอะไรที่ไหน
- ชุดการ์ด รูปที่อัปโหลดเอง และไฟล์ PDF เก็บใน IndexedDB ของเบราว์เซอร์ (ในเครื่อง)
- ตัวการ์ด กล่อง คำตอบ เลขหน้า และรอบทวน ซิงก์ขึ้น Firestore ที่ users/{uid}/data
- รูปสไลด์ไม่ถูกอัปโหลด การ์ดจาก PDF เก็บแค่ "หน้า N ของไฟล์นี้" เปิดอีกเครื่องให้ใส่ PDF เดิมแล้วรูปขึ้นเอง
- รูปที่อัปโหลดเอง (ไม่ใช่จาก PDF) ยังไม่ซิงก์และยังแชร์เข้ากลุ่มไม่ได้

กลุ่ม
- สร้างกลุ่มได้คนละ 5 กลุ่ม กลุ่มละไม่เกิน 50 คน (ตั้งใน groups/index.html: MAX_GROUPS, MAX_MEMBERS)
- คนขอเข้าด้วยรหัส 6 ตัว แอดมินกดรับก่อนถึงจะเห็นของในกลุ่ม (rules บังคับ ไม่ใช่แค่หน้าเว็บ)
- ของที่แชร์เป็นสำเนา คนคัดลอกไปแก้ได้โดยไม่กระทบของเจ้าของ

สรุปด้วย AI ปิดไว้เป็นค่าเริ่มต้น เปิดได้โดยตั้ง AI_ENABLED=1 ใน Vercel แล้ว Redeploy
อัปเดต: shell.css + shell.js แทน nav.js (แถบบน ธีม เอฟเฟกต์ปุ่ม และการเปลี่ยนหน้าแบบนุ่ม ใช้ร่วมกันทุกหน้า)
Flashcards: เน้นการ์ดรูปจากสไลด์ (เพิ่มได้หลายหน้าพร้อมกัน เช่น 8, 11-14) การ์ดข้อความเป็นตัวเสริม
นำเข้าการ์ด: ลากไฟล์ .json มาวาง หรือวางข้อความที่ได้จาก AI ได้เลย ระบบแกะ ``` ให้เอง
แนบไฟล์ PDF ครั้งเดียวต่อเด็ค ไฟล์อยู่ในเครื่องผู้ใช้เท่านั้น

--- อัปเดต: ลดต้นทุน AI + แชร์เด็คพร้อมรูป ---
* summary: โหมด "ประหยัด" (ค่าเริ่มต้น) ส่งข้อความที่ดึงจาก PDF ไปแทนภาพ ยกเว้นสไลด์ที่มีตัวอักษรน้อยกว่า 160 ตัวจะส่งภาพ; โหมด "แม่นยำ" ส่งภาพทุกสไลด์ api/summarize.js รับ slides[{n,txt?,img?}] (ต้องมีอย่างใดอย่างหนึ่ง)
* แชร์เข้ากลุ่ม: Flashcards ย่อรูปหน้าสไลด์ที่การ์ดใช้เป็น WebP ~800px แล้วหน้า groups แบ่งเป็นก้อน (ไม่เกิน ~700 KB ต่อเอกสาร, รวมไม่เกิน ~6 MB ต่อเด็ค) เก็บใน groups/{gid}/blobs/{itemId}_i{k} ใช้ rules เดิม ไม่ต้องแก้ firestore.rules; ตอนคัดลอกจะดึงรูปมาเก็บในเครื่อง (ไม่ทับรูปที่มีอยู่แล้ว)
* ไฟล์ .deck.json ที่โหลดจากปุ่มส่งออกแนบ "pics" (รูปย่อ) ด้วย นำเข้าแล้วรูปขึ้นเอง

--- อัปเดต: หน้าคลังเด็ค (flashcards) ---
* เปิดหน้า Flashcards จะเจอ "เด็คของฉัน" แบบ Drive: โฟลเดอร์วิชา (ใช้ช่อง course ของเด็ค ซิงก์ไปกับเด็คอยู่แล้ว) + เด็คที่ยังไม่จัดวิชา + ตัวอย่าง; โฟลเดอร์ว่างที่สร้างเองเก็บในเครื่อง (ui.folders)
* ปุ่ม "+ สร้าง" มีเมนู เด็คใหม่ / โฟลเดอร์วิชาใหม่ / นำเข้าการ์ด; สร้างเด็คต้องใส่ชื่อก่อน กดยกเลิกแล้วไม่สร้างอะไร
* เมนู ⋮ ต่อเด็ค: เปลี่ยนชื่อ/ย้ายวิชา, ทำสำเนา, แชร์, บันทึกไฟล์, ลบ (ลบแล้วกด "เลิกทำ" ได้ 7 วินาที)
* ในเด็คมี breadcrumb เด็คของฉัน › วิชา › ชื่อเด็ค; ปุ่ม Back ของเบราว์เซอร์กลับหน้าคลัง
