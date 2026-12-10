// POST /api/summarize  (owner only)
// Header: Authorization: Bearer <Firebase ID token>
// Body: { lecture: {title, objectives, keywords}, slides: [{ n, txt?, img? }] }  txt = ข้อความในสไลด์ (ถูกกว่าภาพมาก), img = base64 JPEG (no prefix) ต้องมีอย่างน้อยอย่างใดอย่างหนึ่ง
// Env: AI_ENABLED=1 (เปิดใช้), ANTHROPIC_API_KEY, ALLOWED_EMAILS (comma separated), FIREBASE_API_KEY, SUMMARY_MODEL (optional)

const SYSTEM = `คุณช่วยนักศึกษาแพทย์ไทยทำสรุปแบบ Cornell ลายมือ จากสไลด์ที่ได้รับ (ข้อความที่ดึงจากสไลด์ และ/หรือภาพ) ตอบเป็น JSON array เท่านั้น ห้ามมีข้อความอื่น

แต่ละสไลด์ให้ object:
{"n": เลขสไลด์ตามที่ให้มา,
 "title": ชื่อหัวข้อสั้นๆ,
 "sub": 1 บรรทัดบอกว่าสไลด์นี้พูดถึงอะไร,
 "flow": [["ป้ายลูกศร (ว่างได้)","ขั้นตอน"], ...]  // ลำดับเหตุการณ์หรือกลไก ถ้าสไลด์ไม่มีลำดับให้ใช้ [],
 "notes": [["หัวข้อสั้น","คำอธิบายสั้น"], ...],  // 2-4 รายการ
 "cues": ["คำถามกระตุ้นความจำสั้นๆ", ...],        // 2-3 ข้อ ใช้ปิดฝั่งขวาแล้วตอบ
 "summ": "สรุป 1 บรรทัด"}

กฎ:
- ภาษาไทยกระชับ ศัพท์แพทย์เป็นอังกฤษ ประโยคสั้น ไม่ใช้เครื่องหมาย "·"
- ใช้ <n>ตัวเลข</n> ครอบตัวเลข ค่า หรือสูตรที่ต้องจำ และ <hl>คำ</hl> ครอบคำสำคัญไม่เกิน 1-2 จุดต่อสไลด์
- ทุกอย่างต้องมาจากสไลด์ ถ้าเติมเองจากความรู้ทั่วไป (เฉลยเคส ตัวเลขที่คำนวณเอง ชื่อยา) ให้ขึ้นต้นข้อความนั้นด้วย "† "
- ห้ามแต่งตัวเลข ชื่ออาจารย์ หรือข้อมูลที่ไม่เห็นในภาพ ถ้าอ่านไม่ออกให้ข้าม
- สไลด์ที่เป็นแค่ภาพ ให้อธิบายสิ่งที่ภาพแสดง ไม่ต้องยัดเนื้อหา
- ถ้ามีเฉพาะข้อความ (ไม่มีภาพ) อย่าเดาเนื้อหาของรูปหรือแผนภาพที่ไม่ได้อยู่ในข้อความ
- ตอบให้สั้นที่สุดที่ยังครบใจความ ไม่เขียนซ้ำกันระหว่าง notes กับ summ
- ใช้ตัวห้อยตัวยกด้วย <sub></sub> และ <sup></sup> ได้`;

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  // ปิด/เปิดฟีเจอร์ AI ที่ Vercel: ตั้ง AI_ENABLED=1 เพื่อเปิด (ไม่ตั้ง = ปิด ไม่มีค่าใช้จ่าย)
  const on = process.env.AI_ENABLED === "1";
  if (req.method === "GET") return res.status(200).json({ on });
  if (req.method !== "POST") return res.status(405).json({ error: "method" });
  if (!on) return res.status(503).json({ error: "ai_off" });

  const { ANTHROPIC_API_KEY, ALLOWED_EMAILS, FIREBASE_API_KEY } = process.env;
  if (!ANTHROPIC_API_KEY || !ALLOWED_EMAILS || !FIREBASE_API_KEY)
    return res.status(500).json({ error: "server_not_configured" });

  // 1) verify the Firebase login token
  const token = (req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  if (!token) return res.status(401).json({ error: "no_token" });
  let email = "";
  try {
    const r = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${FIREBASE_API_KEY}`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ idToken: token })
    });
    if (!r.ok) return res.status(401).json({ error: "bad_token" });
    const u = ((await r.json()).users || [])[0];
    if (!u || !u.emailVerified) return res.status(401).json({ error: "bad_token" });
    email = String(u.email || "").toLowerCase();
  } catch { return res.status(502).json({ error: "auth_unreachable" }); }

  // 2) allowlist
  const allow = ALLOWED_EMAILS.split(",").map(s => s.trim().toLowerCase()).filter(Boolean);
  if (!allow.includes(email)) return res.status(403).json({ error: "not_allowed" });

  // 3) validate input
  const b = req.body || {};
  const slides = Array.isArray(b.slides) ? b.slides : [];
  if (!slides.length || slides.length > 6) return res.status(400).json({ error: "slides_1_to_6" });
  for (const s of slides) {
    const hasImg = typeof s.img === "string" && s.img.length > 0 && s.img.length <= 900000;
    const hasTxt = typeof s.txt === "string" && s.txt.trim().length > 0;
    if (!Number.isInteger(s.n) || (s.img != null && !hasImg) || (!hasImg && !hasTxt))
      return res.status(400).json({ error: "bad_slide" });
    s.txt = hasTxt ? s.txt.trim().slice(0, 5000) : "";
  }
  const L = b.lecture || {};
  const ctx = [
    L.title && `เลคเชอร์: ${String(L.title).slice(0, 200)}`,
    L.objectives && `วัตถุประสงค์การเรียนรู้:\n${String(L.objectives).slice(0, 1500)}`,
    L.keywords && `คำสำคัญ: ${String(L.keywords).slice(0, 400)}`
  ].filter(Boolean).join("\n");

  const content = [];
  for (const s of slides) {
    content.push({ type: "text", text: `สไลด์ ${s.n}${s.txt ? `\nข้อความในสไลด์:\n${s.txt}` : ""}${s.img ? "" : "\n(ส่งเฉพาะข้อความ ไม่มีภาพ)"}` });
    if (s.img) content.push({ type: "image", source: { type: "base64", media_type: "image/jpeg", data: s.img } });
  }
  content.push({ type: "text", text: `${ctx ? ctx + "\n\n" : ""}สรุปสไลด์ ${slides.map(s => s.n).join(", ")} เป็น JSON array ตามรูปแบบที่กำหนด` });

  // 4) call Claude
  let r;
  try {
    r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({
        model: process.env.SUMMARY_MODEL || "claude-sonnet-5-5",
        max_tokens: 4500, system: SYSTEM,
        messages: [{ role: "user", content }]
      })
    });
  } catch { return res.status(502).json({ error: "api_unreachable" }); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) return res.status(502).json({ error: "api_error", detail: (j.error && j.error.message) || r.status });

  const text = (j.content || []).filter(c => c.type === "text").map(c => c.text).join("");
  let out;
  try {
    const m = text.match(/\[[\s\S]*\]/);
    out = JSON.parse(m ? m[0] : text);
    if (!Array.isArray(out)) throw 0;
  } catch { return res.status(502).json({ error: "bad_json", raw: text.slice(0, 500) }); }

  // 5) log usage so the cost per lecture can be measured (see Vercel logs)
  console.log(JSON.stringify({ evt: "summarize", email, slides: slides.length, textOnly: slides.filter(s => !s.img).length, usage: j.usage }));
  return res.status(200).json({ slides: out, usage: j.usage || null });
};
