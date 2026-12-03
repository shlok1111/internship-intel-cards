import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Plus, ShieldCheck } from "lucide-react";
import { submitPulse } from "@/lib/cards.functions";
import { JUDGED_CHOICES, pulseError } from "@/lib/cards";
import { SiteHeader } from "@/components/SiteHeader";

export const Route = createFileRoute("/pulse")({
  head: () => ({
    meta: [
      { title: "Senior Pulse – Day Zero" },
      { property: "og:title", content: "Senior Pulse – Day Zero" },
      {
        property: "og:description",
        content: "3 questions for seniors who just finished their SIP.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "description", content: "3 questions for seniors who just finished their SIP." },
    ],
  }),
  component: Pulse,
});

const PREP = ["Excel", "PowerPoint", "SQL", "Python", "FactSet", "Case frameworks"];

const input =
  "w-full rounded-lg border bg-background px-3 py-2.5 text-sm outline-hidden transition focus:border-primary focus:bg-card";

function Pulse() {
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [judged, setJudged] = useState<(typeof JUDGED_CHOICES)[number][]>([]);
  const [tasks, setTasks] = useState(["", "", ""]);
  const [prep, setPrep] = useState<Record<string, "needed" | "not" | undefined>>({});
  const [customPrep, setCustomPrep] = useState("");
  const [ppo, setPpo] = useState<"yes" | "no" | "unsaid">("unsaid");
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

  const toggleJudged = (j: (typeof JUDGED_CHOICES)[number]) =>
    setJudged((s) => (s.includes(j) ? s.filter((x) => x !== j) : [...s, j]));
  const prepItems = [...PREP, ...Object.keys(prep).filter((k) => !PREP.includes(k))];

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      company,
      role,
      judged_on: judged,
      first_two_weeks: tasks,
      prep_needed: Object.keys(prep).filter((k) => prep[k] === "needed"),
      prep_not_needed: Object.keys(prep).filter((k) => prep[k] === "not"),
      ppo,
    };
    const problem = pulseError(payload);
    setErr(problem);
    if (!problem) m.mutate({ data: payload });
  };

  const step =
    "grid size-7 shrink-0 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground";
  const box = "rounded-2xl border bg-card p-5 shadow-xs";

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-4 pb-12">
        <Link
          to="/"
          className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-primary"
        >
          <ArrowLeft className="size-4" aria-hidden /> All cards
        </Link>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight">Senior Pulse</h1>
        <p className="mt-1 text-muted-foreground">
          3 questions · about 3 minutes. Your answer appears on the card straight away, dated today.
        </p>
        <p className="mt-4 flex gap-2 rounded-xl border border-primary/20 bg-accent px-3 py-2.5 text-sm">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
          <span>
            <strong>Your answers are shown without your name.</strong> Don't write names, emails,
            roll numbers, client names or numbers, or any confidential work.
          </span>
        </p>

        <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
          <fieldset className={box}>
            <legend className="sr-only">Where did you intern?</legend>
            <p className="font-bold">Where did you intern?</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <label className="text-sm font-medium">
                Company
                <input
                  className={`${input} mt-1`}
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  maxLength={80}
                  placeholder="e.g. HUL"
                />
              </label>
              <label className="text-sm font-medium">
                Role
                <input
                  className={`${input} mt-1`}
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  maxLength={80}
                  placeholder="e.g. Marketing"
                />
              </label>
            </div>
          </fieldset>

          <fieldset className={box}>
            <legend className="sr-only">1. What were you judged on?</legend>
            <div className="flex items-start gap-3">
              <span className={step}>1</span>
              <div>
                <p className="font-bold">What were you judged on?</p>
                <p className="text-sm text-muted-foreground">Pick all that apply</p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {JUDGED_CHOICES.map((j) => {
                const on = judged.includes(j);
                return (
                  <button
                    type="button"
                    key={j}
                    onClick={() => toggleJudged(j)}
                    aria-pressed={on}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition ${on ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-primary/50"}`}
                  >
                    {on && <Check className="size-3.5" aria-hidden />}
                    {j}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset className={box}>
            <legend className="sr-only">2. What did you do in your first 2 weeks?</legend>
            <div className="flex items-start gap-3">
              <span className={step}>2</span>
              <div>
                <p className="font-bold">What did you actually do in your first 2 weeks?</p>
                <p className="text-sm text-muted-foreground">Up to 3 short tasks</p>
              </div>
            </div>
            <div className="mt-4 space-y-2">
              {tasks.map((t, i) => (
                <input
                  key={i}
                  className={input}
                  value={t}
                  maxLength={120}
                  aria-label={`Task ${i + 1}`}
                  placeholder={`Task ${i + 1}`}
                  onChange={(e) => setTasks(tasks.map((x, j) => (j === i ? e.target.value : x)))}
                />
              ))}
            </div>
          </fieldset>

          <fieldset className={box}>
            <legend className="sr-only">3. Which prep did you need, and which not?</legend>
            <div className="flex items-start gap-3">
              <span className={step}>3</span>
              <div>
                <p className="font-bold">Which prep did you use, and which was wasted?</p>
                <p className="text-sm text-muted-foreground">
                  Mark only what you actually prepared
                </p>
              </div>
            </div>
            <ul className="mt-4 divide-y">
              {prepItems.map((p) => (
                <li key={p} className="flex items-center justify-between gap-3 py-2">
                  <span className="min-w-0 text-sm font-medium">{p}</span>
                  <div className="flex shrink-0 rounded-lg border bg-muted p-0.5">
                    {(["needed", "not"] as const).map((v) => (
                      <button
                        type="button"
                        key={v}
                        aria-pressed={prep[p] === v}
                        onClick={() => setPrep({ ...prep, [p]: prep[p] === v ? undefined : v })}
                        className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${prep[p] === v ? (v === "needed" ? "bg-primary text-primary-foreground shadow-xs" : "bg-foreground text-background shadow-xs") : "text-muted-foreground hover:text-foreground"}`}
                      >
                        {v === "needed" ? "Needed" : "Not needed"}
                      </button>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex gap-2">
              <input
                className={input}
                value={customPrep}
                onChange={(e) => setCustomPrep(e.target.value)}
                maxLength={120}
                placeholder="Add your own prep item"
                aria-label="Add your own prep item"
              />
              <button
                type="button"
                className="inline-flex items-center gap-1 rounded-lg border bg-card px-3 text-sm font-medium hover:border-primary/50"
                onClick={() => {
                  const v = customPrep.trim();
                  if (v && !(v in prep) && !PREP.includes(v)) setPrep({ ...prep, [v]: "needed" });
                  setCustomPrep("");
                }}
              >
                <Plus className="size-4" aria-hidden /> Add
              </button>
            </div>
          </fieldset>

          <fieldset className={box}>
            <legend className="sr-only">Did you get a PPO?</legend>
            <p className="font-bold">
              Did you get a PPO?{" "}
              <span className="font-normal text-muted-foreground">(optional)</span>
            </p>
            <p className="text-sm text-muted-foreground">
              Shown only as a total on cards with 3 or more answers – never next to your answers.
            </p>
            <div className="mt-3 flex flex-wrap gap-4">
              {(
                [
                  ["yes", "Yes"],
                  ["no", "No"],
                  ["unsaid", "Prefer not to say"],
                ] as const
              ).map(([value, label]) => (
                <label key={value} className="flex items-center gap-2 text-sm">
                  <input
                    type="radio"
                    name="ppo"
                    value={value}
                    checked={ppo === value}
                    onChange={() => setPpo(value)}
                    className="size-4 accent-primary"
                  />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>

          {err && (
            <p
              role="alert"
              className="rounded-xl border border-foreground/30 bg-muted px-3 py-2.5 text-sm font-medium"
            >
              {err}
            </p>
          )}
          <button
            type="submit"
            disabled={m.isPending}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3.5 font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90 disabled:opacity-60"
          >
            {m.isPending ? (
              "Saving…"
            ) : (
              <>
                Submit my answers <ArrowRight className="size-4" aria-hidden />
              </>
            )}
          </button>
        </form>
      </main>
    </>
  );
}
