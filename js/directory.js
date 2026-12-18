/**
 * AlumnusHub - Searchable Alumni Directory & Connect Flow
 */

let dirBatchFilter = 'All';
let dirDeptFilter = 'All';
let dirDomainFilter = 'All';
let dirSearchQuery = '';

function renderAlumniDirectory() {
  const container = document.getElementById('directory-grid');
  if (!container) return;

  const users = DB.getUsers();
  let alumniList = users.filter(u => u.role === 'alumni');

  if (dirBatchFilter !== 'All') {
    alumniList = alumniList.filter(a => a.batch === dirBatchFilter);
  }

  if (dirDeptFilter !== 'All') {
    alumniList = alumniList.filter(a => a.department && a.department.toLowerCase().includes(dirDeptFilter.toLowerCase()));
  }

  if (dirDomainFilter !== 'All') {
    alumniList = alumniList.filter(a => a.domain && a.domain.toLowerCase().includes(dirDomainFilter.toLowerCase()));
  }

  if (dirSearchQuery.trim()) {
    const q = dirSearchQuery.toLowerCase();
    alumniList = alumniList.filter(a => 
      a.name.toLowerCase().includes(q) ||
      (a.company && a.company.toLowerCase().includes(q)) ||
      (a.designation && a.designation.toLowerCase().includes(q)) ||
      (a.domain && a.domain.toLowerCase().includes(q)) ||
      (a.skills && a.skills.some(s => s.toLowerCase().includes(q)))
    );
  }

  if (alumniList.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 40px; background: #fff; border-radius: 12px; border: 1px solid var(--border-color);">
        <p style="font-size: 1.1rem; color: var(--text-muted);">No alumni profiles matched your search parameters.</p>
        <button class="btn btn-outline-primary btn-sm" style="margin-top: 12px;" onclick="resetDirectoryFilters()">Reset Filters</button>
      </div>
    `;
    return;
  }

  container.innerHTML = alumniList.map(alum => `
    <div class="mentor-card" style="transition: all 0.25s ease;">
      <div class="mentor-top">
        <img src="${alum.avatar}" alt="${alum.name}" class="mentor-avatar" style="border: 2px solid var(--accent-terracotta);">
        <div>
          <h3 class="mentor-name" style="font-size: 1.15rem;">${alum.name}</h3>
          <div class="mentor-company" style="font-size: 0.86rem;">${alum.designation}</div>
          <div class="mentor-batch" style="color: var(--text-muted); font-size: 0.78rem;">
            ${alum.company} • Batch ${alum.batch} (${alum.department})
          </div>
        </div>
      </div>

      <div style="margin-bottom: 8px;">
        <span style="font-size: 0.72rem; font-weight: 800; background: #efebe9; color: var(--primary-dark); padding: 3px 10px; border-radius: 12px;">
          🏛️ ${alum.domain || 'Professional Field'}
        </span>
      </div>

      <p style="font-size: 0.86rem; color: var(--text-body); margin-bottom: 12px; line-height: 1.5; flex-grow: 1;">
        "${alum.bio || 'Proud alumnus supporting fellow students and institutional growth.'}"
      </p>

      <div style="font-size: 0.76rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase;">Areas of Expertise:</div>
      <div class="mentor-skills" style="margin: 6px 0 16px;">
        ${(alum.skills || []).map(skill => `<span class="skill-tag">${skill}</span>`).join('')}
      </div>

      <div style="margin-top: auto; padding-top: 14px; border-top: 1px solid var(--border-color); display: flex; gap: 8px;">
        <a href="${alum.linkedin || 'https://linkedin.com'}" target="_blank" class="btn btn-outline-primary btn-sm" style="flex: 0.8; text-align: center;">
          LinkedIn
        </a>
        <button class="btn btn-primary btn-sm" style="flex: 1.2; display: flex; align-items: center; justify-content: center;" onclick="handleAlumniConnect('${alum.id}')">
          Connect
        </button>
      </div>
    </div>
  `).join('');
}

function resetDirectoryFilters() {
  dirBatchFilter = 'All';
  dirDeptFilter = 'All';
  dirDomainFilter = 'All';
  dirSearchQuery = '';
  const searchInput = document.getElementById('dir-search-input');
  if (searchInput) searchInput.value = '';
  const bFilter = document.getElementById('dir-batch-select');
  if (bFilter) bFilter.value = 'All';
  const dFilter = document.getElementById('dir-dept-select');
  if (dFilter) dFilter.value = 'All';
  const domFilter = document.getElementById('dir-domain-select');
  if (domFilter) domFilter.value = 'All';
  renderAlumniDirectory();
}

/**
 * Handle Clicking "Connect" on Any Alumni in the Directory
 */
function handleAlumniConnect(alumniId) {
  // If not logged in, show auth guard
  if (!Auth.isLoggedIn()) {
    showDirectoryAuthGuard();
    return;
  }

  const currentUser = Auth.getUser();
  const users = DB.getUsers();
  const alum = users.find(u => u.id === alumniId);
  if (!alum) {
    showToast("Alumnus profile not found.", "error");
    return;
  }

  // Open rich interactive Connect Modal
  openDirectConnectModal(alum, currentUser);
}

function showDirectoryAuthGuard() {
  let modal = document.getElementById('directory-auth-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'directory-auth-modal';
    modal.className = 'modal-overlay';
    document.body.appendChild(modal);
  }

  modal.innerHTML = `
    <div class="modal-container" style="max-width: 500px; text-align: center;">
      <div class="modal-header">
        <h3 class="modal-title">🔒 Log In to Connect</h3>
        <button class="modal-close-btn" onclick="closeModal('directory-auth-modal')">&times;</button>
      </div>
      <div class="modal-body" style="padding: 28px 24px;">
        <div style="font-size: 3.2rem; margin-bottom: 12px;">🎓</div>
        <h3 style="color: var(--primary-dark); margin-bottom: 8px; font-size: 1.25rem;">
          Direct Alumni Networking
        </h3>
        <p style="font-size: 0.9rem; color: var(--text-muted); margin-bottom: 20px; line-height: 1.5;">
          Direct connection requests, email routing, and 1-on-1 mentorship appointments are reserved for registered university students and verified alumni members.
        </p>
        <div style="display: flex; gap: 12px; justify-content: center;">
          <a href="login.html?redirect=directory.html" class="btn btn-primary" style="flex: 1;">Log In to Connect</a>
          <a href="login.html?tab=register&redirect=directory.html" class="btn btn-outline-primary" style="flex: 1;">Create Account</a>
        </div>
      </div>
    </div>
  `;

  openModal('directory-auth-modal');
}

function openDirectConnectModal(alum, currentUser) {
  let modal = document.getElementById('alumni-direct-connect-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'alumni-direct-connect-modal';
    modal.className = 'modal-overlay';
    document.body.appendChild(modal);
  }

  modal.innerHTML = `
    <div class="modal-container" style="max-width: 560px;">
      <div class="modal-header">
        <h3 class="modal-title" style="display: flex; align-items: center; gap: 8px;">
          <span>🤝</span> Connect with ${alum.name}
        </h3>
        <button class="modal-close-btn" onclick="closeModal('alumni-direct-connect-modal')">&times;</button>
      </div>
      <form onsubmit="submitAlumniConnectRequest(event, '${alum.id}')">
        <div class="modal-body" style="padding: 22px 24px;">
          <div style="display: flex; gap: 14px; align-items: center; background: var(--bg-cream); padding: 14px 18px; border-radius: 12px; border: 1px solid var(--border-color); margin-bottom: 18px;">
            <img src="${alum.avatar}" alt="${alum.name}" style="width: 60px; height: 60px; border-radius: 50%; object-fit: cover; border: 2px solid var(--accent-terracotta);">
            <div>
              <div style="font-weight: 800; font-size: 1.1rem; color: var(--primary-dark);">${alum.name}</div>
              <div style="font-size: 0.85rem; color: var(--accent-terracotta); font-weight: 700;">${alum.designation} @ ${alum.company}</div>
              <div style="font-size: 0.78rem; color: var(--text-muted);">${alum.domain} • Graduated ${alum.batch}</div>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Connection Purpose</label>
            <select class="form-select" id="connect-purpose" required>
              <option value="Career & Industry Advice">Career & Industry Advice in ${alum.domain || 'this field'}</option>
              <option value="1-on-1 Mentorship Request">Schedule 1-on-1 Mentorship Session</option>
              <option value="Internal Job / Internship Referral">Inquire about Job or Internship Referral</option>
              <option value="Higher Education & Research Guidance">Higher Education / Entrance Exam Guidance</option>
              <option value="Project Review / Startup Advice">Project Architecture / Startup Advice</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Personal Note / Introduction</label>
            <textarea class="form-control" id="connect-message" rows="3" required placeholder="Hi ${alum.name}, I am ${currentUser.name} (${currentUser.department || 'Student'}). I saw your profile on AlumnusHub and would love to connect regarding..."></textarea>
          </div>

          <div style="background: #e8f5e9; border: 1px solid #a5d6a7; border-radius: 8px; padding: 10px 14px; font-size: 0.82rem; color: #1b5e20;">
            ✓ Your university email (<strong>${currentUser.email}</strong>) and profile will be shared with ${alum.name}.
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-outline-primary" onclick="closeModal('alumni-direct-connect-modal')">Cancel</button>
          <button type="submit" class="btn btn-primary" id="btn-send-connect">Send Connection Request &rarr;</button>
        </div>
      </form>
    </div>
  `;

  openModal('alumni-direct-connect-modal');
}

function submitAlumniConnectRequest(e, alumniId) {
  e.preventDefault();
  const currentUser = Auth.getUser();
  if (!currentUser) return;

  const users = DB.getUsers();
  const alum = users.find(u => u.id === alumniId);
  const purpose = document.getElementById('connect-purpose').value;
  const message = document.getElementById('connect-message').value;

  const btn = document.getElementById('btn-send-connect');
  if (btn) {
    btn.disabled = true;
    btn.textContent = "Sending Request...";
  }

  // Save connection to local storage
  const userConnectionsKey = "alumnushub_user_connections";
  const userConnections = JSON.parse(localStorage.getItem(userConnectionsKey) || "[]");
  userConnections.push({
    id: "conn_" + Date.now(),
    studentId: currentUser.id,
    studentName: currentUser.name,
    studentEmail: currentUser.email,
    alumniId: alum.id,
    alumniName: alum.name,
    alumniCompany: alum.company,
    purpose: purpose,
    message: message,
    timestamp: new Date().toISOString(),
    status: "Sent & Connected"
  });
  localStorage.setItem(userConnectionsKey, JSON.stringify(userConnections));

  setTimeout(() => {
    closeModal('alumni-direct-connect-modal');
    showToast(`Connection request successfully sent to ${alum.name}! They will receive your notification.`, "success");
    
    // Also prompt them if they wish to immediately schedule a session
    setTimeout(() => {
      if (confirm(`Connected with ${alum.name}! Would you also like to book an instant 1-on-1 mentorship call with them?`)) {
        if (typeof initiateMentorshipBooking === 'function') {
          initiateMentorshipBooking(alum.id);
        }
      }
    }, 700);
  }, 500);
}
