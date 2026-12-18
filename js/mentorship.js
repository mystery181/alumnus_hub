/**
 * AlumnusHub - Mentorship Module
 * Connect students with alumni mentors with multi-attribute filtering & booking
 */

let selectedDomain = 'All';
let selectedCourse = 'All';
let selectedCompany = 'All';
let mentorSearchQuery = '';

function renderMentorsList() {
  const container = document.getElementById('mentors-grid');
  if (!container) return;

  const users = DB.getUsers();
  let mentors = users.filter(u => u.role === 'alumni' && u.availableForMentorship);

  if (selectedDomain !== 'All') {
    mentors = mentors.filter(m => m.domain && m.domain.toLowerCase() === selectedDomain.toLowerCase());
  }

  if (selectedCourse !== 'All') {
    mentors = mentors.filter(m => m.department && m.department.toLowerCase() === selectedCourse.toLowerCase());
  }

  if (selectedCompany !== 'All') {
    mentors = mentors.filter(m => m.company && m.company.toLowerCase().includes(selectedCompany.toLowerCase()));
  }

  if (mentorSearchQuery.trim()) {
    const q = mentorSearchQuery.toLowerCase();
    mentors = mentors.filter(m => 
      m.name.toLowerCase().includes(q) || 
      (m.skills && m.skills.some(s => s.toLowerCase().includes(q))) ||
      (m.company && m.company.toLowerCase().includes(q))
    );
  }

  if (mentors.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 40px; background: #fff; border-radius: 12px; border: 1px solid var(--border-color);">
        <p style="font-size: 1.1rem; color: var(--text-muted);">No alumni mentors match your selected filters.</p>
        <button class="btn btn-outline-primary btn-sm" style="margin-top: 12px;" onclick="resetMentorshipFilters()">Reset Filters</button>
      </div>
    `;
    return;
  }

  container.innerHTML = mentors.map(mentor => `
    <div class="mentor-card">
      <div class="mentor-top">
        <img src="${mentor.avatar}" alt="${mentor.name}" class="mentor-avatar">
        <div>
          <h3 class="mentor-name">${mentor.name}</h3>
          <div class="mentor-company">${mentor.designation} @ ${mentor.company}</div>
          <div class="mentor-batch">Graduated ${mentor.department} (${mentor.batch}) • ${mentor.sessionsCompleted || 10}+ Sessions Completed</div>
        </div>
      </div>

      <p style="font-size: 0.88rem; color: var(--text-body); margin-bottom: 12px; line-height: 1.5;">
        "${mentor.bio}"
      </p>

      <div style="font-size: 0.78rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase;">Key Expertise:</div>
      <div class="mentor-skills">
        ${(mentor.skills || []).map(skill => `<span class="skill-tag">${skill}</span>`).join('')}
      </div>

      <div style="margin-top: auto; padding-top: 14px; border-top: 1px solid var(--border-color); display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap;">
        <button class="btn btn-sm btn-outline-primary" style="display: flex; align-items: center; gap: 5px;" onclick="startDemoVideoCall('${mentor.id}')">
          <span>📹</span> Demo Call
        </button>
        <button class="btn btn-sm btn-primary" onclick="initiateMentorshipBooking('${mentor.id}')">
          Request Session
        </button>
      </div>
    </div>
  `).join('');
}

function initiateMentorshipBooking(mentorId) {
  if (!Auth.isLoggedIn()) {
    showAuthGuardModal({
      title: "1-on-1 Mentorship Session",
      speakerName: "Verified Alumnus",
      speakerRole: "Direct Mentorship"
    });
    return;
  }

  const users = DB.getUsers();
  const mentor = users.find(u => u.id === mentorId);
  if (!mentor) return;

  document.getElementById('booking-mentor-id').value = mentor.id;
  document.getElementById('booking-mentor-name').textContent = mentor.name;
  document.getElementById('booking-mentor-role').textContent = mentor.designation + ' at ' + mentor.company;
  openModal('mentorship-booking-modal');
}

function submitMentorshipBooking(e) {
  e.preventDefault();
  const user = Auth.getUser();
  if (!user) return;

  const mentorId = document.getElementById('booking-mentor-id').value;
  const users = DB.getUsers();
  const mentor = users.find(u => u.id === mentorId);
  if (!mentor) return;

  const topic = document.getElementById('booking-topic').value;
  const preferredDate = document.getElementById('booking-date').value;
  const preferredTime = document.getElementById('booking-time').value;
  const notes = document.getElementById('booking-notes').value;

  const meetUrl = "https://meet.google.com/alm-session-" + Math.floor(1000 + Math.random() * 9000);

  const newSession = {
    id: "mnt_" + Date.now(),
    mentorId: mentor.id,
    mentorName: mentor.name,
    studentId: user.id,
    studentName: user.name,
    topic: topic,
    domain: mentor.domain || "Technology",
    date: preferredDate,
    timeSlot: preferredTime,
    status: "Confirmed",
    meetUrl: meetUrl,
    notes: notes
  };

  const sessions = DB.getMentorships();
  sessions.push(newSession);
  DB.saveMentorships(sessions);

  closeModal('mentorship-booking-modal');

  // Format date nicely (e.g. "Saturday, 5 December 2026")
  let formattedDate = preferredDate;
  let dayName = "";
  try {
    const d = new Date(preferredDate + "T00:00:00");
    if (!isNaN(d.getTime())) {
      dayName = d.toLocaleDateString('en-US', { weekday: 'long' });
      formattedDate = d.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    }
  } catch (err) {
    console.error(err);
  }

  // Display rich Confirmation Modal with designated day & time
  showBookingSuccessModal({
    mentor: mentor,
    topic: topic,
    date: formattedDate,
    dayName: dayName,
    time: preferredTime,
    meetUrl: meetUrl,
    studentName: user.name
  });

  showToast(`Mentorship scheduled on ${dayName ? dayName + ', ' : ''}${preferredDate} at ${preferredTime}!`, "success");
}

function showBookingSuccessModal(details) {
  let modal = document.getElementById('booking-success-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'booking-success-modal';
    modal.className = 'modal-overlay';
    document.body.appendChild(modal);
  }

  modal.innerHTML = `
    <div class="modal-container" style="max-width: 540px; text-align: center;">
      <div class="modal-header" style="justify-content: center; background: #e8f5e9; border-bottom: 1px solid #c8e6c9;">
        <h3 class="modal-title" style="color: #2e7d32; display: flex; align-items: center; gap: 8px;">
          <span>🎉</span> Meeting Confirmed!
        </h3>
      </div>
      <div class="modal-body" style="padding: 26px 24px;">
        <div style="font-size: 3.5rem; margin-bottom: 8px;">🗓️</div>
        <h3 style="color: var(--primary-dark); font-size: 1.25rem; margin-bottom: 6px;">
          Session Scheduled Successfully
        </h3>
        <p style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: 20px;">
          Your 1-on-1 mentorship session with <strong>${details.mentor.name}</strong> has been booked and confirmed.
        </p>

        <!-- Designated Date, Day & Time Card -->
        <div style="background: var(--bg-cream, #fbf7f2); border: 1.5px solid var(--border-color, #e0d7ce); border-radius: 12px; padding: 18px; text-align: left; margin-bottom: 20px; box-shadow: var(--shadow-sm);">
          <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 12px; padding-bottom: 12px; border-bottom: 1px dashed var(--border-color);">
            <div style="background: var(--primary-dark, #3e2723); color: #fff; border-radius: 8px; width: 44px; height: 44px; display: flex; flex-direction: column; align-items: center; justify-content: center; font-size: 0.72rem; font-weight: 800; line-height: 1.1;">
              <span>CAL</span>
              <span style="font-size: 1rem;">📅</span>
            </div>
            <div>
              <div style="font-size: 0.78rem; text-transform: uppercase; color: var(--text-muted); font-weight: 700;">Designated Day & Date</div>
              <div style="font-size: 1rem; font-weight: 800; color: var(--primary-dark);">${details.date}</div>
            </div>
          </div>

          <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 12px; padding-bottom: 12px; border-bottom: 1px dashed var(--border-color);">
            <div style="background: var(--accent-terracotta, #bf360c); color: #fff; border-radius: 8px; width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; font-size: 1.2rem;">
              ⏰
            </div>
            <div>
              <div style="font-size: 0.78rem; text-transform: uppercase; color: var(--text-muted); font-weight: 700;">Designated Time Slot</div>
              <div style="font-size: 1rem; font-weight: 800; color: var(--accent-terracotta);">${details.time}</div>
            </div>
          </div>

          <div style="font-size: 0.88rem; line-height: 1.5; color: var(--text-body);">
            <div style="margin-bottom: 4px;"><strong>Topic:</strong> ${details.topic}</div>
            <div style="margin-bottom: 4px;"><strong>Mentor:</strong> ${details.mentor.name} (${details.mentor.designation || 'Alumnus'} @ ${details.mentor.company || 'Industry Partner'})</div>
            <div><strong>Meeting Link:</strong> <a href="${details.meetUrl}" target="_blank" style="color: var(--accent-terracotta); font-weight: 700; word-break: break-all;">${details.meetUrl}</a></div>
          </div>
        </div>

        <div style="background: #e8f5e9; border: 1px solid #a5d6a7; border-radius: 8px; padding: 10px 14px; font-size: 0.82rem; color: #1b5e20; text-align: left; margin-bottom: 18px;">
          ✓ A calendar invite and meeting details have been saved to your account.
        </div>

        <div style="display: flex; gap: 10px;">
          <button class="btn btn-accent" style="flex: 1; display: flex; align-items: center; justify-content: center; gap: 6px;" onclick="closeModal('booking-success-modal'); startDemoVideoCall('${details.mentor.id}')">
            <span>📹</span> Test Call / Join Demo
          </button>
          <button class="btn btn-outline-primary" style="flex: 1;" onclick="closeModal('booking-success-modal')">
            Done & Close
          </button>
        </div>
      </div>
    </div>
  `;

  openModal('booking-success-modal');
}

function setDomainFilter(val) {
  selectedDomain = val;
  renderMentorsList();
}

function setCourseFilter(val) {
  selectedCourse = val;
  renderMentorsList();
}

function setCompanyFilter(val) {
  selectedCompany = val;
  renderMentorsList();
}

function resetMentorshipFilters() {
  selectedDomain = 'All';
  selectedCourse = 'All';
  selectedCompany = 'All';
  mentorSearchQuery = '';
  const fDomain = document.getElementById('filter-domain');
  if (fDomain) fDomain.value = 'All';
  const fCourse = document.getElementById('filter-course');
  if (fCourse) fCourse.value = 'All';
  const fCompany = document.getElementById('filter-company');
  if (fCompany) fCompany.value = 'All';
  const searchInput = document.getElementById('mentor-search');
  if (searchInput) searchInput.value = '';
  renderMentorsList();
}

/**
 * Interactive Demo Video Calling Simulation with Alumni Mentor
 */
let demoCallTimer = null;
let demoCallSeconds = 0;
let isDemoAudioMuted = false;
let isDemoVideoOff = false;
let demoUserMediaStream = null;

function startDemoVideoCall(mentorId) {
  const users = DB.getUsers();
  const mentor = users.find(u => u.id === mentorId);
  if (!mentor) {
    showToast("Mentor details not found.", "error");
    return;
  }

  const currentUser = Auth.getUser() || { name: "Guest Student" };

  let callModal = document.getElementById('demo-videocall-modal');
  if (!callModal) {
    callModal = document.createElement('div');
    callModal.id = 'demo-videocall-modal';
    callModal.className = 'modal-overlay';
    document.body.appendChild(callModal);
  }

  demoCallSeconds = 0;
  isDemoAudioMuted = false;
  isDemoVideoOff = false;

  callModal.innerHTML = `
    <div class="modal-container" style="max-width: 820px; width: 95%; background: #121212; color: #fff; border-radius: 16px; overflow: hidden; box-shadow: 0 25px 60px rgba(0,0,0,0.7); border: 1px solid #333;">
      
      <!-- Video Call Header -->
      <div style="background: rgba(255,255,255,0.06); padding: 14px 20px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(255,255,255,0.1);">
        <div style="display: flex; align-items: center; gap: 10px;">
          <span style="display: inline-block; width: 10px; height: 10px; border-radius: 50%; background: #4caf50; animation: pulse 1.5s infinite;"></span>
          <div>
            <span style="font-weight: 700; font-size: 0.95rem; color: #fff;">1-on-1 Mentorship Live Session</span>
            <span style="font-size: 0.78rem; color: #aaa; margin-left: 8px;">with ${mentor.name} (${mentor.company || 'Alumnus'})</span>
          </div>
        </div>
        <div style="display: flex; align-items: center; gap: 14px;">
          <div id="demo-call-timer" style="font-family: monospace; font-size: 0.95rem; background: rgba(0,0,0,0.4); padding: 4px 10px; border-radius: 6px; border: 1px solid #444; color: #81c784;">
            Connecting...
          </div>
          <button onclick="endDemoVideoCall()" style="background: none; border: none; color: #aaa; font-size: 1.5rem; cursor: pointer; line-height: 1;">&times;</button>
        </div>
      </div>

      <!-- Main Video Feed Area -->
      <div style="position: relative; height: 420px; background: #1e1e1e; display: flex; align-items: center; justify-content: center; overflow: hidden;">
        
        <!-- Mentor Video Window (Main) -->
        <div id="mentor-video-feed" style="width: 100%; height: 100%; position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center;">
          <img src="${mentor.avatar}" alt="${mentor.name}" style="width: 130px; height: 130px; border-radius: 50%; object-fit: cover; border: 4px solid var(--accent-terracotta); box-shadow: 0 10px 30px rgba(0,0,0,0.5); margin-bottom: 16px;">
          <div style="font-size: 1.25rem; font-weight: 800; color: #fff;">${mentor.name}</div>
          <div style="font-size: 0.85rem; color: #ffab91; font-weight: 600;">${mentor.designation} @ ${mentor.company}</div>
          
          <!-- Live Audio Activity Indicator -->
          <div style="margin-top: 14px; background: rgba(0,0,0,0.5); border: 1px solid rgba(255,255,255,0.15); border-radius: 20px; padding: 6px 16px; display: flex; align-items: center; gap: 8px; font-size: 0.82rem; color: #c8e6c9;">
            <span style="font-size: 1rem;">🎙️</span>
            <span id="mentor-status-text">"Hi ${currentUser.name}! Great to connect for mentorship."</span>
          </div>
        </div>

        <!-- Student Self-View Window (Picture-in-Picture) -->
        <div style="position: absolute; bottom: 16px; right: 16px; width: 170px; height: 125px; background: #2c2c2c; border-radius: 12px; border: 2px solid #555; overflow: hidden; box-shadow: 0 8px 24px rgba(0,0,0,0.6);">
          <video id="demo-student-camera" autoplay playsinline muted style="width: 100%; height: 100%; object-fit: cover; display: none;"></video>
          <div id="demo-camera-placeholder" style="width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; font-size: 0.75rem; color: #bbb; text-align: center; padding: 6px;">
            <div style="font-size: 1.6rem; margin-bottom: 4px;">👤</div>
            <div>${currentUser.name} (You)</div>
          </div>
          <div style="position: absolute; bottom: 4px; left: 6px; font-size: 0.68rem; background: rgba(0,0,0,0.6); padding: 1px 5px; border-radius: 4px; color: #fff;">
            You
          </div>
        </div>
      </div>

      <!-- Video Call Control Bar -->
      <div style="background: #181818; padding: 16px 24px; display: flex; justify-content: center; align-items: center; gap: 16px; border-top: 1px solid rgba(255,255,255,0.1);">
        
        <!-- Mic Toggle Button -->
        <button id="demo-btn-mic" onclick="toggleDemoCallAudio()" style="background: #2e2e2e; color: #fff; border: 1px solid #444; width: 48px; height: 48px; border-radius: 50%; font-size: 1.25rem; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.2s;" title="Mute/Unmute Mic">
          🎤
        </button>

        <!-- Camera Toggle Button -->
        <button id="demo-btn-cam" onclick="toggleDemoCallCamera()" style="background: #2e2e2e; color: #fff; border: 1px solid #444; width: 48px; height: 48px; border-radius: 50%; font-size: 1.25rem; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.2s;" title="Turn Camera On/Off">
          📹
        </button>

        <!-- Screen Share Simulation Button -->
        <button id="demo-btn-share" onclick="toggleDemoCallScreenShare()" style="background: #2e2e2e; color: #fff; border: 1px solid #444; width: 48px; height: 48px; border-radius: 50%; font-size: 1.25rem; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.2s;" title="Share Resume / Screen">
          🖥️
        </button>

        <!-- Chat / Notes Prompt Button -->
        <button onclick="promptDemoCallNotes('${mentor.name}')" style="background: #2e2e2e; color: #fff; border: 1px solid #444; width: 48px; height: 48px; border-radius: 50%; font-size: 1.25rem; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.2s;" title="Send Questions in Chat">
          💬
        </button>

        <!-- End Call Button -->
        <button onclick="endDemoVideoCall()" style="background: #d32f2f; color: #fff; border: none; padding: 0 24px; height: 48px; border-radius: 24px; font-weight: 700; font-size: 0.92rem; cursor: pointer; display: flex; align-items: center; gap: 8px; margin-left: 12px; transition: background 0.2s;" title="Leave Mentorship Call">
          <span>📞</span> End Call
        </button>
      </div>
    </div>
  `;

  openModal('demo-videocall-modal');

  // Start simulated timer & speech sequence
  startDemoCallTimer(mentor);

  // Attempt real webcam preview if user grants permission; falls back gracefully
  initDemoWebcam();
}

function initDemoWebcam() {
  if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
    navigator.mediaDevices.getUserMedia({ video: true, audio: false })
      .then(stream => {
        demoUserMediaStream = stream;
        const videoEl = document.getElementById('demo-student-camera');
        const placeholder = document.getElementById('demo-camera-placeholder');
        if (videoEl && placeholder) {
          videoEl.srcObject = stream;
          videoEl.style.display = 'block';
          placeholder.style.display = 'none';
        }
      })
      .catch(err => {
        console.log("Webcam preview access info:", err.message);
      });
  }
}

function startDemoCallTimer(mentor) {
  clearInterval(demoCallTimer);
  const timerEl = document.getElementById('demo-call-timer');
  const speechEl = document.getElementById('mentor-status-text');

  const mentorMessages = [
    `"Let's review your goals and technical prep roadmap."`,
    `"Feel free to share your resume or code projects."`,
    `"System design and DSA fundamentals are key for top tier roles."`,
    `"Remember to highlight your impact in internship projects."`,
    `"You are on the right track! Always happy to guide as an alumnus."`
  ];
  let msgIdx = 0;

  demoCallTimer = setInterval(() => {
    demoCallSeconds++;
    const mins = String(Math.floor(demoCallSeconds / 60)).padStart(2, '0');
    const secs = String(demoCallSeconds % 60).padStart(2, '0');
    if (timerEl) timerEl.textContent = `${mins}:${secs}`;

    // Periodically update mentor's talking message
    if (demoCallSeconds % 8 === 0 && speechEl) {
      msgIdx = (msgIdx + 1) % mentorMessages.length;
      speechEl.textContent = mentorMessages[msgIdx];
    }
  }, 1000);
}

function toggleDemoCallAudio() {
  isDemoAudioMuted = !isDemoAudioMuted;
  const btn = document.getElementById('demo-btn-mic');
  if (btn) {
    if (isDemoAudioMuted) {
      btn.textContent = '🔇';
      btn.style.background = '#b71c1c';
      showToast("Your microphone is muted", "info");
    } else {
      btn.textContent = '🎤';
      btn.style.background = '#2e2e2e';
      showToast("Your microphone is live", "success");
    }
  }
}

function toggleDemoCallCamera() {
  isDemoVideoOff = !isDemoVideoOff;
  const btn = document.getElementById('demo-btn-cam');
  const videoEl = document.getElementById('demo-student-camera');
  const placeholder = document.getElementById('demo-camera-placeholder');

  if (demoUserMediaStream) {
    demoUserMediaStream.getVideoTracks().forEach(track => track.enabled = !isDemoVideoOff);
  }

  if (btn) {
    if (isDemoVideoOff) {
      btn.textContent = '🚫';
      btn.style.background = '#b71c1c';
      if (videoEl) videoEl.style.display = 'none';
      if (placeholder) placeholder.style.display = 'flex';
      showToast("Camera disabled", "info");
    } else {
      btn.textContent = '📹';
      btn.style.background = '#2e2e2e';
      if (videoEl && demoUserMediaStream) videoEl.style.display = 'block';
      if (placeholder && demoUserMediaStream) placeholder.style.display = 'none';
      showToast("Camera enabled", "success");
    }
  }
}

function toggleDemoCallScreenShare() {
  showToast("Screen Share active: presenting your screen to the mentor.", "info");
}

function promptDemoCallNotes(mentorName) {
  const note = prompt(`Send a quick question to ${mentorName} in call chat:`, "Can you review my resume project section?");
  if (note && note.trim()) {
    showToast(`Question sent to ${mentorName}!`, "success");
    const speechEl = document.getElementById('mentor-status-text');
    if (speechEl) {
      speechEl.textContent = `"${mentorName}: Got your question on '${note.trim()}', let's discuss it!"`;
    }
  }
}

function endDemoVideoCall() {
  clearInterval(demoCallTimer);
  if (demoUserMediaStream) {
    demoUserMediaStream.getTracks().forEach(track => track.stop());
    demoUserMediaStream = null;
  }
  closeModal('demo-videocall-modal');
  showToast("Mentorship video session ended. Feedback saved!", "success");
}
