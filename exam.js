// ================================
// EXAM ENGINE
// ================================
let currentExam = null;
let questions = [];
let answers = [];       // -1 = not answered
let marked = [];
let currentIdx = 0;
let timerInterval = null;
let timeLeft = 0;
let student = null;

document.addEventListener('DOMContentLoaded', () => {
  student = Auth.requireStudent();
  if (!student) return;

  const id = new URLSearchParams(location.search).get('id');
  currentExam = Storage.findExam(id);
  if (!currentExam) { alert('Exam not found'); location.href = 'student-dashboard.html'; return; }

  if (!Utils.canStudentAccessExam(currentExam, student)) {
    alert('You are not authorized for this exam'); location.href = 'student-dashboard.html'; return;
  }
  const status = Utils.isExamActive(currentExam);
  if (status !== 'active') {
    alert(`This exam is ${status}`); location.href = 'student-dashboard.html'; return;
  }
  const attempts = Storage.countAttempts(student.id, currentExam.id);
  if (currentExam.mode !== 'unlimited' && attempts >= currentExam.maxAttempts) {
    alert('Maximum attempts reached'); location.href = 'student-dashboard.html'; return;
  }

  document.getElementById('examTitle').textContent = currentExam.title;
  document.getElementById('examSub').textContent = `${student.name} · ${currentExam.subject}${currentExam.chapter ? ' · ' + currentExam.chapter : ''} · ${currentExam.questionCount} Qs · ${currentExam.duration} min`;

  loadQuestions();
  renderQuestion();
  renderGrid();
  startTimer();

  window.addEventListener('beforeunload', (e) => { e.preventDefault(); e.returnValue = ''; });
});

function loadQuestions() {
  let pool = getAllQuestions(currentExam.subject, currentExam.chapter);
  if (pool.length === 0) { alert('No questions found for this subject'); location.href = 'student-dashboard.html'; return; }
  // Shuffle
  pool = [...pool].sort(() => Math.random() - 0.5);
  questions = pool.slice(0, Math.min(currentExam.questionCount, pool.length));
  answers = new Array(questions.length).fill(-1);
  marked = new Array(questions.length).fill(false);
}

function renderQuestion() {
  const q = questions[currentIdx];
  document.getElementById('qPanel').innerHTML = `
    <div class="question-number">Question ${currentIdx + 1} of ${questions.length}</div>
    <div class="question-text">${q.q}</div>
    <div class="options">
      ${q.opts.map((opt, i) => `
        <label class="option-item ${answers[currentIdx] === i ? 'selected' : ''}">
          <input type="radio" name="opt" value="${i}" ${answers[currentIdx] === i ? 'checked' : ''} onchange="selectAnswer(${i})">
          <span>${String.fromCharCode(65 + i)}. ${opt}</span>
        </label>`).join('')}
    </div>
    <div class="exam-controls">
      <div>
        <button class="btn-secondary" onclick="prevQ()" ${currentIdx === 0 ? 'disabled' : ''}>← Previous</button>
        <button class="btn-warning" onclick="toggleMark()">${marked[currentIdx] ? 'Unmark' : 'Mark for Review'}</button>
        <button class="btn-secondary" onclick="clearAnswer()">Clear</button>
      </div>
      <button class="btn-primary" onclick="nextQ()">${currentIdx === questions.length - 1 ? 'Finish' : 'Next →'}</button>
    </div>`;
}
function renderGrid() {
  document.getElementById('qGrid').innerHTML = questions.map((_, i) => {
    let cls = 'q-btn';
    if (answers[i] !== -1) cls += ' answered';
    if (marked[i]) cls += ' marked';
    if (i === currentIdx) cls += ' current';
    return `<button class="${cls}" onclick="jumpTo(${i})">${i + 1}</button>`;
  }).join('');
}
function selectAnswer(i) { answers[currentIdx] = i; renderGrid(); }
function clearAnswer() { answers[currentIdx] = -1; renderQuestion(); renderGrid(); }
function toggleMark() { marked[currentIdx] = !marked[currentIdx]; renderQuestion(); renderGrid(); }
function prevQ() { if (currentIdx > 0) { currentIdx--; renderQuestion(); renderGrid(); } }
function nextQ() { if (currentIdx < questions.length - 1) { currentIdx++; renderQuestion(); renderGrid(); } else if (Utils.confirm('Submit exam now?')) submitExam(); }
function jumpTo(i) { currentIdx = i; renderQuestion(); renderGrid(); }

function startTimer() {
  timeLeft = currentExam.duration * 60;
  updateTimer();
  timerInterval = setInterval(() => {
    timeLeft--;
    updateTimer();
    if (timeLeft <= 0) { clearInterval(timerInterval); alert('Time up! Submitting...'); submitExam(true); }
  }, 1000);
}
function updateTimer() {
  const m = Math.floor(timeLeft / 60), s = timeLeft % 60;
  const el = document.getElementById('timer');
  el.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  el.classList.remove('warning', 'danger');
  if (timeLeft < 60) el.classList.add('danger');
  else if (timeLeft < 300) el.classList.add('warning');
}

function submitExam(auto = false) {
  if (!auto && !Utils.confirm('Are you sure you want to submit?')) return;
  clearInterval(timerInterval);
  window.onbeforeunload = null;

  let correct = 0, wrong = 0, unattempted = 0;
  const detail = questions.map((q, i) => {
    const chosen = answers[i];
    const isCorrect = chosen === q.ans;
    if (chosen === -1) unattempted++;
    else if (isCorrect) correct++;
    else wrong++;
    return { q: q.q, opts: q.opts, ans: q.ans, chosen, isCorrect };
  });

  const neg = currentExam.negativeMarking || 0;
  const score = correct - (wrong * neg);
  const total = questions.length;
  const percentage = (score / total) * 100;
  const passed = percentage >= currentExam.passingMarks;

  const att = Storage.addAttempt({
    studentId: student.id,
    examId: currentExam.id,
    score: +score.toFixed(2),
    total,
    correct, wrong, unattempted,
    percentage: +percentage.toFixed(2),
    passed,
    duration: currentExam.duration * 60 - timeLeft,
    detail
  });
  Storage.logActivity(`${student.name} attempted "${currentExam.title}" — ${score}/${total} (${percentage.toFixed(1)}%)`);
  location.href = `result.html?id=${att.id}`;
}
