# AlumnusHub - Centralized Alumni & Mentorship Platform

**University Alumni & Mentorship Portal** | Department of Computer Science & Applications, University of Allahabad

AlumnusHub is a unified web application bridging students, alumni, and academic institutions for lifelong collaboration, domain-based mentorship, career events, and alumni donations.

---

## 🎨 Theme & Visual Design
- Built following the chocolate-brown (`#3e2723`) and warm ivory cream (`#faf6f0`) design system.
- Top banner with **Recent Highlights** and clickable shortcut chips (`🎓 Top Alumni Spotlight`, `📅 Next Event: Tech Talk`, `✨ New Job Posts`).
- Rounded pill buttons for **Registration** and **Login**.
- Section headings matching the bold academic style (e.g. **Upcoming Events**).

---

## 🚀 How to Run in ANY IDE or Environment

This project is 100% self-contained and can be run effortlessly using any of the following methods:

### Option 1: Direct Double-Click (Zero Setup)
1. Double-click `index.html` or `start_website.bat`.
2. It opens immediately in Google Chrome, Edge, Brave, or Firefox.
3. All features, logins, filters, and payment receipts work out of the box with the universal client data store.

### Option 2: Visual Studio Code (Live Server)
1. Open the `alumnushub` folder in **Visual Studio Code**.
2. Right-click `index.html` and click **"Open with Live Server"**.
3. Access at `http://127.0.0.1:5500/index.html`.

### Option 3: Node.js Express Server
1. Double-click `start_node_server.bat` OR run in terminal:
   ```bash
   node backend/server.js
   ```
2. Open `http://localhost:3000` in your browser.

### Option 4: XAMPP / Apache & MySQL (PHP Backend)
1. Copy the `alumnushub` folder into your XAMPP `htdocs` directory (e.g. `C:\xampp\htdocs\alumnushub`).
2. Open **phpMyAdmin** (`http://localhost/phpmyadmin`).
3. Import `database/schema.sql` followed by `database/seed_data.sql`.
4. Open `http://localhost/alumnushub` in your browser.

---

## 🔑 Demo Login Credentials

For convenience and instant evaluation, you can use the built-in fast demo buttons on `login.html`, or enter:

| Role | Email / Identifier | Password | Description |
|---|---|---|---|
| **Student** | `student@alumnus.edu` (or `BCA/2024/042`) | `password123` | Ayush Saxena (BCA 5th Semester) |
| **Alumni** | `alumni@tech.com` | `password123` | Aman Verma (Google Senior SWE, Batch 2021) |
| **Alumni** | `pooja.t@cloudcorp.com` | `password123` | Pooja Trivedi (Microsoft Cloud Architect, Batch 2020) |
| **Admin** | `admin@alumnus.edu` | `admin123` | Dr. Arvind Kumar Sharma (HoD Computer Science) |

---

## 🌟 Core Modules & Features

1. **Authentication & Role Management (`login.html`)**:
   - 3 dedicated role login portals: Student, Alumni, and Administrator.
   - Registration for new students and alumni with degree, batch, company, and skill fields.
   - Session state persistence in `localStorage` and role badges in the navigation bar.

2. **Events Hub with Access Control Guard (`events.html`)**:
   - Public preview: Any guest visiting the website can view event cards, categories, dates, and speaker overviews.
   - **Login Guard**: Clicking an event card or "View Details & RSVP" while logged out prompts an authentication modal explaining that confidential meeting links and seat reservations require account login, with a direct redirect to `login.html`.
   - Logged-in full disclosure modal: Google Meet/Zoom links, minute-by-minute timetable, and seat RSVP pass.

3. **Domain-Filtered Mentorship (`mentorship.html`)**:
   - Multi-criteria filter system:
     - Filter by **Domain** (AI & ML, Cloud & DevOps, Full Stack Web Development, Data Science, Cyber Security).
     - Filter by **Course/Department** (BCA, MCA).
     - Filter by **Company** (Google, Microsoft, Amazon, Deloitte, TCS).
   - 1-on-1 session scheduling modal with topics, dates, and instant confirmation.

4. **Alumni Donation Portal (`donation.html`)**:
   - Purpose tagging: Student Scholarships, Computer Lab Infrastructure, Research Library, Incubation Center.
   - **5 Interactive Payment Methods**:
     1. UPI & QR Code (Google Pay, PhonePe, Paytm, BHIM)
     2. Credit & Debit Cards (Visa, MasterCard, RuPay)
     3. Net Banking (SBI, HDFC, ICICI, Axis)
     4. NEFT / RTGS Direct Bank Transfer
     5. Institutional Cheque / Demand Draft
   - Interactive payment simulation with OTP verification.
   - **Automated 80G Digital Tax-Exempt Receipt Generator** with university seal, printable view (`window.print()`).

5. **Searchable Alumni Directory (`directory.html`)**:
   - Directory across graduation batches (2018 - 2024), departments, and companies.

6. **About AlumnusHub (`about.html`)**:
   - Project synopsis, problem statement, role-based workflows, and algorithmic details.

---

## 📁 File Structure

```
alumnushub/
├── index.html              # Main Landing Page (matching screenshot theme)
├── login.html              # 3-Role Login & Registration Page
├── events.html             # Events Board with Public Cards & Login Guard
├── mentorship.html         # Mentorship Booking with Domain & Skill Filters
├── donation.html           # Donation Portal with 5 Payment Methods & Digital Receipts
├── directory.html          # Searchable Alumni Directory
├── about.html              # Project Synopsis, Workflow Guide & Algorithms
├── css/
│   ├── style.css           # Chocolate brown & cream design system
│   ├── components.css      # Modals, tabs, cards, receipt templates
│   └── responsive.css      # Mobile & tablet responsiveness
├── js/
│   ├── data.js             # Initial seed database & storage API
│   ├── auth.js             # Authentication, role session & demo logins
│   ├── app.js              # Header state, badges & toast notifications
│   ├── events.js           # Events rendering, filter & login guard
│   ├── mentorship.js       # Mentorship filter & booking flow
│   ├── donation.js         # 5 payment options & digital 80G receipt generator
│   └── directory.js        # Alumni search & filter
├── database/
│   ├── schema.sql          # MySQL database schema
│   └── seed_data.sql       # Initial sample database rows
├── backend/
│   ├── server.js           # Node.js Express REST API & static server
│   ├── package.json        # NPM dependencies
│   ├── api.php             # PHP backend script (for XAMPP/Apache)
│   └── db_config.php       # PHP MySQL connection helper
├── start_website.bat       # One-click Windows runner
├── start_node_server.bat  # One-click Node.js server launcher
└── README.md               # Project documentation
```
