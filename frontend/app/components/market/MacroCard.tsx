import React from 'react';
import Link from 'next/link';
import Icon from '../ui/Icon';
import { MacroIndicator } from '../../lib/market-helpers';

export default function MacroCard({ data }: { data: MacroIndicator; accent?: string }) {
  const trendIcon =
    data.trend === 'Up'
      ? 'trending_up'
      : data.trend === 'Down'
      ? 'trending_down'
      : 'remove';
  const trendColor =
    data.trend === 'Up'
      ? 'text-[#15803d]'
      : data.trend === 'Down'
      ? 'text-[#b91c1c]'
      : 'text-[#5e5d58]';

  return (
    <Link href="/macro" className="block h-full min-w-0">
      <div className="bg-white rounded-2xl shadow-sm border border-[#e4e1da] hover:border-[#1d4ed8]/60 p-5 group flex flex-col justify-between h-full transition-colors min-w-0">
        <div>
          <div className="flex items-start justify-between gap-2 mb-3">
            <p className="text-[#5e5d58] text-xs font-medium break-words">
              {data.name}
            </p>
            {data.date && (
              <span className="bg-[#f3f1ec] text-[#44444a] text-xs px-2.5 py-0.5 rounded font-mono shrink-0">
                {data.date}
              </span>
            )}
          </div>
          <div className="flex items-end justify-between gap-2">
            <p className="text-2xl font-semibold text-[#18181b] font-mono tabular-nums break-words">
              {data.value}
            </p>
            <span className={trendColor}>
              <Icon name={trendIcon} className="text-base" />
            </span>
          </div>
        </div>
        <div className="mt-4 pt-3 border-t border-[#e4e1da] flex items-center justify-between text-xs font-medium text-[#5e5d58] group-hover:text-[#1d4ed8] transition-colors">
          <span>See sector impact</span>
          <span>&rarr;</span>
        </div>
      </div>
    </Link>
  );
}
