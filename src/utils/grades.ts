// ==========================================================
// CBSE / STATE BOARD GRADING & RANK CALCULATION
// ==========================================================

export function calculateGrade(percentage: number): { grade: string; gradePoint: number; remark: string } {
  if (percentage >= 91) return { grade: 'A1', gradePoint: 10.0, remark: 'Outstanding' };
  if (percentage >= 81) return { grade: 'A2', gradePoint: 9.0, remark: 'Excellent' };
  if (percentage >= 71) return { grade: 'B1', gradePoint: 8.0, remark: 'Very Good' };
  if (percentage >= 61) return { grade: 'B2', gradePoint: 7.0, remark: 'Good' };
  if (percentage >= 51) return { grade: 'C1', gradePoint: 6.0, remark: 'Fair' };
  if (percentage >= 41) return { grade: 'C2', gradePoint: 5.0, remark: 'Average' };
  if (percentage >= 33) return { grade: 'D', gradePoint: 4.0, remark: 'Pass' };
  if (percentage >= 21) return { grade: 'E1', gradePoint: 0.0, remark: 'Needs Improvement' };
  return { grade: 'E2', gradePoint: 0.0, remark: 'Needs Improvement' };
}

export const PRESET_TEACHER_REMARKS = [
  'Outstanding academic performance and exemplary conduct in all subjects.',
  'Excellent problem solving skills and active class participation.',
  'Very good grasp of fundamental concepts. Consistent effort in Science needed.',
  'Regular, hardworking and well-disciplined student.',
  'Shows sincere improvement. Regular revision in Mathematics recommended.',
  'Satisfactory performance. Advised to participate actively in class discussions.',
  'Needs to pay more attention to homework completion and handwriting.'
];
