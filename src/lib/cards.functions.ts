import { createServerFn } from "@tanstack/react-start";
import { notFound } from "@tanstack/react-router";
import { z } from "zod";
import { cardKey, pulseSchema, tally, type PulseRow } from "./cards";

export const listCards = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await (
    await import("@/integrations/supabase/client.server")
  ).supabaseAdmin
    .from("pulse_answers")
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
    const r = { ...raw, card_key: raw.card_key ?? "" };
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
    const { data: rows, error } = await (
      await import("@/integrations/supabase/client.server")
    ).supabaseAdmin
      .from("pulse_answers")
      .select(
        "id, card_key, company, role, judged_on, first_two_weeks, prep_needed, prep_not_needed, is_sample, created_at",
      )
      .eq("card_key", data.key)
      .order("created_at", { ascending: false });
    if (error) throw new Error("Could not load card");
    if (!rows.length) throw notFound();
    return rows.map((r) => ({ ...r, card_key: r.card_key ?? "" })) as PulseRow[];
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
    });
    if (error) throw new Error("Could not save your answer");
    return { key };
  });
