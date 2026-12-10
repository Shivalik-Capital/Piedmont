import React from 'react';
import { ActiveDot } from '../ui/LivePulse';
import { getMarketStatus, IndexData } from '../../lib/market-helpers';

export default function CommodityCard({
  data,
  onClick,
}: {
  data: IndexData;
  onClick?: () => void;
}) {
  const isPositive = data.change >= 0;
  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-2xl border border-[#e4e1da] p-5 shadow-sm min-w-0 ${
        onClick ? 'cursor-pointer hover:border-[#1d4ed8]/60 transition-colors' : ''
      }`}
    >
      <div className="flex items-center text-[#5e5d58] text-xs font-medium mb-2 break-words">
        {data.name} <ActiveDot active={getMarketStatus(data.exchange)} />
      </div>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-xl font-semibold font-mono tabular-nums text-[#18181b]">
          {data.price
            ? (data.prefix || '') + data.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })
            : '-'}
        </p>
        <span
          className={`text-sm font-medium font-mono tabular-nums ${
            isPositive ? 'text-[#15803d]' : 'text-[#b91c1c]'
          }`}
        >
          {isPositive ? '+' : '-'}
          {Math.abs(data.change_pct)}%
        </span>
      </div>
    </div>
  );
}
