const $ = (s, r=document)=>r.querySelector(s);
const $$ = (s, r=document)=>Array.from(r.querySelectorAll(s));
let token = localStorage.getItem('token');

// nav
$$('.sidebar nav a').forEach(a=>a.addEventListener('click',()=>{
  $$('.sidebar nav a').forEach(x=>x.classList.remove('active')); a.classList.add('active');
  $$('.page').forEach(p=>p.classList.remove('show')); $('#'+a.dataset.page).classList.add('show');
}));

$('#logout').onclick = async () => {
  await fetch('/api/auth/logout', {method:'POST', headers:authHeaders()});
  localStorage.removeItem('token'); location.href = '/login.html';
};

function authHeaders(extra={}) {
  return { 'Authorization': 'Bearer '+(token||''), ...extra };
}

async function fetchJSON(url, opts={}){
  const r = await fetch(url, { ...opts, headers: { ...(opts.headers||{}), ...authHeaders({'Content-Type':'application/json'}) } });
  if (!r.ok) { const j = await r.json().catch(()=>({})); alert(j.error||'حدث خطأ'); throw new Error('HTTP '+r.status); }
  return r.json();
}
async function fetchForm(url, form){
  const r = await fetch(url, { method:'POST', headers:authHeaders(), body:form });
  if (!r.ok) { const j = await r.json().catch(()=>({})); alert(j.error||'حدث خطأ'); throw new Error('HTTP '+r.status); }
  return r.json();
}

// welcome
(async()=>{
  try {
    const s = await fetchJSON('/api/settings');
    $('#vatPercent').value = s.vat_percent;
    const hour = new Date().getHours();
    const greet = hour<12?'صباح الخير':'مرحباً';
    $('#welcomeText').textContent = greet + ' بك في لوحة سونا للتوظيف';
  } catch(e){ location.href='/login.html'; }
})();

// Dashboard KPIs
async function loadKPIs(){
  const j = await fetchJSON('/api/reports/sales');
  $('#kpi-count').textContent = j.summary.count_contracts;
  $('#kpi-subtotal').textContent = Number(j.summary.subtotal).toFixed(2)+' ر.س';
  $('#kpi-total').textContent = Number(j.summary.total_with_vat).toFixed(2)+' ر.س';
}
loadKPIs();

// Services
async function loadServices(){
  const data = await fetchJSON('/api/services');
  const hdr = `<tr><th>#</th><th>الخدمة</th><th>السعر</th><th>مفعلة</th><th></th></tr>`;
  const rows = data.map(s=>`<tr>
    <td>${s.id}</td><td>${s.name}</td><td>${s.price}</td><td>${s.active? 'نعم':'لا'}</td>
    <td><button data-edit="${s.id}">تعديل</button> <button data-del="${s.id}">حذف</button></td>
  </tr>`).join('');
  $('#servicesTable').innerHTML = `<thead>${hdr}</thead><tbody>${rows}</tbody>`;
  $$('#servicesTable [data-edit]').forEach(b=>b.onclick = ()=>editService(b.dataset.edit));
  $$('#servicesTable [data-del]').forEach(b=>b.onclick = ()=>delService(b.dataset.del));
}
loadServices();

$('#addServiceBtn').onclick = ()=>editService();
async function editService(id){
  const s = id? (await fetchJSON('/api/services')).find(x=>x.id==id) : { name:'', price:0, active:1 };
  const form = $('#modalForm');
  form.innerHTML = `
    <h3>${id? 'تعديل خدمة':'إضافة خدمة'}</h3>
    <label>اسم الخدمة</label><input name="name" value="${s.name||''}" required>
    <label>السعر</label><input name="price" type="number" step="0.01" value="${s.price||0}" required>
    <label><input type="checkbox" name="active" ${s.active? 'checked':''}> مفعلة</label>
    <menu><button value="cancel">إلغاء</button><button id="saveBtn">حفظ</button></menu>`;
  $('#modal').showModal();
  $('#saveBtn').onclick = async () => {
    const body = {
      name: form.querySelector('[name=name]').value,
      price: parseFloat(form.querySelector('[name=price]').value||0),
      active: form.querySelector('[name=active]').checked
    };
    if (id) await fetchJSON('/api/services/'+id, {method:'PUT', body:JSON.stringify(body)});
    else await fetchJSON('/api/services', {method:'POST', body:JSON.stringify(body)});
    $('#modal').close(); loadServices();
  };
}
async function delService(id){
  if (!confirm('حذف الخدمة؟')) return;
  await fetchJSON('/api/services/'+id, {method:'DELETE'});
  loadServices();
}

// Employees
async function loadEmployees(){
  const data = await fetchJSON('/api/employees');
  const hdr = `<tr><th>#</th><th>الاسم</th><th>الهاتف</th><th>المستخدم</th><th>الدور</th><th>مفعل</th><th></th></tr>`;
  const rows = data.map(s=>`<tr>
    <td>${s.id}</td><td>${s.name}</td><td>${s.phone||''}</td><td>${s.username}</td><td>${s.role}</td><td>${s.active? 'نعم':'لا'}</td>
    <td><button data-edit="${s.id}">تعديل</button> <button data-del="${s.id}">حذف</button></td>
  </tr>`).join('');
  $('#employeesTable').innerHTML = `<thead>${hdr}</thead><tbody>${rows}</tbody>`;
  const opts = data.map(e=>`<option value="${e.id}">${e.name}</option>`).join('');
  $('#fEmployee').innerHTML = `<option value="">الكل</option>`+opts;
  $$('#employeesTable [data-edit]').forEach(b=>b.onclick = ()=>editEmployee(b.dataset.edit));
  $$('#employeesTable [data-del]').forEach(b=>b.onclick = ()=>delEmployee(b.dataset.del));
}
loadEmployees();

$('#addEmployeeBtn').onclick = ()=>editEmployee();
async function editEmployee(id){
  const data = await fetchJSON('/api/employees');
  const e = id? data.find(x=>x.id==id) : {name:'', phone:'', username:'', role:'staff', active:1};
  const form = $('#modalForm');
  form.innerHTML = `
    <h3>${id? 'تعديل موظف':'إضافة موظف'}</h3>
    <label>الاسم</label><input name="name" value="${e.name||''}" required>
    <label>الهاتف</label><input name="phone" value="${e.phone||''}">
    <label>اسم المستخدم</label><input name="username" value="${e.username||''}" required>
    <label>كلمة المرور ${id? '(اتركها فارغة بدون تغيير)':''}</label><input name="password" type="password">
    <label>الدور</label><select name="role"><option value="staff" ${e.role==='staff'?'selected':''}>موظف</option><option value="admin" ${e.role==='admin'?'selected':''}>مسؤول</option></select>
    <label><input type="checkbox" name="active" ${e.active? 'checked':''}> مفعل</label>
    <menu><button value="cancel">إلغاء</button><button id="saveBtn">حفظ</button></menu>`;
  $('#modal').showModal();
  $('#saveBtn').onclick = async ()=>{
    const body = {
      name: form.querySelector('[name=name]').value,
      phone: form.querySelector('[name=phone]').value,
      username: form.querySelector('[name=username]').value,
      role: form.querySelector('[name=role]').value,
      active: form.querySelector('[name=active]').checked
    };
    const password = form.querySelector('[name=password]').value;
    if (password) body.password = password;
    if (id) await fetchJSON('/api/employees/'+id, {method:'PUT', body:JSON.stringify(body)});
    else await fetchJSON('/api/employees', {method:'POST', body:JSON.stringify(body)});
    $('#modal').close(); loadEmployees();
  };
}
async function delEmployee(id){
  if (!confirm('حذف الموظف؟')) return;
  await fetchJSON('/api/employees/'+id, {method:'DELETE'});
  loadEmployees();
}

// Contracts
async function loadContracts(){
  const qs = new URLSearchParams();
  if ($('#fFrom').value) qs.set('from', $('#fFrom').value);
  if ($('#fTo').value) qs.set('to', $('#fTo').value);
  if ($('#fEmployee').value) qs.set('employee_id', $('#fEmployee').value);
  const data = await fetchJSON('/api/contracts?'+qs.toString());
  const hdr = `<tr><th>#</th><th>الخدمة</th><th>الموظف</th><th>الكفيل</th><th>الهاتف</th><th>من → إلى</th><th>الدفع</th><th>السعر+VAT</th><th></th></tr>`;
  const rows = data.map(c=>{
    const total = Number(c.price_before_vat*(1+c.vat_percent/100)).toFixed(2);
    return `<tr>
      <td>${c.id}</td>
      <td>${c.service_name||''}</td>
      <td>${c.employee_name||''}</td>
      <td>${c.sponsor_name||''}</td>
      <td>${c.sponsor_phone||''}</td>
      <td>${(c.contract_start||'')+' → '+(c.contract_end||'')}</td>
      <td>${c.payment_method||''}</td>
      <td>${total}</td>
      <td><button data-view="${c.id}">استعراض</button> <a class="btn" href="/api/contracts/${c.id}/invoice.pdf${ $('#hideTaxNumber').checked ? '?hideTaxNumber=1':'' }" target="_blank">فاتورة PDF</a></td>
    </tr>`;
  }).join('');
  $('#contractsTable').innerHTML = `<thead>${hdr}</thead><tbody>${rows}</tbody>`;
  $$('#contractsTable [data-view]').forEach(b=>b.onclick = ()=>viewContract(b.dataset.view));
}
$('#refreshContracts').onclick = loadContracts;
loadContracts();

$('#addContractBtn').onclick = ()=>editContract();
function makeSignaturePad(label, name){
  return `<div style="flex:1">
    <label>${label}</label>
    <canvas class="signature-pad" data-name="${name}" width="400" height="100"></canvas>
    <div class="row">
      <button type="button" class="clear-sign" data-name="${name}">مسح التوقيع</button>
    </div>
  </div>`;
}
async function editContract(){
  const services = await fetchJSON('/api/services');
  const employees = await fetchJSON('/api/employees');

  const form = $('#modalForm');
  form.innerHTML = `
    <h3>عقد جديد</h3>
    <div class="row">
      <div style="flex:1">
        <label>الخدمة</label>
        <select name="service_id">${services.map(s=>`<option value="${s.id}">${s.name} - ${s.price}</option>`).join('')}</select>
      </div>
      <div style="flex:1">
        <label>الموظف المسؤول</label>
        <select name="employee_id">${employees.map(e=>`<option value="${e.id}">${e.name}</option>`).join('')}</select>
      </div>
    </div>
    <div class="row">
      <div style="flex:1">
        <label>اسم الكفيل</label><input name="sponsor_name">
      </div>
      <div style="flex:1">
        <label>رقم هاتف الكفيل</label><input name="sponsor_phone">
      </div>
      <div style="flex:1">
        <label>الجنسية</label><input name="sponsor_nationality">
      </div>
    </div>
    <label>عنوان سكن الكفيل</label><input name="sponsor_address">
    <div class="row">
      <div><label>هوية الكفيل</label><input name="sponsor_id" type="file" accept="image/*,application/pdf"></div>
      <div><label>جواز الكفيل</label><input name="sponsor_passport" type="file" accept="image/*,application/pdf"></div>
      <div><label>جواز الموظف</label><input name="worker_passport" type="file" accept="image/*,application/pdf"></div>
      <div><label>إقامة/هوية الموظف</label><input name="worker_residency" type="file" accept="image/*,application/pdf"></div>
    </div>
    <div class="row">
      <div><label>هاتف الموظف (اختياري)</label><input name="worker_phone"></div>
      <div><label>من تاريخ</label><input name="contract_start" type="date"></div>
      <div><label>إلى تاريخ</label><input name="contract_end" type="date"></div>
    </div>
    <label>شروط المكتب مع الكفيل</label><textarea name="terms_text" rows="3" placeholder="اكتب الشروط هنا..."></textarea>
    <div class="row">
      <div><label>طريقة الدفع</label>
        <select name="payment_method"><option>نقدي</option><option>بطاقة</option><option>تحويل</option></select>
      </div>
      <div><label>السعر قبل الضريبة</label><input name="price_before_vat" type="number" step="0.01"></div>
      <div><label>نسبة الضريبة</label><input name="vat_percent" type="number" step="0.1" value="5"></div>
    </div>
    <div class="row">
      <div style="flex:1"><label>الرقم الضريبي (اختياري)</label><input name="tax_number" id="setTaxNumber" placeholder="مثال: 123456789"></div>
      <label><input id="hideTaxOnInvoice" type="checkbox"> إخفاء الرقم الضريبي في الفاتورة</label>
    </div>
    <div class="row" style="justify-content:space-between; margin-top:8px;">
      ${makeSignaturePad('توقيع الكفيل (ارسم هنا)', 'sponsor_signature')}
      ${makeSignaturePad('توقيع مكتب سونا (ارسم هنا)', 'office_signature')}
    </div>
    <menu><button value="cancel">إلغاء</button><button id="saveContract">حفظ العقد</button></menu>
  `;
  $('#modal').showModal();

  // Signature logic
  const pads = {};
  $$('.signature-pad', form).forEach(cv=>{
    const ctx = cv.getContext('2d');
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    let drawing = false, last=null;
    const start = e=>{ drawing=true; last=pt(e); };
    const stop = ()=>{ drawing=false; last=null; };
    const pt = e=>{
      const r = cv.getBoundingClientRect();
      const x = (e.touches? e.touches[0].clientX : e.clientX) - r.left;
      const y = (e.touches? e.touches[0].clientY : e.clientY) - r.top;
      return {x,y};
    };
    const move = e=>{
      if(!drawing) return;
      const p = pt(e);
      ctx.beginPath();
      ctx.moveTo(last.x,last.y); ctx.lineTo(p.x,p.y); ctx.stroke();
      last = p;
      e.preventDefault();
    };
    cv.addEventListener('mousedown', start);
    cv.addEventListener('touchstart', start);
    ['mousemove','touchmove'].forEach(ev=>cv.addEventListener(ev, move, {passive:false}));
    ['mouseup','mouseleave','touchend'].forEach(ev=>cv.addEventListener(ev, stop));
    pads[cv.dataset.name] = ()=>cv.toDataURL('image/png');
  });
  $$('.clear-sign', form).forEach(btn=>btn.onclick = ()=>{
    const cv = form.querySelector(`canvas[data-name="${btn.dataset.name}"]`);
    const ctx = cv.getContext('2d');
    ctx.clearRect(0,0,cv.width,cv.height);
  });

  $('#saveContract').onclick = async ()=>{
    const f = new FormData();
    $$('[name]', form).forEach(el=>{
      if (el.type==='file' && el.files[0]) f.append(el.name, el.files[0]);
      else f.append(el.name, el.value);
    });
    // append signatures as data URLs
    f.append('sponsor_signature', pads['sponsor_signature']());
    f.append('office_signature', pads['office_signature']());
    const r = await fetch('/api/contracts', {method:'POST', headers: authHeaders(), body: f});
    if (!r.ok) { const x = await r.json().catch(()=>({})); alert(x.error||'خطأ'); return; }
    $('#modal').close(); loadContracts(); loadKPIs();
  };
}

async function viewContract(id){
  const list = await fetchJSON('/api/contracts');
  const c = list.find(x=>x.id==id);
  const total = Number(c.price_before_vat*(1+c.vat_percent/100)).toFixed(2);
  const form = $('#modalForm');
  form.innerHTML = `
    <h3>عقد #${c.id}</h3>
    <p><b>الكفيل:</b> ${c.sponsor_name||''} — ${c.sponsor_phone||''} — ${c.sponsor_nationality||''}</p>
    <p><b>العنوان:</b> ${c.sponsor_address||''}</p>
    <p><b>الفترة:</b> ${c.contract_start||''} → ${c.contract_end||''}</p>
    <p><b>طريقة الدفع:</b> ${c.payment_method||''}</p>
    <p><b>السعر قبل الضريبة:</b> ${c.price_before_vat} — <b>VAT ${c.vat_percent}%</b> — <b>الإجمالي:</b> ${total}</p>
    <div class="row">
      ${c.sponsor_id_path? `<a href="${c.sponsor_id_path}" target="_blank">هوية الكفيل</a>`:''}
      ${c.sponsor_passport_path? `<a href="${c.sponsor_passport_path}" target="_blank">جواز الكفيل</a>`:''}
      ${c.worker_passport_path? `<a href="${c.worker_passport_path}" target="_blank">جواز الموظف</a>`:''}
      ${c.worker_residency_path? `<a href="${c.worker_residency_path}" target="_blank">هوية/إقامة الموظف</a>`:''}
    </div>
    <div class="row">
      ${c.sponsor_signature_path? `<img src="${c.sponsor_signature_path}" alt="توقيع الكفيل" style="height:60px;background:#0f1628;border:1px dashed #223056;border-radius:8px;">`:''}
      ${c.office_signature_path? `<img src="${c.office_signature_path}" alt="توقيع المكتب" style="height:60px;background:#0f1628;border:1px dashed #223056;border-radius:8px;">`:''}
    </div>
    <p><b>الشروط:</b><br>${(c.terms_text||'').replaceAll('\n','<br>')}</p>
    <menu><a class="btn" href="/api/contracts/${c.id}/invoice.pdf${ $('#hideTaxNumber').checked ? '?hideTaxNumber=1':'' }" target="_blank">تحميل فاتورة PDF</a><button value="cancel">إغلاق</button></menu>
  `;
  $('#modal').showModal();
}

// Reports
$('#runReport').onclick = async ()=>{
  const qs = new URLSearchParams();
  if ($('#rFrom').value) qs.set('from', $('#rFrom').value);
  if ($('#rTo').value) qs.set('to', $('#rTo').value);
  if ($('#rPay').value) qs.set('payment_method', $('#rPay').value);
  const j = await fetchJSON('/api/reports/sales?'+qs.toString());
  $('#reportSummary').innerHTML = `
    <div class="cards">
      <div class="card"><div class="label">عدد العقود</div><div class="value">${j.summary.count_contracts}</div></div>
      <div class="card"><div class="label">الإيراد (قبل الضريبة)</div><div class="value">${Number(j.summary.subtotal).toFixed(2)}</div></div>
      <div class="card"><div class="label">إجمالي شامل الضريبة</div><div class="value">${Number(j.summary.total_with_vat).toFixed(2)}</div></div>
    </div>`;
  const hdr = `<tr><th>الموظف</th><th>عدد العقود</th><th>الإيراد قبل الضريبة</th><th>الإجمالي شامل الضريبة</th></tr>`;
  $('#reportEmployees').innerHTML = `<thead>${hdr}</thead><tbody>${
    j.by_employee.map(r=>`<tr><td>${r.employee||'-'}</td><td>${r.cnt}</td><td>${Number(r.subtotal).toFixed(2)}</td><td>${Number(r.total).toFixed(2)}</td></tr>`).join('')
  }</tbody>`;
};

// CSV buttons
$('#exportContractsCSV').onclick = ()=>{
  window.open('/api/contracts.csv', '_blank');
};
$('#exportSalesCSV').onclick = ()=>{
  window.open('/api/reports/sales.csv', '_blank');
};

// Settings
$('#vatPercent').addEventListener('change', e=>{
  alert('لتثبيت التغيير على الخادم، حدّث قيمة VAT_PERCENT في .env أو في متغيرات Render.');
});
