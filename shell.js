// Study Kit shell: แถบเมนู 5 แท็บ + ปุ่มตั้งค่า (ธีม) ใช้ทุกหน้า
// ใส่ใน <head> ของทุกหน้า: <link rel="stylesheet" href="/shell.css"><script src="/shell.js"></script>
// สคริปต์นี้รันก่อนวาดหน้าแรก จึงไม่มีแถบเมนูกระตุกหรือสีขาวแวบก่อนเปลี่ยนเป็นธีมที่เลือก
(function () {
  if (window.SKShell) return;
  var KEY = "sk.theme", root = document.documentElement;
  var EMB = /[?&]embed=1\b/.test(location.search);
  if (EMB) root.classList.add("sk-embed");
  var read = function () { try { var v = localStorage.getItem(KEY); return v === "dark" || v === "auto" ? v : "light"; } catch (e) { return "light"; } };
  var mq = window.matchMedia ? matchMedia("(prefers-color-scheme: dark)") : null;
  var eff = function (p) { return p === "auto" ? (mq && mq.matches ? "dark" : "light") : p; };
  var pref = read();
  var apply = function () {
    root.setAttribute("data-theme", eff(pref));
    var m = document.querySelector('meta[name="theme-color"]');
    if (!m) { m = document.createElement("meta"); m.name = "theme-color"; document.head.appendChild(m); }
    m.content = eff(pref) === "dark" ? "#1b2150" : "#22306b";
  };
  apply();
  var setPref = function (p) {
    pref = p; try { localStorage.setItem(KEY, p); } catch (e) {}
    apply(); paint();
    window.dispatchEvent(new CustomEvent("sk-theme", { detail: eff(p) }));
  };
  if (mq && mq.addEventListener) mq.addEventListener("change", function () { if (pref === "auto") apply(); });
  window.addEventListener("storage", function (e) { if (e.key === KEY) { pref = read(); apply(); paint(); } });
  window.SKShell = { theme: function () { return pref; }, setTheme: setPref };

  // ถ้าเบราว์เซอร์ยังไม่รองรับ view transition ข้ามหน้า ใช้เฟดเบาๆ แทน
  if (!("CSSViewTransitionRule" in window)) root.classList.add("sk-fade");
  root.classList.add("sk-enter"); setTimeout(function () { root.classList.remove("sk-enter"); }, 900);

  var TABS = [
    ["วันนี้", "/today", ["/today"]],
    ["สร้าง", "/make", ["/make", "/generator", "/prompts", "/summary"]],
    ["ทบทวน", "/flashcards", ["/flashcards"]],
    ["แผนเรียน", "/planner", ["/planner"]],
    ["กลุ่ม", "/groups", ["/groups"]]
  ];
  var path0 = location.pathname.replace(/\/index\.html$/, "").replace(/\/$/, "") || "/";
  /* ปุ่ม ? ในแถบเมนู: เปิดวิดีโอวิธีใช้ที่ขั้นของหน้านี้ (เลขขั้นเริ่มที่ 0 ตาม /tutorial) */
  var HELPMAP = { "/": 0, "/make": 1, "/prompts": 2, "/summary": 2, "/generator": 5, "/flashcards": 8, "/planner": 10, "/groups": 11, "/today": 12 };
  var HELP = HELPMAP.hasOwnProperty(path0) ? HELPMAP[path0] : null;
  /* วิดีโอวิธีใช้สั้นๆ ที่ฝังบนหน้า: ช่วงขั้นจาก /tutorial (เริ่มที่ 0) */
  var TUT = { "/make": [0, 0], "/prompts": [1, 3], "/generator": [4, 6], "/flashcards": [7, 9], "/planner": [10, 10], "/groups": [11, 11], "/today": [12, 12] };
  function tutCard() {
    var r = TUT[path0]; if (EMB || !r || document.querySelector(".sk-tut")) return;
    var h1 = document.querySelector("h1"); if (!h1) return;
    var at = h1, nx = h1.nextElementSibling;
    if (nx && /^(P|DIV)$/.test(nx.tagName) && nx.textContent.length < 300 && !nx.querySelector("input,button,select,textarea,canvas")) at = nx;
    /* หัวหน้าที่จัดเป็นแถว (เช่น Planner มีแท็บทางขวา): วางการ์ดใต้หัวทั้งแถว ไม่ให้แท็บถูกดันไปลอยด้านขวา */
    var hd = h1.closest("header"); if (hd && hd.id !== "sk-nav" && /flex|grid/.test(getComputedStyle(hd).display)) at = hd;
    var ck = "sk.tut.closed:" + path0, closed = false; try { closed = localStorage.getItem(ck) === "1"; } catch (e) {}
    var d = document.createElement("details"); d.className = "sk-tut"; if (!closed) d.open = true;
    d.innerHTML = '<summary><span class="sk-tut-ic" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24"><path d="M7 4.8v14.4L19.5 12z" fill="currentColor"/></svg></span><b>ดูวิธีใช้หน้านี้</b><small>ภาพเคลื่อนไหว มีเสียงบรรยาย ไทย / English</small><span class="sk-tut-x">ซ่อน</span></summary><div class="sk-tut-box"></div>';
    var box = d.querySelector(".sk-tut-box");
    var load = function () { if (box.firstChild) return; var f = document.createElement("iframe"); f.title = "วิธีใช้หน้านี้"; f.loading = "lazy"; f.allow = "autoplay; fullscreen"; f.setAttribute("allowfullscreen", "");
      f.src = "/tutorial/?embed=1&from=" + r[0] + "&to=" + r[1]; box.appendChild(f); };
    d.addEventListener("toggle", function () { try { localStorage.setItem(ck, d.open ? "0" : "1"); } catch (e) {} if (d.open) load(); });
    window.addEventListener("message", function (e) { if (e.origin !== location.origin || !e.data || !e.data.skTutH) return; var f = box.querySelector("iframe"); if (f && e.source === f.contentWindow) f.style.height = Math.ceil(e.data.skTutH) + "px"; });
    at.parentNode.insertBefore(d, at.nextSibling); if (d.open) load();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", tutCard); else setTimeout(tutCard, 0);
  var path = location.pathname.replace(/\/index\.html$/, "").replace(/\/$/, "") || "/";
  var on = function (t) { return t[2].some(function (p) { return path === p || path.indexOf(p + "/") === 0; }); };

  var THEMES = [
    ["light", "ครีม", "background:#fffdf6"],
    ["dark", "มืด", "background:#14161c"],
    ["auto", "ตามเครื่อง", "background:linear-gradient(90deg,#fffdf6 50%,#14161c 50%)"]
  ];
  var panel, gear;
  function paint() {
    if (!panel) return;
    panel.querySelectorAll("[data-th]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.th === pref)); });
  }
  function toggle(open) {
    var o = typeof open === "boolean" ? open : !panel.classList.contains("on");
    panel.classList.toggle("on", o); gear.setAttribute("aria-expanded", String(o));
    if (o) { var b = panel.querySelector('[aria-pressed="true"]'); if (b) b.focus({ preventScroll: true }); }
  }

  function mount() {
    if (EMB) return true;
    if (document.getElementById("sk-nav") || !document.body) return false;
    var nav = document.createElement("div"); nav.setAttribute("role", "banner");
    nav.id = "sk-nav";
    nav.innerHTML =
      '<div class="sk-in"><a class="sk-lg" href="/" aria-label="หน้าแรก Study Kit">Study <span>Kit</span></a>' +
      '<div class="sk-tabs" role="navigation" aria-label="เมนูหลัก">' +
      TABS.map(function (t) { var a = on(t); return '<a class="sk-t' + (a ? " on" : "") + '" href="' + t[1] + '"' + (a ? ' aria-current="page"' : "") + ">" + t[0] + "</a>"; }).join("") +
      '</div><div class="sk-gap"></div><div class="sk-tools"><div id="auth"></div>' +
      (HELP != null ? '<a class="sk-gear sk-help" href="/tutorial/#s=' + HELP + '" aria-label="วิธีใช้หน้านี้" title="วิธีใช้หน้านี้"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.2"/><path d="M9.4 9.3a2.7 2.7 0 0 1 5.2.9c0 1.8-2.6 2.3-2.6 3.9"/><circle cx="12" cy="17.2" r=".6" fill="currentColor"/></svg></a>' : "") +
      '<button type="button" class="sk-gear" id="sk-gear" aria-label="ตั้งค่า" aria-expanded="false" aria-controls="sk-set">' +
      '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1.03 1.56V21a2 2 0 1 1-4 0v-.09A1.7 1.7 0 0 0 9 19.4a1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.56-1.03H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1.03-1.56V3a2 2 0 1 1 4 0v.09A1.7 1.7 0 0 0 15 4.6a1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.4 9c.2.62.8 1.03 1.56 1.03H21a2 2 0 1 1 0 4h-.09c-.76 0-1.36.41-1.51 1z"/></svg></button></div></div>';
    document.body.insertBefore(nav, document.body.firstChild);

    panel = document.createElement("div");
    panel.id = "sk-set"; panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", "ตั้งค่า");
    panel.innerHTML = "<h2>ตั้งค่า</h2><h3>โปรไฟล์</h3><div id=\"sk-prof\"><p class=\"sk-pf-off\">กำลังโหลด…</p></div><h3>ธีม</h3><div class=\"sk-seg\" role=\"group\" aria-label=\"ธีม\">" +
      THEMES.map(function (t) { return '<button type="button" data-th="' + t[0] + '" aria-pressed="false"><span class="sk-sw" style="' + t[2] + '"></span>' + t[1] + "</button>"; }).join("") +
      "</div><p>ธีมครีมคือค่าเริ่มต้น เปลี่ยนแล้วจำไว้ในเครื่องนี้</p>";
    document.body.insertBefore(panel, nav.nextSibling);
    gear = nav.querySelector("#sk-gear");
    gear.addEventListener("click", function (e) { e.stopPropagation(); toggle(); });
    panel.addEventListener("click", function (e) { e.stopPropagation(); var b = e.target.closest("[data-th]"); if (b) setPref(b.dataset.th); });
    document.addEventListener("click", function () { if (panel.classList.contains("on")) toggle(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && panel.classList.contains("on")) { toggle(false); gear.focus(); } });
    paint();

    // โหลดหน้าถัดไปล่วงหน้าตอนเอาเมาส์/นิ้วแตะแท็บ ทำให้กดแล้วขึ้นเร็ว
    var done = {};
    var pre = function (e) {
      var a = e.target.closest && e.target.closest("a.sk-t"); if (!a || done[a.href]) return; done[a.href] = 1;
      var l = document.createElement("link"); l.rel = "prefetch"; l.href = a.href; document.head.appendChild(l);
    };
    nav.addEventListener("pointerenter", pre, true); nav.addEventListener("touchstart", pre, { passive: true });
    return true;
  }

  if (!mount()) {
    var mo = new MutationObserver(function () { if (mount()) mo.disconnect(); });
    mo.observe(root, { childList: true, subtree: true });
    document.addEventListener("DOMContentLoaded", function () { mount(); mo.disconnect(); });
  }
})();
