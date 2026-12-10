import Link from 'next/link';

export default function AboutPage() {
  return (
    <div className="max-w-[65ch] space-y-8">
      <header className="space-y-2 border-b border-[var(--border-hairline)] pb-5">
        <h1 className="text-[clamp(1.625rem,3.5vw,2.125rem)] font-semibold leading-tight tracking-[-0.02em] text-[var(--ink-primary)]">
          About Piedmont
        </h1>
        <p className="text-base leading-relaxed text-[var(--ink-secondary)]">
          A student project in India about how markets react during shock weeks,
          and why analysis scripts break when announcement dates get mixed up.
        </p>
      </header>

      <section className="space-y-3 text-base leading-relaxed text-[var(--ink-secondary)]">
        <h2 className="text-lg font-semibold text-[var(--ink-primary)]">
          Who this is for
        </h2>
        <p>
          Class 11 and 12 students and early college undergrads writing market
          notes or testing Python scripts on Indian stocks and macro data. There
          are no trading calls, SIP calculators, quiz points, or mode selectors.
        </p>
        <p>
          Every shock week starts with what was out by that Friday, then opens
          two views in the same place: what analysts knew (plus reports that
          arrived months later), and what usually breaks student scripts.
        </p>
      </section>

      <section className="space-y-3 text-base leading-relaxed text-[var(--ink-secondary)]">
        <h2 className="text-lg font-semibold text-[var(--ink-primary)]">
          How dates & notes work here
        </h2>
        <ul className="list-disc space-y-2.5 pl-5">
          <li>
            No fake feeds: numbers here are static study snapshots, never live
            quotes.
          </li>
          <li>
            Two dates on every row:{' '}
            <code className="font-mono text-sm">observation_period</code>{' '}
            (what quarter or month the number covers) stays separate from{' '}
            <code className="font-mono text-sm">available_on</code> (the day
            that press release or filing became public).
          </li>
          <li>
            Draft source note: raw NSE bhavcopy CSVs and official RBI or MoSPI
            PDFs are not bundled inside this repo yet. Rows inside the JSON
            download carry <code className="font-mono text-sm">needs_source_check: true</code>{' '}
            until checked against original files.
          </li>
        </ul>
      </section>

      <section className="space-y-3 text-base leading-relaxed text-[var(--ink-secondary)]">
        <h2 className="text-lg font-semibold text-[var(--ink-primary)]">
          What was removed
        </h2>
        <p>
          Earlier versions carried a 50-stock screener, a portfolio tracker,
          synthetic price charts, a chatbot, and dark multi-panel clutter. All
          old routes now redirect cleanly back to the shock year index, the
          episode replay, and the four explainers.
        </p>
      </section>

      <div className="flex flex-col gap-3 border-t border-[var(--border-hairline)] pt-5 sm:flex-row">
        <Link
          href="/replay?year=2016"
          className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-[var(--accent)] px-5 text-sm font-medium text-white hover:bg-[var(--accent-hover)]"
        >
          Open 2016 replay
        </Link>
        <Link
          href="/explainers"
          className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-[var(--border-strong)] bg-[var(--bg-card)] px-5 text-sm font-medium text-[var(--ink-primary)] hover:border-[var(--accent)]"
        >
          Read macro explainers
        </Link>
      </div>
    </div>
  );
}
