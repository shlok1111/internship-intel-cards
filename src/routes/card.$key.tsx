import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { getCard } from "@/lib/cards.functions";
import { dayMonthYear, firstTwoWeeks, prepSplit, topJudged } from "@/lib/cards";
import { Footer, Written } from "@/components/Written";

const cardQuery = (key: string) =>
  queryOptions({ queryKey: ["card", key], queryFn: () => getCard({ data: { key } }) });

export const Route = createFileRoute("/card/$key")({
  loader: ({ context, params }) => context.queryClient.ensureQueryData(cardQuery(params.key)),
  head: ({ loaderData }) => ({
    meta: loaderData?.[0]
      ? [{ title: `${loaderData[0].company} · ${loaderData[0].role} – Day Zero` }]
      : [{ title: "Card – Day Zero" }, { name: "robots", content: "noindex" }],
  }),
  component: CardPage,
  errorComponent: () => <p className="p-6 text-center">This card didn't load. Please refresh.</p>,
  notFoundComponent: () => (
    <div className="p-6 text-center">
      <p>No card for this company and role yet.</p>
      <Link to="/" className="mt-2 inline-block text-primary underline">Back to all cards</Link>
    </div>
  ),
});

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border bg-card p-4 shadow-xs">
      <h2 className="mb-3 font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function CardPage() {
  const { key } = Route.useParams();
  const { data: rows } = useSuspenseQuery(cardQuery(key));
  const head = rows[0]!;
  const judged = topJudged(rows);
  const tasks = firstTwoWeeks(rows);
  const prep = prepSplit(rows);

  return (
    <main className="mx-auto max-w-xl px-4 py-8">
      <Link to="/" className="text-sm text-primary">← All cards</Link>
      <h1 className="mt-2 flex flex-wrap items-center gap-2 text-2xl font-bold">
        {head.company} · {head.role}
        {rows.every((r) => r.is_sample) && <span className="rounded bg-muted px-1.5 py-0.5 text-xs font-semibold tracking-wide text-muted-foreground">SAMPLE</span>}
      </h1>
      <div className="mt-1">
        <Written date={head.created_at} />
        <span className="text-sm text-muted-foreground"> · {rows.length} {rows.length === 1 ? "answer" : "answers"}</span>
      </div>
      <div className="mt-6 space-y-4">
        <Section title="Judged on">
          <ul className="space-y-2">
            {judged.map((j) => (
              <li key={j.label} className="flex items-center justify-between gap-3 rounded-lg bg-accent px-3 py-2">
                <span className="min-w-0 font-medium">{j.label}</span>
                <span className="shrink-0 text-sm text-muted-foreground">{j.count} of {rows.length}</span>
              </li>
            ))}
          </ul>
        </Section>
        <Section title="First 2 weeks">
          <ul className="space-y-2">
            {tasks.map((t, i) => (
              <li key={i} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 border-b pb-2 last:border-0">
                <span>{t.task}</span>
                <span className="text-xs text-muted-foreground">{dayMonthYear(t.date)}</span>
              </li>
            ))}
          </ul>
        </Section>
        <Section title="Used vs Not Used">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <h3 className="mb-2 text-sm font-semibold text-primary">Needed</h3>
              <ul className="space-y-1 text-sm">
                {prep.needed.map((p) => <li key={p.label}>{p.label} ({p.count})</li>)}
                {!prep.needed.length && <li className="text-muted-foreground">—</li>}
              </ul>
            </div>
            <div>
              <h3 className="mb-2 text-sm font-semibold text-muted-foreground">Not needed</h3>
              <ul className="space-y-1 text-sm">
                {prep.notNeeded.map((p) => <li key={p.label}>{p.label} ({p.count})</li>)}
                {!prep.notNeeded.length && <li className="text-muted-foreground">—</li>}
              </ul>
            </div>
          </div>
        </Section>
      </div>
      <Footer />
    </main>
  );
}
