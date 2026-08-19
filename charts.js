// ================================
// CHARTS
// ================================
const Charts = {
  destroy(id) {
    const el = document.getElementById(id);
    if (!el) return;
    const c = Chart.getChart(el);
    if (c) c.destroy();
  },

  renderStudentPerformance(id, attempts) {
    this.destroy(id);
    const el = document.getElementById(id);
    if (!el) return;
    const labels = attempts.map((a, i) => `#${i + 1}`);
    const data = attempts.map(a => a.percentage);
    new Chart(el, {
      type: 'line',
      data: {
        labels,
        datasets: [{
          label: 'Score %', data, fill: true,
          backgroundColor: 'rgba(11,61,145,0.1)',
          borderColor: '#0b3d91', borderWidth: 3, tension: 0.3,
          pointBackgroundColor: '#ffb300', pointRadius: 5
        }]
      },
      options: { responsive: true, maintainAspectRatio: false, scales: { y: { min: 0, max: 100 } } }
    });
  },

  renderSubjectPerformance(id, attempts) {
    this.destroy(id);
    const el = document.getElementById(id);
    if (!el) return;
    const subjectMap = {};
    attempts.forEach(a => {
      const exam = Storage.findExam(a.examId);
      if (!exam) return;
      if (!subjectMap[exam.subject]) subjectMap[exam.subject] = [];
      subjectMap[exam.subject].push(a.percentage);
    });
    const labels = Object.keys(subjectMap);
    const data = labels.map(k => (subjectMap[k].reduce((a, b) => a + b, 0) / subjectMap[k].length).toFixed(1));
    new Chart(el, {
      type: 'bar',
      data: { labels, datasets: [{ label: 'Avg %', data, backgroundColor: '#0b3d91' }] },
      options: { responsive: true, maintainAspectRatio: false, scales: { y: { min: 0, max: 100 } } }
    });
  },

  renderAdminOverview(id) {
    this.destroy(id);
    const el = document.getElementById(id);
    if (!el) return;
    const students = Storage.getStudents();
    const attempts = Storage.getAttempts();
    const monthly = {};
    attempts.forEach(a => {
      const d = new Date(a.timestamp);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      monthly[key] = (monthly[key] || 0) + 1;
    });
    const labels = Object.keys(monthly).sort();
    const data = labels.map(k => monthly[k]);
    new Chart(el, {
      type: 'bar',
      data: { labels, datasets: [{ label: 'Attempts', data, backgroundColor: '#0b3d91' }] },
      options: { responsive: true, maintainAspectRatio: false }
    });
  },

  renderAdminStatusPie(id) {
    this.destroy(id);
    const el = document.getElementById(id);
    if (!el) return;
    const students = Storage.getStudents();
    const active = students.filter(s => s.status === 'active').length;
    const inactive = students.length - active;
    new Chart(el, {
      type: 'doughnut',
      data: {
        labels: ['Active', 'Inactive'],
        datasets: [{ data: [active, inactive], backgroundColor: ['#16a34a', '#dc2626'] }]
      },
      options: { responsive: true, maintainAspectRatio: false }
    });
  }
};
