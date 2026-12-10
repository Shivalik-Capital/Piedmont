'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Icon from '../ui/Icon';

export default function MobileNav() {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);

  const primaryItems = [
    { href: '/dashboard', label: 'Overview', icon: 'dashboard' },
    { href: '/equities', label: 'Equities', icon: 'show_chart' },
    { href: '/screener', label: 'Screener', icon: 'filter_list' },
    { href: '/portfolio', label: 'Portfolio', icon: 'pie_chart' },
  ];

  const moreItems = [
    { href: '/replay', label: 'Crisis Replay', icon: 'history' },
    { href: '/macro', label: 'Macro Indicators', icon: 'language' },
    { href: '/commodities', label: 'Commodities', icon: 'oil_barrel' },
    { href: '/calendar', label: 'Calendar', icon: 'calendar' },
    { href: '/watchlist', label: 'Watchlist', icon: 'star' },
    { href: '/', label: 'Home Page', icon: 'home' },
  ];

  const isMoreActive = moreItems.some(
    (m) => m.href !== '/' && (pathname === m.href || pathname.startsWith(`${m.href}/`))
  );

  return (
    <>
      {moreOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-black/25" onClick={() => setMoreOpen(false)}>
          <div
            className="absolute bottom-20 left-3 right-3 rounded-2xl border border-[#e4e1da] bg-white p-3 shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-2 pb-2 mb-2 border-b border-[#e4e1da]">
              <span className="text-sm font-semibold text-[#18181b]">All Sections</span>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center text-sm font-medium text-[#5e5d58]"
              >
                Close
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {moreItems.map((item) => {
                const active =
                  item.href === '/'
                    ? pathname === '/'
                    : pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMoreOpen(false)}
                    className={`flex items-center gap-2.5 min-h-[48px] px-3 rounded-xl border text-sm font-medium transition-colors ${
                      active
                        ? 'border-[#1d4ed8] bg-[#eff6ff] text-[#1d4ed8]'
                        : 'border-[#e4e1da] bg-[#faf9f6] text-[#18181b]'
                    }`}
                  >
                    <Icon name={item.icon} className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-50 border-t border-[#e4e1da] bg-white/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5">
          {primaryItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMoreOpen(false)}
                className={`flex flex-col items-center justify-center min-h-[56px] px-1 text-xs font-medium transition-colors ${
                  isActive ? 'text-[#1d4ed8]' : 'text-[#5e5d58] hover:text-[#18181b]'
                }`}
              >
                <Icon
                  name={item.icon}
                  filled={isActive}
                  className={`w-5 h-5 ${isActive ? 'text-[#1d4ed8]' : 'text-current'}`}
                />
                <span className="mt-0.5 truncate max-w-full">{item.label}</span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => setMoreOpen((prev) => !prev)}
            aria-expanded={moreOpen}
            className={`flex flex-col items-center justify-center min-h-[56px] px-1 text-xs font-medium transition-colors ${
              moreOpen || isMoreActive ? 'text-[#1d4ed8]' : 'text-[#5e5d58] hover:text-[#18181b]'
            }`}
          >
            <Icon
              name={moreOpen ? 'close' : 'menu'}
              className="w-5 h-5"
            />
            <span className="mt-0.5">More</span>
          </button>
        </div>
      </nav>
    </>
  );
}
