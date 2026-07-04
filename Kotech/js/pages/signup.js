/**
 * KOTECH - Signup Page (Students Only)
 */

Pages.signup = () => `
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
    <p class="auth-brand-tagline">Join Kotech as a student and start learning with QR-secured content and interactive quizzes!</p>
    <div class="auth-brand-features">
      <div class="auth-brand-feature">
        <span class="auth-brand-feature-icon">📱</span>
        <span class="auth-brand-feature-text">Scan QR codes to unlock content</span>
      </div>
      <div class="auth-brand-feature">
        <span class="auth-brand-feature-icon">🎯</span>
        <span class="auth-brand-feature-text">Take quizzes and see instant results</span>
      </div>
      <div class="auth-brand-feature">
        <span class="auth-brand-feature-icon">📥</span>
        <span class="auth-brand-feature-text">Download files shared by your teacher</span>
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

    <div class="auth-form-container" style="max-width:500px;">
      <div class="auth-form-header">
        <h2>Create Account</h2>
        <p>Student registration — fill in your details below</p>
      </div>

      <form class="auth-form" id="signup-form" novalidate>

        <!-- Personal Info -->
        <div>
          <div class="signup-section-title">Personal Information</div>
          <div style="height:10px;"></div>
          
          <!-- Name Row 1: First + Last -->
          <div class="form-row" style="margin-bottom:14px;">
            <div class="form-group">
              <label class="form-label" for="su-first">First Name <span style="color:var(--primary)">*</span></label>
              <input type="text" class="form-input" id="su-first" placeholder="e.g. Juan" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="su-last">Last Name <span style="color:var(--primary)">*</span></label>
              <input type="text" class="form-input" id="su-last" placeholder="e.g. Dela Cruz" required />
            </div>
          </div>

          <!-- Name Row 2: Middle Initial + Suffix -->
          <div class="form-row" style="margin-bottom:14px;">
            <div class="form-group">
              <label class="form-label" for="su-mi">
                Middle Initial
                <span style="color:var(--text-muted);font-weight:400;font-size:0.75rem;">(Optional)</span>
              </label>
              <input type="text" class="form-input" id="su-mi" placeholder="e.g. A" maxlength="3" />
            </div>
            <div class="form-group">
              <label class="form-label" for="su-suffix">
                Suffix
                <span style="color:var(--text-muted);font-weight:400;font-size:0.75rem;">(Optional)</span>
              </label>
              <select class="form-select" id="su-suffix">
                <option value="">None</option>
                <option value="Jr.">Jr.</option>
                <option value="Sr.">Sr.</option>
                <option value="II">II</option>
                <option value="III">III</option>
                <option value="IV">IV</option>
              </select>
            </div>
          </div>

          <!-- Gender + Grade Level -->
          <div class="form-row-3" style="margin-bottom:0;">
            <div class="form-group">
              <label class="form-label" for="su-gender">Gender <span style="color:var(--primary)">*</span></label>
              <select class="form-select" id="su-gender" required>
                <option value="">Select gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="su-grade">Grade Level <span style="color:var(--primary)">*</span></label>
              <select class="form-select" id="su-grade" required>
                <option value="">Select grade</option>
                <option value="Grade 7">Grade 7</option>
                <option value="Grade 8">Grade 8</option>
                <option value="Grade 9">Grade 9</option>
                <option value="Grade 10">Grade 10</option>
                <option value="Grade 11">Grade 11</option>
                <option value="Grade 12">Grade 12</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="su-section">Section <span style="color:var(--text-muted);font-weight:400;font-size:0.75rem;">(e.g. 11-A)</span></label>
              <input type="text" class="form-input" id="su-section" placeholder="e.g. 11-A" />
            </div>
          </div>
        </div>

        <div class="divider"></div>

        <!-- Account Info -->
        <div>
          <div class="signup-section-title">Account Credentials</div>
          <div style="height:10px;"></div>

          <div class="form-group" style="margin-bottom:14px;">
            <label class="form-label" for="su-username">Username <span style="color:var(--primary)">*</span></label>
            <div class="input-group">
              <span class="input-icon material-symbols-outlined">person</span>
              <input type="text" class="form-input" id="su-username" placeholder="Choose a unique username" autocomplete="username" required />
            </div>
          </div>

          <div class="form-group" style="margin-bottom:14px;">
            <label class="form-label" for="su-email">
              Email Address
              <span style="color:var(--text-muted);font-weight:400;font-size:0.75rem;">(Optional)</span>
            </label>
            <div class="input-group">
              <span class="input-icon material-symbols-outlined">mail</span>
              <input type="email" class="form-input" id="su-email" placeholder="e.g. juan@email.com" autocomplete="email" />
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="su-password">Password <span style="color:var(--primary)">*</span></label>
              <div class="input-group" style="position:relative;">
                <span class="input-icon material-symbols-outlined">lock</span>
                <input type="password" class="form-input" id="su-password" placeholder="Min. 6 characters" autocomplete="new-password" required />
                <button type="button" class="password-toggle material-symbols-outlined" id="toggle-su-pw" aria-label="Toggle password">visibility</button>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label" for="su-confirm">Confirm Password <span style="color:var(--primary)">*</span></label>
              <div class="input-group" style="position:relative;">
                <span class="input-icon material-symbols-outlined">lock</span>
                <input type="password" class="form-input" id="su-confirm" placeholder="Re-enter password" autocomplete="new-password" required />
                <button type="button" class="password-toggle material-symbols-outlined" id="toggle-su-conf" aria-label="Toggle confirm password">visibility</button>
              </div>
            </div>
          </div>
        </div>

        <div id="signup-error" class="hidden" style="background:var(--danger-bg);border:1px solid var(--danger);border-radius:8px;padding:10px 14px;color:var(--danger);font-size:0.875rem;"></div>

        <button type="submit" class="btn btn-primary btn-full btn-lg" id="signup-btn">
          Create My Account
        </button>
      </form>

      <div class="auth-form-footer">
        Already have an account? <a href="#" onclick="Router.navigate('login')">Sign in here</a>
      </div>
      <div class="auth-form-footer" style="margin-top:6px;">
        <a href="#" onclick="Router.navigate('landing')" style="color:var(--text-muted);font-size:0.85rem;">← Back to home</a>
      </div>
    </div>
  </div>
</div>
`;

Pages.initSignup = () => {

  // Password toggles
  const makePwToggle = (inputId, btnId) => {
    document.getElementById(btnId)?.addEventListener('click', () => {
      const input = document.getElementById(inputId);
      const btn = document.getElementById(btnId);
      if (input.type === 'password') { input.type = 'text'; btn.textContent = 'visibility_off'; }
      else { input.type = 'password'; btn.textContent = 'visibility'; }
    });
  };
  makePwToggle('su-password', 'toggle-su-pw');
  makePwToggle('su-confirm', 'toggle-su-conf');

  // Form submit
  document.getElementById('signup-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = document.getElementById('signup-error');
    const btn   = document.getElementById('signup-btn');

    const data = {
      firstName:     document.getElementById('su-first').value.trim(),
      lastName:      document.getElementById('su-last').value.trim(),
      middleInitial: document.getElementById('su-mi').value.trim(),
      section:       document.getElementById('su-section')?.value.trim(),
      suffix:        document.getElementById('su-suffix').value,
      gender:        document.getElementById('su-gender').value,
      gradeLevel:    document.getElementById('su-grade').value,
      username:      document.getElementById('su-username').value.trim(),
      email:         document.getElementById('su-email').value.trim(),
      password:      document.getElementById('su-password').value,
      confirm:       document.getElementById('su-confirm').value,
    };

    // Client-side validation
    if (!data.firstName) return showErr('First name is required.');
    if (!data.lastName) return showErr('Last name is required.');
    if (!data.gender) return showErr('Please select your gender.');
    if (!data.gradeLevel) return showErr('Please select your grade level.');
    if (!data.username) return showErr('Username is required.');
    if (!data.password) return showErr('Password is required.');
    if (data.password !== data.confirm) return showErr('Passwords do not match.');
    if (data.password.length < 6) return showErr('Password must be at least 6 characters.');

    btn.disabled = true;
    btn.innerHTML = '<div class="spinner spinner-sm"></div> Creating account...';
    errEl.classList.add('hidden');

    const result = await Auth.signup(data);
    if (result.success) {
      Utils.toast('Account created successfully! Please sign in.', 'success');
      setTimeout(() => Router.navigate('login'), 800);
    } else {
      showErr(result.error);
      btn.disabled = false;
      btn.innerHTML = 'Create My Account';
    }

    function showErr(msg) {
      errEl.textContent = msg;
      errEl.classList.remove('hidden');
    }
  });

  document.getElementById('su-first')?.focus();
};
