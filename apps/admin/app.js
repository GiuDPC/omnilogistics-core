/**
 * OmniLogistics Admin Panel — Final
 * CRUD: delete users, delete/respond complaints
 * Only real data — no phantom fields
 */

const API_BASE = 'http://localhost:3000';
const THEME_KEY = 'omnilogistics-admin-theme';

let currentComplaintId = null;
let allTrips = [];
let allComplaints = [];
let allUsers = [];

// ===== Theme =====
function initTheme() {
  const saved = localStorage.getItem(THEME_KEY) || 'light';
  applyTheme(saved);
}
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem(THEME_KEY, theme);
  const sun = document.querySelector('.icon-sun');
  const moon = document.querySelector('.icon-moon');
  if (theme === 'dark') {
    sun.style.display = 'block';
    moon.style.display = 'none';
  } else {
    sun.style.display = 'none';
    moon.style.display = 'block';
  }
}
function toggleTheme() {
  const cur = document.documentElement.getAttribute('data-theme') || 'light';
  applyTheme(cur === 'dark' ? 'light' : 'dark');
}

// ===== Init =====
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  document
    .getElementById('theme-toggle')
    ?.addEventListener('click', toggleTheme);
  document.querySelectorAll('.nav-item').forEach((item) => {
    item.addEventListener('click', () => showSection(item.dataset.section));
  });
  document
    .getElementById('trips-search')
    ?.addEventListener('input', (e) => filterTrips(e.target.value));
  document
    .getElementById('users-search')
    ?.addEventListener('input', (e) => filterUsers(e.target.value));
  document
    .getElementById('users-role-filter')
    ?.addEventListener('change', () =>
      filterUsers(document.getElementById('users-search')?.value || ''),
    );
  document
    .getElementById('complaints-filter')
    ?.addEventListener('change', (e) => filterComplaints(e.target.value));
  updateTime();
  setInterval(updateTime, 60000);
  loadDashboard();
});

// ===== Navigation =====
function showSection(name) {
  document
    .querySelectorAll('.nav-item')
    .forEach((i) => i.classList.toggle('active', i.dataset.section === name));
  document
    .querySelectorAll('.section')
    .forEach((s) => s.classList.remove('active'));
  document.getElementById(`section-${name}`).classList.add('active');
  const info = {
    dashboard: ['Dashboard', 'Resumen general de la plataforma'],
    trips: ['Viajes', 'Gestión y seguimiento de viajes'],
    complaints: ['Quejas', 'Gestión de reportes'],
    users: ['Usuarios', 'Usuarios registrados'],
  };
  const [title, sub] = info[name] || ['Dashboard', ''];
  document.getElementById('page-title').textContent = title;
  document.getElementById('page-subtitle').textContent = sub;
  if (name === 'dashboard') loadDashboard();
  else if (name === 'trips') loadTrips();
  else if (name === 'complaints') loadComplaints();
  else if (name === 'users') loadUsers();
}

function updateTime() {
  document.getElementById('current-time').textContent =
    new Date().toLocaleDateString('es-ES', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
}

// ===== SweetAlert2 Helpers =====
function showSwal(config) {
  return Swal.fire({
    toast: false,
    position: 'center',
    showConfirmButton: true,
    confirmButtonColor: '#6366F1',
    ...config,
  });
}
async function confirmSwal(title, text) {
  const result = await showSwal({
    icon: 'warning',
    title,
    text,
    showCancelButton: true,
    confirmButtonText: 'Sí, eliminar',
    cancelButtonText: 'Cancelar',
  });
  return result.isConfirmed;
}

// ===== API =====
async function apiFetch(url) {
  const r = await fetch(`${API_BASE}${url}`, {
    headers: { 'Content-Type': 'application/json' },
  });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
}
async function apiPatch(url, body) {
  const r = await fetch(`${API_BASE}${url}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return r.json();
}
async function apiDelete(url) {
  const r = await fetch(`${API_BASE}${url}`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
  });
  return r.json();
}

// ===== Dashboard =====
async function loadDashboard() {
  try {
    const [stats, trips] = await Promise.all([
      apiFetch('/admin/stats'),
      apiFetch('/trips/all'),
    ]);
    document.getElementById('stat-trips').textContent = stats.totalTrips ?? 0;
    document.getElementById('stat-users').textContent = stats.totalUsers ?? 0;
    document.getElementById('stat-complaints').textContent =
      stats.totalComplaints ?? 0;
    document.getElementById('stat-revenue').textContent =
      `$${(stats.totalRevenue ?? 0).toFixed(2)}`;
    document.getElementById('stat-trips-subtitle').textContent =
      `${stats.totalTrips ?? 0} completados`;
    document.getElementById('stat-users-subtitle').textContent =
      `${stats.totalUsers ?? 0} registrados`;
    document.getElementById('stat-complaints-subtitle').textContent =
      `${stats.pendingComplaints ?? 0} pendientes`;
    document.getElementById('stat-revenue-subtitle').textContent =
      `$${(stats.totalRevenue ?? 0).toFixed(2)} total`;
    document.getElementById('stat-drivers').textContent =
      stats.totalDrivers ?? 0;
    document.getElementById('stat-passengers').textContent =
      stats.totalPassengers ?? 0;
    document.getElementById('stat-rating').textContent =
      `${(stats.avgRating ?? 0).toFixed(1)} ★`;
    renderRecentTrips(trips || []);
  } catch (e) {
    console.error('Dashboard error:', e);
  }
}

function renderRecentTrips(trips) {
  const tb = document.getElementById('recent-trips-body');
  if (!trips.length) {
    tb.innerHTML =
      '<tr><td colspan="6" class="loading">No hay viajes</td></tr>';
    return;
  }
  tb.innerHTML = trips
    .slice(0, 5)
    .map(
      (t) => `<tr>
    <td><code class="id-code">${sid(t.id)}</code></td>
    <td>${esc(t.originName)} → ${esc(t.destName)}</td>
    <td><span class="vehicle-badge vehicle-${t.vehicleType}">${t.vehicleType === 'moto' ? 'Moto' : 'Auto'}</span></td>
    <td class="price-tag">$${Number(t.price).toFixed(2)}</td>
    <td>${stars(t.rating)}</td>
    <td class="date-cell">${fmtDate(t.createdAt)}</td>
  </tr>`,
    )
    .join('');
}

// ===== Trips =====
async function loadTrips() {
  try {
    const t = await apiFetch('/trips/all');
    allTrips = t || [];
    renderTrips(allTrips);
  } catch (e) {
    console.error(e);
  }
}
function renderTrips(trips) {
  const tb = document.getElementById('trips-body');
  document.getElementById('trips-count').textContent = `${trips.length}`;
  if (!trips.length) {
    tb.innerHTML =
      '<tr><td colspan="11" class="loading">No hay viajes</td></tr>';
    return;
  }
  tb.innerHTML = trips
    .map(
      (t) => `<tr>
    <td><code class="id-code">${sid(t.id)}</code></td>
    <td>${esc(t.originName)}</td>
    <td>${esc(t.destName)}</td>
    <td><span class="vehicle-badge vehicle-${t.vehicleType}">${t.vehicleType === 'moto' ? 'Moto' : 'Auto'}</span></td>
    <td class="price-tag">$${Number(t.price).toFixed(2)}</td>
    <td>${esc(t.driverName)}</td>
    <td>${esc(t.user?.fullName || 'Anónimo')}</td>
    <td>${esc(t.user?.email || '-')}</td>
    <td><span class="status-badge status-${t.status || 'completed'}">${statusTextTrip(t.status)}</span></td>
    <td>${stars(t.rating)}</td>
    <td class="date-cell">${fmtDate(t.createdAt)}</td>
  </tr>`,
    )
    .join('');
}
function filterTrips(q) {
  q = q.toLowerCase();
  renderTrips(
    allTrips.filter(
      (t) =>
        t.originName?.toLowerCase().includes(q) ||
        t.destName?.toLowerCase().includes(q) ||
        t.driverName?.toLowerCase().includes(q),
    ),
  );
}

// ===== Complaints =====
async function loadComplaints() {
  try {
    const d = await apiFetch('/complaints');
    allComplaints = d.complaints || [];
    renderComplaints(allComplaints);
    updateComplaintSummary(allComplaints);
  } catch (e) {
    console.error(e);
  }
}
function updateComplaintSummary(cs) {
  document.getElementById('complaints-pending').textContent = cs.filter(
    (c) => c.status === 'pending',
  ).length;
  document.getElementById('complaints-review').textContent = cs.filter(
    (c) => c.status === 'reviewed',
  ).length;
  document.getElementById('complaints-resolved').textContent = cs.filter(
    (c) => c.status === 'resolved',
  ).length;
}
function renderComplaints(cs) {
  const tb = document.getElementById('complaints-body');
  document.getElementById('complaints-count').textContent = `${cs.length}`;
  if (!cs.length) {
    tb.innerHTML =
      '<tr><td colspan="6" class="loading">No hay quejas</td></tr>';
    return;
  }
  tb.innerHTML = cs
    .map(
      (c) => `<tr>
    <td><strong>${esc(c.passengerName || 'Anónimo')}</strong><br><span class="email-cell">${esc(c.passengerEmail || '')}</span></td>
    <td><div class="complaint-text">${esc(c.complaint)}</div></td>
    <td><span class="route-text">${esc(c.tripRoute || 'Sin viaje')}</span></td>
    <td><span class="status-badge status-${c.status}">${statusText(c.status)}</span></td>
    <td class="date-cell">${fmtDateS(c.createdAt)}</td>
    <td>
      <button class="btn btn-sm btn-outline" onclick="openComplaintModal('${c.id}')">Gestionar</button>
    </td>
  </tr>`,
    )
    .join('');
}
function filterComplaints(status) {
  const filtered =
    status === 'all'
      ? allComplaints
      : allComplaints.filter((c) => c.status === status);
  renderComplaints(filtered);
}

function openComplaintModal(id) {
  const c = allComplaints.find((x) => x.id === id);
  if (!c) return;
  currentComplaintId = id;
  document.getElementById('cm-passenger').textContent = c.passengerName
    ? `${c.passengerName} (${c.passengerEmail || ''})`
    : 'Anónimo';
  document.getElementById('cm-route').textContent =
    c.tripRoute || 'Sin viaje asociado';
  document.getElementById('cm-vehicle').textContent = c.vehicleType
    ? c.vehicleType === 'moto'
      ? 'Moto'
      : 'Auto'
    : '-';
  document.getElementById('cm-complaint').textContent = c.complaint;
  document.getElementById('cm-date').textContent = fmtDateFull(c.createdAt);
  const badge = document.getElementById('cm-status-badge');
  badge.className = `status-badge status-${c.status}`;
  badge.textContent = statusText(c.status);
  document.getElementById('cm-status').value = c.status;
  document.getElementById('cm-response').value = c.adminResponse || '';
  document.getElementById('complaint-modal').classList.add('active');
}
function closeModal() {
  document.getElementById('complaint-modal').classList.remove('active');
  currentComplaintId = null;
}
async function saveComplaint() {
  if (!currentComplaintId) return;
  const status = document.getElementById('cm-status').value;
  const adminResponse = document.getElementById('cm-response').value.trim();
  try {
    await apiPatch(`/complaints/${currentComplaintId}`, {
      status,
      adminResponse: adminResponse || undefined,
    });
    closeModal();
    loadComplaints();
    loadDashboard();
  } catch (e) {
    showSwal({
      icon: 'error',
      title: 'Error',
      text: 'Error al actualizar la queja',
    });
  }
}
async function deleteCurrentComplaint() {
  if (!currentComplaintId) return;
  const confirmed = await confirmSwal(
    '¿Eliminar esta queja?',
    'Esta acción no se puede deshacer',
  );
  if (!confirmed) return;
  try {
    await apiDelete(`/complaints/${currentComplaintId}`);
    closeModal();
    loadComplaints();
    loadDashboard();
  } catch (e) {
    showSwal({
      icon: 'error',
      title: 'Error',
      text: 'Error al eliminar la queja',
    });
  }
}

// ===== Users =====
async function loadUsers() {
  try {
    const u = await apiFetch('/admin/users');
    allUsers = u || [];
    renderUsers(allUsers);
  } catch (e) {
    console.error(e);
  }
}
function renderUsers(users) {
  const tb = document.getElementById('users-body');
  document.getElementById('users-count').textContent = `${users.length}`;
  if (!users.length) {
    tb.innerHTML =
      '<tr><td colspan="6" class="loading">No hay usuarios</td></tr>';
    return;
  }
  tb.innerHTML = users
    .map(
      (u) => `<tr>
    <td>
      <div class="user-cell user-cell-lg">
        <div class="user-avatar-mini">${initials(u.fullName)}</div>
        <div class="user-info">
          <span class="user-name">${esc(u.fullName)}</span>
          <span class="user-id">${sid(u.id)}</span>
        </div>
      </div>
    </td>
    <td class="email-cell">${esc(u.email)}</td>
    <td><span class="role-badge role-${u.role?.toLowerCase()}">${u.role === 'DRIVER' ? 'Conductor' : 'Pasajero'}</span></td>
    <td class="trips-count">${u._count?.trips ?? 0}</td>
    <td class="date-cell">${fmtDate(u.createdAt)}</td>
    <td>
      <button class="btn btn-sm btn-danger" onclick="deleteUser('${u.id}', '${esc(u.fullName)}')">Eliminar</button>
    </td>
  </tr>`,
    )
    .join('');
}
function filterUsers(q) {
  const role = document.getElementById('users-role-filter')?.value || 'all';
  q = q.toLowerCase();
  let f = allUsers.filter(
    (u) =>
      u.fullName?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q),
  );
  if (role !== 'all') f = f.filter((u) => u.role === role);
  renderUsers(f);
}
async function deleteUser(id, name) {
  const confirmed = await confirmSwal(
    `¿Eliminar al usuario "${name}"?`,
    'Se eliminarán todos sus viajes',
  );
  if (!confirmed) return;
  try {
    await apiDelete(`/admin/users/${id}`);
    loadUsers();
    loadDashboard();
  } catch (e) {
    showSwal({
      icon: 'error',
      title: 'Error',
      text: 'Error al eliminar el usuario',
    });
  }
}

// ===== Utilities =====
function sid(id) {
  return id?.length > 8 ? id.substring(0, 8) + '...' : id || '-';
}
function esc(s) {
  const d = document.createElement('div');
  d.textContent = s || '';
  return d.innerHTML;
}
function fmtDate(d) {
  if (!d) return '-';
  return new Date(d).toLocaleDateString('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}
function fmtDateS(d) {
  if (!d) return '-';
  return new Date(d).toLocaleDateString('es-ES', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}
function fmtDateFull(d) {
  if (!d) return '-';
  return new Date(d).toLocaleDateString('es-ES', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
function stars(r) {
  const n = Math.min(5, Math.max(0, Math.round(r || 0)));
  let h = '';
  for (let i = 0; i < 5; i++)
    h += `<span class="star ${i < n ? '' : 'empty'}">★</span>`;
  return h;
}
function statusText(s) {
  return (
    { pending: 'Pendiente', reviewed: 'En revisión', resolved: 'Resuelta' }[
      s
    ] || s
  );
}
function statusTextTrip(s) {
  return (
    { completed: 'Completado', cancelled: 'Cancelado', pending: 'Pendiente' }[
      s
    ] || 'Completado'
  );
}
function initials(name) {
  if (!name) return '?';
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .substring(0, 2);
}
