'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Layers,
  ArrowUpRight,
  ArrowDownRight,
  Search,
  ChevronRight,
  BarChart2,
  DollarSign,
  History,
  Activity,
} from 'lucide-react';
import PriceChart from '../components/PriceChart';
import equitiesSnapshot from '../data/equities_snapshot.json';
import macroSnapshot from '../data/macro_snapshot.json';
import type { Company } from '../lib/institutional-universe';

interface BenchmarkCard {
  id: string;
  symbol: string;
  name: string;
  price: string;
  change: string;
  pct: string;
  isPos: boolean;
  high: string;
  low: string;
  pe: string;
}

type SnapshotIdx = {
  id: string;
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePct: number;
  dayHigh: number;
  dayLow: number;
  pe: string;
};

type SnapshotSector = {
  name: string;
  changePct: number;
  constituents?: { symbol: string }[];
};

const snapEq = equitiesSnapshot as unknown as {
  meta?: { display_date?: string };
  indices: Record<string, SnapshotIdx>;
  sectors: SnapshotSector[];
  universe: Company[];
};

const snapMc = macroSnapshot as unknown as {
  meta?: { fetched_at?: string };
  indicators: Record<string, { name: string; value: string; trend: string; date: string }>;
  macro_notes?: { cpi_food?: string; wpi_fuel?: string; wpi_mfg?: string };
  commodities: Record<string, { name: string; price: number; change_pct: string; prefix: string; unit: string }>;
};

const formatIdx = (idx: SnapshotIdx, decimals = 2): BenchmarkCard => {
  const isPos = idx.change >= 0;
  return {
    id: idx.id,
    symbol: idx.symbol,
    name: idx.name,
    price: idx.price.toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }),
    change: `${isPos ? '+' : ''}${idx.change.toFixed(2)}`,
    pct: `${isPos ? '+' : ''}${idx.changePct.toFixed(2)}%`,
    isPos,
    high: idx.dayHigh.toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }),
    low: idx.dayLow.toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }),
    pe: idx.pe,
  };
};

const PRIMARY_BENCHMARKS: BenchmarkCard[] = [
  formatIdx(snapEq.indices.nifty50),
  formatIdx(snapEq.indices.sensex),
  formatIdx(snapEq.indices.banknifty),
  formatIdx(snapEq.indices.vix),
];

const SECTORS = snapEq.sectors.slice(0, 8).map((s) => ({
  name: s.name.replace('NIFTY 50 Benchmark', 'Nifty 50').replace('NIFTY ', 'Nifty '),
  change: `${s.changePct >= 0 ? '+' : ''}${s.changePct.toFixed(2)}%`,
  isPos: s.changePct >= 0,
  leader: (s.constituents || []).slice(0, 2).map((c) => c.symbol).join(', ') || 'Top weighted constituents',
}));

const ind = snapMc.indicators;
const com = snapMc.commodities;

const MACRO_HIGHLIGHTS = [
  {
    label: `RBI Repo Rate (${ind.rbi_repo?.date || 'MPC'})`,
    value: ind.rbi_repo?.value || '6.00%',
    subtext: `SDF ${ind.sdf?.value || '5.75%'} · MSF ${ind.msf?.value || '6.25%'}`,
    href: `/learn/rbi-repo-rate?val=${encodeURIComponent(ind.rbi_repo?.value || '6.00%')}&date=${encodeURIComponent(ind.rbi_repo?.date || '')}&trend=${ind.rbi_repo?.trend || 'Stable'}`,
  },
  {
    label: `CPI Inflation (${ind.inflation?.date || 'Latest'})`,
    value: ind.inflation?.value || '6.17%',
    subtext: `Food CPI ${snapMc.macro_notes?.cpi_food || '9.04%'} · RBI tolerance 4% ±2%`,
    href: `/learn/cpi-inflation?val=${encodeURIComponent(ind.inflation?.value || '')}&date=${encodeURIComponent(ind.inflation?.date || '')}&trend=${ind.inflation?.trend || 'Up'}`,
  },
  {
    label: `WPI Inflation (${ind.wpi?.date || 'Latest'})`,
    value: ind.wpi?.value || '11.92%',
    subtext: `Fuel ${snapMc.macro_notes?.wpi_fuel || '31.22%'} · Mfg ${snapMc.macro_notes?.wpi_mfg || '9.05%'}`,
    href: `/learn/wpi-inflation?val=${encodeURIComponent(ind.wpi?.value || '')}&date=${encodeURIComponent(ind.wpi?.date || '')}&trend=${ind.wpi?.trend || 'Down'}`,
  },
  {
    label: `Forex Reserves (${ind.forex?.date || 'RBI'})`,
    value: ind.forex?.value || '$700.87B',
    subtext: '~10+ months import cover',
    href: `/learn/forex-reserves?val=${encodeURIComponent(ind.forex?.value || '')}&date=${encodeURIComponent(ind.forex?.date || '')}&trend=${ind.forex?.trend || 'Down'}`,
  },
  {
    label: `10Y G-Sec Yield (${ind.gsec_10y?.date || 'Latest'})`,
    value: ind.gsec_10y?.value || '7.25%',
    subtext: 'Benchmark sovereign bond yield',
    href: `/learn/10y-g-sec-yield?val=${encodeURIComponent(ind.gsec_10y?.value || '')}&date=${encodeURIComponent(ind.gsec_10y?.date || '')}&trend=${ind.gsec_10y?.trend || 'Stable'}`,
  },
  {
    label: 'USD / INR',
    value: `₹${(com.usd_inr?.price ?? 93.57).toFixed(2)}`,
    subtext: 'Spot currency reference',
    href: '/learn/usd-inr',
  },
  {
    label: 'Brent Crude Oil',
    value: `$${(com.crude_oil?.price ?? 87.5).toFixed(2)}`,
    subtext: `/bbl · Energy & paint watch`,
    href: '/learn/crude-oil',
  },
  {
    label: 'Gold (INR Parity / 10g)',
    value: `₹${Math.round(com.gold?.price ?? 117007).toLocaleString('en-IN')}`,
    subtext: 'COMEX landed equivalent',
    href: '/learn/gold',
  },
];

const sortedUniverseDesc = [...snapEq.universe].sort((a, b) => b.change_pct - a.change_pct);
const sortedUniverseAsc = [...snapEq.universe].sort((a, b) => a.change_pct - b.change_pct);

const TOP_GAINERS = sortedUniverseDesc.slice(0, 4).map((c) => ({
  symbol: c.symbol,
  name: c.name,
  price: `₹${c.price.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
  change: `${c.change_pct >= 0 ? '+' : ''}${c.change_pct.toFixed(2)}%`,
}));

const TOP_DRAGGERS = sortedUniverseAsc.slice(0, 4).map((c) => ({
  symbol: c.symbol,
  name: c.name,
  price: `₹${c.price.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
  change: `${c.change_pct >= 0 ? '+' : ''}${c.change_pct.toFixed(2)}%`,
}));

const advCount = snapEq.universe.filter((c) => c.change_pct > 0).length;
const decCount = snapEq.universe.filter((c) => c.change_pct < 0).length;
const advRatio = decCount > 0 ? (advCount / decCount).toFixed(2) : String(advCount);
const advPctWidth = Math.round((advCount / Math.max(1, snapEq.universe.length)) * 100);

const parseCrFlow = (val?: string) => {
  if (!val) return 0;
  const num = Number(val.replace(/[^\d.-]/g, ''));
  return Number.isFinite(num) ? num : 0;
};
const fiiVal = parseCrFlow(ind.fii_flows?.value);
const diiVal = parseCrFlow(ind.dii_flows?.value);
const combinedFlow = fiiVal + diiVal;
const flowDate = ind.fii_flows?.date || snapEq.meta?.display_date || 'Latest Session';

export default function DashboardOverviewPage() {
  const [activeBenchmark, setActiveBenchmark] = useState<'nifty50' | 'sensex' | 'banknifty'>('nifty50');

  const selectedObj =
    PRIMARY_BENCHMARKS.find((b) => b.id === activeBenchmark) || PRIMARY_BENCHMARKS[0];

  return (
    <div className="w-full text-[#18181b]">
      <div className="w-full max-w-6xl mx-auto flex flex-col gap-6 sm:gap-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#e4e1da] pb-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1.5 text-xs font-mono text-[#5e5d58]">
              <span>NSE &amp; BSE BENCHMARKS</span>
              <span>·</span>
              <span>INDIAN MARKETS</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-semibold text-[#18181b] tracking-[-0.02em]">
              Market Overview
            </h1>

            <p className="text-sm sm:text-base text-[#44444a] mt-1.5 max-w-2xl leading-relaxed">
              Benchmark index moves, policy rates, fund flows, and sector rotation
              across Indian equities.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              href="/screener"
              className="inline-flex min-h-[44px] items-center gap-1.5 px-4 rounded-lg bg-white hover:border-[#1d4ed8] border border-[#c9c5bc] text-sm font-medium text-[#18181b] transition-colors"
            >
              <Search size={15} />
              <span>Screener</span>
            </Link>

            <Link
              href="/replay"
              className="inline-flex min-h-[44px] items-center gap-1.5 px-4 rounded-lg bg-[#1d4ed8] hover:bg-[#1e40af] text-white font-medium text-sm transition-colors"
            >
              <History size={15} />
              <span>Crisis Replay</span>
            </Link>
          </div>
        </div>

        {/* 4 Benchmark Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PRIMARY_BENCHMARKS.map((b) => {
            const isSelected = activeBenchmark === b.id;
            return (
              <div
                key={b.id}
                onClick={() => {
                  if (b.id === 'nifty50' || b.id === 'sensex' || b.id === 'banknifty') {
                    setActiveBenchmark(b.id);
                  }
                }}
                className={`bg-white rounded-2xl p-5 border transition-colors cursor-pointer shadow-sm min-w-0 ${
                  isSelected
                    ? 'border-[#1d4ed8] ring-1 ring-[#1d4ed8]/20'
                    : 'border-[#e4e1da] hover:border-[#c9c5bc]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="font-mono font-semibold text-sm text-[#18181b] truncate">
                    {b.name}
                  </span>
                  <span
                    className={`inline-flex items-center gap-0.5 font-mono text-xs font-semibold px-2 py-0.5 rounded shrink-0 ${
                      b.isPos
                        ? 'bg-[#dcfce7] text-[#15803d]'
                        : 'bg-[#fee2e2] text-[#b91c1c]'
                    }`}
                  >
                    {b.isPos ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
                    {b.pct}
                  </span>
                </div>

                <div className="font-mono text-2xl sm:text-3xl font-semibold text-[#18181b] tabular-nums my-1 break-words">
                  {b.price}
                </div>

                <div className="text-xs font-mono text-[#5e5d58] flex flex-wrap items-center justify-between gap-2 pt-2.5 mt-2 border-t border-[#e4e1da]">
                  <span>
                    {b.low} – {b.high}
                  </span>
                  <span className="font-semibold text-[#18181b]">
                    {b.id === 'vix' ? `Volatility: ${b.pe}` : `P/E: ${b.pe}`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Interactive Main Benchmark Chart */}
        <div className="bg-white rounded-2xl border border-[#e4e1da] p-4 sm:p-6 shadow-sm space-y-4 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#e4e1da] pb-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex flex-wrap items-center gap-1 bg-[#f3f1ec] p-1 rounded-xl border border-[#e4e1da]">
                {(['nifty50', 'sensex', 'banknifty'] as const).map((key) => {
                  const labels = {
                    nifty50: 'NIFTY 50',
                    sensex: 'SENSEX',
                    banknifty: 'BANK NIFTY',
                  };
                  const active = activeBenchmark === key;
                  return (
                    <button
                      key={key}
                      onClick={() => setActiveBenchmark(key)}
                      className={`min-h-[38px] px-3.5 rounded-lg text-xs font-semibold font-mono transition-colors ${
                        active
                          ? 'bg-white text-[#18181b] shadow-sm'
                          : 'text-[#5e5d58] hover:text-[#18181b]'
                      }`}
                    >
                      {labels[key]}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-baseline gap-2 font-mono">
                <span className="text-lg font-semibold text-[#18181b] tabular-nums">
                  {selectedObj.price}
                </span>
                <span
                  className={`text-xs font-semibold tabular-nums ${
                    selectedObj.isPos ? 'text-[#15803d]' : 'text-[#b91c1c]'
                  }`}
                >
                  {selectedObj.change} ({selectedObj.pct})
                </span>
              </div>
            </div>

            <Link
              href="/equities"
              className="inline-flex min-h-[44px] items-center gap-1 text-sm font-medium text-[#1d4ed8] hover:underline shrink-0"
            >
              <span>All Sector Indices</span>
              <ChevronRight size={15} />
            </Link>
          </div>

          <PriceChart symbol={selectedObj.symbol} name={selectedObj.name} />
        </div>

        {/* Fund Flows */}
        <div className="bg-white rounded-2xl border border-[#e4e1da] p-5 sm:p-6 shadow-sm space-y-4 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#e4e1da] pb-3">
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-semibold text-[#18181b] flex items-center gap-2">
                <Layers size={18} className="text-[#1d4ed8] shrink-0" />
                <span>Capital Flows (FII vs DII)</span>
              </h2>
              <p className="text-sm text-[#44444a] mt-0.5">
                Foreign portfolio flows alongside domestic mutual fund cash buying
              </p>
            </div>
            <span
              className={`self-start sm:self-center font-mono text-xs font-semibold px-3 py-1 rounded-md ${
                combinedFlow >= 0
                  ? 'text-[#15803d] bg-[#dcfce7]'
                  : 'text-[#b91c1c] bg-[#fee2e2]'
              }`}
            >
              {flowDate} Combined: {combinedFlow >= 0 ? '+' : '-'}₹
              {Math.abs(Math.round(combinedFlow)).toLocaleString('en-IN')} Cr
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-[#faf9f6] p-4 rounded-xl border border-[#e4e1da] space-y-2 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono font-semibold text-[#5e5d58]">
                  DII Cash Flows
                </span>
                <span
                  className={`text-xs font-mono font-medium px-2 py-0.5 rounded shrink-0 ${
                    diiVal >= 0
                      ? 'text-[#15803d] bg-[#dcfce7]'
                      : 'text-[#b91c1c] bg-[#fee2e2]'
                  }`}
                >
                  {diiVal >= 0 ? 'Net Buyer' : 'Net Seller'}
                </span>
              </div>
              <div
                className={`text-2xl font-semibold font-mono tabular-nums ${
                  diiVal >= 0 ? 'text-[#15803d]' : 'text-[#b91c1c]'
                }`}
              >
                {ind.dii_flows?.value || '-'}
              </div>
              <p className="text-sm text-[#44444a] leading-relaxed">
                Latest NSE cash-market session ({flowDate}).
              </p>
            </div>

            <div className="bg-[#faf9f6] p-4 rounded-xl border border-[#e4e1da] space-y-2 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono font-semibold text-[#5e5d58]">
                  FII / FPI Cash
                </span>
                <span
                  className={`text-xs font-mono font-medium px-2 py-0.5 rounded shrink-0 ${
                    fiiVal >= 0
                      ? 'text-[#15803d] bg-[#dcfce7]'
                      : 'text-[#b91c1c] bg-[#fee2e2]'
                  }`}
                >
                  {fiiVal >= 0 ? 'Net Buyer' : 'Net Seller'}
                </span>
              </div>
              <div
                className={`text-2xl font-semibold font-mono tabular-nums ${
                  fiiVal >= 0 ? 'text-[#15803d]' : 'text-[#b91c1c]'
                }`}
              >
                {ind.fii_flows?.value || '-'}
              </div>
              <p className="text-sm text-[#44444a] leading-relaxed">
                Foreign institutional cash activity on {flowDate}.
              </p>
            </div>

            <div className="bg-[#faf9f6] p-4 rounded-xl border border-[#e4e1da] space-y-2 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono font-semibold text-[#5e5d58]">
                  Nifty 50 Breadth
                </span>
                <span className="text-xs font-mono text-[#1d4ed8] font-semibold">
                  {advRatio}x Adv/Dec
                </span>
              </div>
              <div className="text-2xl font-semibold font-mono tabular-nums flex items-baseline gap-2">
                <span className="text-[#15803d]">{advCount} Adv</span>
                <span className="text-[#c9c5bc]">/</span>
                <span className="text-[#b91c1c]">{decCount} Dec</span>
              </div>
              <div className="w-full bg-[#fee2e2] h-2.5 rounded-full overflow-hidden flex">
                <div className="bg-[#15803d] h-full rounded-full" style={{ width: `${advPctWidth}%` }} />
              </div>
            </div>
          </div>
        </div>

        {/* Sector Heatmap */}
        <div className="bg-white rounded-2xl border border-[#e4e1da] p-5 sm:p-6 shadow-sm space-y-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e4e1da] pb-3">
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-semibold text-[#18181b] flex items-center gap-2">
                <Activity size={18} className="text-[#15803d] shrink-0" />
                <span>Sector Performance</span>
              </h2>
              <p className="text-sm text-[#44444a] mt-0.5">
                Performance across 8 major NSE industry indices
              </p>
            </div>
            <Link
              href="/equities"
              className="inline-flex min-h-[44px] items-center text-sm font-medium text-[#1d4ed8] hover:underline shrink-0"
            >
              View Sectors &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {SECTORS.map((s) => (
              <div
                key={s.name}
                className="bg-[#faf9f6] p-4 rounded-xl border border-[#e4e1da] flex flex-col justify-between min-w-0"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-sm font-semibold text-[#18181b] mb-1">
                    <span className="truncate">{s.name}</span>
                    <span
                      className={`font-mono text-sm shrink-0 tabular-nums ${
                        s.isPos ? 'text-[#15803d]' : 'text-[#b91c1c]'
                      }`}
                    >
                      {s.change}
                    </span>
                  </div>
                  <div className="text-xs text-[#5e5d58] break-words">
                    Leaders: {s.leader}
                  </div>
                </div>
                <div className="w-full bg-[#e4e1da] h-1.5 rounded-full overflow-hidden mt-3">
                  <div
                    className={`h-full rounded-full ${
                      s.isPos ? 'bg-[#15803d]' : 'bg-[#b91c1c]'
                    }`}
                    style={{
                      width: `${Math.min(100, Math.abs(parseFloat(s.change)) * 40 + 20)}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom 2 columns: Movers & Macro */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 bg-white rounded-2xl border border-[#e4e1da] p-5 sm:p-6 shadow-sm space-y-4 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e4e1da] pb-3">
              <h3 className="text-base font-semibold text-[#18181b] flex items-center gap-2">
                <BarChart2 size={18} className="text-[#1d4ed8]" />
                <span>Nifty 50 Movers</span>
              </h3>
              <Link
                href="/screener"
                className="inline-flex min-h-[40px] items-center text-sm font-medium text-[#1d4ed8] hover:underline"
              >
                Screener &rarr;
              </Link>
            </div>

            <div className="space-y-4">
              <div>
                <span className="text-xs font-mono font-semibold text-[#15803d] block mb-2">
                  Top Gainers
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {TOP_GAINERS.map((st) => (
                    <Link
                      key={st.symbol}
                      href={`/equities/companies/${st.symbol}`}
                      className="p-3 rounded-xl bg-[#faf9f6] border border-[#e4e1da] hover:border-[#15803d]/50 transition-colors flex items-center justify-between gap-2 min-w-0"
                    >
                      <div className="min-w-0">
                        <div className="font-mono font-semibold text-[#18181b] text-sm truncate">
                          {st.symbol}
                        </div>
                        <div className="text-xs text-[#5e5d58] truncate">
                          {st.name}
                        </div>
                      </div>
                      <div className="text-right font-mono shrink-0">
                        <div className="text-xs text-[#18181b] font-medium tabular-nums">
                          {st.price}
                        </div>
                        <div className="text-xs text-[#15803d] font-semibold tabular-nums">
                          {st.change}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-[#e4e1da]">
                <span className="text-xs font-mono font-semibold text-[#b91c1c] block mb-2">
                  Top Decliners
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {TOP_DRAGGERS.map((st) => (
                    <Link
                      key={st.symbol}
                      href={`/equities/companies/${st.symbol}`}
                      className="p-3 rounded-xl bg-[#faf9f6] border border-[#e4e1da] hover:border-[#b91c1c]/50 transition-colors flex items-center justify-between gap-2 min-w-0"
                    >
                      <div className="min-w-0">
                        <div className="font-mono font-semibold text-[#18181b] text-sm truncate">
                          {st.symbol}
                        </div>
                        <div className="text-xs text-[#5e5d58] truncate">
                          {st.name}
                        </div>
                      </div>
                      <div className="text-right font-mono shrink-0">
                        <div className="text-xs text-[#18181b] font-medium tabular-nums">
                          {st.price}
                        </div>
                        <div className="text-xs text-[#b91c1c] font-semibold tabular-nums">
                          {st.change}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 bg-white rounded-2xl border border-[#e4e1da] p-5 sm:p-6 shadow-sm space-y-4 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e4e1da] pb-3">
              <h3 className="text-base font-semibold text-[#18181b] flex items-center gap-2">
                <DollarSign size={18} className="text-[#15803d]" />
                <span>Macro &amp; Commodity Snapshot</span>
              </h3>
              <Link
                href="/macro"
                className="inline-flex min-h-[40px] items-center text-sm font-medium text-[#1d4ed8] hover:underline"
              >
                All Macro &rarr;
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {MACRO_HIGHLIGHTS.map((m, idx) => (
                <Link
                  key={idx}
                  href={m.href}
                  className="block bg-[#faf9f6] hover:border-[#1d4ed8]/60 p-3.5 rounded-xl border border-[#e4e1da] space-y-1 transition-colors min-w-0"
                >
                  <div className="text-xs font-mono text-[#5e5d58] break-words">
                    {m.label}
                  </div>
                  <div className="font-mono text-lg font-semibold text-[#18181b] tabular-nums">
                    {m.value}
                  </div>
                  <div className="text-xs text-[#44444a] leading-snug break-words">
                    {m.subtext}
                  </div>
                </Link>
              ))}
            </div>

            <div className="pt-3 border-t border-[#e4e1da] flex flex-wrap items-center justify-between gap-2 text-xs text-[#5e5d58]">
              <span>Sources: RBI, MoSPI, MCX</span>
              <Link
                href="/commodities"
                className="text-[#1d4ed8] font-medium hover:underline flex items-center gap-1"
              >
                <span>Commodities Explainers</span>
                <ChevronRight size={13} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
