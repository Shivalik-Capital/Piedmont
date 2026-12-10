import Link from 'next/link';
import WeekCallExercise from './components/WeekCallExercise';
import { EPISODES, ShockYear } from './data/episodes';
import { EXPLAINER_ORDER, EXPLAINERS } from './data/explainers';

const INDEX_YEARS: ShockYear[] = ['2008', '2016', '2020'];

export default function HomePage() {
  const previewEpisode = EPISODES['2016'];
  const previewWeek = previewEpisode.weeks[0];

  return (
    <div className="space-y-12 sm:space-y-14">
      {/* Plain headline + 2-line subhead */}
      <header className="max-w-[65ch] space-y-3">
        <h1 className="text-[clamp(1.625rem,3.5vw,2.125rem)] font-semibold leading-tight tracking-[-0.02em] text-[var(--ink-primary)]">
          Dated Indian market episodes for students testing ideas.
        </h1>
        <p className="text-base leading-relaxed text-[var(--ink-secondary)]">
          Walk through major shocks using only the notices, prices, and delays
          visible that week. Built for students writing research notes or code,
          not trading calls or budgeting slides.
        </p>
      </header>

      {/* Interactive preview near top */}
      <section aria-labelledby="preview-heading" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="preview-heading"
            className="text-base font-semibold text-[var(--ink-primary)]"
          >
            Preview: 2016 Week 1 of{' '}
            <span className="tabular-nums">{previewEpisode.weeks.length}</span>
          </h2>
          <Link
            href="/replay?year=2016"
            className="inline-flex min-h-[44px] items-center text-sm font-medium text-[var(--accent)] hover:underline"
          >
            Open full 2016 replay
          </Link>
        </div>

        <WeekCallExercise
          key={previewWeek.id}
          episode={previewEpisode}
          week={previewWeek}
          previewMode
          continueHref="/replay?year=2016&week=2"
          continueLabel="Continue to Week 2 (with skipped-week gap note)"
        />
      </section>

      {/* Year index for 2008, 2016, 2020 */}
      <section aria-labelledby="year-index-heading" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2
            id="year-index-heading"
            className="text-xl font-semibold text-[var(--ink-primary)]"
          >
            Shock episodes by year
          </h2>
          <span className="font-mono text-sm text-[var(--ink-muted)] tabular-nums">
            3 episodes · 13 weeks
          </span>
        </div>

        <div className="divide-y divide-[var(--border-hairline)] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)]">
          {INDEX_YEARS.map((yr) => {
            const ep = EPISODES[yr];
            return (
              <div
                key={ep.year}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
              >
                <div className="max-w-[58ch] space-y-1">
                  <div className="flex flex-wrap items-baseline gap-2.5">
                    <span className="font-mono text-base font-semibold text-[var(--ink-primary)] tabular-nums">
                      {ep.year}
                    </span>
                    <span className="text-base font-medium text-[var(--ink-primary)]">
                      {ep.title}
                    </span>
                    <span className="font-mono text-sm text-[var(--ink-muted)] tabular-nums">
                      {ep.weeks.length} weeks
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                    {ep.summaryQuestion}
                  </p>
                </div>

                <Link
                  href={`/replay?year=${ep.year}`}
                  className="inline-flex min-h-[44px] w-full shrink-0 items-center justify-center rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-4 text-sm font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] sm:w-auto"
                >
                  Open {ep.year}
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      {/* Compact macro explainers pointer */}
      <section aria-labelledby="explainers-index-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="explainers-index-heading"
            className="text-xl font-semibold text-[var(--ink-primary)]"
          >
            Macro & commodity notes
          </h2>
          <Link
            href="/explainers"
            className="inline-flex min-h-[44px] items-center text-sm font-medium text-[var(--accent)] hover:underline"
          >
            All explainers
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {EXPLAINER_ORDER.map((slug) => {
            const item = EXPLAINERS[slug];
            return (
              <Link
                key={item.slug}
                href={`/explainers?topic=${item.slug}`}
                className="flex min-h-[44px] flex-col justify-between rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] p-4 transition-colors hover:border-[var(--accent)]"
              >
                <div className="text-base font-medium text-[var(--ink-primary)]">
                  {item.title}
                </div>
                <p className="mt-1 text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {item.question}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* What is curated, what is missing */}
      <section
        aria-labelledby="honesty-heading"
        className="rounded-lg bg-[var(--bg-muted)] p-5"
      >
        <h2
          id="honesty-heading"
          className="text-base font-semibold text-[var(--ink-primary)]"
        >
          What is curated, what is missing
        </h2>
        <p className="mt-2 max-w-[65ch] text-sm leading-relaxed text-[var(--ink-secondary)]">
          This site tracks selected turning-point weeks from 2008, 2016, and
          2020 alongside four macro drivers and Python data traps. Raw NSE
          bhavcopy CSVs and official RBI or MoSPI archives are not stored inside
          this repo yet, so numbers come from static student project drafts and
          should be cross-checked before citing in papers.
        </p>
      </section>
    </div>
  );
}
