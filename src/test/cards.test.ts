import { describe, expect, it } from "vitest";
import { firstTwoWeeks, prepSplit, pulseError, pulseSchema, publicCardAnswers, topJudged, writtenLabel, type PulseInput, type PulseRow } from "@/lib/cards";

const row = (p: Partial<PulseRow>): PulseRow => ({
  id: "x", card_key: "a|b", company: "A", role: "B", judged_on: [], first_two_weeks: [],
  prep_needed: [], prep_not_needed: [], is_sample: false, created_at: "2026-11-01T00:00:00Z", ...p,
});

describe("Fresh Intel Card rules", () => {
  it("story 1: top 3 judged-on with 'x of n' counts", () => {
    const rows = [
      row({ judged_on: ["Project delivery", "Excel", "Comms", "Ownership"] }),
      row({ judged_on: ["project delivery", "Excel", "Speed"] }),
    ];
    const t = topJudged(rows);
    expect(t).toHaveLength(3);
    expect(t.map((x) => x.count)).toEqual([2, 2, 1]);
  });
  it("story 2: first 2 weeks lists tasks from all answers", () => {
    const tasks = firstTwoWeeks([row({ first_two_weeks: ["A", "B"] }), row({ first_two_weeks: ["C"] })]);
    expect(tasks.map((t) => t.task).sort()).toEqual(["A", "B", "C"]);
    expect(tasks.every((t) => t.date)).toBe(true);
  });
  it("story 3: Excel needed (1), FactSet not needed (1)", () => {
    const p = prepSplit([row({ prep_needed: ["Excel"], prep_not_needed: ["FactSet"] })]);
    expect(p.needed).toEqual([{ label: "Excel", count: 1 }]);
    expect(p.notNeeded).toEqual([{ label: "FactSet", count: 1 }]);
  });
  it("story 4: OLD only when newest answer is over 12 months old", () => {
    const now = new Date("2026-12-02T00:00:00Z");
    expect(writtenLabel(new Date("2025-05-10T00:00:00Z"), now)).toEqual({ text: "Written May 2025", old: true });
    expect(writtenLabel(new Date("2026-06-10T00:00:00Z"), now)).toEqual({ text: "Written June 2026", old: false });
  });
  it("story 5: empty answer is refused and named", () => {
    const base: PulseInput = { company: "HUL", role: "Marketing", judged_on: ["Communication"], first_two_weeks: ["Y"], prep_needed: ["Excel"], prep_not_needed: [] };
    expect(pulseError(base)).toBeNull();
    expect(pulseError({ ...base, judged_on: [] })).toMatch(/Question 1/);
    expect(pulseError({ ...base, first_two_weeks: [] })).toMatch(/Question 2/);
    expect(pulseError({ ...base, prep_needed: [] })).toMatch(/Question 3/);
    expect(pulseError({ ...base, first_two_weeks: ["mail me at a@b.com"] })).toMatch(/emails/);
    expect(pulseError({ ...base, first_two_weeks: ["a", "b", "c", "d"] })).toMatch(/up to 3/);
    expect(pulseError({ ...base, judged_on: ["Charm" as "Other"] })).not.toBeNull();
  });
  const validPulse = { company: "A", role: "B", judged_on: ["Communication"], first_two_weeks: ["Prepared a report"], prep_needed: ["Excel"], prep_not_needed: [] };
  it("optional PPO defaults to unsaid", () => {
    expect(pulseSchema.parse(validPulse).ppo).toBe("unsaid");
  });
  it("PPO accepts only yes, no, or unsaid", () => {
    for (const ppo of ["yes", "no", "unsaid"]) expect(pulseSchema.parse({ ...validPulse, ppo }).ppo).toBe(ppo);
    expect(pulseSchema.safeParse({ ...validPulse, ppo: "maybe" }).success).toBe(false);
  });
  it("PPO totals count only Yes and No", () => {
    const responses = ["yes", "yes", "no", "unsaid", "unsaid", null];
    expect(publicCardAnswers(responses.map((ppo) => ({ ...row({}), ppo }))).ppoCounts).toEqual({ yes: 2, no: 1 });
  });
  it.each([
    { label: "no answers", responses: [] },
    { label: "three Prefer not to say answers", responses: ["unsaid", "unsaid", "unsaid"] },
    { label: "three unanswered PPO questions", responses: [null, null, null] },
    { label: "mixed omitted and Prefer not to say answers", responses: ["unsaid", null, "unsaid"] },
  ])("PPO totals are hidden when both counts are zero: $label", ({ responses }) => {
    expect(publicCardAnswers(responses.map((ppo) => ({ ...row({}), ppo }))).ppoCounts).toBeNull();
  });
  it("PPO totals stay hidden on cards with fewer than 3 answers", () => {
    expect(publicCardAnswers([{ ...row({}), ppo: "no" }]).ppoCounts).toBeNull();
    expect(publicCardAnswers(["yes", "no"].map((ppo) => ({ ...row({}), ppo }))).ppoCounts).toBeNull();
  });
  it("counts read '1 of 1 intern' on a one-answer card", () => {
    expect(topJudged([row({ judged_on: ["Communication"] })])[0]!.text).toBe("Communication – 1 of 1 intern");
  });
  it("public answers never expose individual PPO outcomes", () => {
    const answers = [
      row({ id: "answer-yes", first_two_weeks: ["Prepared a report"] }),
      row({ id: "answer-no", first_two_weeks: ["Cleaned a data sheet"] }),
      row({ id: "answer-unsaid", first_two_weeks: ["Joined team stand-ups"] }),
      row({ id: "answer-null", first_two_weeks: ["Got access to tools"] }),
    ];
    const outcomes = ["yes", "no", "unsaid", null];
    const result = publicCardAnswers(answers.map((answer, index) => ({ ...answer, ppo: outcomes[index] ?? null })));
    expect(result.ppoCounts).toEqual({ yes: 1, no: 1 });
    expect(result.rows).toEqual(answers);
    for (const answer of result.rows) expect(answer).not.toHaveProperty("ppo");
  });
});
