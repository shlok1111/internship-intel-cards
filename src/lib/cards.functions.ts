import { createServerFn } from "@tanstack/react-start";
import { notFound } from "@tanstack/react-router";
import { z } from "zod";
import { cardKey, pulseSchema, reportSchema, reportBlocksCard, PRIVACY_REPORT_REASONS, tally, publicCardAnswers, type PulseRow } from "./cards";

export const listCards = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await (
    await import("@/integrations/supabase/client.server")
  ).supabaseAdmin
    .from("visible_pulse_answers")
    .select("card_key, company, role, judged_on, is_sample, created_at")
    .order("created_at", { ascending: false })
    .limit(2000);
  if (error) throw new Error("Could not load cards");
  const map = new Map<
    string,
    {
      key: string;
      company: string;
      role: string;
      newest: string;
      answers: number;
      sample: boolean;
      judged: string[][];
    }
  >();
  for (const raw of data) {
    if (!raw.card_key || !raw.company || !raw.role || !raw.created_at) continue;
    const r = { ...raw, card_key: raw.card_key, company: raw.company, role: raw.role, created_at: raw.created_at, is_sample: raw.is_sample ?? false };
    const e = map.get(r.card_key);
    if (e) {
      e.answers++;
      e.sample = e.sample && r.is_sample;
      e.judged.push(r.judged_on ?? []);
    } else
      map.set(r.card_key, {
        key: r.card_key,
        company: r.company,
        role: r.role,
        newest: r.created_at,
        answers: 1,
        sample: r.is_sample,
        judged: [r.judged_on ?? []],
      });
  }
  // Card preview: the 2 most-ticked "judged on" items (counts only, never who said it).
  return [...map.values()].map(({ judged, ...c }) => ({
    ...c,
    top: tally(judged)
      .slice(0, 2)
      .map((t) => t.label),
  }));
});

export const getCard = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ key: z.string().min(1).max(200) }).parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: reports, error: reportError } = await supabaseAdmin
      .from("card_reports")
      .select("reason, reviewed")
      .eq("card_key", data.key)
      .eq("reviewed", false)
      .in("reason", [...PRIVACY_REPORT_REASONS])
      .limit(1);
    if (reportError) throw new Error("Could not load card");
    if (reports.some(reportBlocksCard)) return { underReview: true as const, rows: [], ppoCounts: null };
    const { data: rows, error } = await supabaseAdmin
      .from("visible_pulse_answers")
      .select(
        "id, card_key, company, role, judged_on, first_two_weeks, prep_needed, prep_not_needed, is_sample, created_at, ppo",
      )
      .eq("card_key", data.key)
      .order("created_at", { ascending: false })
      .limit(2000);
    if (error) throw new Error("Could not load card");
    if (!rows.length) throw notFound();
    const answers = rows.map((r) => ({ ...r, card_key: r.card_key ?? "" })) as (PulseRow & { ppo: string | null })[];
    return { underReview: false as const, ...publicCardAnswers(answers) };
  });

export const submitReport = createServerFn({ method: "POST" })
  .inputValidator((d) => reportSchema.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: existing, error: lookupError } = await supabaseAdmin
      .from("pulse_answers").select("id").eq("card_key", data.card_key).limit(1);
    if (lookupError || !existing?.length) throw new Error("Could not report this card");
    const { error } = await supabaseAdmin.from("card_reports").insert({
      card_key: data.card_key, reason: data.reason, note: data.note || null,
    });
    if (error) throw new Error("Could not send report");
    return { ok: true };
  });

export const submitPulse = createServerFn({ method: "POST" })
  .inputValidator((d) => pulseSchema.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const key = cardKey(data.company, data.role);
    const existing = await supabaseAdmin
      .from("pulse_answers")
      .select("company, role")
      .eq("card_key", key)
      .limit(1);
    const first = existing.data?.[0];
    const { error } = await supabaseAdmin.from("pulse_answers").insert({
      company: first?.company ?? data.company,
      role: first?.role ?? data.role,
      judged_on: data.judged_on,
      first_two_weeks: data.first_two_weeks,
      prep_needed: data.prep_needed,
      prep_not_needed: data.prep_not_needed,
      ppo: data.ppo,
    });
    if (error) throw new Error("Could not save your answer");
    return { key };
  });
