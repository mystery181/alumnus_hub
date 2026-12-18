/**
 * AlumnusHub - Internal Job & Referral Board Controller
 */

let jobSearchQuery = '';
let jobDomainFilter = 'All';

document.addEventListener('DOMContentLoaded', () => {
  renderJobsList();
});

function renderJobsList() {
  const container = document.getElementById('jobs-grid');
  if (!container) return;

  const jobs = DB.getJobs();
  let filtered = jobs;

  if (jobDomainFilter !== 'All') {
    filtered = filtered.filter(j => j.domain && j.domain.toLowerCase().includes(jobDomainFilter.toLowerCase()));
  }

  if (jobSearchQuery.trim()) {
    const q = jobSearchQuery.toLowerCase();
    filtered = filtered.filter(j => 
      j.title.toLowerCase().includes(q) ||
      j.company.toLowerCase().includes(q) ||
      (j.tags && j.tags.some(t => t.toLowerCase().includes(q))) ||
      (j.postedBy && j.postedBy.toLowerCase().includes(q))
    );
  }

  if (filtered.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 40px; background: #fff; border-radius: 12px; border: 1px solid var(--border-color);">
        <p style="font-size: 1.1rem; color: var(--text-muted);">No referral listings matched your filter.</p>
        <button class="btn btn-outline-primary btn-sm" style="margin-top: 12px;" onclick="resetJobFilters()">Show All Opportunities</button>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map(job => `
    <div class="job-card">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px;">
        <span class="job-badge" style="background: #eefeef; color: #1b5e20; border: 1px solid #c8e6c9;">
          ⚡ ${job.type || 'Full-Time'}
        </span>
        <span style="font-size: 0.85rem; font-weight: 800; color: var(--accent-terracotta);">
          ${job.salaryRange || 'Competitive'}
        </span>
      </div>

      <h3 style="font-size: 1.25rem; font-weight: 800; color: var(--primary-dark); margin: 6px 0 4px;">
        ${job.title}
      </h3>
      <div style="font-size: 0.95rem; font-weight: 700; color: var(--color-primary); margin-bottom: 6px;">
        ${job.company} • <span style="font-weight: 500; color: var(--text-muted); font-size: 0.85rem;">📍 ${job.location}</span>
      </div>

      <div class="referral-highlight">
        <span>⭐</span>
        <span>Referred by: <strong>${job.postedBy}</strong></span>
      </div>

      <p style="font-size: 0.88rem; color: var(--text-body); line-height: 1.5; margin-bottom: 14px; flex-grow: 1;">
        ${job.description || 'Internal referral opening provided by university alumnus for enrolled students.'}
      </p>

      <div style="display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 18px;">
        ${(job.tags || []).map(tag => `<span class="job-tag">${tag}</span>`).join('')}
      </div>

      <div style="display: flex; gap: 10px; margin-top: auto; padding-top: 14px; border-top: 1px solid var(--border-color);">
        <button class="btn btn-primary btn-sm" style="flex: 1.2; display: flex; align-items: center; justify-content: center; gap: 6px;" onclick="initiateReferralApply('${job.id}')">
          <span>🎯</span> Request Referral
        </button>
        <a href="${job.applyUrl || '#'}" target="_blank" class="btn btn-outline-primary btn-sm" style="flex: 0.8; text-align: center;">
          Official Portal
        </a>
      </div>
    </div>
  `).join('');
}

function filterJobs() {
  const searchInput = document.getElementById('job-search');
  if (searchInput) jobSearchQuery = searchInput.value;
  const domainSelect = document.getElementById('job-domain-filter');
  if (domainSelect) jobDomainFilter = domainSelect.value;
  renderJobsList();
}

function resetJobFilters() {
  jobSearchQuery = '';
  jobDomainFilter = 'All';
  const searchInput = document.getElementById('job-search');
  if (searchInput) searchInput.value = '';
  const domainSelect = document.getElementById('job-domain-filter');
  if (domainSelect) domainSelect.value = 'All';
  renderJobsList();
}

function initiateReferralApply(jobId) {
  if (!Auth.isLoggedIn()) {
    openModal('job-auth-modal');
    return;
  }

  const jobs = DB.getJobs();
  const job = jobs.find(j => j.id === jobId);
  if (!job) return;

  const currentUser = Auth.getUser();

  document.getElementById('ref-job-id').value = job.id;
  document.getElementById('ref-job-title').textContent = job.title;
  document.getElementById('ref-job-company').textContent = job.company + ' • ' + (job.salaryRange || '');
  document.getElementById('ref-job-alumnus').textContent = 'Direct Referral Reviewer: ' + job.postedBy;

  if (currentUser) {
    document.getElementById('ref-student-name').value = currentUser.name || '';
    document.getElementById('ref-student-dept').value = currentUser.department || '';
    document.getElementById('ref-student-batch').value = currentUser.batch || '';
  }

  openModal('referral-apply-modal');
}

function submitReferralApplication(e) {
  e.preventDefault();
  const currentUser = Auth.getUser();
  if (!currentUser) return;

  const jobId = document.getElementById('ref-job-id').value;
  const jobs = DB.getJobs();
  const job = jobs.find(j => j.id === jobId);

  const studentName = document.getElementById('ref-student-name').value;
  const studentDept = document.getElementById('ref-student-dept').value;
  const studentBatch = document.getElementById('ref-student-batch').value;
  const resumeUrl = document.getElementById('ref-resume-url').value;
  const pitch = document.getElementById('ref-pitch').value;

  const newReferral = {
    id: "ref_" + Date.now(),
    jobId: jobId,
    jobTitle: job ? job.title : "Role",
    company: job ? job.company : "Company",
    referrer: job ? job.postedBy : "Alumnus",
    studentId: currentUser.id,
    studentName,
    studentEmail: currentUser.email,
    studentDept,
    studentBatch,
    resumeUrl,
    pitch,
    status: "Pending Alumni Review",
    appliedDate: new Date().toISOString().split('T')[0]
  };

  const referrals = DB.getReferrals();
  referrals.push(newReferral);
  DB.saveReferrals(referrals);

  if (job) {
    job.referralsCount = (job.referralsCount || 0) + 1;
    DB.saveJobs(jobs);
  }

  closeModal('referral-apply-modal');
  showToast(`Referral packet submitted to ${job ? job.postedBy : 'Alumnus'}! You will receive notification on ${currentUser.email}.`, "success");
}

function openPostJobModal() {
  if (!Auth.isLoggedIn()) {
    openModal('job-auth-modal');
    return;
  }
  openModal('post-job-modal');
}

function handlePostJobSubmit(e) {
  e.preventDefault();
  const currentUser = Auth.getUser();
  if (!currentUser) return;

  const title = document.getElementById('newjob-title').value;
  const company = document.getElementById('newjob-company').value;
  const location = document.getElementById('newjob-location').value;
  const domain = document.getElementById('newjob-domain').value;
  const salaryRange = document.getElementById('newjob-salary').value;
  const tagsStr = document.getElementById('newjob-tags').value;
  const desc = document.getElementById('newjob-desc').value;

  const tags = tagsStr.split(',').map(s => s.trim()).filter(Boolean);

  const newJob = {
    id: "job_" + Date.now(),
    title,
    company,
    location,
    domain,
    type: "Full-Time",
    postedBy: `${currentUser.name} (${currentUser.company || 'Alumnus'}, Batch '${(currentUser.batch || '21').slice(-2)})`,
    alumniId: currentUser.id,
    experience: "Open for Alumni & Students",
    salaryRange,
    tags: tags.length ? tags : ["Alumni Opportunity"],
    applyUrl: "https://linkedin.com",
    description: desc,
    referralsCount: 0
  };

  const jobs = DB.getJobs();
  jobs.unshift(newJob);
  DB.saveJobs(jobs);

  closeModal('post-job-modal');
  renderJobsList();
  showToast("Your alumni opportunity has been posted to the network!", "success");
}
