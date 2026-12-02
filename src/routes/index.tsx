import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { listCards } from "@/lib/cards.functions";
import { Footer, Written } from "@/components/Written";

const cardsQuery = queryOptions({ queryKey: ["cards"], queryFn: () => listCards() });

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Day Zero – Fresh Intel Cards" },
      { name: "description", content: "Know what your company will judge you on, from interns who were just there." },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(cardsQuery),
  component: Home,
  errorComponent: () => <p className="p-6 text-center">Cards didn't load. Please refresh.</p>,
  notFoundComponent: () => <p className="p-6 text-center">Not found.</p>,
});

function Home() {
  const { data } = useSuspenseQuery(cardsQuery);
  return (
    <main className="mx-auto max-w-xl px-4 py-8">
      <p className="text-sm font-semibold uppercase tracking-wide text-primary">Day Zero</p>
      <h1 className="mt-1 text-3xl font-bold">Know what your company will judge you on</h1>
      <p className="mt-2 text-muted-foreground">
        Fresh Intel Cards, written by seniors who just finished their summer internship.
      </p>
      <Link
        to="/pulse"
        className="mt-5 inline-flex rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
      >
        Finished your SIP? Add to Senior Pulse
      </Link>
      <ul className="mt-8 space-y-3">
        {data.map((c) => (
          <li key={c.key}>
            <Link
              to="/card/$key"
              params={{ key: c.key }}
              className="block rounded-xl border bg-card p-4 shadow-xs transition hover:border-primary"
            >
              <div className="flex items-center gap-2">
                <span className="min-w-0 truncate font-semibold">{c.company} · {c.role}</span>
                {c.sample && <span className="rounded bg-muted px-1.5 py-0.5 text-xs font-semibold tracking-wide text-muted-foreground">SAMPLE</span>}
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-x-2">
                <Written date={c.newest} />
                <span className="text-sm text-muted-foreground">
                  · {c.answers} {c.answers === 1 ? "answer" : "answers"}
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
      <Footer />
    </main>
  );
}
