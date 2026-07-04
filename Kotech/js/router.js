/**
 * KOTECH - Client-Side Router
 */

const Router = {
  _currentPage: null,
  _guards: {},

  /* ── Navigate to a page ── */
  navigate(page, params = {}) {
    // Auth guard
    if (!this._checkGuard(page)) return;

    this._currentPage = page;
    this._params = params;
    this._render(page, params);
  },

  /* ── Auth guards ── */
  _checkGuard(page) {
    const protectedTeacher = ['teacher-dashboard', 'quiz-builder'];
    const protectedStudent = ['student-dashboard', 'quiz-take'];
    const authPages = ['login', 'signup', 'teacher-login', 'teacher-signup', 'landing'];

    if (protectedTeacher.includes(page)) {
      if (!Auth.isTeacher()) {
        Utils.toast('Access denied. Teacher login required.', 'error');
        this.navigate('login');
        return false;
      }
    }

    if (protectedStudent.includes(page)) {
      if (!Auth.isStudent()) {
        Utils.toast('Access denied. Student login required.', 'error');
        this.navigate('login');
        return false;
      }
    }

    if (authPages.includes(page) && page !== 'landing') {
      // Allow
    }

    return true;
  },

  /* ── Render page ── */
  _render(page, params = {}) {
    const app = document.getElementById('app');
    if (!app) return;

    app.innerHTML = '<div class="loading-screen" style="min-height:100vh;"><div class="spinner"></div></div>';

    setTimeout(() => {
      switch (page) {
        case 'landing':
          app.innerHTML = Pages.landing();
          Pages.initLanding();
          break;
        case 'login':
          app.innerHTML = Pages.login();
          Pages.initLogin();
          break;
        case 'signup':
          app.innerHTML = Pages.signup();
          Pages.initSignup();
          break;
        case 'teacher-login':
          app.innerHTML = Pages.teacherLogin();
          Pages.initTeacherLogin();
          break;
        case 'teacher-signup':
          app.innerHTML = Pages.teacherSignup();
          Pages.initTeacherSignup();
          break;
        case 'teacher-dashboard':
          app.innerHTML = Pages.teacherDashboard();
          Pages.initTeacherDashboard(params);
          break;
        case 'student-dashboard':
          app.innerHTML = Pages.studentDashboard();
          Pages.initStudentDashboard(params);
          break;
        case 'quiz-builder':
          app.innerHTML = Pages.quizBuilder(params);
          Pages.initQuizBuilder(params);
          break;
        case 'quiz-take':
          app.innerHTML = Pages.quizTake(params);
          Pages.initQuizTake(params);
          break;
        default:
          app.innerHTML = `<div style="text-align:center;padding:100px 20px;">
            <h2>404 – Page not found</h2>
            <button class="btn btn-primary mt-16" onclick="Router.navigate('landing')">Go Home</button>
          </div>`;
      }

      // Apply page entrance animation
      const firstChild = app.firstElementChild;
      if (firstChild) firstChild.classList.add('page-enter');
    }, 80);
  },

  /* ── Get params ── */
  get params() { return this._params || {}; },
};

window.Router = Router;
