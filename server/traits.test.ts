import { describe, expect, it } from "vitest";
import {
  AFFECTIVE_TRAITS,
  PSYCHOMOTOR_TRAITS,
  buildTraitsRecord,
  normaliseTraitsPayload,
  sanitizeTraitRatings,
  summariseTraitsClass,
  traitAverage,
  traitsForPrint,
} from "../shared/traitsCore";

const full = (defs: readonly { key: string }[], value: number) =>
  Object.fromEntries(defs.map(d => [d.key, value]));

describe("affective and psychomotor traits", () => {
  it("keeps only known traits with whole ratings from 1 to 5", () => {
    expect(sanitizeTraitRatings({ punctuality: 5, honesty: 0, neatness: 6, cooperation: 3.5, unknown: 4 }, "affective"))
      .toEqual({ punctuality: 5 });
    expect(sanitizeTraitRatings({ handwriting: 4, punctuality: 5 }, "psychomotor")).toEqual({ handwriting: 4 });
  });

  it("averages rated traits only and never counts unrated as zero", () => {
    expect(traitAverage({ punctuality: 5, honesty: 3 })).toBe(4);
    expect(traitAverage({})).toBeNull();
  });

  it("marks a full record complete with remarks", () => {
    const record = buildTraitsRecord({
      studentId: 7, termId: 2, termLabel: "First Term",
      affective: full(AFFECTIVE_TRAITS, 5), psychomotor: full(PSYCHOMOTOR_TRAITS, 4),
    });
    expect(record.status).toBe("complete");
    expect(record.assessedCount).toBe(14);
    expect(record.affectiveRemark).toBe("Excellent.");
    expect(record.psychomotorRemark).toBe("Very good.");
  });

  it("marks partial records incomplete and prints unrated as not assessed", () => {
    const record = buildTraitsRecord({
      studentId: 7, termId: 2, termLabel: "First Term",
      affective: { punctuality: 2 }, psychomotor: {},
    });
    expect(record.status).toBe("incomplete");
    const print = traitsForPrint(record);
    expect(print.affective.find(r => r.key === "punctuality")?.rating).toBe(2);
    expect(print.affective.find(r => r.key === "honesty")?.rating).toBeNull();
    expect(print.psychomotorRemark).toBe("Not yet assessed.");
  });

  it("normalises legacy term label records and summarises a class", () => {
    const legacy = normaliseTraitsPayload({
      studentId: 9, termLabel: "First Term",
      affective: { punctuality: 5, neatness: 4 }, psychomotor: { handwriting: 4 },
    });
    expect(legacy?.termId).toBeNull();
    expect(legacy?.assessedCount).toBe(3);
    const complete = buildTraitsRecord({
      studentId: 10, termId: 2, termLabel: "First Term",
      affective: full(AFFECTIVE_TRAITS, 4), psychomotor: full(PSYCHOMOTOR_TRAITS, 4),
    });
    expect(summariseTraitsClass([9, 10, 11], [legacy!, complete]))
      .toEqual({ pupils: 3, complete: 1, incomplete: 1, missing: 1, completionRate: 33 });
  });
});
