'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Activity,
  FileText,
  Star,
  TrendingUp,
  TrendingDown,
  ExternalLink,
  ChevronRight,
  LineChart as ChartIcon,
} from 'lucide-react';
import PriceChart from '../../../components/PriceChart';
import {
  getInstitutionalCompany,
  CompanyData,
  StatementRow,
  BANK_SYMBOLS,
  NBFC_SYMBOLS,
  INSURANCE_SYMBOLS,
} from '../../../lib/company-database';
import { getApiBase } from '../../../lib/api-client';

function FinancialTable({ data }: { data: StatementRow[] }) {
  if (!data || data.length === 0) {
    return (
      <div className="p-8 text-center text-[#5e5d58] text-sm">
        No statements available for this period.
      </div>
    );
  }

  const periodScore = (p: string): number => {
    const trimmed = p.trim();
    if (/^\d{4}$/.test(trimmed)) return Number(trimmed) * 100 + 3;
    const months: Record<string, number> = {
      Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6,
      Jul: 7, Aug: 8, Sep: 9, Oct: 10, Nov: 11, Dec: 12,
    };
    const m = trimmed.match(/^([A-Za-z]{3})\s+(\d{4})$/);
    if (m) return Number(m[2]) * 100 + (months[m[1]] || 0);
    return 0;
  };

  const columns = Array.from(new Set(data.map((d) => d.period))).sort(
    (a, b) => periodScore(b) - periodScore(a)
  );
  const allPctRows = data.every((d) => d.line_item.includes('%'));

  const lineItemOrder: string[] = [];
  const rows: Record<string, Record<string, number>> = {};

  data.forEach((d) => {
    if (!rows[d.line_item]) {
      lineItemOrder.push(d.line_item);
      rows[d.line_item] = {};
    }
    rows[d.line_item][d.period] = d.value;
  });

  return (
    <div className="w-full overflow-x-auto pb-2">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-[#e4e1da] bg-[#faf9f6] text-xs font-medium text-[#5e5d58]">
            <th className="py-3.5 pl-4 sticky left-0 bg-[#faf9f6] z-10 w-1/2 min-w-[200px]">
              {allPctRows ? 'Ratio (%)' : 'Line Item (₹ Crores)'}
            </th>
            {columns.map((col) => (
              <th
                key={col}
                className="py-3.5 px-4 text-right whitespace-nowrap min-w-[100px]"
              >
                {/^\d{4}$/.test(col) ? `FY ${col}` : col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="font-mono text-xs sm:text-sm divide-y divide-[#e4e1da]">
          {lineItemOrder.map((item) => (
            <tr key={item} className="hover:bg-[#faf9f6] transition-colors group">
              <td className="py-3.5 pl-4 sticky left-0 bg-white group-hover:bg-[#faf9f6] transition-colors z-10 font-sans font-medium text-[#18181b]">
                {item}
              </td>
              {columns.map((col) => {
                const val = rows[item]?.[col];
                const isPct = item.includes('%');
                return (
                  <td
                    key={col}
                    className="py-3.5 px-4 text-right text-[#18181b] tabular-nums whitespace-nowrap"
                  >
                    {val != null
                      ? isPct
                        ? `${val}%`
                        : val < 0
                        ? `(₹${Math.abs(val).toLocaleString('en-IN')})`
                        : `₹${val.toLocaleString('en-IN')}`
                      : '-'}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CompanyDetailWorkspace() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const symbol = ((params.symbol as string) || 'RELIANCE').toUpperCase();

  const fallbackProfile = getInstitutionalCompany(symbol);
  const [data, setData] = useState<CompanyData>(fallbackProfile);
  const urlTab = searchParams.get('tab');
  const defaultTab: 'overview' | 'chart' | 'financials' =
    urlTab === 'financials' || urlTab === 'statements'
      ? 'financials'
      : urlTab === 'chart'
      ? 'chart'
      : 'overview';
  const [tabOverride, setTabOverride] = useState<'overview' | 'chart' | 'financials' | null>(null);
  const activeTab = tabOverride ?? defaultTab;
  const setActiveTab = setTabOverride;
  const [statementSubTab, setStatementSubTab] = useState<
    'income' | 'balance' | 'cash' | 'asset_quality'
  >('income');
  const [isStarred, setIsStarred] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = localStorage.getItem('piedmont_watchlist');
        if (saved) {
          const list: string[] = JSON.parse(saved);
          setIsStarred(list.includes(symbol));
        }
      } catch {
        // ignore
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [symbol]);

  const toggleWatchlist = () => {
    try {
      const saved = localStorage.getItem('piedmont_watchlist');
      let list: string[] = saved ? JSON.parse(saved) : [];
      if (list.includes(symbol)) {
        list = list.filter((s) => s !== symbol);
        setIsStarred(false);
      } else {
        list.push(symbol);
        setIsStarred(true);
      }
      localStorage.setItem('piedmont_watchlist', JSON.stringify(list));
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    let isMounted = true;
    async function fetchLive() {
      try {
        const API = getApiBase();
        const res = await fetch(`${API}/api/company/${symbol}`);
        if (res.ok) {
          const json = await res.json();
          if (isMounted && json && json.info && json.info.name) {
            setData((prev) => {
              const hasSyncedSnapshot = prev.info.marketCap > 0;
              return {
                ...prev,
                info: hasSyncedSnapshot
                  ? {
                      ...prev.info,
                      price: json.info.price || prev.info.price,
                      change: json.info.change ?? prev.info.change,
                      changePct: json.info.changePct ?? prev.info.changePct,
                      marketCap: json.info.marketCap || prev.info.marketCap,
                      marketCapFormatted:
                        json.info.marketCapFormatted && json.info.marketCapFormatted !== 'N/A'
                          ? json.info.marketCapFormatted
                          : prev.info.marketCapFormatted,
                      fiftyTwoWeekHigh:
                        json.info.fiftyTwoWeekHigh || prev.info.fiftyTwoWeekHigh,
                      fiftyTwoWeekLow:
                        json.info.fiftyTwoWeekLow || prev.info.fiftyTwoWeekLow,
                    }
                  : {
                      ...prev.info,
                      ...json.info,
                      companyType: prev.info.companyType || json.info.companyType,
                    },
                metrics: hasSyncedSnapshot
                  ? prev.metrics
                  : { ...prev.metrics, ...(json.metrics || {}) },
              };
            });
          }
        }

        const finRes = await fetch(`${API}/api/company/${symbol}/financials`);
        if (finRes.ok) {
          const finJson = await finRes.json();
          if (isMounted && Array.isArray(finJson) && finJson.length > 0) {
            const isFinancialEntity =
              fallbackProfile.info.companyType === 'bank' ||
              fallbackProfile.info.companyType === 'nbfc' ||
              BANK_SYMBOLS.has(symbol) ||
              NBFC_SYMBOLS.has(symbol);
            const hasBankingLines = finJson.some((r: StatementRow) =>
              String(r.line_item || '').includes('Net Interest Income')
            );
            // Never let generic yfinance corporate statements overwrite audited bank/NBFC NII & NPA tables
            if (!isFinancialEntity || hasBankingLines) {
              setData((prev) => ({ ...prev, financials: finJson }));
            }
          }
        }
      } catch {
        // Fallback snapshot stays active
      }
    }

    if (symbol) {
      fetchLive();
    }
    return () => {
      isMounted = false;
    };
  }, [symbol, fallbackProfile.info.companyType]);

  const info = data.info;
  const metrics = data.metrics || {};
  const isPositive = (info.change || 0) >= 0;
  const isBank = info.companyType === 'bank' || BANK_SYMBOLS.has(symbol);
  const isNbfc = !isBank && (info.companyType === 'nbfc' || NBFC_SYMBOLS.has(symbol));
  const isInsurance =
    !isBank && !isNbfc && (info.companyType === 'insurance' || INSURANCE_SYMBOLS.has(symbol));
  const isLender = isBank || isNbfc;

  const bankMetricKeys = [
    { key: 'pe', label: 'P/E Ratio', term: 'pe' },
    { key: 'pb', label: 'P/B Ratio', term: 'pb' },
    { key: 'eps', label: 'Earnings Per Share', term: 'eps' },
    { key: 'dividendYield', label: 'Dividend Yield', term: 'dividendYield' },
    { key: 'roe', label: 'Return on Equity (RoE)', term: 'roe' },
    { key: 'nii', label: 'Net Interest Income (NII)', term: 'nii' },
    { key: 'roa', label: 'Return on Assets (RoA)', term: 'roa' },
    { key: 'nim', label: 'Net Interest Margin (NIM)', term: 'nim' },
    { key: 'casa', label: 'CASA Deposit Ratio', term: 'casa' },
    { key: 'gnpa', label: 'Gross NPA Ratio', term: 'gnpa' },
    { key: 'nnpa', label: 'Net NPA Ratio', term: 'gnpa' },
    { key: 'crar', label: 'Capital Adequacy (CRAR)', term: 'crar' },
    { key: 'costToIncome', label: 'Cost-to-Income', term: 'cost-to-income' },
  ];

  const nbfcMetricKeys = [
    { key: 'pe', label: 'P/E Ratio', term: 'pe' },
    { key: 'pb', label: 'P/B Ratio', term: 'pb' },
    { key: 'eps', label: 'Earnings Per Share', term: 'eps' },
    { key: 'dividendYield', label: 'Dividend Yield', term: 'dividendYield' },
    { key: 'roe', label: 'Return on Equity (RoE)', term: 'roe' },
    { key: 'nii', label: 'Net Interest Income (NII)', term: 'nii' },
    { key: 'debtToEquity', label: 'Borrowing Leverage (D/E)', term: 'debtToEquity' },
    { key: 'netProfit', label: 'Net Profit (PAT)', term: 'netProfit' },
  ];

  const insuranceMetricKeys = [
    { key: 'pe', label: 'P/E Ratio', term: 'pe' },
    { key: 'pb', label: 'P/B Ratio', term: 'pb' },
    { key: 'eps', label: 'Earnings Per Share', term: 'eps' },
    { key: 'dividendYield', label: 'Dividend Yield', term: 'dividendYield' },
    { key: 'roe', label: 'Return on Equity (RoE)', term: 'roe' },
    { key: 'revenue', label: 'Premium & Operating Income', term: 'revenue' },
    { key: 'operatingMargin', label: 'Operating Margin', term: 'profit-loss' },
    { key: 'netProfitMargin', label: 'Net Profit Margin', term: 'netProfit' },
  ];

  const corporateMetricKeys = [
    { key: 'pe', label: 'P/E Ratio', term: 'pe' },
    { key: 'pb', label: 'P/B Ratio', term: 'pb' },
    { key: 'eps', label: 'Earnings Per Share', term: 'eps' },
    { key: 'dividendYield', label: 'Dividend Yield', term: 'dividendYield' },
    { key: 'roe', label: 'Return on Equity (RoE)', term: 'roe' },
    { key: 'roce', label: 'ROCE', term: 'roe' },
    { key: 'debtToEquity', label: 'Debt to Equity', term: 'debtToEquity' },
    { key: 'operatingMargin', label: 'Operating Margin (EBITDA %)', term: 'profit-loss' },
    { key: 'netProfitMargin', label: 'Net Profit Margin', term: 'netProfit' },
    { key: 'revenue', label: 'Revenue (TTM)', term: 'revenue' },
    { key: 'ebitda', label: 'Operating EBITDA', term: 'profit-loss' },
    { key: 'freeCashFlow', label: 'Free Cash Flow', term: 'cash-flow' },
  ];

  const metricKeys = isBank
    ? bankMetricKeys
    : isNbfc
    ? nbfcMetricKeys
    : isInsurance
    ? insuranceMetricKeys
    : corporateMetricKeys;

  const pct52W = Math.min(
    100,
    Math.max(
      0,
      ((info.price - info.fiftyTwoWeekLow) /
        (info.fiftyTwoWeekHigh - info.fiftyTwoWeekLow)) *
        100 || 50
    )
  );

  return (
    <div className="text-[#18181b] max-w-6xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="space-y-4 border-b border-[#e4e1da] pb-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => router.back()}
              className="min-h-[44px] min-w-[44px] rounded-lg bg-white border border-[#c9c5bc] text-[#18181b] hover:border-[#1d4ed8] inline-flex items-center justify-center"
              title="Go back"
            >
              <ArrowLeft size={16} />
            </button>
            <div className="flex items-center gap-2 text-sm font-mono text-[#5e5d58]">
              <Link href="/equities" className="hover:text-[#1d4ed8]">
                Equities
              </Link>
              <span>/</span>
              <span className="text-[#18181b] font-semibold">{symbol}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleWatchlist}
            className={`min-h-[44px] flex items-center gap-2 px-4 rounded-lg border text-sm font-medium transition-colors ${
              isStarred
                ? 'bg-[#fef3c7] border-[#f59e0b] text-[#b45309]'
                : 'bg-white border-[#c9c5bc] text-[#44444a] hover:border-[#1d4ed8]'
            }`}
          >
            <Star
              size={15}
              className={isStarred ? 'fill-[#b45309] text-[#b45309]' : ''}
            />
            <span>{isStarred ? 'In Watchlist' : 'Add to Watchlist'}</span>
          </button>
        </div>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pt-1">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="font-mono text-xs bg-[#18181b] text-white px-2.5 py-0.5 rounded font-semibold">
                {symbol}
              </span>
              <span className="text-xs bg-[#f3f1ec] text-[#44444a] px-2.5 py-0.5 rounded">
                {info.sector}
              </span>
              <span className="text-xs text-[#5e5d58] font-mono">{info.exchange}</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-semibold text-[#18181b] break-words">
              {info.name}
            </h1>
          </div>

          <div className="text-left md:text-right shrink-0">
            <div className="font-mono text-2xl sm:text-4xl font-semibold text-[#18181b] tabular-nums">
              ₹{(info.price || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </div>
            <div
              className={`font-mono text-sm font-semibold flex items-center md:justify-end gap-1 mt-1 tabular-nums ${
                isPositive ? 'text-[#15803d]' : 'text-[#b91c1c]'
              }`}
            >
              {isPositive ? <TrendingUp size={15} /> : <TrendingDown size={15} />}
              <span>
                {isPositive ? '+' : ''}
                {(info.change || 0).toFixed(2)} ({isPositive ? '+' : ''}
                {(info.changePct || 0).toFixed(2)}%)
              </span>
            </div>
          </div>
        </div>

        {/* 52W Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-white p-4 rounded-xl border border-[#e4e1da] shadow-sm text-sm">
          <div>
            <div className="text-[#5e5d58] text-xs mb-0.5">Market Cap</div>
            <div className="font-mono font-semibold text-[#18181b]">
              {info.marketCapFormatted}
            </div>
          </div>
          <div>
            <div className="text-[#5e5d58] text-xs mb-0.5">52W Low</div>
            <div className="font-mono font-semibold text-[#18181b]">
              ₹{(info.fiftyTwoWeekLow || 0).toLocaleString('en-IN')}
            </div>
          </div>
          <div>
            <div className="text-[#5e5d58] text-xs mb-0.5">52W High</div>
            <div className="font-mono font-semibold text-[#18181b]">
              ₹{(info.fiftyTwoWeekHigh || 0).toLocaleString('en-IN')}
            </div>
          </div>
          <div>
            <div className="text-[#5e5d58] text-xs mb-0.5">52W Position</div>
            <div className="flex items-center gap-2 mt-1.5">
              <div className="flex-1 bg-[#f3f1ec] h-2 rounded-full overflow-hidden">
                <div
                  className="bg-[#1d4ed8] h-full rounded-full"
                  style={{ width: `${pct52W}%` }}
                />
              </div>
              <span className="font-mono text-xs text-[#44444a] tabular-nums">
                {Math.round(pct52W)}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e4e1da] pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className={`min-h-[44px] px-4 rounded-lg text-sm font-medium transition-colors inline-flex items-center gap-2 border ${
              activeTab === 'overview'
                ? 'bg-[#eff6ff] text-[#1d4ed8] border-[#bfdbfe]'
                : 'bg-white text-[#44444a] border-[#e4e1da] hover:border-[#c9c5bc]'
            }`}
          >
            <Activity size={15} />
            <span>Overview</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('chart')}
            className={`min-h-[44px] px-4 rounded-lg text-sm font-medium transition-colors inline-flex items-center gap-2 border ${
              activeTab === 'chart'
                ? 'bg-[#eff6ff] text-[#1d4ed8] border-[#bfdbfe]'
                : 'bg-white text-[#44444a] border-[#e4e1da] hover:border-[#c9c5bc]'
            }`}
          >
            <ChartIcon size={15} />
            <span>Chart</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('financials')}
            className={`min-h-[44px] px-4 rounded-lg text-sm font-medium transition-colors inline-flex items-center gap-2 border ${
              activeTab === 'financials'
                ? 'bg-[#eff6ff] text-[#1d4ed8] border-[#bfdbfe]'
                : 'bg-white text-[#44444a] border-[#e4e1da] hover:border-[#c9c5bc]'
            }`}
          >
            <FileText size={15} />
            <span>Financials</span>
          </button>
        </div>

        <Link
          href={`/equities/companies/${symbol}/financials`}
          className="inline-flex min-h-[44px] items-center gap-1 text-sm font-medium text-[#1d4ed8] hover:underline"
        >
          <span>Full Statements &amp; CSV</span>
          <ChevronRight size={15} />
        </Link>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-[#e4e1da] shadow-sm space-y-4">
            <h2 className="text-base sm:text-lg font-semibold text-[#18181b]">
              Business Summary
            </h2>
            <p className="text-sm sm:text-base text-[#44444a] leading-relaxed max-w-[65ch]">
              {info.description}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-[#e4e1da]">
              <div className="bg-[#faf9f6] p-4 rounded-xl border border-[#e4e1da]">
                <div className="text-xs font-semibold text-[#5e5d58] mb-1">
                  Competitive Position
                </div>
                <div className="text-sm text-[#18181b] leading-relaxed">{info.moat}</div>
              </div>
              <div className="bg-[#faf9f6] p-4 rounded-xl border border-[#e4e1da]">
                <div className="text-xs font-semibold text-[#5e5d58] mb-1">
                  How It Makes Money
                </div>
                <div className="text-sm text-[#18181b] leading-relaxed">
                  {info.businessModel}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#e4e1da] shadow-sm p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="text-base font-semibold text-[#18181b]">Price Chart</div>
              <button
                type="button"
                onClick={() => setActiveTab('chart')}
                className="min-h-[40px] text-sm font-medium text-[#1d4ed8] hover:underline inline-flex items-center gap-1"
              >
                <span>Open chart tab</span>
                <ExternalLink size={13} />
              </button>
            </div>
            <PriceChart symbol={symbol} name={info.name} />
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <h2 className="text-lg font-semibold text-[#18181b]">
                Key Ratios &amp; Accounting Metrics
              </h2>
              <span className="text-xs text-[#5e5d58]">
                {isBank
                  ? 'Banking rules applied (NII, PPOP, NIM, CASA, NPA)'
                  : isNbfc
                  ? 'NBFC lending rules applied (NII, Borrowing Leverage, NPA)'
                  : isInsurance
                  ? 'Insurance policyholder & shareholder rules applied'
                  : 'Corporate P&L & Cash Flow metrics'}
              </span>
            </div>

            {isLender && (
              <div className="mb-5 bg-[#faf9f6] border border-[#e4e1da] rounded-xl p-4 sm:p-5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[#18181b]">
                    Why {info.name} uses NII &amp; PPOP instead of EBITDA or Free Cash Flow
                  </h3>
                  <div className="flex flex-wrap gap-3 text-xs font-medium">
                    <Link href={`/learn/nii?company=${symbol}`} className="text-[#1d4ed8] hover:underline">
                      Read NII guide →
                    </Link>
                    <Link href={`/learn/ppop?company=${symbol}`} className="text-[#1d4ed8] hover:underline">
                      Read PPOP guide →
                    </Link>
                  </div>
                </div>
                <p className="text-xs sm:text-sm text-[#44444a] leading-relaxed">
                  For a manufacturer or IT firm, interest is a financing cost subtracted after EBITDA. For a {isBank ? 'commercial bank' : 'lender'}, money is the raw material: {info.name} pays interest on {isBank ? 'customer deposits' : 'wholesale borrowings'} and earns interest on loans, so core top-line revenue is{' '}
                  <strong className="text-[#18181b]">Net Interest Income (NII)</strong> = Interest Earned minus Interest Expended. Core operating profit before credit losses is{' '}
                  <strong className="text-[#18181b]">PPOP (Pre-Provision Operating Profit)</strong> = (NII + Fee Income) minus Operating Expenses. Standard Free Cash Flow (CFO minus Capex) does not apply either because customer deposits and new loan disbursals dominate operating cash flows.
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {metricKeys.map((item) => {
                const m = metrics[item.key];
                const displayValue =
                  m?.formatted ||
                  (m?.value != null
                    ? item.key === 'dividendYield' ||
                      item.key.includes('Margin') ||
                      item.key === 'roe' ||
                      item.key === 'roce' ||
                      item.key === 'roa' ||
                      item.key === 'nim' ||
                      item.key === 'casa' ||
                      item.key === 'gnpa' ||
                      item.key === 'nnpa' ||
                      item.key === 'crar' ||
                      item.key === 'costToIncome'
                      ? `${m.value}%`
                      : item.key === 'pe' ||
                        item.key === 'pb' ||
                        item.key === 'debtToEquity'
                      ? `${m.value}x`
                      : item.key === 'eps'
                      ? `₹${m.value}`
                      : m.value
                    : '-');
                const explanation =
                  m?.explanation || 'Open explainer to read how this ratio works.';

                return (
                  <Link
                    key={item.key}
                    href={`/learn/${item.term}?company=${symbol}&val=${encodeURIComponent(
                      String(displayValue)
                    )}&metricLabel=${encodeURIComponent(item.label)}`}
                    className="group bg-white p-5 rounded-xl border border-[#e4e1da] hover:border-[#1d4ed8] shadow-sm transition-colors flex flex-col justify-between min-w-0"
                  >
                    <div className="min-w-0">
                      <div className="flex items-start justify-between gap-2 text-[#5e5d58] text-xs mb-2">
                        <span className="font-semibold group-hover:text-[#18181b] break-words">
                          {item.label}
                        </span>
                      </div>
                      <div className="font-mono text-2xl font-semibold text-[#18181b] mb-2 break-words tabular-nums">
                        {displayValue}
                      </div>
                      <p className="text-[#44444a] text-sm line-clamp-2 leading-relaxed break-words">
                        {explanation}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#e4e1da] flex items-center justify-between text-xs font-medium text-[#5e5d58] group-hover:text-[#1d4ed8]">
                      <span>Read explanation</span>
                      <ChevronRight size={14} />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Chart Tab */}
      {activeTab === 'chart' && (
        <div className="bg-white rounded-2xl border border-[#e4e1da] shadow-sm p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-lg font-semibold text-[#18181b]">
                {info.name} ({symbol})
              </h2>
              <p className="text-sm text-[#44444a]">
                Multi-period price chart and moving averages
              </p>
            </div>
            <div className="font-mono text-xl font-semibold text-[#18181b]">
              ₹{(info.price || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </div>
          </div>
          <PriceChart symbol={symbol} name={info.name} />
        </div>
      )}

      {/* Financials Tab */}
      {activeTab === 'financials' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3.5 rounded-xl border border-[#e4e1da] shadow-sm">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setStatementSubTab('income')}
                className={`min-h-[40px] px-3.5 rounded-lg text-sm font-medium transition-colors ${
                  statementSubTab === 'income'
                    ? 'bg-[#eff6ff] text-[#1d4ed8] border border-[#bfdbfe]'
                    : 'text-[#44444a] hover:bg-[#f3f1ec]'
                }`}
              >
                {isBank ? 'Interest & Operating P&L' : 'Profit & Loss'}
              </button>
              <button
                type="button"
                onClick={() => setStatementSubTab('balance')}
                className={`min-h-[40px] px-3.5 rounded-lg text-sm font-medium transition-colors ${
                  statementSubTab === 'balance'
                    ? 'bg-[#eff6ff] text-[#1d4ed8] border border-[#bfdbfe]'
                    : 'text-[#44444a] hover:bg-[#f3f1ec]'
                }`}
              >
                {isBank ? 'Deposits & Advances' : 'Balance Sheet'}
              </button>
              {isLender ? (
                <button
                  type="button"
                  onClick={() => setStatementSubTab('asset_quality')}
                  className={`min-h-[40px] px-3.5 rounded-lg text-sm font-medium transition-colors ${
                    statementSubTab === 'asset_quality'
                      ? 'bg-[#eff6ff] text-[#1d4ed8] border border-[#bfdbfe]'
                      : 'text-[#44444a] hover:bg-[#f3f1ec]'
                  }`}
                >
                  {isBank ? 'NPA & Capital Adequacy' : 'Asset Quality & Ratios'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setStatementSubTab('cash')}
                  className={`min-h-[40px] px-3.5 rounded-lg text-sm font-medium transition-colors ${
                    statementSubTab === 'cash'
                      ? 'bg-[#eff6ff] text-[#1d4ed8] border border-[#bfdbfe]'
                      : 'text-[#44444a] hover:bg-[#f3f1ec]'
                  }`}
                >
                  Cash Flow
                </button>
              )}
            </div>

            <span className="text-xs text-[#5e5d58] font-mono">
              {statementSubTab === 'asset_quality' ? 'Ratios (%)' : '₹ Crores'}
            </span>
          </div>

          {isLender && (
            <div className="bg-[#faf9f6] border border-[#e4e1da] rounded-xl p-4 text-xs sm:text-sm text-[#44444a] leading-relaxed">
              <strong className="text-[#18181b]">Accounting note for {info.name}:</strong> Reported on a{' '}
              {isBank ? 'Standalone' : 'Consolidated'} RBI lending schedule basis. Top-line spreads are measured via{' '}
              <Link href={`/learn/nii?company=${symbol}`} className="text-[#1d4ed8] hover:underline font-medium">
                Net Interest Income (NII)
              </Link>{' '}
              and operating profitability before loan-loss provisions via{' '}
              <Link href={`/learn/ppop?company=${symbol}`} className="text-[#1d4ed8] hover:underline font-medium">
                PPOP
              </Link>
              , instead of EBITDA or Free Cash Flow.
            </div>
          )}

          <div className="bg-white rounded-2xl border border-[#e4e1da] shadow-sm p-4 sm:p-6">
            <h3 className="text-base font-semibold text-[#18181b] flex items-center gap-2 mb-4">
              <FileText size={16} className="text-[#1d4ed8]" />
              <span>
                {statementSubTab === 'income' &&
                  (isLender ? 'Interest & Operating P&L' : 'Profit & Loss Statement')}
                {statementSubTab === 'balance' &&
                  (isBank
                    ? 'Balance Sheet (Deposits & Advances)'
                    : isNbfc
                    ? 'Balance Sheet (Borrowings & Loan Book)'
                    : 'Balance Sheet')}
                {statementSubTab === 'asset_quality' &&
                  'Asset Quality & Capital Adequacy'}
                {statementSubTab === 'cash' && 'Cash Flow Statement'}
              </span>
            </h3>

            <FinancialTable
              data={data.financials.filter((f) => {
                if (statementSubTab === 'income')
                  return f.statement_type === 'income_statement';
                if (statementSubTab === 'balance')
                  return f.statement_type === 'balance_sheet';
                if (statementSubTab === 'asset_quality')
                  return f.statement_type === 'asset_quality';
                return f.statement_type === 'cash_flow';
              })}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default function CompanyDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-6xl mx-auto p-6 text-sm text-[#5e5d58]">
          Loading company profile...
        </div>
      }
    >
      <CompanyDetailWorkspace />
    </Suspense>
  );
}
