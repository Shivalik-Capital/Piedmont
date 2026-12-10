'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, ChevronRight, SlidersHorizontal } from 'lucide-react';

interface Company {
  symbol: string;
  name: string;
  sector: string;
  price?: number;
  change_pct?: number;
}

const NIFTY_50_FALLBACK: Company[] = [
  { symbol: 'RELIANCE', name: 'Reliance Industries', sector: 'Energy' },
  { symbol: 'TCS', name: 'Tata Consultancy Services', sector: 'Technology' },
  { symbol: 'HDFCBANK', name: 'HDFC Bank', sector: 'Financials' },
  { symbol: 'INFY', name: 'Infosys', sector: 'Technology' },
  { symbol: 'ICICIBANK', name: 'ICICI Bank', sector: 'Financials' },
  { symbol: 'BHARTIARTL', name: 'Bharti Airtel', sector: 'Telecom' },
  { symbol: 'SBIN', name: 'State Bank of India', sector: 'Financials' },
  { symbol: 'ITC', name: 'ITC', sector: 'Consumer Goods' },
  { symbol: 'LT', name: 'Larsen & Toubro', sector: 'Infrastructure' },
  { symbol: 'BAJFINANCE', name: 'Bajaj Finance', sector: 'Financials' },
  { symbol: 'HINDUNILVR', name: 'Hindustan Unilever', sector: 'Consumer Goods' },
  { symbol: 'MARUTI', name: 'Maruti Suzuki', sector: 'Automobile' },
  { symbol: 'HCLTECH', name: 'HCL Technologies', sector: 'Technology' },
  { symbol: 'SUNPHARMA', name: 'Sun Pharmaceutical', sector: 'Healthcare' },
  { symbol: 'AXISBANK', name: 'Axis Bank', sector: 'Financials' },
  { symbol: 'TITAN', name: 'Titan Company', sector: 'Consumer Goods' },
  { symbol: 'ULTRACEMCO', name: 'UltraTech Cement', sector: 'Materials' },
  { symbol: 'KOTAKBANK', name: 'Kotak Mahindra Bank', sector: 'Financials' },
  { symbol: 'NTPC', name: 'NTPC', sector: 'Energy' },
  { symbol: 'ONGC', name: 'Oil & Natural Gas Corp', sector: 'Energy' },
  { symbol: 'TATASTEEL', name: 'Tata Steel', sector: 'Materials' },
  { symbol: 'POWERGRID', name: 'Power Grid Corp', sector: 'Utilities' },
  { symbol: 'M&M', name: 'Mahindra & Mahindra', sector: 'Automobile' },
  { symbol: 'ADANIENT', name: 'Adani Enterprises', sector: 'Conglomerate' },
  { symbol: 'BAJAJ-AUTO', name: 'Bajaj Auto', sector: 'Automobile' },
  { symbol: 'COALINDIA', name: 'Coal India', sector: 'Materials' },
  { symbol: 'BAJAJFINSV', name: 'Bajaj Finserv', sector: 'Financials' },
  { symbol: 'ADANIPORTS', name: 'Adani Ports', sector: 'Infrastructure' },
  { symbol: 'JSWSTEEL', name: 'JSW Steel', sector: 'Materials' },
  { symbol: 'CIPLA', name: 'Cipla', sector: 'Healthcare' },
  { symbol: 'EICHERMOT', name: 'Eicher Motors', sector: 'Automobile' },
  { symbol: 'BPCL', name: 'Bharat Petroleum', sector: 'Energy' },
  { symbol: 'DRREDDY', name: "Dr. Reddy's Laboratories", sector: 'Healthcare' },
  { symbol: 'GRASIM', name: 'Grasim Industries', sector: 'Materials' },
  { symbol: 'BRITANNIA', name: 'Britannia Industries', sector: 'Consumer Goods' },
  { symbol: 'TATACONSUM', name: 'Tata Consumer Products', sector: 'Consumer Goods' },
  { symbol: 'TECHM', name: 'Tech Mahindra', sector: 'Technology' },
  { symbol: 'HEROMOTOCO', name: 'Hero MotoCorp', sector: 'Automobile' },
  { symbol: 'APOLLOHOSP', name: 'Apollo Hospitals', sector: 'Healthcare' },
  { symbol: 'DIVISLAB', name: "Divi's Laboratories", sector: 'Healthcare' },
  { symbol: 'HINDALCO', name: 'Hindalco Industries', sector: 'Materials' },
  { symbol: 'SHRIRAMFIN', name: 'Shriram Finance', sector: 'Financials' },
  { symbol: 'SBILIFE', name: 'SBI Life Insurance', sector: 'Financials' },
  { symbol: 'HDFCLIFE', name: 'HDFC Life Insurance', sector: 'Financials' },
  { symbol: 'WIPRO', name: 'Wipro', sector: 'Technology' },
  { symbol: 'NESTLEIND', name: 'Nestle India', sector: 'Consumer Goods' },
];

export default function CompaniesPage() {
  const [companies, setCompanies] = useState<Company[]>(NIFTY_50_FALLBACK);
  const [search, setSearch] = useState('');
  const [selectedSector, setSelectedSector] = useState('');

  useEffect(() => {
    async function fetchCompanies() {
      try {
        const API = process.env.NEXT_PUBLIC_API_URL || '';
        const res = await fetch(`${API}/api/company/list`);
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data) && data.length > 0) {
            setCompanies(data);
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
