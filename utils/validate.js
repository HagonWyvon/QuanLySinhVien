// Small hand-rolled validators (no extra dependency needed).

const isNonEmptyString = (v) => typeof v === 'string' && v.trim().length > 0;
const isValidEmail = (v) => typeof v === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const isValidPhone = (v) => v === undefined || v === null || v === '' || /^[0-9+\-\s]{6,15}$/.test(v);
const isValidDate = (v) => v === undefined || v === null || v === '' || !isNaN(Date.parse(v));
const isValidScore = (v) => typeof v === 'number' && v >= 0 && v <= 10;

function validateStudent(body, { partial = false } = {}) {
  const errors = [];
  const required = ['fullName'];

  if (!partial) {
    for (const field of required) {
      if (!isNonEmptyString(body[field])) errors.push(`Trường "${field}" là bắt buộc.`);
    }
  } else if (body.fullName !== undefined && !isNonEmptyString(body.fullName)) {
    errors.push('Trường "fullName" không được để trống.');
  }

  if (body.email !== undefined && body.email !== '' && !isValidEmail(body.email)) {
    errors.push('Email không hợp lệ.');
  }
  if (body.phone !== undefined && !isValidPhone(body.phone)) {
    errors.push('Số điện thoại không hợp lệ.');
  }
  if (body.dob !== undefined && !isValidDate(body.dob)) {
    errors.push('Ngày sinh không hợp lệ.');
  }
  if (body.gender !== undefined && body.gender !== '' && !['Nam', 'Nữ', 'Khác'].includes(body.gender)) {
    errors.push('Giới tính phải là "Nam", "Nữ" hoặc "Khác".');
  }

  return errors;
}

function validateClass(body, { partial = false } = {}) {
  const errors = [];
  if (!partial && !isNonEmptyString(body.name)) {
    errors.push('Trường "name" (tên lớp) là bắt buộc.');
  } else if (body.name !== undefined && !isNonEmptyString(body.name)) {
    errors.push('Trường "name" không được để trống.');
  }
  return errors;
}

function validateGrade(body, { partial = false } = {}) {
  const errors = [];
  const required = ['studentId', 'subject', 'score'];

  if (!partial) {
    for (const field of required) {
      if (body[field] === undefined || body[field] === null || body[field] === '') {
        errors.push(`Trường "${field}" là bắt buộc.`);
      }
    }
  }

  if (body.score !== undefined && !isValidScore(Number(body.score))) {
    errors.push('Điểm (score) phải là số trong khoảng 0-10.');
  }

  return errors;
}

module.exports = { validateStudent, validateClass, validateGrade, isValidScore };
