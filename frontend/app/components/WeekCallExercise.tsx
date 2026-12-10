"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import {
  InflectionWeek,
  ReplayEpisode,
  buildEpisodeExportJson,
} from '../data/episodes';

interface WeekCallExerciseProps {
  episode: ReplayEpisode;
  week: InflectionWeek;
  previewMode?: boolean;
  continueHref?: string;
  continueLabel?: string;
}

function getSignedClass(value?: string): string {
  if (!value) return 'text-[var(--ink-secondary)]';
  if (value.startsWith('+')) return 'text-[var(--signed-positive)]';
  if (value.startsWith('-')) return 'text-[var(--signed-negative)]';
  return 'text-[var(--ink-secondary)]';
}

export function downloadEpisodeJson(episode: ReplayEpisode) {
  const payload = buildEpisodeExportJson(episode);
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `piedmont-${episode.slug}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export default function WeekCallExercise({
  episode,
  week,
  previewMode = false,
  continueHref,
  continueLabel,
}: WeekCallExerciseProps) {
  const [draftCall, setDraftCall] = useState('');
  const [submittedCall, setSubmittedCall] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'known' | 'code'>('known');
  const [drawerOpen, setDrawerOpen] = useState(true);

  const trimmedDraft = draftCall.trim();
  const canReveal = trimmedDraft.length >= 6;

  function handleReveal(e: React.FormEvent) {
    e.preventDefault();
    if (!canReveal) return;
    setSubmittedCall(trimmedDraft);
  }

  function handleResetCall() {
    setSubmittedCall(null);
  }

  return (
    <section
      aria-label={`${week.weekLabel} study note`}
      className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] p-4 sm:p-6"
    >
      {/* Header */}
      <div className="border-b border-[var(--border-hairline)] pb-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <h2 className="text-xl font-semibold text-[var(--ink-primary)]">
            {week.weekLabel}
          </h2>
          <span className="font-mono text-sm text-[var(--ink-muted)] tabular-nums">
            {week.dateRange}
          </span>
        </div>
        <p className="mt-1.5 max-w-[65ch] text-sm leading-relaxed text-[var(--ink-secondary)]">
          {week.summaryLine}
        </p>
      </div>

      {/* Dated facts visible on that date */}
      <div className="mt-5">
        <div className="flex items-baseline justify-between gap-2 pb-2">
          <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
            What was out that week
          </h3>
          <span className="font-mono text-sm text-[var(--ink-muted)] tabular-nums">
            Up to {week.cutoffIsoDate}
          </span>
        </div>

        <ul className="divide-y divide-[var(--border-hairline)] border-t border-b border-[var(--border-hairline)]">
          {week.datedFacts.map((fact) => (
            <li key={fact.id} className="py-3.5">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                <div className="text-base font-medium text-[var(--ink-primary)]">
                  {fact.label}
                </div>
                <div className="flex flex-wrap items-baseline gap-2.5 sm:shrink-0 sm:justify-end">
                  <span className="font-mono text-base font-semibold text-[var(--ink-primary)] tabular-nums">
                    {fact.value}
                  </span>
                  {fact.signedChange && (
                    <span
                      className={`font-mono text-sm font-medium tabular-nums ${getSignedClass(
                        fact.signedChange
                      )}`}
                    >
                      {fact.signedChange}
                    </span>
                  )}
                </div>
              </div>

              {fact.note && (
                <p className="mt-1.5 max-w-[65ch] text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {fact.note}
                </p>
              )}

              <p className="mt-1.5 font-mono text-sm text-[var(--ink-muted)] tabular-nums">
                Covers: {fact.observation_period} · Public: {fact.available_on} · {fact.source}
              </p>
            </li>
          ))}
        </ul>
      </div>

      {/* Written call prompt */}
      {!submittedCall ? (
        <form
          onSubmit={handleReveal}
          className="mt-6 rounded-lg bg-[var(--bg-muted)] p-4 sm:p-5"
        >
          <label
            htmlFor={`call-input-${week.id}`}
            className="block text-base font-medium text-[var(--ink-primary)]"
          >
            Write a 1 to 2 line call before checking what happened
          </label>
          <p className="mt-1 max-w-[65ch] text-sm leading-relaxed text-[var(--ink-secondary)]">
            {week.callPrompt}
          </p>
          <textarea
            id={`call-input-${week.id}`}
            rows={3}
            value={draftCall}
            onChange={(e) => setDraftCall(e.target.value)}
            placeholder={week.callPlaceholder}
            className="mt-3 w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-card)] px-3.5 py-2.5 text-base text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-none"
          />
          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-sm text-[var(--ink-muted)]">
              Type a short note to open the outcome and follow-up tabs.
            </span>
            <button
              type="submit"
              disabled={!canReveal}
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-[var(--accent)] px-5 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto"
            >
              Reveal outcome
            </button>
          </div>
        </form>
      ) : (
        <div className="mt-6 space-y-6">
          {/* Recorded note */}
          <div className="rounded-lg bg-[var(--accent-soft)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-medium text-[var(--accent)]">
                Your note
              </span>
              <button
                type="button"
                onClick={handleResetCall}
                className="inline-flex min-h-[44px] items-center px-2 text-sm font-medium text-[var(--ink-secondary)] underline underline-offset-4 hover:text-[var(--ink-primary)]"
              >
                Edit note
              </button>
            </div>
            <p className="mt-1 max-w-[65ch] text-base leading-relaxed text-[var(--ink-primary)]">
              {submittedCall}
            </p>
          </div>

          {/* Outcome summary */}
          <div className="space-y-3 border-b border-[var(--border-hairline)] pb-5">
            <h3 className="text-lg font-semibold text-[var(--ink-primary)]">
              {week.outcome.headline}
            </h3>
            <p className="max-w-[65ch] text-base leading-relaxed text-[var(--ink-secondary)]">
              <strong className="font-semibold text-[var(--ink-primary)]">
                What happened next:{' '}
              </strong>
              {week.outcome.whatFollowed}
            </p>
            <p className="max-w-[65ch] text-base leading-relaxed text-[var(--ink-secondary)]">
              <strong className="font-semibold text-[var(--ink-primary)]">
                What hindsight misses:{' '}
              </strong>
              {week.outcome.whatHindsightHides}
            </p>

            {week.outcome.sectorReactions.length > 0 && (
              <div className="pt-2">
                <div className="text-sm font-semibold text-[var(--ink-primary)]">
                  Sector examples
                </div>
                <ul className="mt-2 space-y-2">
                  {week.outcome.sectorReactions.map((item) => (
                    <li
                      key={`${item.ticker}-${item.sector}`}
                      className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                    >
                      <div className="text-sm text-[var(--ink-secondary)]">
                        <span className="font-medium text-[var(--ink-primary)]">
                          {item.exampleName}
                        </span>{' '}
                        <span className="font-mono text-sm text-[var(--ink-muted)]">
                          ({item.ticker})
                        </span>
                        : {item.reaction}
                      </div>
                      {item.explainerSlug && (
                        <Link
                          href={`/explainers?topic=${item.explainerSlug}`}
                          className="inline-flex min-h-[44px] shrink-0 items-center text-sm font-medium text-[var(--accent)] hover:underline"
                        >
                          Read explainer
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Two lightweight tabs in place */}
          <div>
            <div
              role="tablist"
              aria-label="Follow-up tabs"
              className="grid grid-cols-2 border-b border-[var(--border-hairline)] sm:flex sm:gap-2"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'known'}
                onClick={() => setActiveTab('known')}
                className={`min-h-[44px] border-b-2 px-3 py-2 text-sm font-medium transition-colors sm:px-4 ${
                  activeTab === 'known'
                    ? 'border-[var(--accent)] text-[var(--accent)]'
                    : 'border-transparent text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                What was known
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'code'}
                onClick={() => setActiveTab('code')}
                className={`min-h-[44px] border-b-2 px-3 py-2 text-sm font-medium transition-colors sm:px-4 ${
                  activeTab === 'code'
                    ? 'border-[var(--accent)] text-[var(--accent)]'
                    : 'border-transparent text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                What breaks code
              </button>
            </div>

            {activeTab === 'known' && (
              <div role="tabpanel" className="mt-5 space-y-5">
                <div className="max-w-[65ch] space-y-3 text-base leading-relaxed text-[var(--ink-secondary)]">
                  <p>{week.whatWasKnown.summary}</p>
                  <p>
                    <strong className="font-semibold text-[var(--ink-primary)]">
                      How it moved through sectors:{' '}
                    </strong>
                    {week.whatWasKnown.macroTransmission}
                  </p>
                  <p>
                    <strong className="font-semibold text-[var(--ink-primary)]">
                      When the usual rule failed:{' '}
                    </strong>
                    {week.whatWasKnown.whereChainBroke}
                  </p>
                </div>

                {/* Available Then vs. Arrived Later drawer */}
                <div className="rounded-lg bg-[var(--bg-muted)]">
                  <button
                    type="button"
                    aria-expanded={drawerOpen}
                    onClick={() => setDrawerOpen((prev) => !prev)}
                    className="flex min-h-[48px] w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm font-medium text-[var(--ink-primary)]"
                  >
                    <span>
                      Available then vs. Arrived later (
                      <span className="tabular-nums">
                        {week.datedFacts.length} then, {week.whatWasKnown.arrivedLater.length} later
                      </span>
                      )
                    </span>
                    <span className="text-sm font-medium text-[var(--accent)]">
                      {drawerOpen ? 'Hide' : 'Show'}
                    </span>
                  </button>

                  {drawerOpen && (
                    <div className="grid grid-cols-1 gap-6 border-t border-[var(--border-hairline)] p-4 md:grid-cols-2">
                      <div>
                        <div className="text-sm font-semibold text-[var(--ink-primary)]">
                          Out by {week.cutoffIsoDate}
                        </div>
                        <ul className="mt-3 space-y-3">
                          {week.datedFacts.map((item) => (
                            <li key={`then-${item.id}`} className="text-sm">
                              <div className="font-medium text-[var(--ink-primary)]">
                                {item.label}:{' '}
                                <span className="font-mono tabular-nums">
                                  {item.value}
                                </span>
                              </div>
                              <div className="mt-0.5 font-mono text-sm text-[var(--ink-muted)] tabular-nums">
                                Public {item.available_on} · {item.source}
                              </div>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <div className="text-sm font-semibold text-[var(--ink-primary)]">
                          Arrived later
                        </div>
                        <ul className="mt-3 space-y-3">
                          {week.whatWasKnown.arrivedLater.map((late) => (
                            <li key={late.id} className="text-sm">
                              <div className="font-medium text-[var(--accent)]">
                                {late.label}
                              </div>
                              <p className="mt-0.5 leading-relaxed text-[var(--ink-secondary)]">
                                {late.summary}
                              </p>
                              <div className="mt-1 font-mono text-sm text-[var(--ink-muted)] tabular-nums">
                                Public {late.available_on} ({late.lagLabel})
                              </div>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'code' && (
              <div role="tabpanel" className="mt-5 space-y-5">
                <div className="space-y-3">
                  <div className="text-sm font-medium text-[var(--accent)]">
                    {week.whatBreaksCode.bugType}
                  </div>
                  <h4 className="text-lg font-semibold text-[var(--ink-primary)]">
                    {week.whatBreaksCode.title}
                  </h4>
                  <p className="max-w-[65ch] text-base leading-relaxed text-[var(--ink-secondary)]">
                    {week.whatBreaksCode.brokenAssumption}
                  </p>

                  <pre className="overflow-x-auto rounded-lg bg-[var(--bg-muted)] p-4 font-mono text-sm leading-relaxed text-[var(--ink-primary)]">
                    <code>{week.whatBreaksCode.badCode}</code>
                  </pre>

                  <p className="max-w-[65ch] text-base leading-relaxed text-[var(--ink-secondary)]">
                    <strong className="font-semibold text-[var(--ink-primary)]">
                      Fix:{' '}
                    </strong>
                    {week.whatBreaksCode.fixRule}
                  </p>
                </div>

                <div className="flex flex-col gap-3 rounded-lg bg-[var(--bg-muted)] p-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                    Download the {episode.year} JSON file with public release
                    dates and draft flags.
                  </p>
                  <button
                    type="button"
                    onClick={() => downloadEpisodeJson(episode)}
                    className="inline-flex min-h-[44px] w-full shrink-0 items-center justify-center rounded-md border border-[var(--border-strong)] bg-[var(--bg-card)] px-4 text-sm font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] sm:w-auto"
                  >
                    Download case JSON
                  </button>
                </div>
              </div>
            )}
          </div>

          {previewMode && continueHref && (
            <div className="border-t border-[var(--border-hairline)] pt-4">
              <Link
                href={continueHref}
                className="inline-flex min-h-[44px] items-center text-sm font-medium text-[var(--accent)] hover:underline"
              >
                {continueLabel ?? 'Continue full episode'} →
              </Link>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
