// ==========================================
// PERALTA-ROXAS STATIC SPA (localStorage)
// ==========================================

const DEFAULT_USERS = [
  { username: 'admin', password: 'clinic12345', name: 'System Administrator', role: 'admin', roleLabel: 'Administrator' },
  { username: 'dentist', password: 'clinic12345', name: 'Dra. Paples Peralta Roxas', role: 'dentist', roleLabel: 'Dentist' },
  { username: 'reception', password: 'clinic12345', name: 'Receptionist Staff', role: 'receptionist', roleLabel: 'Receptionist' },
  { username: 'hr', password: 'clinic12345', name: 'HR Staff', role: 'hr', roleLabel: 'HR Staff' },
];

const NAV = [
  { key: 'dashboard', label: 'Dashboard', icon: 'layout-dashboard', roles: ['admin','dentist','receptionist','hr'] },
  { key: 'patients', label: 'Patients', icon: 'users', roles: ['admin','dentist','receptionist'] },
  { key: 'appointments', label: 'Appointments', icon: 'calendar-days', roles: ['admin','dentist','receptionist'] },
  { key: 'records', label: 'Dental Records', icon: 'clipboard-list', roles: ['admin','dentist'] },
  { key: 'billing', label: 'Billing', icon: 'receipt', roles: ['admin','receptionist'] },
  { key: 'employees', label: 'Employees', icon: 'id-card', roles: ['admin','hr'] },
  { key: 'reports', label: 'Reports', icon: 'bar-chart-3', roles: ['admin','dentist','hr'] },
  { key: 'logs', label: 'Activity Logs', icon: 'shield-alert', roles: ['admin'] },
];

const TREATMENTS = [
  "Oral prophylaxis", "Pits and fissure sealants", "Tooth extraction",
  "Odontectomy (wisdom tooth removal)", "Gingivectomy", "Restorative dentistry",
  "Jacket crowns", "Composite veneers", "Removable partial denture",
  "Fixed partial denture", "Complete denture", "Orthodontics"
];

let DB = null;
let currentUser = null;
let currentRoute = 'dashboard';
let charts = {};

function seedData() {
  const today = new Date().toISOString().slice(0, 10);
  return {
    users: DEFAULT_USERS,
    patients: [
      { id: 'PR-0001', first_name: 'Antonio', middle_name: 'Francisco', last_name: 'Tepace', dob: '2006-06-27', gender: 'Male', mobile: '09975720381', email: '', address: 'Trece Martires', status: 'Active', archived: false, teeth: {}, rare: [] },
      { id: 'PR-0002', first_name: 'Juan', middle_name: '', last_name: 'Dela Cruz', dob: '1975-01-05', gender: 'Male', mobile: '09171234567', email: 'juan@example.com', address: 'Mabini St.', status: 'Active', archived: false, teeth: {14:'cavity'}, rare: [] }
    ],
    employees: [
      { id: 'EMP-0001', name: 'Dra. Paples Peralta Roxas', position: 'Dentist', department: 'Clinical', mobile: '09170000001', status: 'Active', role: 'dentist' },
      { id: 'EMP-0002', name: 'Dr. Paolo Peralta Roxas', position: 'Dentist', department: 'Clinical', mobile: '09170000002', status: 'Active', role: 'dentist' },
      { id: 'EMP-0003', name: 'Melissa Jimenez', position: 'Dental Assistant', department: 'Clinical', mobile: '09170000003', status: 'Active', role: 'receptionist' },
      { id: 'EMP-0004', name: 'Annavi Tepace', position: 'Dental Assistant', department: 'Clinical', mobile: '09170000004', status: 'Active', role: 'receptionist' }
    ],
    appointments: [
      { id: 1, patient: 'PR-0001', dentist: 'Dra. Paples Peralta Roxas', treatment: 'Oral prophylaxis', date: today, time: '10:00', status: 'Scheduled', notes: '' }
    ],
    records: [
      { id: 1, patient: 'PR-0001', dentist: 'Dra. Paples Peralta Roxas', date: today, procedure: 'Oral prophylaxis', tooth: '14', diagnosis: 'Mild plaque', notes: '' }
    ],
    invoices: [
      { id: 'INV-00001', patient: 'PR-0001', treatment: 'Oral prophylaxis', date: today, amount: 1200, discount: 0, paid: 0 }
    ],
    logs: [
      { time: new Date().toISOString(), user: 'admin', action: 'LOGIN', desc: 'Initial demo login' }
    ]
  };
}

function loadDB() {
  const raw = localStorage.getItem('peralta_roxas_db');
  if (raw) {
    try { DB = JSON.parse(raw); } catch { DB = seedData(); }
  } else {
    DB = seedData();
  }
  saveDB();
}
function saveDB() { localStorage.setItem('peralta_roxas_db', JSON.stringify(DB)); }

function logAction(action, desc) {
  DB.logs.unshift({ time: new Date().toISOString(), user: currentUser?.username || 'system', action, desc });
  if (DB.logs.length > 200) DB.logs = DB.logs.slice(0, 200);
  saveDB();
}

function toast(msg, type = 'success') {
  const root = document.getElementById('toast-root');
  const colors = { success: 'bg-emerald-600', error: 'bg-rose-600', warn: 'bg-amber-600' };
  const el = document.createElement('div');
  el.className = `fade-in rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-lg ${colors[type] || colors.success}`;
  el.textContent = msg;
  root.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

// ==========================================
// AUTH
// ==========================================
document.getElementById('login-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const u = document.getElementById('login-username').value.trim();
  const p = document.getElementById('login-password').value;
  const found = DB.users.find(x => x.username === u && x.password === p);
  if (!found) {
    document.getElementById('login-error').classList.remove('hidden');
    return;
  }
  currentUser = found;
  localStorage.setItem('peralta_roxas_user', u);
  document.getElementById('login-error').classList.add('hidden');
  logAction('LOGIN', `${found.name} logged in`);
  enterApp();
});

function logout() {
  logAction('LOGOUT', `${currentUser?.name || 'User'} logged out`);
  currentUser = null;
  localStorage.removeItem('peralta_roxas_user');
  document.getElementById('app-view').classList.add('hidden');
  document.getElementById('login-view').classList.remove('hidden');
  document.getElementById('login-password').value = '';
}

function enterApp() {
  document.getElementById('login-view').classList.add('hidden');
  document.getElementById('app-view').classList.remove('hidden');
  document.getElementById('sidebar-user').textContent = currentUser.name;
  document.getElementById('sidebar-role').textContent = currentUser.roleLabel;
  document.getElementById('topbar-name').textContent = currentUser.name;
  document.getElementById('topbar-role').textContent = currentUser.roleLabel;
  document.getElementById('topbar-avatar').textContent = currentUser.name.split(' ').map(s=>s[0]).slice(0,2).join('').toUpperCase();
  buildSidebar();
  navigate('dashboard');
}

function buildSidebar() {
  const nav = document.getElementById('sidebar-nav');
  nav.innerHTML = '';
  NAV.filter(item => item.roles.includes(currentUser.role)).forEach(item => {
    const a = document.createElement('button');
    a.className = `w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${currentRoute === item.key ? 'bg-white/15 text-white' : 'text-primary-100/75 hover:bg-white/10 hover:text-white'}`;
    a.innerHTML = `<i data-lucide="${item.icon}" class="h-5 w-5"></i><span>${item.label}</span>`;
    a.onclick = () => navigate(item.key);
    nav.appendChild(a);
  });
  lucide.createIcons();
}

// ==========================================
// ROUTER
// ==========================================
function navigate(route) {
  currentRoute = route;
  buildSidebar();
  const main = document.getElementById('main-content');
  destroyCharts();
  if (route === 'dashboard') renderDashboard(main);
  else if (route === 'patients') renderPatients(main);
  else if (route === 'appointments') renderAppointments(main);
  else if (route === 'records') renderRecords(main);
  else if (route === 'billing') renderBilling(main);
  else if (route === 'employees') renderEmployees(main);
  else if (route === 'reports') renderReports(main);
  else if (route === 'logs') renderLogs(main);
  lucide.createIcons();
}

function destroyCharts() {
  Object.values(charts).forEach(c => { try { c.destroy(); } catch {} });
  charts = {};
}

function formatPeso(n) { return '₱' + Number(n || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 }); }
function invoiceTotal(inv) { return (Number(inv.amount) || 0) - (Number(inv.discount) || 0); }
function invoicePaid(inv) { return Number(inv.paid) || 0; }
function invoiceBalance(inv) { return invoiceTotal(inv) - invoicePaid(inv); }
function invoiceStatus(inv) {
  const paid = invoicePaid(inv), total = invoiceTotal(inv);
  if (paid <= 0) return 'Unpaid';
  if (paid < total) return 'Partially Paid';
  return 'Paid';
}
function badgeForStatus(s) {
  if (s === 'Paid' || s === 'Completed' || s === 'Active' || s === 'In Stock') return 'bg-emerald-50 text-emerald-700 ring-emerald-200';
  if (s === 'Confirmed' || s === 'Scheduled') return 'bg-sky-50 text-sky-700 ring-sky-200';
  if (s === 'Partially Paid' || s === 'On Leave') return 'bg-amber-50 text-amber-700 ring-amber-200';
  return 'bg-rose-50 text-rose-700 ring-rose-200';
}

// ==========================================
// DASHBOARD
// ==========================================
function renderDashboard(main) {
  const today = new Date().toISOString().slice(0, 10);
  const todays = DB.appointments.filter(a => a.date === today);
  const totalRevenue = DB.invoices.reduce((sum, i) => sum + invoicePaid(i), 0);
  const pending = DB.invoices.reduce((sum, i) => sum + Math.max(0, invoiceBalance(i)), 0);

  main.innerHTML = `
    <div class="fade-in">
      <h1 class="text-2xl font-extrabold text-navy mb-1">Dashboard</h1>
      <p class="text-sm text-slate-500 mb-6">Here's what's happening today.</p>

      <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 mb-6">
        ${statCard('users','Total Patients', DB.patients.filter(p=>!p.archived).length, 'Registered','sky')}
        ${statCard('calendar-check',"Today's Appointments", todays.length, 'Live schedule','indigo')}
        ${statCard('banknote','Total Revenue', formatPeso(totalRevenue), 'Collections','teal')}
        ${statCard('clock-alert','Pending Payments', formatPeso(pending), 'Outstanding','rose')}
      </div>

      <div class="grid gap-4 lg:grid-cols-2 mb-6">
        <div class="bg-white rounded-2xl border border-slate-100 p-5 shadow-card">
          <h2 class="text-sm font-bold text-navy mb-4">Appointments by Status</h2>
          <div class="relative h-64"><canvas id="chartAppointments"></canvas></div>
        </div>
        <div class="bg-white rounded-2xl border border-slate-100 p-5 shadow-card">
          <h2 class="text-sm font-bold text-navy mb-4">Invoices Overview</h2>
          <div class="relative h-64"><canvas id="chartRevenue"></canvas></div>
        </div>
      </div>

      <div class="bg-white rounded-2xl border border-slate-100 shadow-card">
        <div class="border-b border-slate-100 px-5 py-4"><h2 class="text-sm font-bold text-navy">Today's Appointments</h2></div>
        ${todays.length ? todays.map(a => {
          const p = DB.patients.find(x=>x.id===a.patient);
          return `<div class="flex items-center gap-4 border-b border-slate-50 px-5 py-3.5">
            <div class="grid h-11 w-11 place-items-center rounded-xl bg-primary-50 text-xs font-bold text-primary-700">${a.time}</div>
            <div class="flex-1"><p class="text-sm font-semibold text-navy">${p ? p.first_name+' '+p.last_name : a.patient}</p>
            <p class="text-xs text-slate-500">${a.treatment} · ${a.dentist}</p></div>
            <span class="rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ${badgeForStatus(a.status)}">${a.status}</span>
          </div>`;
        }).join('') : `<div class="py-14 text-center text-sm text-slate-400">No appointments today.</div>`}
      </div>
    </div>
  `;

  const statusCounts = {};
  DB.appointments.forEach(a => statusCounts[a.status] = (statusCounts[a.status]||0)+1);
  charts.appointments = new Chart(document.getElementById('chartAppointments'), {
    type: 'doughnut',
    data: { labels: Object.keys(statusCounts), datasets: [{ data: Object.values(statusCounts), backgroundColor: ['#3b97f6','#10b981','#f59e0b','#ef4444'] }] },
    options: { responsive:true, maintainAspectRatio:false, plugins:{ legend:{ position:'bottom' } } }
  });

  const paid = DB.invoices.reduce((s,i)=>s+invoicePaid(i),0);
  const balance = DB.invoices.reduce((s,i)=>s+Math.max(0,invoiceBalance(i)),0);
  charts.revenue = new Chart(document.getElementById('chartRevenue'), {
    type: 'bar',
    data: { labels: ['Collected','Outstanding'], datasets: [{ data: [paid, balance], backgroundColor: ['#10b981','#f43f5e'], borderRadius: 8 }] },
    options: { responsive:true, maintainAspectRatio:false, plugins:{ legend:{ display:false } } }
  });
}

function statCard(icon, label, value, trend, tone) {
  const tones = { sky:'bg-sky-50 text-sky-600', indigo:'bg-indigo-50 text-indigo-600', teal:'bg-teal-50 text-teal-600', rose:'bg-rose-50 text-rose-600' };
  return `<div class="rounded-2xl border border-slate-100 bg-white p-5 shadow-card hover:-translate-y-1 transition">
    <div class="grid h-11 w-11 place-items-center rounded-xl ${tones[tone]}"><i data-lucide="${icon}" class="h-5 w-5"></i></div>
    <p class="mt-4 text-2xl font-extrabold text-navy">${value}</p>
    <p class="text-sm text-slate-500">${label}</p>
    <p class="mt-1 text-[11px] text-slate-400">${trend}</p>
  </div>`;
}

// ==========================================
// PATIENTS + 32 TOOTH CHART
// ==========================================
function renderPatients(main) {
  const patients = DB.patients.filter(p => !p.archived);
  main.innerHTML = `
    <div class="fade-in">
      <div class="flex justify-between items-center mb-5">
        <div><h1 class="text-2xl font-extrabold text-navy">Patients</h1><p class="text-sm text-slate-500">${patients.length} registered patients.</p></div>
        <button onclick="openPatientModal()" class="rounded-xl bg-primary-700 px-4 py-2.5 text-sm font-semibold text-white">+ Add Patient</button>
      </div>

      <div class="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-card">
        <table class="w-full text-left text-sm">
          <thead><tr class="bg-slate-50 text-[11px] uppercase text-slate-500">
            <th class="px-5 py-3">Patient</th><th class="px-5 py-3">Contact</th><th class="px-5 py-3">DOB</th><th class="px-5 py-3">Actions</th>
          </tr></thead>
          <tbody class="divide-y divide-slate-100">
            ${patients.map(p => `<tr>
              <td class="px-5 py-3"><p class="font-semibold text-navy">${p.first_name} ${p.last_name}</p><p class="text-xs text-slate-400">${p.id}</p></td>
              <td class="px-5 py-3">${p.mobile}</td>
              <td class="px-5 py-3">${p.dob}</td>
              <td class="px-5 py-3 flex gap-2">
                <button onclick="viewPatient('${p.id}')" class="text-xs font-bold text-primary-600">View / Tooth Chart</button>
                <button onclick="archivePatient('${p.id}')" class="text-xs font-bold text-rose-600">Archive</button>
              </td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
      <div id="patient-detail"></div>
    </div>
  `;
}

function openPatientModal() {
  showModal(`
    <h2 class="text-lg font-bold text-navy mb-4">Add Patient</h2>
    <form id="add-patient-form" class="space-y-3">
      <div class="grid grid-cols-2 gap-3">
        <input name="first_name" required placeholder="First Name" class="input">
        <input name="last_name" required placeholder="Last Name" class="input">
      </div>
      <input name="dob" type="date" required class="input">
      <select name="gender" class="input"><option>Male</option><option>Female</option></select>
      <input name="mobile" required maxlength="11" placeholder="09XXXXXXXXX" class="input">
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-xl border">Cancel</button>
        <button class="px-4 py-2 rounded-xl bg-primary-700 text-white font-bold">Save</button>
      </div>
    </form>
  `);
  document.getElementById('add-patient-form').onsubmit = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const id = 'PR-' + String(DB.patients.length + 1).padStart(4, '0');
    DB.patients.push({
      id, first_name: fd.get('first_name'), last_name: fd.get('last_name'),
      dob: fd.get('dob'), gender: fd.get('gender'), mobile: fd.get('mobile'),
      status: 'Active', archived: false, teeth: {}, rare: []
    });
    saveDB(); logAction('CREATE', `Added Patient ${id}`); closeModal(); toast('Patient added'); navigate('patients');
  };
}

function archivePatient(id) {
  const p = DB.patients.find(x => x.id === id);
  if (!p) return;
  p.archived = true;
  saveDB(); logAction('DELETE', `Archived Patient ${id}`); toast('Patient archived'); navigate('patients');
}

function viewPatient(id) {
  const p = DB.patients.find(x => x.id === id);
  if (!p) return;
  const toothColors = { healthy:'bg-white border-slate-300', cavity:'bg-rose-500 text-white border-rose-600', filled:'bg-sky-500 text-white border-sky-600', missing:'bg-slate-400 text-white border-slate-500' };
  let teethHtml = '';
  for (let i = 1; i <= 32; i++) {
    const st = p.teeth[i] || 'healthy';
    teethHtml += `<button onclick="cycleTooth('${id}',${i})" class="w-8 h-11 border rounded flex items-center justify-center text-[10px] font-bold ${toothColors[st]}">${i}</button>`;
  }
  document.getElementById('patient-detail').innerHTML = `
    <div class="mt-6 bg-white rounded-2xl border border-slate-100 p-6 shadow-card">
      <div class="flex justify-between items-center mb-4">
        <div><h2 class="text-lg font-extrabold text-navy">${p.first_name} ${p.last_name}</h2>
        <p class="text-xs text-slate-500">${p.id} · ${p.gender} · ${p.dob} · ${p.mobile}</p></div>
        <button onclick="document.getElementById('patient-detail').innerHTML=''" class="text-xs text-slate-500">Close</button>
      </div>
      <h3 class="text-sm font-bold text-navy mb-2">Interactive 32-Tooth Chart (Click to cycle: Healthy → Cavity → Filled → Missing)</h3>
      <div class="flex flex-wrap gap-1">${teethHtml}</div>
      <div class="mt-4 flex gap-4 text-xs">
        <span class="flex items-center gap-1"><span class="w-3 h-3 bg-white border inline-block"></span> Healthy</span>
        <span class="flex items-center gap-1"><span class="w-3 h-3 bg-rose-500 inline-block"></span> Cavity</span>
        <span class="flex items-center gap-1"><span class="w-3 h-3 bg-sky-500 inline-block"></span> Filled</span>
        <span class="flex items-center gap-1"><span class="w-3 h-3 bg-slate-400 inline-block"></span> Missing</span>
      </div>
    </div>
  `;
}

function cycleTooth(patientId, toothNum) {
  const p = DB.patients.find(x => x.id === patientId);
  const order = ['healthy','cavity','filled','missing'];
  const cur = p.teeth[toothNum] || 'healthy';
  p.teeth[toothNum] = order[(order.indexOf(cur) + 1) % order.length];
  saveDB(); viewPatient(patientId);
}

// ==========================================
// APPOINTMENTS
// ==========================================
function renderAppointments(main) {
  main.innerHTML = `
    <div class="fade-in">
      <div class="flex justify-between items-center mb-5">
        <h1 class="text-2xl font-extrabold text-navy">Appointments</h1>
        <button onclick="openApptModal()" class="rounded-xl bg-primary-700 px-4 py-2.5 text-sm font-semibold text-white">+ New Appointment</button>
      </div>
      <div class="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-card">
        <table class="w-full text-left text-sm">
          <thead><tr class="bg-slate-50 text-[11px] uppercase text-slate-500">
            <th class="px-5 py-3">Patient</th><th class="px-5 py-3">Dentist</th><th class="px-5 py-3">Date / Time</th><th class="px-5 py-3">Treatment</th><th class="px-5 py-3">Status</th>
          </tr></thead>
          <tbody class="divide-y divide-slate-100">
            ${DB.appointments.map(a => {
              const p = DB.patients.find(x=>x.id===a.patient);
              return `<tr>
                <td class="px-5 py-3 font-medium">${p ? p.first_name+' '+p.last_name : a.patient}</td>
                <td class="px-5 py-3">${a.dentist}</td>
                <td class="px-5 py-3">${a.date} ${a.time}</td>
                <td class="px-5 py-3">${a.treatment}</td>
                <td class="px-5 py-3"><span class="px-2 py-1 rounded-full text-[11px] ring-1 ${badgeForStatus(a.status)}">${a.status}</span></td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function openApptModal() {
  const pOptions = DB.patients.filter(p=>!p.archived).map(p => `<option value="${p.id}">${p.id} — ${p.first_name} ${p.last_name}</option>`).join('');
  const dOptions = DB.employees.filter(e=>e.position==='Dentist').map(e => `<option>${e.name}</option>`).join('');
  const tOptions = TREATMENTS.map(t => `<option>${t}</option>`).join('');
  showModal(`
    <h2 class="text-lg font-bold text-navy mb-4">New Appointment</h2>
    <form id="add-appt-form" class="space-y-3">
      <select name="patient" class="input">${pOptions}</select>
      <select name="dentist" class="input">${dOptions}</select>
      <select name="treatment" class="input">${tOptions}</select>
      <input name="date" type="date" min="${new Date().toISOString().slice(0,10)}" required class="input">
      <input name="time" type="time" required class="input">
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-xl border">Cancel</button>
        <button class="px-4 py-2 rounded-xl bg-primary-700 text-white font-bold">Save</button>
      </div>
    </form>
  `);
  document.getElementById('add-appt-form').onsubmit = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    DB.appointments.push({
      id: Date.now(), patient: fd.get('patient'), dentist: fd.get('dentist'),
      treatment: fd.get('treatment'), date: fd.get('date'), time: fd.get('time'), status: 'Scheduled'
    });
    saveDB(); logAction('CREATE', 'Added Appointment'); closeModal(); toast('Appointment saved'); navigate('appointments');
  };
}

// ==========================================
// DENTAL RECORDS
// ==========================================
function renderRecords(main) {
  main.innerHTML = `
    <div class="fade-in">
      <h1 class="text-2xl font-extrabold text-navy mb-5">Dental Records</h1>
      <div class="grid gap-3 md:grid-cols-2">
        ${DB.records.map(r => {
          const p = DB.patients.find(x=>x.id===r.patient);
          return `<div class="rounded-2xl border border-slate-100 bg-white p-5 shadow-card">
            <p class="font-bold text-navy">${p ? p.first_name+' '+p.last_name : r.patient}</p>
            <p class="text-xs text-slate-400">${r.date} · Tooth ${r.tooth}</p>
            <p class="mt-2 text-sm font-medium">${r.procedure}</p>
            <p class="text-xs text-slate-500">${r.diagnosis}</p>
          </div>`;
        }).join('')}
      </div>
    </div>
  `;
}

// ==========================================
// BILLING
// ==========================================
function renderBilling(main) {
  main.innerHTML = `
    <div class="fade-in">
      <div class="flex justify-between items-center mb-5">
        <h1 class="text-2xl font-extrabold text-navy">Billing & Payments</h1>
        <button onclick="openInvoiceModal()" class="rounded-xl bg-primary-700 px-4 py-2.5 text-sm font-semibold text-white">+ Create Invoice</button>
      </div>
      <div class="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-card">
        <table class="w-full text-left text-sm">
          <thead><tr class="bg-slate-50 text-[11px] uppercase text-slate-500">
            <th class="px-5 py-3">Invoice</th><th class="px-5 py-3">Patient</th><th class="px-5 py-3">Total</th><th class="px-5 py-3">Balance</th><th class="px-5 py-3">Status</th><th class="px-5 py-3">Action</th>
          </tr></thead>
          <tbody class="divide-y divide-slate-100">
            ${DB.invoices.map(i => {
              const p = DB.patients.find(x=>x.id===i.patient);
              const st = invoiceStatus(i);
              return `<tr>
                <td class="px-5 py-3 font-bold text-primary-700">${i.id}</td>
                <td class="px-5 py-3">${p ? p.first_name+' '+p.last_name : i.patient}</td>
                <td class="px-5 py-3">${formatPeso(invoiceTotal(i))}</td>
                <td class="px-5 py-3">${formatPeso(invoiceBalance(i))}</td>
                <td class="px-5 py-3"><span class="px-2 py-1 rounded-full text-[11px] ring-1 ${badgeForStatus(st)}">${st}</span></td>
                <td class="px-5 py-3"><button onclick="payInvoice('${i.id}')" class="text-xs font-bold text-primary-600">Record Payment</button></td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function openInvoiceModal() {
  const pOptions = DB.patients.filter(p=>!p.archived).map(p => `<option value="${p.id}">${p.id} — ${p.first_name} ${p.last_name}</option>`).join('');
  const tOptions = TREATMENTS.map(t => `<option>${t}</option>`).join('');
  showModal(`
    <h2 class="text-lg font-bold text-navy mb-4">Create Invoice</h2>
    <form id="add-inv-form" class="space-y-3">
      <select name="patient" class="input">${pOptions}</select>
      <select name="treatment" class="input">${tOptions}</select>
      <input name="amount" type="number" required placeholder="Amount" class="input">
      <input name="discount" type="number" value="0" placeholder="Discount" class="input">
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-xl border">Cancel</button>
        <button class="px-4 py-2 rounded-xl bg-primary-700 text-white font-bold">Save</button>
      </div>
    </form>
  `);
  document.getElementById('add-inv-form').onsubmit = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const id = 'INV-' + String(DB.invoices.length + 1).padStart(5, '0');
    DB.invoices.push({
      id, patient: fd.get('patient'), treatment: fd.get('treatment'),
      date: new Date().toISOString().slice(0,10), amount: Number(fd.get('amount')), discount: Number(fd.get('discount')), paid: 0
    });
    saveDB(); logAction('CREATE', `Created Invoice ${id}`); closeModal(); toast('Invoice created'); navigate('billing');
  };
}

function payInvoice(id) {
  const inv = DB.invoices.find(i => i.id === id);
  if (!inv) return;
  const bal = invoiceBalance(inv);
  const pay = prompt(`Enter payment amount (Balance: ${formatPeso(bal)})`, bal);
  if (pay === null) return;
  const amt = Number(pay);
  if (!amt || amt <= 0) return toast('Invalid amount', 'error');
  inv.paid = invoicePaid(inv) + amt;
  saveDB(); logAction('UPDATE', `Payment recorded for ${id}`); toast('Payment recorded'); navigate('billing');
}

// ==========================================
// EMPLOYEES
// ==========================================
function renderEmployees(main) {
  main.innerHTML = `
    <div class="fade-in">
      <h1 class="text-2xl font-extrabold text-navy mb-5">Employees</h1>
      <div class="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-card">
        <table class="w-full text-left text-sm">
          <thead><tr class="bg-slate-50 text-[11px] uppercase text-slate-500">
            <th class="px-5 py-3">Name</th><th class="px-5 py-3">Position</th><th class="px-5 py-3">Department</th><th class="px-5 py-3">Status</th>
          </tr></thead>
          <tbody class="divide-y divide-slate-100">
            ${DB.employees.map(e => `<tr>
              <td class="px-5 py-3 font-medium">${e.name}</td>
              <td class="px-5 py-3">${e.position}</td>
              <td class="px-5 py-3">${e.department}</td>
              <td class="px-5 py-3"><span class="px-2 py-1 rounded-full text-[11px] ring-1 ${badgeForStatus(e.status)}">${e.status}</span></td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

// ==========================================
// REPORTS
// ==========================================
function renderReports(main) {
  const totalRevenue = DB.invoices.reduce((s,i)=>s+invoicePaid(i),0);
  main.innerHTML = `
    <div class="fade-in">
      <h1 class="text-2xl font-extrabold text-navy mb-5">Reports</h1>
      <div class="grid gap-4 sm:grid-cols-3 mb-6">
        ${statCard('banknote','Revenue Collected', formatPeso(totalRevenue), 'All time','teal')}
        ${statCard('users','Total Patients', DB.patients.filter(p=>!p.archived).length, 'Registered','sky')}
        ${statCard('receipt','Total Invoices', DB.invoices.length, 'Issued','indigo')}
      </div>
      <div class="rounded-2xl border border-slate-100 bg-white p-6 shadow-card">
        <h2 class="text-sm font-bold text-navy mb-4">Export Data</h2>
        <div class="flex gap-3">
          <button onclick="exportCSV()" class="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white">Download CSV / Excel</button>
          <button onclick="window.print()" class="rounded-xl bg-rose-600 px-4 py-2 text-sm font-bold text-white">Print / Save as PDF</button>
        </div>
      </div>
    </div>
  `;
}

function exportCSV() {
  const rows = [['Invoice','Patient','Total','Paid','Balance','Status']];
  DB.invoices.forEach(i => {
    const p = DB.patients.find(x=>x.id===i.patient);
    rows.push([i.id, p ? p.first_name+' '+p.last_name : i.patient, invoiceTotal(i), invoicePaid(i), invoiceBalance(i), invoiceStatus(i)]);
  });
  const csv = rows.map(r => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'peralta-roxas-report.csv';
  a.click();
}

// ==========================================
// LOGS
// ==========================================
function renderLogs(main) {
  main.innerHTML = `
    <div class="fade-in">
      <h1 class="text-2xl font-extrabold text-navy mb-5">Activity Logs (Admin Only)</h1>
      <div class="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-card">
        <table class="w-full text-left text-sm">
          <thead><tr class="bg-slate-50 text-[11px] uppercase text-slate-500">
            <th class="px-5 py-3">Time</th><th class="px-5 py-3">User</th><th class="px-5 py-3">Action</th><th class="px-5 py-3">Description</th>
          </tr></thead>
          <tbody class="divide-y divide-slate-100">
            ${DB.logs.map(l => `<tr>
              <td class="px-5 py-3 text-xs text-slate-500">${new Date(l.time).toLocaleString()}</td>
              <td class="px-5 py-3 font-medium">${l.user}</td>
              <td class="px-5 py-3"><span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100">${l.action}</span></td>
              <td class="px-5 py-3">${l.desc}</td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

// ==========================================
// MODAL HELPERS
// ==========================================
function showModal(html) {
  const root = document.getElementById('modal-root');
  root.innerHTML = `<div class="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl fade-in">${html}</div>`;
  root.classList.remove('hidden');
  root.classList.add('flex');
}
function closeModal() {
  const root = document.getElementById('modal-root');
  root.classList.add('hidden');
  root.classList.remove('flex');
  root.innerHTML = '';
}

// ==========================================
// FLUID PARTICLES (Simplex Noise, No Seam)
// ==========================================
function createNoise() {
  const perm = [
    151,160,137,91,90,15,131,13,201,95,96,53,194,233,7,225,140,36,103,30,69,142,8,99,37,240,21,10,23,190,6,148,247,120,
    234,75,0,26,197,62,94,252,219,203,117,35,11,32,57,177,33,88,237,149,56,87,174,20,125,136,171,168,68,175,74,165,71,
    134,139,48,27,166,77,146,158,231,83,111,229,122,60,211,133,230,220,105,92,41,55,46,245,40,244,102,143,54,65,25,63,161,
    1,216,80,73,209,76,132,187,208,89,18,169,200,196,135,130,116,188,159,86,164,100,109,198,173,186,3,64,52,217,226,250,
    124,123,5,202,38,147,118,126,255,82,85,212,207,206,59,227,47,16,58,17,182,189,28,42,223,183,170,213,119,248,152,2,44,
    154,163,70,221,153,101,155,167,43,172,9,129,22,39,253,19,98,108,110,79,113,224,232,178,185,112,104,218,246,97,228,251,34,
    242,193,238,210,144,12,191,179,162,241,81,51,145,235,249,14,239,107,49,192,214,31,181,199,106,157,184,84,204,176,115,121,
    50,45,127,4,150,254,138,236,205,93,222,114,67,29,24,72,243,141,128,195,78,66,215,61,156,180
  ];
  const p = new Array(512);
  for (let i = 0; i < 256; i++) p[256 + i] = p[i] = perm[i];
  const fade = t => t * t * t * (t * (t * 6 - 15) + 10);
  const lerp = (t, a, b) => a + t * (b - a);
  const grad = (h, x, y, z) => {
    const hh = h & 15;
    const u = hh < 8 ? x : y;
    const v = hh < 4 ? y : (hh === 12 || hh === 14 ? x : z);
    return ((hh & 1) === 0 ? u : -u) + ((hh & 2) === 0 ? v : -v);
  };
  return {
    simplex3(x, y, z) {
      const X = Math.floor(x) & 255, Y = Math.floor(y) & 255, Z = Math.floor(z) & 255;
      x -= Math.floor(x); y -= Math.floor(y); z -= Math.floor(z);
      const u = fade(x), v = fade(y), w = fade(z);
      const A = p[X] + Y, AA = p[A] + Z, AB = p[A + 1] + Z;
      const B = p[X + 1] + Y, BA = p[B] + Z, BB = p[B + 1] + Z;
      return lerp(w,
        lerp(v,
          lerp(u, grad(p[AA], x, y, z), grad(p[BA], x - 1, y, z)),
          lerp(u, grad(p[AB], x, y - 1, z), grad(p[BB], x - 1, y - 1, z))
        ),
        lerp(v,
          lerp(u, grad(p[AA + 1], x, y, z - 1), grad(p[BA + 1], x - 1, y, z - 1)),
          lerp(u, grad(p[AB + 1], x, y - 1, z - 1), grad(p[BB + 1], x - 1, y - 1, z - 1))
        )
      );
    }
  };
}

function initFluidParticles() {
  const canvas = document.getElementById('fluid-particles-canvas');
  const panel = document.getElementById('brand-panel');
  if (!canvas || !panel) return;
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  const noise = createNoise();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  let w = 0, h = 0;
  function resize() {
    const rect = panel.getBoundingClientRect();
    w = rect.width;
    h = rect.height;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();

  const COUNT = 900;
  const particles = Array.from({ length: COUNT }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    px: 0, py: 0,
    r: Math.random() * 1.4 + 0.4,
    phase: Math.random() * Math.PI * 2,
  }));

  let raf = null;
  let running = true;

  function draw(time) {
    if (!running) return;
    const t = (time || performance.now()) * 0.00015;

    // CLEAR each frame — CSS animated gradient shows through, no dark seam/trails box
    ctx.clearRect(0, 0, w, h);

    for (const pt of particles) {
      pt.px = pt.x;
      pt.py = pt.y;

      // Smooth fluid field using Simplex 3D noise
      const n = noise.simplex3(pt.x * 0.0022, pt.y * 0.0022, t);
      const angle = n * Math.PI * 2.5 + pt.phase * 0.2;
      const speed = 0.55;
      pt.x += Math.cos(angle) * speed;
      pt.y += Math.sin(angle) * speed;

      // Wrap with padding
      if (pt.x < -10) pt.x = w + 10;
      if (pt.x > w + 10) pt.x = -10;
      if (pt.y < -10) pt.y = h + 10;
      if (pt.y > h + 10) pt.y = -10;

      // Soft glowing trail line
      const opacity = 0.28 + 0.22 * Math.sin(t * 3 + pt.phase);
      ctx.strokeStyle = `rgba(186, 230, 253, ${opacity * 0.55})`;
      ctx.lineWidth = pt.r * 0.8;
      ctx.beginPath();
      ctx.moveTo(pt.px, pt.py);
      ctx.lineTo(pt.x, pt.y);
      ctx.stroke();

      // Particle head
      ctx.fillStyle = `rgba(224, 242, 254, ${opacity})`;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
    }

    raf = requestAnimationFrame(draw);
  }

  raf = requestAnimationFrame(draw);

  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      running = false;
      if (raf) cancelAnimationFrame(raf);
    } else {
      if (!running) {
        running = true;
        raf = requestAnimationFrame(draw);
      }
    }
  });
}

// ==========================================
// INIT
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  loadDB();
  lucide.createIcons();

  const yr = document.getElementById('year');
  if (yr) yr.textContent = new Date().getFullYear();

  document.getElementById('notif-btn').onclick = (e) => {
    e.stopPropagation();
    const menu = document.getElementById('notif-menu');
    menu.innerHTML = DB.appointments.slice(-3).map(a => `<div class="p-2 text-xs border-b">${a.treatment} — ${a.date}</div>`).join('') || '<p class="p-3 text-xs text-slate-400">No notifications</p>';
    menu.classList.toggle('hidden');
  };
  document.getElementById('profile-btn').onclick = (e) => {
    e.stopPropagation();
    document.getElementById('profile-menu').classList.toggle('hidden');
  };
  document.addEventListener('click', () => {
    document.getElementById('notif-menu').classList.add('hidden');
    document.getElementById('profile-menu').classList.add('hidden');
  });

  const saved = localStorage.getItem('peralta_roxas_user');
  if (saved) {
    const found = DB.users.find(u => u.username === saved);
    if (found) { currentUser = found; enterApp(); }
  }

  initFluidParticles();
});