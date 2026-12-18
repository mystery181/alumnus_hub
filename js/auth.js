/**
 * AlumnusHub - Authentication & Role Controller
 * Powered by Firebase Authentication with Local Storage Sync
 */

const Auth = {
  getUser() {
    return DB.getCurrentUser();
  },

  isLoggedIn() {
    return !!DB.getCurrentUser();
  },

  isStudent() {
    const user = this.getUser();
    return user && user.role === 'student';
  },

  isAlumni() {
    const user = this.getUser();
    return user && user.role === 'alumni';
  },

  isAdmin() {
    const user = this.getUser();
    return user && user.role === 'admin';
  },

  /**
   * Email + Password Login
   */
  async login(identifier, password, expectedRole) {
    if (typeof FirebaseService !== 'undefined') {
      return await FirebaseService.login(identifier, password, expectedRole);
    }

    // Fallback if Firebase config script hasn't loaded
    const users = DB.getUsers();
    const cleanId = identifier.trim().toLowerCase();
    const user = users.find(u => {
      const emailMatch = u.email.toLowerCase() === cleanId;
      const rollMatch = u.rollNo && u.rollNo.toLowerCase() === cleanId;
      return (emailMatch || rollMatch) && (!expectedRole || u.role === expectedRole);
    });

    if (!user) {
      return { success: false, message: "No account found matching credentials for the selected role." };
    }

    DB.setCurrentUser(user);
    return { success: true, user, message: "✅ Login successful!" };
  },

  /**
   * Google Sign-In
   */
  async loginWithGoogle(expectedRole) {
    if (typeof FirebaseService !== 'undefined') {
      return await FirebaseService.loginWithGoogle(expectedRole);
    }
    return { success: false, message: "Google Sign-In requires Firebase configuration." };
  },

  /**
   * Register Student
   */
  async registerStudent(formData) {
    if (typeof FirebaseService !== 'undefined') {
      return await FirebaseService.register(formData.email, formData.password || "password123", {
        name: formData.name,
        role: "student",
        department: formData.department || "B.Tech",
        batch: formData.batch || "2026",
        rollNo: formData.rollNo,
        phone: formData.phone,
        currentSemester: formData.currentSemester || "Semester 5"
      });
    }

    // Fallback
    const users = DB.getUsers();
    if (users.some(u => u.email.toLowerCase() === formData.email.toLowerCase())) {
      return { success: false, message: "An account with this email already exists." };
    }

    const newStudent = {
      id: "usr_student_" + Date.now(),
      name: formData.name,
      email: formData.email,
      rollNo: formData.rollNo || (formData.department + "/" + formData.batch + "/" + Math.floor(100 + Math.random() * 900)),
      role: "student",
      department: formData.department || "B.Tech",
      batch: formData.batch || "2026",
      currentSemester: formData.currentSemester || "Semester 5",
      interests: formData.interests ? formData.interests.split(',').map(s => s.trim()) : ["Engineering", "Software"],
      avatar: typeof getInitialsAvatar === 'function' ? getInitialsAvatar(formData.name, "student") : "",
      phone: formData.phone || ""
    };

    users.push(newStudent);
    DB.saveUsers(users);
    DB.setCurrentUser(newStudent);
    return { success: true, user: newStudent, message: "✅ Student account created!" };
  },

  /**
   * Register Alumni
   */
  async registerAlumni(formData) {
    if (typeof FirebaseService !== 'undefined') {
      return await FirebaseService.register(formData.email, formData.password || "password123", {
        name: formData.name,
        role: "alumni",
        department: formData.department || "B.Tech",
        batch: formData.batch || "2022",
        company: formData.company || "",
        designation: formData.designation || "",
        domain: formData.domain || "",
        skills: formData.skills ? formData.skills.split(',').map(s => s.trim()) : [],
        linkedin: formData.linkedin,
        bio: formData.bio
      });
    }

    // Fallback
    const users = DB.getUsers();
    if (users.some(u => u.email.toLowerCase() === formData.email.toLowerCase())) {
      return { success: false, message: "An account with this email already exists." };
    }

    const newAlumni = {
      id: "usr_alumni_" + Date.now(),
      name: formData.name,
      email: formData.email,
      role: "alumni",
      department: formData.department || "B.Tech",
      batch: formData.batch || "2022",
      company: formData.company || "",
      designation: formData.designation || "",
      domain: formData.domain || "Technology",
      location: formData.location || "India",
      skills: formData.skills ? formData.skills.split(',').map(s => s.trim()) : [],
      avatar: typeof getInitialsAvatar === 'function' ? getInitialsAvatar(formData.name, "alumni") : "",
      linkedin: formData.linkedin || "",
      bio: formData.bio || "Alumnus eager to support current students.",
      availableForMentorship: true,
      sessionsCompleted: 0
    };

    users.push(newAlumni);
    DB.saveUsers(users);
    DB.setCurrentUser(newAlumni);
    return { success: true, user: newAlumni, message: "✅ Alumni account created!" };
  },

  /**
   * Password Reset
   */
  async resetPassword(email) {
    if (typeof FirebaseService !== 'undefined') {
      return await FirebaseService.resetPassword(email);
    }
    return { success: false, message: "Password reset requires Firebase configuration." };
  },

  /**
   * Logout
   */
  logout() {
    if (typeof FirebaseService !== 'undefined') {
      FirebaseService.logout();
    } else {
      DB.setCurrentUser(null);
      window.location.href = "index.html";
    }
  }
};
