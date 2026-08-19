// ================================
// RESULT PAGE
// ================================
let attempt = null, student = null, exam = null;

document.addEventListener('DOMContentLoaded', () => {
  const id = new URLSearchParams(location.search).get('id');
  attempt = Storage.getAttempts().find(a => a.id === id);
  if (!attempt) { alert('Result not found'); location.href = 'index.html'; return; }
  student = Storage.findStudentById(attempt.studentId);
  exam = Storage.findExam(attempt.examId);

  // Security: student can only see own results (admins can see all)
  const sess = Auth.getSession();
  if (!sess) { location.href = 'index.html'; return; }
  if (sess.type === 'student' && sess.id !== attempt.studentId) { alert('Access denied'); location.href = 'student-dashboard.html'; return; }

  renderResult();
});

function renderResult() {
  const card = document.getElementById('resultCard');
  card.innerHTML = `
    <div class="result-institute-header">
      <div class="logo-placeholder">${INSTITUTE.getLogoHTML()}</div>
      <h1>${INSTITUTE.name}</h1>
      <p>${INSTITUTE.address}</p>
    </div>

    <h2 class="result-title">Examination Result</h2>

    <div class="student-info-grid">
      <div><b>Student Name:</b> ${student.name}</div>
      <div><b>Father's Name:</b> ${student.fatherName || '-'}</div>
      <div><b>Roll Number:</b> ${student.roll}</div>
      <div><b>Mobile:</b> ${student.mobile || '-'}</div>
      <div><b>Course:</b> ${student.course}</div>
      <div><b>Batch:</b> ${student.batch}</div>
      <div><b>Exam:</b> ${exam ? exam.title : '(deleted)'}</div>
      <div><b>Subject:</b> ${exam ? exam.subject + (exam.chapter ? ' / ' + exam.chapter : '') : '-'}</div>
      <div><b>Date:</b> ${Utils.formatDateTime(attempt.timestamp)}</div>
      <div><b>Duration Used:</b> ${Math.round(attempt.duration / 60)} min</div>
    </div>

    <div class="score-summary">
      <div class="score-box"><h5>Total</h5><div class="val">${attempt.total}</div></div>
      <div class="score-box"><h5>Correct</h5><div class="val" style="color:var(--success)">${attempt.correct}</div></div>
      <div class="score-box"><h5>Wrong</h5><div class="val" style="color:var(--danger)">${attempt.wrong}</div></div>
      <div class="score-box"><h5>Unattempted</h5><div class="val" style="color:var(--warning)">${attempt.unattempted}</div></div>
    </div>

    <div class="score-summary" style="grid-template-columns:1fr 1fr 1fr;">
      <div class="score-box"><h5>Score</h5><div class="val">${attempt.score} / ${attempt.total}</div></div>
      <div class="score-box"><h5>Percentage</h5><div class="val">${attempt.percentage.toFixed(1)}%</div></div>
      <div class="score-box"><h5>Passing %</h5><div class="val">${exam ? exam.passingMarks : '-'}%</div></div>
    </div>

    <div class="result-status ${attempt.passed ? 'pass' : 'fail'}">
      ${attempt.passed ? '🎉 PASSED' : '❌ FAILED'}
    </div>

    <div class="answer-review">
      <h4>Answer Review</h4>
      ${attempt.detail.map((d, i) => `
        <div class="answer-item ${d.isCorrect ? 'correct' : 'wrong'}">
          <div class="q">Q${i + 1}. ${d.q}</div>
          <div class="a"><b>Your Answer:</b> ${d.chosen === -1 ? '<i>Not attempted</i>' : String.fromCharCode(65 + d.chosen) + '. ' + d.opts[d.chosen]}</div>
          <div class="a"><b>Correct Answer:</b> ${String.fromCharCode(65 + d.ans)}. ${d.opts[d.ans]}</div>
        </div>`).join('')}
    </div>

    <div class="result-footer">
      <p><b>${INSTITUTE.name}</b></p>
      <p>${INSTITUTE.address}</p>
      <p>This is a computer-generated result. Generated on ${Utils.formatDateTime(new Date().toISOString())}</p>
    </div>
  `;
}

function goBack() {
  const s = Auth.getSession();
  location.href = s && s.type === 'admin' ? 'admin-dashboard.html' : 'student-dashboard.html';
}

function downloadPDF() {
  const el = document.getElementById('resultCard');
  html2canvas(el, { scale: 2, useCORS: true }).then(canvas => {
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pw = pdf.internal.pageSize.getWidth();
    const ph = pdf.internal.pageSize.getHeight();
    const iw = pw;
    const ih = (canvas.height * iw) / canvas.width;
    let y = 0;
    let remaining = ih;
    const img = canvas.toDataURL('image/png');
    if (ih <= ph) {
      pdf.addImage(img, 'PNG', 0, 0, iw, ih);
    } else {
      // Multi-page
      while (remaining > 0) {
        pdf.addImage(img, 'PNG', 0, y, iw, ih);
        remaining -= ph;
        if (remaining > 0) { pdf.addPage(); y -= ph; }
      }
    }
    pdf.save(`Result_${student.roll}_${Date.now()}.pdf`);
  });
}
