'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, ChevronRight, SlidersHorizontal } from 'lucide-react';
import { INSTITUTIONAL_UNIVERSE } from '../../lib/institutional-universe';
import { getApiBase } from '../../lib/api-client';

interface Company {
  symbol: string;
  name: string;
  sector: string;
  price?: number;
  change_pct?: number;
}

const NIFTY_50_FALLBACK: Company[] = INSTITUTIONAL_UNIVERSE.map((c) => ({
  symbol: c.symbol,
  name: c.name,
  sector: c.sector,
  price: c.price,
  change_pct: c.change_pct,
}));

export default function CompaniesPage() {
  const [companies, setCompanies] = useState<Company[]>(NIFTY_50_FALLBACK);
  const [search, setSearch] = useState('');
  const [selectedSector, setSelectedSector] = useState('');

  useEffect(() => {
    async function fetchCompanies() {
      try {
        const API = getApiBase();
        const res = await fetch(`${API}/api/company/list`);
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data) && data.length > 0) {
            const liveMap = new Map<string, { price?: number; change_pct?: number }>();
            data.forEach((d: { id?: string; symbol?: string; price?: number; change_pct?: number }) => {
              const sym = (d.id || d.symbol || '').replace(/\.NS$/i, '').toUpperCase();
              if (sym) liveMap.set(sym, d);
            });
            setCompanies((prev) =>
              prev.map((comp) => {
                const live = liveMap.get(comp.symbol);
                return live && live.price
                  ? { ...comp, price: live.price, change_pct: live.change_pct ?? comp.change_pct }
                  : comp;
              })
            );
          }
        }
      } catch {
        // fallback stays active
      }
    }
    fetchCompanies();
  }, []);

  const sectors = Array.from(new Set(companies.map((c) => c.sector))).sort();

  const filtered = companies.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.symbol.toLowerCase().includes(search.toLowerCase());
    const matchesSector = !selectedSector || c.sector === selectedSector;
    return matchesSearch && matchesSector;
  });

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6 pb-12 text-[#18181b]">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#e4e1da] pb-5">
        <div>
          <h1 className="text-2xl sm:text-4xl font-semibold tracking-[-0.02em] text-[#18181b] mb-1.5">
            Company Directory
          </h1>
          <p className="text-[#44444a] text-sm sm:text-base">
            Company profiles, financial statements, and valuation metrics for Nifty 50 constituents.
          </p>
        </div>

        <Link
          href="/screener"
          className="inline-flex min-h-[44px] items-center gap-2 px-4 rounded-lg bg-white border border-[#c9c5bc] hover:border-[#1d4ed8] text-sm font-medium text-[#18181b] transition-colors shrink-0 self-start md:self-auto"
        >
          <SlidersHorizontal size={15} className="text-[#1d4ed8]" />
          <span>Open Screener &rarr;</span>
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            size={15}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5e5d58]"
          />
          <input
            type="text"
            placeholder="Search by company name or ticker..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full min-h-[44px] bg-white text-[#18181b] placeholder-[#5e5d58] text-base pl-10 pr-4 rounded-xl border border-[#c9c5bc] focus:outline-none focus:border-[#1d4ed8]"
          />
        </div>

        <select
          value={selectedSector}
          onChange={(e) => setSelectedSector(e.target.value)}
          className="min-h-[44px] bg-white text-[#18181b] text-sm border border-[#c9c5bc] rounded-xl px-3.5 focus:outline-none focus:border-[#1d4ed8]"
        >
          <option value="">All Sectors ({sectors.length})</option>
          {sectors.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((c) => (
          <Link
            key={c.symbol}
            href={`/equities/companies/${c.symbol}`}
            className="bg-white p-4 sm:p-5 rounded-xl border border-[#e4e1da] hover:border-[#1d4ed8] shadow-sm transition-colors flex items-center justify-between gap-2 group min-w-0"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="font-mono text-sm font-semibold text-[#18181b] group-hover:text-[#1d4ed8]">
                  {c.symbol}
                </span>
                <span className="text-xs bg-[#f3f1ec] px-2 py-0.5 rounded text-[#44444a]">
                  {c.sector}
                </span>
              </div>
              <div className="text-sm font-medium text-[#18181b] truncate">
                {c.name}
              </div>
            </div>

            <ChevronRight size={16} className="text-[#5e5d58] group-hover:text-[#1d4ed8] shrink-0" />
          </Link>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12 text-[#5e5d58] text-sm">
          No companies match &quot;{search}&quot;.
        </div>
      )}
    </div>
  );
}
