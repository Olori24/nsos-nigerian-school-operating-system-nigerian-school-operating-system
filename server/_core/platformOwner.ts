import { ENV } from "./env";

type PlatformOwnerCandidate = {
  openId?: string | null;
  email?: string | null;
  loginMethod?: string | null;
};

function normalise(value: string | null | undefined) {
  return value?.trim().toLowerCase() ?? "";
}

/**
 * The legacy Manus identity is matched by OWNER_OPEN_ID. Standalone Google
 * and email sign-in create a random external openId, so those verified-email
 * identities are matched by OWNER_EMAIL instead. Email alone is never enough:
 * the account must have been created through Google (email_verified checked
 * in the callback) or the email magic-link flow (mailbox possession).
 */
export function isConfiguredPlatformOwner(user: PlatformOwnerCandidate | null | undefined) {
  if (!user) return false;
  const ownerOpenId = ENV.ownerOpenId?.trim() ?? "";
  if (ownerOpenId && user.openId === ownerOpenId) return true;

  const ownerEmail = normalise(ENV.ownerEmail);
  const loginMethod = normalise(user.loginMethod);
  return Boolean(
    ownerEmail &&
    (loginMethod === "google" || loginMethod === "email") &&
    normalise(user.email) === ownerEmail,
  );
}
