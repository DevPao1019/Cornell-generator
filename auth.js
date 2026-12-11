import { firebaseConfig } from "/firebase-config.js";
const V = "10.12.2", B = `https://www.gstatic.com/firebasejs/${V}/`;
const ready = !String(firebaseConfig.apiKey || "").startsWith("YOUR");
let dTok = null, dExp = 0, dForce = false;
// โปรไฟล์ที่ตั้งเองในหน้าตั้งค่า (ชื่อ + รูป) เก็บที่ users/{uid}/data/profile และจำไว้ในเครื่องให้ขึ้นทันที
let prof = {};
const PIC = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/;
const escH = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const cleanProf = p => { p = p && typeof p === "object" ? p : {}; const o = {}; if (typeof p.name === "string" && p.name.trim()) o.name = p.name.trim().slice(0, 40); if (typeof p.pic === "string" && PIC.test(p.pic) && p.pic.length < 200000) o.pic = p.pic; return o; };
const profKey = () => "sk.prof." + (user ? user.uid : "");
function readProfCache() { try { prof = cleanProf(JSON.parse(localStorage.getItem(profKey()) || "{}")); } catch (e) { prof = {}; } }
let user = null, fa = null, fs = null, auth = null, db = null;
const subs = [];
const SK = window.SK = {
  ready, get user() { return user; },
  onUser(cb) { subs.push(cb); if (inited) cb(user); },
  async login() {
    if (!ready) { alert("ยังไม่ได้ตั้งค่า Firebase (ดูไฟล์ README)"); return; }
    try { await fa.signInWithPopup(auth, new fa.GoogleAuthProvider()); }
    catch (e) { if (e.code === "auth/popup-blocked" || e.code === "auth/operation-not-supported-in-this-environment") await fa.signInWithRedirect(auth, new fa.GoogleAuthProvider()); else if (e.code !== "auth/popup-closed-by-user") alert("เข้าสู่ระบบไม่สำเร็จ: " + e.code); }
  },
  logout() { return fa && fa.signOut(auth); },
  async token() { return auth && auth.currentUser ? auth.currentUser.getIdToken() : null; },
  async load(key) { if (!user) return null; const s = await fs.getDoc(fs.doc(db, "users", user.uid, "data", key)); return s.exists() ? s.data().v : null; },
  async save(key, v) { if (!user) return; await fs.setDoc(fs.doc(db, "users", user.uid, "data", key), { v, at: fs.serverTimestamp() }); },
  // ขอสิทธิ์ Google Drive แบบ drive.file (เห็นเฉพาะไฟล์ที่เว็บนี้สร้าง) ไว้อัปโหลด PDF ตอนแชร์เด็ค
  async driveToken() {
    if (dTok && Date.now() < dExp) return dTok;
    if (!auth || !auth.currentUser) throw new Error("ต้อง login ก่อน");
    const p = new fa.GoogleAuthProvider();
    p.addScope("https://www.googleapis.com/auth/drive.file");
    // ถ้าครั้งก่อนไม่ได้ติ๊กช่อง Google Drive ให้ Google ถามใหม่ทั้งหน้า (ไม่งั้นจะได้สิทธิ์เดิมที่ไม่มี Drive กลับมา)
    p.setCustomParameters(dForce ? { login_hint: auth.currentUser.email || "", prompt: "consent" } : { login_hint: auth.currentUser.email || "" });
    const r = await fa.reauthenticateWithPopup(auth.currentUser, p);
    const c = fa.GoogleAuthProvider.credentialFromResult(r);
    if (!c || !c.accessToken) throw new Error("ไม่ได้รับสิทธิ์ Drive");
    // หน้าต่างของ Google ให้เลือกติ๊กสิทธิ์ทีละข้อได้ เช็กว่าได้สิทธิ์ Drive มาจริงก่อนใช้
    try {
      const ti = await fetch("https://oauth2.googleapis.com/tokeninfo?access_token=" + encodeURIComponent(c.accessToken));
      if (ti.ok) { const j = await ti.json(); if (!String(j.scope || "").split(" ").includes("https://www.googleapis.com/auth/drive.file")) { dForce = true; const e = new Error("ยังไม่ได้อนุญาตให้ใช้ Google Drive กดอีกครั้ง แล้วติ๊กช่อง \"ดู แก้ไข สร้าง และลบไฟล์ Google ไดรฟ์ที่คุณใช้กับแอปนี้\" ในหน้าต่างของ Google ด้วย"); e.code = "drive/scope"; throw e; } }
    } catch (e) { if (e.code === "drive/scope") throw e; }
    dForce = false; dTok = c.accessToken; dExp = Date.now() + 50 * 60 * 1000; return dTok;
  },
  // แปลงคำตอบ error ของ Drive เป็นข้อความไทยที่บอกสาเหตุจริง ใช้ทั้งหน้าการ์ดและหน้ากลุ่ม
  async driveFail(r, what) {
    let j=null;try{j=await r.json()}catch(e){}
    const e=(j&&j.error)||{},rs=[...(e.errors||[]).map(x=>x&&x.reason),...(e.details||[]).map(x=>x&&x.reason)].filter(Boolean),has=(...k)=>k.some(x=>rs.includes(x));
    console.warn("drive",r.status,j);let m;
    if(r.status===401){SK.driveReset();m="สิทธิ์ Google Drive หมดอายุแล้ว กดอีกครั้งเพื่อขอใหม่"}
    else if(has("SERVICE_DISABLED","accessNotConfigured")||/has not been used|is disabled/i.test(e.message||""))m="ยังไม่ได้เปิด Google Drive API ในโปรเจกต์ Firebase ของเว็บนี้ เจ้าของเว็บต้องเปิดใน Google Cloud Console ก่อน (เปิดแล้วรอ 2 ถึง 5 นาที)";
    else if(has("insufficientPermissions","ACCESS_TOKEN_SCOPE_INSUFFICIENT","insufficientScopes")){SK.driveReset(true);m="ยังไม่ได้อนุญาตให้ใช้ Google Drive กดอีกครั้ง แล้วติ๊กช่อง Google ไดรฟ์ในหน้าต่างของ Google ด้วย"}
    else if(has("storageQuotaExceeded","quotaExceeded"))m="พื้นที่ Google Drive ของบัญชีนี้เต็ม";
    else if(has("rateLimitExceeded","userRateLimitExceeded","RATE_LIMIT_EXCEEDED"))m="ส่งคำขอถี่เกินไป รอสักครู่แล้วลองใหม่";
    else if(has("domainPolicy"))m="บัญชีองค์กรนี้ปิดการใช้ Google Drive กับแอปภายนอก ลองใช้บัญชี Gmail ส่วนตัว";
    else m=what+" (HTTP "+r.status+(rs[0]?" "+rs[0]:"")+")";
    const er=new Error(m);er.code="drive/"+(rs[0]||r.status);return er},
  // ล้างสิทธิ์ Drive ที่เก็บไว้ (หมดอายุ หรือสิทธิ์ไม่พอ) ครั้งหน้าจะขอใหม่
  driveReset(force) { dTok = null; dExp = 0; if (force) dForce = true; },
  // สิทธิ์ Drive ที่ขอไว้แล้วในรอบนี้ (ไม่เปิดหน้าต่างใหม่) ใช้สำรอง/ดึงรูปเงียบๆ หลังจากผู้ใช้กดอนุญาตครั้งแรก
  driveTokenNow() { return dTok && Date.now() < dExp && auth && auth.currentUser ? dTok : null; },
  get apiKey() { return firebaseConfig.apiKey; },
  get profile() { return { ...prof }; },
  get displayName() { return user ? (prof.name || user.displayName || user.email || "") : ""; },
  get photo() { return user ? (prof.pic || user.photoURL || "") : ""; },
  async setProfile(p) {
    if (!user) throw new Error("ต้อง login ก่อน");
    prof = cleanProf(p);
    try { localStorage.setItem(profKey(), JSON.stringify(prof)); } catch (e) {}
    widget(); profUI(); window.dispatchEvent(new CustomEvent("sk-profile", { detail: SK.profile }));
    await SK.save("profile", prof);
  },
  // สำหรับหน้าที่ต้องใช้ Firestore โดยตรง เช่น /groups
  get fs() { return fs; }, get db() { return db; }
};
let inited = false;
function widget() {
  const el = document.getElementById("auth"); if (!el) return;
  el.innerHTML = user
    ? `<span class="sk-u">${SK.photo ? `<img src="${escH(SK.photo)}" alt="" referrerpolicy="no-referrer">` : ""}<span>${escH(SK.displayName)}</span></span><button type="button" class="sk-b alt" id="sk-out">ออกจากระบบ</button>`
    : `<button type="button" class="sk-b" id="sk-in"><svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.5l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.6 5.4 2.7 13.3l7.8 6C12.4 13.7 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 7l7.4 5.7c4.3-4 6.9-9.9 6.9-17.2z"/><path fill="#FBBC05" d="M10.5 28.7A14.5 14.5 0 0 1 9.5 24c0-1.6.3-3.2.8-4.7l-7.8-6A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.7l7.9-6z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.2-13.5-9.9l-7.9 6C6.6 42.6 14.6 48 24 48z"/></svg>เข้าสู่ระบบด้วย Google</button>`;
  const i = document.getElementById("sk-in"), o = document.getElementById("sk-out");
  if (i) i.onclick = SK.login; if (o) o.onclick = SK.logout;
}
const css = document.createElement("style");
css.textContent = `#auth{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.sk-b{font:inherit;font-size:14px;font-weight:600;display:inline-flex;align-items:center;gap:8px;border:1.5px solid #e6dfd0;background:#fff;color:#22306b;border-radius:999px;padding:8px 14px;min-height:42px;cursor:pointer}.sk-b.alt{background:transparent}.sk-b:focus-visible{outline:2px solid #c2185b;outline-offset:2px}.sk-u{display:inline-flex;align-items:center;gap:8px;font-size:14px}.sk-u img{width:28px;height:28px;border-radius:50%}`;
document.head.appendChild(css);
/* ส่วนโปรไฟล์ในแผงตั้งค่า (shell.js สร้างกล่อง #sk-prof ไว้ให้) */
let pend = null;
function square(file, n) {
  return new Promise((res, rej) => {
    const u = URL.createObjectURL(file), im = new Image();
    im.onload = () => { const s = Math.min(im.naturalWidth, im.naturalHeight), c = document.createElement("canvas"); c.width = c.height = n;
      c.getContext("2d").drawImage(im, (im.naturalWidth - s) / 2, (im.naturalHeight - s) / 2, s, s, 0, 0, n, n); URL.revokeObjectURL(u); res(c.toDataURL("image/jpeg", .85)); };
    im.onerror = () => { URL.revokeObjectURL(u); rej(new Error("เปิดรูปนี้ไม่ได้")); }; im.src = u;
  });
}
function profUI() {
  const el = document.getElementById("sk-prof"); if (!el) return;
  if (!user) { el.innerHTML = `<p class="sk-pf-off">เข้าสู่ระบบก่อน แล้วตั้งชื่อและรูปโปรไฟล์ได้ที่นี่</p>`; return; }
  const pic = pend || SK.photo, nm = SK.displayName;
  el.innerHTML = `<div class="sk-pf"><span class="sk-av">${pic ? `<img src="${escH(pic)}" alt="รูปโปรไฟล์" referrerpolicy="no-referrer">` : escH((nm || "?").slice(0, 1))}</span>
    <div class="sk-pf-f"><label for="sk-pn">ชื่อที่แสดง</label><input id="sk-pn" type="text" maxlength="40" autocomplete="nickname" value="${escH(prof.name || "")}" placeholder="${escH(user.displayName || "")}">
    <div class="sk-pf-r"><label class="sk-pf-b">เปลี่ยนรูป<input type="file" id="sk-pp" accept="image/*" hidden></label>${prof.name || prof.pic || pend ? `<button type="button" class="sk-pf-b alt" id="sk-px">ใช้ของ Google</button>` : ""}</div></div></div>
    <div class="sk-pf-s"><button type="button" class="sk-pf-b on" id="sk-ps">บันทึกโปรไฟล์</button><span id="sk-pm" role="status"></span></div>`;
  const msg = t => { const m = document.getElementById("sk-pm"); if (m) m.textContent = t; };
  document.getElementById("sk-pp").onchange = async e => { const f = e.target.files[0]; e.target.value = ""; if (!f) return;
    try { pend = await square(f, 192); const n = document.getElementById("sk-pn").value; profUI(); document.getElementById("sk-pn").value = n; msg("กดบันทึกเพื่อใช้รูปนี้"); } catch (er) { msg(er.message); } };
  const save = async p => { msg("กำลังบันทึก…"); try { pend = null; await SK.setProfile(p); msg("บันทึกแล้ว"); } catch (er) { msg("บันทึกไม่สำเร็จ: " + (er.message || er)); } };
  document.getElementById("sk-ps").onclick = () => save({ ...prof, name: document.getElementById("sk-pn").value, ...(pend ? { pic: pend } : {}) });
  const x = document.getElementById("sk-px"); if (x) x.onclick = () => save({});
  document.getElementById("sk-pn").onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); document.getElementById("sk-ps").click(); } };
}
function fire() { inited = true; widget(); profUI(); subs.forEach(cb => { try { cb(user); } catch (e) { console.error(e); } }); }
if (!ready) { fire(); }
else {
  try {
    const [app, a, f] = await Promise.all([import(B + "firebase-app.js"), import(B + "firebase-auth.js"), import(B + "firebase-firestore.js")]);
    fa = a; fs = f;
    const ap = app.initializeApp(firebaseConfig); auth = a.getAuth(ap); db = f.getFirestore(ap);
    a.getRedirectResult(auth).catch(() => {});
    a.onAuthStateChanged(auth, async u => {
      user = u; pend = null; prof = {};
      if (u) { readProfCache(); f.getDoc(f.doc(db, "users", u.uid, "data", "profile")).then(s => { if (user !== u) return; const p = cleanProf(s.exists() ? s.data().v : {}); if (JSON.stringify(p) !== JSON.stringify(prof)) { prof = p; try { localStorage.setItem(profKey(), JSON.stringify(prof)); } catch (e) {} widget(); profUI(); window.dispatchEvent(new CustomEvent("sk-profile", { detail: SK.profile })); } }).catch(() => {}); }
      if (u) { try { await f.setDoc(f.doc(db, "users", u.uid), { email: u.email, name: u.displayName, lastLogin: f.serverTimestamp() }, { merge: true }); } catch (e) { console.warn(e); } }
      fire();
    });
  } catch (e) { console.error("Firebase load failed", e); fire(); }
}
