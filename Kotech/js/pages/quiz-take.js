/**
 * KOTECH - Quiz Take Page (Student)
 */

let _qtQuiz = null;
let _qtQuestions = [];
let _qtCurrentIdx = 0;
let _qtAnswers = {};
let _qtTimer = null;
let _qtTimeLeft = 0;
let _qtSubmitted = false;
let _qtLogCheat = null;

function showQuizInstructions() {
  return new Promise((resolve) => {
    const modal = document.getElementById('quiz-instructions-modal');
    const startBtn = document.getElementById('start-quiz-confirm');
    const cancelBtn = document.getElementById('cancel-quiz-instructions');
    const closeBtn = document.getElementById('close-quiz-instructions');
    if (!modal || !startBtn || !cancelBtn || !closeBtn) return resolve(true);

    modal.classList.remove('hidden');

    const cleanup = (result) => {
      modal.classList.add('hidden');
      startBtn.removeEventListener('click', onStart);
      cancelBtn.removeEventListener('click', onCancel);
      closeBtn.removeEventListener('click', onCancel);
      resolve(result);
    };

    const onStart = () => cleanup(true);
    const onCancel = () => cleanup(false);

    startBtn.addEventListener('click', onStart, { once: true });
    cancelBtn.addEventListener('click', onCancel, { once: true });
    closeBtn.addEventListener('click', onCancel, { once: true });
  });
}

Pages.quizTake = (params) => `
<div class="app-shell">
  <aside class="sidebar" id="sidebar">
    <div class="sidebar-header">
      <a class="kotech-brand" href="#" onclick="qtConfirmExit()">
        <img src="Kotech_logo.png" alt="Kotech logo" />
        <div>
          <div class="kotech-brand-name">Kotech</div>
          <span class="kotech-brand-tag">Quiz Mode</span>
        </div>
      </a>
    </div>
    <nav class="sidebar-nav">
      <button class="nav-item" onclick="qtConfirmExit()">
        <span class="nav-item-icon">⬅️</span> Exit Quiz
      </button>
    </nav>
    <div style="padding:16px 20px;flex:1;overflow-y:auto;">
      <p class="sidebar-section-title">Questions</p>
      <div id="qt-nav-dots" style="display:flex;flex-direction:column;gap:6px;margin-top:8px;"></div>
    </div>
  </aside>

  <main class="main-content">
    <header class="topbar">
      <button class="mobile-menu-btn" id="mobile-menu-btn">☰</button>
      <h1 class="topbar-title" id="qt-topbar-title">Quiz</h1>
      <div class="topbar-actions">
        <div id="qt-timer-display"></div>
        <button class="btn btn-danger btn-sm" onclick="qtConfirmSubmit()">Submit Quiz</button>
      </div>
    </header>

    <div class="content-area" id="qt-content">
      <div class="loading-screen"><div class="spinner"></div></div>
    </div>
  </main>
</div>
`;

Pages.initQuizTake = async (params) => {
  const session = Auth.getSession();
  if (!session) { Router.navigate('login'); return; }

  const quizId = params?.quizId;
  if (!quizId) { Router.navigate('student-dashboard'); return; }

  _qtSubmitted = false;
  _qtAnswers = {};
  _qtCurrentIdx = 0;

  // Try to restore saved progress if any (student resumed)
  try {
    const studentId = session.id?.toString() || session.username;
    const allProg = await KotechDB.getByIndex(KotechDB.STORES.QUIZ_PROGRESS, 'quizId', params?.quizId);
    const myProg = (allProg || []).filter(p => p.studentId === studentId).sort((a,b) => new Date(b.timestamp) - new Date(a.timestamp));
    if (myProg && myProg.length) {
      const latest = myProg[0];
      if (latest && latest.answers) {
        _qtAnswers = latest.answers;
        _qtCurrentIdx = latest.currentQuestion || 0;
      }
    }
  } catch (e) { /* ignore */ }

  // Mobile menu
  document.getElementById('mobile-menu-btn')?.addEventListener('click', () => {
    document.getElementById('sidebar')?.classList.toggle('open');
  });

  // Load quiz
  _qtQuiz = await QuizManager.getById(quizId);
  if (!_qtQuiz) {
    Utils.toast('Quiz not found.', 'error');
    Router.navigate('student-dashboard');
    return;
  }

  // Check if already taken
  const studentId = session.id?.toString() || session.username;
  const alreadyTaken = await QuizManager.hasStudentTaken(quizId, studentId);
  if (alreadyTaken) {
    Utils.toast('You have already submitted this quiz.', 'warning');
    Router.navigate('student-dashboard', { section: 'my-results' });
    return;
  }

  const logCheat = async (type) => {
    try {
      await KotechDB.add(KotechDB.STORES.QUIZ_CHEAT, {
        quizId: _qtQuiz.id,
        studentId,
        type,
        timestamp: new Date().toISOString(),
      });
    } catch (e) { /* ignore */ }
  };

  _qtLogCheat = logCheat;

  const instructionAccepted = await showQuizInstructions();
  if (!instructionAccepted) {
    await logCheat('instructions_modal_exit');
    Router.navigate('student-dashboard');
    return;
  }

  // Prepare questions
  _qtQuestions = Utils.clone(_qtQuiz.questions || []);
  if (_qtQuiz.shuffleQuestions) {
    _qtQuestions = _qtQuestions.sort(() => Math.random() - 0.5);
  }

  document.getElementById('qt-topbar-title').textContent = _qtQuiz.title;

  // Start timer
  if (_qtQuiz.timeLimit > 0) {
    _qtTimeLeft = _qtQuiz.timeLimit * 60;
    startTimer();
  }

  // Start progress heartbeat and cheat detection
  const sessionId = Auth.getSession()?.id?.toString() || Auth.getSession()?.username;
  let heartbeat = null;
  const reportProgress = async () => {
    try {
      const answered = Object.values(_qtAnswers).filter(a => a !== undefined && a !== '' && !(Array.isArray(a) && a.length === 0)).length;
      // capture a lightweight snapshot of answers (avoid functions/DOM)
      const answersSnapshot = {};
      Object.keys(_qtAnswers).forEach(k => {
        const v = _qtAnswers[k];
        if (v === undefined) return;
        // only store primitives/arrays
        answersSnapshot[k] = Array.isArray(v) ? v.slice(0, 20) : v;
      });
      await KotechDB.add(KotechDB.STORES.QUIZ_PROGRESS, {
        quizId: _qtQuiz.id,
        studentId: sessionId,
        currentQuestion: _qtCurrentIdx,
        answered,
        total: _qtQuestions.length,
        answers: answersSnapshot,
        timestamp: new Date().toISOString(),
      });
    } catch (e) { /* ignore */ }
  };

  const visibilityHandler = () => {
    if (document.hidden) logCheat('tab_hidden');
    else logCheat('tab_return');
  };

  const blurHandler = () => logCheat('window_blur');
  const focusHandler = () => logCheat('window_focus');
  const beforeUnloadHandler = () => logCheat('page_unload');

  document.addEventListener('visibilitychange', visibilityHandler);
  window.addEventListener('blur', blurHandler);
  window.addEventListener('focus', focusHandler);
  window.addEventListener('beforeunload', beforeUnloadHandler);

  // heartbeat every 5s
  heartbeat = setInterval(reportProgress, 5000);
  // initial report
  reportProgress();

  // expose handlers for cleanup on submit/exit
  window._qt_handlers = { visibilityHandler, blurHandler, focusHandler, beforeUnloadHandler, heartbeat };

  // Render
  renderQTLayout();
};

function startTimer() {
  const display = document.getElementById('qt-timer-display');
  if (!display) return;

  _qtTimer = setInterval(() => {
    _qtTimeLeft--;
    const mins = Math.floor(_qtTimeLeft / 60);
    const secs = _qtTimeLeft % 60;
    const timeStr = `${mins}:${String(secs).padStart(2, '0')}`;
    display.innerHTML = `<div class="quiz-timer ${_qtTimeLeft <= 60 ? 'warning' : ''}">⏱ ${timeStr}</div>`;

    if (_qtTimeLeft <= 0) {
      clearInterval(_qtTimer);
      Utils.toast('Time is up! Submitting quiz...', 'warning');
      submitQuiz();
    }
  }, 1000);

  const mins = Math.floor(_qtTimeLeft / 60);
  const secs = _qtTimeLeft % 60;
  display.innerHTML = `<div class="quiz-timer">⏱ ${mins}:${String(secs).padStart(2, '0')}</div>`;
}

function renderQTLayout() {
  renderNavDots();
  renderCurrentQuestion();
}

function renderNavDots() {
  const container = document.getElementById('qt-nav-dots');
  if (!container) return;

  container.innerHTML = _qtQuestions.map((q, i) => {
    const answered = _qtAnswers[q.id] !== undefined && _qtAnswers[q.id] !== '' && 
                     !(Array.isArray(_qtAnswers[q.id]) && _qtAnswers[q.id].length === 0);
    return `
      <button onclick="qtGoTo(${i})" class="q-nav-dot ${i === _qtCurrentIdx ? 'current' : answered ? 'answered' : ''}" style="width:100%;border-radius:8px;justify-content:flex-start;gap:10px;padding:8px 10px;">
        <span style="font-weight:700;min-width:20px;">${i + 1}</span>
        <span style="font-size:0.78rem;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:1;">${q.text || 'New Question'}</span>
        ${answered ? '<span>✓</span>' : ''}
      </button>`;
  }).join('');
}

function renderCurrentQuestion() {
  const content = document.getElementById('qt-content');
  if (!content || !_qtQuestions.length) return;

  const q = _qtQuestions[_qtCurrentIdx];
  const totalPoints = _qtQuestions.reduce((a, q) => a + (q.points || 1), 0);
  const answered = Object.values(_qtAnswers).filter(a => a !== undefined && a !== '' && !(Array.isArray(a) && a.length === 0)).length;

  content.innerHTML = `
    <!-- Progress bar -->
    <div class="quiz-progress-bar" style="margin-bottom:20px;">
      <div class="quiz-progress-header">
        <span>Question ${_qtCurrentIdx + 1} of ${_qtQuestions.length}</span>
        <span>${answered} answered • ${totalPoints} pts total</span>
      </div>
      <div class="progress-bar-track">
        <div class="progress-bar-fill" style="width:${(_qtCurrentIdx / _qtQuestions.length) * 100}%"></div>
      </div>
    </div>

    <!-- Question Card -->
    <div class="question-card quiz-take-wrapper">
      <div class="question-number-badge">Question ${_qtCurrentIdx + 1} • ${q.points || 1} pt${(q.points || 1) !== 1 ? 's' : ''}</div>
      <div class="question-text">${Utils.sanitize(q.text)}</div>
      <div class="question-hint">${(function(){
        switch(q.type) {
          case 'multiple-choice': return 'Multiple choice — select the single best answer.';
          case 'true-false': return 'True / False — choose whether the statement is True or False.';
          case 'multi-select': return 'Multiple answers — select all options that apply.';
          case 'identification': return 'Identification — type the correct short answer.';
          case 'essay': return 'Essay — write a short answer. This will be graded manually.';
          default: return '';
        }
      })()}</div>
      <div id="qt-answer-area">
        ${renderAnswerArea(q)}
      </div>
    </div>

    <!-- Navigation -->
    <div class="quiz-nav-bar quiz-take-wrapper">
      <button class="btn btn-ghost" onclick="qtGoTo(${_qtCurrentIdx - 1})" ${_qtCurrentIdx === 0 ? 'disabled' : ''}>← Previous</button>
      <span class="text-muted text-sm">${_qtCurrentIdx + 1} / ${_qtQuestions.length}</span>
      ${_qtCurrentIdx < _qtQuestions.length - 1
        ? `<button class="btn btn-primary" onclick="qtGoTo(${_qtCurrentIdx + 1})">Next →</button>`
        : `<button class="btn btn-primary" onclick="qtConfirmSubmit()">Submit Quiz ✓</button>`}
    </div>
  `;
}

function renderAnswerArea(q) {
  const currentAnswer = _qtAnswers[q.id];

  switch (q.type) {
    case 'multiple-choice':
    case 'true-false': {
      const opts = q.options || [];
      const letters = 'ABCDEFGHIJ';
      return `<div class="answer-choices">
        ${opts.map((opt, i) => `
          <div class="answer-choice ${currentAnswer === opt.text ? 'selected' : ''}" onclick="qtSelectMC('${q.id}', '${Utils.sanitize(opt.text).replace(/'/g, "\\'")}', this)">
            <div class="choice-letter">${q.type === 'true-false' ? (opt.text === 'True' ? '✅' : '❌') : letters[i]}</div>
            <span>${Utils.sanitize(opt.text)}</span>
          </div>`).join('')}
      </div>`;
    }

    case 'multi-select': {
      const opts = q.options || [];
      const letters = 'ABCDEFGHIJ';
      const selected = Array.isArray(currentAnswer) ? currentAnswer : [];
      return `<p style="font-size:0.85rem;color:var(--text-muted);margin-bottom:12px;">Select all that apply.</p>
      <div class="answer-choices">
        ${opts.map((opt, i) => `
          <div class="answer-choice ${selected.includes(opt.text) ? 'selected' : ''}" onclick="qtToggleMS('${q.id}', '${Utils.sanitize(opt.text).replace(/'/g, "\\'")}', this)">
            <div class="choice-letter">${letters[i]}</div>
            <span>${Utils.sanitize(opt.text)}</span>
          </div>`).join('')}
      </div>`;
    }

    case 'identification': {
      return `
        <div class="form-group">
          <textarea class="form-textarea" id="id-answer-input" placeholder="Type your answer here..." rows="3" oninput="qtUpdateText('${q.id}', this.value)">${Utils.sanitize(currentAnswer || '')}</textarea>
        </div>`;
    }

    case 'essay': {
      return `
        <div class="form-group">
          <textarea class="form-textarea" id="essay-answer-input" placeholder="Write your essay answer here..." rows="6" oninput="qtUpdateText('${q.id}', this.value)">${Utils.sanitize(currentAnswer || '')}</textarea>
          <span class="form-hint">Essay responses receive full credit automatically.</span>
        </div>`;
    }

    default:
      return '<p class="text-muted">Unknown question type.</p>';
  }
}

window.qtGoTo = function(idx) {
  if (idx < 0 || idx >= _qtQuestions.length) return;
  _qtCurrentIdx = idx;
  renderNavDots();
  renderCurrentQuestion();
};

window.qtSelectMC = function(qId, value, el) {
  _qtAnswers[qId] = value;
  document.querySelectorAll('.answer-choice').forEach(c => c.classList.remove('selected'));
  el.classList.add('selected');
  el.querySelector('.choice-letter')?.classList.add('selected');
  renderNavDots();
};

window.qtToggleMS = function(qId, value, el) {
  if (!Array.isArray(_qtAnswers[qId])) _qtAnswers[qId] = [];
  const idx = _qtAnswers[qId].indexOf(value);
  if (idx === -1) {
    _qtAnswers[qId].push(value);
    el.classList.add('selected');
  } else {
    _qtAnswers[qId].splice(idx, 1);
    el.classList.remove('selected');
  }
  renderNavDots();
};

window.qtUpdateText = function(qId, value) {
  _qtAnswers[qId] = value;
  renderNavDots();
};

window.qtConfirmExit = function() {
  if (_qtSubmitted) { Router.navigate('student-dashboard'); return; }
  Utils.confirm('Exiting the quiz may be recorded as cheating. Your progress will be lost.', () => {
    if (_qtTimer) clearInterval(_qtTimer);
    _qtLogCheat?.('quiz_exit');
    cleanupQuizHandlers();
    Router.navigate('student-dashboard');
  }, { title: 'Exit Quiz', confirmText: 'Exit', confirmClass: 'btn btn-danger' });
};

window.qtConfirmSubmit = function() {
  const unanswered = _qtQuestions.filter(q => {
    const a = _qtAnswers[q.id];
    return a === undefined || a === '' || (Array.isArray(a) && a.length === 0);
  }).length;

  const msg = unanswered > 0
    ? `You have ${unanswered} unanswered question${unanswered !== 1 ? 's' : ''}. Submit anyway?`
    : 'Submit your quiz? You cannot change answers after submitting.';

  Utils.confirm(msg, submitQuiz, { title: 'Submit Quiz', confirmText: 'Submit', confirmClass: 'btn btn-primary' });
};

async function submitQuiz() {
  if (_qtSubmitted) return;
  _qtSubmitted = true;
  if (_qtTimer) clearInterval(_qtTimer);
  // final progress and cleanup
  try {
    const session = Auth.getSession();
    const sessionId = session?.id?.toString() || session?.username;
    const answered = Object.values(_qtAnswers).filter(a => a !== undefined && a !== '' && !(Array.isArray(a) && a.length === 0)).length;
    await KotechDB.add(KotechDB.STORES.QUIZ_PROGRESS, {
      quizId: _qtQuiz.id,
      studentId: sessionId,
      currentQuestion: _qtCurrentIdx,
      answered,
      total: _qtQuestions.length,
      timestamp: new Date().toISOString(),
    });
  } catch (e) { /* ignore */ }

  const session = Auth.getSession();
  const studentId = session.id?.toString() || session.username;

  try {
    const result = await QuizManager.submitResult(
      _qtQuiz.id,
      studentId,
      _qtAnswers,
      _qtQuestions
    );

    // Stop heartbeat and remove listeners
    cleanupQuizHandlers();

    await showQuizResults(result);
  } catch (e) {
    Utils.toast('Error submitting quiz. Please try again.', 'error');
    _qtSubmitted = false;
  }
}

function cleanupQuizHandlers() {
  if (window._qt_handlers) {
    clearInterval(window._qt_handlers.heartbeat);
    document.removeEventListener('visibilitychange', window._qt_handlers.visibilityHandler);
    window.removeEventListener('blur', window._qt_handlers.blurHandler);
    window.removeEventListener('focus', window._qt_handlers.focusHandler);
    window.removeEventListener('beforeunload', window._qt_handlers.beforeUnloadHandler);
    window._qt_handlers = null;
  }
  _qtLogCheat = null;
}


async function showQuizResults(result) {
  const content = document.getElementById('qt-content');
  if (!content) return;

  const grade = result.score >= 90 ? 'A' : result.score >= 80 ? 'B' : result.score >= 70 ? 'C' : result.score >= 60 ? 'D' : 'F';
  const passed = result.score >= 60;
  const emoji  = result.score >= 90 ? '🏆' : result.score >= 75 ? '🌟' : result.score >= 60 ? '👍' : '📚';

  // Compute ranking
  const allQuizResults = await QuizManager.getResults(_qtQuiz.id);
  const sortedResults = allQuizResults.sort((a, b) => b.score - a.score);
  const rank = sortedResults.findIndex(r => r.studentId === result.studentId) + 1;
  const totalTakers = sortedResults.length;
  const rankIcon = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `#${rank}`;

  // Build review list
  const reviewItems = result.details.map((d, i) => `
    <div class="result-q-item ${d.isCorrect ? 'correct-q' : 'incorrect-q'}">
      <div class="result-q-num">Question ${i + 1} • ${d.isCorrect ? '✅ Correct' : '❌ Incorrect'}</div>
      <div class="result-q-text">${Utils.sanitize(d.questionText)}</div>
      <div class="result-q-answer ${d.isCorrect ? 'correct-a' : 'incorrect-a'}">
        Your answer: ${Array.isArray(d.userAnswer) ? d.userAnswer.join(', ') : (d.userAnswer || '—')}
      </div>
      ${!d.isCorrect && d.correctAnswer ? `<div class="result-q-answer correct-a">Correct: ${Utils.sanitize(d.correctAnswer)}</div>` : ''}
    </div>`).join('');

  content.innerHTML = `
    <div class="quiz-take-wrapper" style="max-width:700px;">
      <div class="quiz-results">
        <div class="quiz-results-score">
          <div class="quiz-results-score-num">${grade}</div>
          <div class="quiz-results-score-label">${result.score}%</div>
        </div>
        <h2 class="quiz-results-title">${emoji} ${passed ? 'Great Job!' : 'Keep Practicing!'}</h2>
        <p class="quiz-results-subtitle">${Utils.sanitize(_qtQuiz.title)}</p>
        <div class="quiz-results-stats">
          <div class="quiz-results-stat">
            <div class="quiz-results-stat-num" style="color:var(--success);">${result.correct}</div>
            <div class="quiz-results-stat-label">Correct</div>
          </div>
          <div class="quiz-results-stat">
            <div class="quiz-results-stat-num" style="color:var(--danger);">${result.total - result.correct}</div>
            <div class="quiz-results-stat-label">Incorrect</div>
          </div>
          <div class="quiz-results-stat">
            <div class="quiz-results-stat-num">${result.score}%</div>
            <div class="quiz-results-stat-label">Score</div>
          </div>
          <div class="quiz-results-stat">
            <div class="quiz-results-stat-num" style="font-size:1.5rem;">${rankIcon}</div>
            <div class="quiz-results-stat-label">${rank} of ${totalTakers}</div>
          </div>
        </div>
        <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-bottom:32px;">
          <button class="btn btn-primary" onclick="Router.navigate('student-dashboard', { section:'my-results' })">📊 View All Results</button>
          <button class="btn btn-ghost" onclick="Router.navigate('student-dashboard')">🏠 Back to Dashboard</button>
        </div>
      </div>

      ${_qtQuiz.showResults !== false ? `
        <div style="margin-top:24px;">
          <h3 style="font-weight:700;margin-bottom:16px;">Answer Review</h3>
          <div class="results-question-list">${reviewItems}</div>
        </div>` : ''}
    </div>
  `;

  // Trigger celebration animation based on score
  setTimeout(() => Celebrations.celebrateScore(result.score), 300);
}
