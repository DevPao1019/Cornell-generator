"""สร้าง /tutorial/index.html จาก template ของ skill animation-html + steps.js

    python3 tools/tutorial/build.py

template.html คือแม่แบบเดิมของ skill (ภาษาจีน) สคริปต์นี้แปลป้ายเป็นไทย ใช้สีและฟอนต์ของ Study Kit
ใส่แถบเมนูของเว็บ ซ่อนโหมดแก้ไข (เปิดได้ด้วย ?edit) และแทรกขั้นตอนจาก steps.js
"""
import os, re, json, hashlib, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
OUT = os.path.join(ROOT, "tutorial", "index.html")

html = open(os.path.join(HERE, "template.html"), encoding="utf-8").read()
steps = open(os.path.join(HERE, "steps.js"), encoding="utf-8").read()


def sub(a, b, count=1):
    global html
    n = html.count(a)
    assert n >= 1, ("not found", a[:80])
    if count == 1:
        assert n == 1, ("not unique", a[:80], n)
    html = html.replace(a, b)


# ---------- head: ภาษา ฟอนต์ แถบเมนูของเว็บ ----------
sub('<html lang="zh-CN">', '<html lang="th">')
sub('<title>__TITLE__</title>', '<title>วิธีใช้ Study Kit</title>\n<link rel="stylesheet" href="/shell.css"><script src="/shell.js"></script>')
sub('family=Noto+Sans+SC:wght@400;500;700&family=JetBrains+Mono:wght@400;600', 'family=Mali:wght@400;600;700&family=JetBrains+Mono:wght@400;600')

# ---------- สี: ใช้ชุดเดียวกับเว็บ (ครีม น้ำเงินเข้ม ชมพู เหลือง) ----------
start = html.index(":root{\n  --bg:#F2F5F7")
end = html.index("*{box-sizing:border-box}")
html = html[:start] + """:root{
  --bg:#fffdf6; --panel:#FFFFFF; --ink:#22306b; --muted:#5b6488; --grid:#e8e2d4; --off:#c9c1ad; --soft:#f3eee3; --paper:#fffdf6;
  --opt:#2a4d9b; --det:#c2185b; --ele:#d39b00; --new:#2f8a7a; --bad:#c0392b; --good:#2f7d3a; --beam:#2f8a7a;
  --optbg:#e3e9f7; --detbg:#ffe3ec; --elebg:#fff2c2; --newbg:#e1f1ec;
  --sans:Mali,"Noto Sans Thai",system-ui,sans-serif;
  --mono:"JetBrains Mono",ui-monospace,Menlo,Consolas,monospace;
}
html[data-theme=dark]{
  --bg:#14161c; --panel:#1e2129; --ink:#e3e6f4; --muted:#a3a9c4; --grid:#343848; --off:#5a6075; --soft:#2a2e3a; --paper:#242833;
  --opt:#9db6f2; --det:#f48bb6; --ele:#f0c44a; --new:#6fd1bd; --bad:#ff8a80; --good:#8fdc98; --beam:#6fd1bd;
  --optbg:#27355f; --detbg:#4a2536; --elebg:#4d3f12; --newbg:#1f3b35; color-scheme:dark}
html:not(.edok) #edit{display:none!important}
.wrap{max-width:1100px}
header .back{display:inline-block;margin-top:8px;font-size:14px;color:var(--muted)}
@media(max-width:560px){.wrap .stage svg#svg{min-width:0}}.mhint{display:none}@media(max-width:560px){.mhint{display:block;margin-top:6px;font-size:14px}}
""" + html[end:]

# ---------- ข้อความหัวหน้า ----------
sub("<h1>__H1__</h1>", "<h1>วิธีใช้ Study Kit ทีละด่าน</h1>")
sub("<p>__LEAD__</p>", "<p>กดเล่นแล้วดูทีละขั้น เปิดเสียงบรรยายได้ทั้งไทยและอังกฤษ กดชื่อด่านเพื่อข้ามไปดู กด F เพื่อดูเต็มจอ</p>\n    <p class=\"mhint\">ดูบนมือถือ หมุนจอเป็นแนวนอนจะเห็นภาพชัดขึ้น</p>")
html = re.sub(r'\s*<details class="ref">.*?</details>', "", html, count=1, flags=re.S)
assert "__SOURCES__" not in html

# ---------- เสียงบรรยาย: id ของแต่ละประโยค (ข้อความเปลี่ยน id ก็เปลี่ยน) ----------
dump = subprocess.run(["node", "-e", r"""
const vm=require('vm'),fs=require('fs');const code=fs.readFileSync(process.argv[1],'utf8')+';JSON.stringify(STEPS.map(s=>({th:s.th.cap.map(c=>c[1]),en:s.en.cap.map(c=>c[1])})))';
const ctx={location:{search:''},URLSearchParams,Math,JSON,String,Number,Object};process.stdout.write(vm.runInNewContext(code,ctx));
""", os.path.join(HERE, "steps.js")], capture_output=True, text=True, check=True).stdout
caps = json.loads(dump)
def plain(h):
    t = re.sub(r"<[^>]+>", "", h).replace("📎", "").replace("→", ", ")
    return re.sub(r"\s+", " ", t).strip()
LINES, VO = {}, []
for st in caps:
    row = {}
    for lang in ("th", "en"):
        ids = []
        for c in st[lang]:
            txt = plain(c); k = hashlib.sha1((lang + "|" + txt).encode()).hexdigest()[:12]
            LINES[k] = {"lang": lang, "text": txt}; ids.append(k)
        row[lang] = ids
    VO.append(row)
json.dump(LINES, open(os.path.join(ROOT, "api", "_tts_lines.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0)
steps = steps.replace("/* โหมดฝังในหน้าอื่น", "const VO=" + json.dumps(VO) + "; STEPS.forEach((s,i)=>s.vo=VO[i]);\n/* โหมดฝังในหน้าอื่น", 1)

# ---------- แทรกขั้นตอน ----------
a = html.index("/* ---------- 本动画专用")
b = html.index("/* ---------- 播放器 ---------- */")
html = html[:a] + steps + "\n\n" + html[b:]

# ---------- ความเร็วเริ่มต้น 1× ----------
sub('value="2" style="width:110px"', 'value="1" style="width:110px"')
sub('<span id="speedv" class="tnum" style="min-width:2.6em">2.0×</span>', '<span id="speedv" class="tnum" style="min-width:2.6em">1.0×</span>')

# ---------- แถบด่านแบบใหม่ ----------
a = html.index("function buildStepper(){"); b = html.index("edInit(); buildStepper();")
html = html[:a] + open(os.path.join(HERE, "stepper.js"), encoding="utf-8").read() + "\n" + html[b:]
sub("</style>\n</head>", open(os.path.join(HERE, "extra.css"), encoding="utf-8").read() + "\n</style>\n</head>")
sub("</body>\n</html>", "<script>\n" + open(os.path.join(HERE, "voice.js"), encoding="utf-8").read() + "\n</script>\n</body>\n</html>")

# ---------- โหมดแก้ไข: ซ่อนไว้ เปิดได้ด้วย ?edit ----------
sub('const PRISTINE = ', 'var EDOK=/[?&]edit\\b/.test(location.search); if(EDOK) document.documentElement.classList.add("edok");\nconst PRISTINE = ')
sub('if(!mod&&!e.altKey&&k==="e")', 'if(EDOK&&!mod&&!e.altKey&&k==="e")')

# ---------- ลิงก์ #s=3 (เริ่มที่ 0) ----------
sub('{ const m=location.hash.match(/s=(\\d+)&t=([\\d.]+)/);',
    '{ const m0=location.hash.match(/^#s=(\\d+)$/); if(m0) go(parseInt(m0[1])); addEventListener("hashchange",()=>{ const m=location.hash.match(/^#s=(\\d+)$/); if(m) go(parseInt(m[1])); }); }\n{ const m=location.hash.match(/s=(\\d+)&t=([\\d.]+)/);')

# ---------- แปลป้ายจีนเป็นไทย (ยาวก่อนสั้น) ----------
TR = {
    "第 ${cur+1} 步 / 共 ${STEPS.length} 步 · ${s.g}": "ขั้นที่ ${cur+1} / ${STEPS.length} · ${s.g}",
    "第 ${cur+1} 步 / 共 ${n} 步 · ${g}": "ขั้นที่ ${cur+1} / ${n} · ${g}",
    "跳到本步结尾，再按进下一步": "ข้ามไปท้ายขั้นนี้ กดอีกครั้งไปขั้นถัดไป",
    "全屏放映（放映时点击画面进下一步）": "ดูเต็มจอ (แตะภาพเพื่อไปขั้นถัดไป)",
    "这一步的细节与限制": "รายละเอียดของขั้นนี้",
    "关键数字与出处": "ตัวเลขในวิดีโอมาจากไหน",
    "播完自动进下一步": "จบแล้วไปขั้นถัดไปเอง",
    "点击画面或": "แตะภาพหรือ",
    "退出放映（Esc）": "ออกจากเต็มจอ (Esc)",
    "全屏放映（F）": "ดูเต็มจอ (F)",
    "在网页上修改（E）": "แก้ไขในหน้าเว็บ (E)",
    "上一步（←）": "ขั้นก่อน (←)",
    "下一步（→）": "ขั้นถัดไป (→)",
    "全屏（F）": "เต็มจอ (F)",
    "重播这一步": "ดูขั้นนี้ใหม่",
    "播放 / 暂停": "เล่น / หยุด",
    "（已隐藏）": " (ซ่อนอยู่)",
    "（空格）": " (เว้นวรรค)",
    "退出全屏": "ออกจากเต็มจอ",
    "全屏播放": "ดูเต็มจอ",
    "退出放映": "ออกจากเต็มจอ",
    "动画画面": "ภาพเคลื่อนไหว",
    "上一步": "ขั้นก่อน",
    "下一步": "ขั้นถัดไป",
    "退出": "ออก",
    "放映": "เต็มจอ",
    "全屏": "เต็มจอ",
    "空格": "เว้นวรรค",
    "速度": "ความเร็ว",
    "暂停": "หยุด",
    "播放": "เล่น",
    "步骤": "ขั้นตอน",
    "时间": "เวลา",
    "编辑": "แก้ไข",
}
for k in sorted(TR, key=len, reverse=True):
    html = html.replace(k, TR[k])
# /ออก/.test(...) ใช้แยกปุ่มเต็มจอ: ต้องตรงกับคำว่า "ออกจากเต็มจอ"
assert "/ออก/.test" in html

# เก็บสิ่งที่แก้ผ่านหน้าเว็บไว้ ถ้ามีไฟล์เดิม
if os.path.exists(OUT):
    m = re.search(r'<script id="edits" type="application/json">.*?</script>', open(OUT, encoding="utf-8").read(), re.S)
    if m:
        html = html.replace('<script id="edits" type="application/json">{}</script>', m.group(0), 1)

os.makedirs(os.path.dirname(OUT), exist_ok=True)
open(OUT, "w", encoding="utf-8").write(html)
print("wrote", OUT, len(html), "bytes")
