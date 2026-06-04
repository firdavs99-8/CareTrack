/* ============================================================
   api.js  –  JSON Server bilan barcha Fetch API so'rovlari
   Base URL: http://localhost:3000
   ============================================================ */

// JSON Server manzili – faqat shu joyda o'zgartirasiz
const BASE_URL = 'http://localhost:3000';

/* ----------------------------------------------------------
   DOCTORS endpointlari
   ---------------------------------------------------------- */

// Barcha doctorlarni olish (GET /doctors)
async function getDoctors() {
  const res = await fetch(`${BASE_URL}/doctors`);
  return res.json();
}

// Bitta doctorni ID bo'yicha olish (GET /doctors/:id)
async function getDoctorById(id) {
  const res = await fetch(`${BASE_URL}/doctors/${id}`);
  return res.json();
}

// Yangi doctor qo'shish (POST /doctors)
async function createDoctor(data) {
  const res = await fetch(`${BASE_URL}/doctors`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return res.json();
}

// Doctorni yangilash (PUT /doctors/:id)
async function updateDoctor(id, data) {
  const res = await fetch(`${BASE_URL}/doctors/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return res.json();
}

// Doctorni o'chirish (DELETE /doctors/:id)
async function deleteDoctor(id) {
  const res = await fetch(`${BASE_URL}/doctors/${id}`, {
    method: 'DELETE'
  });
  return res.ok; // true qaytaradi
}

/* ----------------------------------------------------------
   PATIENTS endpointlari
   ---------------------------------------------------------- */

// Barcha patientlarni olish
async function getPatients() {
  const res = await fetch(`${BASE_URL}/patients`);
  return res.json();
}

// Bitta patientni ID bo'yicha olish
async function getPatientById(id) {
  const res = await fetch(`${BASE_URL}/patients/${id}`);
  return res.json();
}

// Yangi patient qo'shish
async function createPatient(data) {
  const res = await fetch(`${BASE_URL}/patients`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return res.json();
}

// Patientni yangilash
async function updatePatient(id, data) {
  const res = await fetch(`${BASE_URL}/patients/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return res.json();
}

// Patientni o'chirish
async function deletePatient(id) {
  const res = await fetch(`${BASE_URL}/patients/${id}`, {
    method: 'DELETE'
  });
  return res.ok;
}

/* ----------------------------------------------------------
   DIAGNOSES endpointlari
   ---------------------------------------------------------- */

// Barcha diagnosislarni olish
async function getDiagnoses() {
  const res = await fetch(`${BASE_URL}/diagnoses`);
  return res.json();
}

// Bitta patientning diagnosislarini olish
async function getDiagnosesByPatient(patientId) {
  const res = await fetch(`${BASE_URL}/diagnoses?patientId=${patientId}`);
  return res.json();
}

// Yangi diagnosis qo'shish
async function createDiagnosis(data) {
  const res = await fetch(`${BASE_URL}/diagnoses`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return res.json();
}

// Diagnosisni yangilash
async function updateDiagnosis(id, data) {
  const res = await fetch(`${BASE_URL}/diagnoses/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return res.json();
}

// Diagnosisni o'chirish
async function deleteDiagnosis(id) {
  const res = await fetch(`${BASE_URL}/diagnoses/${id}`, {
    method: 'DELETE'
  });
  return res.ok;
}

/* ----------------------------------------------------------
   UTILITY FUNCTIONS
   ---------------------------------------------------------- */

// Noyob ID yaratish (UUID o'rniga oddiy random string)
function generateId(prefix) {
  return prefix + '_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
}
