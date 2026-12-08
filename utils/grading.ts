/**
 * Single source of truth for marksheet calculations.
 * Used on the client for live preview and on the server as the authoritative calculation.
 */
export const PASS_PERCENTAGE = 40;

export type SubjectInput = { name: string; maxMarks: number; obtainedMarks: number };

export type MarksResult = {
  totalMaxMarks: number;
  totalObtainedMarks: number;
  percentage: number;
  grade: string;
  result: "Pass" | "Fail";
};

export function gradeFor(percentage: number): string {
  if (percentage >= 90) return "A+";
  if (percentage >= 80) return "A";
  if (percentage >= 70) return "B+";
  if (percentage >= 60) return "B";
  if (percentage >= 50) return "C";
  if (percentage >= PASS_PERCENTAGE) return "D";
  return "F";
}

export function subjectPassed(s: SubjectInput) {
  return s.maxMarks > 0 && (s.obtainedMarks / s.maxMarks) * 100 >= PASS_PERCENTAGE;
}

export function calculateMarks(subjects: SubjectInput[]): MarksResult {
  const totalMaxMarks = subjects.reduce((sum, s) => sum + (Number(s.maxMarks) || 0), 0);
  const totalObtainedMarks = subjects.reduce((sum, s) => sum + (Number(s.obtainedMarks) || 0), 0);
  const percentage = totalMaxMarks > 0 ? Math.round((totalObtainedMarks / totalMaxMarks) * 10000) / 100 : 0;
  const allPassed = subjects.length > 0 && subjects.every(subjectPassed);
  const result = allPassed && percentage >= PASS_PERCENTAGE ? "Pass" : "Fail";
  return { totalMaxMarks, totalObtainedMarks, percentage, grade: result === "Fail" ? "F" : gradeFor(percentage), result };
}
