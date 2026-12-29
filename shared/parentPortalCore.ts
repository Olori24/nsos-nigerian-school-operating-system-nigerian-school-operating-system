export type ParentPortalAction = {
  id: string;
  tone: "urgent" | "attention" | "good" | "info";
  title: string;
  detail: string;
};

export type ParentPortalLesson = {
  id: number;
  subjectName: string;
  startsAt: string;
  endsAt: string;
  room: string | null;
  dayOfWeek: string;
};

export type ParentPortalChild = {
  studentId: number;
  name: string;
  admissionNo: string | null;
  className: string | null;
  todayStatus: string | null;
  attendanceRate30: number | null;
  attendanceRecords30: number;
  absent30: number;
  lastAttendanceDate: string | null;
  lessonsToday: ParentPortalLesson[];
  nextLesson: ParentPortalLesson | null;
  firstLessonTomorrow: ParentPortalLesson | null;
  feeBalance: number;
  overdueAmount: number;
  overdueCount: number;
  nextDue: { invoiceNo: string; amount: number; dueDate: string | null } | null;
  latestReceipt: { receiptNo: string; amount: number; paidOn: string; method: string } | null;
  latestResult: {
    average: number | null;
    cumulativeAverage: number | null;
    cumulativePosition: number | null;
    cumulativeTerms: number;
    position: number | null;
    publishedAt: string | null;
    strongestSubject: string | null;
    strongestScore: number | null;
    weakestSubject: string | null;
    weakestScore: number | null;
  } | null;
  promotionOutcome: {
    finalDecision: string;
    nextSessionName: string | null;
    targetClassName: string | null;
    approvedAt: string | null;
  } | null;
  graduationOutcome: {
    finalDecision: string;
    sessionName: string | null;
    nextSessionName: string | null;
    className: string | null;
    certificateReference: string | null;
    certificateReady: boolean;
    graduationYear: number | null;
    approvedAt: string | null;
  } | null;
  actions: ParentPortalAction[];
  summaryText: string;
};

export type ParentPortalValue = {
  dateLabel: string;
  weekday: string;
  children: ParentPortalChild[];
  totals: {
    children: number;
    presentToday: number;
    absentToday: number;
    notMarkedToday: number;
    feeBalance: number;
    overdueAmount: number;
    actions: number;
  };
};

const WEEKDAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

function dateKey(value: unknown): string | null {
  if (!value) return null;
  if (typeof value === "string") return value.slice(0, 10);
  const parsed = new Date(value as string);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString().slice(0, 10);
}

function lagosParts(now: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "long",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (type: string) => parts.find(part => part.type === type)?.value ?? "";
  const weekday = get("weekday").toLowerCase();
  return {
    date: `${get("year")}-${get("month")}-${get("day")}`,
    weekday,
    time: `${get("hour")}:${get("minute")}`,
    label: new Intl.DateTimeFormat("en-NG", {
      timeZone: "Africa/Lagos",
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(now),
  };
}

function addDays(date: string, days: number) {
  const parsed = new Date(`${date}T12:00:00Z`);
  parsed.setUTCDate(parsed.getUTCDate() + days);
  return parsed.toISOString().slice(0, 10);
}

function money(value: number) {
  return new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(value);
}

function round1(value: number) {
  return Math.round(value * 10) / 10;
}

export function buildParentPortalValue(data: any, now = new Date()): ParentPortalValue {
  const lagos = lagosParts(now);
  const students = data?.students ?? (data?.student ? [data.student] : []);
  const enrolments = data?.enrolments ?? data?.enrollments ?? [];
  const classes = data?.classes ?? [];
  const timetable = data?.timetable ?? [];
  const attendance = data?.attendance ?? [];
  const invoices = data?.invoices ?? [];
  const payments = data?.payments ?? [];
  const reportCards = data?.reportCards ?? [];
  const promotions = data?.promotions ?? [];
  const graduations = data?.graduations ?? [];
  const tomorrowWeekday = WEEKDAYS[(WEEKDAYS.indexOf(lagos.weekday) + 1) % 7];
  const thirtyDaysAgo = addDays(lagos.date, -29);

  const children: ParentPortalChild[] = students.map((student: any) => {
    const name = `${student.firstName ?? ""} ${student.lastName ?? ""}`.trim() || "Linked learner";
    const enrolment = enrolments
      .filter((item: any) => item.studentId === student.id && item.status === "active")
      .sort((a: any, b: any) => Number(b.id) - Number(a.id))[0];
    const classRow = classes.find((item: any) => item.id === enrolment?.classId);
    const className = classRow?.name ?? enrolment?.className ?? null;

    const ownAttendance = attendance
      .filter((item: any) => item.studentId === student.id)
      .sort((a: any, b: any) => String(dateKey(b.attendanceDate)).localeCompare(String(dateKey(a.attendanceDate))));
    const today = ownAttendance.find((item: any) => dateKey(item.attendanceDate) === lagos.date);
    const recent = ownAttendance.filter((item: any) => {
      const key = dateKey(item.attendanceDate);
      return key !== null && key >= thirtyDaysAgo && key <= lagos.date;
    });
    const attended = recent.filter((item: any) => item.status === "present" || item.status === "late").length;
    const attendanceRate30 = recent.length ? round1((attended / recent.length) * 100) : null;
    const absent30 = recent.filter((item: any) => item.status === "absent").length;

    const classLessons = timetable
      .filter((item: any) => enrolment && item.classId === enrolment.classId)
      .map((item: any): ParentPortalLesson => ({
        id: Number(item.id),
        subjectName: item.subjectName ?? item.subject ?? "Lesson",
        startsAt: String(item.startsAt ?? ""),
        endsAt: String(item.endsAt ?? ""),
        room: item.room ?? null,
        dayOfWeek: String(item.dayOfWeek ?? ""),
      }))
      .sort((a: ParentPortalLesson, b: ParentPortalLesson) => a.startsAt.localeCompare(b.startsAt));
    const lessonsToday = classLessons.filter((item: ParentPortalLesson) => item.dayOfWeek === lagos.weekday);
    const nextLesson = lessonsToday.find((item: ParentPortalLesson) => item.endsAt > lagos.time) ?? null;
    const firstLessonTomorrow = classLessons.find((item: ParentPortalLesson) => item.dayOfWeek === tomorrowWeekday) ?? null;

    const visibleInvoices = invoices.filter(
      (item: any) => item.studentId === student.id && !["draft", "void"].includes(String(item.status)),
    );
    const outstanding = visibleInvoices
      .map((item: any) => ({ ...item, outstanding: Math.max(0, Number(item.total ?? 0) - Number(item.amountPaid ?? 0)) }))
      .filter((item: any) => item.outstanding > 0);
    const feeBalance = outstanding.reduce((sum: number, item: any) => sum + item.outstanding, 0);
    const overdue = outstanding.filter((item: any) => {
      const due = dateKey(item.dueDate);
      return item.status === "overdue" || (due !== null && due < lagos.date);
    });
    const overdueAmount = overdue.reduce((sum: number, item: any) => sum + item.outstanding, 0);
    const nextDueRow = [...outstanding].sort((a: any, b: any) =>
      String(dateKey(a.dueDate) ?? "9999-12-31").localeCompare(String(dateKey(b.dueDate) ?? "9999-12-31")),
    )[0];
    const invoiceIds = new Set(visibleInvoices.map((item: any) => item.id));
    const latestPayment = payments
      .filter((item: any) => invoiceIds.has(item.invoiceId))
      .sort((a: any, b: any) => String(dateKey(b.paidOn)).localeCompare(String(dateKey(a.paidOn))))[0];

    const latestCard = reportCards
      .filter((item: any) => item.studentId === student.id)
      .sort((a: any, b: any) => String(dateKey(b.publishedAt) ?? "").localeCompare(String(dateKey(a.publishedAt) ?? "")))[0];
    let latestResult: ParentPortalChild["latestResult"] = null;
    if (latestCard) {
      const subjectTotals = new Map<string, number>();
      for (const entry of latestCard.entries ?? []) {
        const subject = entry.subject ?? null;
        const total = entry.subjectTotal ?? entry.percentage ?? null;
        if (subject && total !== null && total !== undefined && Number.isFinite(Number(total))) {
          subjectTotals.set(subject, Number(total));
        }
      }
      const ranked = Array.from(subjectTotals.entries()).sort((a, b) => b[1] - a[1]);
      latestResult = {
        average: latestCard.average === null || latestCard.average === undefined ? null : Number(latestCard.average),
        cumulativeAverage: latestCard.cumulativeAverage === null || latestCard.cumulativeAverage === undefined ? null : Number(latestCard.cumulativeAverage),
        cumulativePosition: latestCard.cumulativePosition ?? latestCard.cumulative?.position ?? null,
        cumulativeTerms: Number(latestCard.cumulative?.termsCounted ?? 0),
        position: latestCard.position ?? null,
        publishedAt: dateKey(latestCard.publishedAt),
        strongestSubject: ranked[0]?.[0] ?? null,
        strongestScore: ranked[0] ? round1(ranked[0][1]) : null,
        weakestSubject: ranked.length > 1 ? ranked[ranked.length - 1][0] : null,
        weakestScore: ranked.length > 1 ? round1(ranked[ranked.length - 1][1]) : null,
      };
    }

    const promotionRow = promotions
      .filter((item: any) => item.studentId === student.id && item.status === "approved")
      .sort((a: any, b: any) => String(b.approvedAt ?? "").localeCompare(String(a.approvedAt ?? "")))[0];
    const promotionOutcome = promotionRow ? {
      finalDecision: String(promotionRow.finalDecision ?? ""),
      nextSessionName: promotionRow.nextSessionName ?? null,
      targetClassName: promotionRow.targetClassName ?? null,
      approvedAt: dateKey(promotionRow.approvedAt),
    } : null;
    const graduationRow = graduations
      .filter((item: any) => item.studentId === student.id && item.status === "approved")
      .sort((a: any, b: any) => String(b.approvedAt ?? "").localeCompare(String(a.approvedAt ?? "")))[0];
    const graduationOutcome = graduationRow ? {
      finalDecision: String(graduationRow.finalDecision ?? ""),
      sessionName: graduationRow.sessionName ?? null,
      nextSessionName: graduationRow.nextSessionName ?? null,
      className: graduationRow.className ?? null,
      certificateReference: graduationRow.certificateReference ?? null,
      certificateReady: Boolean(graduationRow.certificateReady),
      graduationYear: graduationRow.graduationYear ?? null,
      approvedAt: dateKey(graduationRow.approvedAt),
    } : null;

    const actions: ParentPortalAction[] = [];
    if (today?.status === "absent") {
      actions.push({ id: "absent-today", tone: "urgent", title: `${name} is marked absent today`, detail: "Contact the school office if this is not expected." });
    }
    if (overdue.length) {
      actions.push({ id: "fees-overdue", tone: "urgent", title: `${money(overdueAmount)} in fees is overdue`, detail: `${overdue.length} invoice${overdue.length === 1 ? "" : "s"} past the due date. Pay or agree a plan with the school.` });
    } else if (nextDueRow) {
      const due = dateKey(nextDueRow.dueDate);
      if (due && due <= addDays(lagos.date, 7)) {
        actions.push({ id: "fees-due-soon", tone: "attention", title: `${money(nextDueRow.outstanding)} is due soon`, detail: `Invoice ${nextDueRow.invoiceNo} is due ${due}.` });
      }
    }
    if (latestResult?.publishedAt && latestResult.publishedAt >= addDays(lagos.date, -14)) {
      actions.push({ id: "result-published", tone: "good", title: "A published result is ready", detail: latestResult.average !== null ? `Latest average is ${latestResult.average}%. Review the subject detail below.` : "Review the published result below." });
    }
    if (attendanceRate30 !== null && recent.length >= 5 && attendanceRate30 < 85) {
      actions.push({ id: "attendance-low", tone: "attention", title: `Attendance is ${attendanceRate30}% in the last 30 days`, detail: `${absent30} absent day${absent30 === 1 ? "" : "s"} on record. Speak with the class teacher if support is needed.` });
    }
    if (!today && !["saturday", "sunday"].includes(lagos.weekday)) {
      actions.push({ id: "register-pending", tone: "info", title: "Today register is not marked yet", detail: "This updates when the school records attendance. It does not mean your child is absent." });
    }
    if (enrolment && classLessons.length === 0) {
      actions.push({ id: "timetable-missing", tone: "info", title: "No timetable shared yet", detail: "Lessons will appear here when the school publishes the class timetable." });
    }
    if (!actions.length) {
      actions.push({ id: "all-clear", tone: "good", title: "Nothing needs your attention", detail: "Attendance, fees and published results are up to date on this record." });
    }

    const summaryLines = [
      `${name}${className ? `, ${className}` : ""}`,
      `Today: ${today ? String(today.status) : "register not marked yet"}.`,
      attendanceRate30 !== null ? `Attendance last 30 days: ${attendanceRate30}% from ${recent.length} records.` : "Attendance: no records in the last 30 days.",
      lessonsToday.length ? `Lessons today: ${lessonsToday.map((item: ParentPortalLesson) => `${item.startsAt} ${item.subjectName}`).join(", ")}.` : "Lessons today: none shared for today.",
      feeBalance > 0 ? `Fee balance: ${money(feeBalance)}${overdueAmount > 0 ? `, overdue ${money(overdueAmount)}` : ""}.` : "Fee balance: clear on issued invoices.",
      graduationOutcome ? `Approved graduation outcome: ${graduationOutcome.finalDecision === "graduate" ? `graduated from ${graduationOutcome.className ?? className ?? "the final year class"}${graduationOutcome.graduationYear ? ` in ${graduationOutcome.graduationYear}` : ""}, certificate ${graduationOutcome.certificateReady ? `ready, reference ${graduationOutcome.certificateReference ?? "recorded by the school"}` : "withheld until fee clearance"}` : `repeating ${graduationOutcome.className ?? className ?? "the final year class"}${graduationOutcome.nextSessionName ? ` in ${graduationOutcome.nextSessionName}` : ""}`}.` : "Approved graduation outcome: not shared yet.",
      promotionOutcome ? `Approved promotion outcome: ${promotionOutcome.finalDecision === "promote" ? `promoted to ${promotionOutcome.targetClassName ?? "the next class"}` : `repeating ${promotionOutcome.targetClassName ?? className ?? "the current class"}`}${promotionOutcome.nextSessionName ? ` in ${promotionOutcome.nextSessionName}` : ""}.` : "Approved promotion outcome: not shared yet.",
      latestResult ? `Latest published result: ${latestResult.average !== null ? `${latestResult.average}% term average` : "average not recorded"}${latestResult.cumulativeAverage !== null ? `, ${latestResult.cumulativeAverage}% cumulative average from ${latestResult.cumulativeTerms} term${latestResult.cumulativeTerms === 1 ? "" : "s"}` : ""}${latestResult.strongestSubject ? `, strongest ${latestResult.strongestSubject}` : ""}${latestResult.weakestSubject ? `, needs support in ${latestResult.weakestSubject}` : ""}.` : "Latest published result: none yet.",
    ];

    return {
      studentId: Number(student.id),
      name,
      admissionNo: student.admissionNo ?? null,
      className,
      todayStatus: today?.status ?? null,
      attendanceRate30,
      attendanceRecords30: recent.length,
      absent30,
      lastAttendanceDate: dateKey(ownAttendance[0]?.attendanceDate),
      lessonsToday,
      nextLesson,
      firstLessonTomorrow,
      feeBalance,
      overdueAmount,
      overdueCount: overdue.length,
      nextDue: nextDueRow ? { invoiceNo: String(nextDueRow.invoiceNo), amount: nextDueRow.outstanding, dueDate: dateKey(nextDueRow.dueDate) } : null,
      latestReceipt: latestPayment ? { receiptNo: String(latestPayment.receiptNo), amount: Number(latestPayment.amount ?? 0), paidOn: dateKey(latestPayment.paidOn) ?? "", method: String(latestPayment.method ?? "").replaceAll("_", " ") } : null,
      latestResult,
      promotionOutcome,
      graduationOutcome,
      actions,
      summaryText: summaryLines.join("\n"),
    };
  });

  return {
    dateLabel: lagos.label,
    weekday: lagos.weekday,
    children,
    totals: {
      children: children.length,
      presentToday: children.filter(child => child.todayStatus === "present" || child.todayStatus === "late").length,
      absentToday: children.filter(child => child.todayStatus === "absent").length,
      notMarkedToday: children.filter(child => !child.todayStatus).length,
      feeBalance: children.reduce((sum, child) => sum + child.feeBalance, 0),
      overdueAmount: children.reduce((sum, child) => sum + child.overdueAmount, 0),
      actions: children.reduce((sum, child) => sum + child.actions.filter(action => action.tone === "urgent" || action.tone === "attention").length, 0),
    },
  };
}
