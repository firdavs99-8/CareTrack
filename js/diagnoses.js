/* ============================================================
   diagnoses.js  –  Diagnoses sahifasi uchun JavaScript
   CRUD + Severity filter + Date filter + Search
   ============================================================ */

let allDiagnoses = [];  // Barcha diagnosislar (filtrlash uchun)
let allPatients  = [];  // Patientlar (select uchun)
let pendingDeleteId = null;

/* ----------------------------------------------------------
   Sahifa yuklanishi
   ---------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', async () => {
  const user = requireAuth();
  if (!user) return;

  renderUserInfo();
  applyRolePermissions();
  setActiveNav();
  initSidebarToggle();

  await loadData();
});

/* ----------------------------------------------------------
   Ma'lumotlarni yuklash
   ---------------------------------------------------------- */
async function loadData() {
  try {
    [allDiagnoses, allPatients] = await Promise.all([
      getDiagnoses(),
      getPatients()
    ]);

    renderTable(allDiagnoses);
  } catch (err) {
    showToast('Ma\'lumotlarni yuklashda xato!', 'error');
    console.error(err);
  }
}

/* ----------------------------------------------------------
   Jadvalni render qilish
   ---------------------------------------------------------- */
function renderTable(diagnoses) {
  const tbody = document.getElementById('diagnoses-tbody');
  const admin = isAdmin();

  // Patient ID → Patient nomi lug'ati
  const patientsMap = {};
  allPatients.forEach(p => { patientsMap[p.id] = p.fullName; });

  if (diagnoses.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7">
      <div class="empty-state">
        <div class="empty-icon">📋</div>
        <p>Diagnosis topilmadi</p>
      </div>
    </td></tr>`;
    return;
  }

  tbody.innerHTML = diagnoses.map((d, i) => `
    <tr>
      <td>${i + 1}</td>
      <td>
        <a href="profile.html?id=${d.patientId}" style="color:var(--primary);font-weight:600">
          ${patientsMap[d.patientId] || 'Noma\'lum'}
        </a>
      </td>
      <td><code style="background:var(--accent);padding:2px 7px;border-radius:4px">${d.icdCode}</code></td>
      <td>${d.description}</td>
      <td><span class="badge badge-${d.severity.toLowerCase()}">${d.severity}</span></td>
      <td>${formatDate(d.date)}</td>
      <td class="actions-cell">
        <!-- Tahrirlash – hamma ko'ra oladi -->
        <button class="btn btn-sm btn-edit" onclick="openEditModal('${d.id}')">✏️</button>
        <!-- O'chirish – faqat admin -->
        ${admin ? `<button class="btn btn-sm btn-danger" onclick="openDeleteModal('${d.id}')">🗑</button>` : ''}
      </td>
    </tr>
  `).join('');
}

/* ----------------------------------------------------------
   Filtrlash funksiyasi
   Search + Severity + Date bir vaqtda ishlaydi
   ---------------------------------------------------------- */
function filterDiagnoses() {
  const searchQ  = document.getElementById('search-input').value.toLowerCase();
  const severity = document.getElementById('severity-filter').value;
  const date     = document.getElementById('date-filter').value;

  const filtered = allDiagnoses.filter(d => {
    // Matn qidiruv
    const matchText =
      d.icdCode.toLowerCase().includes(searchQ) ||
      d.description.toLowerCase().includes(searchQ);

    // Severity filter
    const matchSeverity = !severity || d.severity === severity;

    // Date filter
    const matchDate = !date || d.date === date;

    return matchText && matchSeverity && matchDate;
  });

  renderTable(filtered);
}

/* ----------------------------------------------------------
   Filtrlarni tozalash
   ---------------------------------------------------------- */
function clearFilters() {
  document.getElementById('search-input').value   = '';
  document.getElementById('severity-filter').value = '';
  document.getElementById('date-filter').value     = '';
  renderTable(allDiagnoses);
}

/* ----------------------------------------------------------
   Patient select ni to'ldirish
   ---------------------------------------------------------- */
function populatePatientSelect(selectedId = '') {
  const select = document.getElementById('f-patientId');

  select.innerHTML = `<option value="">— Patient tanlang —</option>` +
    allPatients.map(p => `
      <option value="${p.id}" ${p.id === selectedId ? 'selected' : ''}>
        ${p.fullName} (${p.age} yosh)
      </option>
    `).join('');
}

/* ----------------------------------------------------------
   MODAL: Qo'shish
   ---------------------------------------------------------- */
function openAddModal() {
  document.getElementById('edit-id').value      = '';
  document.getElementById('f-icdCode').value    = '';
  document.getElementById('f-description').value = '';
  document.getElementById('f-severity').value   = '';
  document.getElementById('f-date').value       = '';
  populatePatientSelect();

  document.getElementById('modal-title').textContent = 'Diagnosis qo\'shish';
  document.getElementById('diagnosis-modal').classList.add('open');
}

/* ----------------------------------------------------------
   MODAL: Tahrirlash
   ---------------------------------------------------------- */
async function openEditModal(id) {
  // Mahalliy massivdan topish (server so'rovi o'rniga)
  const d = allDiagnoses.find(x => x.id === id);
  if (!d) return;

  document.getElementById('edit-id').value        = d.id;
  document.getElementById('f-icdCode').value      = d.icdCode;
  document.getElementById('f-description').value  = d.description;
  document.getElementById('f-severity').value     = d.severity;
  document.getElementById('f-date').value         = d.date;
  populatePatientSelect(d.patientId);

  document.getElementById('modal-title').textContent = 'Diagnosis tahrirlash';
  document.getElementById('diagnosis-modal').classList.add('open');
}

function closeModal() {
  document.getElementById('diagnosis-modal').classList.remove('open');
}

/* ----------------------------------------------------------
   SAQLASH
   ---------------------------------------------------------- */
async function saveDiagnosis() {
  const id          = document.getElementById('edit-id').value;
  const patientId   = document.getElementById('f-patientId').value;
  const icdCode     = document.getElementById('f-icdCode').value.trim();
  const description = document.getElementById('f-description').value.trim();
  const severity    = document.getElementById('f-severity').value;
  const date        = document.getElementById('f-date').value;

  // Validatsiya
  if (!patientId || !icdCode || !description || !severity || !date) {
    showToast('Barcha maydonlarni to\'ldiring!', 'error');
    return;
  }

  const data = { patientId, icdCode, description, severity, date };

  try {
    if (id) {
      await updateDiagnosis(id, { id, ...data });
      showToast('Diagnosis yangilandi!', 'success');
    } else {
      data.id = generateId('dgn');
      await createDiagnosis(data);
      showToast('Yangi diagnosis qo\'shildi!', 'success');
    }

    closeModal();
    await loadData();
  } catch (err) {
    showToast('Xato yuz berdi!', 'error');
    console.error(err);
  }
}

/* ----------------------------------------------------------
   O'CHIRISH
   ---------------------------------------------------------- */
function openDeleteModal(id) {
  pendingDeleteId = id;
  document.getElementById('delete-modal').classList.add('open');
}

function closeDeleteModal() {
  pendingDeleteId = null;
  document.getElementById('delete-modal').classList.remove('open');
}

async function confirmDelete() {
  if (!pendingDeleteId) return;

  try {
    await deleteDiagnosis(pendingDeleteId);
    showToast('Diagnosis o\'chirildi!', 'success');
    closeDeleteModal();
    await loadData();
  } catch (err) {
    showToast('O\'chirishda xato!', 'error');
    console.error(err);
  }
}

/* ----------------------------------------------------------
   Sana formatlash
   ---------------------------------------------------------- */
function formatDate(dateStr) {
  if (!dateStr) return '—';
  const [y, m, d] = dateStr.split('-');
  return `${d}.${m}.${y}`;
}
