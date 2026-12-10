import React from 'react';
import Link from 'next/link';

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[#faf9f6] text-[#18181b] p-4 sm:p-8 md:p-12">
      <div className="max-w-3xl mx-auto rounded-2xl border border-[#e4e1da] bg-white p-6 sm:p-10 shadow-sm">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center text-sm font-medium text-[#1d4ed8] hover:underline mb-4"
        >
          ← Back to Home
        </Link>
        <h1 className="text-2xl sm:text-3xl font-semibold text-[#18181b] mb-4 border-b border-[#e4e1da] pb-4">
          Legal &amp; Privacy
        </h1>

        <article className="space-y-8 text-[#44444a] text-base leading-relaxed">
          <p className="text-sm text-[#5e5d58] font-mono">
            Last Updated: September 2026
          </p>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-[#18181b]">
              1. Disclaimer (Not SEBI Registered)
            </h2>
            <p>
              Information shown on Piedmont is for general educational and
              research study only. We are not SEBI-registered advisors, research
              analysts, or brokers. Nothing here is a recommendation to buy or
              sell any stock or fund.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-[#18181b]">
              2. Market Data &amp; Delays
            </h2>
            <p>
              Market indices, company financial metrics, and macroeconomic series
              come from public sources and curated datasets. Numbers may be
              delayed or estimated for study use.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-[#18181b]">
              3. Local Browser Storage
            </h2>
            <p>
              Portfolio positions and watchlist symbols stay inside your own
              browser&apos;s local storage and are not sold or shared with third
              parties.
            </p>
          </section>
        </article>
      </div>
    </div>
  );
}
