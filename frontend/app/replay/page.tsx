"use client";

import React, { Suspense, useMemo } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import WeekCallExercise, {
  downloadEpisodeJson,
} from '../components/WeekCallExercise';
import { EPISODES, ShockYear, YEAR_ORDER } from '../data/episodes';

function isShockYear(val: string | null): val is ShockYear {
  return val === '2016' || val === '2008' || val === '2020';
}

function ReplayWorkspace() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const rawYear = searchParams.get('year');
  const activeYear: ShockYear = isShockYear(rawYear) ? rawYear : '2016';
  const episode = EPISODES[activeYear];

  const rawWeek = Number(searchParams.get('week'));
  const activeWeekNumber =
    Number.isInteger(rawWeek) &&
    rawWeek >= 1 &&
    rawWeek <= episode.weeks.length
      ? rawWeek
      : 1;

  const activeIndex = activeWeekNumber - 1;
  const activeWeek = episode.weeks[activeIndex] ?? episode.weeks[0];
  const previousWeek = activeIndex > 0 ? episode.weeks[activeIndex - 1] : null;
  const nextWeek =
    activeIndex < episode.weeks.length - 1
      ? episode.weeks[activeIndex + 1]
      : null;

  function navigateTo(year: ShockYear, weekNumber: number) {
    router.push(`/replay?year=${year}&week=${weekNumber}`, { scroll: false });
  }

  const orderedYears = useMemo(() => YEAR_ORDER, []);

  return (
    <div className="space-y-8">
      {/* Episode year picker + export button */}
      <header className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="grid grid-cols-3 gap-2 sm:flex sm:items-center">
            {orderedYears.map((yr) => {
              const ep = EPISODES[yr];
              const selected = yr === activeYear;
              return (
                <button
                  key={yr}
                  type="button"
                  onClick={() => navigateTo(yr, 1)}
                  className={`inline-flex min-h-[44px] items-center justify-center rounded-md border px-3 text-sm font-medium tabular-nums transition-colors sm:px-4 ${
                    selected
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                      : 'border-[var(--border-strong)] bg-[var(--bg-card)] text-[var(--ink-primary)] hover:border-[var(--accent)]'
                  }`}
                >
                  {yr} ({ep.weeks.length}w)
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => downloadEpisodeJson(episode)}
            className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md border border-[var(--border-strong)] bg-[var(--bg-card)] px-4 text-sm font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] sm:w-auto"
          >
            Export {episode.year} JSON
          </button>
        </div>

        <div className="max-w-[65ch] space-y-2 border-b border-[var(--border-hairline)] pb-5">
          <p className="font-mono text-sm text-[var(--ink-muted)] tabular-nums">
            {episode.span}
          </p>
          <h1 className="text-[clamp(1.625rem,3.5vw,2.125rem)] font-semibold leading-tight tracking-[-0.02em] text-[var(--ink-primary)]">
            {episode.title}
          </h1>
          <p className="text-base font-medium text-[var(--ink-primary)]">
            {episode.summaryQuestion}
          </p>
          <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
            {episode.contextNote}
          </p>
        </div>
      </header>

      {/* Compact wrapping week stepper (mobile friendly, zero horizontal scroll) */}
      <section aria-labelledby="timeline-heading" className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2
            id="timeline-heading"
            className="text-base font-semibold text-[var(--ink-primary)]"
          >
            Select turning-point week
          </h2>
          <span className="font-mono text-sm text-[var(--ink-muted)] tabular-nums">
            Step {activeWeek.weekNumber} of {episode.weeks.length}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {episode.weeks.map((wk) => {
            const isSelected = wk.weekNumber === activeWeek.weekNumber;
            return (
              <button
                key={wk.id}
                type="button"
                onClick={() => navigateTo(activeYear, wk.weekNumber)}
                className={`flex min-h-[64px] flex-col justify-between rounded-lg border p-3 text-left transition-colors ${
                  isSelected
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-card)] hover:border-[var(--border-strong)]'
                }`}
              >
                <div>
                  <div
                    className={`font-mono text-sm font-semibold tabular-nums ${
                      isSelected
                        ? 'text-[var(--accent)]'
                        : 'text-[var(--ink-primary)]'
                    }`}
                  >
                    Week {wk.weekNumber}
                  </div>
                  <div className="mt-0.5 font-mono text-sm text-[var(--ink-secondary)] tabular-nums">
                    {wk.dateRange}
                  </div>
                </div>
                {wk.skippedAfterLabel && (
                  <div className="mt-2 font-mono text-sm text-[var(--ink-muted)] tabular-nums">
                    Skipped gap after →
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Explicit skipped-gap callout when moving from previous week */}
      {previousWeek?.skippedAfterLabel && (
        <div className="rounded-lg bg-[var(--bg-muted)] px-4 py-3 font-mono text-sm text-[var(--ink-secondary)] tabular-nums">
          Skipped gap: {previousWeek.skippedAfterLabel}
        </div>
      )}

      {/* Main single-week workspace */}
      <WeekCallExercise key={activeWeek.id} episode={episode} week={activeWeek} />

      {/* Prev / Next touch step buttons */}
      <nav
        aria-label="Episode step navigation"
        className="grid grid-cols-1 gap-3 border-t border-[var(--border-hairline)] pt-5 sm:grid-cols-2"
      >
        {previousWeek ? (
          <button
            type="button"
            onClick={() => navigateTo(activeYear, previousWeek.weekNumber)}
            className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-[var(--border-strong)] bg-[var(--bg-card)] px-4 text-sm font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--accent)] sm:justify-start"
          >
            ← Back: {previousWeek.weekLabel}
          </button>
        ) : (
          <div className="hidden sm:flex sm:items-center text-sm text-[var(--ink-muted)]">
            Start of {episode.year} episode
          </div>
        )}

        {nextWeek ? (
          <button
            type="button"
            onClick={() => navigateTo(activeYear, nextWeek.weekNumber)}
            className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-[var(--border-strong)] bg-[var(--bg-card)] px-4 text-sm font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--accent)] sm:justify-end"
          >
            Next: {nextWeek.weekLabel} →
          </button>
        ) : (
          <div className="flex min-h-[44px] items-center justify-center text-sm text-[var(--ink-muted)] sm:justify-end">
            Final week of {episode.year} episode
          </div>
        )}
      </nav>

      {/* Episode sector examples */}
      <section
        aria-labelledby="episode-sectors-heading"
        className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] p-4 sm:p-6"
      >
        <h2
          id="episode-sectors-heading"
          className="text-base font-semibold text-[var(--ink-primary)]"
        >
          Sector examples in this {episode.year} episode
        </h2>
        <p className="mt-1 max-w-[65ch] text-sm text-[var(--ink-secondary)]">
          Full stock directories were cut from Piedmont. Only examples linked to
          this shock appear below.
        </p>

        <ul className="mt-4 divide-y divide-[var(--border-hairline)] border-t border-[var(--border-hairline)]">
          {episode.sectorScope.map((item) => (
            <li
              key={`${item.ticker}-${item.sector}`}
              className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
            >
              <div className="max-w-[58ch]">
                <span className="text-base font-medium text-[var(--ink-primary)]">
                  {item.exampleName}
                </span>{' '}
                <span className="font-mono text-sm text-[var(--ink-muted)]">
                  ({item.ticker} · {item.sector})
                </span>
                <p className="mt-0.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {item.reaction}
                </p>
              </div>
              {item.explainerSlug && (
                <Link
                  href={`/explainers?topic=${item.explainerSlug}`}
                  className="inline-flex min-h-[44px] shrink-0 items-center text-sm font-medium text-[var(--accent)] hover:underline"
                >
                  Read {item.explainerSlug}
                </Link>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export default function ReplayPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] p-6 text-base text-[var(--ink-secondary)]">
          Loading episode...
        </div>
      }
    >
      <ReplayWorkspace />
    </Suspense>
  );
}
