/**
 * KOTECH - Student Dashboard Page
 * Students can: browse files (after QR scan), take quizzes (after QR scan)
 */

Pages.studentDashboard = () => `
<div class="app-shell student-portal">
  <!-- Sidebar -->
  <aside class="sidebar" id="sidebar">
    <div class="sidebar-header">
      <a class="kotech-brand" href="#" onclick="Router.navigate('student-dashboard')">
        <img src="Kotech_logo.png" alt="Kotech logo" />
        <div>
          <div class="kotech-brand-name">Kotech</div>
        </div>
      </a>
    </div>

    <nav class="sidebar-nav">
      <p class="sidebar-section-title">Main</p>
      <button class="nav-item active" data-section="files" id="nav-files">
        <span class="nav-item-icon material-symbols-outlined">folder</span> Files
      </button>
      <button class="nav-item" data-section="quizzes" id="nav-quizzes">
        <span class="nav-item-icon material-symbols-outlined">assignment</span> Quizzes
      </button>
      <button class="nav-item" data-section="my-results" id="nav-my-results">
        <span class="nav-item-icon material-symbols-outlined">bar_chart</span> My Results
      </button>

      <p class="sidebar-section-title" style="margin-top:8px;">Access</p>
      <button class="nav-item" id="scan-qr-btn-nav">
        <span class="nav-item-icon material-symbols-outlined">qr_code_scanner</span> Scan QR Code
      </button>
    </nav>
  </aside>

  <!-- Sidebar Overlay (mobile) -->
  <div class="sidebar-overlay" id="sidebar-overlay"></div>

  <!-- Profile Modal -->
  <div id="profile-modal" class="modal-overlay hidden">
    <div class="modal-box profile-modal">
      <div class="modal-header">
        <h3>👤 My Profile</h3>
        <button class="btn-icon" id="close-profile-modal">✕</button>
      </div>
      <div class="modal-body">
        <div class="profile-modal-avatar">
          <div class="user-avatar large" id="profile-avatar">S</div>
        </div>
        <div class="profile-info-list" id="profile-info-list"></div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-ghost" onclick="document.getElementById('profile-modal').classList.add('hidden')">Close</button>
      </div>
    </div>
  </div>

  <!-- Main Content -->
  <main class="main-content">
    <header class="topbar">
      <button class="mobile-menu-btn" id="mobile-menu-btn" aria-label="Open menu">☰</button>
      <h1 class="topbar-title" id="topbar-title">Files</h1>
      <div class="topbar-actions">
        <div class="search-box">
          <span class="search-box-icon material-symbols-outlined">search</span>
          <input type="text" class="search-input" id="search-input" placeholder="Search..." aria-label="Search" />
        </div>

        <div class="profile-dropdown-wrapper" style="position:relative; margin-left:8px;">
          <div id="topbar-profile-btn" style="display:flex;align-items:center;gap:10px;cursor:pointer;padding:4px 10px 4px 4px;border-radius:100px;background:var(--bg-surface);border:1px solid var(--border);transition:all 0.2s ease;">
            <div class="user-avatar" id="student-avatar" style="width:34px;height:34px;font-size:0.85rem;">S</div>
            <span class="material-symbols-outlined" style="font-size:1.1rem;color:var(--text-muted);">expand_more</span>
          </div>
          
          <div class="file-menu-dropdown hidden" id="topbar-profile-menu" style="top:100%; right:0; margin-top:12px; min-width:220px; padding:6px; box-shadow:var(--shadow-xl);">
            <div style="padding:10px 12px; border-bottom:1px solid var(--border); margin-bottom:4px; display:flex; flex-direction:column; gap:2px;">
              <span id="student-dropdown-name" style="font-weight:600; font-size:0.95rem; color:var(--text-primary);">Student</span>
              <span id="student-dropdown-grade" style="font-size:0.75rem; color:var(--text-muted);">—</span>
            </div>
            <button id="view-profile-nav"><span class="material-symbols-outlined">person</span> My Profile</button>
            <div class="dropdown-divider"></div>
            <button id="theme-toggle-nav" onclick="Utils.openThemeModal()"><span class="material-symbols-outlined" id="theme-icon">palette</span> Theme</button>
            <div class="dropdown-divider"></div>
            <button id="logout-btn-nav" style="color:var(--danger);"><span class="material-symbols-outlined">logout</span> Sign Out</button>
          </div>
        </div>
      </div>
    </header>

    <div class="content-area" id="student-content">
      <div class="loading-screen"><div class="spinner"></div></div>
    </div>
  </main>
</div>
`;

/* ══════════════════════════════════════════════
   Student section renderers
══════════════════════════════════════════════ */

function renderStudentFiles(folders, files, unlockedTokens) {
  if (!folders.length && !files.length) {
    return `<div class="empty-state">
      <div class="empty-state-icon material-symbols-outlined" style="font-size:3rem">folder_open</div>
      <h3>No files available</h3>
      <p>Your teacher hasn't uploaded any files here yet.</p>
    </div>`;
  }

  const renderFolderGrid = (folder) => `
    <div class="file-card" onclick="studentOpenFolder(${folder.id})">
      <div class="file-card-thumb" style="background:var(--bg-surface2);">
        <span class="file-type-icon material-symbols-outlined" style="opacity:1;color:var(--text-secondary);">folder</span>
      </div>
      <div class="file-card-body">
        <div class="file-card-name" title="${Utils.sanitize(folder.name)}">${Utils.sanitize(folder.name)}</div>
        <div class="file-card-meta">Folder</div>
      </div>
      <div class="file-card-actions">
        <div style="width:100%;text-align:center;font-size:0.8rem;color:var(--text-primary);font-weight:600;padding:4px 0;">Open Folder</div>
      </div>
    </div>`;

  return `<div class="file-grid">
    ${folders.map(renderFolderGrid).join('')}
    ${files.map(f => {
      const unlocked = unlockedTokens.includes(f.qrToken);
      return `
        <div class="file-card" onclick="${unlocked ? `studentOpenFile(${f.id})` : `studentUnlockFile('${f.qrToken}', ${f.id})`}">
          <div class="file-card-thumb">
            ${unlocked && f.category === 'image'
              ? `<img src="${f.dataURL}" alt="${Utils.sanitize(f.name)}" loading="lazy" />`
              : `<span class="file-type-icon">${Utils.getFileEmoji(f.type, f.name)}</span>`}
            ${!unlocked ? `<div style="position:absolute;inset:0;background:rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;font-size:2rem;border-radius:inherit;">🔒</div>` : ''}
          </div>
          <div class="file-card-body">
            <div class="file-card-name">${Utils.sanitize(f.name)}</div>
            <div class="file-card-meta">
              ${unlocked
                ? `${Utils.formatSize(f.size)} • ${Utils.timeAgo(f.uploadedAt)}`
                : `<span style="color:var(--primary);font-weight:600;"><span class="material-symbols-outlined" style="font-size:16px;">qr_code_scanner</span> Scan QR to unlock</span>`}
            </div>
          </div>
          ${unlocked ? `
            <div class="file-card-actions" onclick="event.stopPropagation()">
              <button class="file-card-action-btn primary-action" onclick="studentOpenFile(${f.id})"><span class="material-symbols-outlined">visibility</span> View</button>
              <button class="file-card-action-btn" onclick="studentDownloadFile(${f.id})"><span class="material-symbols-outlined">download</span> Download</button>
            </div>` : `
            <div class="file-card-actions">
              <div style="width:100%;text-align:center;font-size:0.78rem;color:var(--primary);font-weight:600;padding:4px 0;"><span class="material-symbols-outlined" style="font-size:16px;">touch_app</span> Tap to scan QR</div>
            </div>`}
        </div>`;
    }).join('')}
  </div>`;
}

function renderStudentQuizzes(quizzes, unlockedTokens, takenIds) {
  if (!quizzes.length) {
    return `<div class="empty-state">
      <div class="empty-state-icon material-symbols-outlined" style="font-size:3rem;">assignment</div>
      <h3>No quizzes available</h3>
      <p>Your teacher hasn't created any quizzes yet. Check back later!</p>
    </div>`;
  }

  return `<div class="grid-3">
    ${quizzes.map(q => {
      const unlocked = unlockedTokens.includes(q.qrToken);
      const taken    = takenIds.includes(q.id);
      return `
        <div class="quiz-card" onclick="${unlocked && !taken ? `studentTakeQuiz(${q.id})` : (!unlocked ? `studentUnlockQuiz('${q.qrToken}', ${q.id})` : '')}">
          <div class="quiz-card-header">
            <div class="quiz-card-icon"><span class="material-symbols-outlined">${taken ? 'check_circle' : unlocked ? 'assignment' : 'lock'}</span></div>
            <div style="flex:1;min-width:0;">
              <div class="quiz-card-title">${Utils.sanitize(q.title)}</div>
            </div>
            ${taken ? `<span class="badge badge-green">Done</span>` : unlocked ? `<span class="badge badge-blue">Unlocked</span>` : `<span class="badge badge-gray">Locked</span>`}
          </div>
          <p class="quiz-card-desc" style="margin-bottom:4px;">${Utils.sanitize(q.description || 'No description provided.')}</p>
          ${q.startDate || q.endDate ? `<div style="font-size:0.75rem;color:var(--text-secondary);display:flex;align-items:center;gap:4px;margin-bottom:8px;"><span class="material-symbols-outlined" style="font-size:14px;">calendar_month</span> ${q.startDate ? new Date(q.startDate).toLocaleString() : 'Anytime'} - ${q.endDate ? new Date(q.endDate).toLocaleString() : 'No Limit'}</div>` : ''}
          <div class="quiz-card-footer">
            <div class="quiz-card-meta">
              <span style="display:flex;align-items:center;gap:4px;"><span class="material-symbols-outlined" style="font-size:16px;">help</span> ${q.questions?.length || 0} questions</span>
              ${q.timeLimit ? `<span style="display:flex;align-items:center;gap:4px;"><span class="material-symbols-outlined" style="font-size:16px;">timer</span> ${q.timeLimit}m</span>` : ''}
            </div>
            ${!unlocked
              ? `<button class="btn btn-sm btn-outline" onclick="event.stopPropagation(); studentUnlockQuiz('${q.qrToken}', ${q.id})"><span class="material-symbols-outlined" style="font-size:16px;">qr_code_scanner</span> Scan QR</button>`
              : taken
                ? `<button class="btn btn-sm btn-ghost" disabled>Already Taken</button>`
                : `<button class="btn btn-sm btn-primary" onclick="event.stopPropagation(); studentTakeQuiz(${q.id})">Start Quiz →</button>`}
          </div>
        </div>`;
    }).join('')}
  </div>`;
}

async function renderStudentResults(session) {
  const studentId = session.id?.toString() || session.username;
  const results = await QuizManager.getStudentResults(studentId);
  const allQuizzes = await QuizManager.getAll();
  const quizMap = {};
  allQuizzes.forEach(q => quizMap[q.id] = q);

  if (!results.length) {
    return `<div class="empty-state">
      <div class="empty-state-icon material-symbols-outlined" style="font-size:3rem;">bar_chart</div>
      <h3>No quiz attempts yet</h3>
      <p>Take a quiz to see your results here.</p>
    </div>`;
  }

  // Compute rankings per quiz
  const allResults = await KotechDB.getAll(KotechDB.STORES.QUIZ_RESULTS);
  const rankMap = {}; // quizId -> { rank, total }

  for (const r of results) {
    const quizResults = allResults
      .filter(ar => ar.quizId === r.quizId)
      .sort((a, b) => b.score - a.score);
    
    const rank = quizResults.findIndex(ar => ar.studentId === studentId) + 1;
    rankMap[r.quizId] = { rank, total: quizResults.length };
  }

  const getRankIcon = (rank) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return `#${rank}`;
  };

  const getRankStyle = (rank) => {
    if (rank === 1) return 'background:linear-gradient(135deg,#ffd700,#ffb347);color:#7c5e00;';
    if (rank === 2) return 'background:linear-gradient(135deg,#c0c0c0,#e0e0e0);color:#555;';
    if (rank === 3) return 'background:linear-gradient(135deg,#cd7f32,#e8a860);color:#5a3600;';
    return 'background:var(--bg-surface3);color:var(--text-secondary);';
  };

  return `<div style="display:flex;flex-direction:column;gap:14px;">
    ${results.map(r => {
      const quiz = quizMap[r.quizId];
      const scoreColor = r.score >= 80 ? 'var(--success)' : r.score >= 60 ? 'var(--warning)' : 'var(--danger)';
      const grade = r.score >= 90 ? 'A' : r.score >= 80 ? 'B' : r.score >= 70 ? 'C' : r.score >= 60 ? 'D' : 'F';
      const ranking = rankMap[r.quizId] || { rank: 0, total: 0 };
      const rankIcon = getRankIcon(ranking.rank);
      const rankBadgeStyle = getRankStyle(ranking.rank);
      return `
        <div class="card" style="overflow:visible;">
          <div class="card-body" style="display:flex;align-items:center;gap:20px;flex-wrap:wrap;position:relative;">
            <div style="width:70px;height:70px;border-radius:50%;border:4px solid ${scoreColor};display:flex;flex-direction:column;align-items:center;justify-content:center;flex-shrink:0;background:var(--bg-surface2);">
              <span style="font-size:1.3rem;font-weight:900;color:${scoreColor};">${grade}</span>
              <span style="font-size:0.65rem;color:var(--text-muted);">${r.score}%</span>
            </div>
            <div style="flex:1;min-width:0;">
              <h4 style="margin-bottom:4px;">${Utils.sanitize(quiz?.title || 'Unknown Quiz')}</h4>
              <div style="display:flex;gap:16px;flex-wrap:wrap;font-size:0.85rem;color:var(--text-muted);">
                <span>✅ ${r.correct}/${r.total} correct</span>
                <span>📅 ${Utils.formatDateTime(r.submittedAt)}</span>
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:14px;">
              <div style="display:flex;flex-direction:column;align-items:center;gap:2px;">
                <div style="padding:6px 14px;border-radius:12px;font-weight:800;font-size:0.9rem;text-align:center;${rankBadgeStyle}">
                  ${rankIcon}
                </div>
                <span style="font-size:0.65rem;color:var(--text-muted);white-space:nowrap;">${ranking.rank} of ${ranking.total}</span>
              </div>
              <div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px;">
                <span style="font-size:1.8rem;font-weight:900;color:${scoreColor};">${r.score}%</span>
                <span class="badge ${r.score >= 75 ? 'badge-green' : r.score >= 50 ? 'badge-yellow' : 'badge-red'}">${r.score >= 75 ? 'Passed' : r.score >= 50 ? 'Fair' : 'Failed'}</span>
              </div>
            </div>
          </div>
        </div>`;
    }).join('')}
  </div>`;
}

/* ══════════════════════════════════════════════
   Init
══════════════════════════════════════════════ */

Pages.initStudentDashboard = async (params) => {
  const session = Auth.getSession();
  if (!session) { Router.navigate('login'); return; }

  // Set user info in topbar dropdown
  const avatarEl = document.getElementById('student-avatar');
  const dropdownName = document.getElementById('student-dropdown-name');
  const dropdownGrade = document.getElementById('student-dropdown-grade');
  if (avatarEl) {
    if (session.profilePhoto) {
      avatarEl.textContent = '';
      avatarEl.style.backgroundImage = `url(${session.profilePhoto})`;
      avatarEl.style.backgroundSize = 'cover';
      avatarEl.style.backgroundPosition = 'center';
    } else {
      avatarEl.textContent = Utils.getInitials(session.name);
      avatarEl.style.backgroundImage = 'none';
    }
  }
  if (dropdownName) dropdownName.textContent = session.displayName || session.name;
  if (dropdownGrade) dropdownGrade.textContent = session.gradeLevel || 'Student';

  // Mobile menu
  document.getElementById('mobile-menu-btn')?.addEventListener('click', () => {
    document.getElementById('sidebar')?.classList.toggle('open');
    document.getElementById('sidebar-overlay')?.classList.toggle('visible');
  });
  document.getElementById('sidebar-overlay')?.addEventListener('click', () => {
    document.getElementById('sidebar')?.classList.remove('open');
    document.getElementById('sidebar-overlay')?.classList.remove('visible');
  });



  document.getElementById('logout-btn-nav')?.addEventListener('click', () => {
    Utils.confirm('Are you sure you want to sign out?', () => {
      Auth.logout();
      Utils.toast('Signed out successfully.', 'info');
      setTimeout(() => Router.navigate('landing'), 400);
    }, { title: 'Sign Out', confirmText: 'Sign Out', confirmClass: 'btn btn-danger' });
  });

  // Profile dropdown toggle
  document.getElementById('topbar-profile-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    document.querySelectorAll('.file-menu-dropdown').forEach(m => {
      if (m.id !== 'topbar-profile-menu') m.classList.add('hidden');
    });
    document.getElementById('topbar-profile-menu')?.classList.toggle('hidden');
  });

  // Click outside to close dropdown
  document.addEventListener('click', () => {
    document.querySelectorAll('.file-menu-dropdown').forEach(m => m.classList.add('hidden'));
  });

  // Profile
  document.getElementById('view-profile-nav')?.addEventListener('click', () => {
    document.getElementById('topbar-profile-menu')?.classList.add('hidden');
    showStudentProfile(session);
  });
  document.getElementById('close-profile-modal')?.addEventListener('click', () => {
    document.getElementById('profile-modal')?.classList.add('hidden');
  });

  // QR scan buttons
  const handleScan = () => {
    QRManager.startScanner(async (token) => {
      await handleStudentQRScan(token, session);
    });
  };
  document.getElementById('scan-qr-btn-nav')?.addEventListener('click', handleScan);
  document.getElementById('scan-qr-topbar')?.addEventListener('click', handleScan);

  // Nav items
  document.querySelectorAll('.nav-item[data-section]').forEach(btn => {
    btn.addEventListener('click', () => {
      const section = btn.dataset.section;
      studentShowSection(section, session);
      document.getElementById('sidebar')?.classList.remove('open');
      document.getElementById('sidebar-overlay')?.classList.remove('visible');
    });
  });

  // Search
  document.getElementById('search-input')?.addEventListener('input', Utils.debounce((e) => {
    studentSearch(e.target.value, session);
  }, 300));

  // Show default
  await studentShowSection(params?.section || 'files', session);
};

let _studentFiles = [];
let _studentFolders = [];
let _currentStudentFolderId = null;
let _currentStudentFolderPath = [];
let _studentQuizzes = [];
let _unlockedTokens = [];

window.studentOpenFolder = async function(id) {
  _currentStudentFolderId = id;
  await studentShowSection('files');
};

window.studentShowSection = async function(section, session) {
  if (!session) session = Auth.getSession();
  const content = document.getElementById('student-content');
  const title   = document.getElementById('topbar-title');
  if (!content) return;

  document.querySelectorAll('.nav-item[data-section]').forEach(b => b.classList.remove('active'));
  document.querySelector(`.nav-item[data-section="${section}"]`)?.classList.add('active');

  content.innerHTML = '<div class="loading-screen" style="min-height:300px;"><div class="spinner"></div></div>';

  // Load unlocked tokens for this student
  const qrAccess = await KotechDB.getAll(KotechDB.STORES.QR_ACCESS);
  _unlockedTokens = qrAccess
    .filter(r => r.studentId === (session.id?.toString() || session.username))
    .map(r => r.token);

  switch (section) {
    case 'files': {
      title.textContent = 'Files';
      _studentFiles = await FileManager.getAll(_currentStudentFolderId);
      _studentFolders = await FolderManager.getFolders(_currentStudentFolderId);
      _currentStudentFolderPath = await FolderManager.getFolderPath(_currentStudentFolderId);

      let breadcrumbHtml = `<div style="display:flex;align-items:center;gap:6px;margin-bottom:12px;font-size:0.9rem;font-weight:600;color:var(--text-secondary);cursor:pointer;">
        <span onclick="studentOpenFolder(null)" style="transition:color 0.2s;" onmouseover="this.style.color='var(--primary)'" onmouseout="this.style.color='var(--text-secondary)'">Course Files</span>`;
      _currentStudentFolderPath.forEach(f => {
        breadcrumbHtml += ` <span class="material-symbols-outlined" style="font-size:16px;">chevron_right</span> <span onclick="studentOpenFolder(${f.id})" style="transition:color 0.2s;" onmouseover="this.style.color='var(--primary)'" onmouseout="this.style.color='var(--text-secondary)'">${Utils.sanitize(f.name)}</span>`;
      });
      breadcrumbHtml += `</div>`;

      content.innerHTML = `
        ${breadcrumbHtml}
        <div class="page-header">
          <div>
            <h2>${_currentStudentFolderId ? Utils.sanitize(_currentStudentFolderPath[_currentStudentFolderPath.length-1].name) : 'Course Files'}</h2>
            <p class="page-subtitle">Scan the QR code on a file to unlock it. Unlocked: ${_unlockedTokens.length}/${_studentFiles.length}</p>
          </div>
          <button class="btn btn-primary" id="scan-qr-files"><span class="material-symbols-outlined" style="font-size:16px;">qr_code_scanner</span> Scan QR</button>
        </div>
        <div class="toolbar">
          <div class="filter-chips">
            <div class="chip active" onclick="filterStudentFiles('all', this)">All</div>
            <div class="chip" onclick="filterStudentFiles('unlocked', this)"><span class="material-symbols-outlined" style="font-size:16px;">lock_open</span> Unlocked</div>
            <div class="chip" onclick="filterStudentFiles('locked', this)"><span class="material-symbols-outlined" style="font-size:16px;">lock</span> Locked</div>
          </div>
        </div>
        <div id="student-files-container">${renderStudentFiles(_studentFolders, _studentFiles, _unlockedTokens)}</div>
      `;
      document.getElementById('scan-qr-files')?.addEventListener('click', () => {
        QRManager.startScanner(async (token) => { await handleStudentQRScan(token, session); await studentShowSection('files', session); });
      });
      break;
    }

    case 'quizzes': {
      title.textContent = 'Quizzes';
      _studentQuizzes = await QuizManager.getAll();
      const results = await QuizManager.getStudentResults(session.id?.toString() || session.username);
      const takenIds = results.map(r => r.quizId);
      content.innerHTML = `
        <div class="page-header">
          <div>
            <h2>Quizzes</h2>
            <p class="page-subtitle">Scan the QR code provided by your teacher to unlock a quiz.</p>
          </div>
          <button class="btn btn-primary" id="scan-qr-quiz"><span class="material-symbols-outlined" style="font-size:16px;">qr_code_scanner</span> Scan QR</button>
        </div>
        <div id="student-quizzes-container">${renderStudentQuizzes(_studentQuizzes, _unlockedTokens, takenIds)}</div>
      `;
      document.getElementById('scan-qr-quiz')?.addEventListener('click', () => {
        QRManager.startScanner(async (token) => { await handleStudentQRScan(token, session); await studentShowSection('quizzes', session); });
      });
      break;
    }

    case 'my-results': {
      title.textContent = 'My Results';
      const resultsHtml = await renderStudentResults(session);
      content.innerHTML = `
        <div class="page-header">
          <div><h2>My Quiz Results</h2><p class="page-subtitle">Your quiz performance overview.</p></div>
        </div>
        ${resultsHtml}
      `;
      break;
    }
  }
};

window.filterStudentFiles = function(type, el) {
  document.querySelectorAll('.toolbar .chip').forEach(c => c.classList.remove('active'));
  el.classList.add('active');
  const filteredFolders = type === 'all' ? _studentFolders : [];
  let filtered;
  if (type === 'unlocked') filtered = _studentFiles.filter(f => _unlockedTokens.includes(f.qrToken));
  else if (type === 'locked') filtered = _studentFiles.filter(f => !_unlockedTokens.includes(f.qrToken));
  else filtered = _studentFiles;
  document.getElementById('student-files-container').innerHTML = renderStudentFiles(filteredFolders, filtered, _unlockedTokens);
};

window.studentSearch = async function(query, session) {
  if (!query) {
    document.getElementById('student-files-container') &&
      (document.getElementById('student-files-container').innerHTML = renderStudentFiles(_studentFolders, _studentFiles, _unlockedTokens));
    return;
  }
  const q = query.toLowerCase();
  const filteredFolders = _studentFolders.filter(f => f.name.toLowerCase().includes(q));
  const filtered = _studentFiles.filter(f => f.name.toLowerCase().includes(q));
  if (document.getElementById('student-files-container')) {
    document.getElementById('student-files-container').innerHTML = renderStudentFiles(filteredFolders, filtered, _unlockedTokens);
  }
};

window.studentOpenFile = async function(id) {
  const file = await KotechDB.get(KotechDB.STORES.FILES, id);
  if (file) FileManager.showPreview(file);
};

window.studentDownloadFile = async function(id) {
  const file = await KotechDB.get(KotechDB.STORES.FILES, id);
  if (file) { FileManager.downloadFile(file); Utils.toast('Download started!', 'success'); }
};

window.studentTakeQuiz = function(id) {
  Router.navigate('quiz-take', { quizId: id });
};

/* ── QR Scan handler ── */
async function handleStudentQRScan(token, session) {
  const studentId = session.id?.toString() || session.username;

  // Check if it's a file token
  const file = await FileManager.getByToken(token);
  if (file) {
    await QRManager.recordScan(studentId, token);
    _unlockedTokens.push(token);
    Utils.toast(`Unlocked "${file.name}"! You can now view and download it.`, 'success');
    Celebrations.celebrateUnlock();
    await studentShowSection('files', session);
    return;
  }

  // Check if it's a quiz token
  const quiz = await QuizManager.getByToken(token);
  if (quiz) {
    await QRManager.recordScan(studentId, token);
    _unlockedTokens.push(token);
    Utils.toast(`Unlocked Quiz "${quiz.title}"! You can now take it.`, 'success');
    Celebrations.celebrateUnlock();
    await studentShowSection('quizzes', session);
    return;
  }

  Utils.toast('Invalid or expired QR code. Please ask your teacher.', 'error');
}

/* ── Unlock prompts ── */
window.studentUnlockFile = function(token, id) {
  showUnlockModal('file', () => {
    QRManager.startScanner(async (scannedToken) => {
      const session = Auth.getSession();
      if (scannedToken === token) {
        await handleStudentQRScan(scannedToken, session);
      } else {
        Utils.toast('Wrong QR code! Please scan the correct one.', 'error');
      }
    });
  });
};

window.studentUnlockQuiz = function(token, id) {
  showUnlockModal('quiz', () => {
    QRManager.startScanner(async (scannedToken) => {
      const session = Auth.getSession();
      if (scannedToken === token) {
        await handleStudentQRScan(scannedToken, session);
      } else {
        Utils.toast('Wrong QR code! Please scan the correct one.', 'error');
      }
    });
  });
};

function showUnlockModal(type, onScan) {
  // Create temporary modal
  const existing = document.getElementById('temp-unlock-modal');
  if (existing) existing.remove();

  const modal = document.createElement('div');
  modal.id = 'temp-unlock-modal';
  modal.className = 'modal-overlay';
  modal.innerHTML = `
    <div class="modal-box small-modal" style="text-align:center;">
      <div class="modal-body" style="padding:36px 28px;">
        <div class="unlock-icon material-symbols-outlined" style="font-size:4rem;color:var(--primary);">${type === 'quiz' ? 'assignment' : 'folder_open'}</div>
        <h3 class="unlock-title">QR Scan Required</h3>
        <p class="unlock-desc">This ${type} is locked. Ask your teacher for the QR code, then scan it to unlock access.</p>
        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
          <button class="btn btn-primary" id="unlock-scan-btn"><span class="material-symbols-outlined" style="font-size:16px;">photo_camera</span> Open Camera</button>
          <button class="btn btn-ghost" id="unlock-cancel-btn">Cancel</button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  document.getElementById('unlock-scan-btn')?.addEventListener('click', () => {
    modal.remove();
    onScan();
  });
  document.getElementById('unlock-cancel-btn')?.addEventListener('click', () => modal.remove());
  modal.addEventListener('click', (e) => { if (e.target === modal) modal.remove(); });
}

function showStudentProfile(session) {
  const modal = document.getElementById('profile-modal');
  if (!modal) return;

  modal.innerHTML = `
    <div class="modal-box" style="max-width:500px; width:90%; border-radius:var(--radius-lg); padding:24px;">
      <div class="modal-header" style="border-bottom:none; padding-bottom:0; display:flex; justify-content:space-between; align-items:center;">
        <h3 style="font-size:1.25rem; font-weight:700; color:var(--text-primary);">👤 Edit Profile</h3>
        <button class="btn-icon" id="close-profile-modal">✕</button>
      </div>
      <div class="modal-body" style="padding-top:16px;">
        <div class="profile-photo-upload" style="margin:0 auto 20px; width:100px; height:100px; border-radius:50%; background:var(--bg-surface2); border:2px dashed var(--border); display:flex; align-items:center; justify-content:center; cursor:pointer; position:relative; overflow:hidden; transition:border-color var(--transition);" onclick="document.getElementById('profile-photo-input').click()">
           <img id="profile-photo-preview" src="${session.profilePhoto || ''}" style="width:100%; height:100%; object-fit:cover; display:${session.profilePhoto ? 'block' : 'none'}; position:absolute; inset:0; z-index:1;" />
           <span class="material-symbols-outlined" style="font-size:2rem; color:var(--text-muted); position:relative; z-index:2;">add_a_photo</span>
        </div>
        <input type="file" id="profile-photo-input" accept="image/*" style="display:none;" />
        
        <form id="edit-profile-form" style="display:flex; flex-direction:column; gap:14px; text-align:left;">
          <div class="form-group">
            <label class="form-label" style="font-weight:600; font-size:0.85rem; color:var(--text-secondary);">Username</label>
            <input type="text" class="form-input" value="${session.username}" disabled style="background:var(--bg-surface2); cursor:not-allowed;" />
          </div>

          <div class="form-row" style="display:flex; gap:12px;">
            <div class="form-group" style="flex:1;">
              <label class="form-label" style="font-weight:600; font-size:0.85rem; color:var(--text-secondary);">First Name <span style="color:var(--primary)">*</span></label>
              <input type="text" class="form-input" id="profile-first-name" value="${session.firstName || ''}" required style="width:100%; box-sizing:border-box;" />
            </div>
            <div class="form-group" style="flex:1;">
              <label class="form-label" style="font-weight:600; font-size:0.85rem; color:var(--text-secondary);">Last Name <span style="color:var(--primary)">*</span></label>
              <input type="text" class="form-input" id="profile-last-name" value="${session.lastName || ''}" required style="width:100%; box-sizing:border-box;" />
            </div>
          </div>

          <div class="form-row" style="display:flex; gap:12px;">
            <div class="form-group" style="flex:1;">
              <label class="form-label" style="font-weight:600; font-size:0.85rem; color:var(--text-secondary);">Middle Initial</label>
              <input type="text" class="form-input" id="profile-mi" value="${session.middleInitial || ''}" maxlength="3" style="width:100%; box-sizing:border-box;" />
            </div>
            <div class="form-group" style="flex:1;">
              <label class="form-label" style="font-weight:600; font-size:0.85rem; color:var(--text-secondary);">Suffix</label>
              <select class="form-select" id="profile-suffix" style="width:100%; box-sizing:border-box;">
                <option value="" ${!session.suffix ? 'selected' : ''}>None</option>
                <option value="Jr." ${session.suffix === 'Jr.' ? 'selected' : ''}>Jr.</option>
                <option value="Sr." ${session.suffix === 'Sr.' ? 'selected' : ''}>Sr.</option>
                <option value="II" ${session.suffix === 'II' ? 'selected' : ''}>II</option>
                <option value="III" ${session.suffix === 'III' ? 'selected' : ''}>III</option>
                <option value="IV" ${session.suffix === 'IV' ? 'selected' : ''}>IV</option>
              </select>
            </div>
          </div>

          <div class="form-row" style="display:flex; gap:12px;">
            <div class="form-group" style="flex:1;">
              <label class="form-label" style="font-weight:600; font-size:0.85rem; color:var(--text-secondary);">Gender <span style="color:var(--primary)">*</span></label>
              <select class="form-select" id="profile-gender" required style="width:100%; box-sizing:border-box;">
                <option value="" ${!session.gender ? 'selected' : ''}>Select gender</option>
                <option value="Male" ${session.gender === 'Male' ? 'selected' : ''}>Male</option>
                <option value="Female" ${session.gender === 'Female' ? 'selected' : ''}>Female</option>
                <option value="Prefer not to say" ${session.gender === 'Prefer not to say' ? 'selected' : ''}>Prefer not to say</option>
              </select>
            </div>
            <div class="form-group" style="flex:1;">
              <label class="form-label" style="font-weight:600; font-size:0.85rem; color:var(--text-secondary);">Grade Level <span style="color:var(--primary)">*</span></label>
              <select class="form-select" id="profile-grade" required style="width:100%; box-sizing:border-box;">
                <option value="" ${!session.gradeLevel ? 'selected' : ''}>Select grade</option>
                <option value="Grade 7" ${session.gradeLevel === 'Grade 7' ? 'selected' : ''}>Grade 7</option>
                <option value="Grade 8" ${session.gradeLevel === 'Grade 8' ? 'selected' : ''}>Grade 8</option>
                <option value="Grade 9" ${session.gradeLevel === 'Grade 9' ? 'selected' : ''}>Grade 9</option>
                <option value="Grade 10" ${session.gradeLevel === 'Grade 10' ? 'selected' : ''}>Grade 10</option>
                <option value="Grade 11" ${session.gradeLevel === 'Grade 11' ? 'selected' : ''}>Grade 11</option>
                <option value="Grade 12" ${session.gradeLevel === 'Grade 12' ? 'selected' : ''}>Grade 12</option>
              </select>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label" style="font-weight:600; font-size:0.85rem; color:var(--text-secondary);">Email Address</label>
            <input type="email" class="form-input" id="profile-email" value="${session.email || ''}" style="width:100%; box-sizing:border-box;" />
          </div>

          <div id="profile-error" class="hidden" style="background:var(--danger-bg); border:1px solid var(--danger); border-radius:8px; padding:10px 14px; color:var(--danger); font-size:0.875rem;"></div>

          <button type="submit" class="btn btn-primary" id="save-profile-btn" style="width:100%; padding:12px; font-weight:700; font-size:1rem; border-radius:var(--radius-md); margin-top:8px;">Save Profile</button>
        </form>
      </div>
    </div>
  `;

  const close = () => modal.classList.add('hidden');
  document.getElementById('close-profile-modal').onclick = close;

  document.getElementById('profile-photo-input').onchange = (e) => {
    if (e.target.files && e.target.files[0]) {
       const reader = new FileReader();
       reader.onload = (re) => {
         const img = document.getElementById('profile-photo-preview');
         img.src = re.target.result;
         img.style.display = 'block';
       };
       reader.readAsDataURL(e.target.files[0]);
    }
  };

  document.getElementById('edit-profile-form').onsubmit = async (e) => {
    e.preventDefault();
    const errEl = document.getElementById('profile-error');
    const btn = document.getElementById('save-profile-btn');

    const data = {
      firstName: document.getElementById('profile-first-name').value.trim(),
      lastName: document.getElementById('profile-last-name').value.trim(),
      middleInitial: document.getElementById('profile-mi').value.trim(),
      suffix: document.getElementById('profile-suffix').value,
      gender: document.getElementById('profile-gender').value,
      gradeLevel: document.getElementById('profile-grade').value,
      email: document.getElementById('profile-email').value.trim(),
    };

    if (!data.firstName) { errEl.textContent = 'First name is required.'; errEl.classList.remove('hidden'); return; }
    if (!data.lastName) { errEl.textContent = 'Last name is required.'; errEl.classList.remove('hidden'); return; }
    if (!data.gender) { errEl.textContent = 'Please select your gender.'; errEl.classList.remove('hidden'); return; }
    if (!data.gradeLevel) { errEl.textContent = 'Please select your grade level.'; errEl.classList.remove('hidden'); return; }

    btn.disabled = true;
    btn.innerHTML = '<div class="spinner spinner-sm"></div> Saving...';

    const imgEl = document.getElementById('profile-photo-preview');
    const profilePhoto = (imgEl && imgEl.style.display === 'block') ? imgEl.src : null;

    try {
      const storeName = KotechDB.STORES.USERS;
      const user = await KotechDB.get(storeName, session.id);
      if (user) {
        user.firstName = data.firstName;
        user.lastName = data.lastName;
        user.middleInitial = data.middleInitial;
        user.suffix = data.suffix;
        user.gender = data.gender;
        user.gradeLevel = data.gradeLevel;
        user.email = data.email;
        if (profilePhoto) {
          user.profilePhoto = profilePhoto;
        }
        await KotechDB.put(storeName, user);
      }

      const newSession = {
        ...session,
        firstName: data.firstName,
        lastName: data.lastName,
        middleInitial: data.middleInitial,
        suffix: data.suffix,
        gender: data.gender,
        gradeLevel: data.gradeLevel,
        email: data.email,
        name: `${data.firstName} ${data.lastName}`,
        displayName: Auth._buildDisplayName({
          firstName: data.firstName,
          lastName: data.lastName,
          middleInitial: data.middleInitial,
          suffix: data.suffix
        })
      };
      if (profilePhoto) {
        newSession.profilePhoto = profilePhoto;
      }
      Auth.setSession(newSession);

      const dropdownName = document.getElementById('student-dropdown-name');
      const dropdownGrade = document.getElementById('student-dropdown-grade');
      if (dropdownName) dropdownName.textContent = newSession.displayName || newSession.name;
      if (dropdownGrade) dropdownGrade.textContent = newSession.gradeLevel || 'Student';

      const avatarEl = document.getElementById('student-avatar');
      if (avatarEl) {
        if (newSession.profilePhoto) {
          avatarEl.textContent = '';
          avatarEl.style.backgroundImage = `url(${newSession.profilePhoto})`;
          avatarEl.style.backgroundSize = 'cover';
          avatarEl.style.backgroundPosition = 'center';
        } else {
          avatarEl.textContent = Utils.getInitials(newSession.name);
          avatarEl.style.backgroundImage = 'none';
        }
      }

      document.querySelectorAll('.user-avatar').forEach(el => {
        if (el.id !== 'student-avatar') {
          if (newSession.profilePhoto) {
             el.textContent = '';
             el.style.backgroundImage = `url(${newSession.profilePhoto})`;
             el.style.backgroundSize = 'cover';
             el.style.backgroundPosition = 'center';
          } else {
             el.textContent = Utils.getInitials(newSession.name);
             el.style.backgroundImage = 'linear-gradient(135deg, var(--primary), var(--red-400))';
          }
        }
      });

      Utils.toast('Profile updated successfully!', 'success');
      close();
    } catch (err) {
      console.error(err);
      errEl.textContent = 'Error saving profile details.';
      errEl.classList.remove('hidden');
      btn.disabled = false;
      btn.innerHTML = 'Save Profile';
    }
  };

  modal.classList.remove('hidden');
}
