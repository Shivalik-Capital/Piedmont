import React from 'react';
import Sparkline from '../ui/Sparkline';
import Icon from '../ui/Icon';
import { ActiveDot } from '../ui/LivePulse';
import { getMarketStatus, IndexData } from '../../lib/market-helpers';

export default function IndexCard({
  data,
  onClick,
}: {
  data: IndexData;
  onClick: () => void;
}) {
  const isPositive = data.change >= 0;
  const iconMap: Record<string, string> = {
    '^NSEI': 'monitoring',
    '^BSESN': 'trending_up',
    '^NSEBANK': 'account_balance',
  };

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-2xl p-5 shadow-sm border border-[#e4e1da] hover:border-[#1d4ed8]/60 flex flex-col justify-between cursor-pointer group transition-colors min-h-[160px] min-w-0"
    >
      <div className="flex justify-between items-start gap-2 mb-4">
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-[#18181b] flex items-center flex-wrap gap-1.5">
            {data.name} <ActiveDot active={getMarketStatus(data.exchange)} />
          </h3>
          <p className="text-[#5e5d58] text-xs font-mono mt-0.5">{data.exchange}</p>
        </div>
        <span className="text-[#5e5d58] group-hover:text-[#1d4ed8] bg-[#faf9f6] border border-[#e4e1da] p-2 rounded-lg transition-colors shrink-0">
          <Icon name={iconMap[data.symbol] || 'show_chart'} className="w-4 h-4" />
        </span>
      </div>
      <div className="flex items-end justify-between gap-2 min-w-0">
        <div className="min-w-0">
          <p className="text-2xl font-semibold text-[#18181b] font-mono tabular-nums break-words">
            {data.price != null
              ? `${data.prefix || ''}${data.price.toLocaleString('en-IN', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}`
              : '-'}
          </p>
          <p
            className={`text-sm flex items-center gap-1 font-mono mt-1 tabular-nums ${
              isPositive ? 'text-[#15803d]' : 'text-[#b91c1c]'
            }`}
          >
            {isPositive ? '+' : ''}
            {data.change.toFixed(2)} ({isPositive ? '+' : ''}
            {data.change_pct}%)
          </p>
        </div>
        <div className="shrink-0">
          <Sparkline positive={isPositive} color={isPositive ? '#15803d' : '#b91c1c'} />
        </div>
      </div>
    </div>
  );
}
