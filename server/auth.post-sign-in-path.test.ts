import { describe, expect, it } from "vitest";
import { postSignInPath } from "./auth";

describe("post-sign-in redirect path", () => {
  it.each([
    "https://nsos.top",
    "https://www.nsos.top",
    "https://nsos.enzonic.dev",
    "https://nsosstaging.enzonic.dev",
    "http://localhost:3000",
  ])("sends %s sign-ins to the NSOS application", origin => {
    expect(postSignInPath(origin)).toBe("/app");
  });

  it.each([
    "https://school.example.ng",
    "https://other.enzonic.dev",
    "https://enzonic.dev",
  ])("keeps %s sign-ins on the school website root", origin => {
    expect(postSignInPath(origin)).toBe("/");
  });
});
