// GET /api/tts?k=<id>  เสียงบรรยายหน้าวิธีใช้ (/tutorial) จาก ElevenLabs
// รับเฉพาะ id ที่อยู่ใน api/_tts_lines.json (สร้างโดย tools/tutorial/build.py) จึงใช้สร้างเสียงข้อความอื่นไม่ได้
// เสียงถูกเก็บใน CDN ของ Vercel 1 ปี: แต่ละประโยคเสียเครดิต ElevenLabs ครั้งเดียว ข้อความเปลี่ยน id ก็เปลี่ยนเอง
// Env: ELEVENLABS_API_KEY (ต้องมี), ELEVENLABS_VOICE_TH, ELEVENLABS_VOICE_EN (voice id), ELEVENLABS_MODEL (ค่าเริ่มต้น eleven_v3)

const LINES = require("./_tts_lines.json");

module.exports = async (req, res) => {
  const k = String((req.query && req.query.k) || "");
  const line = LINES[k];
  if (!line) { res.setHeader("Cache-Control", "no-store"); return res.status(404).json({ error: "unknown line" }); }
  const key = process.env.ELEVENLABS_API_KEY;
  if (!key) { res.setHeader("Cache-Control", "no-store"); return res.status(503).json({ error: "voice not configured" }); }
  const voice = (line.lang === "en" ? process.env.ELEVENLABS_VOICE_EN : process.env.ELEVENLABS_VOICE_TH)
    || process.env.ELEVENLABS_VOICE || "JBFqnCBsd6RMkjVDRZzb";
  try {
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voice)}?output_format=mp3_44100_64`, {
      method: "POST",
      headers: { "xi-api-key": key, "Content-Type": "application/json", Accept: "audio/mpeg" },
      body: JSON.stringify({
        text: line.text,
        model_id: process.env.ELEVENLABS_MODEL || "eleven_v3",
        language_code: line.lang,
        voice_settings: { stability: 0.5, similarity_boost: 0.75 }
      })
    });
    if (!r.ok) {
      const msg = (await r.text()).slice(0, 300);
      res.setHeader("Cache-Control", "no-store");
      return res.status(502).json({ error: "elevenlabs " + r.status, detail: msg });
    }
    const buf = Buffer.from(await r.arrayBuffer());
    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader("Cache-Control", "public, max-age=86400, s-maxage=31536000, immutable");
    return res.status(200).send(buf);
  } catch (e) {
    res.setHeader("Cache-Control", "no-store");
    return res.status(502).json({ error: String(e && e.message || e) });
  }
};
