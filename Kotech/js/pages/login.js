/**
 * KOTECH - Login Page (Students Only)
 */

Pages.login = () => `
<div class="auth-wrapper">
  <!-- Brand Panel -->
  <div class="auth-brand-panel">
    <div class="auth-deco-circle auth-deco-circle-1"></div>
    <div class="auth-deco-circle auth-deco-circle-2"></div>
    <div class="auth-deco-circle auth-deco-circle-3"></div>

    <div class="brand-logo">
      <img src="Kotech_logo.png" alt="Kotech logo" />
      <span class="brand-name">Kotech</span>
    </div>
    <p class="auth-brand-tagline">Welcome back, student! Sign in to access your files and quizzes.</p>
    <div class="auth-brand-features">
      <div class="auth-brand-feature">
        <span class="auth-brand-feature-icon material-symbols-outlined">folder</span>
        <span class="auth-brand-feature-text">Secure file sharing with QR access</span>
      </div>
      <div class="auth-brand-feature">
        <span class="auth-brand-feature-icon material-symbols-outlined">assignment</span>
        <span class="auth-brand-feature-text">Interactive quizzes &amp; assessments</span>
      </div>
      <div class="auth-brand-feature">
        <span class="auth-brand-feature-icon material-symbols-outlined">school</span>
        <span class="auth-brand-feature-text">Your personal learning dashboard</span>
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
      <div class="kotech-logo-sm" style="display:none;" id="mobile-logo">
        <img src="Kotech_logo.png" alt="Kotech logo" style="height:36px;" />
        <span class="logo-text">Kotech</span>
      </div>

      <div class="auth-form-header">
        <h2>Student Sign In</h2>
        <p>Access your Kotech student account</p>
      </div>

      <form class="auth-form" id="login-form" novalidate>
        <div class="form-group">
          <label class="form-label" for="login-username">Username</label>
          <div class="input-group">
            <span class="input-icon material-symbols-outlined">person</span>
            <input type="text" class="form-input" id="login-username" placeholder="Enter your username" autocomplete="username" required />
          </div>
        </div>

        <div class="form-group">
          <label class="form-label" for="login-password">Password</label>
          <div class="input-group" style="position:relative;">
            <span class="input-icon material-symbols-outlined">lock</span>
            <input type="password" class="form-input" id="login-password" placeholder="Enter your password" autocomplete="current-password" required />
            <button type="button" class="password-toggle material-symbols-outlined" id="toggle-password" aria-label="Toggle password visibility">visibility</button>
          </div>
        </div>

        <div id="login-error" class="form-error visible hidden" style="background:var(--danger-bg);border:1px solid var(--danger);border-radius:8px;padding:10px 14px;color:var(--danger);font-size:0.875rem;"></div>

        <button type="submit" class="btn btn-primary btn-full btn-lg" id="login-btn">
          Sign In as Student
        </button>
      </form>

      <div class="auth-form-footer">
        <span>Don't have an account? </span>
        <a href="#" onclick="Router.navigate('signup')">Create one — it's free!</a>
      </div>
      <div class="auth-switch-role">
        <span class="material-symbols-outlined">co_present</span>
        Teacher? <a href="#" onclick="Router.navigate('teacher-login')">Sign in to Teacher Portal</a>
      </div>
      <div class="auth-form-footer" style="margin-top:8px;">
        <a href="#" onclick="Router.navigate('landing')" style="color:var(--text-muted);font-size:0.85rem;">← Back to home</a>
      </div>
    </div>
  </div>
</div>
`;

Pages.initLogin = () => {
  if (window.innerWidth <= 900) {
    const ml = document.getElementById('mobile-logo');
    if (ml) ml.style.display = 'flex';
  }



  document.getElementById('toggle-password')?.addEventListener('click', () => {
    const pw = document.getElementById('login-password');
    const btn = document.getElementById('toggle-password');
    if (pw.type === 'password') { pw.type = 'text'; btn.textContent = 'visibility_off'; }
    else { pw.type = 'password'; btn.textContent = 'visibility'; }
  });

  // STUDENTS ONLY
  document.getElementById('login-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value;
    const errEl = document.getElementById('login-error');
    const btn = document.getElementById('login-btn');

    if (!username || !password) {
      errEl.textContent = 'Please fill in all fields.';
      errEl.classList.remove('hidden');
      return;
    }

    btn.disabled = true;
    btn.innerHTML = '<div class="spinner spinner-sm"></div> Signing in...';
    errEl.classList.add('hidden');

    const result = await Auth.studentLogin(username, password);

    if (result.success) {
      Utils.toast(`Welcome back, ${result.user.displayName || result.user.name}!`, 'success');
      setTimeout(() => Router.navigate('student-dashboard'), 500);
    } else {
      errEl.textContent = result.error;
      errEl.classList.remove('hidden');
      btn.disabled = false;
      btn.innerHTML = 'Sign In as Student';
    }
  });

  document.getElementById('login-username')?.focus();
};
