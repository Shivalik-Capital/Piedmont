'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Calendar as CalendarIcon, Building2, TrendingUp } from 'lucide-react';

interface MacroEvent {
  id: string;
  date: string;
  time: string;
  event: string;
  institution: string;
  period: string;
  importance: 'High' | 'Medium' | 'Critical';
  expected?: string;
  previous?: string;
}

interface EarningsEvent {
  symbol: string;
  name: string;
  sector: string;
  reportingDate: string;
  status: 'Confirmed' | 'Estimated';
  quarter: string;
  marketCapFormatted: string;
}

interface IPOEvent {
  name: string;
  symbol: string;
  issueSizeCr: number;
  priceBand: string;
  openDate: string;
  closeDate: string;
  listingDate: string;
  status: 'Upcoming' | 'Open' | 'Closed' | 'Listed';
  subscription: string;
}

const MACRO_SCHEDULE: MacroEvent[] = [
  {
    id: '1',
    date: 'Nov 12, 2026',
    time: '5:30 PM IST',
    event: 'CPI Consumer Price Inflation',
    institution: 'MoSPI',
    period: 'October 2026',
    importance: 'Critical',
    expected: '6.09% (Released)',
    previous: '5.54%',
  },
  {
    id: '2',
    date: 'Nov 12, 2026',
    time: '5:30 PM IST',
    event: 'Index of Industrial Production (IIP)',
    institution: 'MoSPI',
    period: 'October 2026',
    importance: 'High',
    expected: '13.2% (Released)',
    previous: '6.7%',
  },
  {
    id: '3',
    date: 'Nov 16, 2026',
    time: '12:00 PM IST',
    event: 'Wholesale Price Index (WPI) Inflation',
    institution: 'Ministry of Commerce (DPIIT)',
    period: 'October 2026',
    importance: 'High',
    expected: '12.29% (Released)',
    previous: '11.39%',
  },
  {
    id: '4',
    date: 'Nov 30, 2026',
    time: '5:30 PM IST',
    event: 'India Real GDP Q2 Print',
    institution: 'MoSPI / NSO',
    period: 'Q2 FY2026-27',
    importance: 'Critical',
    expected: '7.9% (Released)',
    previous: '7.8%',
  },
  {
    id: '5',
    date: 'Dec 02-04, 2026',
    time: '10:00 AM IST',
    event: 'RBI Monetary Policy Committee (64th MPC)',
    institution: 'Reserve Bank of India',
    period: 'Bi-Monthly Review',
    importance: 'Critical',
    expected: '6.00% (+50 bps Hike)',
    previous: '5.50%',
  },
  {
    id: '6',
    date: 'Dec 14, 2026',
    time: '5:30 PM IST',
    event: 'CPI & WPI Inflation Prints',
    institution: 'MoSPI / DPIIT',
    period: 'November 2026',
    importance: 'Critical',
    expected: 'Upcoming',
    previous: '6.09% CPI / 12.29% WPI',
  },
  {
    id: '7',
    date: 'Feb 03-05, 2027',
    time: '10:00 AM IST',
    event: 'RBI Monetary Policy Committee (MPC)',
    institution: 'Reserve Bank of India',
    period: 'Q4 FY27 Review',
    importance: 'Critical',
    expected: 'Upcoming',
    previous: '6.00%',
  },
];

const EARNINGS_SCHEDULE: EarningsEvent[] = [
  { symbol: 'TCS', name: 'Tata Consultancy Services', sector: 'Technology', reportingDate: 'Oct 10, 2026', status: 'Confirmed', quarter: 'Q2 FY27', marketCapFormatted: '₹14.2L Cr' },
  { symbol: 'INFY', name: 'Infosys Limited', sector: 'Technology', reportingDate: 'Oct 17, 2026', status: 'Confirmed', quarter: 'Q2 FY27', marketCapFormatted: '₹7.8L Cr' },
  { symbol: 'HDFCBANK', name: 'HDFC Bank', sector: 'Financials', reportingDate: 'Oct 19, 2026', status: 'Confirmed', quarter: 'Q2 FY27', marketCapFormatted: '₹12.9L Cr' },
  { symbol: 'RELIANCE', name: 'Reliance Industries', sector: 'Energy & Retail', reportingDate: 'Oct 21, 2026', status: 'Confirmed', quarter: 'Q2 FY27', marketCapFormatted: '₹19.8L Cr' },
  { symbol: 'ICICIBANK', name: 'ICICI Bank', sector: 'Financials', reportingDate: 'Oct 24, 2026', status: 'Confirmed', quarter: 'Q2 FY27', marketCapFormatted: '₹8.9L Cr' },
  { symbol: 'BHARTIARTL', name: 'Bharti Airtel', sector: 'Telecom', reportingDate: 'Oct 28, 2026', status: 'Confirmed', quarter: 'Q2 FY27', marketCapFormatted: '₹9.6L Cr' },
  { symbol: 'LT', name: 'Larsen & Toubro', sector: 'Infrastructure', reportingDate: 'Oct 30, 2026', status: 'Confirmed', quarter: 'Q2 FY27', marketCapFormatted: '₹5.1L Cr' },
  { symbol: 'TATAMOTORS', name: 'Tata Motors', sector: 'Automobile', reportingDate: 'Nov 04, 2026', status: 'Confirmed', quarter: 'Q2 FY27', marketCapFormatted: '₹3.4L Cr' },
  { symbol: 'SBIN', name: 'State Bank of India', sector: 'Financials', reportingDate: 'Nov 08, 2026', status: 'Confirmed', quarter: 'Q2 FY27', marketCapFormatted: '₹7.2L Cr' },
];

const IPO_TRACKER: IPOEvent[] = [
  { name: 'Hyundai Motor India Ltd', symbol: 'HYUNDAI', issueSizeCr: 27870, priceBand: '₹1,865 - ₹1,960', openDate: 'Oct 15, 2026', closeDate: 'Oct 17, 2026', listingDate: 'Oct 22, 2026', status: 'Listed', subscription: '2.37x' },
  { name: 'Swiggy Limited', symbol: 'SWIGGY', issueSizeCr: 11327, priceBand: '₹371 - ₹390', openDate: 'Nov 06, 2026', closeDate: 'Nov 08, 2026', listingDate: 'Nov 13, 2026', status: 'Upcoming', subscription: 'TBA' },
  { name: 'NTPC Green Energy Ltd', symbol: 'NTPCGREEN', issueSizeCr: 10000, priceBand: '₹102 - ₹108', openDate: 'Nov 19, 2026', closeDate: 'Nov 22, 2026', listingDate: 'Nov 27, 2026', status: 'Upcoming', subscription: 'TBA' },
  { name: 'Waaree Energies Ltd', symbol: 'WAAREE', issueSizeCr: 4321, priceBand: '₹1,427 - ₹1,503', openDate: 'Oct 21, 2026', closeDate: 'Oct 23, 2026', listingDate: 'Oct 28, 2026', status: 'Listed', subscription: '76.34x' },
];

export default function CalendarPage() {
  const [activeTab, setActiveTab] = useState<'macro' | 'earnings' | 'ipo'>('macro');

  return (
    <div className="text-[#18181b] max-w-6xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#e4e1da] pb-5">
        <div className="min-w-0">
          <h1 className="text-2xl sm:text-4xl font-semibold tracking-[-0.02em] text-[#18181b]">
            Calendar &amp; Market Events
          </h1>
          <p className="text-[#44444a] text-sm sm:text-base mt-1.5 leading-relaxed">
            Schedule of Indian economic data releases, RBI MPC dates, company
            earnings, and mainboard IPO listings.
          </p>
        </div>

        {/* Responsive Tab Bar */}
        <div className="flex flex-wrap items-center gap-1.5 bg-[#f3f1ec] p-1.5 rounded-xl border border-[#e4e1da] shrink-0">
          <button
            onClick={() => setActiveTab('macro')}
            className={`min-h-[40px] px-3.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
              activeTab === 'macro'
                ? 'bg-white text-[#18181b] shadow-sm'
                : 'text-[#5e5d58] hover:text-[#18181b]'
            }`}
          >
            <CalendarIcon size={15} />
            <span>Economic</span>
          </button>

          <button
            onClick={() => setActiveTab('earnings')}
            className={`min-h-[40px] px-3.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
              activeTab === 'earnings'
                ? 'bg-white text-[#18181b] shadow-sm'
                : 'text-[#5e5d58] hover:text-[#18181b]'
            }`}
          >
            <Building2 size={15} />
            <span>Earnings</span>
          </button>

          <button
            onClick={() => setActiveTab('ipo')}
            className={`min-h-[40px] px-3.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
              activeTab === 'ipo'
                ? 'bg-white text-[#18181b] shadow-sm'
                : 'text-[#5e5d58] hover:text-[#18181b]'
            }`}
          >
            <TrendingUp size={15} />
            <span>IPOs</span>
          </button>
        </div>
      </div>

      {/* Tab 1: Economic Releases */}
      {activeTab === 'macro' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5e5d58]">
            <span>Economic Data &amp; RBI Policy Schedule</span>
            <span className="font-mono">IST (Asia/Kolkata)</span>
          </div>

          <div className="bg-white rounded-2xl border border-[#e4e1da] shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#e4e1da] bg-[#faf9f6] text-xs font-medium text-[#5e5d58]">
                    <th className="py-3.5 pl-4">Date &amp; Time</th>
                    <th className="py-3.5 px-4">Event</th>
                    <th className="py-3.5 px-4 hidden md:table-cell">Agency</th>
                    <th className="py-3.5 px-4">Period</th>
                    <th className="py-3.5 px-4 text-right">Estimate / Print</th>
                    <th className="py-3.5 px-4 text-right">Prior</th>
                    <th className="py-3.5 pr-4 text-center">Priority</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e4e1da] font-mono text-xs sm:text-sm">
                  {MACRO_SCHEDULE.map((ev) => (
                    <tr key={ev.id} className="hover:bg-[#faf9f6] transition-colors">
                      <td className="py-4 pl-4 font-sans whitespace-nowrap">
                        <div className="font-semibold text-[#18181b]">{ev.date}</div>
                        <div className="text-xs text-[#5e5d58] font-mono">{ev.time}</div>
                      </td>
                      <td className="py-4 px-4 font-sans font-medium text-[#18181b]">
                        {ev.event}
                      </td>
                      <td className="py-4 px-4 text-[#44444a] font-sans text-sm hidden md:table-cell">
                        {ev.institution}
                      </td>
                      <td className="py-4 px-4 text-[#44444a] whitespace-nowrap">
                        {ev.period}
                      </td>
                      <td className="py-4 px-4 text-right font-semibold text-[#18181b] tabular-nums">
                        {ev.expected}
                      </td>
                      <td className="py-4 px-4 text-right text-[#5e5d58] tabular-nums">
                        {ev.previous}
                      </td>
                      <td className="py-4 pr-4 text-center">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded text-xs font-medium font-sans ${
                            ev.importance === 'Critical'
                              ? 'bg-[#fee2e2] text-[#b91c1c]'
                              : ev.importance === 'High'
                              ? 'bg-[#fef3c7] text-[#b45309]'
                              : 'bg-[#f3f1ec] text-[#44444a]'
                          }`}
                        >
                          {ev.importance}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Earnings */}
      {activeTab === 'earnings' && (
        <div className="space-y-3">
          <div className="text-xs text-[#5e5d58]">
            Nifty 50 Quarterly Results Schedule
          </div>

          <div className="bg-white rounded-2xl border border-[#e4e1da] shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#e4e1da] bg-[#faf9f6] text-xs font-medium text-[#5e5d58]">
                    <th className="py-3.5 pl-4">Company</th>
                    <th className="py-3.5 px-4">Sector</th>
                    <th className="py-3.5 px-4">Quarter</th>
                    <th className="py-3.5 px-4">Date</th>
                    <th className="py-3.5 px-4 text-right">Market Cap</th>
                    <th className="py-3.5 pr-4 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e4e1da] font-mono text-xs sm:text-sm">
                  {EARNINGS_SCHEDULE.map((item) => (
                    <tr key={item.symbol} className="hover:bg-[#faf9f6] transition-colors group">
                      <td className="py-4 pl-4 font-sans">
                        <Link
                          href={`/equities/companies/${item.symbol}`}
                          className="flex flex-wrap items-center gap-2 group-hover:text-[#1d4ed8] transition-colors"
                        >
                          <span className="font-mono font-semibold text-[#18181b] text-sm">
                            {item.symbol}
                          </span>
                          <span className="text-xs text-[#5e5d58] hidden sm:inline">
                            {item.name}
                          </span>
                        </Link>
                      </td>
                      <td className="py-4 px-4 font-sans text-sm text-[#44444a]">
                        {item.sector}
                      </td>
                      <td className="py-4 px-4 font-medium text-[#18181b]">
                        {item.quarter}
                      </td>
                      <td className="py-4 px-4 text-[#18181b] font-sans whitespace-nowrap">
                        {item.reportingDate}
                      </td>
                      <td className="py-4 px-4 text-right text-[#18181b] font-semibold tabular-nums">
                        {item.marketCapFormatted}
                      </td>
                      <td className="py-4 pr-4 text-center font-sans">
                        <span className="inline-block px-2.5 py-0.5 rounded text-xs font-medium bg-[#dcfce7] text-[#15803d]">
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: IPOs */}
      {activeTab === 'ipo' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5e5d58]">
            <span>Indian Mainboard IPO Listings</span>
            <span className="font-mono">Source: BSE / NSE / SEBI</span>
          </div>

          <div className="bg-white rounded-2xl border border-[#e4e1da] shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#e4e1da] bg-[#faf9f6] text-xs font-medium text-[#5e5d58]">
                    <th className="py-3.5 pl-4">Company</th>
                    <th className="py-3.5 px-4 text-right">Issue Size</th>
                    <th className="py-3.5 px-4">Price Band</th>
                    <th className="py-3.5 px-4">Open / Close</th>
                    <th className="py-3.5 px-4">Listing</th>
                    <th className="py-3.5 px-4 text-right">Subscription</th>
                    <th className="py-3.5 pr-4 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e4e1da] font-mono text-xs sm:text-sm">
                  {IPO_TRACKER.map((ipo) => (
                    <tr key={ipo.symbol} className="hover:bg-[#faf9f6] transition-colors">
                      <td className="py-4 pl-4 font-sans">
                        <div className="font-semibold text-[#18181b]">{ipo.name}</div>
                        <div className="text-xs text-[#5e5d58] font-mono">{ipo.symbol}</div>
                      </td>
                      <td className="py-4 px-4 text-right font-semibold text-[#18181b] tabular-nums whitespace-nowrap">
                        ₹{ipo.issueSizeCr.toLocaleString('en-IN')} Cr
                      </td>
                      <td className="py-4 px-4 text-[#44444a] whitespace-nowrap">
                        {ipo.priceBand}
                      </td>
                      <td className="py-4 px-4 text-[#44444a] font-sans whitespace-nowrap">
                        {ipo.openDate} – {ipo.closeDate}
                      </td>
                      <td className="py-4 px-4 text-[#18181b] font-sans whitespace-nowrap">
                        {ipo.listingDate}
                      </td>
                      <td className="py-4 px-4 text-right font-semibold text-[#15803d] tabular-nums">
                        {ipo.subscription}
                      </td>
                      <td className="py-4 pr-4 text-center font-sans">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded text-xs font-medium ${
                            ipo.status === 'Listed'
                              ? 'bg-[#eff6ff] text-[#1d4ed8]'
                              : ipo.status === 'Open'
                              ? 'bg-[#dcfce7] text-[#15803d]'
                              : 'bg-[#f3f1ec] text-[#44444a]'
                          }`}
                        >
                          {ipo.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
