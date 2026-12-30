'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  TrendingUp,
  TrendingDown,
  Plus,
  Trash2,
  Edit3,
  RotateCcw,
  PieChart,
  Briefcase,
  ExternalLink,
  Search,
  X,
} from 'lucide-react';
import { INSTITUTIONAL_UNIVERSE } from '../lib/institutional-universe';
import { getInstitutionalCompany } from '../lib/company-database';

export interface UserHolding {
  id: string;
  symbol: string;
  shares: number;
  buyPrice: number;
}

const DEFAULT_PORTFOLIO: UserHolding[] = [
  { id: 'pos-1', symbol: 'RELIANCE', shares: 100, buyPrice: 1180.0 },
  { id: 'pos-2', symbol: 'HDFCBANK', shares: 150, buyPrice: 825.0 },
  { id: 'pos-3', symbol: 'TCS', shares: 50, buyPrice: 2420.0 },
  { id: 'pos-4', symbol: 'INFY', shares: 110, buyPrice: 1050.0 },
  { id: 'pos-5', symbol: 'ICICIBANK', shares: 80, buyPrice: 1580.0 },
  { id: 'pos-6', symbol: 'TITAN', shares: 25, buyPrice: 4620.0 },
];

const STORAGE_KEY = 'piedmont_user_portfolio';

export default function PortfolioPage() {
  const [holdings, setHoldings] = useState<UserHolding[]>(DEFAULT_PORTFOLIO);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingHolding, setEditingHolding] = useState<UserHolding | null>(null);

  const [selectedSymbol, setSelectedSymbol] = useState<string>('RELIANCE');
  const [sharesInput, setSharesInput] = useState<string>('10');
  const [priceInput, setPriceInput] = useState<string>(
    String(getInstitutionalCompany('RELIANCE').info.price || 1221.0)
  );
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setHoldings(parsed);
          }
        }
      } catch {
        // ignore localStorage read issues
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const saveHoldings = (newHoldings: UserHolding[]) => {
    setHoldings(newHoldings);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newHoldings));
    } catch {
      // ignore localStorage write issues
    }
  };

  const handleSelectSymbol = (sym: string) => {
    setSelectedSymbol(sym);
    const stock =
      INSTITUTIONAL_UNIVERSE.find((s) => s.symbol === sym) ||
      getInstitutionalCompany(sym).info;
    if (stock) {
      setPriceInput(String(stock.price));
    }
  };

  const handleAddPosition = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = parseFloat(sharesInput);
    const price = parseFloat(priceInput);
    if (!selectedSymbol || isNaN(qty) || qty <= 0 || isNaN(price) || price <= 0) return;

    const existingIndex = holdings.findIndex((h) => h.symbol === selectedSymbol);
    if (existingIndex >= 0) {
      const existing = holdings[existingIndex];
      const totalShares = existing.shares + qty;
      const totalCost = existing.shares * existing.buyPrice + qty * price;
      const blendedPrice = totalCost / totalShares;
      const updated = [...holdings];
      updated[existingIndex] = {
        ...existing,
        shares: totalShares,
        buyPrice: Number(blendedPrice.toFixed(2)),
      };
      saveHoldings(updated);
    } else {
      const newPos: UserHolding = {
        id: `pos-${Date.now()}`,
        symbol: selectedSymbol,
        shares: qty,
        buyPrice: price,
      };
      saveHoldings([...holdings, newPos]);
    }

    setIsAddModalOpen(false);
    setSharesInput('10');
  };

  const handleEditPosition = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingHolding) return;
    const qty = parseFloat(sharesInput);
    const price = parseFloat(priceInput);
    if (isNaN(qty) || qty <= 0 || isNaN(price) || price <= 0) return;

    const updated = holdings.map((h) =>
      h.id === editingHolding.id ? { ...h, shares: qty, buyPrice: price } : h
    );
    saveHoldings(updated);
    setEditingHolding(null);
  };

  const handleDeletePosition = (id: string) => {
    saveHoldings(holdings.filter((h) => h.id !== id));
  };

  const handleReset = () => {
    saveHoldings(DEFAULT_PORTFOLIO);
  };

  const enrichedHoldings = useMemo(() => {
    return holdings.map((h) => {
      const compInfo = INSTITUTIONAL_UNIVERSE.find((c) => c.symbol === h.symbol) || {
        symbol: h.symbol,
        name: getInstitutionalCompany(h.symbol).info.name,
        sector: getInstitutionalCompany(h.symbol).info.sector,
        price: getInstitutionalCompany(h.symbol).info.price,
        change_pct: getInstitutionalCompany(h.symbol).info.changePct,
      };

      const currentPrice = compInfo.price;
      const investedValue = h.shares * h.buyPrice;
      const currentValue = h.shares * currentPrice;
      const unrealizedPl = currentValue - investedValue;
      const unrealizedPlPct = investedValue > 0 ? (unrealizedPl / investedValue) * 100 : 0;
      const dayChange = (currentValue * (compInfo.change_pct || 0)) / 100;

      return {
        ...h,
        name: compInfo.name,
        sector: compInfo.sector,
        currentPrice,
        changePct: compInfo.change_pct || 0,
        investedValue,
        currentValue,
        unrealizedPl,
        unrealizedPlPct,
        dayChange,
      };
    });
  }, [holdings]);

  const totals = useMemo(() => {
    let totalInvested = 0;
    let totalValue = 0;
    let totalDayChange = 0;

    enrichedHoldings.forEach((h) => {
      totalInvested += h.investedValue;
      totalValue += h.currentValue;
      totalDayChange += h.dayChange;
    });

    const totalUnrealizedPl = totalValue - totalInvested;
    const totalUnrealizedPlPct =
      totalInvested > 0 ? (totalUnrealizedPl / totalInvested) * 100 : 0;
    const totalDayChangePct = totalValue > 0 ? (totalDayChange / totalValue) * 100 : 0;

    return {
      totalInvested,
      totalValue,
      totalUnrealizedPl,
      totalUnrealizedPlPct,
      totalDayChange,
      totalDayChangePct,
    };
  }, [enrichedHoldings]);

  const sectorAllocation = useMemo(() => {
    if (totals.totalValue <= 0) return [];
    const map: Record<string, number> = {};
    enrichedHoldings.forEach((h) => {
      map[h.sector] = (map[h.sector] || 0) + h.currentValue;
    });

    const palette = ['#1d4ed8', '#15803d', '#b45309', '#0f766e', '#6d28d9', '#be123c', '#475569'];
    return Object.entries(map)
      .map(([sector, val], idx) => ({
        sector,
        value: val,
        percentage: (val / totals.totalValue) * 100,
        color: palette[idx % palette.length],
      }))
      .sort((a, b) => b.value - a.value);
  }, [enrichedHoldings, totals.totalValue]);

  const filteredUniverse = useMemo(() => {
    if (!searchQuery.trim()) return INSTITUTIONAL_UNIVERSE;
    const q = searchQuery.toLowerCase();
    return INSTITUTIONAL_UNIVERSE.filter(
      (c) =>
        c.symbol.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.sector.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col gap-6 sm:gap-8 pb-12 text-[#18181b]">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#e4e1da] pb-5">
        <div className="min-w-0">
          <h1 className="text-2xl sm:text-4xl font-semibold tracking-[-0.02em] text-[#18181b]">
            Portfolio Manager
          </h1>
          <p className="text-sm sm:text-base text-[#44444a] mt-1.5 max-w-2xl leading-relaxed">
            Track stock holdings, average cost, unrealized profit and loss, and
            sector weights saved directly inside your browser.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleReset}
            className="min-h-[44px] px-4 rounded-lg bg-white hover:bg-[#f3f1ec] border border-[#c9c5bc] text-sm font-medium text-[#18181b] transition-colors inline-flex items-center gap-1.5"
          >
            <RotateCcw size={15} />
            <span>Reset Sample</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSelectedSymbol('RELIANCE');
              setSharesInput('10');
              setPriceInput('2840.50');
              setIsAddModalOpen(true);
            }}
            className="min-h-[44px] px-5 rounded-lg bg-[#1d4ed8] hover:bg-[#1e40af] text-white font-medium text-sm transition-colors inline-flex items-center gap-1.5"
          >
            <Plus size={16} />
            <span>Add Position</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-[#e4e1da] shadow-sm min-w-0">
          <div className="text-xs font-mono text-[#5e5d58] mb-1">
            Portfolio Value
          </div>
          <div className="font-mono text-2xl sm:text-3xl font-semibold text-[#18181b] tabular-nums break-words">
            ₹{totals.totalValue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="text-xs text-[#5e5d58] mt-2">
            {holdings.length} Active Position{holdings.length !== 1 ? 's' : ''}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-[#e4e1da] shadow-sm min-w-0">
          <div className="text-xs font-mono text-[#5e5d58] mb-1">
            Invested Capital
          </div>
          <div className="font-mono text-2xl sm:text-3xl font-semibold text-[#18181b] tabular-nums break-words">
            ₹{totals.totalInvested.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="text-xs text-[#5e5d58] mt-2">Average purchase basis</div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-[#e4e1da] shadow-sm min-w-0">
          <div className="text-xs font-mono text-[#5e5d58] mb-1">
            Unrealized Return
          </div>
          <div
            className={`font-mono text-2xl sm:text-3xl font-semibold tabular-nums break-words ${
              totals.totalUnrealizedPl >= 0 ? 'text-[#15803d]' : 'text-[#b91c1c]'
            }`}
          >
            {totals.totalUnrealizedPl >= 0 ? '+' : '-'}₹
            {Math.abs(totals.totalUnrealizedPl).toLocaleString('en-IN', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </div>
          <div
            className={`text-xs font-mono font-semibold mt-1.5 flex items-center gap-1 ${
              totals.totalUnrealizedPl >= 0 ? 'text-[#15803d]' : 'text-[#b91c1c]'
            }`}
          >
            {totals.totalUnrealizedPl >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
            <span>
              {totals.totalUnrealizedPl >= 0 ? '+' : ''}
              {totals.totalUnrealizedPlPct.toFixed(2)}% Overall
            </span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-[#e4e1da] shadow-sm min-w-0">
          <div className="text-xs font-mono text-[#5e5d58] mb-1">
            Session Change
          </div>
          <div
            className={`font-mono text-2xl sm:text-3xl font-semibold tabular-nums break-words ${
              totals.totalDayChange >= 0 ? 'text-[#15803d]' : 'text-[#b91c1c]'
            }`}
          >
            {totals.totalDayChange >= 0 ? '+' : '-'}₹
            {Math.abs(totals.totalDayChange).toLocaleString('en-IN', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </div>
          <div
            className={`text-xs font-mono font-semibold mt-1.5 flex items-center gap-1 ${
              totals.totalDayChange >= 0 ? 'text-[#15803d]' : 'text-[#b91c1c]'
            }`}
          >
            {totals.totalDayChange >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
            <span>
              {totals.totalDayChange >= 0 ? '+' : ''}
              {totals.totalDayChangePct.toFixed(2)}% vs Prev Close
            </span>
          </div>
        </div>
      </div>

      {/* Sector Allocation */}
      {sectorAllocation.length > 0 && (
        <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#e4e1da] shadow-sm space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <div className="flex items-center gap-2 font-semibold text-[#18181b]">
              <PieChart size={16} className="text-[#1d4ed8]" />
              <span>Sector Weights</span>
            </div>
            <span className="text-[#5e5d58] font-mono text-xs">100% Allocated</span>
          </div>

          <div className="w-full h-3 rounded-full bg-[#f3f1ec] overflow-hidden flex">
            {sectorAllocation.map((s) => (
              <div
                key={s.sector}
                style={{ width: `${s.percentage}%`, backgroundColor: s.color }}
                className="h-full"
                title={`${s.sector}: ${s.percentage.toFixed(1)}%`}
              />
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs">
            {sectorAllocation.map((s) => (
              <div key={s.sector} className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
                <span className="text-[#44444a]">{s.sector}:</span>
                <span className="font-mono font-semibold text-[#18181b]">
                  {s.percentage.toFixed(1)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Holdings Table & Mobile Cards */}
      <div className="bg-white rounded-2xl border border-[#e4e1da] overflow-hidden shadow-sm">
        <div className="p-5 sm:p-6 border-b border-[#e4e1da] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-[#18181b]">Holdings</h2>
            <p className="text-sm text-[#44444a] mt-0.5">
              Select any stock to view charts and financial statements
            </p>
          </div>
          <div className="text-xs font-mono text-[#5e5d58]">
            {holdings.length} Stock{holdings.length !== 1 ? 's' : ''}
          </div>
        </div>

        {holdings.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <Briefcase size={34} className="mx-auto text-[#c9c5bc]" />
            <div className="text-base font-semibold text-[#18181b]">
              No holdings yet
            </div>
            <p className="text-sm text-[#44444a] max-w-sm mx-auto">
              Add Nifty 50 stocks to track values, returns, and sector exposure.
            </p>
            <div className="pt-2 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => setIsAddModalOpen(true)}
                className="min-h-[44px] px-4 rounded-lg bg-[#1d4ed8] text-white font-medium text-sm"
              >
                + Add Stock
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="min-h-[44px] px-4 rounded-lg bg-[#f3f1ec] text-[#18181b] font-medium text-sm"
              >
                Load Sample Portfolio
              </button>
            </div>
          </div>
        ) : (
          <div className="w-full overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#e4e1da] bg-[#faf9f6] text-xs font-medium text-[#5e5d58]">
                  <th className="py-3.5 pl-5">Company</th>
                  <th className="py-3.5 px-4 text-right">Shares</th>
                  <th className="py-3.5 px-4 text-right">Avg Cost</th>
                  <th className="py-3.5 px-4 text-right">Price</th>
                  <th className="py-3.5 px-4 text-right">Value</th>
                  <th className="py-3.5 px-4 text-right">P&amp;L</th>
                  <th className="py-3.5 px-4 text-right">Weight</th>
                  <th className="py-3.5 pr-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e4e1da] font-mono text-xs sm:text-sm">
                {enrichedHoldings.map((h) => {
                  const weightPct =
                    totals.totalValue > 0 ? (h.currentValue / totals.totalValue) * 100 : 0;
                  const isProfit = h.unrealizedPl >= 0;

                  return (
                    <tr key={h.id} className="hover:bg-[#faf9f6] transition-colors">
                      <td className="py-4 pl-5 font-sans">
                        <Link
                          href={`/equities/companies/${h.symbol}`}
                          className="group/item flex items-center gap-2 hover:text-[#1d4ed8]"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="font-semibold text-sm text-[#18181b] font-mono group-hover/item:text-[#1d4ed8]">
                                {h.symbol}
                              </span>
                              <ExternalLink size={12} className="text-[#5e5d58]" />
                            </div>
                            <div className="text-xs text-[#5e5d58] truncate max-w-[160px]">
                              {h.name}
                            </div>
                          </div>
                        </Link>
                      </td>

                      <td className="py-4 px-4 text-right text-[#18181b] tabular-nums">
                        {h.shares.toLocaleString('en-IN')}
                      </td>

                      <td className="py-4 px-4 text-right text-[#44444a] tabular-nums whitespace-nowrap">
                        ₹{h.buyPrice.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>

                      <td className="py-4 px-4 text-right tabular-nums whitespace-nowrap">
                        <div className="text-[#18181b] font-medium">
                          ₹{h.currentPrice.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </div>
                        <div
                          className={`text-xs ${
                            h.changePct >= 0 ? 'text-[#15803d]' : 'text-[#b91c1c]'
                          }`}
                        >
                          {h.changePct >= 0 ? '+' : ''}
                          {h.changePct.toFixed(2)}%
                        </div>
                      </td>

                      <td className="py-4 px-4 text-right text-[#18181b] font-semibold tabular-nums whitespace-nowrap">
                        ₹{h.currentValue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>

                      <td className="py-4 px-4 text-right tabular-nums whitespace-nowrap">
                        <div
                          className={`font-semibold ${
                            isProfit ? 'text-[#15803d]' : 'text-[#b91c1c]'
                          }`}
                        >
                          {isProfit ? '+' : '-'}₹
                          {Math.abs(h.unrealizedPl).toLocaleString('en-IN', {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </div>
                        <div
                          className={`text-xs ${
                            isProfit ? 'text-[#15803d]' : 'text-[#b91c1c]'
                          }`}
                        >
                          {isProfit ? '+' : ''}
                          {h.unrealizedPlPct.toFixed(2)}%
                        </div>
                      </td>

                      <td className="py-4 px-4 text-right text-[#44444a] tabular-nums">
                        {weightPct.toFixed(1)}%
                      </td>

                      <td className="py-4 pr-5 text-right font-sans">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingHolding(h);
                              setSharesInput(String(h.shares));
                              setPriceInput(String(h.buyPrice));
                            }}
                            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg bg-[#faf9f6] border border-[#e4e1da] hover:border-[#1d4ed8] text-[#44444a] hover:text-[#1d4ed8]"
                            title="Edit position"
                          >
                            <Edit3 size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeletePosition(h.id)}
                            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg bg-[#faf9f6] border border-[#e4e1da] hover:border-[#b91c1c] text-[#44444a] hover:text-[#b91c1c]"
                            title="Remove position"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Modal */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="bg-white border border-[#e4e1da] rounded-2xl w-full max-w-md p-6 shadow-xl relative"
            >
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="absolute top-4 right-4 min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-[#5e5d58] hover:text-[#18181b]"
                aria-label="Close"
              >
                <X size={18} />
              </button>

              <h3 className="text-xl font-semibold text-[#18181b] mb-1">
                Add Stock Position
              </h3>
              <p className="text-sm text-[#44444a] mb-5">
                Pick a Nifty 50 stock and enter shares held.
              </p>

              <form onSubmit={handleAddPosition} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#5e5d58] mb-1.5">
                    Select Stock
                  </label>
                  <div className="relative mb-2">
                    <Search
                      size={15}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-[#5e5d58]"
                    />
                    <input
                      type="text"
                      placeholder="Search symbol or company..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full min-h-[44px] pl-9 pr-3 bg-[#faf9f6] border border-[#c9c5bc] rounded-lg text-base text-[#18181b] focus:outline-none focus:border-[#1d4ed8]"
                    />
                  </div>

                  <div className="max-h-40 overflow-y-auto rounded-lg border border-[#e4e1da] bg-[#faf9f6] divide-y divide-[#e4e1da]">
                    {filteredUniverse.map((c) => {
                      const isSelected = selectedSymbol === c.symbol;
                      return (
                        <button
                          key={c.symbol}
                          type="button"
                          onClick={() => handleSelectSymbol(c.symbol)}
                          className={`w-full min-h-[44px] px-3 py-2 text-left flex items-center justify-between gap-2 text-sm transition-colors ${
                            isSelected
                              ? 'bg-[#eff6ff] text-[#1d4ed8] font-medium'
                              : 'hover:bg-[#f3f1ec] text-[#18181b]'
                          }`}
                        >
                          <div className="min-w-0 truncate">
                            <span className="font-mono font-semibold mr-2">
                              {c.symbol}
                            </span>
                            <span className="text-xs text-[#5e5d58]">{c.name}</span>
                          </div>
                          <div className="font-mono text-xs shrink-0">
                            ₹{c.price.toLocaleString('en-IN')}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#5e5d58] mb-1.5">
                      Quantity
                    </label>
                    <input
                      type="number"
                      step="any"
                      min="1"
                      required
                      value={sharesInput}
                      onChange={(e) => setSharesInput(e.target.value)}
                      className="w-full min-h-[44px] px-3 bg-[#faf9f6] border border-[#c9c5bc] rounded-lg text-base font-mono text-[#18181b] focus:outline-none focus:border-[#1d4ed8]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#5e5d58] mb-1.5">
                      Avg Buy Price (₹)
                    </label>
                    <input
                      type="number"
                      step="any"
                      min="0.01"
                      required
                      value={priceInput}
                      onChange={(e) => setPriceInput(e.target.value)}
                      className="w-full min-h-[44px] px-3 bg-[#faf9f6] border border-[#c9c5bc] rounded-lg text-base font-mono text-[#18181b] focus:outline-none focus:border-[#1d4ed8]"
                    />
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-[#f3f1ec] flex items-center justify-between text-xs font-mono">
                  <span className="text-[#5e5d58]">Total Cost:</span>
                  <span className="font-semibold text-[#18181b]">
                    ₹
                    {((parseFloat(sharesInput) || 0) * (parseFloat(priceInput) || 0)).toLocaleString('en-IN', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </span>
                </div>

                <div className="flex justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsAddModalOpen(false)}
                    className="min-h-[44px] px-4 rounded-lg border border-[#c9c5bc] text-sm font-medium text-[#44444a]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="min-h-[44px] px-5 rounded-lg bg-[#1d4ed8] hover:bg-[#1e40af] text-sm font-medium text-white"
                  >
                    Add Position
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Modal */}
      <AnimatePresence>
        {editingHolding && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="bg-white border border-[#e4e1da] rounded-2xl w-full max-w-sm p-6 shadow-xl relative"
            >
              <button
                type="button"
                onClick={() => setEditingHolding(null)}
                className="absolute top-4 right-4 min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-[#5e5d58]"
                aria-label="Close"
              >
                <X size={18} />
              </button>

              <h3 className="text-xl font-semibold text-[#18181b] mb-1">
                Edit Position
              </h3>
              <p className="text-sm text-[#5e5d58] mb-5 font-mono">
                {editingHolding.symbol}
              </p>

              <form onSubmit={handleEditPosition} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#5e5d58] mb-1.5">
                    Quantity
                  </label>
                  <input
                    type="number"
                    step="any"
                    min="1"
                    required
                    value={sharesInput}
                    onChange={(e) => setSharesInput(e.target.value)}
                    className="w-full min-h-[44px] px-3 bg-[#faf9f6] border border-[#c9c5bc] rounded-lg text-base font-mono text-[#18181b]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#5e5d58] mb-1.5">
                    Avg Buy Price (₹)
                  </label>
                  <input
                    type="number"
                    step="any"
                    min="0.01"
                    required
                    value={priceInput}
                    onChange={(e) => setPriceInput(e.target.value)}
                    className="w-full min-h-[44px] px-3 bg-[#faf9f6] border border-[#c9c5bc] rounded-lg text-base font-mono text-[#18181b]"
                  />
                </div>

                <div className="flex justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditingHolding(null)}
                    className="min-h-[44px] px-4 rounded-lg border border-[#c9c5bc] text-sm font-medium text-[#44444a]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="min-h-[44px] px-5 rounded-lg bg-[#1d4ed8] text-sm font-medium text-white"
                  >
                    Save
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
