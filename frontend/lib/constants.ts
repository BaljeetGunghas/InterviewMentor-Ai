export const ROLES = [
  { value: "frontend",     label: "Frontend Developer" },
  { value: "backend",      label: "Backend Developer" },
  { value: "fullstack",    label: "Full Stack" },
  { value: "systemdesign", label: "System Design" },
  { value: "hr",           label: "HR & Behavioral" },
];

export const DIFFICULTIES = [
  { value: "easy",   label: "Easy",   color: "text-[#10B981] bg-emerald-950/60 border-emerald-700/40" },
  { value: "medium", label: "Medium", color: "text-[#F59E0B] bg-amber-950/60 border-amber-700/40" },
  { value: "hard",   label: "Hard",   color: "text-red-400 bg-red-950/60 border-red-700/40" },
];

export const QUESTION_COUNTS = [5, 10, 15];

export const ALL_ROLES    = [{ value: "", label: "All Roles" },        ...ROLES];
export const ALL_DIFFS    = [{ value: "", label: "All Difficulties" }, ...DIFFICULTIES];
