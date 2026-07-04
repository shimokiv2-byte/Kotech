/**
 * KOTECH - Teacher Login Page (Teachers Only)
 */

Pages.teacherLogin = () => `
<div class="auth-wrapper">
  <!-- Brand Panel -->
  <div class="auth-brand-panel auth-brand-panel--teacher">
    <div class="auth-deco-circle auth-deco-circle-1"></div>
    <div class="auth-deco-circle auth-deco-circle-2"></div>
    <div class="auth-deco-circle auth-deco-circle-3"></div>

    <div class="brand-logo">
      <img src="Kotech_logo.png" alt="Kotech logo" />
      <span class="brand-name">Kotech</span>
    </div>
    <p class="auth-brand-tagline">Welcome back, Teacher! Manage your classroom, files, and quizzes.</p>
    <div class="auth-brand-features">
      <div class="auth-brand-feature">
        <span class="auth-brand-feature-icon material-symbols-outlined">upload_file</span>
        <span class="auth-brand-feature-text">Upload and manage class files</span>
      </div>
      <div class="auth-brand-feature">
        <span class="auth-brand-feature-icon material-symbols-outlined">quiz</span>
        <span class="auth-brand-feature-text">Build and publish interactive quizzes</span>
      </div>
      <div class="auth-brand-feature">
        <span class="auth-brand-feature-icon material-symbols-outlined">bar_chart</span>
        <span class="auth-brand-feature-text">View student results in real-time</span>
      </div>
    </div>
  </div>

  <!-- Form Panel -->
  <div class="auth-form-panel">
    <div class="auth-top-bar">
      <button class="btn btn-ghost btn-sm" onclick="Utils.openThemeModal()" style="display:flex; align-items:center; gap:8px; margin-left:auto;">
        <span class="material-symbols-outlined">palette</span> Theme
      </button>
    </div>

    <div class="auth-form-container">
      <div class="kotech-logo-sm" style="display:none;" id="tlogin-mobile-logo">
        <img src="Kotech_logo.png" alt="Kotech logo" style="height:36px;" />
        <span class="logo-text">Kotech</span>
      </div>

      <div class="auth-form-header">
        <h2>Teacher Sign In</h2>
        <p>Access your Kotech teacher account</p>
      </div>

      <form class="auth-form" id="teacher-login-form" novalidate>
        <div class="form-group">
          <label class="form-label" for="tlogin-username">Username</label>
          <div class="input-group">
            <span class="input-icon material-symbols-outlined">person</span>
            <input type="text" class="form-input" id="tlogin-username" placeholder="Enter your username" autocomplete="username" required />
          </div>
        </div>

        <div class="form-group">
          <label class="form-label" for="tlogin-password">Password</label>
          <div class="input-group" style="position:relative;">
            <span class="input-icon material-symbols-outlined">lock</span>
            <input type="password" class="form-input" id="tlogin-password" placeholder="Enter your password" autocomplete="current-password" required />
            <button type="button" class="password-toggle material-symbols-outlined" id="tlogin-toggle-pw" aria-label="Toggle password visibility">visibility</button>
          </div>
        </div>

        <div id="tlogin-error" class="form-error visible hidden" style="background:var(--danger-bg);border:1px solid var(--danger);border-radius:8px;padding:10px 14px;color:var(--danger);font-size:0.875rem;"></div>

        <button type="submit" class="btn btn-teacher btn-full btn-lg" id="tlogin-btn">
          Sign In as Teacher
        </button>
      </form>

      <div class="auth-form-footer">
        <span>Need a teacher account? </span>
        <a href="#" onclick="Router.navigate('teacher-signup')">Register here</a>
      </div>
      <div class="auth-switch-role">
        <span class="material-symbols-outlined">school</span>
        Student? <a href="#" onclick="Router.navigate('login')">Sign in to Student Portal</a>
      </div>
      <div class="auth-form-footer" style="margin-top:8px;">
        <a href="#" onclick="Router.navigate('landing')" style="color:var(--text-muted);font-size:0.85rem;">← Back to home</a>
      </div>
    </div>
  </div>
</div>
`;

Pages.initTeacherLogin = () => {
  if (window.innerWidth <= 900) {
    const ml = document.getElementById('tlogin-mobile-logo');
    if (ml) ml.style.display = 'flex';
  }


  document.getElementById('tlogin-toggle-pw')?.addEventListener('click', () => {
    const pw = document.getElementById('tlogin-password');
    const btn = document.getElementById('tlogin-toggle-pw');
    if (pw.type === 'password') { pw.type = 'text'; btn.textContent = 'visibility_off'; }
    else { pw.type = 'password'; btn.textContent = 'visibility'; }
  });

  // TEACHERS ONLY
  document.getElementById('teacher-login-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('tlogin-username').value.trim();
    const password = document.getElementById('tlogin-password').value;
    const errEl = document.getElementById('tlogin-error');
    const btn = document.getElementById('tlogin-btn');

    if (!username || !password) {
      errEl.textContent = 'Please fill in all fields.';
      errEl.classList.remove('hidden');
      return;
    }

    btn.disabled = true;
    btn.innerHTML = '<div class="spinner spinner-sm"></div> Signing in...';
    errEl.classList.add('hidden');

    // Try built-in teacher credential first, then DB teachers
    const result = await Auth.teacherLoginFull(username, password);

    if (result.success) {
      Utils.toast(`Welcome back, ${result.user.displayName || result.user.name}!`, 'success');
      setTimeout(() => Router.navigate('teacher-dashboard'), 500);
    } else {
      errEl.textContent = result.error;
      errEl.classList.remove('hidden');
      btn.disabled = false;
      btn.innerHTML = 'Sign In as Teacher';
    }
  });

  document.getElementById('tlogin-username')?.focus();
};
