'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, FileText, Download } from 'lucide-react';
import {
  getInstitutionalCompany,
  CompanyData,
  StatementRow,
  BANK_SYMBOLS,
  NBFC_SYMBOLS,
} from '../../../../lib/company-database';
import { getApiBase } from '../../../../lib/api-client';

function StatementTable({ data }: { data: StatementRow[] }) {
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

export default function CompanyFinancialsPage() {
  const params = useParams();
  const symbol = ((params.symbol as string) || 'RELIANCE').toUpperCase();

  const fallback = getInstitutionalCompany(symbol);
  const [data, setData] = useState<CompanyData>(fallback);
  const [statementType, setStatementType] = useState<
    'income' | 'balance' | 'cash' | 'asset_quality'
  >('income');

  useEffect(() => {
    async function fetchLive() {
      try {
        const API = getApiBase();
        const res = await fetch(`${API}/api/company/${symbol}/financials`);
        if (res.ok) {
          const json = await res.json();
          if (Array.isArray(json) && json.length > 0) {
            const isLenderEntity =
              fallback.info.companyType === 'bank' ||
              fallback.info.companyType === 'nbfc' ||
              BANK_SYMBOLS.has(symbol) ||
              NBFC_SYMBOLS.has(symbol);
            const hasNii = json.some((r: StatementRow) =>
              String(r.line_item || '').includes('Net Interest Income')
            );
            if (!isLenderEntity || hasNii) {
              setData((prev) => ({ ...prev, financials: json }));
            }
          }
        }
      } catch {
        // Fallback stays active
      }
    }
    if (symbol) fetchLive();
  }, [symbol, fallback.info.companyType]);

  const info = data.info;
  const isBank = info.companyType === 'bank' || BANK_SYMBOLS.has(symbol);
  const isNbfc = !isBank && (info.companyType === 'nbfc' || NBFC_SYMBOLS.has(symbol));
  const isLender = isBank || isNbfc;

  const exportCSV = () => {
    const activeData = data.financials.filter((f) => {
      if (statementType === 'income') return f.statement_type === 'income_statement';
      if (statementType === 'balance') return f.statement_type === 'balance_sheet';
      if (statementType === 'asset_quality')
        return f.statement_type === 'asset_quality';
      return f.statement_type === 'cash_flow';
    });

    const columns = Array.from(new Set(activeData.map((d) => d.period)))
      .sort()
      .reverse();
    const rows: Record<string, Record<string, number>> = {};
    activeData.forEach((d) => {
      if (!rows[d.line_item]) rows[d.line_item] = {};
      rows[d.line_item][d.period] = d.value;
    });

    let csv = `Line Item (₹ Cr),${columns.map((c) => `FY ${c}`).join(',')}\n`;
    Object.keys(rows).forEach((item) => {
      const vals = columns.map((c) => rows[item][c] ?? '');
      csv += `"${item}",${vals.join(',')}\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${symbol}_${statementType}_statement.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="text-[#18181b] max-w-6xl mx-auto space-y-6 pb-12">
      <div className="space-y-4 border-b border-[#e4e1da] pb-5">
        <div className="flex items-center gap-3">
          <Link
            href={`/equities/companies/${symbol}`}
            className="min-h-[44px] min-w-[44px] rounded-lg bg-white border border-[#c9c5bc] text-[#18181b] hover:border-[#1d4ed8] inline-flex items-center justify-center"
          >
            <ArrowLeft size={16} />
          </Link>
          <div className="flex flex-wrap items-center gap-2 text-sm font-mono text-[#5e5d58]">
            <Link href="/equities" className="hover:text-[#1d4ed8]">
              Equities
            </Link>
            <span>/</span>
            <Link href={`/equities/companies/${symbol}`} className="hover:text-[#1d4ed8]">
              {symbol}
            </Link>
            <span>/</span>
            <span className="text-[#18181b]">Statements</span>
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="font-mono text-xs bg-[#18181b] text-white px-2.5 py-0.5 rounded font-semibold">
                {symbol}
              </span>
              <span className="text-xs bg-[#f3f1ec] text-[#44444a] px-2.5 py-0.5 rounded">
                {info.sector}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold text-[#18181b] break-words">
              {info.name} Multi-Year Statements
            </h1>
          </div>

          <button
            type="button"
            onClick={exportCSV}
            className="min-h-[44px] inline-flex items-center gap-2 px-4 rounded-lg bg-white border border-[#c9c5bc] hover:border-[#1d4ed8] text-sm font-medium text-[#18181b] shrink-0 self-start md:self-auto"
          >
            <Download size={15} />
            <span>Download CSV</span>
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3.5 rounded-xl border border-[#e4e1da] shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setStatementType('income')}
            className={`min-h-[40px] px-3.5 rounded-lg text-sm font-medium transition-colors ${
              statementType === 'income'
                ? 'bg-[#eff6ff] text-[#1d4ed8] border border-[#bfdbfe]'
                : 'text-[#44444a] hover:bg-[#f3f1ec]'
            }`}
          >
            {isLender ? 'Interest & Operating P&L' : 'Income Statement'}
          </button>
          <button
            type="button"
            onClick={() => setStatementType('balance')}
            className={`min-h-[40px] px-3.5 rounded-lg text-sm font-medium transition-colors ${
              statementType === 'balance'
                ? 'bg-[#eff6ff] text-[#1d4ed8] border border-[#bfdbfe]'
                : 'text-[#44444a] hover:bg-[#f3f1ec]'
            }`}
          >
            {isBank ? 'Deposits & Advances' : isNbfc ? 'Borrowings & Loan Book' : 'Balance Sheet'}
          </button>
          {isLender ? (
            <button
              type="button"
              onClick={() => setStatementType('asset_quality')}
              className={`min-h-[40px] px-3.5 rounded-lg text-sm font-medium transition-colors ${
                statementType === 'asset_quality'
                  ? 'bg-[#eff6ff] text-[#1d4ed8] border border-[#bfdbfe]'
                  : 'text-[#44444a] hover:bg-[#f3f1ec]'
              }`}
            >
              {isBank ? 'NPA & Capital Adequacy' : 'Asset Quality & Ratios'}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setStatementType('cash')}
              className={`min-h-[40px] px-3.5 rounded-lg text-sm font-medium transition-colors ${
                statementType === 'cash'
                  ? 'bg-[#eff6ff] text-[#1d4ed8] border border-[#bfdbfe]'
                  : 'text-[#44444a] hover:bg-[#f3f1ec]'
              }`}
            >
              Cash Flow
            </button>
          )}
        </div>

        <div className="text-xs text-[#5e5d58] font-mono">
          {statementType === 'asset_quality' ? 'Ratios (%)' : '₹ Crores (INR)'}
        </div>
      </div>

      {isLender && (
        <div className="bg-[#faf9f6] border border-[#e4e1da] rounded-xl p-4 text-xs sm:text-sm text-[#44444a] leading-relaxed">
          <strong className="text-[#18181b]">Why banks &amp; lenders differ:</strong>{' '}
          {info.name} earns Net Interest Income (NII) instead of product sales and tracks Pre-Provision Operating Profit (PPOP) rather than EBITDA or Free Cash Flow.{' '}
          <Link href={`/learn/nii?company=${symbol}`} className="text-[#1d4ed8] hover:underline font-medium">
            Read NII explainer →
          </Link>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-[#e4e1da] shadow-sm p-4 sm:p-6">
        <h2 className="text-base font-semibold text-[#18181b] flex items-center gap-2 mb-4">
          <FileText size={16} className="text-[#1d4ed8]" />
          <span>
            {statementType === 'income' &&
              (isLender ? 'Interest & Operating Profit & Loss' : 'Profit & Loss Statement')}
            {statementType === 'balance' &&
              (isBank ? 'Balance Sheet (Deposits & Advances)' : isNbfc ? 'Balance Sheet (Borrowings & Loan Book)' : 'Balance Sheet')}
            {statementType === 'asset_quality' &&
              'Asset Quality & Capital Adequacy (NPA & CRAR)'}
            {statementType === 'cash' && 'Cash Flow Statement'}
          </span>
        </h2>

        <StatementTable
          data={data.financials.filter((f) => {
            if (statementType === 'income')
              return f.statement_type === 'income_statement';
            if (statementType === 'balance')
              return f.statement_type === 'balance_sheet';
            if (statementType === 'asset_quality')
              return f.statement_type === 'asset_quality';
            return f.statement_type === 'cash_flow';
          })}
        />
      </div>
    </div>
  );
}
