/**
 * KOTECH - Teacher Dashboard Page
 */

let _allStudents = [];

Pages.teacherDashboard = () => `
<div class="app-shell">
  <!-- Sidebar -->
  <aside class="sidebar" id="sidebar">
    <div class="sidebar-header">
      <a class="kotech-brand" href="#" onclick="Router.navigate('teacher-dashboard')">
        <img src="Kotech_logo.png" alt="Kotech logo" />
        <div>
          <div class="kotech-brand-name">Kotech</div>
        </div>
      </a>
    </div>

    <nav class="sidebar-nav">
      <p class="sidebar-section-title">Main</p>
      <button class="nav-item active" data-section="files" id="nav-files">
        <span class="nav-item-icon material-symbols-outlined">folder</span> My Files
      </button>
      <button class="nav-item" data-section="quizzes" id="nav-quizzes">
        <span class="nav-item-icon material-symbols-outlined">assignment</span> Quizzes
      </button>
      <button class="nav-item" data-section="results" id="nav-results">
        <span class="nav-item-icon material-symbols-outlined">bar_chart</span> Quiz Results
      </button>

      <p class="sidebar-section-title" style="margin-top:8px;">Manage</p>
      <button class="nav-item" data-section="students" id="nav-students">
        <span class="nav-item-icon material-symbols-outlined">group</span> Students
      </button>

    </nav>

    <!-- Storage Widget (Teacher only) -->
    <div class="storage-widget" id="storage-widget">
      <div class="storage-label">
        <span>💾 Storage</span>
        <span class="storage-amount" id="storage-text">0 B / 5 GB</span>
      </div>
      <div class="progress-bar-track">
        <div class="progress-bar-fill" id="storage-bar" style="width:0%"></div>
      </div>
    </div>

  </aside>

  <!-- Sidebar Overlay (mobile) -->
  <div class="sidebar-overlay" id="sidebar-overlay"></div>

  <!-- Main Content -->
  <main class="main-content">
    <!-- Topbar -->
    <header class="topbar">
      <button class="mobile-menu-btn" id="mobile-menu-btn" aria-label="Open menu">☰</button>
      <h1 class="topbar-title" id="topbar-title">My Files</h1>
      <div class="topbar-actions">
        <div class="search-box">
          <span class="search-box-icon material-symbols-outlined">search</span>
          <input type="text" class="search-input" id="search-input" placeholder="Search files & quizzes..." aria-label="Search" />
        </div>
        
        <div class="profile-dropdown-wrapper" style="position:relative; margin-left:8px;">
          <div id="topbar-profile-btn" style="display:flex;align-items:center;gap:10px;cursor:pointer;padding:4px 10px 4px 4px;border-radius:100px;background:var(--bg-surface);border:1px solid var(--border);transition:all var(--transition);">
            <div class="user-avatar" id="teacher-avatar" style="width:34px;height:34px;font-size:0.85rem;">TA</div>
            <span class="material-symbols-outlined" style="font-size:1.1rem;color:var(--text-muted);">expand_more</span>
          </div>
          
          <div class="file-menu-dropdown hidden" id="topbar-profile-menu" style="top:100%; right:0; margin-top:12px; min-width:220px; padding:6px; box-shadow:var(--shadow-xl);">
            <div style="padding:10px 12px; border-bottom:1px solid var(--border); margin-bottom:4px; display:flex; align-items:center; gap:8px;">
              <div id="topbar-profile-avatar" class="topbar-profile-avatar" style="width:44px;height:44px;border-radius:8px;overflow:hidden;background:var(--bg-surface);flex-shrink:0;display:flex;align-items:center;justify-content:center;font-weight:700;color:var(--text-primary);">TA</div>
              <div style="display:flex; flex-direction:column; gap:2px;">
                <span id="topbar-profile-name" style="font-weight:600; font-size:0.95rem; color:var(--text-primary);">Teacher Admin</span>
                <span id="topbar-profile-role" style="font-size:0.75rem; color:var(--text-muted);">Administrator</span>
              </div>
            </div>
            <button onclick="showProfileModal();"><span class="material-symbols-outlined">person</span> View Profile</button>
            <div class="dropdown-divider"></div>
            <button id="theme-toggle-nav" onclick="Utils.openThemeModal()"><span class="material-symbols-outlined" id="theme-icon">palette</span> Theme</button>
            <div class="dropdown-divider"></div>
            <button id="logout-btn-nav" style="color:var(--danger);"><span class="material-symbols-outlined">logout</span> Sign Out</button>
          </div>
        </div>
      </div>
    </header>

    <!-- Content area (sections rendered here) -->
    <div class="content-area" id="teacher-content">
      <div class="loading-screen"><div class="spinner"></div></div>
    </div>
    
    <input type="file" id="global-file-upload" multiple accept="*/*" style="display:none;" />
    <input type="file" id="folder-upload-input" webkitdirectory directory multiple style="display:none;" />
  </main>
</div>
`;

/* ══════════════════════════════════════════════
   Section templates
══════════════════════════════════════════════ */

function renderFilesSection(folders, files, view = 'grid') {
  if (!folders.length && !files.length) {
    return `<div class="empty-state">
      <div class="empty-state-icon material-symbols-outlined" style="font-size:3rem;">folder_open</div>
      <h3>No files uploaded yet</h3>
      <p>Click "Upload Files" to get started.</p>
      <div class="upload-dropdown-wrapper" style="position:relative; display:inline-block; margin-top: 16px;">
        <button class="btn btn-primary" onclick="document.getElementById('upload-new-menu-empty').classList.toggle('hidden'); event.stopPropagation();">
          <span class="material-symbols-outlined" style="font-size:18px; font-weight:600;">add</span> Upload Files
        </button>
        <div class="file-menu-dropdown hidden" id="upload-new-menu-empty" style="top:100%; left:50%; transform:translateX(-50%); margin-top:8px; min-width:200px; z-index:100; padding:8px; box-shadow:var(--shadow-xl); text-align:left;">
          <button onclick="teacherCreateFolder()"><span class="material-symbols-outlined">create_new_folder</span> New folder</button>
          <div class="dropdown-divider"></div>
          <button onclick="showUploadModal();"><span class="material-symbols-outlined">upload_file</span> File upload</button>
          <button onclick="document.getElementById('folder-upload-input').click();"><span class="material-symbols-outlined">drive_folder_upload</span> Folder upload</button>
        </div>
      </div>
    </div>`;
  }

  const renderFolderList = (folder) => `
    <div class="file-list-item" onclick="teacherOpenFolder(${folder.id})">
      <span class="file-list-icon material-symbols-outlined" style="color:var(--text-secondary);">folder</span>
      <div class="file-list-info">
        <div class="file-list-name">${Utils.sanitize(folder.name)}</div>
        <div class="file-list-meta">Folder</div>
      </div>
      <div class="file-list-actions file-menu-wrapper" onclick="event.stopPropagation()">
        <button class="btn-icon" onclick="toggleFileMenu('folder-${folder.id}', this)"><span class="material-symbols-outlined">more_vert</span></button>
        <div class="file-menu-dropdown hidden file-menu-dropdown--list" id="file-menu-folder-${folder.id}">
          <button onclick="teacherRenameFolder(${folder.id})"><span class="material-symbols-outlined">edit</span> Rename</button>
          <button onclick="teacherDeleteFolder(${folder.id})" style="color:var(--danger);"><span class="material-symbols-outlined">delete</span> Delete</button>
        </div>
      </div>
    </div>`;

  const renderFileList = (f) => `
    <div class="file-list-item" onclick="teacherPreviewFile(${f.id})">
      <span class="file-list-icon">${Utils.getFileEmoji(f.type, f.name)}</span>
      <div class="file-list-info">
        <div class="file-list-name">${Utils.sanitize(f.name)}</div>
        <div class="file-list-meta">
          <span>${Utils.formatSize(f.size)}</span>
          <span>•</span>
          <span>${Utils.timeAgo(f.uploadedAt)}</span>
        </div>
      </div>
      <div class="file-list-actions file-menu-wrapper" onclick="event.stopPropagation()">
        <button class="btn-icon" onclick="toggleFileMenu(${f.id}, this)"><span class="material-symbols-outlined">more_vert</span></button>
        <div class="file-menu-dropdown hidden file-menu-dropdown--list" id="file-menu-${f.id}">
          <button onclick="teacherShowQR(${f.id})"><span class="material-symbols-outlined">qr_code_scanner</span> Show QR</button>
          <button onclick="teacherPreviewFile(${f.id})"><span class="material-symbols-outlined">visibility</span> Preview</button>
          <button onclick="teacherRenameFile(${f.id})"><span class="material-symbols-outlined">edit</span> Rename</button>
          <button onclick="teacherDownloadFile(${f.id})"><span class="material-symbols-outlined">download</span> Download</button>
          <div class="dropdown-divider"></div>
          <button onclick="teacherDeleteFile(${f.id})" style="color:var(--danger);"><span class="material-symbols-outlined">delete</span> Delete</button>
        </div>
      </div>
    </div>`;

  const renderFolderGrid = (folder) => `
    <div class="file-card" onclick="teacherOpenFolder(${folder.id})">
      <div class="file-card-thumb">
        <span class="file-type-icon material-symbols-outlined" style="opacity:1;color:var(--text-secondary);">folder</span>
      </div>
      <div class="file-card-body">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
          <div style="flex:1; min-width:0;">
            <div class="file-card-name" title="${Utils.sanitize(folder.name)}">${Utils.sanitize(folder.name)}</div>
            <div class="file-card-meta">Folder</div>
          </div>
          <div class="file-menu-wrapper" onclick="event.stopPropagation()">
            <button class="btn-icon" onclick="toggleFileMenu('folder-${folder.id}', this)"><span class="material-symbols-outlined">more_vert</span></button>
            <div class="file-menu-dropdown hidden" id="file-menu-folder-${folder.id}">
              <button onclick="teacherRenameFolder(${folder.id})"><span class="material-symbols-outlined">edit</span> Rename</button>
              <button onclick="teacherDeleteFolder(${folder.id})" style="color:var(--danger);"><span class="material-symbols-outlined">delete</span> Delete</button>
            </div>
          </div>
        </div>
      </div>
    </div>`;

  const renderFileGrid = (f) => `
    <div class="file-card" onclick="teacherPreviewFile(${f.id})">
      <div class="file-card-thumb">
        ${f.category === 'image'
          ? `<img src="${f.dataURL}" alt="${Utils.sanitize(f.name)}" loading="lazy" />`
          : f.category === 'video'
            ? `<video src="${f.dataURL}" preload="metadata" muted style="width:100%;height:100%;object-fit:cover;"></video>`
            : `<span class="file-type-icon">${Utils.getFileEmoji(f.type, f.name)}</span>`}
      </div>
      <div class="file-card-body">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
          <div style="flex:1; min-width:0;">
            <div class="file-card-name" title="${Utils.sanitize(f.name)}">${Utils.sanitize(f.name)}</div>
            <div class="file-card-meta">${Utils.formatSize(f.size)} • ${Utils.timeAgo(f.uploadedAt)}</div>
          </div>
          <div class="file-menu-wrapper" onclick="event.stopPropagation()">
            <button class="btn-icon" onclick="toggleFileMenu(${f.id}, this)"><span class="material-symbols-outlined">more_vert</span></button>
            <div class="file-menu-dropdown hidden" id="file-menu-${f.id}">
              <button onclick="teacherShowQR(${f.id})"><span class="material-symbols-outlined">qr_code_scanner</span> Show QR</button>
              <button onclick="teacherPreviewFile(${f.id})"><span class="material-symbols-outlined">visibility</span> Preview</button>
              <button onclick="teacherRenameFile(${f.id})"><span class="material-symbols-outlined">edit</span> Rename</button>
              <button onclick="teacherDownloadFile(${f.id})"><span class="material-symbols-outlined">download</span> Download</button>
              <div class="dropdown-divider"></div>
              <button onclick="teacherDeleteFile(${f.id})" style="color:var(--danger);"><span class="material-symbols-outlined">delete</span> Delete</button>
            </div>
          </div>
        </div>
      </div>
    </div>`;

  if (view === 'list') {
    return `<div class="file-list">
      ${folders.map(renderFolderList).join('')}
      ${files.map(renderFileList).join('')}
    </div>`;
  }

  return `<div class="file-grid">
    ${folders.map(renderFolderGrid).join('')}
    ${files.map(renderFileGrid).join('')}
  </div>`;
}

window.toggleFileMenu = (id, btn) => {
  document.querySelectorAll('.file-menu-dropdown').forEach(m => {
    if (m.id !== `file-menu-${id}`) m.classList.add('hidden');
  });
  const menu = document.getElementById(`file-menu-${id}`);
  if (menu) menu.classList.toggle('hidden');
};

window.teacherToggleBlock = async function(id) {
  if (!confirm('Toggle block status for this student?')) return;
  try {
    const user = await KotechDB.get(KotechDB.STORES.USERS, id);
    if (!user) { Utils.toast('Student not found.', 'error'); return; }
    user.blocked = !user.blocked;
    await KotechDB.put(KotechDB.STORES.USERS, user);
    Utils.toast(user.blocked ? 'Student blocked.' : 'Student unblocked.', 'info');
    await teacherShowSection('students');
  } catch (err) {
    console.error(err);
    Utils.toast('Unable to update student.', 'error');
  }
};

window.teacherRemoveStudent = async function(id) {
  if (!confirm('Are you sure you want to remove this student? This cannot be undone.')) return;
  try {
    await KotechDB.delete(KotechDB.STORES.USERS, id);
    Utils.toast('Student removed.', 'success');
    await teacherShowSection('students');
  } catch (err) {
    console.error(err);
    Utils.toast('Unable to remove student.', 'error');
  }
};

window.previewStudentPhoto = function(src) {
  if (!src) { Utils.toast('No photo available for this student.', 'info'); return; }
  let modal = document.getElementById('image-preview-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'image-preview-modal';
    modal.className = 'modal-overlay';
    modal.innerHTML = `
      <div class="modal-box" style="max-width:760px; padding:12px;">
        <button class="btn-icon" id="close-image-preview" style="position:absolute; right:12px; top:12px;">✕</button>
        <div style="padding:8px; background:var(--bg); border-radius:8px;">
          <img id="image-preview-img" src="" style="width:100%; height:auto; display:block; border-radius:6px;" />
        </div>
      </div>`;
    document.body.appendChild(modal);
    document.getElementById('close-image-preview')?.addEventListener('click', () => modal.classList.add('hidden'));
    modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.add('hidden'); });
  }
  const img = modal.querySelector('#image-preview-img');
  if (img) img.src = src;
  modal.classList.remove('hidden');
};

document.addEventListener('click', () => {
  document.querySelectorAll('.file-menu-dropdown').forEach(m => m.classList.add('hidden'));
});


function renderQuizzesSection(quizzes) {
  const grid = quizzes.length ? `
    <div class="grid-3" style="margin-top:4px;">
      ${quizzes.map(q => `
        <div class="quiz-card" onclick="Router.navigate('quiz-builder', { quizId: ${q.id} })">
          <div class="quiz-card-header">
            <div class="quiz-card-icon">
              <span class="material-symbols-outlined">assignment</span>
            </div>
            <div style="flex:1;min-width:0;">
              <div class="quiz-card-title">${Utils.sanitize(q.title)}</div>
            </div>
            <div onclick="event.stopPropagation()">
              <button class="btn-icon" onclick="showQuizMenu(${q.id}, this)" title="Options">⋯</button>
            </div>
          </div>
          <p class="quiz-card-desc" style="margin-bottom:4px;">${Utils.sanitize(q.description || 'No description')}</p>
          ${q.startDate || q.endDate ? `<div style="font-size:0.75rem;color:var(--text-secondary);display:flex;align-items:center;gap:4px;margin-bottom:8px;"><span class="material-symbols-outlined" style="font-size:14px;">calendar_month</span> ${q.startDate ? new Date(q.startDate).toLocaleString() : 'Anytime'} - ${q.endDate ? new Date(q.endDate).toLocaleString() : 'No Limit'}</div>` : ''}
          <div class="quiz-card-footer">
            <div class="quiz-card-meta">
              <span style="display:flex;align-items:center;gap:4px;"><span class="material-symbols-outlined" style="font-size:16px;">help</span> ${q.questions?.length || 0} questions</span>
              ${q.timeLimit ? `<span style="display:flex;align-items:center;gap:4px;"><span class="material-symbols-outlined" style="font-size:16px;">timer</span> ${q.timeLimit}m</span>` : ''}
            </div>
            <div class="quiz-card-actions">
              <button class="btn btn-sm btn-ghost" onclick="event.stopPropagation(); teacherShowQuizQR(${q.id})" title="Show QR"><span class="material-symbols-outlined" style="font-size:16px;">qr_code_scanner</span> QR</button>
              <button class="btn btn-sm btn-outline" onclick="event.stopPropagation(); Router.navigate('quiz-builder', { quizId: ${q.id} })">Edit</button>
            </div>
          </div>
        </div>`).join('')}
    </div>` : `<div class="empty-state">
      <div class="empty-state-icon material-symbols-outlined" style="font-size:3rem">assignment</div>
      <h3>No quizzes yet</h3>
      <p>Create your first quiz and share it with students via QR code.</p>
    </div>`;

  return `
    <div class="page-header">
      <div>
        <h2>Quizzes</h2>
        <p class="page-subtitle">Create and manage interactive quizzes for your students.</p>
      </div>
      <button class="btn btn-primary" id="create-quiz-btn">+ New Quiz</button>
    </div>
    ${grid}
  `;
}

function renderResultsSection(quizzes) {
  return `
    <div class="page-header">
      <div>
        <h2>Quiz Results</h2>
        <p class="page-subtitle">View student performance and submissions.</p>
      </div>
    </div>

    ${!quizzes.length ? `<div class="empty-state">
      <div class="empty-state-icon material-symbols-outlined" style="font-size:3rem">bar_chart</div>
      <h3>No quizzes available</h3>
      <p>Create quizzes first to see results here.</p>
    </div>` : `
    <div style="display:flex;flex-direction:column;gap:16px;" id="results-list">
      <div class="loading-screen"><div class="spinner"></div></div>
    </div>
    `}
  `;
}

function renderStudentsSection(students) {
  // Render as responsive cards for a modern look
  return `
    <div class="page-header">
      <div>
        <h2>Registered Students</h2>
        <p class="page-subtitle">${students.length} student${students.length !== 1 ? 's' : ''} registered.</p>
      </div>
    </div>
    ${!students.length ? `<div class="empty-state">
      <div class="empty-state-icon material-symbols-outlined" style="font-size:3rem">group</div>
      <h3>No students yet</h3>
      <p>Students will appear here once they sign up.</p>
    </div>` : `
    <div class="students-toolbar" style="margin-bottom:12px; display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap;">
      <div style="display:flex;gap:10px;align-items:center; flex-wrap:wrap;">
        <label style="font-size:0.9rem;color:var(--text-muted);">Sort</label>
        <select id="student-sort" class="form-select">
          <option value="name_asc">Name A → Z</option>
          <option value="name_desc">Name Z → A</option>
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
        </select>
      </div>
      <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
        <div class="search-input-wrapper" style="min-width:240px;">
          <span class="search-icon material-symbols-outlined">search</span>
          <input id="student-search" class="form-input search-input" placeholder="Search by first, last, or username" />
          <button class="clear-search hidden" onclick="document.getElementById('student-search').value=''; applyStudentFilters();">✕</button>
        </div>
        <div class="view-toggle" style="display:flex;align-items:center;gap:6px;">
          <button class="view-toggle-btn${_studentView === 'grid' ? ' active' : ''}" id="students-grid-view-btn" onclick="changeStudentView('grid')" title="Grid view">⊞</button>
          <button class="view-toggle-btn${_studentView === 'list' ? ' active' : ''}" id="students-list-view-btn" onclick="changeStudentView('list')" title="List view">☰</button>
        </div>
      </div>
    </div>

    <div id="students-container">
      <div class="students-grid">
        ${students.map((s, i) => {
          const fullName = [s.firstName, s.middleInitial ? s.middleInitial + '.' : '', s.lastName, s.suffix].filter(Boolean).join(' ');
          return `
          <div class="student-card card" onclick="teacherShowStudentPreview(${s.id})" style="cursor:pointer;">
            ${s.profilePhoto ? `<div class="card-thumb" onclick="event.stopPropagation(); previewStudentPhoto('${s.profilePhoto.replace(/'/g, "\\'")}')"><img src="${s.profilePhoto}" alt="${Utils.sanitize(fullName)}" /></div>` : `<div class="card-thumb placeholder">${Utils.getInitials(fullName)}</div>`}

            <div class="card-top-badge">${Utils.formatDate(s.createdAt)}</div>

            <div class="card-body">
              <div class="card-category" style="color:var(--accent);font-weight:700;letter-spacing:0.6px;font-size:0.78rem;">STUDENT</div>
              <div class="card-title">${Utils.sanitize(fullName)}</div>
              <div class="card-subtitle">@${Utils.sanitize(s.username)}</div>

              <div class="card-meta">
                <div><strong>Grade:</strong> <span class="badge badge-blue">${Utils.sanitize(s.gradeLevel)}</span></div>
                <div><strong>Section:</strong> ${Utils.sanitize(s.section || '-')}</div>
                <div><strong>Gender:</strong> ${Utils.sanitize(s.gender)}</div>
              </div>

              <div class="card-actions">
                <button class="btn btn-sm btn-outline" onclick="event.stopPropagation(); teacherToggleBlock(${s.id})"><span class="material-symbols-outlined">block</span>${s.blocked ? ' Unblock' : ' Block'}</button>
                <button class="btn btn-sm btn-danger" onclick="event.stopPropagation(); teacherRemoveStudent(${s.id})"><span class="material-symbols-outlined">delete</span> Remove</button>
              </div>
            </div>
          </div>
        `;
        }).join('')}
      </div>
    </div>`}
  `;
}

window.renderStudentCards = function(students) {
  const container = document.getElementById('students-container');
  if (!container) return;
  if (!students.length) {
    container.innerHTML = `<div class="empty-state"><div class="empty-state-icon material-symbols-outlined" style="font-size:3rem">group</div><h3>No students match your filters</h3></div>`;
    return;
  }

  const renderItem = (s) => {
    const fullName = [s.firstName, s.middleInitial ? s.middleInitial + '.' : '', s.lastName, s.suffix].filter(Boolean).join(' ');
    return `
        <div class="student-card card" onclick="teacherShowStudentPreview(${s.id})" style="cursor:pointer;">
          ${s.profilePhoto ? `<div class="card-thumb" onclick="event.stopPropagation(); previewStudentPhoto('${s.profilePhoto.replace(/'/g, "\\'")}')"><img src="${s.profilePhoto}" alt="${Utils.sanitize(fullName)}" /></div>` : `<div class="card-thumb placeholder">${Utils.getInitials(fullName)}</div>`}
          <div class="card-top-badge">${Utils.formatDate(s.createdAt)}</div>
          <div class="card-body">
            <div class="card-category" style="color:var(--accent);font-weight:700;letter-spacing:0.6px;font-size:0.78rem;">STUDENT</div>
            <div class="card-title">${Utils.sanitize(fullName)}</div>
            <div class="card-subtitle">@${Utils.sanitize(s.username)}</div>
            <div class="card-meta"><div><strong>Grade:</strong> <span class="badge badge-blue">${Utils.sanitize(s.gradeLevel)}</span></div><div><strong>Section:</strong> ${Utils.sanitize(s.section || '-')}</div><div><strong>Gender:</strong> ${Utils.sanitize(s.gender)}</div></div>
            <div class="card-actions"><button class="btn btn-sm btn-outline" onclick="event.stopPropagation(); teacherToggleBlock(${s.id})"><span class="material-symbols-outlined">block</span>${s.blocked ? ' Unblock' : ' Block'}</button><button class="btn btn-sm btn-danger" onclick="event.stopPropagation(); teacherRemoveStudent(${s.id})"><span class="material-symbols-outlined">delete</span> Remove</button></div>
          </div>
        </div>`;
  };

  if (_studentView === 'list') {
    container.innerHTML = `<div class="students-list" style="display:flex;flex-direction:column;gap:14px;">
      ${students.map(s => {
        const fullName = [s.firstName, s.middleInitial ? s.middleInitial + '.' : '', s.lastName, s.suffix].filter(Boolean).join(' ');
        return `
          <div class="student-list-row card" style="display:flex;align-items:center;gap:18px;padding:16px;border:1px solid var(--border);border-radius:18px;">
            <div style="display:flex;align-items:center;gap:14px;min-width:0;flex:1;">
              <div style="width:72px;height:72px;border-radius:18px;overflow:hidden;flex-shrink:0;background:var(--bg-surface);display:flex;align-items:center;justify-content:center;">
                ${s.profilePhoto ? `<img src="${s.profilePhoto}" alt="${Utils.sanitize(fullName)}" style="width:100%;height:100%;object-fit:cover;" />` : `<span style="font-weight:700;color:var(--text-secondary);">${Utils.getInitials(fullName)}</span>`}
              </div>
              <div style="min-width:0;">
                <div style="font-size:1rem;font-weight:700;color:var(--text-primary);">${Utils.sanitize(fullName)}</div>
                <div style="font-size:0.9rem;color:var(--text-secondary);">@${Utils.sanitize(s.username)}</div>
              </div>
            </div>
            <div style="display:grid;grid-template-columns:repeat(3,minmax(120px,1fr));gap:12px;flex:1;min-width:0;">
              <div style="font-size:0.82rem;color:var(--text-secondary);"><strong>Grade:</strong> ${Utils.sanitize(s.gradeLevel)}</div>
              <div style="font-size:0.82rem;color:var(--text-secondary);"><strong>Section:</strong> ${Utils.sanitize(s.section || '-')}</div>
              <div style="font-size:0.82rem;color:var(--text-secondary);"><strong>Gender:</strong> ${Utils.sanitize(s.gender)}</div>
            </div>
            <div style="display:flex;gap:8px;flex-shrink:0;">
              <button class="btn btn-sm btn-outline" onclick="event.stopPropagation(); teacherToggleBlock(${s.id})"><span class="material-symbols-outlined">block</span>${s.blocked ? ' Unblock' : ' Block'}</button>
              <button class="btn btn-sm btn-danger" onclick="event.stopPropagation(); teacherRemoveStudent(${s.id})"><span class="material-symbols-outlined">delete</span> Remove</button>
            </div>
          </div>`;
      }).join('')}
    </div>`;
    return;
  }

  container.innerHTML = `<div class="students-grid">${students.map(s => renderItem(s)).join('')}</div>`;
};

window.applyStudentFilters = function() {
  const sortBy = document.getElementById('student-sort')?.value || 'name_asc';
  const q = (document.getElementById('student-search')?.value || '').trim().toLowerCase();
  const clearBtn = document.querySelector('.search-input-wrapper .clear-search');
  if (clearBtn) { if (q) clearBtn.classList.remove('hidden'); else clearBtn.classList.add('hidden'); }
  let filtered = _allStudents.slice();
  if (q) {
    filtered = filtered.filter(s => {
      const fullName = `${s.firstName || ''} ${s.lastName || ''}`.toLowerCase();
      return fullName.includes(q) || (s.username || '').toLowerCase().includes(q) || (s.lastName || '').toLowerCase().includes(q) || (s.firstName || '').toLowerCase().includes(q);
    });
  }
  // sorting
  if (sortBy === 'name_asc') filtered.sort((a,b) => (`${a.lastName||''} ${a.firstName||''}`).localeCompare(`${b.lastName||''} ${b.firstName||''}`));
  else if (sortBy === 'name_desc') filtered.sort((a,b) => (`${b.lastName||''} ${b.firstName||''}`).localeCompare(`${a.lastName||''} ${a.firstName||''}`));
  else if (sortBy === 'newest') filtered.sort((a,b) => new Date(b.createdAt || b.created || 0) - new Date(a.createdAt || a.created || 0));
  else if (sortBy === 'oldest') filtered.sort((a,b) => new Date(a.createdAt || a.created || 0) - new Date(b.createdAt || b.created || 0));

  renderStudentCards(filtered);
};

/* ══════════════════════════════════════════════
   Init & Controller
══════════════════════════════════════════════ */

Pages.initTeacherDashboard = async (params) => {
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

  document.getElementById('topbar-profile-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    document.querySelectorAll('.file-menu-dropdown').forEach(m => {
      if (m.id !== 'topbar-profile-menu') m.classList.add('hidden');
    });
    document.getElementById('topbar-profile-menu')?.classList.toggle('hidden');
  });

  // Nav items
  document.querySelectorAll('.nav-item[data-section]').forEach(btn => {
    btn.addEventListener('click', () => {
      const section = btn.dataset.section;
      teacherShowSection(section);
      // close mobile sidebar
      document.getElementById('sidebar')?.classList.remove('open');
      document.getElementById('sidebar-overlay')?.classList.remove('visible');
    });
  });

  // Global upload file select
  document.getElementById('global-file-upload')?.addEventListener('change', (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    
    const um = document.getElementById('upload-modal');
    if (um) um.remove();

    showPreUploadModal(files);
    e.target.value = ''; // Reset so same file can be triggered again
  });

  // Folder upload
  document.getElementById('folder-upload-input')?.addEventListener('change', async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    
    let rootFolderName = "Uploaded Folder";
    if (files[0] && files[0].webkitRelativePath) {
      rootFolderName = files[0].webkitRelativePath.split('/')[0];
    }
    
    const folder = await FolderManager.createFolder(rootFolderName, _currentFolderId);
    
    const um = document.getElementById('upload-modal');
    if (um) um.remove();
    
    showPreUploadModal(files, folder.id);
    e.target.value = '';
  });

  // Search
  document.getElementById('search-input')?.addEventListener('input', Utils.debounce((e) => {
    teacherSearch(e.target.value);
  }, 300));

  // Update profile from session
  const session = Auth.getSession();
  if (session) {
    const nameEl = document.querySelector('#topbar-profile-menu span[style*="font-weight:600"]');
    if (nameEl) nameEl.textContent = session.displayName || session.name || 'Teacher Admin';
    
    const roleEl = document.querySelector('#topbar-profile-menu span[style*="font-size:0.75rem"]');
    if (roleEl) roleEl.textContent = session.role === 'teacher' ? 'Teacher' : 'Administrator';

    const avatarEl = document.getElementById('teacher-avatar');
    const dropdownAvatar = document.getElementById('topbar-profile-avatar');
    if (avatarEl) {
      if (session.profilePhoto) {
        avatarEl.textContent = '';
        avatarEl.style.backgroundImage = `url(${session.profilePhoto})`;
        avatarEl.style.backgroundSize = 'cover';
        avatarEl.style.backgroundPosition = 'center';
      } else {
        avatarEl.textContent = Utils.getInitials(session.displayName || session.name || 'Teacher Admin');
        avatarEl.style.backgroundImage = 'none';
      }
    }
    if (dropdownAvatar) {
      if (session.profilePhoto) {
        dropdownAvatar.textContent = '';
        dropdownAvatar.style.backgroundImage = `url(${session.profilePhoto})`;
        dropdownAvatar.style.backgroundSize = 'cover';
        dropdownAvatar.style.backgroundPosition = 'center';
      } else {
        dropdownAvatar.textContent = Utils.getInitials(session.displayName || session.name || 'TA');
        dropdownAvatar.style.backgroundImage = 'none';
      }
    }
  }

  // Update storage
  await updateStorageWidget();

  // Show default section (files)
  await teacherShowSection(params?.section || 'files');
};

async function updateStorageWidget() {
  const used = await Utils.calcStorageUsed();
  const pct = Math.min((used / Utils.STORAGE_LIMIT) * 100, 100);
  const bar = document.getElementById('storage-bar');
  const txt = document.getElementById('storage-text');
  if (bar) {
    bar.style.width = pct + '%';
    bar.className = 'progress-bar-fill' + (pct > 90 ? ' danger' : pct > 70 ? ' warning' : '');
  }
  if (txt) txt.textContent = `${Utils.formatSize(used)} / 5 GB`;
}

let _currentSection = 'files';
let _currentView = 'grid';
let _studentView = 'grid';
let _currentSort = 'newest';
let _allFiles = [];
let _allQuizzes = [];
let _allFolders = [];
let _currentFolderId = null;
let _currentFolderPath = [];

window.teacherOpenFolder = async function(id) {
  _currentFolderId = id;
  await teacherShowSection('files');
};

window.teacherCreateFolder = async function() {
  const name = prompt("Enter folder name:");
  if (name && name.trim()) {
    await FolderManager.createFolder(name.trim(), _currentFolderId);
    await teacherShowSection('files');
  }
};

window.teacherRenameFolder = async function(id) {
  const name = prompt("Enter new folder name:");
  if (name && name.trim()) {
    await FolderManager.rename(id, name.trim());
    await teacherShowSection('files');
  }
};

window.teacherDeleteFolder = async function(id) {
  if (confirm("Are you sure you want to delete this folder and all its contents?")) {
    await FolderManager.delete(id);
    await teacherShowSection('files');
  }
};

window.teacherShowSection = async function(section) {
  _currentSection = section;
  const content = document.getElementById('teacher-content');
  const title   = document.getElementById('topbar-title');
  if (!content) return;

  // Update nav active
  document.querySelectorAll('.nav-item[data-section]').forEach(b => b.classList.remove('active'));
  document.querySelector(`.nav-item[data-section="${section}"]`)?.classList.add('active');

  content.innerHTML = '<div class="loading-screen" style="min-height:300px;"><div class="spinner"></div></div>';

  switch (section) {
    case 'files': {
      title.textContent = 'My Files';
      _allFiles = await FileManager.getAll(_currentFolderId);
      _allFolders = await FolderManager.getFolders(_currentFolderId);
      _currentFolderPath = await FolderManager.getFolderPath(_currentFolderId);
      
      if (_currentSort === 'newest') _allFiles.sort((a,b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
      else sortFiles(_currentSort, false); // sort in place silently if not default

      let breadcrumbHtml = `<div style="display:flex;align-items:center;gap:6px;margin-bottom:12px;font-size:0.9rem;font-weight:600;color:var(--text-secondary);cursor:pointer;">
        <span onclick="teacherOpenFolder(null)" style="transition:color 0.2s;" onmouseover="this.style.color='var(--primary)'" onmouseout="this.style.color='var(--text-secondary)'">My Files</span>`;
      _currentFolderPath.forEach(f => {
        breadcrumbHtml += ` <span class="material-symbols-outlined" style="font-size:16px;">chevron_right</span> <span onclick="teacherOpenFolder(${f.id})" style="transition:color 0.2s;" onmouseover="this.style.color='var(--primary)'" onmouseout="this.style.color='var(--text-secondary)'">${Utils.sanitize(f.name)}</span>`;
      });
      breadcrumbHtml += `</div>`;

      content.innerHTML = `
        ${breadcrumbHtml}
        <div class="page-header">
          <div>
            <h2>${_currentFolderId ? Utils.sanitize(_currentFolderPath[_currentFolderPath.length-1].name) : 'My Files'}</h2>
            <p class="page-subtitle">${_allFolders.length} folder${!_allFolders.length || _allFolders.length > 1 ? 's' : ''}, ${_allFiles.length} file${_allFiles.length !== 1 ? 's' : ''}</p>
          </div>
          <div class="upload-dropdown-wrapper" style="position:relative; display:inline-block;">
            <button class="btn btn-primary" onclick="document.getElementById('upload-new-menu').classList.toggle('hidden'); event.stopPropagation();">
              <span class="material-symbols-outlined" style="font-size:18px; font-weight:600;">add</span> Upload Files
            </button>
            <div class="file-menu-dropdown hidden" id="upload-new-menu" style="top:100%; right:0; margin-top:8px; min-width:200px; z-index:100; padding:8px; box-shadow:var(--shadow-xl);">
              <button onclick="Utils.toast('New folder feature coming soon', 'info')"><span class="material-symbols-outlined">create_new_folder</span> New folder</button>
              <div class="dropdown-divider"></div>
              <button onclick="showUploadModal();"><span class="material-symbols-outlined">upload_file</span> File upload</button>
              <button onclick="Utils.toast('Folder upload coming soon', 'info')"><span class="material-symbols-outlined">drive_folder_upload</span> Folder upload</button>
            </div>
          </div>
        </div>
        <div class="toolbar">
          <div class="toolbar-left">
            <div class="filter-chips" id="filter-chips">
              <div class="chip active" data-cat="all" onclick="filterFiles('all', this)">All</div>
              <div class="chip" data-cat="image" onclick="filterFiles('image', this)"><span class="material-symbols-outlined" style="font-size:16px;margin-right:4px;">image</span> Images</div>
              <div class="chip" data-cat="video" onclick="filterFiles('video', this)"><span class="material-symbols-outlined" style="font-size:16px;margin-right:4px;">movie</span> Videos</div>
              <div class="chip" data-cat="audio" onclick="filterFiles('audio', this)"><span class="material-symbols-outlined" style="font-size:16px;margin-right:4px;">music_note</span> Audio</div>
              <div class="chip" data-cat="pdf" onclick="filterFiles('pdf', this)"><span class="material-symbols-outlined" style="font-size:16px;margin-right:4px;">picture_as_pdf</span> PDF</div>
              <div class="chip" data-cat="other" onclick="filterFiles('other', this)"><span class="material-symbols-outlined" style="font-size:16px;margin-right:4px;">description</span> Other</div>
            </div>
          </div>
          <div class="toolbar-right" style="display:flex; align-items:center; gap:12px;">
            <div class="sort-dropdown-wrapper" style="position:relative;">
               <button class="btn btn-outline btn-sm" id="sort-files-btn" onclick="document.getElementById('sort-menu').classList.toggle('hidden'); event.stopPropagation();" style="display:flex;align-items:center;gap:6px;background:var(--bg-surface);border:1px solid var(--border);padding:6px 12px;border-radius:var(--radius-md);color:var(--text-secondary);font-size:0.85rem;cursor:pointer;">
                 <span class="material-symbols-outlined" style="font-size:1.1rem;">sort</span> Sort By
               </button>
               <div class="file-menu-dropdown hidden" id="sort-menu" style="top:100%; right:0; margin-top:8px; min-width:160px; z-index:100; padding:6px; box-shadow:var(--shadow-xl);">
                 <button onclick="sortFiles('newest')">Newest First</button>
                 <button onclick="sortFiles('oldest')">Oldest First</button>
                 <button onclick="sortFiles('name_asc')">Name (A to Z)</button>
                 <button onclick="sortFiles('name_desc')">Name (Z to A)</button>
                 <button onclick="sortFiles('size_desc')">Largest Size</button>
                 <button onclick="sortFiles('size_asc')">Smallest Size</button>
               </div>
            </div>
            <div class="view-toggle">
              <button class="view-toggle-btn active" id="grid-view-btn" onclick="switchView('grid')" title="Grid view">⊞</button>
              <button class="view-toggle-btn" id="list-view-btn" onclick="switchView('list')" title="List view">☰</button>
            </div>
          </div>
        </div>
        <div id="files-container">${renderFilesSection(_allFolders, _allFiles, _currentView)}</div>
      `;
      break;
    }

    case 'quizzes': {
      title.textContent = 'Quizzes';
      _allQuizzes = await QuizManager.getAll();
      content.innerHTML = renderQuizzesSection(_allQuizzes);
      document.getElementById('create-quiz-btn')?.addEventListener('click', () => {
        Router.navigate('quiz-builder', {});
      });
      break;
    }

    case 'results': {
      title.textContent = 'Quiz Results';
      _allQuizzes = await QuizManager.getAll();
      content.innerHTML = renderResultsSection(_allQuizzes);
      if (_allQuizzes.length) {
        await loadResultsList(_allQuizzes);
      }
      break;
    }

    case 'students': {
      title.textContent = 'Students';
      const students = await KotechDB.getAll(KotechDB.STORES.USERS);
      _allStudents = students || [];
      content.innerHTML = renderStudentsSection(students);
      // Wire events: sort + search
      const sortEl = document.getElementById('student-sort');
      const searchEl = document.getElementById('student-search');
      sortEl?.addEventListener('change', () => applyStudentFilters());
      searchEl?.addEventListener('input', () => applyStudentFilters());
      // initial filter/render
      applyStudentFilters();
      break;
    }
  }
};

async function resolveStudentName(studentId) {
  let name = studentId;
  try {
    let user = null;
    if (!isNaN(studentId)) {
      user = await KotechDB.get(KotechDB.STORES.USERS, Number(studentId));
    }
    if (!user) {
      const byUsername = await KotechDB.getByIndex(KotechDB.STORES.USERS, 'username', String(studentId));
      if (byUsername && byUsername.length) user = byUsername[0];
    }
    if (user) {
      name = user.displayName || user.name || user.username || studentId;
    }
  } catch (e) {
    name = studentId;
  }
  return name;
}

async function loadResultsList(quizzes) {
  const list = document.getElementById('results-list');
  if (!list) return;
  list.innerHTML = '';

  for (const quiz of quizzes) {
    const results = await QuizManager.getResults(quiz.id);
    const resultsWithNames = await Promise.all(results.map(async (r) => ({
      ...r,
      studentName: await resolveStudentName(r.studentId),
    })));
    const sortedResults = resultsWithNames.sort((a, b) => b.score - a.score || new Date(a.submittedAt) - new Date(b.submittedAt));
    const avg = results.length ? Math.round(results.reduce((a, r) => a + r.score, 0) / results.length) : null;

    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <div class="card-header">
        <div>
          <h4 style="margin-bottom:4px;">${Utils.sanitize(quiz.title)}</h4>
          <span class="text-sm text-muted">${quiz.questions?.length || 0} questions • ${results.length} submission${results.length !== 1 ? 's' : ''}${avg !== null ? ` • Avg: ${avg}%` : ''}</span>
        </div>
      </div>
      ${resultsWithNames.length ? `
        <div class="card-body" style="padding:0;overflow-x:auto;">
          <table style="width:100%;border-collapse:collapse;">
            <thead>
              <tr style="background:var(--bg-surface2);">
                <th style="padding:10px 16px;text-align:left;font-size:0.78rem;color:var(--text-muted);font-weight:600;">Rank</th>
                <th style="padding:10px 16px;text-align:left;font-size:0.78rem;color:var(--text-muted);font-weight:600;">Student</th>
                <th style="padding:10px 16px;text-align:left;font-size:0.78rem;color:var(--text-muted);font-weight:600;">Score</th>
                <th style="padding:10px 16px;text-align:left;font-size:0.78rem;color:var(--text-muted);font-weight:600;">Correct</th>
                <th style="padding:10px 16px;text-align:left;font-size:0.78rem;color:var(--text-muted);font-weight:600;">Submitted</th>
              </tr>
            </thead>
            <tbody>
              ${sortedResults.map((r, index) => {
                const scoreColor = r.score >= 80 ? '#22c55e' : r.score >= 60 ? '#f59e0b' : '#e63535';
                return `<tr style="border-top:1px solid var(--border);">
                  <td style="padding:10px 16px;font-size:0.875rem;color:var(--text-secondary);">#${index + 1}</td>
                  <td style="padding:10px 16px;font-size:0.875rem;font-weight:500;cursor:pointer;color:var(--primary);" onclick="teacherShowStudentPreview('${String(r.studentId).replace(/'/g, "\\'")}')">${Utils.sanitize(r.studentName)}</td>
                  <td style="padding:10px 16px;"><span style="font-weight:700;color:${scoreColor}">${r.score}%</span></td>
                  <td style="padding:10px 16px;font-size:0.875rem;color:var(--text-secondary);">${r.correct} / ${r.total}</td>
                  <td style="padding:10px 16px;font-size:0.8rem;color:var(--text-muted);">${Utils.timeAgo(r.submittedAt)}</td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>` : `<div class="card-body"><p class="text-muted text-sm">No submissions yet.</p></div>`}
    `;
    list.appendChild(card);
  }
}

window.filterFiles = function(cat, el) {
  document.querySelectorAll('.filter-chips .chip').forEach(c => c.classList.remove('active'));
  if (el) el.classList.add('active');
  const filteredFolders = cat === 'all' ? _allFolders : [];
  const filtered = cat === 'all' ? _allFiles : _allFiles.filter(f => {
    const fc = f.category || Utils.getFileCategory(f.type, f.name);
    return cat === 'other' ? !['image','video','audio','pdf','document'].includes(fc) : fc === cat;
  });
  document.getElementById('files-container').innerHTML = renderFilesSection(filteredFolders, filtered, _currentView);
};

window.changeStudentView = function(view) {
  _studentView = view;
  document.getElementById('students-grid-view-btn')?.classList.toggle('active', view === 'grid');
  document.getElementById('students-list-view-btn')?.classList.toggle('active', view === 'list');
  applyStudentFilters();
};

window.sortFiles = function(criteria, rerender=true) {
  _currentSort = criteria;
  if (criteria === 'newest') {
    _allFiles.sort((a,b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
  } else if (criteria === 'oldest') {
    _allFiles.sort((a,b) => new Date(a.uploadedAt) - new Date(b.uploadedAt));
  } else if (criteria === 'name_asc') {
    _allFiles.sort((a,b) => a.name.localeCompare(b.name));
  } else if (criteria === 'name_desc') {
    _allFiles.sort((a,b) => b.name.localeCompare(a.name));
  } else if (criteria === 'size_desc') {
    _allFiles.sort((a,b) => (b.size||0) - (a.size||0));
  } else if (criteria === 'size_asc') {
    _allFiles.sort((a,b) => (a.size||0) - (b.size||0));
  }
  if (!rerender) return;
  const activeFilter = document.querySelector('.filter-chips .chip.active')?.dataset.cat || 'all';
  const el = document.querySelector(`.filter-chips .chip[data-cat="${activeFilter}"]`);
  filterFiles(activeFilter, el);
};

window.switchView = function(view) {
  _currentView = view;
  document.getElementById('grid-view-btn')?.classList.toggle('active', view === 'grid');
  document.getElementById('list-view-btn')?.classList.toggle('active', view === 'list');
  document.getElementById('files-container').innerHTML = renderFilesSection(_allFolders, _allFiles, view);
};

window.teacherSearch = function(query) {
  if (!query) {
    document.getElementById('files-container') && (document.getElementById('files-container').innerHTML = renderFilesSection(_allFolders, _allFiles, _currentView));
    return;
  }
  const q = query.toLowerCase();
  const filteredFolders = _allFolders.filter(f => f.name.toLowerCase().includes(q));
  const filtered = _allFiles.filter(f => f.name.toLowerCase().includes(q));
  if (document.getElementById('files-container')) {
    document.getElementById('files-container').innerHTML = renderFilesSection(filteredFolders, filtered, _currentView);
  }
};

window.teacherPreviewFile = async function(id) {
  const file = await KotechDB.get(KotechDB.STORES.FILES, id);
  if (file) FileManager.showPreview(file);
};

window.teacherShowQR = async function(id) {
  const file = await KotechDB.get(KotechDB.STORES.FILES, id);
  if (file) QRManager.showQRModal(file.qrToken, file.name, 'file');
};

window.teacherShowQuizQR = async function(id) {
  const quiz = await KotechDB.get(KotechDB.STORES.QUIZZES, id);
  if (quiz) QRManager.showQRModal(quiz.qrToken, quiz.title, 'quiz');
};

window.teacherDownloadFile = async function(id) {
  const file = await KotechDB.get(KotechDB.STORES.FILES, id);
  if (file) { FileManager.downloadFile(file); Utils.toast('Download started!', 'success'); }
};

window.teacherDeleteFile = async function(id) {
  Utils.confirm('Delete this file? This cannot be undone.', async () => {
    await FileManager.delete(id);
    Utils.toast('File deleted.', 'success');
    await updateStorageWidget();
    await teacherShowSection('files');
  });
};

window.teacherRenameFile = async function(id) {
  const file = await KotechDB.get(KotechDB.STORES.FILES, id);
  if (!file) return;
  const newName = prompt('Enter new filename:', file.name);
  if (newName && newName.trim() !== '' && newName !== file.name) {
    await FileManager.rename(id, newName.trim());
    Utils.toast('File renamed!', 'success');
    await teacherShowSection('files');
  }
};

window.teacherViewResults = async function(quizId) {
  const quiz = await QuizManager.getById(quizId);
  const results = await QuizManager.getResults(quizId);
  const resultsWithNames = await Promise.all(results.map(async (r) => ({
    ...r,
    studentName: await resolveStudentName(r.studentId),
  })));
  const sortedResults = resultsWithNames.sort((a, b) => b.score - a.score || new Date(a.submittedAt) - new Date(b.submittedAt));
  const avg = results.length ? Math.round(results.reduce((a, r) => a + r.score, 0) / results.length) : 0;
  const rating = avg >= 90 ? 'Excellent' : avg >= 80 ? 'Good' : avg >= 60 ? 'Fair' : 'Needs work';

  const existing = document.getElementById('quiz-results-modal');
  if (existing) existing.remove();

  const modal = document.createElement('div');
  modal.id = 'quiz-results-modal';
  modal.className = 'modal-overlay';
  modal.innerHTML = `
    <div class="modal-box" style="max-width:930px; width:90%;">
      <div class="modal-header">
        <h3>Quiz Results — ${Utils.sanitize(quiz.title)}</h3>
        <button class="btn-icon" id="close-quiz-results">✕</button>
      </div>
      <div class="modal-body">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:20px;margin-bottom:20px;padding:24px;border:1px solid var(--border);border-radius:24px;background:var(--bg-surface);">
          <div style="display:flex;align-items:center;gap:18px;min-width:0;flex:1;">
            <div style="width:70px;height:70px;border-radius:22px;background:var(--primary-light);display:flex;align-items:center;justify-content:center;font-size:1.5rem;color:var(--primary);font-weight:800;">${Utils.sanitize(quiz.title?.charAt(0) || 'Q')}</div>
            <div style="min-width:0;">
              <h4 style="margin:0 0 6px;font-size:1.05rem;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${Utils.sanitize(quiz.title)}</h4>
              <p style="margin:0;color:var(--text-muted);font-size:0.93rem;">${quiz.questions?.length || 0} questions • ${results.length} submission${results.length !== 1 ? 's' : ''} • Avg ${avg}%</p>
            </div>
          </div>
          <div style="text-align:right;min-width:120px;">
            <div style="font-size:2.2rem;font-weight:900;color:${avg >= 80 ? 'var(--success)' : avg >= 60 ? 'var(--warning)' : 'var(--danger)'};line-height:1;">${avg}%</div>
            <div style="margin-top:6px;color:var(--text-secondary);font-size:0.95rem;">${rating}</div>
          </div>
        </div>
        <div style="display:flex;gap:8px;justify-content:flex-end;margin-bottom:16px;flex-wrap:wrap;">
          <button class="btn btn-primary" id="open-quiz-monitor">Open Monitor</button>
        </div>
        <div id="quiz-results-body">
          <div style="overflow-x:auto;">
            <table style="width:100%;border-collapse:collapse;min-width:720px;">
              <thead>
                <tr style="background:var(--bg-surface2);">
                  <th style="padding:14px 16px;text-align:left;font-size:0.78rem;color:var(--text-muted);font-weight:600;">Rank</th>
                  <th style="padding:14px 16px;text-align:left;font-size:0.78rem;color:var(--text-muted);font-weight:600;">Student</th>
                  <th style="padding:14px 16px;text-align:left;font-size:0.78rem;color:var(--text-muted);font-weight:600;">Score</th>
                  <th style="padding:14px 16px;text-align:left;font-size:0.78rem;color:var(--text-muted);font-weight:600;">Correct</th>
                  <th style="padding:14px 16px;text-align:left;font-size:0.78rem;color:var(--text-muted);font-weight:600;">Submitted</th>
                </tr>
              </thead>
              <tbody>
                ${sortedResults.length ? sortedResults.map((r, index) => {
                  const scoreColor = r.score >= 80 ? '#22c55e' : r.score >= 60 ? '#f59e0b' : '#e63535';
                  return `<tr style="border-top:1px solid var(--border);cursor:pointer;" onclick="teacherShowStudentPreview('${String(r.studentId).replace(/'/g, "\\'")}')">
                    <td style="padding:14px 16px;font-size:0.9rem;color:var(--text-secondary);">#${index + 1}</td>
                    <td style="padding:14px 16px;font-size:0.95rem;font-weight:600;color:var(--text-primary);">${Utils.sanitize(r.studentName)}</td>
                    <td style="padding:14px 16px;font-size:0.95rem;"><span style="font-weight:700;color:${scoreColor};">${r.score}%</span></td>
                    <td style="padding:14px 16px;font-size:0.95rem;color:var(--text-secondary);">${r.correct} / ${r.total}</td>
                    <td style="padding:14px 16px;font-size:0.85rem;color:var(--text-muted);">${Utils.formatDateTime(r.submittedAt)}</td>
                  </tr>`;
                }).join('') : `<tr><td colspan="5" style="padding:20px;text-align:center;color:var(--text-muted);">No submissions yet.</td></tr>`}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>`;
  document.body.appendChild(modal);

  document.getElementById('close-quiz-results').onclick = () => modal.remove();
  document.getElementById('open-quiz-monitor').onclick = async () => {
    await teacherShowQuizMonitor(quizId);
  };
};

window.teacherShowQuizMonitor = async function(quizId) {
  const quiz = await QuizManager.getById(quizId);
  const prog = await KotechDB.getByIndex(KotechDB.STORES.QUIZ_PROGRESS, 'quizId', quizId);
  const cheats = await KotechDB.getByIndex(KotechDB.STORES.QUIZ_CHEAT, 'quizId', quizId);

  // aggregate latest progress per student
  const latest = {};
  for (const p of prog) {
    const sid = p.studentId;
    if (!latest[sid] || new Date(p.timestamp) > new Date(latest[sid].timestamp)) {
      latest[sid] = p;
    }
  }

  // aggregate cheat counts per student
  const cheatMap = {};
  for (const c of cheats) {
    const sid = c.studentId;
    cheatMap[sid] = cheatMap[sid] || {};
    cheatMap[sid][c.type] = (cheatMap[sid][c.type] || 0) + 1;
  }

  // build modal
  const existing = document.getElementById('quiz-monitor-modal');
  if (existing) existing.remove();
  const modal = document.createElement('div');
  modal.id = 'quiz-monitor-modal';
  modal.className = 'modal-overlay';
  modal.innerHTML = `
    <div class="modal-box" style="max-width:1000px;">
      <div class="modal-header">
        <h3>Monitor — ${Utils.sanitize(quiz.title)}</h3>
        <button class="btn-icon" id="close-quiz-monitor">✕</button>
      </div>
      <div class="modal-body" style="padding:12px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <div style="font-weight:700;">Live monitor snapshot</div>
          <div><button class="btn btn-outline" id="refresh-quiz-monitor">Refresh</button></div>
        </div>
        <div id="quiz-monitor-body">
          <table style="width:100%;border-collapse:collapse;">
            <thead style="text-align:left;color:var(--text-muted);font-size:0.9rem;"><tr><th>Student</th><th>Progress</th><th>Answered</th><th>Last Seen</th><th>Cheat Events</th></tr></thead>
            <tbody id="quiz-monitor-rows"></tbody>
          </table>
        </div>
      </div>
    </div>`;
  document.body.appendChild(modal);
  document.getElementById('close-quiz-monitor').onclick = () => modal.remove();
  document.getElementById('refresh-quiz-monitor').onclick = async () => {
    const rowsEl = document.getElementById('quiz-monitor-rows');
    rowsEl.innerHTML = '';
    // ensure we include students from latest and cheats
    const students = new Set([...Object.keys(latest), ...Object.keys(cheatMap)]);
    if (students.size === 0) {
      rowsEl.innerHTML = `<tr><td colspan="5" style="padding:12px;color:var(--text-muted);">No activity yet.</td></tr>`;
      return;
    }
    for (const sid of students) {
      let studentName = sid;
      // try to look up user record
      let user = null;
      try {
        if (!isNaN(sid)) user = await KotechDB.get(KotechDB.STORES.USERS, Number(sid));
        if (!user) {
          const byUsername = await KotechDB.getByIndex(KotechDB.STORES.USERS, 'username', sid);
          if (byUsername && byUsername.length) user = byUsername[0];
        }
        if (user) studentName = user.displayName || user.name || user.username;
      } catch (e) { /* ignore */ }

      const p = latest[sid];
      const cheatInfo = cheatMap[sid] || {};
      const cheatSummary = Object.keys(cheatInfo).length ? Object.entries(cheatInfo).map(([t, c]) => `${t}: ${c}`).join('<br/>') : '-';
      const progressText = p ? `Q${(p.currentQuestion||0)+1}/${p.total}` : '-';
      const answeredText = p ? `${p.answered || 0}` : '-';
      const lastSeen = p ? Utils.formatDateTime(p.timestamp) : '-';

      const tr = document.createElement('tr');
      tr.innerHTML = `<td style="padding:8px;border-bottom:1px solid var(--border);">${Utils.sanitize(studentName)} <button class="btn btn-sm view-progress-btn" data-student-id="${Utils.sanitize(String(sid))}" style="margin-left:8px;">View</button></td>
        <td style="padding:8px;border-bottom:1px solid var(--border);">${progressText}</td>
        <td style="padding:8px;border-bottom:1px solid var(--border);">${answeredText}</td>
        <td style="padding:8px;border-bottom:1px solid var(--border);">${lastSeen}</td>
        <td style="padding:8px;border-bottom:1px solid var(--border);">${cheatSummary}</td>`;
      rowsEl.appendChild(tr);
    }
  };
  // initial render
  document.getElementById('refresh-quiz-monitor').click();
  // add per-student view buttons
  document.getElementById('quiz-monitor-rows')?.addEventListener('click', async (e) => {
    const btn = e.target.closest('.view-progress-btn');
    if (!btn) return;
    const sid = btn.dataset.studentId;
    await teacherShowStudentProgressDetail(quizId, sid);
  });
};

window.teacherShowStudentPreview = async function(studentId) {
  const student = await KotechDB.get(KotechDB.STORES.USERS, Number(studentId));
  if (!student) return;
  const fullName = [student.firstName, student.middleInitial ? student.middleInitial + '.' : '', student.lastName, student.suffix].filter(Boolean).join(' ');
  const existing = document.getElementById('student-preview-modal');
  if (existing) existing.remove();
  const modal = document.createElement('div');
  modal.id = 'student-preview-modal';
  modal.className = 'modal-overlay';
  modal.innerHTML = `
    <div class="modal-box" style="max-width:520px;">
      <div class="modal-header">
        <h3>Student Preview</h3>
        <button class="btn-icon" id="close-student-preview">✕</button>
      </div>
      <div class="modal-body" style="padding:24px;">
        <div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap;">
          <div style="width:96px;height:96px;border-radius:50%;background:var(--bg-surface2);display:flex;align-items:center;justify-content:center;overflow:hidden;flex-shrink:0;">
            ${student.profilePhoto ? `<img src="${student.profilePhoto}" alt="${Utils.sanitize(fullName)}" style="width:100%;height:100%;object-fit:cover;" />` : `<span style="font-size:2rem;color:var(--text-muted);">${Utils.getInitials(fullName)}</span>`}
          </div>
          <div style="flex:1;min-width:180px;">
            <h4 style="margin:0 0 8px;">${Utils.sanitize(fullName)}</h4>
            <p style="margin:0 0 6px;color:var(--text-muted);">@${Utils.sanitize(student.username)}</p>
            <p style="margin:0;color:var(--text-secondary);font-size:0.95rem;">${Utils.sanitize(student.email || 'No email provided')}</p>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:22px;">
          <div style="background:var(--bg-surface2);padding:14px;border-radius:12px;border:1px solid var(--border);">
            <div style="font-size:0.75rem;color:var(--text-muted);margin-bottom:6px;">Grade Level</div>
            <div style="font-weight:700;">${Utils.sanitize(student.gradeLevel || '-')}</div>
          </div>
          <div style="background:var(--bg-surface2);padding:14px;border-radius:12px;border:1px solid var(--border);">
            <div style="font-size:0.75rem;color:var(--text-muted);margin-bottom:6px;">Section</div>
            <div style="font-weight:700;">${Utils.sanitize(student.section || '-')}</div>
          </div>
          <div style="background:var(--bg-surface2);padding:14px;border-radius:12px;border:1px solid var(--border);">
            <div style="font-size:0.75rem;color:var(--text-muted);margin-bottom:6px;">Gender</div>
            <div style="font-weight:700;">${Utils.sanitize(student.gender || '-')}</div>
          </div>
          <div style="background:var(--bg-surface2);padding:14px;border-radius:12px;border:1px solid var(--border);">
            <div style="font-size:0.75rem;color:var(--text-muted);margin-bottom:6px;">Joined</div>
            <div style="font-weight:700;">${Utils.formatDate(student.createdAt)}</div>
          </div>
        </div>
      </div>
    </div>`;
  document.body.appendChild(modal);
  document.getElementById('close-student-preview').onclick = () => modal.remove();
};

window.teacherShowStudentProgressDetail = async function(quizId, studentId) {
  const quiz = await QuizManager.getById(quizId);
  const prog = await KotechDB.getByIndex(KotechDB.STORES.QUIZ_PROGRESS, 'quizId', quizId);
  const myProg = (prog || []).filter(p => p.studentId === studentId).sort((a,b) => new Date(b.timestamp) - new Date(a.timestamp));
  const latest = myProg[0];
  const results = await QuizManager.getResults(quizId);

  const existing = document.getElementById('student-progress-detail-modal');
  if (existing) existing.remove();
  const modal = document.createElement('div');
  modal.id = 'student-progress-detail-modal';
  modal.className = 'modal-overlay';
  const studentName = (await KotechDB.getByIndex(KotechDB.STORES.USERS, 'username', studentId))[0]?.displayName || studentId;
  let bodyHTML = '';
  if (!latest) {
    bodyHTML = '<p style="color:var(--text-muted);">No progress data available.</p>';
  } else {
    // compare answers against quiz questions if available
    const qMap = {};
    (quiz.questions || []).forEach(q => qMap[q.id] = q);
    const rows = Object.keys(latest.answers || {}).map(qid => {
      const q = qMap[qid];
      const ans = latest.answers[qid];
      let correct = false;
      if (q) {
        if (q.type === 'identification') correct = (String(ans||'').toLowerCase().trim() === String(q.correctAnswer||'').toLowerCase().trim());
        else if (q.type === 'multiple-choice' || q.type === 'true-false') {
          const correctOpt = (q.options || []).find(o => o.isCorrect);
          correct = correctOpt ? correctOpt.text === ans : false;
        } else if (q.type === 'multi-select') {
          const correctOpts = (q.options||[]).filter(o=>o.isCorrect).map(o=>o.text).sort();
          const userOpts = Array.isArray(ans) ? ans.sort() : [];
          correct = JSON.stringify(correctOpts) === JSON.stringify(userOpts);
        } else if (q.type === 'essay') correct = null; // cannot auto-evaluate
      }
      const res = correct === null ? 'Manual' : (correct ? 'Correct' : 'Wrong');
      return `<div style="padding:8px;border-bottom:1px solid var(--border);"><strong>${Utils.sanitize(q?.text||qid)}</strong><div style="font-size:0.9rem;color:var(--text-muted);">Answer: ${Array.isArray(ans) ? ans.join(', ') : (ans||'—')} • ${res}</div></div>`;
    }).join('');
    bodyHTML = `<div style="max-height:60vh;overflow:auto;">${rows || '<p style="color:var(--text-muted)">No answers yet</p>'}</div>`;
  }
  modal.innerHTML = `
    <div class="modal-box" style="max-width:800px;">
      <div class="modal-header">
        <h3>Progress — ${Utils.sanitize(studentName)}</h3>
        <button class="btn-icon" id="close-student-progress">✕</button>
      </div>
      <div class="modal-body">${bodyHTML}</div>
    </div>`;
  document.body.appendChild(modal);
  document.getElementById('close-student-progress').onclick = () => modal.remove();
};

/* ── Pre-Upload Modal & Upload Logic ── */
window.showPreUploadModal = (files, targetFolderId = _currentFolderId) => {
  const existing = document.getElementById('pre-upload-modal');
  if (existing) existing.remove();

  const modal = document.createElement('div');
  modal.id = 'pre-upload-modal';
  modal.className = 'modal-overlay hidden';
  
  let fileListHTML = files.map((f, i) => `
    <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px;background:var(--bg-surface2);padding:10px;border-radius:8px;border:1px solid var(--border);">
      <span style="font-size:1.5rem;">${Utils.getFileEmoji(f.type, f.name)}</span>
      <input type="text" class="form-input" id="pre-upload-name-${i}" value="${Utils.sanitize(f.name)}" style="flex:1;" />
      <span style="color:var(--text-muted);font-size:0.8rem;white-space:nowrap;">${Utils.formatSize(f.size)}</span>
    </div>
  `).join('');

  modal.innerHTML = `
    <div class="modal-box" style="max-width:500px;">
      <div class="modal-header">
        <h3>Upload ${files.length} File${files.length !== 1 ? 's' : ''}</h3>
        <button class="btn-icon" id="close-pre-upload">✕</button>
      </div>
      <div class="modal-body" style="max-height:60vh;overflow-y:auto;padding-right:8px;">
        <p style="margin-bottom:16px;color:var(--text-secondary);font-size:0.9rem;">Review and rename your files before uploading.</p>
        ${fileListHTML}
      </div>
      <div class="modal-footer">
        <button class="btn btn-ghost" id="cancel-upload-btn">Cancel</button>
        <button class="btn btn-primary" id="confirm-upload-btn">Start Upload</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
  requestAnimationFrame(() => modal.classList.remove('hidden'));
  
  const close = () => modal.remove();
  document.getElementById('close-pre-upload').onclick = close;
  document.getElementById('cancel-upload-btn').onclick = close;
  
  document.getElementById('confirm-upload-btn').onclick = async () => {
    const renamedFiles = files.map((f, i) => {
      const inputVal = document.getElementById(`pre-upload-name-${i}`).value.trim();
      const newName = inputVal || f.name;
      return new File([f], newName, { type: f.type, lastModified: f.lastModified });
    });
    close();
    await handleUpload(renamedFiles, targetFolderId);
  };
};

window.handleUpload = async function(fileList, targetFolderId = _currentFolderId) {
  if (!fileList.length) return;
  
  // Show a floating progress widget
  let widget = document.getElementById('upload-progress-widget');
  if (!widget) {
    widget = document.createElement('div');
    widget.id = 'upload-progress-widget';
    widget.style.position = 'fixed';
    widget.style.bottom = '20px';
    widget.style.right = '20px';
    widget.style.width = '320px';
    widget.style.background = 'var(--bg-surface)';
    widget.style.border = '1px solid var(--border)';
    widget.style.borderRadius = '12px';
    widget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.15)';
    widget.style.zIndex = '9999';
    widget.style.padding = '16px';
    document.body.appendChild(widget);
  }
  
  const listHtml = fileList.map(f => `
    <div id="prog-${f.name.replace(/\W/g, '_')}" style="margin-bottom:8px;display:flex;align-items:center;gap:12px;">
      <span style="font-size:1.5rem;">${Utils.getFileEmoji(f.type, f.name)}</span>
      <div style="flex:1;min-width:0;">
        <div style="font-size:0.85rem;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${Utils.sanitize(f.name)}</div>
        <div style="height:4px;background:var(--bg-base);border-radius:2px;margin-top:4px;overflow:hidden;">
          <div style="width:0%;height:100%;background:var(--primary);transition:width 0.1s;" id="bar-${f.name.replace(/\W/g, '_')}"></div>
        </div>
      </div>
      <span style="font-size:0.8rem;color:var(--text-muted);width:35px;text-align:right;" id="pct-${f.name.replace(/\W/g, '_')}">0%</span>
    </div>
  `).join('');

  widget.innerHTML = `
    <div style="font-weight:bold;margin-bottom:12px;font-size:0.95rem;display:flex;justify-content:space-between;align-items:center;">
      <span>Uploading...</span>
      <button id="close-progress-widget" style="background:none;border:none;cursor:pointer;color:var(--text-muted);font-size:1.1rem;">&times;</button>
    </div>
    <div style="max-height:200px;overflow-y:auto;padding-right:4px;">
      ${listHtml}
    </div>
  `;
  
  document.getElementById('close-progress-widget').onclick = () => widget.remove();

  await FileManager.uploadFiles(fileList, targetFolderId, (idx, total, name, pct) => {
    const key = name.replace(/\W/g, '_');
    const bar = document.getElementById(`bar-${key}`);
    const pctEl = document.getElementById(`pct-${key}`);
    if (bar) bar.style.width = pct + '%';
    if (pctEl) pctEl.textContent = pct + '%';
  });

  Utils.toast(`✅ ${fileList.length} file${fileList.length !== 1 ? 's' : ''} uploaded successfully!`, 'success');
  
  // Cleanup widget slowly
  setTimeout(() => { if (widget && widget.parentNode) widget.remove(); }, 3000);
  
  await updateStorageWidget();
  if (typeof teacherShowSection === 'function' && _currentSection === 'files') {
    await teacherShowSection('files');
  }
};

window.showQuizMenu = function(id, btn) {
  Utils.confirm('Delete this quiz and all its results?', async () => {
    await QuizManager.delete(id);
    Utils.toast('Quiz deleted.', 'success');
    await teacherShowSection('quizzes');
  });
};

/* ── Profile Action Modal ── */
window.showProfileModal = () => {
  document.getElementById('topbar-profile-menu')?.classList.add('hidden');
  
  const existing = document.getElementById('profile-modal');
  if (existing) existing.remove();

  const session = Auth.getSession() || {
    id: 'teacher-admin',
    role: 'teacher',
    username: 'admin',
    firstName: 'Teacher',
    lastName: 'Admin',
    middleInitial: '',
    suffix: '',
    gender: 'Male',
    email: ''
  };

  const modal = document.createElement('div');
  modal.id = 'profile-modal';
  modal.className = 'modal-overlay hidden';
  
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

          <div class="form-group">
            <label class="form-label" style="font-weight:600; font-size:0.85rem; color:var(--text-secondary);">Gender <span style="color:var(--primary)">*</span></label>
            <select class="form-select" id="profile-gender" required style="width:100%; box-sizing:border-box;">
              <option value="" ${!session.gender ? 'selected' : ''}>Select gender</option>
              <option value="Male" ${session.gender === 'Male' ? 'selected' : ''}>Male</option>
              <option value="Female" ${session.gender === 'Female' ? 'selected' : ''}>Female</option>
              <option value="Prefer not to say" ${session.gender === 'Prefer not to say' ? 'selected' : ''}>Prefer not to say</option>
            </select>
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
  document.body.appendChild(modal);
  requestAnimationFrame(() => modal.classList.remove('hidden'));
  
  const close = () => modal.remove();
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
      email: document.getElementById('profile-email').value.trim(),
    };

    if (!data.firstName) { errEl.textContent = 'First name is required.'; errEl.classList.remove('hidden'); return; }
    if (!data.lastName) { errEl.textContent = 'Last name is required.'; errEl.classList.remove('hidden'); return; }
    if (!data.gender) { errEl.textContent = 'Please select your gender.'; errEl.classList.remove('hidden'); return; }

    btn.disabled = true;
    btn.innerHTML = '<div class="spinner spinner-sm"></div> Saving...';

    const imgEl = document.getElementById('profile-photo-preview');
    const profilePhoto = (imgEl && imgEl.style.display === 'block') ? imgEl.src : null;

    try {
      if (session.id !== 'teacher-admin') {
        const storeName = KotechDB.STORES.TEACHERS;
        const user = await KotechDB.get(storeName, session.id);
        if (user) {
          user.firstName = data.firstName;
          user.lastName = data.lastName;
          user.middleInitial = data.middleInitial;
          user.suffix = data.suffix;
          user.gender = data.gender;
          user.email = data.email;
          if (profilePhoto) {
            user.profilePhoto = profilePhoto;
          }
          await KotechDB.put(storeName, user);
        }
      }

      const newSession = {
        ...session,
        firstName: data.firstName,
        lastName: data.lastName,
        middleInitial: data.middleInitial,
        suffix: data.suffix,
        gender: data.gender,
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

      // Update topbar name & avatar
      const nameEl = document.querySelector('#topbar-profile-menu span[style*="font-weight:600"]');
      if (nameEl) nameEl.textContent = newSession.displayName || newSession.name;
      
      const avatarEl = document.getElementById('teacher-avatar');
      if (avatarEl) {
        if (newSession.profilePhoto) {
          avatarEl.textContent = '';
          avatarEl.style.backgroundImage = `url(${newSession.profilePhoto})`;
          avatarEl.style.backgroundSize = 'cover';
          avatarEl.style.backgroundPosition = 'center';
        } else {
          avatarEl.textContent = Utils.getInitials(newSession.displayName || newSession.name);
          avatarEl.style.backgroundImage = 'none';
        }
      }

      // Update other user avatar elements if present
      document.querySelectorAll('.user-avatar').forEach(el => {
        if (el.id !== 'teacher-avatar') {
          if (newSession.profilePhoto) {
             el.textContent = '';
             el.style.backgroundImage = `url(${newSession.profilePhoto})`;
             el.style.backgroundSize = 'cover';
             el.style.backgroundPosition = 'center';
          } else {
             el.textContent = Utils.getInitials(newSession.displayName || newSession.name);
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
};

/* ── Initial Upload Modal (Drag and Drop) ── */
window.showUploadModal = () => {
  const existing = document.getElementById('upload-modal');
  if (existing) existing.remove();

  const modal = document.createElement('div');
  modal.id = 'upload-modal';
  modal.className = 'modal-overlay hidden';
  
  modal.innerHTML = `
    <div class="modal-box" style="max-width:500px;">
      <div class="modal-header">
        <h3>Upload Files</h3>
        <button class="btn-icon" id="close-upload-modal">✕</button>
      </div>
      <div class="modal-body" style="padding: 24px 0;">
        <div class="upload-zone" id="modal-upload-zone" style="border:2px dashed var(--border-strong); border-radius:12px; padding:48px 24px; text-align:center; cursor:pointer; background:var(--bg-surface); transition:all var(--transition);">
          <span class="material-symbols-outlined" style="font-size:3.5rem; color:var(--primary); margin-bottom:12px;">cloud_upload</span>
          <h4 style="margin-bottom:8px; font-size:1.1rem; color:var(--text-primary);">Click or drag files here</h4>
          <p style="font-size:0.85rem; color:var(--text-muted);">Supports multiple files. Upload images, videos, audio, or documents.</p>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
  requestAnimationFrame(() => modal.classList.remove('hidden'));
  
  const close = () => modal.remove();
  document.getElementById('close-upload-modal').onclick = close;

  const zone = document.getElementById('modal-upload-zone');
  const fileInput = document.getElementById('global-file-upload');
  
  zone.onclick = () => fileInput.click();

  zone.ondragover = (e) => {
    e.preventDefault();
    zone.style.borderColor = 'var(--primary)';
    zone.style.background = 'var(--primary-light)';
  };
  zone.ondragleave = (e) => {
    e.preventDefault();
    zone.style.borderColor = 'var(--border-strong)';
    zone.style.background = 'var(--bg-surface)';
  };
  zone.ondrop = (e) => {
    e.preventDefault();
    zone.style.borderColor = 'var(--border-strong)';
    zone.style.background = 'var(--bg-surface)';
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const filesArr = Array.from(e.dataTransfer.files);
      close();
      showPreUploadModal(filesArr);
    }
  };
};
