import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, ListChecks, Scale, Target } from "lucide-react";
import { listCards } from "@/lib/cards.functions";
import { Footer, SampleTag, Written } from "@/components/Written";
import { SiteHeader } from "@/components/SiteHeader";
import { NoCardPrompt } from "@/components/NoCardPrompt";
import { groupCardsByCompany } from "@/lib/cards";

const cardsQuery = queryOptions({ queryKey: ["cards"], queryFn: () => listCards() });

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Day Zero – Fresh Intel Cards" },
      { property: "og:title", content: "Day Zero – Fresh Intel Cards" },
      {
        property: "og:description",
        content: "Know what your company will judge you on, from interns who were just there.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      {
        name: "description",
        content: "Know what your company will judge you on, from interns who were just there.",
      },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(cardsQuery),
  component: Home,
  errorComponent: () => <p className="p-6 text-center">Cards didn't load. Please refresh.</p>,
  notFoundComponent: () => (
    <div className="mx-auto max-w-2xl p-6">
      <NoCardPrompt />
    </div>
  ),
});

const ON_EVERY_CARD = [
  {
    icon: Target,
    title: "What they were judged on",
    text: "The top 3, with how many interns said it",
  },
  {
    icon: ListChecks,
    title: "Their first 2 weeks",
    text: "The real tasks – not the job description",
  },
  { icon: Scale, title: "Prep: was it worth it?", text: "What was needed, and what was wasted" },
];

function Home() {
  const { data } = useSuspenseQuery(cardsQuery);
  const companies = groupCardsByCompany(data);
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-4 pb-12">
        <section className="pt-8 sm:pt-12">
          <p className="inline-flex rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
            For first-years with a summer internship offer
          </p>
          <h1 className="mt-4 text-[2rem] leading-[1.15] font-extrabold tracking-tight sm:text-5xl">
            Know what your company will judge you on –{" "}
            <span className="text-primary">before day one.</span>
          </h1>
          <p className="mt-4 text-base text-muted-foreground sm:text-lg">
            Fresh Intel Cards are written by seniors who just finished their internship at the same
            company and role.
          </p>
          <a
            href="#cards"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90"
          >
            Find your company <ArrowRight className="size-4" aria-hidden />
          </a>
        </section>

        <section className="mt-10">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            On every card
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            {ON_EVERY_CARD.map(({ icon: Icon, title, text }) => (
              <div
                key={title}
                className="flex items-start gap-3 rounded-2xl border bg-card p-4 shadow-xs sm:block"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent text-primary">
                  <Icon className="size-5" aria-hidden />
                </span>
                <div>
                  <p className="text-sm font-bold sm:mt-3">{title}</p>
                  <p className="mt-0.5 text-sm text-muted-foreground">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="cards" className="mt-12 scroll-mt-20">
          <div className="flex items-baseline justify-between">
            <h2 className="text-xl font-extrabold tracking-tight">Cards</h2>
            <span className="text-sm text-muted-foreground">
              {companies.length} {companies.length === 1 ? "company" : "companies"}
            </span>
          </div>

          <p className="mt-2 text-sm text-muted-foreground">
            Cards come from seniors who chose to share – not every company is here yet.
          </p>

          {data.length === 0 ? (
            <p className="mt-4 rounded-2xl border border-dashed bg-card p-6 text-center text-sm text-muted-foreground">
              No cards yet. Seniors add them after their internship.
            </p>
          ) : (
            <ul className="mt-5 space-y-6">
              {companies.map((company) => (
                <li key={company.key}>
                  <h3 className="mb-2 font-bold">{company.company}</h3>
                  <ul className="divide-y border-y">
                    {company.roles.map((c) => (
                      <li key={c.key}>
                        <Link
                          to="/card/$key"
                          params={{ key: c.key }}
                          className="group flex min-h-14 items-center gap-3 py-3 transition hover:bg-accent"
                        >
                          <div className="min-w-0 flex-1 text-sm">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold">{c.role}</span>
                              {c.sample && <SampleTag />}
                            </div>
                            <div className="mt-0.5 flex flex-wrap items-center gap-x-2">
                              <Written date={c.newest} />
                              <span className="text-muted-foreground">
                                · {c.answers} {c.answers === 1 ? "answer" : "answers"}
                              </span>
                            </div>
                            {c.top.length > 0 && (
                              <div className="mt-2 flex flex-wrap gap-1.5">
                                {c.top.map((t) => (
                                  <span
                                    key={t}
                                    className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-medium text-accent-foreground"
                                  >
                                    {t}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                          <ArrowRight
                            className="size-5 shrink-0 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-primary"
                            aria-hidden
                          />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-6">
            <NoCardPrompt />
          </div>
        </section>

        <section className="mt-12 rounded-2xl bg-primary p-6 text-primary-foreground">
          <p className="text-lg font-bold">Just finished your summer internship?</p>
          <p className="mt-1 text-sm opacity-90">
            Answer 3 questions in about 3 minutes, so next year's interns don't start from zero.
            Your answers are shown without your name.
          </p>
          <Link
            to="/pulse"
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary-foreground px-4 py-2.5 text-sm font-semibold text-primary transition hover:opacity-90"
          >
            Add your answers <ArrowRight className="size-4" aria-hidden />
          </Link>
        </section>

        <Footer />
      </main>
    </>
  );
}
