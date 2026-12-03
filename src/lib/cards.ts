import { z } from "zod";

export type PulseRow = {
  id: string;
  card_key: string;
  company: string;
  role: string;
  judged_on: string[];
  first_two_weeks: string[];
  prep_needed: string[];
  prep_not_needed: string[];
  is_sample: boolean;
  created_at: string;
};

export const JUDGED_CHOICES = [
  "Project delivery", "Communication", "Meeting deadlines", "Visibility / speaking up",
  "Problem-solving", "Relationship with manager", "Tools / technical skills", "Other",
] as const;

/** Must match the database's generated card_key: lower(trim(company)) | lower(trim(role)). */
export const cardKey = (company: string, role: string) =>
  `${company.trim().toLowerCase()}|${role.trim().toLowerCase()}`;

/** Group visible card summaries only, retaining newest-first company and role order. */
export function groupCardsByCompany<T extends { company: string; newest: string }>(cards: T[]) {
  const groups = new Map<string, { key: string; company: string; roles: T[] }>();
  for (const card of [...cards].sort((a, b) => b.newest.localeCompare(a.newest))) {
    const key = card.company.trim().toLowerCase();
    const group = groups.get(key);
    if (group) group.roles.push(card);
    else groups.set(key, { key, company: card.company, roles: [card] });
  }
  return [...groups.values()];
}

const norm = (s: string) => s.trim().toLowerCase();

/** Tally items across answers, keeping the first spelling seen. Sorted by count desc. */
export function tally(lists: string[][]): { label: string; count: number }[] {
  const map = new Map<string, { label: string; count: number }>();
  for (const list of lists) {
    const seen = new Set<string>();
    for (const raw of list) {
      const k = norm(raw);
      if (!k || seen.has(k)) continue;
      seen.add(k);
      const e = map.get(k);
      if (e) e.count++;
      else map.set(k, { label: raw.trim(), count: 1 });
    }
  }
  return [...map.values()].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}

/** Story 1: top 3 judged-on items with intern counts. */
export function topJudged(rows: PulseRow[]) {
  const total = rows.length;
  return tally(rows.map((r) => r.judged_on))
    .slice(0, 3)
    .map((t) => ({ ...t, text: `${t.label} – ${t.count} of ${total} ${total === 1 ? "intern" : "interns"}` }));
}

/** PPO totals only appear once a card has this many answers, so no single intern's outcome can be read off a small card. */
export const MIN_ANSWERS_FOR_PPO_TOTALS = 3;

/** Strip individual PPO outcomes before returning card answers to visitors. */
export function publicCardAnswers(rows: (PulseRow & { ppo: string | null })[]) {
  const yes = rows.filter((r) => r.ppo === "yes").length;
  const no = rows.filter((r) => r.ppo === "no").length;
  const enough = rows.length >= MIN_ANSWERS_FOR_PPO_TOTALS;
  return {
    rows: rows.map(({ ppo: _ppo, ...answer }) => answer),
    ppoCounts: enough && yes + no > 0 ? { yes, no } : null,
  };
}

/** Story 2: every first-2-weeks task with the date of its answer, newest first. */
export function firstTwoWeeks(rows: PulseRow[]) {
  return [...rows]
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .flatMap((r) => r.first_two_weeks.map((task) => ({ task, date: r.created_at })));
}

/** Story 3: needed / not needed with counts. */
export function prepSplit(rows: PulseRow[]) {
  return {
    needed: tally(rows.map((r) => r.prep_needed)),
    notNeeded: tally(rows.map((r) => r.prep_not_needed)),
  };
}

/** Story 4: OLD when the newest answer is more than 12 months old. */
export function isOld(newest: Date, now: Date = new Date()) {
  const cutoff = new Date(now);
  cutoff.setMonth(cutoff.getMonth() - 12);
  return newest.getTime() < cutoff.getTime();
}

export const monthYear = (d: Date) =>
  d.toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });

export const dayMonthYear = (d: string) =>
  new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export function writtenLabel(newest: Date, now: Date = new Date()) {
  return { text: `Written ${monthYear(newest)}`, old: isOld(newest, now) };
}

// Story 5: form validation
const banned = /[^\s@]+@[^\s@]+\.[^\s@]+|\b\d{2}[A-Za-z]{2,4}\d{2,4}\b|\b\d{7,}\b/;
const safeText = (max: number) =>
  z
    .string()
    .trim()
    .min(1)
    .max(max)
    .refine((s) => !banned.test(s), "Please remove emails, roll numbers or phone numbers.");

const list = (field: string, max: number) =>
  z
    .array(z.string().trim().max(120))
    .transform((a) => a.filter(Boolean))
    .pipe(z.array(safeText(120)).min(1, `${field} is empty.`).max(max, `${field}: up to ${max} items.`));

export const pulseSchema = z
  .object({
    company: safeText(80),
    role: safeText(80),
    judged_on: z
      .array(z.enum(JUDGED_CHOICES))
      .min(1, "Question 1 (What were you judged on?) is empty.")
      .max(JUDGED_CHOICES.length)
      .transform((a) => [...new Set(a)]),
    first_two_weeks: list("Question 2 (What did you do in your first 2 weeks?)", 3),
    prep_needed: z.array(z.string().trim().max(120)).transform((a) => a.filter(Boolean)).pipe(z.array(safeText(120)).max(10)),
    prep_not_needed: z.array(z.string().trim().max(120)).transform((a) => a.filter(Boolean)).pipe(z.array(safeText(120)).max(10)),
    ppo: z.enum(["yes", "no", "unsaid"]).default("unsaid"),
  })
  .superRefine((v, ctx) => {
    if (v.prep_needed.length + v.prep_not_needed.length === 0)
      ctx.addIssue({ code: "custom", path: ["prep"], message: "Question 3 (Which prep did you need?) is empty." });
  });

export type PulseInput = z.input<typeof pulseSchema>;

export const REPORT_REASONS = ["Wrong or outdated", "Names a person", "Confidential work", "Other"] as const;
export const PRIVACY_REPORT_REASONS = ["Names a person", "Confidential work"] as const;

export const reportSchema = z.object({
  card_key: z.string().trim().min(1).max(200),
  reason: z.enum(REPORT_REASONS),
  note: z.string().max(200).trim().refine((s) => !banned.test(s), "Please remove emails, roll numbers or phone numbers.").optional(),
});

export function reportBlocksCard(report: { reason: string; reviewed: boolean }) {
  return !report.reviewed && PRIVACY_REPORT_REASONS.some((reason) => reason === report.reason);
}

/** Returns a plain message naming the first problem, or null if valid. */
export function pulseError(input: PulseInput): string | null {
  const r = pulseSchema.safeParse(input);
  if (r.success) return null;
  const i = r.error.issues[0];
  if (!i) return "Please check your answers.";
  const p = String(i.path[0] ?? "");
  if (p === "company") return i.code === "too_small" ? "Company is empty." : `Company: ${i.message}`;
  if (p === "role") return i.code === "too_small" ? "Role is empty." : `Role: ${i.message}`;
  if (i.code === "too_small" && p === "judged_on") return "Question 1 (What were you judged on?) is empty.";
  if (i.code === "too_small" && p === "first_two_weeks") return "Question 2 (What did you do in your first 2 weeks?) is empty.";
  return i.message;
}
