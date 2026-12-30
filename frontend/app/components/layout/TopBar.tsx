'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import LivePulse from '../ui/LivePulse';
import Icon from '../ui/Icon';
import { INSTITUTIONAL_COMPANIES } from '../../lib/company-database';
import { getApiBase } from '../../lib/api-client';

interface SearchResult {
  symbol: string;
  name: string;
  sector: string;
}

export default function TopBar() {
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  const router = useRouter();
  const pathname = usePathname();
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q.length < 2) {
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      setIsSearching(true);
      try {
        const API = getApiBase();
        const res = await fetch(`${API}/api/company/search?q=${encodeURIComponent(searchQuery)}`);
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data) && data.length > 0) {
            setResults(data);
            setShowDropdown(true);
            return;
          }
        }
      } catch {
        // Fallback to local index below
      } finally {
        setIsSearching(false);
      }

      const localMatches = Object.values(INSTITUTIONAL_COMPANIES)
        .filter(
          (c) =>
            c.info.symbol.toLowerCase().includes(q) ||
            c.info.name.toLowerCase().includes(q) ||
            c.info.sector.toLowerCase().includes(q)
        )
        .slice(0, 8)
        .map((c) => ({
          symbol: c.info.symbol,
          name: c.info.name,
          sector: c.info.sector,
        }));
      setResults(localMatches);
      setShowDropdown(true);
    }, 200);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  const handleSelectCompany = (symbol: string) => {
    setSearchQuery('');
    setShowDropdown(false);
    router.push(`/equities/companies/${symbol}`);
  };

  const pageTitle =
    pathname === '/' || pathname === '/dashboard'
      ? 'Market Overview'
      : pathname.startsWith('/portfolio')
      ? 'Portfolio'
      : pathname.startsWith('/replay')
      ? 'Crisis Replay'
      : pathname.startsWith('/calendar')
      ? 'Calendar'
      : pathname.startsWith('/watchlist')
      ? 'Watchlist'
      : pathname.startsWith('/equities')
      ? 'Equities'
      : pathname.startsWith('/macro')
      ? 'Macro'
      : pathname.startsWith('/commodities')
      ? 'Commodities'
      : pathname.startsWith('/screener')
      ? 'Screener'
      : pathname.startsWith('/learn')
      ? 'Explainer'
      : 'Piedmont';

  const pageIcon =
    pathname === '/' || pathname === '/dashboard'
      ? 'dashboard'
      : pathname.startsWith('/portfolio')
      ? 'pie_chart'
      : pathname.startsWith('/replay')
      ? 'history'
      : pathname.startsWith('/calendar')
      ? 'calendar'
      : pathname.startsWith('/watchlist')
      ? 'star'
      : pathname.startsWith('/macro')
      ? 'language'
      : pathname.startsWith('/commodities')
      ? 'oil_barrel'
      : pathname.startsWith('/screener')
      ? 'filter_list'
      : 'show_chart';

  return (
    <header className="fixed top-0 right-0 left-0 md:left-20 lg:left-56 z-30 flex items-center justify-between gap-3 h-16 px-4 sm:px-6 bg-[#faf9f6]/95 backdrop-blur-md border-b border-[#e4e1da]">
      <div className="flex items-center gap-2.5 min-w-0">
        <Link
          href="/"
          className="md:hidden inline-flex min-h-[44px] min-w-[44px] items-center justify-center shrink-0"
          aria-label="Back to Home"
        >
          <img src="/icon.svg" className="w-6 h-6" alt="Piedmont" />
        </Link>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-[#e4e1da] text-[#18181b] text-sm font-medium min-w-0">
          <Icon name={pageIcon} className="text-sm text-[#1d4ed8] shrink-0" />
          <span className="truncate">{pageTitle}</span>
        </div>
      </div>

      <div className="flex items-center gap-2.5 relative min-w-0 flex-1 justify-end" ref={dropdownRef}>
        <div className="relative w-full max-w-[200px] sm:max-w-[260px]">
          <Icon
            name="search"
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#5e5d58] text-sm pointer-events-none"
          />
          <input
            type="text"
            placeholder="Search stocks..."
            value={searchQuery}
            onChange={(e) => {
              const val = e.target.value;
              setSearchQuery(val);
              if (val.trim().length < 2) {
                setResults([]);
                setShowDropdown(false);
              }
            }}
            onFocus={() => {
              if (results.length > 0) setShowDropdown(true);
            }}
            className="w-full min-h-[40px] bg-white border border-[#c9c5bc] rounded-lg focus:border-[#1d4ed8] text-sm text-[#18181b] placeholder:text-[#5e5d58] pl-9 pr-3 py-1.5 outline-none transition-colors"
          />
          {isSearching && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 border-2 border-[#1d4ed8] border-t-transparent rounded-full animate-spin" />
          )}
        </div>

        {showDropdown && results.length > 0 && (
          <div className="absolute top-full right-0 mt-2 bg-white rounded-xl overflow-hidden border border-[#e4e1da] shadow-lg z-50 w-[calc(100vw-2rem)] sm:w-80 max-h-[320px] overflow-y-auto">
            {results.map((company) => (
              <button
                key={company.symbol}
                onClick={() => handleSelectCompany(company.symbol)}
                className="w-full text-left px-4 py-3 min-h-[48px] hover:bg-[#f3f1ec] border-b border-[#e4e1da] last:border-0 flex flex-col transition-colors"
              >
                <div className="flex justify-between items-center gap-2 w-full">
                  <span className="text-[#18181b] text-sm font-medium truncate">
                    {company.name}
                  </span>
                  <span className="text-[#1d4ed8] text-xs font-mono bg-[#eff6ff] px-2 py-0.5 rounded shrink-0">
                    {company.symbol}
                  </span>
                </div>
                <span className="text-[#5e5d58] text-xs mt-0.5 truncate">
                  {company.sector}
                </span>
              </button>
            ))}
          </div>
        )}

        {showDropdown && results.length === 0 && searchQuery.length >= 2 && !isSearching && (
          <div className="absolute top-full right-0 mt-2 bg-white rounded-xl p-4 border border-[#e4e1da] shadow-lg z-50 w-[calc(100vw-2rem)] sm:w-80 text-center text-sm text-[#5e5d58]">
            No companies found for &quot;{searchQuery}&quot;
          </div>
        )}

        <div className="hidden lg:block shrink-0">
          <LivePulse />
        </div>
      </div>
    </header>
  );
}
