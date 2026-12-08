// แถบเมนู 5 แท็บของ Study Kit ใส่ทุกหน้าด้วย <script src="/nav.js" defer></script>
(function () {
  if (document.getElementById("sk-nav")) return;
  const tabs = [
    ["วันนี้", "/today", ["/today"]],
    ["สร้าง", "/make", ["/make", "/generator", "/prompts", "/summary"]],
    ["ทบทวน", "/flashcards", ["/flashcards"]],
    ["แผนเรียน", "/planner", ["/planner"]],
    ["กลุ่ม", "/groups", ["/groups"]]
  ];
  const path = location.pathname.replace(/\/index\.html$/, "").replace(/\/$/, "") || "/";
  const on = t => t[2].some(p => path === p || path.startsWith(p + "/"));
  const css = document.createElement("style");
  css.textContent = `
#sk-nav{position:sticky;top:0;z-index:20;background:#22306b;font-family:Mali,system-ui,sans-serif}
#sk-nav .in{max-width:1100px;margin:0 auto;display:flex;align-items:center;gap:4px;padding:6px 14px}
#sk-nav .lg{color:#fff;font-weight:600;text-decoration:none;margin-right:10px;font-size:16px}
#sk-nav a.t{color:#fff;text-decoration:none;font-size:14px;font-weight:600;padding:8px 14px;border-radius:10px;min-height:40px;display:inline-flex;align-items:center}
#sk-nav a.t:hover{background:rgba(255,255,255,.12)}
#sk-nav a.t.on{background:#ffd6e3;color:#8a1240}
#sk-nav a:focus-visible{outline:2px solid #ffd6e3;outline-offset:2px}
@media(max-width:700px){
 #sk-nav{position:fixed;top:auto;bottom:0;left:0;right:0;box-shadow:0 -4px 16px rgba(0,0,0,.15)}
 #sk-nav .lg{display:none}
 #sk-nav .in{justify-content:space-around;padding:6px 4px calc(6px + env(safe-area-inset-bottom))}
 #sk-nav a.t{padding:6px 8px;font-size:13px;flex:1;justify-content:center}
 body{padding-bottom:70px}
}`;
  document.head.appendChild(css);
  const nav = document.createElement("nav");
  nav.id = "sk-nav";
  nav.setAttribute("aria-label", "เมนูหลัก");
  nav.innerHTML = `<div class="in"><a class="lg" href="/">Study Kit</a>${tabs.map(t => `<a class="t${on(t) ? " on" : ""}" href="${t[1]}"${on(t) ? ' aria-current="page"' : ""}>${t[0]}</a>`).join("")}</div>`;
  document.body.insertBefore(nav, document.body.firstChild);
})();
