/* Learning Paths: course guide -> per-lecture path, linked to Planner reviews (S.lec) */
(function(){
const $=id=>document.getElementById(id);
const STEPS=['pre','cls','sum','rec'];
let cur=null, openId=null;
const P=()=>(S.paths=S.paths||[]);
const lecOf=x=>x.lid?S.lec.find(l=>l.id===x.lid):null;
const okDate=s=>/^\d{4}-\d{2}-\d{2}$/.test(s||'')&&!isNaN(pd(s));
const arr=v=>Array.isArray(v)?v.map(x=>String(x).trim()).filter(Boolean):(v?String(v).split(/\n|;|,/).map(x=>x.trim()).filter(Boolean):[]);

/* ---------- prompts ---------- */
const GUIDE_PROMPT=`ฉันจะแนบตารางเรียนหรือคู่มือบทเรียนของวิชาหนึ่ง ช่วยแปลงเป็น JSON ตามรูปแบบนี้ ตอบเป็น code block JSON อันเดียว ไม่ต้องอธิบาย

{
  "course": "ชื่อวิชาหรือ block",
  "lectures": [
    {
      "date": "YYYY-MM-DD",
      "time": "09:00-10:00",
      "type": "lecture | lab | exam | other",
      "title": "ชื่อหัวข้อ",
      "teacher": "ชื่ออาจารย์",
      "objectives": ["วัตถุประสงค์การเรียนรู้ข้อ 1", "ข้อ 2"],
      "keywords": ["คำสำคัญ 1", "คำสำคัญ 2"],
      "detail": "รายละเอียดสั้น 1-2 บรรทัด",
      "priority": "high | normal"
    }
  ]
}

กฎ
- ใช้เฉพาะข้อมูลที่อยู่ในเอกสาร ห้ามแต่งชื่ออาจารย์ วัตถุประสงค์ หรือวันที่ ถ้าเอกสารไม่มีให้ใส่ "" หรือ []
- วันที่ใช้ ค.ศ. รูปแบบ YYYY-MM-DD ถ้าเอกสารเป็น พ.ศ. ให้ลบ 543
- 1 คาบ = 1 รายการ เรียงตามวันและเวลา ถ้าคาบเดียวกันสอนต่อหลายชั่วโมงให้รวมเป็นรายการเดียว
- การสอบ quiz หรือ formative ให้ type เป็น "exam"
- keywords ดึงคำจากเอกสาร ไม่เกิน 8 คำต่อคาบ ศัพท์แพทย์คงเป็นภาษาอังกฤษ
- detail เขียนภาษาไทยสั้นๆ จากเนื้อหาในเอกสาร
- priority เป็น "high" เฉพาะเมื่อเอกสารบอกว่าสำคัญ ออกสอบเยอะ หรือมีน้ำหนักคะแนนสูง นอกนั้น "normal"
- ห้ามใช้เครื่องหมาย "·"`;

function ctx(x){
  const o=[`Lecture: ${x.title}`];
  if(x.obj.length)o.push('Learning objectives:\n'+x.obj.map(s=>'- '+s).join('\n'));
  if(x.kw.length)o.push('Keywords: '+x.kw.join(', '));
  o.push('Focus the notes on these objectives. If an objective is not covered by the slides, say so in one line at the end instead of making content up.');
  return o.join('\n');
}
const STYLE=`WRITING STYLE (it must read like a classmate's own notes, not like an AI)
- Thai, natural casual student phrasing; English medical terms stay English. Short lines, one idea per line.
- Sequences and mechanisms: a vertical flow, one step per line. Never chain arrows or join items with "·" on one line.
- Other facts: "short label + explanation" lines (labels like จำ / ทำไม / สังเกต).
- Only 1–3 key words highlighted per slide; numbers to memorise marked.
- Use only what is in the attached slides. Anything you add from general knowledge (case answers, calculated numbers, drug names) starts with "†".`;
const PROMPTS={
 cornell:{name:'Cornell ลายมือ (วางกลับในเว็บ)',hint:'ได้ JSON ไปวางที่หน้า "จัดหน้าสรุป" แล้วเว็บจัดหน้าลายมือ 2 สไลด์ต่อหน้าให้',
  make:x=>`Make Cornell study notes for the attached lecture slides and return ONLY one JSON code block, no other text.

${ctx(x)}

Format:
{"lecture":{"title":${JSON.stringify(x.title)},"objectives":${JSON.stringify(x.obj.join('\n'))},"keywords":${JSON.stringify(x.kw.join(', '))}},
 "slides":[{"n": page number of the slide in the PDF file (count the title page as 1),
   "title":"short slide title",
   "sub":"one line: what this slide is about",
   "flow":[["small arrow label or empty","step"], ...],   // [] if the slide has no sequence
   "notes":[["short label","explanation"], ...],           // 2–5 items
   "cues":["short recall question", ...],                  // 2–5, answered by the notes
   "summ":"one-line summary"}]}

Rules
- One object per content slide. Skip the title slide, objectives-only, references, thank-you and blank slides.
- Wrap numbers/formulas to memorise in <n></n> and 1–2 key words per slide in <hl></hl>. <sub></sub> and <sup></sup> are allowed. No other HTML.
- Keep every field short so it fits half an A4 page next to the slide.

${STYLE}`},
 full:{name:'สรุปเต็มเป็นไฟล์ PDF',hint:'ให้ AI ทำไฟล์เอง (ใช้กับ Claude ที่สร้างไฟล์ได้)',
  make:x=>`Please make a summary sheet of the attached lecture slides as an A4 landscape PDF.

${ctx(x)}

Part 1, two slides per page in slide order: left = the original slide image, whole, with an "S#" badge; right = Cornell notes for that slide (3–5 short questions in a narrow left column, notes on the right, one "สรุป …" line at the bottom). Skip title, objectives-only, reference and blank slides.
Part 2, 1–3 overview pages: things that are easily confused, numbers to remember, one vertical flow of the whole topic, then 4–6 case-style questions with answers in grey underneath.
Look: handwriting font Mali on plain off-white paper (#fffdf6), dark-blue ink, pink labels, yellow highlighter on 1–3 words per slide, red numbers. No boxes or framed tables.

${STYLE}

Before sending: check every page for overflowing text and missing slides, then tell me in one line how many pages you made.`},
 quick:{name:'สรุปเร็วในแชท',hint:'อ่านในแชทได้เลย ไม่ต้องเป็นไฟล์',
  make:x=>`Summarise the attached slides as study notes.

${ctx(x)}

${STYLE}
After each topic, give 3 short questions for active recall.`},
 recall:{name:'คำถาม active recall',hint:'ใช้ในรอบทบทวน D1 D3 D7 D21',
  make:x=>`From the attached slides or notes, write 15 short active-recall questions in Thai (English medical terms stay English), ordered from basic to applied, with the answer on the next line in one short sentence. Mark the 5 most important with ★.

${ctx(x)}
Cover every learning objective at least once. Anything not in the attached material starts with "†".`}
};

async function copy(text,btn){
  let ok=false;
  try{await navigator.clipboard.writeText(text);ok=true}catch(e){
    const t=document.createElement('textarea');t.value=text;t.setAttribute('readonly','');t.style.position='fixed';t.style.opacity='0';document.body.appendChild(t);t.select();
    try{ok=document.execCommand('copy')}catch(_){}t.remove()}
  if(btn){const o=btn.dataset.lbl||btn.textContent;btn.dataset.lbl=o;btn.textContent=ok?'ก๊อปแล้ว ✓':'ก๊อปไม่ได้';setTimeout(()=>btn.textContent=o,1600)}
}

/* ---------- import ---------- */
function parseGuide(txt){
  let s=String(txt||'').trim().replace(/^```[a-z]*\s*/i,'').replace(/```\s*$/,'');
  const a=s.indexOf('{'),b=s.lastIndexOf('}');
  const aa=s.indexOf('['),bb=s.lastIndexOf(']');
  let o;
  try{o=JSON.parse(a>=0&&(aa<0||a<aa)?s.slice(a,b+1):s.slice(aa,bb+1))}catch(e){throw new Error('อ่าน JSON ไม่ได้ ตรวจว่าก๊อปมาครบตั้งแต่ { จนถึง } ตัวสุดท้าย')}
  if(Array.isArray(o))o={course:'',lectures:o};
  if(!o||!Array.isArray(o.lectures)||!o.lectures.length)throw new Error('ไม่เจอรายการ "lectures"');
  const bad=[];
  const lec=o.lectures.map((x,i)=>{
    const title=String(x.title||'').trim();if(!title){bad.push(i+1);return null}
    const date=okDate(x.date)?x.date:'';
    const type=['lecture','lab','exam','other'].includes(x.type)?x.type:'lecture';
    return{title,date,time:String(x.time||''),type,by:String(x.teacher||''),obj:arr(x.objectives),kw:arr(x.keywords).slice(0,10),detail:String(x.detail||''),hi:x.priority==='high'};
  }).filter(Boolean);
  if(!lec.length)throw new Error('ทุกรายการไม่มี title');
  return{name:String(o.course||'').trim()||'วิชาใหม่',lec,bad};
}
function doImport(){
  const m=$('pimsg');
  let g;try{g=parseGuide($('pin').value)}catch(e){m.className='err';m.textContent=e.message;return}
  if(S.demo){S={lec:[],exam:[],paths:[]}}
  P();
  let c=S.paths.find(p=>p.name===g.name);
  if(!c){c={id:Date.now(),name:g.name,lec:[]};S.paths.push(c)}
  let added=0,upd=0,ex=0,n=Date.now();
  g.lec.forEach(x=>{
    if(x.type==='exam'){
      if(x.date&&!S.exam.some(e=>e.n===x.title&&e.d===x.date)){S.exam.push({id:++n,n:x.title,d:x.date});ex++}
      return}
    const k=x.title+'|'+x.date;
    let y=c.lec.find(z=>z.title+'|'+z.date===k)||c.lec.find(z=>z.title===x.title&&(!z.date||!x.date));
    if(y){Object.assign(y,x,{st:y.st,wk:y.wk,lid:y.lid,date:x.date||y.date});upd++}
    else{y=Object.assign({id:++n,st:{},wk:''},x);c.lec.push(y);added++}
    link(c,y);
  });
  c.lec.sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999')||a.time.localeCompare(b.time));
  cur=c.id;save();render();
  $('pin').value='';$('pimp').hidden=true;
  m.className='sub';m.textContent='';
  const nd=c.lec.filter(x=>!x.date).length;
  flash(`นำเข้า "${c.name}" แล้ว: เพิ่ม ${added} คาบ${upd?` อัปเดต ${upd}`:''}${ex?` วันสอบ ${ex}`:''}${g.bad.length?` ข้ามรายการที่ไม่มีชื่อ ${g.bad.length}`:''}${nd?` (${nd} คาบไม่มีวันที่ ใส่วันเองได้ในการ์ด)`:''}`);
}
function link(c,y){
  if(y.type==='other')return;
  let l=lecOf(y);
  if(!y.date){return}
  if(l){l.t=y.title;l.s=c.name;l.d=y.date;return}
  l={id:Date.now()+Math.floor(Math.random()*1e6),s:c.name,t:y.title,d:y.date,done:{}};S.lec.push(l);y.lid=l.id;
}
function flash(t){const f=$('pflash');f.textContent=t;f.hidden=false;clearTimeout(flash.t);flash.t=setTimeout(()=>f.hidden=true,7000)}

/* ---------- render ---------- */
function prog(x){const l=lecOf(x);let d=STEPS.filter(s=>(x.st||{})[s]).length,t=STEPS.length;
  if(l){t+=GAP.length;d+=GAP.filter(g=>(l.done||{})[g]).length}else if(x.type!=='other')t+=GAP.length;return[d,t]}
function nextStep(x){const st=x.st||{},l=lecOf(x),T=today();
  if(x.date&&pd(x.date)>T&&!st.pre)return'ถัดไป: อ่านวัตถุประสงค์ก่อนเรียน';
  if(!st.pre)return'ถัดไป: อ่านวัตถุประสงค์';
  if(!st.cls)return'ถัดไป: เรียนและจดโน้ต';
  if(!st.sum)return'ถัดไป: ทำสรุป';
  if(l){const g=GAP.find(g=>!(l.done||{})[g]);if(g)return`ถัดไป: ทบทวน D${g} (${fmt(add(l.d,g))})`}
  if(!st.rec)return'ถัดไป: ทำ recall';
  return'ครบเส้นทางแล้ว';}
function card(c,x){
  const [d,t]=prog(x),st=x.st||{},l=lecOf(x),pc=Math.round(d/t*100);
  const dl=x.date?fmt(pd(x.date)):'ยังไม่มีวันที่';
  const chk=(k,lab)=>`<label class="pstep-c"><input type="checkbox" data-ps="${x.id}" data-k="${k}" ${st[k]?'checked':''}> ${lab}</label>`;
  const rev=l?`<div class="prev">${GAP.map(g=>{const dt=add(l.d,g),due=!(l.done||{})[g]&&dt<=today();return`<label class="tag d${g} pchip${(l.done||{})[g]?' on':''}${due?' due':''}"><input type="checkbox" data-l="${l.id}" data-g="${g}" ${(l.done||{})[g]?'checked':''}> D${g} ${fmt(dt)}</label>`}).join('')}</div>`
    :(x.type==='other'?'<div class="sub">คาบนี้ไม่จัดรอบทบทวน</div>':`<div class="row2" style="align-items:end"><div><label for="pd${x.id}">ใส่วันที่เรียนเพื่อจัดรอบทบทวน</label><input type="date" id="pd${x.id}" data-pdate="${x.id}"></div></div>`);
  const pbtn=k=>`<button type="button" class="pbtn" data-pp="${k}" data-pid="${x.id}" title="${esc(PROMPTS[k].hint)}">${esc(PROMPTS[k].name)}</button>`;
  return `<details class="pl${x.hi?' hi':''}" data-id="${x.id}" ${openId===x.id?'open':''}><summary>
   <span class="pdate"><b>${dl}</b>${x.time?`<br>${esc(x.time)}`:''}</span>
   <span class="t"><b>${esc(x.title)}</b>${x.hi?' <span class="tag d21">สำคัญ</span>':''}${x.type==='lab'?' <span class="tag d7">lab</span>':''}<br><span class="sub">${x.by?esc(x.by)+' &nbsp; ':''}${esc(nextStep(x))}</span></span>
   <span class="pring" style="--p:${pc}" aria-label="ทำแล้ว ${d} จาก ${t}">${d}/${t}</span></summary>
   <div class="pbody">
    ${x.detail?`<p class="pdet">${esc(x.detail)}</p>`:''}
    <ol class="ppath">
     <li class="${st.pre?'ok':''}"><div class="ph">ก่อนเรียน</div>
      ${x.obj.length?`<div class="sub">วัตถุประสงค์</div><ul class="pobj">${x.obj.map(o=>`<li>${esc(o)}</li>`).join('')}</ul>`:'<div class="sub">คู่มือไม่ได้ระบุวัตถุประสงค์</div>'}
      ${x.kw.length?`<div class="sub">คำสำคัญ ลองอธิบายแต่ละคำก่อนเข้าเรียน</div><div class="pkw">${x.kw.map(k=>`<span>${esc(k)}</span>`).join('')}</div>`:''}
      ${chk('pre','อ่านแล้ว')}</li>
     <li class="${st.cls?'ok':''}"><div class="ph">เรียน</div><div class="sub">เตรียมหน้าจดแบบ Cornell จากสไลด์ <a href="/generator">เปิด Cornell Generator</a></div>${chk('cls','เรียนและจดแล้ว')}</li>
     <li class="${st.sum?'ok':''}"><div class="ph">ทำสรุป</div><div class="sub">กดก๊อป prompt (ใส่ชื่อเรื่อง วัตถุประสงค์ คำสำคัญให้แล้ว) ไปวางใน Claude หรือ ChatGPT พร้อมแนบสไลด์</div>
      <div class="pbtns">${pbtn('cornell')}${pbtn('full')}${pbtn('quick')}</div>
      <div class="sub">ถ้าใช้แบบ Cornell ลายมือ: เอา JSON ที่ได้ไปวางใน <a href="/summary">หน้าจัดหน้าสรุป</a> พร้อม PDF สไลด์</div>${chk('sum','สรุปแล้ว')}</li>
     <li class="${l&&GAP.every(g=>(l.done||{})[g])?'ok':''}"><div class="ph">ทบทวนตามรอบ</div><div class="sub">ติ๊กตรงนี้ หรือในแท็บวันนี้ก็ได้ ข้อมูลเดียวกัน</div>${rev}</li>
     <li class="${st.rec?'ok':''}"><div class="ph">Recall และจุดอ่อน</div><div class="pbtns">${pbtn('recall')}</div>
      <label for="pw${x.id}">จุดที่ยังไม่แม่น</label><textarea id="pw${x.id}" data-pw="${x.id}" rows="2" placeholder="เช่น สับสน NKCC2 กับ NCC">${esc(x.wk||'')}</textarea>${chk('rec','ทำ recall แล้ว')}</li>
    </ol>
    <div style="text-align:right"><button type="button" class="del" style="font-size:13px" data-pdel="${x.id}">ลบคาบนี้</button></div>
   </div></details>`;
}
window.renderPaths=function(){
  const box=$('pview');if(!box)return;P();
  if(!S.paths.some(p=>p.id===cur))cur=S.paths[0]?S.paths[0].id:null;
  $('pchips').innerHTML=S.paths.map(p=>`<button type="button" class="pcchip" aria-pressed="${p.id===cur}" data-pc="${p.id}">${esc(p.name)}</button>`).join('');
  const c=S.paths.find(p=>p.id===cur);
  if(!c){box.innerHTML=`<div class="card"><h2>ยังไม่มีวิชา</h2><div class="sub">กด "นำเข้าวิชา" แล้วทำตาม 2 ขั้น: ก๊อป prompt ไปใช้กับตารางเรียนหรือคู่มือบทเรียน แล้ววางผลกลับมาที่นี่</div></div>`;return}
  let D=0,T=0;c.lec.forEach(x=>{const[a,b]=prog(x);D+=a;T+=b});const pc=T?Math.round(D/T*100):0;
  const T0=today();const up=c.lec.filter(x=>x.date&&pd(x.date)>=T0);
  box.innerHTML=`<div class="card"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:baseline"><h2><span class="mk">${esc(c.name)}</span></h2><span class="sub">${c.lec.length} คาบ ${up.length?`คาบถัดไป ${fmt(pd(up[0].date))}`:''}</span></div>
   <div class="bar" role="progressbar" aria-valuenow="${pc}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pc}%"></i></div><div class="sub" style="margin:6px 0 10px">เดินเส้นทางแล้ว ${pc}% (${D}/${T} ขั้น)</div>
   ${c.lec.map(x=>card(c,x)).join('')}
   <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button type="button" class="btn alt" data-pexp="${c.id}">โหลดวิชานี้เป็น JSON</button><button type="button" class="btn alt" data-pcdel="${c.id}">ลบวิชานี้</button></div></div>`;
};

/* ---------- events ---------- */
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='popen'){const p=$('pimp');p.hidden=!p.hidden;if(!p.hidden)$('pin').focus()}
  if(b.id==='pcopyg')copy(GUIDE_PROMPT,b);
  if(b.id==='pgo')doImport();
  if(b.dataset.pc){cur=+b.dataset.pc;openId=null;renderPaths()}
  if(b.dataset.pp){const c=S.paths.find(p=>p.id===cur),x=c&&c.lec.find(z=>z.id==b.dataset.pid);if(x)copy(PROMPTS[b.dataset.pp].make(x),b)}
  if(b.dataset.pdel){const c=S.paths.find(p=>p.id===cur),x=c.lec.find(z=>z.id==b.dataset.pdel);
    if(x&&confirmDel(b,'ลบคาบนี้และรอบทบทวน?')){if(x.lid)S.lec=S.lec.filter(l=>l.id!==x.lid);c.lec=c.lec.filter(z=>z!==x);save();render()}}
  if(b.dataset.pcdel){const c=S.paths.find(p=>p.id==b.dataset.pcdel);
    if(c&&confirmDel(b,'กดอีกครั้งเพื่อลบทั้งวิชา')){const ids=c.lec.map(x=>x.lid).filter(Boolean);S.lec=S.lec.filter(l=>!ids.includes(l.id));S.paths=S.paths.filter(p=>p!==c);cur=null;save();render()}}
  if(b.dataset.pexp){const c=S.paths.find(p=>p.id==b.dataset.pexp);if(c){
    const o={course:c.name,lectures:c.lec.map(x=>({date:x.date,time:x.time,type:x.type,title:x.title,teacher:x.by,objectives:x.obj,keywords:x.kw,detail:x.detail,priority:x.hi?'high':'normal'}))};
    saveFile((c.name.replace(/[^\p{L}\p{N} ._-]/gu,'')||'course')+'.json',JSON.stringify(o,null,1),'application/json')}}
});
function confirmDel(b,t){if(b.dataset.arm)return true;b.dataset.arm=1;const o=b.textContent;b.textContent=t;setTimeout(()=>{delete b.dataset.arm;b.textContent=o},3000);return false}
document.addEventListener('toggle',e=>{const d=e.target;if(d.classList&&d.classList.contains('pl')){if(d.open)openId=+d.dataset.id;else if(openId===+d.dataset.id)openId=null}},true);
document.addEventListener('change',e=>{const t=e.target;const c=S.paths&&S.paths.find(p=>p.id===cur);if(!c)return;
  if(t.dataset.ps){const x=c.lec.find(z=>z.id==t.dataset.ps);x.st=x.st||{};x.st[t.dataset.k]=t.checked;save();render()}
  if(t.dataset.pdate&&okDate(t.value)){const x=c.lec.find(z=>z.id==t.dataset.pdate);x.date=t.value;link(c,x);save();render()}
  if(t.dataset.pw){const x=c.lec.find(z=>z.id==t.dataset.pw);x.wk=t.value;save()}
});
})();
renderPaths();
