/**
 * KOTECH - Quiz Management Module
 */

const QuizManager = {
  /* ── Create quiz ── */
  async create(quizData) {
    const quiz = {
      title: quizData.title,
      description: quizData.description || '',
      questions: quizData.questions || [],
      timeLimit: quizData.timeLimit || 0, // minutes, 0 = no limit
      shuffleQuestions: quizData.shuffleQuestions || false,
      showResults: quizData.showResults !== false,
      qrToken: Utils.generateToken(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const id = await KotechDB.add(KotechDB.STORES.QUIZZES, quiz);
    return { id, ...quiz };
  },

  /* ── Update quiz ── */
  async update(id, quizData) {
    const quiz = await KotechDB.get(KotechDB.STORES.QUIZZES, id);
    if (!quiz) return null;
    const updated = { ...quiz, ...quizData, updatedAt: new Date().toISOString() };
    await KotechDB.put(KotechDB.STORES.QUIZZES, updated);
    return updated;
  },

  /* ── Get all quizzes ── */
  async getAll() {
    const all = await KotechDB.getAll(KotechDB.STORES.QUIZZES);
    return all.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  /* ── Get quiz by ID ── */
  async getById(id) {
    return KotechDB.get(KotechDB.STORES.QUIZZES, id);
  },

  /* ── Get quiz by token ── */
  async getByToken(token) {
    return KotechDB.getOneByIndex(KotechDB.STORES.QUIZZES, 'qrToken', token);
  },

  /* ── Delete quiz ── */
  async delete(id) {
    await KotechDB.delete(KotechDB.STORES.QUIZZES, id);
    // Also delete results
    const results = await KotechDB.getByIndex(KotechDB.STORES.QUIZ_RESULTS, 'quizId', id);
    for (const r of results) {
      await KotechDB.delete(KotechDB.STORES.QUIZ_RESULTS, r.id);
    }
  },

  /* ── Submit quiz result ── */
  async submitResult(quizId, studentId, answers, questions) {
    let correct = 0;
    let total = questions.length;
    const details = [];

    for (const q of questions) {
      const userAnswer = answers[q.id];
      const isCorrect = this._checkAnswer(q, userAnswer);
      if (isCorrect) correct++;
      details.push({
        questionId: q.id,
        questionText: q.text,
        type: q.type,
        userAnswer,
        correctAnswer: q.correctAnswer || q.options?.find(o => o.isCorrect)?.text,
        isCorrect,
        points: q.points || 1,
      });
    }

    const score = total > 0 ? Math.round((correct / total) * 100) : 0;
    const result = {
      quizId,
      studentId,
      answers,
      details,
      correct,
      total,
      score,
      submittedAt: new Date().toISOString(),
    };
    const id = await KotechDB.add(KotechDB.STORES.QUIZ_RESULTS, result);
    return { id, ...result };
  },

  /* ── Check answer ── */
  _checkAnswer(question, userAnswer) {
    if (userAnswer === undefined || userAnswer === null || userAnswer === '') return false;

    switch (question.type) {
      case 'multiple-choice':
      case 'true-false': {
        const correct = question.options?.find(o => o.isCorrect);
        return correct && userAnswer === correct.text;
      }
      case 'multi-select': {
        const correctOpts = question.options?.filter(o => o.isCorrect).map(o => o.text);
        const userOpts = Array.isArray(userAnswer) ? userAnswer : [userAnswer];
        if (correctOpts.length !== userOpts.length) return false;
        return correctOpts.every(c => userOpts.includes(c));
      }
      case 'identification': {
        const correct = (question.correctAnswer || '').toLowerCase().trim();
        return (userAnswer || '').toLowerCase().trim() === correct;
      }
      case 'essay':
        return true; // Always mark as correct (manual grading simulation)
      default:
        return false;
    }
  },

  /* ── Get results for a quiz ── */
  async getResults(quizId) {
    return KotechDB.getByIndex(KotechDB.STORES.QUIZ_RESULTS, 'quizId', quizId);
  },

  /* ── Get results for a student ── */
  async getStudentResults(studentId) {
    return KotechDB.getByIndex(KotechDB.STORES.QUIZ_RESULTS, 'studentId', studentId);
  },

  /* ── Has student already taken quiz? ── */
  async hasStudentTaken(quizId, studentId) {
    const results = await this.getResults(quizId);
    return results.some(r => r.studentId === studentId);
  },

  /* ── Question types config ── */
  QUESTION_TYPES: [
    { id: 'multiple-choice', label: 'Multiple Choice', icon: '🔘', desc: 'Choose one correct answer' },
    { id: 'multi-select',    label: 'Multi-Select',    icon: '☑️', desc: 'Choose multiple answers' },
    { id: 'true-false',      label: 'True / False',    icon: '✅', desc: 'True or false answer' },
    { id: 'identification',  label: 'Identification',  icon: '✏️', desc: 'Type the correct answer' },
    { id: 'essay',           label: 'Essay',           icon: '📝', desc: 'Open-ended text answer' },
  ],
};

window.QuizManager = QuizManager;
