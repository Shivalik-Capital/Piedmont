import equitiesSnapshot from '../data/equities_snapshot.json';

// Synchronized Company Financials & Multi-Year Statements Database
export type CompanyType = 'corporate' | 'bank' | 'nbfc' | 'insurance';

export interface FinancialMetric {
  value: number;
  label: string;
  explanation: string;
  formatted?: string;
}

export interface CompanyInfo {
  symbol: string;
  name: string;
  sector: string;
  industry: string;
  exchange: string;
  companyType: CompanyType;
  marketCap: number;
  marketCapFormatted: string;
  fiftyTwoWeekHigh: number;
  fiftyTwoWeekLow: number;
  price: number;
  change: number;
  changePct: number;
  description: string;
  moat: string;
  businessModel: string;
}

export interface StatementRow {
  statement_type: 'income_statement' | 'balance_sheet' | 'cash_flow' | 'asset_quality';
  period: string; // e.g. "2026", "2025", "2024", "2023"
  line_item: string;
  value: number; // in ₹ Crores (or % for NPA/ratio lines)
}

export interface CompanyData {
  info: CompanyInfo;
  metrics: Record<string, FinancialMetric>;
  financials: StatementRow[];
}

export const BANK_SYMBOLS = new Set([
  'HDFCBANK',
  'ICICIBANK',
  'SBIN',
  'KOTAKBANK',
  'AXISBANK',
  'INDUSINDBK',
  'BANDHANBNK',
  'FEDERALBNK',
  'IDFCFIRSTB',
  'AUBANK',
]);

export const NBFC_SYMBOLS = new Set([
  'BAJFINANCE',
  'BAJAJFINSV',
  'SHRIRAMFIN',
  'JIOFIN',
]);

export const INSURANCE_SYMBOLS = new Set(['SBILIFE', 'HDFCLIFE']);

export const FINANCIAL_INSTITUTION_SYMBOLS = new Set([
  ...BANK_SYMBOLS,
  ...NBFC_SYMBOLS,
]);

type EquitiesSnapshotData = {
  meta: {
    updated_iso: string;
    display_date: string;
    source: string;
    count: number;
  };
  indices: Record<string, unknown>;
  sectors: unknown[];
  companies: Record<string, CompanyData>;
  basePrices: Record<string, number>;
};

const snapshot = equitiesSnapshot as unknown as EquitiesSnapshotData;

// Live-synced database covering all 50 current Nifty 50 constituents
export const INSTITUTIONAL_COMPANIES: Record<string, CompanyData> =
  snapshot.companies || {};

export const EQUITIES_BASE_PRICES: Record<string, number> =
  snapshot.basePrices || {};

export const EQUITIES_SNAPSHOT_META = snapshot.meta;

export function getInstitutionalCompany(symbol: string): CompanyData {
  const sym = symbol.toUpperCase().replace(/\.NS$/, '');

  if (INSTITUTIONAL_COMPANIES[sym]) {
    return INSTITUTIONAL_COMPANIES[sym];
  }

  const isBank = BANK_SYMBOLS.has(sym) || sym.includes('BANK');
  const isNbfc = !isBank && (NBFC_SYMBOLS.has(sym) || sym.includes('FIN'));
  const isInsurance = INSURANCE_SYMBOLS.has(sym);

  return {
    info: {
      symbol: sym,
      name: sym,
      sector: isBank || isNbfc || isInsurance ? 'Financials' : 'Equities',
      industry: isBank
        ? 'Scheduled Commercial Banking'
        : isNbfc
        ? 'NBFC & Consumer Finance'
        : isInsurance
        ? 'Life Insurance'
        : 'Listed Indian Equity',
      exchange: 'NSE',
      companyType: isBank
        ? 'bank'
        : isNbfc
        ? 'nbfc'
        : isInsurance
        ? 'insurance'
        : 'corporate',
      marketCap: 0,
      marketCapFormatted: '-',
      fiftyTwoWeekHigh: 0,
      fiftyTwoWeekLow: 0,
      price: 0,
      change: 0,
      changePct: 0,
      description: `${sym} is not currently in the synced Nifty 50 snapshot. Open any Nifty 50 constituent from Equities or Screener for multi-year filings.`,
      moat: 'Check official NSE/BSE filings for verified business overview.',
      businessModel: isBank
        ? 'Mobilizes deposits to lend at a spread (NII) and earn transaction fees.'
        : 'Generates revenue from core product and service operations.',
    },
    metrics: {},
    financials: [],
  };
}
