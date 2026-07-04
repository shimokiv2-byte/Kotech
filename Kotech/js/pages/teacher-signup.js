/**
 * KOTECH - Teacher Signup Page
 */

Pages.teacherSignup = () => `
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
    <p class="auth-brand-tagline">Join Kotech as a Teacher and manage your classroom digitally.</p>
    <div class="auth-brand-features">
      <div class="auth-brand-feature">
        <span class="auth-brand-feature-icon material-symbols-outlined">upload_file</span>
        <span class="auth-brand-feature-text">Share files with QR-secured access</span>
      </div>
      <div class="auth-brand-feature">
        <span class="auth-brand-feature-icon material-symbols-outlined">quiz</span>
        <span class="auth-brand-feature-text">Create interactive classroom quizzes</span>
      </div>
      <div class="auth-brand-feature">
        <span class="auth-brand-feature-icon material-symbols-outlined">bar_chart</span>
        <span class="auth-brand-feature-text">Track student progress and results</span>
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
      <div class="auth-role-badge auth-role-badge--teacher">
        <span class="material-symbols-outlined">co_present</span>
        Teacher Registration
      </div>

      <div class="auth-form-header">
        <h2>Create Teacher Account</h2>
        <p>Fill in your details to register as a Kotech teacher</p>
      </div>

      <form class="auth-form" id="teacher-signup-form" novalidate>

        <!-- Personal Info -->
        <div>
          <div class="signup-section-title">Personal Information</div>
          <div style="height:10px;"></div>

          <div class="form-row" style="margin-bottom:14px;">
            <div class="form-group">
              <label class="form-label" for="tsu-first">First Name <span style="color:var(--primary)">*</span></label>
              <input type="text" class="form-input" id="tsu-first" placeholder="e.g. Maria" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="tsu-last">Last Name <span style="color:var(--primary)">*</span></label>
              <input type="text" class="form-input" id="tsu-last" placeholder="e.g. Santos" required />
            </div>
          </div>

          <div class="form-row" style="margin-bottom:14px;">
            <div class="form-group">
              <label class="form-label" for="tsu-mi">
                Middle Initial
                <span style="color:var(--text-muted);font-weight:400;font-size:0.75rem;">(Optional)</span>
              </label>
              <input type="text" class="form-input" id="tsu-mi" placeholder="e.g. A" maxlength="3" />
            </div>
            <div class="form-group">
              <label class="form-label" for="tsu-suffix">
                Suffix
                <span style="color:var(--text-muted);font-weight:400;font-size:0.75rem;">(Optional)</span>
              </label>
              <select class="form-select" id="tsu-suffix">
                <option value="">None</option>
                <option value="Jr.">Jr.</option>
                <option value="Sr.">Sr.</option>
                <option value="II">II</option>
                <option value="III">III</option>
                <option value="IV">IV</option>
              </select>
            </div>
          </div>

          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label" for="tsu-gender">Gender <span style="color:var(--primary)">*</span></label>
            <select class="form-select" id="tsu-gender" required>
              <option value="">Select gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Prefer not to say">Prefer not to say</option>
            </select>
          </div>
        </div>

        <div class="divider"></div>

        <!-- Account Credentials -->
        <div>
          <div class="signup-section-title">Account Credentials</div>
          <div style="height:10px;"></div>

          <div class="form-group" style="margin-bottom:14px;">
            <label class="form-label" for="tsu-username">Username <span style="color:var(--primary)">*</span></label>
            <div class="input-group">
              <span class="input-icon material-symbols-outlined">person</span>
              <input type="text" class="form-input" id="tsu-username" placeholder="Choose a unique username" autocomplete="username" required />
            </div>
          </div>

          <div class="form-group" style="margin-bottom:14px;">
            <label class="form-label" for="tsu-email">
              Email Address
              <span style="color:var(--text-muted);font-weight:400;font-size:0.75rem;">(Optional)</span>
            </label>
            <div class="input-group">
              <span class="input-icon material-symbols-outlined">mail</span>
              <input type="email" class="form-input" id="tsu-email" placeholder="e.g. maria@school.edu" autocomplete="email" />
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="tsu-password">Password <span style="color:var(--primary)">*</span></label>
              <div class="input-group" style="position:relative;">
                <span class="input-icon material-symbols-outlined">lock</span>
                <input type="password" class="form-input" id="tsu-password" placeholder="Min. 6 characters" autocomplete="new-password" required />
                <button type="button" class="password-toggle material-symbols-outlined" id="tsu-toggle-pw" aria-label="Toggle password">visibility</button>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label" for="tsu-confirm">Confirm Password <span style="color:var(--primary)">*</span></label>
              <div class="input-group" style="position:relative;">
                <span class="input-icon material-symbols-outlined">lock</span>
                <input type="password" class="form-input" id="tsu-confirm" placeholder="Re-enter password" autocomplete="new-password" required />
                <button type="button" class="password-toggle material-symbols-outlined" id="tsu-toggle-conf" aria-label="Toggle confirm password">visibility</button>
              </div>
            </div>
          </div>
        </div>

        <div id="tsu-error" class="hidden" style="background:var(--danger-bg);border:1px solid var(--danger);border-radius:8px;padding:10px 14px;color:var(--danger);font-size:0.875rem;"></div>

        <button type="submit" class="btn btn-teacher btn-full btn-lg" id="tsu-btn">
          Create Teacher Account
        </button>
      </form>

      <div class="auth-form-footer">
        Already have an account? <a href="#" onclick="Router.navigate('teacher-login')">Sign in here</a>
      </div>
      <div class="auth-switch-role">
        <span class="material-symbols-outlined">school</span>
        Student? <a href="#" onclick="Router.navigate('signup')">Create a Student Account</a>
      </div>
      <div class="auth-form-footer" style="margin-top:6px;">
        <a href="#" onclick="Router.navigate('landing')" style="color:var(--text-muted);font-size:0.85rem;">← Back to home</a>
      </div>
    </div>
  </div>
</div>
`;

Pages.initTeacherSignup = () => {

  const makePwToggle = (inputId, btnId) => {
    document.getElementById(btnId)?.addEventListener('click', () => {
      const input = document.getElementById(inputId);
      const btn = document.getElementById(btnId);
      if (input.type === 'password') { input.type = 'text'; btn.textContent = 'visibility_off'; }
      else { input.type = 'password'; btn.textContent = 'visibility'; }
    });
  };
  makePwToggle('tsu-password', 'tsu-toggle-pw');
  makePwToggle('tsu-confirm', 'tsu-toggle-conf');

  document.getElementById('teacher-signup-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = document.getElementById('tsu-error');
    const btn = document.getElementById('tsu-btn');

    const data = {
      firstName:     document.getElementById('tsu-first').value.trim(),
      lastName:      document.getElementById('tsu-last').value.trim(),
      middleInitial: document.getElementById('tsu-mi').value.trim(),
      suffix:        document.getElementById('tsu-suffix').value,
      gender:        document.getElementById('tsu-gender').value,
      username:      document.getElementById('tsu-username').value.trim(),
      email:         document.getElementById('tsu-email').value.trim(),
      password:      document.getElementById('tsu-password').value,
      confirm:       document.getElementById('tsu-confirm').value,
    };

    const showErr = (msg) => { errEl.textContent = msg; errEl.classList.remove('hidden'); };

    if (!data.firstName) return showErr('First name is required.');
    if (!data.lastName) return showErr('Last name is required.');
    if (!data.gender) return showErr('Please select your gender.');
    if (!data.username) return showErr('Username is required.');
    if (!data.password) return showErr('Password is required.');
    if (data.password !== data.confirm) return showErr('Passwords do not match.');
    if (data.password.length < 6) return showErr('Password must be at least 6 characters.');

    btn.disabled = true;
    btn.innerHTML = '<div class="spinner spinner-sm"></div> Creating account...';
    errEl.classList.add('hidden');

    const result = await Auth.teacherSignup(data);
    if (result.success) {
      Utils.toast('Teacher account created! Please sign in.', 'success');
      setTimeout(() => Router.navigate('teacher-login'), 800);
    } else {
      showErr(result.error);
      btn.disabled = false;
      btn.innerHTML = 'Create Teacher Account';
    }
  });

  document.getElementById('tsu-first')?.focus();
};
