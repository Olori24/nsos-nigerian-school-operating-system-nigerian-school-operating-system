import { describe, expect, it } from "vitest";
import { friendlyErrorMessage } from "../client/src/lib/friendlyError";

describe("friendlyErrorMessage", () => {
  it("maps raw Zod JSON to its friendly message", () => {
    const raw = JSON.stringify([{ origin: "string", code: "too_big", maximum: 4000, path: ["request"], message: "Please shorten your request to 4,000 characters or fewer." }]);
    expect(friendlyErrorMessage(new Error(raw))).toBe("Please shorten your request to 4,000 characters or fewer.");
  });
  it("never surfaces unparseable JSON", () => {
    expect(friendlyErrorMessage(new Error("[{bad json"))).toBe("Something went wrong. Please try again.");
  });
});
