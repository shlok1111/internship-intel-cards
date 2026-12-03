import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ListChecks,
  Scale,
  Target,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import { getCard } from "@/lib/cards.functions";
import { dayMonthYear, firstTwoWeeks, prepSplit, topJudged } from "@/lib/cards";
import { Footer, OldNote, SampleTag, Written, isCardOld } from "@/components/Written";
import { SiteHeader } from "@/components/SiteHeader";
import { ReportCard } from "@/components/ReportCard";
import { NoCardPrompt } from "@/components/NoCardPrompt";

const cardQuery = (key: string) =>
  queryOptions({ queryKey: ["card", key], queryFn: () => getCard({ data: { key } }) });

export const Route = createFileRoute("/card/$key")({
  loader: ({ context, params }) => context.queryClient.ensureQueryData(cardQuery(params.key)),
  head: ({ loaderData }) => {
    const first = loaderData?.rows[0];
    const title = first
      ? `${first.company} · ${first.role} – Day Zero`
      : "Card under review – Day Zero";
    const description = loaderData?.underReview
      ? "This card is under review."
      : "Past interns' judged-on counts, first two weeks, and preparation for this company and role.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
        ...(!first ? [{ name: "robots", content: "noindex" }] : []),
      ],
    };
  },
  component: CardPage,
  errorComponent: () => <p className="p-6 text-center">This card didn't load. Please refresh.</p>,
  notFoundComponent: () => (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-4 pb-12">
        <h1 className="mt-8 text-xl font-bold">No card for this company and role yet</h1>
        <div className="mt-3">
          <NoCardPrompt />
        </div>
        <Link to="/" className="mt-4 inline-block text-sm font-medium text-primary underline">
          Back to all cards
        </Link>
      </main>
    </>
  ),
});

function Section({
  icon: Icon,
  title,
  hint,
  children,
}: {
  icon: LucideIcon;
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border bg-card p-5 shadow-xs">
      <div className="mb-4 flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent text-primary">
          <Icon className="size-5" aria-hidden />
        </span>
        <div>
          <h2 className="font-bold leading-tight">{title}</h2>
          {hint && <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

function CardPage() {
  const { key } = Route.useParams();
  const { data } = useSuspenseQuery(cardQuery(key));
  const rows = data.rows;
  const head = rows[0];
  const n = rows.length;
  const judged = topJudged(rows);
  const tasks = firstTwoWeeks(rows);
  const prep = prepSplit(rows);
  const answers = `${n} ${n === 1 ? "answer" : "answers"}`;
  const basedOn = n === 1 ? "Based on 1 intern's answer" : `Based on ${n} interns' answers`;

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

        {data.underReview && (
          <section className="mt-4 rounded-2xl border bg-card p-5 shadow-xs">
            <h1 className="text-xl font-bold">This card is under review</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Someone flagged it for naming a person or sharing confidential work. Our team is
              checking it, and it comes back as soon as it's cleared.
            </p>
          </section>
        )}
        {head && (
          <>
            <header className="mt-3 rounded-2xl border bg-card p-5 shadow-xs sm:p-6">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                  Fresh Intel Card
                </span>
                {rows.every((r) => r.is_sample) && <SampleTag />}
              </div>
              <h1 className="mt-2 text-3xl font-extrabold tracking-tight">{head.company}</h1>
              <p className="text-lg text-muted-foreground">{head.role}</p>
              <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="text-sm text-muted-foreground">{basedOn}</span>
                <span aria-hidden className="text-sm text-muted-foreground">
                  ·
                </span>
                <Written date={head.created_at} />
              </div>
              {data.ppoCounts && (
                <p className="mt-2 text-sm text-muted-foreground">
                  From: {data.ppoCounts.yes} who got a PPO · {data.ppoCounts.no} who didn't
                </p>
              )}
              {n === 1 && (
                <p className="mt-2 text-sm text-muted-foreground">
                  Only 1 intern so far – one person's view, not the company's rule.
                </p>
              )}
              {isCardOld(head.created_at) && <OldNote />}
            </header>

            <div className="mt-4 space-y-4">
              <Section
                icon={Target}
                title="What they were judged on"
                hint={`Top 3 · from ${answers}`}
              >
                <ul className="space-y-4">
                  {judged.map((j) => (
                    <li key={j.label} aria-label={j.text}>
                      <div className="flex items-baseline justify-between gap-3 text-sm">
                        <span className="font-semibold">{j.label}</span>
                        <span className="shrink-0 tabular-nums text-muted-foreground">
                          {j.count} of {n} {n === 1 ? "intern" : "interns"}
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-primary"
                          style={{ width: `${(j.count / n) * 100}%` }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              </Section>

              <Section
                icon={ListChecks}
                title="Their first 2 weeks"
                hint="What interns actually did – no names"
              >
                <ol className="space-y-3">
                  {tasks.map((t, i) => (
                    <li key={i} className="flex gap-3">
                      <span className="grid size-6 shrink-0 place-items-center rounded-full bg-accent text-xs font-bold text-primary">
                        {i + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-medium">{t.task}</p>
                        <p className="text-xs text-muted-foreground">{dayMonthYear(t.date)}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </Section>

              <Section
                icon={Scale}
                title="Prep: was it worth it?"
                hint="Used vs Not Used, as tagged by past interns"
              >
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl bg-accent p-3">
                    <h3 className="flex items-center gap-1.5 text-sm font-bold text-primary">
                      <CheckCircle2 className="size-4" aria-hidden /> Needed
                    </h3>
                    <ul className="mt-2 space-y-1.5 text-sm">
                      {prep.needed.map((p) => (
                        <li key={p.label} className="flex justify-between gap-2">
                          <span>{p.label}</span>
                          <span className="tabular-nums text-muted-foreground">({p.count})</span>
                        </li>
                      ))}
                      {!prep.needed.length && <li className="text-muted-foreground">—</li>}
                    </ul>
                  </div>
                  <div className="rounded-xl bg-muted p-3">
                    <h3 className="flex items-center gap-1.5 text-sm font-bold text-muted-foreground">
                      <XCircle className="size-4" aria-hidden /> Not needed
                    </h3>
                    <ul className="mt-2 space-y-1.5 text-sm">
                      {prep.notNeeded.map((p) => (
                        <li key={p.label} className="flex justify-between gap-2">
                          <span>{p.label}</span>
                          <span className="tabular-nums text-muted-foreground">({p.count})</span>
                        </li>
                      ))}
                      {!prep.notNeeded.length && <li className="text-muted-foreground">—</li>}
                    </ul>
                  </div>
                </div>
              </Section>
            </div>

            <Link
              to="/pulse"
              className="mt-6 flex items-center justify-between gap-3 rounded-2xl border border-primary/30 bg-card p-4 text-sm font-semibold text-primary transition hover:bg-accent"
            >
              Interned at {head.company}? Add your answers
              <ArrowRight className="size-4 shrink-0" aria-hidden />
            </Link>
            <ReportCard key={key} cardKey={key} />
          </>
        )}

        <Footer />
      </main>
    </>
  );
}
