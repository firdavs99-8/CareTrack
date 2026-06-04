/* ============================================================
   profile.js  –  Patient profil sahifasi uchun JavaScript
   URL dan ?id=xxx parametrini olib patient ko'rsatadi
   ---------------------------------------------------------- */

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

  // URL dan patient ID ni olish
  // masalan: profile.html?id=p1  →  patientId = "p1"
  const params    = new URLSearchParams(window.location.search);
  const patientId = params.get('id');

  if (!patientId) {
    showNotFound();
    return;
  }

  await loadProfile(patientId);
});

/* ----------------------------------------------------------
   Profil ma'lumotlarini yuklash
   ---------------------------------------------------------- */
async function loadProfile(patientId) {
  try {
    // Patient, doctor va diagnosislarni parallel yuklash
    const patient = await getPatientById(patientId);

    // Patient topilmadimi?
    if (!patient || !patient.id) {
      showNotFound();
      return;
    }

    // Doctor va diagnosislarni parallel yuklash
    const [doctor, diagnoses] = await Promise.all([
      getDoctorById(patient.doctorId),
      getDiagnosesByPatient(patientId)
    ]);

    // UI ga chiqarish
    renderPatientInfo(patient);
    renderDoctorInfo(doctor);
    renderDiagnoses(diagnoses);

    // Loading ni yashirish, content ni ko'rsatish
    document.getElementById('loading-state').style.display  = 'none';
    document.getElementById('profile-content').style.display = '';

  } catch (err) {
    showToast('Profil ma\'lumotlarini yuklashda xato!', 'error');
    showNotFound();
    console.error(err);
  }
}

/* ----------------------------------------------------------
   Patient ma'lumotlarini ko'rsatish
   ---------------------------------------------------------- */
function renderPatientInfo(patient) {
  // Sahifa sarlavhasi
  document.title = `${patient.fullName} – CareTrack Clinic`;

  // Avatar uchun jins belgisi
  const avatarEl = document.getElementById('profile-avatar');
  avatarEl.textContent = patient.gender === 'Female' ? '👩' : '👨';

  document.getElementById('profile-name').textContent     = patient.fullName;
  document.getElementById('profile-fullname').textContent = patient.fullName;
  document.getElementById('profile-age').textContent      = patient.age + ' yosh';
  document.getElementById('profile-gender').textContent   = patient.gender;
  document.getElementById('profile-phone').textContent    = patient.phone;
}

/* ----------------------------------------------------------
   Doctor ma'lumotlarini ko'rsatish
   ---------------------------------------------------------- */
function renderDoctorInfo(doctor) {
  const container = document.getElementById('doctor-info');

  if (!doctor || !doctor.id) {
    container.innerHTML = '<p style="color:var(--text-light);font-size:14px">Doctor biriktirilmagan</p>';
    return;
  }

  container.innerHTML = `
    <div style="display:flex;align-items:center;gap:14px">
      <div style="
        width:48px;height:48px;
        background:var(--accent);
        border-radius:50%;
        display:flex;align-items:center;justify-content:center;
        font-size:22px
      ">🩺</div>
      <div>
        <strong style="font-size:15px">${doctor.fullName}</strong>
        <div style="font-size:13px;color:var(--text-mid);margin-top:2px">
          ${doctor.speciality} · ${doctor.department}
        </div>
        <div style="font-size:13px;color:var(--text-light);margin-top:1px">
          ${doctor.phone}
        </div>
      </div>
    </div>
  `;
}

/* ----------------------------------------------------------
   Diagnosislar ro'yxatini ko'rsatish
   ---------------------------------------------------------- */
function renderDiagnoses(diagnoses) {
  const container = document.getElementById('diagnoses-list');
  const countEl   = document.getElementById('diagnosis-count');

  // Diagnosis sonini badge da ko'rsatish
  countEl.textContent = diagnoses.length + ' ta';

  if (diagnoses.length === 0) {
    container.innerHTML = `
      <div class="empty-state" style="padding:30px">
        <div class="empty-icon">📋</div>
        <p>Bu patient uchun diagnosis mavjud emas</p>
      </div>
    `;
    return;
  }

  // Sana bo'yicha yangi → eski tartibda saralash
  const sorted = [...diagnoses].sort((a, b) => new Date(b.date) - new Date(a.date));

  container.innerHTML = sorted.map(d => `
    <div style="
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      padding: 14px 16px;
      margin-bottom: 12px;
      transition: box-shadow 0.2s
    " onmouseover="this.style.boxShadow='var(--shadow)'"
       onmouseout="this.style.boxShadow='none'">

      <!-- Yuqori qator: ICD kod + Severity + Sana -->
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:8px">
        <div style="display:flex;align-items:center;gap:8px">
          <code style="
            background:var(--accent);
            padding:3px 8px;
            border-radius:4px;
            font-size:13px;
            color:var(--primary);
            font-weight:600
          ">${d.icdCode}</code>
          <span class="badge badge-${d.severity.toLowerCase()}">${d.severity}</span>
        </div>
        <span style="font-size:12px;color:var(--text-light)">📅 ${formatDate(d.date)}</span>
      </div>

      <!-- Tavsif -->
      <p style="font-size:14px;color:var(--text-dark);margin:0">${d.description}</p>

    </div>
  `).join('');
}

/* ----------------------------------------------------------
   Topilmadi holatini ko'rsatish
   ---------------------------------------------------------- */
function showNotFound() {
  document.getElementById('loading-state').style.display  = 'none';
  document.getElementById('profile-content').style.display = 'none';
  document.getElementById('not-found').style.display       = '';
}

/* ----------------------------------------------------------
   Sana formatlash
   ---------------------------------------------------------- */
function formatDate(dateStr) {
  if (!dateStr) return '—';
  const [y, m, d] = dateStr.split('-');
  return `${d}.${m}.${y}`;
}
