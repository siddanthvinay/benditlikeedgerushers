import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight, Github, Linkedin } from "lucide-react";
import type { ReactNode } from "react";
import { BendChart } from "@/components/site/BendChart";
import bendDiagram from "@/assets/bend-diagram.png";
import rushPaths from "@/assets/rush-paths.gif";
import { Leaderboard } from "@/components/site/Leaderboard";
import { Scorecard } from "@/components/site/Scorecard";
import { DEFAULT_DIR, DEFAULT_SORT, isSortKey, type SortDir, type SortKey } from "@/lib/data";

const TITLE = "Bend It Like Edge Rushers";
const DESCRIPTION =
  "An NFL Big Data Bowl 2027 project that measures bend on 12,519 pass rushes by 43 edge rushers and tests which Combine drills predict it.";

const WRITEUP_URL = "https://www.kaggle.com/competitions/nfl-big-data-bowl-2027";
const CODE_URL = "https://www.kaggle.com/code/siddgoat/bend-it-like-edge-rushers";
const GITHUB_URL = "https://github.com/siddanthvinay";
const LINKEDIN_URL = "https://www.linkedin.com/in/siddanthvinay/";

type LeaderboardSearch = { q?: string; sort?: SortKey; dir?: SortDir };

function buildSearch(q: string, sort: SortKey, dir: SortDir): LeaderboardSearch {
  const next: LeaderboardSearch = {};
  if (q) next.q = q;
  if (sort !== DEFAULT_SORT || dir !== DEFAULT_DIR) {
    next.sort = sort;
    next.dir = dir;
  }
  return next;
}

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): LeaderboardSearch => {
    const next: LeaderboardSearch = {};
    const q = search["q"];
    const sort = search["sort"];
    const dir = search["dir"];
    if (typeof q === "string" && q) next.q = q;
    if (isSortKey(sort)) next.sort = sort;
    if (dir === "asc" || dir === "desc") next.dir = dir;
    return next;
  },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const NAV_LINKS = [
  { href: "#bend", label: "What is bend?" },
  { href: "#leaderboard", label: "Leaderboard" },
  { href: "#results", label: "Does it matter?" },
  { href: "#scorecard", label: "Combine" },
  { href: "#takeaways", label: "Takeaways" },
];

const HERO_STATS = [
  { value: "12,519", label: "rushes" },
  { value: "43", label: "edge rushers" },
  { value: "2023 to 2025", label: "seasons" },
];

const TAKEAWAYS = [
  {
    title: "Weigh the 10-yard split more.",
    body: "Along with weight, it was the best Combine predictor of game bend, even after accounting for draft slot.",
  },
  {
    title: "Keep the hoop drill.",
    body: "It may test things I did not measure, like balance and staying low. Teams could also try the curve drill: sprint 7 yards, then bend 50 degrees around a 3.5-yard circle. It is only an idea until someone runs it.",
  },
  {
    title: "Use bend to describe how an edge rushes.",
    body: "It does not replace pressure rate, which predicted later pressure at least as well. Pair bend with film.",
  },
];

function Section({
  id,
  eyebrow,
  title,
  children,
}: {
  id: string;
  eyebrow: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-28 py-16 sm:py-24">
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          <span className="h-0.5 w-8 rounded-full bg-orange" aria-hidden="true" />
          {eyebrow}
        </p>
        <h2 id={`${id}-title`} className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
          {title}
        </h2>
        <div className="mt-8 sm:mt-10">{children}</div>
      </div>
    </section>
  );
}

function SiteNav() {
  return (
    <header className="sticky top-0 z-40 border-b bg-card/90 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-1 px-5 py-2.5 sm:px-8 md:flex-row md:items-center md:justify-between md:py-3">
        <a href="#top" className="shrink-0 text-base font-bold tracking-tight">
          Bend It Like <span className="text-blue">Edge Rushers</span>
        </a>
        <nav aria-label="Sections" className="-mx-5 overflow-x-auto px-5 md:mx-0 md:px-0">
          <ul className="flex w-max gap-1 text-sm font-medium">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="block whitespace-nowrap rounded-full px-3 py-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section id="top" className="scroll-mt-28 bg-primary text-primary-foreground">
      <div className="mx-auto w-full max-w-6xl px-5 pb-48 pt-14 sm:px-8 sm:pb-32 sm:pt-20">
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-14">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange sm:text-sm">
              NFL Big Data Bowl 2027 · University Track
            </p>
            <h1 className="mt-4 text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
              Bend It Like Edge Rushers
            </h1>
            <p className="mt-5 text-xl text-primary-foreground/80 sm:text-2xl">
              The Edge-ometry of Turning the Corner
            </p>
          </div>
          <figure>
            <div className="overflow-hidden rounded-2xl bg-white p-3 shadow-card ring-1 ring-primary-foreground/15 sm:p-4">
              <img
                src={rushPaths}
                alt="Animated rush paths of Laiatu Latu and Tavius Robinson. Latu turns harder and holds his speed."
                width={969}
                height={867}
                className="h-auto w-full"
              />
            </div>
            <figcaption className="mt-3 text-sm text-primary-foreground/70">
              Laiatu Latu turns harder and holds his speed. Tavius Robinson slows down. Darker blue means more
              sideways force.
            </figcaption>
            <a
              href="https://www.nfl.com/videos/latu-bends-the-edge-for-a-forced-fumble-on-goff-recovered-by-montgomery"
              target="_blank"
              rel="noreferrer"
              className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-primary-foreground underline-offset-4 hover:underline"
            >
              Watch Latu bend the edge on NFL.com
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
          </figure>
        </div>
      </div>
      <div className="bg-background">
        <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
          <dl className="grid -translate-y-1/2 grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-5">
            {HERO_STATS.map((stat) => (
              <div
                key={stat.label}
                className="flex flex-col-reverse rounded-2xl border bg-card px-6 py-5 text-card-foreground shadow-card"
              >
                <dt className="mt-1 text-sm font-medium text-muted-foreground">{stat.label}</dt>
                <dd className="text-3xl font-bold tracking-tight sm:text-4xl">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

function Index() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const query = search.q ?? "";
  const sort = search.sort ?? DEFAULT_SORT;
  const dir = search.dir ?? DEFAULT_DIR;

  const update = (nextQuery: string, nextSort: SortKey, nextDir: SortDir) => {
    void navigate({
      to: ".",
      search: buildSearch(nextQuery, nextSort, nextDir),
      replace: true,
      resetScroll: false,
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <SiteNav />
      <main>
        <Hero />

        <Section id="bend" eyebrow="The idea" title="What is bend?">
          <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
            <p className="text-lg leading-relaxed text-foreground/85">
              Scouts call it bend: dipping the shoulder, leaning, and turning the corner without losing speed.
              To run a curve, a player has to push sideways into the ground. The faster he goes and the tighter
              he turns, the harder he pushes. In physics, that sideways force is speed squared divided by the
              radius of the turn (<span className="whitespace-nowrap font-semibold text-foreground">v² ÷ r</span>).
              I measured it every 0.1 seconds on every rush using NFL tracking data.
            </p>
            <figure className="rounded-2xl border bg-card p-4 shadow-card sm:p-6">
              <img
                src={bendDiagram}
                alt="An edge starts behind the line of scrimmage, runs upfield past the offensive tackle and curves toward the quarterback. At one point on the curve, an arrow shows his speed (v), a line to the center of a dotted circle shows the turn radius (r), and an orange arrow toward the center shows the sideways force, v² ÷ r."
                width={1032}
                height={863}
                loading="lazy"
                className="h-auto w-full rounded-lg"
              />
              <figcaption className="mt-2 text-center text-sm text-muted-foreground">
                At any moment, the edge moves at a speed (v), and his turn matches a circle with a radius (r). A
                tighter turn means a smaller circle, so he has to push harder toward its center.
              </figcaption>
            </figure>
          </div>
        </Section>

        <div className="border-y bg-card/60">
          <Section id="leaderboard" eyebrow="The rankings" title="Leaderboard">
            <p className="-mt-5 mb-6 text-sm text-muted-foreground sm:-mt-6">
              Turning part is bend beyond what an edge's game speed predicts.
            </p>
            <Leaderboard
              query={query}
              sort={sort}
              dir={dir}
              onQueryChange={(next) => update(next, sort, dir)}
              onSortChange={(nextSort, nextDir) => update(query, nextSort, nextDir)}
            />
            <p className="mt-4 text-sm text-muted-foreground">
              Edges with at least 50 regular-season rushes, 2023 to 2025.
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Edges with fewer than 75 rushes have less certain scores.
            </p>
          </Section>
        </div>

        <Section id="results" eyebrow="The payoff" title="Does bend matter?">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-8">
            <div className="rounded-2xl border bg-card p-4 shadow-card sm:p-6">
              <BendChart />
            </div>
            <div className="flex flex-col gap-6">
              <p className="text-lg leading-relaxed text-foreground/85">
                Edges in the highest bend group got pressure on 16% of rushes, compared to 9% in the lowest.
                Over a 400-rush season, that is about 26 more pressures. Speed is a big part of that. Once game
                speed is accounted for, bend's link to pressure drops from 0.45 to 0.16. But when I compare each
                player to himself at similar speeds, his hardest-bending starts were followed by pressure 15% of
                the time, compared to 11% for his softest. That gap shrinks without unblocked pressures and may
                not hold on third and fourth down.
              </p>
              <p className="leading-relaxed text-muted-foreground">
                Five of the 43 edges mostly line up inside. Without them, bend's link to pressure grows from
                0.36 to 0.41 after weight and draft slot.
              </p>
              <div>
                <div className="grid grid-cols-2 gap-3 sm:gap-5">
                  <div className="rounded-2xl border bg-card p-5 shadow-card">
                    <p className="text-sm font-medium text-muted-foreground">Bend reliability</p>
                    <p className="mt-1 text-4xl font-bold tracking-tight text-blue">0.79</p>
                  </div>
                  <div className="rounded-2xl border bg-card p-5 shadow-card">
                    <p className="text-sm font-medium text-muted-foreground">Pressure reliability</p>
                    <p className="mt-1 text-4xl font-bold tracking-tight">0.53</p>
                  </div>
                </div>
                <p className="mt-3 text-sm text-muted-foreground">
                  Averaged over 1,000 random splits of each edge's games. Bend also settles faster: two samples
                  of 25 rushes matched at 0.45 for bend and 0.18 for pressure.
                </p>
              </div>
            </div>
          </div>
        </Section>

        <div className="border-y bg-card/60">
          <Section id="scorecard" eyebrow="The Combine" title="Combine scorecard">
            <p className="mb-2 max-w-3xl text-lg leading-relaxed text-foreground/85">
              I tested 22 Combine measures against game bend. The 10-yard split and weight were the only
              measures that held up after correcting for testing so many. Without the five edges who mostly
              line up inside, both links get weaker and no longer pass that correction.
            </p>
            <p className="mb-6 max-w-3xl text-sm text-muted-foreground">
              Predictive: at least 0.30 after weight and draft slot, with an interval above zero. Weak: 0.15 or
              higher. Ignorable: below 0.15.
            </p>
            <Scorecard />
          </Section>
        </div>

        <Section id="takeaways" eyebrow="What to do with it" title="Takeaways for NFL teams">
          <ol className="grid gap-5 md:grid-cols-3">
            {TAKEAWAYS.map((item, index) => (
              <li key={item.title} className="rounded-2xl border bg-card p-6 shadow-card sm:p-7">
                <span
                  className="flex size-9 items-center justify-center rounded-full bg-orange text-sm font-bold text-orange-foreground"
                  aria-hidden="true"
                >
                  {index + 1}
                </span>
                <h3 className="mt-5 text-xl font-bold tracking-tight">{item.title}</h3>
                <p className="mt-2 leading-relaxed text-muted-foreground">{item.body}</p>
              </li>
            ))}
          </ol>
        </Section>
      </main>

      <footer className="bg-primary text-primary-foreground">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 py-12 sm:px-8 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <p className="text-lg font-semibold">Built by Siddanth Vinay · University of Maryland</p>
              <div className="flex items-center gap-1">
                <a
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Siddanth Vinay on GitHub"
                  className="inline-flex size-8 items-center justify-center rounded-full transition-colors hover:bg-primary-foreground/10"
                >
                  <Github className="size-5" aria-hidden="true" />
                </a>
                <a
                  href={LINKEDIN_URL}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Siddanth Vinay on LinkedIn"
                  className="inline-flex size-8 items-center justify-center rounded-full transition-colors hover:bg-primary-foreground/10"
                >
                  <Linkedin className="size-5" aria-hidden="true" />
                </a>
              </div>
            </div>
            <p className="mt-2 max-w-xl text-sm text-primary-foreground/70">
              All results are derived from NFL Big Data Bowl 2027 data. No raw data is hosted on this site.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <a
              href={WRITEUP_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-orange px-5 py-2.5 text-sm font-semibold text-orange-foreground transition-opacity hover:opacity-90"
            >
              Read the Writeup
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
            <a
              href={CODE_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-primary-foreground/30 px-5 py-2.5 text-sm font-semibold transition-colors hover:bg-primary-foreground/10"
            >
              View the Code on Kaggle
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
