/**
 * AlumnusHub - Activity & Mentorship Dashboard Controller
 * Shows booked sessions, direct alumni connection requests,
 * job referral applications, and donation tax receipts.
 */

document.addEventListener('DOMContentLoaded', () => {
  if (!Auth.isLoggedIn()) {
    window.location.href = "login.html?redirect=dashboard.html";
    return;
  }
  loadDashboardData();
});

function switchDashboardTab(tabKey) {
  document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
  document.querySelectorAll('.tab-content-view').forEach(v => v.style.display = 'none');

  const activeBtn = document.getElementById(`tab-btn-${tabKey}`);
  const activeView = document.getElementById(`view-${tabKey}`);

  if (activeBtn) activeBtn.classList.add('active');
  if (activeView) activeView.style.display = 'block';
}

function loadDashboardData() {
  const user = Auth.getUser();
  if (!user) return;

  // Render Header Profile
  const avatarEl = document.getElementById('dash-avatar');
  if (avatarEl) {
    avatarEl.src = user.avatar || (typeof getInitialsAvatar === 'function' ? getInitialsAvatar(user.name, user.role) : avatarEl.src);
  }

  const nameEl = document.getElementById('dash-name');
  if (nameEl) nameEl.textContent = user.name;

  const emailEl = document.getElementById('dash-email');
  if (emailEl) emailEl.textContent = user.email;

  const roleBadge = document.getElementById('dash-role-badge');
  if (roleBadge) {
    roleBadge.textContent = user.role;
    roleBadge.className = `role-badge ${user.role}`;
  }

  const deptBatch = document.getElementById('dash-dept-batch');
  if (deptBatch) {
    deptBatch.textContent = user.role === 'alumni'
      ? `${user.designation || 'Alumnus'} @ ${user.company || 'Industry'} • Batch ${user.batch || '2021'} (${user.department || 'B.Tech'})`
      : `${user.department || 'B.Tech'} • Batch ${user.batch || '2026'} • Roll: ${user.rollNo || 'Enrolled'}`;
  }

  renderSessions(user);
  renderConnections(user);
  renderReferrals(user);

  // If user is a student, hide the Donations & Receipts tab and metric box
  const donTabBtn = document.getElementById('tab-btn-donations');
  const donView = document.getElementById('view-donations');
  const donMetricBox = document.getElementById('metric-box-donations');

  if (user.role === 'student') {
    if (donTabBtn) donTabBtn.style.display = 'none';
    if (donView) donView.style.display = 'none';
    if (donMetricBox) donMetricBox.style.display = 'none';
  } else {
    if (donTabBtn) donTabBtn.style.display = 'flex';
    if (donMetricBox) donMetricBox.style.display = 'flex';
    renderDonations(user);
  }
}

// ─────────────────────────────────────────────────────────────
// 1. SESSIONS
// ─────────────────────────────────────────────────────────────
function renderSessions(user) {
  const container = document.getElementById('sessions-list-container');
  if (!container) return;

  const allSessions = DB.getMentorships();
  // Filter for sessions relevant to this user (either as student or as mentor)
  const mySessions = allSessions.filter(s => 
    (s.studentId && s.studentId === user.id) ||
    (s.studentEmail && s.studentEmail.toLowerCase() === user.email.toLowerCase()) ||
    (s.mentorId && s.mentorId === user.id) ||
    (s.mentorEmail && s.mentorEmail.toLowerCase() === user.email.toLowerCase())
  );

  const count = mySessions.length;
  const metricEl = document.getElementById('metric-sessions');
  const badgeEl = document.getElementById('badge-sessions');
  if (metricEl) metricEl.textContent = count;
  if (badgeEl) badgeEl.textContent = count;

  if (count === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 48px 24px; background: #fff; border-radius: 12px; border: 1px dashed var(--border-color);">
        <div style="font-size: 3rem; margin-bottom: 10px;">🗓️</div>
        <h3 style="color: var(--primary-dark); font-size: 1.2rem; margin-bottom: 6px;">No Mentorship Sessions Scheduled Yet</h3>
        <p style="font-size: 0.9rem; color: var(--text-muted); margin-bottom: 18px;">Book 1-on-1 career guidance, mock interviews, or resume reviews directly with accomplished alumni.</p>
        <a href="mentorship.html" class="btn btn-primary btn-sm">Explore Mentors & Schedule &rarr;</a>
      </div>
    `;
    return;
  }

  container.innerHTML = mySessions.map(session => `
    <div class="activity-card">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 10px;">
        <div>
          <span class="status-pill status-confirmed">✓ ${session.status || 'Confirmed'}</span>
          <span style="font-size: 0.82rem; color: var(--text-muted); margin-left: 8px;">Domain: <strong>${session.domain || 'Technology'}</strong></span>
          <h3 style="font-size: 1.2rem; font-weight: 800; color: var(--primary-dark); margin: 8px 0 4px;">
            ${session.topic || '1-on-1 Mentorship Session'}
          </h3>
          <div style="font-size: 0.9rem; color: var(--color-primary); font-weight: 600;">
            ${user.role === 'alumni' ? `Mentee Student: <strong>${session.studentName}</strong>` : `Mentor: <strong>${session.mentorName}</strong>`}
          </div>
        </div>

        <div style="text-align: right;">
          <div style="font-size: 1rem; font-weight: 800; color: var(--accent-terracotta);">📅 ${session.date}</div>
          <div style="font-size: 0.85rem; font-weight: 700; color: var(--primary-dark);">⏰ ${session.timeSlot}</div>
        </div>
      </div>

      ${session.notes ? `
        <div style="background: var(--bg-cream); padding: 10px 14px; border-radius: 8px; font-size: 0.85rem; color: var(--text-body); border-left: 3px solid var(--accent-terracotta);">
          <strong>Session Notes / Questions:</strong> "${session.notes}"
        </div>
      ` : ''}

      <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; margin-top: 4px; padding-top: 12px; border-top: 1px solid var(--border-color);">
        <div style="font-size: 0.85rem; color: var(--text-muted);">
          Meeting Room: <a href="${session.meetUrl}" target="_blank" style="color: var(--accent-terracotta); font-weight: 700; text-decoration: underline;">${session.meetUrl}</a>
        </div>
        <div style="display: flex; gap: 8px;">
          <button class="btn btn-sm btn-outline-primary" onclick="startDemoVideoCall('${session.mentorId || 'usr_alumni_1'}')">
            <span>📹</span> Launch Video Call
          </button>
          <a href="${session.meetUrl}" target="_blank" class="btn btn-sm btn-primary">
            Join Google Meet &rarr;
          </a>
        </div>
      </div>
    </div>
  `).join('');
}

// ─────────────────────────────────────────────────────────────
// 2. CONNECTIONS
// ─────────────────────────────────────────────────────────────
function renderConnections(user) {
  const container = document.getElementById('connections-list-container');
  if (!container) return;

  const rawConnections = JSON.parse(localStorage.getItem('alumnushub_user_connections') || '[]');
  const myConnections = rawConnections.filter(c => 
    (c.studentId && c.studentId === user.id) ||
    (c.studentEmail && c.studentEmail.toLowerCase() === user.email.toLowerCase()) ||
    (c.alumniId && c.alumniId === user.id)
  );

  const count = myConnections.length;
  const metricEl = document.getElementById('metric-connections');
  const badgeEl = document.getElementById('badge-connections');
  if (metricEl) metricEl.textContent = count;
  if (badgeEl) badgeEl.textContent = count;

  if (count === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 48px 24px; background: #fff; border-radius: 12px; border: 1px dashed var(--border-color);">
        <div style="font-size: 3rem; margin-bottom: 10px;">🤝</div>
        <h3 style="color: var(--primary-dark); font-size: 1.2rem; margin-bottom: 6px;">No Connection Inquiries Sent Yet</h3>
        <p style="font-size: 0.9rem; color: var(--text-muted); margin-bottom: 18px;">Connect directly with alumni mentors across Tech, Law, Finance, IAS, and Healthcare in the directory.</p>
        <a href="directory.html" class="btn btn-primary btn-sm">Browse Alumni Directory &rarr;</a>
      </div>
    `;
    return;
  }

  container.innerHTML = myConnections.map(conn => `
    <div class="activity-card">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 10px;">
        <div>
          <span class="status-pill status-confirmed">✓ Connected</span>
          <span style="font-size: 0.82rem; color: var(--text-muted); margin-left: 8px;">Target: <strong>${conn.purpose || 'Networking'}</strong></span>
          <h3 style="font-size: 1.15rem; font-weight: 800; color: var(--primary-dark); margin: 6px 0 2px;">
            Alumnus: ${conn.alumniName} (${conn.alumniCompany || 'Alumni Network'})
          </h3>
          <div style="font-size: 0.82rem; color: var(--text-muted);">Sent on: ${new Date(conn.timestamp).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</div>
        </div>
        <div>
          <button class="btn btn-sm btn-outline-primary" onclick="initiateMentorshipBooking('${conn.alumniId}')">
            Schedule 1-on-1 Call &rarr;
          </button>
        </div>
      </div>

      <div style="background: #fbf7f2; border: 1px solid var(--border-color); border-radius: 8px; padding: 12px 16px; font-size: 0.88rem; color: var(--text-body); line-height: 1.5;">
        <strong>Your Message:</strong> "${conn.message}"
      </div>
    </div>
  `).join('');
}

// ─────────────────────────────────────────────────────────────
// 3. REFERRALS
// ─────────────────────────────────────────────────────────────
function renderReferrals(user) {
  const container = document.getElementById('referrals-list-container');
  if (!container) return;

  const allReferrals = DB.getReferrals();
  const myReferrals = allReferrals.filter(r => 
    (r.studentId && r.studentId === user.id) ||
    (r.studentEmail && r.studentEmail.toLowerCase() === user.email.toLowerCase())
  );

  const count = myReferrals.length;
  const metricEl = document.getElementById('metric-referrals');
  const badgeEl = document.getElementById('badge-referrals');
  if (metricEl) metricEl.textContent = count;
  if (badgeEl) badgeEl.textContent = count;

  if (count === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 48px 24px; background: #fff; border-radius: 12px; border: 1px dashed var(--border-color);">
        <div style="font-size: 3rem; margin-bottom: 10px;">💼</div>
        <h3 style="color: var(--primary-dark); font-size: 1.2rem; margin-bottom: 6px;">No Active Referral Applications</h3>
        <p style="font-size: 0.9rem; color: var(--text-muted); margin-bottom: 18px;">Alumni at Google, Microsoft, Amazon, Tata, and Supreme Court chambers post direct employee referrals.</p>
        <a href="jobs.html" class="btn btn-primary btn-sm">Explore Job & Referral Openings &rarr;</a>
      </div>
    `;
    return;
  }

  container.innerHTML = myReferrals.map(ref => `
    <div class="activity-card">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 10px;">
        <div>
          <span class="status-pill status-pending">⏳ ${ref.status || 'Pending Alumni Review'}</span>
          <h3 style="font-size: 1.2rem; font-weight: 800; color: var(--primary-dark); margin: 6px 0 2px;">
            ${ref.jobTitle}
          </h3>
          <div style="font-size: 0.9rem; font-weight: 700; color: var(--accent-terracotta);">
            ${ref.company} • Referral Reviewer: ${ref.referrer}
          </div>
        </div>
        <div style="font-size: 0.82rem; color: var(--text-muted);">
          Applied on: ${ref.appliedDate}
        </div>
      </div>

      <div style="background: #fbf7f2; border: 1px solid var(--border-color); border-radius: 8px; padding: 12px 16px; font-size: 0.86rem; color: var(--text-body);">
        <div style="margin-bottom: 6px;"><strong>Resume Link:</strong> <a href="${ref.resumeUrl}" target="_blank" style="color: var(--accent-terracotta); font-weight: 700; text-decoration: underline;">${ref.resumeUrl}</a></div>
        <div><strong>Submitted Pitch:</strong> "${ref.pitch}"</div>
      </div>
    </div>
  `).join('');
}

// ─────────────────────────────────────────────────────────────
// 4. DONATIONS & RECEIPTS
// ─────────────────────────────────────────────────────────────
function renderDonations(user) {
  const container = document.getElementById('donations-list-container');
  if (!container) return;

  const allDonations = DB.getDonations();
  const myDonations = allDonations.filter(d => 
    (d.donorEmail && d.donorEmail.toLowerCase() === user.email.toLowerCase()) ||
    (d.donorName && d.donorName.toLowerCase().includes(user.name.toLowerCase()))
  );

  const count = myDonations.length;
  const metricEl = document.getElementById('metric-donations');
  const badgeEl = document.getElementById('badge-donations');
  if (metricEl) metricEl.textContent = count;
  if (badgeEl) badgeEl.textContent = count;

  if (count === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 48px 24px; background: #fff; border-radius: 12px; border: 1px dashed var(--border-color);">
        <div style="font-size: 3rem; margin-bottom: 10px;">🧾</div>
        <h3 style="color: var(--primary-dark); font-size: 1.2rem; margin-bottom: 6px;">No Donations or Tax Receipts Yet</h3>
        <p style="font-size: 0.9rem; color: var(--text-muted); margin-bottom: 18px;">Support your alma mater computer labs, student scholarships, or startup incubators and obtain 50% tax deductions under Section 80G.</p>
        <a href="donation.html" class="btn btn-primary btn-sm">Support University Alumni Fund &rarr;</a>
      </div>
    `;
    return;
  }

  container.innerHTML = myDonations.map(don => `
    <div class="activity-card">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 10px;">
        <div>
          <span class="status-pill status-completed">✓ Earmarked & Paid</span>
          <span style="font-size: 0.8rem; color: var(--text-muted); margin-left: 8px;">Receipt No: <strong>${don.receiptNo}</strong></span>
          <h3 style="font-size: 1.25rem; font-weight: 800; color: var(--primary-dark); margin: 6px 0 2px;">
            ₹${don.amount.toLocaleString('en-IN')} — ${don.purpose}
          </h3>
          <div style="font-size: 0.85rem; font-weight: 700; color: var(--accent-terracotta);">
            🏛️ Beneficiary Institution: ${don.university || 'University of Allahabad'}
          </div>
        </div>

        <div style="text-align: right;">
          <div style="font-size: 0.85rem; color: var(--text-muted);">Date: ${don.date}</div>
          <button class="btn btn-sm btn-outline-primary" style="margin-top: 6px;" onclick="window.print()">
            🖨️ Print 80G Tax Receipt
          </button>
        </div>
      </div>
    </div>
  `).join('');
}
