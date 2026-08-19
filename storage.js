// ================================
// STORAGE SYSTEM
// ================================
const Storage = {
  KEYS: {
    STUDENTS: 'ici_students',
    ADMIN: 'ici_admin',
    EXAMS: 'ici_exams',
    ATTEMPTS: 'ici_attempts',
    SESSION: 'ici_session',
    NOTIFICATIONS: 'ici_notifications',
    ACTIVITIES: 'ici_activities',
    SETTINGS: 'ici_settings',
    COURSES: 'ici_courses',
    BATCHES: 'ici_batches',
  },

  get(key, defaultVal = null) {
    try {
      const v = localStorage.getItem(key);
      return v ? JSON.parse(v) : defaultVal;
    } catch { return defaultVal; }
  },

  set(key, val) { localStorage.setItem(key, JSON.stringify(val)); },
  remove(key) { localStorage.removeItem(key); },

  // ========== STUDENTS ==========
  getStudents() { return this.get(this.KEYS.STUDENTS, []); },
  saveStudents(list) { this.set(this.KEYS.STUDENTS, list); },
  addStudent(student) {
    const list = this.getStudents();
    if (list.find(s => s.roll === student.roll)) throw new Error('Roll number already exists');
    student.id = 'stu_' + Date.now();
    student.createdAt = new Date().toISOString();
    list.push(student);
    this.saveStudents(list);
    Storage.logActivity(`Student added: ${student.name} (${student.roll})`);
    return student;
  },
  updateStudent(id, updates) {
    const list = this.getStudents();
    const idx = list.findIndex(s => s.id === id);
    if (idx < 0) throw new Error('Student not found');
    list[idx] = { ...list[idx], ...updates };
    this.saveStudents(list);
    Storage.logActivity(`Student updated: ${list[idx].name}`);
    return list[idx];
  },
  deleteStudent(id) {
    let list = this.getStudents();
    const s = list.find(x => x.id === id);
    list = list.filter(x => x.id !== id);
    this.saveStudents(list);
    if (s) Storage.logActivity(`Student deleted: ${s.name}`);
  },
  findStudentByRoll(roll) {
    return this.getStudents().find(s => s.roll.toLowerCase() === roll.toLowerCase());
  },
  findStudentById(id) {
    return this.getStudents().find(s => s.id === id);
  },

  // ========== EXAMS ==========
  getExams() { return this.get(this.KEYS.EXAMS, []); },
  saveExams(list) { this.set(this.KEYS.EXAMS, list); },
  addExam(exam) {
    const list = this.getExams();
    exam.id = 'exam_' + Date.now();
    exam.createdAt = new Date().toISOString();
    list.push(exam);
    this.saveExams(list);
    Storage.logActivity(`Exam created: ${exam.title}`);
    return exam;
  },
  updateExam(id, updates) {
    const list = this.getExams();
    const idx = list.findIndex(e => e.id === id);
    if (idx < 0) return null;
    list[idx] = { ...list[idx], ...updates };
    this.saveExams(list);
    return list[idx];
  },
  deleteExam(id) {
    let list = this.getExams();
    list = list.filter(e => e.id !== id);
    this.saveExams(list);
  },
  findExam(id) { return this.getExams().find(e => e.id === id); },

  // ========== ATTEMPTS ==========
  getAttempts() { return this.get(this.KEYS.ATTEMPTS, []); },
  saveAttempts(list) { this.set(this.KEYS.ATTEMPTS, list); },
  addAttempt(attempt) {
    const list = this.getAttempts();
    attempt.id = 'att_' + Date.now();
    attempt.timestamp = new Date().toISOString();
    list.push(attempt);
    this.saveAttempts(list);
    return attempt;
  },
  getAttemptsByStudent(studentId) {
    return this.getAttempts().filter(a => a.studentId === studentId);
  },
  getAttemptsByExam(examId) {
    return this.getAttempts().filter(a => a.examId === examId);
  },
  countAttempts(studentId, examId) {
    return this.getAttempts().filter(a => a.studentId === studentId && a.examId === examId).length;
  },

  // ========== ACTIVITIES / NOTIFICATIONS ==========
  logActivity(msg) {
    const list = this.get(this.KEYS.ACTIVITIES, []);
    list.unshift({ msg, time: new Date().toISOString() });
    if (list.length > 50) list.length = 50;
    this.set(this.KEYS.ACTIVITIES, list);
  },
  getActivities() { return this.get(this.KEYS.ACTIVITIES, []); },

  addNotification(msg, target = 'all') {
    const list = this.get(this.KEYS.NOTIFICATIONS, []);
    list.unshift({ id: Date.now(), msg, target, time: new Date().toISOString() });
    if (list.length > 30) list.length = 30;
    this.set(this.KEYS.NOTIFICATIONS, list);
  },
  getNotifications(target = null) {
    const list = this.get(this.KEYS.NOTIFICATIONS, []);
    if (!target) return list;
    return list.filter(n => n.target === 'all' || n.target === target);
  },

  // ========== COURSES / BATCHES ==========
  getCourses() {
    return this.get(this.KEYS.COURSES, ['DCA', 'PGDCA', 'CCC', 'Tally', 'O-Level', 'Basic Computer']);
  },
  saveCourses(list) { this.set(this.KEYS.COURSES, list); },
  getBatches() {
    return this.get(this.KEYS.BATCHES, ['Batch-2026-A', 'Batch-2026-B', 'Morning', 'Evening']);
  },
  saveBatches(list) { this.set(this.KEYS.BATCHES, list); },

  // ========== BACKUP / RESTORE ==========
  exportAll() {
    const data = {};
    Object.values(this.KEYS).forEach(k => {
      const v = localStorage.getItem(k);
      if (v) data[k] = JSON.parse(v);
    });
    data._exportedAt = new Date().toISOString();
    data._institute = INSTITUTE.name;
    return data;
  },
  importAll(data) {
    Object.keys(data).forEach(k => {
      if (Object.values(this.KEYS).includes(k)) {
        localStorage.setItem(k, JSON.stringify(data[k]));
      }
    });
    Storage.logActivity('Data restored from backup');
  },

  // ========== INITIALIZATION ==========
  init() {
    // Default admin
    if (!this.get(this.KEYS.ADMIN)) {
      this.set(this.KEYS.ADMIN, { username: 'admin', password: 'admin123', name: 'Administrator' });
    }
  }
};
Storage.init();
