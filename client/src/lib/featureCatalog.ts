export type FeatureRole = "owner" | "admin" | "staff" | "teacher" | "finance" | "parent" | "student";
export type FeatureCategory = "Money" | "Results" | "Parents" | "Admissions" | "Alumni" | "Students" | "Teaching" | "Attendance" | "Staff" | "Communication" | "School setup" | "Safety and records";
export type FeatureEntry = {
  id: string;
  name: string;
  plain: string;
  category: FeatureCategory;
  view: string;
  anchor?: string;
  roles: FeatureRole[];
  keywords: string;
};

const management: FeatureRole[] = ["owner", "admin"];
const office: FeatureRole[] = ["owner", "admin", "staff"];
const academic: FeatureRole[] = ["owner", "admin", "teacher"];
const studentTeam: FeatureRole[] = ["owner", "admin", "staff", "teacher"];
const moneyTeam: FeatureRole[] = ["owner", "admin", "finance"];
const operationsTeam: FeatureRole[] = ["owner", "admin", "staff", "teacher", "finance"];
const family: FeatureRole[] = ["parent", "student"];
const everyone: FeatureRole[] = ["owner", "admin", "staff", "teacher", "finance", "parent", "student"];

export const featureCategories: FeatureCategory[] = ["Money", "Results", "Parents", "Admissions", "Alumni", "Students", "Teaching", "Attendance", "Staff", "Communication", "School setup", "Safety and records"];

export const featureCatalog: FeatureEntry[] = [
  { id: "morning-brief", name: "Owner morning brief", plain: "Fees, absence, messages and results needing attention today.", category: "Money", view: "overview", anchor: "feature-morning-brief", roles: management, keywords: "today attention dashboard summary owner" },
  { id: "fee-debtors", name: "Who owes school fees", plain: "Outstanding, overdue and ageing balances with a reminder queue. Nothing sends itself.", category: "Money", view: "finance", anchor: "feature-fee-debtors", roles: moneyTeam, keywords: "debtor defaulters outstanding overdue balance reminder collect" },
  { id: "instalment-plans", name: "Instalment plans, pay in parts", plain: "Split a balance into dated part payments with sibling discount and manual reminders.", category: "Money", view: "finance", anchor: "feature-instalment-plans", roles: moneyTeam, keywords: "instalment installment part payment promise sibling discount plan reminder" },
  { id: "fees-invoices-payments", name: "Fees, invoices and payments", plain: "Set charges, issue invoices and record payments with receipts.", category: "Money", view: "finance", anchor: "feature-finance-office", roles: moneyTeam, keywords: "fee structure invoice payment receipt bank" },
  { id: "fee-templates", name: "Fee schedule templates", plain: "Reusable termly fee guides you review before adopting.", category: "Money", view: "finance", anchor: "feature-finance-office", roles: management, keywords: "template guide charges termly" },
  { id: "payment-references", name: "Payment references", plain: "Issue a pupil payment reference. Live collection stays provider gated.", category: "Money", view: "operations-plus", anchor: "feature-payment-reference", roles: operationsTeam, keywords: "virtual account reference webhook synthetic" },
  { id: "reports", name: "School reports", plain: "Enrolment, attendance, fees and results in one term view.", category: "Money", view: "reports", anchor: "feature-reports", roles: moneyTeam, keywords: "report summary term finance" },

  { id: "enter-scores", name: "Enter scores", plain: "Assessments and score entry for each class and subject.", category: "Results", view: "results", anchor: "feature-score-entry", roles: academic, keywords: "assessment ca exam marks scores" },
  { id: "publish-results", name: "Publish results in one click", plain: "Readiness checks first, then publish to parents and pupils.", category: "Results", view: "results", anchor: "feature-publish-results", roles: academic, keywords: "one click publish broadsheet position" },
  { id: "result-approval", name: "Approve results", plain: "Review and approve results before families see them.", category: "Results", view: "results", anchor: "feature-result-approval", roles: academic, keywords: "approval review publish lock" },
  { id: "broadsheet", name: "Class broadsheet", plain: "Whole class scores, positions and ties on one sheet.", category: "Results", view: "results", anchor: "feature-broadsheet", roles: academic, keywords: "broadsheet positions ranking class sheet" },
  { id: "report-cards", name: "Print report cards", plain: "Premium A4 cards for one pupil or the whole class, with QR check.", category: "Results", view: "results", anchor: "feature-report-cards", roles: academic, keywords: "report card print pdf cumulative average qr" },
  { id: "traits", name: "Behaviour and skills ratings", plain: "Affective and psychomotor traits that print on report cards.", category: "Results", view: "results", anchor: "feature-traits", roles: academic, keywords: "traits affective psychomotor behaviour punctuality neatness" },
  { id: "promotion", name: "Promotion decisions", plain: "Promote, review or repeat from cumulative average and attendance.", category: "Results", view: "results", anchor: "feature-promotion", roles: academic, keywords: "promotion repeat next class session" },
  { id: "graduation", name: "Graduation decisions", plain: "Graduate, review or repeat final year pupils with fee clearance.", category: "Results", view: "results", anchor: "feature-graduation", roles: academic, keywords: "graduation final year clearance" },
  { id: "certificates", name: "Print certificates", plain: "Official landscape certificates for approved, cleared graduates.", category: "Results", view: "results", anchor: "feature-certificates", roles: academic, keywords: "certificate print seal distinction merit" },
  { id: "offline-scores", name: "Enter scores offline", plain: "Capture scores and registers without network, sync when it returns.", category: "Results", view: "results", anchor: "feature-offline-sync", roles: academic, keywords: "offline sync queue no network" },

  { id: "family-portal", name: "Parent and pupil portal", plain: "Today for your child: attendance, lessons, fees and results.", category: "Parents", view: "portal", anchor: "feature-family-portal", roles: family, keywords: "parent guardian ward child portal" },
  { id: "family-homework", name: "Homework for families", plain: "See homework, submit answers and confirm seen.", category: "Parents", view: "portal", anchor: "feature-family-homework", roles: family, keywords: "homework assignment submit parent" },
  { id: "parent-results", name: "My child results", plain: "Published results and cumulative average for linked children.", category: "Parents", view: "portal", anchor: "feature-parent-results", roles: family, keywords: "results report cumulative parent" },
  { id: "guardian-records", name: "Parent and guardian records", plain: "Guardian contacts linked to each pupil, reviewed by office.", category: "Parents", view: "students", anchor: "student-guardian-review", roles: management, keywords: "guardian parent contact phone whatsapp" },
  { id: "whatsapp-desk", name: "WhatsApp parent desk", plain: "Consent checked message queue. You tap send, nothing is automatic.", category: "Parents", view: "communications", anchor: "feature-whatsapp-desk", roles: operationsTeam, keywords: "whatsapp message parents consent queue" },
  { id: "absence-alerts", name: "Absence alerts to parents", plain: "Absent pupils today, queued to guardians who consented.", category: "Parents", view: "attendance", anchor: "feature-absence-alerts", roles: studentTeam, keywords: "absence alert guardian whatsapp repeat" },

  { id: "admissions-pipeline", name: "Admissions pipeline", plain: "Applications waiting, class demand and acceptance rate.", category: "Admissions", view: "admissions", anchor: "feature-admissions-pipeline", roles: office, keywords: "applications pipeline demand acceptance" },
  { id: "admissions-funnel", name: "Admissions funnel and waitlist", plain: "Enquiry to enrolled, oldest follow ups first, class places and waitlist order.", category: "Admissions", view: "admissions", anchor: "feature-admissions-funnel", roles: office, keywords: "funnel waitlist follow up capacity places conversion entrance" },
  { id: "admission-form", name: "Public admission form", plain: "Parents apply online with no account and track with a reference.", category: "Admissions", view: "admissions", anchor: "feature-admissions-office", roles: office, keywords: "apply online form template origin state lga" },
  { id: "admission-documents", name: "Check admission documents", plain: "Verify or reject uploaded evidence before enrolment.", category: "Admissions", view: "admissions", anchor: "feature-admission-documents", roles: office, keywords: "documents verify receipt passport photo" },
  { id: "enrol-applicant", name: "Enrol accepted applicant", plain: "Create the pupil record and send the admission letter.", category: "Admissions", view: "admissions", anchor: "feature-enrol-applicant", roles: office, keywords: "enrol enrollment admission letter class" },

  { id: "alumni-register", name: "Alumni register", plain: "Graduates by year, contact consent and outreach ready list.", category: "Alumni", view: "results", anchor: "feature-alumni", roles: academic, keywords: "alumni graduates cohort contact consent" },
  { id: "reunions", name: "Reunion manager", plain: "Plan reunions, invite consented alumni and track RSVPs.", category: "Alumni", view: "results", anchor: "feature-reunions", roles: academic, keywords: "reunion rsvp invite check in tickets" },
  { id: "transcripts", name: "Transcript requests", plain: "Log, clear, prepare and dispatch transcript requests.", category: "Alumni", view: "results", anchor: "feature-transcripts", roles: academic, keywords: "transcript embassy university employer dispatch" },

  { id: "student-records", name: "Pupil records", plain: "Profiles, classes, guardians and academic history.", category: "Students", view: "students", anchor: "feature-students", roles: studentTeam, keywords: "students pupils profiles admission number" },
  { id: "import-pupils", name: "Import pupils from spreadsheet", plain: "One sheet for pupils and parents, preview before saving.", category: "Students", view: "students", anchor: "feature-students", roles: management, keywords: "import excel csv migration bulk upload" },
  { id: "student-lifecycle", name: "Pupil lifecycle", plain: "Transfers, withdrawals and status changes kept in history.", category: "Students", view: "students", anchor: "feature-student-lifecycle", roles: studentTeam, keywords: "transfer withdraw lifecycle status" },
  { id: "academic-history", name: "Pupil academic history", plain: "Past sessions, classes and results for one pupil.", category: "Students", view: "students", anchor: "student-academic-history", roles: studentTeam, keywords: "history past results sessions" },

  { id: "classes-subjects", name: "Classes, subjects and terms", plain: "Sessions, terms, classes, subjects and timetables.", category: "Teaching", view: "academics", anchor: "feature-academics", roles: academic, keywords: "academics curriculum timetable scheme" },
  { id: "cbt", name: "CBT mock exams", plain: "Question bank, timed internal mocks and instant marking.", category: "Teaching", view: "operations-plus", anchor: "feature-cbt", roles: operationsTeam, keywords: "cbt exam mock question bank timer" },
  { id: "teacher-copilot", name: "Teacher copilot drafts", plain: "Lesson notes and report comments you edit and approve.", category: "Teaching", view: "operations-plus", anchor: "feature-teacher-copilot", roles: operationsTeam, keywords: "lesson note scheme comments copilot" },
  { id: "homework", name: "Set and mark homework", plain: "Homework by class and subject, with pupil submissions.", category: "Teaching", view: "operations-plus", anchor: "feature-homework", roles: operationsTeam, keywords: "homework assignment marking feedback" },
  { id: "ai-tutors", name: "AI study tutors", plain: "Supervised subject help with human accountability.", category: "Teaching", view: "ai-tutors", roles: ["owner", "admin", "student"], keywords: "ai tutor study help subject" },
  { id: "tutor-insights", name: "Tutor insights", plain: "How AI tutor explanations are landing in your classes.", category: "Teaching", view: "tutor-analytics", roles: ["teacher"], keywords: "tutor analytics insights teacher" },
  { id: "programmes", name: "Programmes and courses", plain: "Vocational, coaching and online training programmes.", category: "Teaching", view: "learning", roles: management, keywords: "programmes courses vocational coaching online" },
  { id: "timetable-clashes", name: "Timetable clash check", plain: "Teacher, class and room clashes refused before saving.", category: "Teaching", view: "operations-plus", anchor: "feature-timetable", roles: operationsTeam, keywords: "timetable clash room teacher lesson" },

  { id: "attendance-register", name: "Daily attendance register", plain: "Mark present, absent, late and excused for each class.", category: "Attendance", view: "attendance", anchor: "feature-attendance", roles: studentTeam, keywords: "register present absent late attendance" },
  { id: "bulk-attendance", name: "Bulk attendance grid", plain: "Mark a whole class register in one grid.", category: "Attendance", view: "attendance", anchor: "feature-bulk-attendance", roles: studentTeam, keywords: "bulk grid register class" },
  { id: "attendance-export", name: "Attendance export", plain: "Download attendance records for office use.", category: "Attendance", view: "attendance", anchor: "feature-attendance-export", roles: studentTeam, keywords: "export download attendance csv" },

  { id: "staff-records", name: "Staff records and HR", plain: "Profiles, leave, departments and performance continuity.", category: "Staff", view: "staff", anchor: "feature-staff", roles: office, keywords: "staff hr leave department payroll records" },
  { id: "staff-assignments", name: "Staff assignments", plain: "Who teaches what, class teachers and duties.", category: "Staff", view: "staff", anchor: "feature-staff-assignments", roles: office, keywords: "assignments class teacher duties subjects" },
  { id: "payroll", name: "Payroll and payslips", plain: "Monthly salary runs, allowances, deductions, PAYE, pension, approval, payslip print and bank schedule CSV. No bank payment is sent.", category: "Money", view: "finance", anchor: "feature-payroll", roles: moneyTeam, keywords: "payroll payslip paye pension salary allowances deductions bank schedule approve paid month staff pay" },
  { id: "import-staff", name: "Import staff", plain: "Bring existing staff records in from a spreadsheet.", category: "Staff", view: "staff", anchor: "feature-staff", roles: management, keywords: "import staff migration excel" },

  { id: "announcements", name: "Announcements and notices", plain: "Speak once and reach the right people.", category: "Communication", view: "communications", anchor: "feature-announcements", roles: everyone, keywords: "announcement noticeboard message history" },
  { id: "message-queue", name: "Message consent queue", plain: "WhatsApp and SMS consent, opt out and queued templates.", category: "Communication", view: "operations-plus", anchor: "feature-message-queue", roles: operationsTeam, keywords: "sms whatsapp consent opt out queue" },
  { id: "school-website", name: "School website", plain: "Publish a public school page with classes, announcements, admissions and contact controls.", category: "Communication", view: "website", anchor: "feature-school-website", roles: management, keywords: "school website public page publish unpublish preview copy link classes announcements gallery contact domain" },
  { id: "advertising", name: "School advertising", plain: "Prepare and approve campaigns with clear budgets.", category: "Communication", view: "advertising", roles: management, keywords: "advertising meta campaign enrolment" },

  { id: "term-rollover", name: "Term rollover wizard", plain: "Close the term, carry balances, open the next term in one guided list.", category: "School setup", view: "academics", anchor: "feature-term-rollover", roles: academic, keywords: "rollover next term close term carry balance resumption" },
  { id: "onboarding-checklist", name: "School setup checklist", plain: "Six steps from empty school to published results, progress from real records.", category: "School setup", view: "overview", anchor: "feature-onboarding-checklist", roles: management, keywords: "onboarding setup checklist first hour getting started" },
  { id: "setup-approvals", name: "Setup approvals", plain: "Staff invitations and fee drafts waiting for the owner.", category: "School setup", view: "setup-management", roles: ["owner"], keywords: "setup approvals invitations owner" },
  { id: "agent-executor", name: "Agent executor and approval queue", plain: "Owner only school totals, reminder drafts and approval decisions. Nothing sends or moves money here.", category: "Safety and records", view: "agent-executor", roles: ["owner"], keywords: "agent executor approval queue draft fees attendance owner audit" },
  { id: "create-with-ai", name: "Create institution with AI", plain: "Describe the institution, review the blueprint, keep control.", category: "School setup", view: "institution-builder", roles: management, keywords: "create ai institution blueprint setup" },
  { id: "school-operator", name: "School operator insights", plain: "What needs attention, with the workspace that owns it.", category: "School setup", view: "school-operator", roles: management, keywords: "operator insights attention intelligence" },
  { id: "automation-desk", name: "Automation desk", plain: "Approved setup work as short reviewable one tap jobs.", category: "School setup", view: "automation", roles: management, keywords: "automation jobs setup goal" },
  { id: "knowledge-business", name: "Knowledge to business", plain: "Turn what you know into a reviewable learning offer.", category: "School setup", view: "knowledge-business", roles: management, keywords: "knowledge business offer course" },
  { id: "campuses", name: "Campuses", plain: "Add campuses inside this institution and see group totals.", category: "School setup", view: "operations-plus", anchor: "feature-campuses", roles: operationsTeam, keywords: "campus multi campus group branch" },
  { id: "transport", name: "Transport routes", plain: "Routes, vehicles, drivers and pickup logs. No GPS claim.", category: "School setup", view: "operations-plus", anchor: "feature-transport", roles: operationsTeam, keywords: "transport bus route pickup dropoff driver" },

  { id: "backup-restore", name: "Backup and restore", plain: "Owner only snapshot history, upload validation, preview, dry run and rollback gate.", category: "Safety and records", view: "reports", anchor: "feature-backup-restore", roles: ["owner"], keywords: "backup restore download upload safety checksum dry run rollback snapshot history" },
  { id: "trust-pack", name: "Backup and trust pack", plain: "Download a checksummed backup and see who can access what.", category: "Safety and records", view: "reports", anchor: "feature-trust-pack", roles: management, keywords: "backup trust audit access roles checksum" },
  { id: "pickup-pin", name: "Pickup PIN", plain: "Approved person plus PIN before a child is released.", category: "Safety and records", view: "operations-plus", anchor: "feature-pickup-pin", roles: operationsTeam, keywords: "pickup pin custody release child safety" },
  { id: "privacy", name: "Privacy requests", plain: "Consent, deletion and retention requests with legal review.", category: "Safety and records", view: "operations-plus", anchor: "feature-privacy", roles: operationsTeam, keywords: "privacy deletion consent retention ndpa" },
  { id: "support-tickets", name: "Support tickets", plain: "Ask for help inside NSOS and track the reply.", category: "Safety and records", view: "operations-plus", anchor: "feature-support", roles: operationsTeam, keywords: "support ticket help" },
  { id: "restore-drill", name: "Restore drill proof", plain: "Synthetic export, checksum and rollback proof.", category: "Safety and records", view: "operations-plus", anchor: "feature-restore", roles: operationsTeam, keywords: "restore drill backup checksum rollback" },
  { id: "admin-control", name: "Admin control", plain: "Owner and admin controls for the whole school.", category: "Safety and records", view: "operations-plus", anchor: "feature-admin-control", roles: management, keywords: "admin control owner settings" },
  { id: "account-security", name: "Account and security", plain: "Signed in devices and sessions you control.", category: "Safety and records", view: "account", roles: everyone, keywords: "account security sessions devices sign in" },
];

export function featuresForRole(role: FeatureRole): FeatureEntry[] {
  return featureCatalog.filter(feature => feature.roles.includes(role));
}

export function searchFeatures(role: FeatureRole, query: string, category?: FeatureCategory | "All"): FeatureEntry[] {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return featuresForRole(role).filter(feature => {
    if (category && category !== "All" && feature.category !== category) return false;
    if (!terms.length) return true;
    const haystack = `${feature.name} ${feature.plain} ${feature.category} ${feature.keywords}`.toLowerCase();
    return terms.every(term => haystack.includes(term));
  });
}
