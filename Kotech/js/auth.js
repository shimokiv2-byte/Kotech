/**
 * KOTECH - Authentication Module
 * Handles login, signup, session management
 */

const TEACHER_USERNAME = 'admin';
const TEACHER_PASSWORD = 'admin123';
const SESSION_KEY = 'kotech_session';

const Auth = {
  /* ── Get current session ── */
  getSession() {
    try {
      return JSON.parse(sessionStorage.getItem(SESSION_KEY));
    } catch { return null; }
  },

  /* ── Set session ── */
  setSession(user) {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(user));
  },

  /* ── Clear session ── */
  clearSession() {
    sessionStorage.removeItem(SESSION_KEY);
  },

  /* ── Is logged in ── */
  isLoggedIn() {
    return !!this.getSession();
  },

  /* ── Is teacher ── */
  isTeacher() {
    const s = this.getSession();
    return s && s.role === 'teacher';
  },

  /* ── Is student ── */
  isStudent() {
    const s = this.getSession();
    return s && s.role === 'student';
  },

  /* ── Built-in Teacher Login (hardcoded admin) ── */
  teacherLogin(username, password) {
    if (username === TEACHER_USERNAME && password === TEACHER_PASSWORD) {
      const user = {
        id: 'teacher-admin',
        role: 'teacher',
        username: TEACHER_USERNAME,
        name: 'Administrator',
        displayName: 'Teacher Admin',
      };
      this.setSession(user);
      return { success: true, user };
    }
    return { success: false, error: 'Invalid username or password.' };
  },

  /* ── Full Teacher Login (checks built-in + DB registered teachers) ── */
  async teacherLoginFull(username, password) {
    // 1. Try hardcoded admin
    const adminResult = this.teacherLogin(username, password);
    if (adminResult.success) return adminResult;

    // 2. Try DB teachers
    const all = await KotechDB.getAll(KotechDB.STORES.TEACHERS);
    const teacher = all.find(t => t.username === username);
    if (!teacher) return { success: false, error: 'Teacher account not found.' };
    if (teacher.password !== password) return { success: false, error: 'Incorrect password.' };

    const session = {
      id: teacher.id,
      role: 'teacher',
      username: teacher.username,
      name: `${teacher.firstName} ${teacher.lastName}`,
      displayName: this._buildDisplayName(teacher),
      firstName: teacher.firstName,
      lastName: teacher.lastName,
      middleInitial: teacher.middleInitial,
      suffix: teacher.suffix,
      gender: teacher.gender,
      email: teacher.email,
    };
    this.setSession(session);
    return { success: true, user: session };
  },

  /* ── Student Login (students only) ── */
  async studentLogin(username, password) {
    const all = await KotechDB.getAll(KotechDB.STORES.USERS);
    const user = all.find(u => u.username === username);
    if (!user) return { success: false, error: 'Student account not found. Please sign up first.' };
    if (user.blocked) return { success: false, error: 'Your account has been blocked. Contact your teacher.' };
    if (user.password !== password) return { success: false, error: 'Incorrect password.' };

    const session = {
      id: user.id,
      role: 'student',
      username: user.username,
      name: `${user.firstName} ${user.lastName}`,
      displayName: this._buildDisplayName(user),
      firstName: user.firstName,
      lastName: user.lastName,
      middleInitial: user.middleInitial,
      suffix: user.suffix,
      gender: user.gender,
      gradeLevel: user.gradeLevel,
      email: user.email,
    };
    this.setSession(session);
    return { success: true, user: session };
  },

  /* ── Sign Up Students ── */
  async signup(data) {
    if (!data.firstName || !data.lastName || !data.username || !data.password || !data.gender || !data.gradeLevel) {
      return { success: false, error: 'Please fill in all required fields.' };
    }
    if (data.password.length < 6) {
      return { success: false, error: 'Password must be at least 6 characters.' };
    }
    if (data.username === TEACHER_USERNAME) {
      return { success: false, error: 'This username is reserved.' };
    }

    const all = await KotechDB.getAll(KotechDB.STORES.USERS);
    if (all.find(u => u.username === data.username)) {
      return { success: false, error: 'Username already taken.' };
    }
    if (data.email && all.find(u => u.email === data.email)) {
      return { success: false, error: 'Email already registered.' };
    }

    const user = {
      username: data.username,
      password: data.password,
      firstName: data.firstName,
      lastName: data.lastName,
      middleInitial: data.middleInitial || '',
      suffix: data.suffix || '',
      gender: data.gender,
      gradeLevel: data.gradeLevel,
      email: data.email || '',
      role: 'student',
      createdAt: new Date().toISOString(),
    };

    const id = await KotechDB.add(KotechDB.STORES.USERS, user);
    return { success: true, userId: id };
  },

  /* ── Sign Up Teachers ── */
  async teacherSignup(data) {
    if (!data.firstName || !data.lastName || !data.username || !data.password || !data.gender) {
      return { success: false, error: 'Please fill in all required fields.' };
    }
    if (data.password.length < 6) {
      return { success: false, error: 'Password must be at least 6 characters.' };
    }
    if (data.username === TEACHER_USERNAME) {
      return { success: false, error: 'This username is reserved.' };
    }

    // Check uniqueness against both teacher and student tables
    const teachers = await KotechDB.getAll(KotechDB.STORES.TEACHERS);
    const students = await KotechDB.getAll(KotechDB.STORES.USERS);

    if (teachers.find(t => t.username === data.username) || students.find(s => s.username === data.username)) {
      return { success: false, error: 'Username already taken.' };
    }
    if (data.email && (teachers.find(t => t.email === data.email) || students.find(s => s.email === data.email))) {
      return { success: false, error: 'Email already registered.' };
    }

    const teacher = {
      username: data.username,
      password: data.password,
      firstName: data.firstName,
      lastName: data.lastName,
      middleInitial: data.middleInitial || '',
      suffix: data.suffix || '',
      gender: data.gender,
      email: data.email || '',
      role: 'teacher',
      createdAt: new Date().toISOString(),
    };

    const id = await KotechDB.add(KotechDB.STORES.TEACHERS, teacher);
    return { success: true, teacherId: id };
  },

  /* ── Logout ── */
  logout() {
    this.clearSession();
  },

  /* ── Build display name ── */
  _buildDisplayName(user) {
    let name = `${user.firstName}`;
    if (user.middleInitial) name += ` ${user.middleInitial}.`;
    name += ` ${user.lastName}`;
    if (user.suffix) name += ` ${user.suffix}`;
    return name;
  },
};

window.Auth = Auth;
