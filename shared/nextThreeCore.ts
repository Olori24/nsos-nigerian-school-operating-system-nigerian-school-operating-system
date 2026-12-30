export type StepStatus = "done" | "todo" | "attention";
export type GuidedStep = { id: string; title: string; detail: string; status: StepStatus; view: string };

const dayMs = 86_400_000;
const asDate = (value: unknown) => {
  const date = value instanceof Date ? value : new Date(String(value ?? ""));
  return Number.isNaN(date.getTime()) ? null : date;
};
const isoDay = (date: Date) => date.toISOString().slice(0, 10);
const money = (value: unknown) => {
  const number = Number(value ?? 0);
  return Number.isFinite(number) ? number : 0;
};

export function suggestedNextTerm(terms: any[] = []) {
  const sorted = [...terms].sort((a, b) => String(a.startsOn).localeCompare(String(b.startsOn)));
  const current = sorted.find(term => term.isCurrent) ?? sorted[sorted.length - 1];
  if (!current) return null;
  const future = sorted.find(term => String(term.startsOn) > String(current.endsOn) && term.id !== current.id);
  if (future) return { existing: future, name: future.name, startsOn: isoDay(asDate(future.startsOn)!), endsOn: isoDay(asDate(future.endsOn)!), sessionId: future.sessionId };
  const end = asDate(current.endsOn) ?? new Date();
  const start = new Date(end.getTime() + 14 * dayMs);
  const nextEnd = new Date(start.getTime() + 84 * dayMs);
  const match = String(current.name).match(/^(.*?)(\d+)\s*$/);
  const name = match ? `${match[1]}${Number(match[2]) + 1}` : "Next term";
  return { existing: null, name, startsOn: isoDay(start), endsOn: isoDay(nextEnd), sessionId: current.sessionId };
}

export function termRolloverPlan(input: { sessions?: any[]; terms?: any[]; classes?: any[]; invoices?: any[]; publications?: any[]; timetable?: any[] }) {
  const terms = input.terms ?? [];
  const current = terms.find(term => term.isCurrent) ?? [...terms].sort((a, b) => String(b.startsOn).localeCompare(String(a.startsOn)))[0];
  const suggestion = suggestedNextTerm(terms);
  const published = (input.publications ?? []).filter(item => item.status === "published" && (!current || item.termId === current.id)).length;
  const outstandingInvoices = (input.invoices ?? []).filter(item => !["paid", "void", "draft"].includes(item.status) && money(item.total) > money(item.amountPaid));
  const carryBalance = outstandingInvoices.reduce((sum, item) => sum + money(item.total) - money(item.amountPaid), 0);
  const activeClasses = (input.classes ?? []).filter(item => item.status !== "archived").length;
  const timetableEntries = (input.timetable ?? []).length;
  const steps: GuidedStep[] = [
    { id: "current-term", title: "Confirm the term you are closing", detail: current ? `${current.name} is the current term.` : "No current term is set yet. Create the session and term first.", status: current ? "done" : "attention", view: "academics" },
    { id: "results", title: "Publish results before rollover", detail: published ? `${published} class result set${published === 1 ? "" : "s"} published for this term.` : "No published results found for this term. Publish, or record why results are not ready.", status: published ? "done" : "attention", view: "results" },
    { id: "balances", title: "Carry fee balances forward", detail: outstandingInvoices.length ? `${outstandingInvoices.length} open invoice${outstandingInvoices.length === 1 ? "" : "s"} carry NGN ${Math.round(carryBalance).toLocaleString("en-NG")} into the next term. Balances stay on the pupil record.` : "No open balances to carry forward.", status: outstandingInvoices.length ? "attention" : "done", view: "finance" },
    { id: "next-term", title: "Open the next term", detail: suggestion?.existing ? `${suggestion.name} already exists and is ready.` : suggestion ? `Create ${suggestion.name} from the form below. Dates are a starting point, edit them to match your calendar.` : "Create a session and term first.", status: suggestion?.existing ? "done" : "todo", view: "academics" },
    { id: "classes", title: "Check classes for the new term", detail: activeClasses ? `${activeClasses} active class${activeClasses === 1 ? "" : "es"} will continue. Promote pupils from Results when the session changes.` : "No active classes yet. Create classes before pupils return.", status: activeClasses ? "done" : "attention", view: "academics" },
    { id: "timetable", title: "Review the timetable", detail: timetableEntries ? `${timetableEntries} timetable entr${timetableEntries === 1 ? "y" : "ies"} on record. Copy by editing only what changed.` : "No timetable entries yet. Add the new term timetable before resumption.", status: timetableEntries ? "done" : "todo", view: "academics" },
  ];
  return { currentTerm: current ?? null, suggestion, carryBalance, openInvoices: outstandingInvoices.length, publishedSets: published, steps, doneCount: steps.filter(step => step.status === "done").length };
}

export function admissionsFunnelCompletion(applications: any[] = [], classes: any[] = [], now = new Date()) {
  const counts = { submitted: 0, under_review: 0, accepted: 0, declined: 0, enrolled: 0 } as Record<string, number>;
  for (const item of applications) if (item.status in counts) counts[item.status] += 1;
  const total = applications.length;
  const decided = counts.accepted + counts.declined + counts.enrolled;
  const followUp = applications
    .filter(item => ["submitted", "under_review", "accepted"].includes(item.status))
    .map(item => ({ ...item, daysWaiting: Math.max(0, Math.floor((now.getTime() - (asDate(item.submittedAt)?.getTime() ?? now.getTime())) / dayMs)) }))
    .filter(item => item.daysWaiting >= 3)
    .sort((a, b) => b.daysWaiting - a.daysWaiting);
  const classRows = classes.filter(item => item.status !== "archived").map(cls => {
    const demand = applications.filter(item => item.applyingForClassId === cls.id && item.status !== "declined");
    const accepted = demand.filter(item => ["accepted", "enrolled"].includes(item.status)).length;
    const capacity = Number(cls.capacity ?? 0) || null;
    const overCapacity = capacity ? Math.max(0, demand.length - capacity) : 0;
    return { classId: cls.id, className: cls.name, capacity, demand: demand.length, accepted, waiting: demand.length - accepted, overCapacity };
  }).filter(row => row.demand > 0).sort((a, b) => b.overCapacity - a.overCapacity || b.demand - a.demand);
  const waitlist = classRows.flatMap(row => {
    if (!row.capacity || row.demand <= row.capacity) return [];
    return applications
      .filter(item => item.applyingForClassId === row.classId && ["submitted", "under_review"].includes(item.status))
      .sort((a, b) => String(a.submittedAt).localeCompare(String(b.submittedAt)))
      .slice(Math.max(0, row.capacity - row.accepted))
      .map(item => ({ ...item, className: row.className }));
  });
  return {
    total, counts, decided,
    acceptanceRate: decided ? Math.round(((counts.accepted + counts.enrolled) / decided) * 100) : 0,
    enrolmentRate: counts.accepted + counts.enrolled ? Math.round((counts.enrolled / (counts.accepted + counts.enrolled)) * 100) : 0,
    stages: [
      { id: "enquiry", label: "New applications", value: counts.submitted },
      { id: "review", label: "Under review", value: counts.under_review },
      { id: "accepted", label: "Accepted, enrol next", value: counts.accepted },
      { id: "enrolled", label: "Enrolled", value: counts.enrolled },
      { id: "declined", label: "Declined", value: counts.declined },
    ],
    followUp, classRows, waitlist,
  };
}

export function onboardingChecklist(input: { students?: any[]; classes?: any[]; terms?: any[]; sessions?: any[]; staff?: any[]; feeStructures?: any[]; invoices?: any[]; publications?: any[]; subjects?: any[] }) {
  const steps: GuidedStep[] = [
    { id: "session-term", title: "Set session and term", detail: input.sessions?.length && input.terms?.length ? "Session and term are on record." : "Create the current session, then the current term.", status: input.sessions?.length && input.terms?.length ? "done" : "todo", view: "academics" },
    { id: "classes", title: "Create classes and subjects", detail: input.classes?.length ? `${input.classes.length} class${input.classes.length === 1 ? "" : "es"} and ${input.subjects?.length ?? 0} subjects on record.` : "Add your classes first, then subjects for each level.", status: input.classes?.length ? "done" : "todo", view: "academics" },
    { id: "pupils", title: "Import or add pupils", detail: input.students?.length ? `${input.students.length} pupil record${input.students.length === 1 ? "" : "s"} in School OS.` : "Import one spreadsheet of pupils and parents, preview before saving.", status: input.students?.length ? "done" : "todo", view: "students" },
    { id: "fees", title: "Set fees for the term", detail: input.feeStructures?.length ? `${input.feeStructures.length} fee item${input.feeStructures.length === 1 ? "" : "s"} set. Issue invoices when ready.` : "Set term fees by class so invoices can be issued in one pass.", status: input.feeStructures?.length ? "done" : "todo", view: "finance" },
    { id: "staff", title: "Invite teachers and office staff", detail: input.staff?.length ? `${input.staff.length} staff record${input.staff.length === 1 ? "" : "s"} on file.` : "Add staff so registers, scores and homework have owners.", status: input.staff?.length ? "done" : "todo", view: "staff" },
    { id: "results", title: "Publish your first results", detail: input.publications?.some(item => item.status === "published") ? "Results have been published to families." : "Enter scores, run readiness checks, then publish to parents.", status: input.publications?.some(item => item.status === "published") ? "done" : "todo", view: "results" },
  ];
  const doneCount = steps.filter(step => step.status === "done").length;
  return { steps, doneCount, percent: Math.round((doneCount / steps.length) * 100), next: steps.find(step => step.status !== "done") ?? null };
}
