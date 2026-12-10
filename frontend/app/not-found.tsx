import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] p-6 text-center">
      <div className="font-mono text-sm text-[var(--ink-muted)] tabular-nums">
        404 · Page not found
      </div>
      <h1 className="mt-2 text-xl font-semibold text-[var(--ink-primary)]">
        This page was removed or moved.
      </h1>
      <p className="mt-2 text-base leading-relaxed text-[var(--ink-secondary)]">
        Earlier screener, portfolio, and directory pages were removed to keep
        Piedmont focused.
      </p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-[var(--accent)] px-4 text-sm font-medium text-white hover:bg-[var(--accent-hover)]"
        >
          Back home
        </Link>
        <Link
          href="/replay?year=2016"
          className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-4 text-sm font-medium text-[var(--ink-primary)] hover:border-[var(--accent)]"
        >
          Open 2016 replay
        </Link>
      </div>
    </div>
  );
}
