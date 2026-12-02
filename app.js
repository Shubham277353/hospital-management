// ============================================================
//  app.js — MediCore Hospital Management System
//  Data Structures: DLL, HashTable, BST, Queue, Stack
// ============================================================

// ── Global Data Structures ───────────────────────────────────
const patientList   = new DoublyLinkedList();   // Doubly Linked List
const doctorTable   = new HashTable(10);         // Hash Table
const apptTree      = new BST();                 // Binary Search Tree
const opdQueue      = new Queue();               // Queue (FIFO)
const servedStack   = new Stack();               // Stack (LIFO)

let patientCounter = 1000;
let doctorCounter  = 200;
let apptCounter    = 3000;
let queueCounter   = 1;

// ── LocalStorage ─────────────────────────────────────────────
function saveToStorage() {
  localStorage.setItem('mc_patients',  JSON.stringify(patientList.toArray()));
  localStorage.setItem('mc_doctors',   JSON.stringify(doctorTable.getAll()));
  localStorage.setItem('mc_appts',     JSON.stringify(apptTree.toArray()));
  localStorage.setItem('mc_queue',     JSON.stringify(opdQueue.toArray()));
  localStorage.setItem('mc_stack',     JSON.stringify(servedStack.toArray()));
  localStorage.setItem('mc_counters',  JSON.stringify({ patientCounter, doctorCounter, apptCounter, queueCounter }));
}

function loadFromStorage() {
  const raw = localStorage.getItem('mc_patients');
  if (!raw) return false;
  const counters = JSON.parse(localStorage.getItem('mc_counters') || '{}');
  if (counters.patientCounter)  patientCounter  = counters.patientCounter;
  if (counters.doctorCounter)   doctorCounter   = counters.doctorCounter;
  if (counters.apptCounter)     apptCounter     = counters.apptCounter;
  if (counters.queueCounter)    queueCounter    = counters.queueCounter;
  JSON.parse(raw).forEach(p => patientList.append(p));
  JSON.parse(localStorage.getItem('mc_doctors') || '[]').forEach(d => doctorTable.set(d.id, d));
  JSON.parse(localStorage.getItem('mc_appts')   || '[]').forEach(a => apptTree.insert(a));
  JSON.parse(localStorage.getItem('mc_queue')   || '[]').forEach(q => opdQueue.enqueue(q));
  // stack is stored top-first, restore in reverse so push order is correct
  JSON.parse(localStorage.getItem('mc_stack')   || '[]').reverse().forEach(s => servedStack.push(s));
  return true;
}

// ── Seed Sample Data ─────────────────────────────────────────
function seedData() {
  // Doctors
  const docs = [
    { name: 'Dr. Anita Sharma', specialization: 'Cardiologist', exp: 12, contact: '9876543210', days: 'Mon, Wed, Fri' },
    { name: 'Dr. Rajeev Patel', specialization: 'Neurologist',  exp: 8,  contact: '9123456789', days: 'Tue, Thu, Sat' },
    { name: 'Dr. Meena Gupta',  specialization: 'Pediatrician', exp: 15, contact: '9988776655', days: 'Mon–Sat' },
  ];
  docs.forEach(d => { const doc = { ...d, id: ++doctorCounter }; doctorTable.set(doc.id, doc); });

  // Patients
  const pts = [
    { name: 'Ramesh Kumar',  age: 45, blood: 'B+',  disease: 'Hypertension', doctor: 'Dr. Anita Sharma', contact: '9111222333' },
    { name: 'Suman Devi',    age: 32, blood: 'O+',  disease: 'Migraine',     doctor: 'Dr. Rajeev Patel', contact: '9444555666' },
    { name: 'Aarav Singh',   age: 8,  blood: 'A+',  disease: 'Fever',        doctor: 'Dr. Meena Gupta',  contact: '9777888999' },
  ];
  pts.forEach(p => { patientList.append({ ...p, id: ++patientCounter }); });

  // Appointments
  const today = new Date();
  const d1 = fmtDate(today, 1); const d2 = fmtDate(today, 3);
  apptTree.insert({ id: ++apptCounter, patient: 'Ramesh Kumar', doctor: 'Dr. Anita Sharma', date: d1, time: '10:00', notes: 'Follow-up', status: 'Scheduled' });
  apptTree.insert({ id: ++apptCounter, patient: 'Suman Devi',   doctor: 'Dr. Rajeev Patel', date: d2, time: '14:00', notes: 'MRI Review', status: 'Scheduled' });

  // Queue
  opdQueue.enqueue({ qid: queueCounter++, name: 'Ramesh Kumar', reason: 'Chest pain check', priority: 'Urgent' });
  opdQueue.enqueue({ qid: queueCounter++, name: 'Aarav Singh',  reason: 'High fever',       priority: 'Normal' });
}

function fmtDate(base, addDays) {
  const d = new Date(base); d.setDate(d.getDate() + addDays);
  return d.toISOString().split('T')[0];
}

// ── Navigation ────────────────────────────────────────────────
const pageTitles = {
  dashboard: 'Dashboard', patients: 'Patients', doctors: 'Doctors',
  appointments: 'Appointments', queue: 'OPD Queue', search: 'Search',
  'ds-view': 'DS Visualizer'
};

document.querySelectorAll('.nav-item').forEach(btn => {
  btn.addEventListener('click', () => {
    const page = btn.dataset.page;
    document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('page-' + page).classList.add('active');
    document.getElementById('pageHeading').textContent = pageTitles[page];
    renderPage(page);
  });
});

function renderPage(page) {
  if (page === 'dashboard')    renderDashboard();
  if (page === 'patients')     renderPatients();
  if (page === 'doctors')      renderDoctors();
  if (page === 'appointments') renderAppointments();
  if (page === 'queue')        renderQueue();
  if (page === 'ds-view')      showDSTab('ll');
}

// ── Dashboard ─────────────────────────────────────────────────
function renderDashboard() {
  const pts  = patientList.toArray();
  const docs = doctorTable.getAll();
  const apts = apptTree.toArray();
  const q    = opdQueue.toArray();

  el('stat-patients').textContent    = pts.length;
  el('stat-doctors').textContent     = docs.length;
  el('stat-appointments').textContent = apts.length;
  el('stat-queue').textContent       = q.length;
  el('tb-patients').textContent      = pts.length;
  el('tb-queue').textContent         = q.length;
  updateBadges();

  // Recent patients
  const rp = el('dash-recent-patients');
  rp.innerHTML = pts.slice(-3).reverse().map(p =>
    `<div class="dash-row"><b>${p.name}</b><span>${p.disease}</span></div>`).join('') ||
    '<div class="dash-row" style="color:var(--text3)">No patients yet</div>';

  // Queue preview
  const qp = el('dash-queue-preview');
  qp.innerHTML = q.slice(0, 3).map((item, i) =>
    `<div class="dash-row"><b>#${i+1} ${item.name}</b><span class="badge badge-${item.priority==='Urgent'?'red':'green'}">${item.priority}</span></div>`
  ).join('') || '<div class="dash-row" style="color:var(--text3)">Queue is empty</div>';

  // Upcoming appointments
  const ua = el('dash-appointments');
  ua.innerHTML = apts.slice(0, 3).map(a =>
    `<div class="dash-row"><b>${a.patient}</b><span>${a.date}</span></div>`).join('') ||
    '<div class="dash-row" style="color:var(--text3)">No appointments</div>';
}

// ── Patients (Doubly Linked List) ─────────────────────────────
function renderPatients() {
  const pts = patientList.toArray();
  const tbody = el('patient-tbody');
  el('patient-empty').style.display = pts.length ? 'none' : 'block';
  tbody.innerHTML = pts.map((p, i) => `
    <tr style="animation-delay:${i*0.04}s">
      <td><span class="badge badge-blue">P-${sanitize(p.id)}</span></td>
      <td><b>${sanitize(p.name)}</b></td>
      <td>${sanitize(p.age)}</td>
      <td><span class="badge badge-amber">${sanitize(p.blood)}</span></td>
      <td>${sanitize(p.disease)}</td>
      <td>${sanitize(p.doctor)}</td>
      <td style="display:flex;gap:6px">
        <button class="btn-sm edit" onclick="openEditPatient(${sanitize(p.id)})">Edit</button>
        <button class="btn-sm" onclick="deletePatient(${sanitize(p.id)})">Delete</button>
      </td>
    </tr>`).join('');
  updateBadges();
}

function addPatient() {
  const name    = val('p-name');
  const age     = val('p-age');
  const blood   = val('p-blood');
  const disease = val('p-disease');
  const doctor  = val('p-doctor');
  const contact = val('p-contact');

  if (!name || !age || !blood || !disease || !doctor) {
    modalToast('p-toast', '✕ Please fill all required fields', 'err'); return;
  }
  const patient = { id: ++patientCounter, name, age: +age, blood, disease, doctor, contact };
  patientList.append(patient);  // DLL append — O(1)
  saveToStorage();
  renderPatients();
  renderDashboard();
  closeModal('modal-add-patient');
  clearFields(['p-name','p-age','p-blood','p-disease','p-doctor','p-contact']);
  toast(`Patient ${name} registered (P-${patientCounter})`, 'ok');
}

function openEditPatient(id) {
  const p = patientList.toArray().find(x => x.id === id);
  if (!p) return;
  populateDropdowns();
  el('ep-id').value      = p.id;
  el('ep-name').value    = p.name;
  el('ep-age').value     = p.age;
  el('ep-blood').value   = p.blood;
  el('ep-disease').value = p.disease;
  el('ep-contact').value = p.contact;
  // pre-select doctor
  const docSel = el('ep-doctor');
  [...docSel.options].forEach(o => { if (o.value === p.doctor) o.selected = true; });
  document.getElementById('modal-edit-patient').classList.add('open');
}

function saveEditPatient() {
  const id      = +el('ep-id').value;
  const name    = el('ep-name').value.trim();
  const age     = el('ep-age').value.trim();
  const blood   = el('ep-blood').value;
  const disease = el('ep-disease').value.trim();
  const doctor  = el('ep-doctor').value;
  const contact = el('ep-contact').value.trim();
  if (!name || !age || !blood || !disease || !doctor) {
    modalToast('ep-toast', '\u2715 Please fill all required fields', 'err'); return;
  }
  patientList.updateById(id, { name, age: +age, blood, disease, doctor, contact });
  saveToStorage();
  renderPatients(); renderDashboard();
  closeModal('modal-edit-patient');
  toast(`Patient ${name} updated`, 'ok');
}

async function deletePatient(id) {
  if (!await showConfirm('Delete this patient?')) return;
  patientList.deleteById(id);  // DLL delete — O(n)
  saveToStorage();
  renderPatients(); renderDashboard();
  toast('Patient removed', 'info');
}

// ── Doctors (Hash Table) ──────────────────────────────────────
function renderDoctors() {
  const docs = doctorTable.getAll();
  const grid = el('doctors-grid');
  el('doctor-empty').style.display = docs.length ? 'none' : 'block';
  grid.innerHTML = docs.map((d, i) => `
    <div class="doctor-card" style="animation-delay:${i*0.06}s">
      <div class="doc-avatar">${sanitize(d.name.split(' ').slice(-1)[0][0])}</div>
      <div class="doc-name">${sanitize(d.name)}</div>
      <div class="doc-spec">${sanitize(d.specialization)}</div>
      <div class="doc-meta">
        🕐 ${sanitize(d.exp)} yrs experience<br>
        📅 ${sanitize(d.days)}<br>
        📞 ${sanitize(d.contact)}
      </div>
      <div class="doc-actions">
        <button class="btn-sm edit" onclick="openEditDoctor(${sanitize(d.id)})">Edit</button>
        <button class="btn-sm" onclick="deleteDoctor(${sanitize(d.id)})">Delete</button>
      </div>
    </div>`).join('');
  updateBadges();
}

function addDoctor() {
  const name = val('d-name'); const spec = val('d-spec');
  const exp  = val('d-exp');  const contact = val('d-contact');
  const days = val('d-days');
  if (!name || !spec) { modalToast('d-toast', '✕ Name and specialization required', 'err'); return; }
  const doc = { id: ++doctorCounter, name, specialization: spec, exp: +exp||0, contact, days };
  doctorTable.set(doc.id, doc);  // Hash insert — O(1) avg
  saveToStorage();
  renderDoctors(); renderDashboard();
  closeModal('modal-add-doctor');
  clearFields(['d-name','d-spec','d-exp','d-contact','d-days']);
  toast(`Dr. record added (Hash key: ${doctorTable._hash(doc.id)})`, 'ok');
}

function openEditDoctor(id) {
  const d = doctorTable.get(id);
  if (!d) return;
  el('ed-id').value      = d.id;
  el('ed-name').value    = d.name;
  el('ed-spec').value    = d.specialization;
  el('ed-exp').value     = d.exp;
  el('ed-contact').value = d.contact;
  el('ed-days').value    = d.days;
  document.getElementById('modal-edit-doctor').classList.add('open');
}

function saveEditDoctor() {
  const id      = +el('ed-id').value;
  const name    = el('ed-name').value.trim();
  const spec    = el('ed-spec').value.trim();
  const exp     = el('ed-exp').value.trim();
  const contact = el('ed-contact').value.trim();
  const days    = el('ed-days').value.trim();
  if (!name || !spec) { modalToast('ed-toast', '\u2715 Name and specialization required', 'err'); return; }
  doctorTable.set(id, { id, name, specialization: spec, exp: +exp||0, contact, days });
  saveToStorage();
  renderDoctors(); renderDashboard();
  closeModal('modal-edit-doctor');
  toast(`Dr. ${name} updated`, 'ok');
}

async function deleteDoctor(id) {
  if (!await showConfirm('Remove this doctor?')) return;
  doctorTable.delete(id);  // Hash delete — O(1) avg
  saveToStorage();
  renderDoctors(); renderDashboard();
  toast('Doctor removed', 'info');
}

// ── Appointments (BST) ────────────────────────────────────────
function renderAppointments() {
  const apts = apptTree.toArray(); // In-order = sorted by date
  const tbody = el('appt-tbody');
  el('appt-empty').style.display = apts.length ? 'none' : 'block';
  tbody.innerHTML = apts.map((a, i) => `
    <tr style="animation-delay:${i*0.04}s">
      <td><span class="badge badge-blue">A-${a.id}</span></td>
      <td>${a.patient}</td>
      <td>${a.doctor}</td>
      <td>${a.date}</td>
      <td>${a.time}</td>
      <td><span class="badge badge-green">${a.status}</span></td>
      <td><button class="btn-sm" onclick="deleteAppt(${a.id})">Cancel</button></td>
    </tr>`).join('');
  updateBadges();
}

function addAppointment() {
  const patient = val('a-patient'); const doctor = val('a-doctor');
  const date    = val('a-date');    const time   = val('a-time');
  const notes   = val('a-notes');
  if (!patient || !doctor || !date || !time) {
    modalToast('a-toast', '✕ Fill all fields', 'err'); return;
  }
  const appt = { id: ++apptCounter, patient, doctor, date, time, notes, status: 'Scheduled' };
  apptTree.insert(appt);  // BST insert — O(log n) avg
  saveToStorage();
  renderAppointments(); renderDashboard();
  closeModal('modal-add-appt');
  clearFields(['a-patient','a-doctor','a-date','a-time','a-notes']);
  toast(`Appointment booked for ${patient} on ${date}`, 'ok');
}

function deleteAppt(id) {
  apptTree.deleteById(id);  // BST delete — O(log n) avg
  saveToStorage();
  renderAppointments(); renderDashboard();
  toast('Appointment cancelled', 'info');
}

// ── OPD Queue (Queue + Stack) ─────────────────────────────────
function renderQueue() {
  const qItems = opdQueue.toArray();
  const sItems = servedStack.toArray();

  const qv = el('queue-visual');
  el('queue-empty').style.display  = qItems.length ? 'none' : 'block';
  el('stack-empty').style.display  = sItems.length ? 'none' : 'block';

  qv.innerHTML = qItems.map((item, i) => `
    <div class="queue-item" style="animation-delay:${i*0.05}s">
      <div style="display:flex;align-items:center;gap:10px">
        <div class="queue-num">${i+1}</div>
        <div>
          <b>${item.name}</b>
          <div style="font-size:11px;color:var(--text2)">${item.reason}</div>
        </div>
      </div>
      <span class="badge badge-${item.priority==='Urgent'?'red':item.priority==='Emergency'?'red':'green'}">${item.priority}</span>
    </div>`).join('');

  el('stack-visual').innerHTML = sItems.map((item, i) => `
    <div class="stack-item" style="animation-delay:${i*0.04}s">
      ✓ ${item.name} — served ${item.servedAt}
    </div>`).join('');

  el('tb-queue').textContent = qItems.length;
}

function enqueue() {
  const name     = val('q-patient');
  const reason   = val('q-reason');
  const priority = val('q-priority');
  if (!name) { modalToast('q-toast', '✕ Select a patient', 'err'); return; }
  opdQueue.enqueue({ qid: queueCounter++, name, reason: reason||'General', priority });
  const order = { Emergency: 0, Urgent: 1, Normal: 2 };
  opdQueue.items.sort((a, b) => order[a.priority] - order[b.priority]);
  saveToStorage();
  renderQueue(); renderDashboard();
  closeModal('modal-enqueue');
  clearFields(['q-patient','q-reason','q-priority']);
  toast(`${name} added to OPD queue (position #${opdQueue.size})`, 'ok');
}

function dequeue() {
  const served = opdQueue.dequeue();  // Queue dequeue — O(1)
  if (!served) { toast('Queue is empty!', 'err'); return; }
  served.servedAt = new Date().toLocaleTimeString('en-IN', {hour:'2-digit',minute:'2-digit'});
  servedStack.push(served);  // Stack push — O(1)
  saveToStorage();
  renderQueue(); renderDashboard();
  toast(`${served.name} served and moved to history`, 'ok');
}

function undoServed() {
  const undone = servedStack.pop();  // Stack pop — O(1)
  if (!undone) { toast('No history to undo!', 'err'); return; }
  delete undone.servedAt;
  opdQueue.items.unshift(undone);  // Re-add to front of queue
  saveToStorage();
  renderQueue(); renderDashboard();
  toast(`${undone.name} moved back to queue`, 'info');
}

// ── Live Search ───────────────────────────────────────────────
function liveSearch(query) {
  const container = el('search-results');
  el('search-empty').style.display = 'none';
  if (!query.trim()) { container.innerHTML = ''; return; }

  const pResults = patientList.search(query);   // DLL traversal — O(n)
  const dResults = doctorTable.search(query);   // Hash scan — O(n)
  const all = [...pResults, ...dResults];

  if (!all.length) {
    container.innerHTML = '';
    el('search-empty').style.display = 'block';
    return;
  }
  container.innerHTML = all.map((r, i) => {
    if (r.type === 'Patient') return `
      <div class="search-result-card" style="animation-delay:${i*0.04}s">
        <div class="sr-type">Patient · DLL</div>
        <div class="sr-name">${r.name} <span class="badge badge-blue">P-${r.id}</span></div>
        <div class="sr-detail">Age: ${r.age} · ${r.blood} · ${r.disease} · Doctor: ${r.doctor}</div>
      </div>`;
    return `
      <div class="search-result-card" style="animation-delay:${i*0.04}s">
        <div class="sr-type">Doctor · Hash Table</div>
        <div class="sr-name">${r.name}</div>
        <div class="sr-detail">${r.specialization} · ${r.exp} yrs · ${r.days}</div>
      </div>`;
  }).join('');
}

// ── DS Visualizer ─────────────────────────────────────────────
const dsExplains = {
  ll: `<strong>Doubly Linked List</strong> — Used to store <strong>patient records</strong>. Each node has a <code>prev</code> and <code>next</code> pointer, allowing traversal in both directions. Operations: <code>append</code> O(1), <code>delete</code> O(n), <code>search</code> O(n).`,
  stack: `<strong>Stack (LIFO)</strong> — Used to store <strong>served patient history</strong>. Last served patient is at the top. Supports <code>push</code> O(1) and <code>pop</code> O(1). Undo last serve uses <code>pop()</code>.`,
  queue: `<strong>Queue (FIFO)</strong> — Used for the <strong>OPD waiting queue</strong>. First patient in is first to be served. <code>enqueue</code> adds to back O(1), <code>dequeue</code> removes from front O(1).`,
  bst: `<strong>Binary Search Tree</strong> — Used to store <strong>appointments sorted by date</strong>. In-order traversal gives appointments in chronological order. Insert/Delete: O(log n) average.`,
  hash: `<strong>Hash Table</strong> — Used to store <strong>doctor records</strong>. Doctor ID is hashed to find the bucket. Average O(1) insert, lookup, and delete. Collisions handled by chaining.`,
};

function renderBSTSVG(root) {
  const NODE_R = 28, H_GAP = 20, V_GAP = 70;
  let xCounter = 0;
  function assignX(node) {
    if (!node) return;
    assignX(node.left);
    node._x = xCounter++;
    assignX(node.right);
  }
  function assignY(node, depth) {
    if (!node) return;
    node._y = depth;
    assignY(node.left, depth + 1);
    assignY(node.right, depth + 1);
  }
  assignX(root);
  assignY(root, 0);
  const nodes = [];
  function collect(node) {
    if (!node) return;
    nodes.push(node);
    collect(node.left);
    collect(node.right);
  }
  collect(root);
  const svgW = Math.max(300, xCounter * (NODE_R * 2 + H_GAP));
  const maxDepth = Math.max(...nodes.map(n => n._y));
  const svgH = (maxDepth + 1) * V_GAP + NODE_R * 2 + 20;
  const cx = n => NODE_R + n._x * (NODE_R * 2 + H_GAP) + NODE_R;
  const cy = n => NODE_R + n._y * V_GAP + 20;
  let edges = '';
  nodes.forEach(n => {
    if (n.left)  edges += `<line x1="${cx(n)}" y1="${cy(n)}" x2="${cx(n.left)}" y2="${cy(n.left)}" stroke="var(--border2)" stroke-width="2"/>`;
    if (n.right) edges += `<line x1="${cx(n)}" y1="${cy(n)}" x2="${cx(n.right)}" y2="${cy(n.right)}" stroke="var(--border2)" stroke-width="2"/>`;
  });
  let circles = '';
  nodes.forEach(n => {
    const isRoot = n === root;
    const fill = isRoot ? 'var(--accent)' : 'var(--accent-lt)';
    const stroke = 'var(--accent)';
    const textColor = isRoot ? 'white' : 'var(--accent)';
    circles += `
      <circle cx="${cx(n)}" cy="${cy(n)}" r="${NODE_R}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
      <text x="${cx(n)}" y="${cy(n) - 4}" text-anchor="middle" font-size="10" font-family="var(--font-mono)" fill="${textColor}" font-weight="600">${sanitize(n.data.date.slice(5))}</text>
      <text x="${cx(n)}" y="${cy(n) + 10}" text-anchor="middle" font-size="9" font-family="var(--font-body)" fill="${textColor}">${sanitize(n.data.patient.split(' ')[0])}</text>`;
  });
  return `<svg width="${svgW}" height="${svgH}" style="overflow:visible">${edges}${circles}</svg>`;
}

function showDSTab(type) {
  document.querySelectorAll('.ds-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.ds-tab')[['ll','stack','queue','bst','hash'].indexOf(type)].classList.add('active');
  el('ds-explain').innerHTML = dsExplains[type];
  const area = el('ds-visual-area');
  area.innerHTML = '';

  if (type === 'll') {
    const pts = patientList.toArray();
    if (!pts.length) { area.innerHTML = '<span style="color:var(--text3);font-family:var(--font-mono);font-size:13px">No patients yet — add some!</span>'; return; }
    area.innerHTML = pts.map((p, i) => `
      <div class="ds-node" style="animation-delay:${i*0.06}s">
        <div class="ds-box">
          <div style="font-size:9px;color:var(--text3);margin-bottom:3px">P-${p.id}</div>
          ${p.name.split(' ')[0]}
          ${i > 0 ? '<div style="font-size:9px;margin-top:2px;color:var(--text3)">← prev</div>' : ''}
        </div>
        ${i < pts.length-1 ? '<div class="ds-arrow-r">→</div>' : ''}
      </div>`).join('');
  }

  if (type === 'stack') {
    const items = servedStack.toArray();
    if (!items.length) { area.innerHTML = '<span style="color:var(--text3);font-family:var(--font-mono);font-size:13px">Stack is empty — serve a patient first!</span>'; return; }
    area.style.flexDirection = 'column';
    area.innerHTML = items.map((item, i) => `
      <div class="ds-node" style="animation-delay:${i*0.06}s;width:100%;max-width:280px">
        <div class="ds-box${i===0?' stack-top':''}" style="width:100%;text-align:left;padding:8px 14px">
          ${i===0?'← TOP  ':'         '} ${item.name}
        </div>
      </div>`).join('');
    area.style.flexDirection = 'row';
  }

  if (type === 'queue') {
    const items = opdQueue.toArray();
    if (!items.length) { area.innerHTML = '<span style="color:var(--text3);font-family:var(--font-mono);font-size:13px">Queue is empty!</span>'; return; }
    area.innerHTML = `<div style="font-size:11px;font-family:var(--font-mono);color:var(--text3);margin-bottom:8px;width:100%;text-align:left">FRONT →</div>` +
      items.map((item, i) => `
        <div class="ds-node" style="animation-delay:${i*0.06}s">
          <div class="ds-box">${item.name.split(' ')[0]}</div>
          ${i < items.length-1 ? '<div class="ds-arrow-r">→</div>' : ''}
        </div>`).join('') +
      `<div style="font-size:11px;font-family:var(--font-mono);color:var(--text3);margin-top:8px;width:100%;text-align:right">← BACK</div>`;
  }

  if (type === 'bst') {
    const root = apptTree.getRoot();
    if (!root) { area.innerHTML = '<span style="color:var(--text3);font-family:var(--font-mono);font-size:13px">No appointments — book some!</span>'; return; }
    area.style.display = 'block';
    area.style.padding = '1rem';
    const svg = renderBSTSVG(root);
    area.innerHTML = svg;
  }

  if (type === 'hash') {
    const table = doctorTable.table;
    area.innerHTML = `
      <div class="hash-table">
        ${table.map((bucket, idx) => `
          <div class="hash-row">
            <div class="hash-idx">${idx}</div>
            <div class="hash-val">
              ${bucket.length ? bucket.map(([,d]) => `<span>${d.name} (${d.specialization})</span>`).join(' → ') : '<span class="hash-empty">empty</span>'}
            </div>
          </div>`).join('')}
      </div>`;
  }
}

// ── Modal Helpers ─────────────────────────────────────────────
function openModal(id) {
  populateDropdowns();
  document.getElementById(id).classList.add('open');
}
function closeModal(id) {
  document.getElementById(id).classList.remove('open');
}
document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', e => {
    if (e.target === overlay) overlay.classList.remove('open');
  });
});

function populateDropdowns() {
  const pts  = patientList.toArray();
  const docs = doctorTable.getAll();

  const ptOpts  = pts.map(p  => `<option value="${p.name}">${p.name} (P-${p.id})</option>`).join('');
  const docOpts = docs.map(d => `<option value="${d.name}">${d.name} — ${d.specialization}</option>`).join('');
  const noDoc   = `<option value="">Select doctor</option>`;
  const noPt    = `<option value="">Select patient</option>`;

  const pDoctor = el('p-doctor');
  if (pDoctor) pDoctor.innerHTML = noDoc + docOpts;
  const aPatient = el('a-patient');
  if (aPatient) aPatient.innerHTML = noPt + ptOpts;
  const aDoctor = el('a-doctor');
  if (aDoctor) aDoctor.innerHTML = noDoc + docOpts;
  const qPatient = el('q-patient');
  if (qPatient) qPatient.innerHTML = noPt + ptOpts;
}

// ── Utility ───────────────────────────────────────────────────
function el(id) { return document.getElementById(id); }
function sanitize(str) {
  const d = document.createElement('div');
  d.textContent = String(str ?? '');
  return d.innerHTML;
}
let _confirmResolve = null;
function showConfirm(msg) {
  return new Promise(resolve => {
    el('confirm-msg').textContent = msg;
    el('modal-confirm').classList.add('open');
    _confirmResolve = result => { el('modal-confirm').classList.remove('open'); resolve(result); };
  });
}
function val(id) { const e = el(id); return e ? e.value.trim() : ''; }
function clearFields(ids) { ids.forEach(id => { const e = el(id); if (e) e.value = ''; }); }

function toast(msg, type = 'ok') {
  const t = el('global-toast');
  t.textContent = msg;
  t.className = 'global-toast ' + type;
  t.style.display = 'block';
  setTimeout(() => { t.style.display = 'none'; }, 3000);
}

function modalToast(id, msg, type) {
  const t = el(id);
  t.textContent = msg; t.className = type;
  setTimeout(() => { t.textContent = ''; }, 3000);
}

function updateBadges() {
  el('badge-patients').textContent     = patientList.size;
  el('badge-doctors').textContent      = doctorTable.getAll().length;
  el('badge-appointments').textContent = apptTree.toArray().length;
  el('tb-patients').textContent        = patientList.size;
  el('tb-queue').textContent           = opdQueue.size;
}

// ── Dark Mode ─────────────────────────────────────────────────
function toggleDark() {
  const isDark = document.body.classList.toggle('dark');
  el('dark-toggle').textContent = isDark ? '☀️' : '🌙';
  localStorage.setItem('mc_dark', isDark ? '1' : '0');
}
if (localStorage.getItem('mc_dark') === '1') {
  document.body.classList.add('dark');
  document.addEventListener('DOMContentLoaded', () => { el('dark-toggle').textContent = '☀️'; });
}

// ── Clock & Date ──────────────────────────────────────────────
function updateClock() {
  const now = new Date();
  el('sidebarClock').textContent = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  el('topbarDate').textContent   = now.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
}
setInterval(updateClock, 1000);
updateClock();

// ── Init ──────────────────────────────────────────────────────
if (!loadFromStorage()) seedData();
renderDashboard();


// =========================================
// MOBILE SIDEBAR NAVIGATION
// =========================================

const mobileMenuBtn = document.getElementById("mobileMenuBtn");
const mobileSidebar = document.getElementById("sidebar");
const sidebarOverlay = document.getElementById("sidebarOverlay");

function openMobileSidebar() {
  mobileSidebar.classList.add("open");
  sidebarOverlay.classList.add("open");

  mobileMenuBtn.setAttribute("aria-expanded", "true");
  mobileMenuBtn.setAttribute("aria-label", "Close navigation");

  mobileSidebar.querySelector(".nav-item.active")?.focus();
}

function closeMobileSidebar(restoreFocus = true) {
  const wasOpen = mobileSidebar.classList.contains("open");

  mobileSidebar.classList.remove("open");
  sidebarOverlay.classList.remove("open");

  mobileMenuBtn.setAttribute("aria-expanded", "false");
  mobileMenuBtn.setAttribute("aria-label", "Open navigation");

  if (wasOpen && restoreFocus) {
    mobileMenuBtn.focus();
  }
}

// Toggle sidebar on hamburger click
mobileMenuBtn.addEventListener("click", () => {
  if (mobileSidebar.classList.contains("open")) {
    closeMobileSidebar();
  } else {
    openMobileSidebar();
  }
});

// Close sidebar when clicking outside
sidebarOverlay.addEventListener("click", () => {
  closeMobileSidebar();
});

// Close sidebar after selecting a page
document.querySelectorAll(".nav-item").forEach((item) => {
  item.addEventListener("click", () => {
    closeMobileSidebar();
  });
});

// Close sidebar when pressing Escape
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeMobileSidebar();
  }
});

// Reset sidebar when switching to desktop
const mobileBreakpoint = window.matchMedia("(max-width: 768px)");

mobileBreakpoint.addEventListener("change", (event) => {
  if (!event.matches) {
    closeMobileSidebar(false);
  }
});
