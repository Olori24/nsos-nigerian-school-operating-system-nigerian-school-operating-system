import { describe, expect, it } from "vitest";
import { DB_POOL_CONNECTION_LIMIT, DB_POOL_QUEUE_LIMIT, databasePoolOptions } from "./db";

describe("database pool resilience", () => {
  it("keeps each autoscaled application instance within a bounded, keepalive-enabled database pool", () => {
    expect(databasePoolOptions("mysql://user:password@database.example/nsos")).toEqual(expect.objectContaining({
      host: "database.example",
      port: 3306,
      user: "user",
      password: "password",
      database: "nsos",
      connectionLimit: DB_POOL_CONNECTION_LIMIT,
      maxIdle: DB_POOL_CONNECTION_LIMIT,
      idleTimeout: 60_000,
      queueLimit: DB_POOL_QUEUE_LIMIT,
      waitForConnections: true,
      enableKeepAlive: true,
      keepAliveInitialDelay: 0,
      ssl: { rejectUnauthorized: true },
    }));
    expect(DB_POOL_CONNECTION_LIMIT).toBeLessThanOrEqual(5);
    // Aggregate workspaces fan out into dozens of reads; the queue must
    // absorb that burst instead of failing with "Queue limit reached".
    expect(DB_POOL_QUEUE_LIMIT).toBeGreaterThanOrEqual(100);
    expect(DB_POOL_QUEUE_LIMIT).toBeLessThanOrEqual(500);
  });
});
