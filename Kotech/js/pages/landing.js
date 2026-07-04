/**
 * KOTECH - Landing Page
 */

Pages.landing = () => `
<div class="landing-page">
  <style>
    .landing-page {
      min-height: 100vh;
      background: var(--bg-base);
    }
    .landing-nav {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 16px 48px;
      position: sticky;
      top: 0;
      background: var(--bg-header);
      backdrop-filter: blur(12px);
      border-bottom: 1px solid var(--border);
      z-index: 50;
    }
    .landing-nav-brand {
      display: flex;
      align-items: center;
      gap: 12px;
      text-decoration: none;
    }
    .landing-nav-brand-mark {
      width: 40px;
      height: 40px;
      background: linear-gradient(135deg, var(--primary), var(--primary-hover));
      border-radius: 10px;
      display: flex; align-items: center; justify-content: center;
      font-size: 1.15rem; font-weight: 900; color: white;
      box-shadow: 0 4px 12px var(--primary-glow);
    }
    .landing-nav-name {
      font-size: 1.4rem; font-weight: 800; color: var(--primary);
    }
    .landing-nav-actions { display: flex; align-items: center; gap: 12px; }
    .landing-hero {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: 100px 24px 80px;
      position: relative;
      overflow: hidden;
    }
    .landing-hero::before {
      content: '';
      position: absolute;
      width: 600px; height: 600px;
      background: radial-gradient(circle, var(--primary-glow) 0%, transparent 70%);
      top: -100px; left: 50%; transform: translateX(-50%);
      pointer-events: none;
    }
    .hero-badge {
      display: inline-flex; align-items: center; gap: 8px;
      background: var(--primary-light); border: 1px solid var(--primary-mid);
      color: var(--primary); padding: 6px 16px; border-radius: var(--radius-full);
      font-size: 0.85rem; font-weight: 600; margin-bottom: 24px;
    }
    .hero-title {
      font-size: clamp(2.2rem, 6vw, 4rem);
      font-weight: 900;
      line-height: 1.1;
      margin-bottom: 20px;
      color: var(--text-primary);
    }
    .hero-title span { color: var(--primary); }
    .hero-sub {
      font-size: 1.15rem;
      color: var(--text-secondary);
      max-width: 540px;
      margin-bottom: 40px;
      line-height: 1.7;
    }
    .hero-actions { display: flex; gap: 14px; flex-wrap: wrap; justify-content: center; }
    .features-section {
      padding: 80px 48px;
      max-width: 1100px;
      margin: 0 auto;
    }
    .features-title {
      text-align: center; font-size: 2rem; font-weight: 800;
      margin-bottom: 8px; color: var(--text-primary);
    }
    .features-sub {
      text-align: center; color: var(--text-muted); margin-bottom: 48px;
    }
    .features-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 24px;
    }
    .feature-card {
      background: var(--bg-surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-xl);
      padding: 28px 24px;
      transition: all 0.25s ease;
      box-shadow: var(--shadow-sm);
    }
    .feature-card:hover {
      transform: translateY(-4px);
      box-shadow: var(--shadow-lg);
      border-color: var(--border-strong);
    }
    .feature-icon {
      width: 56px; height: 56px;
      background: linear-gradient(135deg, var(--primary-light), var(--primary-mid));
      border-radius: var(--radius-md);
      display: flex; align-items: center; justify-content: center;
      font-size: 1.6rem; margin-bottom: 18px;
    }
    .feature-title { font-size: 1.05rem; font-weight: 700; margin-bottom: 8px; }
    .feature-desc { font-size: 0.875rem; color: var(--text-muted); line-height: 1.6; }
    .cta-section {
      background: linear-gradient(135deg, var(--primary), var(--primary-hover));
      margin: 0 48px 60px;
      border-radius: var(--radius-xl);
      padding: 60px 48px;
      text-align: center;
      position: relative; overflow: hidden;
    }
    .cta-section::before {
      content: '';
      position: absolute; inset: 0;
      background: radial-gradient(circle at 80% 20%, rgba(255,255,255,0.1) 0%, transparent 60%);
      pointer-events: none;
    }
    .cta-title { font-size: 2rem; font-weight: 800; color: white; margin-bottom: 12px; }
    .cta-sub { color: rgba(255,255,255,0.85); margin-bottom: 32px; }
    .cta-actions { display: flex; gap: 14px; justify-content: center; flex-wrap: wrap; }
    .btn-white {
      background: white; color: var(--primary);
      font-weight: 700;
    }
    .btn-white:hover { background: var(--bg-surface); transform: translateY(-2px); }
    .btn-outline-white {
      background: transparent; color: white;
      border: 2px solid rgba(255,255,255,0.5); font-weight: 700;
    }
    .btn-outline-white:hover { background: rgba(255,255,255,0.1); border-color: white; }
    .landing-footer {
      text-align: center; padding: 24px;
      color: var(--text-muted); font-size: 0.85rem;
      border-top: 1px solid var(--border);
    }
    
    /* Animations */
    .fade-in-scroll {
      opacity: 0;
      transform: translateY(40px);
      transition: opacity 0.8s cubic-bezier(0.2, 0.8, 0.2, 1), transform 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
    }
    .fade-in-scroll.is-visible {
      opacity: 1;
      transform: translateY(0);
    }
    .feature-card.fade-in-scroll { transition-delay: calc(var(--delay) * 0.1s); }
    
    .typewriter-on-scroll { opacity: 0; }
    .typewriter-on-scroll.is-visible { opacity: 1; }
    .typing-cursor::after {
      content: '|';
      margin-left: 4px;
      animation: blink 0.8s step-end infinite;
      color: var(--primary);
    }
    @keyframes blink { 50% { opacity: 0; } }

    .mobile-nav-toggle {
      display: none;
      background: none; border: none; font-size: 2rem; color: var(--text-primary); cursor: pointer;
    }

    @media(max-width:768px) {
      .landing-nav { padding: 14px 20px; flex-wrap: nowrap; justify-content: space-between; position: relative; }
      .mobile-nav-toggle { display: block; }
      .landing-nav-name { display: block; } 
      
      .landing-nav-actions { 
        display: none; /* Hide by default on mobile */
        flex-direction: column;
        position: absolute;
        top: 100%;
        right: 16px;
        width: 180px; /* Liitan hanggang 'gitna' ng mobile lang (Floating Box Layout) */
        margin-top: 8px;
        padding: 12px;
        background: var(--bg-surface);
        border: 1px solid var(--border);
        border-radius: 12px;
        box-shadow: var(--shadow-xl);
        align-items: stretch;
        gap: 8px;
        z-index: 100;
      }
      .landing-nav.nav-open .landing-nav-actions {
        display: flex;
        animation: menuPop 0.2s ease forwards;
      }
      .landing-nav-actions .btn { width: 100%; text-align: left; justify-content: flex-start; padding: 10px 14px; }
      
      .features-section { padding: 60px 20px; }
      .cta-section { margin: 0 16px 40px; padding: 40px 20px; }
    }
    @keyframes menuPop {
      from { opacity: 0; transform: translateY(-8px) scale(0.95); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
  </style>

  <!-- Nav -->
  <nav class="landing-nav" id="landing-main-nav">
    <a class="landing-nav-brand brand" href="#" onclick="Router.navigate('landing')">
      <img src="Kotech_logo.png" alt="Kotech logo" />
      <span class="brand-text">Kotech</span>
    </a>
    <div class="landing-nav-actions">
      <button class="btn btn-ghost btn-sm" onclick="Utils.openThemeModal()" style="display:flex; align-items:center; gap:8px;">
        <span class="material-symbols-outlined">palette</span> Theme
      </button>
      <button class="btn btn-ghost btn-sm" onclick="Pages.showRolePicker('login')" style="display:flex; align-items:center; gap:8px;">
        <span class="material-symbols-outlined">login</span> Sign In
      </button>
      <button class="btn btn-primary btn-sm" onclick="Pages.showRolePicker('signup')" style="display:flex; align-items:center; gap:8px;">
        <span class="material-symbols-outlined">person_add</span> Sign Up
      </button>
    </div>
    <button class="mobile-nav-toggle material-symbols-outlined" id="mobile-nav-toggle-btn">menu</button>
  </nav>

  <!-- Hero -->
  <section class="landing-hero fade-in-scroll">
    <div class="hero-badge fade-in-scroll" style="--delay: 1;">🚀 Smart Learning Platform</div>
    <h1 class="hero-title fade-in-scroll" style="--delay: 2;">
      Share, Learn &<br><span>Create Together</span>
    </h1>
    <p class="hero-sub fade-in-scroll" style="--delay: 3;">
      Kotech is a modern educational platform that empowers teachers to share files and create interactive quizzes — and students to learn through QR-secured content.
    </p>
    <div class="hero-actions fade-in-scroll" style="--delay: 4;">
      <button class="btn btn-primary btn-lg" onclick="Pages.showRolePicker('signup')">Get Started Free</button>
      <button class="btn btn-outline btn-lg" onclick="Pages.showRolePicker('login')">Sign In</button>
    </div>
  </section>

  <!-- Features -->
  <section class="features-section">
    <h2 class="features-title fade-in-scroll" style="--delay: 1;">Everything You Need</h2>
    <p class="features-sub fade-in-scroll" style="--delay: 2;">Built for modern classrooms, designed for real learning.</p>
    <div class="features-grid">
      <div class="feature-card fade-in-scroll" style="--delay: 1;">
        <div class="feature-icon">📁</div>
        <h3 class="feature-title">Unlimited File Sharing</h3>
        <p class="feature-desc">Upload any file type — images, videos, music, documents, games, and more. Students access them securely.</p>
      </div>
      <div class="feature-card fade-in-scroll" style="--delay: 2;">
        <div class="feature-icon">📱</div>
        <h3 class="feature-title">QR Code Access</h3>
        <p class="feature-desc">Every file and quiz gets a unique QR code. Students must scan it before accessing — ensuring in-class accountability.</p>
      </div>
      <div class="feature-card fade-in-scroll" style="--delay: 3;">
        <div class="feature-icon">📝</div>
        <h3 class="feature-title">Built-in Quiz Builder</h3>
        <p class="feature-desc">Create multiple choice, true/false, identification, multi-select, and essay questions — all in one place.</p>
      </div>
      <div class="feature-card fade-in-scroll" style="--delay: 4;">
        <div class="feature-icon">🔐</div>
        <h3 class="feature-title">Secure & Role-Based</h3>
        <p class="feature-desc">Teachers manage content; students consume it. No unauthorized access — session-protected and role-enforced.</p>
      </div>
      <div class="feature-card fade-in-scroll" style="--delay: 5;">
        <div class="feature-icon">🌙</div>
        <h3 class="feature-title">Dark Mode Support</h3>
        <p class="feature-desc">Beautiful light and dark themes that are easy on the eyes, optimized for long study sessions.</p>
      </div>
      <div class="feature-card fade-in-scroll" style="--delay: 6;">
        <div class="feature-icon">📊</div>
        <h3 class="feature-title">Real-Time Results</h3>
        <p class="feature-desc">Students get instant quiz feedback. Teachers can view all submissions and scores in one dashboard.</p>
      </div>
    </div>
  </section>

  <!-- CTA -->
  <section class="cta-section fade-in-scroll">
    <h2 class="cta-title fade-in-scroll" style="--delay: 1;">Ready to Transform Your Classroom?</h2>
    <p class="cta-sub fade-in-scroll" style="--delay: 2;">Join Kotech today — it's free for teachers and students.</p>
    <div class="cta-actions fade-in-scroll" style="--delay: 3;">
      <button class="btn btn-white btn-lg" onclick="Pages.showRolePicker('signup')">Get Started Free</button>
      <button class="btn btn-outline-white btn-lg" onclick="Pages.showRolePicker('login')">Sign In</button>
    </div>
  </section>

  <!-- Footer -->
  <footer class="landing-footer">
    © ${new Date().getFullYear()} Kotech. Smart Learning Platform. All rights reserved.
  </footer>
</div>
`;

Pages.initLanding = () => {
  // Hamburger Menu Logic
  document.getElementById('mobile-nav-toggle-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    document.getElementById('landing-main-nav')?.classList.toggle('nav-open');
  });

  // Close menu when clicking outside
  document.addEventListener('click', (e) => {
    const nav = document.getElementById('landing-main-nav');
    if (nav && nav.classList.contains('nav-open') && !nav.contains(e.target)) {
      nav.classList.remove('nav-open');
    }
  });

  // Scroll Observer (Continuous Fade In and Out)
  const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.15
  };
  const scrollObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
      } else {
        entry.target.classList.remove('is-visible');
      }
    });
  }, observerOptions);

  document.querySelectorAll('.fade-in-scroll').forEach(el => {
    scrollObserver.observe(el);
  });
};

/* ── Role Picker Modal ── */
Pages.showRolePicker = (action) => {
  const existing = document.getElementById('role-picker-modal');
  if (existing) existing.remove();

  const modal = document.createElement('div');
  modal.id = 'role-picker-modal';
  modal.className = 'role-picker-overlay';
  modal.innerHTML = `
    <div class="role-picker-box" role="dialog" aria-modal="true" aria-labelledby="rp-title">
      <button class="role-picker-close" id="rp-close" aria-label="Close">
        <span class="material-symbols-outlined">close</span>
      </button>
      <div class="role-picker-header">
        <div class="role-picker-logo"><img src="Kotech_logo.png" alt="Kotech logo" /></div>
        <h2 id="rp-title">${action === 'login' ? 'Sign In' : 'Create Account'}</h2>
        <p>${action === 'login' ? 'Who are you signing in as?' : 'Who are you registering as?'}</p>
      </div>
      <div class="role-picker-cards">
        <button class="role-picker-card" id="rp-student">
          <div class="role-picker-card-icon">
            <span class="material-symbols-outlined">school</span>
          </div>
          <div class="role-picker-card-body">
            <span class="role-picker-card-title">Student</span>
            <span class="role-picker-card-desc">${action === 'login' ? 'Access your files & quizzes' : 'Register as a student'}</span>
          </div>
          <span class="material-symbols-outlined role-picker-card-arrow">chevron_right</span>
        </button>
        <button class="role-picker-card" id="rp-teacher">
          <div class="role-picker-card-icon role-picker-card-icon--teacher">
            <span class="material-symbols-outlined">co_present</span>
          </div>
          <div class="role-picker-card-body">
            <span class="role-picker-card-title">Teacher</span>
            <span class="role-picker-card-desc">${action === 'login' ? 'Manage your classroom content' : 'Register as a teacher'}</span>
          </div>
          <span class="material-symbols-outlined role-picker-card-arrow">chevron_right</span>
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
  requestAnimationFrame(() => modal.classList.add('active'));

  const close = () => {
    modal.classList.remove('active');
    setTimeout(() => modal.remove(), 300);
  };

  document.getElementById('rp-close').addEventListener('click', close);
  modal.addEventListener('click', (e) => { if (e.target === modal) close(); });

  document.getElementById('rp-student').addEventListener('click', () => {
    close();
    setTimeout(() => Router.navigate(action === 'login' ? 'login' : 'signup'), 300);
  });
  document.getElementById('rp-teacher').addEventListener('click', () => {
    close();
    setTimeout(() => Router.navigate(action === 'login' ? 'teacher-login' : 'teacher-signup'), 300);
  });
};
