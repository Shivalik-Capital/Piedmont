'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Star,
  Briefcase,
  Plus,
  Trash2,
  Search,
  X,
} from 'lucide-react';
import { getInstitutionalCompany } from '../lib/company-database';

interface PortfolioPosition {
  id: string;
  symbol: string;
  shares: number;
  buyPrice: number;
  addedAt: string;
}

const DEFAULT_WATCHLIST = ['RELIANCE', 'TCS', 'HDFCBANK', 'INFY', 'BHARTIARTL'];

export default function WatchlistPage() {
  const [activeTab, setActiveTab] = useState<'watchlist' | 'portfolio'>('watchlist');
  const [watchlistSymbols, setWatchlistSymbols] = useState<string[]>(DEFAULT_WATCHLIST);
  const [portfolio, setPortfolio] = useState<PortfolioPosition[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  const [showAddModal, setShowAddModal] = useState(false);
  const [newSymbol, setNewSymbol] = useState('');
  const [newShares, setNewShares] = useState('');
  const [newPrice, setNewPrice] = useState('');

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const savedWatchlist = localStorage.getItem('piedmont_watchlist');
        if (savedWatchlist) {
          const list = JSON.parse(savedWatchlist);
          if (Array.isArray(list) && list.length > 0) {
            setWatchlistSymbols(list);
          }
        }

        const savedPortfolio = localStorage.getItem('piedmont_portfolio');
        if (savedPortfolio) {
          const list = JSON.parse(savedPortfolio);
          if (Array.isArray(list)) {
            setPortfolio(list);
          }
        } else {
          const initialPort: PortfolioPosition[] = [
            { id: '1', symbol: 'RELIANCE', shares: 100, buyPrice: 1180.0, addedAt: '2026-08-15' },
            { id: '2', symbol: 'TCS', shares: 50, buyPrice: 2420.0, addedAt: '2026-09-01' },
            { id: '3', symbol: 'HDFCBANK', shares: 150, buyPrice: 825.0, addedAt: '2026-09-15' },
          ];
          setPortfolio(initialPort);
          localStorage.setItem('piedmont_portfolio', JSON.stringify(initialPort));
        }
      } catch {
        // ignore localStorage read errors
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const removeFromWatchlist = (symbol: string) => {
    const updated = watchlistSymbols.filter((s) => s !== symbol);
    setWatchlistSymbols(updated);
    try {
      localStorage.setItem('piedmont_watchlist', JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  const addToWatchlist = (symbol: string) => {
    const clean = symbol.trim().toUpperCase();
    if (!clean || watchlistSymbols.includes(clean)) return;
    const updated = [clean, ...watchlistSymbols];
    setWatchlistSymbols(updated);
    setSearchQuery('');
    try {
      localStorage.setItem('piedmont_watchlist', JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  const addPosition = (e: React.FormEvent) => {
    e.preventDefault();
    const sym = newSymbol.trim().toUpperCase();
    const sh = parseFloat(newShares);
    const pr = parseFloat(newPrice);
    if (!sym || isNaN(sh) || isNaN(pr) || sh <= 0 || pr <= 0) return;

    const newPos: PortfolioPosition = {
      id: Date.now().toString(),
      symbol: sym,
      shares: sh,
      buyPrice: pr,
      addedAt: new Date().toISOString().split('T')[0],
    };

    const updated = [newPos, ...portfolio];
    setPortfolio(updated);
    try {
      localStorage.setItem('piedmont_portfolio', JSON.stringify(updated));
    } catch {
      // ignore
    }

    if (!watchlistSymbols.includes(sym)) {
      const wl = [sym, ...watchlistSymbols];
      setWatchlistSymbols(wl);
      try {
        localStorage.setItem('piedmont_watchlist', JSON.stringify(wl));
      } catch {
        // ignore
      }
    }

    setNewSymbol('');
    setNewShares('');
    setNewPrice('');
    setShowAddModal(false);
  };

  const removePosition = (id: string) => {
    const updated = portfolio.filter((p) => p.id !== id);
    setPortfolio(updated);
    try {
      localStorage.setItem('piedmont_portfolio', JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  const enrichedPortfolio = portfolio.map((pos) => {
    const comp = getInstitutionalCompany(pos.symbol);
    const curPrice = comp.info.price || pos.buyPrice;
    const change = comp.info.change || 0;
    const curVal = curPrice * pos.shares;
    const invVal = pos.buyPrice * pos.shares;
    const pnl = curVal - invVal;
    const pnlPct = invVal > 0 ? (pnl / invVal) * 100 : 0;
    const dayPnl = change * pos.shares;

    return {
      ...pos,
      company: comp,
      currentPrice: curPrice,
      currentValue: curVal,
      investedValue: invVal,
      pnl,
      pnlPct,
      dayPnl,
    };
  });

  const totalCurrentValue = enrichedPortfolio.reduce((sum, p) => sum + p.currentValue, 0);
  const totalInvestedValue = enrichedPortfolio.reduce((sum, p) => sum + p.investedValue, 0);
  const totalDayPnl = enrichedPortfolio.reduce((sum, p) => sum + p.dayPnl, 0);

  const overallPnl = totalCurrentValue - totalInvestedValue;
  const overallPnlPct =
    totalInvestedValue > 0 ? (overallPnl / totalInvestedValue) * 100 : 0;
  const isOverallPositive = overallPnl >= 0;

  return (
    <div className="text-[#18181b] max-w-6xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#e4e1da] pb-5">
        <div>
          <h1 className="text-2xl sm:text-4xl font-semibold tracking-[-0.02em] text-[#18181b]">
            Watchlist &amp; Positions
          </h1>
          <p className="text-[#44444a] text-sm sm:text-base mt-1.5">
            Track saved Indian stocks and monitor basic profit and loss locally.
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-[#f3f1ec] p-1.5 rounded-xl border border-[#e4e1da] shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('watchlist')}
            className={`min-h-[40px] px-4 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
              activeTab === 'watchlist'
                ? 'bg-white text-[#18181b] shadow-sm'
                : 'text-[#5e5d58] hover:text-[#18181b]'
            }`}
          >
            <Star size={15} className={activeTab === 'watchlist' ? 'fill-[#b45309] text-[#b45309]' : ''} />
            <span>Watchlist ({watchlistSymbols.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('portfolio')}
            className={`min-h-[40px] px-4 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
              activeTab === 'portfolio'
                ? 'bg-white text-[#18181b] shadow-sm'
                : 'text-[#5e5d58] hover:text-[#18181b]'
            }`}
          >
            <Briefcase size={15} />
            <span>Positions</span>
          </button>
        </div>
      </div>

      {/* Tab 1: Watchlist */}
      {activeTab === 'watchlist' && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1">
              <Search
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5e5d58]"
              />
              <input
                type="text"
                placeholder="Enter ticker to add (e.g. RELIANCE, TITAN, SBIN)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') addToWatchlist(searchQuery);
                }}
                className="w-full min-h-[44px] bg-white text-[#18181b] placeholder-[#5e5d58] text-base pl-10 pr-24 rounded-xl border border-[#c9c5bc] focus:outline-none focus:border-[#1d4ed8]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => addToWatchlist(searchQuery)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 min-h-[36px] px-3 rounded-lg bg-[#1d4ed8] text-xs font-medium text-white"
                >
                  Add
                </button>
              )}
            </div>

            <Link
              href="/screener"
              className="inline-flex min-h-[44px] items-center justify-center text-sm font-medium text-[#1d4ed8] px-4 rounded-xl border border-[#c9c5bc] bg-white hover:border-[#1d4ed8]"
            >
              Browse Screener &rarr;
            </Link>
          </div>

          <div className="bg-white rounded-2xl border border-[#e4e1da] shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#e4e1da] bg-[#faf9f6] text-xs font-medium text-[#5e5d58]">
                    <th className="py-3.5 pl-4">Stock</th>
                    <th className="py-3.5 px-4 text-right">Price</th>
                    <th className="py-3.5 px-4 text-right">Change</th>
                    <th className="py-3.5 px-4 text-right hidden sm:table-cell">P/E</th>
                    <th className="py-3.5 px-4 text-right hidden md:table-cell">ROE</th>
                    <th className="py-3.5 px-4 text-right hidden lg:table-cell">Mkt Cap</th>
                    <th className="py-3.5 pr-4 text-center w-16">Remove</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e4e1da] font-mono text-xs sm:text-sm">
                  {watchlistSymbols.map((sym) => {
                    const comp = getInstitutionalCompany(sym);
                    const isPos = (comp.info.change || 0) >= 0;
                    return (
                      <tr key={sym} className="hover:bg-[#faf9f6] transition-colors">
                        <td className="py-4 pl-4 font-sans">
                          <Link
                            href={`/equities/companies/${sym}`}
                            className="flex items-center gap-2 hover:text-[#1d4ed8]"
                          >
                            <span className="font-mono font-semibold text-[#18181b] text-sm">
                              {sym}
                            </span>
                            <span className="text-xs text-[#5e5d58] truncate max-w-[160px] hidden sm:inline">
                              {comp.info.name}
                            </span>
                          </Link>
                        </td>

                        <td className="py-4 px-4 text-right font-semibold text-[#18181b] tabular-nums">
                          ₹{(comp.info.price || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </td>

                        <td className="py-4 px-4 text-right tabular-nums">
                          <span
                            className={`font-semibold ${
                              isPos ? 'text-[#15803d]' : 'text-[#b91c1c]'
                            }`}
                          >
                            {isPos ? '+' : ''}
                            {(comp.info.changePct || 0).toFixed(2)}%
                          </span>
                        </td>

                        <td className="py-4 px-4 text-right text-[#44444a] hidden sm:table-cell tabular-nums">
                          {comp.metrics.pe?.value ? `${comp.metrics.pe.value}x` : '-'}
                        </td>

                        <td className="py-4 px-4 text-right text-[#15803d] font-semibold hidden md:table-cell tabular-nums">
                          {comp.metrics.roe?.value ? `${comp.metrics.roe.value}%` : '-'}
                        </td>

                        <td className="py-4 px-4 text-right text-[#44444a] hidden lg:table-cell">
                          {comp.info.marketCapFormatted}
                        </td>

                        <td className="py-4 pr-4 text-center">
                          <button
                            type="button"
                            onClick={() => removeFromWatchlist(sym)}
                            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-[#5e5d58] hover:text-[#b91c1c] hover:bg-[#fee2e2]"
                            title="Remove from watchlist"
                          >
                            <Trash2 size={15} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {watchlistSymbols.length === 0 && (
              <div className="text-center py-12 text-[#5e5d58] space-y-2">
                <Star size={28} className="mx-auto text-[#c9c5bc]" />
                <div className="text-base font-semibold text-[#18181b]">
                  Watchlist empty
                </div>
                <p className="text-sm">Add a symbol above or pick from the screener.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Quick Positions */}
      {activeTab === 'portfolio' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-[#e4e1da] shadow-sm">
              <div className="text-xs font-mono text-[#5e5d58] mb-1">Total Value</div>
              <div className="font-mono text-2xl font-semibold text-[#18181b] tabular-nums">
                ₹{totalCurrentValue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[#e4e1da] shadow-sm">
              <div className="text-xs font-mono text-[#5e5d58] mb-1">Invested</div>
              <div className="font-mono text-2xl font-semibold text-[#18181b] tabular-nums">
                ₹{totalInvestedValue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[#e4e1da] shadow-sm">
              <div className="text-xs font-mono text-[#5e5d58] mb-1">Total P&amp;L</div>
              <div
                className={`font-mono text-2xl font-semibold tabular-nums ${
                  isOverallPositive ? 'text-[#15803d]' : 'text-[#b91c1c]'
                }`}
              >
                {isOverallPositive ? '+' : '-'}₹
                {Math.abs(overallPnl).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
              </div>
              <div
                className={`text-xs font-mono mt-1 font-medium ${
                  isOverallPositive ? 'text-[#15803d]' : 'text-[#b91c1c]'
                }`}
              >
                {isOverallPositive ? '+' : ''}
                {overallPnlPct.toFixed(2)}%
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[#e4e1da] shadow-sm">
              <div className="text-xs font-mono text-[#5e5d58] mb-1">Day Change</div>
              <div
                className={`font-mono text-2xl font-semibold tabular-nums ${
                  totalDayPnl >= 0 ? 'text-[#15803d]' : 'text-[#b91c1c]'
                }`}
              >
                {totalDayPnl >= 0 ? '+' : '-'}₹
                {Math.abs(totalDayPnl).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#18181b]">Positions</h2>
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-4 rounded-lg bg-[#1d4ed8] text-sm font-medium text-white hover:bg-[#1e40af]"
            >
              <Plus size={15} />
              <span>Add Position</span>
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-[#e4e1da] shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#e4e1da] bg-[#faf9f6] text-xs font-medium text-[#5e5d58]">
                    <th className="py-3.5 pl-4">Holding</th>
                    <th className="py-3.5 px-4 text-right">Shares</th>
                    <th className="py-3.5 px-4 text-right">Buy Price</th>
                    <th className="py-3.5 px-4 text-right">Price</th>
                    <th className="py-3.5 px-4 text-right">Value</th>
                    <th className="py-3.5 px-4 text-right">P&amp;L</th>
                    <th className="py-3.5 pr-4 text-center w-16">Remove</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e4e1da] font-mono text-xs sm:text-sm">
                  {enrichedPortfolio.map((pos) => {
                    const isPos = pos.pnl >= 0;
                    return (
                      <tr key={pos.id} className="hover:bg-[#faf9f6] transition-colors">
                        <td className="py-4 pl-4 font-sans">
                          <Link
                            href={`/equities/companies/${pos.symbol}`}
                            className="flex items-center gap-2 hover:text-[#1d4ed8]"
                          >
                            <span className="font-mono font-semibold text-[#18181b] text-sm">
                              {pos.symbol}
                            </span>
                            <span className="text-xs text-[#5e5d58] hidden sm:inline">
                              {pos.company.info.name}
                            </span>
                          </Link>
                        </td>

                        <td className="py-4 px-4 text-right text-[#18181b] tabular-nums">
                          {pos.shares}
                        </td>
                        <td className="py-4 px-4 text-right text-[#44444a] tabular-nums">
                          ₹{pos.buyPrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </td>
                        <td className="py-4 px-4 text-right font-medium text-[#18181b] tabular-nums">
                          ₹{pos.currentPrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </td>
                        <td className="py-4 px-4 text-right font-semibold text-[#18181b] tabular-nums">
                          ₹{pos.currentValue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                        </td>
                        <td className="py-4 px-4 text-right tabular-nums">
                          <div
                            className={`font-semibold ${
                              isPos ? 'text-[#15803d]' : 'text-[#b91c1c]'
                            }`}
                          >
                            {isPos ? '+' : '-'}₹
                            {Math.abs(pos.pnl).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                          </div>
                          <div
                            className={`text-xs ${
                              isPos ? 'text-[#15803d]' : 'text-[#b91c1c]'
                            }`}
                          >
                            {isPos ? '+' : ''}
                            {pos.pnlPct.toFixed(2)}%
                          </div>
                        </td>
                        <td className="py-4 pr-4 text-center">
                          <button
                            type="button"
                            onClick={() => removePosition(pos.id)}
                            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-[#5e5d58] hover:text-[#b91c1c] hover:bg-[#fee2e2]"
                            title="Remove"
                          >
                            <Trash2 size={15} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white border border-[#e4e1da] rounded-2xl p-6 w-full max-w-md space-y-5 shadow-xl relative">
            <div className="flex items-center justify-between border-b border-[#e4e1da] pb-3">
              <h3 className="text-lg font-semibold text-[#18181b]">Add Position</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-[#5e5d58]"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={addPosition} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-[#5e5d58] block mb-1">
                  Ticker Symbol
                </label>
                <input
                  type="text"
                  placeholder="RELIANCE, TCS, INFY"
                  value={newSymbol}
                  onChange={(e) => setNewSymbol(e.target.value)}
                  required
                  className="w-full min-h-[44px] bg-[#faf9f6] text-[#18181b] px-3 rounded-lg border border-[#c9c5bc] uppercase font-mono text-base"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-[#5e5d58] block mb-1">
                  Shares
                </label>
                <input
                  type="number"
                  placeholder="50"
                  value={newShares}
                  onChange={(e) => setNewShares(e.target.value)}
                  required
                  min="1"
                  step="any"
                  className="w-full min-h-[44px] bg-[#faf9f6] text-[#18181b] px-3 rounded-lg border border-[#c9c5bc] font-mono text-base"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-[#5e5d58] block mb-1">
                  Buy Price (₹)
                </label>
                <input
                  type="number"
                  placeholder="2840.50"
                  value={newPrice}
                  onChange={(e) => setNewPrice(e.target.value)}
                  required
                  min="0.01"
                  step="any"
                  className="w-full min-h-[44px] bg-[#faf9f6] text-[#18181b] px-3 rounded-lg border border-[#c9c5bc] font-mono text-base"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="min-h-[44px] px-4 rounded-lg border border-[#c9c5bc] text-sm font-medium text-[#44444a]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] px-5 rounded-lg bg-[#1d4ed8] text-white text-sm font-medium"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
