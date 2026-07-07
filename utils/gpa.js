// Tính điểm trung bình và xếp loại học lực theo thang điểm 10.

function classify(average) {
  if (average === null) return null;
  if (average >= 8) return 'Giỏi';
  if (average >= 6.5) return 'Khá';
  if (average >= 5) return 'Trung bình';
  return 'Yếu';
}

function computeStudentStats(studentId, grades) {
  const studentGrades = grades.filter((g) => g.studentId === studentId);
  if (studentGrades.length === 0) {
    return { average: null, classification: null, subjectCount: 0, grades: [] };
  }
  const sum = studentGrades.reduce((acc, g) => acc + Number(g.score), 0);
  const average = Math.round((sum / studentGrades.length) * 100) / 100;
  return {
    average,
    classification: classify(average),
    subjectCount: studentGrades.length,
    grades: studentGrades,
  };
}

module.exports = { classify, computeStudentStats };
