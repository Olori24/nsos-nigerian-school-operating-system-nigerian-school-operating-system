// Phase 2 Teacher Copilot. Deterministic templates from real class data.
// No model call, no cost, and no invented pupil facts: every number or
// subject named in a draft comes from the snapshot the server passes in,
// and missing data is stated plainly for the teacher to fill in.
// Drafts are never saved by these helpers. The teacher edits and approves.

export type SchemeRowInput = { weekNo: number; topic: string; objectives?: string | null; resources?: string | null; reviewStatus?: string };
export type ClassSnapshot = {
  className: string;
  subjectName: string;
  termName?: string | null;
  pupilCount: number;
  schemeRows: SchemeRowInput[];
  assessedPupils: number;
  assessmentCount: number;
  averagePercent: number | null;
  attendanceRate: number | null;
  attendanceRecords: number;
};
export type PupilCommentInput = {
  studentId: number;
  firstName: string;
  lastName: string;
  averagePercent: number | null;
  assessedCount: number;
  attendanceRate: number | null;
  attendanceRecords: number;
  strongestSubject?: string | null;
  weakestSubject?: string | null;
};

const clean = (v: unknown, max = 300) => String(v ?? "").trim().replace(/\s+/g, " ").replace(/[—–]/g, "-").slice(0, max);
const round1 = (n: number) => Math.round(n * 10) / 10;
export const percent = (score: number, maximum: number) => (maximum > 0 ? round1((score / maximum) * 100) : null);

export function splitObjectives(raw?: string | null): string[] {
  return clean(raw, 2000).split(/[;\n•·]|(?<=\.)\s+/).map(s => clean(s.replace(/^[-*\d.)\s]+/, ""), 220)).filter(s => s.length > 3).slice(0, 6);
}

export function classInsight(snapshot: ClassSnapshot) {
  const warnings: string[] = [];
  if (!snapshot.schemeRows.length) warnings.push("No scheme of work rows found for this class, subject and term. Type the topic yourself or import the scheme first.");
  if (!snapshot.pupilCount) warnings.push("No active pupils are enrolled in this class yet, so class size is unknown.");
  if (snapshot.averagePercent === null) warnings.push("No assessed scores found yet, so the draft cannot use class performance. It uses the standard pace.");
  if (snapshot.attendanceRate === null) warnings.push("No attendance records found for this class yet.");
  const pace = snapshot.averagePercent === null ? "standard" : snapshot.averagePercent < 50 ? "support" : snapshot.averagePercent >= 75 ? "stretch" : "standard";
  return {
    pace: pace as "support" | "standard" | "stretch",
    evidence: [
      `${snapshot.pupilCount} active pupils in ${snapshot.className}`,
      `${snapshot.schemeRows.length} scheme rows for ${snapshot.subjectName}${snapshot.termName ? ` in ${snapshot.termName}` : ""}`,
      snapshot.averagePercent === null ? "No assessed scores yet" : `Class average ${snapshot.averagePercent}% from ${snapshot.assessmentCount} assessments, ${snapshot.assessedPupils} pupils assessed`,
      snapshot.attendanceRate === null ? "No attendance records yet" : `Attendance ${snapshot.attendanceRate}% from ${snapshot.attendanceRecords} records`,
    ],
    warnings,
  };
}

export function buildLessonNote(input: {
  snapshot: ClassSnapshot;
  weekNo: number;
  topic?: string;
  objectives?: string;
  resources?: string;
  durationMinutes?: number;
}) {
  const s = input.snapshot;
  const row = s.schemeRows.find(r => r.weekNo === input.weekNo) ?? null;
  const topic = clean(input.topic || row?.topic, 255);
  if (!topic) throw new Error("Give a topic, or pick a week that has a scheme of work row.");
  const previous = [...s.schemeRows].filter(r => r.weekNo < input.weekNo).sort((a, b) => b.weekNo - a.weekNo)[0] ?? null;
  const next = [...s.schemeRows].filter(r => r.weekNo > input.weekNo).sort((a, b) => a.weekNo - b.weekNo)[0] ?? null;
  const insight = classInsight(s);
  const duration = Math.max(20, Math.min(120, Math.round(input.durationMinutes ?? 40)));
  const intro = Math.max(3, Math.round(duration * 0.12));
  const teach = Math.max(8, Math.round(duration * 0.38));
  const guided = Math.max(5, Math.round(duration * 0.25));
  const independent = Math.max(4, duration - intro - teach - guided - 5);
  const objectives = splitObjectives(input.objectives || row?.objectives);
  const finalObjectives = objectives.length ? objectives : [
    `Explain the key ideas in ${topic} in their own words`,
    `Give at least two correct examples linked to ${topic}`,
    `Answer questions on ${topic} without help by the end of the lesson`,
  ];
  const resources = clean(input.resources || row?.resources, 500) || "Board, markers, pupils notebooks, and any textbook or chart your school already has for this topic. Add real materials before teaching.";
  const supportLine = insight.pace === "support"
    ? `Class average is ${s.averagePercent}%, so slow the pace: teach one idea at a time, check with a quick question after each idea, and pair pupils who are stuck with a confident partner.`
    : insight.pace === "stretch"
      ? `Class average is ${s.averagePercent}%, so keep the pace brisk and add the stretch task below for pupils who finish early.`
      : s.averagePercent === null
        ? "No assessed scores yet, so use the exit ticket below to find out where the class is before the next lesson."
        : `Class average is ${s.averagePercent}%, so teach at the standard pace and watch the pupils who needed help in the last assessment.`;
  const lines = [
    `LESSON NOTE DRAFT: ${s.subjectName}, ${s.className}${s.termName ? `, ${s.termName}` : ""}, Week ${input.weekNo}`,
    `Topic: ${topic}`,
    `Duration: ${duration} minutes. Class size on record: ${s.pupilCount || "not recorded yet"}.`,
    "",
    "Previous knowledge",
    previous ? `Last scheme topic was Week ${previous.weekNo}: ${clean(previous.topic, 255)}. Start by asking two questions from that topic before teaching the new one.` : "No earlier scheme row is on record. Start by asking what pupils already know about this topic and note the gaps.",
    "",
    "Objectives. By the end of the lesson, pupils should be able to:",
    ...finalObjectives.map((o, i) => `${i + 1}. ${o}`),
    objectives.length ? "(Objectives taken from your scheme of work. Edit them if they are not right.)" : "(Draft objectives written from the topic. Edit them to match your scheme before saving.)",
    "",
    `Materials: ${resources}`,
    "",
    `Introduction (${intro} minutes)`,
    `1. Greet the class and state the topic plainly: today we are learning about ${topic}.`,
    "2. Ask two short questions to check previous knowledge. Take answers from different parts of the class, not only the front row.",
    "3. Tell pupils exactly what they must be able to do by the end, using the objectives above.",
    "",
    `Presentation (${teach} minutes)`,
    `1. Teach the first key idea in ${topic}. Write the key words on the board and have pupils copy them.`,
    "2. Work one example slowly, thinking aloud, then ask a pupil to explain the same step back to the class.",
    "3. Teach the second key idea the same way. Stop and check understanding before moving on.",
    "4. Common mistake to watch for: pupils copying the example without understanding it. Ask why, not only what.",
    supportLine,
    "",
    `Guided practice (${guided} minutes)`,
    "1. Pupils work in pairs on two questions from the board. Walk round, read their work, and correct mistakes on the spot.",
    "2. Bring the class back and solve one question together, using a pupil answer where possible.",
    "",
    `Independent practice (${independent} minutes)`,
    "1. Every pupil answers three questions alone in their notebook. No copying: this is your evidence of learning.",
    insight.pace === "stretch" ? "2. Stretch task for fast finishers: write one harder question on this topic and swap with a partner." : "2. Support task for pupils who are stuck: give the first step as a hint and let them finish it.",
    "",
    "Exit ticket (5 minutes). Collect answers before pupils leave:",
    `1. In one sentence, what is the main idea of ${topic}?`,
    "2. Give one example and explain why it fits.",
    "3. What part is still not clear to you?",
    "",
    "Homework",
    next ? `Read ahead on next week, Week ${next.weekNo}: ${clean(next.topic, 255)}, and write two questions about it. Plus finish any classwork not completed.` : `Write five sentences about ${topic} using the key words from the board. Plus finish any classwork not completed.`,
    "",
    "Teacher reflection after the lesson (fill in yourself)",
    "- Which objective did most pupils meet? Which one needs reteaching?",
    "- Which pupils need extra help next lesson? Write their names here.",
    "- What will you change next time?",
    "",
    "Evidence used for this draft",
    ...insight.evidence.map(e => `- ${e}`),
    ...(insight.warnings.length ? ["", "Gaps you should fix", ...insight.warnings.map(w => `- ${w}`)] : []),
    "",
    "Draft only. Edit it, then approve before saving. Nothing here was sent to parents or pupils.",
  ];
  return { topic, weekNo: input.weekNo, durationMinutes: duration, objectives: finalObjectives, resources, pace: insight.pace, evidence: insight.evidence, warnings: insight.warnings, body: lines.join("\n") };
}

export function buildSchemeDraft(input: { snapshot: ClassSnapshot; topics: string[]; startWeek?: number; weeks?: number }) {
  const s = input.snapshot;
  const typed = input.topics.map(t => clean(t, 255)).filter(Boolean).slice(0, 20);
  const source = typed.length ? typed : [...s.schemeRows].sort((a, b) => a.weekNo - b.weekNo).map(r => clean(r.topic, 255));
  if (!source.length) throw new Error("Type the topics, one per line, or import a scheme of work first. The copilot will not invent your curriculum.");
  const startWeek = Math.max(1, Math.min(20, Math.round(input.startWeek ?? 1)));
  const rows = source.slice(0, Math.max(1, Math.min(20, input.weeks ?? source.length))).map((topic, i) => {
    const weekNo = startWeek + i;
    const existing = s.schemeRows.find(r => clean(r.topic, 255).toLowerCase() === topic.toLowerCase());
    const checkpoint = (i + 1) % 4 === 0 || i === source.length - 1;
    return {
      weekNo,
      topic,
      objectives: existing?.objectives ? splitObjectives(existing.objectives).join("; ") : `Pupils explain the key ideas in ${topic}, give examples, and answer questions on it without help.`,
      resources: clean(existing?.resources, 300) || "Board, notebooks, and school textbook or chart for this topic. Confirm real materials.",
      assessment: checkpoint ? "Checkpoint: short class test or exit ticket covering the last topics. Record scores in School OS." : "Exit ticket at the end of the lesson. Note pupils who need help.",
      fromScheme: Boolean(existing),
    };
  });
  const insight = classInsight(s);
  const body = [
    `SCHEME OF WORK DRAFT: ${s.subjectName}, ${s.className}${s.termName ? `, ${s.termName}` : ""}`,
    typed.length ? "Built from the topics you typed. No topic was invented." : "Built from your scheme rows already in School OS, cleaned into week order.",
    "",
    ...rows.flatMap(r => [
      `Week ${r.weekNo}: ${r.topic}${r.fromScheme ? " (already in your scheme)" : ""}`,
      `  Objectives: ${r.objectives}`,
      `  Resources: ${r.resources}`,
      `  Assessment: ${r.assessment}`,
    ]),
    "",
    "Evidence used for this draft",
    ...insight.evidence.map(e => `- ${e}`),
    ...(insight.warnings.length ? ["", "Gaps you should fix", ...insight.warnings.map(w => `- ${w}`)] : []),
    "",
    "Draft only. Edit it, then approve before saving. Saving keeps this approved draft in School OS for your records. It does not publish the scheme to parents or pupils.",
  ].join("\n");
  return { rows, evidence: insight.evidence, warnings: insight.warnings, body };
}

const BANDS = [
  { min: 80, label: "excellent", openers: ["has had an excellent term", "has done excellent work this term", "has performed at a very high level this term"], next: "Keep stretching with harder questions so progress does not slow down." },
  { min: 70, label: "very good", openers: ["has had a very good term", "has done very good work this term", "has made strong progress this term"], next: "With steady revision, the next band is within reach." },
  { min: 60, label: "good", openers: ["has had a good term", "has done good work this term", "has made good progress this term"], next: "More practice on the weaker topics will lift the average further." },
  { min: 50, label: "fair", openers: ["has had a fair term", "has made fair progress this term", "has worked at a fair level this term"], next: "Regular revision and asking questions in class will help close the gaps." },
  { min: 40, label: "needs support", openers: ["has found parts of this term difficult", "needs more support to reach the expected level", "has made slow progress this term"], next: "Extra practice at home and close follow up in class are strongly advised." },
  { min: 0, label: "serious support needed", openers: ["has struggled this term and needs serious support", "is well below the expected level this term", "needs urgent support to catch up"], next: "Please meet the class teacher so a support plan can be agreed together." },
];

export function buildReportComment(pupil: PupilCommentInput, context: { className: string; termName?: string | null; subjectName?: string | null }) {
  const first = clean(pupil.firstName, 80) || "This pupil";
  if (pupil.averagePercent === null || pupil.assessedCount === 0) {
    return {
      studentId: pupil.studentId,
      band: "no assessed work",
      comment: `${first} has no assessed scores on record${context.termName ? ` for ${context.termName}` : ""} in ${context.className}, so no fair comment on performance can be written yet. Please check that assessments were entered, then generate this comment again. Do not publish a performance remark without scores.`,
    };
  }
  const band = BANDS.find(b => pupil.averagePercent! >= b.min)!;
  const opener = band.openers[Math.abs(pupil.studentId) % band.openers.length];
  const parts = [
    `${first} ${opener} in ${context.className}, with an average of ${pupil.averagePercent}% across ${pupil.assessedCount} assessed ${pupil.assessedCount === 1 ? "task" : "tasks"}${context.subjectName ? ` in ${context.subjectName}` : ""}${context.termName ? ` in ${context.termName}` : ""}.`,
  ];
  if (pupil.strongestSubject && pupil.weakestSubject && pupil.strongestSubject !== pupil.weakestSubject) {
    parts.push(`The strongest subject on record is ${clean(pupil.strongestSubject, 120)}, while ${clean(pupil.weakestSubject, 120)} needs the most attention.`);
  } else if (pupil.strongestSubject && !context.subjectName) {
    parts.push(`The strongest subject on record is ${clean(pupil.strongestSubject, 120)}.`);
  }
  if (pupil.attendanceRate !== null && pupil.attendanceRecords > 0) {
    parts.push(pupil.attendanceRate >= 90
      ? `Attendance is strong at ${pupil.attendanceRate}%, which supports this progress.`
      : pupil.attendanceRate >= 75
        ? `Attendance stands at ${pupil.attendanceRate}%. Fewer missed lessons will help further.`
        : `Attendance is low at ${pupil.attendanceRate}%, and missed lessons are holding progress back. Please ensure regular attendance.`);
  }
  parts.push(band.next);
  return { studentId: pupil.studentId, band: band.label, comment: parts.join(" ") };
}

export function buildReportComments(pupils: PupilCommentInput[], context: { className: string; termName?: string | null; subjectName?: string | null }) {
  const comments = pupils.map(p => ({ ...buildReportComment(p, context), name: clean(`${p.firstName} ${p.lastName}`, 160), averagePercent: p.averagePercent, assessedCount: p.assessedCount }));
  const assessed = pupils.filter(p => p.averagePercent !== null);
  const summary = {
    pupils: pupils.length,
    assessed: assessed.length,
    missingScores: pupils.length - assessed.length,
    classAverage: assessed.length ? round1(assessed.reduce((a, p) => a + (p.averagePercent ?? 0), 0) / assessed.length) : null,
    needingSupport: assessed.filter(p => (p.averagePercent ?? 100) < 50).length,
    stretch: assessed.filter(p => (p.averagePercent ?? 0) >= 80).length,
  };
  const body = [
    `REPORT COMMENTS DRAFT: ${context.className}${context.subjectName ? `, ${context.subjectName}` : ""}${context.termName ? `, ${context.termName}` : ""}`,
    `Pupils: ${summary.pupils}. Assessed: ${summary.assessed}. Missing scores: ${summary.missingScores}. Class average: ${summary.classAverage === null ? "no scores yet" : `${summary.classAverage}%`}. Needing support below 50%: ${summary.needingSupport}. At 80% and above: ${summary.stretch}.`,
    "Every comment below uses only scores and attendance already in School OS. No behaviour or character claim was invented. Edit any comment before approving.",
    "",
    ...comments.flatMap(c => [`${c.name} (${c.averagePercent === null ? "no scores" : `${c.averagePercent}%`}, ${c.band})`, c.comment, ""]),
    "Draft only. Approve before saving. Saving keeps this approved draft in School OS. It does not publish results or send anything to parents.",
  ].join("\n");
  return { comments, summary, body };
}
