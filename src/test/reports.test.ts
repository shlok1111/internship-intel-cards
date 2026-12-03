import { describe, expect, it } from "vitest";
import { REPORT_REASONS, reportBlocksCard, reportSchema } from "@/lib/cards";

describe("Card report rules", () => {
  const base = { card_key: "sample co a|analyst", reason: "Other" };
  it("accepts only the four requested reasons", () => {
    for (const reason of REPORT_REASONS) expect(reportSchema.safeParse({ ...base, reason }).success).toBe(true);
    expect(reportSchema.safeParse({ ...base, reason: "Spam" }).success).toBe(false);
  });
  it("allows no note or an empty note", () => {
    expect(reportSchema.safeParse(base).success).toBe(true);
    expect(reportSchema.safeParse({ ...base, note: "" }).success).toBe(true);
  });
  it("accepts 200 note characters and refuses 201", () => {
    expect(reportSchema.safeParse({ ...base, note: "x".repeat(200) }).success).toBe(true);
    expect(reportSchema.safeParse({ ...base, note: "x".repeat(201) }).success).toBe(false);
  });
  it("unreviewed Names a person reports hide cards", () => {
    expect(reportBlocksCard({ reason: "Names a person", reviewed: false })).toBe(true);
  });
  it("unreviewed Confidential work reports hide cards", () => {
    expect(reportBlocksCard({ reason: "Confidential work", reviewed: false })).toBe(true);
  });
  it("other unreviewed reports do not hide cards", () => {
    expect(reportBlocksCard({ reason: "Wrong or outdated", reviewed: false })).toBe(false);
    expect(reportBlocksCard({ reason: "Other", reviewed: false })).toBe(false);
  });
  it("reviewed privacy reports no longer hide cards", () => {
    expect(reportBlocksCard({ reason: "Names a person", reviewed: true })).toBe(false);
    expect(reportBlocksCard({ reason: "Confidential work", reviewed: true })).toBe(false);
  });
});