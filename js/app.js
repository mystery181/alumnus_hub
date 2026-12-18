/**
 * AlumnusHub - Application UI Controller & Global Component Mount
 */

document.addEventListener('DOMContentLoaded', () => {
renderHeaderAuthState();
initGlobalModals();
renderInitialsAvatars();
});

function renderInitialsAvatars() {
  if (typeof getInitialsAvatar !== 'function') return;
  document.querySelectorAll('img[data-avatar-name]').forEach(img => {
    const name = img.getAttribute('data-avatar-name');
    const role = img.getAttribute('data-avatar-role') || 'alumni';
    img.src = getInitialsAvatar(name, role);
  });
}

// Update topbar and navbar based on active user login state
function renderHeaderAuthState() {
const user = Auth.getUser();
const topAuthContainer = document.getElementById('top-auth-actions');
const navAuthContainer = document.getElementById('nav-user-actions');

if (user) {
  const avatarSrc = user.avatar || (typeof getInitialsAvatar === 'function' ? getInitialsAvatar(user.name, user.role) : '');
  // Logged in UI with Dashboard Quick Link
  const loggedInHtml = `
    <a href="dashboard.html" class="user-chip" title="Open My Activity & Mentorship Dashboard" style="text-decoration: none; cursor: pointer;">
      <img src="${avatarSrc}" alt="${user.name}">
      <div class="user-chip-info">
        <span class="user-chip-name">${user.name}</span>
        <span class="role-badge ${user.role}">${user.role}</span>
      </div>
    </a>
    <a href="dashboard.html" class="btn btn-sm btn-outline-primary" style="padding: 4px 12px; font-size: 0.82rem; font-weight: 700;">Dashboard</a>
    <button class="btn-logout" onclick="Auth.logout()">Logout</button>
  `;

  if (topAuthContainer) topAuthContainer.innerHTML = loggedInHtml;
  if (navAuthContainer) navAuthContainer.innerHTML = loggedInHtml;
} else {
  // Logged out buttons matching screenshot: Registration pill and Login pill
  const guestHtml = `
    <a href="login.html?tab=register" class="pill-btn pill-btn-fill">Registration</a>
    <a href="login.html?tab=login" class="pill-btn pill-btn-outline">Login</a>
  `;

  if (topAuthContainer) topAuthContainer.innerHTML = guestHtml;
  if (navAuthContainer) navAuthContainer.innerHTML = guestHtml;
}
}

// Global Toast System
function showToast(message, type = 'info') {
let container = document.getElementById('toast-container');
if (!container) {
  container = document.createElement('div');
  container.id = 'toast-container';
  container.className = 'toast-container';
  document.body.appendChild(container);
}

const toast = document.createElement('div');
toast.className = `toast ${type}`;

const icons = {
  success: '✓',
  error: '✕',
  warning: '⚠',
  info: 'ℹ'
};

toast.innerHTML = `
  <span style="font-weight: bold; font-size: 1.1rem;">${icons[type] || 'ℹ'}</span>
  <span>${message}</span>
`;

container.appendChild(toast);
setTimeout(() => {
  toast.style.opacity = '0';
  toast.style.transform = 'translateX(100%)';
  toast.style.transition = 'all 0.3s ease';
  setTimeout(() => toast.remove(), 300);
}, 4000);
}

// Modal helper
function openModal(modalId) {
const el = document.getElementById(modalId);
if (el) {
  el.classList.add('active');
  document.body.style.overflow = 'hidden';
}
}

function closeModal(modalId) {
const el = document.getElementById(modalId);
if (el) {
  el.classList.remove('active');
  document.body.style.overflow = '';
}
}

function initGlobalModals() {
// Close modals when clicking overlay outside container
document.querySelectorAll('.modal-overlay').forEach(modal => {
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeModal(modal.id);
    }
  });
});
}
