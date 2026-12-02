import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { submitPulse } from "@/lib/cards.functions";
import { pulseError } from "@/lib/cards";

export const Route = createFileRoute("/pulse")({
  head: () => ({ meta: [{ title: "Senior Pulse – Day Zero" }, { name: "description", content: "3 questions for seniors who just finished their SIP." }] }),
  component: Pulse,
});

const JUDGED = ["Project delivery", "Excel modelling", "Presentation to leadership", "Structured problem solving", "Stakeholder management", "Ownership"];
const PREP = ["Excel", "PowerPoint", "SQL", "Python", "FactSet", "Case frameworks"];

const input = "w-full rounded-lg border bg-card px-3 py-2 text-sm outline-hidden focus:border-primary";

function Pulse() {
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [judged, setJudged] = useState<string[]>([]);
  const [customJudged, setCustomJudged] = useState("");
  const [tasks, setTasks] = useState(["", "", ""]);
  const [prep, setPrep] = useState<Record<string, "needed" | "not" | undefined>>({});
  const [customPrep, setCustomPrep] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const navigate = useNavigate();
  const qc = useQueryClient();
  const save = useServerFn(submitPulse);
  const m = useMutation({
    mutationFn: save,
    onSuccess: async (r) => {
      await qc.invalidateQueries({ queryKey: ["cards"] });
      await qc.invalidateQueries({ queryKey: ["card", r.key] });
      navigate({ to: "/card/$key", params: { key: r.key } });
    },
    onError: () => setErr("Couldn't save. Please try again."),
  });

  const toggleJudged = (j: string) =>
    setJudged((s) => (s.includes(j) ? s.filter((x) => x !== j) : s.length >= 5 ? s : [...s, j]));
  const prepItems = [...PREP, ...Object.keys(prep).filter((k) => !PREP.includes(k))];

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      company, role, judged_on: judged, first_two_weeks: tasks,
      prep_needed: Object.keys(prep).filter((k) => prep[k] === "needed"),
      prep_not_needed: Object.keys(prep).filter((k) => prep[k] === "not"),
    };
    const problem = pulseError(payload);
    setErr(problem);
    if (!problem) m.mutate({ data: payload });
  };

  return (
    <main className="mx-auto max-w-xl px-4 py-8">
      <Link to="/" className="text-sm text-primary">← All cards</Link>
      <h1 className="mt-2 text-2xl font-bold">Senior Pulse</h1>
      <p className="mt-1 text-muted-foreground">3 questions. Your answer appears on the card straight away, dated today.</p>
      <p className="mt-4 rounded-lg border bg-accent px-3 py-2 text-sm">
        Don't write names, emails, roll numbers, or anything confidential.
      </p>
      <form onSubmit={submit} className="mt-6 space-y-6" noValidate>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm font-medium">Company
            <input className={`${input} mt-1`} value={company} onChange={(e) => setCompany(e.target.value)} maxLength={80} placeholder="e.g. HUL" />
          </label>
          <label className="text-sm font-medium">Role
            <input className={`${input} mt-1`} value={role} onChange={(e) => setRole(e.target.value)} maxLength={80} placeholder="e.g. Marketing" />
          </label>
        </div>

        <fieldset>
          <legend className="font-semibold">1. What were you judged on? <span className="text-sm font-normal text-muted-foreground">(up to 5)</span></legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {[...JUDGED, ...judged.filter((j) => !JUDGED.includes(j))].map((j) => (
              <button type="button" key={j} onClick={() => toggleJudged(j)} aria-pressed={judged.includes(j)}
                className={`rounded-full border px-3 py-1 text-sm ${judged.includes(j) ? "border-primary bg-primary text-primary-foreground" : "bg-card"}`}>
                {j}
              </button>
            ))}
          </div>
          <div className="mt-2 flex gap-2">
            <input className={input} value={customJudged} onChange={(e) => setCustomJudged(e.target.value)} maxLength={120} placeholder="Add your own" aria-label="Add your own judged-on item" />
            <button type="button" className="rounded-lg border px-3 text-sm" onClick={() => { const v = customJudged.trim(); if (v && !judged.includes(v) && judged.length < 5) setJudged([...judged, v]); setCustomJudged(""); }}>Add</button>
          </div>
        </fieldset>

        <fieldset>
          <legend className="font-semibold">2. What did you do in your first 2 weeks?</legend>
          <div className="mt-2 space-y-2">
            {tasks.map((t, i) => (
              <input key={i} className={input} value={t} maxLength={120} aria-label={`Task ${i + 1}`} placeholder={`Task ${i + 1}`}
                onChange={(e) => setTasks(tasks.map((x, j) => (j === i ? e.target.value : x)))} />
            ))}
            {tasks.length < 5 && <button type="button" className="text-sm text-primary" onClick={() => setTasks([...tasks, ""])}>+ Add a task</button>}
          </div>
        </fieldset>

        <fieldset>
          <legend className="font-semibold">3. Which prep did you need, and which not?</legend>
          <ul className="mt-2 space-y-2">
            {prepItems.map((p) => (
              <li key={p} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
                <span className="text-sm">{p}</span>
                <div className="flex gap-1">
                  {(["needed", "not"] as const).map((v) => (
                    <button type="button" key={v} aria-pressed={prep[p] === v}
                      onClick={() => setPrep({ ...prep, [p]: prep[p] === v ? undefined : v })}
                      className={`rounded-md border px-2 py-1 text-xs ${prep[p] === v ? "border-primary bg-primary text-primary-foreground" : "bg-card"}`}>
                      {v === "needed" ? "Needed" : "Not needed"}
                    </button>
                  ))}
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-2 flex gap-2">
            <input className={input} value={customPrep} onChange={(e) => setCustomPrep(e.target.value)} maxLength={120} placeholder="Add your own prep item" aria-label="Add your own prep item" />
            <button type="button" className="rounded-lg border px-3 text-sm" onClick={() => { const v = customPrep.trim(); if (v && !(v in prep) && !PREP.includes(v)) setPrep({ ...prep, [v]: "needed" }); setCustomPrep(""); }}>Add</button>
          </div>
        </fieldset>

        {err && <p role="alert" className="rounded-lg border border-foreground/30 bg-muted px-3 py-2 text-sm font-medium">{err}</p>}
        <button type="submit" disabled={m.isPending} className="w-full rounded-lg bg-primary px-4 py-3 font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-60">
          {m.isPending ? "Saving…" : "Submit"}
        </button>
      </form>
    </main>
  );
}
