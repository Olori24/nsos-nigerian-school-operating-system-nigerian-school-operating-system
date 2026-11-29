import { describe, expect, it } from "vitest";
import { getDatabaseRuntimeConfigStatus } from "./db";

describe("database runtime configuration diagnostics", () => {
  it("reports a missing database URL without exposing configuration values", () => {
    expect(getDatabaseRuntimeConfigStatus(undefined)).toEqual({
      databaseUrlState: "missing",
      databaseUrlProtocol: "missing",
    });
  });

  it("reports only the protocol for a configured database URL", () => {
    const result = getDatabaseRuntimeConfigStatus("mysql://user:secret@db.example:3306/school");
    expect(result).toEqual({ databaseUrlState: "present", databaseUrlProtocol: "mysql" });
    expect(JSON.stringify(result)).not.toContain("secret");
    expect(JSON.stringify(result)).not.toContain("db.example");
  });

  it("classifies malformed URLs without logging their contents", () => {
    expect(getDatabaseRuntimeConfigStatus("not-a-valid-url")).toEqual({
      databaseUrlState: "present",
      databaseUrlProtocol: "invalid",
    });
  });
});
