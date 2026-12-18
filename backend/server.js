/**
 * AlumnusHub - Comprehensive Node.js Express REST API Backend
 * Multi-portal backend covering:
 *  - Events & RSVPs
 *  - 1-on-1 Mentorship Sessions & Video Call metadata
 *  - Earmarked Institutional Donations & Section 80G Receipts
 *  - Alumni Directory & Search with Filters
 *  - Job Postings & Career Referrals
 *  - Student-Alumni Discussion Forum & Questions
 *  - System Health & Analytics Summary
 */

const express = require('express');
const http = require('http');
const path = require('path');
const fs = require('fs');

const app = express();
app.use(express.json());

// Enable CORS for external API clients
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// Static frontend root
const publicPath = path.join(__dirname, '..');
app.use(express.static(publicPath));
app.use('/alumnushub', express.static(publicPath));

// In-memory / JSON persistence for server API
const dbFilePath = path.join(__dirname, 'server_db.json');

function seedDatabase() {
  return {
    events: [
      {
        id: "evt_1",
        title: "Tech Talk: Cracking Tier-1 Tech Interviews & System Design",
        category: "Tech Talk",
        badge: "Upcoming Live",
        date: "2026-12-05",
        time: "06:30 PM - 08:00 PM IST",
        mode: "Virtual (Google Meet)",
        meetLink: "https://meet.google.com/alm-tech-talk",
        venue: "Online Conference Room 1",
        speakerName: "Aman Verma",
        speakerRole: "Senior Software Engineer @ Google (B.Tech '21)",
        totalSeats: 250,
        registeredCount: 164,
        rsvps: []
      },
      {
        id: "evt_2",
        title: "Hands-on Workshop: Building & Deploying Microservices on AWS",
        category: "Workshop",
        badge: "Hands-on Lab",
        date: "2026-12-12",
        time: "02:00 PM - 05:00 PM IST",
        mode: "Hybrid (Campus Lab 3 + Stream)",
        meetLink: "https://meet.google.com/alm-aws-cloud",
        venue: "Main Computer Center, Lab 3 & Online",
        speakerName: "Rohit Srivastava",
        speakerRole: "Full Stack Lead Engineer @ Amazon (B.Tech '19)",
        totalSeats: 120,
        registeredCount: 94,
        rsvps: []
      },
      {
        id: "evt_3",
        title: "Annual Alumni Grand Reunion & Networking Summit 2026-2027",
        category: "Reunion",
        badge: "Campus Event",
        date: "2026-12-20",
        time: "10:00 AM - 07:00 PM IST",
        mode: "Offline On-Campus",
        meetLink: "https://maps.google.com/?q=University+Auditorium",
        venue: "University Central Auditorium & Convocation Lawn",
        speakerName: "Distinguished Alumni Panel",
        speakerRole: "Leaders across B.Tech, BCA, MCA, MBA & B.Sc Batches",
        totalSeats: 600,
        registeredCount: 420,
        rsvps: []
      },
      {
        id: "evt_4",
        title: "Masterclass: Enterprise Cybersecurity & Zero Trust Frameworks",
        category: "Tech Talk",
        badge: "Industry Insight",
        date: "2026-12-28",
        time: "05:00 PM - 06:30 PM IST",
        mode: "Virtual (Zoom Webinar)",
        meetLink: "https://zoom.us/j/alm-cyber-sec-talk",
        venue: "Online Webinar Portal",
        speakerName: "Vikram Singhania",
        speakerRole: "Lead Security Analyst @ TCS Cyber Defense (MCA '18)",
        totalSeats: 200,
        registeredCount: 145,
        rsvps: []
      }
    ],

    donations: [
      {
        id: "TXN-ALM-89211",
        donorName: "Rajesh K. Gupta",
        donorEmail: "rajesh.gupta@oracle.com",
        university: "MNNIT Allahabad (Motilal Nehru National Institute of Technology)",
        batch: "2014",
        degree: "B.Tech",
        amount: 50000,
        purpose: "Computer Lab Infrastructure",
        paymentMethod: "UPI / QR Code",
        date: "2026-11-18",
        status: "Completed",
        receiptNo: "REC-2026-0941",
        donorMessage: "Proud to support modern GPUs and hardware."
      },
      {
        id: "TXN-ALM-89212",
        donorName: "Neha Chawla",
        donorEmail: "neha.c@cognizant.com",
        university: "Banaras Hindu University (BHU), Varanasi",
        batch: "2017",
        degree: "MBA",
        amount: 25000,
        purpose: "Student Merit Scholarships",
        paymentMethod: "Credit Card",
        date: "2026-11-15",
        status: "Completed",
        receiptNo: "REC-2026-0938",
        donorMessage: "In honor of my professors who supported me."
      }
    ],

    mentorships: [
      {
        id: "mnt_1",
        mentorId: "usr_alumni_1",
        mentorName: "Aman Verma",
        mentorEmail: "alumni@tech.com",
        studentName: "Ayush Saxena",
        studentEmail: "student@alumnus.edu",
        topic: "DSA Preparation & Mock Technical Interview",
        domain: "Artificial Intelligence & ML",
        date: "2026-12-08",
        timeSlot: "07:00 PM IST",
        status: "Confirmed",
        meetUrl: "https://meet.google.com/alm-session-9812",
        notes: "Dynamic programming and LeetCode Medium problem reviews."
      }
    ],

    alumniDirectory: [
      {
        id: "alm_1",
        name: "Aman Verma",
        company: "Google",
        designation: "Senior Software Engineer",
        department: "B.Tech",
        batch: "2021",
        domain: "Artificial Intelligence & ML",
        location: "Bengaluru, Karnataka",
        availableForMentorship: true,
        linkedin: "https://linkedin.com/in/amanverma"
      },
      {
        id: "alm_2",
        name: "Pooja Trivedi",
        company: "Microsoft",
        designation: "Cloud Solution Architect",
        department: "BCA",
        batch: "2020",
        domain: "Cloud & DevOps",
        location: "Hyderabad, Telangana",
        availableForMentorship: true,
        linkedin: "https://linkedin.com/in/poojatrivedi"
      },
      {
        id: "alm_3",
        name: "Rohit Srivastava",
        company: "Amazon",
        designation: "Full Stack Tech Lead",
        department: "B.Tech",
        batch: "2019",
        domain: "Full Stack Web Development",
        location: "Gurugram, Haryana",
        availableForMentorship: true,
        linkedin: "https://linkedin.com/in/rohitsrivastava"
      },
      {
        id: "alm_4",
        name: "Ananya Roy",
        company: "Amazon Operations",
        designation: "Senior Product Manager",
        department: "MBA",
        batch: "2021",
        domain: "Product & Business Strategy",
        location: "Bengaluru, Karnataka",
        availableForMentorship: true,
        linkedin: "https://linkedin.com/in/ananyaroy"
      }
    ],

    jobs: [
      {
        id: "job_1",
        title: "Associate Software Development Engineer (SDE-1)",
        company: "Google India",
        location: "Bengaluru / Hyderabad (Hybrid)",
        type: "Full-Time",
        postedBy: "Aman Verma (Alumnus '21)",
        experience: "0-2 Years",
        salaryRange: "₹18-24 LPA",
        tags: ["C++", "Java", "Python", "Data Structures"],
        applyUrl: "https://careers.google.com",
        referralAvailable: true
      },
      {
        id: "job_2",
        title: "Cloud & DevOps Trainee Engineer",
        company: "Microsoft IDC",
        location: "Hyderabad / Noida",
        type: "Full-Time",
        postedBy: "Pooja Trivedi (Alumna '20)",
        experience: "Fresher / 2026 Batch",
        salaryRange: "₹14-18 LPA",
        tags: ["Azure", "Docker", "Linux", "Kubernetes"],
        applyUrl: "https://careers.microsoft.com",
        referralAvailable: true
      },
      {
        id: "job_3",
        title: "Product Analyst / APM Intern",
        company: "Amazon",
        location: "Bengaluru",
        type: "Internship (6 Months)",
        postedBy: "Ananya Roy (Alumna '21)",
        experience: "Final Year MBA / B.Tech",
        salaryRange: "₹65,000 / month stipend",
        tags: ["SQL", "Analytics", "Roadmaps", "A/B Testing"],
        applyUrl: "https://amazon.jobs",
        referralAvailable: true
      }
    ],

    discussions: [
      {
        id: "disc_1",
        authorName: "Ayush Saxena",
        authorRole: "Student (B.Tech 3rd Year)",
        title: "How to effectively approach System Design for Tier-1 off-campus drives?",
        category: "Career Guidance",
        content: "I have prepared DSA topics up to Leetcode Medium. What is the recommended roadmap to start Low Level & High Level System Design for freshers?",
        createdAt: "2026-11-20T10:30:00Z",
        upvotes: 18,
        replies: [
          {
            id: "rep_1",
            authorName: "Aman Verma",
            authorRole: "Senior SWE @ Google",
            content: "Focus on OOP design patterns, SOLID principles, and designing basic rate limiters and URL shorteners first. Don't overcomplicate microservices early on.",
            createdAt: "2026-11-20T14:15:00Z"
          }
        ]
      }
    ]
  };
}

function readDb() {
  if (!fs.existsSync(dbFilePath)) {
    const seed = seedDatabase();
    fs.writeFileSync(dbFilePath, JSON.stringify(seed, null, 2));
    return seed;
  }
  try {
    return JSON.parse(fs.readFileSync(dbFilePath, 'utf8'));
  } catch (err) {
    const seed = seedDatabase();
    fs.writeFileSync(dbFilePath, JSON.stringify(seed, null, 2));
    return seed;
  }
}

function writeDb(data) {
  fs.writeFileSync(dbFilePath, JSON.stringify(data, null, 2));
}

// ─────────────────────────────────────────────────────────────
// 1. HEALTH & METRICS / ANALYTICS
// ─────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    project: 'AlumnusHub',
    version: '2.5.0',
    timestamp: new Date().toISOString()
  });
});

app.get('/api/stats', (req, res) => {
  const db = readDb();
  const totalDonationsAmount = (db.donations || []).reduce((acc, d) => acc + (d.amount || 0), 0);
  res.json({
    totalEvents: (db.events || []).length,
    totalAlumni: (db.alumniDirectory || []).length,
    totalMentorships: (db.mentorships || []).length,
    totalDonationsCount: (db.donations || []).length,
    totalFundsRaisedINR: totalDonationsAmount,
    openJobs: (db.jobs || []).length,
    communityDiscussions: (db.discussions || []).length
  });
});

// ─────────────────────────────────────────────────────────────
// 2. EVENTS & RSVPs
// ─────────────────────────────────────────────────────────────
app.get('/api/events', (req, res) => {
  const db = readDb();
  const { category, search } = req.query;
  let events = db.events || [];

  if (category && category !== 'All') {
    events = events.filter(e => e.category && e.category.toLowerCase() === category.toLowerCase());
  }

  if (search) {
    const q = search.toLowerCase();
    events = events.filter(e =>
      e.title.toLowerCase().includes(q) ||
      (e.speakerName && e.speakerName.toLowerCase().includes(q))
    );
  }

  res.json(events);
});

app.get('/api/events/:id', (req, res) => {
  const db = readDb();
  const event = (db.events || []).find(e => e.id === req.params.id);
  if (!event) return res.status(404).json({ error: 'Event not found' });
  res.json(event);
});

app.post('/api/events/:id/rsvp', (req, res) => {
  const db = readDb();
  const event = (db.events || []).find(e => e.id === req.params.id);
  if (!event) return res.status(404).json({ error: 'Event not found' });

  const { studentName, studentEmail, studentRoll } = req.body;
  if (!studentEmail) {
    return res.status(400).json({ error: 'Student email is required for RSVP' });
  }

  event.rsvps = event.rsvps || [];
  const alreadyRsvped = event.rsvps.some(r => r.email.toLowerCase() === studentEmail.toLowerCase());
  if (alreadyRsvped) {
    return res.status(409).json({ message: 'RSVP pass already issued for this email', passId: 'PASS-' + event.id });
  }

  const pass = {
    passId: "PASS-" + Math.floor(10000 + Math.random() * 90000),
    name: studentName || "Student Attendee",
    email: studentEmail,
    roll: studentRoll || "Enrolled",
    registeredAt: new Date().toISOString()
  };

  event.rsvps.push(pass);
  event.registeredCount = (event.registeredCount || 0) + 1;
  writeDb(db);

  res.status(201).json({
    success: true,
    message: `RSVP Pass confirmed for ${event.title}!`,
    pass: pass,
    meetLink: event.meetLink
  });
});

// ─────────────────────────────────────────────────────────────
// 3. MENTORSHIP & VIDEO CALL SESSIONS
// ─────────────────────────────────────────────────────────────
app.get('/api/mentorships', (req, res) => {
  const db = readDb();
  res.json(db.mentorships || []);
});

app.post('/api/mentorships', (req, res) => {
  const db = readDb();
  const { mentorId, mentorName, studentName, studentEmail, topic, domain, date, timeSlot, notes } = req.body;

  if (!mentorId || !date || !timeSlot) {
    return res.status(400).json({ error: 'mentorId, date, and timeSlot are required.' });
  }

  const sessionId = "mnt_" + Date.now();
  const newSession = {
    id: sessionId,
    mentorId,
    mentorName: mentorName || "Alumni Mentor",
    studentName: studentName || "Student",
    studentEmail: studentEmail || "student@alumnus.edu",
    topic: topic || "1-on-1 Mentorship & Career Guidance",
    domain: domain || "Technology",
    date,
    timeSlot,
    status: "Confirmed",
    meetUrl: "https://meet.google.com/alm-session-" + Math.floor(1000 + Math.random() * 9000),
    notes: notes || "",
    createdAt: new Date().toISOString()
  };

  db.mentorships = db.mentorships || [];
  db.mentorships.unshift(newSession);
  writeDb(db);

  res.status(201).json({
    success: true,
    message: "Mentorship session scheduled successfully!",
    session: newSession
  });
});

// ─────────────────────────────────────────────────────────────
// 4. DONATIONS & SECTION 80G TAX RECEIPTS
// ─────────────────────────────────────────────────────────────
app.get('/api/donations', (req, res) => {
  const db = readDb();
  res.json(db.donations || []);
});

app.post('/api/donations', (req, res) => {
  const db = readDb();
  const { donorName, donorEmail, university, amount, purpose, paymentMethod, donorMessage, batch, degree } = req.body;

  const numericAmount = parseInt(amount) || 1000;
  const targetUniv = university || "University of Allahabad, Prayagraj";

  const txnId = "TXN-ALM-" + Math.floor(10000 + Math.random() * 90000);
  const receiptNo = "REC-2026-" + Math.floor(1000 + Math.random() * 9000);

  const newDonation = {
    id: txnId,
    donorName: donorName || "Anonymous Alumnus",
    donorEmail: donorEmail || "donor@alumnus.edu",
    university: targetUniv,
    batch: batch || "Alumnus Contributor",
    degree: degree || "Higher Education",
    amount: numericAmount,
    purpose: purpose || "General Welfare & Lab Infrastructure",
    paymentMethod: paymentMethod || "Online Gateway (UPI/Card)",
    date: new Date().toISOString().split('T')[0],
    status: "Completed",
    receiptNo: receiptNo,
    donorMessage: donorMessage || "Proud to support alma mater excellence."
  };

  db.donations = db.donations || [];
  db.donations.unshift(newDonation);
  writeDb(db);

  res.status(201).json({
    success: true,
    message: `Payment of ₹${numericAmount.toLocaleString('en-IN')} routed to ${targetUniv}!`,
    donation: newDonation
  });
});

// ─────────────────────────────────────────────────────────────
// 5. JOBS & REFERRAL BOARD
// ─────────────────────────────────────────────────────────────
app.get('/api/jobs', (req, res) => {
  const db = readDb();
  res.json(db.jobs || []);
});

app.post('/api/jobs', (req, res) => {
  const db = readDb();
  const { title, company, location, type, experience, salaryRange, tags, applyUrl, postedBy } = req.body;

  if (!title || !company) {
    return res.status(400).json({ error: 'Job title and company are required.' });
  }

  const newJob = {
    id: "job_" + Date.now(),
    title,
    company,
    location: location || "India (Remote/Hybrid)",
    type: type || "Full-Time",
    experience: experience || "0-2 Years",
    salaryRange: salaryRange || "Industry Standard",
    tags: Array.isArray(tags) ? tags : ["Tech", "Engineering"],
    applyUrl: applyUrl || "https://linkedin.com/jobs",
    postedBy: postedBy || "Verified Alumnus",
    postedDate: new Date().toISOString().split('T')[0],
    referralAvailable: true
  };

  db.jobs = db.jobs || [];
  db.jobs.unshift(newJob);
  writeDb(db);

  res.status(201).json({
    success: true,
    message: "New alumni opportunity published!",
    job: newJob
  });
});

// ─────────────────────────────────────────────────────────────
// 6. STUDENT-ALUMNI COMMUNITY DISCUSSIONS
// ─────────────────────────────────────────────────────────────
app.get('/api/discussions', (req, res) => {
  const db = readDb();
  res.json(db.discussions || []);
});

app.post('/api/discussions', (req, res) => {
  const db = readDb();
  const { authorName, authorRole, title, category, content } = req.body;

  if (!title || !content) {
    return res.status(400).json({ error: 'Discussion title and content are required.' });
  }

  const newPost = {
    id: "disc_" + Date.now(),
    authorName: authorName || "Community Member",
    authorRole: authorRole || "Student",
    title,
    category: category || "General Q&A",
    content,
    createdAt: new Date().toISOString(),
    upvotes: 0,
    replies: []
  };

  db.discussions = db.discussions || [];
  db.discussions.unshift(newPost);
  writeDb(db);

  res.status(201).json({
    success: true,
    message: "Discussion question posted!",
    post: newPost
  });
});

app.post('/api/discussions/:id/reply', (req, res) => {
  const db = readDb();
  const post = (db.discussions || []).find(d => d.id === req.params.id);
  if (!post) return res.status(404).json({ error: 'Discussion not found' });

  const { authorName, authorRole, content } = req.body;
  if (!content) return res.status(400).json({ error: 'Reply content cannot be empty' });

  const reply = {
    id: "rep_" + Date.now(),
    authorName: authorName || "Alumnus Mentor",
    authorRole: authorRole || "Alumnus",
    content,
    createdAt: new Date().toISOString()
  };

  post.replies = post.replies || [];
  post.replies.push(reply);
  writeDb(db);

  res.status(201).json({
    success: true,
    message: "Reply added to discussion!",
    reply
  });
});

// Fallback to index.html for client-side routing
app.get('*', (req, res) => {
  res.sendFile(path.join(publicPath, 'index.html'));
});

// Helper to bind server across configured ports
function startListener(port, label) {
  const server = http.createServer(app);
  server.listen(port, '0.0.0.0', () => {
    console.log(`  ✓ ${label}: http://localhost:${port} (or http://127.0.0.1:${port})`);
  });
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.log(`  ℹ Port ${port} is already in use (skipping ${label})`);
    } else {
      console.warn(`  ! Port ${port} notice: ${err.message}`);
    }
  });
}

console.log('===============================================================');
console.log('  🎓 ALUMNUSHUB - EXPANDED ENTERPRISE BACKEND ACTIVE');
console.log('===============================================================');
console.log('  Available Access Endpoints:');
console.log('  - GET  /api/health            (System Status)');
console.log('  - GET  /api/stats             (Platform Totals & Metrics)');
console.log('  - GET  /api/events            (Events catalog)');
console.log('  - POST /api/events/:id/rsvp   (Reserve Pass & Meet link)');
console.log('  - GET  /api/mentorships       (Scheduled 1-on-1 sessions)');
console.log('  - POST /api/mentorships       (Book new mentoring session)');
console.log('  - GET  /api/donations         (Earmarked institutional gifts)');
console.log('  - POST /api/donations         (Process contribution & 80G)');
console.log('  - GET  /api/jobs              (Alumni Job & Referral Board)');
console.log('  - POST /api/jobs              (Post new career opportunity)');
console.log('  - GET  /api/discussions       (Community Q&A Feed)');
console.log('  - POST /api/discussions       (Post questions/replies)');
console.log('===============================================================');

// Listen on primary port 3000
startListener(3000, 'Primary Port 3000');

// Also listen on alternative port 8000
startListener(8000, 'Alternative Port 8000');
