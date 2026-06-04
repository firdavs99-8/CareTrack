/* ============================================================
   auth.js  –  Login, logout va sessiyani boshqarish
   localStorage yordamida oddiy autentifikatsiya
   ============================================================ */

// Foydalanuvchilar ro'yxati (oddiy yondashuv – real loyihada server tomonida bo'ladi)
const USERS = [
  {
    username: 'admin',
    password: 'admin123',
    role: 'admin',        // admin: barcha CRUD amallar
    displayName: 'Administrator'
  },
  {
    username: 'clinician',
    password: 'clinic123',
    role: 'clinician',    // clinician: faqat ko'rish va yangilash
    displayName: 'Dr. Clinician'
  }
];

/* ----------------------------------------------------------
   Login funksiyasi
   username va password tekshiradi
   Muvaffaqiyatli bo'lsa, localStorage ga saqlaydi
   ---------------------------------------------------------- */
function login(username, password) {
  // Foydalanuvchini topish
  const user = USERS.find(
    u => u.username === username && u.password === password
  );

  if (!user) {
    return false; // Noto'g'ri ma'lumotlar
  }

  // Sessiyaga saqlash (role va displayName)
  const session = {
    username: user.username,
    role: user.role,
    displayName: user.displayName
  };

  localStorage.setItem('caretrack_user', JSON.stringify(session));
  return true;
}

/* ----------------------------------------------------------
   Joriy foydalanuvchini olish
   ---------------------------------------------------------- */
function getCurrentUser() {
  const raw = localStorage.getItem('caretrack_user');
  if (!raw) return null;
  return JSON.parse(raw);
}

/* ----------------------------------------------------------
   Logout – sessiyani o'chirish
   ---------------------------------------------------------- */
function logout() {
  localStorage.removeItem('caretrack_user');
  window.location.href = 'index.html';
}

/* ----------------------------------------------------------
   Himoyalangan sahifalarni tekshirish
   Login qilinmagan bo'lsa, login sahifasiga yo'naltirish
   ---------------------------------------------------------- */
function requireAuth() {
  const user = getCurrentUser();
  if (!user) {
    window.location.href = 'index.html';
    return null;
  }
  return user;
}

/* ----------------------------------------------------------
   Sidebar da foydalanuvchi ma'lumotlarini ko'rsatish
   ---------------------------------------------------------- */
function renderUserInfo() {
  const user = getCurrentUser();
  if (!user) return;

  // Avatar harfi (ismning birinchi harfi)
  const avatarEl = document.getElementById('user-avatar');
  const nameEl   = document.getElementById('user-name');
  const roleEl   = document.getElementById('user-role');

  if (avatarEl) avatarEl.textContent = user.displayName.charAt(0).toUpperCase();
  if (nameEl)   nameEl.textContent   = user.displayName;
  if (roleEl)   roleEl.textContent   = user.role === 'admin' ? 'Administrator' : 'Clinician';
}

/* ----------------------------------------------------------
   Admin ekanligini tekshirish
   Faqat admin uchun ko'rinadigan elementlarni boshqarish
   ---------------------------------------------------------- */
function isAdmin() {
  const user = getCurrentUser();
  return user && user.role === 'admin';
}

/* ----------------------------------------------------------
   Admin-only elementlarini ko'rsatish yoki yashirish
   ---------------------------------------------------------- */
function applyRolePermissions() {
  const admin = isAdmin();

  // Admin-only sinfli barcha elementlar
  const adminEls = document.querySelectorAll('.admin-only');
  adminEls.forEach(el => {
    el.style.display = admin ? '' : 'none';
  });
}

/* ----------------------------------------------------------
   Toast xabarnoma ko'rsatish
   ---------------------------------------------------------- */
function showToast(message, type = 'default') {
  // Container yo'q bo'lsa yaratish
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.classList.add('toast');
  if (type !== 'default') toast.classList.add(type);
  toast.textContent = message;

  container.appendChild(toast);

  // 3 soniyadan keyin o'chirish
  setTimeout(() => {
    toast.remove();
  }, 3000);
}

/* ----------------------------------------------------------
   Sidebar havolasini aktiv qilish
   joriy sahifaga qarab
   ---------------------------------------------------------- */
function setActiveNav() {
  const page = window.location.pathname.split('/').pop();
  const links = document.querySelectorAll('.sidebar-nav a');

  links.forEach(link => {
    const href = link.getAttribute('href');
    if (href === page) {
      link.classList.add('active');
    }
  });
}

/* ----------------------------------------------------------
   Mobile sidebar toggle
   ---------------------------------------------------------- */
function initSidebarToggle() {
  const hamburger = document.getElementById('hamburger-btn');
  const sidebar   = document.getElementById('sidebar');

  if (!hamburger || !sidebar) return;

  hamburger.addEventListener('click', () => {
    sidebar.classList.toggle('open');
  });

  // Tashqariga bosganda yopish
  document.addEventListener('click', (e) => {
    if (
      sidebar.classList.contains('open') &&
      !sidebar.contains(e.target) &&
      e.target !== hamburger
    ) {
      sidebar.classList.remove('open');
    }
  });
}
