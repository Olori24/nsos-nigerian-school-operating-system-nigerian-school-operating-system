// Homework portal core logic. Pure functions shared by teacher, parent and
// pupil views. Homework and submissions persist as tenant scoped ops records,
// so no schema migration is needed.

export type HomeworkStatus = "open" | "closed" | "archived";
export type SubmissionStatus = "not_submitted" | "submitted" | "marked";

export type Homework = {
  id: string;
  classId: number;
  className: string;
  subjectId: number | null;
  subjectName: string;
  title: string;
  instructions: string;
  dueDate: string;
  maxScore: number;
  status: HomeworkStatus;
  createdAt: string;
  teacherName: string | null;
};

export type HomeworkSubmission = {
  id: string;
  homeworkId: string;
  studentId: number;
  studentName: string;
  answer: string | null;
  status: SubmissionStatus;
  submittedAt: string | null;
  late: boolean;
  score: number | null;
  feedback: string | null;
  markedAt: string | null;
  parentSeenAt: string | null;
};

export function lagosDateKey(now = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const get = (type: string) => parts.find(part => part.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

export function validateHomework(input: {
  title?: string;
  instructions?: string;
  dueDate?: string;
  maxScore?: number;
}): { ok: true; title: string; instructions: string; dueDate: string; maxScore: number } | { ok: false; error: string } {
  const title = String(input.title ?? "").trim();
  const instructions = String(input.instructions ?? "").trim();
  const dueDate = String(input.dueDate ?? "").trim();
  const maxScore = Number(input.maxScore ?? 10);
  if (title.length < 3) return { ok: false, error: "Give the homework a title of at least 3 characters." };
  if (instructions.length < 5) return { ok: false, error: "Write clear instructions so pupils and parents know what to do." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dueDate) || Number.isNaN(new Date(`${dueDate}T12:00:00Z`).getTime())) {
    return { ok: false, error: "Choose a valid due date." };
  }
  if (!Number.isFinite(maxScore) || maxScore < 1 || maxScore > 1000) {
    return { ok: false, error: "Maximum score must be between 1 and 1000." };
  }
  return { ok: true, title: title.slice(0, 200), instructions: instructions.slice(0, 4000), dueDate, maxScore };
}

export type HomeworkUrgency = "closed" | "overdue" | "due_today" | "due_soon" | "open";

export function homeworkUrgency(homework: Pick<Homework, "status" | "dueDate">, today = lagosDateKey()): HomeworkUrgency {
  if (homework.status !== "open") return "closed";
  if (homework.dueDate < today) return "overdue";
  if (homework.dueDate === today) return "due_today";
  const soon = new Date(`${today}T12:00:00Z`);
  soon.setUTCDate(soon.getUTCDate() + 2);
  if (homework.dueDate <= soon.toISOString().slice(0, 10)) return "due_soon";
  return "open";
}

export function urgencyLabel(urgency: HomeworkUrgency): string {
  return {
    closed: "Closed",
    overdue: "Overdue",
    due_today: "Due today",
    due_soon: "Due soon",
    open: "Open",
  }[urgency];
}

export function isLateSubmission(dueDate: string, submittedAt: string): boolean {
  return lagosDateKey(new Date(submittedAt)) > dueDate;
}

export type HomeworkSummary = {
  total: number;
  open: number;
  overdue: number;
  dueToday: number;
  submitted: number;
  marked: number;
  awaitingMarking: number;
  completionRate: number | null;
  averagePercent: number | null;
};

export function summariseHomework(
  homework: Homework[],
  submissions: HomeworkSubmission[],
  today = lagosDateKey(),
): HomeworkSummary {
  const active = homework.filter(item => item.status !== "archived");
  const relevant = submissions.filter(item => active.some(hw => hw.id === item.homeworkId));
  const submitted = relevant.filter(item => item.status === "submitted" || item.status === "marked");
  const marked = relevant.filter(item => item.status === "marked" && item.score !== null);
  const percents = marked.flatMap(item => {
    const hw = active.find(entry => entry.id === item.homeworkId);
    return hw && hw.maxScore > 0 ? [((item.score ?? 0) / hw.maxScore) * 100] : [];
  });
  return {
    total: active.length,
    open: active.filter(item => item.status === "open").length,
    overdue: active.filter(item => homeworkUrgency(item, today) === "overdue").length,
    dueToday: active.filter(item => homeworkUrgency(item, today) === "due_today").length,
    submitted: submitted.length,
    marked: marked.length,
    awaitingMarking: submitted.length - marked.length,
    completionRate: active.length ? Math.round((submitted.length / active.length) * 1000) / 10 : null,
    averagePercent: percents.length
      ? Math.round((percents.reduce((sum, value) => sum + value, 0) / percents.length) * 10) / 10
      : null,
  };
}

export type FamilyHomeworkItem = {
  homework: Homework;
  urgency: HomeworkUrgency;
  submission: HomeworkSubmission | null;
  stateLabel: string;
};

export type FamilyHomeworkChild = {
  studentId: number;
  name: string;
  className: string | null;
  items: FamilyHomeworkItem[];
  dueCount: number;
  overdueCount: number;
  markedCount: number;
  summaryText: string;
};

function stateLabel(item: FamilyHomeworkItem): string {
  if (item.submission?.status === "marked") {
    return `Marked ${item.submission.score} of ${item.homework.maxScore}`;
  }
  if (item.submission?.status === "submitted") {
    return item.submission.late ? "Submitted late, awaiting marking" : "Submitted, awaiting marking";
  }
  if (item.urgency === "overdue") return "Not submitted, overdue";
  if (item.urgency === "closed") return "Closed, not submitted";
  return "Not submitted yet";
}

// Builds the parent and pupil view from portal data. Only homework for the
// child class and that child submissions are included, so one family never
// sees another child work.
export function buildFamilyHomework(data: any, now = new Date()): FamilyHomeworkChild[] {
  const today = lagosDateKey(now);
  const students = data?.students ?? (data?.student ? [data.student] : []);
  const enrolments = data?.enrolments ?? data?.enrollments ?? [];
  const classes = data?.classes ?? [];
  const homework: Homework[] = (data?.homework ?? []).filter(
    (item: Homework) => item.status !== "archived",
  );
  const submissions: HomeworkSubmission[] = data?.homeworkSubmissions ?? [];

  return students.map((student: any) => {
    const name = `${student.firstName ?? ""} ${student.lastName ?? ""}`.trim() || "Linked learner";
    const enrolment = enrolments
      .filter((item: any) => item.studentId === student.id && item.status === "active")
      .sort((a: any, b: any) => Number(b.id) - Number(a.id))[0];
    const className = classes.find((item: any) => item.id === enrolment?.classId)?.name ?? null;
    const items: FamilyHomeworkItem[] = homework
      .filter(item => enrolment && item.classId === enrolment.classId)
      .map(item => {
        const submission =
          submissions.find(entry => entry.homeworkId === item.id && entry.studentId === student.id) ?? null;
        const entry: FamilyHomeworkItem = {
          homework: item,
          urgency: homeworkUrgency(item, today),
          submission,
          stateLabel: "",
        };
        entry.stateLabel = stateLabel(entry);
        return entry;
      })
      .sort((a, b) => {
        const rank = (entry: FamilyHomeworkItem) =>
          entry.submission?.status === "marked" ? 3 : entry.submission?.status === "submitted" ? 2 : entry.urgency === "overdue" ? 0 : 1;
        return rank(a) - rank(b) || a.homework.dueDate.localeCompare(b.homework.dueDate);
      });
    const dueCount = items.filter(
      item => item.homework.status === "open" && item.submission?.status !== "submitted" && item.submission?.status !== "marked",
    ).length;
    const overdueCount = items.filter(item => item.urgency === "overdue" && item.submission?.status !== "submitted" && item.submission?.status !== "marked").length;
    const markedCount = items.filter(item => item.submission?.status === "marked").length;
    const lines = [
      `Homework for ${name}${className ? `, ${className}` : ""}`,
      dueCount ? `${dueCount} homework still to do${overdueCount ? `, ${overdueCount} overdue` : ""}.` : "No homework waiting. Well done.",
      ...items.slice(0, 8).map(
        item => `${item.homework.subjectName}: ${item.homework.title}, due ${item.homework.dueDate}. ${item.stateLabel}.`,
      ),
    ];
    return {
      studentId: Number(student.id),
      name,
      className,
      items,
      dueCount,
      overdueCount,
      markedCount,
      summaryText: lines.join("\n"),
    };
  });
}
