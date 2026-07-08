// Simple in-memory "database".
// Data resets every time the server restarts (by design, per project scope).

let students = [];   // { id, fullName, dob, gender, address, phone, email, classId }
let classes = [];    // { id, name, department, teacher }
let grades = [];     // { id, studentId, subject, score, semester }

// ─── Auth store ──────────────────────────────────────────────────────────────
// users: { id, username, password (plain-text for demo), role, studentId? }
let users = [
  { id: 'u1', username: 'giaovien',   password: '123456', role: 'teacher', displayName: 'Giáo Viên Admin' },
  { id: 'u2', username: 'giaovien2',  password: '123456', role: 'teacher', displayName: 'TS. Nguyễn Văn B' },
  // Student accounts are created automatically when a student is added.
  // Pre-seeded demo student (studentId will be set to the first real student created):
  { id: 'u3', username: 'sinhvien01', password: '123456', role: 'student', displayName: 'Sinh Viên Demo', studentId: null },
];

// sessions: Map<token, { userId, role, studentId?, createdAt }>
const sessions = new Map();

const genId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

module.exports = {
  students,
  classes,
  grades,
  users,
  sessions,
  genId,
};
