"use client";

import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import Icon from "./components/ui/Icon";
import equitiesSnapshot from "./data/equities_snapshot.json";
import macroSnapshot from "./data/macro_snapshot.json";
import type { Company } from "./lib/institutional-universe";

type LandingEqShape = {
  meta?: { display_date?: string };
  indices: Record<string, { price: number; change: number; changePct: number }>;
  sectors: { name: string; changePct: number }[];
  universe: Company[];
};

type LandingMcShape = {
  indicators: Record<string, { value: string; date?: string }>;
  commodities: Record<string, { price: number; change_pct: string }>;
};

const snapEq = equitiesSnapshot as unknown as LandingEqShape;
const snapMc = macroSnapshot as unknown as LandingMcShape;

const rel = snapEq.universe.find((c) => c.symbol === "RELIANCE");
const tcs = snapEq.universe.find((c) => c.symbol === "TCS");
const hdfc = snapEq.universe.find((c) => c.symbol === "HDFCBANK");
const nifty = snapEq.indices?.nifty50;
const niftyIt = snapEq.sectors.find((s) => s.name === "NIFTY IT");
const niftyBank = snapEq.sectors.find((s) => s.name === "NIFTY Bank");
const brent = snapMc.commodities?.crude_oil;
const gold = snapMc.commodities?.gold;

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { href: "/dashboard", label: "Overview" },
    { href: "/equities", label: "Equities" },
    { href: "/replay", label: "Replay" },
    { href: "/portfolio", label: "Portfolio" },
    { href: "/screener", label: "Screener" },
    { href: "/commodities", label: "Commodities" },
  ];

  return (
    <div className="min-h-screen bg-[#faf9f6] text-[#18181b] overflow-x-clip">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-[#e4e1da] bg-[#faf9f6]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-6 min-w-0">
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center gap-2 shrink-0"
            >
              <img src="/icon.svg" className="w-6 h-6" alt="Piedmont" />
              <span className="font-semibold text-base tracking-tight text-[#18181b]">
                Piedmont
              </span>
            </Link>

            <nav aria-label="Landing Navigation" className="hidden lg:flex items-center gap-1">
              {navLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="inline-flex min-h-[44px] items-center px-3 rounded-lg text-sm font-medium text-[#44444a] hover:bg-[#f3f1ec] hover:text-[#18181b] transition-colors"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/dashboard"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#1d4ed8] hover:bg-[#1e40af] px-4 text-sm font-medium text-white transition-colors whitespace-nowrap"
            >
              Open Overview
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              className="lg:hidden inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[#c9c5bc] bg-white px-3 text-sm font-medium text-[#18181b]"
            >
              {mobileMenuOpen ? "Close" : "Menu"}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            aria-label="Mobile menu"
            className="lg:hidden border-t border-[#e4e1da] bg-white px-4 py-3"
          >
            <div className="grid grid-cols-2 gap-2">
              {navLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-[48px] items-center rounded-lg border border-[#e4e1da] bg-[#faf9f6] px-3.5 text-sm font-medium text-[#18181b]"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </nav>
        )}
      </header>

      {/* Hero Section */}
      <section className="pt-12 sm:pt-20 pb-16 sm:pb-24 px-4 sm:px-6 text-center max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="w-full"
        >
          <p className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#e4e1da] text-xs font-medium text-[#5e5d58] mb-6">
            <span className="w-2 h-2 rounded-full bg-[#15803d]" />
            <span>Indian Markets Research &amp; Historical Replay</span>
          </p>

          <h1 className="text-3xl sm:text-5xl md:text-5xl font-semibold text-[#18181b] leading-[1.12] tracking-[-0.02em] mb-5 max-w-3xl mx-auto">
            Indian equities, macro trends, and{" "}
            <span className="text-[#1d4ed8]">crisis replay.</span>
          </h1>

          <p className="text-base sm:text-lg text-[#44444a] max-w-2xl mx-auto leading-relaxed mb-10">
            Track Nifty 50 company financials, RBI policy metrics, commodities,
            your own portfolio, and historical market shock timelines in one clear workspace.
          </p>

          {/* Main Product Preview Card */}
          <div className="mx-auto w-full max-w-4xl rounded-2xl bg-white p-4 sm:p-6 shadow-sm border border-[#e4e1da] text-left">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-[#e4e1da]">
              <div className="text-xs font-mono font-medium text-[#5e5d58]">
                NIFTY 50 BENCHMARK SNAPSHOT
              </div>
              <Link
                href="/dashboard"
                className="text-xs font-medium text-[#1d4ed8] hover:underline"
              >
                View full dashboard &rarr;
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Ticker Cards */}
              <div className="col-span-1 space-y-4 min-w-0">
                <Link
                  href="/equities/companies/RELIANCE"
                  className="block bg-[#faf9f6] rounded-xl p-4 border border-[#e4e1da] hover:border-[#1d4ed8]/60 transition-colors min-w-0"
                >
                  <div className="text-xs font-mono text-[#5e5d58] mb-1">
                    Reliance Ind.
                  </div>
                  <div className="text-2xl font-semibold text-[#18181b] font-mono tabular-nums break-words">
                    ₹{(rel?.price ?? 1221).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                  <div className={`text-sm font-medium font-mono tabular-nums mt-0.5 ${(rel?.change_pct ?? 0) >= 0 ? "text-[#15803d]" : "text-[#b91c1c]"}`}>
                    {(rel?.change_pct ?? 0) >= 0 ? "+" : ""}
                    {(rel?.change_pct ?? 0).toFixed(2)}%
                  </div>
                </Link>

                <Link
                  href="/equities/companies/TCS"
                  className="block bg-[#faf9f6] rounded-xl p-4 border border-[#e4e1da] hover:border-[#1d4ed8]/60 transition-colors min-w-0"
                >
                  <div className="text-xs font-mono text-[#5e5d58] mb-1">
                    TCS
                  </div>
                  <div className="text-2xl font-semibold text-[#18181b] font-mono tabular-nums break-words">
                    ₹{(tcs?.price ?? 2470.7).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                  <div className="text-sm font-medium text-[#5e5d58] font-mono tabular-nums mt-0.5">
                    NSE Close · {snapEq.meta?.display_date || "Latest"}
                  </div>
                </Link>
              </div>

              {/* Chart Area */}
              <div className="col-span-1 md:col-span-2 bg-[#faf9f6] rounded-xl p-4 sm:p-5 border border-[#e4e1da] flex flex-col justify-between min-h-[210px] min-w-0">
                <div className="flex flex-wrap justify-between items-start gap-3 mb-4">
                  <div className="min-w-0">
                    <div className="text-xs font-mono text-[#5e5d58] mb-1">
                      Nifty 50 Index
                    </div>
                    <div className="text-2xl sm:text-3xl font-semibold text-[#18181b] font-mono tabular-nums">
                      {(nifty?.price ?? 25274.85).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </div>
                    <div className={`text-sm font-medium font-mono tabular-nums mt-0.5 ${(nifty?.change ?? 0) >= 0 ? "text-[#15803d]" : "text-[#b91c1c]"}`}>
                      {(nifty?.change ?? 0) >= 0 ? "+" : ""}
                      {(nifty?.change ?? 0).toFixed(2)} ({(nifty?.changePct ?? 0) >= 0 ? "+" : ""}
                      {(nifty?.changePct ?? 0).toFixed(2)}%)
                    </div>
                  </div>
                  <div className="flex gap-1.5">
                    <span className="px-2.5 py-1 rounded-md border border-[#1d4ed8] bg-[#eff6ff] text-[#1d4ed8] text-xs font-mono font-medium">
                      1D
                    </span>
                    <span className="px-2.5 py-1 rounded-md text-[#5e5d58] text-xs font-mono font-medium">
                      1W
                    </span>
                    <span className="px-2.5 py-1 rounded-md text-[#5e5d58] text-xs font-mono font-medium">
                      1M
                    </span>
                  </div>
                </div>

                <svg
                  viewBox="0 0 400 100"
                  className="w-full h-24 stroke-[#1d4ed8] fill-transparent stroke-[2px]"
                >
                  <path
                    d="M0,80 L40,75 L80,85 L120,50 L160,60 L200,30 L240,40 L280,10 L320,25 L360,15 L400,0"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M0,80 L40,75 L80,85 L120,50 L160,60 L200,30 L240,40 L280,10 L320,25 L360,15 L400,0 L400,100 L0,100 Z"
                    className="fill-[#1d4ed8]/10 stroke-none"
                  />
                </svg>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Highlights Section */}
      <section className="py-14 sm:py-20 px-4 sm:px-6 max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div className="max-w-xl">
            <h2 className="text-2xl sm:text-4xl font-semibold text-[#18181b] tracking-[-0.02em] leading-tight mb-3">
              Built for researching Indian markets.
            </h2>
            <p className="text-base text-[#44444a] leading-relaxed">
              From RBI policy rates and commodity drivers to multi-year financial
              statements and historical crisis timelines.
            </p>
          </div>

          <Link
            href="/dashboard"
            className="inline-flex min-h-[44px] items-center justify-center px-4 rounded-lg border border-[#c9c5bc] bg-white hover:border-[#1d4ed8] text-sm font-medium text-[#18181b] transition-colors gap-1.5 self-start"
          >
            <span>Explore Overview</span>
            <Icon name="arrow_right" size={14} />
          </Link>
        </div>

        {/* 6 Feature Highlight Cards (flexible min-height so text never overflows boxes) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Card 1: Macro */}
          <Link href="/macro" className="block group min-w-0">
            <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-[#e4e1da] group-hover:border-[#1d4ed8]/60 transition-colors flex flex-col justify-between h-full min-w-0">
              <div className="bg-[#faf9f6] rounded-xl p-4 mb-5 border border-[#e4e1da] flex flex-col justify-between gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#5e5d58]">
                  <span className="font-semibold text-[#18181b]">
                    RBI &amp; MACRO
                  </span>
                  <span>{(snapEq.meta?.display_date || "LATEST").toUpperCase()}</span>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="bg-white p-2.5 rounded-lg border border-[#e4e1da] min-w-0">
                    <div className="text-xs text-[#5e5d58]">RBI Repo</div>
                    <div className="text-base font-semibold font-mono text-[#18181b] tabular-nums">
                      {snapMc.indicators?.rbi_repo?.value || "6.00%"}
                    </div>
                  </div>
                  <div className="bg-white p-2.5 rounded-lg border border-[#e4e1da] min-w-0">
                    <div className="text-xs text-[#5e5d58]">CPI Inflation</div>
                    <div className="text-base font-semibold font-mono text-[#b91c1c] tabular-nums">
                      {snapMc.indicators?.inflation?.value || "6.17%"}
                    </div>
                  </div>
                  <div className="bg-white p-2.5 rounded-lg border border-[#e4e1da] min-w-0">
                    <div className="text-xs text-[#5e5d58]">FX Reserves</div>
                    <div className="text-base font-semibold font-mono text-[#18181b] tabular-nums">
                      {snapMc.indicators?.forex?.value || "$700.87B"}
                    </div>
                  </div>
                  <div className="bg-white p-2.5 rounded-lg border border-[#e4e1da] min-w-0">
                    <div className="text-xs text-[#5e5d58]">Mfg PMI</div>
                    <div className="text-base font-semibold font-mono text-[#15803d] tabular-nums">
                      {snapMc.indicators?.pmi?.value || "56.5"}
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-[#18181b] mb-1.5 flex items-center justify-between gap-2">
                  <span>Macro Indicators</span>
                  <span className="text-xs text-[#1d4ed8] font-medium">
                    Open &rarr;
                  </span>
                </h3>
                <p className="text-sm text-[#44444a] leading-relaxed">
                  Track RBI policy rates, FII/DII flows, inflation (CPI/WPI), and
                  industrial production figures.
                </p>
              </div>
            </div>
          </Link>

          {/* Card 2: Screener */}
          <Link href="/screener" className="block group min-w-0">
            <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-[#e4e1da] group-hover:border-[#1d4ed8]/60 transition-colors flex flex-col justify-between h-full min-w-0">
              <div className="bg-[#faf9f6] rounded-xl p-4 mb-5 border border-[#e4e1da] flex flex-col justify-between gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#5e5d58]">
                  <span className="font-semibold text-[#18181b]">
                    NIFTY 50 SCREENER
                  </span>
                  <span>50 STOCKS</span>
                </div>

                <div className="space-y-2 text-xs font-mono">
                  <div className="flex flex-wrap items-center justify-between gap-2 py-2 px-2.5 rounded-lg bg-white border border-[#e4e1da]">
                    <span className="font-semibold text-[#18181b]">RELIANCE</span>
                    <span className="text-[#44444a]">P/E {rel?.pe_ratio?.toFixed(1) || "20.1"}x</span>
                    <span className="text-[#15803d]">ROE {rel?.roe?.toFixed(1) || "8.9"}%</span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 py-2 px-2.5 rounded-lg bg-white border border-[#e4e1da]">
                    <span className="font-semibold text-[#18181b]">TCS</span>
                    <span className="text-[#44444a]">P/E {tcs?.pe_ratio?.toFixed(1) || "16.4"}x</span>
                    <span className="text-[#15803d]">ROE {tcs?.roe?.toFixed(1) || "51.8"}%</span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 py-2 px-2.5 rounded-lg bg-white border border-[#e4e1da]">
                    <span className="font-semibold text-[#18181b]">HDFCBANK</span>
                    <span className="text-[#44444a]">P/E {hdfc?.pe_ratio?.toFixed(1) || "17.2"}x</span>
                    <span className="text-[#15803d]">ROE {hdfc?.roe?.toFixed(1) || "14.0"}%</span>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-[#18181b] mb-1.5 flex items-center justify-between gap-2">
                  <span>Nifty 50 Screener</span>
                  <span className="text-xs text-[#1d4ed8] font-medium">
                    Open &rarr;
                  </span>
                </h3>
                <p className="text-sm text-[#44444a] leading-relaxed">
                  Filter top Indian companies by market cap, P/E, ROE, and
                  dividend yield with presets and sliders.
                </p>
              </div>
            </div>
          </Link>

          {/* Card 3: Commodities & Explainers */}
          <Link href="/commodities" className="block group min-w-0">
            <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-[#e4e1da] group-hover:border-[#1d4ed8]/60 transition-colors flex flex-col justify-between h-full min-w-0">
              <div className="bg-[#faf9f6] rounded-xl p-4 mb-5 border border-[#e4e1da] flex flex-col justify-between gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#5e5d58]">
                  <span className="font-semibold text-[#18181b]">
                    COMMODITIES &amp; FX
                  </span>
                  <span>DAILY / WEEKEND</span>
                </div>

                <div className="space-y-2 text-xs font-mono">
                  <div className="p-2.5 rounded-lg bg-white border border-[#e4e1da]">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-0.5">
                      <span className="text-[#18181b] font-semibold">
                        Brent Crude (${(brent?.price ?? 87.5).toFixed(2)})
                      </span>
                      <span className={`font-medium ${Number(brent?.change_pct ?? 0) >= 0 ? "text-[#b91c1c]" : "text-[#15803d]"}`}>
                        {Number(brent?.change_pct ?? 0) >= 0 ? "+" : "-"}
                        {String(brent?.change_pct ?? "0").replace(/^[+-]/, "")}%
                      </span>
                    </div>
                    <div className="font-sans text-xs text-[#5e5d58]">
                      Adds import inflation &amp; margin watch for paints and aviation
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-white border border-[#e4e1da]">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-0.5">
                      <span className="text-[#18181b] font-semibold">
                        Gold Parity (₹{Math.round(gold?.price ?? 117007).toLocaleString("en-IN")})
                      </span>
                      <span className="text-[#5e5d58] font-medium">
                        {Number(gold?.change_pct ?? 0) >= 0 ? "+" : "-"}
                        {String(gold?.change_pct ?? "0").replace(/^[+-]/, "")}%
                      </span>
                    </div>
                    <div className="font-sans text-xs text-[#5e5d58]">
                      Affects jewellery demand and trade bill
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-[#18181b] mb-1.5 flex items-center justify-between gap-2">
                  <span>Commodities &amp; Notes</span>
                  <span className="text-xs text-[#1d4ed8] font-medium">
                    Open &rarr;
                  </span>
                </h3>
                <p className="text-sm text-[#44444a] leading-relaxed">
                  Daily and weekend impact breakdowns for gold, Brent crude,
                  silver, copper, and USD/INR.
                </p>
              </div>
            </div>
          </Link>

          {/* Card 4: Historical Crisis Replay */}
          <Link href="/replay" className="block group min-w-0">
            <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-[#e4e1da] group-hover:border-[#1d4ed8]/60 transition-colors flex flex-col justify-between h-full min-w-0">
              <div className="bg-[#faf9f6] rounded-xl p-4 mb-5 border border-[#e4e1da] flex flex-col justify-between gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#5e5d58]">
                  <span className="font-semibold text-[#18181b]">
                    CRISIS REPLAY
                  </span>
                  <span>DATED EPISODES</span>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="p-2.5 rounded-lg bg-white border border-[#e4e1da] flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[#18181b] font-semibold">
                        2008 Global Credit Crisis
                      </div>
                      <div className="font-mono text-[#5e5d58]">
                        Oct 15, 2008 · Sensex drop
                      </div>
                    </div>
                    <span className="font-mono text-[#b91c1c] font-semibold shrink-0">
                      -59.9%
                    </span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-white border border-[#e4e1da] flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[#18181b] font-semibold">
                        2020 Lockdown Crash
                      </div>
                      <div className="font-mono text-[#5e5d58]">
                        Mar 23, 2020 · Lower circuit
                      </div>
                    </div>
                    <span className="font-mono text-[#b91c1c] font-semibold shrink-0">
                      -39.6%
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-[#18181b] mb-1.5 flex items-center justify-between gap-2">
                  <span>Historical Replay</span>
                  <span className="text-xs text-[#1d4ed8] font-medium">
                    Open &rarr;
                  </span>
                </h3>
                <p className="text-sm text-[#44444a] leading-relaxed">
                  Step through 2008, 2016 demonetisation, and 2020 crash dates
                  using only what existed on each release date.
                </p>
              </div>
            </div>
          </Link>

          {/* Card 5: Indian Equities & Sector Indices */}
          <Link href="/equities" className="block group min-w-0">
            <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-[#e4e1da] group-hover:border-[#1d4ed8]/60 transition-colors flex flex-col justify-between h-full min-w-0">
              <div className="bg-[#faf9f6] rounded-xl p-4 mb-5 border border-[#e4e1da] flex flex-col justify-between gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#5e5d58]">
                  <span className="font-semibold text-[#18181b]">
                    SECTORS &amp; STATEMENTS
                  </span>
                  <span>{snapEq.sectors.length} INDICES</span>
                </div>

                <div className="space-y-2 text-xs font-mono">
                  <div className="p-2.5 rounded-lg bg-white border border-[#e4e1da] flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[#18181b] font-semibold">NIFTY IT</span>
                    <span className={`font-medium ${(niftyIt?.changePct ?? 0) >= 0 ? "text-[#15803d]" : "text-[#b91c1c]"}`}>
                      {(niftyIt?.changePct ?? 0) >= 0 ? "+" : ""}
                      {(niftyIt?.changePct ?? 0).toFixed(2)}%
                    </span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-white border border-[#e4e1da] flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[#18181b] font-semibold">
                      BANK NIFTY
                    </span>
                    <span className={`font-medium ${(niftyBank?.changePct ?? 0) >= 0 ? "text-[#15803d]" : "text-[#b91c1c]"}`}>
                      {(niftyBank?.changePct ?? 0) >= 0 ? "+" : ""}
                      {(niftyBank?.changePct ?? 0).toFixed(2)}%
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-[#18181b] mb-1.5 flex items-center justify-between gap-2">
                  <span>Equities &amp; Financials</span>
                  <span className="text-xs text-[#1d4ed8] font-medium">
                    Open &rarr;
                  </span>
                </h3>
                <p className="text-sm text-[#44444a] leading-relaxed">
                  Sector indices with charts plus 50 company profiles separating
                  bank accounting from non-financial balance sheets.
                </p>
              </div>
            </div>
          </Link>

          {/* Card 6: Portfolio Tracker */}
          <Link href="/portfolio" className="block group min-w-0">
            <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-[#e4e1da] group-hover:border-[#1d4ed8]/60 transition-colors flex flex-col justify-between h-full min-w-0">
              <div className="bg-[#faf9f6] rounded-xl p-4 mb-5 border border-[#e4e1da] flex flex-col justify-between gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#5e5d58]">
                  <span className="font-semibold text-[#18181b]">
                    PORTFOLIO TRACKER
                  </span>
                  <span>BROWSER SAVED</span>
                </div>

                <div className="space-y-2 text-xs font-mono">
                  <div className="p-2.5 rounded-lg bg-white border border-[#e4e1da] flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[#18181b] font-semibold">
                      Holdings Value
                    </span>
                    <span className="text-[#15803d] font-semibold">
                      +10.29% Gain
                    </span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-white border border-[#e4e1da] flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[#18181b] font-semibold">
                      Custom Positions
                    </span>
                    <span className="text-[#5e5d58]">Add, Edit &amp; Track</span>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-[#18181b] mb-1.5 flex items-center justify-between gap-2">
                  <span>Portfolio Manager</span>
                  <span className="text-xs text-[#1d4ed8] font-medium">
                    Open &rarr;
                  </span>
                </h3>
                <p className="text-sm text-[#44444a] leading-relaxed">
                  Add stock positions stored locally in your browser with profit/loss
                  and sector concentration breakdowns.
                </p>
              </div>
            </div>
          </Link>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-16 sm:py-24 px-4 text-center border-t border-[#e4e1da] bg-white">
        <h2 className="text-2xl sm:text-4xl font-semibold text-[#18181b] tracking-[-0.02em] mb-6">
          Explore the Indian market workspace.
        </h2>
        <Link
          href="/dashboard"
          className="inline-flex min-h-[48px] items-center justify-center px-7 rounded-lg bg-[#1d4ed8] hover:bg-[#1e40af] text-white text-base font-medium transition-colors"
        >
          Open Overview
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#e4e1da] bg-[#faf9f6] py-8 px-4 text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <img src="/icon.svg" className="w-5 h-5" alt="Piedmont" />
          <span className="font-semibold text-sm text-[#18181b]">Piedmont</span>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-[#5e5d58]">
          <span>Piedmont · Indian Market Research</span>
          <Link href="/legal/privacy" className="hover:text-[#18181b] underline">
            Legal &amp; Privacy
          </Link>
        </div>
      </footer>
    </div>
  );
}
