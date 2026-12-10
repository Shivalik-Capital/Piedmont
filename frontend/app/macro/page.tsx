'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import Icon from '../components/ui/Icon';

interface Indicator {
  name: string;
  value: string;
  trend: 'Up' | 'Down' | 'Stable';
  date: string;
}

interface MacroData {
  indicators: {
    gdp: Indicator;
    rbi_repo: Indicator;
    reverse_repo: Indicator;
    sdf: Indicator;
    inflation: Indicator;
    wpi: Indicator;
    pmi: Indicator;
    iip: Indicator;
    fiscal_deficit: Indicator;
    forex: Indicator;
    fii_flows: Indicator;
    dii_flows: Indicator;
    borrowing_cal: Indicator;
    current_account: Indicator;
    econ_cal: Indicator;
  };
  meta: {
    source: string;
    fetched_at: string;
  };
}

const MetricCard = ({
  indicator,
  size = 'default',
}: {
  indicator: Indicator;
  size?: 'large' | 'default';
}) => {
  if (!indicator) return null;
  const isUp = indicator.trend === 'Up';
  const isDown = indicator.trend === 'Down';
  const isStable = indicator.trend === 'Stable';

  const valueClass = size === 'large' ? 'text-2xl sm:text-3xl' : 'text-2xl';
  const slug = indicator.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

  return (
    <Link
      href={`/learn/${slug}?val=${encodeURIComponent(indicator.value)}&date=${encodeURIComponent(
        indicator.date || ''
      )}&trend=${encodeURIComponent(indicator.trend || '')}`}
      className="block h-full min-w-0"
    >
      <motion.div
        variants={{ hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0 } }}
        className="bg-white border border-[#e4e1da] hover:border-[#1d4ed8]/60 rounded-2xl p-5 sm:p-6 flex flex-col justify-between shadow-sm transition-colors h-full group min-w-0"
      >
        <div className="min-w-0">
          <div className="flex justify-between items-start gap-2 mb-3">
            <span className="text-[#5e5d58] text-xs font-medium break-words">
              {indicator.name}
            </span>
            <div className="flex items-center shrink-0">
              {isUp && <Icon name="arrow_drop_up" className="text-[#15803d] text-xl" />}
              {isDown && <Icon name="arrow_drop_down" className="text-[#b91c1c] text-xl" />}
              {isStable && <Icon name="remove" className="text-[#5e5d58] text-sm" />}
            </div>
          </div>
          <div>
            <div className={`font-mono ${valueClass} font-semibold text-[#18181b] mb-1 tabular-nums break-words`}>
              {indicator.value}
            </div>
            <div className="text-[#5e5d58] text-xs font-mono">{indicator.date}</div>
          </div>
        </div>
        <div className="mt-5 pt-3 border-t border-[#e4e1da] flex items-center justify-between text-xs font-medium text-[#5e5d58] group-hover:text-[#1d4ed8] transition-colors">
          <span>Read explanation</span>
          <span>&rarr;</span>
        </div>
      </motion.div>
    </Link>
  );
};

const DEFAULT_MACRO: MacroData = {
  indicators: {
    gdp: { name: 'GDP Growth', value: '7.2%', trend: 'Up', date: 'FY26' },
    rbi_repo: { name: 'RBI Repo Rate', value: '5.50%', trend: 'Up', date: 'Oct 2026' },
    reverse_repo: { name: 'Reverse Repo', value: '3.35%', trend: 'Stable', date: 'Current' },
    sdf: { name: 'Standing Deposit Facility', value: '5.25%', trend: 'Up', date: 'Oct 2026' },
    inflation: { name: 'CPI Inflation', value: '6.09%', trend: 'Up', date: 'Oct 2026' },
    wpi: { name: 'WPI Inflation', value: '2.36%', trend: 'Down', date: 'Oct 2026' },
    pmi: { name: 'Manufacturing PMI', value: '54.7', trend: 'Down', date: 'Oct 2026' },
    iip: { name: 'IIP Growth', value: '6.7%', trend: 'Down', date: 'Sep 2026' },
    fiscal_deficit: { name: 'Fiscal Deficit', value: '₹3.08L Cr', trend: 'Stable', date: 'Q1 FY27' },
    forex: { name: 'Forex Reserves', value: '$719.55B', trend: 'Up', date: 'Nov 6, 2026' },
    fii_flows: { name: 'FII Flows (MTD)', value: '₹8,240 Cr', trend: 'Down', date: 'Nov 2026' },
    dii_flows: { name: 'DII Flows (MTD)', value: '₹18,450 Cr', trend: 'Up', date: 'Nov 2026' },
    borrowing_cal: { name: 'Govt Borrowing', value: '₹8.20L Cr', trend: 'Stable', date: 'H1 FY27' },
    current_account: { name: 'Current Account', value: '+$2.8B', trend: 'Up', date: 'Q1 FY27' },
    econ_cal: { name: 'Next Event', value: 'RBI MPC', trend: 'Stable', date: 'Dec 2-4' },
  },
  meta: {
    source: 'RBI, MoSPI, DPIIT',
    fetched_at: 'Nov 14, 2026',
  },
};

export default function MacroPage() {
  const [data, setData] = useState<MacroData>(DEFAULT_MACRO);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || ''}/api/market/macro`);
        if (res.ok) {
          const json = await res.json();
          if (json && json.indicators && Object.keys(json.indicators).length > 0) {
            setData(json);
          }
        }
      } catch {
        // Static fallback stays active
      }
    };

    void fetchData();
    const interval = setInterval(() => {
      void fetchData();
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.04 },
    },
  };

  return (
    <div className="max-w-6xl mx-auto flex flex-col gap-8 sm:gap-10 pb-12 text-[#18181b]">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#e4e1da] pb-5">
        <div className="min-w-0">
          <h1 className="text-2xl sm:text-4xl font-semibold tracking-[-0.02em] text-[#18181b]">
            Indian Macroeconomic Indicators
          </h1>
          <p className="text-sm sm:text-base text-[#44444a] mt-1.5 max-w-2xl leading-relaxed">
            Policy rates, retail and wholesale inflation, industrial output, and
            external reserve balances. Select any card to read how it affects stocks.
          </p>
        </div>
        <div className="text-left md:text-right flex flex-col items-start md:items-end gap-1 font-mono text-xs text-[#5e5d58] shrink-0">
          <div>Snapshot: {data.meta?.fetched_at || 'Nov 14, 2026'}</div>
          <div>Source: {data.meta?.source || 'RBI, MoSPI, DPIIT'}</div>
        </div>
      </header>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="flex flex-col gap-10"
      >
        <section>
          <div className="flex items-center gap-2 mb-4">
            <Icon name="account_balance" className="w-5 h-5 text-[#1d4ed8]" />
            <h2 className="text-lg sm:text-xl font-semibold text-[#18181b]">
              RBI Policy Rates
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <MetricCard indicator={data.indicators.rbi_repo} size="large" />
            <MetricCard indicator={data.indicators.reverse_repo} size="large" />
            <MetricCard indicator={data.indicators.sdf} size="large" />
          </div>
        </section>

        <section>
          <h2 className="text-lg sm:text-xl font-semibold text-[#18181b] mb-4">
            Domestic Growth &amp; Inflation
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <MetricCard indicator={data.indicators.gdp} />
            <MetricCard indicator={data.indicators.inflation} />
            <MetricCard indicator={data.indicators.wpi} />
            <MetricCard indicator={data.indicators.pmi} />
            <MetricCard indicator={data.indicators.iip} />
            <MetricCard indicator={data.indicators.fiscal_deficit} />
          </div>
        </section>

        <section>
          <h2 className="text-lg sm:text-xl font-semibold text-[#18181b] mb-4">
            External Reserves &amp; Market Flows
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <MetricCard indicator={data.indicators.forex} />
            <MetricCard indicator={data.indicators.fii_flows} />
            <MetricCard indicator={data.indicators.dii_flows} />
            <MetricCard indicator={data.indicators.current_account} />
            <MetricCard indicator={data.indicators.borrowing_cal} />
            <MetricCard indicator={data.indicators.econ_cal} />
          </div>
        </section>
      </motion.div>
    </div>
  );
}
