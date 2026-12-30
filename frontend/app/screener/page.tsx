'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  SlidersHorizontal,
  Search,
  X,
  ChevronDown,
  ChevronUp,
  ArrowUpDown,
} from 'lucide-react';
import { INSTITUTIONAL_UNIVERSE, Company } from '../lib/institutional-universe';
import { getApiBase } from '../lib/api-client';

type FactorPreset =
  | 'all'
  | 'high_roic'
  | 'cash_fortress'
  | 'capex_cycle'
  | 'garp'
  | 'financials';

const PRESET_CONFIGS: Record<FactorPreset, { label: string; desc: string }> = {
  all: { label: 'All Nifty 50', desc: 'All 50 Nifty benchmark stocks' },
  high_roic: { label: 'High Return on Equity', desc: 'ROE > 18% and low debt (< 0.5x)' },
  cash_fortress: { label: 'Low Debt & Yield', desc: 'Minimal debt and 1%+ dividend yield' },
  capex_cycle: { label: 'Infrastructure & Energy', desc: 'Energy, materials, and capital goods' },
  garp: { label: 'Reasonable Valuation', desc: 'P/E < 35 and ROE > 15%' },
  financials: { label: 'Banks & NBFCs', desc: 'Leading Indian lending businesses' },
};

const MAX_PE_UNLIMITED = 150;
const MAX_PB_UNLIMITED = 60;
const MAX_DE_UNLIMITED = 6;

function formatMarketCap(mcap: number): string {
  if (mcap >= 1e12) {
    return `₹${(mcap / 1e12).toFixed(2)}L Cr`;
  }
  if (mcap >= 1e7) {
    return `₹${Math.round(mcap / 1e7).toLocaleString('en-IN')} Cr`;
  }
  return `₹${mcap.toLocaleString('en-IN')}`;
}

export default function ScreenerPage() {
  const router = useRouter();
  const [universe, setUniverse] = useState<Company[]>(INSTITUTIONAL_UNIVERSE);
  const [activePreset, setActivePreset] = useState<FactorPreset>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const [sector, setSector] = useState('');
  const [maxPe, setMaxPe] = useState<number>(MAX_PE_UNLIMITED);
  const [maxPb, setMaxPb] = useState<number>(MAX_PB_UNLIMITED);
  const [minRoe, setMinRoe] = useState<number>(0);
  const [minDivYield, setMinDivYield] = useState<number>(0);
  const [maxDebtEquity, setMaxDebtEquity] = useState<number>(MAX_DE_UNLIMITED);
  const [sortBy, setSortBy] = useState<
    'market_cap' | 'roe' | 'pe_ratio' | 'dividend_yield'
  >('market_cap');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  useEffect(() => {
    async function syncMarketPrices() {
      try {
        const API = getApiBase();
        const res = await fetch(`${API}/api/company/list`);
        if (res.ok) {
          const liveList = await res.json();
          if (Array.isArray(liveList) && liveList.length > 0) {
            setUniverse((prev) => {
              const liveMap = new Map(
                liveList.map((item: { id?: string; symbol?: string; price?: number; change_pct?: number; marketCap?: number }) => [
                  item.id || item.symbol?.replace('.NS', ''),
                  item,
                ])
              );
              return prev.map((comp) => {
                const live = liveMap.get(comp.symbol);
                if (live && live.price) {
                  return {
                    ...comp,
                    price: live.price,
                    change_pct: live.change_pct ?? comp.change_pct,
                    market_cap: live.marketCap || comp.market_cap,
                  };
                }
                return comp;
              });
            });
          }
        }
      } catch {
        // Static dataset fallback active
      }
    }
    syncMarketPrices();
  }, []);

  const applyPreset = (preset: FactorPreset) => {
    setActivePreset(preset);
    setSearchQuery('');
    setSector('');

    if (preset === 'all') {
      setMaxPe(MAX_PE_UNLIMITED);
      setMaxPb(MAX_PB_UNLIMITED);
      setMinRoe(0);
      setMinDivYield(0);
      setMaxDebtEquity(MAX_DE_UNLIMITED);
    } else if (preset === 'high_roic') {
      setMaxPe(90);
      setMaxPb(35);
      setMinRoe(18);
      setMinDivYield(0);
      setMaxDebtEquity(0.5);
    } else if (preset === 'cash_fortress') {
      setMaxPe(60);
      setMaxPb(30);
      setMinRoe(10);
      setMinDivYield(1.0);
      setMaxDebtEquity(0.2);
    } else if (preset === 'capex_cycle') {
      setMaxPe(60);
      setMaxPb(20);
      setMinRoe(8);
      setMinDivYield(0);
      setMaxDebtEquity(2.5);
    } else if (preset === 'garp') {
      setMaxPe(35);
      setMaxPb(15);
      setMinRoe(15);
      setMinDivYield(0);
      setMaxDebtEquity(1.5);
    } else if (preset === 'financials') {
      setSector('Financials');
      setMaxPe(MAX_PE_UNLIMITED);
      setMaxPb(12);
      setMinRoe(12);
      setMinDivYield(0);
      setMaxDebtEquity(MAX_DE_UNLIMITED);
    }
  };

  const resetFilters = () => {
    applyPreset('all');
  };

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (sector) count++;
    if (maxPe < MAX_PE_UNLIMITED) count++;
    if (maxPb < MAX_PB_UNLIMITED) count++;
    if (minRoe > 0) count++;
    if (minDivYield > 0) count++;
    if (maxDebtEquity < MAX_DE_UNLIMITED) count++;
    return count;
  }, [sector, maxPe, maxPb, minRoe, minDivYield, maxDebtEquity]);

  const filteredCompanies = useMemo(() => {
    const list = universe.filter((comp) => {
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const matches =
          comp.symbol.toLowerCase().includes(q) ||
          comp.name.toLowerCase().includes(q);
        if (!matches) return false;
      }
      if (activePreset === 'capex_cycle') {
        const capexSectors = ['Energy', 'Materials', 'Infrastructure', 'Utilities'];
        if (!capexSectors.includes(comp.sector)) return false;
      }
      if (activePreset === 'financials' && comp.sector !== 'Financials') {
        return false;
      }
      if (sector && comp.sector !== sector) return false;
      if (maxPe < MAX_PE_UNLIMITED && comp.pe_ratio != null && comp.pe_ratio > maxPe) return false;
      if (maxPb < MAX_PB_UNLIMITED && comp.pb_ratio != null && comp.pb_ratio > maxPb) return false;
      if (minRoe > 0 && comp.roe != null && comp.roe < minRoe) return false;
      if (minDivYield > 0 && comp.dividend_yield != null && comp.dividend_yield < minDivYield) return false;
      if (maxDebtEquity < MAX_DE_UNLIMITED && comp.debt_to_equity != null && comp.debt_to_equity > maxDebtEquity) return false;
      return true;
    });

    list.sort((a, b) => {
      let valA = a[sortBy] ?? -999999;
      let valB = b[sortBy] ?? -999999;
      if (sortBy === 'pe_ratio') {
        valA = a.pe_ratio ?? 999999;
        valB = b.pe_ratio ?? 999999;
      }
      return sortOrder === 'desc' ? (valB > valA ? 1 : -1) : valA > valB ? 1 : -1;
    });

    return list;
  }, [
    universe,
    activePreset,
    searchQuery,
    sector,
    maxPe,
    maxPb,
    minRoe,
    minDivYield,
    maxDebtEquity,
    sortBy,
    sortOrder,
  ]);

  const uniqueSectors = useMemo(() => {
    const set = new Set(universe.map((c) => c.sector));
    return Array.from(set).sort();
  }, [universe]);

  return (
    <div className="w-full max-w-6xl mx-auto text-[#18181b] pb-12">
      {/* Header */}
      <div className="mb-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#e4e1da] pb-5">
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-4xl font-semibold tracking-[-0.02em] text-[#18181b]">
              Stock Screener
            </h1>
            <p className="text-sm sm:text-base text-[#44444a] mt-1.5 max-w-2xl leading-relaxed">
              Filter Nifty 50 stocks by valuation, return on equity, leverage,
              and dividend yield.
            </p>
          </div>

          <span className="self-start sm:self-auto text-xs text-[#44444a] font-mono bg-white border border-[#e4e1da] px-3 py-1.5 rounded-lg shrink-0">
            {filteredCompanies.length} of {universe.length} Companies
          </span>
        </div>

        {/* Presets Bar (wraps cleanly on phones) */}
        <div className="mt-4 flex flex-wrap gap-2">
          {(Object.keys(PRESET_CONFIGS) as FactorPreset[]).map((key) => {
            const item = PRESET_CONFIGS[key];
            const isSelected = activePreset === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => applyPreset(key)}
                className={`min-h-[40px] px-3.5 rounded-lg text-xs sm:text-sm font-medium transition-colors border ${
                  isSelected
                    ? 'bg-[#1d4ed8] text-white border-[#1d4ed8]'
                    : 'bg-white text-[#44444a] border-[#c9c5bc] hover:border-[#1d4ed8] hover:text-[#18181b]'
                }`}
                title={item.desc}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile Filters Toggle */}
      <div className="xl:hidden mb-4">
        <button
          type="button"
          onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
          className="w-full min-h-[48px] flex items-center justify-between px-4 rounded-xl bg-white border border-[#c9c5bc] text-sm font-medium text-[#18181b]"
        >
          <div className="flex items-center gap-2">
            <SlidersHorizontal size={16} className="text-[#1d4ed8]" />
            <span>Filter Controls</span>
            {activeFilterCount > 0 && (
              <span className="px-2 py-0.5 rounded text-xs bg-[#eff6ff] text-[#1d4ed8] font-mono">
                {activeFilterCount} active
              </span>
            )}
          </div>
          {mobileFilterOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>
      </div>

      {/* Main Content */}
      <div className="flex flex-col xl:flex-row gap-6">
        {/* Sidebar Filters */}
        <div className={`w-full xl:w-72 shrink-0 ${mobileFilterOpen ? 'block' : 'hidden xl:block'}`}>
          <div className="bg-white p-5 rounded-2xl border border-[#e4e1da] shadow-sm xl:sticky xl:top-20 space-y-5">
            <div className="flex items-center justify-between border-b border-[#e4e1da] pb-3">
              <div className="flex items-center gap-2 text-[#18181b] font-semibold text-sm">
                <SlidersHorizontal size={16} className="text-[#1d4ed8]" />
                <span>Filters</span>
              </div>
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-xs font-medium text-[#1d4ed8] hover:underline"
                >
                  Reset all
                </button>
              )}
            </div>

            <div>
              <label className="text-xs font-medium text-[#5e5d58] block mb-1.5">
                Search
              </label>
              <div className="relative">
                <Search
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#5e5d58]"
                />
                <input
                  type="text"
                  placeholder="TCS, HDFC, Titan..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full min-h-[44px] bg-[#faf9f6] text-[#18181b] placeholder-[#5e5d58] text-base pl-9 pr-8 rounded-lg border border-[#c9c5bc] focus:outline-none focus:border-[#1d4ed8]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5e5d58] hover:text-[#18181b] p-1"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-[#5e5d58] block mb-1.5">
                Sector
              </label>
              <select
                value={sector}
                onChange={(e) => setSector(e.target.value)}
                className="w-full min-h-[44px] bg-[#faf9f6] text-[#18181b] text-sm border border-[#c9c5bc] rounded-lg px-3 focus:outline-none focus:border-[#1d4ed8]"
              >
                <option value="">All Sectors ({uniqueSectors.length})</option>
                {uniqueSectors.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between items-center text-xs mb-1.5">
                  <span className="text-[#5e5d58] font-medium">Max P/E</span>
                  <span className="font-mono font-semibold text-[#18181b]">
                    {maxPe >= MAX_PE_UNLIMITED ? 'All' : `${maxPe}x`}
                  </span>
                </div>
                <input
                  type="range"
                  min="5"
                  max={MAX_PE_UNLIMITED}
                  step="5"
                  value={maxPe}
                  onChange={(e) => setMaxPe(Number(e.target.value))}
                  className="w-full accent-[#1d4ed8] h-2 bg-[#f3f1ec] rounded-lg cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between items-center text-xs mb-1.5">
                  <span className="text-[#5e5d58] font-medium">Min ROE</span>
                  <span className="font-mono font-semibold text-[#15803d]">{minRoe}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="50"
                  step="2"
                  value={minRoe}
                  onChange={(e) => setMinRoe(Number(e.target.value))}
                  className="w-full accent-[#1d4ed8] h-2 bg-[#f3f1ec] rounded-lg cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between items-center text-xs mb-1.5">
                  <span className="text-[#5e5d58] font-medium">Max Debt / Equity</span>
                  <span className="font-mono font-semibold text-[#18181b]">
                    {maxDebtEquity >= MAX_DE_UNLIMITED ? 'All' : `${maxDebtEquity.toFixed(1)}x`}
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max={MAX_DE_UNLIMITED}
                  step="0.2"
                  value={maxDebtEquity}
                  onChange={(e) => setMaxDebtEquity(Number(e.target.value))}
                  className="w-full accent-[#1d4ed8] h-2 bg-[#f3f1ec] rounded-lg cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between items-center text-xs mb-1.5">
                  <span className="text-[#5e5d58] font-medium">Min Dividend Yield</span>
                  <span className="font-mono font-semibold text-[#18181b]">
                    {minDivYield.toFixed(1)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="6"
                  step="0.5"
                  value={minDivYield}
                  onChange={(e) => setMinDivYield(Number(e.target.value))}
                  className="w-full accent-[#1d4ed8] h-2 bg-[#f3f1ec] rounded-lg cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between items-center text-xs mb-1.5">
                  <span className="text-[#5e5d58] font-medium">Max P/B</span>
                  <span className="font-mono font-semibold text-[#18181b]">
                    {maxPb >= MAX_PB_UNLIMITED ? 'All' : `${maxPb}x`}
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max={MAX_PB_UNLIMITED}
                  step="1"
                  value={maxPb}
                  onChange={(e) => setMaxPb(Number(e.target.value))}
                  className="w-full accent-[#1d4ed8] h-2 bg-[#f3f1ec] rounded-lg cursor-pointer"
                />
              </div>
            </div>

            <div className="bg-[#faf9f6] p-3.5 rounded-xl border border-[#e4e1da] text-xs text-[#44444a] leading-relaxed">
              <strong className="text-[#18181b] block mb-0.5">Note:</strong>
              Compare ROE alongside Debt/Equity rather than filtering by P/E alone.
            </div>
          </div>
        </div>

        {/* Results Panel */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2 text-sm">
              <span className="text-[#5e5d58]">Showing:</span>
              <span className="font-medium text-[#18181b] bg-white border border-[#e4e1da] px-2.5 py-1 rounded-md">
                {PRESET_CONFIGS[activePreset].label}
              </span>
            </div>

            <div className="flex items-center gap-2 text-sm text-[#44444a]">
              <span>Sort:</span>
              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(
                    e.target.value as 'market_cap' | 'roe' | 'pe_ratio' | 'dividend_yield'
                  )
                }
                className="min-h-[40px] bg-white text-[#18181b] text-sm border border-[#c9c5bc] rounded-lg px-2.5 focus:outline-none"
              >
                <option value="market_cap">Market Cap</option>
                <option value="roe">ROE</option>
                <option value="pe_ratio">P/E Ratio</option>
                <option value="dividend_yield">Dividend Yield</option>
              </select>
              <button
                type="button"
                onClick={() => setSortOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'))}
                className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg bg-white border border-[#c9c5bc] text-[#18181b] hover:border-[#1d4ed8]"
                title="Toggle sort direction"
              >
                <ArrowUpDown size={15} />
              </button>
            </div>
          </div>

          {/* Mobile Cards */}
          <div className="block md:hidden space-y-3">
            {filteredCompanies.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#e4e1da] p-8 text-center text-[#5e5d58]">
                <p className="text-base">No companies match these filters.</p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-3 min-h-[44px] px-4 text-sm text-[#1d4ed8] underline"
                >
                  Reset parameters
                </button>
              </div>
            ) : (
              filteredCompanies.map((c) => {
                const isPositive = c.change_pct >= 0;
                return (
                  <Link
                    key={c.symbol}
                    href={`/equities/companies/${c.symbol}`}
                    className="block bg-white p-4 rounded-xl border border-[#e4e1da] hover:border-[#1d4ed8] transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-[#18181b] text-base">
                            {c.symbol}
                          </span>
                          <span className="text-xs bg-[#f3f1ec] px-2 py-0.5 rounded text-[#44444a]">
                            {c.sector}
                          </span>
                        </div>
                        <div className="text-sm text-[#5e5d58] truncate mt-0.5">
                          {c.name}
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="text-sm font-semibold font-mono text-[#18181b] tabular-nums">
                          ₹{c.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </div>
                        <div
                          className={`text-xs font-mono tabular-nums ${
                            isPositive ? 'text-[#15803d]' : 'text-[#b91c1c]'
                          }`}
                        >
                          {isPositive ? '+' : ''}
                          {c.change_pct.toFixed(2)}%
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-3 border-t border-[#e4e1da] text-center">
                      <div className="bg-[#faf9f6] p-2 rounded-lg">
                        <div className="text-xs text-[#5e5d58]">ROE</div>
                        <div
                          className={`text-xs font-mono font-semibold mt-0.5 ${
                            c.roe && c.roe >= 20 ? 'text-[#15803d]' : 'text-[#18181b]'
                          }`}
                        >
                          {c.roe != null ? `${c.roe.toFixed(1)}%` : '-'}
                        </div>
                      </div>

                      <div className="bg-[#faf9f6] p-2 rounded-lg">
                        <div className="text-xs text-[#5e5d58]">P/E</div>
                        <div className="text-xs font-mono font-semibold text-[#18181b] mt-0.5">
                          {c.pe_ratio != null ? `${c.pe_ratio.toFixed(1)}x` : '-'}
                        </div>
                      </div>

                      <div className="bg-[#faf9f6] p-2 rounded-lg">
                        <div className="text-xs text-[#5e5d58]">D/E</div>
                        <div className="text-xs font-mono font-semibold text-[#18181b] mt-0.5">
                          {c.debt_to_equity != null ? `${c.debt_to_equity.toFixed(2)}` : '-'}
                        </div>
                      </div>

                      <div className="bg-[#faf9f6] p-2 rounded-lg">
                        <div className="text-xs text-[#5e5d58]">Mkt Cap</div>
                        <div className="text-xs font-mono font-medium text-[#18181b] mt-0.5">
                          {formatMarketCap(c.market_cap)}
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })
            )}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block bg-white rounded-2xl border border-[#e4e1da] overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#e4e1da] bg-[#faf9f6] text-[#5e5d58] text-xs font-medium">
                    <th className="py-3 px-3">Symbol</th>
                    <th className="py-3 px-3">Company</th>
                    <th className="py-3 px-3">Sector</th>
                    <th className="py-3 px-3 text-right">Price</th>
                    <th className="py-3 px-3 text-right">Mkt Cap</th>
                    <th className="py-3 px-3 text-right">
                      <Link href="/learn/pe" className="hover:text-[#1d4ed8] underline decoration-dotted">
                        P/E
                      </Link>
                    </th>
                    <th className="py-3 px-3 text-right">
                      <Link href="/learn/roe" className="hover:text-[#1d4ed8] underline decoration-dotted">
                        ROE
                      </Link>
                    </th>
                    <th className="py-3 px-3 text-right">
                      <Link href="/learn/debtToEquity" className="hover:text-[#1d4ed8] underline decoration-dotted">
                        D/E
                      </Link>
                    </th>
                    <th className="py-3 px-3 text-right">
                      <Link href="/learn/dividendYield" className="hover:text-[#1d4ed8] underline decoration-dotted">
                        Div Yld
                      </Link>
                    </th>
                  </tr>
                </thead>
                <tbody className="text-sm divide-y divide-[#e4e1da]">
                  {filteredCompanies.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="py-12 text-center text-[#5e5d58]">
                        <p>No companies match these filters.</p>
                        <button
                          type="button"
                          onClick={resetFilters}
                          className="mt-2 text-sm text-[#1d4ed8] underline"
                        >
                          Reset all filters
                        </button>
                      </td>
                    </tr>
                  ) : (
                    filteredCompanies.map((c) => {
                      const isPositive = c.change_pct >= 0;
                      return (
                        <tr
                          key={c.symbol}
                          onClick={() => router.push(`/equities/companies/${c.symbol}`)}
                          className="hover:bg-[#faf9f6] transition-colors cursor-pointer"
                        >
                          <td className="py-3 px-3 font-mono font-semibold text-[#18181b] whitespace-nowrap">
                            <Link href={`/equities/companies/${c.symbol}`} className="hover:text-[#1d4ed8]">
                              {c.symbol}
                            </Link>
                          </td>
                          <td className="py-3 px-3 text-[#18181b] font-medium">
                            {c.name}
                          </td>
                          <td className="py-3 px-3 text-[#5e5d58] text-xs">{c.sector}</td>
                          <td className="py-3 px-3 text-right font-mono text-[#18181b] tabular-nums whitespace-nowrap">
                            <div>₹{c.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
                            <div
                              className={`text-xs ${
                                isPositive ? 'text-[#15803d]' : 'text-[#b91c1c]'
                              }`}
                            >
                              {isPositive ? '+' : ''}
                              {c.change_pct.toFixed(2)}%
                            </div>
                          </td>
                          <td className="py-3 px-3 text-right font-mono text-[#44444a] tabular-nums whitespace-nowrap">
                            {formatMarketCap(c.market_cap)}
                          </td>
                          <td className="py-3 px-3 text-right font-mono text-[#18181b] tabular-nums">
                            {c.pe_ratio != null ? `${c.pe_ratio.toFixed(1)}x` : '-'}
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums">
                            <span
                              className={`px-2 py-0.5 rounded font-medium ${
                                c.roe && c.roe >= 25
                                  ? 'bg-[#dcfce7] text-[#15803d]'
                                  : c.roe && c.roe >= 15
                                  ? 'text-[#18181b]'
                                  : 'text-[#5e5d58]'
                              }`}
                            >
                              {c.roe != null ? `${c.roe.toFixed(1)}%` : '-'}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right font-mono text-[#44444a] tabular-nums">
                            {c.debt_to_equity != null ? c.debt_to_equity.toFixed(2) : '-'}
                          </td>
                          <td className="py-3 px-3 text-right font-mono text-[#44444a] tabular-nums">
                            {c.dividend_yield != null ? `${c.dividend_yield.toFixed(1)}%` : '-'}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
