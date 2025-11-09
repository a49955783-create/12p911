/* police_v4.2.1 script */
let leaders = [], officers = [], managers = [], ncos = [], units = [];
let startTime = '', endTime = '';

/* Toast */
function showToast(msg, type='info', duration=2500){
  const wrap = document.getElementById('toastWrap');
  const el = document.createElement('div'); el.className = 'toast ' + type; el.innerText = msg;
  wrap.appendChild(el); requestAnimationFrame(()=> el.classList.add('show'));
  setTimeout(()=> { el.classList.remove('show'); setTimeout(()=> el.remove(), 200); }, duration);
}

/* Init */
document.addEventListener('DOMContentLoaded', ()=>{
  // lists handlers
  document.getElementById('addLeaderBtn').addEventListener('click', ()=>{ const v = document.getElementById('leaderInput').value.trim(); if(!v) return; leaders.push(v); document.getElementById('leaderInput').value=''; renderAll(); showToast('أضيفت قيادة','success'); });
  document.getElementById('addOfficerBtn').addEventListener('click', ()=>{ const v = document.getElementById('officerInput').value.trim(); if(!v) return; officers.push(v); document.getElementById('officerInput').value=''; renderAll(); showToast('أضيف ضابط','success'); });
  document.getElementById('addManagerBtn').addEventListener('click', ()=>{ const name = document.getElementById('managerName').value.trim(); const code = document.getElementById('managerCode').value.trim(); if(!name && !code) return; managers.push({name,code}); document.getElementById('managerName').value=''; document.getElementById('managerCode').value=''; renderAll(); showToast('أضيف مسؤول الفترة','success'); });
  document.getElementById('addNcoBtn').addEventListener('click', ()=>{ const name = document.getElementById('ncoName').value.trim(); const code = document.getElementById('ncoCode').value.trim(); if(!name && !code) return; ncos.push({name,code}); document.getElementById('ncoName').value=''; document.getElementById('ncoCode').value=''; renderAll(); showToast('أضيف ضابط صف','success'); });

  document.getElementById('addUnitRow').addEventListener('click', () => addUnitRow());
  document.getElementById('setStartBtn').addEventListener('click', setStartTime);
  document.getElementById('setEndBtn').addEventListener('click', setEndTime);
  document.getElementById('copyBtn').addEventListener('click', ()=>{ copyResult(); showToast('تم النسخ','success'); });

  // OCR
  document.getElementById('uploadBtn').addEventListener('click', ()=> document.getElementById('fileInput').click());
  document.getElementById('uploadBox').addEventListener('paste', handlePasteInBox);
  document.getElementById('uploadBox').addEventListener('click', ()=> document.getElementById('fileInput').click());
  document.getElementById('fileInput').addEventListener('change', e=> { if(e.target.files && e.target.files[0]) handleFile(e.target.files[0]); e.target.value=''; });

  document.getElementById('pasteToResult').addEventListener('click', ()=> { const t = document.getElementById('extractedText').value.trim(); if(t){ appendToResult(t); showToast('تم النقل','success'); updateResult(); } });
  document.getElementById('clearExtracted').addEventListener('click', ()=> { document.getElementById('extractedText').value=''; });

  document.getElementById('modalCancel').addEventListener('click', closeModal);
  document.getElementById('modalClose').addEventListener('click', closeModal);
  document.getElementById('modalSave').addEventListener('click', saveModal);
  document.getElementById('addModalPartner').addEventListener('click', addModalPartner);

  ['opsName','opsCode','opsDeputy','opsDeputyCode'].forEach(id=> { const el=document.getElementById(id); if(el) el.addEventListener('input', updateResult); });

  addUnitRow(); renderAll();
});

/* render list pills */
function renderPillsCodes(id, arr){
  const wrap = document.getElementById(id); wrap.innerHTML='';
  arr.forEach((v,i)=>{
    const d = document.createElement('div'); d.textContent = typeof v==='string'? v : (v.name? `${v.name} | ${v.code}` : v.code || '');
    const b = document.createElement('button'); b.textContent='حذف'; b.onclick = ()=> { arr.splice(i,1); renderAll(); showToast('تم الحذف','success'); };
    d.appendChild(b); wrap.appendChild(d);
  });
}

/* add functions */
function addUnitRow(u){
  const unit = u || { code:'', status:'في الخدمة', loc:'لا شي', type:'لا شي', partners:[], speedOpt:'' };
  units.push(unit); renderUnits(); updateResult();
}
function renderUnits(){
  const wrap = document.getElementById('unitsList'); wrap.innerHTML='';
  units.forEach((u,i)=>{
    const row = document.createElement('div'); row.className='unit-row'; row.dataset.index = i;
    const ccol = document.createElement('div'); ccol.className='col'; const codeIn = document.createElement('input'); codeIn.value = u.code; codeIn.placeholder='الكود'; codeIn.className='navy'; codeIn.addEventListener('input', (e)=> { units[i].code = e.target.value; updateResult(); }); ccol.appendChild(codeIn);
    const scol = document.createElement('div'); scol.className='col small'; const selS = document.createElement('select'); selS.className='navy'; ['في الخدمة','مشغول','مشغول - اختبار','مشغول - تدريب','مشغول حالة موجه 10'].forEach(opt => { const o=document.createElement('option'); o.value=o.textContent=opt; if(u.status===opt) o.selected=true; selS.appendChild(o); }); selS.addEventListener('change', e=> { units[i].status = e.target.value; updateResult(); }); scol.appendChild(selS);
    const lcol = document.createElement('div'); lcol.className='col small'; const selL = document.createElement('select'); selL.className='navy'; ['لا شي','الشمال','الوسط','الشرق','الجنوب','ساندي','بوليتو'].forEach(opt => { const o=document.createElement('option'); o.value=o.textContent=opt; if(u.loc===opt) o.selected=true; selL.appendChild(o); }); selL.addEventListener('change', e=> { units[i].loc = e.target.value; updateResult(); }); lcol.appendChild(selL);
    const tcol = document.createElement('div'); tcol.className='col small'; const selT = document.createElement('select'); selT.className='navy'; ['لا شي','سبيد يونت','دباب','الهلي'].forEach(opt => { const o=document.createElement('option'); o.value=o.textContent=opt; if(u.type===opt) o.selected=true; selT.appendChild(o); }); selT.addEventListener('change', e=> { units[i].type = e.target.value; updateResult(); renderUnits(); }); tcol.appendChild(selT);

    const pcol = document.createElement('div'); pcol.className='col'; pcol.innerHTML = u.partners && u.partners.length ? u.partners.join(' + ') : '-';
    const act = document.createElement('div'); act.className='actions';
    const editBtn = document.createElement('button'); editBtn.className='muted'; editBtn.textContent='تعديل'; editBtn.addEventListener('click', ()=> openModal(i));
    const addP = document.createElement('button'); addP.className='primary'; addP.textContent='أضف شريك'; addP.addEventListener('click', ()=> { const p = prompt('أدخل كود الشريك'); if(p){ units[i].partners.push(p); renderUnits(); updateResult(); showToast('أضيف شريك','success'); } });
    const delBtn = document.createElement('button'); delBtn.className='muted'; delBtn.textContent='حذف'; delBtn.addEventListener('click', ()=> { if(confirm('هل تريد حذف هذه الوحدة؟')){ units.splice(i,1); renderUnits(); updateResult(); showToast('تم الحذف','success'); } });
    act.appendChild(editBtn); act.appendChild(addP); act.appendChild(delBtn);

    row.appendChild(ccol); row.appendChild(scol); row.appendChild(lcol); row.appendChild(tcol); row.appendChild(pcol); row.appendChild(act);
    wrap.appendChild(row);
  });
}

/* modal */
let modalIndex = null;
defn_error = True
