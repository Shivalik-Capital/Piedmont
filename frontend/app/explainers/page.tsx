"use client";

import React, { Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  EXPLAINERS,
  EXPLAINER_ORDER,
  ExplainerSlug,
} from '../data/explainers';

function isExplainerSlug(val: string | null): val is ExplainerSlug {
  return (
    val === 'repo-rate' ||
    val === 'cpi' ||
    val === 'brent-crude' ||
    val === 'gold'
  );
}

function ExplainersWorkspace() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const rawTopic = searchParams.get('topic');
  const activeSlug: ExplainerSlug = isExplainerSlug(rawTopic)
    ? rawTopic
    : 'repo-rate';
  const item = EXPLAINERS[activeSlug];

  function selectTopic(slug: ExplainerSlug) {
    router.push(`/explainers?topic=${slug}`, { scroll: false });
  }

  return (
    <div className="space-y-8">
      <header className="max-w-[65ch] space-y-2 border-b border-[var(--border-hairline)] pb-5">
        <h1 className="text-[clamp(1.625rem,3.5vw,2.125rem)] font-semibold leading-tight tracking-[-0.02em] text-[var(--ink-primary)]">
          Macro & commodity explainers
        </h1>
        <p className="text-base leading-relaxed text-[var(--ink-secondary)]">
          Four drivers behind Indian sector moves: what changed, how it reaches
          listed companies, and when the textbook rule fails.
        </p>
      </header>

      {/* Topic buttons (2x2 on phones, 4 across on wide screens) */}
      <div
        role="tablist"
        aria-label="Macro and commodity explainers"
        className="grid grid-cols-2 gap-2.5 lg:grid-cols-4"
      >
        {EXPLAINER_ORDER.map((slug) => {
          const entry = EXPLAINERS[slug];
          const selected = slug === activeSlug;
          return (
            <button
              key={slug}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => selectTopic(slug)}
              className={`min-h-[56px] rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                selected
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-card)] hover:border-[var(--border-strong)]'
              }`}
            >
              <div
                className={`text-sm font-medium ${
                  selected ? 'text-[var(--accent)]' : 'text-[var(--ink-primary)]'
                }`}
              >
                {entry.shortLabel}
              </div>
              <div className="mt-0.5 font-mono text-sm text-[var(--ink-muted)] tabular-nums">
                {entry.metrics[0]?.value}
              </div>
            </button>
          );
        })}
      </div>

      {/* Active in-place explainer sheet */}
      <article
        role="tabpanel"
        aria-label={item.title}
        className="space-y-7 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] p-4 sm:p-6"
      >
        <div className="max-w-[65ch] border-b border-[var(--border-hairline)] pb-4">
          <p className="font-mono text-sm text-[var(--ink-muted)] tabular-nums">
            {item.snapshotHeader}
          </p>
          <h2 className="mt-1 text-xl font-semibold text-[var(--ink-primary)]">
            {item.title}
          </h2>
          <p className="mt-1.5 text-base font-medium text-[var(--ink-primary)]">
            {item.question}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
            {item.snapshotNote}
          </p>
        </div>

        {/* Dated snapshot figures */}
        <ul className="divide-y divide-[var(--border-hairline)] border-t border-b border-[var(--border-hairline)]">
          {item.metrics.map((metric) => (
            <li key={metric.label} className="py-3.5">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                <div className="text-base font-medium text-[var(--ink-primary)]">
                  {metric.label}
                </div>
                <div className="font-mono text-base font-semibold text-[var(--ink-primary)] tabular-nums">
                  {metric.value}
                </div>
              </div>
              <p className="mt-1 font-mono text-sm text-[var(--ink-muted)] tabular-nums">
                Period: {metric.observationPeriod} · Public: {metric.availableOn} · {metric.source}
              </p>
            </li>
          ))}
        </ul>

        {/* 1. What it measures / what moved */}
        <section className="max-w-[65ch] space-y-2.5">
          <h3 className="text-lg font-semibold text-[var(--ink-primary)]">
            What moved & how it works
          </h3>
          <ul className="list-disc space-y-2 pl-5 text-base leading-relaxed text-[var(--ink-secondary)]">
            {item.whatMoved.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </section>

        {/* 2. How it reaches Indian sectors */}
        <section className="space-y-4">
          <h3 className="text-lg font-semibold text-[var(--ink-primary)]">
            How it reaches Indian sectors
          </h3>
          <div className="max-w-[65ch] space-y-4">
            {item.howItMovesSectors.map((step) => (
              <div key={step.step}>
                <div className="text-base font-medium text-[var(--ink-primary)]">
                  {step.step}
                </div>
                <p className="mt-0.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {step.detail}
                </p>
              </div>
            ))}
          </div>

          <ul className="divide-y divide-[var(--border-hairline)] rounded-lg bg-[var(--bg-muted)] px-4">
            {item.sectorLinks.map((sec) => (
              <li key={sec.ticker} className="py-3.5">
                <div className="text-base font-medium text-[var(--ink-primary)]">
                  {sec.companyExample}{' '}
                  <span className="font-mono text-sm text-[var(--ink-muted)]">
                    ({sec.ticker} · {sec.sector})
                  </span>
                </div>
                <p className="mt-1 max-w-[65ch] text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {sec.mechanism}
                </p>
              </li>
            ))}
          </ul>
        </section>

        {/* 3. When that rule fails */}
        <section className="max-w-[65ch] space-y-2.5 border-t border-[var(--border-hairline)] pt-5">
          <h3 className="text-lg font-semibold text-[var(--ink-primary)]">
            When the usual rule fails
          </h3>
          <ul className="list-disc space-y-2 pl-5 text-base leading-relaxed text-[var(--ink-secondary)]">
            {item.whenRuleFails.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </section>

        {/* Builder note + Episode cross-links */}
        <div className="grid grid-cols-1 gap-4 border-t border-[var(--border-hairline)] pt-5 md:grid-cols-2">
          <div className="rounded-lg bg-[var(--bg-muted)] p-4">
            <div className="text-sm font-medium text-[var(--accent)]">
              Watch out when coding
            </div>
            <div className="mt-1 text-base font-medium text-[var(--ink-primary)]">
              {item.builderWatchout.title}
            </div>
            <p className="mt-1 text-sm leading-relaxed text-[var(--ink-secondary)]">
              {item.builderWatchout.detail}
            </p>
          </div>

          <div className="rounded-lg border border-[var(--border-hairline)] p-4">
            <div className="text-sm font-medium text-[var(--ink-muted)]">
              See this inside an episode
            </div>
            <ul className="mt-2 space-y-1">
              {item.relatedEpisodes.map((rel) => (
                <li key={`${rel.year}-${rel.weekNumber}`}>
                  <Link
                    href={`/replay?year=${rel.year}&week=${rel.weekNumber}`}
                    className="inline-flex min-h-[44px] items-center text-sm font-medium text-[var(--accent)] hover:underline"
                  >
                    {rel.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </article>
    </div>
  );
}

export default function ExplainersPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] p-6 text-base text-[var(--ink-secondary)]">
          Loading explainers...
        </div>
      }
    >
      <ExplainersWorkspace />
    </Suspense>
  );
}
