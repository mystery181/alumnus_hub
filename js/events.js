/**
 * AlumnusHub - Events Module
 * Public preview of event cards + Login Guard for Full Disclosure & RSVP
 */

let activeCategory = 'All';
let searchQuery = '';

function renderEventsList(containerId = 'events-grid', limit = null) {
  const container = document.getElementById(containerId);
  if (!container) return;

  let events = DB.getEvents();

  if (activeCategory !== 'All') {
    events = events.filter(e => e.category.toLowerCase() === activeCategory.toLowerCase());
  }

  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    events = events.filter(e => 
      e.title.toLowerCase().includes(q) || 
      e.speakerName.toLowerCase().includes(q) ||
      e.summary.toLowerCase().includes(q)
    );
  }

  if (limit && limit > 0) {
    events = events.slice(0, limit);
  }

  if (events.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 40px; background: #fff; border-radius: 12px; border: 1px solid var(--border-color);">
        <p style="font-size: 1.1rem; color: var(--text-muted);">No events found matching your criteria.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = events.map(evt => `
    <div class="event-card" onclick="handleEventClick('${evt.id}')" style="cursor: pointer;">
      <div class="event-card-img-wrap">
        <img src="${evt.thumbnail}" alt="${evt.title}" loading="lazy">
        <span class="event-card-category">${evt.category}</span>
        <span class="event-card-badge">${evt.badge}</span>
      </div>
      <div class="event-card-body">
        <div class="event-meta">
          <span class="event-meta-item">📅 ${evt.date}</span>
          <span class="event-meta-item">⏰ ${evt.time}</span>
        </div>
        <h3 class="event-card-title">${evt.title}</h3>
        <p class="event-card-desc">${evt.summary}</p>
        
        <div class="event-speaker-strip">
          <img src="${evt.speakerAvatar}" alt="${evt.speakerName}">
          <div>
            <div class="event-speaker-name">${evt.speakerName}</div>
            <div class="event-speaker-role">${evt.speakerRole}</div>
          </div>
        </div>

        <div class="event-card-footer">
          <button class="btn btn-sm btn-primary" style="width: 100%;" onclick="event.stopPropagation(); handleEventClick('${evt.id}')">
            View Details & RSVP →
          </button>
        </div>
      </div>
    </div>
  `).join('');
}

// Access Control Guard
function handleEventClick(eventId) {
  const events = DB.getEvents();
  const evt = events.find(e => e.id === eventId);
  if (!evt) return;

  if (!Auth.isLoggedIn()) {
    // Show login required modal
    showAuthGuardModal(evt);
  } else {
    // Show full disclosure modal
    showFullDisclosureModal(evt);
  }
}

function showAuthGuardModal(evt) {
  const modal = document.getElementById('auth-guard-modal');
  if (!modal) {
    alert("Please log in to your account to view confidential event details, meeting links, and register your seat.");
    window.location.href = "login.html?redirect=events.html";
    return;
  }

  document.getElementById('guard-event-title').textContent = evt.title;
  document.getElementById('guard-event-speaker').textContent = "Presented by: " + evt.speakerName + " (" + evt.speakerRole + ")";
  openModal('auth-guard-modal');
}

function showFullDisclosureModal(evt) {
  const modal = document.getElementById('event-disclosure-modal');
  if (!modal) return;

  document.getElementById('disc-title').textContent = evt.title;
  document.getElementById('disc-category').textContent = evt.category;
  document.getElementById('disc-date').textContent = evt.date + ' (' + evt.time + ')';
  document.getElementById('disc-venue').textContent = evt.venue;
  document.getElementById('disc-speaker').textContent = evt.speakerName + ' - ' + evt.speakerRole;
  document.getElementById('disc-meet-link').innerHTML = `<a href="${evt.meetLink}" target="_blank" style="color: var(--accent-terracotta); font-weight: bold; text-decoration: underline;">${evt.meetLink}</a>`;
  document.getElementById('disc-summary').textContent = evt.summary;

  const agendaList = document.getElementById('disc-agenda-list');
  if (agendaList && evt.fullDisclosure && evt.fullDisclosure.agenda) {
    agendaList.innerHTML = evt.fullDisclosure.agenda.map(item => `<li style="margin-bottom: 6px;">${item}</li>`).join('');
  }

  const rsvpBtn = document.getElementById('disc-rsvp-btn');
  if (rsvpBtn) {
    rsvpBtn.onclick = () => registerForEvent(evt);
  }

  openModal('event-disclosure-modal');
}

function registerForEvent(evt) {
  const user = Auth.getUser();
  if (!user) return;

  showToast(`Registration Confirmed for "${evt.title}"! We have emailed your digital ticket to ${user.email}.`, "success");
  closeModal('event-disclosure-modal');
}

function setEventFilter(category, btnElement) {
  activeCategory = category;
  document.querySelectorAll('.event-filter-pill').forEach(btn => btn.classList.remove('active'));
  if (btnElement) btnElement.classList.add('active');
  renderEventsList('events-grid');
}

function handleEventSearch(query) {
  searchQuery = query;
  renderEventsList('events-grid');
}
