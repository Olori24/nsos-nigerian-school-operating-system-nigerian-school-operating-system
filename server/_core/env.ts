export const ENV = {
  appId: process.env.VITE_APP_ID ?? "",
  cookieSecret: process.env.JWT_SECRET ?? "",
  databaseUrl: process.env.DATABASE_URL ?? "",
  oAuthServerUrl: process.env.OAUTH_SERVER_URL ?? "",
  ownerOpenId: process.env.OWNER_OPEN_ID ?? "",
  // Standalone Google/email accounts have a random external openId, so the
  // platform owner is also recognised by verified email. Override with
  // OWNER_EMAIL when ownership changes; empty disables the email path.
  ownerEmail: process.env.OWNER_EMAIL ?? "bakande11@gmail.com",
  // Vercel Preview runs with NODE_ENV=production; enforce production-only
  // configuration only for actual Production deployments.
  isProduction: process.env.VERCEL === "1"
    ? process.env.VERCEL_ENV === "production"
    : process.env.NODE_ENV === "production",
  // Legacy Forge values remain only for reading objects until migration is complete.
  forgeApiUrl: process.env.BUILT_IN_FORGE_API_URL ?? "",
  forgeApiKey: process.env.BUILT_IN_FORGE_API_KEY ?? "",
  rapidfileSecretKey: process.env.RAPIDFILE_SECRET_KEY ?? "",
  googleClientId: process.env.GOOGLE_CLIENT_ID ?? "",
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
  resendApiKey: process.env.RESEND_API_KEY ?? "",
  authEmailFrom: process.env.AUTH_EMAIL_FROM ?? "",
  composioApiKey: process.env.COMPOSIO_API_KEY ?? "",
  composioUserId: process.env.COMPOSIO_USER_ID ?? "",
  composioConnectedAccountId: process.env.COMPOSIO_CONNECTED_ACCOUNT_ID ?? "",
  composioToolVersion: process.env.COMPOSIO_TOOL_VERSION ?? "",
};
