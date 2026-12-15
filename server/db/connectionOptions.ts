// Shared MySQL connection options derived from DATABASE_URL.
//
// Used by the application pool (server/db/core.ts), the staging database
// diagnostic and the gated staging migration runner so every path applies
// identical TLS behaviour: verified TLS (rejectUnauthorized) for every
// remote database, plain connections only for loopback development.

export function databaseConnectionOptions(uri: string) {
  const parsed = new URL(uri);
  if (parsed.protocol !== "mysql:") {
    throw new Error("DATABASE_URL must use the mysql:// protocol");
  }
  const isLocal = ["localhost", "127.0.0.1", "::1"].includes(parsed.hostname);
  return {
    host: parsed.hostname,
    port: parsed.port ? Number(parsed.port) : 3306,
    user: decodeURIComponent(parsed.username),
    password: decodeURIComponent(parsed.password),
    database: decodeURIComponent(parsed.pathname.slice(1)) || undefined,
    // Require verified TLS for every remote database.
    ssl: isLocal ? undefined : { rejectUnauthorized: true as const },
  };
}
