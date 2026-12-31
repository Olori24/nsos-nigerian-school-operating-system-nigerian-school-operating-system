import { and, desc, eq, gt, inArray, isNull, like, ne, or, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { createPool, type Pool } from "mysql2";
import { databaseConnectionOptions } from "./connectionOptions";
import { allocateFamilyPayment, arrearsAgeing, attendanceSummary, absenceQueue, classPositions, morningIntelligence, parentQueueEligibility, pickupDecision, reconcileTransfers, remarkFor, validateBulkScores, weightedSubjectResults, admissionsFunnel } from "../../shared/competitorCore";
import { activeWindows, broadcastDelivery, errorInboxItem, mostUsedFeatures, refundDecision, refundStatusStep, supportViewDecision, type AdminFeature } from "../../shared/adminControlCore";
import { buildFeeDebtorCentre } from "../../shared/feeDebtorCore";
import { calculatePayrollLine, payrollTotals, payrollTransition, validPayrollMonth, type PayrollLineInput, type PayrollRates, type PayrollStatus } from "../../shared/payrollCore";
import { buildInstalmentSchedule, isInstalmentPromise, type InstalmentCadence } from "../../shared/instalmentPlanCore";
import { buildResultsReadiness } from "../../shared/resultsCore";
import { reportPrintGate, reportSubjectRow, reportVerification, safeHttpsImageUrl, safePrintColour } from "../../shared/reportCardPrintCore";
import { canMarkQueueItem, consentState, deskSummary, normalizeWhatsappPhone, queueDecision, renderWhatsappTemplate, whatsappLink, type ConsentState, type WhatsappDeskTemplateKey } from "../../shared/whatsappDeskCore";
import { absenceAlertKey, absenceAlertWindow, absenceDateLabel, absenceQueueDecision, classRegisterGaps, registerSummary, renderAbsenceAlert } from "../../shared/absenceAlertCore";
import { auditCategory, auditCategoryCounts, auditEventLabel, backupFileName, backupFreshness, backupManifestSummary, stripSensitiveBackupFields, TRUST_ROLE_ROWS } from "../../shared/trustPackCore";
import { restoreConfirmationOk, validateBackupRestore, type BackupFileShape } from "../../shared/backupRestoreCore";
import { buildLessonNote, buildReportComments, buildSchemeDraft, percent, type ClassSnapshot, type PupilCommentInput } from "../../shared/teacherCopilotCore";
import { isLateSubmission, summariseHomework, validateHomework, type Homework, type HomeworkSubmission } from "../../shared/homeworkCore";
import { buildTraitsRecord, normaliseTraitsPayload, summariseTraitsClass, traitsForPrint, type TraitsRecord } from "../../shared/traitsCore";
import { cumulativePositions, cumulativeSummary, type CumulativeSummary } from "../../shared/cumulativeAverageCore";
import { normalisePromotionRules, parentVisiblePromotion, promotionApprovalGate, promotionFinalDecision, promotionRecommendation, type PromotionDecision, type PromotionRules } from "../../shared/promotionCore";
import { graduationApprovalGate, graduationCertificateReference, graduationFinalDecision, graduationRecommendation, normaliseGraduationRules, parentVisibleGraduation, type GraduationDecision, type GraduationRules } from "../../shared/graduationCore";
import { certificateBatchSummary, certificateClassification, certificatePrintGate, certificateVerification, certificateWording } from "../../shared/certificatePrintCore";
import { alumniCompleteness, alumniEligibility, alumniSummary, normaliseAlumniProfile, validateAlumniProfile, type AlumniProfileInput } from "../../shared/alumniCore";
import { reunionInviteEligible, reunionMilestone, reunionRsvpDecision, reunionSummary, validateReunionEvent, type ReunionEventInput, type RsvpStatus } from "../../shared/reunionCore";
import { normaliseAdmissionTemplateFields, type AdmissionTemplateFieldId } from "../../shared/admissionTemplateFields";
import { admissionsPipeline, findActiveDuplicate, normalizeGuardianPhone, parentStatusView, parseApplicationReference } from "../../shared/admissionsPortalCore";
import { transcriptReference, transcriptSummary, transcriptTransition, validateTranscriptRequest, type TranscriptPayment, type TranscriptRequestInput, type TranscriptStatus } from "../../shared/transcriptCore";
import { bankFingerprint, buildPresentation, itemAnalysis, presentQuestions, remainingSeconds, selectBankQuestions, unshuffleAnswers, validateBankQuestion, type BankQuestion, type Presentation } from "../../shared/cbtBankCore";
import { anonymiseRecord, canonicalJson, campusSummary, deletionWorkflowStep, markCbtAttempt, messageEligibility, payrollEstimate, publicCbtQuestions, renderTemplate, restoreDrill, retentionDue, scoreStatusTotals, ticketPrioritySla, timetableClashes, traitRemark, transportLogDecision, virtualAccountReference, webhookDecision, type CbtQuestion, type MessageTemplateKey } from "../../shared/allFeaturesCore";

export { databaseConnectionOptions } from "./connectionOptions";
import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import { resolveTxt } from "node:dns/promises";
import {
  academicMigrationBatches,
  academicSessions,
  academicTerms,
  automationJobEvents,
  automationJobs,
  advertisingCampaigns,
  affiliateClicks,
  affiliateConversions,
  affiliateLeads,
  affiliatePartners,
  affiliatePayoutItems,
  affiliatePayouts,
  aiTutorEscalations,
  aiTutorFeedback,
  aiTutorInteractions,
  aiTutorSessionSummaries,
  aiTutorTeachingPreferences,
  aiTutors,
  admissionDocuments,
  admissionsApplications,
  announcements,
  authIdentities,
  authMagicLinks,
  assessments,
  attendanceRecords,
  cashAssuranceCaseInvoices,
  cashAssuranceCases,
  cashAssuranceEvents,
  classes,
  classSubjects,
  copilotRecentSearches,
  curriculumMilestones,
  departments,
  enrollments,
  feeStructures,
  familyPaymentEvidenceNotifications,
  gradeScales,
  guardianPortalInvitations,
  guardians,
  invoiceLineItems,
  invoices,
  institutionBlueprints,
  institutionKnowledgeAnalyses,
  institutionKnowledgeSourceRevisions,
  institutionKnowledgeSources,
  institutionOperatingProfiles,
  leaveRequests,
  lessonPlans,
  messageLogs,
  payments,
  payrollRecords,
  performanceNotes,
  paymentEvidence,
  paymentPromises,
  reminderPolicies,
  reminderRuns,
  platformBillingRecords,
  learningPrograms,
  learningEvidenceSources,
  learningExperienceProfiles,
  programCourseMaterials,
  programCertificates,
  programCertificationPolicies,
  programCohorts,
  programCurriculumMilestones,
  programCurriculumModules,
  programCurriculumPathways,
  programMilestoneEvidenceSubmissions,
  programMilestoneProgress,
  programAttendanceRecords,
  programEnrollments,
  programFeeStructures,
  programInstructorAssignments,
  providerConfigurations,
  rateLimitBuckets,
  resultPublications,
  schemeOfWorkImports,
  schemeOfWorkInlineComments,
  schemeOfWorkRows,
  schoolAdvertisingAccounts,
  schoolBankAccounts,
  schoolCurriculumProfiles,
  schoolSubscriptions,
  securityAuditEvents,
  schoolMemberships,
  schoolDocumentTemplates,
  schoolOperatorInsights,
  schoolOperatorWorkflowPreferences,
  schoolWebsites,
  schoolWebsiteMedia,
  schools,
  scores,
  staffDuties,
  staffMigrationBatches,
  staffProfiles,
  staffSetupInvitations,
  studentGuardians,
  studentMigrationBatches,
  studentProfiles,
  subscriptionPlans,
  subjects,
  timetableEntries,
  teacherSchemeRevisionNotifications,
  teacherSchemeRevisionRecommendationOutcomes,
  type InsertUser,
  userSecurityActivity,
  userSessions,
  users,
} from "../../drizzle/schema";
import { ENV } from "../_core/env";
import { isConfiguredPlatformOwner } from "../_core/platformOwner";
import { invokeLLM } from "../_core/llm";
import { generateSupervisedTutorResponse } from "../aiTutor";
import { generateReviewableAdCopy } from "../advertisingCopy";
import type { AcademicAutomationInput, AutomationJobType, AutomationPlan, FinanceAutomationInput, OnlineSchoolLaunchInput, StaffAutomationInput, ValidAutomationInput } from "../automationDesk";
import { reviseInstitutionBlueprint, type InstitutionBlueprint, type InstitutionBlueprintEdits } from "../institutionBuilder";
import type { KnowledgeBusinessAnalysis, KnowledgeSourceFormat, KnowledgeSourceType } from "../knowledgeBusinessEngine";
import type { CourseStudioDraft } from "../courseStudio";
import type { SchoolRole } from "../roles";
import { storagePut } from "../storage";
import { deriveTenantOnboardingStatus } from "../tenantOnboarding";
import { getNigerianCurriculumTemplate, type NigerianCurriculumTemplateId, listNigerianCurriculumTemplates } from "../nigerianCurriculum";
import { MAX_SCHEME_FILE_BYTES, normaliseReviewedSchemeRows, safeSchemeFileName, type ReviewedSchemeRow } from "../schemeOfWork";

let _db: ReturnType<typeof drizzle> | null = null;
let _pool: Pool | null = null;

export const DB_POOL_CONNECTION_LIMIT = 5;
// Aggregate workspaces (e.g. School Operator) fan out into dozens of
// tenant-scoped reads. With only 5 connections those reads must queue
// rather than fail: a 20-deep queue overflowed with "Queue limit reached"
// on a fresh production school, taking the whole workspace down. The
// queue stays bounded to protect memory; connections still cap DB load.
export const DB_POOL_QUEUE_LIMIT = 200;

export function getDatabaseRuntimeConfigStatus(databaseUrl: string | undefined) {
  if (!databaseUrl) {
    return { databaseUrlState: "missing" as const, databaseUrlProtocol: "missing" as const };
  }
  try {
    const protocol = new URL(databaseUrl).protocol.replace(/:$/, "");
    return { databaseUrlState: "present" as const, databaseUrlProtocol: protocol };
  } catch {
    return { databaseUrlState: "present" as const, databaseUrlProtocol: "invalid" as const };
  }
}

export function getSafeDatabaseErrorDiagnostics(error: unknown) {
  type SafeError = { name: string; code?: string; errno?: number; sqlState?: string };
  const chain: SafeError[] = [];
  const seen = new Set<object>();
  let current: unknown = error;

  for (let depth = 0; depth < 4 && current && (typeof current === "object" || typeof current === "function"); depth += 1) {
    const value = current as Record<string, unknown>;
    if (seen.has(value)) break;
    seen.add(value);

    const rawName = typeof value.name === "string" ? value.name : "UnknownError";
    const safeName = /^[A-Za-z][A-Za-z0-9_]{0,63}$/.test(rawName) ? rawName : "UnknownError";
    const entry: SafeError = { name: safeName };

    if (typeof value.code === "string" && /^[A-Za-z0-9_]{1,64}$/.test(value.code)) entry.code = value.code;
    if (typeof value.errno === "number" && Number.isInteger(value.errno) && value.errno >= 0 && value.errno <= 999999) {
      entry.errno = value.errno;
    } else if (typeof value.errno === "string" && /^\\d{1,6}$/.test(value.errno)) {
      entry.errno = Number(value.errno);
    }
    const sqlState = typeof value.sqlState === "string" ? value.sqlState : value.sqlstate;
    if (typeof sqlState === "string" && /^[A-Za-z0-9]{5}$/.test(sqlState)) entry.sqlState = sqlState;
    chain.push(entry);
    current = value.cause;
  }

  const first = chain[0] ?? { name: "UnknownError" };
  return {
    errorName: first.name,
    errorCode: chain.find(item => item.code)?.code ?? "UNKNOWN",
    errorChain: chain,
  };
}

export function databasePoolOptions(uri: string) {
  return {
    ...databaseConnectionOptions(uri),
    connectionLimit: DB_POOL_CONNECTION_LIMIT,
    maxIdle: DB_POOL_CONNECTION_LIMIT,
    idleTimeout: 60_000,
    waitForConnections: true,
    queueLimit: DB_POOL_QUEUE_LIMIT,
    connectTimeout: 10_000,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0,
  };
}

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    _pool ??= createPool(databasePoolOptions(process.env.DATABASE_URL));
    _db = drizzle({ client: _pool });
  }
  return _db;
}

async function database() {
  const db = await getDb();
  if (!db) throw new Error("Database is unavailable. Configure DATABASE_URL before using NSOS.");
  return db;
}

function makeNumber(prefix: string) {
  return `${prefix}-${new Date().getFullYear()}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
}

function asDate(value: string | Date | undefined | null) {
  if (!value) return undefined;
  return value instanceof Date ? value : new Date(`${value}T00:00:00.000Z`);
}

function normaliseDomain(value: string | undefined) {
  return value?.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/$/, "") || null;
}

export function isValidCustomDomain(value: string) {
  return /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(value);
}

export function matchesDomainVerificationRecord(records: string[][], token: string) {
  return records.flat().includes(`nsos-site-verification=${token}`);
}

export function isActivePublishedDomain(website: { domainStatus: string; published: boolean }) {
  return website.domainStatus === "active" && website.published;
}

export type ProviderChannel = "payment" | "sms" | "whatsapp" | "email" | "in_app";
type ProviderCredentials = { apiKey?: string; secretKey?: string; webhookSecret?: string };
export type SmsDeliveryState = "pending" | "delivered" | "failed";
export type AdvertisingCampaignStatus = "draft" | "pending_approval" | "approved" | "launching" | "active" | "paused" | "completed" | "failed" | "archived";
type AdvertisingAudience = { locations: string[]; ageMin?: number; ageMax?: number; note?: string };

const NSOS_WEBHOOK_ORIGIN = "https://nsos-system-uhkdscaf.manus.space";

function encryptionKey() {
  if (!ENV.cookieSecret) throw new Error("Provider credentials cannot be stored until the application secret is configured.");
  return createHash("sha256").update(`nsos-provider-configuration:${ENV.cookieSecret}`).digest();
}

export function sealProviderCredentials(credentials: ProviderCredentials) {
  const compact = Object.fromEntries(Object.entries(credentials).filter(([, value]) => typeof value === "string" && value.trim().length > 0));
  if (!Object.keys(compact).length) return null;
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", encryptionKey(), iv);
  const ciphertext = Buffer.concat([cipher.update(JSON.stringify(compact), "utf8"), cipher.final()]);
  return `v1:${iv.toString("base64url")}:${cipher.getAuthTag().toString("base64url")}:${ciphertext.toString("base64url")}`;
}

export function openProviderCredentials(payload: string | null) {
  if (!payload) return {} as ProviderCredentials;
  const [version, ivValue, tagValue, ciphertextValue] = payload.split(":");
  if (version !== "v1" || !ivValue || !tagValue || !ciphertextValue) throw new Error("Stored provider credentials are invalid. Save the provider configuration again.");
  const decipher = createDecipheriv("aes-256-gcm", encryptionKey(), Buffer.from(ivValue, "base64url"));
  decipher.setAuthTag(Buffer.from(tagValue, "base64url"));
  return JSON.parse(Buffer.concat([decipher.update(Buffer.from(ciphertextValue, "base64url")), decipher.final()]).toString("utf8")) as ProviderCredentials;
}

function bankAccountEncryptionKey() {
  if (!ENV.cookieSecret) throw new Error("Bank account details cannot be stored until the application secret is configured.");
  return createHash("sha256").update(`nsos-school-bank-account:${ENV.cookieSecret}`).digest();
}

export function normaliseNigerianBankAccountNumber(value: string) {
  const digits = value.replace(/\D/g, "");
  if (!/^\d{10}$/.test(digits)) throw new Error("Enter a valid 10-digit Nigerian bank account number.");
  return digits;
}

export function maskBankAccountNumber(value: string) {
  const accountNumber = normaliseNigerianBankAccountNumber(value);
  return `••••••${accountNumber.slice(-4)}`;
}

export function sealBankAccountNumber(value: string) {
  const accountNumber = normaliseNigerianBankAccountNumber(value);
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", bankAccountEncryptionKey(), iv);
  const ciphertext = Buffer.concat([cipher.update(accountNumber, "utf8"), cipher.final()]);
  return `v1:${iv.toString("base64url")}:${cipher.getAuthTag().toString("base64url")}:${ciphertext.toString("base64url")}`;
}

const providerChannelDefaults: Record<ProviderChannel, string> = { payment: "paystack", sms: "termii", whatsapp: "whatsapp_cloud", email: "resend", in_app: "in_app" };
const providersByChannel: Record<ProviderChannel, readonly string[]> = { payment: ["paystack", "flutterwave", "stripe", "manual"], sms: ["termii", "twilio"], whatsapp: ["whatsapp_cloud", "twilio"], email: ["resend", "sendgrid"], in_app: ["in_app"] };

function providerCategoryForChannel(channel: ProviderChannel): "payment" | "notification" {
  return channel === "payment" ? "payment" : "notification";
}

export function providerReadiness(channel: ProviderChannel, provider: string, hasCredentials: boolean, status: "draft" | "ready" | "disabled") {
  if (status === "disabled") return "Disabled";
  if (!hasCredentials && provider !== "manual" && provider !== "in_app") return "Credentials required";
  if (channel === "payment") return "Ready for payment adapter";
  if (channel === "email") return "Ready for email adapter";
  if (channel === "whatsapp") return "Ready for WhatsApp adapter";
  if (channel === "sms") return "Ready for SMS adapter";
  return "Ready for in-app messages";
}

export function providerRequiresCredentials(provider: string) {
  return provider !== "manual" && provider !== "in_app";
}

export function providerTestRequest(provider: string, credentials: ProviderCredentials) {
  const token = credentials.secretKey || credentials.apiKey;
  if (!token && providerRequiresCredentials(provider)) throw new Error("Store provider credentials before testing this connection.");
  if (provider === "manual" || provider === "in_app") return null;
  if (provider === "paystack") return { url: "https://api.paystack.co/bank?perPage=1", init: { headers: { Authorization: `Bearer ${token}` } } };
  if (provider === "flutterwave") return { url: "https://api.flutterwave.com/v3/balances", init: { headers: { Authorization: `Bearer ${token}` } } };
  if (provider === "stripe") return { url: "https://api.stripe.com/v1/balance", init: { headers: { Authorization: `Bearer ${token}` } } };
  if (provider === "termii") return { url: `https://api.ng.termii.com/api/get-balance?api_key=${encodeURIComponent(token!)}`, init: {} };
  if (provider === "twilio") return { url: "https://api.twilio.com/2010-04-01/Accounts.json?PageSize=1", init: { headers: { Authorization: `Basic ${Buffer.from(`${credentials.apiKey ?? ""}:${credentials.secretKey ?? ""}`).toString("base64")}` } } };
  if (provider === "resend") return { url: "https://api.resend.com/domains?limit=1", init: { headers: { Authorization: `Bearer ${token}` } } };
  if (provider === "sendgrid") return { url: "https://api.sendgrid.com/v3/user/profile", init: { headers: { Authorization: `Bearer ${token}` } } };
  if (provider === "whatsapp_cloud") return { url: "https://graph.facebook.com/v20.0/me", init: { headers: { Authorization: `Bearer ${token}` } } };
  throw new Error("This provider does not support a connection test yet.");
}

export function normaliseSmsRecipient(value: string) {
  const digits = value.replace(/\D/g, "");
  if (/^0\d{10}$/.test(digits)) return `234${digits.slice(1)}`;
  if (/^234\d{10}$/.test(digits)) return digits;
  if (/^[1-9]\d{7,14}$/.test(digits)) return digits;
  throw new Error("Enter a valid mobile number in Nigerian (080…) or international format.");
}

export function maskSmsRecipient(value: string) {
  return value.length <= 6 ? "••••" : `${value.slice(0, 4)}••••${value.slice(-3)}`;
}

const sensitiveAuditMetadataKey = /(?:api|auth|credential|key|password|phone|recipient|secret|token|email|body)/i;

export function sanitizeSecurityAuditMetadata(metadata: Record<string, unknown>) {
  return Object.fromEntries(Object.entries(metadata).map(([key, value]) => {
    if (sensitiveAuditMetadataKey.test(key)) return [key, "[REDACTED]"];
    if (typeof value === "string") return [key, value.slice(0, 160)];
    if (typeof value === "number" || typeof value === "boolean" || value === null) return [key, value];
    return [key, "[OMITTED]"];
  }));
}

export async function recordSecurityAuditEvent(input: { schoolId: number; actorUserId?: number; eventType: string; targetType: string; targetId?: string | number; metadata?: Record<string, unknown> }) {
  await (await database()).insert(securityAuditEvents).values({ schoolId: input.schoolId, actorUserId: input.actorUserId ?? null, eventType: input.eventType.slice(0, 96), targetType: input.targetType.slice(0, 96), targetId: input.targetId === undefined ? null : String(input.targetId).slice(0, 128), metadata: sanitizeSecurityAuditMetadata(input.metadata ?? {}) });
}

export async function listSecurityAuditEvents(schoolId: number, limit = 50) {
  return (await database()).select({ id: securityAuditEvents.id, actorUserId: securityAuditEvents.actorUserId, eventType: securityAuditEvents.eventType, targetType: securityAuditEvents.targetType, targetId: securityAuditEvents.targetId, metadata: securityAuditEvents.metadata, occurredAt: securityAuditEvents.occurredAt }).from(securityAuditEvents).where(eq(securityAuditEvents.schoolId, schoolId)).orderBy(desc(securityAuditEvents.occurredAt)).limit(Math.min(Math.max(limit, 1), 100));
}

export async function consumeSharedRateLimit(input: { namespace: string; route: string; clientKey: string; limit: number; windowMs: number; now?: number }) {
  const now = input.now ?? Date.now();
  const windowStartedAt = Math.floor(now / input.windowMs) * input.windowMs;
  const expiresAt = new Date(windowStartedAt + input.windowMs);
  const bucketMaterial = `${input.namespace}:${input.route}:${input.clientKey}:${windowStartedAt}`;
  const bucketKey = createHmac("sha256", encryptionKey()).update(bucketMaterial).digest("hex");
  const db = await database();
  await db.insert(rateLimitBuckets).values({ bucketKey, count: 1, expiresAt }).onDuplicateKeyUpdate({ set: { count: sql`${rateLimitBuckets.count} + 1`, expiresAt } });
  const bucket = (await db.select({ count: rateLimitBuckets.count, expiresAt: rateLimitBuckets.expiresAt }).from(rateLimitBuckets).where(eq(rateLimitBuckets.bucketKey, bucketKey)).limit(1))[0];
  if (Math.random() < 0.01) void db.delete(rateLimitBuckets).where(sql`${rateLimitBuckets.expiresAt} < ${new Date(now)}`);
  const count = Number(bucket?.count ?? input.limit + 1);
  return { allowed: count <= input.limit, retryAfterSeconds: Math.max(1, Math.ceil((expiresAt.getTime() - now) / 1000)) };
}

export async function saveCopilotRecentSearch(input: { userId: number; schoolId: number; query: string; destinationId?: string | null }) {
  const query = input.query.trim().slice(0, 600);
  if (!query) return;
  await (await database()).insert(copilotRecentSearches).values({ userId: input.userId, schoolId: input.schoolId, query, destinationId: input.destinationId?.slice(0, 32) || null, searchedAt: new Date() }).onDuplicateKeyUpdate({ set: { destinationId: input.destinationId?.slice(0, 32) || null, searchedAt: new Date() } });
}

export async function listCopilotRecentSearches(input: { userId: number; schoolId: number; limit?: number }) {
  const limit = Math.min(Math.max(input.limit ?? 8, 1), 12);
  return (await (await database()).select({ id: copilotRecentSearches.id, query: copilotRecentSearches.query, destinationId: copilotRecentSearches.destinationId, searchedAt: copilotRecentSearches.searchedAt }).from(copilotRecentSearches).where(and(eq(copilotRecentSearches.userId, input.userId), eq(copilotRecentSearches.schoolId, input.schoolId))).orderBy(desc(copilotRecentSearches.searchedAt)).limit(limit));
}

export async function clearCopilotRecentSearches(input: { userId: number; schoolId: number }) {
  const result = await (await database()).delete(copilotRecentSearches).where(and(eq(copilotRecentSearches.userId, input.userId), eq(copilotRecentSearches.schoolId, input.schoolId)));
  return { deletedCount: Number(result[0]?.affectedRows ?? 0) };
}

function signaturesMatch(received: string | undefined, expected: string) {
  if (!received) return false;
  const candidate = Buffer.from(received.trim(), "utf8");
  const trusted = Buffer.from(expected, "utf8");
  return candidate.length === trusted.length && timingSafeEqual(candidate, trusted);
}

export function verifyTermiiWebhookSignature(rawPayload: string, signature: string | undefined, webhookSecret: string) {
  const mac = createHmac("sha512", webhookSecret).update(rawPayload, "utf8");
  return signaturesMatch(signature, mac.digest("hex")) || signaturesMatch(signature, createHmac("sha512", webhookSecret).update(rawPayload, "utf8").digest("base64"));
}

export function verifyTwilioWebhookSignature(input: { callbackUrl: string; formFields: Record<string, string | string[]>; signature?: string; authToken: string }) {
  const signedPayload = Object.keys(input.formFields)
    .sort()
    .reduce((value, key) => {
      const fieldValues = Array.isArray(input.formFields[key]) ? [...input.formFields[key]].sort() : [input.formFields[key] as string];
      return `${value}${key}${fieldValues.join("")}`;
    }, input.callbackUrl);
  const expected = createHmac("sha1", input.authToken).update(signedPayload, "utf8").digest("base64");
  return signaturesMatch(input.signature, expected);
}

export function mapTermiiSmsDeliveryStatus(status: string | undefined): SmsDeliveryState {
  const normalized = status?.trim().toLowerCase();
  if (normalized === "delivered") return "delivered";
  if (["dnd active on phone number", "message failed", "rejected", "expired"].includes(normalized ?? "")) return "failed";
  return "pending";
}

export function mapTwilioSmsDeliveryStatus(status: string | undefined): SmsDeliveryState {
  const normalized = status?.trim().toLowerCase();
  if (normalized === "delivered") return "delivered";
  if (["failed", "undelivered"].includes(normalized ?? "")) return "failed";
  return "pending";
}

export function canApplySmsDeliveryTransition(currentStatus: "queued" | "sent" | "failed", incoming: SmsDeliveryState) {
  return currentStatus === "queued" && incoming !== "pending";
}

export function getSmsDeliveryWebhookUrls(schoolId: number) {
  const query = `?schoolId=${schoolId}`;
  return {
    termii: `${NSOS_WEBHOOK_ORIGIN}/api/webhooks/sms/termii${query}`,
    twilio: `${NSOS_WEBHOOK_ORIGIN}/api/webhooks/sms/twilio${query}`,
  };
}


function affiliateCode(value: string) {
  const code = value.trim().toLowerCase();
  if (!/^[a-z0-9][a-z0-9_-]{2,47}$/.test(code)) throw new Error("Affiliate code must be 3-48 characters and contain only letters, numbers, hyphens, or underscores.");
  return code;
}

function affiliateDestination(value: string) {
  const url = new URL(value.trim());
  if (!["http:", "https:"].includes(url.protocol)) throw new Error("Affiliate destination must use HTTP or HTTPS.");
  return url.toString();
}

function affiliateHash(value: string) {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

function parseAffiliateCookie(cookieHeader: string | undefined) {
  const match = cookieHeader?.split(";").map(value => value.trim()).find(value => value.startsWith("nsos_affiliate_click="));
  return match ? decodeURIComponent(match.slice("nsos_affiliate_click=".length)).slice(0, 64) : null;
}

export function getAffiliateClickCookie(cookieHeader: string | undefined) {
  return parseAffiliateCookie(cookieHeader);
}

export async function createAffiliatePartner(input: {
  code: string;
  name: string;
  destinationUrl: string;
  commissionType: "percentage" | "fixed";
  commissionValue: string;
  currency?: string;
  attributionDays?: number;
  termsVersion?: string;
  createdBy: number;
}) {
  const db = await database();
  const code = affiliateCode(input.code);
  const destinationUrl = affiliateDestination(input.destinationUrl);
  const commissionValue = Number(input.commissionValue);
  if (!Number.isFinite(commissionValue) || commissionValue < 0) throw new Error("Commission value must be zero or greater.");
  if (input.commissionType === "percentage" && commissionValue > 100) throw new Error("Percentage commission cannot exceed 100.");
  const attributionDays = Math.min(Math.max(input.attributionDays ?? 30, 1), 180);
  const result = await db.insert(affiliatePartners).values({
    code,
    name: input.name.trim().slice(0, 160),
    destinationUrl,
    status: "active",
    commissionType: input.commissionType,
    commissionValue: commissionValue.toFixed(2),
    currency: (input.currency ?? "NGN").trim().toUpperCase().slice(0, 8),
    attributionDays,
    termsVersion: input.termsVersion?.trim().slice(0, 64) || null,
    createdBy: input.createdBy,
  });
  return getAffiliatePartnerById(Number(result[0].insertId));
}

export async function getAffiliatePartnerById(id: number) {
  return (await (await database()).select().from(affiliatePartners).where(eq(affiliatePartners.id, id)).limit(1))[0] ?? null;
}

export async function getAffiliatePartnerByCode(code: string) {
  return (await (await database()).select().from(affiliatePartners).where(and(eq(affiliatePartners.code, affiliateCode(code)), eq(affiliatePartners.status, "active"))).limit(1))[0] ?? null;
}

export async function listAffiliatePartners() {
  return (await database()).select().from(affiliatePartners).orderBy(desc(affiliatePartners.createdAt));
}

export async function updateAffiliatePartner(input: {
  id: number;
  name?: string;
  destinationUrl?: string;
  status?: "active" | "paused" | "archived";
  commissionType?: "percentage" | "fixed";
  commissionValue?: string;
  currency?: string;
  attributionDays?: number;
  termsVersion?: string | null;
}) {
  const db = await database();
  const existing = await getAffiliatePartnerById(input.id);
  if (!existing) throw new Error("Affiliate partner not found.");
  const set: Record<string, unknown> = {};
  if (input.name !== undefined) set.name = input.name.trim().slice(0, 160);
  if (input.destinationUrl !== undefined) set.destinationUrl = affiliateDestination(input.destinationUrl);
  if (input.status !== undefined) set.status = input.status;
  if (input.commissionType !== undefined) set.commissionType = input.commissionType;
  if (input.commissionValue !== undefined) {
    const value = Number(input.commissionValue);
    if (!Number.isFinite(value) || value < 0) throw new Error("Commission value must be zero or greater.");
    const type = input.commissionType ?? existing.commissionType;
    if (type === "percentage" && value > 100) throw new Error("Percentage commission cannot exceed 100.");
    set.commissionValue = value.toFixed(2);
  }
  if (input.currency !== undefined) set.currency = input.currency.trim().toUpperCase().slice(0, 8);
  if (input.attributionDays !== undefined) set.attributionDays = Math.min(Math.max(input.attributionDays, 1), 180);
  if (input.termsVersion !== undefined) set.termsVersion = input.termsVersion?.trim().slice(0, 64) || null;
  if (Object.keys(set).length) await db.update(affiliatePartners).set(set).where(eq(affiliatePartners.id, input.id));
  return getAffiliatePartnerById(input.id);
}

export async function recordAffiliateClick(input: {
  partnerId: number;
  clickId: string;
  ip?: string;
  userAgent?: string;
  referrer?: string;
  landingPath?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmContent?: string;
  utmTerm?: string;
}) {
  const partner = await getAffiliatePartnerById(input.partnerId);
  if (!partner || partner.status !== "active") throw new Error("Affiliate partner is unavailable.");
  const clickId = input.clickId.trim().slice(0, 64);
  if (!/^[A-Za-z0-9_-]{16,64}$/.test(clickId)) throw new Error("Invalid affiliate click identifier.");
  await (await database()).insert(affiliateClicks).values({
    partnerId: input.partnerId,
    clickId,
    ipHash: input.ip ? affiliateHash(input.ip) : null,
    userAgentHash: input.userAgent ? affiliateHash(input.userAgent) : null,
    referrer: input.referrer?.slice(0, 2048) || null,
    landingPath: input.landingPath?.slice(0, 2048) || null,
    utmSource: input.utmSource?.slice(0, 160) || null,
    utmMedium: input.utmMedium?.slice(0, 160) || null,
    utmCampaign: input.utmCampaign?.slice(0, 160) || null,
    utmContent: input.utmContent?.slice(0, 160) || null,
    utmTerm: input.utmTerm?.slice(0, 160) || null,
  }).onDuplicateKeyUpdate({ set: { partnerId: input.partnerId } });
  return { clickId, destinationUrl: partner.destinationUrl, attributionDays: partner.attributionDays };
}

export async function getAffiliateClickById(clickId: string) {
  return (await (await database()).select({ click: affiliateClicks, partner: affiliatePartners })
    .from(affiliateClicks)
    .innerJoin(affiliatePartners, eq(affiliateClicks.partnerId, affiliatePartners.id))
    .where(and(eq(affiliateClicks.clickId, clickId), eq(affiliatePartners.status, "active")))
    .limit(1))[0] ?? null;
}

export async function recordAffiliateLead(input: {
  partnerId: number;
  clickId?: string | null;
  email: string;
  leadSource?: string;
  consentedAt?: Date;
}) {
  const partner = await getAffiliatePartnerById(input.partnerId);
  if (!partner || partner.status !== "active") return null;
  const emailHash = affiliateHash(normaliseAuthEmail(input.email));
  const db = await database();
  await db.insert(affiliateLeads).values({
    partnerId: partner.id,
    clickId: input.clickId?.slice(0, 64) || null,
    emailHash,
    leadSource: input.leadSource?.slice(0, 120) || null,
    consentedAt: input.consentedAt ?? new Date(),
  }).onDuplicateKeyUpdate({ set: { clickId: input.clickId?.slice(0, 64) || null, leadSource: input.leadSource?.slice(0, 120) || null, updatedAt: new Date() } });
  return (await db.select().from(affiliateLeads).where(and(eq(affiliateLeads.partnerId, partner.id), eq(affiliateLeads.emailHash, emailHash))).limit(1))[0] ?? null;
}

function calculateAffiliateCommission(partner: typeof affiliatePartners.$inferSelect, amount: number) {
  const value = Number(partner.commissionValue);
  return partner.commissionType === "percentage" ? Number((amount * value / 100).toFixed(2)) : Number(value.toFixed(2));
}

export async function recordAffiliateConversion(input: {
  partnerId: number;
  leadId?: number | null;
  clickId?: string | null;
  externalReference: string;
  eventType: string;
  amount: number;
  occurredAt?: Date;
  note?: string;
}) {
  const partner = await getAffiliatePartnerById(input.partnerId);
  if (!partner) throw new Error("Affiliate partner not found.");
  if (!Number.isFinite(input.amount) || input.amount < 0) throw new Error("Conversion amount must be zero or greater.");
  const commissionAmount = calculateAffiliateCommission(partner, input.amount);
  const db = await database();
  const existing = (await db.select().from(affiliateConversions).where(eq(affiliateConversions.externalReference, input.externalReference.trim().slice(0, 160))).limit(1))[0];
  if (existing) return existing;
  const result = await db.insert(affiliateConversions).values({
    partnerId: partner.id,
    leadId: input.leadId ?? null,
    clickId: input.clickId?.slice(0, 64) || null,
    externalReference: input.externalReference.trim().slice(0, 160),
    eventType: input.eventType.trim().slice(0, 80),
    amount: input.amount.toFixed(2),
    commissionAmount: commissionAmount.toFixed(2),
    currency: partner.currency,
    status: "pending",
    occurredAt: input.occurredAt ?? new Date(),
    note: input.note?.slice(0, 2000) || null,
  });
  return (await db.select().from(affiliateConversions).where(eq(affiliateConversions.id, Number(result[0].insertId))).limit(1))[0];
}

export async function approveAffiliateConversion(id: number, approvedBy: number) {
  const db = await database();
  await db.update(affiliateConversions).set({ status: "approved", approvedBy, approvedAt: new Date() }).where(and(eq(affiliateConversions.id, id), eq(affiliateConversions.status, "pending")));
  return (await db.select().from(affiliateConversions).where(eq(affiliateConversions.id, id)).limit(1))[0] ?? null;
}

export async function createAffiliatePayout(input: { partnerId: number; periodStart: string; periodEnd: string; createdBy: number; note?: string }) {
  const db = await database();
  const partner = await getAffiliatePartnerById(input.partnerId);
  if (!partner) throw new Error("Affiliate partner not found.");
  const start = asDate(input.periodStart);
  const end = asDate(input.periodEnd);
  if (!start || !end || start > end) throw new Error("Payout period is invalid.");
  const approved = await db.select().from(affiliateConversions).where(and(eq(affiliateConversions.partnerId, partner.id), eq(affiliateConversions.status, "approved"), sql`${affiliateConversions.occurredAt} >= ${start}`, sql`${affiliateConversions.occurredAt} < ${new Date(end.getTime() + 86_400_000)}`));
  const amount = approved.reduce((sum, item) => sum + Number(item.commissionAmount), 0);
  if (amount <= 0) throw new Error("No approved affiliate commissions are available for this period.");
  const payoutResult = await db.insert(affiliatePayouts).values({
    partnerId: partner.id,
    periodStart: start,
    periodEnd: end,
    amount: amount.toFixed(2),
    currency: partner.currency,
    status: "pending",
    createdBy: input.createdBy,
    note: input.note?.slice(0, 2000) || null,
  });
  const payoutId = Number(payoutResult[0].insertId);
  // Reel fix (N+1): one bulk insert and one bulk update instead of
  // two queries per approved conversion.
  await db.insert(affiliatePayoutItems).values(approved.map(conversion => ({ payoutId, conversionId: conversion.id, amount: conversion.commissionAmount })));
  await db.update(affiliateConversions).set({ status: "paid" }).where(and(inArray(affiliateConversions.id, approved.map(conversion => conversion.id)), eq(affiliateConversions.status, "approved")));
  return (await db.select().from(affiliatePayouts).where(eq(affiliatePayouts.id, payoutId)).limit(1))[0];
}

export async function listAffiliatePayouts() {
  return (await database()).select().from(affiliatePayouts).orderBy(desc(affiliatePayouts.createdAt));
}

export async function updateAffiliatePayoutStatus(input: { id: number; status: "approved" | "paid" | "void"; approvedBy?: number; paymentReference?: string; note?: string }) {
  const db = await database();
  const payout = (await db.select().from(affiliatePayouts).where(eq(affiliatePayouts.id, input.id)).limit(1))[0];
  if (!payout) throw new Error("Affiliate payout not found.");
  if (input.status === "approved" && payout.status !== "pending") throw new Error("Only pending payouts can be approved.");
  if (input.status === "paid" && payout.status !== "approved") throw new Error("Only approved payouts can be marked paid.");
  if (input.status === "void" && payout.status === "paid") throw new Error("Paid payouts cannot be voided.");
  if (input.status === "void" && payout.status !== "void") {
    const items = await db.select({ conversionId: affiliatePayoutItems.conversionId }).from(affiliatePayoutItems).where(eq(affiliatePayoutItems.payoutId, input.id));
    if (items.length) await db.update(affiliateConversions).set({ status: "approved" }).where(and(inArray(affiliateConversions.id, items.map(item => item.conversionId)), eq(affiliateConversions.status, "paid")));
  }
  await db.update(affiliatePayouts).set({
    status: input.status,
    approvedBy: input.approvedBy ?? payout.approvedBy,
    paymentReference: input.paymentReference?.slice(0, 160) || payout.paymentReference,
    note: input.note?.slice(0, 2000) ?? payout.note,
    paidAt: input.status === "paid" ? new Date() : payout.paidAt,
  }).where(eq(affiliatePayouts.id, input.id));
  return (await db.select().from(affiliatePayouts).where(eq(affiliatePayouts.id, input.id)).limit(1))[0];
}

export async function listAffiliateConversions(partnerId?: number) {
  return (await database()).select().from(affiliateConversions).where(partnerId ? eq(affiliateConversions.partnerId, partnerId) : undefined).orderBy(desc(affiliateConversions.occurredAt)).limit(500);
}


export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await database();
  const values: InsertUser = { openId: user.openId, lastSignedIn: user.lastSignedIn ?? new Date() };
  const updateSet: Record<string, unknown> = { lastSignedIn: values.lastSignedIn };
  for (const field of ["name", "email", "loginMethod"] as const) {
    if (user[field] !== undefined) {
      values[field] = user[field] ?? null;
      updateSet[field] = user[field] ?? null;
    }
  }
  if (user.role !== undefined) {
    values.role = user.role;
    updateSet.role = user.role;
  } else if (isConfiguredPlatformOwner(user)) {
    values.role = "admin";
    updateSet.role = "admin";
  }
  await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
}

export async function getUserByOpenId(openId: string) {
  const db = await database();
  return (await db.select().from(users).where(eq(users.openId, openId)).limit(1))[0];
}

export type ExternalAuthProvider = "google" | "email";

export function normaliseAuthEmail(value: string) {
  const email = value.trim().toLowerCase();
  if (email.length > 320) throw new Error("Enter a valid email address.");
  const atIndex = email.indexOf("@");
  const domain = atIndex >= 0 ? email.slice(atIndex + 1) : "";
  const domainParts = domain.split(".");
  if (
    atIndex <= 0 ||
    atIndex !== email.lastIndexOf("@") ||
    /\s/.test(email) ||
    domainParts.length < 2 ||
    domainParts.some(part => part.length === 0)
  ) {
    throw new Error("Enter a valid email address.");
  }
  return email;
}

export function normaliseGoogleProfileImageUrl(value: unknown) {
  if (typeof value !== "string" || value.length > 2048) return null;
  try {
    const url = new URL(value);
    const googleImageHost = url.hostname === "lh3.googleusercontent.com" || url.hostname.endsWith(".googleusercontent.com");
    return url.protocol === "https:" && googleImageHost ? url.toString() : null;
  } catch {
    return null;
  }
}

function externalOpenId(provider: ExternalAuthProvider) {
  return `external:${provider}:${crypto.randomUUID()}`;
}

export async function resolveExternalAuthIdentity(input: { provider: ExternalAuthProvider; providerSubject: string; email: string; name?: string | null; avatarUrl?: string | null }) {
  const db = await database();
  const providerSubject = input.providerSubject.trim();
  const email = normaliseAuthEmail(input.email);
  const avatarUrl = input.provider === "google" ? normaliseGoogleProfileImageUrl(input.avatarUrl) : null;
  if (!providerSubject || providerSubject.length > 320) throw new Error("External identity is invalid.");
  const existingIdentity = (await db.select().from(authIdentities).where(and(eq(authIdentities.provider, input.provider), eq(authIdentities.providerSubject, providerSubject))).limit(1))[0];
  if (existingIdentity) {
    const existingUser = (await db.select().from(users).where(eq(users.id, existingIdentity.userId)).limit(1))[0];
    if (!existingUser) throw new Error("External identity is not linked to an NSOS account.");
    await db.update(authIdentities).set({ lastUsedAt: new Date(), email }).where(eq(authIdentities.id, existingIdentity.id));
    if (avatarUrl && existingUser.avatarUrl !== avatarUrl) {
      await db.update(users).set({ avatarUrl }).where(eq(users.id, existingUser.id));
      existingUser.avatarUrl = avatarUrl;
    }
    await upsertUser({ openId: existingUser.openId, email, loginMethod: input.provider, lastSignedIn: new Date() });
    return existingUser;
  }

  // A matching email alone must not attach a newly verified external provider
  // to a pre-existing Manus user, because that user may already own tenant data.
  // External providers may share their own local account; linking a legacy
  // Manus account requires a separate explicit reauthentication flow.
  let user = (await db.select().from(users).where(and(eq(users.email, email), like(users.openId, "external:%"))).limit(1))[0];
  if (!user) {
    // A concurrent sign-in may have created an external account after the first
    // lookup. Reuse that account; only legacy identities require explicit linking.
    const emailUser = (await db.select().from(users).where(eq(users.email, email)).limit(1))[0];
    if (emailUser && !emailUser.openId.startsWith("external:")) {
      throw new Error("Existing NSOS accounts require explicit identity linking.");
    }
    user = emailUser;
    if (!user) {
      const created = await db.insert(users).values({ openId: externalOpenId(input.provider), name: input.name?.trim().slice(0, 255) || null, email, avatarUrl, loginMethod: input.provider, lastSignedIn: new Date() });
      user = (await db.select().from(users).where(eq(users.id, Number(created[0].insertId))).limit(1))[0];
    }
  }
  if (!user) throw new Error("Unable to create an NSOS account.");
  if (avatarUrl && user.avatarUrl !== avatarUrl) {
    await db.update(users).set({ avatarUrl }).where(eq(users.id, user.id));
    user.avatarUrl = avatarUrl;
  }
  await db.insert(authIdentities).values({ userId: user.id, provider: input.provider, providerSubject, email, lastUsedAt: new Date() }).onDuplicateKeyUpdate({ set: { lastUsedAt: new Date(), email } });
  const identity = (await db.select().from(authIdentities).where(and(eq(authIdentities.provider, input.provider), eq(authIdentities.providerSubject, providerSubject))).limit(1))[0];
  if (!identity) throw new Error("Unable to link the external identity.");
  const linkedUser = (await db.select().from(users).where(eq(users.id, identity.userId)).limit(1))[0];
  if (!linkedUser) throw new Error("External identity is not linked to an NSOS account.");
  await upsertUser({ openId: linkedUser.openId, email, loginMethod: input.provider, lastSignedIn: new Date() });
  return linkedUser;
}

export async function linkExternalAuthIdentity(input: { userId: number; provider: ExternalAuthProvider; providerSubject: string; email: string }) {
  const db = await database();
  const email = normaliseAuthEmail(input.email);
  const providerSubject = input.provider === "email" ? normaliseAuthEmail(input.providerSubject) : input.providerSubject.trim();
  if (!providerSubject || providerSubject.length > 320) throw new Error("External identity is invalid.");

  const user = (await db.select().from(users).where(eq(users.id, input.userId)).limit(1))[0];
  if (!user) throw new Error("The signed-in NSOS account could not be found.");
  if (!user.email || normaliseAuthEmail(user.email) !== email) {
    throw new Error("The verified provider email must match the signed-in NSOS account email.");
  }
  if (input.provider === "email" && providerSubject !== email) {
    throw new Error("The email identity does not match the verified account email.");
  }

  const existingIdentity = (await db.select().from(authIdentities).where(and(
    eq(authIdentities.provider, input.provider),
    eq(authIdentities.providerSubject, providerSubject),
  )).limit(1))[0];
  if (existingIdentity) {
    if (existingIdentity.userId !== user.id) throw new Error("This external identity is already linked to another NSOS account.");
    await db.update(authIdentities).set({ lastUsedAt: new Date(), email }).where(eq(authIdentities.id, existingIdentity.id));
    return user;
  }

  try {
    await db.insert(authIdentities).values({ userId: user.id, provider: input.provider, providerSubject, email, lastUsedAt: new Date() });
  } catch (insertError) {
    const racedIdentity = (await db.select().from(authIdentities).where(and(
      eq(authIdentities.provider, input.provider),
      eq(authIdentities.providerSubject, providerSubject),
    )).limit(1))[0];
    if (!racedIdentity) throw insertError;
    if (racedIdentity.userId !== user.id) {
      throw new Error("This external identity is already linked to another NSOS account.");
    }
    await db.update(authIdentities).set({ lastUsedAt: new Date(), email }).where(eq(authIdentities.id, racedIdentity.id));
  }

  return user;
}

export async function createAuthMagicLink(input: { email: string; redirectOrigin: string; purpose?: "signin" | "identity_link"; initiatingUserId?: number; initiatingSessionId?: string }) {
  const db = await database();
  const email = normaliseAuthEmail(input.email);
  const purpose = input.purpose ?? "signin";
  if (purpose === "identity_link" && (!Number.isSafeInteger(input.initiatingUserId) || !input.initiatingSessionId)) throw new Error("Account-link tokens require an initiating account and session.");
  if (purpose === "signin" && (input.initiatingUserId !== undefined || input.initiatingSessionId !== undefined)) throw new Error("Sign-in tokens cannot carry account-link session state.");
  const token = randomBytes(32).toString("base64url");
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const now = new Date();
  await db.insert(authMagicLinks).values({ email, tokenHash, redirectOrigin: input.redirectOrigin, purpose, initiatingUserId: input.initiatingUserId ?? null, initiatingSessionId: input.initiatingSessionId ?? null, expiresAt: new Date(now.getTime() + 15 * 60_000) });
  if (Math.random() < 0.05) void db.delete(authMagicLinks).where(sql`authMagicLinks.expiresAt < ${now}`);
  return token;
}

export async function getAuthMagicLink(token: string) {
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const db = await database();
  return (await db.select().from(authMagicLinks).where(and(eq(authMagicLinks.tokenHash, tokenHash), isNull(authMagicLinks.usedAt), gt(authMagicLinks.expiresAt, new Date()))).limit(1))[0] ?? null;
}

export async function consumeAuthMagicLink(token: string) {
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const db = await database();
  const link = (await db.select().from(authMagicLinks).where(eq(authMagicLinks.tokenHash, tokenHash)).limit(1))[0];
  if (!link) throw new Error("This sign-in link is invalid or has expired.");
  const updated = await db.update(authMagicLinks).set({ usedAt: new Date() }).where(and(eq(authMagicLinks.id, link.id), isNull(authMagicLinks.usedAt), gt(authMagicLinks.expiresAt, new Date())));
  const affectedRows = Number((updated as any)?.[0]?.affectedRows ?? (updated as any)?.affectedRows ?? 0);
  if (affectedRows !== 1) throw new Error("This sign-in link has already been used or has expired.");
  return link;
}

export function sessionDeviceLabel(userAgent: string | undefined) {
  const value = userAgent ?? "";
  const platform = /iPhone|iPad|iPod/i.test(value) ? "iPhone or iPad" : /Android/i.test(value) ? "Android device" : /Windows/i.test(value) ? "Windows device" : /Macintosh|Mac OS X/i.test(value) ? "Mac" : /Linux/i.test(value) ? "Linux device" : "Unknown device";
  const browser = /Edg\//i.test(value) ? "Microsoft Edge" : /OPR\//i.test(value) ? "Opera" : /Firefox\//i.test(value) ? "Firefox" : /Chrome\//i.test(value) && !/Chromium/i.test(value) ? "Chrome" : /Safari\//i.test(value) && !/Chrome\//i.test(value) ? "Safari" : "Browser";
  return `${browser} on ${platform}`;
}

export type SessionDeviceKind = "desktop" | "mobile" | "tablet" | "unknown";

export function sessionDeviceKind(userAgent: string | undefined): SessionDeviceKind {
  const value = userAgent ?? "";
  if (/iPad|Tablet|Kindle|Silk\//i.test(value)) return "tablet";
  if (/iPhone|iPod|Android.*Mobile|Windows Phone/i.test(value)) return "mobile";
  if (/Windows|Macintosh|Mac OS X|Linux|CrOS/i.test(value)) return "desktop";
  return "unknown";
}

export function sessionLocationLabel(timeZone: string | undefined) {
  const value = timeZone?.trim();
  if (!value || value.length > 80 || !/^[A-Za-z]+(?:\/[A-Za-z_+-]+)+$/.test(value)) return null;
  const country = value === "Africa/Lagos" ? "Nigeria" : value === "Africa/Accra" ? "Ghana" : value === "Africa/Nairobi" ? "Kenya" : value === "Africa/Johannesburg" ? "South Africa" : undefined;
  return country ? `${country} · ${value}` : value.replace(/_/g, " ");
}

export function legacySessionId(sessionToken: string) {
  return `legacy:${createHmac("sha256", encryptionKey()).update(sessionToken).digest("hex").slice(0, 48)}`;
}

export async function createUserSession(input: { userId: number; source: string; userAgent?: string; timeZone?: string; expiresAt: Date }) {
  const id = crypto.randomUUID();
  const userAgent = input.userAgent?.slice(0, 512) || null;
  const source = input.source.slice(0, 32);
  const deviceLabel = sessionDeviceLabel(userAgent ?? undefined);
  const locationLabel = sessionLocationLabel(input.timeZone);
  const db = await database();
  await db.insert(userSessions).values({ id, userId: input.userId, source, deviceLabel, userAgent, locationLabel, expiresAt: input.expiresAt });
  await db.insert(userSecurityActivity).values({ userId: input.userId, eventType: "session_verified", deviceLabel, locationLabel, source });
  return id;
}

export async function ensureActiveUserSession(input: { userId: number; sessionId: string; source: string; userAgent?: string; timeZone?: string; expiresAt: Date }) {
  const db = await database();
  const now = new Date();
  const existing = (await db.select().from(userSessions).where(eq(userSessions.id, input.sessionId)).limit(1))[0];
  if (existing) {
    if (existing.userId !== input.userId || existing.revokedAt || existing.expiresAt <= now) return false;
    await db.update(userSessions).set({ lastSeenAt: now }).where(eq(userSessions.id, input.sessionId));
    return true;
  }
  const userAgent = input.userAgent?.slice(0, 512) || null;
  await db.insert(userSessions).values({ id: input.sessionId, userId: input.userId, source: input.source.slice(0, 32), deviceLabel: sessionDeviceLabel(userAgent ?? undefined), userAgent, locationLabel: sessionLocationLabel(input.timeZone), expiresAt: input.expiresAt, lastSeenAt: now });
  await db.insert(userSecurityActivity).values({ userId: input.userId, eventType: "session_verified", deviceLabel: sessionDeviceLabel(userAgent ?? undefined), locationLabel: sessionLocationLabel(input.timeZone), source: input.source.slice(0, 32), occurredAt: now });
  return true;
}

export async function listActiveUserSessions(userId: number) {
  const now = new Date();
  return (await (await database()).select({ id: userSessions.id, source: userSessions.source, deviceLabel: userSessions.deviceLabel, userAgent: userSessions.userAgent, locationLabel: userSessions.locationLabel, createdAt: userSessions.createdAt, lastSeenAt: userSessions.lastSeenAt, expiresAt: userSessions.expiresAt }).from(userSessions).where(and(eq(userSessions.userId, userId), isNull(userSessions.revokedAt), gt(userSessions.expiresAt, now))).orderBy(desc(userSessions.lastSeenAt))).map(({ userAgent, ...session }) => ({ ...session, deviceKind: sessionDeviceKind(userAgent ?? undefined) }));
}

export async function updateUserSessionLocation(input: { userId: number; sessionId: string; timeZone?: string }) {
  const locationLabel = sessionLocationLabel(input.timeZone);
  if (!locationLabel) return false;
  const updated = await (await database()).update(userSessions).set({ locationLabel, lastSeenAt: new Date() }).where(and(eq(userSessions.id, input.sessionId), eq(userSessions.userId, input.userId), isNull(userSessions.revokedAt)));
  return Number((updated as any)?.[0]?.affectedRows ?? (updated as any)?.affectedRows ?? 0) === 1;
}

export async function revokeUserSession(input: { userId: number; sessionId: string; reason: string }) {
  const db = await database();
  const session = (await db.select({ deviceLabel: userSessions.deviceLabel, locationLabel: userSessions.locationLabel, source: userSessions.source }).from(userSessions).where(and(eq(userSessions.id, input.sessionId), eq(userSessions.userId, input.userId), isNull(userSessions.revokedAt))).limit(1))[0];
  if (!session) return false;
  const occurredAt = new Date();
  const updated = await db.update(userSessions).set({ revokedAt: occurredAt, revokedReason: input.reason.slice(0, 96) }).where(and(eq(userSessions.id, input.sessionId), eq(userSessions.userId, input.userId), isNull(userSessions.revokedAt)));
  const revoked = Number((updated as any)?.[0]?.affectedRows ?? (updated as any)?.affectedRows ?? 0) === 1;
  if (revoked) await db.insert(userSecurityActivity).values({ userId: input.userId, eventType: "session_revoked", deviceLabel: session.deviceLabel, locationLabel: session.locationLabel, source: session.source, occurredAt });
  return revoked;
}

export async function revokeOtherUserSessions(input: { userId: number; currentSessionId: string; reason: string }) {
  const db = await database();
  const active = await listActiveUserSessions(input.userId);
  const targets = active.filter(session => session.id !== input.currentSessionId);
  const occurredAt = new Date();
  await Promise.all(targets.map(session => db.update(userSessions).set({ revokedAt: occurredAt, revokedReason: input.reason.slice(0, 96) }).where(and(eq(userSessions.id, session.id), eq(userSessions.userId, input.userId), isNull(userSessions.revokedAt)))));
  if (targets.length) await db.insert(userSecurityActivity).values(targets.map(session => ({ userId: input.userId, eventType: "session_revoked", deviceLabel: session.deviceLabel, locationLabel: session.locationLabel, source: session.source, occurredAt })));
  return targets.length;
}

export async function listUserSecurityActivity(userId: number, limit = 20) {
  const safeLimit = Math.min(Math.max(Math.trunc(limit), 1), 50);
  return (await (await database()).select({ id: userSecurityActivity.id, eventType: userSecurityActivity.eventType, deviceLabel: userSecurityActivity.deviceLabel, locationLabel: userSecurityActivity.locationLabel, source: userSecurityActivity.source, occurredAt: userSecurityActivity.occurredAt }).from(userSecurityActivity).where(eq(userSecurityActivity.userId, userId)).orderBy(desc(userSecurityActivity.occurredAt)).limit(safeLimit));
}

export async function listUserSchools(userId: number) {
  const db = await database();
  return db
    .select({ id: schools.id, name: schools.name, shortCode: schools.shortCode, state: schools.state, operatingType: schools.operatingType, role: schoolMemberships.role })
    .from(schoolMemberships)
    .innerJoin(schools, eq(schoolMemberships.schoolId, schools.id))
    .where(and(eq(schoolMemberships.userId, userId), eq(schoolMemberships.status, "active")));
}

export function isPublicAdmissionsOpen(website: { admissionsEnabled: boolean } | null | undefined) {
  return website?.admissionsEnabled === true;
}

export async function getSchoolByCode(shortCode: string) {
  const db = await database();
  const school = (await db.select({ id: schools.id, name: schools.name, shortCode: schools.shortCode, state: schools.state }).from(schools).where(eq(schools.shortCode, shortCode.trim().toUpperCase())).limit(1))[0];
  if (!school) return undefined;
  // Public admissions are closed until the school explicitly enables them in
  // Website studio (which creates the website row). A new or staging tenant
  // with admissions off must not collect applications via a guessed code.
  const website = (await db.select({ admissionsEnabled: schoolWebsites.admissionsEnabled }).from(schoolWebsites).where(eq(schoolWebsites.schoolId, school.id)).limit(1))[0];
  if (!isPublicAdmissionsOpen(website)) return undefined;
  const template = await getSchoolDocumentTemplate(school.id);
  const admissionClasses = await db.select({ id: classes.id, name: classes.name, level: classes.level }).from(classes).where(and(eq(classes.schoolId, school.id), eq(classes.status, "active"))).orderBy(classes.name).limit(100);
  return { ...school, admissionTemplate: publicAdmissionTemplate(template), admissionClasses };
}

const RESERVED_SHORT_CODES = new Set(["WWW","API","ADMIN","NSOS","OAE","CLINIC","KIROS","APP","AUTH","MAIL","SUPPORT","HELP","BILLING","PLATFORM","SYSTEM","ROOT"]);
export async function createSchool(input: { name: string; shortCode: string; operatingType?: "school" | "vocational_institute" | "coaching_centre" | "online_training_provider" | "hybrid_learning_provider" | "corporate_academy"; state?: string; email?: string; phone?: string; createdBy: number }) {
  if (RESERVED_SHORT_CODES.has(input.shortCode.trim().toUpperCase())) throw new Error("That school code is reserved. Choose a different code.");
  const db = await database();
  const created = await db.insert(schools).values({ ...input, shortCode: input.shortCode.trim().toUpperCase(), currency: "NGN", timezone: "Africa/Lagos" });
  const schoolId = Number(created[0].insertId);
  await db.insert(schoolMemberships).values({ schoolId, userId: input.createdBy, role: "owner", status: "active" });
  await db.insert(schoolSubscriptions).values({ schoolId, status: "trial", billingCycle: "manual", assignedBy: input.createdBy, note: "Commercial plan not yet assigned." });
  await recordSecurityAuditEvent({ schoolId, actorUserId: input.createdBy, eventType: "institution_workspace_created", targetType: "learning_organisation", targetId: schoolId, metadata: { operatingType: input.operatingType ?? "school", ownerMembershipCreated: true, peopleCreated: false, financialRecordsCreated: false } });
  return { schoolId };
}

type PlatformSubscriptionStatus = "trial" | "active" | "payment_due" | "suspended" | "cancelled";
type PlatformBillingCycle = "monthly" | "annual" | "manual";

export async function getPlatformRevenueOverview() {
  const db = await database();
  const [plans, schoolRows, subscriptions, billingRecords] = await Promise.all([
    db.select().from(subscriptionPlans).orderBy(desc(subscriptionPlans.createdAt)),
    db.select({ id: schools.id, name: schools.name, shortCode: schools.shortCode, state: schools.state, createdAt: schools.createdAt }).from(schools).orderBy(desc(schools.createdAt)),
    db.select().from(schoolSubscriptions),
    db.select().from(platformBillingRecords).orderBy(desc(platformBillingRecords.createdAt)),
  ]);
  const schoolsWithRevenue = schoolRows.map(school => {
    const subscription = subscriptions.find(item => item.schoolId === school.id) ?? null;
    const plan = subscription?.planId ? plans.find(item => item.id === subscription.planId) ?? null : null;
    const records = billingRecords.filter(item => item.schoolId === school.id);
    return { ...school, subscription, plan, billingRecords: records };
  });
  const issued = billingRecords.filter(record => record.status === "issued" || record.status === "paid");
  const collected = billingRecords.filter(record => record.status === "paid");
  return {
    plans,
    schools: schoolsWithRevenue,
    metrics: {
      schoolCount: schoolRows.length,
      activeSubscriptions: subscriptions.filter(item => item.status === "active").length,
      paymentDueSubscriptions: subscriptions.filter(item => item.status === "payment_due").length,
      invoiced: issued.reduce((total, record) => total + Number(record.amount), 0),
      collected: collected.reduce((total, record) => total + Number(record.amount), 0),
    },
  };
}

export async function createSubscriptionPlan(input: { code: string; name: string; description?: string; monthlyAmount: number; annualAmount: number; studentLimit?: number; createdBy: number }) {
  const db = await database();
  const code = input.code.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "_");
  if (!code) throw new Error("A subscription plan code is required.");
  const created = await db.insert(subscriptionPlans).values({ code, name: input.name.trim(), description: input.description?.trim() || null, monthlyAmount: String(input.monthlyAmount), annualAmount: String(input.annualAmount), studentLimit: input.studentLimit ?? null, createdBy: input.createdBy });
  return { planId: Number(created[0].insertId) };
}

export async function assignSchoolSubscription(input: { schoolId: number; planId?: number; status: PlatformSubscriptionStatus; billingCycle: PlatformBillingCycle; startsAt?: string; endsAt?: string; note?: string; assignedBy: number }) {
  const db = await database();
  const school = (await db.select({ id: schools.id }).from(schools).where(eq(schools.id, input.schoolId)).limit(1))[0];
  if (!school) throw new Error("School not found.");
  if (input.planId) {
    const plan = (await db.select().from(subscriptionPlans).where(eq(subscriptionPlans.id, input.planId)).limit(1))[0];
    if (!plan || plan.status !== "active") throw new Error("Select an active subscription plan.");
  }
  const startsAt = input.startsAt ? asDate(input.startsAt) : new Date();
  const endsAt = input.endsAt ? asDate(input.endsAt) : null;
  if (endsAt && startsAt && endsAt <= startsAt) throw new Error("Subscription end date must be after its start date.");
  const values = { schoolId: input.schoolId, planId: input.planId ?? null, status: input.status, billingCycle: input.billingCycle, startsAt, endsAt, note: input.note?.trim() || null, assignedBy: input.assignedBy };
  await db.insert(schoolSubscriptions).values(values).onDuplicateKeyUpdate({ set: values });
  return getSchoolSubscription(input.schoolId);
}

export async function getSchoolSubscription(schoolId: number) {
  const db = await database();
  const subscription = (await db.select().from(schoolSubscriptions).where(eq(schoolSubscriptions.schoolId, schoolId)).limit(1))[0] ?? null;
  const plan = subscription?.planId ? (await db.select().from(subscriptionPlans).where(eq(subscriptionPlans.id, subscription.planId)).limit(1))[0] ?? null : null;
  const billingRecords = await db.select({ id: platformBillingRecords.id, invoiceNo: platformBillingRecords.invoiceNo, amount: platformBillingRecords.amount, currency: platformBillingRecords.currency, status: platformBillingRecords.status, issueDate: platformBillingRecords.issueDate, dueDate: platformBillingRecords.dueDate, paidAt: platformBillingRecords.paidAt, paymentMethod: platformBillingRecords.paymentMethod }).from(platformBillingRecords).where(eq(platformBillingRecords.schoolId, schoolId)).orderBy(desc(platformBillingRecords.createdAt));
  return { subscription, plan, billingRecords };
}

export async function issuePlatformBillingRecord(input: { schoolId: number; issueDate: string; dueDate?: string; note?: string; createdBy: number }) {
  const db = await database();
  const subscription = (await db.select().from(schoolSubscriptions).where(eq(schoolSubscriptions.schoolId, input.schoolId)).limit(1))[0];
  if (!subscription?.planId) throw new Error("Assign an active subscription plan before issuing a platform billing record.");
  const plan = (await db.select().from(subscriptionPlans).where(eq(subscriptionPlans.id, subscription.planId)).limit(1))[0];
  if (!plan || plan.status !== "active") throw new Error("The assigned subscription plan is unavailable for billing.");
  const amount = subscription.billingCycle === "annual" ? Number(plan.annualAmount) : Number(plan.monthlyAmount);
  if (subscription.billingCycle === "manual" || amount <= 0) throw new Error("Set a paid monthly or annual plan before issuing a platform billing record.");
  const created = await db.insert(platformBillingRecords).values({ schoolId: input.schoolId, subscriptionId: subscription.id, planId: plan.id, invoiceNo: makeNumber("NSOS"), amount: String(amount), currency: plan.currency, status: "issued", issueDate: asDate(input.issueDate)!, dueDate: asDate(input.dueDate), note: input.note?.trim() || null, createdBy: input.createdBy });
  return { billingRecordId: Number(created[0].insertId), schoolId: input.schoolId };
}

export async function recordPlatformBillingPayment(input: { billingRecordId: number; paidAt: string; paymentMethod: "bank_transfer" | "card" | "manual"; providerReference?: string; settledBy: number }) {
  const db = await database();
  const record = (await db.select().from(platformBillingRecords).where(eq(platformBillingRecords.id, input.billingRecordId)).limit(1))[0];
  if (!record) throw new Error("Platform billing record not found.");
  if (record.status !== "issued") throw new Error("Only an issued platform billing record can be marked as paid.");
  await db.update(platformBillingRecords).set({ status: "paid", paidAt: asDate(input.paidAt) ?? new Date(), paymentMethod: input.paymentMethod, providerReference: input.providerReference?.trim() || null, settledBy: input.settledBy }).where(and(eq(platformBillingRecords.id, input.billingRecordId), eq(platformBillingRecords.status, "issued")));
  return { schoolId: record.schoolId, billingRecordId: record.id };
}

export async function listProviderConfigurations(schoolId: number) {
  const db = await database();
  const rows = await db.select().from(providerConfigurations).where(eq(providerConfigurations.schoolId, schoolId));
  return (["payment", "sms", "whatsapp", "email", "in_app"] as const).map(channel => {
    const row = rows.find(item => item.channel === channel);
    const hasCredentials = Boolean(row?.encryptedCredentials);
    const hasWebhookSecret = Boolean(row?.encryptedCredentials && openProviderCredentials(row.encryptedCredentials).webhookSecret);
    return row
      ? { id: row.id, channel, provider: row.provider, status: row.status, configuration: row.configuration as Record<string, unknown>, hasCredentials, hasWebhookSecret, readiness: providerReadiness(channel, row.provider, hasCredentials, row.status), lastValidatedAt: row.lastValidatedAt, updatedAt: row.updatedAt }
      : { id: null, channel, provider: providerChannelDefaults[channel], status: "draft" as const, configuration: {}, hasCredentials: false, hasWebhookSecret: false, readiness: "Not configured", lastValidatedAt: null, updatedAt: null };
  });
}

export async function getEmailServiceReadiness(schoolId: number) {
  const db = await database();
  const recent = await db.select({ id: messageLogs.id, status: messageLogs.status, createdAt: messageLogs.createdAt, sentAt: messageLogs.sentAt }).from(messageLogs).where(and(eq(messageLogs.schoolId, schoolId), eq(messageLogs.channel, "email"))).orderBy(desc(messageLogs.createdAt)).limit(12);
  const sender = ENV.authEmailFrom.trim();
  const senderAddress = sender.match(/<([^>]+)>/)?.[1] ?? sender;
  const senderDomain = senderAddress.includes("@") ? senderAddress.split("@").pop()?.toLowerCase() ?? null : null;
  const failedCount = recent.filter(item => item.status === "failed").length;
  const acceptedCount = recent.filter(item => item.status === "sent").length;
  const managedSenderNeedsVerification = !senderDomain || senderDomain === "resend.dev";
  const status = !sender ? "not_configured" : failedCount > 0 ? "action_required" : managedSenderNeedsVerification ? "awaiting_domain_verification" : "monitoring";
  return { status, senderAddress: senderAddress || null, senderDomain, recentAttemptCount: recent.length, failedCount, acceptedCount, managedSenderNeedsVerification, lastAttemptAt: recent[0]?.createdAt ?? null, launchChecklist: ["Confirm the nsos.ng registration and DNS access.", "Add the provider-issued sender-domain DNS records.", "Verify the sender domain in the email provider.", "Update the NSOS sender address and send a controlled invitation test."] };
}

export async function saveProviderConfiguration(input: { schoolId: number; channel: ProviderChannel; provider: string; status: "draft" | "ready" | "disabled"; configuration: Record<string, unknown>; credentials?: ProviderCredentials; clearCredentials?: boolean; configuredBy: number }) {
  const db = await database();
  if (!providersByChannel[input.channel].includes(input.provider)) throw new Error("Select a provider that supports the chosen NSOS communication channel.");
  const existing = (await db.select().from(providerConfigurations).where(and(eq(providerConfigurations.schoolId, input.schoolId), eq(providerConfigurations.channel, input.channel))).limit(1))[0];
  const encryptedCredentials = input.clearCredentials ? null : sealProviderCredentials(input.credentials ?? {}) ?? existing?.encryptedCredentials ?? null;
  if (input.status === "ready" && providerRequiresCredentials(input.provider) && !encryptedCredentials) throw new Error("Store provider credentials before marking this configuration ready.");
  const values = { schoolId: input.schoolId, category: providerCategoryForChannel(input.channel), channel: input.channel, provider: input.provider, status: input.status, configuration: input.configuration, encryptedCredentials, configuredBy: input.configuredBy, lastValidatedAt: null };
  await db.insert(providerConfigurations).values(values).onDuplicateKeyUpdate({ set: values });
  await recordSecurityAuditEvent({ schoolId: input.schoolId, actorUserId: input.configuredBy, eventType: input.clearCredentials ? "provider_credentials_cleared" : "provider_configuration_saved", targetType: "provider_configuration", targetId: `${input.channel}:${input.provider}`, metadata: { channel: input.channel, provider: input.provider, status: input.status, credentialsState: input.clearCredentials ? "cleared" : encryptedCredentials ? "stored" : "not_provided" } });
  return listProviderConfigurations(input.schoolId);
}

export async function getSmsWebhookVerificationSecret(schoolId: number, provider: "termii" | "twilio") {
  const db = await database();
  const configuration = (await db.select().from(providerConfigurations).where(and(eq(providerConfigurations.schoolId, schoolId), eq(providerConfigurations.channel, "sms"), eq(providerConfigurations.provider, provider), eq(providerConfigurations.status, "ready"))).limit(1))[0];
  if (!configuration) return undefined;
  const credentials = openProviderCredentials(configuration.encryptedCredentials);
  return provider === "termii" ? credentials.webhookSecret : credentials.secretKey;
}

export async function updateProviderSmsDeliveryStatus(input: { schoolId: number; providerMessageId: string; deliveryState: SmsDeliveryState }) {
  const db = await database();
  const log = (await db.select().from(messageLogs).where(and(eq(messageLogs.schoolId, input.schoolId), eq(messageLogs.providerMessageId, input.providerMessageId), eq(messageLogs.channel, "sms"))).limit(1))[0];
  if (!log) return { updated: false, reason: "message_not_found" as const };
  if (!canApplySmsDeliveryTransition(log.status, input.deliveryState)) return { updated: false, reason: input.deliveryState === "pending" ? "non_terminal_event" as const : "already_terminal" as const, status: log.status };
  const status = input.deliveryState === "delivered" ? "sent" : "failed";
  await db.update(messageLogs).set({ status, sentAt: status === "sent" ? new Date() : null }).where(and(eq(messageLogs.id, log.id), eq(messageLogs.schoolId, input.schoolId), eq(messageLogs.status, "queued")));
  return { updated: true, status };
}

export async function testProviderConnection(schoolId: number, channel: ProviderChannel) {
  const db = await database();
  const configuration = (await db.select().from(providerConfigurations).where(and(eq(providerConfigurations.schoolId, schoolId), eq(providerConfigurations.channel, channel))).limit(1))[0];
  if (!configuration) throw new Error("Configure this provider before testing its connection.");
  if (configuration.status === "disabled") throw new Error("Enable or save this provider as a draft before testing it.");
  const credentials = openProviderCredentials(configuration.encryptedCredentials);
  const request = providerTestRequest(configuration.provider, credentials);
  if (!request) return { ok: true, message: "This internal workflow is ready; it does not require an external connection.", testedAt: new Date() };
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8_000);
  try {
    const response = await fetch(request.url, { ...request.init, method: "GET", signal: controller.signal, headers: { Accept: "application/json", ...(request.init.headers ?? {}) } });
    if (!response.ok) return { ok: false, message: `The provider rejected the verification request (HTTP ${response.status}). Check the saved credentials and account permissions.`, testedAt: new Date() };
    const testedAt = new Date();
    await db.update(providerConfigurations).set({ lastValidatedAt: testedAt }).where(eq(providerConfigurations.id, configuration.id));
    return { ok: true, message: "Connection verified. No payment or notification was sent.", testedAt };
  } catch (error) {
    const timedOut = error instanceof DOMException && error.name === "AbortError";
    return { ok: false, message: timedOut ? "The provider did not respond within eight seconds." : "NSOS could not reach the provider. Check network access and provider availability.", testedAt: new Date() };
  } finally {
    clearTimeout(timeout);
  }
}

function metaAccountId(value: string) {
  const normalized = value.trim().replace(/^act_/i, "");
  if (!/^\d{3,80}$/.test(normalized)) throw new Error("Enter the numeric Meta ad account ID, with or without the act_ prefix.");
  return `act_${normalized}`;
}

function advertisingAccountView(account?: typeof schoolAdvertisingAccounts.$inferSelect) {
  return account
    ? { id: account.id, provider: account.provider, status: account.status, accountName: account.accountName, externalAccountId: account.externalAccountId, currency: account.currency, hasAccessToken: Boolean(account.encryptedCredentials && openProviderCredentials(account.encryptedCredentials).apiKey), webhookStatus: account.webhookStatus, lastValidatedAt: account.lastValidatedAt, updatedAt: account.updatedAt }
    : { id: null, provider: "meta" as const, status: "not_connected" as const, accountName: null, externalAccountId: null, currency: "NGN", hasAccessToken: false, webhookStatus: "not_configured" as const, lastValidatedAt: null, updatedAt: null };
}

export async function getAdvertisingWorkspace(schoolId: number) {
  const db = await database();
  const account = (await db.select().from(schoolAdvertisingAccounts).where(and(eq(schoolAdvertisingAccounts.schoolId, schoolId), eq(schoolAdvertisingAccounts.provider, "meta"))).limit(1))[0];
  const campaigns = await db.select().from(advertisingCampaigns).where(eq(advertisingCampaigns.schoolId, schoolId)).orderBy(desc(advertisingCampaigns.updatedAt));
  return {
    account: advertisingAccountView(account),
    campaigns: campaigns.map(campaign => ({ ...campaign, dailyBudget: Number(campaign.dailyBudget), totalBudget: Number(campaign.totalBudget), audienceSummary: campaign.audienceSummary as AdvertisingAudience })),
    summary: {
      draft: campaigns.filter(campaign => campaign.status === "draft").length,
      awaitingApproval: campaigns.filter(campaign => campaign.status === "pending_approval").length,
      approved: campaigns.filter(campaign => campaign.status === "approved").length,
      live: campaigns.filter(campaign => campaign.status === "active").length,
    },
  };
}

export async function generateAdvertisingCopySuggestions(input: { schoolId: number; objective: "lead_generation" | "website_visits" | "awareness"; audienceSummary: AdvertisingAudience; guidance?: string }) {
  const school = (await (await database()).select({ name: schools.name }).from(schools).where(eq(schools.id, input.schoolId)).limit(1))[0];
  if (!school) throw new Error("School workspace not found.");
  return generateReviewableAdCopy({ schoolName: school.name, objective: input.objective, locations: input.audienceSummary.locations, ageMin: input.audienceSummary.ageMin, ageMax: input.audienceSummary.ageMax, audienceNote: input.audienceSummary.note, guidance: input.guidance });
}

async function tutorWithSubject(schoolId: number, tutorId: number) {
  const row = (await (await database()).select({ tutor: aiTutors, subjectName: subjects.name, subjectCode: subjects.code }).from(aiTutors).innerJoin(subjects, and(eq(aiTutors.subjectId, subjects.id), eq(subjects.schoolId, schoolId))).where(and(eq(aiTutors.id, tutorId), eq(aiTutors.schoolId, schoolId))).limit(1))[0];
  if (!row) throw new Error("AI tutor not found in this school workspace.");
  return row;
}

export async function getAiTutorWorkspace(schoolId: number) {
  const db = await database();
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const rollingThirtyDayStart = new Date(today);
  rollingThirtyDayStart.setUTCDate(rollingThirtyDayStart.getUTCDate() - 29);
  const [tutors, subjectList, supervisors, openEscalations, feedbackSummaries, usageToday, usageThirtyDays] = await Promise.all([
    db.select({ tutor: aiTutors, subjectName: subjects.name, subjectCode: subjects.code, supervisorName: users.name }).from(aiTutors).innerJoin(subjects, eq(aiTutors.subjectId, subjects.id)).leftJoin(users, eq(aiTutors.supervisorUserId, users.id)).where(eq(aiTutors.schoolId, schoolId)).orderBy(desc(aiTutors.updatedAt)),
    db.select().from(subjects).where(and(eq(subjects.schoolId, schoolId), eq(subjects.status, "active"))).orderBy(subjects.name),
    db.select({ userId: schoolMemberships.userId, name: users.name, role: schoolMemberships.role }).from(schoolMemberships).innerJoin(users, eq(schoolMemberships.userId, users.id)).where(and(eq(schoolMemberships.schoolId, schoolId), eq(schoolMemberships.status, "active"), or(eq(schoolMemberships.role, "owner"), eq(schoolMemberships.role, "admin"), eq(schoolMemberships.role, "teacher")))).orderBy(users.name),
    db.select({ tutorId: aiTutorEscalations.tutorId, count: sql<number>`count(*)` }).from(aiTutorEscalations).where(and(eq(aiTutorEscalations.schoolId, schoolId), eq(aiTutorEscalations.status, "open"))).groupBy(aiTutorEscalations.tutorId),
    db.select({ tutorId: aiTutorFeedback.tutorId, total: sql<number>`count(*)`, helpful: sql<number>`sum(case when ${aiTutorFeedback.helpfulness} = 'helpful' then 1 else 0 end)`, partlyHelpful: sql<number>`sum(case when ${aiTutorFeedback.helpfulness} = 'partly_helpful' then 1 else 0 end)`, notHelpful: sql<number>`sum(case when ${aiTutorFeedback.helpfulness} = 'not_helpful' then 1 else 0 end)` }).from(aiTutorFeedback).where(eq(aiTutorFeedback.schoolId, schoolId)).groupBy(aiTutorFeedback.tutorId),
    db.select({ questions: sql<number>`coalesce(sum(${aiTutorSessionSummaries.questionCount}), 0)`, supportRequests: sql<number>`coalesce(sum(${aiTutorSessionSummaries.escalationCount}), 0)` }).from(aiTutorSessionSummaries).where(and(eq(aiTutorSessionSummaries.schoolId, schoolId), sql`${aiTutorSessionSummaries.sessionDate} >= ${today}`)),
    db.select({ questions: sql<number>`coalesce(sum(${aiTutorSessionSummaries.questionCount}), 0)`, supportRequests: sql<number>`coalesce(sum(${aiTutorSessionSummaries.escalationCount}), 0)` }).from(aiTutorSessionSummaries).where(and(eq(aiTutorSessionSummaries.schoolId, schoolId), sql`${aiTutorSessionSummaries.sessionDate} >= ${rollingThirtyDayStart}`)),
  ]);
  const escalationCounts = new Map(openEscalations.map(item => [item.tutorId, Number(item.count)]));
  const feedbackByTutor = new Map(feedbackSummaries.map(item => [item.tutorId, { total: Number(item.total), helpful: Number(item.helpful ?? 0), partlyHelpful: Number(item.partlyHelpful ?? 0), notHelpful: Number(item.notHelpful ?? 0) }]));
  const activeTutors = tutors.filter(item => item.tutor.status === "active").map(item => item.tutor);
  return { tutors: tutors.map(item => ({ ...item.tutor, subjectName: item.subjectName, subjectCode: item.subjectCode, supervisorName: item.supervisorName ?? "Assigned school supervisor", openEscalations: escalationCounts.get(item.tutor.id) ?? 0, feedback: feedbackByTutor.get(item.tutor.id) ?? { total: 0, helpful: 0, partlyHelpful: 0, notHelpful: 0 } })), subjects: subjectList, supervisors, usage: { questionsToday: Number(usageToday[0]?.questions ?? 0), questionsLast30Days: Number(usageThirtyDays[0]?.questions ?? 0), supportRequestsToday: Number(usageToday[0]?.supportRequests ?? 0), supportRequestsLast30Days: Number(usageThirtyDays[0]?.supportRequests ?? 0), activeTutorCount: activeTutors.length, configuredDailyQuestionLimits: activeTutors.map(tutor => ({ tutorId: tutor.id, limit: tutor.dailyQuestionLimit })), note: "This is a tenant aggregate usage envelope, not a token, provider invoice, or currency-cost estimate. Learner conversations are not retained." } };
}

export async function getTeacherAiTutorAnalytics(schoolId: number, userId: number) {
  const db = await database();
  const staff = (await db.select().from(staffProfiles).where(and(eq(staffProfiles.schoolId, schoolId), eq(staffProfiles.userId, userId), eq(staffProfiles.employmentStatus, "active"))).limit(1))[0];
  if (!staff) return { linkedTeacher: false, assignments: [], summary: { activeTutors: 0, eligibleLearners: 0, adaptationEnabled: 0, feedbackSignals: 0, styles: emptyTeachingStyleCounts() }, tutorClasses: [], learners: [] };
  const assignments = await db.select({ classId: classSubjects.classId, subjectId: classSubjects.subjectId, className: classes.name, classLevel: classes.level, subjectName: subjects.name, subjectCode: subjects.code }).from(classSubjects).innerJoin(classes, eq(classSubjects.classId, classes.id)).innerJoin(subjects, eq(classSubjects.subjectId, subjects.id)).where(and(eq(classSubjects.schoolId, schoolId), eq(classSubjects.teacherId, staff.id), eq(classes.status, "active"), eq(subjects.status, "active")));
  if (!assignments.length) return { linkedTeacher: true, assignments: [], summary: { activeTutors: 0, eligibleLearners: 0, adaptationEnabled: 0, feedbackSignals: 0, styles: emptyTeachingStyleCounts() }, tutorClasses: [], learners: [] };
  const assignmentByClassSubject = new Map(assignments.map(item => [`${item.classId}:${item.subjectId}`, item]));
  const assignedClassIds = new Set(assignments.map(item => item.classId));
  const assignedSubjectIds = new Set(assignments.map(item => item.subjectId));
  const [tutors, enrolled, preferences, feedback] = await Promise.all([
    db.select({ tutor: aiTutors, subjectName: subjects.name }).from(aiTutors).innerJoin(subjects, eq(aiTutors.subjectId, subjects.id)).where(and(eq(aiTutors.schoolId, schoolId), eq(aiTutors.status, "active"))),
    db.select({ studentId: studentProfiles.id, firstName: studentProfiles.firstName, lastName: studentProfiles.lastName, admissionNo: studentProfiles.admissionNo, classId: enrollments.classId }).from(enrollments).innerJoin(studentProfiles, eq(enrollments.studentId, studentProfiles.id)).where(and(eq(enrollments.schoolId, schoolId), eq(enrollments.status, "active"), eq(studentProfiles.status, "active"))),
    db.select().from(aiTutorTeachingPreferences).where(eq(aiTutorTeachingPreferences.schoolId, schoolId)),
    db.select({ tutorId: aiTutorFeedback.tutorId, studentId: aiTutorFeedback.studentId, total: sql<number>`count(*)`, helpful: sql<number>`sum(case when ${aiTutorFeedback.helpfulness} = 'helpful' then 1 else 0 end)`, partlyHelpful: sql<number>`sum(case when ${aiTutorFeedback.helpfulness} = 'partly_helpful' then 1 else 0 end)`, notHelpful: sql<number>`sum(case when ${aiTutorFeedback.helpfulness} = 'not_helpful' then 1 else 0 end)` }).from(aiTutorFeedback).where(eq(aiTutorFeedback.schoolId, schoolId)).groupBy(aiTutorFeedback.tutorId, aiTutorFeedback.studentId),
  ]);
  const eligibleTutors = tutors.filter(item => assignedSubjectIds.has(item.tutor.subjectId));
  const learnerRows = enrolled.filter(student => assignedClassIds.has(student.classId));
  const preferenceByStudentTutor = new Map(preferences.map(item => [`${item.studentId}:${item.tutorId}`, item]));
  const feedbackByStudentTutor = new Map(feedback.map(item => [`${item.studentId}:${item.tutorId}`, { total: Number(item.total), helpful: Number(item.helpful ?? 0), partlyHelpful: Number(item.partlyHelpful ?? 0), notHelpful: Number(item.notHelpful ?? 0) }]));
  const learners: Array<{ studentId: number; learnerName: string; admissionNo: string; className: string; tutorId: number; tutorName: string; subjectName: string; adaptationEnabled: boolean; teachingStyle: TeachingStyle; feedbackSignals: number }> = [];
  for (const learner of learnerRows) for (const tutor of eligibleTutors) {
    const assignment = assignmentByClassSubject.get(`${learner.classId}:${tutor.tutor.subjectId}`);
    if (!assignment) continue;
    const levels = tutor.tutor.allowedLevels as string[];
    if (!levels.some(level => level.toLowerCase() === "all learners") && (!assignment.classLevel || !levels.includes(assignment.classLevel))) continue;
    const preference = preferenceByStudentTutor.get(`${learner.studentId}:${tutor.tutor.id}`);
    const ratingSummary = feedbackByStudentTutor.get(`${learner.studentId}:${tutor.tutor.id}`);
    learners.push({ studentId: learner.studentId, learnerName: `${learner.firstName} ${learner.lastName}`.trim(), admissionNo: learner.admissionNo, className: assignment.className, tutorId: tutor.tutor.id, tutorName: tutor.tutor.name, subjectName: tutor.subjectName, adaptationEnabled: preference?.adaptationEnabled ?? true, teachingStyle: preference?.adaptationEnabled === false ? "balanced" : deriveTeachingStyle(ratingSummary), feedbackSignals: ratingSummary?.total ?? 0 });
  }
  const styles = emptyTeachingStyleCounts();
  for (const learner of learners) styles[learner.teachingStyle] += 1;
  const tutorClasses = assignments.flatMap(assignment => {
    const matchingTutors = eligibleTutors.filter(tutor => {
      const levels = tutor.tutor.allowedLevels as string[];
      return tutor.tutor.subjectId === assignment.subjectId && (levels.some(level => level.toLowerCase() === "all learners") || (!!assignment.classLevel && levels.includes(assignment.classLevel)));
    });
    return matchingTutors.map(tutor => {
      const rows = learners.filter(learner => learner.tutorId === tutor.tutor.id && learner.className === assignment.className);
      const styleCounts = emptyTeachingStyleCounts();
      rows.forEach(row => { styleCounts[row.teachingStyle] += 1; });
      return { tutorId: tutor.tutor.id, tutorName: tutor.tutor.name, subjectName: tutor.subjectName, className: assignment.className, learners: rows.length, adaptationEnabled: rows.filter(row => row.adaptationEnabled).length, feedbackSignals: rows.reduce((sum, row) => sum + row.feedbackSignals, 0), styles: styleCounts };
    });
  });
  return { linkedTeacher: true, assignments: assignments.map(item => ({ className: item.className, subjectName: item.subjectName, subjectCode: item.subjectCode })), summary: { activeTutors: new Set(learners.map(item => item.tutorId)).size, eligibleLearners: new Set(learners.map(item => item.studentId)).size, adaptationEnabled: learners.filter(item => item.adaptationEnabled).length, feedbackSignals: learners.reduce((sum, item) => sum + item.feedbackSignals, 0), styles }, tutorClasses, learners: learners.sort((a, b) => a.className.localeCompare(b.className) || a.learnerName.localeCompare(b.learnerName) || a.subjectName.localeCompare(b.subjectName)) };
}

function emptyTeachingStyleCounts(): Record<TeachingStyle, number> { return { balanced: 0, step_by_step: 0, worked_examples: 0, concise_review: 0 }; }

export async function createAiTutor(input: { schoolId: number; subjectId: number; name: string; curriculumScope: string; allowedLevels: string[]; supervisorUserId: number; dailyQuestionLimit: number; createdBy: number }) {
  const db = await database();
  const subject = (await db.select().from(subjects).where(and(eq(subjects.id, input.subjectId), eq(subjects.schoolId, input.schoolId), eq(subjects.status, "active"))).limit(1))[0];
  if (!subject) throw new Error("Choose an active subject in this school.");
  const supervisor = (await db.select().from(schoolMemberships).where(and(eq(schoolMemberships.schoolId, input.schoolId), eq(schoolMemberships.userId, input.supervisorUserId), eq(schoolMemberships.status, "active"), or(eq(schoolMemberships.role, "owner"), eq(schoolMemberships.role, "admin"), eq(schoolMemberships.role, "teacher")))).limit(1))[0];
  if (!supervisor) throw new Error("Choose an active owner, administrator, or teacher as the accountable tutor supervisor.");
  const created = await db.insert(aiTutors).values({ schoolId: input.schoolId, subjectId: input.subjectId, name: input.name.trim(), curriculumScope: input.curriculumScope.trim(), allowedLevels: input.allowedLevels.map(value => value.trim()).filter(Boolean).slice(0, 12), supervisorUserId: input.supervisorUserId, dailyQuestionLimit: input.dailyQuestionLimit, status: "draft", createdBy: input.createdBy });
  return { tutorId: Number(created[0].insertId), status: "draft" as const };
}

export async function setAiTutorStatus(input: { schoolId: number; tutorId: number; status: "active" | "paused" | "retired" }) {
  await tutorWithSubject(input.schoolId, input.tutorId);
  await (await database()).update(aiTutors).set({ status: input.status }).where(and(eq(aiTutors.id, input.tutorId), eq(aiTutors.schoolId, input.schoolId)));
  return { tutorId: input.tutorId, status: input.status };
}

async function currentStudentTutorContext(schoolId: number, userId: number, tutorId: number) {
  const db = await database();
  const student = (await db.select().from(studentProfiles).where(and(eq(studentProfiles.schoolId, schoolId), eq(studentProfiles.userId, userId), eq(studentProfiles.status, "active"))).limit(1))[0];
  if (!student) throw new Error("Your student profile is not linked to this school account. Ask the school office for support.");
  const tutorRow = await tutorWithSubject(schoolId, tutorId);
  if (tutorRow.tutor.status !== "active") throw new Error("This AI tutor is not available right now.");
  const enrollment = (await db.select({ level: classes.level }).from(enrollments).innerJoin(classes, eq(enrollments.classId, classes.id)).where(and(eq(enrollments.schoolId, schoolId), eq(enrollments.studentId, student.id), eq(enrollments.status, "active"))).orderBy(desc(enrollments.enrolledOn)).limit(1))[0];
  const allowedLevels = tutorRow.tutor.allowedLevels as string[];
  if (!allowedLevels.some(level => level.toLowerCase() === "all learners") && (!enrollment?.level || !allowedLevels.includes(enrollment.level))) throw new Error("This tutor is not configured for your current class level. Ask your school supervisor for guidance.");
  return { student, tutor: tutorRow.tutor, subjectName: tutorRow.subjectName, classLevel: enrollment?.level ?? "All learners" };
}

export async function listStudentAiTutors(schoolId: number, userId: number) {
  const db = await database();
  const student = (await db.select().from(studentProfiles).where(and(eq(studentProfiles.schoolId, schoolId), eq(studentProfiles.userId, userId), eq(studentProfiles.status, "active"))).limit(1))[0];
  if (!student) return { tutors: [], studentLinked: false, learningRecommendation: null };
  const enrollment = (await db.select({ level: classes.level }).from(enrollments).innerJoin(classes, eq(enrollments.classId, classes.id)).where(and(eq(enrollments.schoolId, schoolId), eq(enrollments.studentId, student.id), eq(enrollments.status, "active"))).orderBy(desc(enrollments.enrolledOn)).limit(1))[0];
  const activeProgrammes = await db.select({ title: learningPrograms.title }).from(programEnrollments).innerJoin(learningPrograms, eq(programEnrollments.programId, learningPrograms.id)).where(and(eq(programEnrollments.schoolId, schoolId), eq(programEnrollments.studentId, student.id), eq(programEnrollments.status, "active"))).orderBy(desc(programEnrollments.updatedAt)).limit(3);
  const activeTutors = await db.select({ tutor: aiTutors, subjectName: subjects.name }).from(aiTutors).innerJoin(subjects, eq(aiTutors.subjectId, subjects.id)).where(and(eq(aiTutors.schoolId, schoolId), eq(aiTutors.status, "active"))).orderBy(subjects.name);
  const preferences = await db.select().from(aiTutorTeachingPreferences).where(and(eq(aiTutorTeachingPreferences.schoolId, schoolId), eq(aiTutorTeachingPreferences.studentId, student.id)));
  const preferenceByTutor = new Map(preferences.map(item => [item.tutorId, item]));
  const feedbackSummary = await db.select({ tutorId: aiTutorFeedback.tutorId, total: sql<number>`count(*)`, helpful: sql<number>`sum(case when ${aiTutorFeedback.helpfulness} = 'helpful' then 1 else 0 end)`, partlyHelpful: sql<number>`sum(case when ${aiTutorFeedback.helpfulness} = 'partly_helpful' then 1 else 0 end)`, notHelpful: sql<number>`sum(case when ${aiTutorFeedback.helpfulness} = 'not_helpful' then 1 else 0 end)` }).from(aiTutorFeedback).where(and(eq(aiTutorFeedback.schoolId, schoolId), eq(aiTutorFeedback.studentId, student.id))).groupBy(aiTutorFeedback.tutorId);
  const feedbackByTutor = new Map(feedbackSummary.map(item => [item.tutorId, { total: Number(item.total), helpful: Number(item.helpful ?? 0), partlyHelpful: Number(item.partlyHelpful ?? 0), notHelpful: Number(item.notHelpful ?? 0) }]));
  return { studentLinked: true, learningRecommendation: activeProgrammes.length ? { title: "Review your current learning milestone", detail: `You have ${activeProgrammes.length} active programme${activeProgrammes.length === 1 ? "" : "s"}: ${activeProgrammes.map(item => item.title).join(", ")}. Open your learner progress view to review the next human-managed milestone and choose practice with your instructor’s guidance.`, source: "own_active_programmes" as const } : { title: "Set a learning goal with your school", detail: "No active programme is linked to this account yet. Ask your school for the appropriate programme and support route; NSOS will not enrol you automatically.", source: "own_active_programmes" as const }, tutors: activeTutors.filter(item => { const levels = item.tutor.allowedLevels as string[]; return levels.some(level => level.toLowerCase() === "all learners") || (!!enrollment?.level && levels.includes(enrollment.level)); }).map(item => { const preference = preferenceByTutor.get(item.tutor.id); const derivedStyle = deriveTeachingStyle(feedbackByTutor.get(item.tutor.id)); return { id: item.tutor.id, name: item.tutor.name, subjectName: item.subjectName, curriculumScope: item.tutor.curriculumScope, allowedLevels: item.tutor.allowedLevels, classLevel: enrollment?.level ?? "All learners", dailyQuestionLimit: item.tutor.dailyQuestionLimit, adaptationEnabled: preference?.adaptationEnabled ?? true, teachingStyle: preference?.adaptationEnabled === false ? "balanced" : (preference?.preferredStyle ?? derivedStyle) }; }) };
}

type TeachingStyle = "balanced" | "step_by_step" | "worked_examples" | "concise_review";
type RatingSummary = { total: number; helpful: number; partlyHelpful: number; notHelpful: number } | undefined;

function deriveTeachingStyle(summary: RatingSummary): TeachingStyle {
  if (!summary || summary.total < 3) return "balanced";
  if (summary.notHelpful / summary.total >= 0.4) return "step_by_step";
  if (summary.partlyHelpful / summary.total >= 0.4) return "worked_examples";
  if (summary.helpful / summary.total >= 0.75) return "concise_review";
  return "balanced";
}

async function getStudentTeachingPreference(schoolId: number, tutorId: number, studentId: number) {
  const db = await database();
  const preference = (await db.select().from(aiTutorTeachingPreferences).where(and(eq(aiTutorTeachingPreferences.schoolId, schoolId), eq(aiTutorTeachingPreferences.tutorId, tutorId), eq(aiTutorTeachingPreferences.studentId, studentId))).limit(1))[0];
  if (preference?.adaptationEnabled === false) return { adaptationEnabled: false, teachingStyle: "balanced" as TeachingStyle };
  const summary = (await db.select({ total: sql<number>`count(*)`, helpful: sql<number>`sum(case when ${aiTutorFeedback.helpfulness} = 'helpful' then 1 else 0 end)`, partlyHelpful: sql<number>`sum(case when ${aiTutorFeedback.helpfulness} = 'partly_helpful' then 1 else 0 end)`, notHelpful: sql<number>`sum(case when ${aiTutorFeedback.helpfulness} = 'not_helpful' then 1 else 0 end)` }).from(aiTutorFeedback).where(and(eq(aiTutorFeedback.schoolId, schoolId), eq(aiTutorFeedback.tutorId, tutorId), eq(aiTutorFeedback.studentId, studentId))))[0];
  return { adaptationEnabled: true, teachingStyle: deriveTeachingStyle(summary ? { total: Number(summary.total), helpful: Number(summary.helpful ?? 0), partlyHelpful: Number(summary.partlyHelpful ?? 0), notHelpful: Number(summary.notHelpful ?? 0) } : undefined) };
}

export async function setAiTutorTeachingPreference(input: { schoolId: number; userId: number; tutorId: number; adaptationEnabled: boolean }) {
  const context = await currentStudentTutorContext(input.schoolId, input.userId, input.tutorId);
  const derived = await getStudentTeachingPreference(input.schoolId, input.tutorId, context.student.id);
  const values = { schoolId: input.schoolId, tutorId: input.tutorId, studentId: context.student.id, adaptationEnabled: input.adaptationEnabled, preferredStyle: derived.teachingStyle };
  await (await database()).insert(aiTutorTeachingPreferences).values(values).onDuplicateKeyUpdate({ set: { adaptationEnabled: input.adaptationEnabled, preferredStyle: derived.teachingStyle } });
  return { adaptationEnabled: input.adaptationEnabled, teachingStyle: input.adaptationEnabled ? derived.teachingStyle : "balanced" as TeachingStyle };
}

function tutorSessionDate() { return new Date(); }

async function incrementTutorSession(schoolId: number, tutorId: number, studentId: number, kind: "question" | "escalation", dailyLimit?: number) {
  const db = await database();
  const sessionDate = tutorSessionDate();
  const existing = (await db.select().from(aiTutorSessionSummaries).where(and(eq(aiTutorSessionSummaries.tutorId, tutorId), eq(aiTutorSessionSummaries.studentId, studentId), eq(aiTutorSessionSummaries.sessionDate, sessionDate))).limit(1))[0];
  if (kind === "question" && dailyLimit && existing && existing.questionCount >= dailyLimit) throw new Error(`You have reached this tutor’s daily question limit of ${dailyLimit}. Please continue with your supervising teacher tomorrow.`);
  if (existing) { await db.update(aiTutorSessionSummaries).set(kind === "question" ? { questionCount: existing.questionCount + 1 } : { escalationCount: existing.escalationCount + 1 }).where(eq(aiTutorSessionSummaries.id, existing.id)); return; }
  await db.insert(aiTutorSessionSummaries).values({ schoolId, tutorId, studentId, sessionDate, questionCount: kind === "question" ? 1 : 0, escalationCount: kind === "escalation" ? 1 : 0 });
}

export async function askAiTutor(input: { schoolId: number; userId: number; tutorId: number; question: string }) {
  const context = await currentStudentTutorContext(input.schoolId, input.userId, input.tutorId);
  const teachingPreference = await getStudentTeachingPreference(input.schoolId, input.tutorId, context.student.id);
  await incrementTutorSession(input.schoolId, input.tutorId, context.student.id, "question", context.tutor.dailyQuestionLimit);
  const result = await generateSupervisedTutorResponse({ tutorName: context.tutor.name, subjectName: context.subjectName, curriculumScope: context.tutor.curriculumScope, allowedLevels: context.tutor.allowedLevels as string[], question: input.question, teachingStyle: teachingPreference.teachingStyle });
  if (result.needsTeacherSupport) { const reason = (result.escalationReason || "needs_teacher_review") as "safeguarding" | "out_of_scope" | "needs_teacher_review"; await incrementTutorSession(input.schoolId, input.tutorId, context.student.id, "escalation"); await (await database()).insert(aiTutorEscalations).values({ schoolId: input.schoolId, tutorId: input.tutorId, studentId: context.student.id, reason }); }
  const interactionKey = crypto.randomUUID();
  await (await database()).insert(aiTutorInteractions).values({ schoolId: input.schoolId, tutorId: input.tutorId, studentId: context.student.id, interactionKey });
  return { ...result, tutorName: context.tutor.name, interactionKey, adaptationEnabled: teachingPreference.adaptationEnabled, teachingStyle: teachingPreference.teachingStyle, conversationStored: false };
}

const feedbackSensitivePattern = /\b(suicide|self[-\s]?harm|abuse|assault|pregnan|medical|medicine|drug|sex|nude|bully|threat|unsafe|hurt me)\b/i;
const feedbackContactPattern = /\b[\w.+-]+@[\w.-]+\.[a-z]{2,}\b|(?:\+?234|0)\d[\d\s-]{7,}/i;

export async function submitAiTutorFeedback(input: { schoolId: number; userId: number; interactionKey: string; helpfulness: "helpful" | "partly_helpful" | "not_helpful"; comment?: string }) {
  const db = await database();
  const student = (await db.select().from(studentProfiles).where(and(eq(studentProfiles.schoolId, input.schoolId), eq(studentProfiles.userId, input.userId), eq(studentProfiles.status, "active"))).limit(1))[0];
  if (!student) throw new Error("Your student profile is not linked to this school account.");
  const interaction = (await db.select().from(aiTutorInteractions).where(and(eq(aiTutorInteractions.schoolId, input.schoolId), eq(aiTutorInteractions.studentId, student.id), eq(aiTutorInteractions.interactionKey, input.interactionKey))).limit(1))[0];
  if (!interaction) throw new Error("This tutor response is unavailable for feedback. Refresh and try again.");
  const existing = (await db.select({ id: aiTutorFeedback.id }).from(aiTutorFeedback).where(eq(aiTutorFeedback.interactionId, interaction.id)).limit(1))[0];
  if (existing) throw new Error("You have already shared feedback for this tutor response.");
  const comment = input.comment?.trim().slice(0, 500) || undefined;
  if (comment && (feedbackSensitivePattern.test(comment) || feedbackContactPattern.test(comment))) throw new Error("Keep tutor feedback free of personal, contact, health, safety, or sensitive information. Speak to a trusted adult or school staff member directly for support.");
  await db.insert(aiTutorFeedback).values({ schoolId: input.schoolId, tutorId: interaction.tutorId, studentId: student.id, interactionId: interaction.id, helpfulness: input.helpfulness, comment });
  return { submitted: true, conversationStored: false };
}

export async function requestAiTutorEscalation(input: { schoolId: number; userId: number; tutorId: number }) {
  const context = await currentStudentTutorContext(input.schoolId, input.userId, input.tutorId);
  await incrementTutorSession(input.schoolId, input.tutorId, context.student.id, "escalation");
  await (await database()).insert(aiTutorEscalations).values({ schoolId: input.schoolId, tutorId: input.tutorId, studentId: context.student.id, reason: "learner_requested" });
  return { requested: true, message: "Your request has been sent to the school’s supervising team. Your tutor conversation is not stored by NSOS." };
}

export async function saveMetaAdvertisingAccount(input: { schoolId: number; accountName: string; externalAccountId: string; accessToken?: string; clearAccessToken?: boolean; connectedBy: number }) {
  const db = await database();
  const existing = (await db.select().from(schoolAdvertisingAccounts).where(and(eq(schoolAdvertisingAccounts.schoolId, input.schoolId), eq(schoolAdvertisingAccounts.provider, "meta"))).limit(1))[0];
  const encryptedCredentials = input.clearAccessToken ? null : sealProviderCredentials({ apiKey: input.accessToken }) ?? existing?.encryptedCredentials ?? null;
  if (!encryptedCredentials) throw new Error("Save a Meta access token for this school before connecting the advertising account.");
  const values = { schoolId: input.schoolId, provider: "meta" as const, status: "connected" as const, accountName: input.accountName.trim().slice(0, 160), externalAccountId: metaAccountId(input.externalAccountId), encryptedCredentials, connectedBy: input.connectedBy, lastValidatedAt: null, webhookStatus: "not_configured" as const };
  await db.insert(schoolAdvertisingAccounts).values(values).onDuplicateKeyUpdate({ set: values });
  const account = (await db.select().from(schoolAdvertisingAccounts).where(and(eq(schoolAdvertisingAccounts.schoolId, input.schoolId), eq(schoolAdvertisingAccounts.provider, "meta"))).limit(1))[0];
  return advertisingAccountView(account);
}

export async function testMetaAdvertisingAccount(schoolId: number) {
  const db = await database();
  const account = (await db.select().from(schoolAdvertisingAccounts).where(and(eq(schoolAdvertisingAccounts.schoolId, schoolId), eq(schoolAdvertisingAccounts.provider, "meta"))).limit(1))[0];
  if (!account?.externalAccountId || !account.encryptedCredentials) throw new Error("Connect a Meta ad account and save its access token before testing the connection.");
  const accessToken = openProviderCredentials(account.encryptedCredentials).apiKey;
  if (!accessToken) throw new Error("The Meta access token is unavailable. Save the account connection again.");
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8_000);
  try {
    const response = await fetch(`https://graph.facebook.com/v26.0/${encodeURIComponent(account.externalAccountId)}?fields=id,name,account_status,currency`, { headers: { Authorization: `Bearer ${accessToken}`, Accept: "application/json" }, signal: controller.signal });
    if (!response.ok) {
      await db.update(schoolAdvertisingAccounts).set({ status: "attention" }).where(eq(schoolAdvertisingAccounts.id, account.id));
      return { ok: false, message: `Meta rejected the account verification (HTTP ${response.status}). Check the token and ad-account permissions.`, testedAt: new Date() };
    }
    const verified = await response.json() as { name?: string; currency?: string };
    const testedAt = new Date();
    await db.update(schoolAdvertisingAccounts).set({ status: "connected", accountName: verified.name?.slice(0, 160) || account.accountName, currency: verified.currency?.slice(0, 8) || account.currency, lastValidatedAt: testedAt }).where(eq(schoolAdvertisingAccounts.id, account.id));
    return { ok: true, message: "Meta ad account verified. No campaign was created and no spend was incurred.", testedAt };
  } catch (error) {
    const timedOut = error instanceof DOMException && error.name === "AbortError";
    return { ok: false, message: timedOut ? "Meta did not respond within eight seconds." : "NSOS could not reach Meta. Check network availability and try again.", testedAt: new Date() };
  } finally {
    clearTimeout(timeout);
  }
}

async function advertisingAccountForDraft(schoolId: number) {
  const db = await database();
  let account = (await db.select().from(schoolAdvertisingAccounts).where(and(eq(schoolAdvertisingAccounts.schoolId, schoolId), eq(schoolAdvertisingAccounts.provider, "meta"))).limit(1))[0];
  if (!account) {
    await db.insert(schoolAdvertisingAccounts).values({ schoolId, provider: "meta", status: "not_connected", currency: "NGN", webhookStatus: "not_configured" });
    account = (await db.select().from(schoolAdvertisingAccounts).where(and(eq(schoolAdvertisingAccounts.schoolId, schoolId), eq(schoolAdvertisingAccounts.provider, "meta"))).limit(1))[0];
  }
  if (!account) throw new Error("NSOS could not prepare the school advertising workspace.");
  return account;
}

export async function createAdvertisingCampaign(input: { schoolId: number; name: string; objective: "lead_generation" | "website_visits" | "awareness"; destinationUrl?: string; facebookPageId?: string; creativeImageUrl?: string; primaryText: string; headline: string; callToAction: "learn_more" | "apply_now" | "contact_us"; audienceSummary: AdvertisingAudience; dailyBudget: number; totalBudget: number; startsAt?: string; endsAt?: string; createdBy: number }) {
  if (input.totalBudget < input.dailyBudget) throw new Error("The total budget must be at least the daily budget.");
  const startsAt = input.startsAt ? new Date(input.startsAt) : null;
  const endsAt = input.endsAt ? new Date(input.endsAt) : null;
  if (startsAt && endsAt && endsAt <= startsAt) throw new Error("The campaign end date must be after its start date.");
  const account = await advertisingAccountForDraft(input.schoolId);
  const db = await database();
  const created = await db.insert(advertisingCampaigns).values({ schoolId: input.schoolId, advertisingAccountId: account.id, provider: "meta", name: input.name.trim(), objective: input.objective, destinationUrl: input.destinationUrl?.trim() || null, facebookPageId: input.facebookPageId?.trim() || null, creativeImageUrl: input.creativeImageUrl?.trim() || null, primaryText: input.primaryText.trim(), headline: input.headline.trim(), callToAction: input.callToAction, audienceSummary: { locations: input.audienceSummary.locations.map(location => location.trim()).filter(Boolean).slice(0, 12), ageMin: input.audienceSummary.ageMin, ageMax: input.audienceSummary.ageMax, note: input.audienceSummary.note?.trim().slice(0, 500) }, dailyBudget: String(input.dailyBudget), totalBudget: String(input.totalBudget), currency: account.currency, startsAt, endsAt, status: "draft", createdBy: input.createdBy });
  return { campaignId: Number(created[0].insertId), accountConnected: account.status === "connected" };
}

async function advertisingCampaignForSchool(schoolId: number, campaignId: number) {
  const campaign = (await (await database()).select().from(advertisingCampaigns).where(and(eq(advertisingCampaigns.id, campaignId), eq(advertisingCampaigns.schoolId, schoolId))).limit(1))[0];
  if (!campaign) throw new Error("Advertising campaign not found in this school workspace.");
  return campaign;
}

export async function requestAdvertisingCampaignApproval(input: { schoolId: number; campaignId: number }) {
  const campaign = await advertisingCampaignForSchool(input.schoolId, input.campaignId);
  if (campaign.status !== "draft") throw new Error("Only draft campaigns can be submitted for approval.");
  await (await database()).update(advertisingCampaigns).set({ status: "pending_approval" }).where(and(eq(advertisingCampaigns.id, campaign.id), eq(advertisingCampaigns.status, "draft")));
  return { campaignId: campaign.id, status: "pending_approval" as const };
}

export async function approveAdvertisingCampaign(input: { schoolId: number; campaignId: number; approvedBy: number }) {
  const campaign = await advertisingCampaignForSchool(input.schoolId, input.campaignId);
  if (campaign.status !== "pending_approval") throw new Error("Only a campaign awaiting approval can be approved for launch preparation.");
  await (await database()).update(advertisingCampaigns).set({ status: "approved", approvedBy: input.approvedBy, approvedAt: new Date() }).where(and(eq(advertisingCampaigns.id, campaign.id), eq(advertisingCampaigns.status, "pending_approval")));
  return { campaignId: campaign.id, status: "approved" as const };
}

function metaCampaignObjective(objective: "lead_generation" | "website_visits" | "awareness") {
  return objective === "lead_generation" ? "LEAD_GENERATION" : objective === "awareness" ? "BRAND_AWARENESS" : "LINK_CLICKS";
}

export async function preparePausedMetaCampaign(input: { schoolId: number; campaignId: number; launchedBy: number }) {
  const campaign = await advertisingCampaignForSchool(input.schoolId, input.campaignId);
  if (campaign.status !== "approved") throw new Error("Only an explicitly approved campaign can be prepared in Meta.");
  const db = await database();
  const account = (await db.select().from(schoolAdvertisingAccounts).where(and(eq(schoolAdvertisingAccounts.id, campaign.advertisingAccountId), eq(schoolAdvertisingAccounts.schoolId, input.schoolId), eq(schoolAdvertisingAccounts.status, "connected"))).limit(1))[0];
  if (!account?.externalAccountId || !account.encryptedCredentials) throw new Error("Connect and verify the school’s Meta ad account before preparing a campaign in Meta.");
  const accessToken = openProviderCredentials(account.encryptedCredentials).apiKey;
  if (!accessToken) throw new Error("The Meta access token is unavailable. Save the school account connection again.");
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12_000);
  await db.update(advertisingCampaigns).set({ status: "launching", lastProviderError: null }).where(and(eq(advertisingCampaigns.id, campaign.id), eq(advertisingCampaigns.status, "approved")));
  try {
    const body = new URLSearchParams({ name: campaign.name, objective: metaCampaignObjective(campaign.objective), status: "PAUSED", access_token: accessToken });
    const response = await fetch(`https://graph.facebook.com/v26.0/${encodeURIComponent(account.externalAccountId)}/campaigns`, { method: "POST", signal: controller.signal, headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" }, body });
    const payload = await response.json().catch(() => ({})) as { id?: string; error?: { message?: string } };
    if (!response.ok || !payload.id) {
      const message = (payload.error?.message || `Meta rejected the paused-campaign request (HTTP ${response.status}).`).slice(0, 500);
      await db.update(advertisingCampaigns).set({ status: "failed", lastProviderError: message }).where(eq(advertisingCampaigns.id, campaign.id));
      throw new Error("Meta could not prepare this campaign. Check the school account permissions and campaign settings, then try again.");
    }
    const launchedAt = new Date();
    await db.update(advertisingCampaigns).set({ status: "paused", providerCampaignId: payload.id, providerStatus: "PAUSED", launchedBy: input.launchedBy, launchedAt, lastProviderError: null }).where(eq(advertisingCampaigns.id, campaign.id));
    return { campaignId: campaign.id, providerCampaignId: payload.id, status: "paused" as const, message: "Meta campaign created in a paused state. No advert is active and no spend can begin until ad-set, creative, and final launch controls are completed." };
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("Meta could not")) throw error;
    const timedOut = error instanceof DOMException && error.name === "AbortError";
    await db.update(advertisingCampaigns).set({ status: "failed", lastProviderError: timedOut ? "Meta preparation request timed out." : "NSOS could not reach Meta for this preparation request." }).where(eq(advertisingCampaigns.id, campaign.id));
    throw new Error(timedOut ? "Meta did not respond within twelve seconds. No active advert was created." : "NSOS could not reach Meta. No active advert was created.");
  } finally {
    clearTimeout(timeout);
  }
}

async function metaAccountForCampaign(schoolId: number, campaign: typeof advertisingCampaigns.$inferSelect) {
  const account = (await (await database()).select().from(schoolAdvertisingAccounts).where(and(eq(schoolAdvertisingAccounts.id, campaign.advertisingAccountId), eq(schoolAdvertisingAccounts.schoolId, schoolId), eq(schoolAdvertisingAccounts.status, "connected"))).limit(1))[0];
  if (!account?.externalAccountId || !account.encryptedCredentials) throw new Error("Connect and verify the school’s Meta ad account before preparing delivery assets.");
  const externalAccountId = account.externalAccountId;
  const accessToken = openProviderCredentials(account.encryptedCredentials).apiKey;
  if (!accessToken) throw new Error("The Meta access token is unavailable. Save the school account connection again.");
  return { externalAccountId, accessToken };
}

async function postMetaForm(path: string, fields: Record<string, string>, accessToken: string, signal: AbortSignal) {
  const response = await fetch(`https://graph.facebook.com/v26.0/${path}`, { method: "POST", signal, headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" }, body: new URLSearchParams({ ...fields, access_token: accessToken }) });
  const payload = await response.json().catch(() => ({})) as { id?: string; success?: boolean; error?: { message?: string } };
  if (!response.ok) throw new Error((payload.error?.message || `Meta request failed with HTTP ${response.status}.`).slice(0, 500));
  return payload;
}

function metaCallToAction(value: "learn_more" | "apply_now" | "contact_us") {
  return value === "apply_now" ? "APPLY_NOW" : value === "contact_us" ? "CONTACT_US" : "LEARN_MORE";
}

export async function preparePausedMetaDelivery(input: { schoolId: number; campaignId: number; preparedBy: number }) {
  const campaign = await advertisingCampaignForSchool(input.schoolId, input.campaignId);
  if (campaign.status !== "paused") throw new Error("Create the paused Meta campaign before preparing its delivery assets.");
  if (!campaign.providerCampaignId) throw new Error("The Meta campaign identifier is missing. Create the paused Meta campaign again.");
  if (!campaign.facebookPageId || !campaign.creativeImageUrl || !campaign.destinationUrl) throw new Error("Add the school Facebook Page ID, an HTTPS creative image URL, and a destination URL to this campaign before preparing delivery assets.");
  if (!/^https:\/\//i.test(campaign.creativeImageUrl) || !/^https:\/\//i.test(campaign.destinationUrl)) throw new Error("Creative media and the destination URL must use HTTPS before Meta delivery assets are prepared.");
  const { externalAccountId, accessToken } = await metaAccountForCampaign(input.schoolId, campaign);
  const providerCampaignId = campaign.providerCampaignId;
  const facebookPageId = campaign.facebookPageId;
  const creativeImageUrl = campaign.creativeImageUrl;
  const destinationUrl = campaign.destinationUrl;
  const db = await database();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15_000);
  await db.update(advertisingCampaigns).set({ status: "launching", lastProviderError: null }).where(and(eq(advertisingCampaigns.id, campaign.id), eq(advertisingCampaigns.status, "paused")));
  try {
    let adSetId = campaign.providerAdSetId;
    if (!adSetId) {
      const adSet = await postMetaForm(`${encodeURIComponent(externalAccountId)}/adsets`, { name: `${campaign.name} — audience`, campaign_id: providerCampaignId!, daily_budget: String(Math.round(Number(campaign.dailyBudget) * 100)), targeting: JSON.stringify({ geo_locations: { countries: ["NG"] }, age_min: (campaign.audienceSummary as AdvertisingAudience).ageMin ?? 18, age_max: (campaign.audienceSummary as AdvertisingAudience).ageMax ?? 65 }), status: "PAUSED" }, accessToken, controller.signal);
      if (!adSet.id) throw new Error("Meta did not return an ad-set identifier.");
      adSetId = adSet.id;
      await db.update(advertisingCampaigns).set({ providerAdSetId: adSetId }).where(eq(advertisingCampaigns.id, campaign.id));
    }
    let creativeId = campaign.providerCreativeId;
    if (!creativeId) {
      const creative = await postMetaForm(`${encodeURIComponent(externalAccountId)}/adcreatives`, { name: `${campaign.name} — creative`, object_story_spec: JSON.stringify({ page_id: facebookPageId!, link_data: { message: campaign.primaryText, link: destinationUrl!, picture: creativeImageUrl!, name: campaign.headline, call_to_action: { type: metaCallToAction(campaign.callToAction) } } }) }, accessToken, controller.signal);
      if (!creative.id) throw new Error("Meta did not return a creative identifier.");
      creativeId = creative.id;
      await db.update(advertisingCampaigns).set({ providerCreativeId: creativeId }).where(eq(advertisingCampaigns.id, campaign.id));
    }
    let adId = campaign.providerAdId;
    if (!adId) {
      const ad = await postMetaForm(`${encodeURIComponent(externalAccountId)}/ads`, { name: `${campaign.name} — ad`, adset_id: adSetId!, creative: JSON.stringify({ creative_id: creativeId! }), status: "PAUSED" }, accessToken, controller.signal);
      if (!ad.id) throw new Error("Meta did not return an ad identifier.");
      adId = ad.id;
    }
    const syncedAt = new Date();
    await db.update(advertisingCampaigns).set({ status: "paused", providerAdSetId: adSetId, providerCreativeId: creativeId, providerAdId: adId, providerStatus: "PAUSED", lastSyncedAt: syncedAt, lastProviderError: null }).where(eq(advertisingCampaigns.id, campaign.id));
    return { campaignId: campaign.id, providerAdId: adId, status: "paused" as const, message: "Paused Meta delivery assets are ready. The advert is inactive and cannot spend until an administrator confirms activation." };
  } catch (error) {
    const timedOut = error instanceof DOMException && error.name === "AbortError";
    const message = timedOut ? "Meta delivery preparation timed out." : error instanceof Error ? error.message.slice(0, 500) : "Meta delivery preparation failed.";
    await db.update(advertisingCampaigns).set({ status: "failed", lastProviderError: message }).where(eq(advertisingCampaigns.id, campaign.id));
    throw new Error(timedOut ? "Meta did not respond within fifteen seconds. No active advert was created." : "Meta could not prepare inactive delivery assets. Check the school Page, creative media, and ad-account permissions.");
  } finally {
    clearTimeout(timeout);
  }
}

export async function setMetaAdvertisingAdStatus(input: { schoolId: number; campaignId: number; status: "ACTIVE" | "PAUSED"; changedBy: number }) {
  const campaign = await advertisingCampaignForSchool(input.schoolId, input.campaignId);
  if (!campaign.providerAdId) throw new Error("Prepare the paused Meta delivery assets before changing the advert status.");
  if (input.status === "ACTIVE" && campaign.status !== "paused") throw new Error("Only a paused Meta advert can be activated.");
  if (input.status === "PAUSED" && campaign.status !== "active") throw new Error("Only an active Meta advert can be paused.");
  const { accessToken } = await metaAccountForCampaign(input.schoolId, campaign);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12_000);
  try {
    await postMetaForm(encodeURIComponent(campaign.providerAdId), { status: input.status }, accessToken, controller.signal);
    const nextStatus = input.status === "ACTIVE" ? "active" : "paused" as const;
    const updatedAt = new Date();
    await (await database()).update(advertisingCampaigns).set({ status: nextStatus, providerStatus: input.status, lastSyncedAt: updatedAt, lastProviderError: null }).where(eq(advertisingCampaigns.id, campaign.id));
    return { campaignId: campaign.id, status: nextStatus, message: input.status === "ACTIVE" ? "Meta advert activated. The school’s connected Meta account can now begin delivery and incur spend under its approved budget." : "Meta advert paused. New delivery and spend are stopped at Meta." };
  } catch (error) {
    const timedOut = error instanceof DOMException && error.name === "AbortError";
    throw new Error(timedOut ? "Meta did not respond within twelve seconds. The advert status was not changed by NSOS." : "Meta could not update the advert status. Check Meta Ads Manager before retrying.");
  } finally {
    clearTimeout(timeout);
  }
}

export async function syncMetaAdvertisingCampaign(input: { schoolId: number; campaignId: number }) {
  const campaign = await advertisingCampaignForSchool(input.schoolId, input.campaignId);
  if (!campaign.providerAdId) throw new Error("Prepare the Meta delivery assets before syncing their external status.");
  const { accessToken } = await metaAccountForCampaign(input.schoolId, campaign);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8_000);
  try {
    const response = await fetch(`https://graph.facebook.com/v26.0/${encodeURIComponent(campaign.providerAdId)}?fields=status,effective_status`, { headers: { Authorization: `Bearer ${accessToken}`, Accept: "application/json" }, signal: controller.signal });
    const payload = await response.json().catch(() => ({})) as { status?: string; effective_status?: string; error?: { message?: string } };
    if (!response.ok) throw new Error(payload.error?.message || `Meta status sync failed with HTTP ${response.status}.`);
    const providerStatus = payload.effective_status || payload.status || "UNKNOWN";
    const status = providerStatus === "ACTIVE" ? "active" : providerStatus === "PAUSED" ? "paused" : campaign.status;
    const syncedAt = new Date();
    await (await database()).update(advertisingCampaigns).set({ status, providerStatus, lastSyncedAt: syncedAt, lastProviderError: null }).where(eq(advertisingCampaigns.id, campaign.id));
    return { campaignId: campaign.id, status, providerStatus, syncedAt };
  } catch (error) {
    const timedOut = error instanceof DOMException && error.name === "AbortError";
    throw new Error(timedOut ? "Meta did not respond within eight seconds. No status was changed." : "NSOS could not sync this Meta advert. Check the school ad account and try again.");
  } finally {
    clearTimeout(timeout);
  }
}

export async function sendProviderSmsTest(input: { schoolId: number; to: string; confirmed: boolean; createdBy: number }) {
  if (!input.confirmed) throw new Error("Confirm that you are authorized to send this test message.");
  const db = await database();
  const configuration = (await db.select().from(providerConfigurations).where(and(eq(providerConfigurations.schoolId, input.schoolId), eq(providerConfigurations.channel, "sms"))).limit(1))[0];
  if (!configuration) throw new Error("Configure an SMS provider before sending a test message.");
  if (configuration.status !== "ready") throw new Error("Save this SMS provider as ready and test its connection before sending an SMS.");
  if (configuration.provider !== "termii" && configuration.provider !== "twilio") throw new Error("SMS test delivery is currently available for Termii and Twilio configurations.");
  const recipient = normaliseSmsRecipient(input.to);
  const maskedRecipient = maskSmsRecipient(recipient);
  const school = (await db.select({ name: schools.name }).from(schools).where(eq(schools.id, input.schoolId)).limit(1))[0];
  const message = `NSOS test message from ${school?.name ?? "your school"}. SMS delivery is configured.`;
  const log = await createMessageLog({ schoolId: input.schoolId, channel: "sms", audience: "staff", subject: `Provider SMS test to ${maskedRecipient}`, body: `Test SMS dispatch requested via ${configuration.provider}.`, recipientCount: 1, createdBy: input.createdBy });
  await recordSecurityAuditEvent({ schoolId: input.schoolId, actorUserId: input.createdBy, eventType: "provider_sms_test_requested", targetType: "notification_provider", targetId: configuration.provider, metadata: { provider: configuration.provider, deliveryTracking: "requested" } });
  const credentials = openProviderCredentials(configuration.encryptedCredentials);
  if (configuration.provider === "termii" && !credentials.webhookSecret) throw new Error("Store the Termii webhook signing secret before sending an automatically tracked SMS test.");
  const details = (configuration.configuration ?? {}) as Record<string, unknown>;
  const sender = typeof details.senderId === "string" && details.senderId.trim() ? details.senderId.trim() : "NSOS";
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12_000);
  try {
    let response: Response;
    if (configuration.provider === "termii") {
      if (!credentials.apiKey && !credentials.secretKey) throw new Error("Store a Termii API key before sending a test message.");
      response = await fetch("https://api.ng.termii.com/api/sms/send", { method: "POST", signal: controller.signal, headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ api_key: credentials.apiKey ?? credentials.secretKey, to: recipient, from: sender, sms: message, type: "plain", channel: "generic" }) });
    } else {
      if (!credentials.apiKey || !credentials.secretKey) throw new Error("Store the Twilio account SID and auth token before sending a test message.");
      response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(credentials.apiKey)}/Messages.json`, { method: "POST", signal: controller.signal, headers: { Authorization: `Basic ${Buffer.from(`${credentials.apiKey}:${credentials.secretKey}`).toString("base64")}`, "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ To: `+${recipient}`, From: sender, Body: message, StatusCallback: getSmsDeliveryWebhookUrls(input.schoolId).twilio }).toString() });
    }
    const payload = await response.json().catch(() => ({})) as Record<string, unknown>;
    if (!response.ok || (configuration.provider === "termii" && payload.code !== "ok")) {
      await db.update(messageLogs).set({ status: "failed" }).where(eq(messageLogs.id, log.messageId));
      return { ok: false, message: `The provider did not accept the SMS test (HTTP ${response.status}). Check the configured sender ID, SMS route, credentials, and account balance.`, recipient: maskedRecipient };
    }
    const providerMessageId = String(payload.message_id ?? payload.message_id_str ?? payload.sid ?? "") || undefined;
    if (!providerMessageId) {
      await db.update(messageLogs).set({ status: "failed" }).where(eq(messageLogs.id, log.messageId));
      return { ok: false, message: "The provider accepted the request but did not return a message identifier for delivery tracking.", recipient: maskedRecipient };
    }
    await db.update(messageLogs).set({ providerMessageId }).where(eq(messageLogs.id, log.messageId));
    await recordSecurityAuditEvent({ schoolId: input.schoolId, actorUserId: input.createdBy, eventType: "provider_sms_test_submitted", targetType: "message_log", targetId: log.messageId, metadata: { provider: configuration.provider, deliveryTracking: "pending" } });
    return { ok: true, message: `SMS submitted to ${maskedRecipient}. Delivery confirmation is pending.`, recipient: maskedRecipient, providerMessageId, logId: log.messageId, deliveryState: "pending" as const };
  } catch (error) {
    await db.update(messageLogs).set({ status: "failed" }).where(eq(messageLogs.id, log.messageId));
    const timedOut = error instanceof DOMException && error.name === "AbortError";
    if (error instanceof Error && !timedOut) return { ok: false, message: error.message, recipient: maskedRecipient };
    return { ok: false, message: "The SMS provider did not respond within twelve seconds.", recipient: maskedRecipient };
  } finally {
    clearTimeout(timeout);
  }
}

export async function checkProviderSmsTestDelivery(input: { schoolId: number; messageLogId: number }) {
  const db = await database();
  const log = (await db.select().from(messageLogs).where(and(eq(messageLogs.id, input.messageLogId), eq(messageLogs.schoolId, input.schoolId))).limit(1))[0];
  if (!log || log.channel !== "sms") throw new Error("SMS test message was not found in this school workspace.");
  if (!log.providerMessageId) throw new Error("This SMS test has no provider message identifier to verify.");
  if (log.status === "sent") return { ok: true, deliveryState: "delivered" as const, message: "Delivery was already confirmed by the provider." };
  if (log.status === "failed") return { ok: false, deliveryState: "failed" as const, message: "The provider previously reported this test message as failed." };
  const configuration = (await db.select().from(providerConfigurations).where(and(eq(providerConfigurations.schoolId, input.schoolId), eq(providerConfigurations.channel, "sms"))).limit(1))[0];
  if (!configuration || (configuration.provider !== "termii" && configuration.provider !== "twilio")) throw new Error("The configured SMS provider cannot confirm delivery for this test.");
  const credentials = openProviderCredentials(configuration.encryptedCredentials);
  let response: Response;
  if (configuration.provider === "termii") {
    const apiKey = credentials.apiKey ?? credentials.secretKey;
    if (!apiKey) throw new Error("Store a Termii API key before checking delivery status.");
    response = await fetch(`https://api.ng.termii.com/api/sms/inbox?api_key=${encodeURIComponent(apiKey)}&message_id=${encodeURIComponent(log.providerMessageId)}`, { headers: { Accept: "application/json" } });
  } else {
    if (!credentials.apiKey || !credentials.secretKey) throw new Error("Store the Twilio account SID and auth token before checking delivery status.");
    response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(credentials.apiKey)}/Messages/${encodeURIComponent(log.providerMessageId)}.json`, { headers: { Authorization: `Basic ${Buffer.from(`${credentials.apiKey}:${credentials.secretKey}`).toString("base64")}`, Accept: "application/json" } });
  }
  if (!response.ok) return { ok: false, deliveryState: "pending" as const, message: `The provider status report is not available yet (HTTP ${response.status}). Try again shortly.` };
  const payload = await response.json().catch(() => ({})) as Record<string, unknown> | Record<string, unknown>[];
  const report = Array.isArray(payload) ? payload[0] ?? {} : payload;
  const deliveryState = configuration.provider === "termii" ? mapTermiiSmsDeliveryStatus(String(report.status ?? "")) : mapTwilioSmsDeliveryStatus(String(report.status ?? ""));
  if (deliveryState !== "pending") {
    const transition = await updateProviderSmsDeliveryStatus({ schoolId: input.schoolId, providerMessageId: log.providerMessageId, deliveryState });
    const effectiveStatus = transition.updated ? transition.status : transition.status;
    if (effectiveStatus === "sent") {
      return { ok: true, deliveryState: "delivered" as const, message: "Provider confirmed that the test SMS was delivered." };
    }
    if (effectiveStatus === "failed") {
      return { ok: false, deliveryState: "failed" as const, message: "Provider confirmed that the test SMS was not delivered." };
    }
  }
  if (deliveryState === "delivered") {
    return { ok: true, deliveryState: "delivered" as const, message: "Provider confirmed that the test SMS was delivered." };
  }
  if (deliveryState === "failed") {
    return { ok: false, deliveryState: "failed" as const, message: "Provider confirmed that the test SMS was not delivered." };
  }
  return { ok: false, deliveryState: "pending" as const, message: "SMS was submitted but delivery has not been confirmed yet. Try again shortly." };
}

type WebsiteMediaPurpose = "logo" | "hero";
type WebsiteMediaUpload = { purpose: WebsiteMediaPurpose; label: string; fileName: string; mimeType: string; base64: string };
const websiteImageMimeTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

function detectedWebsiteImageMimeType(bytes: Buffer) {
  if (bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes.length >= 12 && bytes.subarray(0, 4).toString("ascii") === "RIFF" && bytes.subarray(8, 12).toString("ascii") === "WEBP") return "image/webp";
  return null;
}

function websiteMediaExtension(mimeType: string) { return mimeType === "image/jpeg" ? "jpg" : mimeType === "image/png" ? "png" : "webp"; }

export async function listSchoolWebsiteMedia(schoolId: number) {
  return (await (await database()).select({ id: schoolWebsiteMedia.id, purpose: schoolWebsiteMedia.purpose, label: schoolWebsiteMedia.label, url: schoolWebsiteMedia.url, fileName: schoolWebsiteMedia.fileName, mimeType: schoolWebsiteMedia.mimeType, byteSize: schoolWebsiteMedia.byteSize, createdAt: schoolWebsiteMedia.createdAt }).from(schoolWebsiteMedia).where(eq(schoolWebsiteMedia.schoolId, schoolId)).orderBy(desc(schoolWebsiteMedia.createdAt)).limit(24));
}

export async function uploadSchoolWebsiteMedia(input: { schoolId: number; uploadedBy: number } & WebsiteMediaUpload) {
  const label = migrationText(input.label, 120);
  const fileName = migrationText(input.fileName, 180);
  if (!label) throw new Error("Give this approved website image a short label before uploading it.");
  if (!fileName) throw new Error("The selected image must include a file name.");
  if (!websiteImageMimeTypes.has(input.mimeType)) throw new Error("Use a PNG, JPG, or WEBP image for a school website asset.");
  if (!/^[A-Za-z0-9+/=\s]+$/.test(input.base64)) throw new Error("The selected image could not be read safely. Choose the original file and try again.");
  const bytes = Buffer.from(input.base64.replace(/\s/g, ""), "base64");
  if (bytes.length < 64 || bytes.length > 5 * 1024 * 1024) throw new Error("Website images must be between 64 bytes and 5 MB.");
  const detectedMimeType = detectedWebsiteImageMimeType(bytes);
  if (!detectedMimeType || detectedMimeType !== input.mimeType) throw new Error("The image file signature does not match its declared format. Choose the original PNG, JPG, or WEBP file.");
  const sha256 = createHash("sha256").update(bytes).digest("hex");
  const db = await database();
  const duplicate = (await db.select({ id: schoolWebsiteMedia.id }).from(schoolWebsiteMedia).where(and(eq(schoolWebsiteMedia.schoolId, input.schoolId), eq(schoolWebsiteMedia.sha256, sha256))).limit(1))[0];
  if (duplicate) throw new Error("This exact image has already been added to this school’s website media library.");
  const { key, url } = await storagePut(`schools/${input.schoolId}/website-media/${input.purpose}/${sha256.slice(0, 20)}.${websiteMediaExtension(detectedMimeType)}`, bytes, detectedMimeType);
  const created = await db.insert(schoolWebsiteMedia).values({ schoolId: input.schoolId, uploadedBy: input.uploadedBy, purpose: input.purpose, label, storageKey: key, url, fileName, mimeType: detectedMimeType, byteSize: bytes.length, sha256 });
  return { id: Number(created[0].insertId), purpose: input.purpose, label, url, fileName, mimeType: detectedMimeType, byteSize: bytes.length };
}

async function selectedWebsiteMedia(schoolId: number, input: { logoMediaId?: number | null; heroMediaId?: number | null }, existing?: { logoMediaId: number | null; heroMediaId: number | null }) {
  // Omitted (undefined) preserves the current selection; explicit null clears.
  input = { logoMediaId: input.logoMediaId === undefined ? existing?.logoMediaId ?? null : input.logoMediaId, heroMediaId: input.heroMediaId === undefined ? existing?.heroMediaId ?? null : input.heroMediaId };
  const requested = [{ id: input.logoMediaId, purpose: "logo" as const }, { id: input.heroMediaId, purpose: "hero" as const }].filter((item): item is { id: number; purpose: WebsiteMediaPurpose } => Boolean(item.id));
  if (!requested.length) return { logoMediaId: input.logoMediaId ?? null, heroMediaId: input.heroMediaId ?? null };
  const found = await (await database()).select({ id: schoolWebsiteMedia.id, purpose: schoolWebsiteMedia.purpose }).from(schoolWebsiteMedia).where(and(eq(schoolWebsiteMedia.schoolId, schoolId), inArray(schoolWebsiteMedia.id, requested.map(item => item.id))));
  for (const requestedItem of requested) {
    const media = found.find(item => item.id === requestedItem.id);
    if (!media || media.purpose !== requestedItem.purpose) throw new Error(`Select a school-owned ${requestedItem.purpose} image from this website media library.`);
  }
  return { logoMediaId: input.logoMediaId ?? null, heroMediaId: input.heroMediaId ?? null };
}

async function publicSelectedWebsiteMedia(schoolId: number, website: { logoMediaId: number | null; heroMediaId: number | null }) {
  const ids = [website.logoMediaId, website.heroMediaId].filter((value): value is number => Boolean(value));
  if (!ids.length) return { logoUrl: null, heroUrl: null };
  const rows = await (await database()).select({ id: schoolWebsiteMedia.id, purpose: schoolWebsiteMedia.purpose, url: schoolWebsiteMedia.url }).from(schoolWebsiteMedia).where(and(eq(schoolWebsiteMedia.schoolId, schoolId), inArray(schoolWebsiteMedia.id, ids)));
  return { logoUrl: rows.find(row => row.id === website.logoMediaId && row.purpose === "logo")?.url ?? null, heroUrl: rows.find(row => row.id === website.heroMediaId && row.purpose === "hero")?.url ?? null };
}

export async function getSchoolWebsite(schoolId: number) {
  const db = await database();
  const school = (await db.select().from(schools).where(eq(schools.id, schoolId)).limit(1))[0];
  if (!school) throw new Error("School not found.");
  const website = (await db.select().from(schoolWebsites).where(eq(schoolWebsites.schoolId, schoolId)).limit(1))[0];
  const effectiveWebsite = website ?? { schoolId, headline: `${school.name}: learning for a brighter future.`, introduction: "", primaryColor: "#0f5c4f", contactEmail: school.email, contactPhone: school.phone, campusLocation: school.address ?? school.state, customDomain: null, domainStatus: "not_configured", admissionsEnabled: true, logoMediaId: null, heroMediaId: null, visualTheme: "modern" as const, published: false };
  return { school, website: { ...effectiveWebsite, ...(await publicSelectedWebsiteMedia(schoolId, effectiveWebsite)) }, media: await listSchoolWebsiteMedia(schoolId), publicData: await schoolWebsitePublicData(schoolId) };
}

type FeeScheduleEntry = { category: string; tuitionFee: number };

const defaultDocumentTemplate = {
  admissionTitle: "School admission form",
  headerTagline: "Nursery · Primary · College",
  headerLogoUrl: null,
  headerAddressLine: null,
  headerContactLine: null,
  admissionFields: ["middleName", "dateOfBirth", "placeOfBirth", "nationality", "homeTown", "stateOfOrigin", "localGovernmentOfOrigin", "gender", "residentialAddress", "priorSchool", "currentClass", "medicalHistory", "guardianOccupation"] as AdmissionTemplateFieldId[],
  declarationText: "I confirm that the information provided is accurate to the best of my knowledge and I understand that the school will use it only for admissions and student-support purposes.",
  requireDeclaration: true,
  requirePassportPhoto: false,
  requireAdmissionFeeReceipt: false,
  termlyFeeTitle: "Termly fee guide",
  feeSchedule: [
    { category: "Kindergarten", tuitionFee: 15000 },
    { category: "Nursery", tuitionFee: 16000 },
    { category: "Primary 1–3", tuitionFee: 18000 },
    { category: "Primary 4–6", tuitionFee: 20000 },
    { category: "JSS 1–2", tuitionFee: 22000 },
    { category: "JSS 3", tuitionFee: 25000 },
    { category: "SSS 1–2", tuitionFee: 17000 },
    { category: "SSS 3", tuitionFee: 20000 },
  ] satisfies FeeScheduleEntry[],
};

function templateFields(value: unknown): AdmissionTemplateFieldId[] {
  if (!Array.isArray(value)) return defaultDocumentTemplate.admissionFields;
  const fields = normaliseAdmissionTemplateFields(value);
  return fields.length ? fields : defaultDocumentTemplate.admissionFields;
}

function templateFees(value: unknown): FeeScheduleEntry[] {
  if (!Array.isArray(value)) return defaultDocumentTemplate.feeSchedule;
  const selected = value.flatMap(item => {
    if (!item || typeof item !== "object") return [];
    const entry = item as Record<string, unknown>;
    const category = typeof entry.category === "string" ? entry.category.trim().slice(0, 120) : "";
    const tuitionFee = typeof entry.tuitionFee === "number" ? entry.tuitionFee : Number(entry.tuitionFee);
    return category && Number.isFinite(tuitionFee) && tuitionFee > 0 && tuitionFee <= 10_000_000 ? [{ category, tuitionFee: Math.round(tuitionFee * 100) / 100 }] : [];
  });
  const seenCategories = new Set<string>();
  const distinct = selected.filter(entry => {
    const key = entry.category.toLocaleLowerCase("en-NG");
    if (seenCategories.has(key)) return false;
    seenCategories.add(key);
    return true;
  });
  return distinct.length ? distinct.slice(0, 24) : defaultDocumentTemplate.feeSchedule;
}

export function normalisePublicHeaderLogoUrl(value: string | undefined) {
  const candidate = value?.trim();
  if (!candidate) return null;
  try {
    const url = new URL(candidate);
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export function publicAdmissionTemplate(template: { admissionTitle: string; headerTagline: string | null; headerLogoUrl: string | null; headerAddressLine: string | null; headerContactLine: string | null; admissionFields: unknown; declarationText: string | null; requireDeclaration: boolean; requirePassportPhoto?: boolean; requireAdmissionFeeReceipt?: boolean } | undefined) {
  return {
    admissionTitle: template?.admissionTitle ?? defaultDocumentTemplate.admissionTitle,
    headerTagline: template?.headerTagline ?? defaultDocumentTemplate.headerTagline,
    headerLogoUrl: normalisePublicHeaderLogoUrl(template?.headerLogoUrl ?? undefined),
    headerAddressLine: template?.headerAddressLine?.trim() || null,
    headerContactLine: template?.headerContactLine?.trim() || null,
    admissionFields: templateFields(template?.admissionFields),
    declarationText: template?.declarationText ?? defaultDocumentTemplate.declarationText,
    requireDeclaration: template?.requireDeclaration ?? defaultDocumentTemplate.requireDeclaration,
    requirePassportPhoto: template?.requirePassportPhoto ?? defaultDocumentTemplate.requirePassportPhoto,
    requireAdmissionFeeReceipt: template?.requireAdmissionFeeReceipt ?? defaultDocumentTemplate.requireAdmissionFeeReceipt,
  };
}

export async function getSchoolDocumentTemplate(schoolId: number) {
  const row = (await (await database()).select().from(schoolDocumentTemplates).where(eq(schoolDocumentTemplates.schoolId, schoolId)).limit(1))[0];
  return {
    ...(row ?? { schoolId, ...defaultDocumentTemplate, updatedBy: null, updatedAt: null }),
    admissionFields: templateFields(row?.admissionFields),
    feeSchedule: templateFees(row?.feeSchedule),
  };
}

export async function saveSchoolDocumentTemplate(input: { schoolId: number; admissionTitle: string; headerTagline?: string; headerLogoUrl?: string; headerAddressLine?: string; headerContactLine?: string; admissionFields: string[]; declarationText?: string; requireDeclaration: boolean; requirePassportPhoto: boolean; requireAdmissionFeeReceipt: boolean; termlyFeeTitle: string; feeSchedule: FeeScheduleEntry[]; updatedBy: number }) {
  const values = {
    schoolId: input.schoolId,
    admissionTitle: input.admissionTitle.trim(),
    headerTagline: input.headerTagline?.trim() || null,
    headerLogoUrl: normalisePublicHeaderLogoUrl(input.headerLogoUrl),
    headerAddressLine: input.headerAddressLine?.trim() || null,
    headerContactLine: input.headerContactLine?.trim() || null,
    admissionFields: templateFields(input.admissionFields),
    declarationText: input.declarationText?.trim() || null,
    requireDeclaration: input.requireDeclaration,
    requirePassportPhoto: input.requirePassportPhoto,
    requireAdmissionFeeReceipt: input.requireAdmissionFeeReceipt,
    termlyFeeTitle: input.termlyFeeTitle.trim(),
    feeSchedule: templateFees(input.feeSchedule),
    updatedBy: input.updatedBy,
  };
  await (await database()).insert(schoolDocumentTemplates).values(values).onDuplicateKeyUpdate({ set: values });
  return getSchoolDocumentTemplate(input.schoolId);
}

export async function createDraftFeesFromTemplate(input: { schoolId: number; termId: number; classId?: number }) {
  const db = await database();
  const term = (await db.select({ id: academicTerms.id }).from(academicTerms).where(and(eq(academicTerms.id, input.termId), eq(academicTerms.schoolId, input.schoolId))).limit(1))[0];
  if (!term) throw new Error("Select an academic term in this school before adopting a termly fee guide.");
  if (input.classId) {
    const classRow = (await db.select({ id: classes.id }).from(classes).where(and(eq(classes.id, input.classId), eq(classes.schoolId, input.schoolId))).limit(1))[0];
    if (!classRow) throw new Error("Select a class in this school, or leave the class scope open.");
  }
  const template = await getSchoolDocumentTemplate(input.schoolId);
  const existing = await db.select({ name: feeStructures.name }).from(feeStructures).where(and(eq(feeStructures.schoolId, input.schoolId), eq(feeStructures.termId, input.termId), input.classId ? eq(feeStructures.classId, input.classId) : isNull(feeStructures.classId)));
  const existingNames = new Set(existing.map(row => row.name));
  const newRows = template.feeSchedule.map(entry => ({ name: `${template.termlyFeeTitle} · ${entry.category}`, amount: String(entry.tuitionFee), schoolId: input.schoolId, termId: input.termId, classId: input.classId ?? null, mandatory: true, status: "draft" as const })).filter(row => !existingNames.has(row.name));
  if (!newRows.length) throw new Error("This fee guide has already been adopted for the selected term and class scope.");
  await db.insert(feeStructures).values(newRows);
  return { createdCount: newRows.length, status: "draft" as const };
}

export async function saveSchoolWebsite(input: { schoolId: number; headline?: string; introduction?: string; primaryColor?: string; contactEmail?: string; contactPhone?: string; campusLocation?: string; customDomain?: string | null; admissionsEnabled?: boolean; logoMediaId?: number | null; heroMediaId?: number | null; visualTheme?: "modern" | "academic" | "community"; websiteContent?: import("../../drizzle/schema/core").SchoolWebsiteContent | null; published?: boolean }) {
  const db = await database();
  const existingForDomain = (await db.select().from(schoolWebsites).where(eq(schoolWebsites.schoolId, input.schoolId)).limit(1))[0];
  // Omitted customDomain preserves the configured domain; explicit null/"" clears it.
  const customDomain = input.customDomain === undefined ? existingForDomain?.customDomain ?? null : normaliseDomain(input.customDomain ?? undefined);
  if (customDomain && !isValidCustomDomain(customDomain)) throw new Error("Enter a valid domain name without a protocol or path.");
  const existing = existingForDomain;
  const domainChanged = existing?.customDomain !== customDomain;
  const domainVerificationToken = customDomain ? (!domainChanged && existing?.domainVerificationToken ? existing.domainVerificationToken : crypto.randomUUID().replace(/-/g, "")) : null;
  const domainStatus = customDomain ? (domainChanged ? "pending" as const : existing?.domainStatus ?? "pending" as const) : "not_configured" as const;
  const media = await selectedWebsiteMedia(input.schoolId, input, existing);
  const { websiteContent, ...websiteInput } = input;
  const values = { ...websiteInput, headline: input.headline ?? existing?.headline, introduction: input.introduction ?? existing?.introduction, primaryColor: input.primaryColor ?? existing?.primaryColor, contactEmail: input.contactEmail ?? existing?.contactEmail, contactPhone: input.contactPhone ?? existing?.contactPhone, campusLocation: input.campusLocation ?? existing?.campusLocation, admissionsEnabled: input.admissionsEnabled ?? existing?.admissionsEnabled ?? true, visualTheme: input.visualTheme ?? existing?.visualTheme, published: input.published ?? existing?.published ?? false, ...media, websiteContent: websiteContent ?? existing?.websiteContent ?? null, customDomain, domainVerificationToken, domainStatus };
  await db.insert(schoolWebsites).values(values).onDuplicateKeyUpdate({ set: values });
  return getSchoolWebsite(input.schoolId);
}

export async function verifySchoolWebsiteDomain(schoolId: number) {
  const db = await database();
  const website = (await db.select().from(schoolWebsites).where(eq(schoolWebsites.schoolId, schoolId)).limit(1))[0];
  if (!website?.customDomain || !website.domainVerificationToken) throw new Error("Set a custom domain before requesting verification.");
  const recordHost = `_nsos-verify.${website.customDomain}`;
  let records: string[][];
  try { records = await resolveTxt(recordHost); } catch { throw new Error(`No DNS TXT record was found at ${recordHost}.`); }
  const expected = `nsos-site-verification=${website.domainVerificationToken}`;
  if (!matchesDomainVerificationRecord(records, website.domainVerificationToken)) throw new Error("The DNS TXT record does not match this school’s verification token.");
  await db.update(schoolWebsites).set({ domainStatus: "active" }).where(eq(schoolWebsites.id, website.id));
  return getSchoolWebsite(schoolId);
}

export type SchoolWebsitePublicData = {
  classes: Array<{ name: string; level: string | null; arm: string | null }>;
  subjects: Array<{ name: string }>;
  announcements: Array<{ title: string; body: string; publishedAt: Date | null }>;
  gallery: Array<{ label: string; url: string }>;
};

export async function schoolWebsitePublicData(schoolId: number): Promise<SchoolWebsitePublicData> {
  const db = await database();
  const [classRows, subjectRows, announcementRows, galleryRows] = await Promise.all([
    db.select({ name: classes.name, level: classes.level, arm: classes.arm }).from(classes).where(and(eq(classes.schoolId, schoolId), eq(classes.status, "active"))).orderBy(classes.name).limit(60),
    db.select({ name: subjects.name }).from(subjects).where(and(eq(subjects.schoolId, schoolId), eq(subjects.status, "active"))).orderBy(subjects.name).limit(60),
    db.select({ title: announcements.title, body: announcements.body, publishedAt: announcements.publishedAt }).from(announcements).where(and(eq(announcements.schoolId, schoolId), eq(announcements.status, "published"), eq(announcements.audience, "everyone"))).orderBy(desc(announcements.publishedAt)).limit(6),
    db.select({ label: schoolWebsiteMedia.label, url: schoolWebsiteMedia.url }).from(schoolWebsiteMedia).where(and(eq(schoolWebsiteMedia.schoolId, schoolId), eq(schoolWebsiteMedia.purpose, "hero"))).orderBy(desc(schoolWebsiteMedia.createdAt)).limit(12),
  ]);
  return { classes: classRows, subjects: subjectRows, announcements: announcementRows, gallery: galleryRows };
}

export function publicSchoolWebsitePayload(
  row: { school: typeof schools.$inferSelect; website: typeof schoolWebsites.$inferSelect },
  media: { logoUrl: string | null; heroUrl: string | null },
  publicData: SchoolWebsitePublicData = { classes: [], subjects: [], announcements: [], gallery: [] },
) {
  const showContact = row.website.websiteContent?.showContact !== false;
  return {
    school: {
      name: row.school.name,
      shortCode: row.school.shortCode,
      state: row.school.state,
    },
    website: {
      headline: row.website.headline,
      introduction: row.website.introduction,
      primaryColor: row.website.primaryColor,
      contactEmail: showContact ? row.website.contactEmail : null,
      contactPhone: showContact ? row.website.contactPhone : null,
      campusLocation: showContact ? row.website.campusLocation : null,
      admissionsEnabled: row.website.admissionsEnabled,
      visualTheme: row.website.visualTheme,
      websiteContent: row.website.websiteContent,
      logoUrl: media.logoUrl,
      heroUrl: media.heroUrl,
    },
    admissionsUrl: row.website.admissionsEnabled ? `https://nsos.top/apply/${row.school.shortCode}` : null,
    classes: publicData.classes,
    subjects: publicData.subjects,
    announcements: publicData.announcements,
    gallery: publicData.gallery,
  };
}

async function publicWebsiteResponse(row: { school: typeof schools.$inferSelect; website: typeof schoolWebsites.$inferSelect }) {
  return publicSchoolWebsitePayload(row, await publicSelectedWebsiteMedia(row.school.id, row.website), await schoolWebsitePublicData(row.school.id));
}

export async function getPublicSchoolWebsite(shortCode: string) {
  const db = await database();
  const row = (await db.select({ school: schools, website: schoolWebsites }).from(schools).innerJoin(schoolWebsites, eq(schools.id, schoolWebsites.schoolId)).where(and(eq(schools.shortCode, shortCode.trim().toUpperCase()), eq(schoolWebsites.published, true))).limit(1))[0];
  if (!row) return undefined;
  return publicWebsiteResponse(row);
}

export function isNsosSchoolSubdomain(value: string) {
  const normalised = normaliseDomain(value);
  if (!normalised || !normalised.endsWith(".nsos.top")) return false;
  const label = normalised.slice(0, -".nsos.top".length);
  if (label === "www") return false;
  return /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label);
}

export function nsosSchoolSubdomainForShortCode(shortCode: string) {
  const label = shortCode.trim().toLowerCase();
  if (!/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label)) return null;
  return label + ".nsos.top";
}

export async function getPublicSchoolWebsiteByDomain(domain: string) {
  const db = await database();
  const normalised = normaliseDomain(domain);
  if (!normalised) return undefined;

  const customRow = (await db.select({ school: schools, website: schoolWebsites }).from(schoolWebsites).innerJoin(schools, eq(schoolWebsites.schoolId, schools.id)).where(and(eq(schoolWebsites.customDomain, normalised), eq(schoolWebsites.domainStatus, "active"), eq(schoolWebsites.published, true))).limit(1))[0];
  if (customRow && isActivePublishedDomain(customRow.website)) return publicWebsiteResponse(customRow);

  // NSOS-owned school subdomains are resolved by the school short code. This keeps
  // school sites on the nsos.top namespace without requiring per-school custom-domain
  // verification records or storing a duplicate domain for every tenant.
  if (!isNsosSchoolSubdomain(normalised)) return undefined;
  const shortCode = normalised.slice(0, -".nsos.top".length).toUpperCase();
  return getPublicSchoolWebsite(shortCode);
}

export async function getSchoolMembership(userId: number, schoolId: number) {
  const db = await database();
  return (await db.select().from(schoolMemberships).where(and(eq(schoolMemberships.userId, userId), eq(schoolMemberships.schoolId, schoolId))).limit(1))[0];
}

export type StoredObjectAccessRecord = { schoolId: number; scope: "public_website_media" | "website_media" | "admission_document" | "knowledge_source" | "curriculum_scheme" | "payment_evidence"; createdBy?: number };

function schoolIdFromStoredObjectKey(key: string) {
  const match = /^schools\/([1-9]\d*)\//.exec(key);
  return match ? Number(match[1]) : undefined;
}

export async function getStoredObjectAccessRecord(key: string): Promise<StoredObjectAccessRecord | undefined> {
  const schoolId = schoolIdFromStoredObjectKey(key);
  if (!schoolId) return undefined;
  const db = await database();

  if (key.includes("/website-media/")) {
    const media = (await db.select({ id: schoolWebsiteMedia.id, schoolId: schoolWebsiteMedia.schoolId, purpose: schoolWebsiteMedia.purpose, published: schoolWebsites.published, logoMediaId: schoolWebsites.logoMediaId, heroMediaId: schoolWebsites.heroMediaId }).from(schoolWebsiteMedia).leftJoin(schoolWebsites, eq(schoolWebsiteMedia.schoolId, schoolWebsites.schoolId)).where(and(eq(schoolWebsiteMedia.schoolId, schoolId), eq(schoolWebsiteMedia.storageKey, key))).limit(1))[0];
    if (!media) return undefined;
    const publicMedia = media.published === true && (media.logoMediaId === media.id || media.heroMediaId === media.id || media.purpose === "hero");
    return { schoolId, scope: publicMedia ? "public_website_media" : "website_media" };
  }

  if (key.includes("/admissions/")) {
    const document = (await db.select({ schoolId: admissionsApplications.schoolId }).from(admissionDocuments).innerJoin(admissionsApplications, eq(admissionDocuments.applicationId, admissionsApplications.id)).where(and(eq(admissionsApplications.schoolId, schoolId), eq(admissionDocuments.storageKey, key))).limit(1))[0];
    return document ? { schoolId: document.schoolId, scope: "admission_document" } : undefined;
  }

  if (key.includes("/knowledge-library/")) {
    const source = (await db.select({ schoolId: institutionKnowledgeSources.schoolId }).from(institutionKnowledgeSources).where(and(eq(institutionKnowledgeSources.schoolId, schoolId), eq(institutionKnowledgeSources.storageKey, key))).limit(1))[0]
      ?? (await db.select({ schoolId: institutionKnowledgeSourceRevisions.schoolId }).from(institutionKnowledgeSourceRevisions).where(and(eq(institutionKnowledgeSourceRevisions.schoolId, schoolId), eq(institutionKnowledgeSourceRevisions.storageKey, key))).limit(1))[0];
    return source ? { schoolId: source.schoolId, scope: "knowledge_source" } : undefined;
  }

  if (key.includes("/curriculum-schemes/")) {
    const imported = (await db.select({ schoolId: schemeOfWorkImports.schoolId }).from(schemeOfWorkImports).where(and(eq(schemeOfWorkImports.schoolId, schoolId), eq(schemeOfWorkImports.fileKey, key))).limit(1))[0];
    return imported ? { schoolId: imported.schoolId, scope: "curriculum_scheme" } : undefined;
  }

  if (key.includes("/cash-assurance/")) {
    const evidence = (await db.select({ schoolId: paymentEvidence.schoolId, createdBy: paymentEvidence.createdBy }).from(paymentEvidence).where(and(eq(paymentEvidence.schoolId, schoolId), eq(paymentEvidence.evidenceFileKey, key))).limit(1))[0];
    return evidence ? { schoolId: evidence.schoolId, scope: "payment_evidence", createdBy: evidence.createdBy } : undefined;
  }

  return undefined;
}

export function assertMoneyAmount(amount: number, label = "Amount") {
  if (!Number.isFinite(amount) || amount <= 0 || amount > 100_000_000) throw new Error(`${label} must be above zero and within the allowed limit.`);
  if (Math.abs(amount * 100 - Math.round(amount * 100)) > 0.000001) throw new Error(`${label} cannot include fractions of a kobo.`);
  return Math.round(amount * 100) / 100;
}
export async function upsertMembership(schoolId: number, userId: number, role: SchoolRole) {
  const db = await database();
  const existing = (await db.select().from(schoolMemberships).where(and(eq(schoolMemberships.schoolId, schoolId), eq(schoolMemberships.userId, userId))).limit(1))[0];
  if (existing && existing.status !== "active") throw new Error("Suspended membership cannot be reactivated by invite. Use the audited reactivate action.");
  await db.insert(schoolMemberships).values({ schoolId, userId, role, status: "active" }).onDuplicateKeyUpdate({ set: { role, status: "active" } });
  return { success: true };
}

export async function getSchoolContext(schoolId: number, role: SchoolRole) {
  const db = await database();
  const school = (await db.select().from(schools).where(eq(schools.id, schoolId)).limit(1))[0];
  if (!school) throw new Error("School not found");
  const [sessions, terms] = await Promise.all([
    db.select().from(academicSessions).where(eq(academicSessions.schoolId, schoolId)).orderBy(desc(academicSessions.isCurrent), desc(academicSessions.startsOn)),
    db.select().from(academicTerms).where(eq(academicTerms.schoolId, schoolId)).orderBy(desc(academicTerms.isCurrent), desc(academicTerms.startsOn)),
  ]);
  return { school, role, sessions, terms };
}

export async function getDashboardSummary(schoolId: number) {
  const db = await database();
  const [studentsCount, staffCount, applicationsCount, invoicesSummary, attendanceSummary, latestApplications, latestAnnouncements] = await Promise.all([
    db.select({ value: sql<number>`count(*)` }).from(studentProfiles).where(and(eq(studentProfiles.schoolId, schoolId), eq(studentProfiles.status, "active"))),
    db.select({ value: sql<number>`count(*)` }).from(staffProfiles).where(and(eq(staffProfiles.schoolId, schoolId), eq(staffProfiles.employmentStatus, "active"))),
    db.select({ value: sql<number>`count(*)` }).from(admissionsApplications).where(and(eq(admissionsApplications.schoolId, schoolId), or(eq(admissionsApplications.status, "submitted"), eq(admissionsApplications.status, "under_review")))),
    db.select({ invoiced: sql<string>`COALESCE(SUM(${invoices.total}), 0)`, paid: sql<string>`COALESCE(SUM(${invoices.amountPaid}), 0)` }).from(invoices).where(eq(invoices.schoolId, schoolId)),
    db.select({ total: sql<number>`count(*)`, present: sql<number>`SUM(CASE WHEN ${attendanceRecords.status} IN ('present','late') THEN 1 ELSE 0 END)` }).from(attendanceRecords).where(eq(attendanceRecords.schoolId, schoolId)),
    db.select().from(admissionsApplications).where(eq(admissionsApplications.schoolId, schoolId)).orderBy(desc(admissionsApplications.submittedAt)).limit(5),
    db.select().from(announcements).where(and(eq(announcements.schoolId, schoolId), eq(announcements.status, "published"))).orderBy(desc(announcements.publishedAt)).limit(4),
  ]);
  const totalAttendance = Number(attendanceSummary[0]?.total ?? 0);
  return {
    activeStudents: Number(studentsCount[0]?.value ?? 0),
    activeStaff: Number(staffCount[0]?.value ?? 0),
    pendingAdmissions: Number(applicationsCount[0]?.value ?? 0),
    invoiced: Number(invoicesSummary[0]?.invoiced ?? 0),
    collected: Number(invoicesSummary[0]?.paid ?? 0),
    outstanding: Number(invoicesSummary[0]?.invoiced ?? 0) - Number(invoicesSummary[0]?.paid ?? 0),
    attendanceRate: totalAttendance ? Math.round((Number(attendanceSummary[0]?.present ?? 0) / totalAttendance) * 100) : 0,
    latestApplications,
    latestAnnouncements,
  };
}

export type InstitutionOperatingProfileInput = { mission?: string; targetLearners?: string; brandTone?: string; teachingPhilosophy?: string; curriculumStrategy?: string; pricingApproach?: string; policyNotes?: string; operatingGoals?: string };
export type SchoolOperatorInsightInput = { insightType: "readiness" | "learning" | "admissions" | "revenue" | "lifecycle" | "health" | "certificate"; severity: "info" | "attention" | "review"; dedupeKey: string; title: string; detail: string; evidence: { metric: string; value: number; comparison?: string; source: string }; actionDestination?: string };
export type SchoolOperatorInsight = typeof schoolOperatorInsights.$inferSelect;
export type SchoolOperatorWorkflowPreferenceInput = { reviewFocus: "balanced" | "learning" | "admissions" | "revenue" | "operational_readiness"; reviewCadence: "daily" | "weekly" | "monthly"; evidenceDetail: "concise" | "standard"; showDismissedInsights: boolean };

const operatorProfileDefault = { mission: null, targetLearners: null, brandTone: null, teachingPhilosophy: null, curriculumStrategy: null, pricingApproach: null, policyNotes: null, operatingGoals: null };
const operatorWorkflowPreferenceDefault: SchoolOperatorWorkflowPreferenceInput = { reviewFocus: "balanced", reviewCadence: "weekly", evidenceDetail: "standard", showDismissedInsights: false };

export async function getInstitutionOperatingProfile(schoolId: number) {
  const row = (await (await database()).select().from(institutionOperatingProfiles).where(eq(institutionOperatingProfiles.schoolId, schoolId)).limit(1))[0];
  return row ?? { schoolId, ...operatorProfileDefault, updatedBy: null, createdAt: null, updatedAt: null };
}

export async function saveInstitutionOperatingProfile(input: { schoolId: number; updatedBy: number; profile: InstitutionOperatingProfileInput }) {
  const values = { schoolId: input.schoolId, updatedBy: input.updatedBy, mission: input.profile.mission?.trim() || null, targetLearners: input.profile.targetLearners?.trim() || null, brandTone: input.profile.brandTone?.trim() || null, teachingPhilosophy: input.profile.teachingPhilosophy?.trim() || null, curriculumStrategy: input.profile.curriculumStrategy?.trim() || null, pricingApproach: input.profile.pricingApproach?.trim() || null, policyNotes: input.profile.policyNotes?.trim() || null, operatingGoals: input.profile.operatingGoals?.trim() || null };
  await (await database()).insert(institutionOperatingProfiles).values(values).onDuplicateKeyUpdate({ set: values });
  return getInstitutionOperatingProfile(input.schoolId);
}

export async function getSchoolOperatorWorkflowPreferences(schoolId: number) {
  const row = (await (await database()).select().from(schoolOperatorWorkflowPreferences).where(eq(schoolOperatorWorkflowPreferences.schoolId, schoolId)).limit(1))[0];
  return row ?? { schoolId, ...operatorWorkflowPreferenceDefault, updatedBy: null, createdAt: null, updatedAt: null };
}

export async function saveSchoolOperatorWorkflowPreferences(input: { schoolId: number; updatedBy: number; preferences: SchoolOperatorWorkflowPreferenceInput }) {
  const values = { schoolId: input.schoolId, updatedBy: input.updatedBy, ...input.preferences };
  await (await database()).insert(schoolOperatorWorkflowPreferences).values(values).onDuplicateKeyUpdate({ set: { reviewFocus: values.reviewFocus, reviewCadence: values.reviewCadence, evidenceDetail: values.evidenceDetail, showDismissedInsights: values.showDismissedInsights, updatedBy: values.updatedBy } });
  return getSchoolOperatorWorkflowPreferences(input.schoolId);
}

async function upsertSchoolOperatorInsight(input: { schoolId: number } & SchoolOperatorInsightInput) {
  const values = { ...input, actionDestination: input.actionDestination ?? null, sourceVersion: "deterministic-v1" as const, generatedAt: new Date() };
  await (await database()).insert(schoolOperatorInsights).values(values).onDuplicateKeyUpdate({ set: { severity: values.severity, title: values.title, detail: values.detail, evidence: values.evidence, actionDestination: values.actionDestination, sourceVersion: values.sourceVersion, generatedAt: values.generatedAt } });
}

export async function listSchoolOperatorInsights(schoolId: number) {
  return (await (await database()).select().from(schoolOperatorInsights).where(eq(schoolOperatorInsights.schoolId, schoolId)).orderBy(desc(schoolOperatorInsights.generatedAt)).limit(30));
}

export async function getTenantOnboardingStatus(schoolId: number) {
  const db = await database();
  const [school, sessionsCount, termsCount, classesCount, subjectsCount, classSubjectsCount, curriculumProfile, staffCount, studentsCount, feeStructuresCount, activeBankAccountsCount, website] = await Promise.all([
    db.select({ name: schools.name, shortCode: schools.shortCode, state: schools.state }).from(schools).where(eq(schools.id, schoolId)).limit(1),
    db.select({ value: sql<number>`count(*)` }).from(academicSessions).where(eq(academicSessions.schoolId, schoolId)),
    db.select({ value: sql<number>`count(*)` }).from(academicTerms).where(eq(academicTerms.schoolId, schoolId)),
    db.select({ value: sql<number>`count(*)` }).from(classes).where(eq(classes.schoolId, schoolId)),
    db.select({ value: sql<number>`count(*)` }).from(subjects).where(eq(subjects.schoolId, schoolId)),
    db.select({ value: sql<number>`count(*)` }).from(classSubjects).where(eq(classSubjects.schoolId, schoolId)),
    db.select({ id: schoolCurriculumProfiles.id }).from(schoolCurriculumProfiles).where(eq(schoolCurriculumProfiles.schoolId, schoolId)).limit(1),
    db.select({ value: sql<number>`count(*)` }).from(staffProfiles).where(and(eq(staffProfiles.schoolId, schoolId), eq(staffProfiles.employmentStatus, "active"))),
    db.select({ value: sql<number>`count(*)` }).from(studentProfiles).where(and(eq(studentProfiles.schoolId, schoolId), eq(studentProfiles.status, "active"))),
    db.select({ value: sql<number>`count(*)` }).from(feeStructures).where(eq(feeStructures.schoolId, schoolId)),
    db.select({ value: sql<number>`count(*)` }).from(schoolBankAccounts).where(and(eq(schoolBankAccounts.schoolId, schoolId), eq(schoolBankAccounts.status, "active"))),
    db.select({ published: schoolWebsites.published }).from(schoolWebsites).where(eq(schoolWebsites.schoolId, schoolId)).limit(1),
  ]);
  const profile = school[0];
  if (!profile) throw new Error("School not found.");
  return deriveTenantOnboardingStatus({
    schoolProfileReady: Boolean(profile.name.trim() && profile.shortCode.trim() && profile.state?.trim()),
    sessions: Number(sessionsCount[0]?.value ?? 0),
    terms: Number(termsCount[0]?.value ?? 0),
    classes: Number(classesCount[0]?.value ?? 0),
    subjects: Number(subjectsCount[0]?.value ?? 0),
    classSubjects: Number(classSubjectsCount[0]?.value ?? 0),
    curriculumConfigured: Boolean(curriculumProfile[0]),
    activeStaff: Number(staffCount[0]?.value ?? 0),
    activeStudents: Number(studentsCount[0]?.value ?? 0),
    feeStructures: Number(feeStructuresCount[0]?.value ?? 0),
    activeBankAccounts: Number(activeBankAccountsCount[0]?.value ?? 0),
    websitePublished: Boolean(website[0]?.published),
  });
}

export async function getOperationsCommandCenter(schoolId: number) {
  const [onboarding, email, providers, studentBatches, staffBatches, academicBatches] = await Promise.all([
    getTenantOnboardingStatus(schoolId),
    getEmailServiceReadiness(schoolId),
    listProviderConfigurations(schoolId),
    listStudentMigrationBatches(schoolId),
    listStaffMigrationBatches(schoolId),
    listAcademicMigrationBatches(schoolId),
  ]);
  const completedBatches = (batches: Array<{ status: string; createdAt: Date; completedAt: Date | null }>) => ({
    completed: batches.filter(batch => batch.status === "completed").length,
    latestCompletedAt: batches.find(batch => batch.status === "completed")?.completedAt ?? null,
    latestCreatedAt: batches[0]?.createdAt ?? null,
  });
  const channelStatus = providers.map(provider => ({ channel: provider.channel, provider: provider.provider, status: provider.status, readiness: provider.readiness, configured: provider.status === "ready" }));
  return {
    onboarding,
    nextAction: onboarding.nextStep ? { label: onboarding.nextStep.actionLabel ?? onboarding.nextStep.label, destination: onboarding.nextStep.destination ?? null, description: onboarding.nextStep.description } : null,
    communications: {
      channels: channelStatus,
      readyChannels: channelStatus.filter(channel => channel.configured).length,
      email: { status: email.status, managedSenderNeedsVerification: email.managedSenderNeedsVerification, failedCount: email.failedCount, acceptedCount: email.acceptedCount, launchChecklist: email.launchChecklist },
    },
    migrations: {
      students: completedBatches(studentBatches),
      staff: completedBatches(staffBatches),
      academics: completedBatches(academicBatches),
    },
  };
}

export type AcademyLaunchReadinessStatus = "ready" | "warning" | "blocked";
export type AcademyLaunchReadinessInput = { profileConfigured: boolean; programCount: number; moduleCount: number; materialCount: number; activeTutorCount: number; websitePublished: boolean; admissionsEnabled: boolean; paymentProviderReady: boolean; emailSenderNeedsVerification: boolean; emailFailedCount: number; activeCertificationPolicyCount: number };

export function deriveAcademyLaunchReadiness(input: AcademyLaunchReadinessInput) {
  const checks: Array<{ id: string; label: string; status: AcademyLaunchReadinessStatus; detail: string; destination: "learning" | "website" | "admissions" | "finance" | "communications" | "ai-tutors" | "institution-builder" }> = [
    { id: "operating-profile", label: "Owner-approved academy direction", status: input.profileConfigured ? "ready" : "warning", detail: input.profileConfigured ? "Private mission and learner context are available for planning." : "Save the owner-approved mission, learners, and learning approach before relying on AI planning.", destination: "institution-builder" },
    { id: "learning-foundation", label: "Internal learning foundation", status: input.programCount > 0 && input.moduleCount > 0 && input.materialCount > 0 ? "ready" : "blocked", detail: input.programCount > 0 && input.moduleCount > 0 && input.materialCount > 0 ? `${input.programCount} programme${input.programCount === 1 ? "" : "s"}, ${input.moduleCount} module${input.moduleCount === 1 ? "" : "s"}, and ${input.materialCount} internal material${input.materialCount === 1 ? "" : "s"} are available for owner review.` : "Prepare and review programme, module, and material drafts before treating the learning offer as ready.", destination: "learning" },
    { id: "supervised-tutors", label: "Supervised AI Tutor coverage", status: input.activeTutorCount > 0 ? "ready" : "warning", detail: input.activeTutorCount > 0 ? `${input.activeTutorCount} active supervised AI tutor${input.activeTutorCount === 1 ? " is" : "s are"} configured within existing tutor boundaries.` : "No active AI tutor is configured. Tutor setup must remain supervised, scope-bound, and separate from assessment decisions.", destination: "ai-tutors" },
    { id: "public-presence", label: "Public website and admissions decision", status: input.websitePublished && input.admissionsEnabled ? "ready" : "blocked", detail: input.websitePublished && input.admissionsEnabled ? "A published website with admissions enabled is visible through the existing protected publication controls." : "Review website content, public claims, publication, and admissions visibility separately. A private draft is not a public academy.", destination: "website" },
    { id: "payment-readiness", label: "Verified payment-provider readiness", status: input.paymentProviderReady ? "ready" : "blocked", detail: input.paymentProviderReady ? "A payment provider is configured as ready; complete controlled merchant and payment-to-enrollment validation before accepting learners." : "A verified payment provider is required before any paid enrollment journey can be treated as available.", destination: "finance" },
    { id: "email-readiness", label: "Transactional email readiness", status: input.emailSenderNeedsVerification ? "blocked" : input.emailFailedCount > 0 ? "warning" : "ready", detail: input.emailSenderNeedsVerification ? "A verified sender domain is still required; NSOS must not represent email delivery as launch-ready." : input.emailFailedCount > 0 ? `${input.emailFailedCount} recorded delivery failure${input.emailFailedCount === 1 ? " needs" : "s need"} review before relying on email.` : "No current sender-verification block or recorded email-delivery failure is present in this tenant aggregate.", destination: "communications" },
    { id: "private-certificate-policy", label: "Private certificate-policy readiness", status: input.activeCertificationPolicyCount > 0 ? "warning" : "blocked", detail: input.activeCertificationPolicyCount > 0 ? "A private certificate policy is active. Issuance remains human-confirmed and public verification is not available." : "No active private certificate policy is configured. Define issuer and human-reviewed completion criteria before preparing any record.", destination: "learning" },
    { id: "staging-and-recovery", label: "Staging, recovery, and capacity evidence", status: "blocked", detail: "An isolated synthetic staging run, restore rehearsal, and recorded progressive-load evidence are required before a capacity or broad-launch claim.", destination: "institution-builder" },
  ];
  const summary = checks.reduce((totals, check) => ({ ...totals, [check.status]: totals[check.status] + 1 }), { ready: 0, warning: 0, blocked: 0 });
  return { checks, summary, status: summary.blocked > 0 ? "blocked" as const : summary.warning > 0 ? "warning" as const : "ready" as const, source: "deterministic-tenant-configuration-v1" as const };
}

export async function getAcademyLaunchReadiness(schoolId: number) {
  const db = await database();
  const [profile, programs, modules, materials, activeTutors, website, activePolicies, providers, email] = await Promise.all([
    getInstitutionOperatingProfile(schoolId),
    db.select({ value: sql<number>`count(*)` }).from(learningPrograms).where(eq(learningPrograms.schoolId, schoolId)),
    db.select({ value: sql<number>`count(*)` }).from(programCurriculumModules).where(eq(programCurriculumModules.schoolId, schoolId)),
    db.select({ value: sql<number>`count(*)` }).from(programCourseMaterials).where(eq(programCourseMaterials.schoolId, schoolId)),
    db.select({ value: sql<number>`count(*)` }).from(aiTutors).where(and(eq(aiTutors.schoolId, schoolId), eq(aiTutors.status, "active"))),
    db.select({ published: schoolWebsites.published, admissionsEnabled: schoolWebsites.admissionsEnabled }).from(schoolWebsites).where(eq(schoolWebsites.schoolId, schoolId)).limit(1),
    db.select({ value: sql<number>`count(*)` }).from(programCertificationPolicies).where(and(eq(programCertificationPolicies.schoolId, schoolId), eq(programCertificationPolicies.status, "active"))),
    listProviderConfigurations(schoolId),
    getEmailServiceReadiness(schoolId),
  ]);
  const payment = providers.find(provider => provider.channel === "payment");
  return deriveAcademyLaunchReadiness({ profileConfigured: Boolean(profile?.mission && profile?.targetLearners), programCount: Number(programs[0]?.value ?? 0), moduleCount: Number(modules[0]?.value ?? 0), materialCount: Number(materials[0]?.value ?? 0), activeTutorCount: activeTutors.length, websitePublished: Boolean(website[0]?.published), admissionsEnabled: Boolean(website[0]?.admissionsEnabled), paymentProviderReady: Boolean(payment?.status === "ready" && payment.hasCredentials), emailSenderNeedsVerification: email.managedSenderNeedsVerification, emailFailedCount: email.failedCount, activeCertificationPolicyCount: Number(activePolicies[0]?.value ?? 0) });
}

export type SchoolOperatorTrendInsight = SchoolOperatorInsightInput | null;

export function buildSchoolOperatorTrendInsight(input: {
  insightType: SchoolOperatorInsightInput["insightType"];
  metric: string;
  recent: number;
  previous: number;
  source: string;
  actionDestination: string;
  title: string;
  unit?: "percentage_points" | "percent" | "count";
  higherIsConcern?: boolean;
  threshold?: number;
}) : SchoolOperatorTrendInsight {
  if (!Number.isFinite(input.recent) || !Number.isFinite(input.previous) || input.previous === 0) return null;
  const delta = Number((input.recent - input.previous).toFixed(2));
  const relativeDelta = Number(((delta / Math.abs(input.previous)) * 100).toFixed(2));
  const threshold = input.threshold ?? 5;
  const concernDelta = input.higherIsConcern === false ? -relativeDelta : relativeDelta;
  if (Math.abs(concernDelta) < threshold || concernDelta <= 0) return null;
  const direction = delta < 0 ? "fell" : "rose";
  const unitLabel = input.unit === "percentage_points" ? " percentage points" : input.unit === "count" ? "" : "%";
  const displayedDelta = input.unit === "percent" ? relativeDelta : delta;
  const severity: SchoolOperatorInsightInput["severity"] = concernDelta >= threshold * 2 ? "attention" : "review";
  return {
    insightType: input.insightType,
    severity,
    dedupeKey: `trend-${input.metric}`,
    title: input.title,
    detail: `${input.metric.replaceAll("_", " ")} ${direction} by ${Math.abs(displayedDelta)}${unitLabel} versus the previous comparison window. Review the underlying records before taking action.`,
    evidence: {
      metric: input.metric,
      value: input.recent,
      comparison: `previous_window=${input.previous};delta=${delta};relative_delta=${relativeDelta}%`,
      source: input.source,
    },
    actionDestination: input.actionDestination,
  };
}

export async function refreshSchoolOperatorInsights(schoolId: number) {
  const db = await database();
  const now = new Date();
  const recentStart = new Date(now.getTime() - 30 * 86_400_000);
  const previousStart = new Date(now.getTime() - 60 * 86_400_000);
  const [dashboard, onboarding, commandCenter, programs, activeEnrollments, completedEnrollments, certificates, failedJobs, submittedEvidence, returnedEvidence, website, recentAttendance, previousAttendance, recentAcademics, previousAcademics, recentAdmissions, previousAdmissions] = await Promise.all([
    getDashboardSummary(schoolId),
    getTenantOnboardingStatus(schoolId),
    getOperationsCommandCenter(schoolId),
    db.select({ value: sql<number>`count(*)` }).from(learningPrograms).where(eq(learningPrograms.schoolId, schoolId)),
    db.select({ value: sql<number>`count(*)` }).from(programEnrollments).where(and(eq(programEnrollments.schoolId, schoolId), eq(programEnrollments.status, "active"))),
    db.select({ value: sql<number>`count(*)` }).from(programEnrollments).where(and(eq(programEnrollments.schoolId, schoolId), eq(programEnrollments.status, "completed"))),
    db.select({ value: sql<number>`count(*)` }).from(programCertificates).where(eq(programCertificates.schoolId, schoolId)),
    db.select({ value: sql<number>`count(*)` }).from(automationJobs).where(and(eq(automationJobs.schoolId, schoolId), eq(automationJobs.status, "failed"))),
    db.select({ value: sql<number>`count(*)` }).from(programMilestoneEvidenceSubmissions).where(and(eq(programMilestoneEvidenceSubmissions.schoolId, schoolId), eq(programMilestoneEvidenceSubmissions.status, "submitted"))),
    db.select({ value: sql<number>`count(*)` }).from(programMilestoneEvidenceSubmissions).where(and(eq(programMilestoneEvidenceSubmissions.schoolId, schoolId), eq(programMilestoneEvidenceSubmissions.status, "reviewed_returned"))),
    db.select({ published: schoolWebsites.published }).from(schoolWebsites).where(eq(schoolWebsites.schoolId, schoolId)).limit(1),
    db.select({ present: sql<number>`COALESCE(SUM(CASE WHEN ${attendanceRecords.status} IN ('present','late') THEN 1 ELSE 0 END),0)`, total: sql<number>`COUNT(*)` }).from(attendanceRecords).where(and(eq(attendanceRecords.schoolId, schoolId), eq(attendanceRecords.attendeeType, "student"), sql`${attendanceRecords.attendanceDate} >= ${recentStart}`, sql`${attendanceRecords.attendanceDate} < ${now}`)),
    db.select({ present: sql<number>`COALESCE(SUM(CASE WHEN ${attendanceRecords.status} IN ('present','late') THEN 1 ELSE 0 END),0)`, total: sql<number>`COUNT(*)` }).from(attendanceRecords).where(and(eq(attendanceRecords.schoolId, schoolId), eq(attendanceRecords.attendeeType, "student"), sql`${attendanceRecords.attendanceDate} >= ${previousStart}`, sql`${attendanceRecords.attendanceDate} < ${recentStart}`)),
    db.select({ average: sql<number>`COALESCE(AVG((CAST(${scores.score} AS DECIMAL(12,4)) / NULLIF(${assessments.maximumScore},0))*100),0)`, count: sql<number>`COUNT(*)` }).from(scores).innerJoin(assessments, eq(scores.assessmentId, assessments.id)).where(and(eq(scores.schoolId, schoolId), eq(assessments.schoolId, schoolId), eq(assessments.status, "published"), sql`${assessments.heldOn} >= ${recentStart}`, sql`${assessments.heldOn} < ${now}`)),
    db.select({ average: sql<number>`COALESCE(AVG((CAST(${scores.score} AS DECIMAL(12,4)) / NULLIF(${assessments.maximumScore},0))*100),0)`, count: sql<number>`COUNT(*)` }).from(scores).innerJoin(assessments, eq(scores.assessmentId, assessments.id)).where(and(eq(scores.schoolId, schoolId), eq(assessments.schoolId, schoolId), eq(assessments.status, "published"), sql`${assessments.heldOn} >= ${previousStart}`, sql`${assessments.heldOn} < ${recentStart}`)),
    db.select({ total: sql<number>`COUNT(*)` }).from(admissionsApplications).where(and(eq(admissionsApplications.schoolId, schoolId), sql`${admissionsApplications.submittedAt} >= ${recentStart}`, sql`${admissionsApplications.submittedAt} < ${now}`)),
    db.select({ total: sql<number>`COUNT(*)` }).from(admissionsApplications).where(and(eq(admissionsApplications.schoolId, schoolId), sql`${admissionsApplications.submittedAt} >= ${previousStart}`, sql`${admissionsApplications.submittedAt} < ${recentStart}`)),
  ]);
  const programmeCount = Number(programs[0]?.value ?? 0);
  const activeEnrollmentCount = Number(activeEnrollments[0]?.value ?? 0);
  const completedEnrollmentCount = Number(completedEnrollments[0]?.value ?? 0);
  const certificateCount = Number(certificates[0]?.value ?? 0);
  const failedJobCount = Number(failedJobs[0]?.value ?? 0);
  const submittedEvidenceCount = Number(submittedEvidence[0]?.value ?? 0);
  const returnedEvidenceCount = Number(returnedEvidence[0]?.value ?? 0);
  const websitePublished = Boolean(website[0]?.published);
  const recentAttendanceRate = Number(recentAttendance[0]?.total ?? 0) > 0 ? Number(((Number(recentAttendance[0]?.present ?? 0) / Number(recentAttendance[0]?.total ?? 1)) * 100).toFixed(2)) : 0;
  const previousAttendanceRate = Number(previousAttendance[0]?.total ?? 0) > 0 ? Number(((Number(previousAttendance[0]?.present ?? 0) / Number(previousAttendance[0]?.total ?? 1)) * 100).toFixed(2)) : 0;
  const recentAcademicAverage = Number(recentAcademics[0]?.count ?? 0) > 0 ? Number(recentAcademics[0]?.average ?? 0) : 0;
  const previousAcademicAverage = Number(previousAcademics[0]?.count ?? 0) > 0 ? Number(previousAcademics[0]?.average ?? 0) : 0;
  const recentAdmissionCount = Number(recentAdmissions[0]?.total ?? 0);
  const previousAdmissionCount = Number(previousAdmissions[0]?.total ?? 0);
  const signals: SchoolOperatorInsightInput[] = [];
  const trendInsights = [
    buildSchoolOperatorTrendInsight({ insightType: "health", metric: "attendance_rate_30d", recent: recentAttendanceRate, previous: previousAttendanceRate, source: "attendance_records", actionDestination: "attendance", title: "Attendance trend needs review", unit: "percentage_points", higherIsConcern: false, threshold: 3 }),
    buildSchoolOperatorTrendInsight({ insightType: "learning", metric: "published_assessment_average_30d", recent: recentAcademicAverage, previous: previousAcademicAverage, source: "published_scores", actionDestination: "results", title: "Published assessment performance shifted", unit: "percentage_points", higherIsConcern: false, threshold: 5 }),
    buildSchoolOperatorTrendInsight({ insightType: "admissions", metric: "admission_submissions_30d", recent: recentAdmissionCount, previous: previousAdmissionCount, source: "admissions_applications", actionDestination: "admissions", title: "Admissions enquiry volume shifted", unit: "percent", higherIsConcern: false, threshold: Math.max(1, previousAdmissionCount * 0.25) }),
  ].filter((item): item is SchoolOperatorInsightInput => Boolean(item));
  signals.push(...trendInsights);
  if (onboarding.completionPercent < 100) signals.push({ insightType: "readiness", severity: "attention", dedupeKey: "onboarding-incomplete", title: "Institution setup still needs review", detail: `${onboarding.completedSteps} of ${onboarding.totalSteps} readiness steps are complete. Review the next protected setup step before treating the institution as launch-ready.`, evidence: { metric: "onboarding_completion_percent", value: onboarding.completionPercent, source: "tenant_onboarding" }, actionDestination: onboarding.nextStep?.destination ?? "overview" });
  if (programmeCount === 0) signals.push({ insightType: "learning", severity: "attention", dedupeKey: "no-programmes", title: "No internal learning programme is ready", detail: "Prepare a private learning foundation in School Builder or Course Studio, then review activation separately.", evidence: { metric: "learning_programme_count", value: 0, source: "learning_programmes" }, actionDestination: "learning" });
  else if (activeEnrollmentCount === 0) signals.push({ insightType: "lifecycle", severity: "info", dedupeKey: "no-active-enrolments", title: "Programmes have no active learner enrolments", detail: "Review admissions and enrolment readiness. NSOS cannot infer demand, contact people, or enrol learners automatically.", evidence: { metric: "active_programme_enrolments", value: 0, source: "program_enrolments" }, actionDestination: "admissions" });
  else signals.push({ insightType: "learning", severity: "info", dedupeKey: "active-learning", title: "Active learning delivery is visible", detail: `${activeEnrollmentCount} active programme enrolment${activeEnrollmentCount === 1 ? " is" : "s are"} available for human-reviewed learning operations. Review progress and support in Learning Centre.`, evidence: { metric: "active_programme_enrolments", value: activeEnrollmentCount, source: "program_enrolments" }, actionDestination: "learning" });
  if (submittedEvidenceCount > 0) signals.push({ insightType: "learning", severity: "attention", dedupeKey: "milestone-evidence-awaiting-review", title: "Learning evidence is awaiting human review", detail: `${submittedEvidenceCount} private milestone-evidence submission${submittedEvidenceCount === 1 ? " is" : "s are"} awaiting a permitted reviewer. Open Learning Centre to review only the records you are authorised to access.`, evidence: { metric: "submitted_milestone_evidence", value: submittedEvidenceCount, source: "program_milestone_evidence" }, actionDestination: "learning" });
  if (returnedEvidenceCount > 0) signals.push({ insightType: "learning", severity: "info", dedupeKey: "milestone-evidence-returned", title: "Some learning evidence has follow-up guidance", detail: `${returnedEvidenceCount} private milestone-evidence submission${returnedEvidenceCount === 1 ? " has" : "s have"} been returned through the existing human review workflow. NSOS does not automatically contact, grade, or complete learners.`, evidence: { metric: "returned_milestone_evidence", value: returnedEvidenceCount, source: "program_milestone_evidence" }, actionDestination: "learning" });
  if (dashboard.pendingAdmissions > 0) signals.push({ insightType: "admissions", severity: "attention", dedupeKey: "pending-admissions", title: "Admissions need owner review", detail: `${dashboard.pendingAdmissions} submitted or under-review application${dashboard.pendingAdmissions === 1 ? " is" : "s are"} awaiting the protected admissions workflow.`, evidence: { metric: "pending_admissions", value: dashboard.pendingAdmissions, source: "admissions_applications" }, actionDestination: "admissions" });
  if (dashboard.outstanding > 0) signals.push({ insightType: "revenue", severity: "attention", dedupeKey: "outstanding-balance", title: "Outstanding balances need finance review", detail: "Open Finance to review tenant invoices and payment evidence. NSOS does not chase, alter pricing, record payments, or send reminders from this insight.", evidence: { metric: "outstanding_invoice_value", value: dashboard.outstanding, source: "invoices" }, actionDestination: "finance" });
  if (programmeCount > 0 && !websitePublished) signals.push({ insightType: "readiness", severity: "info", dedupeKey: "programme-website-readiness", title: "Learning offers need a reviewed public-presence decision", detail: "Internal programmes exist, but this institution does not currently have a published NSOS website. Review an editable website draft and its separate publication controls; NSOS will not publish, advertise, spend, collect leads, or send a campaign from this insight.", evidence: { metric: "published_website", value: 0, source: "school_websites" }, actionDestination: "website" });
  if (commandCenter.communications.email.failedCount > 0) signals.push({ insightType: "health", severity: "review", dedupeKey: "failed-email-delivery", title: "Email delivery needs configuration review", detail: `${commandCenter.communications.email.failedCount} tenant email delivery record${commandCenter.communications.email.failedCount === 1 ? " needs" : "s need"} review. NSOS will not retry or change the sender automatically.`, evidence: { metric: "failed_email_records", value: commandCenter.communications.email.failedCount, source: "email_service_readiness" }, actionDestination: "communications" });
  if (failedJobCount > 0) signals.push({ insightType: "health", severity: "review", dedupeKey: "failed-automation-jobs", title: "Automation history has failed jobs", detail: `${failedJobCount} automation job${failedJobCount === 1 ? " needs" : "s need"} a manual target-workspace review. NSOS does not retry failed automation automatically.`, evidence: { metric: "failed_automation_jobs", value: failedJobCount, source: "automation_jobs" }, actionDestination: "automation" });
  if (completedEnrollmentCount > 0 && certificateCount === 0) signals.push({ insightType: "certificate", severity: "info", dedupeKey: "certificate-readiness", title: "Completion records may need certificate-policy review", detail: "Review the controlled private-record and certificate policy workflow. NSOS does not issue certificates or create public verification claims from this insight.", evidence: { metric: "completed_programme_enrolments", value: completedEnrollmentCount, source: "program_enrolments" }, actionDestination: "learning" });
  await Promise.all(signals.map(signal => upsertSchoolOperatorInsight({ schoolId, ...signal })));
  return listSchoolOperatorInsights(schoolId);
}

export async function dismissSchoolOperatorInsight(input: { schoolId: number; insightId: number; dismissedBy: number }) {
  const db = await database();
  const existing = (await db.select({ id: schoolOperatorInsights.id }).from(schoolOperatorInsights).where(and(eq(schoolOperatorInsights.id, input.insightId), eq(schoolOperatorInsights.schoolId, input.schoolId))).limit(1))[0];
  if (!existing) throw new Error("School Operator insight was not found in this institution.");
  await db.update(schoolOperatorInsights).set({ status: "dismissed", dismissedBy: input.dismissedBy, dismissedAt: new Date() }).where(and(eq(schoolOperatorInsights.id, input.insightId), eq(schoolOperatorInsights.schoolId, input.schoolId)));
  return listSchoolOperatorInsights(input.schoolId);
}

export type SchoolOperatorHealthSignal = {
  id: string;
  label: string;
  status: "healthy" | "watch" | "attention";
  value: number;
  unit: "percent" | "count" | "currency";
  detail: string;
  source: string;
  actionDestination: string;
};

export function buildSchoolOperatorHealthSignals(input: {
  attendanceRate: number;
  pendingAdmissions: number;
  outstanding: number;
  failedEmailCount: number;
  failedAutomationJobs: number;
  onboardingCompletionPercent: number;
}): SchoolOperatorHealthSignal[] {
  return [
    { id: "attendance", label: "Attendance", status: input.attendanceRate >= 90 ? "healthy" : input.attendanceRate >= 80 ? "watch" : "attention", value: input.attendanceRate, unit: "percent", detail: input.attendanceRate > 0 ? "Current student attendance rate from recorded attendance." : "No current attendance records are available.", source: "attendance_records", actionDestination: "attendance" },
    { id: "admissions", label: "Admissions", status: input.pendingAdmissions === 0 ? "healthy" : input.pendingAdmissions <= 5 ? "watch" : "attention", value: input.pendingAdmissions, unit: "count", detail: input.pendingAdmissions === 0 ? "No submitted or under-review applications are waiting." : "Applications are waiting for protected admissions review.", source: "admissions_applications", actionDestination: "admissions" },
    { id: "finance", label: "Finance", status: input.outstanding === 0 ? "healthy" : "attention", value: input.outstanding, unit: "currency", detail: input.outstanding === 0 ? "No outstanding invoice value is currently recorded." : "Outstanding invoice value is present and requires finance review.", source: "invoices", actionDestination: "finance" },
    { id: "communications", label: "Communications", status: input.failedEmailCount === 0 ? "healthy" : "attention", value: input.failedEmailCount, unit: "count", detail: input.failedEmailCount === 0 ? "No recorded tenant email delivery failures." : "Recorded email delivery failures require configuration review.", source: "email_service_readiness", actionDestination: "communications" },
    { id: "automation", label: "Automation", status: input.failedAutomationJobs === 0 ? "healthy" : "attention", value: input.failedAutomationJobs, unit: "count", detail: input.failedAutomationJobs === 0 ? "No failed automation jobs are recorded." : "Failed automation jobs require manual review.", source: "automation_jobs", actionDestination: "automation" },
    { id: "setup", label: "Institution setup", status: input.onboardingCompletionPercent >= 100 ? "healthy" : input.onboardingCompletionPercent >= 80 ? "watch" : "attention", value: input.onboardingCompletionPercent, unit: "percent", detail: input.onboardingCompletionPercent >= 100 ? "Core onboarding readiness is complete." : "The institution still has onboarding readiness steps to review.", source: "tenant_onboarding", actionDestination: "overview" },
  ];
}

export type SchoolOperatorAttentionItem = SchoolOperatorInsight & { priority: number };

export function prioritizeSchoolOperatorInsights(
  insights: SchoolOperatorInsight[],
  focus: "balanced" | "learning" | "admissions" | "revenue" | "operational_readiness" = "balanced",
) {
  const focusTypes: Record<typeof focus, string[]> = {
    balanced: [],
    learning: ["learning", "lifecycle", "certificate"],
    admissions: ["admissions"],
    revenue: ["revenue"],
    operational_readiness: ["readiness", "health"],
  };
  const severityWeight: Record<SchoolOperatorInsight["severity"], number> = { attention: 60, review: 45, info: 20 };
  return insights
    .filter(insight => insight.status === "open")
    .map(insight => ({
      ...insight,
      priority: severityWeight[insight.severity] + (focusTypes[focus].includes(insight.insightType) ? 20 : 0) + (insight.actionDestination ? 10 : 0),
    }))
    .sort((a, b) => b.priority - a.priority || b.generatedAt.getTime() - a.generatedAt.getTime());
}

export type SchoolOperatorQuestionResult = {
  question: string;
  answer: string;
  confidence: "high" | "limited";
  evidence: Array<{ metric: string; value: number | string; source: string }>;
  suggestedDestination?: string;
  limitations: string[];
};

export type SchoolOperatorQuestionTopic =
  | "attendance"
  | "admissions"
  | "finance"
  | "health"
  | "attention"
  | "onboarding"
  | "academic"
  | "general";

export function resolveSchoolOperatorQuestionTopic(question: string): SchoolOperatorQuestionTopic {
  const normalized = question.trim().toLowerCase();
  if (/(attendance|present|absent|late)/.test(normalized)) return "attendance";
  if (/(admission|applicant|application)/.test(normalized)) return "admissions";
  if (/(fee|finance|revenue|money|outstanding|invoice)/.test(normalized)) return "finance";
  if (/(health|healthy|status|doing|operating state)/.test(normalized)) return "health";
  if (/(attention|urgent|priority|needs.*review|review)/.test(normalized)) return "attention";
  if (/(setup|onboard|ready|launch)/.test(normalized)) return "onboarding";
  if (/(academic|assessment|score|result|learning|performance)/.test(normalized)) return "academic";
  return "general";
}

export async function answerSchoolOperatorQuestion(input: { schoolId: number; question: string }) : Promise<SchoolOperatorQuestionResult> {
  const question = input.question.trim().slice(0, 500);
  if (!question) throw new Error("Ask a question about the school's current operating state.");
  const workspace = await getSchoolOperatorWorkspace(input.schoolId);
  const normalized = question.toLowerCase();
  const evidence = (workspace.insights.filter(item => item.status === "open").slice(0, 3).map(item => ({
    metric: item.evidence.metric,
    value: item.evidence.value,
    source: item.evidence.source,
  })));
  if (resolveSchoolOperatorQuestionTopic(normalized) === "attendance") {
    return { question, answer: `The current recorded attendance rate is ${workspace.dashboard.attendanceRate}%. This is calculated from the school's current attendance records; it is not a prediction about individual learners.`, confidence: "high", evidence: [{ metric: "attendance_rate", value: workspace.dashboard.attendanceRate, source: "attendance_records" }], suggestedDestination: "attendance", limitations: ["The answer reflects recorded attendance data available to NSOS."] };
  }
  if (resolveSchoolOperatorQuestionTopic(normalized) === "admissions") {
    return { question, answer: `There are ${workspace.dashboard.pendingAdmissions} pending admissions in the current school dashboard. Review them in the protected admissions workspace before taking action.`, confidence: "high", evidence: [{ metric: "pending_admissions", value: workspace.dashboard.pendingAdmissions, source: "admissions_applications" }], suggestedDestination: "admissions", limitations: ["This is a current aggregate count, not an admissions prediction or recommendation."] };
  }
  if (resolveSchoolOperatorQuestionTopic(normalized) === "finance") {
    return { question, answer: `The current recorded outstanding value is ${new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(workspace.dashboard.outstanding)}. NSOS does not initiate collection or payment actions from School Intelligence.`, confidence: "high", evidence: [{ metric: "outstanding", value: workspace.dashboard.outstanding, source: "invoices" }], suggestedDestination: "finance", limitations: ["This is the current recorded invoice aggregate; it is not a cash-flow forecast."] };
  }
  if (resolveSchoolOperatorQuestionTopic(normalized) === "health") {
    const attention = workspace.healthSignals.filter(signal => signal.status === "attention").map(signal => signal.label);
    const watch = workspace.healthSignals.filter(signal => signal.status === "watch").map(signal => signal.label);
    const answer = attention.length ? `Current School Health has ${attention.length} area${attention.length === 1 ? "" : "s"} requiring review: ${attention.join(", ")}.${watch.length ? ` Watch areas: ${watch.join(", ")}.` : ""}` : watch.length ? `No School Health area is currently marked for attention. Watch areas: ${watch.join(", ")}.` : "No School Health area is currently marked for attention or watch.";
    return { question, answer, confidence: "high", evidence: workspace.healthSignals.map(signal => ({ metric: signal.id, value: signal.value, source: signal.source })), suggestedDestination: attention.length ? (workspace.healthSignals.find(signal => signal.status === "attention")?.actionDestination ?? "overview") : "overview", limitations: ["Health signals are aggregate review cues, not ratings or predictions."] };
  }
  if (resolveSchoolOperatorQuestionTopic(normalized) === "attention") {
    const queue = workspace.attentionQueue.slice(0, 5);
    const answer = queue.length ? `The current attention queue contains ${queue.length} surfaced open item${queue.length === 1 ? "" : "s"}. The highest-priority item is “${queue[0].title}”. Review it in its protected workspace; NSOS will not execute the action from this answer.` : "There are no open School Intelligence items currently in the attention queue.";
    return { question, answer, confidence: "high", evidence: queue.map(item => ({ metric: item.evidence.metric, value: item.evidence.value, source: item.evidence.source })), suggestedDestination: queue[0]?.actionDestination ?? "overview", limitations: ["Priority is a deterministic review ordering, not a prediction of harm or outcome."] };
  }
  if (resolveSchoolOperatorQuestionTopic(normalized) === "onboarding") {
    return { question, answer: `Institution onboarding is ${workspace.onboarding.completionPercent}% complete. Academy launch readiness currently has ${workspace.launchReadiness.summary.ready} ready, ${workspace.launchReadiness.summary.warning} warning, and ${workspace.launchReadiness.summary.blocked} blocked checks.`, confidence: "high", evidence: [{ metric: "onboarding_completion_percent", value: workspace.onboarding.completionPercent, source: "tenant_onboarding" }, { metric: "launch_ready_checks", value: workspace.launchReadiness.summary.ready, source: "academy_launch_readiness" }], suggestedDestination: "overview", limitations: ["Readiness checks describe configuration evidence only; they are not an approval to launch publicly."] };
  }
  if (resolveSchoolOperatorQuestionTopic(normalized) === "academic") {
    const academic = workspace.insights.find(item => item.evidence.metric === "published_assessment_average_30d");
    return { question, answer: academic ? academic.detail : "NSOS does not currently have enough published assessment comparison data to answer that question. No academic outcome should be inferred from the absence of an insight.", confidence: academic ? "high" : "limited", evidence: academic ? [{ metric: academic.evidence.metric, value: academic.evidence.value, source: academic.evidence.source }] : evidence, suggestedDestination: "learning", limitations: ["NSOS does not infer individual learner performance or risk from aggregate data."] };
  }
  return { question, answer: "I can answer from the current School Intelligence evidence on attendance, admissions, finance, School Health, attention items, onboarding/readiness, and published assessment trends. Ask a specific question in one of those areas.", confidence: "limited", evidence, suggestedDestination: "overview", limitations: ["This version deliberately avoids free-form guessing and unsupported claims."] };
}

export async function getSchoolOperatorWorkspace(schoolId: number) {
  const traceWorkspaceRead = async <T>(
    operation: string,
    read: () => Promise<T>
  ): Promise<T> => {
    try {
      return await read();
    } catch (error) {
      const safeCodes = new Set([
        "ECONNREFUSED", "ECONNRESET", "ETIMEDOUT", "EHOSTUNREACH",
        "ENOTFOUND", "EAI_AGAIN", "ER_ACCESS_DENIED_ERROR",
        "ER_BAD_DB_ERROR", "ER_NO_SUCH_TABLE", "PROTOCOL_CONNECTION_LOST",
        "HANDSHAKE_SSL_ERROR", "CERT_HAS_EXPIRED", "DEPTH_ZERO_SELF_SIGNED_CERT",
      ]);
      const queue: unknown[] = [error];
      const visited = new Set<object>();
      let errorCode = "REDACTED_OR_UNKNOWN";
      let errno: number | undefined;
      let sqlState: string | undefined;
      let failureCategory = "UNCLASSIFIED_DATABASE_FAILURE";
      for (let depth = 0; depth < 24 && queue.length; depth++) {
        const current = queue.shift();
        if (!current || typeof current !== "object" || visited.has(current)) continue;
        visited.add(current);
        const item = current as Record<string, unknown>;
        if (typeof item.code === "string" && safeCodes.has(item.code)) errorCode = item.code;
        if (typeof item.errno === "number") errno ??= item.errno;
        if (typeof item.sqlState === "string" && /^[0-9A-Z]{5}$/.test(item.sqlState)) sqlState ??= item.sqlState;
        if (typeof item.message === "string") {
          const message = item.message.toLowerCase();
          if (/database is unavailable|configure database_url/.test(message)) failureCategory = "DATABASE_URL_NOT_CONFIGURED";
          else if (/certificate|tls|ssl|handshake/.test(message)) failureCategory = "TLS_OR_CERTIFICATE_FAILURE";
          else if (/access denied|authentication failed|invalid password/.test(message)) failureCategory = "DATABASE_AUTHENTICATION_FAILURE";
          else if (/unknown database|database .* does not exist/.test(message)) failureCategory = "DATABASE_NOT_FOUND";
          else if (/doesn't exist|does not exist|no such table/.test(message)) failureCategory = "DATABASE_SCHEMA_OBJECT_MISSING";
          else if (/queue limit/.test(message)) failureCategory = "DATABASE_POOL_QUEUE_LIMIT";
          else if (/connect|connection|socket|timed out|timeout/.test(message)) failureCategory = "DATABASE_CONNECTION_FAILURE";
        }
        for (const key of ["cause", "originalError", "driverError", "parent", "error", "original", "sqlError"]) {
          const nested = item[key];
          if (nested && typeof nested === "object") queue.push(nested);
        }
        if (Array.isArray(item.errors)) queue.push(...item.errors.slice(0, 5));
      }
      const root: { name?: unknown; message?: unknown; constructor?: { name?: unknown } } = error && typeof error === "object" ? error as { name?: unknown; message?: unknown; constructor?: { name?: unknown } } : {};
      const rootMessage = typeof root.message === "string" ? root.message.toLowerCase() : "";
      const messageKind =
        /failed query|query execution|sql execution/.test(rootMessage) ? "QUERY_EXECUTION_WRAPPER" :
        /cannot read propert|undefined|null/.test(rootMessage) ? "APPLICATION_DATA_SHAPE_ERROR" :
        /timeout|timed out/.test(rootMessage) ? "TIMEOUT" :
        /permission|denied|not authorized/.test(rootMessage) ? "PERMISSION_FAILURE" :
        /doesn't exist|does not exist|no such table|unknown column/.test(rootMessage) ? "SCHEMA_OBJECT_MISSING" :
        rootMessage ? "UNCLASSIFIED_MESSAGE" : "NO_MESSAGE";
      const messageFingerprint = rootMessage
        ? createHash("sha256").update(rootMessage).digest("hex").slice(0, 16)
        : undefined;
      console.error("[NSOS school operator workspace] read failed", {
        operation,
        errorName: typeof root.name === "string" ? root.name : "UnknownError",
        errorConstructor: typeof root.constructor?.name === "string" ? root.constructor.name : "Unknown",
        errorPropertyNames: error && typeof error === "object" ? Object.getOwnPropertyNames(error).filter(key => /^[a-zA-Z][a-zA-Z0-9_]{0,39}$/.test(key)).slice(0, 20) : [],
        messageKind,
        messageFingerprint,
        errorCode,
        errno,
        sqlState,
        databaseUrlConfigured: Boolean(process.env.DATABASE_URL),
        failureCategory,
        ...getDatabaseRuntimeConfigStatus(process.env.DATABASE_URL),
      });
      throw error;
    }
  };
  // Read branches sequentially: each branch already fans out internally
  // (onboarding alone runs 12 counts), so running all branches at once
  // burst past the connection pool queue and failed the whole workspace
  // with "Queue limit reached" on fresh production schools.
  const profile = await traceWorkspaceRead("operating-profile", () => getInstitutionOperatingProfile(schoolId));
  const workflowPreferences = await traceWorkspaceRead("workflow-preferences", () => getSchoolOperatorWorkflowPreferences(schoolId));
  const dashboard = await traceWorkspaceRead("dashboard-summary", () => getDashboardSummary(schoolId));
  const onboarding = await traceWorkspaceRead("tenant-onboarding", () => getTenantOnboardingStatus(schoolId));
  const commandCenter = await traceWorkspaceRead("operations-command-center", () => getOperationsCommandCenter(schoolId));
  const insights = await traceWorkspaceRead("operator-insights", () => listSchoolOperatorInsights(schoolId));
  const launchReadiness = await traceWorkspaceRead("academy-launch-readiness", () => getAcademyLaunchReadiness(schoolId));
  const failedAutomation = await traceWorkspaceRead("failed-automation-count", async () => (await database()).select({ value: sql<number>`count(*)` }).from(automationJobs).where(and(eq(automationJobs.schoolId, schoolId), eq(automationJobs.status, "failed"))));
  const healthSignals = buildSchoolOperatorHealthSignals({
    attendanceRate: dashboard.attendanceRate,
    pendingAdmissions: dashboard.pendingAdmissions,
    outstanding: dashboard.outstanding,
    failedEmailCount: commandCenter.communications.email.failedCount,
    failedAutomationJobs: Number(failedAutomation[0]?.value ?? 0),
    onboardingCompletionPercent: onboarding.completionPercent,
  });
  const attentionQueue = prioritizeSchoolOperatorInsights(insights, workflowPreferences.reviewFocus);
  return {
    profile,
    workflowPreferences,
    dashboard,
    onboarding,
    commandCenter,
    insights,
    attentionQueue,
    healthSignals,
    reviewSummary: {
      open: insights.filter(item => item.status === "open").length,
      attention: insights.filter(item => item.status === "open" && item.severity === "attention").length,
      review: insights.filter(item => item.status === "open" && item.severity === "review").length,
      generatedAt: insights.reduce((latest, item) => item.generatedAt > latest ? item.generatedAt : latest, new Date(0)),
    },
    launchReadiness,
    source: "deterministic-v2" as const,
    limitations: ["Insights use current tenant-scoped aggregate records, not forecasts or individual risk labels.", "Health signals are aggregate review cues, not ratings or predictions.", "Workflow preferences only shape this private review experience; they cannot remove confirmation gates, role checks, rate limits, or action boundaries.", "NSOS does not send messages, change academics, finance, ownership, credentials, or public settings from this workspace."],
  };
}

export async function runCopilotSetupAgentAcademicFoundation(input: { schoolId: number; executedBy: number; sessionName: string; sessionStartsOn: string; sessionEndsOn: string; termName: string; termStartsOn: string; termEndsOn: string; classes: Array<{ name: string; level?: string }>; templateId: "basic_primary" | "basic_junior_secondary" | "senior_secondary_review"; includeOptional: boolean }) {
  const db = await database();
  const sessionName = input.sessionName.trim();
  const termName = input.termName.trim();
  const requestedClasses = Array.from(new Map(input.classes.map(item => [item.name.trim().toLowerCase(), { name: item.name.trim(), level: item.level?.trim() || undefined }])).values());
  if (!requestedClasses.length) throw new Error("Add at least one real class name before the setup agent can continue.");
  const sessionStartsOn = asDate(input.sessionStartsOn);
  const sessionEndsOn = asDate(input.sessionEndsOn);
  const termStartsOn = asDate(input.termStartsOn);
  const termEndsOn = asDate(input.termEndsOn);
  if (!sessionStartsOn || !sessionEndsOn || !termStartsOn || !termEndsOn || sessionStartsOn > sessionEndsOn || termStartsOn > termEndsOn) throw new Error("Use valid start and end dates for the academic session and term.");
  if (termStartsOn < sessionStartsOn || termEndsOn > sessionEndsOn) throw new Error("Keep the term dates within the selected academic session.");

  let session = (await db.select().from(academicSessions).where(and(eq(academicSessions.schoolId, input.schoolId), eq(academicSessions.name, sessionName))).limit(1))[0];
  let sessionCreated = false;
  if (!session) {
    const created = await db.insert(academicSessions).values({ schoolId: input.schoolId, name: sessionName, startsOn: sessionStartsOn, endsOn: sessionEndsOn, status: "planning" });
    session = (await db.select().from(academicSessions).where(eq(academicSessions.id, Number(created[0].insertId))).limit(1))[0]!;
    sessionCreated = true;
  }

  let term = (await db.select().from(academicTerms).where(and(eq(academicTerms.schoolId, input.schoolId), eq(academicTerms.sessionId, session.id), eq(academicTerms.name, termName))).limit(1))[0];
  let termCreated = false;
  if (!term) {
    const created = await db.insert(academicTerms).values({ schoolId: input.schoolId, sessionId: session.id, name: termName, startsOn: termStartsOn, endsOn: termEndsOn, status: "planning" });
    term = (await db.select().from(academicTerms).where(eq(academicTerms.id, Number(created[0].insertId))).limit(1))[0]!;
    termCreated = true;
  }

  const existingClasses = await db.select().from(classes).where(eq(classes.schoolId, input.schoolId));
  const classesByName = new Map(existingClasses.map(item => [item.name.trim().toLowerCase(), item]));
  const classIds: number[] = [];
  let classesCreated = 0;
  for (const classInput of requestedClasses) {
    let classRow = classesByName.get(classInput.name.toLowerCase());
    if (!classRow) {
      const created = await db.insert(classes).values({ schoolId: input.schoolId, sessionId: session.id, name: classInput.name, level: classInput.level ?? null, status: "active" });
      classRow = { id: Number(created[0].insertId) } as typeof classes.$inferSelect;
      classesCreated += 1;
    }
    classIds.push(classRow.id);
  }

  const curriculum = await applyNigerianCurriculumTemplate({ schoolId: input.schoolId, templateId: input.templateId, classIds, includeOptional: input.includeOptional, appliedBy: input.executedBy });
  await recordSecurityAuditEvent({ schoolId: input.schoolId, actorUserId: input.executedBy, eventType: "copilot_setup_agent_academic_foundation_applied", targetType: "tenant_onboarding", targetId: input.schoolId, metadata: { sessionCreated, termCreated, classesCreated, classCount: classIds.length, templateId: input.templateId, includeOptional: input.includeOptional, confirmationRequired: true } });
  return { sessionId: session.id, termId: term.id, sessionCreated, termCreated, classesCreated, classIds, curriculum };
}

export async function listCopilotSetupAgentHistory(schoolId: number) {
  return (await listSecurityAuditEvents(schoolId, 100)).filter(event => event.eventType.startsWith("copilot_setup_agent_")).slice(0, 20);
}

type StaffInvitationRole = "admin" | "staff" | "teacher" | "finance";
type StaffInvitationEmploymentType = "full_time" | "part_time" | "contract" | "temporary";

function normaliseStaffInvitationEmployeeNo(value: string) {
  const employeeNo = value.trim().toUpperCase().replace(/\s+/g, " ");
  if (employeeNo.length < 2 || employeeNo.length > 48) throw new Error("Enter a school-approved employee number between 2 and 48 characters.");
  return employeeNo;
}

export async function prepareCopilotSetupAgentStaffInvitation(input: { schoolId: number; preparedBy: number; firstName: string; lastName: string; email: string; employeeNo: string; jobTitle: string; role: StaffInvitationRole; employmentType: StaffInvitationEmploymentType }) {
  const db = await database();
  const email = normaliseAuthEmail(input.email);
  const employeeNo = normaliseStaffInvitationEmployeeNo(input.employeeNo);
  const firstName = input.firstName.trim();
  const lastName = input.lastName.trim();
  const jobTitle = input.jobTitle.trim();
  const [staffWithEmployeeNo, openInvitation] = await Promise.all([
    db.select({ id: staffProfiles.id }).from(staffProfiles).where(and(eq(staffProfiles.schoolId, input.schoolId), eq(staffProfiles.employeeNo, employeeNo))).limit(1),
    db.select({ id: staffSetupInvitations.id }).from(staffSetupInvitations).where(and(eq(staffSetupInvitations.schoolId, input.schoolId), eq(staffSetupInvitations.email, email), inArray(staffSetupInvitations.status, ["draft", "sending", "sent"]))).limit(1),
  ]);
  if (staffWithEmployeeNo[0]) throw new Error("This employee number already belongs to a staff profile in this school.");
  if (openInvitation[0]) throw new Error("A pending invitation already exists for this email address in this school.");
  const created = await db.insert(staffSetupInvitations).values({ schoolId: input.schoolId, firstName, lastName, email, employeeNo, jobTitle, role: input.role, employmentType: input.employmentType, status: "draft", createdBy: input.preparedBy });
  const invitationId = Number(created[0].insertId);
  await recordSecurityAuditEvent({ schoolId: input.schoolId, actorUserId: input.preparedBy, eventType: "copilot_setup_agent_staff_invitation_prepared", targetType: "staff_setup_invitation", targetId: invitationId, metadata: { role: input.role, employmentType: input.employmentType, invitationPrepared: true, confirmationRequired: true } });
  return { invitationId, status: "draft" as const };
}

export async function listCopilotSetupAgentStaffInvitations(schoolId: number) {
  return (await (await database()).select({ id: staffSetupInvitations.id, firstName: staffSetupInvitations.firstName, lastName: staffSetupInvitations.lastName, email: staffSetupInvitations.email, employeeNo: staffSetupInvitations.employeeNo, jobTitle: staffSetupInvitations.jobTitle, role: staffSetupInvitations.role, employmentType: staffSetupInvitations.employmentType, status: staffSetupInvitations.status, sentAt: staffSetupInvitations.sentAt, acceptedAt: staffSetupInvitations.acceptedAt, createdAt: staffSetupInvitations.createdAt }).from(staffSetupInvitations).where(eq(staffSetupInvitations.schoolId, schoolId)).orderBy(desc(staffSetupInvitations.createdAt)).limit(20));
}

export async function claimCopilotSetupAgentStaffInvitationForDelivery(input: { schoolId: number; invitationId: number }) {
  const db = await database();
  const updated = await db.update(staffSetupInvitations).set({ status: "sending" }).where(and(eq(staffSetupInvitations.id, input.invitationId), eq(staffSetupInvitations.schoolId, input.schoolId), inArray(staffSetupInvitations.status, ["draft", "sent"])));
  const affectedRows = Number((updated as any)?.[0]?.affectedRows ?? (updated as any)?.affectedRows ?? 0);
  if (affectedRows !== 1) throw new Error("This invitation is no longer available to send. Refresh the setup agent and review its status.");
  const invitation = (await db.select({ id: staffSetupInvitations.id, schoolId: staffSetupInvitations.schoolId, firstName: staffSetupInvitations.firstName, lastName: staffSetupInvitations.lastName, email: staffSetupInvitations.email, role: staffSetupInvitations.role, jobTitle: staffSetupInvitations.jobTitle, schoolName: schools.name }).from(staffSetupInvitations).innerJoin(schools, eq(staffSetupInvitations.schoolId, schools.id)).where(and(eq(staffSetupInvitations.id, input.invitationId), eq(staffSetupInvitations.schoolId, input.schoolId))).limit(1))[0];
  if (!invitation) throw new Error("Staff invitation not found.");
  return invitation;
}

export async function releaseCopilotSetupAgentStaffInvitationDelivery(input: { schoolId: number; invitationId: number }) {
  await (await database()).update(staffSetupInvitations).set({ status: "draft" }).where(and(eq(staffSetupInvitations.id, input.invitationId), eq(staffSetupInvitations.schoolId, input.schoolId), eq(staffSetupInvitations.status, "sending")));
}

export async function markCopilotSetupAgentStaffInvitationSent(input: { schoolId: number; invitationId: number; sentBy: number }) {
  const db = await database();
  await db.update(staffSetupInvitations).set({ status: "sent", sentAt: new Date() }).where(and(eq(staffSetupInvitations.id, input.invitationId), eq(staffSetupInvitations.schoolId, input.schoolId), eq(staffSetupInvitations.status, "sending")));
  await recordSecurityAuditEvent({ schoolId: input.schoolId, actorUserId: input.sentBy, eventType: "copilot_setup_agent_staff_invitation_sent", targetType: "staff_setup_invitation", targetId: input.invitationId, metadata: { invitationSent: true, confirmationRequired: true } });
  return { invitationId: input.invitationId, status: "sent" as const };
}

export async function acceptCopilotSetupAgentStaffInvitationsForVerifiedEmail(input: { email: string; userId: number }) {
  const db = await database();
  const email = normaliseAuthEmail(input.email);
  const invitations = await db.select().from(staffSetupInvitations).where(and(eq(staffSetupInvitations.email, email), eq(staffSetupInvitations.status, "sent")));
  let acceptedCount = 0;
  for (const invitation of invitations) {
    const [membership, linkedStaff] = await Promise.all([
      db.select().from(schoolMemberships).where(and(eq(schoolMemberships.schoolId, invitation.schoolId), eq(schoolMemberships.userId, input.userId))).limit(1),
      db.select().from(staffProfiles).where(and(eq(staffProfiles.schoolId, invitation.schoolId), eq(staffProfiles.userId, input.userId))).limit(1),
    ]);
    if (membership[0] && membership[0].role !== invitation.role) continue;
    if (linkedStaff[0]) continue;
    const duplicateEmployeeNo = (await db.select({ id: staffProfiles.id }).from(staffProfiles).where(and(eq(staffProfiles.schoolId, invitation.schoolId), eq(staffProfiles.employeeNo, invitation.employeeNo))).limit(1))[0];
    if (duplicateEmployeeNo) continue;
    await db.insert(schoolMemberships).values({ schoolId: invitation.schoolId, userId: input.userId, role: invitation.role, status: "active" }).onDuplicateKeyUpdate({ set: { role: invitation.role, status: "active" } });
    await db.insert(staffProfiles).values({ schoolId: invitation.schoolId, userId: input.userId, employeeNo: invitation.employeeNo, firstName: invitation.firstName, lastName: invitation.lastName, email: invitation.email, jobTitle: invitation.jobTitle, employmentType: invitation.employmentType, employmentStatus: "active" });
    await db.update(staffSetupInvitations).set({ status: "accepted", acceptedUserId: input.userId, acceptedAt: new Date() }).where(eq(staffSetupInvitations.id, invitation.id));
    await recordSecurityAuditEvent({ schoolId: invitation.schoolId, actorUserId: input.userId, eventType: "copilot_setup_agent_staff_invitation_accepted", targetType: "staff_setup_invitation", targetId: invitation.id, metadata: { role: invitation.role, staffProfileCreated: true } });
    acceptedCount += 1;
  }
  return { acceptedCount };
}

export async function prepareCopilotSetupAgentFinanceDraft(input: { schoolId: number; preparedBy: number; name: string; amount: number; termId?: number; classId?: number; mandatory: boolean; dueOn?: string }) {
  const db = await database();
  if (!Number.isFinite(input.amount) || input.amount <= 0 || input.amount > 10_000_000) throw new Error("Enter a fee amount between ₦0.01 and ₦10,000,000.");
  if (input.termId) {
    const term = (await db.select({ id: academicTerms.id }).from(academicTerms).where(and(eq(academicTerms.id, input.termId), eq(academicTerms.schoolId, input.schoolId))).limit(1))[0];
    if (!term) throw new Error("Select a term that belongs to this school.");
  }
  if (input.classId) {
    const classRow = (await db.select({ id: classes.id }).from(classes).where(and(eq(classes.id, input.classId), eq(classes.schoolId, input.schoolId))).limit(1))[0];
    if (!classRow) throw new Error("Select a class that belongs to this school.");
  }
  const created = await db.insert(feeStructures).values({ schoolId: input.schoolId, name: input.name.trim(), amount: String(input.amount), termId: input.termId ?? null, classId: input.classId ?? null, mandatory: input.mandatory, dueOn: asDate(input.dueOn), status: "draft" });
  const feeStructureId = Number(created[0].insertId);
  await recordSecurityAuditEvent({ schoolId: input.schoolId, actorUserId: input.preparedBy, eventType: "copilot_setup_agent_finance_draft_prepared", targetType: "fee_structure", targetId: feeStructureId, metadata: { mandatory: input.mandatory, termScoped: Boolean(input.termId), classScoped: Boolean(input.classId), status: "draft", confirmationRequired: true } });
  return { feeStructureId, status: "draft" as const };
}

export async function listCopilotSetupAgentFinanceDrafts(schoolId: number) {
  return (await (await database()).select({ id: feeStructures.id, name: feeStructures.name, amount: feeStructures.amount, termId: feeStructures.termId, classId: feeStructures.classId, mandatory: feeStructures.mandatory, dueOn: feeStructures.dueOn, status: feeStructures.status, createdAt: feeStructures.createdAt }).from(feeStructures).where(and(eq(feeStructures.schoolId, schoolId), eq(feeStructures.status, "draft"))).orderBy(desc(feeStructures.createdAt)).limit(30)).map(item => ({ ...item, amount: Number(item.amount) }));
}

export async function activateCopilotSetupAgentFinanceDraft(input: { schoolId: number; feeStructureId: number; approvedBy: number; approvalNote?: string }) {
  const db = await database();
  const draft = (await db.select().from(feeStructures).where(and(eq(feeStructures.id, input.feeStructureId), eq(feeStructures.schoolId, input.schoolId), eq(feeStructures.status, "draft"))).limit(1))[0];
  if (!draft) throw new Error("Only a current draft fee structure can be activated.");
  await db.update(feeStructures).set({ status: "active" }).where(and(eq(feeStructures.id, input.feeStructureId), eq(feeStructures.schoolId, input.schoolId), eq(feeStructures.status, "draft")));
  const approvalNote = input.approvalNote?.trim();
  await recordSecurityAuditEvent({ schoolId: input.schoolId, actorUserId: input.approvedBy, eventType: "copilot_setup_agent_finance_draft_activated", targetType: "fee_structure", targetId: input.feeStructureId, metadata: { mandatory: draft.mandatory, activatedFromDraft: true, explicitApproval: true, ...(approvalNote ? { approvalNote } : {}) } });
  return { feeStructureId: input.feeStructureId, status: "active" as const };
}

type AutomationJobResult = { label: string; destination: string; references: Array<{ type: string; id: number }> };

async function automationJobForActor(input: { schoolId: number; userId: number; jobId: number }) {
  const row = (await (await database()).select().from(automationJobs).where(and(eq(automationJobs.id, input.jobId), eq(automationJobs.schoolId, input.schoolId), eq(automationJobs.createdBy, input.userId))).limit(1))[0];
  if (!row) throw new Error("This automation job is unavailable in your active institution.");
  return row;
}

async function addAutomationJobEvent(input: { schoolId: number; jobId: number; actorUserId?: number; eventType: "created" | "input_saved" | "approved" | "started" | "completed" | "blocked" | "failed" | "cancelled"; label: string; details?: { destination?: string; referenceCount?: number; retryable?: boolean } }) {
  await (await database()).insert(automationJobEvents).values(input);
}

export async function createInstitutionBlueprint(input: { schoolId: number; createdBy: number; blueprint: InstitutionBlueprint; idempotencyKey: string }) {
  const db = await database();
  const existing = (await db.select().from(institutionBlueprints).where(and(eq(institutionBlueprints.schoolId, input.schoolId), eq(institutionBlueprints.createdBy, input.createdBy), eq(institutionBlueprints.idempotencyKey, input.idempotencyKey))).limit(1))[0];
  if (existing) return existing;
  const created = await db.insert(institutionBlueprints).values({ schoolId: input.schoolId, createdBy: input.createdBy, blueprint: input.blueprint, idempotencyKey: input.idempotencyKey });
  const blueprintId = Number(created[0].insertId);
  return (await db.select().from(institutionBlueprints).where(and(eq(institutionBlueprints.id, blueprintId), eq(institutionBlueprints.schoolId, input.schoolId))).limit(1))[0]!;
}

const knowledgeSourceFingerprint = (sourceText: string) => createHash("sha256").update(sourceText).digest("hex");
const supportedKnowledgeUpload = new Map<string, KnowledgeSourceFormat>([["text/plain", "txt"], ["text/markdown", "markdown"], ["text/x-markdown", "markdown"], ["text/csv", "csv"]]);
const knowledgeFormatByExtension = new Map<string, KnowledgeSourceFormat>([["txt", "txt"], ["md", "markdown"], ["markdown", "markdown"], ["csv", "csv"]]);

function cleanKnowledgeFileName(fileName: string) {
  const clean = fileName.replace(/[\\/\u0000-\u001f]/g, "-").replace(/\s+/g, " ").trim().slice(0, 180);
  if (!clean) throw new Error("Provide a valid text-file name for the private knowledge library.");
  return clean;
}

function textFromKnowledgeUpload(input: { base64: string; fileName: string; mimeType: string }) {
  const format = supportedKnowledgeUpload.get(input.mimeType);
  if (!format) throw new Error("This first File-to-School release accepts TXT, Markdown, and CSV files only. Provide an authorised text extract for PDF, DOCX, PPTX, audio, video, image, or web content.");
  const fileName = cleanKnowledgeFileName(input.fileName);
  const extension = fileName.toLowerCase().split(".").pop();
  if (!extension || knowledgeFormatByExtension.get(extension) !== format) throw new Error("The source filename and selected text type do not match. Use a supported .txt, .md, .markdown, or .csv file.");
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(input.base64) || input.base64.length % 4 !== 0) throw new Error("The supported text file could not be safely decoded.");
  const bytes = Buffer.from(input.base64, "base64");
  if (!bytes.length || bytes.length > 650_000) throw new Error("Use a text file smaller than 650 KB for the first File-to-School analysis.");
  if (bytes.includes(0)) throw new Error("Use a valid UTF-8 text file; binary or null-byte content is not supported in this release.");
  let decoded = "";
  try { decoded = new TextDecoder("utf-8", { fatal: true }).decode(bytes); } catch { throw new Error("Use a valid UTF-8 text file. NSOS cannot safely read this content as supported text."); }
  const sourceText = decoded.replace(/^\uFEFF/, "").replace(format === "csv" ? /[,;]\s*/g : /\r\n?/g, format === "csv" ? " | " : "\n");
  return { bytes, format, sourceText, fileName };
}

async function snapshotInstitutionKnowledgeSource(source: typeof institutionKnowledgeSources.$inferSelect) {
  const input = { schoolId: source.schoolId, sourceId: source.id, createdBy: source.createdBy, revision: source.sourceRevision, title: source.title, sourceText: source.sourceText, sourceFormat: source.sourceFormat, originalFileName: source.originalFileName, mimeType: source.mimeType, storageKey: source.storageKey, byteSize: source.byteSize, sourceFingerprint: source.sourceFingerprint };
  await (await database()).insert(institutionKnowledgeSourceRevisions).values(input).onDuplicateKeyUpdate({ set: { sourceFingerprint: input.sourceFingerprint } });
}

export async function createInstitutionKnowledgeSource(input: { schoolId: number; createdBy: number; sourceType: KnowledgeSourceType; title: string; sourceText: string; sourceFormat?: KnowledgeSourceFormat; originalFileName?: string; mimeType?: string; storageKey?: string; byteSize?: number }) {
  const db = await database();
  const created = await db.insert(institutionKnowledgeSources).values({ schoolId: input.schoolId, createdBy: input.createdBy, sourceType: input.sourceType, sourceFormat: input.sourceFormat ?? "pasted_text", title: input.title, sourceText: input.sourceText, originalFileName: input.originalFileName, mimeType: input.mimeType, storageKey: input.storageKey, byteSize: input.byteSize, sourceRevision: 1, sourceFingerprint: knowledgeSourceFingerprint(input.sourceText), status: "ready" });
  const sourceId = Number(created[0].insertId);
  const source = (await db.select().from(institutionKnowledgeSources).where(and(eq(institutionKnowledgeSources.id, sourceId), eq(institutionKnowledgeSources.schoolId, input.schoolId))).limit(1))[0]!;
  await snapshotInstitutionKnowledgeSource(source);
  return source;
}

export async function createInstitutionKnowledgeFileSource(input: { schoolId: number; createdBy: number; sourceType: KnowledgeSourceType; title: string; upload: { base64: string; fileName: string; mimeType: string }; sourceText: string }) {
  const file = textFromKnowledgeUpload(input.upload);
  const stored = await storagePut(`schools/${input.schoolId}/knowledge-library/${randomUUID()}/${file.fileName}`, file.bytes, input.upload.mimeType);
  return createInstitutionKnowledgeSource({ schoolId: input.schoolId, createdBy: input.createdBy, sourceType: input.sourceType, title: input.title, sourceText: input.sourceText, sourceFormat: file.format, originalFileName: file.fileName, mimeType: input.upload.mimeType, storageKey: stored.key, byteSize: file.bytes.length });
}

export function extractInstitutionKnowledgeUploadText(input: { base64: string; fileName: string; mimeType: string }) {
  return textFromKnowledgeUpload(input).sourceText;
}

export async function getInstitutionKnowledgeSource(input: { schoolId: number; sourceId: number }) {
  const source = (await (await database()).select().from(institutionKnowledgeSources).where(and(eq(institutionKnowledgeSources.id, input.sourceId), eq(institutionKnowledgeSources.schoolId, input.schoolId), eq(institutionKnowledgeSources.status, "ready"))).limit(1))[0];
  if (!source) throw new Error("This private knowledge source is unavailable in the active institution.");
  return source;
}

export async function getInstitutionKnowledgeSourceDetail(input: { schoolId: number; sourceId: number }) {
  const source = await getInstitutionKnowledgeSource(input);
  const revisions = await (await database()).select({ revision: institutionKnowledgeSourceRevisions.revision, title: institutionKnowledgeSourceRevisions.title, sourceFormat: institutionKnowledgeSourceRevisions.sourceFormat, originalFileName: institutionKnowledgeSourceRevisions.originalFileName, byteSize: institutionKnowledgeSourceRevisions.byteSize, createdAt: institutionKnowledgeSourceRevisions.createdAt }).from(institutionKnowledgeSourceRevisions).where(and(eq(institutionKnowledgeSourceRevisions.schoolId, input.schoolId), eq(institutionKnowledgeSourceRevisions.sourceId, input.sourceId))).orderBy(desc(institutionKnowledgeSourceRevisions.revision)).limit(20);
  return { ...source, revisions };
}

export async function reviseInstitutionKnowledgeSource(input: { schoolId: number; sourceId: number; title: string; sourceText: string }) {
  const db = await database();
  const source = await getInstitutionKnowledgeSource({ schoolId: input.schoolId, sourceId: input.sourceId });
  await snapshotInstitutionKnowledgeSource(source);
  const sourceFingerprint = knowledgeSourceFingerprint(input.sourceText);
  await db.update(institutionKnowledgeSources).set({ title: input.title, sourceText: input.sourceText, sourceFormat: "pasted_text", originalFileName: null, mimeType: null, storageKey: null, byteSize: null, sourceRevision: source.sourceRevision + 1, sourceFingerprint }).where(and(eq(institutionKnowledgeSources.id, input.sourceId), eq(institutionKnowledgeSources.schoolId, input.schoolId)));
  const revised = await getInstitutionKnowledgeSource({ schoolId: input.schoolId, sourceId: input.sourceId });
  await snapshotInstitutionKnowledgeSource(revised);
  return revised;
}

export async function createInstitutionKnowledgeAnalysis(input: { schoolId: number; sourceId: number; createdBy: number; analysis: KnowledgeBusinessAnalysis }) {
  const db = await database();
  const source = await getInstitutionKnowledgeSource({ schoolId: input.schoolId, sourceId: input.sourceId });
  const created = await db.insert(institutionKnowledgeAnalyses).values({ schoolId: input.schoolId, sourceId: input.sourceId, createdBy: input.createdBy, analysis: input.analysis, sourceVersion: "file-to-school-v1", sourceRevision: source.sourceRevision, provenance: { sourceFormat: source.sourceFormat, sourceRevision: source.sourceRevision, labels: ["source_based", "ai_expanded", "ai_suggested"], externalResearchIncluded: false } });
  const analysisId = Number(created[0].insertId);
  return (await db.select().from(institutionKnowledgeAnalyses).where(and(eq(institutionKnowledgeAnalyses.id, analysisId), eq(institutionKnowledgeAnalyses.schoolId, input.schoolId))).limit(1))[0]!;
}

export async function getInstitutionKnowledgeAnalysis(input: { schoolId: number; analysisId: number }) {
  const analysis = (await (await database()).select().from(institutionKnowledgeAnalyses).where(and(eq(institutionKnowledgeAnalyses.id, input.analysisId), eq(institutionKnowledgeAnalyses.schoolId, input.schoolId))).limit(1))[0];
  if (!analysis) throw new Error("This private knowledge analysis is unavailable in the active institution.");
  return analysis;
}

export async function listInstitutionKnowledgeWorkspace(input: { schoolId: number }) {
  const db = await database();
  const sources = await db.select({ id: institutionKnowledgeSources.id, sourceType: institutionKnowledgeSources.sourceType, sourceFormat: institutionKnowledgeSources.sourceFormat, title: institutionKnowledgeSources.title, originalFileName: institutionKnowledgeSources.originalFileName, mimeType: institutionKnowledgeSources.mimeType, byteSize: institutionKnowledgeSources.byteSize, sourceRevision: institutionKnowledgeSources.sourceRevision, createdBy: institutionKnowledgeSources.createdBy, createdAt: institutionKnowledgeSources.createdAt, updatedAt: institutionKnowledgeSources.updatedAt }).from(institutionKnowledgeSources).where(and(eq(institutionKnowledgeSources.schoolId, input.schoolId), eq(institutionKnowledgeSources.status, "ready"))).orderBy(desc(institutionKnowledgeSources.updatedAt)).limit(20);
  const analyses = await db.select({ id: institutionKnowledgeAnalyses.id, sourceId: institutionKnowledgeAnalyses.sourceId, analysis: institutionKnowledgeAnalyses.analysis, sourceVersion: institutionKnowledgeAnalyses.sourceVersion, sourceRevision: institutionKnowledgeAnalyses.sourceRevision, provenance: institutionKnowledgeAnalyses.provenance, createdBy: institutionKnowledgeAnalyses.createdBy, createdAt: institutionKnowledgeAnalyses.createdAt, updatedAt: institutionKnowledgeAnalyses.updatedAt, sourceTitle: institutionKnowledgeSources.title, sourceType: institutionKnowledgeSources.sourceType, sourceFormat: institutionKnowledgeSources.sourceFormat }).from(institutionKnowledgeAnalyses).innerJoin(institutionKnowledgeSources, eq(institutionKnowledgeAnalyses.sourceId, institutionKnowledgeSources.id)).where(and(eq(institutionKnowledgeAnalyses.schoolId, input.schoolId), eq(institutionKnowledgeSources.schoolId, input.schoolId), eq(institutionKnowledgeSources.status, "ready"))).orderBy(desc(institutionKnowledgeAnalyses.updatedAt)).limit(20);
  return { sources, analyses };
}

export async function deleteInstitutionKnowledgeSource(input: { schoolId: number; sourceId: number }) {
  const db = await database();
  const source = await getInstitutionKnowledgeSource({ schoolId: input.schoolId, sourceId: input.sourceId });
  await db.transaction(async tx => {
    await tx.delete(institutionKnowledgeAnalyses).where(and(eq(institutionKnowledgeAnalyses.schoolId, input.schoolId), eq(institutionKnowledgeAnalyses.sourceId, input.sourceId)));
    await tx.delete(institutionKnowledgeSourceRevisions).where(and(eq(institutionKnowledgeSourceRevisions.schoolId, input.schoolId), eq(institutionKnowledgeSourceRevisions.sourceId, input.sourceId)));
    await tx.delete(institutionKnowledgeSources).where(and(eq(institutionKnowledgeSources.id, input.sourceId), eq(institutionKnowledgeSources.schoolId, input.schoolId)));
  });
  return { id: source.id, deleted: true as const };
}

export async function listInstitutionBlueprints(input: { schoolId: number }) {
  return (await (await database()).select({ id: institutionBlueprints.id, schoolId: institutionBlueprints.schoolId, createdBy: institutionBlueprints.createdBy, status: institutionBlueprints.status, appliedProgramId: institutionBlueprints.appliedProgramId, appliedBy: institutionBlueprints.appliedBy, appliedAt: institutionBlueprints.appliedAt, createdAt: institutionBlueprints.createdAt, updatedAt: institutionBlueprints.updatedAt }).from(institutionBlueprints).where(eq(institutionBlueprints.schoolId, input.schoolId)).orderBy(desc(institutionBlueprints.updatedAt)).limit(20));
}

export async function getInstitutionBlueprint(input: { schoolId: number; blueprintId: number }) {
  const blueprint = (await (await database()).select().from(institutionBlueprints).where(and(eq(institutionBlueprints.id, input.blueprintId), eq(institutionBlueprints.schoolId, input.schoolId))).limit(1))[0];
  if (!blueprint) throw new Error("Institution blueprint was not found in this learning organisation.");
  return blueprint;
}

export async function updateInstitutionBlueprint(input: { schoolId: number; blueprintId: number; edits: InstitutionBlueprintEdits }) {
  const current = await getInstitutionBlueprint({ schoolId: input.schoolId, blueprintId: input.blueprintId });
  if (current.status !== "prepared") throw new Error("Only a prepared institution blueprint can be edited. Create a new blueprint for further changes.");
  const blueprint = reviseInstitutionBlueprint(current.blueprint, input.edits);
  await (await database()).update(institutionBlueprints).set({ blueprint, updatedAt: new Date() }).where(and(eq(institutionBlueprints.id, input.blueprintId), eq(institutionBlueprints.schoolId, input.schoolId), eq(institutionBlueprints.status, "prepared")));
  return getInstitutionBlueprint({ schoolId: input.schoolId, blueprintId: input.blueprintId });
}

export async function applyInstitutionBlueprint(input: { schoolId: number; blueprintId: number; appliedBy: number }) {
  const db = await database();
  const current = await getInstitutionBlueprint({ schoolId: input.schoolId, blueprintId: input.blueprintId });
  if (current.status === "applied") return { blueprint: current, applied: false, program: current.appliedProgramId ? { id: current.appliedProgramId } : null };
  if (current.status !== "prepared") throw new Error("This institution blueprint is already being applied. Refresh to see its result.");
  const claimed = await db.update(institutionBlueprints).set({ status: "applying", appliedBy: input.appliedBy, updatedAt: new Date() }).where(and(eq(institutionBlueprints.id, input.blueprintId), eq(institutionBlueprints.schoolId, input.schoolId), eq(institutionBlueprints.status, "prepared")));
  const affectedRows = Number((claimed as any)?.[0]?.affectedRows ?? (claimed as any)?.affectedRows ?? 0);
  if (affectedRows !== 1) throw new Error("This institution blueprint changed while it was being reviewed. Refresh before applying it.");
  try {
    const draft = current.blueprint.courseDraft as CourseStudioDraft;
    const program = await applyCourseStudioDraft({ schoolId: input.schoolId, createdBy: input.appliedBy, draft: { ...draft, evidenceReferences: [], learningExperience: draft.learningExperience ?? { learningPace: "guided", supportStyle: "balanced", practiceMode: "guided_practice", accessibilityNote: "" } } });
    await db.update(institutionBlueprints).set({ status: "applied", appliedProgramId: program.programId, appliedBy: input.appliedBy, appliedAt: new Date(), updatedAt: new Date() }).where(and(eq(institutionBlueprints.id, input.blueprintId), eq(institutionBlueprints.schoolId, input.schoolId), eq(institutionBlueprints.status, "applying")));
    return { blueprint: await getInstitutionBlueprint({ schoolId: input.schoolId, blueprintId: input.blueprintId }), applied: true, program: { id: program.programId, moduleCount: program.moduleCount, milestoneCount: program.milestoneCount, materialCount: program.materialCount } };
  } catch (error) {
    await db.update(institutionBlueprints).set({ status: "prepared", appliedBy: null, updatedAt: new Date() }).where(and(eq(institutionBlueprints.id, input.blueprintId), eq(institutionBlueprints.schoolId, input.schoolId), eq(institutionBlueprints.status, "applying")));
    throw error;
  }
}

export async function saveInstitutionBlueprintWebsiteDraft(input: { schoolId: number; blueprintId: number }) {
  const db = await database();
  const blueprint = await getInstitutionBlueprint({ schoolId: input.schoolId, blueprintId: input.blueprintId });
  const existing = (await db.select().from(schoolWebsites).where(eq(schoolWebsites.schoolId, input.schoolId)).limit(1))[0];
  if (existing?.published) throw new Error("This institution already has a published website. Review the protected website workspace before changing any public content.");
  const headline = blueprint.blueprint.websiteDraft.headline;
  const introduction = blueprint.blueprint.websiteDraft.introduction;
  if (existing) {
    const updated = await db.update(schoolWebsites).set({ headline, introduction }).where(and(eq(schoolWebsites.id, existing.id), eq(schoolWebsites.schoolId, input.schoolId), eq(schoolWebsites.published, false)));
    const affectedRows = Number((updated as any)?.[0]?.affectedRows ?? (updated as any)?.affectedRows ?? 0);
    if (affectedRows !== 1) throw new Error("The website changed while this draft was being reviewed. Refresh before saving an unpublished draft.");
  } else {
    await db.insert(schoolWebsites).values({ schoolId: input.schoolId, headline, introduction, published: false });
  }
  return { blueprint, saved: true, headline, introduction, published: false };
}

export async function createAutomationJob(input: { schoolId: number; createdBy: number; jobType: AutomationJobType; requestSummary: string; plan: AutomationPlan; input?: ValidAutomationInput; idempotencyKey: string }) {
  const db = await database();
  const existing = (await db.select().from(automationJobs).where(and(eq(automationJobs.schoolId, input.schoolId), eq(automationJobs.createdBy, input.createdBy), eq(automationJobs.idempotencyKey, input.idempotencyKey))).limit(1))[0];
  if (existing) return existing;
  const status = input.input || !input.plan.missingFields.length ? "ready_for_review" as const : "needs_input" as const;
  const created = await db.insert(automationJobs).values({ schoolId: input.schoolId, createdBy: input.createdBy, jobType: input.jobType, status, requestSummary: input.requestSummary.slice(0, 280), plan: input.plan, input: input.input ?? null, idempotencyKey: input.idempotencyKey });
  const jobId = Number(created[0].insertId);
  await addAutomationJobEvent({ schoolId: input.schoolId, jobId, actorUserId: input.createdBy, eventType: "created", label: status === "needs_input" ? "Automation job is waiting for approved school details." : "Automation job is ready for review." });
  return (await db.select().from(automationJobs).where(eq(automationJobs.id, jobId)).limit(1))[0]!;
}

export async function listAutomationJobs(input: { schoolId: number; userId: number }) {
  return (await (await database()).select().from(automationJobs).where(and(eq(automationJobs.schoolId, input.schoolId), eq(automationJobs.createdBy, input.userId))).orderBy(desc(automationJobs.updatedAt)).limit(20));
}

export async function getAutomationJobDetail(input: { schoolId: number; userId: number; jobId: number }) {
  const job = await automationJobForActor(input);
  const events = await (await database()).select().from(automationJobEvents).where(and(eq(automationJobEvents.schoolId, input.schoolId), eq(automationJobEvents.jobId, input.jobId))).orderBy(automationJobEvents.occurredAt).limit(30);
  return { job, events };
}

export async function saveAutomationJobInput(input: { schoolId: number; userId: number; jobId: number; value: ValidAutomationInput }) {
  const job = await automationJobForActor(input);
  if (!(["needs_input", "ready_for_review", "failed"] as string[]).includes(job.status)) throw new Error("This automation job is already being processed or has finished.");
  await (await database()).update(automationJobs).set({ input: input.value, status: "ready_for_review", failureCode: null }).where(eq(automationJobs.id, input.jobId));
  await addAutomationJobEvent({ schoolId: input.schoolId, jobId: input.jobId, actorUserId: input.userId, eventType: "input_saved", label: "School-approved details are ready for review." });
  return automationJobForActor(input);
}

export async function approveAutomationJob(input: { schoolId: number; userId: number; jobId: number }) {
  const job = await automationJobForActor(input);
  if (job.status === "completed") return job;
  if (job.status !== "ready_for_review" || !job.input) throw new Error("Add and review the required school-approved details before approving this job.");
  const updated = await (await database()).update(automationJobs).set({ status: "approved", approvedBy: input.userId, approvedAt: new Date() }).where(and(eq(automationJobs.id, input.jobId), eq(automationJobs.status, "ready_for_review")));
  const affectedRows = Number((updated as any)?.[0]?.affectedRows ?? (updated as any)?.affectedRows ?? 0);
  if (affectedRows !== 1) throw new Error("This job changed while it was being reviewed. Refresh it before continuing.");
  await addAutomationJobEvent({ schoolId: input.schoolId, jobId: input.jobId, actorUserId: input.userId, eventType: "approved", label: "Automation job was approved for one controlled run." });
  return automationJobForActor(input);
}

export async function claimAutomationJobExecution(input: { schoolId: number; userId: number; jobId: number }) {
  const updated = await (await database()).update(automationJobs).set({ status: "running", startedAt: new Date() }).where(and(eq(automationJobs.id, input.jobId), eq(automationJobs.schoolId, input.schoolId), eq(automationJobs.createdBy, input.userId), eq(automationJobs.status, "approved")));
  const affectedRows = Number((updated as any)?.[0]?.affectedRows ?? (updated as any)?.affectedRows ?? 0);
  if (affectedRows !== 1) throw new Error("This job is not available to run. Refresh to see its current state.");
  await addAutomationJobEvent({ schoolId: input.schoolId, jobId: input.jobId, actorUserId: input.userId, eventType: "started", label: "NSOS is completing the approved internal setup work." });
  return automationJobForActor(input);
}

export async function completeAutomationJob(input: { schoolId: number; userId: number; jobId: number; result: AutomationJobResult }) {
  await (await database()).update(automationJobs).set({ status: "completed", completedAt: new Date(), result: input.result, failureCode: null }).where(and(eq(automationJobs.id, input.jobId), eq(automationJobs.schoolId, input.schoolId), eq(automationJobs.createdBy, input.userId), eq(automationJobs.status, "running")));
  await addAutomationJobEvent({ schoolId: input.schoolId, jobId: input.jobId, actorUserId: input.userId, eventType: "completed", label: input.result.label, details: { destination: input.result.destination, referenceCount: input.result.references.length } });
  return automationJobForActor(input);
}

export async function failAutomationJob(input: { schoolId: number; userId: number; jobId: number; failureCode: string }) {
  await (await database()).update(automationJobs).set({ status: "failed", failureCode: input.failureCode.slice(0, 96) }).where(and(eq(automationJobs.id, input.jobId), eq(automationJobs.schoolId, input.schoolId), eq(automationJobs.createdBy, input.userId), eq(automationJobs.status, "running")));
  await addAutomationJobEvent({ schoolId: input.schoolId, jobId: input.jobId, actorUserId: input.userId, eventType: "failed", label: "Automation stopped before NSOS could confirm a complete outcome. Review the target workspace before retrying.", details: { retryable: false } });
  return automationJobForActor(input);
}

export async function executeAutomationJob(input: { schoolId: number; userId: number; jobId: number }) {
  const job = await automationJobForActor(input);
  if (job.status !== "running" || !job.input) throw new Error("This job has not been approved for execution.");
  if (job.jobType === "academic_foundation") {
    const result = await runCopilotSetupAgentAcademicFoundation({ schoolId: input.schoolId, executedBy: input.userId, ...(job.input as AcademicAutomationInput) });
    return { label: `Academic foundation completed: ${result.classesCreated} class${result.classesCreated === 1 ? "" : "es"} created and curriculum linked.`, destination: "academics", references: [{ type: "academic_session", id: result.sessionId }, { type: "academic_term", id: result.termId }, ...result.classIds.map(id => ({ type: "class", id }))] } satisfies AutomationJobResult;
  }
  if (job.jobType === "online_school_launch") {
    const launch = job.input as OnlineSchoolLaunchInput;
    if (launch.validationMode !== "private_configuration_only" || !launch.draft) throw new Error("This private launch job is missing its server-generated course blueprint.");
    const result = await applyCourseStudioDraft({ schoolId: input.schoolId, createdBy: input.userId, draft: { ...launch.draft, evidenceReferences: [], learningExperience: { learningPace: "guided", supportStyle: "balanced", practiceMode: "guided_practice", accessibilityNote: "" } } });
    await recordSecurityAuditEvent({ schoolId: input.schoolId, actorUserId: input.userId, eventType: "automation_private_online_school_launch_completed", targetType: "learning_program", targetId: result.programId, metadata: { programStatus: result.status, moduleCount: result.moduleCount, milestoneCount: result.milestoneCount, materialCount: result.materialCount, configurationValidation: "passed", privateOnly: true, mockPeopleCreated: false, paymentAction: false, messageSent: false, publicAction: false, tutorAccountCreated: false, credentialIssued: false } });
    return { label: `Private online-school foundation completed: 1 draft programme, ${result.moduleCount} modules, ${result.milestoneCount} milestones, and ${result.materialCount} internal materials. Configuration-readiness check passed; no people, public content, messages, payments, or credentials were created.`, destination: "learning", references: [{ type: "learning_program_draft", id: result.programId }] } satisfies AutomationJobResult;
  }
  if (job.jobType === "staff_invitation_draft") {
    const result = await prepareCopilotSetupAgentStaffInvitation({ schoolId: input.schoolId, preparedBy: input.userId, ...(job.input as StaffAutomationInput) });
    return { label: "Private staff invitation draft prepared. Delivery still needs its separate confirmation.", destination: "staff", references: [{ type: "staff_invitation_draft", id: result.invitationId }] } satisfies AutomationJobResult;
  }
  if (job.jobType === "finance_draft") {
    const result = await prepareCopilotSetupAgentFinanceDraft({ schoolId: input.schoolId, preparedBy: input.userId, ...(job.input as FinanceAutomationInput) });
    return { label: "Inactive fee structure draft prepared. Activation still needs separate final approval.", destination: "finance", references: [{ type: "fee_structure_draft", id: result.feeStructureId }] } satisfies AutomationJobResult;
  }
  throw new Error("This goal requires its dedicated review workspace and cannot run as a one-tap job.");
}

export const DEFAULT_OPERATIONAL_LIST_LIMIT = 50;
export const MAX_OPERATIONAL_LIST_LIMIT = 100;

export function boundedOperationalListLimit(value: number | undefined) {
  return Math.min(MAX_OPERATIONAL_LIST_LIMIT, Math.max(1, Math.floor(value ?? DEFAULT_OPERATIONAL_LIST_LIMIT)));
}

export async function listApplications(schoolId: number, status?: "submitted" | "under_review" | "accepted" | "declined" | "enrolled", limit?: number) {
  const db = await database();
  return db.select().from(admissionsApplications).where(status ? and(eq(admissionsApplications.schoolId, schoolId), eq(admissionsApplications.status, status)) : eq(admissionsApplications.schoolId, schoolId)).orderBy(desc(admissionsApplications.submittedAt)).limit(boundedOperationalListLimit(limit));
}

export async function createApplication(input: Record<string, unknown>) {
  const db = await database();
  const { schoolId, ...application } = input as { schoolId: number } & Record<string, unknown>;
  const applicationNo = makeNumber("APP");
  const created = await db.insert(admissionsApplications).values({ ...application, schoolId, applicationNo } as typeof admissionsApplications.$inferInsert);
  return { applicationId: Number(created[0].insertId), applicationNo, duplicate: false };
}

export async function reviewApplication(input: { schoolId: number; applicationId: number; status: "under_review" | "accepted" | "declined"; decisionNote?: string; reviewerId: number }) {
  const db = await database();
  const application = (await db.select({ id: admissionsApplications.id, status: admissionsApplications.status }).from(admissionsApplications).where(and(eq(admissionsApplications.id, input.applicationId), eq(admissionsApplications.schoolId, input.schoolId))).limit(1))[0];
  if (!application) throw new Error("Admission application not found in this school.");
  const allowed: Record<string, string[]> = { submitted: ["under_review", "accepted", "declined"], under_review: ["accepted", "declined"], accepted: [], declined: [], enrolled: [] };
  if (!(allowed[application.status] ?? []).includes(input.status)) throw new Error(`This application is ${application.status} and cannot move to ${input.status}.`);
  await db.update(admissionsApplications).set({ status: input.status, reviewerId: input.reviewerId, decisionNote: input.decisionNote ?? null, decidedAt: input.status === "under_review" ? null : new Date() }).where(and(eq(admissionsApplications.id, input.applicationId), eq(admissionsApplications.schoolId, input.schoolId)));
  return { success: true };
}

export async function listAdmissionDocuments(input: { schoolId: number; applicationId: number }) {
  const db = await database();
  return db.select({ document: admissionDocuments }).from(admissionDocuments).innerJoin(admissionsApplications, eq(admissionDocuments.applicationId, admissionsApplications.id)).where(and(eq(admissionDocuments.applicationId, input.applicationId), eq(admissionsApplications.schoolId, input.schoolId))).orderBy(desc(admissionDocuments.uploadedAt)).then(rows => rows.map(row => row.document));
}

type AdmissionDocumentType = "supporting_document" | "passport_photo" | "admission_fee_receipt";
type PublicAdmissionUpload = { type: "passport_photo" | "admission_fee_receipt"; fileName: string; mimeType: "image/jpeg" | "image/png" | "image/webp" | "application/pdf"; base64: string };

function decodeAdmissionUpload(input: { fileName: string; mimeType: string; base64: string }, documentType: AdmissionDocumentType) {
  const encoded = input.base64.replace(/\s/g, "");
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(encoded) || encoded.length % 4 === 1) throw new Error("The uploaded file data is invalid. Please choose the file again.");
  const bytes = Buffer.from(encoded, "base64");
  const imageOnly = documentType === "passport_photo";
  const allowedMimeTypes = imageOnly ? ["image/jpeg", "image/png", "image/webp"] : ["image/jpeg", "image/png", "image/webp", "application/pdf"];
  if (!allowedMimeTypes.includes(input.mimeType)) throw new Error(imageOnly ? "Passport photographs must be JPEG, PNG, or WebP files." : "Fee receipts must be JPEG, PNG, WebP, or PDF files.");
  const maximumBytes = imageOnly ? 3 * 1024 * 1024 : 4 * 1024 * 1024;
  if (!bytes.length || bytes.length > maximumBytes) throw new Error(imageOnly ? "Passport photographs must be no larger than 3 MB." : "Fee receipts must be no larger than 4 MB.");
  const isJpeg = bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const isPng = bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const isWebp = bytes.length >= 12 && bytes.subarray(0, 4).toString("ascii") === "RIFF" && bytes.subarray(8, 12).toString("ascii") === "WEBP";
  const isPdf = bytes.length >= 4 && bytes.subarray(0, 4).toString("ascii") === "%PDF";
  const matchesMime = (input.mimeType === "image/jpeg" && isJpeg) || (input.mimeType === "image/png" && isPng) || (input.mimeType === "image/webp" && isWebp) || (input.mimeType === "application/pdf" && isPdf);
  if (!matchesMime) throw new Error("The selected file does not match its declared file type. Please upload the original file.");
  const safeName = input.fileName.trim().replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 180) || "admission-upload";
  return { bytes, safeName };
}

async function storeAdmissionDocument(input: { schoolId: number; applicationId: number; label: string; documentType: AdmissionDocumentType; fileName: string; mimeType: string; base64: string }) {
  const db = await database();
  const application = (await db.select().from(admissionsApplications).where(and(eq(admissionsApplications.id, input.applicationId), eq(admissionsApplications.schoolId, input.schoolId))).limit(1))[0];
  if (!application) throw new Error("Admission application not found.");
  const { bytes, safeName } = decodeAdmissionUpload(input, input.documentType);
  const objectName = `${input.documentType}-${randomBytes(10).toString("hex")}-${safeName}`;
  const { key, url } = await storagePut(`schools/${input.schoolId}/admissions/${input.applicationId}/${objectName}`, bytes, input.mimeType);
  const result = await db.insert(admissionDocuments).values({ applicationId: input.applicationId, label: input.label, storageKey: key, url, documentType: input.documentType, fileName: safeName, byteSize: bytes.length, mimeType: input.mimeType });
  return { documentId: Number(result[0].insertId), url };
}

export async function uploadAdmissionDocument(input: { schoolId: number; applicationId: number; label: string; fileName: string; mimeType: string; base64: string }) {
  return storeAdmissionDocument({ ...input, documentType: "supporting_document" });
}

export async function createPublicApplicationWithDocuments(input: Record<string, unknown> & { schoolId: number; documents: PublicAdmissionUpload[] }) {
  const { documents, ...application } = input;
  const db = await database();
  if (typeof application.applyingForClassId === "number") {
    const classRow = (await db.select({ id: classes.id }).from(classes).where(and(eq(classes.id, application.applyingForClassId), eq(classes.schoolId, input.schoolId), eq(classes.status, "active"))).limit(1))[0];
    if (!classRow) throw new Error("Choose a class that belongs to this school, or leave the class blank.");
  }
  const existing = await db.select().from(admissionsApplications).where(eq(admissionsApplications.schoolId, input.schoolId)).orderBy(desc(admissionsApplications.submittedAt)).limit(500);
  const duplicate = findActiveDuplicate(existing, { firstName: String(application.firstName ?? ""), lastName: String(application.lastName ?? ""), guardianPhone: String(application.guardianPhone ?? "") });
  if (duplicate) return { applicationId: duplicate.id, applicationNo: duplicate.applicationNo, duplicate: true };
  const created = await createApplication(application);
  try {
    for (const document of documents) {
      await storeAdmissionDocument({ schoolId: input.schoolId, applicationId: created.applicationId, label: document.type === "passport_photo" ? "Passport photograph" : "Admission fee receipt", documentType: document.type, fileName: document.fileName, mimeType: document.mimeType, base64: document.base64 });
    }
    return created;
  } catch (error) {
    await db.delete(admissionDocuments).where(eq(admissionDocuments.applicationId, created.applicationId));
    await db.delete(admissionsApplications).where(and(eq(admissionsApplications.id, created.applicationId), eq(admissionsApplications.schoolId, input.schoolId)));
    throw error;
  }
}


export async function getPublicApplicationStatus(input: { schoolId: number; reference: string; guardianPhone: string }) {
  const parsed = parseApplicationReference(input.reference);
  if (!parsed.applicationNo && !parsed.applicationId) return null;
  const db = await database();
  const application = (await db.select().from(admissionsApplications).where(and(eq(admissionsApplications.schoolId, input.schoolId), parsed.applicationNo ? eq(admissionsApplications.applicationNo, parsed.applicationNo) : eq(admissionsApplications.id, parsed.applicationId!))).limit(1))[0];
  if (!application) return null;
  if (normalizeGuardianPhone(application.guardianPhone) !== normalizeGuardianPhone(input.guardianPhone)) return null;
  const classRow = application.applyingForClassId ? (await db.select({ name: classes.name }).from(classes).where(and(eq(classes.id, application.applyingForClassId), eq(classes.schoolId, input.schoolId))).limit(1))[0] : undefined;
  const view = parentStatusView(application.status);
  return { applicationNo: application.applicationNo, applicant: `${application.firstName} ${application.lastName}`, applyingFor: classRow?.name ?? null, status: application.status, label: view.label, nextStep: view.nextStep, step: view.step, submittedAt: application.submittedAt, decidedAt: application.decidedAt };
}

export async function getAdmissionsPipeline(schoolId: number) {
  const db = await database();
  const [applications, classRows] = await Promise.all([
    db.select().from(admissionsApplications).where(eq(admissionsApplications.schoolId, schoolId)).orderBy(desc(admissionsApplications.submittedAt)).limit(1000),
    db.select({ id: classes.id, name: classes.name }).from(classes).where(eq(classes.schoolId, schoolId)).limit(200),
  ]);
  const classNameById = new Map(classRows.map(row => [row.id, row.name]));
  const pipeline = admissionsPipeline(applications);
  return { ...pipeline, classDemand: pipeline.classDemand.map(item => ({ ...item, className: item.classId ? (classNameById.get(item.classId) ?? "Class on file") : "Not chosen" })) };
}

export async function reviewAdmissionDocument(input: { schoolId: number; documentId: number; status: "verified" | "rejected"; reviewNote?: string; reviewerId: number }) {
  const db = await database();
  const scoped = (await db.select({ id: admissionDocuments.id }).from(admissionDocuments).innerJoin(admissionsApplications, eq(admissionDocuments.applicationId, admissionsApplications.id)).where(and(eq(admissionDocuments.id, input.documentId), eq(admissionsApplications.schoolId, input.schoolId))).limit(1))[0];
  if (!scoped) throw new Error("Admission document not found in this school.");
  await db.update(admissionDocuments).set({ status: input.status, reviewedBy: input.reviewerId, reviewedAt: new Date(), reviewNote: input.reviewNote ?? null }).where(eq(admissionDocuments.id, input.documentId));
  return { success: true };
}

export async function enrolApplication(input: { schoolId: number; applicationId: number; admissionNo: string; classId: number; sessionId: number; admittedOn: string }) {
  const db = await database();
  const [application, classRow, session, school] = await Promise.all([
    (await db.select().from(admissionsApplications).where(and(eq(admissionsApplications.id, input.applicationId), eq(admissionsApplications.schoolId, input.schoolId))).limit(1))[0],
    (await db.select({ id: classes.id, name: classes.name }).from(classes).where(and(eq(classes.id, input.classId), eq(classes.schoolId, input.schoolId))).limit(1))[0],
    (await db.select({ id: academicSessions.id, name: academicSessions.name }).from(academicSessions).where(and(eq(academicSessions.id, input.sessionId), eq(academicSessions.schoolId, input.schoolId))).limit(1))[0],
    (await db.select({ name: schools.name, address: schools.address, state: schools.state }).from(schools).where(eq(schools.id, input.schoolId)).limit(1))[0],
  ]);
  if (!application || application.status !== "accepted") throw new Error("Only accepted applications can be enrolled.");
  if (!classRow || !session || !school) throw new Error("Choose a class and academic session that belong to this school.");
  const supplement = (application.supplementalData ?? {}) as Record<string, string>;
  const stateOfOrigin = supplement.stateOfOrigin?.trim() || undefined;
  const localGovernment = supplement.localGovernmentOfOrigin?.trim() || undefined;
  const created = await db.insert(studentProfiles).values({ schoolId: input.schoolId, admissionNo: input.admissionNo, firstName: application.firstName, lastName: application.lastName, middleName: supplement.middleName?.trim() || null, dateOfBirth: application.dateOfBirth, gender: application.gender, address: supplement.residentialAddress?.trim() || null, stateOfOrigin, localGovernment, medicalNotes: supplement.medicalHistory?.trim() || null, admittedOn: asDate(input.admittedOn) });
  const studentId = Number(created[0].insertId);
  const guardianName = application.guardianName.trim();
  const [guardianFirstName = guardianName, ...guardianSurnameParts] = guardianName.split(/\s+/).filter(Boolean);
  const guardianLastName = guardianSurnameParts.join(" ");
  const guardianEmail = application.guardianEmail?.trim().toLowerCase() || null;
  const guardianPhone = application.guardianPhone.trim();
  const existingGuardian = (await db.select({ id: guardians.id }).from(guardians).where(and(eq(guardians.schoolId, input.schoolId), or(guardianEmail ? eq(guardians.email, guardianEmail) : sql`false`, eq(guardians.phone, guardianPhone)))).limit(1))[0];
  let guardianId = existingGuardian?.id;
  const guardianCreated = !guardianId;
  if (!guardianId) {
    const guardian = await db.insert(guardians).values({ schoolId: input.schoolId, firstName: guardianFirstName, lastName: guardianLastName, relationship: "Parent/Guardian", email: guardianEmail, phone: guardianPhone, address: supplement.residentialAddress?.trim() || supplement.postalAddress?.trim() || null, occupation: supplement.guardianOccupation?.trim() || null, isPrimaryContact: true });
    guardianId = Number(guardian[0].insertId);
  }
  await db.insert(studentGuardians).values({ studentId, guardianId, isPrimary: true });
  await db.insert(enrollments).values({ schoolId: input.schoolId, studentId, classId: input.classId, sessionId: input.sessionId, enrolledOn: asDate(input.admittedOn)! });
  await db.update(admissionsApplications).set({ status: "enrolled" }).where(eq(admissionsApplications.id, input.applicationId));
  return { studentId, biodataTransferred: true, guardianLinked: true, guardianCreated, admissionLetter: { guardianEmail: application.guardianEmail ?? null, guardianName: application.guardianName, studentName: [application.firstName, supplement.middleName?.trim(), application.lastName].filter(Boolean).join(" "), schoolName: school.name, schoolAddress: school.address ?? school.state, admissionNo: input.admissionNo, className: classRow.name, sessionName: session.name, admittedOn: input.admittedOn } };
}

export async function listStudents(schoolId: number, search?: string, limit?: number) {
  const db = await database();
  const criteria = search ? and(eq(studentProfiles.schoolId, schoolId), or(like(studentProfiles.firstName, `%${search}%`), like(studentProfiles.lastName, `%${search}%`), like(studentProfiles.admissionNo, `%${search}%`))) : eq(studentProfiles.schoolId, schoolId);
  return db.select().from(studentProfiles).where(criteria).orderBy(desc(studentProfiles.createdAt)).limit(boundedOperationalListLimit(limit));
}

export type StudentMigrationRow = {
  sourceRow: number;
  admissionNo: string;
  firstName: string;
  lastName: string;
  middleName?: string;
  dateOfBirth?: string;
  gender?: string;
  email?: string;
  phone?: string;
  guardianFirstName?: string;
  guardianLastName?: string;
  guardianRelationship?: string;
  guardianEmail?: string;
  guardianPhone?: string;
  className?: string;
  openingFeeBalance?: string | number;
};

type ReviewedStudentMigrationRow = Omit<StudentMigrationRow, "openingFeeBalance"> & { openingFeeBalance?: number; errors: string[] };
const studentMigrationEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const studentMigrationDate = /^\d{4}-\d{2}-\d{2}$/;
const studentMigrationGenders = new Set(["female", "male", "other", "prefer_not_to_say"]);

function migrationText(value: unknown, maximum: number) {
  return typeof value === "string" ? value.trim().replace(/\s+/g, " ").slice(0, maximum) : "";
}

export function normaliseStudentMigrationRows(rows: StudentMigrationRow[]) {
  if (!Array.isArray(rows) || rows.length < 1) throw new Error("Add at least one student row before reviewing the migration.");
  if (rows.length > 100) throw new Error("Import no more than 100 student rows at a time so each batch can be reviewed safely.");
  const seenAdmissions = new Map<string, number>();
  const reviewed: ReviewedStudentMigrationRow[] = rows.map((row, index) => {
    const sourceRow = Number.isInteger(row.sourceRow) && row.sourceRow > 0 ? row.sourceRow : index + 2;
    const admissionNo = migrationText(row.admissionNo, 64).toUpperCase();
    const firstName = migrationText(row.firstName, 120);
    const lastName = migrationText(row.lastName, 120);
    const middleName = migrationText(row.middleName, 120) || undefined;
    const dateOfBirth = migrationText(row.dateOfBirth, 10) || undefined;
    const gender = migrationText(row.gender, 24) || undefined;
    const email = migrationText(row.email, 320).toLowerCase() || undefined;
    const phone = migrationText(row.phone, 48) || undefined;
    const guardianFirstName = migrationText(row.guardianFirstName, 120) || undefined;
    const guardianLastName = migrationText(row.guardianLastName, 120) || undefined;
    const guardianRelationship = migrationText(row.guardianRelationship, 80) || undefined;
    const guardianEmail = migrationText(row.guardianEmail, 320).toLowerCase() || undefined;
    const guardianPhone = migrationText(row.guardianPhone, 48) || undefined;
    const className = migrationText(row.className, 160) || undefined;
    const balanceText = row.openingFeeBalance === undefined || row.openingFeeBalance === null ? "" : String(row.openingFeeBalance).trim().replace(/^(NGN|₦)\s*/i, "").replace(/,/g, "");
    const openingFeeBalance = balanceText === "" ? undefined : Number(balanceText);
    const errors: string[] = [];
    if (admissionNo.length < 2) errors.push("Admission number is required.");
    if (!firstName) errors.push("Student first name is required.");
    if (!lastName) errors.push("Student last name is required.");
    if (dateOfBirth && (!studentMigrationDate.test(dateOfBirth) || Number.isNaN(new Date(`${dateOfBirth}T00:00:00.000Z`).getTime()))) errors.push("Date of birth must use YYYY-MM-DD.");
    if (gender && !studentMigrationGenders.has(gender)) errors.push("Gender must be female, male, other, or prefer_not_to_say.");
    if (email && !studentMigrationEmail.test(email)) errors.push("Student email is not valid.");
    if (guardianEmail && !studentMigrationEmail.test(guardianEmail)) errors.push("Guardian email is not valid.");
    if (openingFeeBalance !== undefined && (!Number.isFinite(openingFeeBalance) || openingFeeBalance < 0 || openingFeeBalance > 10_000_000)) errors.push("Opening fee balance must be a number from 0 to 10000000.");
    const guardianValues = [guardianFirstName, guardianLastName, guardianRelationship, guardianEmail, guardianPhone].filter(Boolean);
    if (guardianValues.length > 0 && (!guardianFirstName || !guardianLastName || !guardianRelationship)) errors.push("A guardian requires first name, last name, and relationship.");
    const previous = admissionNo ? seenAdmissions.get(admissionNo) : undefined;
    if (previous) errors.push(`Admission number duplicates row ${previous}.`);
    else if (admissionNo) seenAdmissions.set(admissionNo, sourceRow);
    return { sourceRow, admissionNo, firstName, lastName, middleName, dateOfBirth, gender: gender as StudentMigrationRow["gender"], email, phone, guardianFirstName, guardianLastName, guardianRelationship, guardianEmail, guardianPhone, className, openingFeeBalance: openingFeeBalance !== undefined && Number.isFinite(openingFeeBalance) ? Math.round(openingFeeBalance * 100) / 100 : undefined, errors };
  });
  return reviewed;
}

async function assertStudentMigrationTarget(schoolId: number, classId: number, sessionId: number) {
  const db = await database();
  const [classRow, sessionRow] = await Promise.all([
    db.select({ id: classes.id }).from(classes).where(and(eq(classes.id, classId), eq(classes.schoolId, schoolId))).limit(1),
    db.select({ id: academicSessions.id }).from(academicSessions).where(and(eq(academicSessions.id, sessionId), eq(academicSessions.schoolId, schoolId))).limit(1),
  ]);
  if (!classRow[0] || !sessionRow[0]) throw new Error("Choose a class and academic session that belong to this school.");
}

export async function previewStudentMigration(input: { schoolId: number; classId: number; sessionId: number; rows: StudentMigrationRow[] }) {
  await assertStudentMigrationTarget(input.schoolId, input.classId, input.sessionId);
  const rows = normaliseStudentMigrationRows(input.rows);
  const db = await database();
  const admissionNos = rows.map(row => row.admissionNo).filter(Boolean);
  const [existing, classRows] = await Promise.all([
    admissionNos.length ? db.select({ admissionNo: studentProfiles.admissionNo }).from(studentProfiles).where(and(eq(studentProfiles.schoolId, input.schoolId), inArray(studentProfiles.admissionNo, admissionNos))) : Promise.resolve([]),
    db.select({ id: classes.id, name: classes.name }).from(classes).where(and(eq(classes.schoolId, input.schoolId), eq(classes.sessionId, input.sessionId))),
  ]);
  const existingAdmissions = new Set(existing.map(row => row.admissionNo.toUpperCase()));
  const existingClassNames = new Set(classRows.map(row => row.name.trim().toLowerCase()));
  const newClassNames = new Set<string>();
  for (const row of rows) {
    if (existingAdmissions.has(row.admissionNo)) row.errors.push("This admission number already belongs to a student in this school.");
    if (row.className && !existingClassNames.has(row.className.toLowerCase())) newClassNames.add(row.className.toLowerCase());
  }
  const openingBalanceTotal = rows.reduce((sum, row) => sum + (row.openingFeeBalance ?? 0), 0);
  return { rowCount: rows.length, readyCount: rows.filter(row => !row.errors.length).length, errorCount: rows.filter(row => row.errors.length).length, newClassCount: newClassNames.size, openingBalanceTotal, rows: rows.map(row => ({ sourceRow: row.sourceRow, admissionNo: row.admissionNo, firstName: row.firstName, lastName: row.lastName, className: row.className ?? null, classIsNew: Boolean(row.className && !existingClassNames.has(row.className.toLowerCase())), openingFeeBalance: row.openingFeeBalance ?? null, errors: row.errors })) };
}

export async function importStudentMigration(input: { schoolId: number; classId: number; sessionId: number; admittedOn: string; idempotencyKey: string; rows: StudentMigrationRow[]; importedBy: number }) {
  if (!studentMigrationDate.test(input.admittedOn) || Number.isNaN(new Date(`${input.admittedOn}T00:00:00.000Z`).getTime())) throw new Error("Choose a valid admission date in YYYY-MM-DD format.");
  const rows = normaliseStudentMigrationRows(input.rows);
  await assertStudentMigrationTarget(input.schoolId, input.classId, input.sessionId);
  const checksumPayload = { classId: input.classId, sessionId: input.sessionId, admittedOn: input.admittedOn, rows: rows.map(({ errors: _errors, ...row }) => row) };
  const checksum = createHash("sha256").update(JSON.stringify(checksumPayload)).digest("hex");
  const db = await database();
  const prior = (await db.select().from(studentMigrationBatches).where(and(eq(studentMigrationBatches.schoolId, input.schoolId), eq(studentMigrationBatches.idempotencyKey, input.idempotencyKey))).limit(1))[0];
  if (prior) {
    if (prior.checksum !== checksum) throw new Error("This import key was already used with different rows. Review the batch and start a new import.");
    if (prior.status === "completed") return { batchId: prior.id, status: "completed" as const, studentCount: prior.studentCount, guardianCount: prior.guardianCount, classCount: 0, invoiceCount: 0, openingBalanceTotal: 0, idempotent: true };
    throw new Error("This migration batch is already being processed. Refresh the page before trying again.");
  }
  const duplicateAdmissions = rows.filter(row => row.errors.length);
  if (duplicateAdmissions.length) throw new Error("Fix the row errors shown in the review before confirming this import.");
  const existing = await db.select({ admissionNo: studentProfiles.admissionNo }).from(studentProfiles).where(and(eq(studentProfiles.schoolId, input.schoolId), inArray(studentProfiles.admissionNo, rows.map(row => row.admissionNo))));
  if (existing.length) throw new Error(`This school already has student records for: ${existing.map(row => row.admissionNo).join(", ")}. Remove or correct those rows before importing.`);
  return db.transaction(async tx => {
    const createdBatch = await tx.insert(studentMigrationBatches).values({ schoolId: input.schoolId, createdBy: input.importedBy, idempotencyKey: input.idempotencyKey, checksum, classId: input.classId, sessionId: input.sessionId, rowCount: rows.length, status: "processing" });
    const batchId = Number(createdBatch[0].insertId);
    const guardiansByContact = new Map<string, number>();
    let guardianCount = 0;
    let classCount = 0;
    let invoiceCount = 0;
    let openingBalanceTotal = 0;
    const classIdByName = new Map<string, number>();
    const existingClasses = await tx.select({ id: classes.id, name: classes.name }).from(classes).where(and(eq(classes.schoolId, input.schoolId), eq(classes.sessionId, input.sessionId)));
    for (const classRow of existingClasses) classIdByName.set(classRow.name.trim().toLowerCase(), classRow.id);
    const resolveClassId = async (className?: string) => {
      if (!className) return input.classId;
      const key = className.toLowerCase();
      const known = classIdByName.get(key);
      if (known) return known;
      const createdClass = await tx.insert(classes).values({ schoolId: input.schoolId, sessionId: input.sessionId, name: className, status: "active" });
      const classId = Number(createdClass[0].insertId);
      classIdByName.set(key, classId);
      classCount += 1;
      return classId;
    };
    for (const row of rows) {
      const persistedGender = row.gender && studentMigrationGenders.has(row.gender) ? row.gender as "female" | "male" | "other" | "prefer_not_to_say" : null;
      const createdStudent = await tx.insert(studentProfiles).values({ schoolId: input.schoolId, admissionNo: row.admissionNo, firstName: row.firstName, lastName: row.lastName, middleName: row.middleName ?? null, dateOfBirth: asDate(row.dateOfBirth) ?? null, gender: persistedGender, email: row.email ?? null, phone: row.phone ?? null, status: "active", admittedOn: asDate(input.admittedOn)! });
      const studentId = Number(createdStudent[0].insertId);
      await tx.insert(enrollments).values({ schoolId: input.schoolId, studentId, classId: await resolveClassId(row.className), sessionId: input.sessionId, enrolledOn: asDate(input.admittedOn)! });
      if (row.openingFeeBalance && row.openingFeeBalance > 0) {
        const createdInvoice = await tx.insert(invoices).values({ schoolId: input.schoolId, studentId, invoiceNo: makeNumber("INV"), issueDate: asDate(input.admittedOn)!, subtotal: String(row.openingFeeBalance), discount: "0", total: String(row.openingFeeBalance), amountPaid: "0", status: "issued", note: "Opening fee balance imported from school spreadsheet. Verify against school records.", createdBy: input.importedBy });
        await tx.insert(invoiceLineItems).values({ invoiceId: Number(createdInvoice[0].insertId), description: "Opening fee balance (imported)", quantity: 1, unitAmount: String(row.openingFeeBalance), lineTotal: String(row.openingFeeBalance) });
        invoiceCount += 1;
        openingBalanceTotal += row.openingFeeBalance;
      }
      if (row.guardianFirstName && row.guardianLastName && row.guardianRelationship) {
        const contactKey = row.guardianEmail ? `email:${row.guardianEmail}` : row.guardianPhone ? `phone:${row.guardianPhone}` : `row:${row.sourceRow}`;
        let guardianId = guardiansByContact.get(contactKey);
        if (!guardianId) {
          const existingGuardian = (row.guardianEmail || row.guardianPhone) ? (await tx.select({ id: guardians.id }).from(guardians).where(and(eq(guardians.schoolId, input.schoolId), or(row.guardianEmail ? eq(guardians.email, row.guardianEmail) : undefined, row.guardianPhone ? eq(guardians.phone, row.guardianPhone) : undefined))).limit(1))[0] : undefined;
          if (existingGuardian) guardianId = existingGuardian.id;
          else {
            const createdGuardian = await tx.insert(guardians).values({ schoolId: input.schoolId, firstName: row.guardianFirstName, lastName: row.guardianLastName, relationship: row.guardianRelationship, email: row.guardianEmail ?? null, phone: row.guardianPhone ?? null, isPrimaryContact: true });
            guardianId = Number(createdGuardian[0].insertId);
            guardianCount += 1;
          }
          guardiansByContact.set(contactKey, guardianId);
        }
        await tx.insert(studentGuardians).values({ studentId, guardianId, isPrimary: true });
      }
    }
    await tx.update(studentMigrationBatches).set({ status: "completed", studentCount: rows.length, guardianCount, completedAt: new Date() }).where(and(eq(studentMigrationBatches.id, batchId), eq(studentMigrationBatches.schoolId, input.schoolId)));
    return { batchId, status: "completed" as const, studentCount: rows.length, guardianCount, classCount, invoiceCount, openingBalanceTotal, idempotent: false };
  });
}

export async function listStudentMigrationBatches(schoolId: number) {
  return (await database()).select({ id: studentMigrationBatches.id, rowCount: studentMigrationBatches.rowCount, studentCount: studentMigrationBatches.studentCount, guardianCount: studentMigrationBatches.guardianCount, status: studentMigrationBatches.status, completedAt: studentMigrationBatches.completedAt, createdAt: studentMigrationBatches.createdAt }).from(studentMigrationBatches).where(eq(studentMigrationBatches.schoolId, schoolId)).orderBy(desc(studentMigrationBatches.createdAt)).limit(12);
}

export async function getStudentAcademicHistory(schoolId: number, studentId: number) {
  const db = await database();
  return db.select({ enrollment: enrollments, className: classes.name, sessionName: academicSessions.name }).from(enrollments).innerJoin(classes, eq(enrollments.classId, classes.id)).innerJoin(academicSessions, eq(enrollments.sessionId, academicSessions.id)).where(and(eq(enrollments.schoolId, schoolId), eq(enrollments.studentId, studentId))).orderBy(desc(enrollments.enrolledOn));
}

export async function createStudent(input: Record<string, unknown>) {
  const db = await database();
  const { classId, sessionId, ...student } = input as { classId: number; sessionId: number } & Record<string, unknown>;
  const created = await db.insert(studentProfiles).values(student as typeof studentProfiles.$inferInsert);
  const studentId = Number(created[0].insertId);
  await db.insert(enrollments).values({ schoolId: Number(student.schoolId), studentId, classId, sessionId, enrolledOn: asDate(String(student.admittedOn))! });
  return { studentId };
}

export async function promoteStudent(input: { schoolId: number; studentId: number; toClassId: number; sessionId: number; note?: string }) {
  const db = await database();
  await db.update(enrollments).set({ status: "promoted", promotionNote: input.note ?? null }).where(and(eq(enrollments.studentId, input.studentId), eq(enrollments.schoolId, input.schoolId)));
  await db.insert(enrollments).values({ schoolId: input.schoolId, studentId: input.studentId, classId: input.toClassId, sessionId: input.sessionId, enrolledOn: new Date() });
  return { success: true };
}

export async function graduateStudent(schoolId: number, studentId: number, graduationYear: number) {
  const db = await database();
  await db.update(studentProfiles).set({ status: "graduated", graduationYear }).where(and(eq(studentProfiles.id, studentId), eq(studentProfiles.schoolId, schoolId)));
  await db.update(enrollments).set({ status: "graduated" }).where(and(eq(enrollments.studentId, studentId), eq(enrollments.schoolId, schoolId)));
  return { success: true };
}

export async function linkGuardianToStudent(input: { schoolId: number; studentId: number; firstName: string; lastName: string; relationship: string; email?: string; phone?: string; isPrimary?: boolean }) {
  const db = await database();
  const student = (await db.select({ id: studentProfiles.id }).from(studentProfiles).where(and(eq(studentProfiles.id, input.studentId), eq(studentProfiles.schoolId, input.schoolId))).limit(1))[0];
  if (!student) throw new Error("Student record was not found in this school.");
  const guardian = await db.insert(guardians).values({ schoolId: input.schoolId, firstName: input.firstName, lastName: input.lastName, relationship: input.relationship, email: input.email, phone: input.phone, isPrimaryContact: input.isPrimary ?? false });
  const guardianId = Number(guardian[0].insertId);
  await db.insert(studentGuardians).values({ studentId: input.studentId, guardianId, isPrimary: input.isPrimary ?? false });
  return { guardianId };
}

export async function listStudentGuardians(input: { schoolId: number; studentId: number }) {
  const db = await database();
  const student = (await db.select({ id: studentProfiles.id }).from(studentProfiles).where(and(eq(studentProfiles.id, input.studentId), eq(studentProfiles.schoolId, input.schoolId))).limit(1))[0];
  if (!student) throw new Error("Student record was not found in this school.");
  return db.select({ id: guardians.id, firstName: guardians.firstName, lastName: guardians.lastName, relationship: guardians.relationship, email: guardians.email, phone: guardians.phone, address: guardians.address, occupation: guardians.occupation, isPrimaryContact: guardians.isPrimaryContact, isPrimaryForStudent: studentGuardians.isPrimary, createdAt: guardians.createdAt }).from(studentGuardians).innerJoin(guardians, eq(studentGuardians.guardianId, guardians.id)).where(and(eq(studentGuardians.studentId, input.studentId), eq(guardians.schoolId, input.schoolId))).orderBy(desc(studentGuardians.isPrimary), guardians.firstName, guardians.lastName);
}

export async function updateStudentGuardian(input: { schoolId: number; studentId: number; guardianId: number; firstName: string; lastName: string; relationship: string; email?: string; phone?: string; address?: string; occupation?: string; isPrimary: boolean }) {
  const db = await database();
  const link = (await db.select({ guardianId: studentGuardians.guardianId }).from(studentGuardians).innerJoin(guardians, eq(studentGuardians.guardianId, guardians.id)).innerJoin(studentProfiles, eq(studentGuardians.studentId, studentProfiles.id)).where(and(eq(studentGuardians.studentId, input.studentId), eq(studentGuardians.guardianId, input.guardianId), eq(studentProfiles.schoolId, input.schoolId), eq(guardians.schoolId, input.schoolId))).limit(1))[0];
  if (!link) throw new Error("Guardian record is not linked to this student in this school.");
  await db.update(guardians).set({ firstName: input.firstName.trim(), lastName: input.lastName.trim(), relationship: input.relationship.trim(), email: input.email?.trim().toLowerCase() || null, phone: input.phone?.trim() || null, address: input.address?.trim() || null, occupation: input.occupation?.trim() || null, isPrimaryContact: input.isPrimary }).where(and(eq(guardians.id, input.guardianId), eq(guardians.schoolId, input.schoolId)));
  if (input.isPrimary) await db.update(studentGuardians).set({ isPrimary: false }).where(eq(studentGuardians.studentId, input.studentId));
  await db.update(studentGuardians).set({ isPrimary: input.isPrimary }).where(and(eq(studentGuardians.studentId, input.studentId), eq(studentGuardians.guardianId, input.guardianId)));
  return { guardianId: input.guardianId, updated: true };
}

export async function createGuardianPortalInvitationForDelivery(input: { schoolId: number; studentId: number; guardianId: number; sentBy: number }) {
  const db = await database();
  const guardian = (await db.select({ id: guardians.id, firstName: guardians.firstName, lastName: guardians.lastName, email: guardians.email, schoolName: schools.name }).from(studentGuardians).innerJoin(guardians, eq(studentGuardians.guardianId, guardians.id)).innerJoin(studentProfiles, eq(studentGuardians.studentId, studentProfiles.id)).innerJoin(schools, eq(guardians.schoolId, schools.id)).where(and(eq(studentGuardians.studentId, input.studentId), eq(studentGuardians.guardianId, input.guardianId), eq(studentProfiles.schoolId, input.schoolId), eq(guardians.schoolId, input.schoolId))).limit(1))[0];
  if (!guardian) throw new Error("Guardian record is not linked to this student in this school.");
  const email = guardian.email?.trim().toLowerCase();
  if (!email) throw new Error("Add a guardian email address before sending a portal invitation.");
  const activeDelivery = (await db.select({ id: guardianPortalInvitations.id }).from(guardianPortalInvitations).where(and(eq(guardianPortalInvitations.schoolId, input.schoolId), eq(guardianPortalInvitations.guardianId, input.guardianId), eq(guardianPortalInvitations.status, "sending"))).limit(1))[0];
  if (activeDelivery) throw new Error("A portal invitation is already being sent for this guardian. Please wait and refresh the review panel.");
  const created = await db.insert(guardianPortalInvitations).values({ schoolId: input.schoolId, guardianId: input.guardianId, email, status: "sending", sentBy: input.sentBy });
  return { invitationId: Number(created[0].insertId), email, guardianName: [guardian.firstName, guardian.lastName].filter(Boolean).join(" "), schoolName: guardian.schoolName };
}

export async function markGuardianPortalInvitationDelivery(input: { schoolId: number; invitationId: number; status: "sent" | "failed" }) {
  await (await database()).update(guardianPortalInvitations).set({ status: input.status, sentAt: input.status === "sent" ? new Date() : null }).where(and(eq(guardianPortalInvitations.id, input.invitationId), eq(guardianPortalInvitations.schoolId, input.schoolId), eq(guardianPortalInvitations.status, "sending")));
  return { invitationId: input.invitationId, status: input.status };
}

export async function acceptGuardianPortalInvitationsForVerifiedEmail(input: { email: string; userId: number }) {
  const db = await database();
  const email = normaliseAuthEmail(input.email);
  const invitations = await db.select().from(guardianPortalInvitations).where(and(eq(guardianPortalInvitations.email, email), eq(guardianPortalInvitations.status, "sent")));
  let acceptedCount = 0;
  for (const invitation of invitations) {
    const [guardian, membership] = await Promise.all([
      (await db.select().from(guardians).where(and(eq(guardians.id, invitation.guardianId), eq(guardians.schoolId, invitation.schoolId), eq(guardians.email, email))).limit(1))[0],
      (await db.select().from(schoolMemberships).where(and(eq(schoolMemberships.schoolId, invitation.schoolId), eq(schoolMemberships.userId, input.userId))).limit(1))[0],
    ]);
    if (!guardian || (guardian.userId && guardian.userId !== input.userId) || (membership && membership.role !== "parent")) continue;
    await db.insert(schoolMemberships).values({ schoolId: invitation.schoolId, userId: input.userId, role: "parent", status: "active" }).onDuplicateKeyUpdate({ set: { role: "parent", status: "active" } });
    await db.update(guardians).set({ userId: input.userId }).where(and(eq(guardians.id, guardian.id), eq(guardians.schoolId, invitation.schoolId)));
    await db.update(guardianPortalInvitations).set({ status: "accepted", acceptedUserId: input.userId, acceptedAt: new Date() }).where(eq(guardianPortalInvitations.id, invitation.id));
    await recordSecurityAuditEvent({ schoolId: invitation.schoolId, actorUserId: input.userId, eventType: "guardian_portal_invitation_accepted", targetType: "guardian", targetId: guardian.id, metadata: { guardianPortalLinked: true } });
    acceptedCount += 1;
  }
  return { acceptedCount };
}

export async function listAcademicData(schoolId: number) {
  const db = await database();
  const [sessions, terms, classList, subjectList, classSubjectList, timetable, lessonPlanList, curriculum, curriculumProfile, schemeImports, schemeRows] = await Promise.all([
    db.select().from(academicSessions).where(eq(academicSessions.schoolId, schoolId)).orderBy(desc(academicSessions.startsOn)),
    db.select().from(academicTerms).where(eq(academicTerms.schoolId, schoolId)).orderBy(desc(academicTerms.startsOn)),
    db.select().from(classes).where(eq(classes.schoolId, schoolId)).orderBy(classes.name),
    db.select().from(subjects).where(eq(subjects.schoolId, schoolId)).orderBy(subjects.name),
    db.select().from(classSubjects).where(eq(classSubjects.schoolId, schoolId)),
    db.select().from(timetableEntries).where(eq(timetableEntries.schoolId, schoolId)),
    db.select().from(lessonPlans).where(eq(lessonPlans.schoolId, schoolId)).orderBy(desc(lessonPlans.createdAt)),
    db.select().from(curriculumMilestones).where(eq(curriculumMilestones.schoolId, schoolId)).orderBy(curriculumMilestones.targetWeek),
    db.select().from(schoolCurriculumProfiles).where(eq(schoolCurriculumProfiles.schoolId, schoolId)).limit(1),
    db.select().from(schemeOfWorkImports).where(eq(schemeOfWorkImports.schoolId, schoolId)).orderBy(desc(schemeOfWorkImports.importedAt)),
    db.select().from(schemeOfWorkRows).where(eq(schemeOfWorkRows.schoolId, schoolId)),
  ]);
  const importHistory = schemeImports.map(item => {
    const rows = schemeRows.filter(row => row.importId === item.id);
    return { id: item.id, classId: item.classId, subjectId: item.subjectId, termId: item.termId, fileName: item.fileName, mimeType: item.mimeType, rowCount: item.rowCount, importedAt: item.importedAt, reviewSummary: { pending: rows.filter(row => row.reviewStatus === "pending_review").length, approved: rows.filter(row => row.reviewStatus === "approved").length, returned: rows.filter(row => row.reviewStatus === "returned").length, published: rows.filter(row => row.reviewStatus === "published").length } };
  });
  return { sessions, terms, classes: classList, subjects: subjectList, classSubjects: classSubjectList, timetable, lessonPlans: lessonPlanList, curriculum, curriculumProfile: curriculumProfile[0] ?? null, schemeImports: importHistory };
}

export const createAcademicSession = async (input: Record<string, unknown>) => (await database()).insert(academicSessions).values({ ...input, isCurrent: input.isCurrent ?? false } as typeof academicSessions.$inferInsert);
export const createAcademicTerm = async (input: Record<string, unknown>) => (await database()).insert(academicTerms).values({ ...input, isCurrent: input.isCurrent ?? false } as typeof academicTerms.$inferInsert);
export const createClass = async (input: Record<string, unknown>) => (await database()).insert(classes).values(input as typeof classes.$inferInsert);
export const createSubject = async (input: Record<string, unknown>) => (await database()).insert(subjects).values(input as typeof subjects.$inferInsert);
export const createTimetableEntry = async (input: Record<string, unknown>) => (await database()).insert(timetableEntries).values(input as typeof timetableEntries.$inferInsert);
export const createLessonPlan = async (input: Record<string, unknown>) => (await database()).insert(lessonPlans).values(input as typeof lessonPlans.$inferInsert);
export const createCurriculumMilestone = async (input: Record<string, unknown>) => (await database()).insert(curriculumMilestones).values(input as typeof curriculumMilestones.$inferInsert);

export function getCurriculumTemplateCatalog() {
  return listNigerianCurriculumTemplates();
}

export async function assignClassSubject(input: { schoolId: number; classId: number; subjectId: number; teacherId?: number }) {
  const db = await database();
  const [targetClass, targetSubject] = await Promise.all([
    db.select().from(classes).where(and(eq(classes.id, input.classId), eq(classes.schoolId, input.schoolId))).limit(1),
    db.select().from(subjects).where(and(eq(subjects.id, input.subjectId), eq(subjects.schoolId, input.schoolId))).limit(1),
  ]);
  if (!targetClass[0] || !targetSubject[0]) throw new Error("Select a class and subject that belong to this school.");
  if (input.teacherId) {
    const teacher = (await db.select().from(staffProfiles).where(and(eq(staffProfiles.id, input.teacherId), eq(staffProfiles.schoolId, input.schoolId))).limit(1))[0];
    if (!teacher) throw new Error("Select a teacher profile that belongs to this school.");
  }
  await db.insert(classSubjects).values({ schoolId: input.schoolId, classId: input.classId, subjectId: input.subjectId, teacherId: input.teacherId ?? null }).onDuplicateKeyUpdate({ set: { teacherId: input.teacherId ?? null } });
  return { success: true };
}

export async function applyNigerianCurriculumTemplate(input: { schoolId: number; templateId: NigerianCurriculumTemplateId; classIds: number[]; includeOptional: boolean; appliedBy: number }) {
  const db = await database();
  const template = getNigerianCurriculumTemplate(input.templateId);
  const requestedClassIds = Array.from(new Set(input.classIds));
  const schoolClasses = await db.select().from(classes).where(eq(classes.schoolId, input.schoolId));
  if (!requestedClassIds.length || requestedClassIds.some(classId => !schoolClasses.some(item => item.id === classId))) throw new Error("Select one or more classes that belong to this school.");
  const subjectsToApply = template.subjects.filter(subject => input.includeOptional || !subject.optional);
  const existingSubjects = await db.select().from(subjects).where(eq(subjects.schoolId, input.schoolId));
  const byCode = new Map<string, { id: number }>(existingSubjects.map(subject => [subject.code, { id: subject.id }]));
  let createdSubjectCount = 0;
  for (const subject of subjectsToApply) {
    if (byCode.has(subject.code)) continue;
    const created = await db.insert(subjects).values({ schoolId: input.schoolId, code: subject.code, name: subject.name, description: `Added from ${template.name}.` });
    byCode.set(subject.code, { id: Number(created[0].insertId) });
    createdSubjectCount += 1;
  }
  let classSubjectLinks = 0;
  for (const classId of requestedClassIds) {
    for (const subject of subjectsToApply) {
      const subjectId = byCode.get(subject.code)!.id;
      await db.insert(classSubjects).values({ schoolId: input.schoolId, classId, subjectId }).onDuplicateKeyUpdate({ set: { schoolId: input.schoolId } });
      classSubjectLinks += 1;
    }
  }
  const profile = { schoolId: input.schoolId, framework: template.framework, templateId: template.id, sourceUrl: template.sourceUrl, appliedClassIds: requestedClassIds, appliedBy: input.appliedBy, appliedAt: new Date() } as typeof schoolCurriculumProfiles.$inferInsert;
  await db.insert(schoolCurriculumProfiles).values(profile).onDuplicateKeyUpdate({ set: profile });
  await recordSecurityAuditEvent({ schoolId: input.schoolId, actorUserId: input.appliedBy, eventType: "nigerian_curriculum_template_applied", targetType: "school_curriculum_profile", targetId: input.schoolId, metadata: { templateId: template.id, classCount: requestedClassIds.length, subjectCount: subjectsToApply.length, optionalSubjectsIncluded: input.includeOptional } });
  return { template: template.name, createdSubjectCount, classSubjectLinks, classIds: requestedClassIds };
}

export async function importApprovedSchemeOfWork(input: { schoolId: number; classId: number; subjectId: number; termId: number; fileName: string; mimeType: "text/csv" | "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"; base64: string; rows: ReviewedSchemeRow[]; replaceExisting: boolean; importedBy: number }) {
  const db = await database();
  const fileName = safeSchemeFileName(input.fileName);
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(input.base64)) throw new Error("The uploaded file could not be verified. Upload it again and review the rows.");
  const fileBytes = Buffer.from(input.base64, "base64");
  if (!fileBytes.length || fileBytes.length > MAX_SCHEME_FILE_BYTES) throw new Error("Upload a non-empty CSV or Excel file no larger than 2 MB.");
  const rows = normaliseReviewedSchemeRows(input.rows);
  const [classRow, subjectRow, termRow, classSubject] = await Promise.all([
    db.select().from(classes).where(and(eq(classes.id, input.classId), eq(classes.schoolId, input.schoolId))).limit(1),
    db.select().from(subjects).where(and(eq(subjects.id, input.subjectId), eq(subjects.schoolId, input.schoolId))).limit(1),
    db.select().from(academicTerms).where(and(eq(academicTerms.id, input.termId), eq(academicTerms.schoolId, input.schoolId))).limit(1),
    db.select().from(classSubjects).where(and(eq(classSubjects.schoolId, input.schoolId), eq(classSubjects.classId, input.classId), eq(classSubjects.subjectId, input.subjectId))).limit(1),
  ]);
  if (!classRow[0] || !subjectRow[0] || !termRow[0] || !classSubject[0]) throw new Error("Map the scheme to a class, approved subject, and term that belong to this school.");
  if (!classSubject[0].teacherId) throw new Error("Assign the class-subject teacher before importing a scheme for review.");
  const priorImports = await db.select().from(schemeOfWorkImports).where(and(eq(schemeOfWorkImports.schoolId, input.schoolId), eq(schemeOfWorkImports.classId, input.classId), eq(schemeOfWorkImports.subjectId, input.subjectId), eq(schemeOfWorkImports.termId, input.termId)));
  if (priorImports.length && !input.replaceExisting) throw new Error("An approved scheme already exists for this class, subject, and term. Review it and explicitly replace it to continue.");
  if (priorImports.length) {
    for (const prior of priorImports) {
      const priorRows = await db.select().from(schemeOfWorkRows).where(eq(schemeOfWorkRows.importId, prior.id));
      for (const priorRow of priorRows) await db.delete(curriculumMilestones).where(and(eq(curriculumMilestones.id, priorRow.milestoneId), eq(curriculumMilestones.schoolId, input.schoolId)));
      await db.delete(schemeOfWorkRows).where(eq(schemeOfWorkRows.importId, prior.id));
      await db.delete(schemeOfWorkImports).where(eq(schemeOfWorkImports.id, prior.id));
    }
  }
  const fileHash = createHash("sha256").update(fileBytes).digest("hex");
  const stored = await storagePut(`schools/${input.schoolId}/curriculum-schemes/${crypto.randomUUID()}/${fileName}`, fileBytes, input.mimeType);
  const imported = await db.insert(schemeOfWorkImports).values({ schoolId: input.schoolId, classId: input.classId, subjectId: input.subjectId, termId: input.termId, fileName, fileKey: stored.key, mimeType: input.mimeType, contentSha256: fileHash, rowCount: rows.length, importedBy: input.importedBy });
  const importId = Number(imported[0].insertId);
  for (const row of rows) {
    const milestone = await db.insert(curriculumMilestones).values({ schoolId: input.schoolId, classSubjectId: classSubject[0].id, termId: input.termId, title: row.topic, targetWeek: row.weekNo });
    await db.insert(schemeOfWorkRows).values({ importId, schoolId: input.schoolId, milestoneId: Number(milestone[0].insertId), assignedTeacherId: classSubject[0].teacherId, weekNo: row.weekNo, topic: row.topic, objectives: row.objectives ?? null, resources: row.resources ?? null, reviewStatus: "pending_review" });
  }
  let revisionNotificationCreated = false;
  if (priorImports.length) {
    const assignedTeacher = (await db.select({ userId: staffProfiles.userId }).from(staffProfiles).where(and(eq(staffProfiles.id, classSubject[0].teacherId), eq(staffProfiles.schoolId, input.schoolId), eq(staffProfiles.employmentStatus, "active"))).limit(1))[0];
    if (assignedTeacher?.userId) {
      await db.insert(teacherSchemeRevisionNotifications).values({ schoolId: input.schoolId, recipientUserId: assignedTeacher.userId, importId, classId: input.classId, subjectId: input.subjectId, termId: input.termId, classLabel: classRow[0].name, subjectLabel: subjectRow[0].name, termLabel: termRow[0].name }).onDuplicateKeyUpdate({ set: { readAt: null, createdAt: new Date() } });
      revisionNotificationCreated = true;
      await recordSecurityAuditEvent({ schoolId: input.schoolId, actorUserId: input.importedBy, eventType: "weekly_plan_revision_teacher_notified", targetType: "scheme_of_work_import", targetId: importId, metadata: { recipientAssigned: true, classId: input.classId, subjectId: input.subjectId, termId: input.termId } });
    }
  }
  await recordSecurityAuditEvent({ schoolId: input.schoolId, actorUserId: input.importedBy, eventType: "scheme_of_work_imported", targetType: "scheme_of_work_import", targetId: importId, metadata: { classId: input.classId, subjectId: input.subjectId, termId: input.termId, rowCount: rows.length, replacedExisting: input.replaceExisting, fileType: input.mimeType } });
  return { importId, rowCount: rows.length, fileName, replacedExisting: input.replaceExisting, revisionNotificationCreated };
}

async function activeTeacherStaffProfile(schoolId: number, userId: number) {
  const db = await database();
  const staff = (await db.select().from(staffProfiles).where(and(eq(staffProfiles.schoolId, schoolId), eq(staffProfiles.userId, userId), eq(staffProfiles.employmentStatus, "active"))).limit(1))[0];
  if (!staff) throw new Error("Your teacher account is not linked to an active staff profile for this school.");
  return staff;
}

export async function listTeacherSchemeRevisionNotifications(schoolId: number, userId: number) {
  await activeTeacherStaffProfile(schoolId, userId);
  await clearExpiredSchoolLeaderSchemeRecommendations(schoolId);
  return (await database()).select().from(teacherSchemeRevisionNotifications).where(and(eq(teacherSchemeRevisionNotifications.schoolId, schoolId), eq(teacherSchemeRevisionNotifications.recipientUserId, userId))).orderBy(desc(teacherSchemeRevisionNotifications.pinnedAt), desc(teacherSchemeRevisionNotifications.createdAt));
}

export async function markTeacherSchemeRevisionNotificationRead(input: { schoolId: number; notificationId: number; userId: number }) {
  await activeTeacherStaffProfile(input.schoolId, input.userId);
  await clearExpiredSchoolLeaderSchemeRecommendations(input.schoolId);
  const db = await database();
  const notification = (await db.select().from(teacherSchemeRevisionNotifications).where(and(eq(teacherSchemeRevisionNotifications.id, input.notificationId), eq(teacherSchemeRevisionNotifications.schoolId, input.schoolId), eq(teacherSchemeRevisionNotifications.recipientUserId, input.userId))).limit(1))[0];
  if (!notification) throw new Error("Revised weekly-plan notification not found.");
  if (!notification.readAt) await db.update(teacherSchemeRevisionNotifications).set({ readAt: new Date() }).where(and(eq(teacherSchemeRevisionNotifications.id, input.notificationId), eq(teacherSchemeRevisionNotifications.recipientUserId, input.userId)));
  await db.update(teacherSchemeRevisionRecommendationOutcomes).set({ acknowledgedAt: new Date() }).where(and(eq(teacherSchemeRevisionRecommendationOutcomes.schoolId, input.schoolId), eq(teacherSchemeRevisionRecommendationOutcomes.notificationId, input.notificationId), isNull(teacherSchemeRevisionRecommendationOutcomes.acknowledgedAt), isNull(teacherSchemeRevisionRecommendationOutcomes.expiredAt), isNull(teacherSchemeRevisionRecommendationOutcomes.clearedAt)));
  return { success: true, importId: notification.importId };
}

export async function setTeacherSchemeRevisionNotificationPinned(input: { schoolId: number; notificationId: number; userId: number; pinned: boolean }) {
  await activeTeacherStaffProfile(input.schoolId, input.userId);
  const db = await database();
  const notification = (await db.select().from(teacherSchemeRevisionNotifications).where(and(eq(teacherSchemeRevisionNotifications.id, input.notificationId), eq(teacherSchemeRevisionNotifications.schoolId, input.schoolId), eq(teacherSchemeRevisionNotifications.recipientUserId, input.userId))).limit(1))[0];
  if (!notification) throw new Error("Revised weekly-plan notification not found.");
  await db.update(teacherSchemeRevisionNotifications).set({ pinnedAt: input.pinned ? new Date() : null }).where(and(eq(teacherSchemeRevisionNotifications.id, input.notificationId), eq(teacherSchemeRevisionNotifications.schoolId, input.schoolId), eq(teacherSchemeRevisionNotifications.recipientUserId, input.userId)));
  await recordSecurityAuditEvent({ schoolId: input.schoolId, actorUserId: input.userId, eventType: input.pinned ? "weekly_plan_revision_alert_pinned" : "weekly_plan_revision_alert_unpinned", targetType: "teacher_scheme_revision_notification", targetId: input.notificationId, metadata: { pinned: input.pinned } });
  return { success: true, pinned: input.pinned };
}

export async function listSchoolLeaderSchemeRevisionNotifications(schoolId: number) {
  await clearExpiredSchoolLeaderSchemeRecommendations(schoolId);
  const rows = await (await database()).select({ notification: teacherSchemeRevisionNotifications, recipientName: users.name }).from(teacherSchemeRevisionNotifications).innerJoin(users, eq(teacherSchemeRevisionNotifications.recipientUserId, users.id)).where(eq(teacherSchemeRevisionNotifications.schoolId, schoolId)).orderBy(desc(teacherSchemeRevisionNotifications.recommendedAt), desc(teacherSchemeRevisionNotifications.createdAt));
  return rows.map(row => ({ ...row.notification, recipientName: row.recipientName }));
}

async function clearExpiredSchoolLeaderSchemeRecommendations(schoolId: number) {
  const now = new Date();
  const db = await database();
  await db.update(teacherSchemeRevisionRecommendationOutcomes).set({ expiredAt: now }).where(and(eq(teacherSchemeRevisionRecommendationOutcomes.schoolId, schoolId), isNull(teacherSchemeRevisionRecommendationOutcomes.acknowledgedAt), isNull(teacherSchemeRevisionRecommendationOutcomes.expiredAt), sql`${teacherSchemeRevisionRecommendationOutcomes.expiresAt} <= ${now}`));
  await db.update(teacherSchemeRevisionNotifications).set({ recommendedAt: null, recommendedBy: null, recommendationExpiresAt: null }).where(and(eq(teacherSchemeRevisionNotifications.schoolId, schoolId), sql`${teacherSchemeRevisionNotifications.recommendationExpiresAt} IS NOT NULL AND ${teacherSchemeRevisionNotifications.recommendationExpiresAt} <= ${now}`));
}

export async function setSchoolLeaderSchemeRevisionNotificationRecommended(input: { schoolId: number; notificationId: number; userId: number; recommended: boolean; recommendationExpiresAt?: Date }) {
  const db = await database();
  const notification = (await db.select().from(teacherSchemeRevisionNotifications).where(and(eq(teacherSchemeRevisionNotifications.id, input.notificationId), eq(teacherSchemeRevisionNotifications.schoolId, input.schoolId))).limit(1))[0];
  if (!notification) throw new Error("Revised weekly-plan notification not found.");
  if (input.recommended && input.recommendationExpiresAt && input.recommendationExpiresAt.getTime() <= Date.now()) throw new Error("Recommendation expiry must be in the future.");
  const expiresAt = input.recommended ? input.recommendationExpiresAt ?? null : null;
  const now = new Date();
  await db.update(teacherSchemeRevisionNotifications).set({ recommendedAt: input.recommended ? now : null, recommendedBy: input.recommended ? input.userId : null, recommendationExpiresAt: expiresAt }).where(and(eq(teacherSchemeRevisionNotifications.id, input.notificationId), eq(teacherSchemeRevisionNotifications.schoolId, input.schoolId)));
  if (input.recommended && expiresAt) await db.insert(teacherSchemeRevisionRecommendationOutcomes).values({ schoolId: input.schoolId, notificationId: input.notificationId, recipientUserId: notification.recipientUserId, classLabel: notification.classLabel, subjectLabel: notification.subjectLabel, termLabel: notification.termLabel, expiresAt, acknowledgedAt: null, expiredAt: null, clearedAt: null }).onDuplicateKeyUpdate({ set: { expiresAt, acknowledgedAt: null, expiredAt: null, clearedAt: null, createdAt: now } });
  if (!input.recommended) await db.update(teacherSchemeRevisionRecommendationOutcomes).set({ clearedAt: now }).where(and(eq(teacherSchemeRevisionRecommendationOutcomes.schoolId, input.schoolId), eq(teacherSchemeRevisionRecommendationOutcomes.notificationId, input.notificationId), isNull(teacherSchemeRevisionRecommendationOutcomes.acknowledgedAt), isNull(teacherSchemeRevisionRecommendationOutcomes.expiredAt), isNull(teacherSchemeRevisionRecommendationOutcomes.clearedAt)));
  await recordSecurityAuditEvent({ schoolId: input.schoolId, actorUserId: input.userId, eventType: input.recommended ? "weekly_plan_revision_alert_recommended" : "weekly_plan_revision_alert_recommendation_cleared", targetType: "teacher_scheme_revision_notification", targetId: input.notificationId, metadata: { recommended: input.recommended, expiresAt: expiresAt?.toISOString() ?? null } });
  return { success: true, recommended: input.recommended, recommendationExpiresAt: expiresAt };
}

export async function listExpiredBeforeAcknowledgementRecommendationReport(schoolId: number) {
  await clearExpiredSchoolLeaderSchemeRecommendations(schoolId);
  const rows = await (await database()).select({ outcome: teacherSchemeRevisionRecommendationOutcomes, recipientName: users.name }).from(teacherSchemeRevisionRecommendationOutcomes).innerJoin(users, eq(teacherSchemeRevisionRecommendationOutcomes.recipientUserId, users.id)).where(and(eq(teacherSchemeRevisionRecommendationOutcomes.schoolId, schoolId), isNull(teacherSchemeRevisionRecommendationOutcomes.acknowledgedAt), sql`${teacherSchemeRevisionRecommendationOutcomes.expiredAt} IS NOT NULL`)).orderBy(desc(teacherSchemeRevisionRecommendationOutcomes.expiredAt));
  return rows.map(row => ({ ...row.outcome, recipientName: row.recipientName }));
}

export async function listTeacherSchemeReviews(schoolId: number, userId: number) {
  const db = await database();
  const staff = (await db.select().from(staffProfiles).where(and(eq(staffProfiles.schoolId, schoolId), eq(staffProfiles.userId, userId), eq(staffProfiles.employmentStatus, "active"))).limit(1))[0];
  if (!staff) throw new Error("Your teacher account is not linked to an active staff profile for this school.");
  const rows = await db.select({ row: schemeOfWorkRows, import: schemeOfWorkImports, className: classes.name, subjectName: subjects.name, termName: academicTerms.name }).from(schemeOfWorkRows).innerJoin(schemeOfWorkImports, eq(schemeOfWorkRows.importId, schemeOfWorkImports.id)).innerJoin(classes, eq(schemeOfWorkImports.classId, classes.id)).innerJoin(subjects, eq(schemeOfWorkImports.subjectId, subjects.id)).innerJoin(academicTerms, eq(schemeOfWorkImports.termId, academicTerms.id)).where(and(eq(schemeOfWorkRows.schoolId, schoolId), eq(schemeOfWorkRows.assignedTeacherId, staff.id))).orderBy(schemeOfWorkRows.importId, schemeOfWorkRows.weekNo);
  const rowIds = rows.map(item => item.row.id);
  const comments = rowIds.length ? await db.select().from(schemeOfWorkInlineComments).where(and(eq(schemeOfWorkInlineComments.schoolId, schoolId), inArray(schemeOfWorkInlineComments.rowId, rowIds))).orderBy(schemeOfWorkInlineComments.createdAt) : [];
  const commentsByRow = new Map<number, typeof comments>();
  for (const comment of comments) commentsByRow.set(comment.rowId, [...(commentsByRow.get(comment.rowId) ?? []), comment]);
  return rows.map(item => ({ id: item.row.id, importId: item.row.importId, weekNo: item.row.weekNo, topic: item.row.topic, objectives: item.row.objectives, resources: item.row.resources, reviewStatus: item.row.reviewStatus, reviewNote: item.row.reviewNote, className: item.className, subjectName: item.subjectName, termName: item.termName, comments: commentsByRow.get(item.row.id) ?? [] }));
}

export async function addAssignedSchemeRowInlineComment(input: { schoolId: number; rowId: number; anchor: "topic" | "objectives" | "resources"; body: string; createdByUserId: number }) {
  const db = await database();
  const staff = (await db.select().from(staffProfiles).where(and(eq(staffProfiles.schoolId, input.schoolId), eq(staffProfiles.userId, input.createdByUserId), eq(staffProfiles.employmentStatus, "active"))).limit(1))[0];
  if (!staff) throw new Error("Your teacher account is not linked to an active staff profile for this school.");
  const row = (await db.select().from(schemeOfWorkRows).where(and(eq(schemeOfWorkRows.id, input.rowId), eq(schemeOfWorkRows.schoolId, input.schoolId), eq(schemeOfWorkRows.assignedTeacherId, staff.id))).limit(1))[0];
  if (!row) throw new Error("This weekly plan is not assigned to your teacher profile.");
  if (row.reviewStatus === "published") throw new Error("Published weekly plans cannot receive new review comments.");
  const body = input.body.trim();
  if (!body) throw new Error("Write a concise comment before saving it.");
  const result = await db.insert(schemeOfWorkInlineComments).values({ schoolId: input.schoolId, rowId: input.rowId, anchor: input.anchor, body, createdBy: input.createdByUserId });
  await recordSecurityAuditEvent({ schoolId: input.schoolId, actorUserId: input.createdByUserId, eventType: "weekly_plan_inline_comment_added", targetType: "scheme_of_work_row", targetId: input.rowId, metadata: { anchor: input.anchor, bodyStored: true } });
  return { success: true, commentId: Number(result[0].insertId) };
}

export async function listSchemeImportInlineComments(schoolId: number, importId: number) {
  const db = await database();
  const imported = (await db.select().from(schemeOfWorkImports).where(and(eq(schemeOfWorkImports.id, importId), eq(schemeOfWorkImports.schoolId, schoolId))).limit(1))[0];
  if (!imported) throw new Error("Imported scheme not found.");
  const rows = await db.select().from(schemeOfWorkRows).where(and(eq(schemeOfWorkRows.importId, importId), eq(schemeOfWorkRows.schoolId, schoolId))).orderBy(schemeOfWorkRows.weekNo);
  const rowIds = rows.map(row => row.id);
  const comments = rowIds.length ? await db.select().from(schemeOfWorkInlineComments).where(and(eq(schemeOfWorkInlineComments.schoolId, schoolId), inArray(schemeOfWorkInlineComments.rowId, rowIds))).orderBy(schemeOfWorkInlineComments.createdAt) : [];
  return rows.map(row => ({ rowId: row.id, weekNo: row.weekNo, topic: row.topic, comments: comments.filter(comment => comment.rowId === row.id) }));
}

export async function reviewAssignedSchemeRow(input: { schoolId: number; rowId: number; decision: "approved" | "returned"; reviewNote?: string; reviewedByUserId: number }) {
  const db = await database();
  const staff = (await db.select().from(staffProfiles).where(and(eq(staffProfiles.schoolId, input.schoolId), eq(staffProfiles.userId, input.reviewedByUserId), eq(staffProfiles.employmentStatus, "active"))).limit(1))[0];
  if (!staff) throw new Error("Your teacher account is not linked to an active staff profile for this school.");
  const row = (await db.select().from(schemeOfWorkRows).where(and(eq(schemeOfWorkRows.id, input.rowId), eq(schemeOfWorkRows.schoolId, input.schoolId), eq(schemeOfWorkRows.assignedTeacherId, staff.id))).limit(1))[0];
  if (!row) throw new Error("This weekly plan is not assigned to your teacher profile.");
  if (row.reviewStatus === "published") throw new Error("A published weekly plan cannot be changed through teacher review.");
  if (input.decision === "returned" && !input.reviewNote?.trim()) throw new Error("Add a short return note so the school can revise the plan.");
  await db.update(schemeOfWorkRows).set({ reviewStatus: input.decision, reviewNote: input.reviewNote?.trim() || null, reviewedBy: input.reviewedByUserId, reviewedAt: new Date() }).where(and(eq(schemeOfWorkRows.id, input.rowId), eq(schemeOfWorkRows.assignedTeacherId, staff.id), eq(schemeOfWorkRows.schoolId, input.schoolId)));
  await recordSecurityAuditEvent({ schoolId: input.schoolId, actorUserId: input.reviewedByUserId, eventType: "weekly_plan_teacher_reviewed", targetType: "scheme_of_work_row", targetId: input.rowId, metadata: { decision: input.decision, noteProvided: Boolean(input.reviewNote?.trim()) } });
  return { success: true };
}

export async function publishApprovedSchemeImport(input: { schoolId: number; importId: number; publishedBy: number }) {
  const db = await database();
  const imported = (await db.select().from(schemeOfWorkImports).where(and(eq(schemeOfWorkImports.id, input.importId), eq(schemeOfWorkImports.schoolId, input.schoolId))).limit(1))[0];
  if (!imported) throw new Error("Imported scheme not found.");
  const rows = await db.select().from(schemeOfWorkRows).where(and(eq(schemeOfWorkRows.importId, input.importId), eq(schemeOfWorkRows.schoolId, input.schoolId)));
  if (!rows.length) throw new Error("This import has no weekly plans to publish.");
  if (rows.some(row => row.reviewStatus !== "approved" && row.reviewStatus !== "published")) throw new Error("Every weekly plan must be approved by its assigned teacher before publication.");
  const now = new Date();
  for (const row of rows) {
    if (row.reviewStatus === "published") continue;
    await db.update(schemeOfWorkRows).set({ reviewStatus: "published", publishedBy: input.publishedBy, publishedAt: now }).where(eq(schemeOfWorkRows.id, row.id));
    await db.update(curriculumMilestones).set({ status: "in_progress" }).where(and(eq(curriculumMilestones.id, row.milestoneId), eq(curriculumMilestones.schoolId, input.schoolId)));
  }
  await recordSecurityAuditEvent({ schoolId: input.schoolId, actorUserId: input.publishedBy, eventType: "approved_weekly_plans_published", targetType: "scheme_of_work_import", targetId: input.importId, metadata: { rowCount: rows.length, publicationGate: "teacher_approved" } });
  return { success: true, rowCount: rows.length };
}

export async function listAttendance(schoolId: number, filters: { attendanceDate?: string; attendeeType?: "student" | "staff" }) {
  const db = await database();
  const conditions = [eq(attendanceRecords.schoolId, schoolId)];
  if (filters.attendanceDate) conditions.push(eq(attendanceRecords.attendanceDate, asDate(filters.attendanceDate)!));
  if (filters.attendeeType) conditions.push(eq(attendanceRecords.attendeeType, filters.attendeeType));
  return db.select().from(attendanceRecords).where(and(...conditions)).orderBy(desc(attendanceRecords.attendanceDate));
}

export async function getAbsenceAlerts(schoolId: number) {
  const db = await database();
  const fromDate = new Date();
  fromDate.setUTCDate(fromDate.getUTCDate() - 30);
  return db.select({ studentId: attendanceRecords.studentId, absentDays: sql<number>`count(*)` }).from(attendanceRecords).where(and(eq(attendanceRecords.schoolId, schoolId), eq(attendanceRecords.attendeeType, "student"), eq(attendanceRecords.status, "absent"), sql`${attendanceRecords.attendanceDate} >= ${fromDate}`)).groupBy(attendanceRecords.studentId).having(sql`count(*) >= 3`);
}

export async function recordAttendance(input: Record<string, unknown>) {
  const db = await database();
  const data = input as typeof attendanceRecords.$inferInsert;
  if (data.attendeeType === "student" && !data.studentId) throw new Error("Student attendance requires a student.");
  if (data.attendeeType === "staff" && !data.staffId) throw new Error("Staff attendance requires a staff profile.");
  if (data.attendeeType === "student") {
    const student = (await db.select({ id: studentProfiles.id }).from(studentProfiles).where(and(eq(studentProfiles.id, data.studentId!), eq(studentProfiles.schoolId, data.schoolId))).limit(1))[0];
    if (!student) throw new Error("Student record was not found in this school.");
  } else {
    const staff = (await db.select({ id: staffProfiles.id }).from(staffProfiles).where(and(eq(staffProfiles.id, data.staffId!), eq(staffProfiles.schoolId, data.schoolId))).limit(1))[0];
    if (!staff) throw new Error("Staff record was not found in this school.");
  }
  if (data.classId) {
    const classRow = (await db.select({ id: classes.id }).from(classes).where(and(eq(classes.id, data.classId), eq(classes.schoolId, data.schoolId))).limit(1))[0];
    if (!classRow) throw new Error("Class record was not found in this school.");
  }
  const target = data.attendeeType === "student" ? data.studentId : data.staffId;
  const where = data.attendeeType === "student" ? and(eq(attendanceRecords.schoolId, data.schoolId), eq(attendanceRecords.studentId, target!), eq(attendanceRecords.attendanceDate, data.attendanceDate)) : and(eq(attendanceRecords.schoolId, data.schoolId), eq(attendanceRecords.staffId, target!), eq(attendanceRecords.attendanceDate, data.attendanceDate));
  const existing = (await db.select().from(attendanceRecords).where(where).limit(1))[0];
  if (existing) await db.update(attendanceRecords).set({ status: data.status, note: data.note ?? null, recordedBy: data.recordedBy }).where(and(eq(attendanceRecords.id, existing.id), eq(attendanceRecords.schoolId, data.schoolId)));
  else await db.insert(attendanceRecords).values(data);
  return { success: true };
}

export async function listResultsData(schoolId: number) {
  const db = await database();
  const [assessmentList, scales, publications] = await Promise.all([
    db.select().from(assessments).where(eq(assessments.schoolId, schoolId)).orderBy(desc(assessments.createdAt)),
    listGradeScales(schoolId),
    db.select().from(resultPublications).where(eq(resultPublications.schoolId, schoolId)).orderBy(desc(resultPublications.createdAt)),
  ]);
  return { assessments: assessmentList, gradeScales: scales, publications };
}

export async function createAssessment(input: Record<string, unknown>) {
  const db = await database();
  const schoolId = Number(input.schoolId), termId = Number(input.termId), classId = Number(input.classId), subjectId = Number(input.subjectId);
  if (!Number.isInteger(Number(input.maximumScore)) || Number(input.maximumScore) < 1) throw new Error("Maximum score must be a whole number of at least 1.");
  const [term, classRow, subject] = await Promise.all([
    db.select({ id: academicTerms.id }).from(academicTerms).where(and(eq(academicTerms.id, termId), eq(academicTerms.schoolId, schoolId))).limit(1),
    db.select({ id: classes.id }).from(classes).where(and(eq(classes.id, classId), eq(classes.schoolId, schoolId))).limit(1),
    db.select({ id: subjects.id }).from(subjects).where(and(eq(subjects.id, subjectId), eq(subjects.schoolId, schoolId))).limit(1),
  ]);
  if (!term[0] || !classRow[0] || !subject[0]) throw new Error("Term, class and subject must belong to this school.");
  const publication = (await db.select().from(resultPublications).where(and(eq(resultPublications.schoolId, schoolId), eq(resultPublications.termId, termId), eq(resultPublications.classId, classId))).limit(1))[0];
  if (publication?.status === "published") throw new Error("Results are published and locked for this class term. New assessments need an audited correction.");
  return db.insert(assessments).values({ ...input, maximumScore: Number(input.maximumScore), weight: String(input.weight ?? 100) } as typeof assessments.$inferInsert);
}
export async function getAssessment(id: number) { return (await (await database()).select().from(assessments).where(eq(assessments.id, id)).limit(1))[0]; }
export async function listGradeScales(schoolId: number) {
  const rows = await (await database()).select().from(gradeScales).where(eq(gradeScales.schoolId, schoolId)).orderBy(gradeScales.sortOrder);
  return rows.map(row => ({ ...row, minPercentage: Number(row.minPercentage), maxPercentage: Number(row.maxPercentage) }));
}
export async function upsertScore(input: { schoolId: number; assessmentId: number; studentId: number; score: number; comment?: string; enteredBy: number; percentage: number; grade: string }) {
  const db = await database();
  const student = (await db.select({ id: studentProfiles.id }).from(studentProfiles).where(and(eq(studentProfiles.id, input.studentId), eq(studentProfiles.schoolId, input.schoolId))).limit(1))[0];
  if (!student) throw new Error("Student record was not found in this school.");
  const assessment = (await db.select().from(assessments).where(and(eq(assessments.id, input.assessmentId), eq(assessments.schoolId, input.schoolId))).limit(1))[0];
  if (!assessment) throw new Error("Assessment not found in this school.");
  if (assessment.status === "locked" || assessment.status === "published") throw new Error("Assessment is locked. Unlock through an audited correction first.");
  const publication = (await db.select().from(resultPublications).where(and(eq(resultPublications.schoolId, input.schoolId), eq(resultPublications.termId, assessment.termId), eq(resultPublications.classId, assessment.classId))).limit(1))[0];
  if (publication?.status === "published") throw new Error("Results are published and locked for this class term.");
  const enrolment = (await db.select({ id: enrollments.id }).from(enrollments).where(and(eq(enrollments.schoolId, input.schoolId), eq(enrollments.classId, assessment.classId), eq(enrollments.studentId, input.studentId), eq(enrollments.status, "active"))).limit(1))[0];
  if (!enrolment) throw new Error("Student is not enrolled in this assessment class.");
  await db.insert(scores).values({ schoolId: input.schoolId, assessmentId: input.assessmentId, studentId: input.studentId, score: String(input.score), comment: input.comment ?? null, enteredBy: input.enteredBy }).onDuplicateKeyUpdate({ set: { score: String(input.score), comment: input.comment ?? null, enteredBy: input.enteredBy } });
  return { percentage: input.percentage, grade: input.grade };
}
export async function approveResults(schoolId: number, termId: number, classId: number, approvedBy: number) {
  const db = await database();
  const term = (await db.select({ id: academicTerms.id }).from(academicTerms).where(and(eq(academicTerms.id, termId), eq(academicTerms.schoolId, schoolId))).limit(1))[0];
  const classRow = (await db.select({ id: classes.id }).from(classes).where(and(eq(classes.id, classId), eq(classes.schoolId, schoolId))).limit(1))[0];
  if (!term || !classRow) throw new Error("Term and class must belong to this school.");
  const existingPub = (await db.select().from(resultPublications).where(and(eq(resultPublications.schoolId, schoolId), eq(resultPublications.termId, termId), eq(resultPublications.classId, classId))).limit(1))[0];
  if (existingPub?.status === "published") throw new Error("Published results cannot be downgraded to approved. Withdraw first with an audited reason.");
  const classAssessments = await db.select({ id: assessments.id }).from(assessments).where(and(eq(assessments.schoolId, schoolId), eq(assessments.termId, termId), eq(assessments.classId, classId)));
  if (classAssessments.length) {
    const ownScores = await db.select({ id: scores.id }).from(scores).where(and(eq(scores.schoolId, schoolId), inArray(scores.assessmentId, classAssessments.map(a => a.id)), eq(scores.enteredBy, approvedBy))).limit(1);
    if (ownScores.length) throw new Error("The person who entered scores cannot approve these results. Another authorised manager must approve.");
  }
  await db.insert(resultPublications).values({ schoolId, termId, classId, status: "approved", approvedBy, approvedAt: new Date() }).onDuplicateKeyUpdate({ set: { status: "approved", approvedBy, approvedAt: new Date() } });
  return { success: true };
}
export async function resultsReadiness(schoolId: number, termId: number, classId: number) {
  const db = await database();
  const term = (await db.select().from(academicTerms).where(and(eq(academicTerms.id, termId), eq(academicTerms.schoolId, schoolId))).limit(1))[0];
  const classRow = (await db.select().from(classes).where(and(eq(classes.id, classId), eq(classes.schoolId, schoolId))).limit(1))[0];
  if (!term || !classRow) throw new Error("Term and class must belong to this school.");
  const [enrolled, assessmentRows, subjectRows, publication] = await Promise.all([
    db.select().from(enrollments).where(and(eq(enrollments.schoolId, schoolId), eq(enrollments.classId, classId), eq(enrollments.sessionId, term.sessionId), eq(enrollments.status, "active"))),
    db.select().from(assessments).where(and(eq(assessments.schoolId, schoolId), eq(assessments.termId, termId), eq(assessments.classId, classId))),
    db.select().from(subjects).where(eq(subjects.schoolId, schoolId)),
    db.select().from(resultPublications).where(and(eq(resultPublications.schoolId, schoolId), eq(resultPublications.termId, termId), eq(resultPublications.classId, classId))).limit(1).then(rows => rows[0]),
  ]);
  const studentIds = enrolled.map(e => e.studentId);
  const [studentRows, scoreRows] = await Promise.all([
    studentIds.length ? db.select().from(studentProfiles).where(and(eq(studentProfiles.schoolId, schoolId), inArray(studentProfiles.id, studentIds))) : Promise.resolve([]),
    assessmentRows.length ? db.select().from(scores).where(and(eq(scores.schoolId, schoolId), inArray(scores.assessmentId, assessmentRows.map(a => a.id)))) : Promise.resolve([]),
  ]);
  const studentMap = new Map(studentRows.map(st => [st.id, st]));
  const subjectMap = new Map(subjectRows.map(item => [item.id, item.name]));
  const readiness = buildResultsReadiness({
    classId,
    pupils: enrolled.flatMap(e => { const st = studentMap.get(e.studentId); return st ? [{ studentId: st.id, name: `${st.firstName} ${st.lastName}`, admissionNo: st.admissionNo }] : []; }),
    assessments: assessmentRows.map(a => ({ id: a.id, classId: a.classId, subjectId: a.subjectId, subjectName: subjectMap.get(a.subjectId), title: a.title, maximumScore: a.maximumScore, weight: Number(a.weight), assessmentType: a.assessmentType })),
    scores: scoreRows.filter(x => studentIds.includes(x.studentId)).map(x => ({ assessmentId: x.assessmentId, studentId: x.studentId, score: Number(x.score), comment: x.comment })),
    publicationStatus: publication?.status ?? null,
  });
  return { termId, termName: term.name, classId, className: classRow.name, ...readiness };
}

export async function publishResults(schoolId: number, termId: number, classId: number, publishedBy: number) {
  const db = await database();
  const publication = (await db.select().from(resultPublications).where(and(eq(resultPublications.schoolId, schoolId), eq(resultPublications.termId, termId), eq(resultPublications.classId, classId))).limit(1))[0];
  if (!publication || publication.status !== "approved") throw new Error("Result approval is required before publication.");
  const readiness = await resultsReadiness(schoolId, termId, classId);
  if (!readiness.ready) throw new Error(readiness.blockers.join(" "));
  await db.update(resultPublications).set({ status: "published", publishedBy, publishedAt: new Date() }).where(and(eq(resultPublications.id, publication.id), eq(resultPublications.schoolId, schoolId)));
  return { success: true, pupilCount: readiness.pupilCount, assessmentCount: readiness.assessmentCount };
}

/** One click: validate completeness, then approve and publish in a single action by the same authorised user. */
export async function publishResultsOneClick(schoolId: number, termId: number, classId: number, actorUserId: number) {
  const readiness = await resultsReadiness(schoolId, termId, classId);
  if (!readiness.ready) throw new Error(readiness.blockers.join(" "));
  const db = await database();
  const now = new Date();
  await db.insert(resultPublications).values({ schoolId, termId, classId, status: "published", approvedBy: actorUserId, approvedAt: now, publishedBy: actorUserId, publishedAt: now })
    .onDuplicateKeyUpdate({ set: { status: "published", approvedBy: actorUserId, approvedAt: now, publishedBy: actorUserId, publishedAt: now } });
  return { success: true, pupilCount: readiness.pupilCount, assessmentCount: readiness.assessmentCount, enteredScores: readiness.enteredScores, className: readiness.className, termName: readiness.termName };
}

async function reportCardBranding(schoolId: number) {
  const db = await database();
  const [school, template, website] = await Promise.all([
    db.select().from(schools).where(eq(schools.id, schoolId)).limit(1).then(rows => rows[0]),
    db.select().from(schoolDocumentTemplates).where(eq(schoolDocumentTemplates.schoolId, schoolId)).limit(1).then(rows => rows[0]),
    db.select().from(schoolWebsites).where(eq(schoolWebsites.schoolId, schoolId)).limit(1).then(rows => rows[0]),
  ]);
  if (!school) throw new Error("School not found.");
  let websiteLogoUrl: string | null = null;
  if (website?.logoMediaId) {
    const media = (await db.select({ url: schoolWebsiteMedia.url }).from(schoolWebsiteMedia)
      .where(and(eq(schoolWebsiteMedia.schoolId, schoolId), eq(schoolWebsiteMedia.id, website.logoMediaId), eq(schoolWebsiteMedia.purpose, "logo"))).limit(1))[0];
    websiteLogoUrl = media?.url ?? null;
  }
  const content = (website?.websiteContent ?? {}) as { principalName?: string; principalTitle?: string };
  return {
    schoolName: school.name,
    schoolCode: school.shortCode,
    tagline: template?.headerTagline?.trim() || null,
    address: template?.headerAddressLine?.trim() || school.address || school.state || null,
    contact: template?.headerContactLine?.trim() || [school.phone, school.email].filter(Boolean).join("  ·  ") || null,
    logoUrl: safeHttpsImageUrl(template?.headerLogoUrl) ?? safeHttpsImageUrl(websiteLogoUrl) ?? safeHttpsImageUrl(school.logoUrl),
    primaryColour: safePrintColour(website?.primaryColor),
    principalName: content.principalName?.trim() || null,
    principalTitle: content.principalTitle?.trim() || "Principal",
  };
}

async function traitsRecordFor(schoolId: number, studentId: number, termId: number, termName: string): Promise<TraitsRecord | null> {
  const current = await opsGet(schoolId, "report_remarks", `${studentId}:term:${termId}`);
  if (current) return normaliseTraitsPayload(current.payload);
  const legacy = await opsGet(schoolId, "report_remarks", `${studentId}:${termName}`);
  return legacy ? normaliseTraitsPayload(legacy.payload) : null;
}


type CumulativeForPupil = CumulativeSummary & { position: number | null };

/**
 * Cumulative averages for every pupil in one class and session.
 * The selected term is counted for draft preview. Earlier terms count only
 * when their results were published for this class, so unpublished work does
 * not enter an official cumulative average.
 */
async function cumulativeForClass(input: {
  schoolId: number;
  sessionId: number;
  classId: number;
  currentTermId: number;
  pupilIds: number[];
  subjectMap: Map<number, string>;
}): Promise<Map<number, CumulativeForPupil>> {
  const db = await database();
  const [sessionTerms, publications] = await Promise.all([
    db.select().from(academicTerms).where(and(
      eq(academicTerms.schoolId, input.schoolId),
      eq(academicTerms.sessionId, input.sessionId),
    )),
    db.select().from(resultPublications).where(and(
      eq(resultPublications.schoolId, input.schoolId),
      eq(resultPublications.classId, input.classId),
    )),
  ]);
  const sortedTerms = [...sessionTerms].sort(
    (a, b) => String(a.startsOn).localeCompare(String(b.startsOn)) || a.id - b.id,
  );
  const currentIndex = sortedTerms.findIndex(term => term.id === input.currentTermId);
  const relevantTerms = currentIndex >= 0 ? sortedTerms.slice(0, currentIndex + 1) : sortedTerms;
  const termIds = relevantTerms.map(term => term.id);
  const assessmentRows = termIds.length
    ? await db.select().from(assessments).where(and(
        eq(assessments.schoolId, input.schoolId),
        eq(assessments.classId, input.classId),
        inArray(assessments.termId, termIds),
      ))
    : [];
  const scoreRows = assessmentRows.length && input.pupilIds.length
    ? await db.select().from(scores).where(and(
        eq(scores.schoolId, input.schoolId),
        inArray(scores.assessmentId, assessmentRows.map(row => row.id)),
        inArray(scores.studentId, input.pupilIds),
      ))
    : [];
  const publicationByTerm = new Map(publications.map(row => [row.termId, row.status]));
  const mappedScores = scoreRows.map(row => ({
    assessmentId: row.assessmentId,
    studentId: row.studentId,
    score: Number(row.score),
    comment: row.comment,
  }));

  const summaries = new Map<number, CumulativeSummary>();
  for (const studentId of input.pupilIds) {
    const termInputs = relevantTerms.map(term => {
      const termAssessments = assessmentRows
        .filter(row => row.termId === term.id)
        .map(row => ({
          id: row.id,
          classId: row.classId,
          subjectId: row.subjectId,
          title: row.title,
          maximumScore: row.maximumScore,
          weight: Number(row.weight),
          assessmentType: row.assessmentType,
        }));
      const result = weightedSubjectResults({
        classId: input.classId,
        assessments: termAssessments,
        scores: mappedScores,
        studentId,
      });
      return {
        termId: term.id,
        termName: term.name,
        startsOn: String(term.startsOn).slice(0, 10),
        average: result.average,
        publicationStatus: publicationByTerm.get(term.id) ?? "draft",
        isCurrent: term.id === input.currentTermId,
        subjects: result.subjects.map(subject => ({
          subjectId: subject.subjectId,
          subject: input.subjectMap.get(subject.subjectId) ?? `Subject #${subject.subjectId}`,
          total: subject.total,
        })),
      };
    });
    summaries.set(studentId, cumulativeSummary(termInputs));
  }

  const positions = cumulativePositions(
    input.pupilIds.map(studentId => ({
      studentId,
      average: summaries.get(studentId)?.average ?? null,
    })),
  );
  return new Map(
    input.pupilIds.map(studentId => [
      studentId,
      { ...(summaries.get(studentId) ?? cumulativeSummary([])), position: positions.get(studentId) ?? null },
    ]),
  );
}

function buildPrintableCard(input: {
  branding: Awaited<ReturnType<typeof reportCardBranding>>;
  student: { id: number; firstName: string; middleName?: string | null; lastName: string; admissionNo: string; avatarUrl?: string | null; gender?: string | null };
  termName: string; sessionName: string | null; className: string; classTeacherName: string | null;
  subjects: { subjectId: number; subject: string; total: number | null; entries: any[] }[];
  subjectPositions: Map<number, number | null>;
  gradeScales: { label: string; minPercentage: number; maxPercentage: number; remark?: string | null }[];
  average: number | null; position: number | null; classSize: number;
  attendance: ReturnType<typeof attendanceSummary> extends Map<number, infer V> ? V | null : null;
  publicationStatus: string; nextTermStartsOn: string | null;
  traits?: TraitsRecord | null;
  cumulative?: CumulativeForPupil | null;
}) {
  const subjectRows = input.subjects.map(sub => reportSubjectRow(sub, input.gradeScales, input.subjectPositions.get(sub.subjectId) ?? null));
  const missingCount = subjectRows.reduce((sum, row) => sum + row.missing, 0);
  const gate = reportPrintGate({ publicationStatus: input.publicationStatus, missingCount, subjectCount: subjectRows.length, average: input.average });
  const pupilName = [input.student.firstName, input.student.middleName, input.student.lastName].filter(Boolean).join(" ");
  const verification = reportVerification({
    schoolCode: input.branding.schoolCode, schoolName: input.branding.schoolName, pupilName,
    admissionNo: input.student.admissionNo, className: input.className, termName: input.termName,
    sessionName: input.sessionName, average: input.average, cumulativeAverage: input.cumulative?.average ?? null, position: input.position, publicationStatus: input.publicationStatus,
  });
  return {
    branding: input.branding,
    pupil: { id: input.student.id, name: pupilName, admissionNo: input.student.admissionNo, avatarUrl: safeHttpsImageUrl(input.student.avatarUrl), gender: input.student.gender ?? null },
    termName: input.termName, sessionName: input.sessionName, className: input.className, classTeacherName: input.classTeacherName,
    subjectRows, gradeScales: input.gradeScales, average: input.average, position: input.position, classSize: input.classSize,
    remark: remarkFor(input.average), attendance: input.attendance, publicationStatus: input.publicationStatus,
    missingCount, printGate: gate, verification, nextTermStartsOn: input.nextTermStartsOn,
    traits: traitsForPrint(input.traits ?? null),
    cumulative: input.cumulative ?? null,
  };
}

export async function getStudentReportCard(schoolId: number, studentId: number, termId: number) {
  const db = await database();
  const student = (await db.select().from(studentProfiles).where(and(eq(studentProfiles.id, studentId), eq(studentProfiles.schoolId, schoolId))).limit(1))[0];
  if (!student) throw new Error("Student not found.");
  const term = (await db.select().from(academicTerms).where(and(eq(academicTerms.id, termId), eq(academicTerms.schoolId, schoolId))).limit(1))[0];
  if (!term) throw new Error("Term not found in this school.");
  const enrolment = (await db.select().from(enrollments).where(and(eq(enrollments.schoolId, schoolId), eq(enrollments.studentId, studentId), eq(enrollments.sessionId, term.sessionId), eq(enrollments.status, "active"))).limit(1))[0];
  if (!enrolment) throw new Error("Student is not enrolled for this term session.");
  const [assessmentRows, classEnrolments, subjectRows, classRow, session, sessionTerms, gradeScales, branding] = await Promise.all([
    db.select().from(assessments).where(and(eq(assessments.schoolId, schoolId), eq(assessments.termId, termId), eq(assessments.classId, enrolment.classId))),
    db.select().from(enrollments).where(and(eq(enrollments.schoolId, schoolId), eq(enrollments.classId, enrolment.classId), eq(enrollments.sessionId, term.sessionId), eq(enrollments.status, "active"))),
    db.select().from(subjects).where(eq(subjects.schoolId, schoolId)),
    db.select().from(classes).where(and(eq(classes.id, enrolment.classId), eq(classes.schoolId, schoolId))).limit(1).then(rows => rows[0]),
    db.select().from(academicSessions).where(and(eq(academicSessions.id, term.sessionId), eq(academicSessions.schoolId, schoolId))).limit(1).then(rows => rows[0]),
    db.select().from(academicTerms).where(and(eq(academicTerms.schoolId, schoolId), eq(academicTerms.sessionId, term.sessionId))),
    listGradeScales(schoolId),
    reportCardBranding(schoolId),
  ]);
  const scoreRows = assessmentRows.length ? await db.select().from(scores).where(and(eq(scores.schoolId, schoolId), inArray(scores.assessmentId, assessmentRows.map(a => a.id)))) : [];
  const subjectMap = new Map(subjectRows.map(item => [item.id, item.name]));
  const mappedAssessments = assessmentRows.map(a => ({ id: a.id, classId: a.classId, subjectId: a.subjectId, title: a.title, maximumScore: a.maximumScore, weight: Number(a.weight), assessmentType: a.assessmentType }));
  const mappedScores = scoreRows.map(x => ({ assessmentId: x.assessmentId, studentId: x.studentId, score: Number(x.score), comment: x.comment }));
  const classResults = classEnrolments.map(e => ({ studentId: e.studentId, result: weightedSubjectResults({ classId: enrolment.classId, assessments: mappedAssessments, scores: mappedScores, studentId: e.studentId }) }));
  const mine = classResults.find(r => r.studentId === studentId)?.result ?? weightedSubjectResults({ classId: enrolment.classId, assessments: mappedAssessments, scores: mappedScores, studentId });
  const position = classPositions(classResults.map(r => ({ studentId: r.studentId, average: r.result.average }))).get(studentId) ?? null;
  const subjectPositions = new Map<number, number | null>();
  for (const sub of mine.subjects) {
    subjectPositions.set(sub.subjectId, classPositions(classResults.map(r => ({
      studentId: r.studentId,
      average: r.result.subjects.find(s => s.subjectId === sub.subjectId)?.total ?? null,
    }))).get(studentId) ?? null);
  }
  const attendanceRows = await db.select().from(attendanceRecords).where(and(eq(attendanceRecords.schoolId, schoolId), eq(attendanceRecords.studentId, studentId), eq(attendanceRecords.classId, enrolment.classId)));
  const termStart = String(term.startsOn).slice(0, 10);
  const termEnd = String(term.endsOn).slice(0, 10);
  const termAttendance = attendanceRows.filter(r => {
    const day = String(r.attendanceDate).slice(0, 10);
    return day >= termStart && day <= termEnd;
  });
  const attendance = attendanceSummary(termAttendance.map(r => ({ studentId, status: r.status }))).get(studentId) ?? null;
  const publication = (await db.select().from(resultPublications).where(and(eq(resultPublications.schoolId, schoolId), eq(resultPublications.termId, termId), eq(resultPublications.classId, enrolment.classId))).limit(1))[0];
  const classTeacher = classRow?.classTeacherId
    ? (await db.select().from(staffProfiles).where(and(eq(staffProfiles.id, classRow.classTeacherId), eq(staffProfiles.schoolId, schoolId))).limit(1))[0]
    : undefined;
  const nextTerm = sessionTerms
    .filter(t => String(t.startsOn).slice(0, 10) > termEnd)
    .sort((a, b) => String(a.startsOn).localeCompare(String(b.startsOn)))[0];
  const entries = mine.subjects.flatMap(sub => (sub.entries as any[]).map(e => ({ ...e, assessment: e.title, subject: subjectMap.get(sub.subjectId) ?? `Subject #${sub.subjectId}`, subjectTotal: sub.total })));
  const traits = await traitsRecordFor(schoolId, studentId, termId, term.name);
  const cumulativeByPupil = await cumulativeForClass({
    schoolId, sessionId: term.sessionId, classId: enrolment.classId, currentTermId: termId,
    pupilIds: classEnrolments.map(row => row.studentId), subjectMap,
  });
  const cumulative = cumulativeByPupil.get(studentId) ?? null;
  const printable = buildPrintableCard({
    branding, student, termName: term.name, sessionName: session?.name ?? null,
    className: classRow?.name ?? `Class #${enrolment.classId}`,
    classTeacherName: classTeacher ? `${classTeacher.firstName} ${classTeacher.lastName}` : null,
    subjects: mine.subjects.map(sub => ({ ...sub, subject: subjectMap.get(sub.subjectId) ?? `Subject #${sub.subjectId}`, entries: sub.entries as any[] })),
    subjectPositions, gradeScales, average: mine.average, position, classSize: classEnrolments.length,
    attendance, publicationStatus: publication?.status ?? "draft",
    nextTermStartsOn: nextTerm ? String(nextTerm.startsOn).slice(0, 10) : null,
    traits, cumulative,
  });
  return { student, termId, termName: term.name, sessionName: session?.name ?? null, classId: enrolment.classId, className: printable.className, entries, subjects: mine.subjects.map(sub => ({ ...sub, subject: subjectMap.get(sub.subjectId) ?? `Subject #${sub.subjectId}` })), average: mine.average, cumulativeAverage: cumulative?.average ?? null, cumulative, cumulativePosition: cumulative?.position ?? null, position, classSize: classEnrolments.length, remark: remarkFor(mine.average), attendance, publicationStatus: publication?.status ?? "draft", locked: publication?.status === "published", printable };
}

/** Whole-class printable cards from the same readiness computation as one-click publishing. */
export async function getClassReportCards(schoolId: number, termId: number, classId: number) {
  const readiness = await resultsReadiness(schoolId, termId, classId);
  const db = await database();
  const term = (await db.select().from(academicTerms).where(and(eq(academicTerms.id, termId), eq(academicTerms.schoolId, schoolId))).limit(1))[0];
  if (!term) throw new Error("Term not found in this school.");
  const [branding, gradeScales, session, sessionTerms, classRow] = await Promise.all([
    reportCardBranding(schoolId), listGradeScales(schoolId),
    db.select().from(academicSessions).where(and(eq(academicSessions.id, term.sessionId), eq(academicSessions.schoolId, schoolId))).limit(1).then(rows => rows[0]),
    db.select().from(academicTerms).where(and(eq(academicTerms.schoolId, schoolId), eq(academicTerms.sessionId, term.sessionId))),
    db.select().from(classes).where(and(eq(classes.id, classId), eq(classes.schoolId, schoolId))).limit(1).then(rows => rows[0]),
  ]);
  const pupilIds = readiness.rows.map(r => r.studentId);
  const [studentRows, attendanceRows, subjectRows] = await Promise.all([
    pupilIds.length ? db.select().from(studentProfiles).where(and(eq(studentProfiles.schoolId, schoolId), inArray(studentProfiles.id, pupilIds))) : Promise.resolve([]),
    pupilIds.length ? db.select().from(attendanceRecords).where(and(eq(attendanceRecords.schoolId, schoolId), eq(attendanceRecords.classId, classId), inArray(attendanceRecords.studentId, pupilIds))) : Promise.resolve([]),
    db.select().from(subjects).where(eq(subjects.schoolId, schoolId)),
  ]);
  const studentMap = new Map(studentRows.map(s => [s.id, s]));
  const subjectMap = new Map(subjectRows.map(s => [s.id, s.name]));
  const termStart = String(term.startsOn).slice(0, 10);
  const termEnd = String(term.endsOn).slice(0, 10);
  const attendanceByPupil = attendanceSummary(attendanceRows
    .filter(r => { const day = String(r.attendanceDate).slice(0, 10); return day >= termStart && day <= termEnd; })
    .map(r => ({ studentId: r.studentId!, status: r.status })));
  const classTeacher = classRow?.classTeacherId
    ? (await db.select().from(staffProfiles).where(and(eq(staffProfiles.id, classRow.classTeacherId), eq(staffProfiles.schoolId, schoolId))).limit(1))[0]
    : undefined;
  const nextTerm = sessionTerms.filter(t => String(t.startsOn).slice(0, 10) > termEnd).sort((a, b) => String(a.startsOn).localeCompare(String(b.startsOn)))[0];
  const subjectPositionsByPupil = new Map<number, Map<number, number | null>>();
  const subjectIds = Array.from(new Set(readiness.rows.flatMap(r => r.subjects.map(s => s.subjectId))));
  for (const subjectId of subjectIds) {
    const positions = classPositions(readiness.rows.map(r => ({ studentId: r.studentId, average: r.subjects.find(s => s.subjectId === subjectId)?.total ?? null })));
    for (const row of readiness.rows) {
      const map = subjectPositionsByPupil.get(row.studentId) ?? new Map<number, number | null>();
      map.set(subjectId, positions.get(row.studentId) ?? null);
      subjectPositionsByPupil.set(row.studentId, map);
    }
  }
  const traitsRows = await opsList(schoolId, "report_remarks");
  const traitsByPupil = new Map<number, TraitsRecord>();
  for (const rec of traitsRows) {
    const record = normaliseTraitsPayload(rec.payload);
    if (!record || !pupilIds.includes(record.studentId)) continue;
    if (record.termId === termId || (!record.termId && record.termLabel === term.name)) {
      if (!traitsByPupil.has(record.studentId) || record.termId === termId) traitsByPupil.set(record.studentId, record);
    }
  }
  const cumulativeByPupil = await cumulativeForClass({
    schoolId, sessionId: term.sessionId, classId, currentTermId: termId,
    pupilIds, subjectMap,
  });
  const cards = readiness.rows.flatMap(row => {
    const student = studentMap.get(row.studentId);
    if (!student) return [];
    return [buildPrintableCard({
      branding, student, termName: readiness.termName, sessionName: session?.name ?? null, className: readiness.className,
      classTeacherName: classTeacher ? `${classTeacher.firstName} ${classTeacher.lastName}` : null,
      subjects: row.subjects.map(sub => ({ ...sub, subject: subjectMap.get(sub.subjectId) ?? `Subject #${sub.subjectId}`, entries: sub.entries as any[] })),
      subjectPositions: subjectPositionsByPupil.get(row.studentId) ?? new Map(), gradeScales,
      average: row.average, position: row.position, classSize: readiness.pupilCount,
      attendance: attendanceByPupil.get(row.studentId) ?? null, publicationStatus: readiness.publicationStatus,
      nextTermStartsOn: nextTerm ? String(nextTerm.startsOn).slice(0, 10) : null,
      traits: traitsByPupil.get(row.studentId) ?? null,
      cumulative: cumulativeByPupil.get(row.studentId) ?? null,
    })];
  });
  return {
    termId, termName: readiness.termName, classId, className: readiness.className,
    publicationStatus: readiness.publicationStatus, pupilCount: readiness.pupilCount,
    missingCount: readiness.missingCount, cards,
  };
}

export async function bulkRecordAttendance(input: { schoolId: number; classId: number; attendanceDate: string; recordedBy: number; rows: { studentId: number; status: "present" | "late" | "absent" | "excused"; note?: string }[] }) {
  const db = await database();
  const classRow = (await db.select().from(classes).where(and(eq(classes.id, input.classId), eq(classes.schoolId, input.schoolId))).limit(1))[0];
  if (!classRow) throw new Error("Class record was not found in this school.");
  const enrolled = await db.select().from(enrollments).where(and(eq(enrollments.schoolId, input.schoolId), eq(enrollments.classId, input.classId), eq(enrollments.status, "active")));
  const allowed = new Set(enrolled.map(e => e.studentId));
  for (const row of input.rows) if (!allowed.has(row.studentId)) throw new Error(`Student ${row.studentId} is not enrolled in this class.`);
  for (const row of input.rows) await recordAttendance({ schoolId: input.schoolId, attendeeType: "student", studentId: row.studentId, classId: input.classId, attendanceDate: asDate(input.attendanceDate), status: row.status, note: row.note, recordedBy: input.recordedBy });
  await recordSecurityAuditEvent({ schoolId: input.schoolId, actorUserId: input.recordedBy, eventType: "attendance_bulk_recorded", targetType: "class", targetId: input.classId, metadata: { date: input.attendanceDate, count: input.rows.length } });
  return { success: true, count: input.rows.length, absenceQueue: absenceQueue(input.rows.map(r => ({ ...r, date: input.attendanceDate })), input.attendanceDate) };
}

export async function bulkEnterScores(input: { schoolId: number; assessmentId: number; enteredBy: number; rows: { studentId: number; score: number; comment?: string }[] }) {
  const db = await database();
  const assessment = (await db.select().from(assessments).where(and(eq(assessments.id, input.assessmentId), eq(assessments.schoolId, input.schoolId))).limit(1))[0];
  if (!assessment) throw new Error("Assessment not found in this school.");
  if (assessment.status === "locked" || assessment.status === "published") throw new Error("Assessment is locked. Unlock through an audited correction first.");
  const publication = (await db.select().from(resultPublications).where(and(eq(resultPublications.schoolId, input.schoolId), eq(resultPublications.termId, assessment.termId), eq(resultPublications.classId, assessment.classId))).limit(1))[0];
  if (publication?.status === "published") throw new Error("Results are published and locked for this class term.");
  const enrolled = await db.select().from(enrollments).where(and(eq(enrollments.schoolId, input.schoolId), eq(enrollments.classId, assessment.classId), eq(enrollments.status, "active")));
  const check = validateBulkScores({ maximumScore: assessment.maximumScore, rows: input.rows, enrolledStudentIds: enrolled.map(e => e.studentId) });
  if (!check.ok) throw new Error(check.errors.join(" "));
  for (const row of input.rows) await db.insert(scores).values({ schoolId: input.schoolId, assessmentId: input.assessmentId, studentId: row.studentId, score: String(row.score), comment: row.comment ?? null, enteredBy: input.enteredBy }).onDuplicateKeyUpdate({ set: { score: String(row.score), comment: row.comment ?? null, enteredBy: input.enteredBy } });
  await recordSecurityAuditEvent({ schoolId: input.schoolId, actorUserId: input.enteredBy, eventType: "scores_bulk_entered", targetType: "assessment", targetId: input.assessmentId, metadata: { count: input.rows.length, classId: assessment.classId } });
  return { success: true, count: input.rows.length };
}

export async function classBroadsheet(schoolId: number, termId: number, classId: number) {
  const readiness = await resultsReadiness(schoolId, termId, classId);
  return { termId, classId, className: readiness.className, rows: readiness.rows };
}

export async function listFinanceData(schoolId: number) {
  const db = await database();
  const [fees, invoiceList, paymentList, bankAccountRows] = await Promise.all([
    db.select().from(feeStructures).where(eq(feeStructures.schoolId, schoolId)).orderBy(desc(feeStructures.createdAt)),
    db.select().from(invoices).where(eq(invoices.schoolId, schoolId)).orderBy(desc(invoices.createdAt)),
    db.select().from(payments).where(eq(payments.schoolId, schoolId)).orderBy(desc(payments.createdAt)),
    db.select().from(schoolBankAccounts).where(eq(schoolBankAccounts.schoolId, schoolId)).orderBy(desc(schoolBankAccounts.isPrimary), desc(schoolBankAccounts.updatedAt)),
  ]);
  const bankAccounts = bankAccountRows.map(account => ({ id: account.id, bankName: account.bankName, accountName: account.accountName, accountNumberMasked: `••••••${account.accountNumberLast4}`, accountType: account.accountType, status: account.status, isPrimary: account.isPrimary, paymentReferenceGuidance: account.paymentReferenceGuidance, updatedAt: account.updatedAt }));
  return { feeStructures: fees, invoices: invoiceList, payments: paymentList, bankAccounts };
}

export async function createSchoolBankAccount(input: { schoolId: number; bankName: string; accountName: string; accountNumber: string; accountType: "current" | "savings" | "corporate" | "other"; status: "draft" | "active"; isPrimary: boolean; paymentReferenceGuidance?: string; configuredBy: number }) {
  const db = await database();
  const accountNumber = normaliseNigerianBankAccountNumber(input.accountNumber);
  const effectivePrimary = input.isPrimary && input.status === "active";
  if (effectivePrimary) await db.update(schoolBankAccounts).set({ isPrimary: false }).where(eq(schoolBankAccounts.schoolId, input.schoolId));
  const created = await db.insert(schoolBankAccounts).values({ schoolId: input.schoolId, bankName: input.bankName.trim(), accountName: input.accountName.trim(), encryptedAccountNumber: sealBankAccountNumber(accountNumber), accountNumberLast4: accountNumber.slice(-4), accountType: input.accountType, status: input.status, isPrimary: effectivePrimary, paymentReferenceGuidance: input.paymentReferenceGuidance?.trim() || null, configuredBy: input.configuredBy });
  const bankAccountId = Number(created[0].insertId);
  await recordSecurityAuditEvent({ schoolId: input.schoolId, actorUserId: input.configuredBy, eventType: "school_bank_account_created", targetType: "school_bank_account", targetId: bankAccountId, metadata: { bankName: input.bankName.trim(), accountType: input.accountType, status: input.status, isPrimary: input.isPrimary, accountNumberState: "encrypted" } });
  return { bankAccountId, accountNumberMasked: maskBankAccountNumber(accountNumber) };
}

export async function updateSchoolBankAccountStatus(input: { schoolId: number; bankAccountId: number; status: "active" | "archived"; isPrimary?: boolean; configuredBy: number }) {
  const db = await database();
  const account = (await db.select().from(schoolBankAccounts).where(and(eq(schoolBankAccounts.id, input.bankAccountId), eq(schoolBankAccounts.schoolId, input.schoolId))).limit(1))[0];
  if (!account) throw new Error("Bank account not found.");
  const isPrimary = input.status === "active" && input.isPrimary === true;
  if (isPrimary) await db.update(schoolBankAccounts).set({ isPrimary: false }).where(eq(schoolBankAccounts.schoolId, input.schoolId));
  await db.update(schoolBankAccounts).set({ status: input.status, isPrimary: isPrimary || (input.status === "archived" ? false : account.isPrimary) }).where(and(eq(schoolBankAccounts.id, input.bankAccountId), eq(schoolBankAccounts.schoolId, input.schoolId)));
  await recordSecurityAuditEvent({ schoolId: input.schoolId, actorUserId: input.configuredBy, eventType: "school_bank_account_status_updated", targetType: "school_bank_account", targetId: input.bankAccountId, metadata: { status: input.status, isPrimary } });
  return { success: true };
}

export async function createFeeStructure(input: Record<string, unknown>) {
  assertMoneyAmount(Number(input.amount), "Fee amount");
  const db = await database(); const schoolId = Number(input.schoolId);
  if (input.termId) { const term = (await db.select({ id: academicTerms.id }).from(academicTerms).where(and(eq(academicTerms.id, Number(input.termId)), eq(academicTerms.schoolId, schoolId))).limit(1))[0]; if (!term) throw new Error("Term was not found in this school."); }
  if (input.classId) { const classRow = (await db.select({ id: classes.id }).from(classes).where(and(eq(classes.id, Number(input.classId)), eq(classes.schoolId, schoolId))).limit(1))[0]; if (!classRow) throw new Error("Class was not found in this school."); }
  return db.insert(feeStructures).values({ ...input, amount: String(input.amount), status: "active" } as typeof feeStructures.$inferInsert);
}
export async function createInvoice(input: { schoolId: number; studentId: number; termId?: number; issueDate: string; dueDate?: string; lineItems: { description: string; quantity: number; unitAmount: number; feeStructureId?: number }[]; discount?: number; note?: string; createdBy: number }) {
  for (const item of input.lineItems) { if (!Number.isInteger(item.quantity) || item.quantity < 1) throw new Error("Invoice quantity must be a whole number."); if (item.unitAmount !== 0) assertMoneyAmount(item.unitAmount, "Invoice unit amount"); }
  if (input.discount) assertMoneyAmount(input.discount, "Discount");
  const db = await database();
  const student = (await db.select({ id: studentProfiles.id }).from(studentProfiles).where(and(eq(studentProfiles.id, input.studentId), eq(studentProfiles.schoolId, input.schoolId))).limit(1))[0];
  if (!student) throw new Error("Student record was not found in this school.");
  if (input.termId) { const term = (await db.select({ id: academicTerms.id }).from(academicTerms).where(and(eq(academicTerms.id, input.termId), eq(academicTerms.schoolId, input.schoolId))).limit(1))[0]; if (!term) throw new Error("Term was not found in this school."); }
  for (const item of input.lineItems) if (item.feeStructureId) { const fee = (await db.select({ id: feeStructures.id }).from(feeStructures).where(and(eq(feeStructures.id, item.feeStructureId), eq(feeStructures.schoolId, input.schoolId))).limit(1))[0]; if (!fee) throw new Error("Fee structure was not found in this school."); }
  const subtotal = input.lineItems.reduce((sum, item) => sum + item.quantity * item.unitAmount, 0);
  const discount = Math.min(input.discount ?? 0, subtotal);
  const total = Math.max(0, subtotal - discount);
  const created = await db.insert(invoices).values({ schoolId: input.schoolId, studentId: input.studentId, termId: input.termId, invoiceNo: makeNumber("INV"), issueDate: asDate(input.issueDate)!, dueDate: asDate(input.dueDate), subtotal: String(subtotal), discount: String(discount), total: String(total), amountPaid: "0", status: total === 0 ? "paid" : "issued", note: input.note, createdBy: input.createdBy });
  const invoiceId = Number(created[0].insertId);
  await db.insert(invoiceLineItems).values(input.lineItems.map(item => ({ invoiceId, feeStructureId: item.feeStructureId, description: item.description, quantity: item.quantity, unitAmount: String(item.unitAmount), lineTotal: String(item.quantity * item.unitAmount) })));
  return { invoiceId };
}
export async function recordPayment(input: { schoolId: number; invoiceId: number; amount: number; paidOn: string; method: "cash" | "bank_transfer" | "card" | "pos" | "cheque" | "other"; reference?: string; note?: string; recordedBy: number }) {
  assertMoneyAmount(input.amount, "Payment amount");
  const db = await database();
  if (input.reference?.trim()) {
    const dup = (await db.select({ id: payments.id }).from(payments).where(and(eq(payments.schoolId, input.schoolId), eq(payments.reference, input.reference.trim()))).limit(1))[0];
    if (dup) throw new Error("This payment reference already exists. Do not post it twice.");
  }
  const invoice = (await db.select().from(invoices).where(and(eq(invoices.id, input.invoiceId), eq(invoices.schoolId, input.schoolId))).limit(1))[0];
  if (!invoice) throw new Error("Invoice not found.");
  if (invoice.status === "void" || invoice.status === "draft" || invoice.status === "paid") throw new Error(`Payments cannot be recorded on a ${invoice.status} invoice.`);
  const currentPaid = Number(invoice.amountPaid);
  const newPaid = currentPaid + input.amount;
  const total = Number(invoice.total);
  if (newPaid > total + 0.009) throw new Error("Payment exceeds the outstanding balance.");
  const updated = await db.update(invoices).set({ amountPaid: newPaid.toFixed(2), status: newPaid >= total ? "paid" : "partial" }).where(and(eq(invoices.id, input.invoiceId), eq(invoices.schoolId, input.schoolId), eq(invoices.amountPaid, invoice.amountPaid)));
  if (Number((updated as any)[0]?.affectedRows ?? 0) !== 1) throw new Error("Invoice balance changed while recording. Refresh and retry once.");
  await db.insert(payments).values({ schoolId: input.schoolId, invoiceId: input.invoiceId, receiptNo: makeNumber("RCT"), amount: input.amount.toFixed(2), paidOn: asDate(input.paidOn)!, method: input.method, reference: input.reference?.trim() || null, note: input.note, recordedBy: input.recordedBy });
  return { success: true, outstanding: Math.max(0, total - newPaid) };
}

export async function bulkCreateInvoices(input: { schoolId: number; classId: number; termId: number; feeStructureIds: number[]; issueDate: string; dueDate?: string; createdBy: number; previewOnly?: boolean }) {
  const db = await database();
  const [classRow, term] = await Promise.all([
    db.select().from(classes).where(and(eq(classes.id, input.classId), eq(classes.schoolId, input.schoolId))).limit(1),
    db.select().from(academicTerms).where(and(eq(academicTerms.id, input.termId), eq(academicTerms.schoolId, input.schoolId))).limit(1),
  ]);
  if (!classRow[0] || !term[0]) throw new Error("Class and term must belong to this school.");
  const fees = await db.select().from(feeStructures).where(and(eq(feeStructures.schoolId, input.schoolId), inArray(feeStructures.id, input.feeStructureIds), eq(feeStructures.status, "active")));
  if (fees.length !== new Set(input.feeStructureIds).size) throw new Error("Every fee structure must be active in this school.");
  for (const fee of fees) {
    if (fee.termId && fee.termId !== input.termId) throw new Error(`Fee ${fee.name} belongs to another term.`);
    if (fee.classId && fee.classId !== input.classId) throw new Error(`Fee ${fee.name} belongs to another class.`);
  }
  const enrolled = await db.select().from(enrollments).where(and(eq(enrollments.schoolId, input.schoolId), eq(enrollments.classId, input.classId), eq(enrollments.sessionId, term[0].sessionId), eq(enrollments.status, "active")));
  const existing = await db.select().from(invoices).where(and(eq(invoices.schoolId, input.schoolId), eq(invoices.termId, input.termId)));
  const existingItems = existing.length ? await db.select().from(invoiceLineItems).where(inArray(invoiceLineItems.invoiceId, existing.map(i => i.id))) : [];
  const liveExisting = existing.filter(inv => inv.status !== "void");
  const plan = enrolled.map(e => {
    const billedFeeIds = new Set(existingItems.filter(item => item.feeStructureId && liveExisting.some(inv => inv.id === item.invoiceId && inv.studentId === e.studentId)).map(item => item.feeStructureId));
    const missingFees = fees.filter(f => !billedFeeIds.has(f.id));
    return { studentId: e.studentId, skip: missingFees.length === 0, total: missingFees.reduce((sum, f) => sum + Number(f.amount), 0), missingFeeIds: missingFees.map(f => f.id) };
  });
  if (input.previewOnly) return { preview: true, created: 0, skipped: plan.filter(p => p.skip).length, plan };
  const createdIds: number[] = [];
  for (const row of plan.filter(p => !p.skip)) {
    const result = await createInvoice({ schoolId: input.schoolId, studentId: row.studentId, termId: input.termId, issueDate: input.issueDate, dueDate: input.dueDate, createdBy: input.createdBy, lineItems: fees.filter(f => row.missingFeeIds.includes(f.id)).map(f => ({ description: f.name, quantity: 1, unitAmount: Number(f.amount), feeStructureId: f.id })) });
    createdIds.push(result.invoiceId);
  }
  await recordSecurityAuditEvent({ schoolId: input.schoolId, actorUserId: input.createdBy, eventType: "invoices_bulk_created", targetType: "class", targetId: input.classId, metadata: { termId: input.termId, created: createdIds.length, skipped: plan.filter(p => p.skip).length } });
  return { preview: false, created: createdIds.length, skipped: plan.filter(p => p.skip).length, invoiceIds: createdIds, plan };
}

export async function recordFamilyPayment(input: { schoolId: number; guardianId: number; amount: number; paidOn: string; method: "cash" | "bank_transfer" | "card" | "pos" | "cheque" | "other"; reference?: string; recordedBy: number }) {
  assertMoneyAmount(input.amount, "Family payment amount");
  const db = await database();
  const guardian = (await db.select().from(guardians).where(and(eq(guardians.id, input.guardianId), eq(guardians.schoolId, input.schoolId))).limit(1))[0];
  if (!guardian) throw new Error("Guardian not found in this school.");
  if (input.reference) {
    const dup = (await db.select().from(payments).where(and(eq(payments.schoolId, input.schoolId), eq(payments.reference, input.reference.trim()))).limit(1))[0];
    if (dup) throw new Error("This payment reference already exists. Park it as a reconciliation exception, do not post twice.");
  }
  const links = await db.select().from(studentGuardians).where(eq(studentGuardians.guardianId, input.guardianId));
  const studentIds = links.map(l => l.studentId);
  const students = studentIds.length ? await db.select().from(studentProfiles).where(and(eq(studentProfiles.schoolId, input.schoolId), inArray(studentProfiles.id, studentIds))) : [];
  const allowed = new Set(students.map(s => s.id));
  const open = allowed.size ? await db.select().from(invoices).where(and(eq(invoices.schoolId, input.schoolId), inArray(invoices.studentId, Array.from(allowed)))) : [];
  const plan = allocateFamilyPayment(open.map(i => ({ id: i.id, studentId: i.studentId, total: Number(i.total), amountPaid: Number(i.amountPaid), dueDate: i.dueDate ? String(i.dueDate).slice(0, 10) : null, status: i.status })), input.amount);
  if (!plan.allocations.length) {
    await opsPut({ schoolId: input.schoolId, actorUserId: input.recordedBy, kind: "fee_account", recordId: `family-credit-${input.guardianId}-${Date.now()}`, payload: { guardianId: input.guardianId, creditAmount: input.amount, reference: input.reference?.trim() || null, status: "unallocated_credit", paidOn: input.paidOn, method: input.method } });
    throw new Error("No open sibling invoice to allocate. The full amount was recorded as unallocated family credit for reconciliation.");
  }
  const receipts: string[] = [];
  for (const alloc of plan.allocations) {
    const receiptNo = makeNumber("RCT"); receipts.push(receiptNo);
    await db.insert(payments).values({ schoolId: input.schoolId, invoiceId: alloc.invoiceId, receiptNo, amount: String(alloc.amount), paidOn: asDate(input.paidOn)!, method: input.method, reference: input.reference?.trim() || null, note: `Family allocation via guardian ${input.guardianId}`, recordedBy: input.recordedBy });
    const inv = open.find(i => i.id === alloc.invoiceId)!;
    await db.update(invoices).set({ amountPaid: String(alloc.newPaid), status: alloc.settled ? "paid" : "partial" }).where(and(eq(invoices.id, alloc.invoiceId), eq(invoices.schoolId, input.schoolId)));
    void inv;
  }
  if (plan.unallocated > 0) await opsPut({ schoolId: input.schoolId, actorUserId: input.recordedBy, kind: "fee_account", recordId: `family-credit-${input.guardianId}-${Date.now()}`, payload: { guardianId: input.guardianId, creditAmount: plan.unallocated, reference: input.reference?.trim() || null, status: "unallocated_credit", paidOn: input.paidOn, method: input.method } });
  await recordSecurityAuditEvent({ schoolId: input.schoolId, actorUserId: input.recordedBy, eventType: "family_payment_allocated", targetType: "guardian", targetId: input.guardianId, metadata: { allocations: plan.allocations.length, unallocated: plan.unallocated, method: input.method } });
  return { allocations: plan.allocations, unallocated: plan.unallocated, exception: plan.exception, receipts };
}

export async function reconciliationPreview(schoolId: number, transfers: { reference: string; amount: number }[]) {
  const db = await database();
  const open = await db.select().from(invoices).where(eq(invoices.schoolId, schoolId));
  const students = await db.select().from(studentProfiles).where(eq(studentProfiles.schoolId, schoolId));
  const admission = new Map(students.map(s => [s.id, s.admissionNo]));
  const expected = open.flatMap(i => [{ reference: i.invoiceNo, invoiceId: i.id, amount: Number(i.total) - Number(i.amountPaid) }, { reference: admission.get(i.studentId) ?? "", invoiceId: i.id, amount: Number(i.total) - Number(i.amountPaid) }]).filter(e => e.reference && e.amount > 0);
  const prior = await db.select().from(payments).where(eq(payments.schoolId, schoolId));
  const priorRefs = new Set(prior.map(p => (p.reference ?? "").trim().toUpperCase()).filter(Boolean));
  const result = reconcileTransfers({ transfers, expected });
  const exceptions = [...(result.exceptions as any[]), ...transfers.filter(t => priorRefs.has(t.reference.trim().toUpperCase())).map(t => ({ ...t, reason: "already_posted_reference" }))];
  return { matched: result.matched, exceptions, note: "Preview only. Ambiguous transfers stay exceptions until a person allocates them." };
}

export async function pickupRegister(schoolId: number, studentId: number) {
  const db = await database();
  const student = (await db.select().from(studentProfiles).where(and(eq(studentProfiles.id, studentId), eq(studentProfiles.schoolId, schoolId))).limit(1))[0];
  if (!student) throw new Error("Student not found in this school.");
  const links = await db.select().from(studentGuardians).where(eq(studentGuardians.studentId, studentId));
  const rows = links.length ? await db.select().from(guardians).where(and(eq(guardians.schoolId, schoolId), inArray(guardians.id, links.map(l => l.guardianId)))) : [];
  return { student: { id: student.id, name: `${student.firstName} ${student.lastName}`, admissionNo: student.admissionNo }, approved: rows.map(g => ({ guardianId: g.id, name: `${g.firstName} ${g.lastName}`, relationship: g.relationship, isPrimary: links.find(l => l.guardianId === g.id)?.isPrimary ?? false })) };
}

export async function recordPickupRelease(input: { schoolId: number; studentId: number; guardianId?: number; guardianApprovedChange?: boolean; actorUserId: number; note?: string }) {
  const register = await pickupRegister(input.schoolId, input.studentId);
  const approved = register.approved.map(g => ({ studentId: input.studentId, personName: g.name, codeHash: String(g.guardianId), active: true }));
  const decision = pickupDecision({ studentId: input.studentId, approved, presentedCodeHash: String(input.guardianId ?? ""), guardianApprovedChange: input.guardianApprovedChange });
  await recordSecurityAuditEvent({ schoolId: input.schoolId, actorUserId: input.actorUserId, eventType: decision.release ? "child_released" : "child_release_held", targetType: "student", targetId: input.studentId, metadata: { reason: decision.reason, guardianId: input.guardianId ?? 0 } });
  return { ...decision, register };
}

export async function queueParentMessage(input: { schoolId: number; guardianId: number; kind: "transactional" | "marketing"; subject: string; body: string; consentTransactional: boolean; consentMarketing: boolean; optedOut?: boolean; createdBy: number }) {
  const db = await database();
  const guardian = (await db.select().from(guardians).where(and(eq(guardians.id, input.guardianId), eq(guardians.schoolId, input.schoolId))).limit(1))[0];
  if (!guardian) throw new Error("Guardian not found in this school.");
  const eligibility = parentQueueEligibility({ guardianVerified: Boolean(guardian.phone || guardian.email), consentTransactional: input.consentTransactional, consentMarketing: input.consentMarketing, kind: input.kind, optedOut: Boolean(input.optedOut) });
  if (!eligibility.queue) throw new Error(`Parent message not queued: ${eligibility.reason}.`);
  const created = await db.insert(messageLogs).values({ schoolId: input.schoolId, channel: "whatsapp", audience: "guardians", subject: input.subject.slice(0, 255), body: input.body, recipientCount: 1, status: "queued", createdBy: input.createdBy });
  await recordSecurityAuditEvent({ schoolId: input.schoolId, actorUserId: input.createdBy, eventType: "parent_message_queued_manual", targetType: "guardian", targetId: input.guardianId, metadata: { kind: input.kind, manualSend: true } });
  return { queued: true, messageId: Number(created[0].insertId), sending: "manual_only_until_provider_proof" };
}

export async function proprietorMorning(schoolId: number) {
  const db = await database();
  const today = new Date().toISOString().slice(0, 10);
  const [invoiceRows, attendanceRows, applications, queued] = await Promise.all([
    db.select().from(invoices).where(eq(invoices.schoolId, schoolId)),
    db.select().from(attendanceRecords).where(eq(attendanceRecords.schoolId, schoolId)),
    db.select().from(admissionsApplications).where(eq(admissionsApplications.schoolId, schoolId)),
    db.select().from(messageLogs).where(and(eq(messageLogs.schoolId, schoolId), eq(messageLogs.status, "queued"))),
  ]);
  const invoiced = invoiceRows.reduce((s, i) => s + Number(i.total), 0);
  const collected = invoiceRows.reduce((s, i) => s + Number(i.amountPaid), 0);
  const ageing = arrearsAgeing(invoiceRows.map(i => ({ id: i.id, studentId: i.studentId, total: Number(i.total), amountPaid: Number(i.amountPaid), dueDate: i.dueDate ? String(i.dueDate).slice(0, 10) : null, status: i.status })), today);
  const absent = absenceQueue(attendanceRows.filter(r => r.studentId).map(r => ({ studentId: r.studentId!, status: r.status, date: String(r.attendanceDate).slice(0, 10) })), today);
  const funnel = admissionsFunnel(applications.map(a => ({ status: a.status })));
  const collectionRate = invoiced ? Number(((collected / invoiced) * 100).toFixed(2)) : 0;
  return { today, collectionRate, invoiced, collected, ageing, absentToday: absent.length, repeatAbsence: absent.filter(a => a.priority === "high").length, parentQueueOpen: queued.length, funnel, decisions: morningIntelligence({ collectionRate, arrearsOver30: Number(ageing.days31to60) + Number(ageing.over60), absentToday: absent.length, repeatAbsence: absent.filter(a => a.priority === "high").length, pickupExceptions: 0, parentQueueOpen: queued.length, admissionsAwaitingReview: Number(funnel.counts.submitted) + Number(funnel.counts.under_review) }) };
}

// Trust pack backup tables. Every row is school scoped; the two link tables
// without a schoolId are joined back to this school's pupils and invoices.
// Secrets are never selected: no provider credentials, no bank account
// numbers, no sign in links, no sessions.
async function schoolBackupTables(schoolId: number, countsOnly = false) {
  const db = await database();
  const scoped = [
    ["sessions", "Academic sessions", academicSessions],
    ["terms", "Academic terms", academicTerms],
    ["departments", "Departments", departments],
    ["staff", "Staff profiles", staffProfiles],
    ["guardians", "Guardians", guardians],
    ["students", "Pupils", studentProfiles],
    ["classes", "Classes", classes],
    ["subjects", "Subjects", subjects],
    ["classSubjects", "Class subjects", classSubjects],
    ["enrollments", "Enrolments", enrollments],
    ["timetable", "Timetable entries", timetableEntries],
    ["attendance", "Attendance records", attendanceRecords],
    ["assessments", "Assessments", assessments],
    ["scores", "Scores", scores],
    ["resultPublications", "Result publications", resultPublications],
    ["feeStructures", "Fee structures", feeStructures],
    ["invoices", "Invoices", invoices],
    ["payments", "Payments", payments],
    ["announcements", "Announcements", announcements],
    ["messageLogs", "Message logs", messageLogs],
    ["admissions", "Admissions applications", admissionsApplications],
    ["memberships", "School memberships and roles", schoolMemberships],
    ["auditEvents", "Audit trail", securityAuditEvents],
  ] as const;
  const [schoolRows, scopedRows, guardianLinks, invoiceLines] = await Promise.all([
    db.select({ id: schools.id, name: schools.name }).from(schools).where(eq(schools.id, schoolId)).limit(1),
    Promise.all(scoped.map(([, , table]) => countsOnly ? db.select({ id: (table as any).id }).from(table as any).where(eq((table as any).schoolId, schoolId)) : db.select().from(table as any).where(eq((table as any).schoolId, schoolId)))),
    db.select({ id: studentGuardians.id, studentId: studentGuardians.studentId, guardianId: studentGuardians.guardianId, isPrimary: studentGuardians.isPrimary, createdAt: studentGuardians.createdAt })
      .from(studentGuardians)
      .innerJoin(studentProfiles, eq(studentGuardians.studentId, studentProfiles.id))
      .innerJoin(guardians, eq(studentGuardians.guardianId, guardians.id))
      .where(and(eq(studentProfiles.schoolId, schoolId), eq(guardians.schoolId, schoolId))),
    db.select({ id: invoiceLineItems.id, invoiceId: invoiceLineItems.invoiceId, feeStructureId: invoiceLineItems.feeStructureId, description: invoiceLineItems.description, quantity: invoiceLineItems.quantity, unitAmount: invoiceLineItems.unitAmount, lineTotal: invoiceLineItems.lineTotal })
      .from(invoiceLineItems)
      .innerJoin(invoices, eq(invoiceLineItems.invoiceId, invoices.id))
      .where(eq(invoices.schoolId, schoolId)),
  ]);
  const tables: Record<string, unknown[]> = {};
  const manifest: { key: string; label: string; records: number }[] = scoped.map(([key, label], index) => {
    tables[key] = stripSensitiveBackupFields(scopedRows[index] as unknown[]);
    return { key, label, records: (scopedRows[index] as unknown[]).length };
  });
  tables.studentGuardians = stripSensitiveBackupFields(guardianLinks);
  manifest.push({ key: "studentGuardians", label: "Pupil guardian links", records: guardianLinks.length });
  tables.invoiceLineItems = stripSensitiveBackupFields(invoiceLines);
  manifest.push({ key: "invoiceLineItems", label: "Invoice line items", records: invoiceLines.length });
  return { schoolName: schoolRows[0]?.name ?? "School", tables, manifest };
}

export async function exportSchoolData(schoolId: number, actorUserId: number) {
  const exportedAt = new Date().toISOString();
  const { schoolName, tables, manifest } = await schoolBackupTables(schoolId);
  const summary = backupManifestSummary(manifest);
  const checksum = createHash("sha256").update(canonicalJson(tables)).digest("hex");
  await recordSecurityAuditEvent({ schoolId, actorUserId, eventType: "school_data_exported", targetType: "school", targetId: schoolId, metadata: { tables: summary.tables, totalRecords: summary.totalRecords, checksum: checksum.slice(0, 16) } });
  return {
    format: "nsos-school-backup",
    version: 1,
    exportedAt,
    schoolId,
    schoolName,
    fileName: backupFileName(schoolName, exportedAt),
    manifest,
    summary,
    checksum,
    tables,
    // Backwards compatible top level keys for older callers.
    students: tables.students,
    guardians: tables.guardians,
    classes: tables.classes,
    invoices: tables.invoices,
    payments: tables.payments,
    attendance: tables.attendance,
    assessments: tables.assessments,
    scores: tables.scores,
    note: "Keep this file somewhere safe. It holds pupil, guardian, fee and score records. It never holds passwords, provider credentials or bank account numbers. This export does not delete anything.",
    deletion: "Deletion and retention requests require owner confirmation and legal review. This export does not delete anything.",
  };
}

/** Trust pack overview: backup freshness, audit trail with names, roles. Owner and admin routes only. */
export async function trustPackOverview(schoolId: number) {
  const db = await database();
  const [schoolRows, auditRows, membershipRows, lastExportRows] = await Promise.all([
    db.select({ name: schools.name }).from(schools).where(eq(schools.id, schoolId)).limit(1),
    db.select().from(securityAuditEvents).where(eq(securityAuditEvents.schoolId, schoolId)).orderBy(desc(securityAuditEvents.occurredAt)).limit(200),
    db.select().from(schoolMemberships).where(eq(schoolMemberships.schoolId, schoolId)),
    db.select({ occurredAt: securityAuditEvents.occurredAt }).from(securityAuditEvents)
      .where(and(eq(securityAuditEvents.schoolId, schoolId), eq(securityAuditEvents.eventType, "school_data_exported")))
      .orderBy(desc(securityAuditEvents.occurredAt)).limit(1),
  ]);
  const userIds = Array.from(new Set([...membershipRows.map(m => m.userId), ...auditRows.map(a => a.actorUserId).filter((id): id is number => Boolean(id))]));
  const userRows = userIds.length
    ? await db.select({ id: users.id, name: users.name, email: users.email }).from(users).where(inArray(users.id, userIds))
    : [];
  const userById = new Map(userRows.map(u => [u.id, u]));
  const sevenDaysAgo = Date.now() - 7 * 24 * 3_600_000;
  const recent = auditRows.filter(row => row.occurredAt.getTime() >= sevenDaysAgo);
  const { manifest } = await schoolBackupTables(schoolId, true);
  return {
    schoolName: schoolRows[0]?.name ?? "School",
    backup: backupFreshness(lastExportRows[0]?.occurredAt ?? null),
    manifest,
    manifestSummary: backupManifestSummary(manifest),
    audit: {
      totalShown: auditRows.length,
      last7Days: recent.length,
      categoryCounts7Days: auditCategoryCounts(recent),
      events: auditRows.slice(0, 100).map(row => ({
        id: row.id,
        eventType: row.eventType,
        label: auditEventLabel(row.eventType),
        category: auditCategory(row.eventType),
        targetType: row.targetType,
        targetId: row.targetId,
        actorName: row.actorUserId ? (userById.get(row.actorUserId)?.name ?? "School user") : "System",
        metadata: row.metadata,
        occurredAt: row.occurredAt.toISOString(),
      })),
    },
    people: membershipRows
      .map(m => ({ userId: m.userId, name: userById.get(m.userId)?.name ?? "School user", email: userById.get(m.userId)?.email ?? null, role: m.role, status: m.status }))
      .sort((a, b) => a.role.localeCompare(b.role) || a.name.localeCompare(b.name)),
    roleRows: TRUST_ROLE_ROWS,
  };
}

// Backup restore, owner only at the router. Validation, preview and dry run
// never write school records. Destructive restore stays gated until a
// scheduled restore window with a verified rollback file kept outside
// NSOS. A rollback snapshot record is created before any restore
// request can be recorded, and no live record is deleted here.
export async function backupRestoreOverview(schoolId: number) {
  const db = await database();
  const [schoolRows, historyRows, snapshots] = await Promise.all([
    db.select({ name: schools.name }).from(schools).where(eq(schools.id, schoolId)).limit(1),
    db.select({ eventType: securityAuditEvents.eventType, metadata: securityAuditEvents.metadata, occurredAt: securityAuditEvents.occurredAt })
      .from(securityAuditEvents)
      .where(and(eq(securityAuditEvents.schoolId, schoolId), inArray(securityAuditEvents.eventType, ["school_data_exported", "backup_snapshot_created", "backup_restore_validated", "backup_restore_dry_run", "backup_restore_requested"])))
      .orderBy(desc(securityAuditEvents.occurredAt)).limit(30),
    opsList(schoolId, "backup_snapshot"),
  ]);
  const { manifest } = await schoolBackupTables(schoolId, true);
  return {
    schoolName: schoolRows[0]?.name ?? "School",
    manifest,
    manifestSummary: backupManifestSummary(manifest),
    history: historyRows.map(row => ({ eventType: row.eventType, metadata: row.metadata, occurredAt: row.occurredAt.toISOString() })),
    snapshots: snapshots.map(row => ({ recordId: row.recordId, ...row.payload, updatedAt: row.updatedAt })),
    note: "Manual backup only. NSOS does not claim automatic cloud backup here. Keep backup files outside this phone or computer.",
  };
}

export async function createBackupSnapshot(schoolId: number, actorUserId: number, reason: "manual" | "rollback" = "manual") {
  const backup = await exportSchoolData(schoolId, actorUserId);
  const recordId = `${reason}-${Date.now()}`;
  await opsPut({ schoolId, actorUserId, kind: "backup_snapshot", recordId, payload: {
    status: reason === "rollback" ? "rollback_snapshot" : "snapshot_created",
    reason, fileName: backup.fileName, exportedAt: backup.exportedAt,
    checksum: backup.checksum.slice(0, 16), tables: backup.summary.tables,
    totalRecords: backup.summary.totalRecords,
  } });
  await recordSecurityAuditEvent({ schoolId, actorUserId, eventType: "backup_snapshot_created", targetType: "school", targetId: schoolId, metadata: { reason, totalRecords: backup.summary.totalRecords, checksum: backup.checksum.slice(0, 16) } });
  return { recordId, backup };
}

async function validateRestoreFile(schoolId: number, backup: BackupFileShape) {
  const { schoolName, manifest } = await schoolBackupTables(schoolId, true);
  const tables = backup && typeof backup === "object" ? (backup as BackupFileShape).tables : null;
  const computedChecksum = createHash("sha256").update(canonicalJson(tables ?? null)).digest("hex");
  return validateBackupRestore({ backup, expectedSchoolId: schoolId, expectedSchoolName: schoolName, computedChecksum, currentManifest: manifest });
}

export async function dryRunBackupRestore(schoolId: number, actorUserId: number, backup: BackupFileShape) {
  const validation = await validateRestoreFile(schoolId, backup);
  await recordSecurityAuditEvent({ schoolId, actorUserId, eventType: "backup_restore_dry_run", targetType: "school", targetId: schoolId, metadata: { ok: validation.ok, errors: validation.errors.length, totalIncoming: validation.totalIncoming, totalCurrent: validation.totalCurrent } });
  return { ...validation, dryRun: true as const, recordsChanged: 0 };
}

export async function requestBackupRestore(schoolId: number, actorUserId: number, backup: BackupFileShape, confirmation: string) {
  const validation = await validateRestoreFile(schoolId, backup);
  if (!validation.ok) throw new Error(validation.errors[0] ?? "Backup file did not pass validation.");
  const { schoolName } = await schoolBackupTables(schoolId, true);
  if (!restoreConfirmationOk(confirmation, schoolName)) throw new Error("Type the exact school name to confirm.");
  const rollback = await createBackupSnapshot(schoolId, actorUserId, "rollback");
  const recordId = `restore-${Date.now()}`;
  await opsPut({ schoolId, actorUserId, kind: "backup_restore", recordId, payload: {
    status: "gated_waiting_restore_window", rollbackRecordId: rollback.recordId,
    incomingRecords: validation.totalIncoming, currentRecords: validation.totalCurrent,
    checksumOk: validation.checksumOk, recordsChanged: 0,
  } });
  await recordSecurityAuditEvent({ schoolId, actorUserId, eventType: "backup_restore_requested", targetType: "school", targetId: schoolId, metadata: { rollbackRecordId: rollback.recordId, totalIncoming: validation.totalIncoming, recordsChanged: 0 } });
  return { validation, rollbackRecordId: rollback.recordId, rollbackBackup: rollback.backup, recordsChanged: 0, gate: validation.destructiveGate };
}


type CashAssuranceCaseStatus = "open" | "contact_due" | "awaiting_promise" | "payment_under_review" | "disputed" | "escalated" | "settled" | "closed";
type CashAssurancePriority = "low" | "normal" | "high" | "urgent";

function isActiveCashAssuranceCase(status: CashAssuranceCaseStatus) {
  return status !== "settled" && status !== "closed";
}

function invoiceOutstanding(invoice: { total: string | number; amountPaid: string | number }) {
  return Math.max(0, Number(invoice.total) - Number(invoice.amountPaid));
}

async function getCashAssuranceCaseOrThrow(schoolId: number, caseId: number) {
  const item = (await (await database()).select().from(cashAssuranceCases).where(and(eq(cashAssuranceCases.id, caseId), eq(cashAssuranceCases.schoolId, schoolId))).limit(1))[0];
  if (!item) throw new Error("Cash Assurance case not found.");
  return item;
}

async function addCashAssuranceEvent(input: { schoolId: number; caseId: number; eventType: string; actorUserId?: number; actorType?: "user" | "guardian" | "system"; note?: string }) {
  await (await database()).insert(cashAssuranceEvents).values({ schoolId: input.schoolId, caseId: input.caseId, eventType: input.eventType.slice(0, 96), actorType: input.actorType ?? "user", actorUserId: input.actorUserId ?? null, note: input.note?.slice(0, 2000) ?? null });
}

export async function listCashAssuranceData(schoolId: number) {
  const db = await database();
  const [invoiceRows, caseRows, evidenceRows, promiseRows, eventRows, students, enrollmentRows, classRows, guardianRows] = await Promise.all([
    db.select().from(invoices).where(eq(invoices.schoolId, schoolId)).orderBy(desc(invoices.updatedAt)),
    db.select().from(cashAssuranceCases).where(eq(cashAssuranceCases.schoolId, schoolId)).orderBy(desc(cashAssuranceCases.updatedAt)),
    db.select().from(paymentEvidence).where(eq(paymentEvidence.schoolId, schoolId)).orderBy(desc(paymentEvidence.createdAt)),
    db.select().from(paymentPromises).where(eq(paymentPromises.schoolId, schoolId)).orderBy(desc(paymentPromises.createdAt)),
    db.select().from(cashAssuranceEvents).where(eq(cashAssuranceEvents.schoolId, schoolId)).orderBy(desc(cashAssuranceEvents.createdAt)).limit(100),
    db.select().from(studentProfiles).where(eq(studentProfiles.schoolId, schoolId)),
    db.select().from(enrollments).where(and(eq(enrollments.schoolId, schoolId), eq(enrollments.status, "active"))),
    db.select().from(classes).where(eq(classes.schoolId, schoolId)),
    db.select().from(guardians).where(eq(guardians.schoolId, schoolId)),
  ]);
  const links = caseRows.length
    ? await db.select().from(cashAssuranceCaseInvoices).where(inArray(cashAssuranceCaseInvoices.caseId, caseRows.map(item => item.id)))
    : [];
  const guardianLinks = students.length
    ? await db.select().from(studentGuardians).where(inArray(studentGuardians.studentId, students.map(item => item.id)))
    : [];
  const invoiceById = new Map(invoiceRows.map(item => [item.id, item]));
  const studentById = new Map(students.map(item => [item.id, item]));
  const linksByCase = new Map<number, typeof links>();
  for (const link of links) {
    linksByCase.set(link.caseId, [...(linksByCase.get(link.caseId) ?? []), link]);
  }
  const cases = caseRows.map(item => {
    const caseInvoices = (linksByCase.get(item.id) ?? []).map(link => {
      const invoice = invoiceById.get(link.invoiceId);
      return invoice ? { ...invoice, outstanding: invoiceOutstanding(invoice), snapshotOutstanding: Number(link.snapshotOutstandingAmount) } : null;
    }).filter(Boolean);
    const outstanding = caseInvoices.reduce((sum, invoice) => sum + Number(invoice?.outstanding ?? 0), 0);
    const latestPromise = promiseRows.find(promise => promise.caseId === item.id) ?? null;
    const evidence = evidenceRows.filter(row => row.caseId === item.id);
    return { ...item, student: studentById.get(item.studentId) ?? null, invoices: caseInvoices, outstanding, latestPromise, evidence };
  });
  const outstandingInvoices = invoiceRows.filter(item => item.status !== "void").map(item => invoiceOutstanding(item));
  const today = new Date();
  const overdue = invoiceRows.filter(item => item.status !== "void" && item.dueDate && new Date(item.dueDate) < today).reduce((sum, item) => sum + invoiceOutstanding(item), 0);
  const classNameById = new Map(classRows.map(item => [item.id, item.arm && !item.name.includes(item.arm) ? `${item.name} ${item.arm}` : item.name]));
  const classByStudent: Record<number, string> = {};
  for (const enrollment of [...enrollmentRows].sort((a, b) => a.id - b.id)) {
    const className = classNameById.get(enrollment.classId);
    if (className) classByStudent[enrollment.studentId] = className;
  }
  const guardianById = new Map(guardianRows.map(item => [item.id, item]));
  const guardianByStudent: Record<number, { name: string; phone: string | null }> = {};
  for (const link of [...guardianLinks].sort((a, b) => Number(a.isPrimary) - Number(b.isPrimary))) {
    const guardian = guardianById.get(link.guardianId);
    if (guardian) guardianByStudent[link.studentId] = { name: `${guardian.firstName} ${guardian.lastName}`, phone: guardian.phone };
  }
  const caseIdByInvoice: Record<number, number> = {};
  for (const link of links) caseIdByInvoice[link.invoiceId] = link.caseId;
  const lagosToday = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos", year: "numeric", month: "2-digit", day: "2-digit" }).format(today);
  const debtorCentre = buildFeeDebtorCentre({
    today: lagosToday,
    invoices: invoiceRows,
    students,
    classByStudent,
    guardianByStudent,
    cases: caseRows,
    caseIdByInvoice,
    promises: promiseRows,
  });
  return {
    dashboard: {
      outstanding: outstandingInvoices.reduce((sum, amount) => sum + amount, 0),
      overdue,
      activeCases: cases.filter(item => isActiveCashAssuranceCase(item.status as CashAssuranceCaseStatus)).length,
      highPriorityCases: cases.filter(item => isActiveCashAssuranceCase(item.status as CashAssuranceCaseStatus) && ["high", "urgent"].includes(item.priority)).length,
      evidenceUnderReview: evidenceRows.filter(item => item.status === "submitted" || item.status === "under_review").length,
    },
    debtorCentre,
    cases,
    events: eventRows,
    paymentEvidence: evidenceRows,
    promises: promiseRows,
  };
}

export async function openCashAssuranceCase(input: { schoolId: number; studentId: number; invoiceId: number; priority: CashAssurancePriority; assignedTo?: number; nextActionOn?: string; note?: string; openedBy: number }) {
  const db = await database();
  const [student, invoice] = await Promise.all([
    db.select().from(studentProfiles).where(and(eq(studentProfiles.id, input.studentId), eq(studentProfiles.schoolId, input.schoolId))).limit(1),
    db.select().from(invoices).where(and(eq(invoices.id, input.invoiceId), eq(invoices.schoolId, input.schoolId), eq(invoices.studentId, input.studentId))).limit(1),
  ]);
  if (!student[0]) throw new Error("Student not found in this school workspace.");
  if (!invoice[0]) throw new Error("Invoice does not belong to the selected student in this school.");
  if (invoice[0].status === "void" || invoiceOutstanding(invoice[0]) <= 0.009) throw new Error("Only an outstanding invoice can be added to a Cash Assurance case.");
  const existingLinks = await db.select().from(cashAssuranceCaseInvoices).where(eq(cashAssuranceCaseInvoices.invoiceId, input.invoiceId));
  const linkedCases = await Promise.all(existingLinks.map(link => getCashAssuranceCaseOrThrow(input.schoolId, link.caseId).catch(() => null)));
  if (linkedCases.some(item => item && isActiveCashAssuranceCase(item.status as CashAssuranceCaseStatus))) throw new Error("This invoice already has an active Cash Assurance case.");
  const relationships = await db.select().from(studentGuardians).where(eq(studentGuardians.studentId, input.studentId));
  const primaryGuardian = relationships.find(item => item.isPrimary) ?? relationships[0];
  const created = await db.insert(cashAssuranceCases).values({ schoolId: input.schoolId, studentId: input.studentId, guardianId: primaryGuardian?.guardianId ?? null, priority: input.priority, assignedTo: input.assignedTo ?? null, nextActionAt: asDate(input.nextActionOn), openedBy: input.openedBy });
  const caseId = Number(created[0].insertId);
  await db.insert(cashAssuranceCaseInvoices).values({ caseId, invoiceId: input.invoiceId, snapshotOutstandingAmount: String(invoiceOutstanding(invoice[0])) });
  await addCashAssuranceEvent({ schoolId: input.schoolId, caseId, eventType: "case_opened", actorUserId: input.openedBy, note: input.note });
  return { caseId };
}

export async function recordCashAssurancePromise(input: { schoolId: number; caseId: number; promisedAmount: number; promisedOn: string; note?: string; recordedBy: number }) {
  const db = await database();
  const item = await getCashAssuranceCaseOrThrow(input.schoolId, input.caseId);
  if (!isActiveCashAssuranceCase(item.status as CashAssuranceCaseStatus) || item.status === "disputed") throw new Error("A payment promise cannot be added to this case in its current status.");
  const inserted = await db.insert(paymentPromises).values({ schoolId: input.schoolId, caseId: input.caseId, promisedAmount: String(input.promisedAmount), promisedOn: asDate(input.promisedOn)!, note: input.note ?? null, recordedBy: input.recordedBy });
  await db.update(cashAssuranceCases).set({ status: "awaiting_promise", nextActionAt: asDate(input.promisedOn) }).where(eq(cashAssuranceCases.id, input.caseId));
  await addCashAssuranceEvent({ schoolId: input.schoolId, caseId: input.caseId, eventType: "payment_promise_recorded", actorUserId: input.recordedBy, note: input.note });
  return { promiseId: Number(inserted[0].insertId) };
}

/**
 * Record an instalment plan on an active case: one dated promise per part
 * payment. The schedule is rebuilt on the server from the linked invoices'
 * outstanding balance, so a client can never plan more than is owed.
 * A sibling discount lowers the planned total only; finance records the
 * discount on the invoice separately. No payment is posted here.
 */
export async function recordInstalmentPlan(input: { schoolId: number; caseId: number; instalments: number; firstDueOn: string; cadence: InstalmentCadence; siblingDiscountPercent?: number; recordedBy: number }) {
  const db = await database();
  const item = await getCashAssuranceCaseOrThrow(input.schoolId, input.caseId);
  if (!isActiveCashAssuranceCase(item.status as CashAssuranceCaseStatus) || item.status === "disputed" || item.pausedReason) {
    throw new Error("An instalment plan cannot be added to this case in its current status.");
  }
  const [links, openPromises] = await Promise.all([
    db.select().from(cashAssuranceCaseInvoices).where(eq(cashAssuranceCaseInvoices.caseId, input.caseId)),
    db.select().from(paymentPromises).where(and(eq(paymentPromises.schoolId, input.schoolId), eq(paymentPromises.caseId, input.caseId), eq(paymentPromises.status, "open"))),
  ]);
  if (openPromises.some(promise => isInstalmentPromise(promise))) {
    throw new Error("This case already has an open instalment plan. Finish or settle it before starting another.");
  }
  const linkedInvoices = links.length
    ? await db.select().from(invoices).where(and(eq(invoices.schoolId, input.schoolId), inArray(invoices.id, links.map(link => link.invoiceId))))
    : [];
  const outstanding = linkedInvoices
    .filter(invoice => invoice.status !== "void" && invoice.status !== "draft")
    .reduce((sum, invoice) => sum + invoiceOutstanding(invoice), 0);
  const schedule = buildInstalmentSchedule({
    balance: outstanding,
    instalments: input.instalments,
    firstDueOn: input.firstDueOn,
    cadence: input.cadence,
    siblingDiscountPercent: input.siblingDiscountPercent ?? 0,
  });
  for (const row of schedule.rows) {
    await db.insert(paymentPromises).values({
      schoolId: input.schoolId,
      caseId: input.caseId,
      promisedAmount: String(row.amount),
      promisedOn: asDate(row.dueOn)!,
      note: row.note,
      recordedBy: input.recordedBy,
    });
  }
  await db.update(cashAssuranceCases)
    .set({ status: "awaiting_promise", nextActionAt: asDate(schedule.rows[0].dueOn) })
    .where(eq(cashAssuranceCases.id, input.caseId));
  await addCashAssuranceEvent({
    schoolId: input.schoolId,
    caseId: input.caseId,
    eventType: "instalment_plan_recorded",
    actorUserId: input.recordedBy,
    note: `${schedule.rows.length} instalments, ${schedule.cadence}, payable ${schedule.payable}${schedule.discountAmount > 0 ? ` after sibling discount ${schedule.discountAmount}` : ""}. Reminders stay manual.`,
  });
  return {
    caseId: input.caseId,
    instalments: schedule.rows.length,
    payable: schedule.payable,
    discountAmount: schedule.discountAmount,
    firstDueOn: schedule.rows[0].dueOn,
    lastDueOn: schedule.rows[schedule.rows.length - 1].dueOn,
  };
}

export async function submitPaymentEvidence(input: { schoolId: number; caseId: number; invoiceId: number; amountClaimed: number; claimedPaidOn?: string; source: "manual_receipt" | "bank_reference" | "provider_event" | "other"; providerReference?: string; note?: string; createdBy: number; evidenceFile?: { key: string; url: string; name: string; mimeType: string; size: number } }) {
  const db = await database();
  const [item, invoice, link] = await Promise.all([
    getCashAssuranceCaseOrThrow(input.schoolId, input.caseId),
    db.select().from(invoices).where(and(eq(invoices.id, input.invoiceId), eq(invoices.schoolId, input.schoolId))).limit(1),
    db.select().from(cashAssuranceCaseInvoices).where(and(eq(cashAssuranceCaseInvoices.caseId, input.caseId), eq(cashAssuranceCaseInvoices.invoiceId, input.invoiceId))).limit(1),
  ]);
  if (!invoice[0] || !link[0] || invoice[0].studentId !== item.studentId) throw new Error("Payment evidence must reference an invoice linked to this case.");
  if (item.status === "disputed" || !isActiveCashAssuranceCase(item.status as CashAssuranceCaseStatus)) throw new Error("Payment evidence cannot be added to this case in its current status.");
  if (input.amountClaimed > invoiceOutstanding(invoice[0]) + 0.009) throw new Error("Claimed amount exceeds the invoice’s current outstanding balance.");
  const inserted = await db.insert(paymentEvidence).values({ schoolId: input.schoolId, caseId: input.caseId, invoiceId: input.invoiceId, amountClaimed: String(input.amountClaimed), claimedPaidOn: asDate(input.claimedPaidOn), source: input.source, providerReference: input.providerReference ?? null, note: input.note ?? null, evidenceFileKey: input.evidenceFile?.key ?? null, evidenceFileUrl: input.evidenceFile?.url ?? null, evidenceFileName: input.evidenceFile?.name ?? null, evidenceMimeType: input.evidenceFile?.mimeType ?? null, evidenceFileSize: input.evidenceFile?.size ?? null, createdBy: input.createdBy });
  await db.update(cashAssuranceCases).set({ status: "payment_under_review" }).where(eq(cashAssuranceCases.id, input.caseId));
  await addCashAssuranceEvent({ schoolId: input.schoolId, caseId: input.caseId, eventType: "payment_evidence_submitted", actorUserId: input.createdBy, note: input.note });
  return { evidenceId: Number(inserted[0].insertId) };
}

export async function reviewPaymentEvidence(input: { schoolId: number; evidenceId: number; status: "accepted" | "rejected"; linkedPaymentId?: number; reviewNote?: string; reviewedBy: number }) {
  const db = await database();
  const evidence = (await db.select().from(paymentEvidence).where(and(eq(paymentEvidence.id, input.evidenceId), eq(paymentEvidence.schoolId, input.schoolId))).limit(1))[0];
  if (!evidence) throw new Error("Payment evidence not found.");
  if (evidence.status === "accepted" || evidence.status === "rejected") throw new Error("This payment evidence has already been reviewed.");
  let linkedPaymentId: number | null = null;
  if (input.status === "accepted") {
    if (!input.linkedPaymentId) throw new Error("Link a validated payment before accepting this evidence.");
    const payment = (await db.select().from(payments).where(and(eq(payments.id, input.linkedPaymentId), eq(payments.schoolId, input.schoolId), eq(payments.invoiceId, evidence.invoiceId))).limit(1))[0];
    if (!payment || Number(payment.amount) + 0.009 < Number(evidence.amountClaimed)) throw new Error("The linked payment must be a validated payment for this invoice and cover the claimed amount.");
    linkedPaymentId = payment.id;
    const alreadyLinked = (await db.select({ id: paymentEvidence.id }).from(paymentEvidence).where(and(eq(paymentEvidence.schoolId, input.schoolId), eq(paymentEvidence.linkedPaymentId, payment.id), eq(paymentEvidence.status, "accepted"))).limit(1))[0];
    if (alreadyLinked) throw new Error("This payment already validates another evidence claim.");
  }
  if (evidence.createdBy === input.reviewedBy) throw new Error("The person who submitted evidence cannot review it.");
  const reviewed = await db.update(paymentEvidence).set({ status: input.status, linkedPaymentId, reviewedBy: input.reviewedBy, reviewedAt: new Date(), reviewNote: input.reviewNote ?? null }).where(and(eq(paymentEvidence.id, evidence.id), eq(paymentEvidence.schoolId, input.schoolId), eq(paymentEvidence.status, evidence.status)));
  if (Number((reviewed as any)[0]?.affectedRows ?? 0) !== 1) throw new Error("Evidence was reviewed by someone else. Refresh.");
  const submitterMembership = (await db.select().from(schoolMemberships).where(and(eq(schoolMemberships.schoolId, input.schoolId), eq(schoolMemberships.userId, evidence.createdBy), eq(schoolMemberships.status, "active"))).limit(1))[0];
  if (submitterMembership && (submitterMembership.role === "parent" || submitterMembership.role === "student")) {
    await db.insert(familyPaymentEvidenceNotifications).values({ schoolId: input.schoolId, evidenceId: evidence.id, recipientUserId: evidence.createdBy, decision: input.status }).onDuplicateKeyUpdate({ set: { decision: input.status, readAt: null, createdAt: new Date() } });
  }
  const invoice = (await db.select().from(invoices).where(and(eq(invoices.id, evidence.invoiceId), eq(invoices.schoolId, input.schoolId))).limit(1))[0];
  const nextStatus: CashAssuranceCaseStatus = input.status === "accepted" && invoice && invoiceOutstanding(invoice) <= 0.009 ? "settled" : "open";
  await db.update(cashAssuranceCases).set({ status: nextStatus, pausedReason: null, closedBy: nextStatus === "settled" ? input.reviewedBy : null, closedAt: nextStatus === "settled" ? new Date() : null }).where(eq(cashAssuranceCases.id, evidence.caseId));
  await addCashAssuranceEvent({ schoolId: input.schoolId, caseId: evidence.caseId, eventType: input.status === "accepted" ? "payment_evidence_accepted" : "payment_evidence_rejected", actorUserId: input.reviewedBy, note: input.reviewNote });
  return { success: true, caseStatus: nextStatus };
}

export async function recordCashAssuranceDispute(input: { schoolId: number; caseId: number; note: string; recordedBy: number }) {
  const db = await database();
  const item = await getCashAssuranceCaseOrThrow(input.schoolId, input.caseId);
  if (!isActiveCashAssuranceCase(item.status as CashAssuranceCaseStatus)) throw new Error("A dispute cannot be added to a closed case.");
  await db.update(cashAssuranceCases).set({ status: "disputed", pausedReason: input.note }).where(eq(cashAssuranceCases.id, input.caseId));
  await addCashAssuranceEvent({ schoolId: input.schoolId, caseId: input.caseId, eventType: "dispute_recorded", actorUserId: input.recordedBy, note: input.note });
  return { success: true };
}

export async function resolveCashAssuranceDispute(input: { schoolId: number; caseId: number; note?: string; resolvedBy: number }) {
  const db = await database();
  const item = await getCashAssuranceCaseOrThrow(input.schoolId, input.caseId);
  if (item.status !== "disputed") throw new Error("Only a disputed case can be resolved.");
  await db.update(cashAssuranceCases).set({ status: "open", pausedReason: null }).where(eq(cashAssuranceCases.id, input.caseId));
  await addCashAssuranceEvent({ schoolId: input.schoolId, caseId: input.caseId, eventType: "dispute_resolved", actorUserId: input.resolvedBy, note: input.note });
  return { success: true };
}

export type CashAssuranceReminderTrigger = "invoice_due" | "overdue" | "promise_due" | "evidence_received";
export type CashAssuranceReminderChannel = "in_app" | "email" | "sms" | "whatsapp";

function reminderAffectedRows(result: unknown) {
  const value = result as any;
  return Number(value?.[0]?.affectedRows ?? value?.affectedRows ?? 0);
}

function addReminderCaseEvent(tx: any, input: { schoolId: number; caseId: number; eventType: string; actorUserId: number; note: string }) {
  return tx.insert(cashAssuranceEvents).values({
    schoolId: input.schoolId,
    caseId: input.caseId,
    eventType: input.eventType,
    actorType: "user",
    actorUserId: input.actorUserId,
    note: input.note,
  });
}

function addReminderSecurityAuditEvent(tx: any, input: {
  schoolId: number;
  actorUserId: number;
  eventType: string;
  targetType: string;
  targetId: string | number;
  metadata?: Record<string, unknown>;
}) {
  return tx.insert(securityAuditEvents).values({
    schoolId: input.schoolId,
    actorUserId: input.actorUserId,
    eventType: input.eventType.slice(0, 96),
    targetType: input.targetType.slice(0, 96),
    targetId: String(input.targetId).slice(0, 128),
    metadata: sanitizeSecurityAuditMetadata(input.metadata ?? {}),
  });
}

export async function listCashAssuranceReminderPolicies(schoolId: number) {
  const db = await database();
  return db.select().from(reminderPolicies).where(eq(reminderPolicies.schoolId, schoolId)).orderBy(desc(reminderPolicies.updatedAt));
}

export async function saveCashAssuranceReminderPolicy(input: {
  schoolId: number;
  policyId?: number;
  name: string;
  status: "draft" | "active";
  triggerType: CashAssuranceReminderTrigger;
  channel: CashAssuranceReminderChannel;
  template: string;
  quietHoursStart: string;
  quietHoursEnd: string;
  timezone: string;
  actorUserId: number;
}) {
  const db = await database();
  if (input.timezone !== "Africa/Lagos") {
    throw new Error("Cash Assurance reminders currently require the Africa/Lagos timezone.");
  }
  if (input.status === "active" && input.channel !== "in_app") {
    throw new Error("External reminder channels cannot be activated until their provider and sender configuration are verified.");
  }
  const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
  if (!timePattern.test(input.quietHoursStart) || !timePattern.test(input.quietHoursEnd)) {
    throw new Error("Quiet hours must use 24-hour HH:MM time.");
  }
  return db.transaction(async tx => {
    if (input.policyId) {
      const existing = (await tx.select().from(reminderPolicies).where(and(
        eq(reminderPolicies.id, input.policyId),
        eq(reminderPolicies.schoolId, input.schoolId),
      )).limit(1).for("update"))[0];
      if (!existing || existing.status === "archived") throw new Error("Reminder policy not found or archived.");
      const updated = await tx.update(reminderPolicies).set({
        name: input.name,
        status: input.status,
        triggerType: input.triggerType,
        channel: input.channel,
        template: input.template,
        templateVersion: sql`${reminderPolicies.templateVersion} + 1`,
        requiresApproval: true,
        quietHoursStart: input.quietHoursStart,
        quietHoursEnd: input.quietHoursEnd,
        timezone: "Africa/Lagos",
        updatedBy: input.actorUserId,
      }).where(and(
        eq(reminderPolicies.id, input.policyId),
        eq(reminderPolicies.schoolId, input.schoolId),
        eq(reminderPolicies.status, existing.status),
        eq(reminderPolicies.templateVersion, existing.templateVersion),
        ne(reminderPolicies.status, "archived"),
      ));
      if (reminderAffectedRows(updated) !== 1) throw new Error("This reminder policy changed while it was being saved. Refresh and try again.");
      const current = (await tx.select({ templateVersion: reminderPolicies.templateVersion }).from(reminderPolicies).where(and(
        eq(reminderPolicies.id, input.policyId),
        eq(reminderPolicies.schoolId, input.schoolId),
      )).limit(1))[0];
      if (!current) throw new Error("Reminder policy could not be reloaded after saving.");
      await addReminderSecurityAuditEvent(tx, {
        schoolId: input.schoolId,
        actorUserId: input.actorUserId,
        eventType: "cash_assurance_reminder_policy_saved",
        targetType: "cash_assurance_reminder_policy",
        targetId: input.policyId,
        metadata: { status: input.status, channel: input.channel, requiresApproval: true },
      });
      return { policyId: input.policyId, templateVersion: current.templateVersion };
    }
    const inserted = await tx.insert(reminderPolicies).values({
      schoolId: input.schoolId,
      name: input.name,
      status: input.status,
      triggerType: input.triggerType,
      channel: input.channel,
      template: input.template,
      templateVersion: 1,
      requiresApproval: true,
      quietHoursStart: input.quietHoursStart,
      quietHoursEnd: input.quietHoursEnd,
      timezone: "Africa/Lagos",
      createdBy: input.actorUserId,
      updatedBy: input.actorUserId,
    });
    const policyId = Number(inserted[0].insertId);
    await addReminderSecurityAuditEvent(tx, {
      schoolId: input.schoolId,
      actorUserId: input.actorUserId,
      eventType: "cash_assurance_reminder_policy_saved",
      targetType: "cash_assurance_reminder_policy",
      targetId: policyId,
      metadata: { status: input.status, channel: input.channel, requiresApproval: true },
    });
    return { policyId, templateVersion: 1 };
  });
}

export async function archiveCashAssuranceReminderPolicy(input: { schoolId: number; policyId: number; actorUserId: number }) {
  const db = await database();
  return db.transaction(async tx => {
    const existing = (await tx.select().from(reminderPolicies).where(and(
      eq(reminderPolicies.id, input.policyId),
      eq(reminderPolicies.schoolId, input.schoolId),
    )).limit(1).for("update"))[0];
    if (!existing) throw new Error("Reminder policy not found.");
    if (existing.status === "archived") return { success: true, alreadyArchived: true };
    const updated = await tx.update(reminderPolicies).set({ status: "archived", updatedBy: input.actorUserId }).where(and(
      eq(reminderPolicies.id, input.policyId),
      eq(reminderPolicies.schoolId, input.schoolId),
      eq(reminderPolicies.status, existing.status),
      eq(reminderPolicies.templateVersion, existing.templateVersion),
      ne(reminderPolicies.status, "archived"),
    ));
    if (reminderAffectedRows(updated) !== 1) throw new Error("This reminder policy changed while it was being archived. Refresh and try again.");
    await addReminderSecurityAuditEvent(tx, {
      schoolId: input.schoolId,
      actorUserId: input.actorUserId,
      eventType: "cash_assurance_reminder_policy_archived",
      targetType: "cash_assurance_reminder_policy",
      targetId: input.policyId,
      metadata: { archived: true },
    });
    return { success: true, alreadyArchived: false };
  });
}

export async function listCashAssuranceReminderRuns(schoolId: number) {
  const db = await database();
  return db.select().from(reminderRuns).where(eq(reminderRuns.schoolId, schoolId)).orderBy(desc(reminderRuns.createdAt)).limit(200);
}

export async function proposeCashAssuranceReminder(input: { schoolId: number; caseId: number; policyId: number; actorUserId: number }) {
  const db = await database();
  return db.transaction(async tx => {
    const policy = (await tx.select().from(reminderPolicies).where(and(
      eq(reminderPolicies.id, input.policyId),
      eq(reminderPolicies.schoolId, input.schoolId),
    )).limit(1).for("update"))[0];
    if (!policy || policy.status !== "active") throw new Error("An active reminder policy in this school is required.");
    const item = (await tx.select().from(cashAssuranceCases).where(and(
      eq(cashAssuranceCases.id, input.caseId),
      eq(cashAssuranceCases.schoolId, input.schoolId),
    )).limit(1).for("update"))[0];
    if (!item) throw new Error("Cash Assurance case not found.");
    if (!isActiveCashAssuranceCase(item.status as CashAssuranceCaseStatus) || item.status === "disputed" || item.pausedReason) {
      throw new Error("Reminders are blocked while this case is disputed, closed, settled, or paused.");
    }
    const localDate = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Africa/Lagos",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
    const caseLinks = await tx.select().from(cashAssuranceCaseInvoices).where(eq(cashAssuranceCaseInvoices.caseId, input.caseId)).for("update");
    const invoiceRows = caseLinks.length
      ? await tx.select().from(invoices).where(and(
          eq(invoices.schoolId, input.schoolId),
          inArray(invoices.id, caseLinks.map(link => link.invoiceId)),
        )).for("update")
      : [];
    const dueDate = (value: Date | string | null) => value ? (value instanceof Date ? value.toISOString().slice(0, 10) : value.slice(0, 10)) : "";
    let triggerEligible = false;
    if (policy.triggerType === "invoice_due") {
      triggerEligible = invoiceRows.some(invoice => dueDate(invoice.dueDate) === localDate && invoice.status !== "void" && invoiceOutstanding(invoice) > 0.009);
    } else if (policy.triggerType === "overdue") {
      triggerEligible = invoiceRows.some(invoice => {
        const invoiceDueDate = dueDate(invoice.dueDate);
        return invoiceDueDate !== "" && invoiceDueDate < localDate && invoice.status !== "void" && invoiceOutstanding(invoice) > 0.009;
      });
    } else if (policy.triggerType === "promise_due") {
      const promises = await tx.select().from(paymentPromises).where(and(
        eq(paymentPromises.schoolId, input.schoolId),
        eq(paymentPromises.caseId, input.caseId),
        eq(paymentPromises.status, "open"),
      )).for("update");
      triggerEligible = promises.some(promise => dueDate(promise.promisedOn) <= localDate);
    } else if (policy.triggerType === "evidence_received") {
      const evidence = await tx.select().from(paymentEvidence).where(and(
        eq(paymentEvidence.schoolId, input.schoolId),
        eq(paymentEvidence.caseId, input.caseId),
      )).for("update");
      triggerEligible = evidence.some(evidenceItem => evidenceItem.status === "submitted" || evidenceItem.status === "under_review");
    }
    if (!triggerEligible) throw new Error("This reminder policy trigger is not currently satisfied by the selected case.");
    const idempotencyKey = "cash-case:" + input.caseId + ":policy:" + input.policyId + ":version:" + policy.templateVersion + ":day:" + localDate;
    const existing = (await tx.select().from(reminderRuns).where(and(
      eq(reminderRuns.schoolId, input.schoolId),
      eq(reminderRuns.idempotencyKey, idempotencyKey),
    )).limit(1).for("update"))[0];
    if (existing) {
      await addReminderSecurityAuditEvent(tx, {
        schoolId: input.schoolId,
        actorUserId: input.actorUserId,
        eventType: "cash_assurance_reminder_proposed",
        targetType: "cash_assurance_reminder_run",
        targetId: existing.id,
        metadata: { status: existing.status, duplicate: true, dispatchEnabled: false },
      });
      return { runId: existing.id, status: existing.status, duplicate: true };
    }
    const inserted = await tx.insert(reminderRuns).values({
      schoolId: input.schoolId,
      caseId: input.caseId,
      policyId: input.policyId,
      policyVersion: policy.templateVersion,
      recipientUserId: null,
      channel: policy.channel,
      status: "proposed",
      idempotencyKey,
    });
    const runId = Number(inserted[0].insertId);
    await addReminderCaseEvent(tx, {
      schoolId: input.schoolId,
      caseId: input.caseId,
      eventType: "reminder_proposed",
      actorUserId: input.actorUserId,
      note: "Reminder proposal created from policy #" + input.policyId + "; awaiting finance approval.",
    });
    await addReminderSecurityAuditEvent(tx, {
      schoolId: input.schoolId,
      actorUserId: input.actorUserId,
      eventType: "cash_assurance_reminder_proposed",
      targetType: "cash_assurance_reminder_run",
      targetId: runId,
      metadata: { status: "proposed", duplicate: false, dispatchEnabled: false },
    });
    return { runId, status: "proposed" as const, duplicate: false };
  });
}

/**
 * One tap reminder queue for the fee debtor centre.
 * Opens a controlled case for overdue invoices that have none, then creates
 * reminder proposals for overdue invoices and promises due today or earlier.
 * Proposals still need finance approval. Nothing is sent to any parent,
 * no payment is posted, and disputed or paused cases are skipped.
 */
export async function queueTodaysFeeReminders(input: { schoolId: number; actorUserId: number }) {
  const db = await database();
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  const ensurePolicy = async (name: string, triggerType: CashAssuranceReminderTrigger, template: string) => {
    const existing = (await db.select().from(reminderPolicies).where(and(
      eq(reminderPolicies.schoolId, input.schoolId),
      eq(reminderPolicies.name, name),
      eq(reminderPolicies.status, "active"),
      eq(reminderPolicies.channel, "in_app"),
      eq(reminderPolicies.triggerType, triggerType),
    )).limit(1))[0];
    if (existing) return existing.id;
    const created = await saveCashAssuranceReminderPolicy({
      schoolId: input.schoolId,
      name,
      status: "active",
      triggerType,
      channel: "in_app",
      template,
      quietHoursStart: "20:00",
      quietHoursEnd: "08:00",
      timezone: "Africa/Lagos",
      actorUserId: input.actorUserId,
    });
    return created.policyId;
  };
  const overduePolicyId = await ensurePolicy(
    "Fee debtor overdue reminder",
    "overdue",
    "Please contact your school finance office about an outstanding fee balance. This is a reminder only, not a payment receipt.",
  );
  const promisePolicyId = await ensurePolicy(
    "Fee debtor promise reminder",
    "promise_due",
    "Your promised fee payment date has arrived. Please contact your school finance office. This is a reminder only, not a payment receipt.",
  );

  const [invoiceRows, caseRows, promiseRows] = await Promise.all([
    db.select().from(invoices).where(eq(invoices.schoolId, input.schoolId)),
    db.select().from(cashAssuranceCases).where(eq(cashAssuranceCases.schoolId, input.schoolId)),
    db.select().from(paymentPromises).where(and(eq(paymentPromises.schoolId, input.schoolId), eq(paymentPromises.status, "open"))),
  ]);
  const links = caseRows.length
    ? await db.select().from(cashAssuranceCaseInvoices).where(inArray(cashAssuranceCaseInvoices.caseId, caseRows.map(item => item.id)))
    : [];
  const caseById = new Map(caseRows.map(item => [item.id, item]));
  const activeCaseByInvoice = new Map<number, (typeof caseRows)[number]>();
  for (const link of links) {
    const owner = caseById.get(link.caseId);
    if (owner && isActiveCashAssuranceCase(owner.status as CashAssuranceCaseStatus)) activeCaseByInvoice.set(link.invoiceId, owner);
  }
  const dateOnly = (value: Date | string | null) => value ? (value instanceof Date ? value.toISOString().slice(0, 10) : String(value).slice(0, 10)) : "";
  const overdueInvoices = invoiceRows
    .filter(item => item.status !== "void" && item.status !== "draft" && invoiceOutstanding(item) > 0.009 && dateOnly(item.dueDate) !== "" && dateOnly(item.dueDate) < today)
    .sort((a, b) => dateOnly(a.dueDate).localeCompare(dateOnly(b.dueDate)));

  const cap = 200;
  let casesOpened = 0;
  let proposalsCreated = 0;
  let duplicates = 0;
  let skippedPaused = 0;
  let skippedOther = 0;
  let attempted = 0;

  for (const invoice of overdueInvoices) {
    if (attempted >= cap) break;
    attempted += 1;
    try {
      let owner = activeCaseByInvoice.get(invoice.id);
      if (owner && (owner.status === "disputed" || owner.pausedReason)) {
        skippedPaused += 1;
        continue;
      }
      if (!owner) {
        const overdueDays = Math.floor((Date.parse(today) - Date.parse(dateOnly(invoice.dueDate))) / 86400000);
        const priority: CashAssurancePriority = overdueDays > 60 ? "urgent" : overdueDays > 30 ? "high" : "normal";
        const opened = await openCashAssuranceCase({ schoolId: input.schoolId, studentId: invoice.studentId, invoiceId: invoice.id, priority, openedBy: input.actorUserId });
        casesOpened += 1;
        owner = { id: opened.caseId, status: "open", pausedReason: null } as (typeof caseRows)[number];
        activeCaseByInvoice.set(invoice.id, owner);
      }
      const proposal = await proposeCashAssuranceReminder({ schoolId: input.schoolId, caseId: owner.id, policyId: overduePolicyId, actorUserId: input.actorUserId });
      if (proposal.duplicate) duplicates += 1;
      else proposalsCreated += 1;
    } catch {
      skippedOther += 1;
    }
  }

  const promiseCaseIds = Array.from(new Set(promiseRows.filter(item => dateOnly(item.promisedOn) <= today).map(item => item.caseId)));
  for (const caseId of promiseCaseIds) {
    if (attempted >= cap) break;
    const owner = caseById.get(caseId);
    if (!owner || !isActiveCashAssuranceCase(owner.status as CashAssuranceCaseStatus)) continue;
    attempted += 1;
    if (owner.status === "disputed" || owner.pausedReason) {
      skippedPaused += 1;
      continue;
    }
    try {
      const proposal = await proposeCashAssuranceReminder({ schoolId: input.schoolId, caseId, policyId: promisePolicyId, actorUserId: input.actorUserId });
      if (proposal.duplicate) duplicates += 1;
      else proposalsCreated += 1;
    } catch {
      skippedOther += 1;
    }
  }

  return {
    today,
    eligibleOverdueInvoices: overdueInvoices.length,
    eligiblePromiseCases: promiseCaseIds.length,
    attempted,
    capped: attempted >= cap && overdueInvoices.length + promiseCaseIds.length > attempted,
    casesOpened,
    proposalsCreated,
    duplicates,
    skippedPaused,
    skippedOther,
    dispatchEnabled: false as const,
    approvalRequired: true as const,
  };
}

export async function approveCashAssuranceReminder(input: { schoolId: number; runId: number; actorUserId: number }) {
  const db = await database();
  const initialRun = (await db.select().from(reminderRuns).where(and(
    eq(reminderRuns.id, input.runId),
    eq(reminderRuns.schoolId, input.schoolId),
  )).limit(1))[0];
  if (!initialRun) throw new Error("Reminder proposal not found.");
  return db.transaction(async tx => {
    const policy = (await tx.select().from(reminderPolicies).where(and(
      eq(reminderPolicies.id, initialRun.policyId),
      eq(reminderPolicies.schoolId, input.schoolId),
    )).limit(1).for("update"))[0];
    const item = (await tx.select().from(cashAssuranceCases).where(and(
      eq(cashAssuranceCases.id, initialRun.caseId),
      eq(cashAssuranceCases.schoolId, input.schoolId),
    )).limit(1).for("update"))[0];
    const run = (await tx.select().from(reminderRuns).where(and(
      eq(reminderRuns.id, input.runId),
      eq(reminderRuns.schoolId, input.schoolId),
    )).limit(1).for("update"))[0];
    if (!run || run.status !== "proposed") throw new Error("Only a proposed reminder can be approved.");
    if (!policy || policy.status !== "active" || policy.templateVersion !== run.policyVersion) {
      throw new Error("The reminder policy changed or is no longer active. Create a fresh proposal.");
    }
    if (!item || !isActiveCashAssuranceCase(item.status as CashAssuranceCaseStatus) || item.status === "disputed" || item.pausedReason) {
      throw new Error("Approval is blocked while this case is disputed, closed, settled, or paused.");
    }
    const updated = await tx.update(reminderRuns).set({
      status: "approved",
      approvedBy: input.actorUserId,
      approvedAt: new Date(),
    }).where(and(
      eq(reminderRuns.id, input.runId),
      eq(reminderRuns.schoolId, input.schoolId),
      eq(reminderRuns.status, "proposed"),
    ));
    if (reminderAffectedRows(updated) !== 1) throw new Error("This reminder changed while approval was being recorded. Refresh the queue.");
    await addReminderCaseEvent(tx, {
      schoolId: input.schoolId,
      caseId: run.caseId,
      eventType: "reminder_approved",
      actorUserId: input.actorUserId,
      note: "Reminder proposal #" + input.runId + " approved. No message was sent.",
    });
    await addReminderSecurityAuditEvent(tx, {
      schoolId: input.schoolId,
      actorUserId: input.actorUserId,
      eventType: "cash_assurance_reminder_approved",
      targetType: "cash_assurance_reminder_run",
      targetId: input.runId,
      metadata: { status: "approved", dispatchEnabled: false },
    });
    return { success: true, status: "approved" as const, dispatchEnabled: false };
  });
}

export async function cancelCashAssuranceReminder(input: { schoolId: number; runId: number; actorUserId: number }) {
  const db = await database();
  return db.transaction(async tx => {
    const run = (await tx.select().from(reminderRuns).where(and(
      eq(reminderRuns.id, input.runId),
      eq(reminderRuns.schoolId, input.schoolId),
    )).limit(1).for("update"))[0];
    if (!run || !["proposed", "approved"].includes(run.status)) {
      throw new Error("Only a proposed or approved reminder can be cancelled.");
    }
    const cancelled = await tx.update(reminderRuns).set({ status: "cancelled" }).where(and(
      eq(reminderRuns.id, input.runId),
      eq(reminderRuns.schoolId, input.schoolId),
      inArray(reminderRuns.status, ["proposed", "approved"]),
    ));
    if (reminderAffectedRows(cancelled) !== 1) throw new Error("This reminder changed while cancellation was being recorded. Refresh the queue.");
    await addReminderCaseEvent(tx, {
      schoolId: input.schoolId,
      caseId: run.caseId,
      eventType: "reminder_cancelled",
      actorUserId: input.actorUserId,
      note: "Reminder proposal #" + input.runId + " cancelled.",
    });
    await addReminderSecurityAuditEvent(tx, {
      schoolId: input.schoolId,
      actorUserId: input.actorUserId,
      eventType: "cash_assurance_reminder_cancelled",
      targetType: "cash_assurance_reminder_run",
      targetId: input.runId,
      metadata: { cancelled: true, dispatchEnabled: false },
    });
    return { success: true };
  });
}

type FamilyPortalRole = "parent" | "student";
type EvidenceUpload = { base64: string; fileName: string; mimeType: "image/jpeg" | "image/png" | "image/webp" | "application/pdf" };

export type BiodataDocumentUpload = EvidenceUpload;
type BiodataProposal = {
  firstName: string; lastName: string; dateOfBirth: string; gender: "female" | "male" | "other" | "prefer_not_to_say" | "";
  residentialAddress: string; priorSchool: string; guardianName: string; guardianPhone: string; guardianEmail: string;
  stateOfOrigin: string; localGovernmentOfOrigin: string; confidence: "low" | "medium" | "high";
};

function safeBiodataText(value: unknown, max: number) {
  return typeof value === "string" ? value.replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s+/g, " ").trim().slice(0, max) : "";
}

function safeBiodataDate(value: unknown) {
  const date = safeBiodataText(value, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(Date.parse(`${date}T00:00:00.000Z`)) ? date : "";
}

export async function extractBiodataFromDocument(upload: BiodataDocumentUpload) {
  const supportedMimeTypes = new Set(["image/jpeg", "image/png", "image/webp", "application/pdf"]);
  if (!supportedMimeTypes.has(upload.mimeType)) throw new Error("Upload a JPG, PNG, WEBP, or PDF document.");
  const byteLength = Buffer.byteLength(upload.base64, "base64");
  if (!byteLength || byteLength > 4 * 1024 * 1024) throw new Error("The document must be between 1 byte and 4 MB.");
  const documentUrl = `data:${upload.mimeType};base64,${upload.base64}`;
  let response;
  try {
    response = await invokeLLM({
      model: "gemini-3-flash-preview",
      maxTokens: 600,
      messages: [
        { role: "system", content: "Extract only biodata explicitly visible in the supplied resume or identity document. Never infer a field from a filename, document number, photo, address, school name, birthplace, nationality, or context. Do not return passport, national ID, license, voter, bank, tax, or document numbers. A State or Local Government Area of origin must be explicitly labeled as origin; never infer it from residence or birthplace. If any field is unclear, return an empty string. This is a suggestion only; never make an admissions, identity, or eligibility decision. Return only the requested JSON." },
        { role: "user", content: [{ type: "text", text: "Propose biodata fields from this document. Split a clearly stated full name into first and last names only when unambiguous. Return dates as YYYY-MM-DD when explicit. Return a guardian contact only when explicitly labeled guardian, parent, or next of kin. Set confidence for the overall extraction." }, upload.mimeType === "application/pdf" ? { type: "file_url", file_url: { url: documentUrl, mime_type: "application/pdf" } } : { type: "image_url", image_url: { url: documentUrl, detail: "high" } }] },
      ],
      outputSchema: {
        name: "biodata_document_proposal",
        strict: true,
        schema: {
          type: "object",
          properties: {
            firstName: { type: "string" }, lastName: { type: "string" }, dateOfBirth: { type: "string" }, gender: { type: "string", enum: ["female", "male", "other", "prefer_not_to_say", ""] },
            residentialAddress: { type: "string" }, priorSchool: { type: "string" }, guardianName: { type: "string" }, guardianPhone: { type: "string" }, guardianEmail: { type: "string" },
            stateOfOrigin: { type: "string" }, localGovernmentOfOrigin: { type: "string" }, confidence: { type: "string", enum: ["low", "medium", "high"] },
          },
          required: ["firstName", "lastName", "dateOfBirth", "gender", "residentialAddress", "priorSchool", "guardianName", "guardianPhone", "guardianEmail", "stateOfOrigin", "localGovernmentOfOrigin", "confidence"],
          additionalProperties: false,
        },
      },
    });
  } catch {
    throw new Error("Document extraction is temporarily unavailable. Enter the biodata manually or try again shortly.");
  }
  const content = response.choices[0]?.message.content;
  const raw = typeof content === "string" ? content : (content ?? []).filter(part => part.type === "text").map(part => part.text).join("");
  let parsed: BiodataProposal;
  try { parsed = JSON.parse(raw) as BiodataProposal; } catch { throw new Error("The document could not be read clearly. Enter the biodata manually or try a clearer document."); }
  const gender = ["female", "male", "other", "prefer_not_to_say"].includes(parsed.gender) ? parsed.gender : "";
  return {
    proposal: {
      firstName: safeBiodataText(parsed.firstName, 120), lastName: safeBiodataText(parsed.lastName, 120), dateOfBirth: safeBiodataDate(parsed.dateOfBirth), gender,
      residentialAddress: safeBiodataText(parsed.residentialAddress, 500), priorSchool: safeBiodataText(parsed.priorSchool, 255), guardianName: safeBiodataText(parsed.guardianName, 255), guardianPhone: safeBiodataText(parsed.guardianPhone, 48), guardianEmail: safeBiodataText(parsed.guardianEmail, 254),
      stateOfOrigin: safeBiodataText(parsed.stateOfOrigin, 120), localGovernmentOfOrigin: safeBiodataText(parsed.localGovernmentOfOrigin, 120), confidence: parsed.confidence,
    },
    requiresConfirmation: true,
    documentStored: false,
  };
}

async function getFamilyStudentIds(schoolId: number, userId: number, role: FamilyPortalRole) {
  const db = await database();
  if (role === "student") {
    const student = (await db.select().from(studentProfiles).where(and(eq(studentProfiles.schoolId, schoolId), eq(studentProfiles.userId, userId))).limit(1))[0];
    return student ? [student.id] : [];
  }
  const guardian = (await db.select().from(guardians).where(and(eq(guardians.schoolId, schoolId), eq(guardians.userId, userId))).limit(1))[0];
  if (!guardian) return [];
  const relationships = await db.select({ studentId: studentGuardians.studentId }).from(studentGuardians).innerJoin(studentProfiles, eq(studentGuardians.studentId, studentProfiles.id)).where(and(eq(studentGuardians.guardianId, guardian.id), eq(studentProfiles.schoolId, schoolId)));
  return relationships.map(item => item.studentId);
}

function sanitizedEvidenceFileName(value: string) {
  const safe = value.trim().replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 160);
  return safe || "payment-evidence";
}

async function storeFamilyEvidenceUpload(schoolId: number, caseId: number, userId: number, upload: EvidenceUpload) {
  const supportedMimeTypes = new Set(["image/jpeg", "image/png", "image/webp", "application/pdf"]);
  if (!supportedMimeTypes.has(upload.mimeType)) throw new Error("Upload a JPG, PNG, WEBP, or PDF payment document.");
  const bytes = Buffer.from(upload.base64, "base64");
  if (!bytes.length || bytes.length > 5 * 1024 * 1024) throw new Error("Payment evidence must be a file between 1 byte and 5 MB.");
  const name = sanitizedEvidenceFileName(upload.fileName);
  const { key, url } = await storagePut(`schools/${schoolId}/cash-assurance/case-${caseId}/family-${userId}-${crypto.randomUUID()}-${name}`, bytes, upload.mimeType);
  return { key, url, name, mimeType: upload.mimeType, size: bytes.length };
}

export async function getFamilyCashAssuranceData(input: { schoolId: number; userId: number; role: FamilyPortalRole }) {
  const db = await database();
  const studentIds = await getFamilyStudentIds(input.schoolId, input.userId, input.role);
  if (!studentIds.length) return { cases: [], paymentEvidence: [], promises: [], paymentHistory: [] };
  const allCases = await db.select().from(cashAssuranceCases).where(eq(cashAssuranceCases.schoolId, input.schoolId)).orderBy(desc(cashAssuranceCases.updatedAt));
  const caseRows = allCases.filter(item => studentIds.includes(item.studentId));
  const caseIds = new Set(caseRows.map(item => item.id));
  const [links, allInvoices, allPromises, allEvidence, students, allPayments] = await Promise.all([
    db.select().from(cashAssuranceCaseInvoices),
    db.select().from(invoices).where(eq(invoices.schoolId, input.schoolId)),
    db.select().from(paymentPromises).where(eq(paymentPromises.schoolId, input.schoolId)).orderBy(desc(paymentPromises.createdAt)),
    db.select().from(paymentEvidence).where(eq(paymentEvidence.schoolId, input.schoolId)).orderBy(desc(paymentEvidence.createdAt)),
    db.select().from(studentProfiles).where(eq(studentProfiles.schoolId, input.schoolId)),
    db.select().from(payments).where(eq(payments.schoolId, input.schoolId)).orderBy(desc(payments.paidOn)),
  ]);
  const invoiceById = new Map(allInvoices.map(item => [item.id, item]));
  const studentById = new Map(students.map(item => [item.id, item]));
  const familyInvoiceIds = new Set(allInvoices.filter(item => studentIds.includes(item.studentId)).map(item => item.id));
  const evidence = allEvidence.filter(item => caseIds.has(item.caseId));
  const promises = allPromises.filter(item => caseIds.has(item.caseId));
  const safeEvidence = evidence.map(item => ({ id: item.id, caseId: item.caseId, invoiceId: item.invoiceId, amountClaimed: Number(item.amountClaimed), claimedPaidOn: item.claimedPaidOn, source: item.source, providerReference: item.providerReference, status: item.status, evidenceFileUrl: item.evidenceFileUrl, evidenceFileName: item.evidenceFileName, evidenceMimeType: item.evidenceMimeType, evidenceFileSize: item.evidenceFileSize, createdAt: item.createdAt, reviewedAt: item.reviewedAt }));
  const safePromises = promises.map(item => ({ id: item.id, caseId: item.caseId, promisedAmount: Number(item.promisedAmount), promisedOn: item.promisedOn, status: item.status, createdAt: item.createdAt }));
  const paymentHistory = allPayments.filter(item => familyInvoiceIds.has(item.invoiceId)).map(item => {
    const invoice = invoiceById.get(item.invoiceId);
    const student = invoice ? studentById.get(invoice.studentId) : null;
    return { id: item.id, receiptNo: item.receiptNo, amount: Number(item.amount), paidOn: item.paidOn, method: item.method, reference: item.reference, invoiceNo: invoice?.invoiceNo ?? null, student: student ? { id: student.id, firstName: student.firstName, lastName: student.lastName, admissionNo: student.admissionNo } : null };
  });
  return {
    cases: caseRows.map(item => {
      const linkedInvoices = links.filter(link => link.caseId === item.id).map(link => invoiceById.get(link.invoiceId)).filter(Boolean).map(invoice => ({ id: invoice!.id, invoiceNo: invoice!.invoiceNo, dueDate: invoice!.dueDate, total: Number(invoice!.total), amountPaid: Number(invoice!.amountPaid), outstanding: invoiceOutstanding(invoice!) }));
      return { id: item.id, student: studentById.get(item.studentId) ? { id: item.studentId, firstName: studentById.get(item.studentId)!.firstName, lastName: studentById.get(item.studentId)!.lastName, admissionNo: studentById.get(item.studentId)!.admissionNo } : null, status: item.status, priority: item.priority, pausedReason: item.pausedReason, invoices: linkedInvoices, outstanding: linkedInvoices.reduce((sum, invoice) => sum + invoice.outstanding, 0), promises: safePromises.filter(promise => promise.caseId === item.id), evidence: safeEvidence.filter(itemEvidence => itemEvidence.caseId === item.id) };
    }),
    paymentEvidence: safeEvidence,
    promises: safePromises,
    paymentHistory,
  };
}

export async function listFamilyPaymentEvidenceNotifications(input: { schoolId: number; userId: number; role: FamilyPortalRole }) {
  const db = await database();
  const studentIds = await getFamilyStudentIds(input.schoolId, input.userId, input.role);
  if (!studentIds.length) return [];
  const [notifications, evidenceRows, caseRows, students] = await Promise.all([
    db.select().from(familyPaymentEvidenceNotifications).where(and(eq(familyPaymentEvidenceNotifications.schoolId, input.schoolId), eq(familyPaymentEvidenceNotifications.recipientUserId, input.userId))).orderBy(desc(familyPaymentEvidenceNotifications.createdAt)),
    db.select().from(paymentEvidence).where(eq(paymentEvidence.schoolId, input.schoolId)),
    db.select().from(cashAssuranceCases).where(eq(cashAssuranceCases.schoolId, input.schoolId)),
    db.select().from(studentProfiles).where(eq(studentProfiles.schoolId, input.schoolId)),
  ]);
  const evidenceById = new Map(evidenceRows.map(item => [item.id, item]));
  const caseById = new Map(caseRows.map(item => [item.id, item]));
  const studentById = new Map(students.map(item => [item.id, item]));
  return notifications.flatMap(notification => {
    const evidence = evidenceById.get(notification.evidenceId);
    const item = evidence ? caseById.get(evidence.caseId) : undefined;
    if (!evidence || !item || !studentIds.includes(item.studentId) || evidence.createdBy !== input.userId || evidence.status !== notification.decision) return [];
    const student = studentById.get(item.studentId);
    return [{ id: notification.id, evidenceId: evidence.id, decision: notification.decision, readAt: notification.readAt, createdAt: notification.createdAt, amountClaimed: Number(evidence.amountClaimed), claimedPaidOn: evidence.claimedPaidOn, student: student ? { id: student.id, firstName: student.firstName, lastName: student.lastName } : null }];
  });
}

export async function markFamilyPaymentEvidenceNotificationRead(input: { schoolId: number; userId: number; role: FamilyPortalRole; notificationId: number }) {
  const notifications = await listFamilyPaymentEvidenceNotifications({ schoolId: input.schoolId, userId: input.userId, role: input.role });
  const notification = notifications.find(item => item.id === input.notificationId);
  if (!notification) throw new Error("Payment-evidence notification not found.");
  await (await database()).update(familyPaymentEvidenceNotifications).set({ readAt: new Date() }).where(and(eq(familyPaymentEvidenceNotifications.id, input.notificationId), eq(familyPaymentEvidenceNotifications.schoolId, input.schoolId), eq(familyPaymentEvidenceNotifications.recipientUserId, input.userId)));
  return { success: true, evidenceId: notification.evidenceId };
}

export async function submitFamilyPaymentEvidence(input: { schoolId: number; userId: number; role: FamilyPortalRole; caseId: number; invoiceId: number; amountClaimed: number; claimedPaidOn?: string; source: "manual_receipt" | "bank_reference" | "provider_event" | "other"; providerReference?: string; note?: string; upload?: EvidenceUpload }) {
  const allowedStudentIds = await getFamilyStudentIds(input.schoolId, input.userId, input.role);
  const item = await getCashAssuranceCaseOrThrow(input.schoolId, input.caseId);
  if (!allowedStudentIds.includes(item.studentId)) throw new Error("You can only submit payment evidence for a learner linked to your portal.");
  const evidenceFile = input.upload ? await storeFamilyEvidenceUpload(input.schoolId, input.caseId, input.userId, input.upload) : undefined;
  return submitPaymentEvidence({ schoolId: input.schoolId, caseId: input.caseId, invoiceId: input.invoiceId, amountClaimed: input.amountClaimed, claimedPaidOn: input.claimedPaidOn, source: input.source, providerReference: input.providerReference, note: input.note, createdBy: input.userId, evidenceFile });
}

export async function scanFamilyPaymentEvidence(input: { schoolId: number; userId: number; role: FamilyPortalRole; caseId: number; invoiceId: number; upload: EvidenceUpload }) {
  const allowedStudentIds = await getFamilyStudentIds(input.schoolId, input.userId, input.role);
  const item = await getCashAssuranceCaseOrThrow(input.schoolId, input.caseId);
  if (!allowedStudentIds.includes(item.studentId)) throw new Error("You can only scan evidence for a learner linked to your portal.");
  const db = await database();
  const linkedInvoice = (await db.select().from(cashAssuranceCaseInvoices).where(and(eq(cashAssuranceCaseInvoices.caseId, input.caseId), eq(cashAssuranceCaseInvoices.invoiceId, input.invoiceId))).limit(1))[0];
  if (!linkedInvoice) throw new Error("The selected invoice is not linked to this payment case.");
  const supportedMimeTypes = new Set(["image/jpeg", "image/png", "image/webp", "application/pdf"]);
  if (!supportedMimeTypes.has(input.upload.mimeType)) throw new Error("Scan a JPG, PNG, WEBP, or PDF payment document.");
  const byteLength = Buffer.byteLength(input.upload.base64, "base64");
  if (!byteLength || byteLength > 5 * 1024 * 1024) throw new Error("The receipt scan supports documents between 1 byte and 5 MB.");
  const documentUrl = `data:${input.upload.mimeType};base64,${input.upload.base64}`;
  const response = await invokeLLM({
    model: "gemini-3-flash-preview",
    maxTokens: 400,
    messages: [
      { role: "system", content: "You extract only payment receipt information. Never make a payment decision. Do not infer a value from an invoice due date, filename, or unrelated text. If a value is unclear, use 0 for amount or an empty string for date. Return only the requested JSON." },
      { role: "user", content: [{ type: "text", text: "Inspect this payment receipt or transfer proof. Extract the single most likely amount actually paid in Nigerian Naira and the actual payment date in YYYY-MM-DD. Ignore invoice totals, balances, due dates, and reference numbers unless they identify the payment. Set confidence to low, medium, or high." }, input.upload.mimeType === "application/pdf" ? { type: "file_url", file_url: { url: documentUrl, mime_type: "application/pdf" } } : { type: "image_url", image_url: { url: documentUrl, detail: "high" } }] },
    ],
    outputSchema: {
      name: "receipt_extraction",
      strict: true,
      schema: {
        type: "object",
        properties: { amountNgn: { type: "number" }, paidOn: { type: "string" }, confidence: { type: "string", enum: ["low", "medium", "high"] } },
        required: ["amountNgn", "paidOn", "confidence"],
        additionalProperties: false,
      },
    },
  });
  const content = response.choices[0]?.message.content;
  const raw = typeof content === "string" ? content : (content ?? []).filter(part => part.type === "text").map(part => part.text).join("");
  let parsed: { amountNgn: number; paidOn: string; confidence: "low" | "medium" | "high" };
  try { parsed = JSON.parse(raw) as typeof parsed; } catch { throw new Error("The receipt scan did not return a readable result. Enter the amount and date manually."); }
  const amountNgn = Number.isFinite(parsed.amountNgn) && parsed.amountNgn > 0 ? Math.round(parsed.amountNgn * 100) / 100 : null;
  const paidOn = /^\d{4}-\d{2}-\d{2}$/.test(parsed.paidOn) && !Number.isNaN(Date.parse(`${parsed.paidOn}T00:00:00.000Z`)) ? parsed.paidOn : null;
  return { amountNgn, paidOn, confidence: parsed.confidence, requiresConfirmation: true };
}

export async function listStaff(schoolId: number) { return (await database()).select().from(staffProfiles).where(eq(staffProfiles.schoolId, schoolId)).orderBy(staffProfiles.lastName); }
export const createStaff = async (input: Record<string, unknown>) => (await database()).insert(staffProfiles).values(input as typeof staffProfiles.$inferInsert);

export type StaffMigrationRow = {
  sourceRow: number;
  employeeNo: string;
  firstName: string;
  lastName: string;
  jobTitle: string;
  employmentType?: string;
  email?: string;
  phone?: string;
  joinedOn?: string;
  address?: string;
};

type ReviewedStaffMigrationRow = StaffMigrationRow & { errors: string[] };
const staffMigrationEmploymentTypes = new Set(["full_time", "part_time", "contract", "temporary"]);

export function normaliseStaffMigrationRows(rows: StaffMigrationRow[]) {
  if (!Array.isArray(rows) || rows.length < 1) throw new Error("Add at least one staff row before reviewing the migration.");
  if (rows.length > 100) throw new Error("Import no more than 100 staff rows at a time so each batch can be reviewed safely.");
  const seenEmployees = new Map<string, number>();
  const seenEmails = new Map<string, number>();
  const seenPhones = new Map<string, number>();
  return rows.map((row, index) => {
    const sourceRow = Number.isInteger(row.sourceRow) && row.sourceRow > 0 ? row.sourceRow : index + 2;
    const employeeNo = migrationText(row.employeeNo, 48).toUpperCase();
    const firstName = migrationText(row.firstName, 120);
    const lastName = migrationText(row.lastName, 120);
    const jobTitle = migrationText(row.jobTitle, 120);
    const employmentType = migrationText(row.employmentType, 24).toLowerCase() || "full_time";
    const email = migrationText(row.email, 320).toLowerCase() || undefined;
    const phone = migrationText(row.phone, 48) || undefined;
    const joinedOn = migrationText(row.joinedOn, 10) || undefined;
    const address = migrationText(row.address, 2000) || undefined;
    const errors: string[] = [];
    if (employeeNo.length < 2) errors.push("Employee number is required.");
    if (!firstName) errors.push("Staff first name is required.");
    if (!lastName) errors.push("Staff last name is required.");
    if (!jobTitle) errors.push("Job title is required.");
    if (!staffMigrationEmploymentTypes.has(employmentType)) errors.push("Employment type must be full_time, part_time, contract, or temporary.");
    if (email && !studentMigrationEmail.test(email)) errors.push("Staff email is not valid.");
    if (joinedOn && (!studentMigrationDate.test(joinedOn) || Number.isNaN(new Date(`${joinedOn}T00:00:00.000Z`).getTime()))) errors.push("Joined-on date must use YYYY-MM-DD.");
    const existingEmployeeRow = employeeNo ? seenEmployees.get(employeeNo) : undefined;
    if (existingEmployeeRow) errors.push(`Employee number duplicates row ${existingEmployeeRow}.`);
    else if (employeeNo) seenEmployees.set(employeeNo, sourceRow);
    const existingEmailRow = email ? seenEmails.get(email) : undefined;
    if (existingEmailRow) errors.push(`Staff email duplicates row ${existingEmailRow}.`);
    else if (email) seenEmails.set(email, sourceRow);
    const existingPhoneRow = phone ? seenPhones.get(phone) : undefined;
    if (existingPhoneRow) errors.push(`Staff phone duplicates row ${existingPhoneRow}.`);
    else if (phone) seenPhones.set(phone, sourceRow);
    return { sourceRow, employeeNo, firstName, lastName, jobTitle, employmentType, email, phone, joinedOn, address, errors } satisfies ReviewedStaffMigrationRow;
  });
}

export async function previewStaffMigration(input: { schoolId: number; rows: StaffMigrationRow[] }) {
  const rows = normaliseStaffMigrationRows(input.rows);
  const employeeNos = rows.map(row => row.employeeNo).filter(Boolean);
  const emails = rows.map(row => row.email).filter((value): value is string => Boolean(value));
  const phones = rows.map(row => row.phone).filter((value): value is string => Boolean(value));
  const db = await database();
  const [existingEmployeeNos, existingEmails, existingPhones] = await Promise.all([
    employeeNos.length ? db.select({ employeeNo: staffProfiles.employeeNo }).from(staffProfiles).where(and(eq(staffProfiles.schoolId, input.schoolId), inArray(staffProfiles.employeeNo, employeeNos))) : [],
    emails.length ? db.select({ email: staffProfiles.email }).from(staffProfiles).where(and(eq(staffProfiles.schoolId, input.schoolId), inArray(staffProfiles.email, emails))) : [],
    phones.length ? db.select({ phone: staffProfiles.phone }).from(staffProfiles).where(and(eq(staffProfiles.schoolId, input.schoolId), inArray(staffProfiles.phone, phones))) : [],
  ]);
  const existingEmployeeSet = new Set(existingEmployeeNos.map(row => row.employeeNo.toUpperCase()));
  const existingEmailSet = new Set(existingEmails.map(row => row.email?.toLowerCase()).filter(Boolean));
  const existingPhoneSet = new Set(existingPhones.map(row => row.phone).filter(Boolean));
  for (const row of rows) {
    if (existingEmployeeSet.has(row.employeeNo)) row.errors.push("This employee number already belongs to a staff record in this school.");
    if (row.email && existingEmailSet.has(row.email)) row.errors.push("This staff email already belongs to a staff record in this school.");
    if (row.phone && existingPhoneSet.has(row.phone)) row.errors.push("This staff phone already belongs to a staff record in this school.");
  }
  return { rowCount: rows.length, readyCount: rows.filter(row => !row.errors.length).length, errorCount: rows.filter(row => row.errors.length).length, rows: rows.map(row => ({ sourceRow: row.sourceRow, employeeNo: row.employeeNo, firstName: row.firstName, lastName: row.lastName, jobTitle: row.jobTitle, errors: row.errors })) };
}

export async function importStaffMigration(input: { schoolId: number; idempotencyKey: string; rows: StaffMigrationRow[]; importedBy: number }) {
  const rows = normaliseStaffMigrationRows(input.rows);
  if (rows.some(row => row.errors.length)) throw new Error("Fix the row errors shown in the review before confirming this import.");
  const checksum = createHash("sha256").update(JSON.stringify({ rows: rows.map(({ errors: _errors, ...row }) => row) })).digest("hex");
  const db = await database();
  const prior = (await db.select().from(staffMigrationBatches).where(and(eq(staffMigrationBatches.schoolId, input.schoolId), eq(staffMigrationBatches.idempotencyKey, input.idempotencyKey))).limit(1))[0];
  if (prior) {
    if (prior.checksum !== checksum) throw new Error("This import key was already used with different rows. Review the batch and start a new import.");
    if (prior.status === "completed") return { batchId: prior.id, status: "completed" as const, staffCount: prior.staffCount, idempotent: true };
    throw new Error("This staff migration batch is already being processed. Refresh the page before trying again.");
  }
  const review = await previewStaffMigration({ schoolId: input.schoolId, rows });
  if (review.errorCount) throw new Error("The reviewed rows now conflict with existing staff data. Refresh the review and correct the identified rows.");
  return db.transaction(async tx => {
    const createdBatch = await tx.insert(staffMigrationBatches).values({ schoolId: input.schoolId, createdBy: input.importedBy, idempotencyKey: input.idempotencyKey, checksum, rowCount: rows.length, status: "processing" });
    const batchId = Number(createdBatch[0].insertId);
    for (const row of rows) {
      const employmentType = staffMigrationEmploymentTypes.has(row.employmentType ?? "") ? row.employmentType as "full_time" | "part_time" | "contract" | "temporary" : "full_time";
      await tx.insert(staffProfiles).values({ schoolId: input.schoolId, employeeNo: row.employeeNo, firstName: row.firstName, lastName: row.lastName, email: row.email ?? null, phone: row.phone ?? null, jobTitle: row.jobTitle, employmentType, employmentStatus: "active", joinedOn: asDate(row.joinedOn) ?? null, address: row.address ?? null });
    }
    await tx.update(staffMigrationBatches).set({ status: "completed", staffCount: rows.length, completedAt: new Date() }).where(and(eq(staffMigrationBatches.id, batchId), eq(staffMigrationBatches.schoolId, input.schoolId)));
    return { batchId, status: "completed" as const, staffCount: rows.length, idempotent: false };
  });
}

export async function listStaffMigrationBatches(schoolId: number) {
  return (await database()).select({ id: staffMigrationBatches.id, rowCount: staffMigrationBatches.rowCount, staffCount: staffMigrationBatches.staffCount, status: staffMigrationBatches.status, completedAt: staffMigrationBatches.completedAt, createdAt: staffMigrationBatches.createdAt }).from(staffMigrationBatches).where(eq(staffMigrationBatches.schoolId, schoolId)).orderBy(desc(staffMigrationBatches.createdAt)).limit(12);
}

export type AcademicMigrationRow = { sourceRow: number; kind: string; name: string; code?: string; level?: string; arm?: string; capacity?: string | number; description?: string };
type ReviewedAcademicMigrationRow = AcademicMigrationRow & { kind: "class" | "subject"; errors: string[] };

export function normaliseAcademicMigrationRows(rows: AcademicMigrationRow[]) {
  if (!Array.isArray(rows) || rows.length < 1) throw new Error("Add at least one class or subject row before reviewing the migration.");
  if (rows.length > 100) throw new Error("Import no more than 100 academic rows at a time so each batch can be reviewed safely.");
  const seenClassNames = new Map<string, number>();
  const seenSubjectCodes = new Map<string, number>();
  return rows.map((row, index) => {
    const sourceRow = Number.isInteger(row.sourceRow) && row.sourceRow > 0 ? row.sourceRow : index + 2;
    const kindValue = migrationText(row.kind, 16).toLowerCase();
    const kind = kindValue === "class" || kindValue === "subject" ? kindValue : "class";
    const name = migrationText(row.name, kind === "class" ? 120 : 160);
    const code = migrationText(row.code, 32).toUpperCase() || undefined;
    const level = migrationText(row.level, 64) || undefined;
    const arm = migrationText(row.arm, 32) || undefined;
    const capacityText = migrationText(row.capacity, 8);
    const capacity = capacityText ? Number(capacityText) : undefined;
    const description = migrationText(row.description, 5000) || undefined;
    const errors: string[] = [];
    if (!["class", "subject"].includes(kindValue)) errors.push("Kind must be class or subject.");
    if (!name) errors.push(`${kind === "class" ? "Class" : "Subject"} name is required.`);
    if (kind === "subject" && !code) errors.push("Subject code is required.");
    if (capacityText && (!Number.isInteger(capacity) || !capacity || capacity > 5000)) errors.push("Class capacity must be a whole number between 1 and 5000.");
    if (kind === "class" && name) { const previous = seenClassNames.get(name.toLowerCase()); if (previous) errors.push(`Class name duplicates row ${previous}.`); else seenClassNames.set(name.toLowerCase(), sourceRow); }
    if (kind === "subject" && code) { const previous = seenSubjectCodes.get(code); if (previous) errors.push(`Subject code duplicates row ${previous}.`); else seenSubjectCodes.set(code, sourceRow); }
    return { sourceRow, kind, name, code, level, arm, capacity: Number.isInteger(capacity) ? capacity : undefined, description, errors } satisfies ReviewedAcademicMigrationRow;
  });
}

async function assertAcademicMigrationSession(schoolId: number, sessionId: number) {
  const session = (await (await database()).select({ id: academicSessions.id }).from(academicSessions).where(and(eq(academicSessions.id, sessionId), eq(academicSessions.schoolId, schoolId))).limit(1))[0];
  if (!session) throw new Error("Choose an academic session that belongs to this school before importing classes or subjects.");
}

export async function previewAcademicMigration(input: { schoolId: number; sessionId: number; rows: AcademicMigrationRow[] }) {
  await assertAcademicMigrationSession(input.schoolId, input.sessionId);
  const rows = normaliseAcademicMigrationRows(input.rows);
  const classNames = rows.filter(row => row.kind === "class").map(row => row.name).filter(Boolean);
  const subjectCodes = rows.filter(row => row.kind === "subject").map(row => row.code).filter((value): value is string => Boolean(value));
  const db = await database();
  const [existingClasses, existingSubjects] = await Promise.all([
    classNames.length ? db.select({ name: classes.name }).from(classes).where(and(eq(classes.schoolId, input.schoolId), inArray(classes.name, classNames))) : [],
    subjectCodes.length ? db.select({ code: subjects.code }).from(subjects).where(and(eq(subjects.schoolId, input.schoolId), inArray(subjects.code, subjectCodes))) : [],
  ]);
  const existingClassNames = new Set(existingClasses.map(row => row.name.toLowerCase()));
  const existingSubjectCodes = new Set(existingSubjects.map(row => row.code.toUpperCase()));
  for (const row of rows) { if (row.kind === "class" && existingClassNames.has(row.name.toLowerCase())) row.errors.push("This class name already exists in this school."); if (row.kind === "subject" && row.code && existingSubjectCodes.has(row.code)) row.errors.push("This subject code already exists in this school."); }
  return { rowCount: rows.length, classCount: rows.filter(row => row.kind === "class").length, subjectCount: rows.filter(row => row.kind === "subject").length, readyCount: rows.filter(row => !row.errors.length).length, errorCount: rows.filter(row => row.errors.length).length, rows: rows.map(row => ({ sourceRow: row.sourceRow, kind: row.kind, name: row.name, code: row.code, errors: row.errors })) };
}

export async function importAcademicMigration(input: { schoolId: number; sessionId: number; idempotencyKey: string; rows: AcademicMigrationRow[]; importedBy: number }) {
  await assertAcademicMigrationSession(input.schoolId, input.sessionId);
  const rows = normaliseAcademicMigrationRows(input.rows);
  if (rows.some(row => row.errors.length)) throw new Error("Fix the row errors shown in the review before confirming this import.");
  const checksum = createHash("sha256").update(JSON.stringify({ sessionId: input.sessionId, rows: rows.map(({ errors: _errors, ...row }) => row) })).digest("hex");
  const db = await database();
  const prior = (await db.select().from(academicMigrationBatches).where(and(eq(academicMigrationBatches.schoolId, input.schoolId), eq(academicMigrationBatches.idempotencyKey, input.idempotencyKey))).limit(1))[0];
  if (prior) { if (prior.checksum !== checksum) throw new Error("This import key was already used with different rows. Review the batch and start a new import."); if (prior.status === "completed") return { batchId: prior.id, status: "completed" as const, classCount: prior.classCount, subjectCount: prior.subjectCount, idempotent: true }; throw new Error("This academic migration batch is already being processed. Refresh the page before trying again."); }
  const review = await previewAcademicMigration({ schoolId: input.schoolId, sessionId: input.sessionId, rows });
  if (review.errorCount) throw new Error("The reviewed rows now conflict with existing academic data. Refresh the review and correct the identified rows.");
  const classRows = rows.filter(row => row.kind === "class");
  const subjectRows = rows.filter(row => row.kind === "subject");
  return db.transaction(async tx => {
    const createdBatch = await tx.insert(academicMigrationBatches).values({ schoolId: input.schoolId, createdBy: input.importedBy, idempotencyKey: input.idempotencyKey, checksum, sessionId: input.sessionId, rowCount: rows.length, status: "processing" });
    const batchId = Number(createdBatch[0].insertId);
    for (const row of classRows) await tx.insert(classes).values({ schoolId: input.schoolId, sessionId: input.sessionId, name: row.name, level: row.level ?? null, arm: row.arm ?? null, capacity: row.capacity ?? null, status: "active" });
    for (const row of subjectRows) await tx.insert(subjects).values({ schoolId: input.schoolId, code: row.code!, name: row.name, description: row.description ?? null, status: "active" });
    await tx.update(academicMigrationBatches).set({ status: "completed", classCount: classRows.length, subjectCount: subjectRows.length, completedAt: new Date() }).where(and(eq(academicMigrationBatches.id, batchId), eq(academicMigrationBatches.schoolId, input.schoolId)));
    return { batchId, status: "completed" as const, classCount: classRows.length, subjectCount: subjectRows.length, idempotent: false };
  });
}

export async function listAcademicMigrationBatches(schoolId: number) {
  return (await database()).select({ id: academicMigrationBatches.id, rowCount: academicMigrationBatches.rowCount, classCount: academicMigrationBatches.classCount, subjectCount: academicMigrationBatches.subjectCount, status: academicMigrationBatches.status, completedAt: academicMigrationBatches.completedAt, createdAt: academicMigrationBatches.createdAt }).from(academicMigrationBatches).where(eq(academicMigrationBatches.schoolId, schoolId)).orderBy(desc(academicMigrationBatches.createdAt)).limit(12);
}
export const createDepartment = async (input: { schoolId: number; name: string; code?: string }) => (await database()).insert(departments).values(input);
async function ensureStaffBelongsToSchool(schoolId: number, staffId: number) {
  const row = (await database()).select({ id: staffProfiles.id }).from(staffProfiles).where(and(eq(staffProfiles.id, staffId), eq(staffProfiles.schoolId, schoolId))).limit(1);
  if (!(await row)[0]) throw new Error("The selected staff member does not belong to this school.");
}

async function ensureDepartmentBelongsToSchool(schoolId: number, departmentId: number | undefined) {
  if (departmentId === undefined) return;
  const row = (await database()).select({ id: departments.id }).from(departments).where(and(eq(departments.id, departmentId), eq(departments.schoolId, schoolId))).limit(1);
  if (!(await row)[0]) throw new Error("The selected department does not belong to this school.");
}

async function ensureAnnouncementBelongsToSchool(schoolId: number, announcementId: number) {
  const row = (await database()).select({ id: announcements.id }).from(announcements).where(and(eq(announcements.id, announcementId), eq(announcements.schoolId, schoolId))).limit(1);
  if (!(await row)[0]) throw new Error("The announcement does not belong to this school.");
}

async function ensureLeaveBelongsToSchool(schoolId: number, leaveId: number) {
  const row = (await database()).select({ id: leaveRequests.id }).from(leaveRequests).where(and(eq(leaveRequests.id, leaveId), eq(leaveRequests.schoolId, schoolId))).limit(1);
  if (!(await row)[0]) throw new Error("The leave request does not belong to this school.");
}

export async function assignStaffDepartment(schoolId: number, staffId: number, departmentId: number | undefined) {
  await ensureStaffBelongsToSchool(schoolId, staffId);
  await ensureDepartmentBelongsToSchool(schoolId, departmentId);
  await (await database()).update(staffProfiles).set({ departmentId: departmentId ?? null }).where(and(eq(staffProfiles.schoolId, schoolId), eq(staffProfiles.id, staffId)));
  return { success: true };
}
export const createStaffDuty = async (input: { schoolId: number; staffId: number; title: string; description?: string; startsOn?: string }) => {
  await ensureStaffBelongsToSchool(input.schoolId, input.staffId);
  return (await database()).insert(staffDuties).values({ ...input, startsOn: asDate(input.startsOn) });
};
export const createLeaveRequest = async (input: { schoolId: number; staffId: number; leaveType: "annual" | "sick" | "maternity" | "paternity" | "compassionate" | "other"; startsOn: string; endsOn: string; reason: string; requestedByUserId?: number; requesterIsManagement?: boolean }) => {
  await ensureStaffBelongsToSchool(input.schoolId, input.staffId);
  if (!input.requesterIsManagement) {
    const own = (await (await database()).select({ id: staffProfiles.id }).from(staffProfiles).where(and(eq(staffProfiles.id, input.staffId), eq(staffProfiles.schoolId, input.schoolId), eq(staffProfiles.userId, input.requestedByUserId ?? -1))).limit(1))[0];
    if (!own) throw new Error("You can only request leave for your own staff profile.");
  }
  if (input.endsOn < input.startsOn) throw new Error("Leave end date cannot be before the start date.");
  const { requestedByUserId: _r, requesterIsManagement: _m, ...leave } = input; return (await database()).insert(leaveRequests).values({ ...leave, startsOn: asDate(input.startsOn)!, endsOn: asDate(input.endsOn)! });
};
export async function reviewLeaveRequest(schoolId: number, leaveId: number, status: "approved" | "declined", reviewNote: string | undefined, reviewedBy: number) {
  await ensureLeaveBelongsToSchool(schoolId, leaveId);
  await (await database()).update(leaveRequests).set({ status, reviewNote: reviewNote ?? null, reviewedBy }).where(and(eq(leaveRequests.id, leaveId), eq(leaveRequests.schoolId, schoolId)));
  return { success: true };
}
export async function createPayrollRecord(input: { schoolId: number; staffId: number; periodLabel: string; grossPay: number; deductions?: number }) {
  await ensureStaffBelongsToSchool(input.schoolId, input.staffId);
  const deductions = input.deductions ?? 0;
  if (deductions > input.grossPay) throw new Error("Deductions cannot exceed gross pay.");
  return (await database()).insert(payrollRecords).values({ ...input, grossPay: String(input.grossPay), deductions: String(deductions), netPay: String(input.grossPay - deductions) });
}
export async function createPerformanceNote(input: { schoolId: number; staffId: number; authorId: number; title: string; note: string; visibility: "private" | "shared" }) {
  await ensureStaffBelongsToSchool(input.schoolId, input.staffId);
  return (await database()).insert(performanceNotes).values(input);
}
export async function listStaffOperations(schoolId: number) {
  const db = await database();
  const [leaves, payroll, notes, departmentRows, duties] = await Promise.all([
    db.select().from(leaveRequests).where(eq(leaveRequests.schoolId, schoolId)).orderBy(desc(leaveRequests.createdAt)),
    db.select().from(payrollRecords).where(eq(payrollRecords.schoolId, schoolId)).orderBy(desc(payrollRecords.createdAt)),
    db.select().from(performanceNotes).where(eq(performanceNotes.schoolId, schoolId)).orderBy(desc(performanceNotes.createdAt)),
    db.select().from(departments).where(eq(departments.schoolId, schoolId)).orderBy(departments.name),
    db.select().from(staffDuties).where(eq(staffDuties.schoolId, schoolId)).orderBy(desc(staffDuties.createdAt)),
  ]);
  return { leaves, payroll, notes, departments: departmentRows, duties };
}

export async function listAnnouncements(schoolId: number, role?: string, userId?: number) {
  if (role === "parent" || role === "student") {
    const db = await database();
    let studentIds: number[] = [];
    if (role === "parent" && userId) {
      const guardian = (await db.select({ id: guardians.id }).from(guardians).where(and(eq(guardians.schoolId, schoolId), eq(guardians.userId, userId))).limit(1))[0];
      if (guardian) studentIds = (await db.select({ studentId: studentGuardians.studentId }).from(studentGuardians).where(eq(studentGuardians.guardianId, guardian.id))).map(row => row.studentId);
    }
    if (role === "student" && userId) {
      const student = (await db.select({ id: studentProfiles.id }).from(studentProfiles).where(and(eq(studentProfiles.schoolId, schoolId), eq(studentProfiles.userId, userId))).limit(1))[0];
      if (student) studentIds = [student.id];
    }
    return listFamilyPortalAnnouncements(schoolId, role === "parent" ? "guardians" : "students", studentIds);
  }
  return (await database()).select().from(announcements).where(eq(announcements.schoolId, schoolId)).orderBy(desc(announcements.createdAt));
}
export function familyAnnouncementVisible(item: { audience: string; classId: number | null }, audience: "guardians" | "students", classIds: number[]) {
  return item.audience === "everyone" || item.audience === audience || (item.audience === "class" && item.classId !== null && classIds.includes(item.classId));
}
async function listFamilyPortalAnnouncements(schoolId: number, audience: "guardians" | "students", studentIds: number[] = []) {
  const db = await database();
  const enrolmentRows = studentIds.length ? await db.select({ classId: enrollments.classId }).from(enrollments).where(and(eq(enrollments.schoolId, schoolId), inArray(enrollments.studentId, studentIds), eq(enrollments.status, "active"))) : [];
  const classIds = Array.from(new Set(enrolmentRows.map(item => item.classId)));
  const rows = await db.select().from(announcements).where(and(eq(announcements.schoolId, schoolId), eq(announcements.status, "published"))).orderBy(desc(announcements.publishedAt), desc(announcements.createdAt));
  return rows.filter(item => familyAnnouncementVisible(item, audience, classIds));
}
export async function createAnnouncement(input: { schoolId: number; title: string; body: string; audience: "everyone" | "staff" | "students" | "guardians" | "class"; classId?: number; publish?: boolean; createdBy: number }) {
  if (input.audience === "class") {
    if (!input.classId) throw new Error("Choose a class for a class announcement.");
    const classRow = (await (await database()).select({ id: classes.id }).from(classes).where(and(eq(classes.id, input.classId), eq(classes.schoolId, input.schoolId))).limit(1))[0];
    if (!classRow) throw new Error("Class was not found in this school.");
  }
  const now = new Date(); const result = await (await database()).insert(announcements).values({ ...input, classId: input.audience === "class" ? input.classId : null, status: input.publish ? "published" : "draft", publishedAt: input.publish ? now : null }); return { announcementId: Number(result[0].insertId) }; }
export async function publishAnnouncement(schoolId: number, announcementId: number) {
  await ensureAnnouncementBelongsToSchool(schoolId, announcementId);
  await (await database()).update(announcements).set({ status: "published", publishedAt: new Date() }).where(and(eq(announcements.id, announcementId), eq(announcements.schoolId, schoolId)));
  return { success: true };
}
export async function createMessageLog(input: { schoolId: number; channel: "in_app" | "email" | "sms" | "whatsapp"; audience: "everyone" | "staff" | "students" | "guardians" | "class"; subject?: string; body: string; recipientCount: number; providerMessageId?: string; createdBy: number }) {
  const db = await database();
  const isInApp = input.channel === "in_app";
  const result = await db.insert(messageLogs).values({ ...input, status: isInApp ? "sent" : "queued", sentAt: isInApp ? new Date() : null });
  if (isInApp) {
    await db.insert(announcements).values({ schoolId: input.schoolId, title: input.subject ?? "School message", body: input.body, audience: input.audience, status: "published", publishedAt: new Date(), createdBy: input.createdBy });
  }
  return { messageId: Number(result[0].insertId) };
}

export async function updateMessageLogDelivery(input: { schoolId: number; messageId: number; status: "sent" | "failed"; providerMessageId?: string }) {
  await (await database()).update(messageLogs).set({ status: input.status, providerMessageId: input.providerMessageId ?? null, sentAt: input.status === "sent" ? new Date() : null }).where(and(eq(messageLogs.id, input.messageId), eq(messageLogs.schoolId, input.schoolId)));
}

export async function listMessageLogs(schoolId: number) {
  return (await database()).select().from(messageLogs).where(eq(messageLogs.schoolId, schoolId)).orderBy(desc(messageLogs.createdAt));
}

async function getPublishedReportCards(schoolId: number, studentIds: number[]) {
  if (!studentIds.length) return [];
  const db = await database();
  const publications = await db.select().from(resultPublications).where(and(eq(resultPublications.schoolId, schoolId), eq(resultPublications.status, "published"))).orderBy(desc(resultPublications.publishedAt));
  const cards = [];
  for (const publication of publications) {
    for (const studentId of studentIds) {
      try {
        const card = await getStudentReportCard(schoolId, studentId, publication.termId);
        if (card.classId !== publication.classId) continue;
        cards.push({ studentId, termId: publication.termId, classId: publication.classId, publishedAt: publication.publishedAt, average: card.average, cumulativeAverage: card.cumulativeAverage, cumulative: card.cumulative, cumulativePosition: card.cumulativePosition, position: card.position, entries: card.entries });
      } catch { continue; }
    }
  }
  return cards.filter(card => card.entries.length > 0);
}

async function getFamilyPortalExtras(schoolId: number, studentIds: number[], invoiceRows: { id: number; studentId: number; status: string }[]) {
  const db = await database();
  const visibleInvoices = invoiceRows.filter(item => studentIds.includes(item.studentId) && item.status !== "draft" && item.status !== "void");
  if (!studentIds.length) return { invoices: visibleInvoices, enrolments: [], classes: [], timetable: [], payments: [], homework: [], homeworkSubmissions: [], promotions: [], graduations: [] };
  const enrolmentRows = await db.select().from(enrollments).where(and(eq(enrollments.schoolId, schoolId), inArray(enrollments.studentId, studentIds), eq(enrollments.status, "active")));
  const classIds = Array.from(new Set(enrolmentRows.map(item => item.classId)));
  const invoiceIds = visibleInvoices.map(item => item.id);
  const [classRows, timetableRows, subjectRows, paymentRows] = await Promise.all([
    classIds.length ? db.select().from(classes).where(and(eq(classes.schoolId, schoolId), inArray(classes.id, classIds))) : Promise.resolve([]),
    classIds.length ? db.select().from(timetableEntries).where(and(eq(timetableEntries.schoolId, schoolId), inArray(timetableEntries.classId, classIds))) : Promise.resolve([]),
    db.select().from(subjects).where(eq(subjects.schoolId, schoolId)),
    invoiceIds.length ? db.select().from(payments).where(and(eq(payments.schoolId, schoolId), inArray(payments.invoiceId, invoiceIds))).orderBy(desc(payments.paidOn)) : Promise.resolve([]),
  ]);
  const subjectName = new Map(subjectRows.map(item => [item.id, item.name]));
  const [homeworkRows, submissionRows, promotionRows, graduationRows] = await Promise.all([
    opsList(schoolId, "homework"),
    opsList(schoolId, "homework_submission"),
    opsList(schoolId, "promotion"),
    opsList(schoolId, "graduation"),
  ]);
  return {
    homework: homeworkRows
      .map(row => ({ ...(row.payload as Homework), id: row.recordId }))
      .filter(item => classIds.includes(item.classId) && item.status !== "archived"),
    homeworkSubmissions: submissionRows
      .map(row => ({ ...(row.payload as HomeworkSubmission), id: row.recordId }))
      .filter(item => studentIds.includes(item.studentId)),
    invoices: visibleInvoices,
    enrolments: enrolmentRows,
    classes: classRows,
    timetable: timetableRows.map(item => ({ ...item, subjectName: subjectName.get(item.subjectId) ?? "Lesson" })),
    payments: paymentRows,
    promotions: promotionRows
      .map(row => parentVisiblePromotion(row.payload as Record<string, any>))
      .filter((item): item is Record<string, any> => item !== null && studentIds.includes(Number(item.studentId)))
      .map(item => ({
        studentId: Number(item.studentId),
        status: item.status,
        finalDecision: item.finalDecision,
        sessionName: item.sessionName,
        nextSessionName: item.nextSessionName,
        className: item.className,
        targetClassName: item.targetClassName,
        approvedAt: item.approvedAt,
      })),
    graduations: graduationRows
      .map(row => parentVisibleGraduation(row.payload as Record<string, any>))
      .filter((item): item is Record<string, any> => item !== null && studentIds.includes(Number(item.studentId)))
      .map(item => ({
        studentId: Number(item.studentId),
        status: item.status,
        finalDecision: item.finalDecision,
        sessionName: item.sessionName,
        nextSessionName: item.nextSessionName,
        className: item.className,
        certificateReference: item.certificateReference,
        certificateReady: item.certificateReady,
        graduationYear: item.graduationYear,
        approvedAt: item.approvedAt,
      })),
  };
}

export async function getGuardianPortal(schoolId: number, userId: number) {
  const db = await database();
  const guardian = (await db.select().from(guardians).where(and(eq(guardians.schoolId, schoolId), eq(guardians.userId, userId))).limit(1))[0];
  if (!guardian) return { guardian: null, students: [], attendance: [], invoices: [], reportCards: [], announcements: [], enrolments: [], classes: [], timetable: [], payments: [], homework: [], homeworkSubmissions: [], promotions: [], graduations: [] };
  const wards = await db.select({ student: studentProfiles }).from(studentGuardians).innerJoin(studentProfiles, eq(studentGuardians.studentId, studentProfiles.id)).where(and(eq(studentGuardians.guardianId, guardian.id), eq(studentProfiles.schoolId, schoolId)));
  const studentIds = wards.map(row => row.student.id);
  const [attendance, invoiceRows, reportCards, portalAnnouncements] = await Promise.all([
    studentIds.length ? db.select().from(attendanceRecords).where(and(eq(attendanceRecords.schoolId, schoolId), inArray(attendanceRecords.studentId, studentIds))).orderBy(desc(attendanceRecords.attendanceDate)) : Promise.resolve([]),
    studentIds.length ? db.select().from(invoices).where(and(eq(invoices.schoolId, schoolId), inArray(invoices.studentId, studentIds))).orderBy(desc(invoices.createdAt)) : Promise.resolve([]),
    getPublishedReportCards(schoolId, studentIds),
    listFamilyPortalAnnouncements(schoolId, "guardians", studentIds),
  ]);
  const extras = await getFamilyPortalExtras(schoolId, studentIds, invoiceRows);
  return { guardian, students: wards.map(row => row.student), attendance: attendance.filter(item => item.studentId && studentIds.includes(item.studentId)), reportCards, announcements: portalAnnouncements, ...extras };
}

export async function getStudentPortal(schoolId: number, userId: number) {
  const db = await database();
  const student = (await db.select().from(studentProfiles).where(and(eq(studentProfiles.schoolId, schoolId), eq(studentProfiles.userId, userId))).limit(1))[0];
  if (!student) return { student: null, attendance: [], invoices: [], reportCards: [], announcements: [], programProgress: [], enrolments: [], classes: [], timetable: [], payments: [], homework: [], homeworkSubmissions: [], promotions: [], graduations: [] };
  const [attendance, invoiceRows, reportCards, portalAnnouncements, programRows] = await Promise.all([
    db.select().from(attendanceRecords).where(and(eq(attendanceRecords.schoolId, schoolId), eq(attendanceRecords.studentId, student.id))).orderBy(desc(attendanceRecords.attendanceDate)),
    db.select().from(invoices).where(and(eq(invoices.schoolId, schoolId), eq(invoices.studentId, student.id))).orderBy(desc(invoices.createdAt)),
    getPublishedReportCards(schoolId, [student.id]),
    listFamilyPortalAnnouncements(schoolId, "students", [student.id]),
    db.select().from(programEnrollments).where(and(eq(programEnrollments.schoolId, schoolId), eq(programEnrollments.studentId, student.id))).orderBy(desc(programEnrollments.createdAt)),
  ]);
  const programIds = Array.from(new Set(programRows.map(item => item.programId)));
  const enrollmentIds = programRows.map(item => item.id);
  const [programs, cohorts, programAttendance, activePathways, activeModules, activeMilestones, milestoneEvidence] = await Promise.all([
    programIds.length ? db.select().from(learningPrograms).where(and(eq(learningPrograms.schoolId, schoolId), inArray(learningPrograms.id, programIds))) : Promise.resolve([]),
    programRows.some(item => item.cohortId) ? db.select().from(programCohorts).where(and(eq(programCohorts.schoolId, schoolId), inArray(programCohorts.id, programRows.flatMap(item => item.cohortId ? [item.cohortId] : [])))) : Promise.resolve([]),
    enrollmentIds.length ? db.select().from(programAttendanceRecords).where(and(eq(programAttendanceRecords.schoolId, schoolId), inArray(programAttendanceRecords.enrollmentId, enrollmentIds))).orderBy(desc(programAttendanceRecords.attendanceDate)) : Promise.resolve([]),
    programIds.length ? db.select().from(programCurriculumPathways).where(and(eq(programCurriculumPathways.schoolId, schoolId), inArray(programCurriculumPathways.programId, programIds), eq(programCurriculumPathways.status, "active"))).orderBy(programCurriculumPathways.sortOrder) : Promise.resolve([]),
    programIds.length ? db.select().from(programCurriculumModules).where(and(eq(programCurriculumModules.schoolId, schoolId), inArray(programCurriculumModules.programId, programIds), eq(programCurriculumModules.status, "active"))).orderBy(programCurriculumModules.sortOrder) : Promise.resolve([]),
    programIds.length ? db.select().from(programCurriculumMilestones).where(and(eq(programCurriculumMilestones.schoolId, schoolId), inArray(programCurriculumMilestones.programId, programIds), eq(programCurriculumMilestones.status, "active"))).orderBy(programCurriculumMilestones.sortOrder) : Promise.resolve([]),
    enrollmentIds.length ? db.select().from(programMilestoneEvidenceSubmissions).where(and(eq(programMilestoneEvidenceSubmissions.schoolId, schoolId), inArray(programMilestoneEvidenceSubmissions.enrollmentId, enrollmentIds))).orderBy(desc(programMilestoneEvidenceSubmissions.updatedAt)) : Promise.resolve([]),
  ]);
  const reviewedProgress = enrollmentIds.length ? await db.select().from(programMilestoneProgress).where(and(eq(programMilestoneProgress.schoolId, schoolId), inArray(programMilestoneProgress.enrollmentId, enrollmentIds))) : [];
  const pathwayById = new Map(activePathways.map(item => [item.id, item]));
  const moduleById = new Map(activeModules.map(item => [item.id, item]));
  const programById = new Map(programs.map(item => [item.id, item]));
  const cohortById = new Map(cohorts.map(item => [item.id, item]));
  const programProgress = programRows.map(enrollment => {
    const attendanceEntries = programAttendance.filter(item => item.enrollmentId === enrollment.id);
    const attended = attendanceEntries.filter(item => item.status === "present" || item.status === "late").length;
    const milestones = activeMilestones.filter(item => item.programId === enrollment.programId);
    const progress = reviewedProgress.filter(item => item.enrollmentId === enrollment.id);
    const reviewedComplete = progress.filter(item => item.status === "reviewed_complete").length;
    return { id: enrollment.id, status: enrollment.status, enrolledOn: enrollment.enrolledOn, completedAt: enrollment.completionConfirmedAt, programTitle: programById.get(enrollment.programId)?.title ?? "Programme unavailable", deliveryMode: programById.get(enrollment.programId)?.deliveryMode ?? null, cohortName: enrollment.cohortId ? cohortById.get(enrollment.cohortId)?.name ?? null : null, attendance: { total: attendanceEntries.length, attended, lastRecordedOn: attendanceEntries[0]?.attendanceDate ?? null }, milestones: milestones.map(item => { const review = progress.find(entry => entry.milestoneId === item.id); const evidence = milestoneEvidence.find(entry => entry.enrollmentId === enrollment.id && entry.milestoneId === item.id); const module = moduleById.get(item.moduleId); const pathway = module?.pathwayId ? pathwayById.get(module.pathwayId) : null; return { id: item.id, title: item.title, sortOrder: item.sortOrder, moduleTitle: module?.title ?? null, pathwayTitle: pathway?.title ?? null, pathwayType: pathway?.pathwayType ?? null, status: review?.status ?? "not_started", reviewedAt: review?.reviewedAt ?? null, note: review?.note ?? null, evidence: evidence ? { id: evidence.id, status: evidence.status, evidenceNote: evidence.evidenceNote, reviewNote: evidence.reviewNote, submittedAt: evidence.submittedAt, reviewedAt: evidence.reviewedAt } : null }; }), milestoneSummary: { total: milestones.length, reviewedComplete, inProgress: progress.filter(item => item.status === "in_progress").length } };
  });
  const extras = await getFamilyPortalExtras(schoolId, [student.id], invoiceRows);
  return { student, attendance, reportCards, announcements: portalAnnouncements, programProgress, ...extras };
}

export type LearningOperatingType = "school" | "vocational_institute" | "coaching_centre" | "online_training_provider" | "hybrid_learning_provider" | "corporate_academy";

export async function updateLearningOperatingType(input: { schoolId: number; operatingType: LearningOperatingType }) {
  const db = await database();
  const school = (await db.select({ id: schools.id }).from(schools).where(eq(schools.id, input.schoolId)).limit(1))[0];
  if (!school) throw new Error("Learning organisation not found.");
  await db.update(schools).set({ operatingType: input.operatingType }).where(eq(schools.id, input.schoolId));
  return { success: true, operatingType: input.operatingType };
}

export async function getLearningOperatingType(schoolId: number): Promise<LearningOperatingType> {
  const school = (await (await database()).select({ operatingType: schools.operatingType }).from(schools).where(eq(schools.id, schoolId)).limit(1))[0];
  return school?.operatingType ?? "school";
}

export async function listLearningEvidenceSources(schoolId: number) {
  return (await database()).select().from(learningEvidenceSources).where(eq(learningEvidenceSources.schoolId, schoolId)).orderBy(desc(learningEvidenceSources.createdAt));
}

export async function createLearningEvidenceSource(input: { schoolId: number; title: string; organisation: string; sourceUrl: string; category: "institution_approved" | "professional_body" | "learning_resource"; allowedUse: string; createdBy: number; approvedBy: number }) {
  const db = await database();
  const existing = (await db.select({ id: learningEvidenceSources.id }).from(learningEvidenceSources).where(and(eq(learningEvidenceSources.schoolId, input.schoolId), eq(learningEvidenceSources.title, input.title))).limit(1))[0];
  if (existing) throw new Error("A source with this title already exists for this learning organisation.");
  const created = await db.insert(learningEvidenceSources).values({ ...input, status: "active" });
  return { evidenceSourceId: Number(created[0].insertId), status: "active" as const };
}

export async function getLearningOperationsWorkspace(schoolId: number) {
  const db = await database();
  const [school, programs, cohorts, assignments, enrolments, attendance, fees, pathways, modules, milestones, materials, milestoneProgress, milestoneEvidence, staff, learners, evidenceSources, experienceProfiles, certificationPolicies, certificates] = await Promise.all([
    db.select({ operatingType: schools.operatingType }).from(schools).where(eq(schools.id, schoolId)).limit(1),
    db.select().from(learningPrograms).where(eq(learningPrograms.schoolId, schoolId)).orderBy(desc(learningPrograms.createdAt)),
    db.select().from(programCohorts).where(eq(programCohorts.schoolId, schoolId)).orderBy(desc(programCohorts.createdAt)),
    db.select().from(programInstructorAssignments).where(eq(programInstructorAssignments.schoolId, schoolId)).orderBy(desc(programInstructorAssignments.createdAt)),
    db.select().from(programEnrollments).where(eq(programEnrollments.schoolId, schoolId)).orderBy(desc(programEnrollments.createdAt)),
    db.select().from(programAttendanceRecords).where(eq(programAttendanceRecords.schoolId, schoolId)).orderBy(desc(programAttendanceRecords.attendanceDate)),
    db.select().from(programFeeStructures).where(eq(programFeeStructures.schoolId, schoolId)).orderBy(desc(programFeeStructures.createdAt)),
    db.select().from(programCurriculumPathways).where(eq(programCurriculumPathways.schoolId, schoolId)).orderBy(programCurriculumPathways.programId, programCurriculumPathways.sortOrder),
    db.select().from(programCurriculumModules).where(eq(programCurriculumModules.schoolId, schoolId)).orderBy(programCurriculumModules.programId, programCurriculumModules.sortOrder),
    db.select().from(programCurriculumMilestones).where(eq(programCurriculumMilestones.schoolId, schoolId)).orderBy(programCurriculumMilestones.moduleId, programCurriculumMilestones.sortOrder),
    db.select().from(programCourseMaterials).where(eq(programCourseMaterials.schoolId, schoolId)).orderBy(desc(programCourseMaterials.createdAt)),
    db.select().from(programMilestoneProgress).where(eq(programMilestoneProgress.schoolId, schoolId)).orderBy(desc(programMilestoneProgress.updatedAt)),
    db.select().from(programMilestoneEvidenceSubmissions).where(eq(programMilestoneEvidenceSubmissions.schoolId, schoolId)).orderBy(desc(programMilestoneEvidenceSubmissions.updatedAt)),
    db.select({ id: staffProfiles.id, firstName: staffProfiles.firstName, lastName: staffProfiles.lastName, jobTitle: staffProfiles.jobTitle, employmentStatus: staffProfiles.employmentStatus }).from(staffProfiles).where(eq(staffProfiles.schoolId, schoolId)).orderBy(staffProfiles.lastName),
    db.select({ id: studentProfiles.id, firstName: studentProfiles.firstName, lastName: studentProfiles.lastName, admissionNo: studentProfiles.admissionNo, status: studentProfiles.status }).from(studentProfiles).where(eq(studentProfiles.schoolId, schoolId)).orderBy(studentProfiles.lastName),
    db.select().from(learningEvidenceSources).where(eq(learningEvidenceSources.schoolId, schoolId)).orderBy(desc(learningEvidenceSources.createdAt)),
    db.select().from(learningExperienceProfiles).where(eq(learningExperienceProfiles.schoolId, schoolId)).orderBy(desc(learningExperienceProfiles.createdAt)),
    db.select().from(programCertificationPolicies).where(eq(programCertificationPolicies.schoolId, schoolId)).orderBy(desc(programCertificationPolicies.createdAt)),
    db.select().from(programCertificates).where(eq(programCertificates.schoolId, schoolId)).orderBy(desc(programCertificates.issuedAt)),
  ]);
  const programById = new Map(programs.map(item => [item.id, item]));
  const cohortById = new Map(cohorts.map(item => [item.id, item]));
  const pathwayById = new Map(pathways.map(item => [item.id, item]));
  const moduleById = new Map(modules.map(item => [item.id, item]));
  const staffById = new Map(staff.map(item => [item.id, item]));
  const learnerById = new Map(learners.map(item => [item.id, item]));
  return {
    operatingType: school[0]?.operatingType ?? "school",
    programs: programs.map(item => ({ ...item, cohorts: cohorts.filter(cohort => cohort.programId === item.id).length, activeEnrolments: enrolments.filter(enrolment => enrolment.programId === item.id && enrolment.status === "active").length, activeInstructors: assignments.filter(assignment => assignment.programId === item.id && assignment.status === "active").length, activeFeeStructures: fees.filter(fee => fee.programId === item.id && fee.status === "active").length, activePathways: pathways.filter(pathway => pathway.programId === item.id && pathway.status === "active").length, activeModules: modules.filter(module => module.programId === item.id && module.status === "active").length })),
    cohorts: cohorts.map(item => ({ ...item, programTitle: programById.get(item.programId)?.title ?? "Unavailable programme", activeEnrolments: enrolments.filter(enrolment => enrolment.cohortId === item.id && enrolment.status === "active").length })),
    assignments: assignments.map(item => ({ ...item, programTitle: programById.get(item.programId)?.title ?? "Unavailable programme", cohortName: item.cohortId ? cohortById.get(item.cohortId)?.name ?? "Unavailable cohort" : null, staffName: staffById.get(item.staffId) ? `${staffById.get(item.staffId)!.firstName} ${staffById.get(item.staffId)!.lastName}` : "Unavailable instructor" })),
    enrolments: enrolments.map(item => ({ ...item, programTitle: programById.get(item.programId)?.title ?? "Unavailable programme", cohortName: item.cohortId ? cohortById.get(item.cohortId)?.name ?? "Unavailable cohort" : null, learnerName: learnerById.get(item.studentId) ? `${learnerById.get(item.studentId)!.firstName} ${learnerById.get(item.studentId)!.lastName}` : "Unavailable learner" })),
    attendance: attendance.map(item => ({ ...item, learnerName: learnerById.get(enrolments.find(enrolment => enrolment.id === item.enrollmentId)?.studentId ?? -1) ? `${learnerById.get(enrolments.find(enrolment => enrolment.id === item.enrollmentId)!.studentId)!.firstName} ${learnerById.get(enrolments.find(enrolment => enrolment.id === item.enrollmentId)!.studentId)!.lastName}` : "Unavailable learner", programTitle: programById.get(enrolments.find(enrolment => enrolment.id === item.enrollmentId)?.programId ?? -1)?.title ?? "Unavailable programme" })),
    fees: fees.map(item => ({ ...item, programTitle: programById.get(item.programId)?.title ?? "Unavailable programme", cohortName: item.cohortId ? cohortById.get(item.cohortId)?.name ?? "Unavailable cohort" : null })),
    pathways: pathways.map(item => ({ ...item, programTitle: programById.get(item.programId)?.title ?? "Unavailable programme", modules: modules.filter(module => module.pathwayId === item.id).length, activeModules: modules.filter(module => module.pathwayId === item.id && module.status === "active").length })),
    modules: modules.map(item => ({ ...item, programTitle: programById.get(item.programId)?.title ?? "Unavailable programme", pathwayTitle: item.pathwayId ? pathwayById.get(item.pathwayId)?.title ?? "Unavailable pathway" : null, milestones: milestones.filter(milestone => milestone.moduleId === item.id).length, activeMilestones: milestones.filter(milestone => milestone.moduleId === item.id && milestone.status === "active").length })),
    milestones: milestones.map(item => ({ ...item, programTitle: programById.get(item.programId)?.title ?? "Unavailable programme", moduleTitle: moduleById.get(item.moduleId)?.title ?? "Unavailable module" })),
    materials: materials.map(item => ({ ...item, programTitle: programById.get(item.programId)?.title ?? "Unavailable programme", moduleTitle: item.moduleId ? moduleById.get(item.moduleId)?.title ?? "Unavailable module" : null })),
    milestoneProgress: milestoneProgress.map(item => ({ ...item, learnerName: learnerById.get(enrolments.find(enrolment => enrolment.id === item.enrollmentId)?.studentId ?? -1) ? `${learnerById.get(enrolments.find(enrolment => enrolment.id === item.enrollmentId)!.studentId)!.firstName} ${learnerById.get(enrolments.find(enrolment => enrolment.id === item.enrollmentId)!.studentId)!.lastName}` : "Unavailable learner", programTitle: programById.get(enrolments.find(enrolment => enrolment.id === item.enrollmentId)?.programId ?? -1)?.title ?? "Unavailable programme", milestoneTitle: milestones.find(milestone => milestone.id === item.milestoneId)?.title ?? "Unavailable milestone" })),
    milestoneEvidence: milestoneEvidence.map(item => ({ ...item, learnerName: learnerById.get(enrolments.find(enrolment => enrolment.id === item.enrollmentId)?.studentId ?? -1) ? `${learnerById.get(enrolments.find(enrolment => enrolment.id === item.enrollmentId)!.studentId)!.firstName} ${learnerById.get(enrolments.find(enrolment => enrolment.id === item.enrollmentId)!.studentId)!.lastName}` : "Unavailable learner", programId: enrolments.find(enrolment => enrolment.id === item.enrollmentId)?.programId ?? null, programTitle: programById.get(enrolments.find(enrolment => enrolment.id === item.enrollmentId)?.programId ?? -1)?.title ?? "Unavailable programme", milestoneTitle: milestones.find(milestone => milestone.id === item.milestoneId)?.title ?? "Unavailable milestone" })),
    evidenceSources,
    experienceProfiles: experienceProfiles.map(item => ({ ...item, programTitle: programById.get(item.programId)?.title ?? "Unavailable programme" })),
    certificationPolicies: certificationPolicies.map(item => ({ ...item, programTitle: programById.get(item.programId)?.title ?? "Unavailable programme" })),
    certificates: certificates.map(item => ({ ...item, programTitle: programById.get(enrolments.find(enrolment => enrolment.id === item.enrollmentId)?.programId ?? -1)?.title ?? "Unavailable programme", learnerName: learnerById.get(enrolments.find(enrolment => enrolment.id === item.enrollmentId)?.studentId ?? -1) ? `${learnerById.get(enrolments.find(enrolment => enrolment.id === item.enrollmentId)!.studentId)!.firstName} ${learnerById.get(enrolments.find(enrolment => enrolment.id === item.enrollmentId)!.studentId)!.lastName}` : "Unavailable learner", credentialTitle: certificationPolicies.find(policy => policy.id === item.policyId)?.credentialTitle ?? "Unavailable credential", issuerName: certificationPolicies.find(policy => policy.id === item.policyId)?.issuerName ?? "Unavailable issuer" })),
    staff,
    learners,
  };
}

export async function createLearningProgram(input: { schoolId: number; title: string; code?: string; description?: string; deliveryMode: "in_person" | "live_online" | "self_paced" | "blended"; durationLabel?: string; createdBy: number }) {
  const db = await database();
  const existing = (await db.select({ id: learningPrograms.id }).from(learningPrograms).where(and(eq(learningPrograms.schoolId, input.schoolId), eq(learningPrograms.title, input.title))).limit(1))[0];
  if (existing) throw new Error("A programme with this title already exists for this learning organisation.");
  const result = await db.insert(learningPrograms).values({ ...input, code: input.code || null, description: input.description || null, durationLabel: input.durationLabel || null });
  return { programId: Number(result[0].insertId), status: "draft" as const };
}

export type ProgramCurriculumPathwayType = "school_learning_sequence" | "vocational_competency" | "coaching_plan" | "online_learning_path" | "hybrid_learning_path" | "workplace_capability_path" | "custom_learning_path";

export async function createProgramCurriculumPathway(input: { schoolId: number; programId: number; pathwayType: ProgramCurriculumPathwayType; title: string; description?: string; targetLevel?: string; deliveryGuidance?: string; sortOrder: number; createdBy: number }) {
  await requireProgramReference({ schoolId: input.schoolId, programId: input.programId });
  const db = await database();
  const existing = (await db.select({ id: programCurriculumPathways.id }).from(programCurriculumPathways).where(and(eq(programCurriculumPathways.schoolId, input.schoolId), eq(programCurriculumPathways.programId, input.programId), eq(programCurriculumPathways.sortOrder, input.sortOrder))).limit(1))[0];
  if (existing) throw new Error("Choose an unused pathway order for this programme.");
  const result = await db.insert(programCurriculumPathways).values({ ...input, description: input.description || null, targetLevel: input.targetLevel || null, deliveryGuidance: input.deliveryGuidance || null, status: "draft" });
  return { pathwayId: Number(result[0].insertId), status: "draft" as const };
}

export async function activateProgramCurriculumPathway(input: { schoolId: number; pathwayId: number; activatedBy: number }) {
  const db = await database();
  const pathway = (await db.select().from(programCurriculumPathways).where(and(eq(programCurriculumPathways.id, input.pathwayId), eq(programCurriculumPathways.schoolId, input.schoolId))).limit(1))[0];
  if (!pathway) throw new Error("Curriculum pathway not found in this learning organisation.");
  if (pathway.status === "archived") throw new Error("An archived curriculum pathway cannot be activated.");
  await requireProgramReference({ schoolId: input.schoolId, programId: pathway.programId });
  await db.update(programCurriculumPathways).set({ status: "active", activatedBy: input.activatedBy, activatedAt: new Date() }).where(and(eq(programCurriculumPathways.id, input.pathwayId), eq(programCurriculumPathways.schoolId, input.schoolId)));
  return { success: true, status: "active" as const };
}

export type AcceptedCourseStudioDraft = {
  courseTitle: string;
  courseSummary: string;
  deliveryMode: "in_person" | "live_online" | "self_paced" | "blended";
  durationLabel: string;
  evidenceReferences: Array<{ id: string; title: string; organisation: string; sourceUrl: string; category: string; allowedUse: string }>;
  learningExperience: { learningPace: "guided" | "flexible" | "intensive"; supportStyle: "balanced" | "step_by_step" | "worked_examples" | "concise_review"; practiceMode: "reflection" | "guided_practice" | "project_based"; accessibilityNote: string };
  modules: Array<{ title: string; description: string; learningType: "topic" | "practical" | "project" | "practice" | "resource"; milestones: Array<{ title: string; description: string }> }>;
  materials: Array<{ title: string; materialType: "facilitator_guide" | "lesson_guide" | "practice_activity" | "knowledge_check" | "project_brief" | "discussion_prompt" | "reflection_prompt" | "revision_sheet" | "resource_checklist"; modulePosition: number; content: string }>;
};

export async function applyCourseStudioDraft(input: { schoolId: number; createdBy: number; draft: AcceptedCourseStudioDraft }) {
  const db = await database();
  const existing = (await db.select({ id: learningPrograms.id }).from(learningPrograms).where(and(eq(learningPrograms.schoolId, input.schoolId), eq(learningPrograms.title, input.draft.courseTitle))).limit(1))[0];
  if (existing) throw new Error("A programme with this title already exists for this learning organisation. Edit the draft title and try again.");
  if (!input.draft.modules.length || input.draft.modules.length > 6 || !input.draft.materials.length || input.draft.materials.length > 6) throw new Error("Course Studio drafts must contain a small, reviewable module and material set.");
  if (input.draft.modules.some(module => !module.milestones.length || module.milestones.length > 4)) throw new Error("Each Course Studio module needs one to four reviewable milestones.");
  if (input.draft.materials.some(material => material.modulePosition < 1 || material.modulePosition > input.draft.modules.length)) throw new Error("Each Course Studio material must reference a module in this accepted draft.");
  return db.transaction(async tx => {
    const createdProgram = await tx.insert(learningPrograms).values({ schoolId: input.schoolId, title: input.draft.courseTitle, description: input.draft.courseSummary, deliveryMode: input.draft.deliveryMode, durationLabel: input.draft.durationLabel, createdBy: input.createdBy, status: "draft" });
    const programId = Number(createdProgram[0].insertId);
    await tx.insert(learningExperienceProfiles).values({ schoolId: input.schoolId, programId, sourceReferences: input.draft.evidenceReferences, learningPace: input.draft.learningExperience.learningPace, supportStyle: input.draft.learningExperience.supportStyle, practiceMode: input.draft.learningExperience.practiceMode, accessibilityNote: input.draft.learningExperience.accessibilityNote || null, tutorScope: null, createdBy: input.createdBy, status: "draft" });
    const moduleIds: number[] = [];
    for (let moduleIndex = 0; moduleIndex < input.draft.modules.length; moduleIndex += 1) {
      const module = input.draft.modules[moduleIndex]!;
      const createdModule = await tx.insert(programCurriculumModules).values({ schoolId: input.schoolId, programId, title: module.title, description: module.description, learningType: module.learningType, sortOrder: moduleIndex + 1, createdBy: input.createdBy, status: "draft" });
      const moduleId = Number(createdModule[0].insertId);
      moduleIds.push(moduleId);
      for (let milestoneIndex = 0; milestoneIndex < module.milestones.length; milestoneIndex += 1) {
        const milestone = module.milestones[milestoneIndex]!;
        await tx.insert(programCurriculumMilestones).values({ schoolId: input.schoolId, programId, moduleId, title: milestone.title, description: milestone.description, sortOrder: milestoneIndex + 1, createdBy: input.createdBy, status: "draft" });
      }
    }
    for (const material of input.draft.materials) await tx.insert(programCourseMaterials).values({ schoolId: input.schoolId, programId, moduleId: moduleIds[material.modulePosition - 1] ?? null, title: material.title, materialType: material.materialType, content: material.content, createdBy: input.createdBy, status: "draft" });
    return { programId, moduleCount: moduleIds.length, milestoneCount: input.draft.modules.reduce((total, module) => total + module.milestones.length, 0), materialCount: input.draft.materials.length, status: "draft" as const };
  });
}

export async function activateLearningProgram(input: { schoolId: number; programId: number; activatedBy: number }) {
  const db = await database();
  const program = (await db.select().from(learningPrograms).where(and(eq(learningPrograms.id, input.programId), eq(learningPrograms.schoolId, input.schoolId))).limit(1))[0];
  if (!program) throw new Error("Programme not found in this learning organisation.");
  if (program.status === "archived") throw new Error("An archived programme cannot be activated.");
  await db.update(learningPrograms).set({ status: "active", activatedBy: input.activatedBy, activatedAt: new Date() }).where(and(eq(learningPrograms.id, input.programId), eq(learningPrograms.schoolId, input.schoolId)));
  return { success: true, status: "active" as const };
}

async function requireProgramReference(input: { schoolId: number; programId: number; cohortId?: number; staffId?: number; studentId?: number }) {
  const db = await database();
  const [program, cohort, staff, learner] = await Promise.all([
    db.select().from(learningPrograms).where(and(eq(learningPrograms.id, input.programId), eq(learningPrograms.schoolId, input.schoolId), eq(learningPrograms.status, "active"))).limit(1),
    input.cohortId ? db.select().from(programCohorts).where(and(eq(programCohorts.id, input.cohortId), eq(programCohorts.schoolId, input.schoolId), eq(programCohorts.programId, input.programId))).limit(1) : Promise.resolve([]),
    input.staffId ? db.select().from(staffProfiles).where(and(eq(staffProfiles.id, input.staffId), eq(staffProfiles.schoolId, input.schoolId), eq(staffProfiles.employmentStatus, "active"))).limit(1) : Promise.resolve([]),
    input.studentId ? db.select().from(studentProfiles).where(and(eq(studentProfiles.id, input.studentId), eq(studentProfiles.schoolId, input.schoolId), eq(studentProfiles.status, "active"))).limit(1) : Promise.resolve([]),
  ]);
  if (!program[0]) throw new Error("Select an active programme from this learning organisation.");
  if (input.cohortId && !cohort[0]) throw new Error("Select a cohort that belongs to the selected programme.");
  if (input.staffId && !staff[0]) throw new Error("Select an active staff profile from this learning organisation.");
  if (input.studentId && !learner[0]) throw new Error("Select an active learner record from this learning organisation.");
}

export async function createProgramCohort(input: { schoolId: number; programId: number; name: string; startsOn?: string; endsOn?: string; deliveryReference?: string; createdBy: number }) {
  if (input.startsOn && input.endsOn && input.endsOn < input.startsOn) throw new Error("Cohort end date cannot be before the start date.");
  await requireProgramReference(input);
  const db = await database();
  const existing = (await db.select({ id: programCohorts.id }).from(programCohorts).where(and(eq(programCohorts.schoolId, input.schoolId), eq(programCohorts.programId, input.programId), eq(programCohorts.name, input.name))).limit(1))[0];
  if (existing) throw new Error("A cohort with this name already exists for the selected programme.");
  const result = await db.insert(programCohorts).values({ ...input, startsOn: input.startsOn ? new Date(`${input.startsOn}T00:00:00.000Z`) : null, endsOn: input.endsOn ? new Date(`${input.endsOn}T00:00:00.000Z`) : null, deliveryReference: input.deliveryReference || null });
  return { cohortId: Number(result[0].insertId), status: "planning" as const };
}

export async function assignProgramInstructor(input: { schoolId: number; programId: number; cohortId?: number; staffId: number; assignmentRole: "lead" | "assistant"; assignedBy: number }) {
  await requireProgramReference(input);
  const db = await database();
  const existing = (await db.select({ id: programInstructorAssignments.id }).from(programInstructorAssignments).where(and(eq(programInstructorAssignments.schoolId, input.schoolId), eq(programInstructorAssignments.programId, input.programId), eq(programInstructorAssignments.staffId, input.staffId), eq(programInstructorAssignments.status, "active"))).limit(1))[0];
  if (existing) throw new Error("This instructor already has an active assignment for the selected programme.");
  const result = await db.insert(programInstructorAssignments).values({ ...input, cohortId: input.cohortId ?? null });
  return { assignmentId: Number(result[0].insertId), status: "active" as const };
}

export async function enrolLearnerInProgram(input: { schoolId: number; programId: number; cohortId?: number; studentId: number; enrolledOn: string; createdBy: number }) {
  await requireProgramReference(input);
  const db = await database();
  const existing = (await db.select({ id: programEnrollments.id }).from(programEnrollments).where(and(eq(programEnrollments.schoolId, input.schoolId), eq(programEnrollments.programId, input.programId), eq(programEnrollments.studentId, input.studentId), eq(programEnrollments.status, "active"))).limit(1))[0];
  if (existing) throw new Error("This learner is already active in the selected programme.");
  const result = await db.insert(programEnrollments).values({ ...input, cohortId: input.cohortId ?? null, enrolledOn: new Date(`${input.enrolledOn}T00:00:00.000Z`), status: "active" });
  return { enrollmentId: Number(result[0].insertId), status: "active" as const };
}

export async function confirmProgramCompletion(input: { schoolId: number; enrollmentId: number; completionNote?: string; confirmedBy: number }) {
  const db = await database();
  const enrollment = (await db.select().from(programEnrollments).where(and(eq(programEnrollments.id, input.enrollmentId), eq(programEnrollments.schoolId, input.schoolId), eq(programEnrollments.status, "active"))).limit(1))[0];
  if (!enrollment) throw new Error("Select an active programme enrolment from this learning organisation.");
  await db.update(programEnrollments).set({ status: "completed", completionConfirmedBy: input.confirmedBy, completionConfirmedAt: new Date(), completionNote: input.completionNote || null }).where(and(eq(programEnrollments.id, input.enrollmentId), eq(programEnrollments.schoolId, input.schoolId)));
  return { success: true, status: "completed" as const };
}

export async function createProgramCertificationPolicy(input: { schoolId: number; programId: number; issuerName: string; credentialTitle: string; completionCriteria: string; createdBy: number }) {
  await requireProgramReference({ schoolId: input.schoolId, programId: input.programId });
  const db = await database();
  const existing = (await db.select({ id: programCertificationPolicies.id }).from(programCertificationPolicies).where(and(eq(programCertificationPolicies.schoolId, input.schoolId), eq(programCertificationPolicies.programId, input.programId))).limit(1))[0];
  if (existing) throw new Error("A certification policy already exists for this programme. Review the existing policy instead of creating a duplicate.");
  const created = await db.insert(programCertificationPolicies).values({ ...input, status: "draft" });
  return { certificationPolicyId: Number(created[0].insertId), status: "draft" as const };
}

export async function activateProgramCertificationPolicy(input: { schoolId: number; certificationPolicyId: number; activatedBy: number }) {
  const db = await database();
  const policy = (await db.select().from(programCertificationPolicies).where(and(eq(programCertificationPolicies.id, input.certificationPolicyId), eq(programCertificationPolicies.schoolId, input.schoolId))).limit(1))[0];
  if (!policy) throw new Error("Certification policy not found in this learning organisation.");
  if (policy.status === "archived") throw new Error("An archived certification policy cannot be activated.");
  await requireProgramReference({ schoolId: input.schoolId, programId: policy.programId });
  await db.update(programCertificationPolicies).set({ status: "active", activatedBy: input.activatedBy, activatedAt: new Date() }).where(and(eq(programCertificationPolicies.id, input.certificationPolicyId), eq(programCertificationPolicies.schoolId, input.schoolId)));
  return { success: true, status: "active" as const };
}

export async function issueProgramCertificate(input: { schoolId: number; certificationPolicyId: number; enrollmentId: number; evidenceSummary: string; issuedBy: number }) {
  const db = await database();
  const [policy, enrollment, existing] = await Promise.all([
    db.select().from(programCertificationPolicies).where(and(eq(programCertificationPolicies.id, input.certificationPolicyId), eq(programCertificationPolicies.schoolId, input.schoolId), eq(programCertificationPolicies.status, "active"))).limit(1),
    db.select().from(programEnrollments).where(and(eq(programEnrollments.id, input.enrollmentId), eq(programEnrollments.schoolId, input.schoolId), eq(programEnrollments.status, "completed"))).limit(1),
    db.select({ id: programCertificates.id }).from(programCertificates).where(and(eq(programCertificates.schoolId, input.schoolId), eq(programCertificates.enrollmentId, input.enrollmentId))).limit(1),
  ]);
  if (!policy[0]) throw new Error("Select an active certification policy from this learning organisation.");
  if (!enrollment[0] || enrollment[0].programId !== policy[0].programId) throw new Error("Select a human-confirmed completed enrolment for this policy’s programme.");
  if (existing) throw new Error("A private certificate record already exists for this enrolment.");
  const activeMilestones = await db.select({ id: programCurriculumMilestones.id }).from(programCurriculumMilestones).where(and(eq(programCurriculumMilestones.schoolId, input.schoolId), eq(programCurriculumMilestones.programId, policy[0].programId), eq(programCurriculumMilestones.status, "active")));
  if (!activeMilestones.length) throw new Error("Activate and review the programme’s curriculum milestones before certificate issuance can be considered.");
  const progress = await db.select({ milestoneId: programMilestoneProgress.milestoneId, status: programMilestoneProgress.status }).from(programMilestoneProgress).where(and(eq(programMilestoneProgress.schoolId, input.schoolId), eq(programMilestoneProgress.enrollmentId, input.enrollmentId)));
  const reviewedMilestones = new Set(progress.filter(item => item.status === "reviewed_complete").map(item => item.milestoneId));
  if (activeMilestones.some(milestone => !reviewedMilestones.has(milestone.id))) throw new Error("All active curriculum milestones must be human-reviewed complete before private certificate issuance can be considered.");
  const certificateReference = `NSOS-${input.schoolId}-${policy[0].id}-${input.enrollmentId}-${randomBytes(4).toString("hex").toUpperCase()}`;
  const created = await db.insert(programCertificates).values({ schoolId: input.schoolId, policyId: policy[0].id, enrollmentId: input.enrollmentId, certificateReference, evidenceSummary: input.evidenceSummary, status: "issued", issuedBy: input.issuedBy });
  return { certificateId: Number(created[0].insertId), certificateReference, status: "issued" as const, publicVerificationEnabled: false };
}

export async function recordProgramAttendance(input: { schoolId: number; enrollmentId: number; attendanceDate: string; status: "present" | "late" | "absent" | "excused"; note?: string; recordedBy: number }) {
  const db = await database();
  const enrollment = (await db.select().from(programEnrollments).where(and(eq(programEnrollments.id, input.enrollmentId), eq(programEnrollments.schoolId, input.schoolId), eq(programEnrollments.status, "active"))).limit(1))[0];
  if (!enrollment) throw new Error("Select an active programme enrolment from this learning organisation.");
  const attendanceDate = new Date(`${input.attendanceDate}T00:00:00.000Z`);
  await db.insert(programAttendanceRecords).values({ schoolId: input.schoolId, enrollmentId: input.enrollmentId, attendanceDate, status: input.status, note: input.note || null, recordedBy: input.recordedBy }).onDuplicateKeyUpdate({ set: { status: input.status, note: input.note || null, recordedBy: input.recordedBy, recordedAt: new Date() } });
  return { success: true, enrollmentId: input.enrollmentId, attendanceDate: input.attendanceDate, status: input.status };
}

export async function createProgramFeeStructure(input: { schoolId: number; programId: number; cohortId?: number; name: string; amount: string; mandatory: boolean; dueOn?: string; createdBy: number }) {
  if (!Number.isFinite(Number(input.amount)) || Number(input.amount) <= 0) throw new Error("Enter a programme fee amount greater than zero.");
  await requireProgramReference(input);
  const db = await database();
  const result = await db.insert(programFeeStructures).values({ ...input, cohortId: input.cohortId ?? null, dueOn: input.dueOn ? new Date(`${input.dueOn}T00:00:00.000Z`) : null });
  return { feeStructureId: Number(result[0].insertId), status: "draft" as const };
}

export async function activateProgramFeeStructure(input: { schoolId: number; feeStructureId: number; activatedBy: number }) {
  const db = await database();
  const fee = (await db.select().from(programFeeStructures).where(and(eq(programFeeStructures.id, input.feeStructureId), eq(programFeeStructures.schoolId, input.schoolId))).limit(1))[0];
  if (!fee) throw new Error("Programme fee structure not found in this learning organisation.");
  if (fee.status === "archived") throw new Error("An archived programme fee structure cannot be activated.");
  await db.update(programFeeStructures).set({ status: "active", activatedBy: input.activatedBy, activatedAt: new Date() }).where(and(eq(programFeeStructures.id, input.feeStructureId), eq(programFeeStructures.schoolId, input.schoolId)));
  return { success: true, status: "active" as const };
}

export async function createProgramCurriculumModule(input: { schoolId: number; programId: number; pathwayId?: number; title: string; code?: string; description?: string; learningType: "topic" | "practical" | "project" | "practice" | "resource"; sortOrder: number; createdBy: number }) {
  await requireProgramReference(input);
  const db = await database();
  if (input.pathwayId) {
    const pathway = (await db.select({ id: programCurriculumPathways.id }).from(programCurriculumPathways).where(and(eq(programCurriculumPathways.id, input.pathwayId), eq(programCurriculumPathways.schoolId, input.schoolId), eq(programCurriculumPathways.programId, input.programId), eq(programCurriculumPathways.status, "active"))).limit(1))[0];
    if (!pathway) throw new Error("Select an active curriculum pathway from the selected programme.");
  }
  const existing = (await db.select({ id: programCurriculumModules.id }).from(programCurriculumModules).where(and(eq(programCurriculumModules.schoolId, input.schoolId), eq(programCurriculumModules.programId, input.programId), eq(programCurriculumModules.sortOrder, input.sortOrder))).limit(1))[0];
  if (existing) throw new Error("Choose an unused module order for this programme.");
  const result = await db.insert(programCurriculumModules).values({ ...input, pathwayId: input.pathwayId ?? null, code: input.code || null, description: input.description || null });
  return { moduleId: Number(result[0].insertId), status: "draft" as const };
}

export async function activateProgramCurriculumModule(input: { schoolId: number; moduleId: number; activatedBy: number }) {
  const db = await database();
  const module = (await db.select().from(programCurriculumModules).where(and(eq(programCurriculumModules.id, input.moduleId), eq(programCurriculumModules.schoolId, input.schoolId))).limit(1))[0];
  if (!module) throw new Error("Curriculum module not found in this learning organisation.");
  if (module.status === "archived") throw new Error("An archived curriculum module cannot be activated.");
  await requireProgramReference({ schoolId: input.schoolId, programId: module.programId });
  await db.update(programCurriculumModules).set({ status: "active", activatedBy: input.activatedBy, activatedAt: new Date() }).where(and(eq(programCurriculumModules.id, input.moduleId), eq(programCurriculumModules.schoolId, input.schoolId)));
  return { success: true, status: "active" as const };
}

async function requireCurriculumModuleReference(input: { schoolId: number; programId: number; moduleId: number }) {
  const db = await database();
  const module = (await db.select().from(programCurriculumModules).where(and(eq(programCurriculumModules.id, input.moduleId), eq(programCurriculumModules.schoolId, input.schoolId), eq(programCurriculumModules.programId, input.programId), eq(programCurriculumModules.status, "active"))).limit(1))[0];
  if (!module) throw new Error("Select an active curriculum module from the selected programme.");
}

export async function createProgramCurriculumMilestone(input: { schoolId: number; programId: number; moduleId: number; title: string; description?: string; sortOrder: number; createdBy: number }) {
  await requireProgramReference(input);
  await requireCurriculumModuleReference(input);
  const db = await database();
  const existing = (await db.select({ id: programCurriculumMilestones.id }).from(programCurriculumMilestones).where(and(eq(programCurriculumMilestones.schoolId, input.schoolId), eq(programCurriculumMilestones.moduleId, input.moduleId), eq(programCurriculumMilestones.sortOrder, input.sortOrder))).limit(1))[0];
  if (existing) throw new Error("Choose an unused milestone order for this curriculum module.");
  const result = await db.insert(programCurriculumMilestones).values({ ...input, description: input.description || null });
  return { milestoneId: Number(result[0].insertId), status: "draft" as const };
}

export async function activateProgramCurriculumMilestone(input: { schoolId: number; milestoneId: number; activatedBy: number }) {
  const db = await database();
  const milestone = (await db.select().from(programCurriculumMilestones).where(and(eq(programCurriculumMilestones.id, input.milestoneId), eq(programCurriculumMilestones.schoolId, input.schoolId))).limit(1))[0];
  if (!milestone) throw new Error("Curriculum milestone not found in this learning organisation.");
  if (milestone.status === "archived") throw new Error("An archived curriculum milestone cannot be activated.");
  await requireProgramReference({ schoolId: input.schoolId, programId: milestone.programId });
  await requireCurriculumModuleReference({ schoolId: input.schoolId, programId: milestone.programId, moduleId: milestone.moduleId });
  await db.update(programCurriculumMilestones).set({ status: "active", activatedBy: input.activatedBy, activatedAt: new Date() }).where(and(eq(programCurriculumMilestones.id, input.milestoneId), eq(programCurriculumMilestones.schoolId, input.schoolId)));
  return { success: true, status: "active" as const };
}

export async function recordProgramMilestoneProgress(input: { schoolId: number; enrollmentId: number; milestoneId: number; status: "not_started" | "in_progress" | "reviewed_complete"; note?: string; updatedBy: number }) {
  const db = await database();
  const [enrollment, milestone] = await Promise.all([
    db.select().from(programEnrollments).where(and(eq(programEnrollments.id, input.enrollmentId), eq(programEnrollments.schoolId, input.schoolId), eq(programEnrollments.status, "active"))).limit(1),
    db.select().from(programCurriculumMilestones).where(and(eq(programCurriculumMilestones.id, input.milestoneId), eq(programCurriculumMilestones.schoolId, input.schoolId), eq(programCurriculumMilestones.status, "active"))).limit(1),
  ]);
  if (!enrollment[0]) throw new Error("Select an active programme enrolment from this learning organisation.");
  if (!milestone[0] || milestone[0].programId !== enrollment[0].programId) throw new Error("Select an active milestone from the enrolled learner’s programme.");
  const reviewed = input.status === "reviewed_complete";
  await db.insert(programMilestoneProgress).values({ schoolId: input.schoolId, enrollmentId: input.enrollmentId, milestoneId: input.milestoneId, status: input.status, note: input.note || null, updatedBy: input.updatedBy, reviewedBy: reviewed ? input.updatedBy : null, reviewedAt: reviewed ? new Date() : null }).onDuplicateKeyUpdate({ set: { status: input.status, note: input.note || null, updatedBy: input.updatedBy, reviewedBy: reviewed ? input.updatedBy : null, reviewedAt: reviewed ? new Date() : null, updatedAt: new Date() } });
  return { success: true, enrollmentId: input.enrollmentId, milestoneId: input.milestoneId, status: input.status };
}

export async function submitProgramMilestoneEvidence(input: { schoolId: number; enrollmentId: number; milestoneId: number; evidenceNote: string; submittedBy: number }) {
  const db = await database();
  const [student, enrollment, milestone, existing] = await Promise.all([
    db.select({ id: studentProfiles.id }).from(studentProfiles).where(and(eq(studentProfiles.schoolId, input.schoolId), eq(studentProfiles.userId, input.submittedBy), eq(studentProfiles.status, "active"))).limit(1),
    db.select().from(programEnrollments).where(and(eq(programEnrollments.id, input.enrollmentId), eq(programEnrollments.schoolId, input.schoolId), eq(programEnrollments.status, "active"))).limit(1),
    db.select().from(programCurriculumMilestones).where(and(eq(programCurriculumMilestones.id, input.milestoneId), eq(programCurriculumMilestones.schoolId, input.schoolId), eq(programCurriculumMilestones.status, "active"))).limit(1),
    db.select().from(programMilestoneEvidenceSubmissions).where(and(eq(programMilestoneEvidenceSubmissions.schoolId, input.schoolId), eq(programMilestoneEvidenceSubmissions.enrollmentId, input.enrollmentId), eq(programMilestoneEvidenceSubmissions.milestoneId, input.milestoneId))).limit(1),
  ]);
  if (!student[0]) throw new Error("Only an active linked learner can submit milestone evidence.");
  if (!enrollment[0] || enrollment[0].studentId !== student[0].id) throw new Error("You can submit evidence only for your own active programme enrolment.");
  if (!milestone[0] || milestone[0].programId !== enrollment[0].programId) throw new Error("Select an active milestone from your own enrolled programme.");
  if (existing[0]?.status === "reviewed_accepted") throw new Error("This evidence has already been accepted. A reviewer must reopen the milestone before another submission can be considered.");
  await db.insert(programMilestoneEvidenceSubmissions).values({ schoolId: input.schoolId, enrollmentId: input.enrollmentId, milestoneId: input.milestoneId, evidenceNote: input.evidenceNote, status: "submitted", submittedBy: input.submittedBy, submittedAt: new Date(), reviewNote: null, reviewedBy: null, reviewedAt: null }).onDuplicateKeyUpdate({ set: { evidenceNote: input.evidenceNote, status: "submitted", submittedBy: input.submittedBy, submittedAt: new Date(), reviewNote: null, reviewedBy: null, reviewedAt: null, updatedAt: new Date() } });
  return { success: true, enrollmentId: input.enrollmentId, milestoneId: input.milestoneId, status: "submitted" as const };
}

export async function reviewProgramMilestoneEvidence(input: { schoolId: number; evidenceSubmissionId: number; status: "reviewed_accepted" | "reviewed_returned"; reviewNote: string; reviewedBy: number; reviewerIsManagement: boolean }) {
  const db = await database();
  const evidence = (await db.select().from(programMilestoneEvidenceSubmissions).where(and(eq(programMilestoneEvidenceSubmissions.id, input.evidenceSubmissionId), eq(programMilestoneEvidenceSubmissions.schoolId, input.schoolId))).limit(1))[0];
  if (!evidence) throw new Error("Learning evidence was not found in this learning organisation.");
  if (evidence.status !== "submitted") throw new Error("Only evidence awaiting review can be accepted or returned.");
  const [enrollment, milestone] = await Promise.all([
    db.select().from(programEnrollments).where(and(eq(programEnrollments.id, evidence.enrollmentId), eq(programEnrollments.schoolId, input.schoolId), eq(programEnrollments.status, "active"))).limit(1),
    db.select().from(programCurriculumMilestones).where(and(eq(programCurriculumMilestones.id, evidence.milestoneId), eq(programCurriculumMilestones.schoolId, input.schoolId), eq(programCurriculumMilestones.status, "active"))).limit(1),
  ]);
  if (!enrollment[0] || !milestone[0] || enrollment[0].programId !== milestone[0].programId) throw new Error("This evidence no longer belongs to an active programme milestone.");
  if (!input.reviewerIsManagement) {
    const staff = (await db.select({ id: staffProfiles.id }).from(staffProfiles).where(and(eq(staffProfiles.schoolId, input.schoolId), eq(staffProfiles.userId, input.reviewedBy), eq(staffProfiles.employmentStatus, "active"))).limit(1))[0];
    if (!staff) throw new Error("Only an active assigned instructor can review learner evidence.");
    const assignment = (await db.select({ id: programInstructorAssignments.id }).from(programInstructorAssignments).where(and(eq(programInstructorAssignments.schoolId, input.schoolId), eq(programInstructorAssignments.programId, enrollment[0].programId), eq(programInstructorAssignments.staffId, staff.id), eq(programInstructorAssignments.status, "active"), or(isNull(programInstructorAssignments.cohortId), eq(programInstructorAssignments.cohortId, enrollment[0].cohortId ?? -1)))).limit(1))[0];
    if (!assignment) throw new Error("Only an active instructor assigned to this learner’s programme can review this evidence.");
  }
  await db.update(programMilestoneEvidenceSubmissions).set({ status: input.status, reviewNote: input.reviewNote, reviewedBy: input.reviewedBy, reviewedAt: new Date(), updatedAt: new Date() }).where(and(eq(programMilestoneEvidenceSubmissions.id, input.evidenceSubmissionId), eq(programMilestoneEvidenceSubmissions.schoolId, input.schoolId)));
  return { success: true, evidenceSubmissionId: input.evidenceSubmissionId, enrollmentId: evidence.enrollmentId, milestoneId: evidence.milestoneId, status: input.status };
}

export async function listReviewableProgramMilestoneEvidence(input: { schoolId: number; reviewerUserId: number; reviewerIsManagement: boolean }) {
  const db = await database();
  const [evidence, enrolments, milestones, programs, learners] = await Promise.all([
    db.select().from(programMilestoneEvidenceSubmissions).where(eq(programMilestoneEvidenceSubmissions.schoolId, input.schoolId)).orderBy(desc(programMilestoneEvidenceSubmissions.updatedAt)),
    db.select().from(programEnrollments).where(eq(programEnrollments.schoolId, input.schoolId)),
    db.select().from(programCurriculumMilestones).where(eq(programCurriculumMilestones.schoolId, input.schoolId)),
    db.select().from(learningPrograms).where(eq(learningPrograms.schoolId, input.schoolId)),
    db.select({ id: studentProfiles.id, firstName: studentProfiles.firstName, lastName: studentProfiles.lastName }).from(studentProfiles).where(eq(studentProfiles.schoolId, input.schoolId)),
  ]);
  let allowedEnrollmentIds: Set<number> | null = null;
  if (!input.reviewerIsManagement) {
    const staff = (await db.select({ id: staffProfiles.id }).from(staffProfiles).where(and(eq(staffProfiles.schoolId, input.schoolId), eq(staffProfiles.userId, input.reviewerUserId), eq(staffProfiles.employmentStatus, "active"))).limit(1))[0];
    if (!staff) return [];
    const assignments = await db.select().from(programInstructorAssignments).where(and(eq(programInstructorAssignments.schoolId, input.schoolId), eq(programInstructorAssignments.staffId, staff.id), eq(programInstructorAssignments.status, "active")));
    allowedEnrollmentIds = new Set(enrolments.filter(enrollment => assignments.some(assignment => assignment.programId === enrollment.programId && (assignment.cohortId === null || assignment.cohortId === enrollment.cohortId))).map(enrollment => enrollment.id));
  }
  const enrollmentById = new Map(enrolments.map(item => [item.id, item]));
  const milestoneById = new Map(milestones.map(item => [item.id, item]));
  const programById = new Map(programs.map(item => [item.id, item]));
  const learnerById = new Map(learners.map(item => [item.id, item]));
  return evidence.filter(item => allowedEnrollmentIds === null || allowedEnrollmentIds.has(item.enrollmentId)).map(item => {
    const enrollment = enrollmentById.get(item.enrollmentId);
    const learner = enrollment ? learnerById.get(enrollment.studentId) : null;
    return { ...item, learnerName: learner ? `${learner.firstName} ${learner.lastName}` : "Unavailable learner", programTitle: enrollment ? programById.get(enrollment.programId)?.title ?? "Unavailable programme" : "Unavailable programme", milestoneTitle: milestoneById.get(item.milestoneId)?.title ?? "Unavailable milestone" };
  });
}
// ---------------------------------------------------------------------------
// Operations-plus features (24 Dec 2026). No new tables and no production
// migration: records persist as tenant-scoped operational JSON rows in the
// existing automationJobs table (jobType manual_review, requestSummary
// prefix "ops:") and every mutation also writes a security audit event.
// Latest row per kind+recordId is current state; history is append-only.
// Provider, payout, GPS and live-sending actions stay gated and are never
// faked: adapters report disabled/synthetic states honestly.
export type OpsKind = "fee_account" | "fee_webhook" | "consent" | "message_delivery" | "cbt_exam" | "cbt_attempt" | "cbt_question" | "teacher_copilot" | "payroll_run" | "transport_route" | "transport_log" | "campus" | "pickup_pin" | "deletion_request" | "report_remarks" | "support_ticket" | "restore_drill" | "refund" | "usage_event" | "error_resolution" | "broadcast" | "support_consent" | "support_view" | "user_deletion" | "homework" | "homework_submission" | "promotion" | "graduation" | "alumni" | "reunion" | "transcript" | "backup_snapshot" | "backup_restore";
type OpsRecord = { kind: OpsKind; recordId: string; payload: Record<string, any>; updatedAt: string; actorUserId: number };

async function opsPut(input: { schoolId: number; actorUserId: number; kind: OpsKind; recordId: string; payload: Record<string, any> }) {
  const raw = JSON.stringify(input.payload);
  if (raw.length > 24000) throw new Error("Record is too large. Split it into smaller records.");
  if (/pin"\s*:\s*"\d|password|secret"\s*:\s*"/i.test(raw) && input.kind !== "pickup_pin") throw new Error("Secrets and raw PINs must never be stored.");
  const db = await database();
  const record: OpsRecord = { kind: input.kind, recordId: input.recordId, payload: input.payload, updatedAt: new Date().toISOString(), actorUserId: input.actorUserId };
  await db.insert(automationJobs).values({
    schoolId: input.schoolId, createdBy: input.actorUserId, jobType: "manual_review", status: "completed",
    requestSummary: `ops:${input.kind}:${input.recordId}`.slice(0, 280),
    plan: { title: `NSOS ${input.kind}`, summary: "Tenant-scoped operational record. Latest version wins, history append-only.", steps: ["Recorded", "Audit logged"], missingFields: [], limitations: ["Provider, payout, GPS and live sending remain gated where applicable."], source: "guided" },
    input: record as unknown as Record<string, unknown>,
    idempotencyKey: `ops:${input.kind}:${input.recordId}:${randomUUID()}`.slice(0, 96),
  });
  await recordSecurityAuditEvent({ schoolId: input.schoolId, actorUserId: input.actorUserId, eventType: `ops_${input.kind}_recorded`, targetType: input.kind, targetId: input.recordId.slice(0, 128), metadata: { kind: input.kind, status: String(input.payload.status ?? "recorded").slice(0, 60) } });
  return record;
}

export async function opsList(schoolId: number, kind?: OpsKind): Promise<OpsRecord[]> {
  const db = await database();
  const summaryPattern = kind ? `ops:${kind}:%` : "ops:%";
  const rows = await db.select({ record: automationJobs.input }).from(automationJobs).where(and(eq(automationJobs.schoolId, schoolId), like(automationJobs.requestSummary, summaryPattern))).orderBy(desc(automationJobs.id)).limit(800);
  const latest = new Map<string, OpsRecord>();
  for (const row of rows) {
    const rec = row.record as unknown as OpsRecord | null;
    if (!rec || typeof rec.kind !== "string" || typeof rec.recordId !== "string") continue;
    if (kind && rec.kind !== kind) continue;
    const key = `${rec.kind}:${rec.recordId}`;
    if (!latest.has(key)) latest.set(key, rec);
  }
  return Array.from(latest.values());
}
async function opsGet(schoolId: number, kind: OpsKind, recordId: string) {
  const db = await database();
  const summary = `ops:${kind}:${recordId}`.slice(0, 280);
  const rows = await db.select({ record: automationJobs.input }).from(automationJobs).where(and(eq(automationJobs.schoolId, schoolId), eq(automationJobs.requestSummary, summary))).orderBy(desc(automationJobs.id)).limit(1);
  const rec = rows[0]?.record as unknown as OpsRecord | null | undefined;
  if (!rec || rec.kind !== kind || rec.recordId !== recordId) return null;
  return rec;
}
async function requireStudent(schoolId: number, studentId: number) {
  const row = (await (await database()).select().from(studentProfiles).where(and(eq(studentProfiles.id, studentId), eq(studentProfiles.schoolId, schoolId))).limit(1))[0];
  if (!row) throw new Error("Student not found in this school.");
  return row;
}
async function requireGuardian(schoolId: number, guardianId: number) {
  const row = (await (await database()).select().from(guardians).where(and(eq(guardians.id, guardianId), eq(guardians.schoolId, schoolId))).limit(1))[0];
  if (!row) throw new Error("Guardian not found in this school.");
  return row;
}
async function requireStaff(schoolId: number, staffId: number) {
  const row = (await (await database()).select().from(staffProfiles).where(and(eq(staffProfiles.id, staffId), eq(staffProfiles.schoolId, schoolId))).limit(1))[0];
  if (!row) throw new Error("Staff member not found in this school.");
  return row;
}

// 1. Fees synthetic adapter
export async function opsFeeAccount(input: { schoolId: number; studentId: number; invoiceId?: number; actorUserId: number }) {
  await requireStudent(input.schoolId, input.studentId);
  if (input.invoiceId) {
    const inv = (await (await database()).select().from(invoices).where(and(eq(invoices.id, input.invoiceId), eq(invoices.schoolId, input.schoolId), eq(invoices.studentId, input.studentId))).limit(1))[0];
    if (!inv) throw new Error("Invoice not found for this student in this school.");
  }
  const ref = virtualAccountReference(input);
  await opsPut({ schoolId: input.schoolId, actorUserId: input.actorUserId, kind: "fee_account", recordId: ref.reference, payload: { ...ref, studentId: input.studentId, invoiceId: input.invoiceId ?? null, status: "reference_issued_synthetic" } });
  return ref;
}
export async function opsFeeWebhookSynthetic(input: { schoolId: number; actorUserId: number; eventId: string; reference: string; amount: number; signature: string; syntheticSecret: string }) {
  const body = `${input.eventId}.${input.reference}.${input.amount}`;
  const expected = createHmac("sha256", input.syntheticSecret).update(body).digest("hex");
  const signatureValid = expected.length === input.signature.length && timingSafeEqual(Buffer.from(expected), Buffer.from(input.signature));
  const prior = await opsList(input.schoolId, "fee_webhook");
  const account = await opsGet(input.schoolId, "fee_account", input.reference);
  let amountMatches = false;
  if (account?.payload.invoiceId) {
    const inv = (await (await database()).select().from(invoices).where(and(eq(invoices.id, Number(account.payload.invoiceId)), eq(invoices.schoolId, input.schoolId))).limit(1))[0];
    amountMatches = !!inv && Math.abs(Number(inv.total) - Number(inv.amountPaid) - input.amount) < 0.01;
  }
  const decision = webhookDecision({ signatureValid, seenEventIds: prior.map(r => r.recordId), eventId: input.eventId, referenceKnown: !!account, amountMatches });
  if (decision.status !== "duplicate_replay_ignored") {
    await opsPut({ schoolId: input.schoolId, actorUserId: input.actorUserId, kind: "fee_webhook", recordId: input.eventId, payload: { reference: input.reference, amount: input.amount, status: decision.status, synthetic: true, liveCollection: false } });
  }
  return { ...decision, synthetic: true as const, note: "Synthetic provider event only. Nothing was collected and no ledger entry was posted." };
}

// 2. Consent + WhatsApp/SMS queue (adapter disabled without credentials)
export async function opsRecordConsent(input: { schoolId: number; actorUserId: number; guardianId: number; channel: "whatsapp" | "sms"; consent: boolean; optedOut: boolean; purpose: string }) {
  await requireGuardian(input.schoolId, input.guardianId);
  const recordId = `${input.guardianId}:${input.channel}`;
  await opsPut({ schoolId: input.schoolId, actorUserId: input.actorUserId, kind: "consent", recordId, payload: { guardianId: input.guardianId, channel: input.channel, consent: input.consent, optedOut: input.optedOut, purpose: input.purpose.slice(0, 200), status: input.optedOut ? "opted_out" : input.consent ? "consented" : "not_consented", recordedAt: new Date().toISOString() } });
  return { recordId, status: input.optedOut ? "opted_out" : input.consent ? "consented" : "not_consented" };
}
export async function opsQueueMessage(input: { schoolId: number; actorUserId: number; guardianId: number; channel: "whatsapp" | "sms"; template: MessageTemplateKey; vars: Record<string, string> }) {
  const guardian = await requireGuardian(input.schoolId, input.guardianId);
  const consentRec = await opsGet(input.schoolId, "consent", `${input.guardianId}:${input.channel}`);
  const eligibility = messageEligibility({ channel: input.channel, consent: Boolean(consentRec?.payload.consent), optedOut: Boolean(consentRec?.payload.optedOut), hasContact: Boolean(guardian.phone), providerConfigured: false });
  if (!eligibility.queue) throw new Error(`Message not queued: ${eligibility.dispatch}. Record guardian consent first.`);
  const body = renderTemplate(input.template, input.vars);
  const created = await (await database()).insert(messageLogs).values({ schoolId: input.schoolId, channel: input.channel, audience: "guardians", subject: input.template, body, recipientCount: 1, status: "queued", createdBy: input.actorUserId });
  const messageId = Number(created[0].insertId);
  await opsPut({ schoolId: input.schoolId, actorUserId: input.actorUserId, kind: "message_delivery", recordId: String(messageId), payload: { guardianId: input.guardianId, channel: input.channel, template: input.template, status: "queued", dispatch: eligibility.dispatch, sent: false } });
  return { messageId, status: "queued" as const, dispatch: eligibility.dispatch, sent: false as const, note: "Queued only. Sending is disabled until provider credentials and template approval are verified. Nothing was sent." };
}
export async function opsMessageDeliveryCallback(input: { schoolId: number; actorUserId: number; messageId: number; status: "delivered" | "failed" | "read"; synthetic: boolean }) {
  const existing = await opsGet(input.schoolId, "message_delivery", String(input.messageId));
  if (!existing) throw new Error("Queued message not found in this school.");
  await opsPut({ schoolId: input.schoolId, actorUserId: input.actorUserId, kind: "message_delivery", recordId: String(input.messageId), payload: { ...existing.payload, status: input.status, syntheticCallback: input.synthetic, callbackAt: new Date().toISOString() } });
  return { messageId: input.messageId, status: input.status, synthetic: input.synthetic };
}

// 2b. Parent WhatsApp desk, manual first. Consent checked queue, click to
// send through wa.me, staff marks sent. No provider API, nothing auto sent.
export async function whatsappDeskOverview(schoolId: number) {
  const db = await database();
  const [schoolRows, guardianRows, consentRecords, deliveryRecords, logRows] = await Promise.all([
    db.select({ name: schools.name }).from(schools).where(eq(schools.id, schoolId)).limit(1),
    db.select().from(guardians).where(eq(guardians.schoolId, schoolId)).orderBy(guardians.firstName, guardians.lastName).limit(500),
    opsList(schoolId, "consent"),
    opsList(schoolId, "message_delivery"),
    db.select().from(messageLogs).where(and(eq(messageLogs.schoolId, schoolId), eq(messageLogs.channel, "whatsapp"))).orderBy(desc(messageLogs.createdAt)).limit(200),
  ]);
  const consentByGuardian = new Map<number, ConsentState>();
  for (const rec of consentRecords) {
    if (rec.payload.channel !== "whatsapp") continue;
    consentByGuardian.set(Number(rec.payload.guardianId), consentState(rec.payload));
  }
  const guardianIds = guardianRows.map(g => g.id);
  const links = guardianIds.length ? await db.select({ guardianId: studentGuardians.guardianId, firstName: studentProfiles.firstName, lastName: studentProfiles.lastName }).from(studentGuardians).innerJoin(studentProfiles, eq(studentGuardians.studentId, studentProfiles.id)).where(and(eq(studentProfiles.schoolId, schoolId), inArray(studentGuardians.guardianId, guardianIds))) : [];
  const studentsByGuardian = new Map<number, string[]>();
  for (const link of links) {
    const list = studentsByGuardian.get(link.guardianId) ?? [];
    list.push(`${link.firstName} ${link.lastName}`);
    studentsByGuardian.set(link.guardianId, list);
  }
  const deskGuardians = guardianRows.map(g => ({
    id: g.id,
    name: `${g.firstName} ${g.lastName}`,
    relationship: g.relationship,
    phone: g.phone,
    phoneValid: Boolean(normalizeWhatsappPhone(g.phone)),
    consent: consentByGuardian.get(g.id) ?? "not_recorded" as ConsentState,
    students: studentsByGuardian.get(g.id) ?? [],
  }));
  const deliveryByMessage = new Map(deliveryRecords.map(rec => [rec.recordId, rec.payload]));
  const guardianName = new Map(deskGuardians.map(g => [g.id, g.name]));
  const guardianPhone = new Map(deskGuardians.map(g => [g.id, g.phone]));
  const queue = logRows.map(log => {
    const delivery = deliveryByMessage.get(String(log.id));
    const guardianId = delivery ? Number(delivery.guardianId) : null;
    const status = delivery ? String(delivery.status) : log.status;
    return {
      messageId: log.id,
      guardianId,
      guardianName: guardianId ? guardianName.get(guardianId) ?? "Guardian" : "Guardian",
      template: log.subject,
      body: log.body,
      status,
      link: status === "queued" && guardianId ? whatsappLink(guardianPhone.get(guardianId), log.body) : null,
      createdAt: log.createdAt,
      sentAt: log.sentAt,
    };
  });
  return {
    schoolName: schoolRows[0]?.name ?? "School",
    guardians: deskGuardians,
    queue,
    summary: deskSummary({ guardians: deskGuardians, queue }),
    manualFirst: true as const,
    note: "Manual first: open WhatsApp from the queue, send, then mark sent. Nothing is sent automatically and no provider API is connected.",
  };
}
export async function whatsappDeskQueue(input: { schoolId: number; actorUserId: number; guardianIds: number[]; template: WhatsappDeskTemplateKey; amount?: string; detail?: string }) {
  const overview = await whatsappDeskOverview(input.schoolId);
  const byId = new Map(overview.guardians.map(g => [g.id, g]));
  const queuedBodies = new Set(overview.queue.filter(q => q.status === "queued").map(q => `${q.guardianId}:${q.template}:${q.body}`));
  const queued: { guardianId: number; messageId: number }[] = [];
  const skipped: { guardianId: number; name: string; reason: string }[] = [];
  for (const guardianId of Array.from(new Set(input.guardianIds)).slice(0, 200)) {
    const guardian = byId.get(guardianId);
    if (!guardian) { skipped.push({ guardianId, name: "Unknown guardian", reason: "not_in_school" }); continue; }
    const body = renderWhatsappTemplate(input.template, {
      guardian: guardian.name.split(" ")[0],
      school: overview.schoolName,
      student: guardian.students[0] ?? "your child",
      amount: input.amount?.trim() || "",
      detail: input.detail?.trim() || "",
    });
    const decision = queueDecision({ consent: guardian.consent, phone: guardian.phone, alreadyQueued: queuedBodies.has(`${guardianId}:${input.template}:${body}`) });
    if (!decision.queue) { skipped.push({ guardianId, name: guardian.name, reason: decision.reason }); continue; }
    const created = await (await database()).insert(messageLogs).values({ schoolId: input.schoolId, channel: "whatsapp", audience: "guardians", subject: input.template, body, recipientCount: 1, status: "queued", createdBy: input.actorUserId });
    const messageId = Number(created[0].insertId);
    await opsPut({ schoolId: input.schoolId, actorUserId: input.actorUserId, kind: "message_delivery", recordId: String(messageId), payload: { guardianId, channel: "whatsapp", template: input.template, status: "queued", dispatch: "manual_click_to_send", sent: false } });
    queued.push({ guardianId, messageId });
  }
  await recordSecurityAuditEvent({ schoolId: input.schoolId, actorUserId: input.actorUserId, eventType: "whatsapp_desk_queued", targetType: "message_queue", targetId: queued[0]?.messageId ?? 0, metadata: { template: input.template, queued: queued.length, skipped: skipped.length, manualFirst: true, autoSent: false } });
  return { queued, skipped, sent: false as const, note: "Queued for manual sending. Open each WhatsApp link, send, then mark sent." };
}
export async function whatsappDeskMark(input: { schoolId: number; actorUserId: number; messageId: number; action: "sent_manual" | "skipped" }) {
  const existing = await opsGet(input.schoolId, "message_delivery", String(input.messageId));
  if (!existing || existing.payload.channel !== "whatsapp") throw new Error("WhatsApp queue item not found in this school.");
  if (!canMarkQueueItem(String(existing.payload.status), input.action)) throw new Error(`This queue item is already ${String(existing.payload.status)}. Refresh the desk.`);
  const now = new Date();
  await opsPut({ schoolId: input.schoolId, actorUserId: input.actorUserId, kind: "message_delivery", recordId: String(input.messageId), payload: { ...existing.payload, status: input.action, sent: input.action === "sent_manual", markedAt: now.toISOString(), markedBy: input.actorUserId } });
  await (await database()).update(messageLogs).set(input.action === "sent_manual" ? { status: "sent", sentAt: now } : { status: "failed" }).where(and(eq(messageLogs.id, input.messageId), eq(messageLogs.schoolId, input.schoolId), eq(messageLogs.channel, "whatsapp")));
  return { messageId: input.messageId, status: input.action };
}

// 2c. Absence alert before 9am. Reads today's register, lists absent pupils
// with their guardians, and queues one consent checked WhatsApp desk message
// per guardian per pupil per day. Manual first: nothing sends automatically.
type AbsenceAlertRow = {
  studentId: number; studentName: string; admissionNo: string; className: string | null; absentDays30: number;
  guardianId: number | null; guardianName: string | null; relationship: string | null; phone: string | null;
  consent: ConsentState; alertStatus: string | null;
  decision: ReturnType<typeof absenceQueueDecision>; body: string | null;
};
export async function absenceAlertOverview(schoolId: number, dateKey?: string) {
  const db = await database();
  const window = absenceAlertWindow();
  const date = dateKey && /^\d{4}-\d{2}-\d{2}$/.test(dateKey) ? dateKey : window.date;
  const fromDate = new Date(`${date}T00:00:00.000Z`);
  fromDate.setUTCDate(fromDate.getUTCDate() - 30);
  const [schoolRows, enrolmentRows, classRows, recordRows, recentAbsent, consentRecords, deliveryRecords] = await Promise.all([
    db.select({ name: schools.name }).from(schools).where(eq(schools.id, schoolId)).limit(1),
    db.select().from(enrollments).where(and(eq(enrollments.schoolId, schoolId), eq(enrollments.status, "active"))),
    db.select().from(classes).where(eq(classes.schoolId, schoolId)),
    db.select().from(attendanceRecords).where(and(eq(attendanceRecords.schoolId, schoolId), eq(attendanceRecords.attendeeType, "student"), eq(attendanceRecords.attendanceDate, asDate(date)!))),
    db.select({ studentId: attendanceRecords.studentId, absentDays: sql<number>`count(*)` }).from(attendanceRecords).where(and(eq(attendanceRecords.schoolId, schoolId), eq(attendanceRecords.attendeeType, "student"), eq(attendanceRecords.status, "absent"), sql`${attendanceRecords.attendanceDate} >= ${fromDate}`)).groupBy(attendanceRecords.studentId),
    opsList(schoolId, "consent"),
    opsList(schoolId, "message_delivery"),
  ]);
  const className = new Map(classRows.map(c => [c.id, c.name]));
  const enrolledIds = Array.from(new Set(enrolmentRows.map(e => e.studentId)));
  const classByStudent = new Map(enrolmentRows.map(e => [e.studentId, e.classId]));
  const records = recordRows.filter(r => r.studentId).map(r => ({ studentId: r.studentId!, status: r.status, classId: r.classId }));
  const absentIds = Array.from(new Set(records.filter(r => r.status === "absent").map(r => r.studentId)));
  const [studentRows, linkRows] = await Promise.all([
    absentIds.length ? db.select().from(studentProfiles).where(and(eq(studentProfiles.schoolId, schoolId), inArray(studentProfiles.id, absentIds))) : Promise.resolve([]),
    absentIds.length ? db.select({ studentId: studentGuardians.studentId, guardianId: guardians.id, firstName: guardians.firstName, lastName: guardians.lastName, relationship: guardians.relationship, phone: guardians.phone, isPrimary: studentGuardians.isPrimary }).from(studentGuardians).innerJoin(guardians, eq(studentGuardians.guardianId, guardians.id)).innerJoin(studentProfiles, eq(studentGuardians.studentId, studentProfiles.id)).where(and(eq(studentProfiles.schoolId, schoolId), eq(guardians.schoolId, schoolId), inArray(studentGuardians.studentId, absentIds))) : Promise.resolve([]),
  ]);
  const consentByGuardian = new Map<number, ConsentState>();
  for (const rec of consentRecords) if (rec.payload.channel === "whatsapp") consentByGuardian.set(Number(rec.payload.guardianId), consentState(rec.payload));
  const alertStatus = new Map<string, string>();
  for (const rec of deliveryRecords) {
    if (rec.payload.template !== "absence_alert" || rec.payload.absenceDate !== date) continue;
    const key = absenceAlertKey({ guardianId: Number(rec.payload.guardianId), studentId: Number(rec.payload.studentId), dateKey: date });
    if (rec.payload.status === "queued" || rec.payload.status === "sent_manual") alertStatus.set(key, String(rec.payload.status));
  }
  const absentDays = new Map(recentAbsent.filter(r => r.studentId).map(r => [r.studentId!, Number(r.absentDays)]));
  const studentById = new Map(studentRows.map(s => [s.id, s]));
  const guardiansByStudent = new Map<number, typeof linkRows>();
  for (const link of linkRows) {
    const list = guardiansByStudent.get(link.studentId) ?? [];
    list.push(link);
    guardiansByStudent.set(link.studentId, list);
  }
  const schoolName = schoolRows[0]?.name ?? "School";
  const rows: AbsenceAlertRow[] = absentIds.flatMap((studentId): AbsenceAlertRow[] => {
    const student = studentById.get(studentId);
    if (!student) return [];
    const studentName = `${student.firstName} ${student.lastName}`;
    const record = records.find(r => r.studentId === studentId);
    const klass = className.get(record?.classId ?? classByStudent.get(studentId) ?? -1) ?? null;
    const links = (guardiansByStudent.get(studentId) ?? []).sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary));
    if (!links.length) {
      return [{ studentId, studentName, admissionNo: student.admissionNo, className: klass, absentDays30: absentDays.get(studentId) ?? 1, guardianId: null, guardianName: null, relationship: null, phone: null, consent: "not_recorded" as ConsentState, alertStatus: null, decision: absenceQueueDecision({ hasGuardian: false, consent: "not_recorded", phone: null, existingStatus: null }), body: null }];
    }
    return links.map(link => {
      const consent = consentByGuardian.get(link.guardianId) ?? "not_recorded" as ConsentState;
      const existing = alertStatus.get(absenceAlertKey({ guardianId: link.guardianId, studentId, dateKey: date })) ?? null;
      return {
        studentId, studentName, admissionNo: student.admissionNo, className: klass, absentDays30: absentDays.get(studentId) ?? 1,
        guardianId: link.guardianId, guardianName: `${link.firstName} ${link.lastName}`, relationship: link.relationship, phone: link.phone,
        consent, alertStatus: existing,
        decision: absenceQueueDecision({ hasGuardian: true, consent, phone: link.phone, existingStatus: existing }),
        body: renderAbsenceAlert({ guardianFirstName: link.firstName, studentName, className: klass, schoolName, dateKey: date, isToday: date === window.date }),
      };
    });
  }).sort((a, b) => b.absentDays30 - a.absentDays30 || a.studentName.localeCompare(b.studentName));
  const byClass = new Map<number, number[]>();
  for (const e of enrolmentRows) {
    const list = byClass.get(e.classId) ?? [];
    if (!list.includes(e.studentId)) list.push(e.studentId);
    byClass.set(e.classId, list);
  }
  return {
    date,
    dateLabel: absenceDateLabel(date),
    isToday: date === window.date,
    window,
    schoolName,
    register: registerSummary({ enrolledStudentIds: enrolledIds, records }),
    classGaps: classRegisterGaps({ classes: Array.from(byClass.entries()).map(([classId, studentIds]) => ({ classId, className: className.get(classId) ?? `Class ${classId}`, studentIds })), records }).slice(0, 20),
    absentPupils: absentIds.length,
    rows: rows.slice(0, 500),
    readyToQueue: rows.filter(r => r.decision.queue).length,
    alreadyQueued: rows.filter(r => r.alertStatus === "queued").length,
    alreadySent: rows.filter(r => r.alertStatus === "sent_manual").length,
    manualFirst: true as const,
    note: "Queue before 9am Lagos time, then open each WhatsApp link in Communications, send, and mark sent. Nothing sends automatically. Excused pupils are never alerted.",
  };
}

export async function queueAbsenceAlerts(input: { schoolId: number; actorUserId: number; dateKey?: string }) {
  const overview = await absenceAlertOverview(input.schoolId, input.dateKey);
  const queued: { studentId: number; guardianId: number; messageId: number }[] = [];
  const skipped: { studentId: number; studentName: string; guardianName: string | null; reason: string }[] = [];
  for (const row of overview.rows.slice(0, 200)) {
    if (!row.decision.queue || !row.guardianId || !row.body) {
      skipped.push({ studentId: row.studentId, studentName: row.studentName, guardianName: row.guardianName, reason: row.decision.queue ? "not_ready" : row.decision.reason });
      continue;
    }
    const created = await (await database()).insert(messageLogs).values({ schoolId: input.schoolId, channel: "whatsapp", audience: "guardians", subject: "absence_alert", body: row.body, recipientCount: 1, status: "queued", createdBy: input.actorUserId });
    const messageId = Number(created[0].insertId);
    await opsPut({ schoolId: input.schoolId, actorUserId: input.actorUserId, kind: "message_delivery", recordId: String(messageId), payload: { guardianId: row.guardianId, studentId: row.studentId, absenceDate: overview.date, channel: "whatsapp", template: "absence_alert", status: "queued", dispatch: "manual_click_to_send", sent: false } });
    queued.push({ studentId: row.studentId, guardianId: row.guardianId, messageId });
  }
  await recordSecurityAuditEvent({ schoolId: input.schoolId, actorUserId: input.actorUserId, eventType: "absence_alerts_queued", targetType: "message_queue", targetId: queued[0]?.messageId ?? 0, metadata: { date: overview.date, queued: queued.length, skipped: skipped.length, manualFirst: true, autoSent: false } });
  return { date: overview.date, queued, skipped, sent: false as const, note: "Queued into the parent WhatsApp desk in Communications. Open each link, send, then mark sent. Nothing was sent automatically." };
}

// 4. CBT question bank (Phase 2). Bank questions are immutable records:
// archive instead of edit, so an exam that references them never changes.
async function cbtBankRecords(schoolId: number): Promise<BankQuestion[]> {
  const rows = await opsList(schoolId, "cbt_question");
  return rows.map(r => ({ ...(r.payload as BankQuestion), id: r.recordId }));
}
export async function opsImportCbtQuestions(input: { schoolId: number; actorUserId: number; questions: Partial<BankQuestion>[] }) {
  if (!input.questions.length) throw new Error("Add at least one question.");
  if (input.questions.length > 200) throw new Error("Import at most 200 questions at a time.");
  const existing = new Set((await cbtBankRecords(input.schoolId)).filter(q => q.status === "active").map(bankFingerprint));
  const imported: string[] = []; const skipped: { prompt: string; error: string }[] = [];
  for (const raw of input.questions) {
    const result = validateBankQuestion(raw);
    if (!result.ok) { skipped.push({ prompt: String(raw.prompt ?? "").slice(0, 80), error: result.error }); continue; }
    const fp = bankFingerprint(result.question);
    if (existing.has(fp)) { skipped.push({ prompt: result.question.prompt.slice(0, 80), error: "Already in the bank for this subject and class." }); continue; }
    existing.add(fp);
    const id = randomUUID();
    await opsPut({ schoolId: input.schoolId, actorUserId: input.actorUserId, kind: "cbt_question", recordId: id, payload: { ...result.question, id, status: "active" } });
    imported.push(id);
  }
  return { imported: imported.length, skipped, note: "Questions are stored per school. Archive a question instead of editing it, so past exams never change." };
}
export async function opsCbtBank(schoolId: number, filter: { subject?: string; className?: string } = {}) {
  const all = await cbtBankRecords(schoolId);
  const rows = all.filter(q => (!filter.subject || q.subject.toLowerCase() === filter.subject.toLowerCase()) && (!filter.className || q.className.toLowerCase() === filter.className.toLowerCase()));
  const groups = new Map<string, { subject: string; className: string; active: number; archived: number }>();
  for (const q of all) { const key = `${q.subject}|${q.className}`; const g = groups.get(key) ?? { subject: q.subject, className: q.className, active: 0, archived: 0 }; if (q.status === "active") g.active++; else g.archived++; groups.set(key, g); }
  // Teacher bank view shows the correct letter for checking; pupil screens never receive it.
  return { total: all.length, active: all.filter(q => q.status === "active").length, groups: Array.from(groups.values()).sort((a, b) => b.active - a.active), questions: rows.slice(0, 300).map(q => ({ id: q.id, subject: q.subject, className: q.className, topic: q.topic ?? null, difficulty: q.difficulty, prompt: q.prompt, options: q.options, correctLetter: String.fromCharCode(65 + q.correctIndex), status: q.status })) };
}
export async function opsArchiveCbtQuestion(input: { schoolId: number; actorUserId: number; questionId: string }) {
  const rec = await opsGet(input.schoolId, "cbt_question", input.questionId);
  if (!rec) throw new Error("Question not found in this school.");
  await opsPut({ schoolId: input.schoolId, actorUserId: input.actorUserId, kind: "cbt_question", recordId: input.questionId, payload: { ...rec.payload, status: "archived" } });
  return { archived: true };
}
export async function opsCreateCbtExam(input: { schoolId: number; actorUserId: number; title: string; subject: string; durationMinutes: number; questions: CbtQuestion[] }) {
  if (!input.questions.length) throw new Error("Add at least one question.");
  const seenQuestionIds = new Set<string>();
  for (const q of input.questions) {
    if (seenQuestionIds.has(q.id)) throw new Error(`Question ${q.id} is duplicated. Each question needs its own id.`);
    seenQuestionIds.add(q.id);
    if (!Array.isArray(q.options) || q.options.length < 2) throw new Error(`Question ${q.id} needs at least two options.`);
    if (q.correctIndex < 0 || q.correctIndex >= q.options.length) throw new Error(`Question ${q.id} has an invalid correct answer.`);
  }
  const examId = randomUUID();
  await opsPut({ schoolId: input.schoolId, actorUserId: input.actorUserId, kind: "cbt_exam", recordId: examId, payload: { title: input.title.slice(0, 200), subject: input.subject.slice(0, 120), durationMinutes: input.durationMinutes, questions: input.questions, status: "ready", internalMockOnly: true } });
  return { examId, questionCount: input.questions.length, note: "Internal school mock only. Not an official WAEC, NECO or JAMB platform." };
}
export async function opsCreateCbtExamFromBank(input: { schoolId: number; actorUserId: number; title: string; subject: string; className: string; topic?: string; difficulty?: string; count: number; durationMinutes: number; shuffle: boolean }) {
  const bank = await cbtBankRecords(input.schoolId);
  const { poolSize, selected } = selectBankQuestions(bank, { ...input, seed: randomUUID() });
  if (!selected.length) throw new Error(`No active bank questions for ${input.subject} in ${input.className}. Import questions first.`);
  if (selected.length < input.count) throw new Error(`Only ${poolSize} active questions match. Lower the count or import more.`);
  const examId = randomUUID();
  await opsPut({ schoolId: input.schoolId, actorUserId: input.actorUserId, kind: "cbt_exam", recordId: examId, payload: { title: input.title.slice(0, 200), subject: input.subject.slice(0, 120), className: input.className.slice(0, 80), durationMinutes: input.durationMinutes, questionIds: selected.map(q => q.id), shuffle: input.shuffle, status: "ready", internalMockOnly: true, source: "question_bank" } });
  return { examId, questionCount: selected.length, poolSize, note: "Internal school mock only. Each pupil gets shuffled questions and options." };
}
async function cbtExamQuestions(schoolId: number, exam: OpsRecord): Promise<CbtQuestion[]> {
  if (Array.isArray(exam.payload.questions)) return exam.payload.questions as CbtQuestion[];
  const ids = (exam.payload.questionIds ?? []) as string[];
  const records = await Promise.all(ids.map(id => opsGet(schoolId, "cbt_question", id)));
  const questions = records.flatMap(r => r ? [{ ...(r.payload as BankQuestion), id: r.recordId }] : []);
  if (questions.length !== ids.length) throw new Error("Some exam questions are missing from this school bank.");
  return questions;
}
function cbtAttemptView(attemptId: string, payload: Record<string, any>, questions: CbtQuestion[]) {
  const presentation = payload.presentation as Presentation;
  return { attemptId, examId: payload.examId, studentId: payload.studentId, startedAt: payload.startedAt, durationMinutes: payload.durationMinutes, remainingSeconds: remainingSeconds(payload.startedAt, payload.durationMinutes), status: payload.status, answers: payload.answers ?? {}, questions: presentQuestions(questions, presentation), result: payload.result ?? null };
}
export async function opsStartCbtAttempt(input: { schoolId: number; actorUserId: number; examId: string; studentId: number }) {
  const [, exam] = await Promise.all([requireStudent(input.schoolId, input.studentId), opsGet(input.schoolId, "cbt_exam", input.examId)]);
  if (!exam) throw new Error("CBT exam not found in this school.");
  const questions = await cbtExamQuestions(input.schoolId, exam);
  const attemptId = randomUUID();
  const payload = { examId: input.examId, studentId: input.studentId, startedAt: new Date().toISOString(), durationMinutes: Number(exam.payload.durationMinutes), status: "in_progress", answers: {}, presentation: buildPresentation(questions, attemptId, exam.payload.shuffle !== false) };
  await opsPut({ schoolId: input.schoolId, actorUserId: input.actorUserId, kind: "cbt_attempt", recordId: attemptId, payload });
  return cbtAttemptView(attemptId, payload, questions);
}
export async function opsResumeCbtAttempt(input: { schoolId: number; attemptId: string }) {
  const attempt = await opsGet(input.schoolId, "cbt_attempt", input.attemptId);
  if (!attempt) throw new Error("CBT attempt not found in this school.");
  const exam = await opsGet(input.schoolId, "cbt_exam", String(attempt.payload.examId));
  if (!exam) throw new Error("CBT exam not found in this school.");
  const questions = await cbtExamQuestions(input.schoolId, exam);
  if (!attempt.payload.presentation) attempt.payload.presentation = buildPresentation(questions, input.attemptId, false);
  if (!attempt.payload.durationMinutes) attempt.payload.durationMinutes = Number(exam.payload.durationMinutes);
  return cbtAttemptView(input.attemptId, attempt.payload, questions);
}
export async function opsSaveCbtAnswers(input: { schoolId: number; actorUserId: number; attemptId: string; answers: Record<string, number> }) {
  const attempt = await opsGet(input.schoolId, "cbt_attempt", input.attemptId);
  if (!attempt) throw new Error("CBT attempt not found in this school.");
  if (attempt.payload.status === "submitted") throw new Error("This attempt was already submitted.");
  const presentation = attempt.payload.presentation as Presentation | undefined;
  const answers = presentation ? Object.fromEntries(Object.entries(input.answers).filter(([id, v]) => presentation.optionOrder[id] && v >= 0 && v < presentation.optionOrder[id].length)) : input.answers;
  const payload: Record<string, any> = { ...attempt.payload, answers, savedAt: new Date().toISOString() };
  await opsPut({ schoolId: input.schoolId, actorUserId: input.actorUserId, kind: "cbt_attempt", recordId: input.attemptId, payload });
  return { attemptId: input.attemptId, saved: Object.keys(answers).length, savedAt: payload.savedAt, remainingSeconds: remainingSeconds(payload.startedAt, payload.durationMinutes ?? 0) };
}
export async function opsSubmitCbtAttempt(input: { schoolId: number; actorUserId: number; attemptId: string; answers: Record<string, number> }) {
  const attempt = await opsGet(input.schoolId, "cbt_attempt", input.attemptId);
  if (!attempt) throw new Error("CBT attempt not found in this school.");
  if (attempt.payload.status === "submitted") throw new Error("This attempt was already submitted.");
  const exam = await opsGet(input.schoolId, "cbt_exam", String(attempt.payload.examId));
  if (!exam) throw new Error("CBT exam not found in this school.");
  const questions = await cbtExamQuestions(input.schoolId, exam);
  const screenAnswers = { ...(attempt.payload.answers ?? {}), ...input.answers };
  const answers = attempt.payload.presentation ? unshuffleAnswers(screenAnswers, attempt.payload.presentation as Presentation) : screenAnswers;
  const submittedAt = new Date().toISOString();
  const result = markCbtAttempt({ questions, answers, startedAt: String(attempt.payload.startedAt), submittedAt, durationMinutes: Number(exam.payload.durationMinutes) });
  await opsPut({ schoolId: input.schoolId, actorUserId: input.actorUserId, kind: "cbt_attempt", recordId: input.attemptId, payload: { ...attempt.payload, answers: screenAnswers, status: "submitted", submittedAt, result } });
  return { attemptId: input.attemptId, ...result };
}
export async function opsCbtItemAnalysis(input: { schoolId: number; examId: string }) {
  const exam = await opsGet(input.schoolId, "cbt_exam", input.examId);
  if (!exam) throw new Error("CBT exam not found in this school.");
  const [questions, attempts] = await Promise.all([cbtExamQuestions(input.schoolId, exam), opsList(input.schoolId, "cbt_attempt")]);
  const mine = attempts.filter(a => a.payload.examId === input.examId && a.payload.status === "submitted").map(a => ({ result: a.payload.result }));
  return { examId: input.examId, title: exam.payload.title, ...itemAnalysis(questions, mine) };
}


// 4b. Teacher Copilot, deterministic and free. Drafts read real class data
// (scheme rows, enrolments, scores, attendance) and invent nothing. A draft
// is saved only when the teacher approves the edited text.
async function copilotClassSubjectTerm(schoolId: number, classId: number, subjectId?: number, termId?: number) {
  const db = await database();
  const [cls, subj, term] = await Promise.all([
    db.select().from(classes).where(and(eq(classes.id, classId), eq(classes.schoolId, schoolId))).limit(1),
    subjectId ? db.select().from(subjects).where(and(eq(subjects.id, subjectId), eq(subjects.schoolId, schoolId))).limit(1) : Promise.resolve([]),
    termId ? db.select().from(academicTerms).where(and(eq(academicTerms.id, termId), eq(academicTerms.schoolId, schoolId))).limit(1) : Promise.resolve([]),
  ]);
  if (!cls[0]) throw new Error("Select a class that belongs to this school.");
  if (subjectId && !subj[0]) throw new Error("Select a subject that belongs to this school.");
  if (termId && !term[0]) throw new Error("Select a term that belongs to this school.");
  return { cls: cls[0], subj: subj[0] ?? null, term: term[0] ?? null };
}
async function copilotSnapshot(schoolId: number, classId: number, subjectId: number, termId?: number): Promise<ClassSnapshot> {
  const db = await database();
  const { cls, subj, term } = await copilotClassSubjectTerm(schoolId, classId, subjectId, termId);
  const [imports, enrolled, assessmentRows, attendance] = await Promise.all([
    db.select().from(schemeOfWorkImports).where(and(eq(schemeOfWorkImports.schoolId, schoolId), eq(schemeOfWorkImports.classId, classId), eq(schemeOfWorkImports.subjectId, subjectId), ...(termId ? [eq(schemeOfWorkImports.termId, termId)] : []))),
    db.select({ studentId: enrollments.studentId }).from(enrollments).where(and(eq(enrollments.schoolId, schoolId), eq(enrollments.classId, classId), eq(enrollments.status, "active"))).limit(2000),
    db.select().from(assessments).where(and(eq(assessments.schoolId, schoolId), eq(assessments.classId, classId), eq(assessments.subjectId, subjectId), ...(termId ? [eq(assessments.termId, termId)] : []))).limit(500),
    db.select({ status: attendanceRecords.status }).from(attendanceRecords).where(and(eq(attendanceRecords.schoolId, schoolId), eq(attendanceRecords.classId, classId), eq(attendanceRecords.attendeeType, "student"))).orderBy(desc(attendanceRecords.attendanceDate)).limit(5000),
  ]);
  const importIds = imports.map(i => i.id);
  const schemeRows = importIds.length
    ? (await db.select().from(schemeOfWorkRows).where(and(eq(schemeOfWorkRows.schoolId, schoolId), inArray(schemeOfWorkRows.importId, importIds)))).sort((a, b) => a.weekNo - b.weekNo)
    : [];
  const assessmentIds = assessmentRows.map(a => a.id);
  const scoreRows = assessmentIds.length
    ? await db.select().from(scores).where(and(eq(scores.schoolId, schoolId), inArray(scores.assessmentId, assessmentIds))).limit(10000)
    : [];
  const maxById = new Map(assessmentRows.map(a => [a.id, a.maximumScore]));
  const percents = scoreRows.flatMap(r => { const p = percent(Number(r.score), maxById.get(r.assessmentId) ?? 0); return p === null ? [] : [p]; });
  const present = attendance.filter(a => a.status === "present" || a.status === "late").length;
  return {
    className: cls.name,
    subjectName: subj!.name,
    termName: term?.name ?? null,
    pupilCount: enrolled.length,
    schemeRows: schemeRows.map(r => ({ weekNo: r.weekNo, topic: r.topic, objectives: r.objectives, resources: r.resources, reviewStatus: r.reviewStatus })),
    assessedPupils: new Set(scoreRows.map(r => r.studentId)).size,
    assessmentCount: assessmentRows.length,
    averagePercent: percents.length ? Math.round((percents.reduce((a, b) => a + b, 0) / percents.length) * 10) / 10 : null,
    attendanceRate: attendance.length ? Math.round((present / attendance.length) * 1000) / 10 : null,
    attendanceRecords: attendance.length,
  };
}
export async function opsTeacherCopilotOverview(schoolId: number) {
  const db = await database();
  const [classList, subjectList, termList, teacherList, imports, saved] = await Promise.all([
    db.select({ id: classes.id, name: classes.name, level: classes.level }).from(classes).where(and(eq(classes.schoolId, schoolId), eq(classes.status, "active"))).orderBy(classes.name).limit(200),
    db.select({ id: subjects.id, name: subjects.name, code: subjects.code }).from(subjects).where(and(eq(subjects.schoolId, schoolId), eq(subjects.status, "active"))).orderBy(subjects.name).limit(200),
    db.select({ id: academicTerms.id, name: academicTerms.name, isCurrent: academicTerms.isCurrent }).from(academicTerms).where(eq(academicTerms.schoolId, schoolId)).orderBy(desc(academicTerms.startsOn)).limit(50),
    db.select({ id: staffProfiles.id, firstName: staffProfiles.firstName, lastName: staffProfiles.lastName, jobTitle: staffProfiles.jobTitle }).from(staffProfiles).where(and(eq(staffProfiles.schoolId, schoolId), eq(staffProfiles.employmentStatus, "active"))).limit(200),
    db.select({ id: schemeOfWorkImports.id, classId: schemeOfWorkImports.classId, subjectId: schemeOfWorkImports.subjectId, termId: schemeOfWorkImports.termId, rowCount: schemeOfWorkImports.rowCount }).from(schemeOfWorkImports).where(eq(schemeOfWorkImports.schoolId, schoolId)).limit(500),
    opsList(schoolId, "teacher_copilot"),
  ]);
  return {
    classes: classList, subjects: subjectList, terms: termList,
    teachers: teacherList.map(t => ({ id: t.id, name: `${t.firstName} ${t.lastName}`, jobTitle: t.jobTitle })),
    schemeCombos: imports,
    savedDrafts: saved.slice(0, 20).map(r => ({ recordId: r.recordId, kind: r.payload.kind, title: r.payload.title, status: r.payload.status, updatedAt: r.updatedAt })),
    note: "Deterministic templates from your class data. No AI model, no cost, nothing saved until the teacher approves the edited draft.",
  };
}
export async function opsTeacherCopilotLesson(input: { schoolId: number; classId: number; subjectId: number; termId?: number; weekNo: number; topic?: string; objectives?: string; resources?: string; durationMinutes?: number }) {
  const snapshot = await copilotSnapshot(input.schoolId, input.classId, input.subjectId, input.termId);
  return { snapshot, draft: buildLessonNote({ snapshot, weekNo: input.weekNo, topic: input.topic, objectives: input.objectives, resources: input.resources, durationMinutes: input.durationMinutes }) };
}
export async function opsTeacherCopilotScheme(input: { schoolId: number; classId: number; subjectId: number; termId?: number; topics: string[]; startWeek?: number }) {
  const snapshot = await copilotSnapshot(input.schoolId, input.classId, input.subjectId, input.termId);
  return { snapshot, draft: buildSchemeDraft({ snapshot, topics: input.topics, startWeek: input.startWeek }) };
}
export async function opsTeacherCopilotComments(input: { schoolId: number; classId: number; subjectId?: number; termId?: number }) {
  const db = await database();
  const { cls, subj, term } = await copilotClassSubjectTerm(input.schoolId, input.classId, input.subjectId, input.termId);
  const enrolled = await db.select({ studentId: enrollments.studentId }).from(enrollments).where(and(eq(enrollments.schoolId, input.schoolId), eq(enrollments.classId, input.classId), eq(enrollments.status, "active"))).limit(500);
  if (!enrolled.length) throw new Error("No active pupils are enrolled in this class yet. Import or enrol pupils first, then generate comments.");
  const studentIds = enrolled.map(e => e.studentId);
  const [pupils, assessmentRows, attendance, subjectList] = await Promise.all([
    db.select({ id: studentProfiles.id, firstName: studentProfiles.firstName, lastName: studentProfiles.lastName }).from(studentProfiles).where(and(eq(studentProfiles.schoolId, input.schoolId), inArray(studentProfiles.id, studentIds))).limit(500),
    db.select().from(assessments).where(and(eq(assessments.schoolId, input.schoolId), eq(assessments.classId, input.classId), ...(input.subjectId ? [eq(assessments.subjectId, input.subjectId)] : []), ...(input.termId ? [eq(assessments.termId, input.termId)] : []))).limit(500),
    db.select({ studentId: attendanceRecords.studentId, status: attendanceRecords.status }).from(attendanceRecords).where(and(eq(attendanceRecords.schoolId, input.schoolId), eq(attendanceRecords.classId, input.classId), eq(attendanceRecords.attendeeType, "student"))).orderBy(desc(attendanceRecords.attendanceDate)).limit(10000),
    db.select({ id: subjects.id, name: subjects.name }).from(subjects).where(eq(subjects.schoolId, input.schoolId)).limit(200),
  ]);
  const assessmentIds = assessmentRows.map(a => a.id);
  const scoreRows = assessmentIds.length
    ? await db.select().from(scores).where(and(eq(scores.schoolId, input.schoolId), inArray(scores.assessmentId, assessmentIds), inArray(scores.studentId, studentIds))).limit(20000)
    : [];
  const assessmentById = new Map(assessmentRows.map(a => [a.id, a]));
  const subjectName = new Map(subjectList.map(s => [s.id, s.name]));
  const inputs: PupilCommentInput[] = pupils.map(pupil => {
    const mine = scoreRows.filter(r => r.studentId === pupil.id);
    const percents = mine.flatMap(r => { const a = assessmentById.get(r.assessmentId); const p = a ? percent(Number(r.score), a.maximumScore) : null; return p === null ? [] : [p]; });
    const bySubject = new Map<string, number[]>();
    for (const r of mine) {
      const a = assessmentById.get(r.assessmentId); if (!a) continue;
      const p = percent(Number(r.score), a.maximumScore); if (p === null) continue;
      const name = subjectName.get(a.subjectId) ?? "Subject";
      bySubject.set(name, [...(bySubject.get(name) ?? []), p]);
    }
    const subjectAverages = Array.from(bySubject.entries()).map(([name, values]) => ({ name, average: values.reduce((a, b) => a + b, 0) / values.length })).sort((a, b) => b.average - a.average);
    const myAttendance = attendance.filter(a => a.studentId === pupil.id);
    const present = myAttendance.filter(a => a.status === "present" || a.status === "late").length;
    return {
      studentId: pupil.id, firstName: pupil.firstName, lastName: pupil.lastName,
      averagePercent: percents.length ? Math.round((percents.reduce((a, b) => a + b, 0) / percents.length) * 10) / 10 : null,
      assessedCount: percents.length,
      attendanceRate: myAttendance.length ? Math.round((present / myAttendance.length) * 1000) / 10 : null,
      attendanceRecords: myAttendance.length,
      strongestSubject: subjectAverages[0]?.name ?? null,
      weakestSubject: subjectAverages.length > 1 ? subjectAverages[subjectAverages.length - 1].name : null,
    };
  }).sort((a, b) => `${a.lastName} ${a.firstName}`.localeCompare(`${b.lastName} ${b.firstName}`));
  return buildReportComments(inputs, { className: cls.name, termName: term?.name ?? null, subjectName: subj?.name ?? null });
}
export async function opsSaveTeacherCopilot(input: { schoolId: number; actorUserId: number; kind: "lesson" | "scheme" | "comments"; title: string; body: string; classId: number; subjectId?: number; termId?: number; weekNo?: number; teacherId?: number; topic?: string }) {
  const { cls, subj, term } = await copilotClassSubjectTerm(input.schoolId, input.classId, input.subjectId, input.termId);
  const body = input.body.trim();
  if (body.length < 40) throw new Error("The approved draft is too short. Generate a draft, edit it, then approve.");
  if (body.length > 20000) throw new Error("This draft is too long to save in one record. Split the class comments into smaller groups, or download the text file instead.");
  let lessonPlanId: number | null = null;
  if (input.kind === "lesson") {
    if (!input.subjectId) throw new Error("Select a subject before saving a lesson note.");
    if (input.teacherId) {
      await requireStaff(input.schoolId, input.teacherId);
      const inserted = await (await database()).insert(lessonPlans).values({
        schoolId: input.schoolId, classId: input.classId, subjectId: input.subjectId, teacherId: input.teacherId,
        termId: input.termId ?? null, weekNo: input.weekNo ?? 1,
        topic: (input.topic || input.title).slice(0, 255),
        objectives: body.slice(0, 8000),
        resources: "Teacher Copilot approved draft. Full text is in the saved copilot record.",
        status: "draft",
      });
      lessonPlanId = Number(inserted[0].insertId);
    }
  }
  const recordId = randomUUID();
  await opsPut({
    schoolId: input.schoolId, actorUserId: input.actorUserId, kind: "teacher_copilot", recordId,
    payload: {
      kind: input.kind, title: input.title.slice(0, 255), body, status: "teacher_approved",
      classId: input.classId, className: cls.name, subjectId: input.subjectId ?? null, subjectName: subj?.name ?? null,
      termId: input.termId ?? null, termName: term?.name ?? null, weekNo: input.weekNo ?? null,
      teacherId: input.teacherId ?? null, lessonPlanId, deterministic: true, modelUsed: false,
      published: false, sentToParents: false, approvedAt: new Date().toISOString(),
    },
  });
  return {
    recordId, lessonPlanId, status: "teacher_approved" as const,
    note: lessonPlanId
      ? "Approved draft saved, and a draft lesson plan record was created. Nothing was published or sent."
      : "Approved draft saved in NSOS. Nothing was published or sent. Select a teacher to also create a lesson plan record for lesson notes.",
  };
}

// 5. Timetable clash-validated create on the existing table
// 6. Homework portal. Teacher sets homework per class, pupils submit typed
// answers from the portal, parents see due work and marks for linked wards
// only. Records are tenant scoped ops rows, no migration.
async function homeworkRecords(schoolId: number): Promise<Homework[]> {
  const rows = await opsList(schoolId, "homework");
  return rows.map(r => ({ ...(r.payload as Homework), id: r.recordId }));
}
async function homeworkSubmissionRecords(schoolId: number): Promise<HomeworkSubmission[]> {
  const rows = await opsList(schoolId, "homework_submission");
  return rows.map(r => ({ ...(r.payload as HomeworkSubmission), id: r.recordId }));
}
export async function opsHomeworkOverview(schoolId: number) {
  const db = await database();
  const [classList, subjectList, homework, submissions, enrolmentRows] = await Promise.all([
    db.select({ id: classes.id, name: classes.name, level: classes.level }).from(classes).where(and(eq(classes.schoolId, schoolId), eq(classes.status, "active"))).orderBy(classes.name).limit(200),
    db.select({ id: subjects.id, name: subjects.name, code: subjects.code }).from(subjects).where(and(eq(subjects.schoolId, schoolId), eq(subjects.status, "active"))).orderBy(subjects.name).limit(200),
    homeworkRecords(schoolId),
    homeworkSubmissionRecords(schoolId),
    db.select({ classId: enrollments.classId, studentId: enrollments.studentId }).from(enrollments).where(and(eq(enrollments.schoolId, schoolId), eq(enrollments.status, "active"))).limit(5000),
  ]);
  const classSizes = new Map<number, number>();
  for (const row of enrolmentRows) classSizes.set(row.classId, (classSizes.get(row.classId) ?? 0) + 1);
  const visible = homework
    .filter(item => item.status !== "archived")
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  return {
    classes: classList.map(item => ({ ...item, pupils: classSizes.get(item.id) ?? 0 })),
    subjects: subjectList,
    summary: summariseHomework(visible, submissions),
    homework: visible.map(item => {
      const own = submissions.filter(entry => entry.homeworkId === item.id);
      return {
        ...item,
        classPupils: classSizes.get(item.classId) ?? 0,
        submitted: own.filter(entry => entry.status === "submitted" || entry.status === "marked").length,
        marked: own.filter(entry => entry.status === "marked").length,
        parentSeen: own.filter(entry => entry.parentSeenAt).length,
      };
    }),
    submissions: submissions
      .filter(entry => visible.some(item => item.id === entry.homeworkId))
      .sort((a, b) => String(b.submittedAt ?? "").localeCompare(String(a.submittedAt ?? "")))
      .slice(0, 500),
    note: "Pupils submit typed answers in the portal. Parents see only their linked ward homework, marks and feedback. Nothing is sent automatically.",
  };
}
export async function opsCreateHomework(input: { schoolId: number; actorUserId: number; classId: number; subjectId?: number; title: string; instructions: string; dueDate: string; maxScore?: number; teacherName?: string }) {
  const checked = validateHomework(input);
  if (!checked.ok) throw new Error(checked.error);
  const db = await database();
  const cls = (await db.select().from(classes).where(and(eq(classes.id, input.classId), eq(classes.schoolId, input.schoolId))).limit(1))[0];
  if (!cls) throw new Error("Class not found in this school.");
  const subj = input.subjectId
    ? (await db.select().from(subjects).where(and(eq(subjects.id, input.subjectId), eq(subjects.schoolId, input.schoolId))).limit(1))[0]
    : null;
  if (input.subjectId && !subj) throw new Error("Subject not found in this school.");
  const id = randomUUID();
  const payload: Homework = {
    id,
    classId: input.classId,
    className: cls.name,
    subjectId: input.subjectId ?? null,
    subjectName: subj?.name ?? "General",
    title: checked.title,
    instructions: checked.instructions,
    dueDate: checked.dueDate,
    maxScore: checked.maxScore,
    status: "open",
    createdAt: new Date().toISOString(),
    teacherName: input.teacherName?.slice(0, 160) ?? null,
  };
  await opsPut({ schoolId: input.schoolId, actorUserId: input.actorUserId, kind: "homework", recordId: id, payload: { ...payload } });
  return { homeworkId: id, note: `Homework set for ${cls.name}, due ${checked.dueDate}. Pupils and parents see it in the portal.` };
}
export async function opsSetHomeworkStatus(input: { schoolId: number; actorUserId: number; homeworkId: string; status: "open" | "closed" | "archived" }) {
  const rec = await opsGet(input.schoolId, "homework", input.homeworkId);
  if (!rec) throw new Error("Homework not found in this school.");
  await opsPut({ schoolId: input.schoolId, actorUserId: input.actorUserId, kind: "homework", recordId: input.homeworkId, payload: { ...rec.payload, status: input.status } });
  return { homeworkId: input.homeworkId, status: input.status };
}
export async function opsMarkHomework(input: { schoolId: number; actorUserId: number; submissionId: string; score: number; feedback?: string }) {
  const rec = await opsGet(input.schoolId, "homework_submission", input.submissionId);
  if (!rec) throw new Error("Submission not found in this school.");
  const submission = rec.payload as HomeworkSubmission;
  if (submission.status === "not_submitted" || !submission.answer) throw new Error("This pupil has not submitted an answer yet.");
  const homework = await opsGet(input.schoolId, "homework", submission.homeworkId);
  if (!homework) throw new Error("Homework not found in this school.");
  const maxScore = Number((homework.payload as Homework).maxScore ?? 10);
  if (!Number.isFinite(input.score) || input.score < 0 || input.score > maxScore) {
    throw new Error(`Score must be between 0 and ${maxScore}.`);
  }
  const payload: HomeworkSubmission = {
    ...submission,
    id: input.submissionId,
    status: "marked",
    score: input.score,
    feedback: input.feedback?.trim().slice(0, 1000) || null,
    markedAt: new Date().toISOString(),
  };
  await opsPut({ schoolId: input.schoolId, actorUserId: input.actorUserId, kind: "homework_submission", recordId: input.submissionId, payload: { ...payload } });
  return { submissionId: input.submissionId, score: input.score, maxScore, note: "Mark and feedback are now visible to the pupil and parent in the portal." };
}
async function requirePortalStudent(schoolId: number, userId: number, role: "parent" | "student", studentId: number) {
  const db = await database();
  const student = await requireStudent(schoolId, studentId);
  if (role === "student") {
    if (student.userId !== userId) throw new Error("You can only submit homework for your own record.");
    return student;
  }
  const guardian = (await db.select().from(guardians).where(and(eq(guardians.schoolId, schoolId), eq(guardians.userId, userId))).limit(1))[0];
  if (!guardian) throw new Error("Guardian record not found in this school.");
  const link = (await db.select().from(studentGuardians).where(and(eq(studentGuardians.guardianId, guardian.id), eq(studentGuardians.studentId, studentId))).limit(1))[0];
  if (!link) throw new Error("This learner is not linked to your guardian record.");
  return student;
}
export async function submitHomeworkPortal(input: { schoolId: number; userId: number; role: "parent" | "student"; homeworkId: string; studentId: number; answer: string }) {
  if (input.role !== "student") throw new Error("Only the pupil can submit homework. Parents can view and confirm seen.");
  const answer = input.answer.trim();
  if (answer.length < 2) throw new Error("Write your answer before submitting.");
  if (answer.length > 8000) throw new Error("Answer is too long. Keep it under 8000 characters.");
  const student = await requirePortalStudent(input.schoolId, input.userId, input.role, input.studentId);
  const homeworkRec = await opsGet(input.schoolId, "homework", input.homeworkId);
  if (!homeworkRec) throw new Error("Homework not found in this school.");
  const homework = homeworkRec.payload as Homework;
  if (homework.status !== "open") throw new Error("This homework is closed for submission.");
  const enrolment = (await (await database()).select().from(enrollments).where(and(eq(enrollments.schoolId, input.schoolId), eq(enrollments.studentId, input.studentId), eq(enrollments.classId, homework.classId), eq(enrollments.status, "active"))).limit(1))[0];
  if (!enrolment) throw new Error("This homework belongs to a different class.");
  const recordId = `${input.homeworkId}:${input.studentId}`;
  const existing = await opsGet(input.schoolId, "homework_submission", recordId);
  const prior = existing?.payload as HomeworkSubmission | undefined;
  if (prior?.status === "marked") throw new Error("This homework is already marked. Speak with your teacher to change it.");
  const submittedAt = new Date().toISOString();
  const payload: HomeworkSubmission = {
    id: recordId,
    homeworkId: input.homeworkId,
    studentId: input.studentId,
    studentName: `${student.firstName} ${student.lastName}`.trim(),
    answer,
    status: "submitted",
    submittedAt,
    late: isLateSubmission(homework.dueDate, submittedAt),
    score: null,
    feedback: null,
    markedAt: null,
    parentSeenAt: prior?.parentSeenAt ?? null,
  };
  await opsPut({ schoolId: input.schoolId, actorUserId: input.userId, kind: "homework_submission", recordId, payload: { ...payload } });
  return { submissionId: recordId, late: payload.late, note: payload.late ? "Submitted after the due date. Your teacher can still mark it." : "Submitted on time. Your teacher will mark it here." };
}
export async function acknowledgeHomeworkPortal(input: { schoolId: number; userId: number; role: "parent" | "student"; homeworkId: string; studentId: number }) {
  if (input.role !== "parent") throw new Error("Only a parent or guardian confirms homework seen.");
  const student = await requirePortalStudent(input.schoolId, input.userId, input.role, input.studentId);
  const homeworkRec = await opsGet(input.schoolId, "homework", input.homeworkId);
  if (!homeworkRec) throw new Error("Homework not found in this school.");
  const homework = homeworkRec.payload as Homework;
  const enrolment = (await (await database()).select().from(enrollments).where(and(eq(enrollments.schoolId, input.schoolId), eq(enrollments.studentId, input.studentId), eq(enrollments.classId, homework.classId), eq(enrollments.status, "active"))).limit(1))[0];
  if (!enrolment) throw new Error("This homework belongs to a different class.");
  const recordId = `${input.homeworkId}:${input.studentId}`;
  const existing = await opsGet(input.schoolId, "homework_submission", recordId);
  const prior = existing?.payload as HomeworkSubmission | undefined;
  const payload: HomeworkSubmission = prior
    ? { ...prior, id: recordId, parentSeenAt: new Date().toISOString() }
    : {
        id: recordId,
        homeworkId: input.homeworkId,
        studentId: input.studentId,
        studentName: `${student.firstName} ${student.lastName}`.trim(),
        answer: null,
        status: "not_submitted",
        submittedAt: null,
        late: false,
        score: null,
        feedback: null,
        markedAt: null,
        parentSeenAt: new Date().toISOString(),
      };
  await opsPut({ schoolId: input.schoolId, actorUserId: input.userId, kind: "homework_submission", recordId, payload: { ...payload } });
  return { acknowledged: true, note: "Teacher can see that a parent has seen this homework." };
}
export async function opsCreateTimetableEntry(input: { schoolId: number; actorUserId: number; classId: number; subjectId: number; teacherId?: number; dayOfWeek: "monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday" | "sunday"; startsAt: string; endsAt: string; room?: string }) {
  const db = await database();
  const [cls, subj] = await Promise.all([
    db.select().from(classes).where(and(eq(classes.id, input.classId), eq(classes.schoolId, input.schoolId))).limit(1),
    db.select().from(subjects).where(and(eq(subjects.id, input.subjectId), eq(subjects.schoolId, input.schoolId))).limit(1),
  ]);
  if (!cls[0] || !subj[0]) throw new Error("Select a class and subject that belong to this school.");
  if (input.teacherId) await requireStaff(input.schoolId, input.teacherId);
  const existing = await db.select().from(timetableEntries).where(eq(timetableEntries.schoolId, input.schoolId));
  const clashes = timetableClashes(input, existing);
  if (clashes.length) return { created: false as const, clashes };
  const inserted = await db.insert(timetableEntries).values({ schoolId: input.schoolId, classId: input.classId, subjectId: input.subjectId, teacherId: input.teacherId ?? null, dayOfWeek: input.dayOfWeek, startsAt: input.startsAt, endsAt: input.endsAt, room: input.room?.slice(0, 80) ?? null });
  await recordSecurityAuditEvent({ schoolId: input.schoolId, actorUserId: input.actorUserId, eventType: "timetable_entry_created_clash_checked", targetType: "timetable_entry", targetId: Number(inserted[0].insertId), metadata: { dayOfWeek: input.dayOfWeek, clashFree: true } });
  return { created: true as const, entryId: Number(inserted[0].insertId), clashes: [] };
}

// 6. Payroll preview + approval state (no payout)
export async function opsPayrollPreview(input: { schoolId: number; actorUserId: number; staffId: number; periodLabel: string; grossMonthly: number; pensionRate?: number; otherDeductions?: number; allowances?: number }) {
  const staff = await requireStaff(input.schoolId, input.staffId);
  const estimate = payrollEstimate(input);
  const recordId = `${input.staffId}:${input.periodLabel}`;
  const existing = await opsGet(input.schoolId, "payroll_run", recordId);
  if (existing?.payload.status === "approved") throw new Error("This payslip was already approved. Create a correction period instead of overwriting it.");
  await opsPut({ schoolId: input.schoolId, actorUserId: input.actorUserId, kind: "payroll_run", recordId, payload: { staffId: input.staffId, staffName: `${staff.firstName} ${staff.lastName}`, periodLabel: input.periodLabel, ...estimate, status: "draft_preview" } });
  return { recordId, staffName: `${staff.firstName} ${staff.lastName}`, periodLabel: input.periodLabel, ...estimate, status: "draft_preview" as const };
}
export async function opsPayrollApprove(input: { schoolId: number; actorUserId: number; recordId: string }) {
  const existing = await opsGet(input.schoolId, "payroll_run", input.recordId);
  if (!existing) throw new Error("Payroll preview not found in this school.");
  if (existing.payload.status === "approved") return { recordId: input.recordId, status: "approved" as const, alreadyApproved: true };
  await opsPut({ schoolId: input.schoolId, actorUserId: input.actorUserId, kind: "payroll_run", recordId: input.recordId, payload: { ...existing.payload, status: "approved", approvedBy: input.actorUserId, approvedAt: new Date().toISOString(), payout: "not_paid_no_bank_file" } });
  return { recordId: input.recordId, status: "approved" as const, payout: "not_paid_no_bank_file" as const, note: "Approved for records only. No bank file, transfer, tax filing or pension remittance was made." };
}


// Monthly payroll runs. Planning records only in the tenant scoped ops
// store: no bank payment, tax filing or pension remittance is made.
export async function opsPayrollRuns(schoolId: number) {
  const rows = await opsList(schoolId, "payroll_run");
  return rows
    .filter(row => row.recordId.startsWith("run:"))
    .map(row => ({ recordId: row.recordId, updatedAt: row.updatedAt, ...row.payload }))
    .sort((a: any, b: any) => String(b.month).localeCompare(String(a.month)));
}
export async function opsSavePayrollRun(input: { schoolId: number; actorUserId: number; month: string; rates: PayrollRates; lines: PayrollLineInput[] }) {
  if (!validPayrollMonth(input.month)) throw new Error("Choose a payroll month like 2026-12.");
  if (!input.lines.length) throw new Error("Add at least one staff member with a salary entered by the school.");
  if (input.lines.length > 120) throw new Error("Split payroll into runs of 120 staff or fewer.");
  const seen = new Set<number>();
  for (const line of input.lines) {
    if (seen.has(line.staffId)) throw new Error("Each staff member can appear once in a monthly payroll run.");
    seen.add(line.staffId);
    if (!(line.basicSalary > 0)) throw new Error("Enter a basic salary above zero for every staff member. NSOS never invents salary.");
  }
  const recordId = `run:${input.month}`;
  const existing = await opsGet(input.schoolId, "payroll_run", recordId);
  if (existing && existing.payload.status !== "draft") throw new Error(`This payroll is ${existing.payload.status} and locked. Return it to draft before editing, or use another month.`);
  const lines = [];
  for (const line of input.lines) {
    const staff = await requireStaff(input.schoolId, line.staffId);
    if (staff.employmentStatus === "exited") throw new Error(`${staff.firstName} ${staff.lastName} has exited and cannot be added to payroll.`);
    lines.push(calculatePayrollLine({
      staffId: staff.id,
      staffName: `${staff.firstName} ${staff.lastName}`,
      employeeNo: staff.employeeNo,
      jobTitle: staff.jobTitle,
      basicSalary: line.basicSalary,
      allowances: line.allowances,
      otherDeductions: line.otherDeductions,
      bankName: line.bankName?.slice(0, 120) ?? "",
      accountName: line.accountName?.slice(0, 160) ?? "",
      accountNumber: line.accountNumber?.replace(/\s+/g, "").slice(0, 24) ?? "",
    }, input.rates));
  }
  const payload = {
    month: input.month,
    status: "draft" as PayrollStatus,
    rates: input.rates,
    lines,
    totals: payrollTotals(lines),
    note: "Planning record only. No bank payment was sent and no tax filing was made. Ask your accountant to review rates before paying.",
    updatedBy: input.actorUserId,
    updatedAt: new Date().toISOString(),
  };
  await opsPut({ schoolId: input.schoolId, actorUserId: input.actorUserId, kind: "payroll_run", recordId, payload });
  return { recordId, ...payload };
}
export async function opsSetPayrollStatus(input: { schoolId: number; actorUserId: number; month: string; status: PayrollStatus; paidOn?: string }) {
  if (!validPayrollMonth(input.month)) throw new Error("Choose a payroll month like 2026-12.");
  const recordId = `run:${input.month}`;
  const existing = await opsGet(input.schoolId, "payroll_run", recordId);
  if (!existing) throw new Error("Payroll run not found in this school. Save a draft first.");
  const current = existing.payload.status as PayrollStatus;
  const move = payrollTransition(current, input.status);
  if (!move.ok) throw new Error(move.reason);
  const now = new Date().toISOString();
  const payload = {
    ...existing.payload,
    status: input.status,
    ...(input.status === "approved" ? { approvedBy: input.actorUserId, approvedAt: now } : {}),
    ...(input.status === "paid" ? { paidBy: input.actorUserId, paidAt: now, paidOn: input.paidOn ?? now.slice(0, 10), payout: "recorded_paid_by_school_no_bank_payment_sent_by_school_os" } : {}),
    ...(input.status === "draft" ? { returnedToDraftBy: input.actorUserId, returnedToDraftAt: now } : {}),
  };
  await opsPut({ schoolId: input.schoolId, actorUserId: input.actorUserId, kind: "payroll_run", recordId, payload });
  return { recordId, ...payload };
}

// 7. Transport (no GPS claim)
export async function opsTransportRoute(input: { schoolId: number; actorUserId: number; name: string; vehicle: string; driverName: string; stops: string[]; studentIds: number[]; campusId?: string }) {
  for (const id of input.studentIds.slice(0, 60)) await requireStudent(input.schoolId, id);
  const routeId = randomUUID();
  await opsPut({ schoolId: input.schoolId, actorUserId: input.actorUserId, kind: "transport_route", recordId: routeId, payload: { name: input.name.slice(0, 160), vehicle: input.vehicle.slice(0, 120), driverName: input.driverName.slice(0, 120), stops: input.stops.slice(0, 40), studentIds: input.studentIds, campusId: input.campusId ?? null, status: "active", gps: false } });
  return { routeId, gps: false as const, note: "Route register only. No live GPS or ETA claim." };
}
export async function opsTransportLog(input: { schoolId: number; actorUserId: number; routeId: string; studentId: number; event: "pickup" | "dropoff"; stop: string }) {
  await requireStudent(input.schoolId, input.studentId);
  const route = await opsGet(input.schoolId, "transport_route", input.routeId);
  if (!route) throw new Error("Transport route not found in this school.");
  const decision = transportLogDecision({ routeActive: route.payload.status === "active", studentOnRoute: (route.payload.studentIds as number[]).includes(input.studentId), event: input.event });
  const logId = randomUUID();
  await opsPut({ schoolId: input.schoolId, actorUserId: input.actorUserId, kind: "transport_log", recordId: logId, payload: { routeId: input.routeId, studentId: input.studentId, event: input.event, stop: input.stop.slice(0, 160), status: decision.record ? "recorded" : "held", reason: decision.reason, at: new Date().toISOString(), gps: false } });
  return { logId, ...decision };
}

// 8. Multi campus on the existing institution tenant
export async function opsCampus(input: { schoolId: number; actorUserId: number; name: string; location?: string }) {
  const campusId = randomUUID();
  await opsPut({ schoolId: input.schoolId, actorUserId: input.actorUserId, kind: "campus", recordId: campusId, payload: { name: input.name.slice(0, 160), location: input.location?.slice(0, 200) ?? null, status: "active" } });
  return { campusId, note: "Campus scope inside this institution tenant. Separate legal entities still need separate tenants and permissions review." };
}
export async function opsGroupSummary(schoolId: number) {
  const db = await database();
  const [campusRecs, allOps, studentRows, invoiceRows, attendanceRows] = await Promise.all([
    opsList(schoolId, "campus"), opsList(schoolId),
    db.select().from(studentProfiles).where(eq(studentProfiles.schoolId, schoolId)),
    db.select().from(invoices).where(eq(invoices.schoolId, schoolId)),
    db.select().from(attendanceRecords).where(eq(attendanceRecords.schoolId, schoolId)),
  ]);
  const campuses = campusRecs.map(c => ({ id: c.recordId, name: String(c.payload.name) }));
  return {
    campuses: campusSummary(campuses, allOps.map(r => ({ campusId: (r.payload.campusId as string | null) ?? null }))),
    institution: { students: studentRows.length, invoiced: invoiceRows.reduce((s, i) => s + Number(i.total), 0), collected: invoiceRows.reduce((s, i) => s + Number(i.amountPaid), 0), attendanceRecords: attendanceRows.length },
    note: "Group summary aggregates this institution tenant. Campus-tagged operational records are counted per campus.",
  };
}

// 9. Pickup PIN hashing, photo custody metadata, release audit. Raw PIN never stored.
export async function opsSetPickupPin(input: { schoolId: number; actorUserId: number; studentId: number; personName: string; pin: string; photoReference?: string; photoConsent: boolean }) {
  await requireStudent(input.schoolId, input.studentId);
  if (!/^\d{4,8}$/.test(input.pin)) throw new Error("Pickup PIN must be 4 to 8 digits.");
  const salt = randomBytes(16).toString("hex");
  const pinHash = createHash("sha256").update(`${salt}:${input.pin}`).digest("hex");
  const recordId = `${input.studentId}:${input.personName.trim().toLowerCase().slice(0, 80)}`;
  await opsPut({ schoolId: input.schoolId, actorUserId: input.actorUserId, kind: "pickup_pin", recordId, payload: { studentId: input.studentId, personName: input.personName.slice(0, 160), salt, pinHash, photoReference: input.photoReference?.slice(0, 255) ?? null, photoConsent: input.photoConsent, status: "active", rawPinStored: false } });
  return { recordId, rawPinStored: false as const, note: "Only a salted hash is stored. The raw PIN is never saved or shown again." };
}
export async function opsVerifyPickupPin(input: { schoolId: number; actorUserId: number; studentId: number; personName: string; pin: string }) {
  await requireStudent(input.schoolId, input.studentId);
  const recordId = `${input.studentId}:${input.personName.trim().toLowerCase().slice(0, 80)}`;
  const rec = await opsGet(input.schoolId, "pickup_pin", recordId);
  let release = false;
  if (rec && rec.payload.status === "active") {
    const candidate = createHash("sha256").update(`${rec.payload.salt}:${input.pin}`).digest("hex");
    release = candidate.length === String(rec.payload.pinHash).length && timingSafeEqual(Buffer.from(candidate), Buffer.from(String(rec.payload.pinHash)));
  }
  await recordSecurityAuditEvent({ schoolId: input.schoolId, actorUserId: input.actorUserId, eventType: release ? "child_released_pin_verified" : "child_release_held_pin_failed", targetType: "student", targetId: input.studentId, metadata: { method: "pickup_pin_hash", release } });
  return { release, reason: release ? "pin_verified_release_and_log" as const : "hold_child_and_call_guardian" as const };
}

// 10. Deletion/anonymisation workflow + retention (synthetic execution)
export async function opsDeletionRequest(input: { schoolId: number; actorUserId: number; subjectType: "student" | "guardian" | "staff"; subjectId: number; reason: string }) {
  if (input.subjectType === "student") await requireStudent(input.schoolId, input.subjectId);
  if (input.subjectType === "guardian") await requireGuardian(input.schoolId, input.subjectId);
  if (input.subjectType === "staff") await requireStaff(input.schoolId, input.subjectId);
  const requestId = randomUUID();
  await opsPut({ schoolId: input.schoolId, actorUserId: input.actorUserId, kind: "deletion_request", recordId: requestId, payload: { subjectType: input.subjectType, subjectId: input.subjectId, reason: input.reason.slice(0, 500), status: "requested", requestedAt: new Date().toISOString(), retentionDays: 2555 } });
  return { requestId, status: "requested" as const, note: "Request recorded. Approval and legal review gate any real deletion." };
}
export async function opsDeletionStep(input: { schoolId: number; actorUserId: number; requestId: string; action: "approve" | "reject" | "execute_synthetic" }) {
  const rec = await opsGet(input.schoolId, "deletion_request", input.requestId);
  if (!rec) throw new Error("Deletion request not found in this school.");
  const step = deletionWorkflowStep(String(rec.payload.status), input.action);
  if (!step.ok) throw new Error(step.reason);
  const syntheticPreview = input.action === "execute_synthetic" ? anonymiseRecord({ subjectType: rec.payload.subjectType, subjectId: rec.payload.subjectId, name: "Synthetic Subject", phone: "08000000000", email: "synthetic@example.com" }, ["name", "phone", "email"]) : null;
  await opsPut({ schoolId: input.schoolId, actorUserId: input.actorUserId, kind: "deletion_request", recordId: input.requestId, payload: { ...rec.payload, status: step.next, syntheticPreview, realDataDeleted: false, updatedAt: new Date().toISOString() } });
  return { requestId: input.requestId, status: step.next, realDataDeleted: false as const, syntheticPreview, note: step.reason };
}
export async function opsRetentionReport(schoolId: number) {
  const requests = await opsList(schoolId, "deletion_request");
  const due = retentionDue(requests.map(r => ({ id: r.recordId, createdAt: String(r.payload.requestedAt), retentionDays: Number(r.payload.retentionDays ?? 2555) })), new Date().toISOString());
  return { deletionRequests: requests.length, retentionDueIds: due, note: "Retention report only. Nothing is auto-deleted." };
}

// 11. Affective/psychomotor remarks + absent/exempt handling
export async function opsReportRemarks(input: { schoolId: number; actorUserId: number; studentId: number; termLabel: string; affective: Record<string, number>; psychomotor: Record<string, number>; scores: { score: number | null; maximumScore: number; status: "present" | "absent" | "exempt" }[] }) {
  await requireStudent(input.schoolId, input.studentId);
  const totals = scoreStatusTotals(input.scores);
  const recordId = `${input.studentId}:${input.termLabel}`;
  const record = buildTraitsRecord({ studentId: input.studentId, termLabel: input.termLabel, affective: input.affective, psychomotor: input.psychomotor, updatedAt: new Date().toISOString() });
  const payload = { ...record, scoreTotals: totals };
  await opsPut({ schoolId: input.schoolId, actorUserId: input.actorUserId, kind: "report_remarks", recordId, payload });
  return { recordId, ...payload };
}

export async function opsTraitsOverview(schoolId: number, termId: number, classId?: number) {
  const db = await database();
  const term = (await db.select().from(academicTerms).where(and(eq(academicTerms.id, termId), eq(academicTerms.schoolId, schoolId))).limit(1))[0];
  if (!term) throw new Error("Term not found in this school.");
  const enrolmentRows = await db.select({ studentId: enrollments.studentId, classId: enrollments.classId })
    .from(enrollments)
    .where(and(eq(enrollments.schoolId, schoolId), eq(enrollments.sessionId, term.sessionId), eq(enrollments.status, "active"), classId ? eq(enrollments.classId, classId) : undefined))
    .limit(5000);
  const pupilIds = enrolmentRows.map(r => r.studentId);
  const [studentRows, classRows, stored] = await Promise.all([
    pupilIds.length ? db.select({ id: studentProfiles.id, firstName: studentProfiles.firstName, lastName: studentProfiles.lastName, admissionNo: studentProfiles.admissionNo }).from(studentProfiles).where(and(eq(studentProfiles.schoolId, schoolId), inArray(studentProfiles.id, pupilIds))) : Promise.resolve([]),
    db.select({ id: classes.id, name: classes.name }).from(classes).where(and(eq(classes.schoolId, schoolId), eq(classes.status, "active"))).orderBy(classes.name).limit(200),
    opsList(schoolId, "report_remarks"),
  ]);
  const className = new Map(classRows.map(c => [c.id, c.name]));
  const enrolmentByPupil = new Map(enrolmentRows.map(r => [r.studentId, r.classId]));
  const records: TraitsRecord[] = [];
  for (const rec of stored) {
    const record = normaliseTraitsPayload(rec.payload);
    if (!record || !pupilIds.includes(record.studentId)) continue;
    if (record.termId === termId || (!record.termId && record.termLabel === term.name)) records.push(record);
  }
  const latestByPupil = new Map<number, TraitsRecord>();
  for (const record of records) {
    const existing = latestByPupil.get(record.studentId);
    if (!existing || record.termId === termId) latestByPupil.set(record.studentId, record);
  }
  const finalRecords = Array.from(latestByPupil.values());
  return {
    term: { id: term.id, name: term.name, sessionId: term.sessionId },
    classes: classRows,
    pupils: studentRows
      .map(s => ({ ...s, name: `${s.firstName} ${s.lastName}`, classId: enrolmentByPupil.get(s.id) ?? null, className: className.get(enrolmentByPupil.get(s.id) ?? -1) ?? null }))
      .sort((a, b) => a.name.localeCompare(b.name)),
    records: finalRecords,
    summary: summariseTraitsClass(pupilIds, finalRecords),
    note: "Rate each trait from 1 to 5. Saved traits print on the report card. Unrated traits print as not assessed, never guessed.",
  };
}

export async function opsSaveTraits(input: { schoolId: number; actorUserId: number; studentId: number; termId: number; affective: Record<string, number>; psychomotor: Record<string, number>; teacherNote?: string }) {
  const db = await database();
  await requireStudent(input.schoolId, input.studentId);
  const term = (await db.select().from(academicTerms).where(and(eq(academicTerms.id, input.termId), eq(academicTerms.schoolId, input.schoolId))).limit(1))[0];
  if (!term) throw new Error("Term not found in this school.");
  const enrolment = (await db.select().from(enrollments).where(and(eq(enrollments.schoolId, input.schoolId), eq(enrollments.studentId, input.studentId), eq(enrollments.sessionId, term.sessionId), eq(enrollments.status, "active"))).limit(1))[0];
  if (!enrolment) throw new Error("Pupil is not enrolled for this term session.");
  const classRow = (await db.select({ name: classes.name }).from(classes).where(and(eq(classes.id, enrolment.classId), eq(classes.schoolId, input.schoolId))).limit(1))[0];
  const record = buildTraitsRecord({
    studentId: input.studentId, termId: input.termId, termLabel: term.name,
    classId: enrolment.classId, className: classRow?.name ?? null,
    affective: input.affective, psychomotor: input.psychomotor,
    teacherNote: input.teacherNote ?? null, updatedAt: new Date().toISOString(),
  });
  if (record.assessedCount === 0) throw new Error("Rate at least one trait before saving.");
  const recordId = `${input.studentId}:term:${input.termId}`;
  await opsPut({ schoolId: input.schoolId, actorUserId: input.actorUserId, kind: "report_remarks", recordId, payload: { ...record } });
  return { recordId, ...record, note: record.status === "complete" ? "Traits complete and ready for the report card." : `${record.assessedCount} of ${record.totalTraits} traits rated. Finish the rest before printing official cards.` };
}

// 11b. Promotion engine. Recommendations never move a pupil. Only owner or
// admin approval creates next session enrolments, with audit events.
export type PromotionOverviewInput = {
  schoolId: number;
  sessionId: number;
  classId: number;
  destinationClassId: number;
  nextSessionId: number;
  rules?: Partial<PromotionRules>;
};

function promotionRecordId(input: { sessionId: number; classId: number; studentId: number }) {
  return `${input.sessionId}:${input.classId}:${input.studentId}`;
}

export async function opsPromotionOverview(input: PromotionOverviewInput) {
  const db = await database();
  const rules = normalisePromotionRules(input.rules);
  const [session, nextSession, classRow, destinationClass, terms, enrolmentRows, subjectRows] = await Promise.all([
    db.select().from(academicSessions).where(and(eq(academicSessions.id, input.sessionId), eq(academicSessions.schoolId, input.schoolId))).limit(1).then(rows => rows[0]),
    db.select().from(academicSessions).where(and(eq(academicSessions.id, input.nextSessionId), eq(academicSessions.schoolId, input.schoolId))).limit(1).then(rows => rows[0]),
    db.select().from(classes).where(and(eq(classes.id, input.classId), eq(classes.schoolId, input.schoolId))).limit(1).then(rows => rows[0]),
    db.select().from(classes).where(and(eq(classes.id, input.destinationClassId), eq(classes.schoolId, input.schoolId), eq(classes.status, "active"))).limit(1).then(rows => rows[0]),
    db.select().from(academicTerms).where(and(eq(academicTerms.schoolId, input.schoolId), eq(academicTerms.sessionId, input.sessionId))),
    db.select().from(enrollments).where(and(eq(enrollments.schoolId, input.schoolId), eq(enrollments.sessionId, input.sessionId), eq(enrollments.classId, input.classId), eq(enrollments.status, "active"))),
    db.select().from(subjects).where(eq(subjects.schoolId, input.schoolId)),
  ]);
  if (!session) throw new Error("Session not found in this school.");
  if (!nextSession) throw new Error("Next session not found in this school.");
  if (nextSession.id === session.id) throw new Error("Choose a different next session for promotion.");
  if (!classRow) throw new Error("Current class not found in this school.");
  if (!destinationClass) throw new Error("Destination class must exist and be active in this school.");
  const sortedTerms = [...terms].sort((a, b) => String(a.startsOn).localeCompare(String(b.startsOn)) || a.id - b.id);
  const pupilIds = enrolmentRows.map(row => row.studentId);
  const subjectMap = new Map(subjectRows.map(item => [item.id, item.name]));
  const [studentRows, attendanceRows, stored, readinessByTerm] = await Promise.all([
    pupilIds.length ? db.select({ id: studentProfiles.id, firstName: studentProfiles.firstName, middleName: studentProfiles.middleName, lastName: studentProfiles.lastName, admissionNo: studentProfiles.admissionNo }).from(studentProfiles).where(and(eq(studentProfiles.schoolId, input.schoolId), inArray(studentProfiles.id, pupilIds))) : Promise.resolve([]),
    pupilIds.length ? db.select().from(attendanceRecords).where(and(eq(attendanceRecords.schoolId, input.schoolId), eq(attendanceRecords.classId, input.classId), inArray(attendanceRecords.studentId, pupilIds))) : Promise.resolve([]),
    opsList(input.schoolId, "promotion"),
    Promise.all(sortedTerms.map(term => resultsReadiness(input.schoolId, term.id, input.classId))),
  ]);
  const cumulativeByPupil: Map<number, CumulativeForPupil> = sortedTerms.length
    ? await cumulativeForClass({
        schoolId: input.schoolId,
        sessionId: input.sessionId,
        classId: input.classId,
        currentTermId: sortedTerms[sortedTerms.length - 1].id,
        pupilIds,
        subjectMap,
      })
    : new Map();
  const sessionStart = String(session.startsOn).slice(0, 10);
  const sessionEnd = String(session.endsOn).slice(0, 10);
  const attendanceByPupil = attendanceSummary(attendanceRows
    .filter(row => {
      const day = String(row.attendanceDate).slice(0, 10);
      return day >= sessionStart && day <= sessionEnd;
    })
    .map(row => ({ studentId: row.studentId!, status: row.status })));
  const savedByPupil = new Map<number, Record<string, any>>();
  for (const rec of stored) {
    const payload = rec.payload as Record<string, any>;
    if (Number(payload.sessionId) === input.sessionId && Number(payload.classId) === input.classId && pupilIds.includes(Number(payload.studentId))) {
      savedByPupil.set(Number(payload.studentId), payload);
    }
  }
  const studentMap = new Map(studentRows.map(row => [row.id, row]));
  const rows = pupilIds.flatMap(studentId => {
    const student = studentMap.get(studentId);
    if (!student) return [];
    const cumulative = cumulativeByPupil.get(studentId) ?? null;
    const unpublishedTerms = readinessByTerm.filter(item => item.publicationStatus !== "published").map(item => item.termName);
    const termsWithNoAssessments = readinessByTerm.filter(item => item.assessmentCount === 0).map(item => item.termName);
    const missingScores = readinessByTerm.reduce((sum, item) => sum + (item.rows.find(row => row.studentId === studentId)?.missingCount ?? 0), 0);
    const attendance = attendanceByPupil.get(studentId) ?? null;
    const recommendation = promotionRecommendation({
      cumulativeAverage: cumulative?.average ?? null,
      subjects: (cumulative?.subjects ?? []).map(subject => ({ subject: subject.subject, average: subject.average })),
      attendanceRate: attendance?.total ? attendance.presentRate : null,
      unpublishedTerms: sortedTerms.length ? unpublishedTerms : ["all terms"],
      missingScores,
      termsWithNoAssessments: sortedTerms.length ? termsWithNoAssessments : ["this session"],
      rules,
    });
    const saved = savedByPupil.get(studentId) ?? null;
    const savedDecision = saved?.status === "reversed" ? null : (saved?.finalDecision as PromotionDecision | undefined) ?? null;
    const finalDecision = promotionFinalDecision({ recommendation: recommendation.state, decision: savedDecision });
    return [{
      studentId,
      name: [student.firstName, student.middleName, student.lastName].filter(Boolean).join(" "),
      admissionNo: student.admissionNo,
      cumulativeAverage: cumulative?.average ?? null,
      cumulativePosition: cumulative?.position ?? null,
      termsCounted: cumulative?.termsCounted ?? 0,
      subjects: cumulative?.subjects ?? [],
      attendanceRate: attendance?.total ? attendance.presentRate : null,
      attendanceRecords: attendance?.total ?? 0,
      missingScores,
      unpublishedTerms,
      recommendation: recommendation.state,
      recommendationLabel: recommendation.label,
      reasons: recommendation.reasons,
      coreFailures: recommendation.coreFailures,
      finalDecision,
      decisionReason: saved?.decisionReason ?? null,
      status: saved?.status ?? "draft",
      targetClassId: finalDecision === "promote" ? input.destinationClassId : finalDecision === "repeat" ? input.classId : null,
      targetClassName: finalDecision === "promote" ? destinationClass.name : finalDecision === "repeat" ? classRow.name : null,
    }];
  }).sort((a, b) => a.name.localeCompare(b.name));
  const counts = {
    promote: rows.filter(row => row.recommendation === "promote").length,
    review: rows.filter(row => row.recommendation === "review").length,
    repeat: rows.filter(row => row.recommendation === "repeat").length,
    blocked: rows.filter(row => row.recommendation === "blocked").length,
    approved: rows.filter(row => row.status === "approved").length,
  };
  return {
    session: { id: session.id, name: session.name, startsOn: String(session.startsOn).slice(0, 10), endsOn: String(session.endsOn).slice(0, 10) },
    nextSession: { id: nextSession.id, name: nextSession.name, startsOn: String(nextSession.startsOn).slice(0, 10), endsOn: String(nextSession.endsOn).slice(0, 10) },
    currentClass: { id: classRow.id, name: classRow.name },
    destinationClass: { id: destinationClass.id, name: destinationClass.name },
    terms: sortedTerms.map(term => ({ id: term.id, name: term.name })),
    rules,
    rows,
    counts,
    gate: promotionApprovalGate(rows),
    note: "Recommendations do not move pupils. Review decisions need a reason. Only owner or admin approval creates next session enrolments. Parents see approved outcomes only.",
  };
}

export async function opsSavePromotionDecision(input: PromotionOverviewInput & {
  actorUserId: number;
  studentId: number;
  decision: PromotionDecision;
  reason: string;
}) {
  const overview = await opsPromotionOverview(input);
  const row = overview.rows.find(item => item.studentId === input.studentId);
  if (!row) throw new Error("Pupil is not enrolled in this class and session.");
  if (row.status === "approved") throw new Error("This promotion is already approved. Reverse it before changing the decision.");
  if (row.recommendation === "blocked") throw new Error(`This pupil is blocked: ${row.reasons.join(" ")}`);
  const reason = input.reason.trim();
  if ((row.recommendation === "review" || row.recommendation !== input.decision) && reason.length < 5) {
    throw new Error("Give a clear reason for this final decision.");
  }
  const payload = {
    status: "draft",
    sessionId: input.sessionId,
    sessionName: overview.session.name,
    nextSessionId: input.nextSessionId,
    nextSessionName: overview.nextSession.name,
    classId: input.classId,
    className: overview.currentClass.name,
    destinationClassId: input.destinationClassId,
    destinationClassName: overview.destinationClass.name,
    studentId: row.studentId,
    studentName: row.name,
    admissionNo: row.admissionNo,
    recommendation: row.recommendation,
    finalDecision: input.decision,
    decisionReason: reason || null,
    cumulativeAverage: row.cumulativeAverage,
    attendanceRate: row.attendanceRate,
    reasons: row.reasons,
    rules: overview.rules,
    updatedAt: new Date().toISOString(),
  };
  await opsPut({
    schoolId: input.schoolId,
    actorUserId: input.actorUserId,
    kind: "promotion",
    recordId: promotionRecordId(input),
    payload,
  });
  await recordSecurityAuditEvent({
    schoolId: input.schoolId,
    actorUserId: input.actorUserId,
    eventType: "promotion_decision_saved",
    targetType: "promotion",
    targetId: promotionRecordId(input),
    metadata: { decision: input.decision, recommendation: row.recommendation, override: row.recommendation !== input.decision },
  });
  return { ...payload, note: "Final decision saved. No pupil has moved yet. Owner or admin approval is still required." };
}

export async function opsApprovePromotions(input: PromotionOverviewInput & { actorUserId: number }) {
  const overview = await opsPromotionOverview(input);
  if (!overview.gate.ready) throw new Error(overview.gate.note);
  const db = await database();
  const existing = await db.select().from(enrollments).where(and(
    eq(enrollments.schoolId, input.schoolId),
    eq(enrollments.sessionId, input.nextSessionId),
    inArray(enrollments.studentId, overview.rows.map(row => row.studentId)),
  ));
  const existingByPupil = new Map(existing.map(row => [row.studentId, row]));
  for (const row of overview.rows) {
    const prior = existingByPupil.get(row.studentId);
    if (prior && prior.classId !== row.targetClassId) {
      throw new Error(`${row.name} already has a next session enrolment in a different class. Resolve that enrolment first.`);
    }
  }
  const enrolledOn = overview.nextSession.startsOn;
  await db.transaction(async tx => {
    for (const row of overview.rows) {
      if (existingByPupil.has(row.studentId)) continue;
      await tx.insert(enrollments).values({
        schoolId: input.schoolId,
        studentId: row.studentId,
        classId: row.targetClassId!,
        sessionId: input.nextSessionId,
        status: "active",
        enrolledOn: enrolledOn as unknown as Date,
        promotionNote: row.finalDecision === "promote"
          ? `Promoted from ${overview.currentClass.name} in ${overview.session.name} after owner or admin approval.`
          : `Repeating ${overview.currentClass.name} in ${overview.nextSession.name} after owner or admin approval.`,
      });
    }
  });
  const approvedAt = new Date().toISOString();
  for (const row of overview.rows) {
    await opsPut({
      schoolId: input.schoolId,
      actorUserId: input.actorUserId,
      kind: "promotion",
      recordId: promotionRecordId({ sessionId: input.sessionId, classId: input.classId, studentId: row.studentId }),
      payload: {
        status: "approved",
        sessionId: input.sessionId,
        sessionName: overview.session.name,
        nextSessionId: input.nextSessionId,
        nextSessionName: overview.nextSession.name,
        classId: input.classId,
        className: overview.currentClass.name,
        destinationClassId: input.destinationClassId,
        destinationClassName: overview.destinationClass.name,
        targetClassId: row.targetClassId,
        targetClassName: row.targetClassName,
        studentId: row.studentId,
        studentName: row.name,
        admissionNo: row.admissionNo,
        recommendation: row.recommendation,
        finalDecision: row.finalDecision,
        decisionReason: row.decisionReason,
        cumulativeAverage: row.cumulativeAverage,
        attendanceRate: row.attendanceRate,
        reasons: row.reasons,
        rules: overview.rules,
        approvedAt,
        approvedBy: input.actorUserId,
        updatedAt: approvedAt,
      },
    });
  }
  await recordSecurityAuditEvent({
    schoolId: input.schoolId,
    actorUserId: input.actorUserId,
    eventType: "promotions_approved",
    targetType: "promotion_batch",
    targetId: `${input.sessionId}:${input.classId}:${input.nextSessionId}`,
    metadata: {
      pupils: overview.rows.length,
      promoted: overview.rows.filter(row => row.finalDecision === "promote").length,
      repeating: overview.rows.filter(row => row.finalDecision === "repeat").length,
    },
  });
  return {
    approved: overview.rows.length,
    promoted: overview.rows.filter(row => row.finalDecision === "promote").length,
    repeating: overview.rows.filter(row => row.finalDecision === "repeat").length,
    note: "Promotion approved. Next session enrolments created and parents can now see the approved outcome.",
  };
}

export async function opsReversePromotions(input: PromotionOverviewInput & { actorUserId: number }) {
  const db = await database();
  const nextSession = (await db.select().from(academicSessions).where(and(eq(academicSessions.id, input.nextSessionId), eq(academicSessions.schoolId, input.schoolId))).limit(1))[0];
  if (!nextSession) throw new Error("Next session not found in this school.");
  const today = new Date().toISOString().slice(0, 10);
  if (String(nextSession.startsOn).slice(0, 10) <= today) {
    throw new Error("The next session has started, so promotion approval can no longer be reversed here.");
  }
  const stored = await opsList(input.schoolId, "promotion");
  const approved = stored
    .map(rec => rec.payload as Record<string, any>)
    .filter(payload => payload.status === "approved"
      && Number(payload.sessionId) === input.sessionId
      && Number(payload.classId) === input.classId
      && Number(payload.nextSessionId) === input.nextSessionId);
  if (!approved.length) throw new Error("No approved promotion batch was found for this selection.");
  await db.transaction(async tx => {
    for (const payload of approved) {
      await tx.delete(enrollments).where(and(
        eq(enrollments.schoolId, input.schoolId),
        eq(enrollments.studentId, Number(payload.studentId)),
        eq(enrollments.sessionId, input.nextSessionId),
        eq(enrollments.classId, Number(payload.targetClassId)),
      ));
    }
  });
  const reversedAt = new Date().toISOString();
  for (const payload of approved) {
    await opsPut({
      schoolId: input.schoolId,
      actorUserId: input.actorUserId,
      kind: "promotion",
      recordId: promotionRecordId({ sessionId: input.sessionId, classId: input.classId, studentId: Number(payload.studentId) }),
      payload: { ...payload, status: "reversed", reversedAt, reversedBy: input.actorUserId, updatedAt: reversedAt },
    });
  }
  await recordSecurityAuditEvent({
    schoolId: input.schoolId,
    actorUserId: input.actorUserId,
    eventType: "promotions_reversed",
    targetType: "promotion_batch",
    targetId: `${input.sessionId}:${input.classId}:${input.nextSessionId}`,
    metadata: { pupils: approved.length },
  });
  return { reversed: approved.length, note: "Promotion approval reversed before the new session started. Next session enrolments created by this batch were removed." };
}


// 11c. Graduation engine for a final year class. Recommendations never
// graduate a pupil. Only owner or admin approval closes the enrolment,
// marks the pupil graduated, issues a certificate reference and enrols
// repeat pupils in the next session, with audit events throughout.
export type GraduationOverviewInput = {
  schoolId: number;
  sessionId: number;
  classId: number;
  nextSessionId?: number | null;
  rules?: Partial<GraduationRules>;
};

function graduationRecordId(input: { sessionId: number; classId: number; studentId: number }) {
  return `${input.sessionId}:${input.classId}:${input.studentId}`;
}

export async function opsGraduationOverview(input: GraduationOverviewInput) {
  const db = await database();
  const rules = normaliseGraduationRules(input.rules);
  const [session, nextSession, classRow, terms, enrolmentRows, subjectRows] = await Promise.all([
    db.select().from(academicSessions).where(and(eq(academicSessions.id, input.sessionId), eq(academicSessions.schoolId, input.schoolId))).limit(1).then(rows => rows[0]),
    input.nextSessionId
      ? db.select().from(academicSessions).where(and(eq(academicSessions.id, input.nextSessionId), eq(academicSessions.schoolId, input.schoolId))).limit(1).then(rows => rows[0])
      : Promise.resolve(undefined),
    db.select().from(classes).where(and(eq(classes.id, input.classId), eq(classes.schoolId, input.schoolId))).limit(1).then(rows => rows[0]),
    db.select().from(academicTerms).where(and(eq(academicTerms.schoolId, input.schoolId), eq(academicTerms.sessionId, input.sessionId))),
    db.select().from(enrollments).where(and(eq(enrollments.schoolId, input.schoolId), eq(enrollments.sessionId, input.sessionId), eq(enrollments.classId, input.classId), inArray(enrollments.status, ["active", "graduated"]))),
    db.select().from(subjects).where(eq(subjects.schoolId, input.schoolId)),
  ]);
  if (!session) throw new Error("Session not found in this school.");
  if (input.nextSessionId && !nextSession) throw new Error("Next session not found in this school.");
  if (nextSession && nextSession.id === session.id) throw new Error("Choose a different next session for repeat pupils.");
  if (!classRow) throw new Error("Final year class not found in this school.");
  const sortedTerms = [...terms].sort((a, b) => String(a.startsOn).localeCompare(String(b.startsOn)) || a.id - b.id);
  const pupilIds = enrolmentRows.map(row => row.studentId);
  const subjectMap = new Map(subjectRows.map(item => [item.id, item.name]));
  const [studentRows, attendanceRows, invoiceRows, stored, readinessByTerm] = await Promise.all([
    pupilIds.length ? db.select({ id: studentProfiles.id, firstName: studentProfiles.firstName, middleName: studentProfiles.middleName, lastName: studentProfiles.lastName, admissionNo: studentProfiles.admissionNo, status: studentProfiles.status, graduationYear: studentProfiles.graduationYear }).from(studentProfiles).where(and(eq(studentProfiles.schoolId, input.schoolId), inArray(studentProfiles.id, pupilIds))) : Promise.resolve([]),
    pupilIds.length ? db.select().from(attendanceRecords).where(and(eq(attendanceRecords.schoolId, input.schoolId), eq(attendanceRecords.classId, input.classId), inArray(attendanceRecords.studentId, pupilIds))) : Promise.resolve([]),
    pupilIds.length ? db.select().from(invoices).where(and(eq(invoices.schoolId, input.schoolId), inArray(invoices.studentId, pupilIds))) : Promise.resolve([]),
    opsList(input.schoolId, "graduation"),
    Promise.all(sortedTerms.map(term => resultsReadiness(input.schoolId, term.id, input.classId))),
  ]);
  const cumulativeByPupil: Map<number, CumulativeForPupil> = sortedTerms.length
    ? await cumulativeForClass({
        schoolId: input.schoolId,
        sessionId: input.sessionId,
        classId: input.classId,
        currentTermId: sortedTerms[sortedTerms.length - 1].id,
        pupilIds,
        subjectMap,
      })
    : new Map();
  const sessionStart = String(session.startsOn).slice(0, 10);
  const sessionEnd = String(session.endsOn).slice(0, 10);
  const graduationYear = Number(sessionEnd.slice(0, 4)) || new Date().getFullYear();
  const attendanceByPupil = attendanceSummary(attendanceRows
    .filter(row => {
      const day = String(row.attendanceDate).slice(0, 10);
      return day >= sessionStart && day <= sessionEnd;
    })
    .map(row => ({ studentId: row.studentId!, status: row.status })));
  const feeByPupil = new Map<number, number>();
  for (const invoice of invoiceRows) {
    if (invoice.status === "draft" || invoice.status === "void") continue;
    const outstanding = Math.max(0, Number(invoice.total ?? 0) - Number(invoice.amountPaid ?? 0));
    feeByPupil.set(invoice.studentId, (feeByPupil.get(invoice.studentId) ?? 0) + outstanding);
  }
  const savedByPupil = new Map<number, Record<string, any>>();
  for (const rec of stored) {
    const payload = rec.payload as Record<string, any>;
    if (Number(payload.sessionId) === input.sessionId && Number(payload.classId) === input.classId && pupilIds.includes(Number(payload.studentId))) {
      savedByPupil.set(Number(payload.studentId), payload);
    }
  }
  const studentMap = new Map(studentRows.map(row => [row.id, row]));
  const enrolmentByPupil = new Map(enrolmentRows.map(row => [row.studentId, row]));
  const rows = pupilIds.flatMap(studentId => {
    const student = studentMap.get(studentId);
    if (!student) return [];
    const cumulative = cumulativeByPupil.get(studentId) ?? null;
    const unpublishedTerms = readinessByTerm.filter(item => item.publicationStatus !== "published").map(item => item.termName);
    const termsWithNoAssessments = readinessByTerm.filter(item => item.assessmentCount === 0).map(item => item.termName);
    const missingScores = readinessByTerm.reduce((sum, item) => sum + (item.rows.find(row => row.studentId === studentId)?.missingCount ?? 0), 0);
    const attendance = attendanceByPupil.get(studentId) ?? null;
    const feeOutstanding = Math.round((feeByPupil.get(studentId) ?? 0) * 100) / 100;
    const recommendation = graduationRecommendation({
      cumulativeAverage: cumulative?.average ?? null,
      subjects: (cumulative?.subjects ?? []).map(subject => ({ subject: subject.subject, average: subject.average })),
      attendanceRate: attendance?.total ? attendance.presentRate : null,
      unpublishedTerms: sortedTerms.length ? unpublishedTerms : ["all terms"],
      missingScores,
      termsWithNoAssessments: sortedTerms.length ? termsWithNoAssessments : ["this session"],
      feeOutstanding,
      rules,
    });
    const saved = savedByPupil.get(studentId) ?? null;
    const savedDecision = saved?.status === "reversed" ? null : (saved?.finalDecision as GraduationDecision | undefined) ?? null;
    const finalDecision = graduationFinalDecision({ recommendation: recommendation.state, decision: savedDecision });
    const clearanceWaived = Boolean(saved?.clearanceWaiverReason);
    return [{
      studentId,
      name: [student.firstName, student.middleName, student.lastName].filter(Boolean).join(" "),
      admissionNo: student.admissionNo,
      studentStatus: student.status,
      enrolmentStatus: enrolmentByPupil.get(studentId)?.status ?? null,
      cumulativeAverage: cumulative?.average ?? null,
      cumulativePosition: cumulative?.position ?? null,
      termsCounted: cumulative?.termsCounted ?? 0,
      subjects: cumulative?.subjects ?? [],
      attendanceRate: attendance?.total ? attendance.presentRate : null,
      attendanceRecords: attendance?.total ?? 0,
      missingScores,
      unpublishedTerms,
      feeOutstanding,
      certificateReady: finalDecision === "graduate" && (feeOutstanding <= 0 || clearanceWaived),
      clearanceNote: clearanceWaived
        ? `Fee clearance waived by recorded reason. Outstanding on issued invoices: NGN ${feeOutstanding.toLocaleString("en-NG")}.`
        : recommendation.clearanceNote,
      clearanceWaiverReason: saved?.clearanceWaiverReason ?? null,
      certificateReference: saved?.certificateReference ?? graduationCertificateReference({ sessionName: session.name, className: classRow.name, admissionNo: student.admissionNo }),
      graduationYear,
      recommendation: recommendation.state,
      recommendationLabel: recommendation.label,
      reasons: recommendation.reasons,
      coreFailures: recommendation.coreFailures,
      finalDecision,
      decisionReason: saved?.decisionReason ?? null,
      status: saved?.status ?? "draft",
    }];
  }).sort((a, b) => a.name.localeCompare(b.name));
  const counts = {
    graduate: rows.filter(row => row.recommendation === "graduate").length,
    review: rows.filter(row => row.recommendation === "review").length,
    repeat: rows.filter(row => row.recommendation === "repeat").length,
    blocked: rows.filter(row => row.recommendation === "blocked").length,
    approved: rows.filter(row => row.status === "approved").length,
    certificateReady: rows.filter(row => row.certificateReady).length,
  };
  return {
    session: { id: session.id, name: session.name, startsOn: sessionStart, endsOn: sessionEnd },
    nextSession: nextSession ? { id: nextSession.id, name: nextSession.name, startsOn: String(nextSession.startsOn).slice(0, 10), endsOn: String(nextSession.endsOn).slice(0, 10) } : null,
    finalClass: { id: classRow.id, name: classRow.name },
    graduationYear,
    terms: sortedTerms.map(term => ({ id: term.id, name: term.name })),
    rules,
    rows,
    counts,
    gate: graduationApprovalGate(rows, Boolean(nextSession)),
    note: "Recommendations do not graduate pupils. Review decisions need a reason. Fee clearance controls certificate release, not academic graduation. Only owner or admin approval closes enrolments. Parents see approved outcomes only.",
  };
}

export async function opsCertificatePrint(input: GraduationOverviewInput) {
  const [overview, branding] = await Promise.all([
    opsGraduationOverview(input),
    reportCardBranding(input.schoolId),
  ]);
  const certificates = overview.rows.map(row => {
    const gate = certificatePrintGate({
      status: row.status,
      finalDecision: row.finalDecision,
      certificateReady: row.certificateReady,
      feeOutstanding: row.feeOutstanding,
      clearanceWaiverReason: row.clearanceWaiverReason,
      recommendation: row.recommendation,
    });
    const classification = certificateClassification(row.cumulativeAverage);
    const wording = certificateWording({
      pupilName: row.name,
      className: overview.finalClass.name,
      sessionName: overview.session.name,
      cumulativeAverage: row.cumulativeAverage,
    });
    const verification = certificateVerification({
      schoolCode: branding.schoolCode,
      schoolName: branding.schoolName,
      pupilName: row.name,
      admissionNo: row.admissionNo,
      className: overview.finalClass.name,
      sessionName: overview.session.name,
      graduationYear: row.graduationYear,
      cumulativeAverage: row.cumulativeAverage,
      certificateReference: row.certificateReference,
      official: gate.official,
    });
    return {
      studentId: row.studentId,
      pupil: { name: row.name, admissionNo: row.admissionNo },
      className: overview.finalClass.name,
      sessionName: overview.session.name,
      graduationYear: row.graduationYear,
      cumulativeAverage: row.cumulativeAverage,
      cumulativePosition: row.cumulativePosition,
      attendanceRate: row.attendanceRate,
      feeOutstanding: row.feeOutstanding,
      clearanceNote: row.clearanceNote,
      clearanceWaiverReason: row.clearanceWaiverReason,
      certificateReference: row.certificateReference,
      status: row.status,
      finalDecision: row.finalDecision,
      recommendation: row.recommendation,
      classification,
      wording,
      gate,
      verification,
      branding,
    };
  });
  return {
    session: overview.session,
    finalClass: overview.finalClass,
    graduationYear: overview.graduationYear,
    branding,
    certificates,
    summary: certificateBatchSummary(certificates),
    note: "Official certificates print only for approved graduates released by fee clearance or a recorded waiver. Draft and withheld copies are watermarked. Confirm the QR verification code and certificate reference against the school record.",
  };
}

export async function opsSaveGraduationDecision(input: GraduationOverviewInput & {
  actorUserId: number;
  studentId: number;
  decision: GraduationDecision;
  reason: string;
  clearanceWaiverReason?: string;
}) {
  const overview = await opsGraduationOverview(input);
  const row = overview.rows.find(item => item.studentId === input.studentId);
  if (!row) throw new Error("Pupil is not enrolled in this final year class and session.");
  if (row.status === "approved") throw new Error("This graduation is already approved. Reverse it before changing the decision.");
  if (row.recommendation === "blocked") throw new Error(`This pupil is blocked: ${row.reasons.join(" ")}`);
  const reason = input.reason.trim();
  if ((row.recommendation === "review" || row.recommendation !== input.decision) && reason.length < 5) {
    throw new Error("Give a clear reason for this final decision.");
  }
  const clearanceWaiverReason = input.clearanceWaiverReason?.trim() || null;
  if (clearanceWaiverReason && clearanceWaiverReason.length < 5) {
    throw new Error("Give a clear reason for the fee clearance waiver.");
  }
  const payload = {
    status: "draft",
    sessionId: input.sessionId,
    sessionName: overview.session.name,
    nextSessionId: overview.nextSession?.id ?? null,
    nextSessionName: overview.nextSession?.name ?? null,
    classId: input.classId,
    className: overview.finalClass.name,
    studentId: row.studentId,
    studentName: row.name,
    admissionNo: row.admissionNo,
    recommendation: row.recommendation,
    finalDecision: input.decision,
    decisionReason: reason || null,
    clearanceWaiverReason,
    feeOutstanding: row.feeOutstanding,
    certificateReady: input.decision === "graduate" && (row.feeOutstanding <= 0 || Boolean(clearanceWaiverReason)),
    certificateReference: row.certificateReference,
    graduationYear: overview.graduationYear,
    cumulativeAverage: row.cumulativeAverage,
    attendanceRate: row.attendanceRate,
    reasons: row.reasons,
    rules: overview.rules,
    updatedAt: new Date().toISOString(),
  };
  await opsPut({
    schoolId: input.schoolId,
    actorUserId: input.actorUserId,
    kind: "graduation",
    recordId: graduationRecordId(input),
    payload,
  });
  await recordSecurityAuditEvent({
    schoolId: input.schoolId,
    actorUserId: input.actorUserId,
    eventType: "graduation_decision_saved",
    targetType: "graduation",
    targetId: graduationRecordId(input),
    metadata: { decision: input.decision, recommendation: row.recommendation, override: row.recommendation !== input.decision, clearanceWaived: Boolean(clearanceWaiverReason) },
  });
  return { ...payload, note: "Final decision saved. No pupil has graduated yet. Owner or admin approval is still required." };
}

export async function opsApproveGraduations(input: GraduationOverviewInput & { actorUserId: number }) {
  const overview = await opsGraduationOverview(input);
  if (!overview.gate.ready) throw new Error(overview.gate.note);
  const db = await database();
  const repeating = overview.rows.filter(row => row.finalDecision === "repeat");
  if (repeating.length && overview.nextSession) {
    const existing = await db.select().from(enrollments).where(and(
      eq(enrollments.schoolId, input.schoolId),
      eq(enrollments.sessionId, overview.nextSession.id),
      inArray(enrollments.studentId, repeating.map(row => row.studentId)),
    ));
    for (const prior of existing) {
      if (prior.classId !== input.classId) {
        const pupil = repeating.find(row => row.studentId === prior.studentId);
        throw new Error(`${pupil?.name ?? "A repeat pupil"} already has a next session enrolment in a different class. Resolve that enrolment first.`);
      }
    }
  }
  await db.transaction(async tx => {
    for (const row of overview.rows) {
      if (row.finalDecision === "graduate") {
        await tx.update(enrollments).set({
          status: "graduated",
          promotionNote: `Graduated from ${overview.finalClass.name} in ${overview.session.name} after owner or admin approval. Certificate reference ${row.certificateReference}.`,
        }).where(and(
          eq(enrollments.schoolId, input.schoolId),
          eq(enrollments.studentId, row.studentId),
          eq(enrollments.sessionId, input.sessionId),
          eq(enrollments.classId, input.classId),
        ));
        await tx.update(studentProfiles).set({
          status: "graduated",
          graduationYear: overview.graduationYear,
        }).where(and(eq(studentProfiles.schoolId, input.schoolId), eq(studentProfiles.id, row.studentId)));
      } else if (overview.nextSession) {
        const prior = (await tx.select().from(enrollments).where(and(
          eq(enrollments.schoolId, input.schoolId),
          eq(enrollments.studentId, row.studentId),
          eq(enrollments.sessionId, overview.nextSession.id),
        )).limit(1))[0];
        if (!prior) {
          await tx.insert(enrollments).values({
            schoolId: input.schoolId,
            studentId: row.studentId,
            classId: input.classId,
            sessionId: overview.nextSession.id,
            status: "active",
            enrolledOn: overview.nextSession.startsOn as unknown as Date,
            promotionNote: `Repeating final year class ${overview.finalClass.name} in ${overview.nextSession.name} after owner or admin graduation approval.`,
          });
        }
      }
    }
  });
  const approvedAt = new Date().toISOString();
  for (const row of overview.rows) {
    await opsPut({
      schoolId: input.schoolId,
      actorUserId: input.actorUserId,
      kind: "graduation",
      recordId: graduationRecordId({ sessionId: input.sessionId, classId: input.classId, studentId: row.studentId }),
      payload: {
        status: "approved",
        sessionId: input.sessionId,
        sessionName: overview.session.name,
        nextSessionId: overview.nextSession?.id ?? null,
        nextSessionName: overview.nextSession?.name ?? null,
        classId: input.classId,
        className: overview.finalClass.name,
        studentId: row.studentId,
        studentName: row.name,
        admissionNo: row.admissionNo,
        recommendation: row.recommendation,
        finalDecision: row.finalDecision,
        decisionReason: row.decisionReason,
        clearanceWaiverReason: row.clearanceWaiverReason,
        feeOutstanding: row.feeOutstanding,
        certificateReady: row.certificateReady,
        certificateReference: row.certificateReference,
        graduationYear: overview.graduationYear,
        cumulativeAverage: row.cumulativeAverage,
        attendanceRate: row.attendanceRate,
        reasons: row.reasons,
        rules: overview.rules,
        approvedAt,
        approvedBy: input.actorUserId,
        updatedAt: approvedAt,
      },
    });
  }
  await recordSecurityAuditEvent({
    schoolId: input.schoolId,
    actorUserId: input.actorUserId,
    eventType: "graduations_approved",
    targetType: "graduation_batch",
    targetId: `${input.sessionId}:${input.classId}`,
    metadata: {
      pupils: overview.rows.length,
      graduating: overview.rows.filter(row => row.finalDecision === "graduate").length,
      repeating: repeating.length,
      certificateReady: overview.rows.filter(row => row.certificateReady).length,
    },
  });
  return {
    approved: overview.rows.length,
    graduating: overview.rows.filter(row => row.finalDecision === "graduate").length,
    repeating: repeating.length,
    certificateReady: overview.rows.filter(row => row.certificateReady).length,
    note: "Graduation approved. Graduate enrolments are closed, alumni year is recorded, repeat pupils are enrolled for next session, and parents can now see the approved outcome.",
  };
}

export async function opsReverseGraduations(input: GraduationOverviewInput & { actorUserId: number }) {
  const db = await database();
  if (input.nextSessionId) {
    const nextSession = (await db.select().from(academicSessions).where(and(eq(academicSessions.id, input.nextSessionId), eq(academicSessions.schoolId, input.schoolId))).limit(1))[0];
    if (!nextSession) throw new Error("Next session not found in this school.");
    const today = new Date().toISOString().slice(0, 10);
    if (String(nextSession.startsOn).slice(0, 10) <= today) {
      throw new Error("The next session has started, so graduation approval can no longer be reversed here.");
    }
  }
  const stored = await opsList(input.schoolId, "graduation");
  const approved = stored
    .map(rec => rec.payload as Record<string, any>)
    .filter(payload => payload.status === "approved"
      && Number(payload.sessionId) === input.sessionId
      && Number(payload.classId) === input.classId);
  if (!approved.length) throw new Error("No approved graduation batch was found for this selection.");
  await db.transaction(async tx => {
    for (const payload of approved) {
      if (payload.finalDecision === "graduate") {
        await tx.update(enrollments).set({ status: "active", promotionNote: null }).where(and(
          eq(enrollments.schoolId, input.schoolId),
          eq(enrollments.studentId, Number(payload.studentId)),
          eq(enrollments.sessionId, input.sessionId),
          eq(enrollments.classId, input.classId),
        ));
        await tx.update(studentProfiles).set({ status: "active", graduationYear: null }).where(and(
          eq(studentProfiles.schoolId, input.schoolId),
          eq(studentProfiles.id, Number(payload.studentId)),
        ));
      } else if (payload.nextSessionId) {
        await tx.delete(enrollments).where(and(
          eq(enrollments.schoolId, input.schoolId),
          eq(enrollments.studentId, Number(payload.studentId)),
          eq(enrollments.sessionId, Number(payload.nextSessionId)),
          eq(enrollments.classId, input.classId),
        ));
      }
    }
  });
  const reversedAt = new Date().toISOString();
  for (const payload of approved) {
    await opsPut({
      schoolId: input.schoolId,
      actorUserId: input.actorUserId,
      kind: "graduation",
      recordId: graduationRecordId({ sessionId: input.sessionId, classId: input.classId, studentId: Number(payload.studentId) }),
      payload: { ...payload, status: "reversed", reversedAt, reversedBy: input.actorUserId, updatedAt: reversedAt },
    });
  }
  await recordSecurityAuditEvent({
    schoolId: input.schoolId,
    actorUserId: input.actorUserId,
    eventType: "graduations_reversed",
    targetType: "graduation_batch",
    targetId: `${input.sessionId}:${input.classId}`,
    metadata: { pupils: approved.length },
  });
  return { reversed: approved.length, note: "Graduation approval reversed. Graduate enrolments and pupil status are active again, and repeat next session enrolments from this batch were removed." };
}


// 11d. Alumni register. Membership comes from approved graduation batches
// (or legacy graduated pupils with a year). Contact profiles persist as
// tenant-scoped ops records, owner and admin only at the router. Consent
// gates every outreach list and nothing sends automatically.
export async function opsAlumniOverview(schoolId: number) {
  const db = await database();
  const [studentRows, graduationRecords, profileRecords] = await Promise.all([
    db.select({ id: studentProfiles.id, firstName: studentProfiles.firstName, middleName: studentProfiles.middleName, lastName: studentProfiles.lastName, admissionNo: studentProfiles.admissionNo, status: studentProfiles.status, graduationYear: studentProfiles.graduationYear, email: studentProfiles.email, phone: studentProfiles.phone })
      .from(studentProfiles).where(eq(studentProfiles.schoolId, schoolId)),
    opsList(schoolId, "graduation"),
    opsList(schoolId, "alumni"),
  ]);
  const graduationByStudent = new Map<number, Record<string, any>>();
  for (const rec of graduationRecords) {
    const payload = rec.payload as Record<string, any>;
    const studentId = Number(payload.studentId);
    if (!studentId) continue;
    const prior = graduationByStudent.get(studentId);
    if (!prior || String(payload.updatedAt ?? "") >= String(prior.updatedAt ?? "")) graduationByStudent.set(studentId, payload);
  }
  const profileByStudent = new Map<number, Record<string, any>>();
  for (const rec of profileRecords) {
    const payload = rec.payload as Record<string, any>;
    if (Number(payload.studentId)) profileByStudent.set(Number(payload.studentId), payload);
  }
  const rows = studentRows.flatMap(student => {
    const graduation = graduationByStudent.get(student.id) ?? null;
    const graduationYear = Number(graduation?.graduationYear ?? student.graduationYear) || null;
    const eligibility = alumniEligibility({
      studentStatus: student.status,
      graduationYear,
      graduationStatus: graduation?.status ?? null,
      finalDecision: graduation?.finalDecision ?? null,
    });
    if (!eligibility.eligible) return [];
    const saved = profileByStudent.get(student.id) ?? null;
    // Saved alumni profile wins. Pupil record email and phone are only a
    // starting hint, clearly labelled, and never imply consent.
    const profile = normaliseAlumniProfile({
      email: saved?.email ?? student.email,
      phone: saved?.phone ?? student.phone,
      city: saved?.city, country: saved?.country,
      occupation: saved?.occupation, institution: saved?.institution,
      consentContact: saved?.consentContact, consentDirectory: saved?.consentDirectory,
      notes: saved?.notes,
    });
    const cumulativeAverage = graduation?.cumulativeAverage ?? null;
    return [{
      studentId: student.id,
      name: [student.firstName, student.middleName, student.lastName].filter(Boolean).join(" "),
      admissionNo: student.admissionNo,
      studentStatus: student.status,
      graduationYear,
      className: graduation?.className ?? null,
      sessionName: graduation?.sessionName ?? null,
      certificateReference: graduation?.certificateReference ?? null,
      certificateReady: graduation?.certificateReady ?? null,
      cumulativeAverage,
      classification: certificateClassification(cumulativeAverage).label,
      source: eligibility.source,
      sourceNote: eligibility.note,
      contactSource: saved ? "alumni_profile" : (student.email || student.phone) ? "pupil_record_hint" : "none",
      profile,
      completeness: alumniCompleteness(profile),
      profileUpdatedAt: saved?.updatedAt ?? null,
    }];
  }).sort((a, b) => (b.graduationYear ?? 0) - (a.graduationYear ?? 0) || a.name.localeCompare(b.name));
  return { rows, summary: alumniSummary(rows) };
}

export async function opsSaveAlumniProfile(input: {
  schoolId: number;
  actorUserId: number;
  studentId: number;
  profile: AlumniProfileInput;
}) {
  const student = await requireStudent(input.schoolId, input.studentId);
  const graduationRecords = await opsList(input.schoolId, "graduation");
  const graduation = graduationRecords
    .map(rec => rec.payload as Record<string, any>)
    .filter(payload => Number(payload.studentId) === input.studentId)
    .sort((a, b) => String(b.updatedAt ?? "").localeCompare(String(a.updatedAt ?? "")))[0] ?? null;
  const eligibility = alumniEligibility({
    studentStatus: student.status,
    graduationYear: Number(graduation?.graduationYear ?? student.graduationYear) || null,
    graduationStatus: graduation?.status ?? null,
    finalDecision: graduation?.finalDecision ?? null,
  });
  if (!eligibility.eligible) throw new Error("Only approved graduates belong in the alumni register. Approve the graduation batch first.");
  const validation = validateAlumniProfile(input.profile);
  if (!validation.ok) throw new Error(validation.errors[0]);
  const updatedAt = new Date().toISOString();
  await opsPut({
    schoolId: input.schoolId,
    actorUserId: input.actorUserId,
    kind: "alumni",
    recordId: String(input.studentId),
    payload: { studentId: input.studentId, ...validation.profile, updatedAt },
  });
  await recordSecurityAuditEvent({
    schoolId: input.schoolId,
    actorUserId: input.actorUserId,
    eventType: "alumni_profile_saved",
    targetType: "alumni",
    targetId: String(input.studentId),
    metadata: { consentContact: validation.profile.consentContact, consentDirectory: validation.profile.consentDirectory },
  });
  return { studentId: input.studentId, profile: validation.profile, updatedAt, note: "Alumni profile saved. Consent controls outreach and directory listing. Nothing was sent." };
}

// 11e. Reunion manager. Events and RSVPs persist as tenant-scoped ops
// records, owner and admin only at the router. Invites are consent gated
// through the alumni register, capacity overflow becomes waitlist, ticket
// prices are planning records only and nothing sends or posts payment.
const lagosToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" }).format(new Date());

async function reunionRecords(schoolId: number) {
  const records = await opsList(schoolId, "reunion");
  const events: Record<string, any>[] = records.filter(rec => rec.recordId.startsWith("event:"))
    .map(rec => ({ eventId: rec.recordId.slice(6), ...(rec.payload as Record<string, any>) }));
  const rsvps = records.filter(rec => rec.recordId.startsWith("rsvp:"))
    .map(rec => ({ ...(rec.payload as Record<string, any>) }));
  return { events, rsvps };
}

export async function opsReunionOverview(schoolId: number) {
  const [{ events, rsvps }, alumni] = await Promise.all([reunionRecords(schoolId), opsAlumniOverview(schoolId)]);
  const today = lagosToday();
  const enriched: Record<string, any>[] = events.map(event => {
    const eventRsvps = rsvps.filter(rsvp => rsvp.eventId === event.eventId);
    const inviteRows = alumni.rows.map(row => ({
      studentId: row.studentId, name: row.name, admissionNo: row.admissionNo,
      graduationYear: row.graduationYear, email: row.profile.email, phone: row.profile.phone,
      whatsapp: row.profile.whatsapp, completeness: row.completeness,
      ...reunionInviteEligible(event as any, row as any),
      rsvp: eventRsvps.find(rsvp => Number(rsvp.studentId) === row.studentId) ?? null,
    }));
    return {
      ...event,
      milestone: reunionMilestone(event.cohortYear ?? null, String(event.date ?? "")),
      cohortAlumni: inviteRows.filter(row => row.cohortMatch).length,
      inviteReady: inviteRows.filter(row => row.inviteReady).length,
      inviteRows,
      rsvps: eventRsvps,
      counts: {
        invited: eventRsvps.filter(rsvp => rsvp.status === "invited").length,
        attending: eventRsvps.filter(rsvp => rsvp.status === "attending").length,
        maybe: eventRsvps.filter(rsvp => rsvp.status === "maybe").length,
        declined: eventRsvps.filter(rsvp => rsvp.status === "declined").length,
        waitlist: eventRsvps.filter(rsvp => rsvp.status === "waitlist").length,
        checkedIn: eventRsvps.filter(rsvp => rsvp.status === "checked_in").length,
      },
    };
  }).sort((a: Record<string, any>, b: Record<string, any>) => String(a.date).localeCompare(String(b.date)));
  return {
    events: enriched,
    summary: reunionSummary(enriched as any, rsvps as any, today),
    alumniTotal: alumni.rows.length,
    cohorts: alumni.summary.cohorts,
    today,
  };
}

export async function opsSaveReunionEvent(input: {
  schoolId: number; actorUserId: number; eventId?: string; event: ReunionEventInput;
}) {
  const validation = validateReunionEvent(input.event);
  if (!validation.ok) throw new Error(validation.errors[0]);
  const eventId = input.eventId && /^[a-zA-Z0-9-]{3,80}$/.test(input.eventId) ? input.eventId : randomUUID();
  const existing = input.eventId ? await opsGet(input.schoolId, "reunion", `event:${eventId}`) : null;
  if (input.eventId && !existing) throw new Error("Reunion not found in this school.");
  const updatedAt = new Date().toISOString();
  await opsPut({
    schoolId: input.schoolId, actorUserId: input.actorUserId, kind: "reunion",
    recordId: `event:${eventId}`,
    payload: { ...validation.event, createdAt: existing?.payload.createdAt ?? updatedAt, updatedAt },
  });
  await recordSecurityAuditEvent({
    schoolId: input.schoolId, actorUserId: input.actorUserId,
    eventType: existing ? "reunion_event_updated" : "reunion_event_created",
    targetType: "reunion", targetId: eventId,
    metadata: { status: validation.event.status, cohortYear: validation.event.cohortYear },
  });
  return { eventId, event: validation.event, note: "Reunion saved. Invites stay manual and consent gated. Nothing was sent." };
}

export async function opsSaveReunionRsvp(input: {
  schoolId: number; actorUserId: number; eventId: string; studentId: number;
  status: RsvpStatus; guests?: number; note?: string;
}) {
  const eventRec = await opsGet(input.schoolId, "reunion", `event:${input.eventId}`);
  if (!eventRec) throw new Error("Reunion not found in this school.");
  const event = eventRec.payload as Record<string, any>;
  const alumni = await opsAlumniOverview(input.schoolId);
  const alumnus = alumni.rows.find(row => row.studentId === input.studentId);
  if (!alumnus) throw new Error("Only alumni in the register can RSVP. Approve the graduation batch first.");
  const eligibility = reunionInviteEligible(event as any, alumnus as any);
  if (!eligibility.cohortMatch) throw new Error(eligibility.note);
  if (input.status === "invited" && !eligibility.inviteReady) throw new Error(eligibility.note);
  const { rsvps } = await reunionRecords(input.schoolId);
  const others = rsvps.filter(rsvp => rsvp.eventId === input.eventId && Number(rsvp.studentId) !== input.studentId);
  const decision = reunionRsvpDecision({
    event: event as any, requested: input.status, guests: input.guests,
    otherRsvps: others as any, today: lagosToday(),
  });
  if (!decision.ok) throw new Error(decision.note);
  const updatedAt = new Date().toISOString();
  await opsPut({
    schoolId: input.schoolId, actorUserId: input.actorUserId, kind: "reunion",
    recordId: `rsvp:${input.eventId}:${input.studentId}`,
    payload: {
      eventId: input.eventId, studentId: input.studentId, status: decision.status,
      guests: decision.guests, note: String(input.note ?? "").slice(0, 500) || null, updatedAt,
    },
  });
  await recordSecurityAuditEvent({
    schoolId: input.schoolId, actorUserId: input.actorUserId,
    eventType: "reunion_rsvp_saved", targetType: "reunion", targetId: input.eventId,
    metadata: { studentId: input.studentId, status: decision.status, guests: decision.guests },
  });
  return { eventId: input.eventId, studentId: input.studentId, status: decision.status, guests: decision.guests, note: decision.note };
}

// 11f. Transcript requests. Alumni register members only, tenant-scoped
// ops records, owner and admin only at the router. Approval needs verified
// identity and clearance, dispatch needs the fee marked paid or waived,
// fees are office records only and nothing sends automatically.
async function transcriptRecords(schoolId: number) {
  const records = await opsList(schoolId, "transcript");
  return records.map(rec => ({ requestId: rec.recordId, ...(rec.payload as Record<string, any>) })) as Record<string, any>[];
}

export async function opsTranscriptOverview(schoolId: number) {
  const [requests, alumni] = await Promise.all([transcriptRecords(schoolId), opsAlumniOverview(schoolId)]);
  const today = lagosToday();
  const enriched: Record<string, any>[] = requests.map(request => {
    const alumnus = alumni.rows.find(row => row.studentId === Number(request.studentId)) ?? null;
    return {
      ...request,
      alumnusName: alumnus?.name ?? request.alumnusName ?? "Former alumnus",
      admissionNo: alumnus?.admissionNo ?? request.admissionNo ?? "",
      graduationYear: alumnus?.graduationYear ?? request.graduationYear ?? null,
      className: alumnus?.className ?? null,
      classification: alumnus?.classification ?? null,
      certificateReady: alumnus?.certificateReady ?? request.certificateReady ?? null,
      certificateReference: alumnus?.certificateReference ?? null,
      contactEmail: request.contactEmail ?? alumnus?.profile.email ?? null,
      contactPhone: request.contactPhone ?? alumnus?.profile.phone ?? null,
      whatsapp: alumnus?.profile.whatsapp ?? null,
      overdue: Boolean(request.dueDate && String(request.dueDate) < today
        && !["delivered", "rejected", "cancelled"].includes(String(request.status))),
    };
  }).sort((a: Record<string, any>, b: Record<string, any>) =>
    String(b.createdAt ?? "").localeCompare(String(a.createdAt ?? "")));
  return {
    requests: enriched,
    summary: transcriptSummary(enriched as any, today),
    alumni: alumni.rows.map(row => ({
      studentId: row.studentId, name: row.name, admissionNo: row.admissionNo,
      graduationYear: row.graduationYear, certificateReady: row.certificateReady,
      email: row.profile.email, phone: row.profile.phone,
    })),
    today,
  };
}

export async function opsCreateTranscriptRequest(input: {
  schoolId: number; actorUserId: number; studentId: number; request: TranscriptRequestInput;
}) {
  const alumni = await opsAlumniOverview(input.schoolId);
  const alumnus = alumni.rows.find(row => row.studentId === input.studentId);
  if (!alumnus) throw new Error("Only alumni in the register can request a transcript. Approve the graduation batch first.");
  const validation = validateTranscriptRequest(input.request);
  if (!validation.ok) throw new Error(validation.errors[0]);
  const requestId = randomUUID();
  const createdAt = new Date().toISOString();
  const reference = transcriptReference({
    year: Number(lagosToday().slice(0, 4)), admissionNo: alumnus.admissionNo, requestId,
  });
  const payload = {
    ...validation.request,
    studentId: input.studentId,
    alumnusName: alumnus.name,
    admissionNo: alumnus.admissionNo,
    graduationYear: alumnus.graduationYear,
    reference,
    status: "requested" as TranscriptStatus,
    identityVerified: false,
    feeClearance: alumnus.certificateReady === true,
    clearanceWaiverReason: null,
    certificateReady: alumnus.certificateReady,
    paymentStatus: (validation.request.totalFeeNgn > 0 ? "unpaid" : "waived") as TranscriptPayment,
    trackingReference: null,
    statusReason: null,
    createdAt,
    updatedAt: createdAt,
  };
  await opsPut({ schoolId: input.schoolId, actorUserId: input.actorUserId, kind: "transcript", recordId: requestId, payload });
  await recordSecurityAuditEvent({
    schoolId: input.schoolId, actorUserId: input.actorUserId,
    eventType: "transcript_request_created", targetType: "transcript", targetId: requestId,
    metadata: { studentId: input.studentId, reference, kind: payload.kind, copies: payload.copies, totalFeeNgn: payload.totalFeeNgn },
  });
  return { requestId, reference, status: payload.status, totalFeeNgn: payload.totalFeeNgn, note: "Transcript request logged. Verify identity and clearance, then approve. Nothing was sent and no fee was collected here." };
}

export async function opsUpdateTranscriptRequest(input: {
  schoolId: number; actorUserId: number; requestId: string;
  status?: TranscriptStatus;
  identityVerified?: boolean;
  feeClearance?: boolean;
  clearanceWaiverReason?: string;
  paymentStatus?: TranscriptPayment;
  trackingReference?: string;
  reason?: string;
}) {
  const rec = await opsGet(input.schoolId, "transcript", input.requestId);
  if (!rec) throw new Error("Transcript request not found in this school.");
  const current = rec.payload as Record<string, any>;
  const nextPayload: Record<string, any> = {
    ...current,
    identityVerified: input.identityVerified ?? current.identityVerified ?? false,
    feeClearance: input.feeClearance ?? current.feeClearance ?? false,
    clearanceWaiverReason: input.clearanceWaiverReason !== undefined
      ? (String(input.clearanceWaiverReason).trim().slice(0, 500) || null)
      : current.clearanceWaiverReason ?? null,
    paymentStatus: input.paymentStatus ?? current.paymentStatus ?? "unpaid",
    trackingReference: input.trackingReference !== undefined
      ? (String(input.trackingReference).trim().slice(0, 160) || null)
      : current.trackingReference ?? null,
  };
  let note = "Transcript request updated.";
  if (input.status && input.status !== current.status) {
    const decision = transcriptTransition({
      current: nextPayload as any, next: input.status,
      reason: input.reason, trackingReference: nextPayload.trackingReference,
    });
    if (!decision.ok) throw new Error(decision.note);
    nextPayload.status = decision.status;
    nextPayload.statusReason = ["rejected", "cancelled"].includes(decision.status)
      ? String(input.reason ?? "").trim().slice(0, 500) : current.statusReason ?? null;
    if (decision.status === "dispatched") nextPayload.dispatchedAt = new Date().toISOString();
    if (decision.status === "delivered") nextPayload.deliveredAt = new Date().toISOString();
    note = decision.note;
  }
  nextPayload.updatedAt = new Date().toISOString();
  await opsPut({
    schoolId: input.schoolId, actorUserId: input.actorUserId, kind: "transcript",
    recordId: input.requestId, payload: nextPayload,
  });
  await recordSecurityAuditEvent({
    schoolId: input.schoolId, actorUserId: input.actorUserId,
    eventType: "transcript_request_updated", targetType: "transcript", targetId: input.requestId,
    metadata: {
      status: nextPayload.status, paymentStatus: nextPayload.paymentStatus,
      identityVerified: nextPayload.identityVerified, feeClearance: nextPayload.feeClearance,
    },
  });
  return { requestId: input.requestId, status: nextPayload.status, note };
}

// 12. Support tickets
export async function opsSupportTicket(input: { schoolId: number; actorUserId: number; title: string; body: string; priority: "low" | "normal" | "high" | "urgent"; campusId?: string }) {
  const ticketId = randomUUID();
  await opsPut({ schoolId: input.schoolId, actorUserId: input.actorUserId, kind: "support_ticket", recordId: ticketId, payload: { title: input.title.slice(0, 200), body: input.body.slice(0, 4000), priority: input.priority, slaHours: ticketPrioritySla(input.priority), campusId: input.campusId ?? null, status: "open", createdAt: new Date().toISOString() } });
  return { ticketId, status: "open" as const, slaHours: ticketPrioritySla(input.priority) };
}
export async function opsSupportTicketStatus(input: { schoolId: number; actorUserId: number; ticketId: string; status: "open" | "in_progress" | "waiting" | "resolved" | "closed"; priority?: "low" | "normal" | "high" | "urgent" }) {
  const rec = await opsGet(input.schoolId, "support_ticket", input.ticketId);
  if (!rec) throw new Error("Support ticket not found in this school.");
  await opsPut({ schoolId: input.schoolId, actorUserId: input.actorUserId, kind: "support_ticket", recordId: input.ticketId, payload: { ...rec.payload, status: input.status, priority: input.priority ?? rec.payload.priority, slaHours: ticketPrioritySla(input.priority ?? rec.payload.priority), updatedAt: new Date().toISOString() } });
  return { ticketId: input.ticketId, status: input.status };
}

// 13. Restore drill on synthetic data with SHA-256 checksum and rollback proof
export async function opsRestoreDrill(input: { schoolId: number; actorUserId: number; rows: Record<string, unknown>[] }) {
  const checksumOf = (rows: Record<string, unknown>[]) => createHash("sha256").update(canonicalJson(rows)).digest("hex");
  const expected = checksumOf(input.rows);
  const result = restoreDrill(input.rows, checksumOf, expected);
  const tampered = restoreDrill(input.rows, checksumOf, "0".repeat(64));
  const drillId = randomUUID();
  await opsPut({ schoolId: input.schoolId, actorUserId: input.actorUserId, kind: "restore_drill", recordId: drillId, payload: { status: result.checksumOk ? "passed" : "failed", checksum: expected, exported: result.exported, imported: result.imported, rollbackProof: result.rollbackProof, tamperRejected: !tampered.checksumOk, synthetic: true, ranAt: new Date().toISOString() } });
  return { drillId, checksum: expected, ...result, tamperRejected: !tampered.checksumOk, synthetic: true as const, note: "Synthetic export, import, checksum and rollback proof. Production backup restore still needs its own scheduled drill on real infrastructure." };
}

export async function opsOverview(schoolId: number) {
  const all = await opsList(schoolId);
  const byKind: Record<string, number> = {};
  for (const r of all) byKind[r.kind] = (byKind[r.kind] ?? 0) + 1;
  return {
    byKind,
    records: all.slice(0, 120).map(r => ({ kind: r.kind, recordId: r.recordId, status: String(r.payload.status ?? "recorded"), updatedAt: r.updatedAt, summary: String(r.payload.title ?? r.payload.name ?? r.payload.reference ?? r.payload.periodLabel ?? r.payload.subject ?? "").slice(0, 120) })),
    gates: {
      fees: "Synthetic adapter only. Live collection needs provider contract, credentials and webhook endpoint verification.",
      messaging: "Queue and consent only. WhatsApp/SMS sending disabled without provider credentials and approved templates.",
      payroll: "Estimate and approval only. No payout, bank file, PAYE filing or pension remittance.",
      transport: "Route register and logs only. No GPS or ETA.",
      privacy: "Consent and deletion workflow with synthetic execution. NDPA legal review gates real deletion.",
      cbt: "Internal mocks only. Not an official examination platform.",
    },
  };
}

// ---------------------------------------------------------------------------
// Admin control room (24 Dec 2026). School-scoped, owner/admin routes only.
// Existing tables only: users, memberships, sessions, invoices, payments,
// message logs, automation jobs and security audit. Operational records use
// the append-only ops store above. No provider refund or external send is
// claimed: refunds are manual records, external broadcasts queue honestly.
async function adminMembership(schoolId: number, userId: number) {
  const row = (await (await database()).select().from(schoolMemberships).where(and(eq(schoolMemberships.schoolId, schoolId), eq(schoolMemberships.userId, userId))).limit(1))[0];
  if (!row) throw new Error("User is not a member of this school.");
  return row;
}
async function revokeAllSessions(userId: number, reason: string) {
  const db = await database(); const now = new Date();
  const active = await db.select({ id: userSessions.id }).from(userSessions).where(and(eq(userSessions.userId, userId), isNull(userSessions.revokedAt)));
  if (active.length) await db.update(userSessions).set({ revokedAt: now, revokedReason: reason.slice(0, 96) }).where(and(eq(userSessions.userId, userId), isNull(userSessions.revokedAt)));
  return active.length;
}

export async function adminControlOverview(schoolId: number) {
  const db = await database();
  const [memberships, invoiceRows, paymentRows, messageRows, jobRows, auditRows, ops] = await Promise.all([
    db.select().from(schoolMemberships).where(eq(schoolMemberships.schoolId, schoolId)),
    db.select().from(invoices).where(eq(invoices.schoolId, schoolId)).orderBy(desc(invoices.createdAt)).limit(300),
    db.select().from(payments).where(eq(payments.schoolId, schoolId)).orderBy(desc(payments.createdAt)).limit(300),
    db.select().from(messageLogs).where(eq(messageLogs.schoolId, schoolId)).orderBy(desc(messageLogs.createdAt)).limit(200),
    db.select().from(automationJobs).where(eq(automationJobs.schoolId, schoolId)).orderBy(desc(automationJobs.createdAt)).limit(300),
    db.select().from(securityAuditEvents).where(eq(securityAuditEvents.schoolId, schoolId)).orderBy(desc(securityAuditEvents.occurredAt)).limit(200),
    opsList(schoolId),
  ]);
  const userIds = Array.from(new Set(memberships.map(m => m.userId)));
  const [userRows, sessionRows] = userIds.length ? await Promise.all([
    db.select({ id: users.id, name: users.name, email: users.email, role: users.role, loginMethod: users.loginMethod, createdAt: users.createdAt, lastSignedIn: users.lastSignedIn }).from(users).where(inArray(users.id, userIds)),
    db.select({ userId: userSessions.userId, lastSeenAt: userSessions.lastSeenAt, revokedAt: userSessions.revokedAt, expiresAt: userSessions.expiresAt }).from(userSessions).where(inArray(userSessions.userId, userIds)),
  ]) : [[], []];
  const now = new Date();
  const directory = memberships.map(m => {
    const user = userRows.find(u => u.id === m.userId);
    const sessions = sessionRows.filter(s => s.userId === m.userId);
    const activity = activeWindows([user?.lastSignedIn, ...sessions.map(s => s.lastSeenAt)], now);
    return {
      userId: m.userId, membershipId: m.id, name: user?.name ?? "Unnamed user", email: user?.email ?? null,
      platformRole: user?.role ?? "user", schoolRole: m.role, status: m.status,
      signupAt: user?.createdAt?.toISOString() ?? m.createdAt.toISOString(), membershipAt: m.createdAt.toISOString(),
      lastLoginAt: activity.lastSeenAt, activeToday: activity.today, activeWeek: activity.week, activeMonth: activity.month,
      dormant30: activity.dormant30, activeSessions: sessions.filter(s => !s.revokedAt && s.expiresAt > now).length,
    };
  }).sort((a, b) => String(b.lastLoginAt ?? "").localeCompare(String(a.lastLoginAt ?? "")));

  const refunds = ops.filter(r => r.kind === "refund").map(r => ({ recordId: r.recordId, ...r.payload, updatedAt: r.updatedAt }));
  const refundedTotal = refunds.filter((r: any) => r.status === "recorded_manual").reduce((sum: number, r: any) => sum + Number(r.amount ?? 0), 0);
  const collected = paymentRows.reduce((sum, p) => sum + Number(p.amount), 0);
  const invoiced = invoiceRows.filter(i => i.status !== "void").reduce((sum, i) => sum + Number(i.total), 0);
  const failedPayments = [
    ...invoiceRows.filter(i => i.status === "overdue" || i.status === "partial").map(i => ({ id: `invoice:${i.id}`, kind: "school_invoice", label: i.invoiceNo, status: i.status, amount: Number(i.total) - Number(i.amountPaid), occurredAt: i.updatedAt.toISOString() })),
    ...ops.filter(r => r.kind === "fee_webhook" && String(r.payload.status).includes("exception")).map(r => ({ id: `webhook:${r.recordId}`, kind: "fee_webhook", label: String(r.payload.reference ?? r.recordId), status: String(r.payload.status), amount: Number(r.payload.amount ?? 0), occurredAt: r.updatedAt })),
  ];
  const usageEvents = ops.filter(r => r.kind === "usage_event").map(r => ({ feature: String(r.payload.feature), occurredAt: String(r.payload.occurredAt ?? r.updatedAt), actorUserId: r.actorUserId }));
  const resolvedIds = ops.filter(r => r.kind === "error_resolution" && r.payload.status === "resolved").map(r => String(r.payload.errorId));
  const errors = [
    ...jobRows.filter(j => (j.status === "failed" || j.status === "blocked") && !j.requestSummary.startsWith("ops:")).map(j => errorInboxItem({ id: `job:${j.id}`, source: "automation", title: j.requestSummary, detail: j.failureCode ?? j.status, occurredAt: j.updatedAt.toISOString(), resolvedIds })),
    ...messageRows.filter(m => m.status === "failed").map(m => errorInboxItem({ id: `message:${m.id}`, source: m.channel, title: m.subject ?? "Message delivery failed", detail: m.body, occurredAt: m.createdAt.toISOString(), resolvedIds })),
    ...auditRows.filter(a => /failed|error|blocked|denied/i.test(a.eventType)).map(a => errorInboxItem({ id: `audit:${a.id}`, source: "security_audit", title: a.eventType, detail: `${a.targetType} ${a.targetId ?? ""}`, occurredAt: a.occurredAt.toISOString(), resolvedIds })),
  ].slice(0, 100);
  return {
    directory,
    metrics: {
      users: directory.length,
      activeToday: directory.filter(u => u.activeToday).length,
      activeWeek: directory.filter(u => u.activeWeek).length,
      activeMonth: directory.filter(u => u.activeMonth).length,
      dormant30: directory.filter(u => u.dormant30).length,
      suspended: directory.filter(u => u.status === "suspended").length,
      invoiced, collected, refunded: refundedTotal, netCollected: collected - refundedTotal,
      failedPayments: failedPayments.length, openErrors: errors.filter(e => e.status === "open").length,
    },
    failedPayments: failedPayments.slice(0, 100),
    payments: paymentRows.slice(0, 100).map(p => ({ id: p.id, invoiceId: p.invoiceId, receiptNo: p.receiptNo, amount: Number(p.amount), method: p.method, reference: p.reference, paidOn: String(p.paidOn), refunded: refunds.filter((r: any) => Number(r.paymentId) === p.id && ["approved", "recorded_manual"].includes(r.status)).reduce((s: number, r: any) => s + Number(r.amount ?? 0), 0) })),
    refunds,
    usage: { totalEvents: usageEvents.length, mostUsed: mostUsedFeatures(usageEvents), recent: usageEvents.slice(0, 30) },
    errors,
    notifications: messageRows.slice(0, 50).map(m => ({ id: m.id, channel: m.channel, audience: m.audience, subject: m.subject, status: m.status, recipientCount: m.recipientCount, createdAt: m.createdAt.toISOString(), sentAt: m.sentAt?.toISOString() ?? null })),
    broadcasts: ops.filter(r => r.kind === "broadcast").map(r => ({ recordId: r.recordId, ...r.payload, updatedAt: r.updatedAt })),
    supportConsents: ops.filter(r => r.kind === "support_consent").map(r => ({ recordId: r.recordId, ...r.payload, updatedAt: r.updatedAt })),
    supportViews: ops.filter(r => r.kind === "support_view").map(r => ({ recordId: r.recordId, ...r.payload, updatedAt: r.updatedAt })),
    deletions: ops.filter(r => r.kind === "user_deletion").map(r => ({ recordId: r.recordId, ...r.payload, updatedAt: r.updatedAt })),
    audit: auditRows.slice(0, 50).map(a => ({ id: a.id, actorUserId: a.actorUserId, eventType: a.eventType, targetType: a.targetType, targetId: a.targetId, occurredAt: a.occurredAt.toISOString() })),
    gates: {
      refunds: "Manual refund record only. No provider payout is made or claimed.",
      broadcast: "In-app publishes now. Email, SMS and WhatsApp queue until provider credentials, consent and delivery proof exist.",
      supportView: "Read only with the target user consent, 30 minute expiry, visible banner and audit on every open. Never login as the user.",
      deletion: "Identity anonymisation only after approval, only when the user belongs to this school alone. Finance and audit records stay for accountability. Legal review still gates wider erasure.",
      directory: "School scoped directory. Platform wide user data stays with the configured platform owner.",
    },
  };
}

export async function adminRecordUsage(input: { schoolId: number; actorUserId: number; feature: AdminFeature }) {
  await adminMembership(input.schoolId, input.actorUserId);
  const recordId = randomUUID();
  await opsPut({ schoolId: input.schoolId, actorUserId: input.actorUserId, kind: "usage_event", recordId, payload: { feature: input.feature, status: "recorded", occurredAt: new Date().toISOString(), privacy: "feature_name_only" } });
  return { recordId, feature: input.feature };
}

export async function adminUserAccess(input: { schoolId: number; actorUserId: number; targetUserId: number; action: "ban" | "reactivate"; reason: string }) {
  if (input.targetUserId === input.actorUserId) throw new Error("You cannot ban or reactivate yourself.");
  const membership = await adminMembership(input.schoolId, input.targetUserId);
  if (membership.role === "owner" && input.action === "ban") throw new Error("The school owner cannot be banned here. Transfer ownership first.");
  const db = await database();
  await db.update(schoolMemberships).set({ status: input.action === "ban" ? "suspended" : "active" }).where(and(eq(schoolMemberships.id, membership.id), eq(schoolMemberships.schoolId, input.schoolId)));
  const revokedSessions = input.action === "ban" ? await revokeAllSessions(input.targetUserId, "admin_ban") : 0;
  await recordSecurityAuditEvent({ schoolId: input.schoolId, actorUserId: input.actorUserId, eventType: input.action === "ban" ? "admin_user_banned" : "admin_user_reactivated", targetType: "user", targetId: input.targetUserId, metadata: { reason: input.reason.slice(0, 160), revokedSessions } });
  return { targetUserId: input.targetUserId, status: input.action === "ban" ? "suspended" : "active", revokedSessions };
}

export async function adminDeletionStep(input: { schoolId: number; actorUserId: number; targetUserId?: number; requestId?: string; action: "request" | "approve" | "reject" | "execute"; reason?: string; confirmation?: string }) {
  if (input.action === "request") {
    if (!input.targetUserId || input.targetUserId === input.actorUserId) throw new Error("Choose another school user for deletion.");
    const membership = await adminMembership(input.schoolId, input.targetUserId);
    if (membership.role === "owner") throw new Error("The school owner cannot be deleted here.");
    const requestId = randomUUID();
    await opsPut({ schoolId: input.schoolId, actorUserId: input.actorUserId, kind: "user_deletion", recordId: requestId, payload: { targetUserId: input.targetUserId, reason: (input.reason ?? "Admin deletion request").slice(0, 500), status: "requested", requestedAt: new Date().toISOString() } });
    return { requestId, status: "requested" };
  }
  if (!input.requestId) throw new Error("Deletion request ID is required.");
  const rec = await opsGet(input.schoolId, "user_deletion", input.requestId);
  if (!rec) throw new Error("Deletion request not found in this school.");
  const targetUserId = Number(rec.payload.targetUserId);
  if (input.action === "approve" || input.action === "reject") {
    if (rec.payload.status !== "requested") throw new Error("Only a requested deletion can be approved or rejected.");
    const status = input.action === "approve" ? "approved" : "rejected";
    await opsPut({ schoolId: input.schoolId, actorUserId: input.actorUserId, kind: "user_deletion", recordId: input.requestId, payload: { ...rec.payload, status, decidedAt: new Date().toISOString(), decidedBy: input.actorUserId } });
    return { requestId: input.requestId, status };
  }
  if (rec.payload.status !== "approved") throw new Error("Deletion must be approved before execution.");
  if (input.confirmation !== "DELETE") throw new Error("Type DELETE to confirm identity anonymisation.");
  const db = await database();
  const memberships = await db.select().from(schoolMemberships).where(eq(schoolMemberships.userId, targetUserId));
  if (memberships.some(m => m.schoolId !== input.schoolId)) throw new Error("This user belongs to another school too. Platform and legal review must handle wider deletion.");
  const user = (await db.select().from(users).where(eq(users.id, targetUserId)).limit(1))[0];
  if (!user) throw new Error("User not found.");
  const revokedSessions = await revokeAllSessions(targetUserId, "admin_delete");
  await db.delete(authIdentities).where(eq(authIdentities.userId, targetUserId));
  if (user.email) await db.delete(authMagicLinks).where(eq(authMagicLinks.email, user.email));
  await db.update(schoolMemberships).set({ status: "suspended" }).where(and(eq(schoolMemberships.schoolId, input.schoolId), eq(schoolMemberships.userId, targetUserId)));
  await db.update(users).set({ name: "Deleted user", email: null, avatarUrl: null, loginMethod: null, openId: `deleted:${targetUserId}:${randomUUID()}` }).where(eq(users.id, targetUserId));
  await opsPut({ schoolId: input.schoolId, actorUserId: input.actorUserId, kind: "user_deletion", recordId: input.requestId, payload: { ...rec.payload, status: "executed_anonymised", executedAt: new Date().toISOString(), executedBy: input.actorUserId, revokedSessions, retained: "finance_and_audit_ids" } });
  await recordSecurityAuditEvent({ schoolId: input.schoolId, actorUserId: input.actorUserId, eventType: "admin_user_deleted_anonymised", targetType: "user", targetId: targetUserId, metadata: { revokedSessions, retained: "finance_and_audit_ids" } });
  return { requestId: input.requestId, status: "executed_anonymised", revokedSessions };
}

export async function adminRefundStep(input: { schoolId: number; actorUserId: number; paymentId?: number; amount?: number; reason?: string; refundId?: string; action: "request" | "approve" | "reject" | "record"; externalReference?: string }) {
  const db = await database();
  if (input.action === "request") {
    if (!input.paymentId || !input.amount) throw new Error("Payment and refund amount are required.");
    assertMoneyAmount(input.amount, "Refund amount");
    const payment = (await db.select().from(payments).where(and(eq(payments.id, input.paymentId), eq(payments.schoolId, input.schoolId))).limit(1))[0];
    if (!payment) throw new Error("Payment not found in this school.");
    const prior = (await opsList(input.schoolId, "refund")).filter(r => Number(r.payload.paymentId) === input.paymentId && ["requested", "approved", "recorded_manual"].includes(String(r.payload.status))).reduce((s, r) => s + Number(r.payload.amount ?? 0), 0);
    const decision = refundDecision({ paymentAmount: Number(payment.amount), alreadyRefunded: prior, requestedAmount: input.amount });
    if (!decision.allowed) throw new Error(decision.reason);
    const refundId = randomUUID();
    await opsPut({ schoolId: input.schoolId, actorUserId: input.actorUserId, kind: "refund", recordId: refundId, payload: { paymentId: input.paymentId, invoiceId: payment.invoiceId, receiptNo: payment.receiptNo, amount: input.amount, reason: (input.reason ?? "Refund requested").slice(0, 500), status: "requested", providerPayout: false, requestedBy: input.actorUserId, requestedAt: new Date().toISOString() } });
    return { refundId, status: "requested", remainingAfter: decision.remaining };
  }
  if (!input.refundId) throw new Error("Refund ID is required.");
  const rec = await opsGet(input.schoolId, "refund", input.refundId);
  if (!rec) throw new Error("Refund not found in this school.");
  const next = refundStatusStep(String(rec.payload.status), input.action);
  if (!next) throw new Error(`Refund cannot move from ${rec.payload.status} with ${input.action}.`);
  if ((input.action === "approve" || input.action === "reject") && Number(rec.payload.requestedBy ?? 0) === input.actorUserId) throw new Error("The person who requested a refund cannot approve or reject it.");
  if (input.action === "record" && Number(rec.payload.approvedBy ?? rec.payload.decidedBy ?? 0) === input.actorUserId) throw new Error("The person who approved a refund cannot record it.");
  if (input.action === "record") {
    const invoice = (await db.select().from(invoices).where(and(eq(invoices.id, Number(rec.payload.invoiceId)), eq(invoices.schoolId, input.schoolId))).limit(1))[0];
    if (invoice) {
      const amountPaid = Math.max(0, Number(invoice.amountPaid) - Number(rec.payload.amount));
      const status = amountPaid <= 0 ? (invoice.dueDate && new Date(String(invoice.dueDate)) < new Date() ? "overdue" : "issued") : amountPaid < Number(invoice.total) ? "partial" : "paid";
      const updated = await db.update(invoices).set({ amountPaid: amountPaid.toFixed(2), status }).where(and(eq(invoices.id, invoice.id), eq(invoices.schoolId, input.schoolId), eq(invoices.amountPaid, invoice.amountPaid)));
      if (Number((updated as any)[0]?.affectedRows ?? 0) !== 1) throw new Error("Invoice balance changed while recording the refund. Refresh and retry once.");
      await db.insert(payments).values({ schoolId: input.schoolId, invoiceId: invoice.id, receiptNo: makeNumber("REF"), amount: (-Number(rec.payload.amount)).toFixed(2), paidOn: asDate(new Date().toISOString().slice(0, 10))!, method: "other", reference: input.externalReference?.slice(0, 160) || `refund-${input.refundId}`, note: `Refund recorded: ${String(rec.payload.reason ?? "Refund").slice(0, 300)}`, recordedBy: input.actorUserId });
    }
  }
  await opsPut({ schoolId: input.schoolId, actorUserId: input.actorUserId, kind: "refund", recordId: input.refundId, payload: { ...rec.payload, status: next, approvedBy: input.action === "approve" ? input.actorUserId : rec.payload.approvedBy ?? null, externalReference: input.externalReference?.slice(0, 160) ?? rec.payload.externalReference ?? null, providerPayout: false, updatedAt: new Date().toISOString(), decidedBy: input.actorUserId } });
  await recordSecurityAuditEvent({ schoolId: input.schoolId, actorUserId: input.actorUserId, eventType: `admin_refund_${next}`, targetType: "payment", targetId: Number(rec.payload.paymentId), metadata: { amount: Number(rec.payload.amount), providerPayout: false } });
  return { refundId: input.refundId, status: next, providerPayout: false };
}

export async function adminResolveError(input: { schoolId: number; actorUserId: number; errorId: string; note: string }) {
  await opsPut({ schoolId: input.schoolId, actorUserId: input.actorUserId, kind: "error_resolution", recordId: input.errorId, payload: { errorId: input.errorId, note: input.note.slice(0, 500), status: "resolved", resolvedAt: new Date().toISOString() } });
  return { errorId: input.errorId, status: "resolved" };
}

export async function adminBroadcast(input: { schoolId: number; actorUserId: number; title: string; body: string; channel: "in_app" | "email" | "sms" | "whatsapp"; audience: "everyone" | "staff" | "students" | "guardians" }) {
  const memberships = await (await database()).select().from(schoolMemberships).where(and(eq(schoolMemberships.schoolId, input.schoolId), eq(schoolMemberships.status, "active")));
  const recipientCount = input.audience === "everyone" ? memberships.length : input.audience === "staff" ? memberships.filter(m => ["owner", "admin", "staff", "teacher", "finance"].includes(m.role)).length : memberships.filter(m => m.role === (input.audience === "guardians" ? "parent" : "student")).length;
  const delivery = broadcastDelivery(input.channel);
  const message = await createMessageLog({ schoolId: input.schoolId, channel: input.channel, audience: input.audience, subject: input.title.slice(0, 255), body: input.body.slice(0, 10000), recipientCount, createdBy: input.actorUserId });
  const recordId = randomUUID();
  await opsPut({ schoolId: input.schoolId, actorUserId: input.actorUserId, kind: "broadcast", recordId, payload: { title: input.title.slice(0, 255), channel: input.channel, audience: input.audience, recipientCount, messageId: message.messageId, status: delivery.status, providerRequired: delivery.providerRequired, note: delivery.note, createdAt: new Date().toISOString() } });
  await recordSecurityAuditEvent({ schoolId: input.schoolId, actorUserId: input.actorUserId, eventType: "admin_broadcast_created", targetType: "message_log", targetId: message.messageId, metadata: { channel: input.channel, audience: input.audience, recipientCount, status: delivery.status } });
  return { broadcastId: recordId, messageId: message.messageId, recipientCount, ...delivery };
}

export async function adminSupportConsentStep(input: { schoolId: number; actorUserId: number; targetUserId?: number; requestId?: string; action: "request" | "grant" | "decline" | "revoke"; reason?: string }) {
  if (input.action === "request") {
    if (!input.targetUserId || input.targetUserId === input.actorUserId) throw new Error("Choose another school user for support view.");
    await adminMembership(input.schoolId, input.targetUserId);
    const requestId = randomUUID();
    await opsPut({ schoolId: input.schoolId, actorUserId: input.actorUserId, kind: "support_consent", recordId: requestId, payload: { targetUserId: input.targetUserId, requestedBy: input.actorUserId, reason: (input.reason ?? "Support help").slice(0, 500), status: "requested", requestedAt: new Date().toISOString(), expiresAt: null, readOnly: true } });
    return { requestId, status: "requested" };
  }
  if (!input.requestId) throw new Error("Support consent request ID is required.");
  const rec = await opsGet(input.schoolId, "support_consent", input.requestId);
  if (!rec) throw new Error("Support consent request not found in this school.");
  const targetUserId = Number(rec.payload.targetUserId);
  if (input.actorUserId !== targetUserId) throw new Error("Only the target user can grant, decline or revoke support-view consent.");
  const status = input.action === "grant" ? "granted" : input.action === "decline" ? "declined" : "revoked";
  const expiresAt = status === "granted" ? new Date(Date.now() + 30 * 60 * 1000).toISOString() : null;
  await opsPut({ schoolId: input.schoolId, actorUserId: input.actorUserId, kind: "support_consent", recordId: input.requestId, payload: { ...rec.payload, status, expiresAt, decidedAt: new Date().toISOString(), readOnly: true } });
  await recordSecurityAuditEvent({ schoolId: input.schoolId, actorUserId: input.actorUserId, eventType: `admin_support_consent_${status}`, targetType: "user", targetId: targetUserId, metadata: { readOnly: true, minutes: status === "granted" ? 30 : 0 } });
  return { requestId: input.requestId, status, expiresAt };
}

export async function adminOpenSupportView(input: { schoolId: number; actorUserId: number; requestId: string }) {
  const rec = await opsGet(input.schoolId, "support_consent", input.requestId);
  if (!rec) throw new Error("Support consent request not found in this school.");
  const targetUserId = Number(rec.payload.targetUserId);
  const decision = supportViewDecision({ status: String(rec.payload.status), expiresAt: rec.payload.expiresAt, targetUserId, actorUserId: input.actorUserId });
  if (!decision.allowed) throw new Error(decision.reason);
  const membership = await adminMembership(input.schoolId, targetUserId);
  const db = await database();
  const user = (await db.select({ id: users.id, name: users.name, email: users.email, createdAt: users.createdAt, lastSignedIn: users.lastSignedIn }).from(users).where(eq(users.id, targetUserId)).limit(1))[0];
  const viewId = randomUUID();
  await opsPut({ schoolId: input.schoolId, actorUserId: input.actorUserId, kind: "support_view", recordId: viewId, payload: { requestId: input.requestId, targetUserId, status: "opened_read_only", openedAt: new Date().toISOString(), expiresAt: rec.payload.expiresAt, impersonation: false } });
  await recordSecurityAuditEvent({ schoolId: input.schoolId, actorUserId: input.actorUserId, eventType: "admin_support_view_opened", targetType: "user", targetId: targetUserId, metadata: { readOnly: true, impersonation: false } });
  return { viewId, banner: "Read only support view. Consent active. You are not logged in as this user. This open was audited.", user: { id: targetUserId, name: user?.name ?? "Unnamed user", email: user?.email ?? null, signupAt: user?.createdAt?.toISOString() ?? null, lastLoginAt: user?.lastSignedIn?.toISOString() ?? null, schoolRole: membership.role, status: membership.status }, expiresAt: rec.payload.expiresAt, impersonation: false };
}

// ---------------------------------------------------------------------------
// Platform owner control centre (24 Dec 2026). Separate from school Admin
// Control: routes using these helpers must sit behind platformOwnerProcedure,
// which allows only the configured NSOS platform owner account. This layer
// aggregates every school for that one owner. School users never receive this
// data. Existing tables only, no migration, no provider payout or external
// send claimed.
type PlatformOpsRecord = OpsRecord & { schoolId: number };

async function opsListAllSchools(): Promise<PlatformOpsRecord[]> {
  const db = await database();
  const rows = await db.select().from(automationJobs).where(like(automationJobs.requestSummary, "ops:%")).orderBy(desc(automationJobs.id)).limit(5000);
  const latest = new Map<string, PlatformOpsRecord>();
  for (const row of rows) {
    const rec = row.input as unknown as OpsRecord | null;
    if (!rec || typeof rec.kind !== "string" || typeof rec.recordId !== "string") continue;
    const key = `${row.schoolId}:${rec.kind}:${rec.recordId}`;
    if (!latest.has(key)) latest.set(key, { ...rec, schoolId: row.schoolId });
  }
  return Array.from(latest.values());
}

export async function platformAdminOverview() {
  const db = await database();
  const [schoolRows, userRows, memberships, sessionRows, invoiceRows, paymentRows, billingRows, subscriptionRows, messageRows, jobRows, auditRows, ops] = await Promise.all([
    db.select({ id: schools.id, name: schools.name, shortCode: schools.shortCode, state: schools.state, operatingType: schools.operatingType, createdAt: schools.createdAt }).from(schools).orderBy(desc(schools.createdAt)).limit(500),
    db.select({ id: users.id, name: users.name, email: users.email, role: users.role, loginMethod: users.loginMethod, createdAt: users.createdAt, lastSignedIn: users.lastSignedIn }).from(users).orderBy(desc(users.createdAt)).limit(2000),
    db.select().from(schoolMemberships).limit(5000),
    db.select({ userId: userSessions.userId, lastSeenAt: userSessions.lastSeenAt, revokedAt: userSessions.revokedAt, expiresAt: userSessions.expiresAt }).from(userSessions).limit(5000),
    db.select().from(invoices).orderBy(desc(invoices.createdAt)).limit(1000),
    db.select().from(payments).orderBy(desc(payments.createdAt)).limit(1000),
    db.select().from(platformBillingRecords).orderBy(desc(platformBillingRecords.createdAt)).limit(1000),
    db.select().from(schoolSubscriptions).limit(500),
    db.select().from(messageLogs).orderBy(desc(messageLogs.createdAt)).limit(500),
    db.select().from(automationJobs).orderBy(desc(automationJobs.createdAt)).limit(1000),
    db.select().from(securityAuditEvents).orderBy(desc(securityAuditEvents.occurredAt)).limit(500),
    opsListAllSchools(),
  ]);
  const now = new Date();
  const schoolName = new Map(schoolRows.map(s => [s.id, s.name]));
  const membershipsByUser = new Map<number, typeof memberships>();
  for (const m of memberships) membershipsByUser.set(m.userId, [...(membershipsByUser.get(m.userId) ?? []), m]);
  const sessionsByUser = new Map<number, typeof sessionRows>();
  for (const s of sessionRows) sessionsByUser.set(s.userId, [...(sessionsByUser.get(s.userId) ?? []), s]);

  const directory = userRows.map(user => {
    const userMemberships = membershipsByUser.get(user.id) ?? [];
    const sessions = sessionsByUser.get(user.id) ?? [];
    const activity = activeWindows([user.lastSignedIn, ...sessions.map(s => s.lastSeenAt)], now);
    return {
      userId: user.id,
      name: user.name ?? "Unnamed user",
      email: user.email,
      platformRole: user.role,
      loginMethod: user.loginMethod,
      signupAt: user.createdAt.toISOString(),
      lastLoginAt: activity.lastSeenAt,
      activeToday: activity.today,
      activeWeek: activity.week,
      activeMonth: activity.month,
      dormant30: activity.dormant30,
      activeSessions: sessions.filter(s => !s.revokedAt && s.expiresAt > now).length,
      memberships: userMemberships.map(m => ({ membershipId: m.id, schoolId: m.schoolId, schoolName: schoolName.get(m.schoolId) ?? `School ${m.schoolId}`, role: m.role, status: m.status, membershipAt: m.createdAt.toISOString() })),
    };
  }).sort((a, b) => String(b.lastLoginAt ?? "").localeCompare(String(a.lastLoginAt ?? "")));

  const refunds = ops.filter(r => r.kind === "refund").map(r => ({ recordId: r.recordId, schoolId: r.schoolId, schoolName: schoolName.get(r.schoolId) ?? `School ${r.schoolId}`, ...r.payload, updatedAt: r.updatedAt }));
  const refundedTotal = refunds.filter((r: any) => r.status === "recorded_manual").reduce((sum: number, r: any) => sum + Number(r.amount ?? 0), 0);
  const schoolFeesInvoiced = invoiceRows.filter(i => i.status !== "void").reduce((sum, i) => sum + Number(i.total), 0);
  const schoolFeesCollected = paymentRows.reduce((sum, p) => sum + Number(p.amount), 0);
  const platformInvoiced = billingRows.filter(r => r.status === "issued" || r.status === "paid").reduce((sum, r) => sum + Number(r.amount), 0);
  const platformCollected = billingRows.filter(r => r.status === "paid").reduce((sum, r) => sum + Number(r.amount), 0);

  const failedPayments = [
    ...invoiceRows.filter(i => i.status === "overdue" || i.status === "partial").map(i => ({ id: `invoice:${i.id}`, schoolId: i.schoolId, schoolName: schoolName.get(i.schoolId) ?? `School ${i.schoolId}`, kind: "school_invoice", label: i.invoiceNo, status: i.status, amount: Number(i.total) - Number(i.amountPaid), occurredAt: i.updatedAt.toISOString() })),
    ...billingRows.filter(r => r.status === "issued" && r.dueDate && new Date(String(r.dueDate)) < now).map(r => ({ id: `platform:${r.id}`, schoolId: r.schoolId, schoolName: schoolName.get(r.schoolId) ?? `School ${r.schoolId}`, kind: "platform_billing", label: r.invoiceNo, status: "overdue", amount: Number(r.amount), occurredAt: r.updatedAt.toISOString() })),
    ...subscriptionRows.filter(s => s.status === "payment_due").map(s => ({ id: `subscription:${s.id}`, schoolId: s.schoolId, schoolName: schoolName.get(s.schoolId) ?? `School ${s.schoolId}`, kind: "subscription", label: "Subscription payment due", status: s.status, amount: 0, occurredAt: s.updatedAt.toISOString() })),
    ...ops.filter(r => r.kind === "fee_webhook" && String(r.payload.status).includes("exception")).map(r => ({ id: `webhook:${r.schoolId}:${r.recordId}`, schoolId: r.schoolId, schoolName: schoolName.get(r.schoolId) ?? `School ${r.schoolId}`, kind: "fee_webhook", label: String(r.payload.reference ?? r.recordId), status: String(r.payload.status), amount: Number(r.payload.amount ?? 0), occurredAt: r.updatedAt })),
  ].sort((a, b) => b.occurredAt.localeCompare(a.occurredAt));

  const usageEvents = ops.filter(r => r.kind === "usage_event").map(r => ({ feature: String(r.payload.feature), occurredAt: String(r.payload.occurredAt ?? r.updatedAt), actorUserId: r.actorUserId, schoolId: r.schoolId }));
  const resolvedKeys = new Set(ops.filter(r => r.kind === "error_resolution" && r.payload.status === "resolved").map(r => `${r.schoolId}:${String(r.payload.errorId)}`));
  const errorItem = (schoolId: number, input: { id: string; source: string; title: string; detail?: string; occurredAt?: string }) => ({
    ...errorInboxItem({ ...input, resolvedIds: resolvedKeys.has(`${schoolId}:${input.id}`) ? [input.id] : [] }),
    schoolId,
    schoolName: schoolName.get(schoolId) ?? `School ${schoolId}`,
  });
  const errors = [
    ...jobRows.filter(j => (j.status === "failed" || j.status === "blocked") && !j.requestSummary.startsWith("ops:")).map(j => errorItem(j.schoolId, { id: `job:${j.id}`, source: "automation", title: j.requestSummary, detail: j.failureCode ?? j.status, occurredAt: j.updatedAt.toISOString() })),
    ...messageRows.filter(m => m.status === "failed").map(m => errorItem(m.schoolId, { id: `message:${m.id}`, source: m.channel, title: m.subject ?? "Message delivery failed", detail: m.body, occurredAt: m.createdAt.toISOString() })),
    ...auditRows.filter(a => /failed|error|blocked|denied/i.test(a.eventType)).map(a => errorItem(a.schoolId, { id: `audit:${a.id}`, source: "security_audit", title: a.eventType, detail: `${a.targetType} ${a.targetId ?? ""}`, occurredAt: a.occurredAt.toISOString() })),
  ].sort((a, b) => String(b.occurredAt ?? "").localeCompare(String(a.occurredAt ?? ""))).slice(0, 200);

  const schoolSummaries = schoolRows.map(school => {
    const schoolMemberships = memberships.filter(m => m.schoolId === school.id);
    const subscription = subscriptionRows.find(s => s.schoolId === school.id) ?? null;
    return {
      ...school,
      createdAt: school.createdAt.toISOString(),
      users: new Set(schoolMemberships.map(m => m.userId)).size,
      activeMemberships: schoolMemberships.filter(m => m.status === "active").length,
      suspendedMemberships: schoolMemberships.filter(m => m.status === "suspended").length,
      subscriptionStatus: subscription?.status ?? "none",
      schoolFeesInvoiced: invoiceRows.filter(i => i.schoolId === school.id && i.status !== "void").reduce((sum, i) => sum + Number(i.total), 0),
      schoolFeesCollected: paymentRows.filter(p => p.schoolId === school.id).reduce((sum, p) => sum + Number(p.amount), 0),
      platformInvoiced: billingRows.filter(r => r.schoolId === school.id && (r.status === "issued" || r.status === "paid")).reduce((sum, r) => sum + Number(r.amount), 0),
      platformCollected: billingRows.filter(r => r.schoolId === school.id && r.status === "paid").reduce((sum, r) => sum + Number(r.amount), 0),
      failedPayments: failedPayments.filter(p => p.schoolId === school.id).length,
      openErrors: errors.filter(e => e.schoolId === school.id && e.status === "open").length,
    };
  });

  const withSchool = (rows: PlatformOpsRecord[]) => rows.map(r => ({ recordId: r.recordId, schoolId: r.schoolId, schoolName: schoolName.get(r.schoolId) ?? `School ${r.schoolId}`, ...r.payload, updatedAt: r.updatedAt }));

  return {
    generatedAt: now.toISOString(),
    schools: schoolSummaries,
    directory,
    metrics: {
      schools: schoolRows.length,
      users: directory.length,
      memberships: memberships.length,
      activeToday: directory.filter(u => u.activeToday).length,
      activeWeek: directory.filter(u => u.activeWeek).length,
      activeMonth: directory.filter(u => u.activeMonth).length,
      dormant30: directory.filter(u => u.dormant30).length,
      suspendedMemberships: memberships.filter(m => m.status === "suspended").length,
      activeSubscriptions: subscriptionRows.filter(s => s.status === "active").length,
      paymentDueSubscriptions: subscriptionRows.filter(s => s.status === "payment_due").length,
      schoolFeesInvoiced,
      schoolFeesCollected,
      platformInvoiced,
      platformCollected,
      refunded: refundedTotal,
      netSchoolFeesCollected: schoolFeesCollected - refundedTotal,
      totalInvoiced: schoolFeesInvoiced + platformInvoiced,
      totalCollected: schoolFeesCollected + platformCollected,
      failedPayments: failedPayments.length,
      openErrors: errors.filter(e => e.status === "open").length,
    },
    failedPayments: failedPayments.slice(0, 200),
    payments: paymentRows.slice(0, 200).map(p => ({ id: p.id, schoolId: p.schoolId, schoolName: schoolName.get(p.schoolId) ?? `School ${p.schoolId}`, invoiceId: p.invoiceId, receiptNo: p.receiptNo, amount: Number(p.amount), method: p.method, reference: p.reference, paidOn: String(p.paidOn), refunded: refunds.filter((r: any) => r.schoolId === p.schoolId && Number(r.paymentId) === p.id && ["approved", "recorded_manual"].includes(r.status)).reduce((s: number, r: any) => s + Number(r.amount ?? 0), 0) })),
    platformBilling: billingRows.slice(0, 200).map(r => ({ id: r.id, schoolId: r.schoolId, schoolName: schoolName.get(r.schoolId) ?? `School ${r.schoolId}`, invoiceNo: r.invoiceNo, amount: Number(r.amount), currency: r.currency, status: r.status, dueDate: r.dueDate ? String(r.dueDate) : null, paidAt: r.paidAt?.toISOString() ?? null })),
    refunds,
    usage: { totalEvents: usageEvents.length, mostUsed: mostUsedFeatures(usageEvents), recent: usageEvents.slice(0, 50) },
    errors,
    notifications: messageRows.slice(0, 100).map(m => ({ id: m.id, schoolId: m.schoolId, schoolName: schoolName.get(m.schoolId) ?? `School ${m.schoolId}`, channel: m.channel, audience: m.audience, subject: m.subject, status: m.status, recipientCount: m.recipientCount, createdAt: m.createdAt.toISOString(), sentAt: m.sentAt?.toISOString() ?? null })),
    broadcasts: withSchool(ops.filter(r => r.kind === "broadcast")),
    supportConsents: withSchool(ops.filter(r => r.kind === "support_consent")),
    supportViews: withSchool(ops.filter(r => r.kind === "support_view")),
    deletions: withSchool(ops.filter(r => r.kind === "user_deletion")),
    audit: auditRows.slice(0, 100).map(a => ({ id: a.id, schoolId: a.schoolId, schoolName: schoolName.get(a.schoolId) ?? `School ${a.schoolId}`, actorUserId: a.actorUserId, eventType: a.eventType, targetType: a.targetType, targetId: a.targetId, occurredAt: a.occurredAt.toISOString() })),
    gates: {
      access: "Configured platform owner only. Every platform admin route checks the owner account on the server. School owners, admins, teachers, parents and students cannot open this centre or call its routes.",
      refunds: "Manual refund record only. No provider payout is made or claimed.",
      broadcast: "In-app publishes now in each selected school. Email, SMS and WhatsApp queue until provider credentials, consent and delivery proof exist.",
      supportView: "Read only with the target user consent, 30 minute expiry, visible banner and audit on every open. Never login as the user.",
      deletion: "Identity anonymisation only after approval and typed DELETE, only when the user belongs to one school alone. Finance and audit records stay. Legal review gates wider erasure.",
      ban: "Ban suspends school memberships and revokes sessions. A school owner membership is skipped, ownership transfer comes first.",
      revenue: "School fees and NSOS platform billing are shown separately, then totalled. Do not read school fees collected as NSOS income.",
    },
  };
}

export async function platformRecordUsage(input: { actorUserId: number; feature: AdminFeature }) {
  const membership = (await (await database()).select().from(schoolMemberships).where(and(eq(schoolMemberships.userId, input.actorUserId), eq(schoolMemberships.status, "active"))).limit(1))[0];
  if (!membership) return { recorded: false as const, feature: input.feature, note: "No active school membership to attach the usage event to." };
  const result = await adminRecordUsage({ schoolId: membership.schoolId, actorUserId: input.actorUserId, feature: input.feature });
  return { recorded: true as const, ...result };
}

export async function platformUserAccessAll(input: { actorUserId: number; targetUserId: number; action: "ban" | "reactivate"; reason: string }) {
  if (input.targetUserId === input.actorUserId) throw new Error("You cannot ban or reactivate yourself.");
  const db = await database();
  const targetMemberships = await db.select().from(schoolMemberships).where(eq(schoolMemberships.userId, input.targetUserId));
  if (!targetMemberships.length) throw new Error("User has no school membership.");
  const changeable = targetMemberships.filter(m => m.role !== "owner");
  const skippedOwnerSchools = targetMemberships.filter(m => m.role === "owner").map(m => m.schoolId);
  for (const membership of changeable) {
    await db.update(schoolMemberships).set({ status: input.action === "ban" ? "suspended" : "active" }).where(and(eq(schoolMemberships.id, membership.id), eq(schoolMemberships.schoolId, membership.schoolId)));
    await recordSecurityAuditEvent({ schoolId: membership.schoolId, actorUserId: input.actorUserId, eventType: input.action === "ban" ? "platform_admin_user_banned" : "platform_admin_user_reactivated", targetType: "user", targetId: input.targetUserId, metadata: { reason: input.reason.slice(0, 160), scope: "all_schools" } });
  }
  const revokedSessions = input.action === "ban" ? await revokeAllSessions(input.targetUserId, "platform_admin_ban") : 0;
  return { targetUserId: input.targetUserId, action: input.action, changedMemberships: changeable.length, skippedOwnerSchools, revokedSessions };
}

export async function platformBroadcast(input: { actorUserId: number; schoolId?: number; title: string; body: string; channel: "in_app" | "email" | "sms" | "whatsapp"; audience: "everyone" | "staff" | "students" | "guardians" }) {
  const db = await database();
  const targetSchools = input.schoolId
    ? await db.select({ id: schools.id, name: schools.name }).from(schools).where(eq(schools.id, input.schoolId)).limit(1)
    : await db.select({ id: schools.id, name: schools.name }).from(schools).orderBy(desc(schools.createdAt)).limit(500);
  if (!targetSchools.length) throw new Error("School not found.");
  const results = [];
  for (const school of targetSchools) {
    const result = await adminBroadcast({ schoolId: school.id, actorUserId: input.actorUserId, title: input.title, body: input.body, channel: input.channel, audience: input.audience });
    results.push({ schoolId: school.id, schoolName: school.name, ...result });
  }
  return {
    schools: results.length,
    recipientCount: results.reduce((sum, r) => sum + r.recipientCount, 0),
    status: results[0]?.status ?? "queued",
    providerRequired: results[0]?.providerRequired ?? false,
    note: results[0]?.note ?? "",
    results,
  };
}

// ---------------------------------------------------------------------------
// NSOS Agent executor, first slice.
// Reuses existing tables only, no migration: automationJobs holds the owner
// approval queue (jobType manual_review, marker in the input JSON),
// automationJobEvents holds queue events and securityAuditEvents holds the
// audit trail. Fees and attendance reads are aggregates for one school.
// ---------------------------------------------------------------------------

export type AgentExecutorStoredApproval = {
  id: number;
  schoolId: number;
  createdBy: number;
  status: string;
  failureCode: string | null;
  idempotencyKey: string;
  approvedBy: number | null;
  approvedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  input: Record<string, unknown> | null;
};

function agentExecutorRow(row: typeof automationJobs.$inferSelect): AgentExecutorStoredApproval {
  return {
    id: row.id,
    schoolId: row.schoolId,
    createdBy: row.createdBy,
    status: row.status,
    failureCode: row.failureCode,
    idempotencyKey: row.idempotencyKey,
    approvedBy: row.approvedBy,
    approvedAt: row.approvedAt,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    input: (row.input as Record<string, unknown> | null) ?? null,
  };
}

export async function getAgentExecutorFeesSummary(schoolId: number) {
  const db = await database();
  const rows = await db
    .select({
      invoiceCount: sql<number>`COUNT(*)`,
      draftCount: sql<number>`SUM(CASE WHEN ${invoices.status} = 'draft' THEN 1 ELSE 0 END)`,
      issuedCount: sql<number>`SUM(CASE WHEN ${invoices.status} = 'issued' THEN 1 ELSE 0 END)`,
      partialCount: sql<number>`SUM(CASE WHEN ${invoices.status} = 'partial' THEN 1 ELSE 0 END)`,
      paidCount: sql<number>`SUM(CASE WHEN ${invoices.status} = 'paid' THEN 1 ELSE 0 END)`,
      overdueCount: sql<number>`SUM(CASE WHEN ${invoices.status} = 'overdue' THEN 1 ELSE 0 END)`,
      totalInvoiced: sql<string>`COALESCE(SUM(CASE WHEN ${invoices.status} <> 'void' THEN ${invoices.total} ELSE 0 END), 0)`,
      totalCollected: sql<string>`COALESCE(SUM(CASE WHEN ${invoices.status} <> 'void' THEN ${invoices.amountPaid} ELSE 0 END), 0)`,
    })
    .from(invoices)
    .where(eq(invoices.schoolId, schoolId));
  const row = rows[0];
  const totalInvoicedNgn = Number(row?.totalInvoiced ?? 0);
  const totalCollectedNgn = Number(row?.totalCollected ?? 0);
  return {
    invoiceCount: Number(row?.invoiceCount ?? 0),
    draftCount: Number(row?.draftCount ?? 0),
    issuedCount: Number(row?.issuedCount ?? 0),
    partialCount: Number(row?.partialCount ?? 0),
    paidCount: Number(row?.paidCount ?? 0),
    overdueCount: Number(row?.overdueCount ?? 0),
    totalInvoicedNgn,
    totalCollectedNgn,
    totalOutstandingNgn: Math.max(0, totalInvoicedNgn - totalCollectedNgn),
    collectionRatePercent:
      totalInvoicedNgn > 0
        ? Math.round((totalCollectedNgn / totalInvoicedNgn) * 100)
        : 0,
  };
}

export async function getAgentExecutorAttendanceSummary(schoolId: number) {
  const db = await database();
  const rows = await db
    .select({
      recordCount: sql<number>`COUNT(*)`,
      presentCount: sql<number>`SUM(CASE WHEN ${attendanceRecords.status} = 'present' THEN 1 ELSE 0 END)`,
      lateCount: sql<number>`SUM(CASE WHEN ${attendanceRecords.status} = 'late' THEN 1 ELSE 0 END)`,
      absentCount: sql<number>`SUM(CASE WHEN ${attendanceRecords.status} = 'absent' THEN 1 ELSE 0 END)`,
      excusedCount: sql<number>`SUM(CASE WHEN ${attendanceRecords.status} = 'excused' THEN 1 ELSE 0 END)`,
      recentRecordCount: sql<number>`SUM(CASE WHEN ${attendanceRecords.attendanceDate} >= DATE_SUB(CURDATE(), INTERVAL 7 DAY) THEN 1 ELSE 0 END)`,
      recentPresentCount: sql<number>`SUM(CASE WHEN ${attendanceRecords.attendanceDate} >= DATE_SUB(CURDATE(), INTERVAL 7 DAY) AND ${attendanceRecords.status} IN ('present', 'late') THEN 1 ELSE 0 END)`,
      latestAttendanceDate: sql<string | null>`MAX(${attendanceRecords.attendanceDate})`,
    })
    .from(attendanceRecords)
    .where(eq(attendanceRecords.schoolId, schoolId));
  const row = rows[0];
  const recordCount = Number(row?.recordCount ?? 0);
  const presentCount = Number(row?.presentCount ?? 0);
  const lateCount = Number(row?.lateCount ?? 0);
  const recentRecordCount = Number(row?.recentRecordCount ?? 0);
  const recentPresentCount = Number(row?.recentPresentCount ?? 0);
  return {
    recordCount,
    presentCount,
    lateCount,
    absentCount: Number(row?.absentCount ?? 0),
    excusedCount: Number(row?.excusedCount ?? 0),
    attendanceRatePercent:
      recordCount > 0
        ? Math.round(((presentCount + lateCount) / recordCount) * 100)
        : 0,
    recentRecordCount,
    recentAttendanceRatePercent:
      recentRecordCount > 0
        ? Math.round((recentPresentCount / recentRecordCount) * 100)
        : 0,
    latestAttendanceDate: row?.latestAttendanceDate
      ? String(row.latestAttendanceDate).slice(0, 10)
      : null,
  };
}

export async function createAgentExecutorApproval(input: {
  schoolId: number;
  createdBy: number;
  summary: string;
  storedInput: Record<string, unknown>;
  idempotencyKey: string;
}): Promise<{ row: AgentExecutorStoredApproval; created: boolean }> {
  const db = await database();
  const existing = (
    await db
      .select()
      .from(automationJobs)
      .where(
        and(
          eq(automationJobs.schoolId, input.schoolId),
          eq(automationJobs.createdBy, input.createdBy),
          eq(automationJobs.idempotencyKey, input.idempotencyKey)
        )
      )
      .limit(1)
  )[0];
  if (existing) return { row: agentExecutorRow(existing), created: false };
  const inserted = await db.insert(automationJobs).values({
    schoolId: input.schoolId,
    createdBy: input.createdBy,
    jobType: "manual_review",
    status: "ready_for_review",
    requestSummary: input.summary.slice(0, 280),
    plan: {
      title: "Agent executor approval request",
      summary: input.summary.slice(0, 280),
      steps: [
        "Owner reviews the exact effect and its fingerprint.",
        "Owner approves or rejects before expiry.",
        "This slice records the decision only and executes nothing.",
      ],
      missingFields: [],
      limitations: [
        "No message is sent, no money moves, nothing is deleted, exported or updated in this slice.",
      ],
      source: "guided",
    },
    input: input.storedInput,
    idempotencyKey: input.idempotencyKey,
  });
  const jobId = Number(inserted[0].insertId);
  await addAutomationJobEvent({
    schoolId: input.schoolId,
    jobId,
    actorUserId: input.createdBy,
    eventType: "created",
    label: "Agent executor request is waiting for the school owner decision.",
  });
  const row = (
    await db
      .select()
      .from(automationJobs)
      .where(eq(automationJobs.id, jobId))
      .limit(1)
  )[0]!;
  return { row: agentExecutorRow(row), created: true };
}

export async function getAgentExecutorApproval(input: {
  schoolId: number;
  approvalId: number;
}): Promise<AgentExecutorStoredApproval | null> {
  const row = (
    await (await database())
      .select()
      .from(automationJobs)
      .where(
        and(
          eq(automationJobs.id, input.approvalId),
          eq(automationJobs.schoolId, input.schoolId),
          eq(automationJobs.jobType, "manual_review")
        )
      )
      .limit(1)
  )[0];
  if (!row) return null;
  const stored = agentExecutorRow(row);
  if (stored.input?.kind !== "agent_executor_approval") return null;
  return stored;
}

export async function listAgentExecutorApprovals(schoolId: number) {
  const rows = await (await database())
    .select()
    .from(automationJobs)
    .where(
      and(
        eq(automationJobs.schoolId, schoolId),
        eq(automationJobs.jobType, "manual_review")
      )
    )
    .orderBy(desc(automationJobs.createdAt))
    .limit(60);
  return rows
    .map(agentExecutorRow)
    .filter(row => row.input?.kind === "agent_executor_approval")
    .slice(0, 40);
}

export async function decideAgentExecutorApproval(input: {
  schoolId: number;
  approvalId: number;
  actorUserId: number;
  nextStatus: "approved" | "cancelled" | "blocked";
  failureCode?: string;
  eventLabel: string;
}): Promise<AgentExecutorStoredApproval | null> {
  const db = await database();
  const updated = await db
    .update(automationJobs)
    .set({
      status: input.nextStatus,
      failureCode: input.failureCode ?? null,
      ...(input.nextStatus === "approved"
        ? {
            approvedBy: input.actorUserId,
            approvedAt: new Date(),
            result: {
              label:
                "Approved by the school owner. Not executed in this slice.",
              destination: "agent-executor",
              references: [],
            },
          }
        : {}),
    })
    .where(
      and(
        eq(automationJobs.id, input.approvalId),
        eq(automationJobs.schoolId, input.schoolId),
        eq(automationJobs.jobType, "manual_review"),
        eq(automationJobs.status, "ready_for_review")
      )
    );
  const affectedRows = Number(
    (updated as any)?.[0]?.affectedRows ?? (updated as any)?.affectedRows ?? 0
  );
  if (affectedRows !== 1) return null;
  await addAutomationJobEvent({
    schoolId: input.schoolId,
    jobId: input.approvalId,
    actorUserId: input.actorUserId,
    eventType:
      input.nextStatus === "approved"
        ? "approved"
        : input.nextStatus === "cancelled"
          ? "cancelled"
          : "blocked",
    label: input.eventLabel,
  });
  return getAgentExecutorApproval({
    schoolId: input.schoolId,
    approvalId: input.approvalId,
  });
}

export async function listAgentExecutorAuditEvents(
  schoolId: number,
  limit = 40
) {
  const rows = await listSecurityAuditEvents(schoolId, 100);
  return rows
    .filter(row => row.eventType.startsWith("agent_executor_"))
    .slice(0, Math.min(Math.max(limit, 1), 60));
}
