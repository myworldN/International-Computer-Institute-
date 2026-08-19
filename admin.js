// ================================
// ADMIN DASHBOARD
// ================================
document.addEventListener('DOMContentLoaded', () => {
  const admin = Auth.requireAdmin();
  if (!admin) return;

  document.getElementById('navLogo').innerHTML = INSTITUTE.getLogoHTML();
  document.getElementById('footer').innerHTML = INSTITUTE.renderFooter();

  document.querySelectorAll('.sidebar a').forEach(a => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      document.querySelectorAll('.sidebar a').forEach(x => x.classList.remove('active'));
      a.classList.add('active');
      renderAdminView(a.dataset.view);
    });
  });
  renderAdminView('dashboard');
});

function renderAdminView(view) {
  const area = document.getElementById('contentArea');
  switch (view) {
    case 'dashboard': renderAdminDash(area); break;
    case 'students': renderStudentsView(area); break;
    case 'exams': renderExamsView(area); break;
    case 'questions': renderQuestionsView(area); break;
    case 'results': renderAllResults(area); break;
    case 'notifications': renderAdminNotifications(area); break;
    case 'activities': renderActivities(area); break;
    case 'settings': renderSettings(area); break;
    case 'backup': renderBackup(area); break;
  }
}

/* ============= DASHBOARD ============= */
function renderAdminDash(area) {
  const students = Storage.getStudents();
  const active = students.filter(s => s.status === 'active').length;
  const attempts = Storage.getAttempts();
  const avg = attempts.length
    ? (attempts.reduce((a, b) => a + b.percentage, 0) / attempts.length).toFixed(1)
    : 0;

  area.innerHTML = `
    <h2 style="color:var(--primary); margin-bottom:20px;">Admin Dashboard</h2>
    <div class="stats-grid">
      <div class="stat-card"><h4>Total Students</h4><div class="value">${students.length}</div></div>
      <div class="stat-card success"><h4>Active Students</h4><div class="value">${active}</div></div>
      <div class="stat-card danger"><h4>Inactive Students</h4><div class="value">${students.length - active}</div></div>
      <div class="stat-card"><h4>Total Exams</h4><div class="value">${Storage.getExams().length}</div></div>
      <div class="stat-card"><h4>Total Subjects</h4><div class="value">${getAllSubjects().length}</div></div>
      <div class="stat-card"><h4>Total Chapters</h4><div class="value">${countAllChapters()}</div></div>
      <div class="stat-card"><h4>Total Questions</h4><div class="value">${countAllQuestions()}</div></div>
      <div class="stat-card"><h4>Total Attempts</h4><div class="value">${attempts.length}</div></div>
      <div class="stat-card success"><h4>Average Score</h4><div class="value">${avg}%</div></div>
    </div>

    <div style="display:grid; grid-template-columns:2fr 1fr; gap:20px;">
      <div class="section-box">
        <h3 style="color:var(--primary); margin-bottom:15px;">📈 Attempts (Monthly)</h3>
        <div class="chart-container"><canvas id="chAdmin"></canvas></div>
      </div>
      <div class="section-box">
        <h3 style="color:var(--primary); margin-bottom:15px;">Students Status</h3>
        <div class="chart-container"><canvas id="chStatus"></canvas></div>
      </div>
    </div>

    <div class="section-box">
      <h3 style="color:var(--primary); margin-bottom:15px;">📊 Recent Results</h3>
      ${renderResultsTable(attempts.slice(-10).reverse())}
    </div>

    <div class="section-box">
      <h3 style="color:var(--primary); margin-bottom:15px;">📜 Recent Activities</h3>
      <ul class="notif-list">${Storage.getActivities().slice(0, 8).map(a =>
        `<li>${a.msg} <br><small>${Utils.formatDateTime(a.time)}</small></li>`).join('') || '<li>No activities</li>'}</ul>
    </div>
  `;
  Charts.renderAdminOverview('chAdmin');
  Charts.renderAdminStatusPie('chStatus');
}

function renderResultsTable(attempts) {
  if (!attempts.length) return '<p style="color:var(--gray-600);">No attempts yet.</p>';
  return `<table class="data-table">
    <thead><tr><th>Student</th><th>Roll</th><th>Exam</th><th>Score</th><th>%</th><th>Result</th><th>Date</th></tr></thead>
    <tbody>${attempts.map(a => {
      const s = Storage.findStudentById(a.studentId);
      const e = Storage.findExam(a.examId);
      return `<tr>
        <td>${s ? s.name : '-'}</td>
        <td>${s ? s.roll : '-'}</td>
        <td>${e ? e.title : '-'}</td>
        <td>${a.score} / ${a.total}</td>
        <td>${a.percentage.toFixed(1)}%</td>
        <td><span class="badge ${a.passed ? 'done' : 'expired'}">${a.passed ? 'Pass' : 'Fail'}</span></td>
        <td>${Utils.formatDateTime(a.timestamp)}</td>
      </tr>`;
    }).join('')}</tbody></table>`;
}

/* ============= STUDENTS ============= */
function renderStudentsView(area) {
  const students = Storage.getStudents();
  area.innerHTML = `
    <h2 style="color:var(--primary); margin-bottom:20px;">👥 Student Management</h2>
    <div class="section-box">
      <div class="section-header">
        <div>
          <input class="search-bar" id="stuSearch" placeholder="Search by name, roll, course, batch...">
        </div>
        <div style="display:flex; gap:8px;">
          <button class="btn-primary" onclick="openStudentModal()">+ Add Student</button>
          <button class="btn-secondary" onclick="exportStudents()">Export</button>
          <button class="btn-secondary" onclick="document.getElementById('impFile').click()">Import</button>
          <input type="file" id="impFile" accept="application/json" style="display:none" onchange="importStudents(event)">
        </div>
      </div>
      <div id="stuTable"></div>
    </div>
  `;
  renderStudentTable(students);
  document.getElementById('stuSearch').addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase();
    renderStudentTable(students.filter(s =>
      s.name.toLowerCase().includes(q) ||
      s.roll.toLowerCase().includes(q) ||
      (s.course || '').toLowerCase().includes(q) ||
      (s.batch || '').toLowerCase().includes(q)
    ));
  });
}

function renderStudentTable(list) {
  const html = !list.length ? '<p style="color:var(--gray-600);">No students found.</p>' :
    `<table class="data-table">
      <thead><tr><th>Roll</th><th>Name</th><th>Father</th><th>Course</th><th>Batch</th><th>Mobile</th><th>Status</th><th>Actions</th></tr></thead>
      <tbody>${list.map(s => `<tr>
        <td><b>${s.roll}</b></td>
        <td>${s.name}</td>
        <td>${s.fatherName || '-'}</td>
        <td>${s.course}</td>
        <td>${s.batch}</td>
        <td>${s.mobile || '-'}</td>
        <td><span class="badge ${s.status === 'active' ? 'done' : 'expired'}">${s.status}</span></td>
        <td>
          <button class="btn-secondary" onclick="openStudentModal('${s.id}')">✏️</button>
          <button class="btn-secondary" onclick="toggleStuStatus('${s.id}')">${s.status === 'active' ? '⏸' : '▶'}</button>
          <button class="btn-secondary" onclick="resetStuPwd('${s.id}')">🔑</button>
          <button class="btn-secondary" onclick="viewStuReport('${s.id}')">📊</button>
          <button class="btn-danger" onclick="deleteStu('${s.id}')">🗑</button>
        </td>
      </tr>`).join('')}</tbody></table>`;
  document.getElementById('stuTable').innerHTML = html;
}

function openStudentModal(id = null) {
  const editing = !!id;
  const s = editing ? Storage.findStudentById(id) : { status: 'active' };
  const courses = Storage.getCourses();
  const batches = Storage.getBatches();
  showModal(editing ? 'Edit Student' : 'Add Student', `
    <form id="stuForm">
      <div class="form-row">
        <div class="form-group"><label>Full Name *</label><input required id="fName" value="${s.name || ''}"></div>
        <div class="form-group"><label>Father's Name</label><input id="fFather" value="${s.fatherName || ''}"></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Roll Number *</label><input required id="fRoll" value="${s.roll || ''}" ${editing ? 'readonly' : ''}></div>
        <div class="form-group"><label>Mobile Number</label><input id="fMobile" value="${s.mobile || ''}"></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Course *</label>
          <select required id="fCourse">${courses.map(c => `<option ${s.course === c ? 'selected' : ''}>${c}</option>`).join('')}</select>
        </div>
        <div class="form-group"><label>Batch *</label>
          <select required id="fBatch">${batches.map(b => `<option ${s.batch === b ? 'selected' : ''}>${b}</option>`).join('')}</select>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Password *</label><input required id="fPwd" value="${s.password || ''}"></div>
        <div class="form-group"><label>Status</label>
          <select id="fStatus">
            <option value="active" ${s.status === 'active' ? 'selected' : ''}>Active</option>
            <option value="inactive" ${s.status === 'inactive' ? 'selected' : ''}>Inactive</option>
          </select>
        </div>
      </div>
      <div id="stuErr" class="error-msg"></div>
      <button class="btn-primary" type="submit">${editing ? 'Update' : 'Add'} Student</button>
    </form>
  `);
  document.getElementById('stuForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const data = {
      name: fName.value.trim(),
      fatherName: fFather.value.trim(),
      roll: fRoll.value.trim(),
      mobile: fMobile.value.trim(),
      course: fCourse.value,
      batch: fBatch.value,
      password: fPwd.value,
      status: fStatus.value
    };
    try {
      if (editing) Storage.updateStudent(id, data);
      else Storage.addStudent(data);
      closeModal();
      renderStudentTable(Storage.getStudents());
      Utils.toast('Student saved');
    } catch (err) { document.getElementById('stuErr').textContent = err.message; }
  });
}

function toggleStuStatus(id) {
  const s = Storage.findStudentById(id);
  Storage.updateStudent(id, { status: s.status === 'active' ? 'inactive' : 'active' });
  renderStudentTable(Storage.getStudents());
  Utils.toast('Status updated');
}

function resetStuPwd(id) {
  const p = prompt('Enter new password:');
  if (!p) return;
  Storage.updateStudent(id, { password: p });
  Utils.toast('Password reset');
}

function deleteStu(id) {
  if (!Utils.confirm('Delete this student and all their attempts?')) return;
  Storage.deleteStudent(id);
  // Also delete their attempts
  const atts = Storage.getAttempts().filter(a => a.studentId !== id);
  Storage.saveAttempts(atts);
  renderStudentTable(Storage.getStudents());
  Utils.toast('Deleted');
}

function viewStuReport(id) {
  const s = Storage.findStudentById(id);
  const atts = Storage.getAttemptsByStudent(id);
  const avg = atts.length ? (atts.reduce((a, b) => a + b.percentage, 0) / atts.length).toFixed(1) : 0;
  showModal(`Report — ${s.name}`, `
    <div style="margin-bottom:15px;">
      <b>Roll:</b> ${s.roll} · <b>Course:</b> ${s.course} · <b>Batch:</b> ${s.batch}<br>
      <b>Total Attempts:</b> ${atts.length} · <b>Average Score:</b> ${avg}%
    </div>
    ${renderResultsTable(atts.slice().reverse())}
    <div style="margin-top:15px; text-align:right;">
      <button class="btn-primary" onclick="printReport('${id}')">🖨 Print Report</button>
    </div>
  `);
}

function printReport(id) {
  const s = Storage.findStudentById(id);
  const atts = Storage.getAttemptsByStudent(id);
  const w = window.open('', '_blank');
  w.document.write(`<html><head><title>${s.name} Report</title>
    <style>body{font-family:Arial;padding:20px;} table{width:100%;border-collapse:collapse;} th,td{border:1px solid #ccc;padding:8px;} th{background:#0b3d91;color:#fff;} .h{text-align:center;border-bottom:2px solid #0b3d91;padding-bottom:10px;margin-bottom:20px;}</style>
    </head><body>
    <div class="h"><h2>${INSTITUTE.name}</h2><p>${INSTITUTE.address}</p><h3>Student Performance Report</h3></div>
    <p><b>Name:</b> ${s.name} | <b>Roll:</b> ${s.roll} | <b>Course:</b> ${s.course} | <b>Batch:</b> ${s.batch}</p>
    <table><thead><tr><th>Exam</th><th>Score</th><th>%</th><th>Result</th><th>Date</th></tr></thead><tbody>
    ${atts.map(a => { const e = Storage.findExam(a.examId); return `<tr><td>${e ? e.title : '-'}</td><td>${a.score}/${a.total}</td><td>${a.percentage.toFixed(1)}%</td><td>${a.passed ? 'Pass' : 'Fail'}</td><td>${Utils.formatDateTime(a.timestamp)}</td></tr>`; }).join('')}
    </tbody></table>
    <p style="text-align:center;margin-top:30px;">— End of Report —</p>
    </body></html>`);
  w.document.close(); w.print();
}

function exportStudents() {
  Utils.downloadJSON(Storage.getStudents(), `students_${Date.now()}.json`);
}
function importStudents(e) {
  const f = e.target.files[0]; if (!f) return;
  Utils.readJSONFile(f, (data) => {
    if (!Array.isArray(data)) return Utils.toast('Invalid data', 'error');
    const cur = Storage.getStudents();
    data.forEach(s => { if (!cur.find(x => x.roll === s.roll)) cur.push({ ...s, id: 'stu_' + Date.now() + Math.random() }); });
    Storage.saveStudents(cur);
    Utils.toast('Import complete');
    renderStudentsView(document.getElementById('contentArea'));
  });
}

/* ============= EXAMS ============= */
function renderExamsView(area) {
  const exams = Storage.getExams();
  area.innerHTML = `
    <h2 style="color:var(--primary); margin-bottom:20px;">📝 Exam Management</h2>
    <div class="section-box">
      <div class="section-header">
        <input class="search-bar" id="exSearch" placeholder="Search exams...">
        <button class="btn-primary" onclick="openExamModal()">+ Create Exam</button>
      </div>
      <div id="examTable"></div>
    </div>`;
  renderExamTable(exams);
  document.getElementById('exSearch').addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase();
    renderExamTable(exams.filter(x => x.title.toLowerCase().includes(q) || x.subject.toLowerCase().includes(q)));
  });
}

function renderExamTable(list) {
  const html = !list.length ? '<p>No exams yet.</p>' :
    `<table class="data-table">
      <thead><tr><th>Title</th><th>Subject</th><th>Questions</th><th>Duration</th><th>Pass %</th><th>Mode</th><th>Period</th><th>Assigned</th><th>Actions</th></tr></thead>
      <tbody>${list.map(e => `<tr>
        <td><b>${e.title}</b></td>
        <td>${e.subject} ${e.chapter ? '/ ' + e.chapter : ''}</td>
        <td>${e.questionCount}</td>
        <td>${e.duration} min</td>
        <td>${e.passingMarks}%</td>
        <td>${e.mode === 'unlimited' ? '♾ Practice' : e.mode === 'one-time' ? '1️⃣ One-time' : `🔁 ${e.maxAttempts}x`}</td>
        <td>${Utils.formatDate(e.startDate)} → ${Utils.formatDate(e.endDate)}</td>
        <td>${describeAssigned(e.assignedTo)}</td>
        <td>
          <button class="btn-secondary" onclick="openExamModal('${e.id}')">✏️</button>
          <button class="btn-secondary" onclick="assignExamModal('${e.id}')">👥</button>
          <button class="btn-danger" onclick="deleteExam('${e.id}')">🗑</button>
        </td>
      </tr>`).join('')}</tbody></table>`;
  document.getElementById('examTable').innerHTML = html;
}

function describeAssigned(a) {
  if (!a) return '<span class="badge expired">None</span>';
  const bits = [];
  if (a.students && a.students.length) bits.push(`${a.students.length} student(s)`);
  if (a.batches && a.batches.length) bits.push(`${a.batches.length} batch(es)`);
  if (a.courses && a.courses.length) bits.push(`${a.courses.length} course(s)`);
  return bits.length ? bits.join(', ') : '<span class="badge expired">None</span>';
}

function openExamModal(id = null) {
  const editing = !!id;
  const e = editing ? Storage.findExam(id) : { mode: 'one-time', maxAttempts: 1, negativeMarking: 0, passingMarks: 40, duration: 30 };
  const subjects = getAllSubjects();
  showModal(editing ? 'Edit Exam' : 'Create Exam', `
    <form id="examForm">
      <div class="form-group"><label>Exam Title *</label><input required id="eTitle" value="${e.title || ''}"></div>
      <div class="form-row">
        <div class="form-group"><label>Subject *</label>
          <select required id="eSubject" onchange="onSubChange()">
            <option value="">-- select --</option>
            ${subjects.map(s => `<option ${e.subject === s ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
        </div>
        <div class="form-group"><label>Chapter (optional)</label>
          <select id="eChapter"><option value="">All chapters</option></select>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Question Count *</label><input type="number" required min="1" id="eCount" value="${e.questionCount || 10}"></div>
        <div class="form-group"><label>Duration (minutes) *</label><input type="number" required min="1" id="eDur" value="${e.duration}"></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Passing Marks (%) *</label><input type="number" required min="0" max="100" id="ePass" value="${e.passingMarks}"></div>
        <div class="form-group"><label>Negative Marking (0-1)</label><input type="number" step="0.25" min="0" max="1" id="eNeg" value="${e.negativeMarking}"></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Start Date</label><input type="datetime-local" id="eStart" value="${e.startDate ? e.startDate.slice(0,16) : ''}"></div>
        <div class="form-group"><label>End Date</label><input type="datetime-local" id="eEnd" value="${e.endDate ? e.endDate.slice(0,16) : ''}"></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Attempt Mode *</label>
          <select id="eMode" onchange="document.getElementById('eMaxWrap').style.display=this.value==='multiple'?'block':'none'">
            <option value="one-time" ${e.mode === 'one-time' ? 'selected' : ''}>One-Time</option>
            <option value="multiple" ${e.mode === 'multiple' ? 'selected' : ''}>Multiple</option>
            <option value="unlimited" ${e.mode === 'unlimited' ? 'selected' : ''}>Unlimited Practice</option>
          </select>
        </div>
        <div class="form-group" id="eMaxWrap" style="display:${e.mode === 'multiple' ? 'block' : 'none'}">
          <label>Max Attempts</label><input type="number" min="1" id="eMax" value="${e.maxAttempts}">
        </div>
      </div>
      <button class="btn-primary" type="submit">${editing ? 'Update' : 'Create'} Exam</button>
    </form>
  `);
  const subEl = document.getElementById('eSubject');
  window.onSubChange = () => {
    const chapEl = document.getElementById('eChapter');
    chapEl.innerHTML = '<option value="">All chapters</option>' +
      getChapters(subEl.value).map(c => `<option>${c}</option>`).join('');
  };
  if (e.subject) { onSubChange(); document.getElementById('eChapter').value = e.chapter || ''; }
  document.getElementById('examForm').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const data = {
      title: eTitle.value.trim(),
      subject: eSubject.value,
      chapter: eChapter.value || null,
      questionCount: +eCount.value,
      duration: +eDur.value,
      passingMarks: +ePass.value,
      negativeMarking: +eNeg.value,
      startDate: eStart.value ? new Date(eStart.value).toISOString() : null,
      endDate: eEnd.value ? new Date(eEnd.value).toISOString() : null,
      mode: eMode.value,
      maxAttempts: eMode.value === 'one-time' ? 1 : eMode.value === 'unlimited' ? Infinity : +eMax.value,
      assignedTo: editing ? e.assignedTo : { students: [], batches: [], courses: [] }
    };
    if (editing) Storage.updateExam(id, data);
    else Storage.addExam(data);
    closeModal();
    renderExamTable(Storage.getExams());
    Utils.toast('Exam saved');
  });
}

function assignExamModal(examId) {
  const exam = Storage.findExam(examId);
  const students = Storage.getStudents();
  const courses = Storage.getCourses();
  const batches = Storage.getBatches();
  const a = exam.assignedTo || { students: [], batches: [], courses: [] };
  showModal(`Assign — ${exam.title}`, `
    <p style="color:var(--gray-600);margin-bottom:15px;">Select who can access this exam:</p>
    <div class="form-group"><label>Courses</label><div id="aCourses">
      ${courses.map(c => `<label style="display:inline-block;margin:4px 12px 4px 0;"><input type="checkbox" value="${c}" ${a.courses.includes(c)?'checked':''}> ${c}</label>`).join('')}
    </div></div>
    <div class="form-group"><label>Batches</label><div id="aBatches">
      ${batches.map(b => `<label style="display:inline-block;margin:4px 12px 4px 0;"><input type="checkbox" value="${b}" ${a.batches.includes(b)?'checked':''}> ${b}</label>`).join('')}
    </div></div>
    <div class="form-group"><label>Individual Students</label><div id="aStudents" style="max-height:220px;overflow-y:auto;border:1px solid var(--gray-200);padding:10px;border-radius:8px;">
      ${students.map(s => `<label style="display:block;margin:4px 0;"><input type="checkbox" value="${s.id}" ${a.students.includes(s.id)?'checked':''}> ${s.name} (${s.roll}) — ${s.course}/${s.batch}</label>`).join('')}
    </div></div>
    <button class="btn-primary" onclick="saveAssign('${examId}')">Save Assignment</button>
  `);
}
function saveAssign(examId) {
  const gather = (sel) => Array.from(document.querySelectorAll(`#${sel} input:checked`)).map(i => i.value);
  Storage.updateExam(examId, { assignedTo: { courses: gather('aCourses'), batches: gather('aBatches'), students: gather('aStudents') } });
  closeModal(); renderExamTable(Storage.getExams());
  Utils.toast('Assignment saved');
}
function deleteExam(id) { if (Utils.confirm('Delete exam?')) { Storage.deleteExam(id); renderExamTable(Storage.getExams()); } }

/* ============= QUESTION BANK ============= */
function renderQuestionsView(area) {
  area.innerHTML = `<h2 style="color:var(--primary); margin-bottom:20px;">❓ Question Bank</h2>
  <div class="section-box"><p style="color:var(--gray-600);margin-bottom:15px;">
  All available subjects and chapters. Add new subjects in <code>data/question-bank.js</code> — no other code changes required.</p>
  <table class="data-table"><thead><tr><th>Subject</th><th>Chapters</th><th>Total Questions</th></tr></thead><tbody>
  ${getAllSubjects().map(s => {
    const ch = getChapters(s);
    const total = ch.reduce((a, c) => a + getQuestions(s, c).length, 0);
    return `<tr><td><b>${s}</b></td><td>${ch.join(', ')}</td><td>${total}</td></tr>`;
  }).join('')}
  </tbody></table></div>`;
}

/* ============= ALL RESULTS ============= */
function renderAllResults(area) {
  const atts = Storage.getAttempts().slice().reverse();
  area.innerHTML = `<h2 style="color:var(--primary); margin-bottom:20px;">📊 All Results</h2>
    <div class="section-box">${renderResultsTable(atts)}</div>`;
}

/* ============= NOTIFICATIONS ============= */
function renderAdminNotifications(area) {
  area.innerHTML = `<h2 style="color:var(--primary); margin-bottom:20px;">🔔 Notifications</h2>
    <div class="section-box">
      <h3 style="color:var(--primary); margin-bottom:10px;">Send Notification</h3>
      <div class="form-group"><label>Message</label><textarea id="notifMsg" rows="3"></textarea></div>
      <div class="form-group"><label>Target</label>
        <select id="notifTarget">
          <option value="all">All Users</option>
          <option value="student">Students</option>
        </select>
      </div>
      <button class="btn-primary" onclick="sendNotif()">Send</button>
    </div>
    <div class="section-box">
      <h3 style="color:var(--primary); margin-bottom:10px;">Recent Notifications</h3>
      <ul class="notif-list">${Storage.getNotifications().map(n =>
        `<li>${n.msg} <br><small>Target: ${n.target} · ${Utils.formatDateTime(n.time)}</small></li>`).join('') || '<li>No notifications</li>'}</ul>
    </div>`;
}
function sendNotif() {
  const m = document.getElementById('notifMsg').value.trim();
  if (!m) return;
  Storage.addNotification(m, document.getElementById('notifTarget').value);
  Utils.toast('Notification sent');
  renderAdminNotifications(document.getElementById('contentArea'));
}

/* ============= ACTIVITIES ============= */
function renderActivities(area) {
  area.innerHTML = `<h2 style="color:var(--primary); margin-bottom:20px;">📜 Activity Log</h2>
    <div class="section-box"><ul class="notif-list">
      ${Storage.getActivities().map(a => `<li>${a.msg}<br><small>${Utils.formatDateTime(a.time)}</small></li>`).join('') || '<li>No activities</li>'}
    </ul></div>`;
}

/* ============= SETTINGS ============= */
function renderSettings(area) {
  const admin = Storage.get(Storage.KEYS.ADMIN);
  const courses = Storage.getCourses();
  const batches = Storage.getBatches();
  area.innerHTML = `<h2 style="color:var(--primary); margin-bottom:20px;">⚙️ Settings</h2>

    <div class="section-box">
      <h3 style="color:var(--primary); margin-bottom:10px;">🏫 Institute Logo</h3>
      <p style="color:var(--gray-600); font-size:0.9rem; margin-bottom:10px;">Upload a logo to replace the default placeholder.</p>
      <input type="file" id="logoFile" accept="image/*" onchange="uploadLogo(event)">
      <button class="btn-danger" onclick="removeLogo()">Remove Logo</button>
    </div>

    <div class="section-box">
      <h3 style="color:var(--primary); margin-bottom:10px;">🔐 Admin Credentials</h3>
      <div class="form-row">
        <div class="form-group"><label>Username</label><input id="admUser" value="${admin.username}"></div>
        <div class="form-group"><label>Password</label><input id="admPwd" value="${admin.password}"></div>
      </div>
      <button class="btn-primary" onclick="saveAdmin()">Update Credentials</button>
    </div>

    <div class="section-box">
      <h3 style="color:var(--primary); margin-bottom:10px;">📚 Courses</h3>
      <textarea id="cList" rows="3" style="width:100%;padding:10px;">${courses.join(', ')}</textarea>
      <button class="btn-primary" style="margin-top:10px;" onclick="saveCourses()">Save</button>
    </div>

    <div class="section-box">
      <h3 style="color:var(--primary); margin-bottom:10px;">👥 Batches</h3>
      <textarea id="bList" rows="3" style="width:100%;padding:10px;">${batches.join(', ')}</textarea>
      <button class="btn-primary" style="margin-top:10px;" onclick="saveBatches()">Save</button>
    </div>`;
}
function uploadLogo(e) {
  const f = e.target.files[0]; if (!f) return;
  const r = new FileReader();
  r.onload = ev => { localStorage.setItem(INSTITUTE.logoKey, ev.target.result); Utils.toast('Logo updated'); location.reload(); };
  r.readAsDataURL(f);
}
function removeLogo() { localStorage.removeItem(INSTITUTE.logoKey); Utils.toast('Logo removed'); location.reload(); }
function saveAdmin() {
  Storage.set(Storage.KEYS.ADMIN, { username: admUser.value, password: admPwd.value, name: 'Administrator' });
  Utils.toast('Admin credentials updated');
}
function saveCourses() { Storage.saveCourses(cList.value.split(',').map(s => s.trim()).filter(Boolean)); Utils.toast('Courses saved'); }
function saveBatches() { Storage.saveBatches(bList.value.split(',').map(s => s.trim()).filter(Boolean)); Utils.toast('Batches saved'); }

/* ============= BACKUP ============= */
function renderBackup(area) {
  area.innerHTML = `<h2 style="color:var(--primary); margin-bottom:20px;">💾 Backup / Restore</h2>
    <div class="section-box">
      <h3 style="color:var(--primary); margin-bottom:10px;">Export Full Backup</h3>
      <p style="color:var(--gray-600); margin-bottom:10px;">Download a JSON file containing ALL data — students, exams, attempts, settings.</p>
      <button class="btn-primary" onclick="doBackup()">📥 Download Backup</button>
    </div>
    <div class="section-box">
      <h3 style="color:var(--primary); margin-bottom:10px;">Restore from Backup</h3>
      <p style="color:var(--gray-600); margin-bottom:10px;">⚠️ This will REPLACE current data.</p>
      <input type="file" id="restoreFile" accept="application/json" onchange="doRestore(event)">
    </div>`;
}
function doBackup() {
  Utils.downloadJSON(Storage.exportAll(), `ici_backup_${new Date().toISOString().slice(0,10)}.json`);
  Utils.toast('Backup downloaded');
}
function doRestore(e) {
  const f = e.target.files[0]; if (!f) return;
  if (!Utils.confirm('Replace all current data with backup?')) return;
  Utils.readJSONFile(f, (data) => { Storage.importAll(data); Utils.toast('Restored — reloading...'); setTimeout(() => location.reload(), 800); });
}

/* ============= MODAL ============= */
function showModal(title, html) {
  document.getElementById('modalTitle').textContent = title;
  document.getElementById('modalBody').innerHTML = html;
  document.getElementById('modal').classList.add('show');
}
function closeModal() { document.getElementById('modal').classList.remove('show'); }
