'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Icon from '../components/ui/Icon';
import PriceChart from '../components/PriceChart';
import { isWeekendNow } from '../lib/commodity-database';

interface CommodityInstrument {
  key: string;
  slug: string;
  name: string;
  category:
    | 'Precious Metals'
    | 'Energy'
    | 'Industrial Metals'
    | 'Currency'
    | 'Bond Yield';
  price: number;
  change: number;
  change_pct: string;
  exchange: string;
  prefix: string;
  unit: string;
  weekendHighlight: string;
  dailyHighlight: string;
  watchEquity: string;
}

const COMMODITY_INSTRUMENTS: Record<string, CommodityInstrument> = {
  gold: {
    key: 'gold',
    slug: 'gold',
    name: 'Gold',
    category: 'Precious Metals',
    price: 78450.0,
    change: 420.0,
    change_pct: '+0.54',
    exchange: 'MCX',
    prefix: '₹',
    unit: '10 grams',
    weekendHighlight:
      'Weekly move +1.15%: steady near recent highs with wedding demand support.',
    dailyHighlight:
      'Friday session: +0.54% gain on lower US real yields and central bank buying.',
    watchEquity: 'Titan, Kalyan, Muthoot',
  },
  crude_oil: {
    key: 'crude_oil',
    slug: 'crude-oil',
    name: 'Brent Crude Oil',
    category: 'Energy',
    price: 72.8,
    change: -0.85,
    change_pct: '-1.15',
    exchange: 'ICE',
    prefix: '$',
    unit: 'barrel',
    weekendHighlight:
      'Weekly drop -2.41%: lower crude helps Indian paint makers and airlines.',
    dailyHighlight:
      'Friday session: -1.15% decline following higher US weekly inventories.',
    watchEquity: 'Asian Paints, IndiGo, ONGC',
  },
  silver: {
    key: 'silver',
    slug: 'silver',
    name: 'Silver',
    category: 'Precious Metals',
    price: 93250.0,
    change: 1120.0,
    change_pct: '+1.22',
    exchange: 'MCX',
    prefix: '₹',
    unit: 'kilogram',
    weekendHighlight:
      'Weekly gain +2.10%: industrial solar panel demand supported silver prices.',
    dailyHighlight:
      'Friday session: +1.22% gain driven by electronics and silver ETF inflows.',
    watchEquity: 'Hindustan Zinc, Sterling & Wilson',
  },
  natural_gas: {
    key: 'natural_gas',
    slug: 'natural-gas',
    name: 'Natural Gas',
    category: 'Energy',
    price: 2.95,
    change: 0.08,
    change_pct: '+2.79',
    exchange: 'NYMEX',
    prefix: '$',
    unit: 'MMBtu',
    weekendHighlight:
      'Weekly jump +4.2%: firmer winter heating demand pushed gas prices higher.',
    dailyHighlight:
      'Friday session: +2.79% move; city gas distributors watch input margins.',
    watchEquity: 'IGL, MGL, GAIL',
  },
  copper: {
    key: 'copper',
    slug: 'copper',
    name: 'Copper',
    category: 'Industrial Metals',
    price: 834.2,
    change: -4.1,
    change_pct: '-0.49',
    exchange: 'MCX',
    prefix: '₹',
    unit: 'kilogram',
    weekendHighlight:
      'Weekly dip -0.9%: industrial buyers waited for fresh China stimulus clarity.',
    dailyHighlight:
      'Friday session: -0.49% softer; steady copper keeps cable & grid capex costs predictable.',
    watchEquity: 'Polycab, Hindalco, Havells',
  },
  usd_inr: {
    key: 'usd_inr',
    slug: 'usd-inr',
    name: 'USD / INR',
    category: 'Currency',
    price: 84.38,
    change: 0.04,
    change_pct: '+0.05',
    exchange: 'FOREX',
    prefix: '₹',
    unit: '1 USD',
    weekendHighlight:
      'Rupee stayed near ₹84.38 as domestic inflows offset foreign fund outflows.',
    dailyHighlight:
      'Friday session: minimal +0.05% drift in controlled RBI band.',
    watchEquity: 'TCS, Infosys, Sun Pharma',
  },
  '10y_gsec': {
    key: '10y_gsec',
    slug: '10y-gsec',
    name: '10Y G-Sec Yield',
    category: 'Bond Yield',
    price: 6.78,
    change: -0.02,
    change_pct: '-0.29',
    exchange: 'NSE',
    prefix: '',
    unit: '% yield',
    weekendHighlight:
      'Weekly yield softened to 6.78% alongside steady foreign bond inflows.',
    dailyHighlight:
      'Friday session: yield eased 2 bps ahead of weekly auction supply.',
    watchEquity: 'HDFC Bank, SBI, DLF',
  },
};

export default function CommoditiesPage() {
  const [instruments, setInstruments] =
    useState<Record<string, CommodityInstrument>>(COMMODITY_INSTRUMENTS);
  const [selectedChartCommodity, setSelectedChartCommodity] = useState<string | null>(null);
  const isWeekend = isWeekendNow();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const baseUrl = process.env.NEXT_PUBLIC_API_URL || '';
        const res = await fetch(`${baseUrl}/api/market/commodities`);
        if (res.ok) {
          const json = await res.json();
          if (json && json.commodities) {
            setInstruments((prev) => {
              const updated = { ...prev };
              for (const [k, v] of Object.entries(
                json.commodities as Record<string, Record<string, unknown>>
              )) {
                if (updated[k]) {
                  updated[k] = {
                    ...updated[k],
                    price: v.price != null ? Number(v.price) : updated[k].price,
                    change: v.change != null ? Number(v.change) : updated[k].change,
                    change_pct:
                      v.change_pct != null ? String(v.change_pct) : updated[k].change_pct,
                  };
                }
              }
              return updated;
            });
          }
        }
      } catch {
        // Keep static snapshot when API offline
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 60000);
    return () => clearInterval(interval);
  }, []);

  const renderCard = (item: CommodityInstrument, isHero = false) => {
    const isUp = item.change >= 0;
    const highlight = isWeekend ? item.weekendHighlight : item.dailyHighlight;

    return (
      <div
        key={item.key}
        className="flex flex-col justify-between bg-white border border-[#e4e1da] rounded-2xl p-5 md:p-6 shadow-sm hover:border-[#1d4ed8]/60 transition-colors min-w-0"
      >
        <div className="min-w-0">
          <div className="flex flex-wrap justify-between items-start gap-2 mb-3">
            <div className="min-w-0">
              <span className="text-xs font-mono text-[#5e5d58] font-medium block">
                {item.category}
              </span>
              <h3
                className={`${
                  isHero ? 'text-xl sm:text-2xl' : 'text-lg sm:text-xl'
                } font-semibold text-[#18181b] mt-0.5 break-words`}
              >
                {item.name}
              </h3>
            </div>
            <span className="px-2.5 py-0.5 bg-[#f3f1ec] border border-[#e4e1da] text-[#44444a] text-xs font-mono rounded shrink-0">
              {item.exchange}
            </span>
          </div>

          <div className="my-4">
            <div className="flex flex-wrap items-baseline gap-2">
              <span
                className={`${
                  isHero ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'
                } font-mono font-semibold text-[#18181b] tabular-nums`}
              >
                {item.prefix}
                {item.price.toLocaleString('en-IN', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </span>
              <span className="text-xs font-mono text-[#5e5d58]">/ {item.unit}</span>
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1 font-mono text-xs font-semibold px-2.5 py-0.5 rounded ${
                  isUp ? 'bg-[#dcfce7] text-[#15803d]' : 'bg-[#fee2e2] text-[#b91c1c]'
                }`}
              >
                <Icon name={isUp ? 'trending_up' : 'trending_down'} size={13} />
                <span>
                  {isUp ? '+' : ''}
                  {item.change.toFixed(2)} ({isUp ? '+' : ''}
                  {item.change_pct}%)
                </span>
              </span>
              <span className="text-xs text-[#5e5d58] font-mono">
                {isWeekend ? 'Weekly' : '1D'}
              </span>
            </div>
          </div>

          <div className="bg-[#faf9f6] border border-[#e4e1da] rounded-xl p-3.5 my-4">
            <div className="text-xs font-semibold text-[#b45309] mb-1">
              {isWeekend ? 'Weekend Wrap' : 'Session Notes'}
            </div>
            <p className="text-sm text-[#44444a] leading-relaxed break-words">
              {highlight}
            </p>
            <div className="mt-2.5 pt-2 border-t border-[#e4e1da] flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-[#5e5d58]">Related stocks:</span>
              <span className="text-[#18181b] font-medium font-mono">
                {item.watchEquity}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-2 pt-3 border-t border-[#e4e1da] flex flex-wrap items-center gap-2.5">
          <Link
            href={`/learn/${item.slug}?val=${encodeURIComponent(
              String(item.price)
            )}&trend=${encodeURIComponent(isUp ? 'Up' : 'Down')}`}
            className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 bg-[#eff6ff] hover:bg-[#dbeafe] border border-[#bfdbfe] text-[#1d4ed8] px-3.5 rounded-lg text-sm font-medium transition-colors"
          >
            <span>Read explainer</span>
            <span>&rarr;</span>
          </Link>

          <button
            type="button"
            onClick={() => setSelectedChartCommodity(item.key)}
            className="min-h-[44px] px-4 bg-white hover:bg-[#f3f1ec] border border-[#c9c5bc] text-[#18181b] text-sm font-medium rounded-lg transition-colors"
          >
            Chart
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-8 text-[#18181b]">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-[#e4e1da] pb-5">
        <div className="min-w-0">
          <h1 className="font-semibold text-2xl sm:text-4xl text-[#18181b] tracking-[-0.02em] mb-1.5">
            Commodities &amp; FX
          </h1>
          <p className="text-sm sm:text-base text-[#44444a] max-w-2xl leading-relaxed">
            Gold, Brent crude, industrial metals, USD/INR, and sovereign yield
            movements alongside how they affect Indian sectors.
          </p>
        </div>

        <div className="text-left md:text-right text-xs font-mono text-[#5e5d58] shrink-0">
          Sources: MCX · ICE · NYMEX · RBI
        </div>
      </div>

      {/* Dynamic Banner */}
      <div className="bg-white border border-[#e4e1da] rounded-2xl p-5 md:p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <div className="text-xs font-semibold text-[#b45309]">
              {isWeekend ? 'Weekend Commodity Recap' : 'Trading Day Summary'}
            </div>
            <h2 className="text-base sm:text-lg font-semibold text-[#18181b]">
              {isWeekend
                ? 'Weekly commodity moves and equity watchpoints'
                : 'Daily commodity moves and Indian sector sensitivity'}
            </h2>
            <p className="text-sm text-[#44444a] max-w-2xl leading-relaxed">
              {isWeekend
                ? 'Brent crude softening eases import pressure while stable bullion holds jewellery volumes steady. Open any explainer below for sector impact notes.'
                : 'Shifts in oil, bullion, and industrial metals feed directly into paint, airline, jewellery, and cabling margins. Open an explainer for details.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Link
              href="/learn/crude-oil"
              className="inline-flex min-h-[44px] items-center px-3.5 rounded-lg bg-[#faf9f6] hover:bg-[#f3f1ec] border border-[#c9c5bc] text-sm font-medium text-[#18181b]"
            >
              Crude Oil &rarr;
            </Link>
            <Link
              href="/learn/gold"
              className="inline-flex min-h-[44px] items-center px-3.5 rounded-lg bg-[#faf9f6] hover:bg-[#f3f1ec] border border-[#c9c5bc] text-sm font-medium text-[#18181b]"
            >
              Gold &rarr;
            </Link>
            <Link
              href="/learn/silver"
              className="inline-flex min-h-[44px] items-center px-3.5 rounded-lg bg-[#faf9f6] hover:bg-[#f3f1ec] border border-[#c9c5bc] text-sm font-medium text-[#18181b]"
            >
              Silver &rarr;
            </Link>
          </div>
        </div>
      </div>

      {/* Primary Commodities */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg sm:text-xl font-semibold text-[#18181b]">
            Primary Benchmarks
          </h2>
          <span className="text-xs text-[#5e5d58] font-mono">Gold &amp; Crude</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {renderCard(instruments.gold, true)}
          {renderCard(instruments.crude_oil, true)}
        </div>
      </section>

      {/* Secondary Grid */}
      <section className="space-y-4">
        <h2 className="text-lg sm:text-xl font-semibold text-[#18181b]">
          Metals, Currency &amp; Sovereign Yield
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {renderCard(instruments.silver, false)}
          {renderCard(instruments.natural_gas, false)}
          {renderCard(instruments.copper, false)}
          {renderCard(instruments.usd_inr, false)}
          {renderCard(instruments['10y_gsec'], false)}
        </div>
      </section>

      {/* Price Chart Modal */}
      {selectedChartCommodity && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
          onClick={() => setSelectedChartCommodity(null)}
        >
          <div
            className="w-full max-w-5xl max-h-[90vh] bg-white border border-[#e4e1da] shadow-xl rounded-2xl p-4 sm:p-6 relative overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <PriceChart
              symbol={selectedChartCommodity}
              name={instruments[selectedChartCommodity]?.name || selectedChartCommodity}
              onClose={() => setSelectedChartCommodity(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
