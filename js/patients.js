/* ============================================================
   patients.js  –  Patients sahifasi uchun JavaScript
   CRUD amallari + Doctor birishtirish + Qidirish
   ============================================================ */

let allPatients = [];  // Barcha patientlar (qidirish uchun)
let allDoctors  = [];  // Doctorlar ro'yxati (select uchun)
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
   Barcha kerakli ma'lumotlarni yuklash
   ---------------------------------------------------------- */
async function loadData() {
  try {
    // Patients va doctors parallel yuklanadi
    [allPatients, allDoctors] = await Promise.all([
      getPatients(),
      getDoctors()
    ]);

    renderTable(allPatients);
  } catch (err) {
    showToast('Ma\'lumotlarni yuklashda xato!', 'error');
    console.error(err);
  }
}

/* ----------------------------------------------------------
   Jadvalni render qilish
   doctorsMap – tezkor qidirish uchun doctorlar lug'ati
   ---------------------------------------------------------- */
function renderTable(patients) {
  const tbody = document.getElementById('patients-tbody');
  const admin = isAdmin();

  // Doctor ID → Doctor nomi lug'ati
  const doctorsMap = {};
  allDoctors.forEach(d => { doctorsMap[d.id] = d.fullName; });

  if (patients.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7">
      <div class="empty-state">
        <div class="empty-icon">🧑‍🤝‍🧑</div>
        <p>Patient topilmadi</p>
      </div>
    </td></tr>`;
    return;
  }

  tbody.innerHTML = patients.map((p, i) => `
    <tr>
      <td>${i + 1}</td>
      <td><strong>${p.fullName}</strong></td>
      <td>${p.age} yosh</td>
      <td>${p.gender}</td>
      <td>${p.phone}</td>
      <td>${doctorsMap[p.doctorId] || '<span style="color:var(--text-light)">Biriktirilmagan</span>'}</td>
      <td class="actions-cell">
        <!-- Profil ko'rish – hamma ko'ra oladi -->
        <a href="profile.html?id=${p.id}">
          <button class="btn btn-sm btn-view">👁 Profil</button>
        </a>
        <!-- Tahrirlash – hamma ko'ra oladi (clinician ham) -->
        <button class="btn btn-sm btn-edit" onclick="openEditModal('${p.id}')">✏️</button>
        <!-- O'chirish – faqat admin -->
        ${admin ? `<button class="btn btn-sm btn-danger" onclick="openDeleteModal('${p.id}')">🗑</button>` : ''}
      </td>
    </tr>
  `).join('');
}

/* ----------------------------------------------------------
   Qidirish
   ---------------------------------------------------------- */
function filterPatients() {
  const q = document.getElementById('search-input').value.toLowerCase();

  const filtered = allPatients.filter(p =>
    p.fullName.toLowerCase().includes(q) ||
    p.phone.toLowerCase().includes(q)
  );

  renderTable(filtered);
}

/* ----------------------------------------------------------
   Doctor select ni to'ldirish
   ---------------------------------------------------------- */
function populateDoctorSelect(selectedId = '') {
  const select = document.getElementById('f-doctorId');

  select.innerHTML = `<option value="">— Doctor tanlang —</option>` +
    allDoctors.map(d => `
      <option value="${d.id}" ${d.id === selectedId ? 'selected' : ''}>
        ${d.fullName} – ${d.speciality}
      </option>
    `).join('');
}

/* ----------------------------------------------------------
   MODAL: Qo'shish
   ---------------------------------------------------------- */
function openAddModal() {
  // Maydonlarni tozalash
  document.getElementById('edit-id').value   = '';
  document.getElementById('f-fullName').value = '';
  document.getElementById('f-age').value      = '';
  document.getElementById('f-gender').value   = '';
  document.getElementById('f-phone').value    = '';
  populateDoctorSelect();

  document.getElementById('modal-title').textContent = 'Patient qo\'shish';
  document.getElementById('patient-modal').classList.add('open');
}

/* ----------------------------------------------------------
   MODAL: Tahrirlash
   ---------------------------------------------------------- */
async function openEditModal(id) {
  const p = await getPatientById(id);

  document.getElementById('edit-id').value    = p.id;
  document.getElementById('f-fullName').value = p.fullName;
  document.getElementById('f-age').value      = p.age;
  document.getElementById('f-gender').value   = p.gender;
  document.getElementById('f-phone').value    = p.phone;
  populateDoctorSelect(p.doctorId);

  document.getElementById('modal-title').textContent = 'Patient tahrirlash';
  document.getElementById('patient-modal').classList.add('open');
}

function closeModal() {
  document.getElementById('patient-modal').classList.remove('open');
}

/* ----------------------------------------------------------
   SAQLASH
   ---------------------------------------------------------- */
async function savePatient() {
  const id       = document.getElementById('edit-id').value;
  const fullName = document.getElementById('f-fullName').value.trim();
  const age      = parseInt(document.getElementById('f-age').value);
  const gender   = document.getElementById('f-gender').value;
  const phone    = document.getElementById('f-phone').value.trim();
  const doctorId = document.getElementById('f-doctorId').value;

  // Validatsiya
  if (!fullName || !age || !gender || !phone || !doctorId) {
    showToast('Barcha maydonlarni to\'ldiring!', 'error');
    return;
  }

  if (age < 0 || age > 150) {
    showToast('Yosh 0-150 oralig\'ida bo\'lishi kerak!', 'error');
    return;
  }

  const data = { fullName, age, gender, phone, doctorId };

  try {
    if (id) {
      await updatePatient(id, { id, ...data });
      showToast('Patient yangilandi!', 'success');
    } else {
      data.id = generateId('pat');
      await createPatient(data);
      showToast('Yangi patient qo\'shildi!', 'success');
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
    await deletePatient(pendingDeleteId);
    showToast('Patient o\'chirildi!', 'success');
    closeDeleteModal();
    await loadData();
  } catch (err) {
    showToast('O\'chirishda xato!', 'error');
    console.error(err);
  }
}
