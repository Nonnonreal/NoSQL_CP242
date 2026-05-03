// =============================================================
// CourtConnect - Frontend Application (app.js)
// =============================================================
// ไฟล์นี้คือ JavaScript หลักสำหรับจัดการ Frontend ทั้งหมด
// รวมถึงการเรียก API, การแสดงผล UI, และการจัดการ State
// =============================================================

const API_BASE = '/api/fields';

// Sport type emoji mapping
const SPORT_EMOJI = {
  'ฟุตบอล': '⚽', 'บาสเกตบอล': '🏀', 'แบดมินตัน': '🏸',
  'เทนนิส': '🎾', 'วอลเลย์บอล': '🏐', 'ว่ายน้ำ': '🏊'
};

// ============================================
// State Management
// ============================================
let allFields = [];
let currentSection = 'dashboard';
let editingId = null;

// ============================================
// Initialization
// ============================================
document.addEventListener('DOMContentLoaded', () => {
  lucide.createIcons();
  setupNavigation();
  setupSearch();
  setupMobileMenu();
  checkConnection();
  loadFields();
});

// ============================================
// Navigation
// ============================================
function setupNavigation() {
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      navigateTo(item.dataset.section);
    });
  });
}

function navigateTo(section) {
  currentSection = section;
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  const nav = document.querySelector(`[data-section="${section}"]`);
  if (nav) nav.classList.add('active');

  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  const sec = document.getElementById(`section-${section}`);
  if (sec) sec.classList.add('active');

  const titles = {
    'dashboard': ['แดชบอร์ด', 'ภาพรวมระบบจัดการสนามกีฬา'],
    'fields': ['สนามกีฬาทั้งหมด', 'จัดการข้อมูลสนามกีฬาในระบบ'],
    'add-field': [editingId ? 'แก้ไขสนามกีฬา' : 'เพิ่มสนามกีฬาใหม่', editingId ? 'แก้ไขข้อมูลสนามกีฬาที่เลือก' : 'กรอกข้อมูลสนามกีฬาใหม่เข้าสู่ระบบ']
  };
  const [t, s] = titles[section] || ['', ''];
  document.getElementById('page-title').textContent = t;
  document.getElementById('page-subtitle').textContent = s;

  if (section === 'fields') renderAllFields();
  if (section === 'dashboard') renderDashboard();
  if (section === 'add-field' && !editingId) resetForm();

  // Close mobile sidebar
  document.getElementById('sidebar').classList.remove('open');
}

function setupMobileMenu() {
  document.getElementById('menu-toggle').addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('open');
  });
}

// ============================================
// API Calls
// ============================================
async function checkConnection() {
  const dot = document.querySelector('.status-dot');
  const text = document.querySelector('.status-text');
  try {
    const res = await fetch('/api/health');
    if (res.ok) {
      dot.className = 'status-dot connected';
      text.textContent = 'เชื่อมต่อแล้ว';
    }
  } catch {
    dot.className = 'status-dot error';
    text.textContent = 'ไม่สามารถเชื่อมต่อได้';
  }
}

async function loadFields() {
  try {
    const res = await fetch(API_BASE);
    const data = await res.json();
    if (data.success) {
      allFields = data.data;
      renderDashboard();
      renderAllFields();
    }
  } catch (err) {
    showToast('ไม่สามารถโหลดข้อมูลได้', 'error');
  }
}

async function createField(fieldData) {
  try {
    const res = await fetch(API_BASE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(fieldData)
    });
    const data = await res.json();
    if (data.success) {
      showToast(data.message, 'success');
      await loadFields();
      resetForm();
      navigateTo('fields');
    } else {
      showToast(data.message, 'error');
    }
  } catch { showToast('เกิดข้อผิดพลาดในการเพิ่มข้อมูล', 'error'); }
}

async function updateField(id, fieldData) {
  try {
    const res = await fetch(`${API_BASE}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(fieldData)
    });
    const data = await res.json();
    if (data.success) {
      showToast(data.message, 'success');
      await loadFields();
      resetForm();
      navigateTo('fields');
    } else {
      showToast(data.message, 'error');
    }
  } catch { showToast('เกิดข้อผิดพลาดในการแก้ไขข้อมูล', 'error'); }
}

async function deleteField(id) {
  try {
    const res = await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (data.success) {
      showToast(data.message, 'success');
      closeModal();
      await loadFields();
    } else {
      showToast(data.message, 'error');
    }
  } catch { showToast('เกิดข้อผิดพลาดในการลบข้อมูล', 'error'); }
}

// ============================================
// Rendering
// ============================================
function renderDashboard() {
  const available = allFields.filter(f => f.isAvailable).length;
  const unavailable = allFields.filter(f => !f.isAvailable).length;
  const types = new Set(allFields.map(f => f.sportType)).size;

  document.getElementById('stat-total-value').textContent = allFields.length;
  document.getElementById('stat-available-value').textContent = available;
  document.getElementById('stat-unavailable-value').textContent = unavailable;
  document.getElementById('stat-types-value').textContent = types;

  const grid = document.getElementById('recent-fields-grid');
  const recent = allFields.slice(0, 3);
  if (recent.length === 0) {
    grid.innerHTML = '<div class="empty-state"><h4>ยังไม่มีข้อมูลสนามกีฬา</h4><p>เริ่มต้นด้วยการเพิ่มสนามกีฬาใหม่</p></div>';
  } else {
    grid.innerHTML = recent.map(f => createFieldCard(f)).join('');
  }
  lucide.createIcons();
}

function renderAllFields() {
  const grid = document.getElementById('all-fields-grid');
  let filtered = [...allFields];

  const search = document.getElementById('search-input')?.value.toLowerCase();
  const sportFilter = document.getElementById('filter-sport')?.value;
  const statusFilter = document.getElementById('filter-status')?.value;

  if (search) filtered = filtered.filter(f => f.name.toLowerCase().includes(search));
  if (sportFilter) filtered = filtered.filter(f => f.sportType === sportFilter);
  if (statusFilter !== '' && statusFilter !== undefined) {
    filtered = filtered.filter(f => String(f.isAvailable) === statusFilter);
  }

  if (filtered.length === 0) {
    grid.innerHTML = '<div class="empty-state"><h4>ไม่พบข้อมูลสนามกีฬา</h4><p>ลองเปลี่ยนตัวกรองหรือเพิ่มสนามกีฬาใหม่</p></div>';
  } else {
    grid.innerHTML = filtered.map(f => createFieldCard(f)).join('');
  }
  lucide.createIcons();
}

function createFieldCard(field) {
  const emoji = SPORT_EMOJI[field.sportType] || '🏟️';
  const statusClass = field.isAvailable ? 'available' : 'unavailable';
  const statusText = field.isAvailable ? 'พร้อมใช้งาน' : 'ปิดปรับปรุง';
  return `
    <div class="field-card">
      <div class="field-card-header">
        <span class="field-sport-icon">${emoji}</span>
        <span class="field-card-status ${statusClass}">${statusText}</span>
      </div>
      <div class="field-card-body">
        <h4>${escapeHtml(field.name)}</h4>
        <span class="field-sport-tag">${emoji} ${escapeHtml(field.sportType)}</span>
        <div class="field-card-meta">
          ${field.location ? `<span><i data-lucide="navigation"></i>${escapeHtml(field.location)}</span>` : ''}
          ${field.capacity ? `<span><i data-lucide="users"></i>ความจุ ${field.capacity} คน</span>` : ''}
        </div>
      </div>
      <div class="field-card-footer">
        <span class="field-price">฿${field.pricePerHour.toLocaleString()} <small>/ชม.</small></span>
        <div class="field-actions">
          <button class="btn-icon view" onclick="viewField('${field._id}')" title="ดูรายละเอียด"><i data-lucide="eye"></i></button>
          <button class="btn-icon edit" onclick="editField('${field._id}')" title="แก้ไข"><i data-lucide="pencil"></i></button>
          <button class="btn-icon delete" onclick="confirmDelete('${field._id}', '${escapeHtml(field.name)}')" title="ลบ"><i data-lucide="trash-2"></i></button>
        </div>
      </div>
    </div>`;
}

// ============================================
// Search & Filters
// ============================================
function setupSearch() {
  const searchInput = document.getElementById('search-input');
  const sportFilter = document.getElementById('filter-sport');
  const statusFilter = document.getElementById('filter-status');
  let debounce;
  if (searchInput) searchInput.addEventListener('input', () => { clearTimeout(debounce); debounce = setTimeout(renderAllFields, 300); });
  if (sportFilter) sportFilter.addEventListener('change', renderAllFields);
  if (statusFilter) statusFilter.addEventListener('change', renderAllFields);
}

// ============================================
// Form Handling
// ============================================
function handleFormSubmit(e) {
  e.preventDefault();
  const fieldData = {
    name: document.getElementById('field-name').value,
    sportType: document.getElementById('field-sport-type').value,
    pricePerHour: Number(document.getElementById('field-price').value),
    capacity: Number(document.getElementById('field-capacity').value) || 0,
    location: document.getElementById('field-location').value,
    isAvailable: document.getElementById('field-available').value === 'true',
    description: document.getElementById('field-description').value
  };
  if (editingId) {
    updateField(editingId, fieldData);
  } else {
    createField(fieldData);
  }
}

function editField(id) {
  const field = allFields.find(f => f._id === id);
  if (!field) return;
  editingId = id;
  document.getElementById('field-id').value = id;
  document.getElementById('field-name').value = field.name;
  document.getElementById('field-sport-type').value = field.sportType;
  document.getElementById('field-price').value = field.pricePerHour;
  document.getElementById('field-capacity').value = field.capacity || '';
  document.getElementById('field-location').value = field.location || '';
  document.getElementById('field-available').value = String(field.isAvailable);
  document.getElementById('field-description').value = field.description || '';
  document.getElementById('form-title').innerHTML = '<i data-lucide="edit"></i> แก้ไขสนามกีฬา';
  document.getElementById('form-submit-text').textContent = 'อัปเดตข้อมูล';
  navigateTo('add-field');
  lucide.createIcons();
}

function resetForm() {
  editingId = null;
  document.getElementById('field-form').reset();
  document.getElementById('field-id').value = '';
  document.getElementById('form-title').innerHTML = '<i data-lucide="plus-circle"></i> เพิ่มสนามกีฬาใหม่';
  document.getElementById('form-submit-text').textContent = 'บันทึกข้อมูล';
  lucide.createIcons();
}

// ============================================
// Modal
// ============================================
function viewField(id) {
  const field = allFields.find(f => f._id === id);
  if (!field) return;
  const emoji = SPORT_EMOJI[field.sportType] || '🏟️';
  document.getElementById('modal-title').textContent = field.name;
  document.getElementById('modal-body').innerHTML = `
    <div class="detail-grid">
      <div class="detail-row"><span class="detail-label">ประเภทกีฬา</span><span class="detail-value">${emoji} ${escapeHtml(field.sportType)}</span></div>
      <div class="detail-row"><span class="detail-label">ราคาต่อชั่วโมง</span><span class="detail-value" style="color:var(--accent-green)">฿${field.pricePerHour.toLocaleString()}</span></div>
      <div class="detail-row"><span class="detail-label">สถานะ</span><span class="detail-value">${field.isAvailable ? '✅ พร้อมใช้งาน' : '🔧 ปิดปรับปรุง'}</span></div>
      <div class="detail-row"><span class="detail-label">ตำแหน่ง</span><span class="detail-value">${escapeHtml(field.location || '-')}</span></div>
      <div class="detail-row"><span class="detail-label">ความจุ</span><span class="detail-value">${field.capacity || '-'} คน</span></div>
      <div class="detail-row"><span class="detail-label">รายละเอียด</span><span class="detail-value">${escapeHtml(field.description || '-')}</span></div>
      <div class="detail-row"><span class="detail-label">ID</span><span class="detail-value" style="font-size:0.7rem;color:var(--text-muted)">${field._id}</span></div>
    </div>`;
  document.getElementById('modal-footer').innerHTML = `
    <button class="btn btn-ghost" onclick="closeModal()">ปิด</button>
    <button class="btn btn-primary" onclick="editField('${field._id}');closeModal()"><i data-lucide="pencil"></i> แก้ไข</button>`;
  document.getElementById('modal-overlay').classList.add('active');
  lucide.createIcons();
}

function confirmDelete(id, name) {
  document.getElementById('modal-title').textContent = 'ยืนยันการลบ';
  document.getElementById('modal-body').innerHTML = `<p style="text-align:center;padding:12px 0;">คุณต้องการลบ <strong>"${escapeHtml(name)}"</strong> หรือไม่?<br><small style="color:var(--text-muted)">การดำเนินการนี้ไม่สามารถย้อนกลับได้</small></p>`;
  document.getElementById('modal-footer').innerHTML = `
    <button class="btn btn-ghost" onclick="closeModal()">ยกเลิก</button>
    <button class="btn btn-danger" onclick="deleteField('${id}')"><i data-lucide="trash-2"></i> ลบข้อมูล</button>`;
  document.getElementById('modal-overlay').classList.add('active');
  lucide.createIcons();
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('active');
}

// Close modal on overlay click
document.getElementById('modal-overlay')?.addEventListener('click', (e) => {
  if (e.target === e.currentTarget) closeModal();
});

// ============================================
// Toast Notifications
// ============================================
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const icons = { success: 'check-circle', error: 'alert-circle', info: 'info' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<i data-lucide="${icons[type] || 'info'}"></i><span>${message}</span>`;
  container.appendChild(toast);
  lucide.createIcons();
  setTimeout(() => { toast.classList.add('removing'); setTimeout(() => toast.remove(), 300); }, 3500);
}

// ============================================
// Utilities
// ============================================
function escapeHtml(str) {
  if (!str) return '';
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
