/* ---------- Study Kit tutorial: ภาพลายเส้น เส้นค่อยๆ ถูกวาด ตัวเลขนับขึ้น ---------- */
const INK="var(--ink)", MU="var(--muted)", PK="var(--det)", BL="var(--opt)", YL="var(--ele)", GN="var(--good)", RD="var(--bad)", TL="var(--new)";
function ln(x1,y1,x2,y2,a){ return el("line",Object.assign({x1,y1,x2,y2,stroke:INK,"stroke-width":1.6,"stroke-linecap":"round"},a||{})); }
function rr(x,y,w,h,a){ return el("rect",Object.assign({x,y,width:w,height:h,rx:8,fill:"var(--panel)",stroke:INK,"stroke-width":1.6},a||{})); }
function dpath(d,u,a){ if(u<=0) return null; return el("path",Object.assign({d,fill:"none",stroke:INK,"stroke-width":1.8,"stroke-linecap":"round","stroke-linejoin":"round",pathLength:1,"stroke-dasharray":"1 1","stroke-dashoffset":1-clamp(u)},a||{})); }
function rpath(x,y,w,h,r){ r=r??8; return `M${x+r},${y}H${x+w-r}Q${x+w},${y} ${x+w},${y+r}V${y+h-r}Q${x+w},${y+h} ${x+w-r},${y+h}H${x+r}Q${x},${y+h} ${x},${y+h-r}V${y+r}Q${x},${y} ${x+r},${y}Z`; }
function drect(x,y,w,h,u,a){ return dpath(rpath(x,y,w,h,(a&&a.r)??8),u,a); }
function T(x,y,s,a){ return tx(x,y,s,a); }
function C(x,y,s,a){ return tx(x,y,s,Object.assign({"text-anchor":"middle"},a||{})); }
function pat(){ if(document.getElementById("pdot")) return;
  const p1=el("pattern",{id:"pdot",width:10,height:10,patternUnits:"userSpaceOnUse"},defs); el("circle",{cx:5,cy:5,r:.9,fill:"var(--off)"},p1);
  const p2=el("pattern",{id:"pline",width:10,height:11,patternUnits:"userSpaceOnUse"},defs); el("line",{x1:0,y1:10.5,x2:10,y2:10.5,stroke:"var(--optbg)","stroke-width":1},p2);
  const p3=el("pattern",{id:"pgrid",width:11,height:11,patternUnits:"userSpaceOnUse"},defs); el("path",{d:"M11 0H0V11",fill:"none",stroke:"var(--grid)","stroke-width":.8},p3); }
const PAPERS=[["creamdot","ครีมจุด","var(--paper)","pdot"],["cream","ครีมเรียบ","var(--paper)",null],["creamgrid","ครีมตาราง","var(--paper)","pgrid"],["whitedot","ขาวจุด","var(--panel)","pdot"],["lines","เส้นบรรทัด","var(--panel)","pline"],["grid","ขาวตาราง","var(--panel)","pgrid"],["plain","ขาวเรียบ","var(--panel)",null]];
function paper(x,y,w,h,k,a){ pat(); const P=PAPERS.find(p=>p[0]===(k||"creamdot"));
  const g=el("g",a||{}); el("rect",{x,y,width:w,height:h,rx:4,fill:P[2],stroke:"var(--off)","stroke-width":1},g);
  if(P[3]) el("rect",{x:x+1,y:y+1,width:w-2,height:h-2,rx:3,fill:`url(#${P[3]})`},g); return g; }
/* สไลด์ลายเส้น: ก้านสมองหน้าตรง (pons, medulla, olive) */
function into(g,n0){ while(fg.childNodes.length>n0) g.appendChild(fg.childNodes[n0]); }
function slide(x,y,w,u,a){ u=u??1; const h=w*9/16, g=el("g",a||{}), n0=fg.childNodes.length;
  el("rect",{x,y,width:w,height:h,rx:3,fill:"var(--optbg)",stroke:BL,"stroke-width":1.2},g);
  const s=w/200, X=v=>x+v*s, Y=v=>y+v*s;
  if(u>0){ dpath(`M${X(70)},${Y(18)} Q${X(100)},${Y(8)} ${X(130)},${Y(18)} Q${X(146)},${Y(40)} ${X(128)},${Y(58)} L${X(118)},${Y(100)} L${X(82)},${Y(100)} L${X(72)},${Y(58)} Q${X(54)},${Y(40)} ${X(70)},${Y(18)}Z`,u,{stroke:BL,"stroke-width":1.6}).setAttribute("fill","none");
    dpath(`M${X(72)},${Y(58)} Q${X(100)},${Y(66)} ${X(128)},${Y(58)}`,u,{stroke:BL,"stroke-width":1.2});
    dpath(`M${X(100)},${Y(60)} V${Y(100)}`,u,{stroke:BL,"stroke-width":1});
    dpath(`M${X(108)},${Y(68)} q${8*s},${12*s} 0,${24*s}`,u,{stroke:BL,"stroke-width":1.2}); }
  into(g,n0); return {g,h,X,Y}; }
function cursor(x,y,press,op){ const g=el("g",{transform:`translate(${x},${y})`,opacity:op??1});
  if(press>0) el("circle",{cx:0,cy:0,r:6+14*press,fill:"none",stroke:PK,"stroke-width":2,opacity:1-press},g);
  el("path",{d:"M0,0 L0,18 L4.5,13.5 L8,21 L11,19.6 L7.6,12.4 L14,12.4 Z",fill:"var(--panel)",stroke:INK,"stroke-width":1.4,"stroke-linejoin":"round"},g); return g; }
const mv=(t,pts)=>{ let p=pts[0]; for(let i=1;i<pts.length;i++){ const [t0,x0,y0]=pts[i-1],[t1,x1,y1]=pts[i]; if(t>=t0) p=[0,lerp(x0,x1,E(t,t0,t1)),lerp(y0,y1,E(t,t0,t1))]; } return [p[1],p[2]]; };
const pulse=(t,a)=>seg(t,a,a+.5)>0&&seg(t,a,a+.5)<1?seg(t,a,a+.5):0;
function btn(x,y,w,s,on,a){ const g=el("g",a||{}); el("rect",{x,y,width:w,height:30,rx:15,fill:on?"var(--det)":"var(--panel)",stroke:on?PK:INK,"stroke-width":1.4},g);
  tx(x+w/2,y+20,s,{"text-anchor":"middle","font-size":13,fill:on?"var(--panel)":INK,"font-weight":700},g); return g; }
function count(x,y,v,a){ return tx(x,y,String(Math.round(v)),Object.assign({class:"mono","font-size":30,"font-weight":700,"text-anchor":"middle",fill:PK},a||{})); }
function pdfIcon(x,y,s,lbl,a){ const g=el("g",Object.assign({transform:`translate(${x},${y}) scale(${s||1})`},a||{}));
  el("path",{d:"M0,0 H30 L42,12 V54 H0 Z",fill:"var(--panel)",stroke:INK,"stroke-width":1.6,"stroke-linejoin":"round"},g); el("path",{d:"M30,0 V12 H42",fill:"none",stroke:INK,"stroke-width":1.4},g);
  el("rect",{x:-6,y:26,width:34,height:15,rx:3,fill:"var(--bad)"},g); tx(11,37.5,"PDF",{"text-anchor":"middle","font-size":10,"font-weight":700,fill:"var(--panel)"},g);
  if(lbl) tx(21,70,lbl,{"text-anchor":"middle","font-size":12,fill:MU},g); return g; }
function scrib(x,y,w,u,a){ if(u<=0) return; let d=`M${x},${y}`; const n=Math.max(3,Math.round(w/9)); for(let i=1;i<=n;i++){ d+=` q${w/n/2},${i%2?-4:4} ${w/n},0`; } return dpath(d,u,Object.assign({"stroke-width":1.4},a||{})); }
function head(x,y,r,col,a){ const g=el("g",a||{}); el("circle",{cx:x,cy:y,r,fill:"var(--panel)",stroke:col||INK,"stroke-width":1.8},g); el("path",{d:`M${x-r*1.5},${y+r*2.9} Q${x},${y+r*1.05} ${x+r*1.5},${y+r*2.9}`,fill:"none",stroke:col||INK,"stroke-width":1.8,"stroke-linecap":"round"},g); return g; }
function chat(x,y,w,s,who,a){ const g=el("g",a||{}), lines=s.split("\n"), h=lines.length*19+14, me=who==="me";
  el("rect",{x,y,width:w,height:h,rx:12,fill:me?"var(--optbg)":"var(--panel)",stroke:me?BL:INK,"stroke-width":1.3},g);
  lines.forEach((l,i)=>tx(x+12,y+23+i*19,l,{"font-size":13},g)); return g; }
function star(x,y,r,on,a){ const p=[]; for(let i=0;i<10;i++){ const rr2=i%2?r*.45:r, an=-Math.PI/2+i*Math.PI/5; p.push(`${x+rr2*Math.cos(an)},${y+rr2*Math.sin(an)}`); }
  return el("polygon",Object.assign({points:p.join(" "),fill:on?"var(--ele)":"none",stroke:on?"var(--ele)":"var(--off)","stroke-width":1.4,"stroke-linejoin":"round"},a||{})); }
/* ไอคอนด่าน */
const LV=[["สรุปสไลด์",130,340],["ชีทจด",300,190],["ทบทวน",480,330],["วางแผน",660,180],["กลุ่ม",820,320]];
function lvIcon(i,x,y,s){ s=s||1; const g=el("g",{transform:`translate(${x},${y}) scale(${s})`});
  if(i===0){ el("path",{d:"M-14,-10 h28 a4,4 0 0 1 4,4 v14 a4,4 0 0 1 -4,4 h-14 l-8,7 v-7 h-6 a4,4 0 0 1 -4,-4 v-14 a4,4 0 0 1 4,-4z",fill:"none",stroke:INK,"stroke-width":1.8},g); el("line",{x1:-10,y1:-2,x2:10,y2:-2,stroke:INK,"stroke-width":1.6},g); el("line",{x1:-10,y1:5,x2:4,y2:5,stroke:INK,"stroke-width":1.6},g); }
  if(i===1){ el("rect",{x:-14,y:-17,width:28,height:34,rx:3,fill:"none",stroke:INK,"stroke-width":1.8},g); el("rect",{x:-10,y:-13,width:20,height:9,fill:"var(--optbg)",stroke:BL},g); el("line",{x1:-4,y1:-1,x2:-4,y2:12,stroke:PK,"stroke-width":1.4},g); el("line",{x1:-10,y1:12,x2:10,y2:12,stroke:PK,"stroke-width":1.4},g); }
  if(i===2){ el("rect",{x:-16,y:-12,width:26,height:20,rx:3,fill:"var(--panel)",stroke:INK,"stroke-width":1.6,transform:"rotate(-10)"},g); el("rect",{x:-9,y:-6,width:26,height:20,rx:3,fill:"var(--detbg)",stroke:INK,"stroke-width":1.6},g); tx(4,9,"?",{"text-anchor":"middle","font-size":13,"font-weight":700,fill:PK},g); }
  if(i===3){ el("rect",{x:-15,y:-13,width:30,height:28,rx:3,fill:"none",stroke:INK,"stroke-width":1.8},g); el("line",{x1:-15,y1:-5,x2:15,y2:-5,stroke:INK,"stroke-width":1.6},g); [[-8,3],[0,3],[8,3],[-8,10]].forEach(([a,b],k)=>el("circle",{cx:a,cy:b,r:2.2,fill:k===1?"var(--det)":"var(--off)"},g)); }
  if(i===4){ const h1=el("g",{},g); el("circle",{cx:-7,cy:-7,r:5,fill:"none",stroke:INK,"stroke-width":1.8},h1); el("path",{d:"M-15,9 Q-7,-1 1,9",fill:"none",stroke:INK,"stroke-width":1.8},h1); el("circle",{cx:8,cy:-5,r:5,fill:"none",stroke:PK,"stroke-width":1.8},g); el("path",{d:"M0,11 Q8,1 16,11",fill:"none",stroke:PK,"stroke-width":1.8},g); }
  return g; }
const MAPD="M60,420 C110,410 100,350 130,340 S250,230 300,190 S430,300 480,330 S600,190 660,180 S790,300 820,320 S900,420 920,440";
function mapBase(u,done,active){ dpath(MAPD,u,{stroke:"var(--off)","stroke-width":3,"stroke-dasharray":"1 1"});
  LV.forEach(([n,x,y],i)=>{ const a=done==null?1:(i<done?1:i===done?1:.35); const k=seg(u,i/5+.02,i/5+.18);
    if(k<=0) return; const g=el("g",{opacity:a*k,transform:`translate(${x},${y}) scale(${.6+.4*E(k,0,1)}) translate(${-x},${-y})`});
    el("circle",{cx:x,cy:y,r:34,fill:i===active?"var(--detbg)":"var(--panel)",stroke:i===active?PK:INK,"stroke-width":i===active?2.4:1.6},g);
    g.appendChild(lvIcon(i,x,y,1)); tx(x,y+56,`ด่าน ${i+1}`,{"text-anchor":"middle","font-size":12,fill:MU},g); tx(x,y+74,n,{"text-anchor":"middle","font-size":15,"font-weight":700},g); }); }

const STEPS = [
/* ===== 1 ===== */
{g:"เริ่ม", nm:"แผนที่", title:"เว็บนี้มี 5 ด่าน ใช้ตามลำดับก็ได้ เลือกเล่นบางด่านก็ได้", key:"สร้างจากสไลด์ → ทบทวน → วางแผน → ติวกับเพื่อน แล้วเปิดหน้า “วันนี้” ทุกวัน", dur:13,
 cap:[[0,"ลองนึกภาพเป็นเกมนะ แต่ละด่านแก้ปัญหาคนละเรื่องตอนอ่านหนังสือ"],[3.5,"ด่าน 1–2 เปลี่ยน <b>PDF สไลด์</b> ให้เป็นสรุปที่อ่านรู้เรื่อง กับชีทที่มีที่จด"],[7,"ด่าน 3–4 ทำให้<b>จำได้นาน</b> และไม่หลุดรอบทวน"],[10,"ด่าน 5 แชร์ให้เพื่อน แล้วทุกวันเปิดหน้า <b>วันนี้</b> หน้าเดียวพอ"]],
 note:"แต่ละด่านอยู่ในแถบเมนูด้านบน: สร้าง (Prompt, Cornell Generator), ทบทวน (Flashcards), แผนเรียน (Planner), กลุ่ม และวันนี้ ด่านไหนไม่อยากใช้ข้ามได้ ไม่มีด่านไหนบังคับ",
 draw(t){ mapBase(E(t,0,9),null,t<3.5?-1:t<7?(t<5.2?0:1):t<10?(t<8.5?2:3):4);
   const n=Math.min(5,Math.floor(seg(t,0,9)*5+.2)); tx(60,60,"ด่านที่ปลดล็อก",{"font-size":14,fill:MU}); count(60,98,n,{"text-anchor":"start"}); tx(88,98,"/ 5",{"font-size":18,fill:MU,class:"mono"});
   const f=E(t,10,11.5); if(f>0){ const g=el("g",{opacity:f}); el("line",{x1:900,y1:440,x2:900,y2:384,stroke:INK,"stroke-width":2},g); el("path",{d:"M900,384 L934,394 L900,404Z",fill:"var(--det)"},g); tx(905,470,"วันนี้",{"font-size":15,"font-weight":700,"text-anchor":"middle"},g); } }},

/* ===== 2 ===== */
{g:"ด่าน 1 สรุปสไลด์", nm:"ปัญหา", title:"สั่ง AI ว่า “สรุปให้หน่อย” เฉยๆ มักได้ภาษาหุ่นยนต์", key:"ไม่ใช่ AI ห่วย แต่มันไม่รู้ว่าเราอยากได้แบบไหน", dur:13,
 cap:[[0,"เลคเชอร์ Brainstem มี <b>77 สไลด์</b> คืนก่อนสอบอ่านไม่ทันแน่"],[3.5,"เลยโยนให้ AI แล้วพิมพ์ว่า “สรุปให้หน่อย”"],[6.5,"ได้มาเป็นภาษาบทความ ยาว สวย แต่<em>ไม่บอกอะไรเลย</em>"],[10,"ด่านนี้แก้ด้วยการส่ง <b>prompt ที่บอกชัดๆ</b> ว่าอยากได้หน้าตาและภาษาแบบไหน"]],
 note:"77 สไลด์คือจำนวนหน้าของไฟล์ Lec 2 Brainstem with cranial nerve ที่ใช้ทดสอบ ตัวอย่างประโยคที่ไม่ดีมาจากหัวข้อ “หลักเขียนให้เป็นภาษาคน” ในหน้า Prompt",
 draw(t){ const n=Math.round(77*E(t,0,3)); for(let i=0;i<Math.min(8,Math.ceil(n/10));i++){ paper(70+i*5,120-i*5,150,106,"plain",{opacity:.95}); }
   if(n>0){ const s=slide(84+Math.min(7,Math.ceil(n/10)-1)*5,104-(Math.min(7,Math.ceil(n/10)-1))*5+8,122); }
   count(150,300,n); tx(150,326,"สไลด์",{"text-anchor":"middle","font-size":14,fill:MU});
   if(t>3.5){ const a=E(t,3.5,4.3); chat(560,70,200,"สรุปให้หน่อย",'me',{opacity:a,transform:`translate(${(1-a)*30},0)`}); }
   if(t>5.5){ const a=E(t,5.5,6.5); const g=chat(380,140,520,"โดยสรุป ADH มีบทบาทสำคัญอย่างยิ่งในการควบคุม\nสมดุลน้ำของร่างกาย ซึ่งช่วยให้ไตสามารถดูดกลับ\nน้ำได้อย่างมีประสิทธิภาพ...","ai",{opacity:a}); }
   if(t>6.8){ [["มีบทบาทสำคัญอย่างยิ่ง",500,163,170],["อย่างมีประสิทธิภาพ",560,201,130]].forEach(([s,x,y,w],i)=>{ const u=E(t,6.8+i*.9,7.6+i*.9); el("rect",{x:x-4,y:y-14,width:w*u,height:20,rx:4,fill:"var(--bad)",opacity:.18}); dpath(`M${x-4},${y+8} H${x-4+w}`,u,{stroke:RD,"stroke-width":2}); }); }
   const st=E(t,8.4,9.2); if(st>0){ const g=el("g",{opacity:st,transform:`rotate(-6 640 300) translate(640 300) scale(${1.5-.5*st}) translate(-640 -300)`}); el("rect",{x:540,y:272,width:200,height:50,rx:8,fill:"none",stroke:RD,"stroke-width":3},g); tx(640,305,"อ่านแล้วไม่เข้าหัว",{"text-anchor":"middle","font-size":20,"font-weight":700,fill:RD},g); }
   const ok=E(t,10,11); if(ok>0){ const g=el("g",{opacity:ok}); el("path",{d:"M380,380 h520",stroke:"var(--grid)","stroke-width":1},g); tx(380,420,"แก้:",{"font-size":16,"font-weight":700,fill:GN},g); tx(420,420,"บอก AI ว่าเอาโครงแบบไหน ภาษาแบบเพื่อนจด ห้ามเดา",{"font-size":16},g); } }},

/* ===== 3 ===== */
{g:"ด่าน 1 สรุปสไลด์", nm:"เลือกแบบ", title:"หน้า Prompt: เลือกแบบสรุป เลือกลายกระดาษ แล้วกดคัดลอก", key:"ชื่อวิชาและเลคเชอร์ไม่ต้องใส่ก็ได้ Claude อ่านจากสไลด์เอง", dur:15,
 cap:[[0,"เมนู <b>สร้าง</b> → <b>Prompt</b> มีให้เลือก 7 แบบ ใต้แต่ละแบบมีตัวอย่างหน้าตาให้ดูก่อน"],[4,"ชอบแบบไหนกดเลือก เช่น <b>สองสไลด์ต่อหน้า</b>"],[7,"เลือก<b>ลายกระดาษ</b>ได้ 7 แบบ รวมครีมตาราง ตัวอย่างเปลี่ยนตามทันที"],[11,"เสร็จแล้วกด <b>คัดลอก prompt</b> ไปใช้ในด่านถัดไป"]],
 note:"ชื่อแบบทั้ง 7 และลายกระดาษ 7 แบบตรงกับหน้า /prompts ตอนนี้ แบบ “ข้อสอบเก่า” “สรุปด่วนในแชท” และ “Flashcard” ไม่มีตัวเลือกลายกระดาษ เพราะไม่ได้ออกมาเป็นหน้ากระดาษ",
 draw(t){ drect(40,40,880,410,E(t,0,1.2),{r:14,"stroke-width":1.6}); if(t<.8) return;
   const o=E(t,.8,1.6); const g=el("g",{opacity:o}); el("line",{x1:40,y1:76,x2:920,y2:76,stroke:INK,"stroke-width":1.2},g); [0,1,2].forEach(i=>el("circle",{cx:62+i*16,cy:58,r:4.5,fill:"none",stroke:MU},g)); tx(130,63,"studykit / prompts",{"font-size":13,fill:MU,class:"mono"},g);
   const names=["สองสไลด์ต่อหน้า","แผนที่ Physiology","หนึ่งหัวข้อต่อหน้า","สรุปโรคหน้าเดียว","ข้อสอบเก่า","สรุปด่วนในแชท","Flashcard"];
   const sel=t>5;
   names.forEach((n,i)=>{ const k=E(t,1+i*.35,1.6+i*.35); if(k<=0) return; const x=64+(i%4)*136,y=98+Math.floor(i/4)*70;
     el("rect",{x,y:y+(1-k)*10,width:124,height:56,rx:10,fill:sel&&i===0?"var(--detbg)":"var(--panel)",stroke:sel&&i===0?PK:INK,"stroke-width":sel&&i===0?2.2:1.3,opacity:k}); tx(x+10,y+24+(1-k)*10,n,{"font-size":12,"font-weight":700,opacity:k}); el("line",{x1:x+10,y1:y+38,x2:x+90,y2:y+38,stroke:"var(--grid)","stroke-width":3,"stroke-linecap":"round",opacity:k}); });
   /* ตัวอย่างหน้า */
   const pk=t<8.4?"creamdot":t<9.6?"lines":t<10.6?"grid":"creamgrid"; const pv=E(t,1.6,2.6);
   if(pv>0){ const pg=paper(640,98,250,176,pk,{opacity:pv}); const sl=slide(652,112,104); fg.lastChild.setAttribute("opacity",pv); slide(652,186,104); fg.lastChild.setAttribute("opacity",pv);
     [0,1].forEach(r=>{ el("line",{x1:790,y1:112+r*74,x2:790,y2:170+r*74,stroke:PK,"stroke-width":1,opacity:pv}); for(let j=0;j<4;j++) el("line",{x1:796,y1:120+r*74+j*12,x2:876-j*9,y2:120+r*74+j*12,stroke:INK,"stroke-width":1.2,opacity:pv*.7}); el("line",{x1:762,y1:118+r*74,x2:784,y2:118+r*74,stroke:PK,"stroke-width":1.2,opacity:pv}); });
     tx(765,292,"ตัวอย่างหน้าตา",{"text-anchor":"middle","font-size":12,fill:MU,opacity:pv}); }
   /* ลายกระดาษ */
   const sw=E(t,6.5,7.3); if(sw>0){ tx(64,282,"ลายกระดาษของไฟล์",{"font-size":13,fill:MU,opacity:sw}); PAPERS.forEach((p,i)=>{ const x=64+i*88,on=p[0]===pk; paper(x,294,76,40,p[0],{opacity:sw}); if(on) el("rect",{x:x-3,y:291,width:82,height:46,rx:6,fill:"none",stroke:PK,"stroke-width":2.4,opacity:sw}); tx(x+38,352,p[1],{"text-anchor":"middle","font-size":11.5,opacity:sw,fill:on?PK:INK,"font-weight":on?700:400}); }); }
   const cb=E(t,10.6,11.2); if(cb>0) btn(64,384,150,t>12.4?"คัดลอกแล้ว ✓":"คัดลอก prompt",t>12.2,{opacity:cb});
   const [cx,cy]=mv(t,[[3,500,420],[4.6,140,128],[7.6,454,318],[8.4,454,318],[9.2,542,318],[9.6,542,318],[10.2,278,318],[10.6,278,318],[11.4,330,318],[12.1,140,398]]);
   if(t>3) cursor(cx,cy,pulse(t,4.6)||pulse(t,8.4)||pulse(t,9.6)||pulse(t,10.6)||pulse(t,12.1)); }},

/* ===== 4 ===== */
{g:"ด่าน 1 สรุปสไลด์", nm:"วางใน Claude", title:"วาง prompt ใน Claude แนบ PDF สไลด์ แล้วรอรับไฟล์", key:"ผลที่ได้เป็นไฟล์ PDF จัดหน้าแล้ว เปิดอ่านได้เลย หรือโหลดไปจดต่อ", dur:14,
 cap:[[0,"เปิดแชทใหม่ใน Claude แล้ววาง prompt ที่คัดลอกมา"],[3.5,"กด 📎 แนบ <b>PDF สไลด์</b> ไฟล์เดียวกับที่เรียน แล้วส่ง"],[6.5,"Claude จะอ่านทีละสไลด์ แล้ววางรูปสไลด์คู่กับโน้ตที่เขียนแบบเพื่อนจด"],[10.5,"ได้ไฟล์ PDF กลับมา หน้าตาตามแบบและลายกระดาษที่เลือกไว้"]],
 note:"จำนวนหน้าที่ได้ขึ้นกับแบบที่เลือก แบบสองสไลด์ต่อหน้าจะได้ประมาณครึ่งหนึ่งของจำนวนสไลด์ บวกหน้าท้ายเล่ม 2–4 หน้า (ตามที่หน้า Prompt บอกไว้) ใช้เวลานานแค่ไหนขึ้นกับความยาวเลคเชอร์ วิดีโอนี้ไม่ได้วัด",
 draw(t){ drect(60,40,520,410,E(t,0,1),{r:16}); if(t<.6) return; const o=E(t,.6,1.2);
   tx(84,72,"Claude",{"font-size":16,"font-weight":700,opacity:o}); el("line",{x1:60,y1:88,x2:580,y2:88,stroke:"var(--grid)",opacity:o});
   const typ=Math.floor(28*seg(t,1,3.2)); const msg="ช่วยทำสรุปเลคเชอร์จากไฟล์ที่แนบ...".slice(0,typ);
   el("rect",{x:84,y:380,width:472,height:48,rx:24,fill:"var(--panel)",stroke:INK,"stroke-width":1.4,opacity:o}); tx(110,410,msg,{"font-size":13,opacity:o});
   const at=E(t,3.6,4.4); if(at>0){ const g=el("g",{opacity:at}); el("rect",{x:96,y:330,width:170,height:36,rx:10,fill:"var(--detbg)",stroke:PK},g); tx(140,353,"Lec2_Brainstem.pdf",{"font-size":11,"font-weight":700},g); g.appendChild(pdfIcon(104,334,.5)); }
   if(t>5.6){ const a=E(t,5.6,6.2); chat(250,104,300,"ช่วยทำสรุปเลคเชอร์จากไฟล์ที่แนบ...\n📎 Lec2_Brainstem.pdf","me",{opacity:a}); }
   if(t>6.6){ const k=seg(t,6.6,10.2); const g=el("g",{}); for(let i=0;i<3;i++){ const d=E(t,6.6+i*.3,7+i*.3); el("circle",{cx:100+i*14,cy:190,r:4,fill:MU,opacity:.3+.7*Math.abs(Math.sin(t*3+i))*d},g); }
     tx(150,195,"กำลังอ่านสไลด์",{"font-size":13,fill:MU},g); el("rect",{x:100,y:210,width:240,height:6,rx:3,fill:"var(--soft)"},g); el("rect",{x:100,y:210,width:240*k,height:6,rx:3,fill:"var(--det)"},g); tx(350,217,`${Math.round(77*k)} / 77`,{"font-size":12,class:"mono",fill:MU},g); }
   const fc=E(t,10.4,11.2); if(fc>0){ const g=el("g",{opacity:fc}); el("rect",{x:96,y:236,width:250,height:60,rx:10,fill:"var(--panel)",stroke:INK,"stroke-width":1.4},g); g.appendChild(pdfIcon(108,242,.8)); tx(156,262,"Brainstem_สรุป.pdf",{"font-size":13,"font-weight":700},g); tx(156,282,"PDF แนวนอน A4",{"font-size":12,fill:MU},g); }
   /* หน้าที่ได้ ซ้อนกันขึ้นมา */
   const n=Math.floor(6*seg(t,7,11)); if(n>0) tx(765,470,`ได้ทีละหน้า`,{"text-anchor":"middle","font-size":13,fill:MU}); for(let i=0;i<n;i++){ const x=640+i*8,y=290-i*34; paper(x,y,250,150,"lines",{opacity:.98}); if(i<n-1) continue; slide(x+12,y+12,100); slide(x+12,y+78,100); for(let j=0;j<5;j++) el("line",{x1:x+124,y1:y+24+j*12,x2:x+236-((i+j)%3)*16,y2:y+24+j*12,stroke:INK,"stroke-width":1.2,opacity:.7}); el("rect",{x:x+128,y:y+15,width:58,height:9,fill:"var(--ele)",opacity:.35}); } }},

/* ===== 5 ===== */
{g:"ด่าน 2 ชีทจด", nm:"ปัญหา", title:"จดบนสไลด์ตรงๆ ที่ไม่พอ", key:"ตัวหนังสือเบียดขอบรูป กลับมาอ่านอีกทีไม่รู้ว่าอะไรอยู่ตรงไหน", dur:11,
 cap:[[0,"เปิดสไลด์ใน Goodnotes แล้วจดทับเลย สะดวกดี"],[3,"แต่จดไปสักพัก ขอบเต็ม ต้องเขียนแทรกตามช่องว่างบนรูป"],[6.5,"สอบใกล้ๆ กลับมาอ่าน <em>หาไม่เจอ</em> ว่าโน้ตไหนเป็นของรูปไหน"],[9,"ด่านนี้ให้ทุกสไลด์มี<b>ที่จดของตัวเอง</b>"]],
 note:"ภาพนี้เป็นภาพจำลองปัญหา ไม่ได้มาจากไฟล์ของผู้ใช้จริง",
 draw(t){ const o=E(t,0,1); paper(240,40,480,340,"plain",{opacity:o}); const s=slide(250,50,460,E(t,.5,2));
   const lines=[[600,110,90],[260,300,120],[590,250,110],[300,90,100],[470,330,140],[255,200,80],[620,300,80],[420,70,120],[330,240,90],[520,180,90]];
   lines.forEach(([x,y,w],i)=>scrib(x,y,w,E(t,2.4+i*.45,3+i*.45),{stroke:i%3===0?PK:INK}));
   const c=E(t,6.6,7.6); if(c>0){ dpath("M470,215 m-210,0 a210,150 0 1 0 420,0 a210,150 0 1 0 -420,0",c,{stroke:RD,"stroke-width":3}); }
   const q=E(t,7.2,8); if(q>0){ tx(480,418,"โน้ตนี้ของรูปไหนนะ?",{"text-anchor":"middle","font-size":20,"font-weight":700,fill:RD,opacity:q}); } }},

/* ===== 6 ===== */
{g:"ด่าน 2 ชีทจด", nm:"Generator", title:"Cornell Generator: ใส่ PDF แล้วได้ชีทที่มีช่องจดทุกสไลด์", key:"เลือกแบบหน้า ลายพื้น ขนาดกระดาษ แล้วดาวน์โหลด ไฟล์ไม่ถูกอัปโหลดไปไหน", dur:15,
 cap:[[0,"เมนู <b>สร้าง</b> → <b>ชีท Cornell</b> แล้วลาก PDF มาวาง"],[3.5,"แต่ละสไลด์ได้ช่อง <b>คำถาม</b> ซ้าย ช่อง <b>จด</b> ขวา และ <b>สรุป</b> ท้าย"],[7.5,"เปลี่ยนลายพื้นได้ 7 แบบ ภาพตัวอย่างเปลี่ยนตาม"],[11,"Brainstem 77 สไลด์ ได้ <b>39 หน้า</b> ทั้งหมดทำในเบราว์เซอร์ ไม่ส่งไฟล์ออก"]],
 note:"77 สไลด์ → 39 หน้า มาจากการทดสอบส่งออกจริงด้วยแบบ “2 สไลด์ + Cornell” หัวกระดาษ (วิชา / Lecture / วันที่) ปิดไว้เป็นค่าเริ่มต้น ติ๊กเปิดได้ถ้าอยากใส่",
 draw(t){ const dz=E(t,0,.8); el("rect",{x:50,y:70,width:220,height:150,rx:14,fill:"none",stroke:MU,"stroke-width":1.6,"stroke-dasharray":"6 6",opacity:dz}); tx(160,200,"ลากไฟล์มาวาง",{"text-anchor":"middle","font-size":13,fill:MU,opacity:dz});
   const fy=lerp(-60,110,E(t,.8,2.2)); if(t>.8) pdfIcon(140,fy,1,t>2.2?"77 สไลด์":"");
   if(t>2.2){ el("path",{d:"M290,150 C330,150 340,150 370,150",stroke:MU,"stroke-width":1.6,fill:"none","marker-end":"url(#ah)",opacity:E(t,2.2,2.8)}); }
   const pk=t<8?"creamdot":t<9?"lines":t<10?"grid":"creamgrid"; const pg=E(t,2.6,3.4);
   if(pg>0){ paper(390,50,520,368,pk,{opacity:pg});
     [0,1].forEach(r=>{ const y=66+r*176; slide(406,y,250,E(t,3+r*.4,4.2+r*.4));
       const u=E(t,4+r*.6,6+r*.6); dpath(`M672,${y} V${y+150}`,u,{stroke:PK,"stroke-width":1.4}); dpath(`M672,${y+14} H896`,u,{stroke:PK,"stroke-width":1.4}); dpath(`M672,${y+150} H896`,u,{stroke:PK,"stroke-width":1.4});
       const lb=E(t,5+r*.6,6+r*.6); tx(678,y+10,"หัวข้อ",{"font-size":9,fill:PK,opacity:lb}); tx(678,y+28,"คำถาม",{"font-size":9,fill:MU,opacity:lb}); tx(740,y+28,"โน้ต",{"font-size":9,fill:MU,opacity:lb}); tx(678,y+164,"สรุป",{"font-size":9,fill:PK,"font-weight":700,opacity:lb}); dpath(`M732,${y+14} V${y+150}`,u,{stroke:PK,"stroke-width":1}); }); }
   const sw=E(t,7.2,7.8); if(sw>0){ PAPERS.forEach((p,i)=>{ const x=50+(i%4)*56,y=240+Math.floor(i/4)*62; paper(x,y,48,36,p[0],{opacity:sw}); if(p[0]===pk) el("rect",{x:x-3,y:y-3,width:54,height:42,rx:6,fill:"none",stroke:PK,"stroke-width":2.2,opacity:sw}); tx(x+24,y+50,p[1],{"text-anchor":"middle","font-size":9.5,opacity:sw}); }); }
   const k=E(t,11,13); if(k>0){ tx(650,452,"หน้า",{"text-anchor":"end","font-size":14,fill:MU}); count(686,456,1+38*k,{"font-size":26}); tx(720,452,"/ 39",{"font-size":14,fill:MU,class:"mono"});
     btn(770,432,140,"ดาวน์โหลด PDF",t>13.2,{}); const lk=el("g",{opacity:E(t,12,12.8)}); el("rect",{x:56,y:420,width:14,height:12,rx:2,fill:"none",stroke:GN,"stroke-width":1.6},lk); el("path",{d:"M59,420 v-4 a4,4 0 0 1 8,0 v4",fill:"none",stroke:GN,"stroke-width":1.6},lk); tx(78,431,"ทำในเครื่อง ไม่อัปโหลด",{"font-size":13,fill:GN},lk); } }},

/* ===== 7 ===== */
{g:"ด่าน 2 ชีทจด", nm:"Goodnotes", title:"เปิดใน Goodnotes แล้วจดแบบ Cornell", key:"ขวาจดระหว่างเรียน ซ้ายเขียนคำถาม ล่างสรุปหนึ่งบรรทัด แล้วปิดขวาลองตอบ", dur:14,
 cap:[[0,"ส่งไฟล์เข้า Goodnotes บน iPad แล้วจดในช่อง<b>ขวา</b>ระหว่างฟังเลคเชอร์"],[4,"หลังเรียน เขียน<b>คำถาม</b>ลงช่องซ้าย ที่โน้ตฝั่งขวาตอบได้"],[7.5,"ท้ายช่อง เขียน<b>สรุปบรรทัดเดียว</b>เป็นภาษาตัวเอง"],[10.5,"เวลาทวน <b>ปิดฝั่งขวา</b> แล้วลองตอบคำถามซ้ายจากความจำ"]],
 note:"วิธีจดแบบ Cornell: ช่องจด ช่องคำถาม และช่องสรุป ตรงกับเลย์เอาต์ที่ Generator วาดให้",
 draw(t){ const o=E(t,0,1); el("rect",{x:160,y:22,width:640,height:456,rx:30,fill:"var(--panel)",stroke:INK,"stroke-width":2,opacity:o}); el("circle",{cx:480,cy:36,r:3,fill:MU,opacity:o});
   paper(190,52,580,396,"creamdot",{opacity:o}); slide(206,68,290,E(t,.4,1.6));
   el("line",{x1:512,y1:68,x2:512,y2:400,stroke:PK,"stroke-width":1.4,opacity:o}); el("line",{x1:600,y1:84,x2:600,y2:400,stroke:PK,"stroke-width":1,opacity:o}); el("line",{x1:512,y1:400,x2:754,y2:400,stroke:PK,"stroke-width":1.4,opacity:o});
   const notes=[["CN VI, VII, VIII ออกที่",112],["pontomedullary sulcus",136],["เรียงจากในไปนอก",160],["Olive อยู่ข้าง pyramid",208],["ระหว่าง pre/postolivary",232]];
   notes.forEach(([s,y],i)=>{ const u=E(t,.8+i*.6,1.6+i*.6); if(u<=0) return; const g=el("g",{}); tx(608,y,s.slice(0,Math.ceil(s.length*u)),{"font-size":12.5},g); if(i===1&&u>=1) el("rect",{x:606,y:y-12,width:132*E(t,4,4.6),height:16,fill:"var(--ele)",opacity:.35},g); });
   const qs=[["CN ไหนออก",112],["ตรงร่องนี้?",130],["Olive อยู่",208],["ตรงไหน?",226]];
   qs.forEach(([s,y],i)=>{ const u=E(t,4.2+i*.6,5+i*.6); if(u>0) tx(518,y,s.slice(0,Math.ceil(s.length*u)),{"font-size":12,fill:PK}); });
   const sm=E(t,7.6,9.6); if(sm>0) tx(520,428,"ร่องเดียว ออก 3 เส้น ใน→นอก: 6, 7, 8".slice(0,Math.ceil(34*sm)),{"font-size":13,"font-weight":700});
   const cv=E(t,10.8,11.8); if(cv>0){ el("rect",{x:600+170*(1-cv),y:80,width:156*cv+14,height:312,rx:6,fill:"var(--soft)",stroke:INK,"stroke-width":1.2}); tx(680,240,"ปิดไว้",{"text-anchor":"middle","font-size":16,fill:MU,opacity:cv}); }
   const pn=t<4?[740-20*Math.sin(t*4),120+((t*30)%100)]:t<7.5?[560,120+((t*25)%110)]:[520+((t*60)%200),426]; if(t>.8&&t<10.4) el("path",{d:`M${pn[0]},${pn[1]} l18,-34 l8,4 l-18,34z`,fill:"var(--panel)",stroke:INK,"stroke-width":1.4}); }},

/* ===== 8 ===== */
{g:"ด่าน 3 ทบทวน", nm:"ปัญหา", title:"อ่านซ้ำหลายรอบ ผ่านไปไม่กี่วันก็ลืม", key:"อ่านซ้ำทำให้รู้สึกคุ้น แต่ไม่ได้ฝึกดึงความจำออกมาใช้", dur:14,
 cap:[[0,"อ่านจบ รู้สึกจำได้หมด แต่ความจำค่อยๆ หายไปทุกวัน"],[4,"ถ้าทวนด้วยการ<b>ตอบคำถาม</b> ความจำจะเด้งกลับ และลดช้าลงทุกรอบ"],[8,"เว็บนี้นัดรอบทวนให้ที่ <b>1, 3, 7 และ 21 วัน</b> ข้อที่ยังไม่รู้จะกลับมาเร็วกว่า"],[11.5,"ด่านนี้คือเปลี่ยนสไลด์เป็น<b>การ์ดถาม</b>ไว้ทวนตามรอบ"]],
 note:"เส้นกราฟเป็นภาพประกอบแนวคิดเท่านั้น ไม่ใช่ข้อมูลที่วัดจริง จึงไม่มีตัวเลขแกนตั้ง ส่วนรอบ 1, 3, 7, 21 วันคือรอบที่หน้า Flashcards และ Planner ใช้จริง",
 draw(t){ const X=d=>110+d*36, Y=v=>390-v*290; const ax=E(t,0,1);
   dpath(`M${X(0)},${Y(1.05)} V${Y(0)} H${X(22.5)}`,ax,{stroke:MU,"stroke-width":1.4});
   tx(X(0)-10,Y(1)+4,"จำได้",{"text-anchor":"end","font-size":12,fill:MU,opacity:ax}); tx(X(22.5),Y(0)+34,"วัน",{"text-anchor":"end","font-size":12,fill:MU,opacity:ax});
   [0,1,3,7,21].forEach(d=>{ tx(X(d),Y(0)+20,String(d),{"text-anchor":"middle","font-size":12,class:"mono",fill:MU,opacity:ax}); });
   let d1=`M${X(0)},${Y(1)}`; for(let d=.25;d<=22;d+=.25) d1+=` L${X(d)},${Y(.12+.88*Math.exp(-d/1.6))}`; dpath(d1,E(t,1,4),{stroke:"var(--off)","stroke-width":2.4});
   if(t>2.8) tx(X(6),Y(.2)-8,"อ่านซ้ำอย่างเดียว",{"font-size":13,fill:MU,opacity:E(t,2.8,3.4)});
   const R=[1,3,7,21]; let pts=[], v=1, last=0, sp=1.6; for(let d=0;d<=22;d+=.1){ const r=R.find(x=>Math.abs(d-x)<.05); if(r){ v=1; last=d; sp*=2.6; } pts.push(`${X(d)},${Y(.12+.88*Math.exp(-(d-last)/sp))}`); }
   dpath("M"+pts.join(" L"),E(t,4,10),{stroke:PK,"stroke-width":2.6});
   R.forEach((d,i)=>{ const a=E(t,4+i*1.4+.4,4.8+i*1.4+.4); if(a>0){ el("circle",{cx:X(d),cy:Y(1),r:7*a,fill:"var(--det)"}); tx(X(d),Y(1)-14,`D${d}`,{"text-anchor":"middle","font-size":12,"font-weight":700,fill:PK,opacity:a}); } });
   if(t>9.5) tx(X(9.6),Y(.5),"ทวนด้วยการตอบคำถาม",{"font-size":14,"font-weight":700,fill:PK,opacity:E(t,9.5,10.2)}); }},

/* ===== 9 ===== */
{g:"ด่าน 3 ทบทวน", nm:"ทำการ์ด", title:"ทำการ์ดจากสไลด์: คัดลอกคำสั่ง ไปให้ Claude แล้ววางคำตอบกลับ", key:"นำเข้าการ์ด → คัดลอกคำสั่ง → Claude + PDF → วางคำตอบ → ตรวจสอบ", dur:16,
 cap:[[0,"หน้า <b>ทบทวน</b> กด <b>นำเข้าการ์ด</b> แล้วเลือกแบบการ์ดที่อยากได้ เช่น <b>การ์ดรูป</b>"],[3.5,"กด <b>คัดลอกคำสั่ง</b> ไปวางใน Claude พร้อมแนบ PDF สไลด์"],[7,"Claude ตอบกลับเป็นข้อความยาวๆ <b>คัดลอกทั้งหมด</b> กลับมาวาง"],[10.5,"กด <b>ตรวจสอบ</b> แล้วการ์ดจะเข้าเด็ค พร้อมทวน"]],
 note:"14 การ์ดคือจำนวนการ์ดรูปที่ได้จากเลคเชอร์ Brainstem ในการทดสอบ (152 กล่องปิดชื่อ) เลคเชอร์อื่นจะได้จำนวนไม่เท่ากัน",
 draw(t){ const P=[[40,"Study Kit"],[340,"Claude"],[640,"Study Kit"]]; P.forEach(([x,n],i)=>{ const u=E(t,i*.3,1+i*.3); drect(x,60,280,300,u,{r:14}); tx(x+16,86,n,{"font-size":13,"font-weight":700,fill:i===1?BL:PK,opacity:u}); });
   if(t>.8){ const o=E(t,.8,1.4); ["การ์ดถาม–ตอบ","การ์ดรูป","การ์ดลำดับขั้น"].forEach((s,i)=>{ const on=i===1&&t>2; el("rect",{x:58,y:104+i*40,width:200,height:32,rx:8,fill:on?"var(--detbg)":"var(--panel)",stroke:on?PK:INK,"stroke-width":on?2:1.2,opacity:o}); tx(72,125+i*40,(on?"☑ ":"☐ ")+s,{"font-size":13,opacity:o}); });
     btn(58,240,150,t>3.6?"คัดลอกแล้ว ✓":"คัดลอกคำสั่ง",t>3.4,{opacity:o}); }
   /* คำสั่งเดินทาง */
   if(t>3.6&&t<6.4){ const u=E(t,3.6,5.4); const x=lerp(130,420,u),y=lerp(250,120,u)-Math.sin(u*Math.PI)*60; const g=el("g",{transform:`translate(${x},${y})`}); el("rect",{x:-34,y:-12,width:68,height:24,rx:6,fill:"var(--panel)",stroke:PK,"stroke-width":1.6},g); tx(0,5,"คำสั่ง",{"text-anchor":"middle","font-size":12,fill:PK,"font-weight":700},g); }
   if(t>5.4){ const a=E(t,5.4,6); chat(380,104,220,"คำสั่ง…\n📎 Lec2_Brainstem.pdf","me",{opacity:a}); }
   if(t>6.6){ const a=E(t,6.6,7.4); const g=el("g",{opacity:a}); el("rect",{x:358,y:168,width:244,height:150,rx:10,fill:"var(--soft)",stroke:INK,"stroke-width":1},g);
     ['{ "deck": "Brainstem",','  "cards": [','   {"type":"image",','    "img":"pdf:lec#21",','    "boxes":[...] },','   ... ]}'].forEach((s,i)=>tx(370,190+i*20,s,{"font-size":11.5,class:"mono"},g)); }
   if(t>8&&t<10){ const u=E(t,8,9.6); const x=lerp(480,770,u),y=lerp(240,170,u)-Math.sin(u*Math.PI)*70; const g=el("g",{transform:`translate(${x},${y})`}); el("rect",{x:-40,y:-12,width:80,height:24,rx:6,fill:"var(--panel)",stroke:BL,"stroke-width":1.6},g); tx(0,5,"{ JSON }",{"text-anchor":"middle","font-size":12,fill:BL,"font-weight":700,class:"mono"},g); }
   if(t>9.4){ const a=E(t,9.4,10); const g=el("g",{opacity:a}); el("rect",{x:658,y:104,width:244,height:110,rx:8,fill:"var(--panel)",stroke:INK,"stroke-width":1.2},g); ['{ "deck": "Brainstem",','  "cards": [ ...'].forEach((s,i)=>tx(670,128+i*20,s,{"font-size":11.5,class:"mono"},g)); }
   if(t>10.2) btn(658,226,120,t>11.2?"ตรวจแล้ว ✓":"ตรวจสอบ",t>11,{opacity:E(t,10.2,10.7)});
   const k=E(t,11.4,14.2); if(k>0){ const n=Math.round(14*k); for(let i=0;i<Math.min(n,7);i++){ const g=el("g",{transform:`rotate(${(i-3)*7} 780 420)`}); el("rect",{x:742,y:280,width:76,height:56,rx:6,fill:"var(--panel)",stroke:INK,"stroke-width":1.3},g); el("rect",{x:750,y:288,width:60,height:22,fill:"var(--optbg)"},g); el("rect",{x:770,y:294,width:20,height:8,fill:"var(--det)"},g); }
     tx(560,420,"การ์ดในเด็ค",{"font-size":14,fill:MU,"text-anchor":"end"}); count(600,424,n,{"font-size":34}); }
   const [cx,cy]=mv(t,[[1.2,200,330],[2,210,170],[3.1,130,262],[9.8,130,262],[10.6,718,248]]); if(t>1.2&&t<12) cursor(cx,cy,pulse(t,2)||pulse(t,3.2)||pulse(t,10.8)); }},

/* ===== 10 ===== */
{g:"ด่าน 3 ทบทวน", nm:"ทวนการ์ดรูป", title:"การ์ดรูป: ปิดชื่อบนสไลด์จริง แล้วทายทีละอัน", key:"ตอบในใจ กด “เฉลย” แล้วเลือก “รู้แล้ว” หรือ “ยังไม่รู้”", dur:16,
 cap:[[0,"การ์ดรูปใช้<b>สไลด์จริง</b> แล้วเอากล่องสีปิดชื่อไว้"],[3,"กล่องที่กระพริบคือข้อที่ต้องตอบ ลองนึกชื่อในใจก่อน"],[6,"กด <b>เฉลย</b> ชื่อจะโผล่มา ถ้าตอบถูกกด <b>รู้แล้ว</b> การ์ดถูกนัดไปไกลขึ้น"],[11,"ถ้า<b>ยังไม่รู้</b> การ์ดจะกลับมาถามเร็วๆ นี้ จนกว่าจะจำได้"]],
 note:"ปุ่ม “เฉลย” “รู้แล้ว” “ยังไม่รู้” คือชื่อปุ่มในหน้า Flashcards ชื่อบนกล่องเป็นตัวอย่างจากเลคเชอร์ Brainstem",
 draw(t){ const s=slide(60,60,520,E(t,0,1.4)); const B=[[312,94,140,"Pons"],[328,186,190,"Pontomedullary sulcus"],[392,232,96,"Olive"],[210,232,100,"Pyramid"]];
   B.forEach(([x,y,w,n],i)=>{ const a=E(t,1+i*.3,1.5+i*.3); if(a<=0) return; const act=i===1, rev=act&&t>6.6;
     el("line",{x1:x,y1:y+11,x2:i===3?x+90:x-28,y2:i===3?y-20:y+30,stroke:BL,"stroke-width":1,opacity:a});
     el("rect",{x,y,width:w,height:24,rx:4,fill:rev?"var(--panel)":act?"var(--det)":"var(--bad)",stroke:act?PK:"none","stroke-width":act&&!rev?(2+2*Math.abs(Math.sin(t*4))):1.6,opacity:a*(act?1:.8)});
     if(rev) tx(x+w/2,y+17,n.slice(0,Math.ceil(n.length*E(t,6.6,7.4))),{"text-anchor":"middle","font-size":13,"font-weight":700,fill:PK}); });
   if(t>3&&t<6.6){ tx(330,380,"นี่คืออะไร?",{"text-anchor":"middle","font-size":20,"font-weight":700,opacity:E(t,3,3.5)}); }
   if(t>4.6&&t<7.6) btn(260,400,140,"เฉลย",t>6.2,{opacity:E(t,4.6,5)*(1-seg(t,7.2,7.6))});
   if(t>7.6){ btn(170,400,140,"ยังไม่รู้",t>11.6&&t<12.4,{opacity:E(t,7.6,8)}); btn(350,400,140,"รู้แล้ว",t>8.6&&t<9.4,{opacity:E(t,7.6,8)}); }
   /* เส้นเวลานัดทวน */
   const tl=E(t,8.8,9.6); if(tl>0){ const X=d=>640+d*13; tx(640,120,"นัดทวนครั้งถัดไป",{"font-size":14,fill:MU,opacity:tl}); dpath(`M${X(0)},160 H${X(22)}`,tl,{stroke:MU,"stroke-width":1.4});
     [1,3,7,21].forEach(d=>{ el("circle",{cx:X(d),cy:160,r:4,fill:"var(--off)",opacity:tl}); tx(X(d),182,String(d),{"text-anchor":"middle","font-size":11,class:"mono",fill:MU,opacity:tl}); });
     const u=E(t,9.2,10.6); const cx=lerp(X(1),X(3),u); el("rect",{x:cx-14,y:136,width:28,height:18,rx:3,fill:"var(--panel)",stroke:GN,"stroke-width":1.8}); tx(cx,150,"✓",{"text-anchor":"middle","font-size":12,fill:GN,"font-weight":700}); tx(X(3),210,"รู้แล้ว: เว้นไปไกลขึ้น",{"text-anchor":"middle","font-size":12,fill:GN,opacity:u}); }
   const tl2=E(t,12.2,13); if(tl2>0){ const X=d=>640+d*13; dpath(`M${X(0)},290 H${X(22)}`,tl2,{stroke:MU,"stroke-width":1.4}); el("circle",{cx:X(0),cy:290,r:5,fill:"var(--det)",opacity:tl2});
     const u=E(t,12.6,14); const p=Math.sin(u*Math.PI); el("rect",{x:X(0)-14+p*20,y:266-p*20,width:28,height:18,rx:3,fill:"var(--panel)",stroke:RD,"stroke-width":1.8}); tx(X(0)+p*20,280-p*20,"↺",{"text-anchor":"middle","font-size":12,fill:RD,"font-weight":700}); tx(X(5),320,"ยังไม่รู้: กลับมาถามใหม่เร็วๆ",{"text-anchor":"middle","font-size":12,fill:RD,opacity:u}); } }},

/* ===== 11 ===== */
{g:"ด่าน 4 วางแผน", nm:"Planner", title:"Planner: ใส่วันที่เรียน แล้วได้รอบทวน D1 D3 D7 D21 เอง", key:"ส่งรอบทวนเข้าปฏิทินด้วยไฟล์ .ics มีแจ้งเตือนทุกรอบ", dur:15,
 cap:[[0,"เมนู <b>แผนเรียน</b> เพิ่มเลคเชอร์ ใส่ชื่อกับ<b>วันที่เรียน</b> (D0)"],[3.5,"Planner นัดรอบทวนให้เองที่ <b>D1 D3 D7 D21</b>"],[8,"ใส่<b>วันสอบ</b>ไว้ด้วย จะเห็นนับถอยหลังในภาพรวม"],[11,"กด <b>ดาวน์โหลด .ics</b> เปิดด้วย Google หรือ Apple Calendar มีเตือนทุกรอบ"]],
 note:"รอบ D1 D3 D7 D21 และไฟล์ .ics มาจากหน้า Planner นำเข้าตารางเรียนทั้งวิชาด้วย prompt ได้ด้วย (ไม่ได้อยู่ในวิดีโอนี้) วันที่ในปฏิทินเป็นตัวอย่าง",
 draw(t){ const x0=60,y0=86,cw=72,ch=58; const g0=E(t,0,1); tx(x0,70,"ปฏิทิน (ตัวอย่าง)",{"font-size":14,fill:MU,opacity:g0});
   ["จ","อ","พ","พฤ","ศ","ส","อา"].forEach((d,i)=>tx(x0+i*cw+cw/2,y0-2,d,{"text-anchor":"middle","font-size":12,fill:MU,opacity:g0}));
   for(let r=0;r<5;r++) for(let c=0;c<7;c++){ const k=E(t,(r*7+c)*.02,.6+(r*7+c)*.02); el("rect",{x:x0+c*cw,y:y0+6+r*ch,width:cw-4,height:ch-4,rx:6,fill:"var(--panel)",stroke:"var(--grid)","stroke-width":1.2,opacity:k}); if(r*7+c+1<=31) tx(x0+c*cw+8,y0+24+r*ch,String(r*7+c+1),{"font-size":11,class:"mono",fill:MU,opacity:k}); }
   const cell=n=>[x0+((n-1)%7)*cw,y0+6+Math.floor((n-1)/7)*ch];
   const d0=E(t,1.2,2.2); if(d0>0){ const [x,y]=cell(2); el("rect",{x,y,width:cw-4,height:ch-4,rx:6,fill:"var(--optbg)",stroke:BL,"stroke-width":2,opacity:d0}); tx(x+cw/2-2,y+36,"D0",{"text-anchor":"middle","font-size":13,"font-weight":700,fill:BL,opacity:d0}); tx(x+cw/2-2,y+50,"Brainstem",{"text-anchor":"middle","font-size":9,fill:BL,opacity:d0}); }
   [1,3,7,21].forEach((d,i)=>{ const a=E(t,3.6+i*1,4.4+i*1); if(a<=0) return; const [x,y]=cell(2+d); const [sx,sy]=cell(2);
     if(a<1){ el("path",{d:`M${sx+cw/2},${sy+ch/2} Q${(sx+x)/2+cw/2},${Math.min(sy,y)-30} ${x+cw/2},${y+ch/2}`,fill:"none",stroke:PK,"stroke-width":1.4,"stroke-dasharray":"4 4",opacity:1-a}); }
     el("circle",{cx:x+cw/2-2,cy:y+34,r:15*E(a,0,1),fill:"var(--detbg)",stroke:PK,"stroke-width":1.6}); tx(x+cw/2-2,y+39,`D${d}`,{"text-anchor":"middle","font-size":12,"font-weight":700,fill:PK,opacity:a}); });
   const ex=E(t,8,9); if(ex>0){ const [x,y]=cell(30); el("rect",{x,y,width:cw-4,height:ch-4,rx:6,fill:"var(--elebg)",stroke:YL,"stroke-width":2,opacity:ex}); tx(x+cw/2-2,y+40,"สอบ",{"text-anchor":"middle","font-size":13,"font-weight":700,opacity:ex}); }
   const ic=E(t,11,12); if(ic>0){ const u=E(t,12,13.6); const g=el("g",{transform:`translate(${lerp(620,800,u)},${lerp(200,250,u)})`,opacity:ic}); el("path",{d:"M0,0 H30 L42,12 V54 H0 Z",fill:"var(--panel)",stroke:INK,"stroke-width":1.6},g); tx(21,38,".ics",{"text-anchor":"middle","font-size":12,"font-weight":700,class:"mono",fill:PK},g); }
   const ph=E(t,11.6,12.4); if(ph>0){ el("rect",{x:776,y:150,width:130,height:240,rx:20,fill:"var(--panel)",stroke:INK,"stroke-width":1.8,opacity:ph});
     const b=E(t,13.6,14.2); if(b>0){ const g=el("g",{opacity:b,transform:`rotate(${Math.sin(t*20)*8*(1-seg(t,14,15))} 841 290)`}); el("path",{d:"M827,300 q0,-26 14,-26 q14,0 14,26 l4,6 h-36z",fill:"var(--ele)",stroke:INK,"stroke-width":1.4},g); el("circle",{cx:841,cy:310,r:3,fill:INK},g); tx(841,340,"ถึงรอบ D1",{"text-anchor":"middle","font-size":12,"font-weight":700},g); } } }},

/* ===== 12 ===== */
{g:"ด่าน 5 กลุ่ม", nm:"ติวกับเพื่อน", title:"กลุ่ม: ส่งรหัส 6 ตัวให้เพื่อน แอดมินกดรับ แล้วแชร์เด็คกัน", key:"ของที่แชร์เป็นสำเนา เพื่อนแก้ของตัวเองได้ ไม่กระทบของคุณ", dur:15,
 cap:[[0,"สร้างกลุ่มในเมนู <b>กลุ่ม</b> แล้วได้<b>รหัส 6 ตัว</b>ไว้ส่งให้เพื่อน"],[4,"เพื่อนใส่รหัสแล้วกดขอเข้า <b>แอดมินต้องกดรับ</b>ก่อนถึงเห็นของในกลุ่ม"],[8,"แชร์เด็คเข้ากลุ่ม เพื่อนกดเอาไปได้ทุกคน"],[11.5,"ทุกคนได้<b>สำเนา</b>ของตัวเอง ใครแก้ของตัวเองก็ไม่กระทบต้นฉบับ"]],
 note:"รหัสกลุ่มมี 6 ตัวตามหน้ากลุ่ม ตัวอักษรในภาพเป็นตัวอย่าง คนนอกที่ยังไม่ถูกรับเข้ากลุ่มเห็นแค่ชื่อกลุ่ม",
 draw(t){ const ad=E(t,0,.8); head(150,200,22,PK,{opacity:ad}); tx(150,290,"คุณ (แอดมิน)",{"text-anchor":"middle","font-size":13,"font-weight":700,opacity:ad});
   const code="K7QM2X"; for(let i=0;i<6;i++){ const a=E(t,1+i*.35,1.4+i*.35); el("rect",{x:70+i*28,y:96,width:24,height:32,rx:5,fill:"var(--panel)",stroke:PK,"stroke-width":1.6,opacity:a}); tx(82+i*28,119,code[i],{"text-anchor":"middle","font-size":17,"font-weight":700,class:"mono",opacity:a}); }
   const F=[[620,110],[780,180],[640,330]]; F.forEach(([x,y],i)=>{ const a=E(t,3.2+i*.3,3.8+i*.3); head(x,y,18,INK,{opacity:a}); });
   F.forEach(([x,y],i)=>{ const u=E(t,4+i*.5,5.6+i*.5); if(u>0&&u<1){ const px=lerp(x-30,190,u),py=lerp(y+10,200,u)-Math.sin(u*Math.PI)*40; const g=el("g",{transform:`translate(${px},${py})`}); el("rect",{x:-14,y:-10,width:28,height:20,rx:2,fill:"var(--panel)",stroke:INK,"stroke-width":1.4},g); el("path",{d:"M-14,-10 L0,2 L14,-10",fill:"none",stroke:INK,"stroke-width":1.4},g); } });
   if(t>6.4) btn(100,320,100,t>7.4?"รับแล้ว ✓":"รับ",t>7.2,{opacity:E(t,6.4,6.9)});
   F.forEach(([x,y],i)=>{ const a=E(t,7.4,8); if(a>0) el("circle",{cx:x+16,cy:y-16,r:8,fill:"var(--good)",opacity:a}); });
   const deck=(x,y,col,a,scr)=>{ const g=el("g",{opacity:a}); [2,1,0].forEach(k=>el("rect",{x:x+k*4,y:y-k*4,width:56,height:40,rx:5,fill:"var(--panel)",stroke:col,"stroke-width":1.5},g)); tx(x+28,y+24,"Brainstem",{"text-anchor":"middle","font-size":9,"font-weight":700},g); return g; };
   const dk=E(t,8,8.6); if(dk>0) deck(122,370,PK,dk);
   F.forEach(([x,y],i)=>{ const u=E(t,8.8+i*.5,10.2+i*.5); if(u<=0) return; deck(lerp(122,x+30,u),lerp(370,y+20,u),INK,1); });
   const ed=E(t,12,13.2); if(ed>0){ scrib(796,222,40,ed,{stroke:BL,"stroke-width":2}); tx(830,264,"เพื่อนแก้ของตัวเอง",{"text-anchor":"middle","font-size":12,fill:BL,opacity:ed}); tx(150,440,"ต้นฉบับของคุณไม่เปลี่ยน ✓",{"text-anchor":"middle","font-size":13,fill:GN,"font-weight":700,opacity:E(t,13,13.6)}); } }},

/* ===== 13 ===== */
{g:"ทุกวัน", nm:"หน้าวันนี้", title:"ทุกวันเปิดหน้า “วันนี้” หน้าเดียว ไม่ต้องจำว่าอะไรอยู่ตรงไหน", key:"การ์ดที่ถึงรอบ รอบทวนจาก Planner สอบครั้งถัดไป และกลุ่ม รวมอยู่ที่เดียว", dur:13,
 cap:[[0,"ด่านต่างๆ ส่งงานของวันนี้มารวมที่หน้า <b>วันนี้</b>"],[4,"เห็นว่าต้องทวนการ์ดกี่ใบ เลคเชอร์ไหนถึงรอบ และอีกกี่วันสอบ"],[8,"เปิดหน้านี้ทุกเช้า ทำตามรายการ แค่นั้นพอ"],[10.5,"ด่านไหนยังไม่เข้าใจ กดที่ชื่อด่านด้านบนเพื่อดูซ้ำได้"]],
 note:"หน้า “วันนี้” อ่านข้อมูลจาก Flashcards, Planner และกลุ่มของบัญชีเดียวกัน ส่วนกลุ่มต้องเข้าสู่ระบบก่อน",
 draw(t){ const LV2=LV.map(([n,x,y])=>[n,x*.45+20,y*.6+60]); LV2.forEach(([n,x,y],i)=>{ el("circle",{cx:x,cy:y,r:22,fill:"var(--panel)",stroke:INK,"stroke-width":1.4}); fg.appendChild(lvIcon(i,x,y,.65)); star(x+20,y-20,7,t>9+i*.3); });
   el("rect",{x:560,y:40,width:300,height:420,rx:34,fill:"var(--panel)",stroke:INK,"stroke-width":2}); tx(710,92,"วันนี้ต้องทำอะไร",{"text-anchor":"middle","font-size":18,"font-weight":700});
   const R=[[0,"ทบทวน Flashcards ที่ถึงรอบ",2],[2,"แผนเรียน: รอบทวนจาก Planner",3],[3,"สอบครั้งถัดไป",3],[4,"กลุ่มของคุณ",4]];
   R.forEach(([src,s,lv],i)=>{ const st=1+i*1.4, u=E(t,st,st+1.2); if(u<=0) return; const [,sx,sy]=LV2[src]; const y=124+i*78;
     if(u<1){ const px=lerp(sx,600,u),py=lerp(sy,y+20,u); el("circle",{cx:px,cy:py,r:8,fill:"var(--det)"}); }
     else { el("rect",{x:584,y,width:252,height:62,rx:12,fill:i===0?"var(--detbg)":"var(--soft)",stroke:"none"}); tx(600,y+26,s,{"font-size":13,"font-weight":700});
       const bar=E(t,st+1.2,st+2.4); el("rect",{x:600,y:y+38,width:200,height:8,rx:4,fill:"var(--panel)"}); el("rect",{x:600,y:y+38,width:200*bar*(i===2?1:.3+.15*i),height:8,rx:4,fill:i===2?"var(--ele)":"var(--det)"}); } });
   const ck=E(t,8,9); if(ck>0) tx(710,444,"ทำครบแล้วก็พักได้",{"text-anchor":"middle","font-size":13,fill:GN,"font-weight":700,opacity:ck}); }}
];

/* แนวทางและที่มาของตัวเลข */
(function(){ const rows=[["77 สไลด์","ไฟล์ Lec 2 Brainstem with cranial nerve ที่ใช้ทดสอบ"],["39 หน้า","ส่งออกจริงจาก Cornell Generator แบบ 2 สไลด์ + Cornell"],["14 การ์ด / 152 กล่อง","การ์ดรูปที่ทำจาก Brainstem ในการทดสอบ"],["1, 3, 7, 21 วัน","รอบทวนในหน้า Flashcards และ Planner"],["รหัส 6 ตัว","หน้ากลุ่ม"],["เส้นกราฟความจำ","ภาพประกอบแนวคิด ไม่ใช่ข้อมูลที่วัดจริง"]];
  document.getElementById("reftab").innerHTML="<tr><th>ตัวเลขในวิดีโอ</th><th>มาจาก</th></tr>"+rows.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join(""); })();
