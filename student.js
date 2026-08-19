// ================================
// STUDENT DASHBOARD
// ================================
let currentStudent = null;

document.addEventListener('DOMContentLoaded', () => {
  currentStudent = Auth.requireStudent();
  if (!currentStudent) return;

  document.getElementById('stuName').textContent = currentStudent.name;
  document.getElementById('navLogo').innerHTML = INSTITUTE.getLogoHTML();
  document.getElementById('footer').innerHTML = INSTITUTE.renderFooter();

  // Sidebar nav
  document.querySelectorAll('.sidebar a').forEach(a => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      document.querySelectorAll('.sidebar a').forEach(x => x.classList.remove('active'));
      a.classList.add('active');
      renderView(a.dataset.view);
    });
  });

  renderView('dashboard');
});

function renderView(view) {
  const area = document.getElementById('contentArea');
  switch (view) {
    case 'dashboard': renderDashboard(area); break;
    case 'exams': renderExamsList(area, 'available'); break;
    case 'completed': renderExamsList(area, 'completed'); break;
    case 'upcoming': renderExamsList(area, 'upcoming'); break;
    case 'results': renderResults(area); break;
    case 'performance': renderPerformance(area); break;
    case 'notifications': renderNotifications(area); break;
    case 'profile': renderProfile(area); break;
    case 'changepwd': renderChangePassword(area); break;
  }
}

function renderDashboard(area) {
  const exams = Utils.getStudentExams(currentStudent);
  const attempts = Storage.getAttemptsByStudent(currentStudent.id);
  const completed = new Set(attempts.map(a => a.examId));
  const available = exams.filter(e => Utils.isExamActive(e) === 'active');
  const upcoming = exams.filter(e => Utils.isExamActive(e) === 'upcoming');
  const scores = attempts.map(a => a.percentage);
  const avg = scores.length ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1) : 0;

  area.innerHTML = `
    <h2 style="color:var(--primary); margin-bottom:20px;">Welcome, ${currentStudent.name} 👋</h2>

    <div class="stats-grid">
      <div class="stat-card"><h4>Roll Number</h4><div class="value" style="font-size:1.4rem;">${currentStudent.roll}</div><div class="sub">${currentStudent.course} · ${currentStudent.batch}</div></div>
      <div class="stat-card success"><h4>Available Exams</h4><div class="value">${available.length}</div></div>
      <div class="stat-card warning"><h4>Upcoming Exams</h4><div class="value">${upcoming.length}</div></div>
      <div class="stat-card"><h4>Completed Exams</h4><div class="value">${completed.size}</div></div>
      <div class="stat-card success"><h4>Average Score</h4><div class="value">${avg}%</div></div>
    </div>

    <div class="section-box">
      <div class="section-header"><h3>📈 Performance Chart</h3></div>
      <div class="chart-container"><canvas id="perfChart"></canvas></div>
    </div>

    <div class="section-box">
      <div class="section-header"><h3>📝 Recent Results</h3></div>
      ${renderRecentResultsTable(attempts.slice(-5).reverse())}
    </div>

    <div class="section-box">
      <div class="section-header"><h3>🔔 Latest Notifications</h3></div>
      <ul class="notif-list">
        ${Storage.getNotifications('student').slice(0, 5).map(n =>
          `<li>${n.msg} <br><small>${Utils.formatDateTime(n.time)}</small></li>`).join('') || '<li>No notifications</li>'}
      </ul>
    </div>
  `;

  Charts.renderStudentPerformance('perfChart', attempts);
}

function renderRecentResultsTable(attempts) {
  if (!attempts.length) return '<p style="color:var(--gray-600);">No attempts yet.</p>';
  return `<table class="data-table">
    <thead><tr><th>Exam</th><th>Score</th><th>%</th><th>Status</th><th>Date</th></tr></thead>
    <tbody>${attempts.map(a => {
      const exam = Storage.findExam(a.examId);
      return `<tr>
        <td>${exam ? exam.title : '(deleted exam)'}</td>
        <td>${a.score} / ${a.total}</td>
        <td>${a.percentage.toFixed(1)}%</td>
        <td><span class="badge ${a.passed ? 'done' : 'expired'}">${a.passed ? 'Passed' : 'Failed'}</span></td>
        <td>${Utils.formatDateTime(a.timestamp)}</td>
      </tr>`;
    }).join('')}</tbody></table>`;
}

function renderExamsList(area, type) {
  const exams = Utils.getStudentExams(currentStudent);
  const attempts = Storage.getAttemptsByStudent(currentStudent.id);
  const attemptedIds = new Set(attempts.map(a => a.examId));

  let filtered;
  let title;
  if (type === 'available') {
    filtered = exams.filter(e => Utils.isExamActive(e) === 'active');
    title = '📝 Available Exams';
  } else if (type === 'completed') {
    filtered = exams.filter(e => attemptedIds.has(e.id));
    title = '✅ Completed Exams';
  } else if (type === 'upcoming') {
    filtered = exams.filter(e => Utils.isExamActive(e) === 'upcoming');
    title = '⏰ Upcoming Exams';
  }

  area.innerHTML = `<h2 style="color:var(--primary); margin-bottom:20px;">${title}</h2>
    <div class="exam-grid">
      ${filtered.length === 0 ? '<p style="color:var(--gray-600);">No exams to show.</p>' :
        filtered.map(exam => {
          const status = Utils.isExamActive(exam);
          const attemptCount = Storage.countAttempts(currentStudent.id, exam.id);
          const canAttempt = status === 'active' &&
            (exam.mode === 'unlimited' || attemptCount < exam.maxAttempts);
          return `
            <div class="exam-card">
              <h4>${exam.title}</h4>
              <div class="meta">📘 ${exam.subject} ${exam.chapter ? ' · ' + exam.chapter : ''}</div>
              <div class="meta">⏱ ${exam.duration} min · Questions: ${exam.questionCount}</div>
              <div class="meta">🎯 Passing: ${exam.passingMarks}% · Attempts: ${attemptCount}/${exam.mode === 'unlimited' ? '∞' : exam.maxAttempts}</div>
              <div class="meta">📅 ${Utils.formatDate(exam.startDate)} → ${Utils.formatDate(exam.endDate)}</div>
              <div>
                ${status === 'upcoming' ? '<span class="badge upcoming">Upcoming</span>' : ''}
                ${status === 'expired' ? '<span class="badge expired">Expired</span>' : ''}
                ${status === 'active' && attemptCount === 0 ? '<span class="badge new">New</span>' : ''}
                ${attemptCount > 0 ? '<span class="badge done">Attempted</span>' : ''}
              </div>
              <div class="actions">
                ${canAttempt ? `<button class="btn-primary" onclick="startExam('${exam.id}')">Start Exam</button>` : ''}
                ${attemptCount > 0 ? `<button class="btn-secondary" onclick="viewMyLastResult('${exam.id}')">View Result</button>` : ''}
              </div>
            </div>`;
        }).join('')}
    </div>`;
}

function startExam(examId) {
  const exam = Storage.findExam(examId);
  if (!exam) return Utils.toast('Exam not found', 'error');
  if (!Utils.canStudentAccessExam(exam, currentStudent)) return Utils.toast('Not authorized for this exam', 'error');
  const attempts = Storage.countAttempts(currentStudent.id, examId);
  if (exam.mode !== 'unlimited' && attempts >= exam.maxAttempts) return Utils.toast('Maximum attempts reached', 'error');
  window.location.href = `exam.html?id=${examId}`;
}

function viewMyLastResult(examId) {
  const list = Storage.getAttempts().filter(a => a.studentId === currentStudent.id && a.examId === examId);
  if (!list.length) return;
  const last = list[list.length - 1];
  window.location.href = `result.html?id=${last.id}`;
}

function renderResults(area) {
  const attempts = Storage.getAttemptsByStudent(currentStudent.id).slice().reverse();
  area.innerHTML = `<h2 style="color:var(--primary); margin-bottom:20px;">📊 My Results</h2>
    <div class="section-box">${renderRecentResultsTable(attempts)}</div>`;
}

function renderPerformance(area) {
  const attempts = Storage.getAttemptsByStudent(currentStudent.id);
  area.innerHTML = `<h2 style="color:var(--primary); margin-bottom:20px;">📈 Performance Analytics</h2>
    <div class="section-box">
      <h3 style="color:var(--primary); margin-bottom:15px;">Score Trend</h3>
      <div class="chart-container"><canvas id="chartTrend"></canvas></div>
    </div>
    <div class="section-box">
      <h3 style="color:var(--primary); margin-bottom:15px;">Subject-wise Performance</h3>
      <div class="chart-container"><canvas id="chartSubject"></canvas></div>
    </div>`;
  Charts.renderStudentPerformance('chartTrend', attempts);
  Charts.renderSubjectPerformance('chartSubject', attempts);
}

function renderNotifications(area) {
  const list = Storage.getNotifications('student');
  area.innerHTML = `<h2 style="color:var(--primary); margin-bottom:20px;">🔔 Notifications</h2>
    <div class="section-box">
      <ul class="notif-list">${list.length ? list.map(n =>
        `<li>${n.msg}<br><small>${Utils.formatDateTime(n.time)}</small></li>`).join('') :
        '<li>No notifications</li>'}</ul>
    </div>`;
}

function renderProfile(area) {
  area.innerHTML = `<h2 style="color:var(--primary); margin-bottom:20px;">👤 My Profile</h2>
    <div class="section-box">
      <div class="student-info-grid" style="grid-template-columns:1fr 1fr; gap:15px;">
        <div><b>Name:</b> ${currentStudent.name}</div>
        <div><b>Father's Name:</b> ${currentStudent.fatherName || '-'}</div>
        <div><b>Roll Number:</b> ${currentStudent.roll}</div>
        <div><b>Mobile:</b> ${currentStudent.mobile || '-'}</div>
        <div><b>Course:</b> ${currentStudent.course}</div>
        <div><b>Batch:</b> ${currentStudent.batch}</div>
        <div><b>Status:</b> <span class="badge ${currentStudent.status === 'active' ? 'done' : 'expired'}">${currentStudent.status}</span></div>
        <div><b>Enrolled On:</b> ${Utils.formatDate(currentStudent.createdAt)}</div>
      </div>
    </div>`;
}

function renderChangePassword(area) {
  area.innerHTML = `<h2 style="color:var(--primary); margin-bottom:20px;">🔒 Change Password</h2>
    <div class="section-box" style="max-width:500px;">
      <form id="pwdForm">
        <div class="form-group"><label>Old Password</label><input type="password" id="oldPwd" required></div>
        <div class="form-group"><label>New Password</label><input type="password" id="newPwd" required minlength="4"></div>
        <div class="form-group"><label>Confirm New Password</label><input type="password" id="confPwd" required minlength="4"></div>
        <div id="pwdMsg" class="error-msg"></div>
        <button class="btn-primary" type="submit">Update Password</button>
      </form>
    </div>`;
  document.getElementById('pwdForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const o = document.getElementById('oldPwd').value;
    const n = document.getElementById('newPwd').value;
    const c = document.getElementById('confPwd').value;
    if (n !== c) return document.getElementById('pwdMsg').textContent = 'Passwords do not match';
    const r = Auth.changePassword(o, n);
    if (r.ok) { Utils.toast('Password updated'); e.target.reset(); }
    else document.getElementById('pwdMsg').textContent = r.message;
  });
}
