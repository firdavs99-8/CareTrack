/* ============================================================
   dashboard.js  –  Dashboard sahifasi uchun JavaScript
   Stat kartalar va so'nggi ma'lumotlarni ko'rsatadi
   ============================================================ */

// Sahifa yuklanishi bilan ishlaydi
document.addEventListener('DOMContentLoaded', async () => {

  // Autentifikatsiyani tekshirish
  const user = requireAuth();
  if (!user) return; // requireAuth yo'naltiradi

  // Sidebar ma'lumotlarini ko'rsatish
  renderUserInfo();
  applyRolePermissions();
  setActiveNav();
  initSidebarToggle();

  // Ma'lumotlarni yuklash
  await loadDashboardData();
});

/* ----------------------------------------------------------
   Dashboard ma'lumotlarini yuklash
   ---------------------------------------------------------- */
async function loadDashboardData() {
  try {
    // Barcha ma'lumotlarni parallel yuklash (tezroq)
    const [doctors, patients, diagnoses] = await Promise.all([
      getDoctors(),
      getPatients(),
      getDiagnoses()
    ]);

    // Stat kartalarni yangilash
    document.getElementById('total-doctors').textContent   = doctors.length;
    document.getElementById('total-patients').textContent  = patients.length;
    document.getElementById('total-diagnoses').textContent = diagnoses.length;

    // So'nggi 5 ta patientni ko'rsatish
    renderRecentPatients(patients.slice(-5).reverse());

    // So'nggi 5 ta diagnosisni ko'rsatish
    renderRecentDiagnoses(diagnoses.slice(-5).reverse());

  } catch (err) {
    showToast('Ma\'lumotlarni yuklashda xato yuz berdi!', 'error');
    console.error('Dashboard error:', err);
  }
}

/* ----------------------------------------------------------
   So'nggi patientlarni jadvalga chiqarish
   ---------------------------------------------------------- */
function renderRecentPatients(patients) {
  const tbody = document.getElementById('recent-patients-body');

  if (patients.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5">
      <div class="empty-state"><p>Patientlar mavjud emas</p></div>
    </td></tr>`;
    return;
  }

  tbody.innerHTML = patients.map(p => `
    <tr>
      <td><strong>${p.fullName}</strong></td>
      <td>${p.age} yosh</td>
      <td>${p.gender}</td>
      <td>${p.phone}</td>
      <td>
        <a href="profile.html?id=${p.id}">
          <button class="btn btn-sm btn-view">👁 Ko'rish</button>
        </a>
      </td>
    </tr>
  `).join('');
}

/* ----------------------------------------------------------
   So'nggi diagnosislarni jadvalga chiqarish
   ---------------------------------------------------------- */
function renderRecentDiagnoses(diagnoses) {
  const tbody = document.getElementById('recent-diagnoses-body');

  if (diagnoses.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4">
      <div class="empty-state"><p>Diagnosislar mavjud emas</p></div>
    </td></tr>`;
    return;
  }

  tbody.innerHTML = diagnoses.map(d => `
    <tr>
      <td><code>${d.icdCode}</code></td>
      <td>${d.description}</td>
      <td><span class="badge badge-${d.severity.toLowerCase()}">${d.severity}</span></td>
      <td>${formatDate(d.date)}</td>
    </tr>
  `).join('');
}

/* ----------------------------------------------------------
   Sanani formatlash  (2024-01-15  →  15.01.2024)
   ---------------------------------------------------------- */
function formatDate(dateStr) {
  if (!dateStr) return '—';
  const [y, m, d] = dateStr.split('-');
  return `${d}.${m}.${y}`;
}
