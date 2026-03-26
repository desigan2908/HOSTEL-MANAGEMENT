/* ============================================================
   NestIQ — Hostel Management System
   script.js — All UI logic, API integration, state management
   ============================================================ */

const API = 'http://localhost:3000';

// ===== STATE =====
let allStudents = [];
let allWardens = [];
let allAdmins = [];
let roomView = 'grid';
let currentRoomFilter = 'all';

// Mock room data (since there's no /rooms endpoint)
const mockRooms = Array.from({ length: 48 }, (_, i) => ({
  number: 100 + i + 1,
  status: ['available', 'occupied', 'occupied', 'reserved'][Math.floor(Math.random() * 4)]
}));

// ===== INIT =====
window.addEventListener('DOMContentLoaded', () => {
  // Check if already logged in
  if (sessionStorage.getItem('nestiq_auth')) {
    showApp();
  }
});

// ===== AUTH =====
function handleLogin() {
  const user = document.getElementById('loginUsername').value.trim();
  const pass = document.getElementById('loginPassword').value.trim();

  if (!user || !pass) {
    showToast('Please fill in all fields', 'error');
    return;
  }

  const btn = document.querySelector('.btn-login');
  btn.innerHTML = '<div class="spinner" style="width:18px;height:18px;border-width:2px"></div> Signing in...';
  btn.disabled = true;

  setTimeout(() => {
    sessionStorage.setItem('nestiq_auth', user);
    showApp();
    btn.innerHTML = '<span>Sign In</span><i class="fa-solid fa-arrow-right"></i>';
    btn.disabled = false;
    showToast(`Welcome back, ${user}! 👋`, 'success');
  }, 1000);
}

function handleLogout() {
  sessionStorage.removeItem('nestiq_auth');
  document.getElementById('app').classList.add('hidden');
  document.getElementById('loginPage').classList.add('active');
  document.getElementById('loginUsername').value = '';
  document.getElementById('loginPassword').value = '';
}

function togglePassword() {
  const input = document.getElementById('loginPassword');
  const icon = document.getElementById('eyeIcon');
  if (input.type === 'password') {
    input.type = 'text';
    icon.className = 'fa-solid fa-eye-slash';
  } else {
    input.type = 'password';
    icon.className = 'fa-solid fa-eye';
  }
}

function showApp() {
  document.getElementById('loginPage').classList.remove('active');
  document.getElementById('app').classList.remove('hidden');
  navigate('dashboard');
  loadAllData();
}

// Allow Enter key on login
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && document.getElementById('loginPage').classList.contains('active')) {
    handleLogin();
  }
});

// ===== NAVIGATION =====
function navigate(page) {
  // Deactivate all pages and nav items
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

  // Activate selected
  const pageEl = document.getElementById(`page-${page}`);
  if (pageEl) pageEl.classList.add('active');

  const navEl = document.querySelector(`.nav-item[data-page="${page}"]`);
  if (navEl) navEl.classList.add('active');

  // Update breadcrumb
  const labels = { dashboard: 'Dashboard', students: 'Students', wardens: 'Wardens', rooms: 'Rooms', admin: 'Admin' };
  document.getElementById('breadcrumb').textContent = labels[page] || page;

  // Close sidebar on mobile
  if (window.innerWidth <= 900) {
    closeSidebar();
  }

  // Load page-specific data
  if (page === 'students') loadStudents();
  if (page === 'wardens') loadWardens();
  if (page === 'admin') loadAdmins();
  if (page === 'rooms') renderRooms();
}

// ===== SIDEBAR TOGGLE =====
function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebarOverlay');
  sidebar.classList.toggle('open');
  overlay.classList.toggle('open');
}

function closeSidebar() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sidebarOverlay').classList.remove('open');
}

// ===== THEME =====
function toggleTheme() {
  const html = document.documentElement;
  const icon = document.getElementById('themeIcon');
  if (html.dataset.theme === 'dark') {
    html.dataset.theme = 'light';
    icon.className = 'fa-solid fa-sun';
  } else {
    html.dataset.theme = 'dark';
    icon.className = 'fa-solid fa-moon';
  }
}

// ===== PROFILE DROPDOWN =====
function toggleProfileMenu() {
  document.getElementById('profileMenu').classList.toggle('open');
}
document.addEventListener('click', (e) => {
  if (!e.target.closest('.profile-drop')) {
    document.getElementById('profileMenu')?.classList.remove('open');
  }
});

// ===== API HELPERS =====
async function apiFetch(path, options = {}) {
  try {
    const res = await fetch(`${API}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    // Return mock data if API is offline
    console.warn(`API offline, using mock data for ${path}`);
    return null;
  }
}

// ===== MOCK DATA FALLBACKS =====
const mockStudents = [
  { _id: '1', name: 'Arjun Kumar', age: 21, roomNo: 204, department: 'CSE' },
  { _id: '2', name: 'Priya Sharma', age: 20, roomNo: 108, department: 'ECE' },
  { _id: '3', name: 'Rahul Singh', age: 22, roomNo: 312, department: 'MECH' },
  { _id: '4', name: 'Anjali Patel', age: 19, roomNo: 405, department: 'CIVIL' },
  { _id: '5', name: 'Vikram Nair', age: 23, roomNo: 201, department: 'MBA' },
  { _id: '6', name: 'Sneha Rao', age: 20, roomNo: 307, department: 'CSE' },
];
const mockWardens = [
  { _id: 'w1', name: 'Mr. Ramesh Kumar', phone: '+91 98765 43210', block: 'A Block' },
  { _id: 'w2', name: 'Mrs. Lakshmi Devi', phone: '+91 87654 32109', block: 'B Block' },
  { _id: 'w3', name: 'Mr. Suresh Babu', phone: '+91 76543 21098', block: 'C Block' },
];
const mockAdmins = [
  { _id: 'a1', username: 'admin', password: '***' },
  { _id: 'a2', username: 'hostelhead', password: '***' },
];

// ===== LOAD ALL DATA =====
async function loadAllData() {
  const [students, wardens] = await Promise.all([
    apiFetch('/students'),
    apiFetch('/wardens'),
  ]);

  allStudents = students || mockStudents;
  allWardens = wardens || mockWardens;

  // Update dashboard stats
  animateCount('totalStudents', allStudents.length);
  animateCount('totalWardens', allWardens.length);
  animateCount('availableRooms', mockRooms.filter(r => r.status === 'available').length);

  const pct = Math.round((allStudents.length / 60) * 100);
  document.getElementById('occPct').textContent = `${Math.min(pct, 99)}%`;
}

function animateCount(id, target) {
  const el = document.getElementById(id);
  if (!el) return;
  let current = 0;
  const step = Math.ceil(target / 20);
  const timer = setInterval(() => {
    current = Math.min(current + step, target);
    el.textContent = current;
    if (current >= target) clearInterval(timer);
  }, 40);
}

async function refreshData() {
  showToast('Refreshing data...', 'info');
  document.getElementById('totalStudents').textContent = '—';
  document.getElementById('totalWardens').textContent = '—';
  document.getElementById('availableRooms').textContent = '—';
  await loadAllData();
  showToast('Data refreshed!', 'success');
}

// ===== STUDENTS =====
async function loadStudents() {
  document.getElementById('studentsBody').innerHTML =
    '<tr><td colspan="6" class="loading-row"><div class="spinner"></div> Loading...</td></tr>';

  const data = await apiFetch('/students');
  allStudents = data || mockStudents;
  renderStudentTable(allStudents);
}

function renderStudentTable(students) {
  const tbody = document.getElementById('studentsBody');
  if (!students.length) {
    tbody.innerHTML = '<tr><td colspan="6" class="loading-row" style="color:var(--text-muted)"><i class="fa-solid fa-inbox" style="font-size:24px;display:block;margin-bottom:8px"></i>No students found</td></tr>';
    return;
  }
  tbody.innerHTML = students.map((s, i) => `
    <tr>
      <td><span style="color:var(--text-muted)">${i + 1}</span></td>
      <td>
        <div style="display:flex;align-items:center;gap:10px">
          <div style="width:32px;height:32px;border-radius:8px;background:linear-gradient(135deg,var(--accent-purple),#5a4fcf);
            display:flex;align-items:center;justify-content:center;font-family:var(--font-display);font-weight:700;color:#fff;font-size:12px;flex-shrink:0">
            ${s.name?.charAt(0) || '?'}
          </div>
          <span style="font-weight:500;color:var(--text-primary)">${s.name || 'Unknown'}</span>
        </div>
      </td>
      <td><span class="badge badge-success">${s.department || '—'}</span></td>
      <td><span style="font-family:var(--font-display);font-weight:700">#${s.roomNo || '—'}</span></td>
      <td>${s.age || '—'}</td>
      <td>
        <div class="action-btns">
          <button class="btn-action edit" title="Edit" onclick="editStudent('${s._id}')"><i class="fa-solid fa-pen"></i></button>
          <button class="btn-action del" title="Delete" onclick="deleteStudent('${s._id}')"><i class="fa-solid fa-trash"></i></button>
        </div>
      </td>
    </tr>
  `).join('');
}

function filterStudents() {
  const search = document.getElementById('studentSearch').value.toLowerCase();
  const dept = document.getElementById('deptFilter').value;
  const filtered = allStudents.filter(s => {
    const matchSearch = !search || s.name?.toLowerCase().includes(search) || String(s.roomNo).includes(search);
    const matchDept = !dept || s.department === dept;
    return matchSearch && matchDept;
  });
  renderStudentTable(filtered);
}

async function addStudent() {
  const name = document.getElementById('s_name').value.trim();
  const age = parseInt(document.getElementById('s_age').value);
  const roomNo = parseInt(document.getElementById('s_room').value);
  const department = document.getElementById('s_dept').value;

  if (!name || !age || !roomNo || !department) {
    showToast('Please fill in all fields', 'error'); return;
  }

  const btn = event.target;
  btn.innerHTML = '<div class="spinner" style="width:14px;height:14px;border-width:2px"></div> Saving...';
  btn.disabled = true;

  const body = { name, age, roomNo, department };
  const result = await apiFetch('/students', { method: 'POST', body: JSON.stringify(body) });

  const newStudent = result || { _id: Date.now().toString(), ...body };
  allStudents.push(newStudent);

  closeAllModals();
  renderStudentTable(allStudents);
  document.getElementById('s_name').value = '';
  document.getElementById('s_age').value = '';
  document.getElementById('s_room').value = '';
  document.getElementById('s_dept').value = '';
  animateCount('totalStudents', allStudents.length);

  btn.innerHTML = '<i class="fa-solid fa-check"></i> Save Student';
  btn.disabled = false;
  showToast(`Student "${name}" added successfully!`, 'success');
}

function editStudent(id) {
  showToast('Edit functionality coming soon!', 'info');
}

function deleteStudent(id) {
  if (!confirm('Are you sure you want to remove this student?')) return;
  allStudents = allStudents.filter(s => s._id !== id);
  renderStudentTable(allStudents);
  animateCount('totalStudents', allStudents.length);
  showToast('Student removed', 'success');
  apiFetch(`/students/${id}`, { method: 'DELETE' });
}

// ===== WARDENS =====
async function loadWardens() {
  document.getElementById('wardenGrid').innerHTML =
    '<div class="wcard-skeleton"></div><div class="wcard-skeleton"></div><div class="wcard-skeleton"></div>';

  const data = await apiFetch('/wardens');
  allWardens = data || mockWardens;

  setTimeout(() => renderWardenGrid(allWardens), 300);
}

function renderWardenGrid(wardens) {
  const grid = document.getElementById('wardenGrid');
  if (!wardens.length) {
    grid.innerHTML = '<div style="color:var(--text-muted);text-align:center;padding:40px;grid-column:1/-1">No wardens found</div>';
    return;
  }
  const colors = ['#6366f1', '#10b981', '#f59e0b', '#ec4899'];
  grid.innerHTML = wardens.map((w, i) => `
    <div class="warden-card" style="animation-delay:${i * 0.08}s">
      <div class="wc-avatar" style="background:linear-gradient(135deg, ${colors[i % 4]}, ${colors[(i+1) % 4]}66)">
        ${w.name?.charAt(0) || 'W'}
      </div>
      <h4>${w.name || 'Unknown'}</h4>
      <div class="wc-block"><i class="fa-solid fa-building"></i> ${w.block || 'Unassigned'}</div>
      <div class="wc-phone"><i class="fa-solid fa-phone"></i> ${w.phone || 'N/A'}</div>
      <div class="wc-actions">
        <button class="btn-outline" style="flex:1;font-size:12px" onclick="showToast('Edit coming soon!','info')">
          <i class="fa-solid fa-pen"></i> Edit
        </button>
        <button class="btn-action del" onclick="deleteWarden('${w._id}')">
          <i class="fa-solid fa-trash"></i>
        </button>
      </div>
    </div>
  `).join('');
}

async function addWarden() {
  const name = document.getElementById('w_name').value.trim();
  const phone = document.getElementById('w_phone').value.trim();
  const block = document.getElementById('w_block').value;

  if (!name || !phone || !block) {
    showToast('Please fill in all fields', 'error'); return;
  }

  const btn = event.target;
  btn.innerHTML = '<div class="spinner" style="width:14px;height:14px;border-width:2px"></div> Saving...';
  btn.disabled = true;

  const body = { name, phone, block };
  const result = await apiFetch('/wardens', { method: 'POST', body: JSON.stringify(body) });

  const newWarden = result || { _id: Date.now().toString(), ...body };
  allWardens.push(newWarden);

  closeAllModals();
  renderWardenGrid(allWardens);
  document.getElementById('w_name').value = '';
  document.getElementById('w_phone').value = '';
  document.getElementById('w_block').value = '';
  animateCount('totalWardens', allWardens.length);

  btn.innerHTML = '<i class="fa-solid fa-check"></i> Save Warden';
  btn.disabled = false;
  showToast(`Warden "${name}" added successfully!`, 'success');
}

function deleteWarden(id) {
  if (!confirm('Remove this warden?')) return;
  allWardens = allWardens.filter(w => w._id !== id);
  renderWardenGrid(allWardens);
  animateCount('totalWardens', allWardens.length);
  showToast('Warden removed', 'success');
  apiFetch(`/wardens/${id}`, { method: 'DELETE' });
}

// ===== ADMINS =====
async function loadAdmins() {
  document.getElementById('adminsBody').innerHTML =
    '<tr><td colspan="4" class="loading-row"><div class="spinner"></div> Loading...</td></tr>';

  const data = await apiFetch('/admins');
  allAdmins = data || mockAdmins;
  renderAdminTable(allAdmins);
}

function renderAdminTable(admins) {
  const tbody = document.getElementById('adminsBody');
  tbody.innerHTML = admins.map((a, i) => `
    <tr>
      <td><span style="color:var(--text-muted)">${i + 1}</span></td>
      <td>
        <div style="display:flex;align-items:center;gap:10px">
          <div style="width:32px;height:32px;border-radius:8px;background:linear-gradient(135deg,var(--accent-purple),#5a4fcf);
            display:flex;align-items:center;justify-content:center;font-family:var(--font-display);font-weight:700;color:#fff;font-size:12px">
            ${a.username?.charAt(0).toUpperCase() || 'A'}
          </div>
          <span style="font-weight:500;color:var(--text-primary)">${a.username || 'Unknown'}</span>
        </div>
      </td>
      <td><span class="badge badge-warning"><i class="fa-solid fa-star" style="font-size:9px"></i> Admin</span></td>
      <td>
        <div class="action-btns">
          <button class="btn-action edit" title="Edit" onclick="showToast('Edit coming soon!','info')"><i class="fa-solid fa-pen"></i></button>
          <button class="btn-action del" title="Delete" onclick="deleteAdmin('${a._id}')"><i class="fa-solid fa-trash"></i></button>
        </div>
      </td>
    </tr>
  `).join('');
}

async function addAdmin() {
  const username = document.getElementById('a_user').value.trim();
  const password = document.getElementById('a_pass').value.trim();

  if (!username || !password) {
    showToast('Please fill in all fields', 'error'); return;
  }
  if (password.length < 6) {
    showToast('Password must be at least 6 characters', 'error'); return;
  }

  const btn = event.target;
  btn.innerHTML = '<div class="spinner" style="width:14px;height:14px;border-width:2px"></div> Saving...';
  btn.disabled = true;

  const body = { username, password };
  const result = await apiFetch('/admins', { method: 'POST', body: JSON.stringify(body) });

  const newAdmin = result || { _id: Date.now().toString(), username };
  allAdmins.push(newAdmin);

  closeAllModals();
  renderAdminTable(allAdmins);
  document.getElementById('a_user').value = '';
  document.getElementById('a_pass').value = '';

  btn.innerHTML = '<i class="fa-solid fa-check"></i> Save Admin';
  btn.disabled = false;
  showToast(`Admin "${username}" created!`, 'success');
}

function deleteAdmin(id) {
  if (allAdmins.length <= 1) {
    showToast('Cannot delete the last admin!', 'error'); return;
  }
  if (!confirm('Remove this admin?')) return;
  allAdmins = allAdmins.filter(a => a._id !== id);
  renderAdminTable(allAdmins);
  showToast('Admin removed', 'success');
  apiFetch(`/admins/${id}`, { method: 'DELETE' });
}

// ===== ROOMS =====
function renderRooms() {
  const grid = document.getElementById('roomsGrid');
  const filtered = currentRoomFilter === 'all'
    ? mockRooms
    : mockRooms.filter(r => r.status === currentRoomFilter);

  const icons = { available: 'fa-door-open', occupied: 'fa-user', reserved: 'fa-clock' };

  grid.innerHTML = filtered.map(room => `
    <div class="room-cell ${room.status}" onclick="roomClick(${room.number}, '${room.status}')">
      <div class="room-num">${room.number}</div>
      <div class="room-status"><i class="fa-solid ${icons[room.status]}"></i> ${room.status.charAt(0).toUpperCase() + room.status.slice(1)}</div>
    </div>
  `).join('');
}

function filterRooms(filter, el) {
  currentRoomFilter = filter;
  document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
  el.classList.add('active');
  renderRooms();
}

function setRoomView(view) {
  roomView = view;
  document.getElementById('viewGrid').classList.toggle('active-view', view === 'grid');
  document.getElementById('viewList').classList.toggle('active-view', view === 'list');

  const grid = document.getElementById('roomsGrid');
  if (view === 'list') {
    grid.style.gridTemplateColumns = '1fr';
  } else {
    grid.style.gridTemplateColumns = 'repeat(auto-fill, minmax(130px, 1fr))';
  }
}

function roomClick(num, status) {
  if (status === 'available') {
    showToast(`Room ${num} is available — click Add Student to allocate`, 'info');
  } else if (status === 'occupied') {
    showToast(`Room ${num} is currently occupied`, 'info');
  } else {
    showToast(`Room ${num} is reserved`, 'info');
  }
}

// ===== MODALS =====
function openModal(id) {
  document.getElementById('modalBackdrop').classList.add('open');
  document.getElementById(id).classList.add('open');
}

function closeAllModals() {
  document.getElementById('modalBackdrop').classList.remove('open');
  document.querySelectorAll('.modal').forEach(m => m.classList.remove('open'));
}

// ===== TOAST =====
function showToast(message, type = 'info') {
  const icons = { success: 'fa-circle-check', error: 'fa-circle-xmark', info: 'fa-circle-info' };
  const container = document.getElementById('toastContainer');

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<i class="fa-solid ${icons[type]}"></i><span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('removing');
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}