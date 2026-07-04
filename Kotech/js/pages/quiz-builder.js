/**
 * KOTECH - Quiz Builder Page (Teacher)
 * Full quiz creation and editing interface
 */

let _qbQuiz = null;
let _qbQuestions = [];
let _qbCurrentIdx = 0;
let _qbSaving = false;

Pages.quizBuilder = (params) => `
<div class="app-shell">
  <!-- Minimal Sidebar -->
  <aside class="sidebar" id="sidebar">
    <div class="sidebar-header">
      <a class="kotech-brand" href="#" onclick="Router.navigate('teacher-dashboard', { section: 'quizzes' })">
        <img src="Kotech_logo.png" alt="Kotech logo" />
        <div>
          <div class="kotech-brand-name">Kotech</div>
          <span class="kotech-brand-tag">Quiz Builder</span>
        </div>
      </a>
    </div>
    <nav class="sidebar-nav">
      <button class="nav-item" onclick="Router.navigate('teacher-dashboard', { section: 'quizzes' })">
        <span class="nav-item-icon material-symbols-outlined">arrow_back</span> Back
      </button>
      <button class="nav-item" id="qb-nav-settings">
        <span class="nav-item-icon material-symbols-outlined">settings</span> Settings
      </button>
      <button class="nav-item" id="qb-nav-preview-qr">
        <span class="nav-item-icon material-symbols-outlined">qr_code_scanner</span> QR Code
      </button>

      <p class="sidebar-section-title" style="margin-top:16px;">Saved Quizzes</p>
      <div id="qb-saved-quizzes-list" style="display:flex;flex-direction:column;gap:4px;padding:0 12px 16px;max-height:160px;overflow-y:auto;">
        <div style="font-size:0.75rem;color:var(--text-muted);text-align:center;padding:10px 0;">Loading...</div>
      </div>
    </nav>
    <!-- Question list -->
    <div class="sidebar-footer" style="flex:1;padding:0;border:none;">
      <div class="quiz-sidebar-panel" style="border:none;border-radius:0;position:static;flex:1;display:flex;flex-direction:column;max-height:none;">
        <div class="panel-header">
          <span>Questions</span>
          <button class="btn btn-sm btn-primary" id="qb-add-question-sidebar">+ Add</button>
        </div>
        <div class="panel-body" id="qb-question-list" style="flex:1;max-height:none;overflow-y:auto;"></div>
      </div>
    </div>
  </aside>

  <!-- Main Content -->
  <main class="main-content">
    <header class="topbar">
      <button class="mobile-menu-btn" id="mobile-menu-btn">☰</button>
      <h1 class="topbar-title" id="qb-title-display">New Quiz</h1>
      <div class="topbar-actions">
        <span id="qb-save-status" style="font-size:0.8rem;color:var(--text-muted);"></span>
        <button class="btn btn-outline btn-sm" onclick="Router.navigate('teacher-dashboard', { section:'quizzes' })">Cancel</button>
        <button class="btn btn-primary btn-sm" id="qb-save-btn"><span class="material-symbols-outlined" style="font-size:16px;">save</span> Save Quiz</button>
      </div>
    </header>

    <div class="content-area" id="qb-content">
      <div class="loading-screen"><div class="spinner"></div></div>
    </div>
  </main>

  <!-- Quiz Settings Modal -->
  <div id="quiz-settings-modal" class="modal-overlay hidden">
    <div class="modal-box create-quiz-modal">
      <div class="modal-header">
        <h3><span class="material-symbols-outlined">settings</span> Quiz Settings</h3>
        <button class="btn-icon" id="close-quiz-settings">✕</button>
      </div>
      <div class="modal-body">
        <div style="display:flex;flex-direction:column;gap:18px;">
          <div class="form-group">
            <label class="form-label">Quiz Title *</label>
            <input type="text" class="form-input" id="qs-title" placeholder="e.g. Chapter 3 Quiz" />
          </div>
          <div class="form-group">
            <label class="form-label">Description</label>
            <textarea class="form-textarea" id="qs-desc" placeholder="Brief description of this quiz..." rows="3"></textarea>
          </div>
          <div class="quiz-settings-grid">
            <div class="form-group">
              <label class="form-label">Time Limit (minutes)</label>
              <input type="number" class="form-input" id="qs-time" placeholder="0 = no limit" min="0" max="300" />
              <span class="form-hint">Leave 0 for no time limit.</span>
            </div>
            <div class="form-group">
              <label class="form-label">Options</label>
              <div style="display:flex;flex-direction:column;gap:10px;margin-top:6px;">
                <label style="display:flex;align-items:center;gap:8px;cursor:pointer;font-size:0.875rem;">
                  <input type="checkbox" id="qs-shuffle" style="accent-color:var(--primary);width:16px;height:16px;" />
                  Shuffle questions
                </label>
                <label style="display:flex;align-items:center;gap:8px;cursor:pointer;font-size:0.875rem;">
                  <input type="checkbox" id="qs-show-results" checked style="accent-color:var(--primary);width:16px;height:16px;" />
                  Show results after submission
                </label>
              </div>
            </div>
          </div>
          <div class="quiz-settings-grid" style="margin-top:-8px;">
            <div class="form-group">
              <label class="form-label">Available From</label>
              <input type="datetime-local" class="form-input" id="qs-start-date" />
            </div>
            <div class="form-group">
              <label class="form-label">Available Until</label>
              <input type="datetime-local" class="form-input" id="qs-end-date" />
            </div>
          </div>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-primary" id="save-quiz-settings-btn">Save Settings</button>
        <button class="btn btn-ghost" id="cancel-quiz-settings-btn">Cancel</button>
      </div>
    </div>
  </div>
</div>
`;

Pages.initQuizBuilder = async (params) => {
  const quizId = params?.quizId;
  _qbQuestions = [];
  _qbCurrentIdx = 0;

  // Mobile menu
  document.getElementById('mobile-menu-btn')?.addEventListener('click', () => {
    document.getElementById('sidebar')?.classList.toggle('open');
  });

  if (quizId) {
    _qbQuiz = await QuizManager.getById(quizId);
    if (_qbQuiz) {
      _qbQuestions = JSON.parse(JSON.stringify(_qbQuiz.questions || []));
      document.getElementById('qb-title-display').textContent = _qbQuiz.title || 'Edit Quiz';
    }
  } else {
    _qbQuiz = null;
  }

  // If no questions, add a default one
  if (!_qbQuestions.length) {
    _qbQuestions.push(createNewQuestion());
    _qbCurrentIdx = 0;
  }

  renderQBLayout();

  // Add question
  document.getElementById('qb-add-question-sidebar')?.addEventListener('click', () => {
    _qbQuestions.push(createNewQuestion());
    _qbCurrentIdx = _qbQuestions.length - 1;
    renderQBLayout();
  });

  // Save button
  document.getElementById('qb-save-btn')?.addEventListener('click', saveQuiz);

  // Settings
  document.getElementById('qb-nav-settings')?.addEventListener('click', openQuizSettings);
  document.getElementById('close-quiz-settings')?.addEventListener('click', () => {
    document.getElementById('quiz-settings-modal')?.classList.add('hidden');
  });
  document.getElementById('cancel-quiz-settings-btn')?.addEventListener('click', () => {
    document.getElementById('quiz-settings-modal')?.classList.add('hidden');
  });
  document.getElementById('save-quiz-settings-btn')?.addEventListener('click', saveQuizSettings);

  // Show QR (only if quiz exists)
  document.getElementById('qb-nav-preview-qr')?.addEventListener('click', () => {
    if (_qbQuiz?.qrToken) {
      QRManager.showQRModal(_qbQuiz.qrToken, _qbQuiz.title, 'quiz');
    } else {
      Utils.toast('Save the quiz first to get a QR code.', 'warning');
    }
  });

  // If editing and no title set, open settings
  if (!quizId) {
    setTimeout(() => openQuizSettings(), 200);
  }

  // Load saved quizzes for sidebar
  loadSavedQuizzesList(quizId);
};

async function loadSavedQuizzesList(currentQuizId) {
  const list = document.getElementById('qb-saved-quizzes-list');
  if (!list) return;

  const quizzes = await QuizManager.getAll();
  if (!quizzes || quizzes.length === 0) {
    list.innerHTML = `<div style="font-size:0.75rem;color:var(--text-muted);text-align:center;padding:10px 0;">No saved quizzes</div>`;
    return;
  }

  list.innerHTML = quizzes.map(q => `
    <button class="nav-item ${q.id == currentQuizId ? 'active' : ''}" onclick="Router.navigate('quiz-builder', { quizId: ${q.id} })" style="padding:6px 10px; border-radius:8px; font-size:0.8rem;">
      <span class="nav-item-icon material-symbols-outlined" style="font-size:1.1rem;">assignment</span> 
      <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${Utils.sanitize(q.title || 'Untitled')}</span>
    </button>
  `).join('');
}

function createNewQuestion(type = 'multiple-choice') {
  return {
    id: Utils.generateToken(),
    type,
    text: '',
    points: 1,
    options: type === 'multiple-choice' || type === 'multi-select' ? [
      { id: Utils.generateToken(), text: '', isCorrect: false },
      { id: Utils.generateToken(), text: '', isCorrect: false },
      { id: Utils.generateToken(), text: '', isCorrect: false },
      { id: Utils.generateToken(), text: '', isCorrect: false },
    ] : type === 'true-false' ? [
      { id: Utils.generateToken(), text: 'True', isCorrect: true },
      { id: Utils.generateToken(), text: 'False', isCorrect: false },
    ] : [],
    correctAnswer: '',
  };
}

function renderQBLayout() {
  const content = document.getElementById('qb-content');
  if (!content) return;

  // Render question list (sidebar)
  renderQuestionList();

  // Render current question editor
  if (_qbQuestions.length === 0) {
    content.innerHTML = `<div class="empty-state">
      <div class="empty-state-icon material-symbols-outlined" style="font-size:3rem;">assignment</div>
      <h3>No questions yet</h3>
      <p>Click "+ Add Question" to get started.</p>
    </div>`;
  } else {
    renderQuestionEditor(_qbCurrentIdx);
  }
}

function renderQuestionList() {
  const list = document.getElementById('qb-question-list');
  if (!list) return;

  list.innerHTML = _qbQuestions.map((q, i) => `
    <div class="question-list-item ${i === _qbCurrentIdx ? 'active' : ''}" onclick="qbSelectQuestion(${i})">
      <div class="q-num">${i + 1}</div>
      <div class="q-preview">${q.text || 'New Question'}</div>
      <button class="remove-option-btn" onclick="event.stopPropagation(); qbDeleteQuestion(${i})" title="Remove">✕</button>
    </div>`).join('');
}

function renderQuestionEditor(idx) {
  const content = document.getElementById('qb-content');
  if (!content || !_qbQuestions[idx]) return;

  const q = _qbQuestions[idx];

  content.innerHTML = `
    <div class="question-editor-panel">
      <div class="question-editor-header">
        <h4 style="font-weight:700;">Question ${idx + 1} of ${_qbQuestions.length}</h4>
        <div style="display:flex;gap:8px;align-items:center;">
          <div class="form-group" style="flex-direction:row;align-items:center;gap:8px;margin:0;">
            <label style="font-size:0.8rem;color:var(--text-muted);white-space:nowrap;">Points:</label>
            <input type="number" class="form-input" id="q-points" value="${q.points || 1}" min="0" style="width:70px;padding:6px 10px;" />
          </div>
          <div class="form-group" style="flex-direction:row;align-items:center;gap:8px;margin:0;">
            <label style="font-size:0.8rem;color:var(--text-muted);white-space:nowrap;">Time (s):</label>
            <input type="number" class="form-input" id="q-time-limit" value="${q.timeLimit || 0}" min="0" style="width:70px;padding:6px 10px;" title="0 = no limit" />
          </div>
          <button class="btn btn-sm btn-ghost" onclick="qbAddQuestion()" title="Add question">+ Question</button>
        </div>
      </div>
      <div class="question-editor-body">
        <!-- Question Type -->
        <div class="form-group" style="margin-bottom:20px;">
          <label class="form-label">Question Type</label>
          <div class="question-type-grid">
            ${QuizManager.QUESTION_TYPES.map(t => `
              <button class="question-type-btn ${q.type === t.id ? 'selected' : ''}" onclick="qbChangeType('${t.id}')">
                <span class="question-type-icon">${t.icon}</span>
                <span class="question-type-label">${t.label}</span>
              </button>`).join('')}
          </div>
        </div>

        <!-- Question Text -->
        <div class="form-group" style="margin-bottom:24px;">
          <label class="form-label">Question Text *</label>
          <textarea class="form-textarea" id="q-text" placeholder="Enter your question here..." rows="3">${Utils.sanitize(q.text || '')}</textarea>
        </div>

        <!-- Answer Options -->
        <div id="answer-options-area">
          ${renderAnswerOptions(q)}
        </div>
      </div>
    </div>
  `;

  // Bind events
  document.getElementById('q-text')?.addEventListener('input', (e) => {
    _qbQuestions[idx].text = e.target.value;
    renderQuestionList();
  });
  document.getElementById('q-points')?.addEventListener('input', (e) => {
    _qbQuestions[idx].points = parseInt(e.target.value) || 1;
  });
  document.getElementById('q-time-limit')?.addEventListener('input', (e) => {
    _qbQuestions[idx].timeLimit = parseInt(e.target.value) || 0;
  });

  bindAnswerOptionEvents(idx);
}

function renderAnswerOptions(q) {
  switch (q.type) {
    case 'multiple-choice':
      return `
        <label class="form-label" style="margin-bottom:12px;">Answer Options (select the correct one)</label>
        <div class="answer-options" id="mc-options">
          ${(q.options || []).map((opt, i) => `
            <div class="answer-option ${opt.isCorrect ? 'correct' : ''}" data-opt-idx="${i}">
              <input type="radio" name="mc-correct" ${opt.isCorrect ? 'checked' : ''} onchange="qbSetCorrectOption(${i})" />
              <input type="text" class="answer-option-input" placeholder="Option ${String.fromCharCode(65+i)}" value="${Utils.sanitize(opt.text)}" oninput="qbUpdateOption(${i}, this.value)" />
              <button class="remove-option-btn" onclick="qbRemoveOption(${i})" title="Remove option">✕</button>
            </div>`).join('')}
        </div>
        <button class="btn btn-ghost btn-sm mt-12" onclick="qbAddOption()">+ Add Option</button>`;

    case 'multi-select':
      return `
        <label class="form-label" style="margin-bottom:12px;">Answer Options (check all correct ones)</label>
        <div class="answer-options" id="ms-options">
          ${(q.options || []).map((opt, i) => `
            <div class="answer-option ${opt.isCorrect ? 'correct' : ''}" data-opt-idx="${i}">
              <input type="checkbox" ${opt.isCorrect ? 'checked' : ''} onchange="qbToggleMultiCorrect(${i}, this.checked)" />
              <input type="text" class="answer-option-input" placeholder="Option ${String.fromCharCode(65+i)}" value="${Utils.sanitize(opt.text)}" oninput="qbUpdateOption(${i}, this.value)" />
              <button class="remove-option-btn" onclick="qbRemoveOption(${i})" title="Remove option">✕</button>
            </div>`).join('')}
        </div>
        <button class="btn btn-ghost btn-sm mt-12" onclick="qbAddOption()">+ Add Option</button>`;

    case 'true-false':
      const tfCorrect = q.options?.find(o => o.isCorrect)?.text || 'True';
      return `
        <label class="form-label" style="margin-bottom:12px;">Correct Answer</label>
        <div class="true-false-options">
          <button class="tf-btn true-btn ${tfCorrect === 'True' ? 'selected' : ''}" onclick="qbSetTF('True')"><span class="material-symbols-outlined" style="font-size:16px;margin-right:6px">check_circle</span> True</button>
          <button class="tf-btn false-btn ${tfCorrect === 'False' ? 'selected' : ''}" onclick="qbSetTF('False')"><span class="material-symbols-outlined" style="font-size:16px;margin-right:6px">cancel</span> False</button>
        </div>`;

    case 'identification':
      return `
        <label class="form-label" style="margin-bottom:12px;">Correct Answer</label>
        <div class="identification-answer">
          <input type="text" class="form-input" id="id-answer" placeholder="Type the correct answer (case-insensitive)" value="${Utils.sanitize(q.correctAnswer || '')}" oninput="qbUpdateIdentAnswer(this.value)" />
          <span class="id-answer-label">✓ Answer</span>
        </div>
        <p class="form-hint" style="margin-top:6px;">Student must type this exactly (not case-sensitive).</p>`;

    case 'essay':
      return `
        <div style="background:var(--bg-surface2);border:1px solid var(--border);border-radius:var(--radius-md);padding:20px;text-align:center;color:var(--text-muted);">
          <div class="material-symbols-outlined" style="font-size:3rem;margin-bottom:8px;">assignment</div>
          <p style="font-size:0.9rem;">Essay questions are open-ended. Students type their response and are automatically awarded full points.</p>
        </div>`;

    default:
      return '';
  }
}

function bindAnswerOptionEvents(idx) {
  // Bound inline via onclick attributes referencing global functions
}

window.qbSelectQuestion = function(idx) {
  _qbCurrentIdx = idx;
  renderQBLayout();
};

window.qbDeleteQuestion = function(idx) {
  if (_qbQuestions.length <= 1) { Utils.toast('Quiz must have at least one question.', 'warning'); return; }
  _qbQuestions.splice(idx, 1);
  _qbCurrentIdx = Math.max(0, idx - 1);
  renderQBLayout();
};

window.qbAddQuestion = window.qbAddQuestion || function() {
  _qbQuestions.push(createNewQuestion());
  _qbCurrentIdx = _qbQuestions.length - 1;
  renderQBLayout();
};

window.qbChangeType = function(type) {
  const q = _qbQuestions[_qbCurrentIdx];
  const prev = q.type;
  q.type = type;
  // Reset options for new type
  if (type === 'multiple-choice' || type === 'multi-select') {
    if (prev !== 'multiple-choice' && prev !== 'multi-select') {
      q.options = [
        { id: Utils.generateToken(), text: '', isCorrect: false },
        { id: Utils.generateToken(), text: '', isCorrect: false },
        { id: Utils.generateToken(), text: '', isCorrect: false },
        { id: Utils.generateToken(), text: '', isCorrect: false },
      ];
    }
  } else if (type === 'true-false') {
    q.options = [
      { id: Utils.generateToken(), text: 'True', isCorrect: true },
      { id: Utils.generateToken(), text: 'False', isCorrect: false },
    ];
  } else {
    q.options = [];
  }
  document.getElementById('answer-options-area').innerHTML = renderAnswerOptions(q);
  renderQuestionEditor(_qbCurrentIdx);
};

window.qbSetCorrectOption = function(idx) {
  const q = _qbQuestions[_qbCurrentIdx];
  q.options.forEach((o, i) => o.isCorrect = i === idx);
  document.querySelectorAll('#mc-options .answer-option').forEach((el, i) => {
    el.classList.toggle('correct', i === idx);
  });
};

window.qbToggleMultiCorrect = function(idx, checked) {
  const q = _qbQuestions[_qbCurrentIdx];
  q.options[idx].isCorrect = checked;
  document.querySelectorAll('#ms-options .answer-option')[idx]?.classList.toggle('correct', checked);
};

window.qbUpdateOption = function(idx, val) {
  _qbQuestions[_qbCurrentIdx].options[idx].text = val;
};

window.qbRemoveOption = function(idx) {
  const q = _qbQuestions[_qbCurrentIdx];
  if (q.options.length <= 2) { Utils.toast('Minimum 2 options required.', 'warning'); return; }
  q.options.splice(idx, 1);
  document.getElementById('answer-options-area').innerHTML = renderAnswerOptions(q);
};

window.qbAddOption = function() {
  const q = _qbQuestions[_qbCurrentIdx];
  q.options.push({ id: Utils.generateToken(), text: '', isCorrect: false });
  document.getElementById('answer-options-area').innerHTML = renderAnswerOptions(q);
};

window.qbSetTF = function(val) {
  const q = _qbQuestions[_qbCurrentIdx];
  q.options = [
    { id: Utils.generateToken(), text: 'True',  isCorrect: val === 'True' },
    { id: Utils.generateToken(), text: 'False', isCorrect: val === 'False' },
  ];
  document.querySelectorAll('.tf-btn').forEach(btn => {
    btn.classList.toggle('selected', btn.textContent.trim().includes(val));
  });
};

window.qbUpdateIdentAnswer = function(val) {
  _qbQuestions[_qbCurrentIdx].correctAnswer = val;
};

/* ── Save Quiz ── */
async function saveQuiz() {
  if (_qbSaving) return;

  // If no title set, open settings first
  if (!_qbQuiz?.title && !document.getElementById('qs-title')?.value) {
    openQuizSettings();
    Utils.toast('Please set a quiz title first.', 'warning');
    return;
  }

  _qbSaving = true;
  const saveBtn = document.getElementById('qb-save-btn');
  const status  = document.getElementById('qb-save-status');
  if (saveBtn) { saveBtn.disabled = true; saveBtn.innerHTML = '<div class="spinner spinner-sm"></div> Saving...'; }

  // Validate questions
  for (let i = 0; i < _qbQuestions.length; i++) {
    const q = _qbQuestions[i];
    if (!q.text.trim()) {
      Utils.toast(`Question ${i + 1} has no text. Please fill it in.`, 'error');
      _qbCurrentIdx = i;
      renderQBLayout();
      _qbSaving = false;
      if (saveBtn) { saveBtn.disabled = false; saveBtn.innerHTML = '<span class="material-symbols-outlined" style="font-size:16px;">save</span> Save Quiz'; }
      return;
    }
  }

  try {
    const data = {
      title: _qbQuiz?.title || 'Untitled Quiz',
      description: _qbQuiz?.description || '',
      timeLimit: _qbQuiz?.timeLimit || 0,
      shuffleQuestions: _qbQuiz?.shuffleQuestions || false,
      showResults: _qbQuiz?.showResults !== false,
      startDate: _qbQuiz?.startDate || '',
      endDate: _qbQuiz?.endDate || '',
      questions: _qbQuestions,
    };

    if (_qbQuiz?.id) {
      _qbQuiz = await QuizManager.update(_qbQuiz.id, data);
    } else {
      _qbQuiz = await QuizManager.create(data);
    }

    if (status) status.textContent = 'Saved ✓';
    Utils.toast('Quiz saved successfully!', 'success');
    document.getElementById('qb-title-display').textContent = _qbQuiz.title;

    // Ask user what to do next
    const askModal = document.createElement('div');
    askModal.className = 'modal-overlay';
    askModal.innerHTML = `
      <div class="modal-box" style="text-align:center;max-width:350px;padding:32px 24px;">
        <div class="material-symbols-outlined" style="font-size:3rem;color:var(--success);margin-bottom:12px;">check_circle</div>
        <h3 style="margin-bottom:8px;">Quiz Saved!</h3>
        <p style="color:var(--text-muted);font-size:0.9rem;margin-bottom:24px;">Do you want to create another new quiz?</p>
        <div style="display:flex;gap:12px;justify-content:center;">
          <button class="btn btn-outline" id="qb-save-no" style="flex:1;">No, go back</button>
          <button class="btn btn-primary" id="qb-save-yes" style="flex:1;">Yes, create new</button>
        </div>
      </div>
    `;
    document.body.appendChild(askModal);
    
    document.getElementById('qb-save-no').addEventListener('click', () => {
      askModal.remove();
      Router.navigate('teacher-dashboard', { section: 'quizzes' });
    });
    
    document.getElementById('qb-save-yes').addEventListener('click', () => {
      askModal.remove();
      Router.navigate('quiz-builder', {});
    });
  } catch (e) {
    Utils.toast('Error saving quiz. Please try again.', 'error');
  }

  _qbSaving = false;
  if (saveBtn) { saveBtn.disabled = false; saveBtn.innerHTML = '<span class="material-symbols-outlined" style="font-size:16px;">save</span> Save Quiz'; }
}

/* ── Quiz Settings ── */
function openQuizSettings() {
  const modal = document.getElementById('quiz-settings-modal');
  if (!modal) return;
  document.getElementById('qs-title').value  = _qbQuiz?.title || '';
  document.getElementById('qs-desc').value   = _qbQuiz?.description || '';
  document.getElementById('qs-time').value   = _qbQuiz?.timeLimit || 0;
  document.getElementById('qs-shuffle').checked      = _qbQuiz?.shuffleQuestions || false;
  document.getElementById('qs-show-results').checked = _qbQuiz?.showResults !== false;
  document.getElementById('qs-start-date').value     = _qbQuiz?.startDate || '';
  document.getElementById('qs-end-date').value       = _qbQuiz?.endDate || '';
  modal.classList.remove('hidden');
}

function saveQuizSettings() {
  const title = document.getElementById('qs-title')?.value.trim();
  if (!title) { Utils.toast('Quiz title is required.', 'error'); return; }

  if (!_qbQuiz) _qbQuiz = {};
  _qbQuiz.title           = title;
  _qbQuiz.description     = document.getElementById('qs-desc')?.value.trim() || '';
  _qbQuiz.timeLimit       = parseInt(document.getElementById('qs-time')?.value) || 0;
  _qbQuiz.shuffleQuestions = document.getElementById('qs-shuffle')?.checked || false;
  _qbQuiz.showResults     = document.getElementById('qs-show-results')?.checked !== false;
  _qbQuiz.startDate       = document.getElementById('qs-start-date')?.value || '';
  _qbQuiz.endDate         = document.getElementById('qs-end-date')?.value || '';

  document.getElementById('qb-title-display').textContent = title;
  document.getElementById('quiz-settings-modal')?.classList.add('hidden');
  Utils.toast('Settings updated. Don\'t forget to save!', 'info');
}
