import { describe, expect, it } from "vitest";
import { isEnzonicStagingHost, isNsosPlatformHost } from "./hostRouting";

describe("NSOS platform host routing", () => {
  it.each(["nsos.top", "www.nsos.top", "staging.nsos.top", "nsos.enzonic.dev", "nsosstaging.enzonic.dev", "localhost", "127.0.0.1", "nsos-preview-abc.vercel.app", "preview.manus.space", "preview.manus.computer"])(
    "routes %s through the NSOS application", host => expect(isNsosPlatformHost(host)).toBe(true),
  );

  it.each(["school.example.ng", "www.school.edu.ng", "custom-nsos-school.com", "vercel.app", "notvercel.app", "other.enzonic.dev", "enzonic.dev", "nsos.enzonic.dev.example.com", "notnsos.enzonic.dev"])(
    "keeps %s on the school custom-domain route", host => expect(isNsosPlatformHost(host)).toBe(false),
  );

  it.each(["nsosstaging.enzonic.dev", "enzonic.dev", "NSOSSTAGING.ENZONIC.DEV."])(
    "recognises Enzonic staging host %s for footer attribution", host => expect(isEnzonicStagingHost(host)).toBe(true),
  );

  it.each(["school.example.ng", "notenzonic.dev", "enzonic.dev.example.com", "nsos.top"])(
    "does not attribute non-Enzonic host %s", host => expect(isEnzonicStagingHost(host)).toBe(false),
  );

  it("normalizes case and a trailing DNS dot", () => {
    expect(isNsosPlatformHost("STAGING.NSOS.TOP.")).toBe(true);
  });
});
