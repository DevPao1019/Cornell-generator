/* แถบด่าน: แถวบนเป็นด่าน (ปุ่มกลม มีแถบความคืบหน้า) แถวล่างเป็นขั้นย่อยของด่านที่เปิดอยู่ ไม่ต้องเลื่อนซ้ายขวา */
function buildStepper(){ flow.innerHTML=""; btns.length=0; flow.className="lvnav";
  const groups=[]; STEPS.forEach((s,i)=>{ let g=groups.find(x=>x.n===s.g); if(!g){ g={n:s.g,items:[]}; groups.push(g);} g.items.push(i); });
  const top=document.createElement("div"); top.className="lvs"; const sub=document.createElement("div"); sub.className="subs";
  groups.forEach((g,gi)=>{ const b=document.createElement("button"); b.type="button"; b.className="lvb"; b.dataset.g=g.n;
    const badge=gi===0&&groups.length>2?"★":gi===groups.length-1&&groups.length>2?"☀":String(gi);
    b.innerHTML=`<span class="lvn">${groups.length>2?badge:gi+1}</span><span class="lvt">${g.n.replace(/^(ด่าน\s*)?\d+\s+/,"")}</span><span class="lvp"><i></i></span>`;
    b.onclick=()=>go(g.items[0]); top.appendChild(b); });
  STEPS.forEach((s,i)=>{ const b=document.createElement("button"); b.type="button"; b.className="st"+(s.hidden?" hid":""); b.dataset.g=s.g;
    b.innerHTML=`<span class="bar"><i></i></span><span class="nm">${s.nm}</span>`; b.onclick=()=>go(i); sub.appendChild(b); btns[i]=b; });
  flow.appendChild(top); flow.appendChild(sub); }
function paintLevels(){ const g=STEPS[cur]&&STEPS[cur].g; if(!g) return;
  btns.forEach(b=>b.classList.toggle("off",b.dataset.g!==g));
  const order=[...new Set(STEPS.map(s=>s.g))], gi=order.indexOf(g);
  flow.querySelectorAll(".lvb").forEach(b=>{ const k=order.indexOf(b.dataset.g), idx=STEPS.map((s,i)=>s.g===b.dataset.g?i:-1).filter(i=>i>=0);
    let p=0; idx.forEach(i=>{ p+= i<cur?1 : i===cur?Math.min(1,t/STEPS[cur].dur):0; }); p/=idx.length;
    b.classList.toggle("on",k===gi); b.classList.toggle("done",k<gi); b.querySelector(".lvp i").style.width=(100*p)+"%"; b.setAttribute("aria-current",k===gi?"step":"false"); }); }
