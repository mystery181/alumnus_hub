/**
 * AlumnusHub - Donation Module
 * 5 Prefixed Payment Methods Simulation & Automated 80G Digital Tax Receipt Generator
 */

let selectedAmount = 5000;
let selectedPaymentMethod = 'upi';

function setDonationAmount(amount, btnElement) {
  selectedAmount = amount;
  document.getElementById('custom-amount').value = amount;
  document.querySelectorAll('.tier-btn').forEach(b => b.classList.remove('active'));
  if (btnElement) btnElement.classList.add('active');
}

function selectPaymentMethod(methodKey) {
  selectedPaymentMethod = methodKey;
  document.querySelectorAll('.payment-method-item').forEach(el => el.classList.remove('active'));
  const target = document.querySelector(`[data-method="${methodKey}"]`);
  if (target) target.classList.add('active');

  // Show corresponding simulation details
  ['upi', 'card', 'netbanking', 'neft', 'cheque'].forEach(m => {
    const box = document.getElementById(`method-box-${m}`);
    if (box) box.style.display = (m === methodKey) ? 'block' : 'none';
  });
}

function updateUniversityAssurance(val) {
  const assuranceText = document.getElementById('univ-assurance-text');
  if (!assuranceText) return;
  if (val && val.trim().length > 0) {
    assuranceText.innerHTML = `Earmarked Route: <strong>100%</strong> of funds directly allocated to <u>${val.trim()}</u> Alumni Welfare Account.`;
  } else {
    assuranceText.textContent = "Funds will be strictly credited to the earmarked alumni welfare account of the selected institution.";
  }
}

function initiateDonationProcess(e) {
  e.preventDefault();

  // Strict Login Guard: No one can make a donation unless authenticated
  if (!Auth.isLoggedIn()) {
    showDonationAuthGuardModal();
    return;
  }

  const currentUser = Auth.getUser();

  // Role Restriction: Enrolled students cannot make institutional donations (Reserved strictly for Alumni)
  if (currentUser && currentUser.role === 'student') {
    showStudentDonationRestrictedModal();
    return;
  }

  const donorUniversity = document.getElementById('donor-university').value.trim() || 'University of Allahabad, Prayagraj';
  const donorName = document.getElementById('donor-name').value.trim() || (currentUser ? currentUser.name : 'Alumnus Donor');
  const donorEmail = document.getElementById('donor-email').value.trim() || (currentUser ? currentUser.email : 'donor@alumnus.edu');
  const purpose = document.getElementById('donation-purpose').value;
  const amount = parseInt(document.getElementById('custom-amount').value) || selectedAmount;
  const message = document.getElementById('donor-message').value.trim() || 'Proud to support our alma mater.';

  // Open simulated OTP / Verification Gateway modal
  document.getElementById('otp-donor-name').textContent = donorName;
  document.getElementById('otp-amount').textContent = '₹' + amount.toLocaleString('en-IN');
  document.getElementById('otp-purpose').textContent = purpose;
  const otpUnivEl = document.getElementById('otp-university');
  if (otpUnivEl) otpUnivEl.textContent = '🏛️ ' + donorUniversity;
  document.getElementById('otp-method').textContent = getMethodDisplayName(selectedPaymentMethod);
  
  openModal('payment-simulation-modal');
}

function showStudentDonationRestrictedModal() {
  let modal = document.getElementById('student-restricted-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'student-restricted-modal';
    modal.className = 'modal-overlay';
    document.body.appendChild(modal);
  }

  modal.innerHTML = `
    <div class="modal-container" style="max-width: 520px; text-align: center;">
      <div class="modal-header" style="background: #fff3e0; border-bottom: 1px solid #ffe0b2;">
        <h3 class="modal-title" style="color: #e65100; display: flex; align-items: center; gap: 8px;">
          <span>🎓</span> Alumni-Exclusive Contribution
        </h3>
        <button class="modal-close-btn" onclick="closeModal('student-restricted-modal')">&times;</button>
      </div>
      <div class="modal-body" style="padding: 28px 24px;">
        <div style="font-size: 3.2rem; margin-bottom: 10px;">📚</div>
        <h3 style="color: var(--primary-dark); margin-bottom: 8px; font-size: 1.25rem;">
          Students Are the Beneficiaries!
        </h3>
        <p style="font-size: 0.92rem; color: var(--text-muted); line-height: 1.6; margin-bottom: 18px;">
          As an enrolled student, institutional giving is not expected from you. AlumnusHub funds are contributed exclusively by <strong>graduated Alumni</strong> to sponsor student merit scholarships, computer lab GPUs, and campus facilities.
        </p>

        <div style="background: var(--bg-cream); border: 1.5px solid var(--border-color); border-radius: 10px; padding: 14px; text-align: left; font-size: 0.85rem; margin-bottom: 20px;">
          <div style="font-weight: 700; color: var(--primary-dark); margin-bottom: 6px;">How you can benefit from alumni funds right now:</div>
          <ul style="margin: 0; padding-left: 20px; line-height: 1.6;">
            <li>Book free 1-on-1 mentorship sessions with top alumni</li>
            <li>Request employee job and internship referrals</li>
            <li>Attend alumni-sponsored technical workshops & talks</li>
          </ul>
        </div>

        <div style="display: flex; gap: 12px; justify-content: center;">
          <a href="mentorship.html" class="btn btn-primary" style="flex: 1;">Find a Mentor</a>
          <a href="jobs.html" class="btn btn-outline-primary" style="flex: 1;">Explore Referrals</a>
        </div>
      </div>
    </div>
  `;

  openModal('student-restricted-modal');
}

function showDonationAuthGuardModal() {
  let modal = document.getElementById('donation-auth-guard-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'donation-auth-guard-modal';
    modal.className = 'modal-overlay';
    document.body.appendChild(modal);
  }

  modal.innerHTML = `
    <div class="modal-container" style="max-width: 520px; text-align: center;">
      <div class="modal-header">
        <h3 class="modal-title">🔒 Login Required for Contributions</h3>
        <button class="modal-close-btn" onclick="closeModal('donation-auth-guard-modal')">&times;</button>
      </div>
      <div class="modal-body" style="padding: 28px 24px;">
        <div style="font-size: 3.2rem; margin-bottom: 12px;">🛡️</div>
        <h3 style="color: var(--primary-dark); margin-bottom: 8px; font-size: 1.25rem;">
          Verified Contributor Identification Required
        </h3>
        <p style="font-size: 0.9rem; color: var(--text-muted); margin-bottom: 18px; line-height: 1.6;">
          To comply with institutional giving compliance, prevent unauthorized transactions, and generate an authorized, legally-binding <strong>Section 80G Digital Tax Receipt</strong> in your name, you must be logged in as an alumnus or registered member.
        </p>

        <div style="background: #fff8e1; border: 1px solid #ffe082; border-radius: 8px; padding: 12px 16px; margin-bottom: 22px; font-size: 0.85rem; color: #795548; text-align: left;">
          <strong>Why Login is Mandatory:</strong>
          <ul style="margin: 6px 0 0 18px; padding: 0;">
            <li>Direct institution earmarking audit trail</li>
            <li>Accredited 80G Tax Exemption Certificate generation</li>
            <li>Tracking your alumni contribution history in your portal</li>
          </ul>
        </div>

        <div style="display: flex; gap: 12px; justify-content: center;">
          <a href="login.html?redirect=donation.html" class="btn btn-primary" style="flex: 1;">Log In to Donate</a>
          <a href="login.html?tab=register&redirect=donation.html" class="btn btn-outline-primary" style="flex: 1;">Create Account</a>
        </div>
      </div>
    </div>
  `;

  openModal('donation-auth-guard-modal');
}

function confirmSimulatedPayment() {
  closeModal('payment-simulation-modal');

  if (!Auth.isLoggedIn()) {
    showDonationAuthGuardModal();
    return;
  }

  const currentUser = Auth.getUser();
  const donorUniversity = document.getElementById('donor-university').value.trim() || 'University of Allahabad, Prayagraj';
  const donorName = document.getElementById('donor-name').value.trim() || (currentUser ? currentUser.name : 'Generous Alumnus');
  const donorEmail = document.getElementById('donor-email').value.trim() || (currentUser ? currentUser.email : 'donor@alumnus.edu');
  const purpose = document.getElementById('donation-purpose').value;
  const amount = parseInt(document.getElementById('custom-amount').value) || selectedAmount;
  const message = document.getElementById('donor-message').value.trim() || 'Giving back to the institution.';

  const txnId = "TXN-ALM-" + Math.floor(10000 + Math.random() * 90000);
  const receiptNo = "REC-2026-" + Math.floor(1000 + Math.random() * 9000);
  const today = new Date().toISOString().split('T')[0];

  const newDonation = {
    id: txnId,
    donorName: donorName,
    university: donorUniversity,
    batch: currentUser && currentUser.batch ? currentUser.batch : "2022",
    degree: currentUser && currentUser.department ? currentUser.department : "B.Tech",
    company: currentUser && currentUser.company ? currentUser.company : "Alumni Contributor",
    amount: amount,
    purpose: purpose,
    paymentMethod: getMethodDisplayName(selectedPaymentMethod),
    date: today,
    status: "Completed",
    receiptNo: receiptNo,
    donorMessage: message
  };

  const donations = DB.getDonations();
  donations.unshift(newDonation);
  DB.saveDonations(donations);

  // Render digital tax receipt
  renderDigitalReceipt(newDonation);
  openModal('digital-receipt-modal');
  renderRecentDonations();
  showToast(`Payment of ₹${amount.toLocaleString('en-IN')} routed to ${donorUniversity}! Official receipt generated.`, "success");
}

function getMethodDisplayName(key) {
  const map = {
    upi: "UPI / QR Code (Google Pay, PhonePe)",
    card: "Credit / Debit Card (Visa, RuPay)",
    netbanking: "Net Banking (SBI, HDFC, ICICI)",
    neft: "NEFT / RTGS Bank Transfer",
    cheque: "Institutional Cheque / DD"
  };
  return map[key] || "Online Gateway";
}

function renderDigitalReceipt(donation) {
  document.getElementById('rec-receipt-no').textContent = donation.receiptNo;
  document.getElementById('rec-txn-id').textContent = donation.id;
  document.getElementById('rec-date').textContent = donation.date;
  document.getElementById('rec-donor-name').textContent = donation.donorName;
  const univ = donation.university || "University of Allahabad, Prayagraj";
  const recUnivEl = document.getElementById('rec-university');
  if (recUnivEl) recUnivEl.textContent = univ;
  const recUnivHeaderEl = document.getElementById('rec-university-header');
  if (recUnivHeaderEl) recUnivHeaderEl.textContent = `${univ} Alumni Welfare Trust`;
  document.getElementById('rec-purpose').textContent = donation.purpose;
  document.getElementById('rec-payment-mode').textContent = donation.paymentMethod;
  document.getElementById('rec-amount').textContent = "₹" + donation.amount.toLocaleString('en-IN');
  document.getElementById('rec-status').textContent = donation.status;
}

function renderRecentDonations() {
  const container = document.getElementById('recent-donations-wall');
  if (!container) return;

  const donations = DB.getDonations();
  container.innerHTML = donations.slice(0, 6).map(d => `
    <div style="background: #ffffff; padding: 16px; border-radius: 10px; border: 1px solid var(--border-color); margin-bottom: 12px; display: flex; justify-content: space-between; align-items: center;">
      <div>
        <div style="font-weight: 700; color: var(--primary-dark); font-size: 0.95rem;">${d.donorName}</div>
        <div style="font-size: 0.8rem; font-weight: 600; color: var(--accent-terracotta);">🏛️ Beneficiary: ${d.university || 'University of Allahabad, Prayagraj'}</div>
        <div style="font-size: 0.78rem; color: var(--text-muted);">Purpose: ${d.purpose} • ${d.paymentMethod}</div>
        <div style="font-size: 0.76rem; color: #777; font-style: italic; margin-top: 3px;">"${d.donorMessage || 'Alma mater pride'}"</div>
      </div>
      <div style="text-align: right;">
        <div style="font-size: 1.15rem; font-weight: 800; color: var(--accent-terracotta);">₹${d.amount.toLocaleString('en-IN')}</div>
        <span style="display: inline-block; font-size: 0.7rem; font-weight: 700; background: #edf7ee; color: #2e7d32; padding: 2px 8px; border-radius: 4px;">${d.status}</span>
      </div>
    </div>
  `).join('');
}
