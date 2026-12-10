'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Icon from '../ui/Icon';

export default function Sidebar() {
  const pathname = usePathname();

  const navItems = [
    { href: '/dashboard', label: 'Overview', icon: 'dashboard' },
    { href: '/equities', label: 'Equities', icon: 'show_chart' },
    { href: '/screener', label: 'Screener', icon: 'filter_list' },
    { href: '/portfolio', label: 'Portfolio', icon: 'pie_chart' },
    { href: '/replay', label: 'Replay', icon: 'history' },
    { href: '/macro', label: 'Macro', icon: 'language' },
    { href: '/commodities', label: 'Commodities', icon: 'oil_barrel' },
    { href: '/calendar', label: 'Calendar', icon: 'calendar' },
    { href: '/watchlist', label: 'Watchlist', icon: 'star' },
  ];

  return (
    <aside className="fixed left-0 top-0 h-full z-40 flex flex-col py-5 bg-white w-20 lg:w-56 border-r border-[#e4e1da]">
      <Link
        href="/"
        className="flex items-center justify-center lg:justify-start lg:px-5 gap-3 mb-6 min-h-[44px]"
        title="Back to Piedmont Home"
      >
        <div className="w-9 h-9 rounded-full bg-[#faf9f6] flex items-center justify-center shrink-0 border border-[#e4e1da] overflow-hidden">
          <img src="/icon.svg" className="w-6 h-6 object-cover" alt="Piedmont" />
        </div>
        <div className="hidden lg:flex flex-col min-w-0">
          <span className="font-semibold text-[#18181b] text-base leading-tight">
            Piedmont
          </span>
          <span className="text-xs text-[#5e5d58]">India Markets</span>
        </div>
      </Link>

      <nav aria-label="Main navigation" className="flex flex-col gap-1 px-2.5 flex-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== '/' && pathname.startsWith(`${item.href}/`));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center justify-center lg:justify-start gap-3 px-3 min-h-[44px] rounded-lg transition-colors ${
                isActive
                  ? 'bg-[#eff6ff] text-[#1d4ed8] font-semibold'
                  : 'text-[#44444a] hover:text-[#18181b] hover:bg-[#f3f1ec]'
              }`}
              title={item.label}
            >
              <Icon
                name={item.icon}
                filled={isActive}
                className={isActive ? 'text-[#1d4ed8] shrink-0' : 'text-current shrink-0'}
              />
              <span className="hidden lg:inline text-sm truncate">
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
