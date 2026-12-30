'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  Search,
  TrendingUp,
  TrendingDown,
  X,
  ChevronRight,
  SlidersHorizontal,
  Activity,
  Layers,
  BarChart3,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import equitiesSnapshot from '../data/equities_snapshot.json';
import { INSTITUTIONAL_UNIVERSE, Company } from '../lib/institutional-universe';
import { getApiBase } from '../lib/api-client';

interface Constituent {
  symbol: string;
  name: string;
  weight: string;
  price: number;
  changePct: number;
}

interface SectorIndex {
  key: string;
  name: string;
  symbol: string;
  category: string;
  price: number;
  change: number;
  changePct: number;
  pe: number;
  pb: number;
  divYield: number;
  high52: number;
  low52: number;
  description: string;
  sparkline: number[];
  constituents: Constituent[];
  chartData: {
    '1D': { points: string; high: number; low: number; change: string };
    '1W': { points: string; high: number; low: number; change: string };
    '1M': { points: string; high: number; low: number; change: string };
    '1Y': { points: string; high: number; low: number; change: string };
    'ALL': { points: string; high: number; low: number; change: string };
  };
}

const SECTOR_INDICES: SectorIndex[] = (
  equitiesSnapshot as unknown as { sectors: SectorIndex[] }
).sectors;

function formatMcap(mcap: number): string {
  if (mcap >= 1e12) return `₹${(mcap / 1e12).toFixed(2)}L Cr`;
  if (mcap >= 1e7) return `₹${Math.round(mcap / 1e7).toLocaleString('en-IN')} Cr`;
  return `₹${mcap.toLocaleString('en-IN')}`;
}

export default function EquitiesOverviewPage() {
  const [universe, setUniverse] = useState<Company[]>(INSTITUTIONAL_UNIVERSE);
  const [selectedSector, setSelectedSector] = useState<SectorIndex | null>(null);
  const [activeTimeframe, setActiveTimeframe] = useState<'1D' | '1W' | '1M' | '1Y' | 'ALL'>('1D');
  const [search, setSearch] = useState('');
  const [sectorFilter, setSectorFilter] = useState('All');

  useEffect(() => {
    async function syncLive() {
      try {
        const res = await fetch(`${getApiBase()}/api/company/list`);
        if (res.ok) {
          const liveList = await res.json();
          if (Array.isArray(liveList) && liveList.length > 0) {
            const liveMap = new Map<string, { price?: number; change_pct?: number; marketCap?: number }>();
            liveList.forEach((d: { id?: string; symbol?: string; price?: number; change_pct?: number; marketCap?: number }) => {
              const sym = (d.id || d.symbol || '').replace(/\.NS$/i, '').toUpperCase();
              if (sym) liveMap.set(sym, d);
            });
            setUniverse((prev) =>
              prev.map((comp) => {
                const live = liveMap.get(comp.symbol);
                return live && live.price
                  ? {
                      ...comp,
                      price: live.price,
                      change_pct: live.change_pct ?? comp.change_pct,
                      market_cap: live.marketCap || comp.market_cap,
                    }
                  : comp;
              })
            );
          }
        }
      } catch {
        // Snapshot stays active
      }
    }
    syncLive();
  }, []);

  const sortedByChange = useMemo(
    () => [...universe].sort((a, b) => b.change_pct - a.change_pct),
    [universe]
  );
  const topGainers = sortedByChange.slice(0, 5);
  const topLosers = useMemo(
    () => [...universe].sort((a, b) => a.change_pct - b.change_pct).slice(0, 5),
    [universe]
  );

  const sectorsList = useMemo(
    () => ['All', ...Array.from(new Set(universe.map((c) => c.sector))).sort()],
    [universe]
  );

  const filteredCompanies = useMemo(
    () =>
      universe.filter((c) => {
        const matchSearch =
          c.name.toLowerCase().includes(search.toLowerCase()) ||
          c.symbol.toLowerCase().includes(search.toLowerCase());
        const matchSector = sectorFilter === 'All' || c.sector === sectorFilter;
        return matchSearch && matchSector;
      }),
    [universe, search, sectorFilter]
  );

  return (
    <div className="w-full max-w-6xl mx-auto text-[#18181b] pb-12">
      <div className="flex flex-col gap-6 sm:gap-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#e4e1da] pb-5">
          <div className="min-w-0">
            <div className="text-xs font-mono text-[#5e5d58] mb-1">
              National Stock Exchange of India
            </div>
            <h1 className="text-2xl sm:text-4xl font-semibold tracking-[-0.02em] text-[#18181b]">
              Indian Equities &amp; Sector Indices
            </h1>
            <p className="text-sm sm:text-base text-[#44444a] mt-1.5 max-w-2xl leading-relaxed">
              Sector indices with interactive charts plus company profiles and multi-year statements for Nifty 50 stocks.
            </p>
          </div>

          <Link
            href="/screener"
            className="inline-flex min-h-[44px] items-center gap-2 px-4 rounded-lg border border-[#c9c5bc] bg-white hover:border-[#1d4ed8] text-sm font-medium text-[#18181b] transition-colors shrink-0 self-start md:self-auto"
          >
            <SlidersHorizontal className="w-4 h-4 text-[#1d4ed8]" />
            <span>Open Screener</span>
          </Link>
        </div>

        {/* Sector Indices Grid */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-[#1d4ed8]" />
              <h2 className="text-lg font-semibold text-[#18181b]">
                Sector &amp; Benchmark Indices
              </h2>
            </div>
            <span className="text-xs font-mono text-[#5e5d58]">
              Select any card to view chart
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {SECTOR_INDICES.map((idx) => {
              const isPositive = idx.changePct >= 0;
              return (
                <div
                  key={idx.key}
                  onClick={() => {
                    setSelectedSector(idx);
                    setActiveTimeframe('1D');
                  }}
                  className="bg-white border border-[#e4e1da] hover:border-[#1d4ed8] rounded-2xl p-4 cursor-pointer transition-colors shadow-sm group flex flex-col justify-between min-w-0"
                >
                  <div className="flex justify-between items-start gap-2 mb-2">
                    <div className="min-w-0">
                      <span className="text-xs font-mono text-[#5e5d58] block truncate">
                        {idx.category}
                      </span>
                      <h3 className="text-base font-semibold text-[#18181b] group-hover:text-[#1d4ed8] transition-colors break-words">
                        {idx.name}
                      </h3>
                    </div>
                    <span
                      className={`text-xs font-mono font-semibold px-2 py-0.5 rounded shrink-0 tabular-nums ${
                        isPositive
                          ? 'bg-[#dcfce7] text-[#15803d]'
                          : 'bg-[#fee2e2] text-[#b91c1c]'
                      }`}
                    >
                      {isPositive ? '+' : ''}
                      {idx.changePct.toFixed(2)}%
                    </span>
                  </div>

                  <div className="flex items-end justify-between gap-2 mt-3">
                    <div className="min-w-0">
                      <div className="text-xl font-semibold font-mono text-[#18181b] tabular-nums">
                        {idx.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </div>
                      <div className="text-xs font-mono text-[#5e5d58]">
                        P/E {idx.pe}x · Div {idx.divYield}%
                      </div>
                    </div>

                    <div className="w-16 h-8 flex items-center justify-end shrink-0">
                      <svg viewBox="0 0 70 30" className="w-full h-full overflow-visible">
                        <polyline
                          fill="none"
                          stroke={isPositive ? '#15803d' : '#b91c1c'}
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          points={idx.sparkline
                            .map((val, i) => {
                              const min = Math.min(...idx.sparkline);
                              const max = Math.max(...idx.sparkline);
                              const range = max - min || 1;
                              const y = 26 - ((val - min) / range) * 22;
                              const x = (i / (idx.sparkline.length - 1)) * 68;
                              return `${x},${y}`;
                            })
                            .join(' ')}
                        />
                      </svg>
                    </div>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-[#e4e1da] flex items-center justify-between gap-2 text-xs text-[#5e5d58]">
                    <span className="truncate">Top: {idx.constituents[0]?.name.split(' ')[0]}</span>
                    <span className="text-[#1d4ed8] font-medium shrink-0">
                      Open Chart &rarr;
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top Gainers & Losers */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="bg-white border border-[#e4e1da] rounded-2xl p-5 shadow-sm min-w-0">
            <div className="flex items-center justify-between mb-3 border-b border-[#e4e1da] pb-3">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#15803d]" />
                <h3 className="text-sm font-semibold text-[#18181b]">
                  Top Gainers
                </h3>
              </div>
              <span className="text-xs font-mono text-[#5e5d58]">NIFTY 50</span>
            </div>

            <div className="space-y-2">
              {topGainers.map((c) => (
                <Link
                  key={c.symbol}
                  href={`/equities/companies/${c.symbol}`}
                  className="flex items-center justify-between gap-2 p-3 rounded-xl bg-[#faf9f6] border border-[#e4e1da] hover:border-[#15803d]/60 transition-colors min-w-0"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="font-mono text-sm font-semibold text-[#18181b] shrink-0">
                      {c.symbol}
                    </span>
                    <span className="text-xs text-[#5e5d58] truncate">
                      {c.name}
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className="font-mono text-xs font-semibold text-[#18181b] tabular-nums">
                      ₹{c.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                    <span className="font-mono text-xs font-semibold text-[#15803d] bg-[#dcfce7] px-2 py-0.5 rounded tabular-nums">
                      +{c.change_pct.toFixed(2)}%
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="bg-white border border-[#e4e1da] rounded-2xl p-5 shadow-sm min-w-0">
            <div className="flex items-center justify-between mb-3 border-b border-[#e4e1da] pb-3">
              <div className="flex items-center gap-2">
                <TrendingDown className="w-4 h-4 text-[#b91c1c]" />
                <h3 className="text-sm font-semibold text-[#18181b]">
                  Top Decliners
                </h3>
              </div>
              <span className="text-xs font-mono text-[#5e5d58]">NIFTY 50</span>
            </div>

            <div className="space-y-2">
              {topLosers.map((c) => (
                <Link
                  key={c.symbol}
                  href={`/equities/companies/${c.symbol}`}
                  className="flex items-center justify-between gap-2 p-3 rounded-xl bg-[#faf9f6] border border-[#e4e1da] hover:border-[#b91c1c]/60 transition-colors min-w-0"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="font-mono text-sm font-semibold text-[#18181b] shrink-0">
                      {c.symbol}
                    </span>
                    <span className="text-xs text-[#5e5d58] truncate">
                      {c.name}
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className="font-mono text-xs font-semibold text-[#18181b] tabular-nums">
                      ₹{c.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                    <span className="font-mono text-xs font-semibold text-[#b91c1c] bg-[#fee2e2] px-2 py-0.5 rounded tabular-nums">
                      {c.change_pct.toFixed(2)}%
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Complete Nifty 50 Directory */}
        <div className="bg-white border border-[#e4e1da] rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#e4e1da] pb-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-[#1d4ed8]" />
                <h2 className="text-lg font-semibold text-[#18181b]">
                  Nifty 50 Constituents
                </h2>
              </div>
              <p className="text-sm text-[#44444a] mt-0.5">
                Select any company to open price charts, ratios, and balance sheets
              </p>
            </div>

            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#5e5d58]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search symbol or name..."
                className="w-full min-h-[44px] bg-[#faf9f6] border border-[#c9c5bc] rounded-lg pl-9 pr-8 text-base text-[#18181b] placeholder-[#5e5d58] outline-none focus:border-[#1d4ed8]"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5e5d58] hover:text-[#18181b] p-1"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {sectorsList.map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => setSectorFilter(sec)}
                className={`min-h-[38px] px-3 rounded-lg text-xs font-medium transition-colors border ${
                  sectorFilter === sec
                    ? 'bg-[#1d4ed8] text-white border-[#1d4ed8]'
                    : 'bg-[#faf9f6] hover:bg-[#f3f1ec] text-[#44444a] border-[#e4e1da]'
                }`}
              >
                {sec}
              </button>
            ))}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#e4e1da] bg-[#faf9f6] text-xs font-medium text-[#5e5d58]">
                  <th className="py-3 px-3">Company</th>
                  <th className="py-3 px-3">Sector</th>
                  <th className="py-3 px-3 text-right">Price</th>
                  <th className="py-3 px-3 text-right">Day Chg</th>
                  <th className="py-3 px-3 text-right">Mkt Cap</th>
                  <th className="py-3 px-3 text-right">P/E</th>
                  <th className="py-3 px-3 text-right">ROE</th>
                  <th className="py-3 px-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e4e1da] text-sm">
                {filteredCompanies.map((c) => {
                  const isPositive = c.change_pct >= 0;
                  return (
                    <tr key={c.symbol} className="hover:bg-[#faf9f6] transition-colors">
                      <td className="py-3 px-3">
                        <Link
                          href={`/equities/companies/${c.symbol}`}
                          className="flex flex-col hover:text-[#1d4ed8]"
                        >
                          <span className="font-mono font-semibold text-[#18181b]">
                            {c.symbol}
                          </span>
                          <span className="text-xs text-[#5e5d58] truncate max-w-[180px]">
                            {c.name}
                          </span>
                        </Link>
                      </td>

                      <td className="py-3 px-3">
                        <span className="text-xs text-[#44444a] bg-[#f3f1ec] px-2 py-0.5 rounded">
                          {c.sector}
                        </span>
                      </td>

                      <td className="py-3 px-3 text-right font-mono font-medium text-[#18181b] tabular-nums whitespace-nowrap">
                        ₹{c.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>

                      <td className="py-3 px-3 text-right tabular-nums whitespace-nowrap">
                        <span
                          className={`font-mono text-xs font-semibold px-2 py-0.5 rounded ${
                            isPositive
                              ? 'bg-[#dcfce7] text-[#15803d]'
                              : 'bg-[#fee2e2] text-[#b91c1c]'
                          }`}
                        >
                          {isPositive ? '+' : ''}
                          {c.change_pct.toFixed(2)}%
                        </span>
                      </td>

                      <td className="py-3 px-3 text-right font-mono text-[#44444a] tabular-nums whitespace-nowrap">
                        {formatMcap(c.market_cap)}
                      </td>

                      <td className="py-3 px-3 text-right font-mono text-[#5e5d58] tabular-nums">
                        {c.pe_ratio ? `${c.pe_ratio.toFixed(1)}x` : '-'}
                      </td>

                      <td className="py-3 px-3 text-right font-mono text-[#15803d] font-medium tabular-nums">
                        {c.roe ? `${c.roe.toFixed(1)}%` : '-'}
                      </td>

                      <td className="py-3 px-3 text-right">
                        <Link
                          href={`/equities/companies/${c.symbol}`}
                          className="inline-flex min-h-[38px] items-center gap-1 px-3 rounded-lg bg-[#eff6ff] hover:bg-[#dbeafe] text-xs font-medium text-[#1d4ed8] whitespace-nowrap"
                        >
                          <span>View</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Sector Chart Modal */}
      <AnimatePresence>
        {selectedSector && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
            onClick={() => setSelectedSector(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white border border-[#e4e1da] rounded-2xl w-full max-w-3xl overflow-hidden shadow-xl text-[#18181b] flex flex-col max-h-[90vh]"
            >
              <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-[#e4e1da]">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-[#eff6ff] flex items-center justify-center shrink-0 mt-0.5">
                    <Activity className="w-4 h-4 text-[#1d4ed8]" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-base text-[#18181b]">
                        {selectedSector.name}
                      </span>
                      <span className="text-xs font-mono text-[#5e5d58] bg-[#f3f1ec] px-2 py-0.5 rounded">
                        {selectedSector.symbol}
                      </span>
                    </div>
                    <p className="text-sm text-[#44444a] mt-0.5 break-words">
                      {selectedSector.description}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedSector(null)}
                  className="min-h-[44px] min-w-[44px] rounded-lg bg-[#faf9f6] border border-[#e4e1da] inline-flex items-center justify-center text-[#5e5d58] hover:text-[#18181b] shrink-0"
                  aria-label="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5 overflow-y-auto space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 bg-[#faf9f6] p-4 rounded-xl border border-[#e4e1da]">
                  <div>
                    <div className="text-xs text-[#5e5d58]">Current Level</div>
                    <div className="text-2xl sm:text-3xl font-semibold font-mono text-[#18181b] tabular-nums">
                      {selectedSector.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 mt-1">
                      <span
                        className={`text-xs font-mono font-semibold px-2 py-0.5 rounded ${
                          selectedSector.changePct >= 0
                            ? 'text-[#15803d] bg-[#dcfce7]'
                            : 'text-[#b91c1c] bg-[#fee2e2]'
                        }`}
                      >
                        {selectedSector.changePct >= 0 ? '+' : ''}
                        {selectedSector.changePct.toFixed(2)}% ({selectedSector.chartData[activeTimeframe].change})
                      </span>
                      <span className="text-xs font-mono text-[#5e5d58]">
                        High {selectedSector.chartData[activeTimeframe].high.toLocaleString()} · Low{' '}
                        {selectedSector.chartData[activeTimeframe].low.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1 bg-[#f3f1ec] p-1 rounded-lg border border-[#e4e1da]">
                    {(['1D', '1W', '1M', '1Y', 'ALL'] as const).map((tf) => (
                      <button
                        type="button"
                        key={tf}
                        onClick={() => setActiveTimeframe(tf)}
                        className={`min-h-[36px] px-3 rounded-md text-xs font-mono transition-colors ${
                          activeTimeframe === tf
                            ? 'bg-white text-[#18181b] font-semibold shadow-sm'
                            : 'text-[#5e5d58] hover:text-[#18181b]'
                        }`}
                      >
                        {tf}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="h-52 bg-white p-4 rounded-xl border border-[#e4e1da] flex flex-col justify-between">
                  <div className="flex justify-between items-center text-xs font-mono text-[#5e5d58]">
                    <span>High: {selectedSector.chartData[activeTimeframe].high.toLocaleString()}</span>
                    <span>{activeTimeframe} Trend</span>
                  </div>

                  <svg viewBox="0 0 400 100" className="w-full h-32 overflow-visible">
                    <defs>
                      <linearGradient id="sectorGradLight" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#1d4ed8" stopOpacity="0.22" />
                        <stop offset="100%" stopColor="#1d4ed8" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>
                    <path
                      d={`${selectedSector.chartData[activeTimeframe].points} L 400,100 L 0,100 Z`}
                      fill="url(#sectorGradLight)"
                    />
                    <path
                      d={selectedSector.chartData[activeTimeframe].points}
                      fill="none"
                      stroke="#1d4ed8"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>

                  <div className="flex justify-between items-center text-xs font-mono text-[#5e5d58]">
                    <span>Low: {selectedSector.chartData[activeTimeframe].low.toLocaleString()}</span>
                    <span>NSE Sector Snapshot</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="bg-[#faf9f6] border border-[#e4e1da] p-3 rounded-xl">
                    <span className="text-xs text-[#5e5d58] block">52W High</span>
                    <span className="font-mono text-sm font-semibold text-[#18181b] tabular-nums">
                      {selectedSector.high52.toLocaleString()}
                    </span>
                  </div>
                  <div className="bg-[#faf9f6] border border-[#e4e1da] p-3 rounded-xl">
                    <span className="text-xs text-[#5e5d58] block">52W Low</span>
                    <span className="font-mono text-sm font-semibold text-[#18181b] tabular-nums">
                      {selectedSector.low52.toLocaleString()}
                    </span>
                  </div>
                  <div className="bg-[#faf9f6] border border-[#e4e1da] p-3 rounded-xl">
                    <span className="text-xs text-[#5e5d58] block">P/E Ratio</span>
                    <span className="font-mono text-sm font-semibold text-[#1d4ed8] tabular-nums">
                      {selectedSector.pe}x
                    </span>
                  </div>
                  <div className="bg-[#faf9f6] border border-[#e4e1da] p-3 rounded-xl">
                    <span className="text-xs text-[#5e5d58] block">Div Yield</span>
                    <span className="font-mono text-sm font-semibold text-[#15803d] tabular-nums">
                      {selectedSector.divYield}%
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-sm font-semibold text-[#18181b]">
                    Top Constituents ({selectedSector.name})
                  </div>

                  <div className="space-y-2">
                    {selectedSector.constituents.map((item) => (
                      <Link
                        key={item.symbol}
                        href={`/equities/companies/${item.symbol}`}
                        className="flex items-center justify-between gap-2 p-3 rounded-xl bg-[#faf9f6] border border-[#e4e1da] hover:border-[#1d4ed8] transition-colors min-w-0"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="text-xs font-mono bg-white text-[#1d4ed8] px-2 py-0.5 rounded border border-[#e4e1da] shrink-0">
                            {item.weight}
                          </span>
                          <div className="min-w-0">
                            <span className="font-mono font-semibold text-[#18181b] text-sm block">
                              {item.symbol}
                            </span>
                            <span className="text-xs text-[#5e5d58] truncate block">
                              {item.name}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5 shrink-0">
                          <div className="text-right">
                            <span className="font-mono text-xs font-semibold text-[#18181b] block">
                              ₹{item.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                            </span>
                            <span
                              className={`font-mono text-xs ${
                                item.changePct >= 0 ? 'text-[#15803d]' : 'text-[#b91c1c]'
                              }`}
                            >
                              {item.changePct >= 0 ? '+' : ''}
                              {item.changePct.toFixed(2)}%
                            </span>
                          </div>
                          <ChevronRight className="w-4 h-4 text-[#5e5d58]" />
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
