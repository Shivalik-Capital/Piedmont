import React from 'react';
import Sparkline from '../ui/Sparkline';
import { ActiveDot } from '../ui/LivePulse';
import { getMarketStatus, IndexData } from '../../lib/market-helpers';

export default function SectorCard({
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
      className={`bg-white rounded-2xl shadow-sm border border-[#e4e1da] p-4 flex flex-wrap items-center justify-between gap-3 group transition-colors min-w-0 ${
        onClick ? 'cursor-pointer hover:border-[#1d4ed8]/60' : ''
      }`}
    >
      <div className="min-w-0">
        <p className="text-[#18181b] font-medium text-sm flex items-center gap-1.5 break-words">
          {data.name} <ActiveDot active={getMarketStatus(data.exchange)} />
        </p>
        <p className="text-[#5e5d58] text-xs font-mono tabular-nums mt-0.5">
          {data.price
            ? (data.prefix || '') + data.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })
            : '-'}
        </p>
      </div>
      <div className="flex items-center gap-3 shrink-0">
        <Sparkline positive={isPositive} color={isPositive ? '#15803d' : '#b91c1c'} />
        <span
          className={`px-2.5 py-1 rounded-md text-xs font-mono font-medium tabular-nums border ${
            isPositive
              ? 'bg-[#dcfce7] text-[#15803d] border-[#bbf7d0]'
              : 'bg-[#fee2e2] text-[#b91c1c] border-[#fecaca]'
          }`}
        >
          {data.change_pct != null ? `${isPositive ? '+' : ''}${data.change_pct}%` : '-'}
        </span>
      </div>
    </div>
  );
}
