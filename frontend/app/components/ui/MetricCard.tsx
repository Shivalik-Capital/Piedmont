import React from 'react';
import Link from 'next/link';

interface MetricCardProps {
  label: string;
  value: string | number;
  explanation: string;
  trend?: 'up' | 'down' | 'neutral';
  prefix?: string;
  metricKey?: string;
  symbol?: string;
}

export default function MetricCard({
  label,
  value,
  explanation,
  trend = 'neutral',
  prefix = '',
  metricKey,
  symbol,
}: MetricCardProps) {
  const trendColor =
    trend === 'up'
      ? 'text-[#15803d]'
      : trend === 'down'
      ? 'text-[#b91c1c]'
      : 'text-[#18181b]';

  const CardContent = (
    <div className="bg-white rounded-2xl border border-[#e4e1da] p-5 group flex flex-col justify-between h-full min-w-0 hover:border-[#1d4ed8]/60 shadow-sm transition-colors">
      <div className="min-w-0">
        <p className="text-xs font-medium text-[#5e5d58] mb-2 break-words">{label}</p>
        <p
          className={`text-2xl sm:text-3xl font-semibold font-mono tabular-nums break-words ${trendColor}`}
          title={`${prefix}${value}`}
        >
          {prefix}
          {value}
        </p>
        <p className="text-sm text-[#44444a] mt-2 leading-relaxed line-clamp-2 break-words">
          {explanation}
        </p>
      </div>
      {metricKey && (
        <div className="mt-4 pt-3 border-t border-[#e4e1da] flex items-center justify-between text-xs font-medium text-[#5e5d58] group-hover:text-[#1d4ed8] transition-colors">
          <span>Read explainer</span>
          <span>&rarr;</span>
        </div>
      )}
    </div>
  );

  if (metricKey) {
    const query = new URLSearchParams();
    if (symbol) query.set('symbol', symbol);
    if (value != null && value !== '') query.set('val', `${prefix}${value}`);
    const href = `/learn/${metricKey}?${query.toString()}`;
    return (
      <Link href={href} className="block h-full min-w-0">
        {CardContent}
      </Link>
    );
  }

  return CardContent;
}
