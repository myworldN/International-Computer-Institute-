// ================================
// AUTHENTICATION SYSTEM
// ================================
const Auth = {
  loginStudent(roll, password) {
    if (!roll || !password) return { ok: false, message: 'Please enter both fields.' };
    const s = Storage.findStudentByRoll(roll);
    if (!s) return { ok: false, message: 'Roll number not found.' };
    if (s.password !== password) return { ok: false, message: 'Incorrect password.' };
    if (s.status !== 'active') return { ok: false, message: 'Your account is inactive. Contact administrator.' };
    Storage.set(Storage.KEYS.SESSION, { type: 'student', id: s.id, roll: s.roll, name: s.name, loginTime: new Date().toISOString() });
    Storage.logActivity(`Student login: ${s.name} (${s.roll})`);
    return { ok: true };
  },

  loginAdmin(username, password) {
    if (!username || !password) return { ok: false, message: 'Please enter both fields.' };
    const admin = Storage.get(Storage.KEYS.ADMIN);
    if (username !== admin.username || password !== admin.password) {
      return { ok: false, message: 'Invalid admin credentials.' };
    }
    Storage.set(Storage.KEYS.SESSION, { type: 'admin', username, name: admin.name, loginTime: new Date().toISOString() });
    Storage.logActivity(`Admin login: ${username}`);
    return { ok: true };
  },

  getSession() { return Storage.get(Storage.KEYS.SESSION); },

  requireStudent() {
    const s = this.getSession();
    if (!s || s.type !== 'student') { window.location.href = 'index.html'; return null; }
    // Confirm student still exists & active
    const stu = Storage.findStudentById(s.id);
    if (!stu || stu.status !== 'active') { this.logout(); return null; }
    return stu;
  },

  requireAdmin() {
    const s = this.getSession();
    if (!s || s.type !== 'admin') { window.location.href = 'index.html'; return null; }
    return s;
  },

  logout() {
    Storage.remove(Storage.KEYS.SESSION);
    window.location.href = 'index.html';
  },

  changePassword(oldPwd, newPwd) {
    const s = this.getSession();
    if (!s) return { ok: false, message: 'Not logged in.' };
    if (s.type === 'student') {
      const stu = Storage.findStudentById(s.id);
      if (stu.password !== oldPwd) return { ok: false, message: 'Old password incorrect.' };
      Storage.updateStudent(stu.id, { password: newPwd });
      return { ok: true };
    } else {
      const admin = Storage.get(Storage.KEYS.ADMIN);
      if (admin.password !== oldPwd) return { ok: false, message: 'Old password incorrect.' };
      admin.password = newPwd;
      Storage.set(Storage.KEYS.ADMIN, admin);
      return { ok: true };
    }
  }
};
