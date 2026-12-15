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


describe("safe database error diagnostics", () => {
  it("captures allowlisted driver metadata from nested causes", async () => {
    const { getSafeDatabaseErrorDiagnostics } = await import("./db");
    const error = Object.assign(new Error("do not log mysql://user:password@private-host/db"), {
      code: "WRAPPED_ERROR",
      cause: Object.assign(new Error("sensitive SQL and parameters"), {
        code: "ER_NO_SUCH_TABLE",
        errno: 1146,
        sqlState: "42S02",
        sqlMessage: "private query text",
      }),
    });

    const result = getSafeDatabaseErrorDiagnostics(error);
    expect(result).toEqual({
      errorName: "Error",
      errorCode: "WRAPPED_ERROR",
      errorChain: [
        { name: "Error", code: "WRAPPED_ERROR" },
        { name: "Error", code: "ER_NO_SUCH_TABLE", errno: 1146, sqlState: "42S02" },
      ],
    });
    expect(JSON.stringify(result)).not.toContain("password");
    expect(JSON.stringify(result)).not.toContain("private-host");
    expect(JSON.stringify(result)).not.toContain("private query");
    expect(JSON.stringify(result)).not.toContain("sensitive SQL");
  });

  it("ignores malformed and non-allowlisted error metadata", async () => {
    const { getSafeDatabaseErrorDiagnostics } = await import("./db");
    const error = Object.assign(new Error("secret"), {
      code: "ER_BAD_CODE\\nsecret",
      errno: "99999999",
      sqlState: "not-a-state",
    });
    expect(getSafeDatabaseErrorDiagnostics(error)).toEqual({
      errorName: "Error",
      errorCode: "UNKNOWN",
      errorChain: [{ name: "Error" }],
    });
  });
});
