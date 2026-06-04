/* ============================================================
   doctors.js  –  Doctors sahifasi uchun JavaScript
   CRUD: qo'shish, ko'rish, tahrirlash, o'chirish
   ============================================================ */

// Barcha doctorlar ro'yxati (filtrlash uchun xotirada saqlanadi)
let allDoctors = [];

// O'chirilishi kutilayotgan doctor ID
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

  await loadDoctors();
});

/* ----------------------------------------------------------
   Doctorlarni serverdan yuklash va jadvalga chiqarish
   ---------------------------------------------------------- */
async function loadDoctors() {
  try {
    allDoctors = await getDoctors();
    renderTable(allDoctors);
  } catch (err) {
    showToast('Doctorlarni yuklashda xato!', 'error');
    console.error(err);
  }
}

/* ----------------------------------------------------------
   Jadvalga ma'lumotlarni chiqarish
   ---------------------------------------------------------- */
function renderTable(doctors) {
  const tbody = document.getElementById('doctors-tbody');
  const admin = isAdmin();

  if (doctors.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6">
      <div class="empty-state">
        <div class="empty-icon">👨‍⚕️</div>
        <p>Doctor topilmadi</p>
      </div>
    </td></tr>`;
    return;
  }

  tbody.innerHTML = doctors.map((doc, i) => `
    <tr>
      <td>${i + 1}</td>
      <td><strong>${doc.fullName}</strong></td>
      <td>${doc.speciality}</td>
      <td>${doc.department}</td>
      <td>${doc.phone}</td>
      <td class="actions-cell admin-only">
        ${admin ? `
          <button class="btn btn-sm btn-edit" onclick="openEditModal('${doc.id}')">✏️ Tahrirlash</button>
          <button class="btn btn-sm btn-danger" onclick="openDeleteModal('${doc.id}')">🗑 O'chirish</button>
        ` : '—'}
      </td>
    </tr>
  `).join('');

  // Rol bo'yicha amallar ustunini ko'rsatish/yashirish
  applyRolePermissions();
}

/* ----------------------------------------------------------
   Qidirish filtri
   ---------------------------------------------------------- */
function filterDoctors() {
  const query = document.getElementById('search-input').value.toLowerCase();

  const filtered = allDoctors.filter(doc =>
    doc.fullName.toLowerCase().includes(query)   ||
    doc.speciality.toLowerCase().includes(query) ||
    doc.department.toLowerCase().includes(query)
  );

  renderTable(filtered);
}

/* ----------------------------------------------------------
   MODAL: Qo'shish
   ---------------------------------------------------------- */
function openAddModal() {
  // Maydonlarni tozalash
  document.getElementById('edit-id').value    = '';
  document.getElementById('f-fullName').value  = '';
  document.getElementById('f-speciality').value = '';
  document.getElementById('f-department').value = '';
  document.getElementById('f-phone').value     = '';

  document.getElementById('modal-title').textContent = 'Doctor qo\'shish';
  document.getElementById('doctor-modal').classList.add('open');
}

/* ----------------------------------------------------------
   MODAL: Tahrirlash
   ---------------------------------------------------------- */
async function openEditModal(id) {
  // Serverdan doctor ma'lumotlarini olish
  const doc = await getDoctorById(id);

  document.getElementById('edit-id').value      = doc.id;
  document.getElementById('f-fullName').value   = doc.fullName;
  document.getElementById('f-speciality').value = doc.speciality;
  document.getElementById('f-department').value = doc.department;
  document.getElementById('f-phone').value      = doc.phone;

  document.getElementById('modal-title').textContent = 'Doctor tahrirlash';
  document.getElementById('doctor-modal').classList.add('open');
}

/* ----------------------------------------------------------
   MODAL: Yopish
   ---------------------------------------------------------- */
function closeModal() {
  document.getElementById('doctor-modal').classList.remove('open');
}

/* ----------------------------------------------------------
   SAQLASH: Qo'shish yoki yangilash
   ---------------------------------------------------------- */
async function saveDoctor() {
  // Formadan ma'lumot olish
  const id         = document.getElementById('edit-id').value;
  const fullName   = document.getElementById('f-fullName').value.trim();
  const speciality = document.getElementById('f-speciality').value.trim();
  const department = document.getElementById('f-department').value.trim();
  const phone      = document.getElementById('f-phone').value.trim();

  // Validatsiya
  if (!fullName || !speciality || !department || !phone) {
    showToast('Barcha maydonlarni to\'ldiring!', 'error');
    return;
  }

  const data = { fullName, speciality, department, phone };

  try {
    if (id) {
      // Mavjud doctor yangilash (PUT)
      await updateDoctor(id, { id, ...data });
      showToast('Doctor muvaffaqiyatli yangilandi!', 'success');
    } else {
      // Yangi doctor qo'shish (POST)
      data.id = generateId('doc');
      await createDoctor(data);
      showToast('Yangi doctor qo\'shildi!', 'success');
    }

    closeModal();
    await loadDoctors(); // Jadvalni yangilash

  } catch (err) {
    showToast('Xato yuz berdi!', 'error');
    console.error(err);
  }
}

/* ----------------------------------------------------------
   O'CHIRISH MODAL
   ---------------------------------------------------------- */
function openDeleteModal(id) {
  pendingDeleteId = id;
  document.getElementById('delete-modal').classList.add('open');
}

function closeDeleteModal() {
  pendingDeleteId = null;
  document.getElementById('delete-modal').classList.remove('open');
}

/* ----------------------------------------------------------
   O'CHIRISHNI TASDIQLASH
   ---------------------------------------------------------- */
async function confirmDelete() {
  if (!pendingDeleteId) return;

  try {
    await deleteDoctor(pendingDeleteId);
    showToast('Doctor o\'chirildi!', 'success');
    closeDeleteModal();
    await loadDoctors();
  } catch (err) {
    showToast('O\'chirishda xato!', 'error');
    console.error(err);
  }
}
