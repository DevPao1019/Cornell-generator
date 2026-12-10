/* ===== เสียงบรรยาย (ElevenLabs ผ่าน /api/tts) และสลับภาษาไทย / English =====
   เสียงเล่นทีละประโยคตามคำบรรยาย ถ้าเสียงยังพูดไม่จบ ภาพจะรอที่ท้ายประโยคนั้นก่อน จึงไม่เร็วเกินเสียง
   ถ้า /api/tts ยังไม่ได้ตั้งค่า จะใช้เสียงของเบราว์เซอร์แทน (ถ้ามี) */
(function(){
  const $=id=>document.getElementById(id), stage=document.querySelector(".stage"), P=document.querySelector(".player");
  const LS=(k,v)=>{ try{ if(v===undefined) return localStorage.getItem(k); localStorage.setItem(k,v); }catch(e){ return null; } };
  let lang=LS("sk.tut.lang")==="en"?"en":"th", voOn=LS("sk.tut.voice")==="1";
  let api=true, aud=null, busy=false, spoken=-1, spokenStep=-1, pend=false, utt=null, holdAt=null;
  const HEAD={th:["วิธีใช้ Study Kit ทีละด่าน","กดเล่นแล้วดูทีละขั้น เปิดเสียงบรรยายได้ทั้งไทยและอังกฤษ กดชื่อด่านเพื่อข้ามไปดู กด F เพื่อดูเต็มจอ"],
              en:["How to use Study Kit, level by level","Press play and watch step by step. Turn on the voice in Thai or English, tap a level to jump to it, press F for full screen."]};
  const note=(()=>{ const n=document.createElement("div"); n.className="vonote"; n.setAttribute("role","status"); stage.appendChild(n); let tm=null;
    return m=>{ n.textContent=m; n.classList.add("on"); clearTimeout(tm); tm=setTimeout(()=>n.classList.remove("on"),2600); }; })();
  const IC_ON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
  const IC_OFF='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>';
  const vb=document.createElement("button"), lb=document.createElement("button"); vb.id="vo"; vb.type="button"; lb.id="lng"; lb.type="button";
  P.insertBefore(vb,$("fs")); P.insertBefore(lb,$("fs"));
  function paint(){ vb.innerHTML=(voOn?IC_ON:IC_OFF)+`<span class="lbl">${lang==="en"?(voOn?"Voice on":"Voice off"):(voOn?"เสียงเปิด":"เปิดเสียง")}</span>`;
    vb.classList.toggle("on",voOn); vb.setAttribute("aria-pressed",String(voOn)); vb.title=lang==="en"?"Narration (V)":"เสียงบรรยาย (V)";
    lb.textContent=lang==="en"?"EN":"ไทย"; lb.title=lang==="en"?"Switch to Thai":"เปลี่ยนเป็นภาษาอังกฤษ"; lb.setAttribute("aria-label",lb.title); }
  function applyLang(){ STEPS.forEach(s=>{ const L=s[lang]||s.th; if(!L) return; s.g=L.g; s.nm=L.nm; s.title=L.title; s.key=L.key; s.cap=L.cap; });
    document.documentElement.lang=lang; const h=document.querySelector("header h1"), p=document.querySelector("header p"); if(h) h.textContent=HEAD[lang][0]; if(p) p.textContent=HEAD[lang][1];
    buildStepper(); }
  function capIdx(){ const s=STEPS[cur]; let k=0; s.cap.forEach((c,i)=>{ if(t>=c[0]) k=i; }); return k; }
  function stop(){ busy=false; holdAt=null; if(aud){ aud.onended=aud.onerror=null; aud.pause(); aud=null; } if(window.speechSynthesis) speechSynthesis.cancel(); utt=null; }
  const plain=h=>{ const d=document.createElement("div"); d.innerHTML=h; return d.textContent.replace(/📎/g,"").replace(/→/g,", ").trim(); };
  function speakBrowser(text){
    if(!window.speechSynthesis){ busy=false; return; }
    const v=speechSynthesis.getVoices().find(v=>(v.lang||"").toLowerCase().startsWith(lang));
    if(!v){ busy=false; note(lang==="en"?"No English voice in this browser":"เบราว์เซอร์นี้ไม่มีเสียงภาษาไทย ลองเปลี่ยนเป็น EN"); return; }
    const u=new SpeechSynthesisUtterance(text); u.voice=v; u.lang=v.lang; u.rate=lang==="en"?1:.95;
    u.onend=u.onerror=()=>{ if(utt===u){ busy=false; utt=null; } }; utt=u; busy=true; speechSynthesis.speak(u); }
  function speak(si,ci){ stop(); const s=STEPS[si]; const id=s.vo&&s.vo[lang]&&s.vo[lang][ci], text=plain(s.cap[ci][1]); busy=true;
    holdAt = ci+1<s.cap.length ? s.cap[ci+1][0] : s.dur;
    if(api&&id){ const a=new Audio("/api/tts?k="+id); aud=a;
      a.onended=()=>{ if(aud===a){ busy=false; aud=null; } };
      a.onerror=()=>{ if(aud!==a) return; aud=null; api=false; speakBrowser(text); };
      a.play().catch(e=>{ if(aud!==a) return; if(e&&e.name==="NotAllowedError"){ busy=false; pend=true; note(lang==="en"?"Tap anywhere to turn on sound":"แตะหน้าจอหนึ่งครั้งเพื่อเปิดเสียง"); } }); }
    else speakBrowser(text); }
  // ปุ่มขั้นก่อน / ถัดไป: ย้ายจากแถบล่างมาไว้ข้างหัวคลิป ถ้ามีขั้นเดียว (เช่นที่ฝังในหน้า Planner) ไม่ต้องแสดง
  const ix=$("idx"), row=document.createElement("div"), sn=document.createElement("div"), cnt=document.createElement("span");
  row.className="srow"; sn.className="snav"; cnt.className="scount"; ix.parentNode.insertBefore(row,ix); row.appendChild(ix); row.appendChild(sn);
  const pv=$("prev"), nx=$("next"); pv.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>'; nx.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
  sn.append(pv,cnt,nx);
  function head(){ const s=STEPS[cur], n=STEPS.length; sn.classList.toggle("one",n<2);
    pv.setAttribute("aria-label",lang==="en"?"Previous step":"ขั้นก่อน"); nx.setAttribute("aria-label",lang==="en"?"Next step":"ขั้นถัดไป");
    cnt.textContent=(lang==="en"?"Step ":"ขั้นที่ ")+(cur+1)+" / "+n;
    if(!stage.classList.contains("is-fs")) ix.textContent=s.g+(s.hidden?(lang==="en"?" (hidden)":" (ซ่อนอยู่)"):""); }
  const _r=render; render=function(){
    if(voOn&&busy&&playing&&spokenStep===cur&&holdAt!=null&&t>holdAt-.05) t=Math.max(0,holdAt-.05);   // รอเสียงพูดจบก่อน
    _r(); paintLevels(); head();
    if(aud){ if(!playing&&!aud.paused) aud.pause(); else if(playing&&aud.paused&&busy&&!pend) aud.play().catch(()=>{}); }
    if(utt&&window.speechSynthesis){ if(!playing&&!speechSynthesis.paused) speechSynthesis.pause(); else if(playing&&speechSynthesis.paused) speechSynthesis.resume(); }
    if(voOn&&playing&&!pend){ const ci=capIdx(); if(spokenStep!==cur||ci!==spoken){ spoken=ci; spokenStep=cur; speak(cur,ci); } }
  };
  const _go=go; go=function(i){ stop(); spoken=-1; spokenStep=-1; _go(i); };
  $("slider").addEventListener("input",()=>{ stop(); spoken=-1; spokenStep=-1; });
  $("replay").addEventListener("click",()=>{ stop(); spoken=-1; spokenStep=-1; });
  const unlock=()=>{ if(pend){ pend=false; spoken=-1; spokenStep=-1; render(); } };
  document.addEventListener("pointerdown",unlock,true); document.addEventListener("keydown",unlock,true);
  function setVoice(on){ voOn=on; LS("sk.tut.voice",on?"1":"0"); stop(); spoken=-1; spokenStep=-1; pend=false;
    if(on){ api=true; if(!playing){ if(t>=STEPS[cur].dur-1e-3) t=0; playing=true; $("play").textContent="หยุด"; } }
    paint(); render(); }
  vb.onclick=()=>setVoice(!voOn);
  lb.onclick=()=>{ lang=lang==="th"?"en":"th"; LS("sk.tut.lang",lang); applyLang(); paint(); go(cur); };
  document.addEventListener("keydown",e=>{ if(e.ctrlKey||e.metaKey||e.altKey||["INPUT","TEXTAREA","SELECT"].includes(e.target.tagName)) return; if(e.key==="v"||e.key==="V") setVoice(!voOn); });
  if(window.speechSynthesis) speechSynthesis.getVoices();
  // โหมดฝัง: ส่งความสูงให้หน้าแม่ปรับกรอบ
  if(typeof EMBED!=="undefined"&&EMBED&&parent!==window){ const send=()=>parent.postMessage({skTutH:document.documentElement.scrollHeight},location.origin);
    new ResizeObserver(send).observe(document.body); addEventListener("load",send); send(); }
  if(lang!=="th"){ applyLang(); go(cur); }
  paint(); paintLevels();
})();
