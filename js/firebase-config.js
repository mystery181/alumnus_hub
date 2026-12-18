/**
 * AlumnusHub - Firebase Configuration & Initialization
 * =====================================================
 * IMPORTANT: Replace the placeholder values below with YOUR Firebase project config.
 * 
 * To get your config:
 * 1. Go to https://console.firebase.google.com
 * 2. Create a new project (or use an existing one)
 * 3. Click the gear icon → Project Settings → General → Your apps → Web app
 * 4. Click "Add app" (web icon </>) if you haven't already
 * 5. Copy the firebaseConfig object and paste it below
 * 6. Enable Authentication → Sign-in method → Email/Password (and optionally Google)
 */

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCD1vLBUEyU8LqkxH0yYXM8CGyThPReSNw",
  authDomain: "login-540ac.firebaseapp.com",
  projectId: "login-540ac",
  storageBucket: "login-540ac.firebasestorage.app",
  messagingSenderId: "455196833393",
  appId: "1:455196833393:web:ff23c7f33bb6331fd78dd0",
  measurementId: "G-PSM5B8JM91"
};
// ──────────────────────────────────────────────
// Firebase Initialization
// ──────────────────────────────────────────────
let firebaseApp = null;
let firebaseAuth = null;
let firebaseDb = null;
let isFirebaseConnected = false;
let googleProvider = null;

try {
  if (typeof firebase !== 'undefined') {
    firebaseApp = firebase.initializeApp(firebaseConfig);
    firebaseAuth = firebase.auth();
    // Only initialize Firestore if explicitly needed — it hangs if no database is created
    try {
      firebaseDb = firebase.firestore ? firebase.firestore() : null;
    } catch (fsInitErr) {
      console.warn("Firestore not available:", fsInitErr.message);
      firebaseDb = null;
    }
    googleProvider = new firebase.auth.GoogleAuthProvider();
    
    // Set auth persistence to LOCAL (survives browser restart)
    firebaseAuth.setPersistence(firebase.auth.Auth.Persistence.LOCAL);
    
    isFirebaseConnected = true;
    console.log("🔥 Firebase initialized successfully.");
  }
} catch (e) {
  console.warn("⚠️ Firebase initialization failed:", e.message);
  console.warn("   Make sure you've replaced the placeholder config in js/firebase-config.js");
  isFirebaseConnected = false;
}

// ──────────────────────────────────────────────
// Firebase Auth State Listener
// Keeps the local session in sync with Firebase
// ──────────────────────────────────────────────
if (firebaseAuth) {
  firebaseAuth.onAuthStateChanged(async (firebaseUser) => {
    if (firebaseUser) {
      // User is signed in with Firebase
      console.log("🔑 Firebase Auth State: Signed in as", firebaseUser.email);
      
      // Check if we already have a local session
      const currentLocal = DB ? DB.getCurrentUser() : null;
      if (!currentLocal) {
        // Restore session from Firebase user (e.g., after page refresh)
        const users = DB ? DB.getUsers() : [];
        const localMatch = users.find(u => u.email.toLowerCase() === firebaseUser.email.toLowerCase());
        
        if (localMatch) {
          DB.setCurrentUser(localMatch);
          // Refresh the UI if the page is already loaded
          if (typeof renderHeaderAuthState === 'function') {
            renderHeaderAuthState();
          }
        }
      }
    } else {
      console.log("🔓 Firebase Auth State: Signed out");
    }
  });
}

// ──────────────────────────────────────────────
// Firebase Service Layer
// Provides register, login, Google sign-in, 
// password reset, and logout
// ──────────────────────────────────────────────
const FirebaseService = {
  isAvailable() {
    return isFirebaseConnected && firebaseAuth;
  },

  /**
   * Register a new user with Email & Password
   */
  async register(email, password, profileData) {
    const cleanEmail = email.trim().toLowerCase();

    // Check local database for duplicates
    const localUsers = DB.getUsers();
    if (localUsers.some(u => u.email.toLowerCase() === cleanEmail)) {
      return { success: false, message: "An account with this email is already registered." };
    }

    let firebaseUid = "local_" + Date.now();
    let authCreatedInCloud = false;

    // Try real Firebase Auth
    if (this.isAvailable()) {
      try {
        const userCredential = await firebaseAuth.createUserWithEmailAndPassword(cleanEmail, password);
        if (userCredential && userCredential.user) {
          firebaseUid = userCredential.user.uid;
          authCreatedInCloud = true;

          // Set display name
          await userCredential.user.updateProfile({
            displayName: profileData.name
          });

          // Send email verification
          try {
            await userCredential.user.sendEmailVerification();
            console.log("📧 Verification email sent to", cleanEmail);
          } catch (verifyErr) {
            console.warn("Could not send verification email:", verifyErr.message);
          }

          // Save profile to Firestore (with timeout — skip if Firestore is not set up)
          if (firebaseDb) {
            try {
              const fsPromise = firebaseDb.collection("users").doc(firebaseUid).set({
                ...profileData,
                email: cleanEmail,
                uid: firebaseUid,
                createdAt: firebase.firestore.FieldValue.serverTimestamp()
              });
              const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error("Firestore timeout")), 5000));
              await Promise.race([fsPromise, timeoutPromise]);
            } catch (fsErr) {
              console.warn("Firestore write skipped:", fsErr.message);
            }
          }
        }
      } catch (fbError) {
        // Handle specific Firebase errors
        const errorMessages = {
          'auth/email-already-in-use': "This email is already registered. Please log in instead.",
          'auth/weak-password': "Password is too weak. Please use at least 6 characters.",
          'auth/invalid-email': "The email address is not valid.",
          'auth/operation-not-allowed': "Email/Password sign-in is not enabled. Please contact the administrator.",
          'auth/api-key-not-valid.-please-pass-a-valid-api-key.': "Firebase is not configured. Please set up your Firebase project."
        };

        if (errorMessages[fbError.code]) {
          return { success: false, message: errorMessages[fbError.code] };
        }
        
        // For API key / config errors, fall through to local registration
        console.warn("Firebase Auth Notice (" + fbError.code + "):", fbError.message);
      }
    }

    // Build user profile
    const newUser = {
      id: firebaseUid,
      firebaseAuth: authCreatedInCloud,
      email: cleanEmail,
      name: profileData.name,
      role: profileData.role,
      department: profileData.department || "B.Tech",
      batch: profileData.batch || "2026",
      phone: profileData.phone || "",
      avatar: profileData.avatar || (typeof getInitialsAvatar === 'function'
        ? getInitialsAvatar(profileData.name, profileData.role)
        : ""),
      joinedDate: new Date().toISOString().split('T')[0]
    };

    // Add role-specific fields
    if (profileData.role === 'alumni') {
      newUser.company = profileData.company || "";
      newUser.designation = profileData.designation || "";
      newUser.domain = profileData.domain || "";
      newUser.skills = profileData.skills || [];
      newUser.availableForMentorship = true;
      newUser.sessionsCompleted = 0;
      newUser.bio = profileData.bio || "Proud alumnus eager to support students.";
    } else {
      newUser.rollNo = profileData.rollNo || (profileData.department + "/" + profileData.batch + "/" + Math.floor(100 + Math.random() * 900));
      newUser.currentSemester = profileData.currentSemester || "Semester 5";
      newUser.interests = profileData.interests || ["Technology", "Career Guidance"];
    }

    // Save to local storage
    localUsers.push(newUser);
    DB.saveUsers(localUsers);
    DB.setCurrentUser(newUser);

    return {
      success: true,
      user: newUser,
      message: authCreatedInCloud
        ? "🎉 Account created & verified with Firebase! A verification email has been sent."
        : "✅ Account created successfully! Welcome to AlumnusHub."
    };
  },

  /**
   * Log in with Email & Password
   */
  async login(identifier, password, expectedRole) {
    const cleanId = identifier.trim().toLowerCase();
    const users = DB.getUsers();

    // Find user in local database
    const localUser = users.find(u => {
      const emailMatch = u.email.toLowerCase() === cleanId;
      const rollMatch = u.rollNo && u.rollNo.toLowerCase() === cleanId;
      return (emailMatch || rollMatch) && (!expectedRole || u.role === expectedRole || expectedRole === 'admin');
    });

    // Attempt Firebase Cloud Auth
    let firebaseAuthenticated = false;
    if (this.isAvailable() && cleanId.includes('@')) {
      try {
        const userCredential = await firebaseAuth.signInWithEmailAndPassword(cleanId, password);
        if (userCredential && userCredential.user) {
          firebaseAuthenticated = true;
          console.log("✅ Firebase Auth: Signed in as", userCredential.user.email);
        }
      } catch (fbError) {
        const errorMessages = {
          'auth/wrong-password': "Incorrect password. Please try again.",
          'auth/invalid-credential': "Invalid email or password. Please check and try again.",
          'auth/user-not-found': null, // Will be handled below
          'auth/user-disabled': "This account has been disabled. Please contact the administrator.",
          'auth/too-many-requests': "Too many failed attempts. Please try again later.",
          'auth/invalid-email': "The email address is not valid."
        };

        if (fbError.code === 'auth/wrong-password' || fbError.code === 'auth/invalid-credential') {
          return { success: false, message: errorMessages[fbError.code] || "Invalid credentials." };
        }
        if (fbError.code === 'auth/user-not-found' && !localUser) {
          return { success: false, message: "No account found with this email. Please register first." };
        }
        if (fbError.code === 'auth/user-disabled') {
          return { success: false, message: errorMessages[fbError.code] };
        }
        if (fbError.code === 'auth/too-many-requests') {
          return { success: false, message: errorMessages[fbError.code] };
        }
        // For other errors (API key issues), fall through to local login
        console.warn("Firebase login notice:", fbError.code);
      }
    }

    if (!localUser && !firebaseAuthenticated) {
      return {
        success: false,
        message: "No account found for this " + (expectedRole || "user") + ". Please check your credentials or register."
      };
    }

    const userToLogin = localUser || {
      id: "fb_user_" + Date.now(),
      name: cleanId.split('@')[0],
      email: cleanId,
      role: expectedRole || "student",
      department: "B.Tech",
      batch: "2026",
      avatar: typeof getInitialsAvatar === 'function' ? getInitialsAvatar(cleanId.split('@')[0], expectedRole || "student") : ""
    };

    DB.setCurrentUser(userToLogin);
    return {
      success: true,
      user: userToLogin,
      message: firebaseAuthenticated
        ? "🔥 Authenticated via Firebase Cloud!"
        : "✅ Login successful!"
    };
  },

  /**
   * Sign in with Google
   */
  async loginWithGoogle(expectedRole) {
    if (!this.isAvailable() || !googleProvider) {
      return { success: false, message: "Google Sign-In requires a valid Firebase configuration. Please set up Firebase first." };
    }

    try {
      const result = await firebaseAuth.signInWithPopup(googleProvider);
      const firebaseUser = result.user;

      if (!firebaseUser) {
        return { success: false, message: "Google Sign-In was cancelled." };
      }

      const cleanEmail = firebaseUser.email.toLowerCase();
      const users = DB.getUsers();
      let existingUser = users.find(u => u.email.toLowerCase() === cleanEmail);

      if (existingUser) {
        // Existing user — log them in
        DB.setCurrentUser(existingUser);
        return {
          success: true,
          user: existingUser,
          message: "🔥 Welcome back, " + existingUser.name + "! Signed in with Google."
        };
      }

      // New user via Google — create a profile matching selected role
      const assignedRole = expectedRole === 'alumni' ? 'alumni' : 'student';
      const displayName = firebaseUser.displayName || cleanEmail.split('@')[0];
      const newUser = {
        id: firebaseUser.uid,
        firebaseAuth: true,
        email: cleanEmail,
        name: displayName,
        role: assignedRole,
        department: "B.Tech",
        batch: assignedRole === 'alumni' ? "2022" : "2026",
        phone: firebaseUser.phoneNumber || "",
        avatar: firebaseUser.photoURL || (typeof getInitialsAvatar === 'function' ? getInitialsAvatar(displayName, assignedRole) : ""),
        joinedDate: new Date().toISOString().split('T')[0]
      };

      if (assignedRole === 'alumni') {
        newUser.company = "Alumni Network Partner";
        newUser.designation = "Industry Professional";
        newUser.domain = "Technology & Engineering";
        newUser.skills = ["Mentorship", "Career Guidance"];
        newUser.availableForMentorship = true;
        newUser.sessionsCompleted = 0;
        newUser.bio = "Alumnus eager to support current students across all disciplines.";
      } else {
        newUser.rollNo = "B.Tech/2026/" + Math.floor(100 + Math.random() * 900);
        newUser.currentSemester = "Semester 5";
        newUser.interests = ["Technology", "Career Guidance"];
      }

      // Save to Firestore (with timeout — skip if not set up)
      if (firebaseDb) {
        try {
          const fsPromise = firebaseDb.collection("users").doc(firebaseUser.uid).set({
            name: newUser.name,
            email: cleanEmail,
            role: newUser.role,
            uid: firebaseUser.uid,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
          });
          const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error("Firestore timeout")), 5000));
          await Promise.race([fsPromise, timeoutPromise]);
        } catch (fsErr) {
          console.warn("Firestore write skipped:", fsErr.message);
        }
      }

      users.push(newUser);
      DB.saveUsers(users);
      DB.setCurrentUser(newUser);

      return {
        success: true,
        user: newUser,
        message: "🎉 Google account linked! Welcome to AlumnusHub, " + newUser.name + "!"
      };
    } catch (error) {
      if (error.code === 'auth/popup-closed-by-user') {
        return { success: false, message: "Google Sign-In was cancelled." };
      }
      if (error.code === 'auth/popup-blocked') {
        return { success: false, message: "Pop-up was blocked by your browser. Please allow pop-ups for this site." };
      }
      console.error("Google Sign-In error:", error);
      return { success: false, message: "Google Sign-In failed: " + error.message };
    }
  },

  /**
   * Send Password Reset Email
   */
  async resetPassword(email) {
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !cleanEmail.includes('@')) {
      return { success: false, message: "Please enter a valid email address." };
    }

    if (!this.isAvailable()) {
      return { success: false, message: "Password reset requires Firebase to be configured. Please contact the administrator." };
    }

    try {
      await firebaseAuth.sendPasswordResetEmail(cleanEmail);
      return {
        success: true,
        message: "📧 Password reset email sent to " + cleanEmail + ". Check your inbox (and spam folder)."
      };
    } catch (error) {
      const errorMessages = {
        'auth/user-not-found': "No account found with this email address.",
        'auth/invalid-email': "The email address is not valid.",
        'auth/too-many-requests': "Too many requests. Please try again later."
      };
      return {
        success: false,
        message: errorMessages[error.code] || "Could not send reset email: " + error.message
      };
    }
  },

  /**
   * Log out current user
   */
  async logout() {
    if (this.isAvailable()) {
      try {
        await firebaseAuth.signOut();
      } catch (e) {
        console.warn("Firebase signout warning:", e);
      }
    }
    DB.setCurrentUser(null);
    window.location.href = "index.html";
  }
};
