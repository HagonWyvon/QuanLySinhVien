// Simple in-memory "database".
// Data resets every time the server restarts (by design, per project scope).

let students = [];   // { id, fullName, dob, gender, address, phone, email, classId }
let classes = [];    // { id, name, department, teacher }
let grades = [];     // { id, studentId, subject, score, semester }

const genId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

module.exports = {
  students,
  classes,
  grades,
  genId,
};
