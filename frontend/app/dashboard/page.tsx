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

const PRIMARY_BENCHMARKS: BenchmarkCard[] = [
  {
    id: 'nifty50',
    symbol: 'nifty50',
    name: 'NIFTY 50',
    price: '25,810.45',
    change: '+108.20',
    pct: '+0.42%',
    isPos: true,
    high: '25,845.20',
    low: '25,715.10',
    pe: '22.8x',
  },
  {
    id: 'sensex',
    symbol: 'sensex',
    name: 'SENSEX',
    price: '84,520.70',
    change: '+340.50',
    pct: '+0.40%',
    isPos: true,
    high: '84,610.00',
    low: '84,180.40',
    pe: '23.4x',
  },
  {
    id: 'banknifty',
    symbol: 'banknifty',
    name: 'BANK NIFTY',
    price: '53,890.20',
    change: '+145.80',
    pct: '+0.27%',
    isPos: true,
    high: '54,020.60',
    low: '53,650.30',
    pe: '16.5x',
  },
  {
    id: 'vix',
    symbol: 'vix',
    name: 'INDIA VIX',
    price: '12.45',
    change: '-0.35',
    pct: '-2.73%',
    isPos: false,
    high: '13.10',
    low: '12.20',
    pe: 'Low vol',
  },
];

const SECTORS = [
  { name: 'Nifty IT', change: '+1.25%', isPos: true, leader: 'TCS, INFY' },
  { name: 'Nifty Realty', change: '+1.10%', isPos: true, leader: 'DLF, Godrej' },
  { name: 'Nifty Auto', change: '+0.72%', isPos: true, leader: 'M&M, Maruti' },
  { name: 'Nifty Pharma', change: '+0.65%', isPos: true, leader: 'Sun Pharma, Cipla' },
  { name: 'Nifty Bank', change: '+0.27%', isPos: true, leader: 'ICICI, SBI' },
  { name: 'Nifty Energy', change: '+0.15%', isPos: true, leader: 'Reliance, NTPC' },
  { name: 'Nifty FMCG', change: '-0.35%', isPos: false, leader: 'HUL, Nestle' },
  { name: 'Nifty Metal', change: '-0.65%', isPos: false, leader: 'Tata Steel, JSW' },
];

const MACRO_HIGHLIGHTS = [
  { label: 'RBI Repo Rate', value: '5.50%', subtext: 'Neutral policy stance' },
  { label: 'CPI Inflation (Oct)', value: '6.09%', subtext: 'Food 8.94%, core calm' },
  { label: 'WPI Inflation (Oct)', value: '2.36%', subtext: 'Lower wholesale input cost' },
  { label: 'Forex Reserves', value: '$719.55B', subtext: 'Reserve buffer' },
  { label: '10Y G-Sec Yield', value: '6.78%', subtext: 'Government benchmark yield' },
  { label: 'USD / INR', value: '₹84.38', subtext: 'Spot rupee rate' },
  { label: 'Brent Crude Oil', value: '$72.80', subtext: 'Helps paints & airlines' },
  { label: 'MCX Gold (10g)', value: '₹78,450', subtext: 'Jewellery & trade balance' },
];

const TOP_GAINERS = [
  { symbol: 'TRENT', name: 'Trent Ltd', price: '₹6,800.00', change: '+2.80%' },
  { symbol: 'TCS', name: 'TCS', price: '₹3,950.00', change: '+2.40%' },
  { symbol: 'M&M', name: 'Mahindra & Mahindra', price: '₹2,820.00', change: '+2.10%' },
  { symbol: 'BEL', name: 'Bharat Electronics', price: '₹295.00', change: '+1.90%' },
];

const TOP_DRAGGERS = [
  { symbol: 'INDUSINDBK', name: 'IndusInd Bank', price: '₹1,480.00', change: '-1.40%' },
  { symbol: 'BAJFINANCE', name: 'Bajaj Finance', price: '₹7,120.00', change: '-1.10%' },
  { symbol: 'ADANIENT', name: 'Adani Enterprises', price: '₹2,850.00', change: '-0.90%' },
  { symbol: 'BPCL', name: 'Bharat Petroleum', price: '₹325.00', change: '-0.80%' },
];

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
                  <span className="font-semibold text-[#18181b]">P/E: {b.pe}</span>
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
            <span className="self-start sm:self-center font-mono text-xs text-[#15803d] font-semibold bg-[#dcfce7] px-3 py-1 rounded-md">
              Net Flow: +₹830 Cr
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-[#faf9f6] p-4 rounded-xl border border-[#e4e1da] space-y-2 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono font-semibold text-[#5e5d58]">
                  DII Mutual Funds
                </span>
                <span className="text-xs font-mono text-[#15803d] font-medium bg-[#dcfce7] px-2 py-0.5 rounded shrink-0">
                  Net Buyer
                </span>
              </div>
              <div className="text-2xl font-semibold font-mono text-[#15803d] tabular-nums">
                +₹9,280 Cr
              </div>
              <p className="text-sm text-[#44444a] leading-relaxed">
                Supported by monthly domestic mutual fund SIP inflows exceeding ₹24,500 Cr/month.
              </p>
            </div>

            <div className="bg-[#faf9f6] p-4 rounded-xl border border-[#e4e1da] space-y-2 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono font-semibold text-[#5e5d58]">
                  FII Portfolio
                </span>
                <span className="text-xs font-mono text-[#b91c1c] font-medium bg-[#fee2e2] px-2 py-0.5 rounded shrink-0">
                  Net Seller
                </span>
              </div>
              <div className="text-2xl font-semibold font-mono text-[#b91c1c] tabular-nums">
                -₹8,450 Cr
              </div>
              <p className="text-sm text-[#44444a] leading-relaxed">
                Profit taking in large private financials absorbed by domestic buying.
              </p>
            </div>

            <div className="bg-[#faf9f6] p-4 rounded-xl border border-[#e4e1da] space-y-2 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono font-semibold text-[#5e5d58]">
                  Nifty 50 Breadth
                </span>
                <span className="text-xs font-mono text-[#1d4ed8] font-semibold">
                  1.78x Adv/Dec
                </span>
              </div>
              <div className="text-2xl font-semibold font-mono tabular-nums flex items-baseline gap-2">
                <span className="text-[#15803d]">32 Adv</span>
                <span className="text-[#c9c5bc]">/</span>
                <span className="text-[#b91c1c]">18 Dec</span>
              </div>
              <div className="w-full bg-[#fee2e2] h-2.5 rounded-full overflow-hidden flex">
                <div className="bg-[#15803d] h-full rounded-full w-[64%]" />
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
                <div
                  key={idx}
                  className="bg-[#faf9f6] p-3.5 rounded-xl border border-[#e4e1da] space-y-1 min-w-0"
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
                </div>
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
