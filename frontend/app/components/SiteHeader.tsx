"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV_LINKS = [
  { href: '/replay', label: 'Replay' },
  { href: '/explainers', label: 'Explainers' },
  { href: '/about', label: 'About' },
];

export default function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center text-lg font-semibold tracking-tight text-[var(--ink-primary)] hover:text-[var(--accent)]"
          >
            Piedmont
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-1 sm:flex">
            {NAV_LINKS.map((item) => {
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex min-h-[44px] items-center rounded-md px-3 text-sm transition-colors ${
                    active
                      ? 'font-medium text-[var(--accent)] underline decoration-2 underline-offset-8'
                      : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/replay?year=2016"
            onClick={() => setMenuOpen(false)}
            className="inline-flex min-h-[44px] items-center rounded-md bg-[var(--accent)] px-4 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-hover)]"
          >
            Open 2016
          </Link>

          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border border-[var(--border-strong)] bg-[var(--bg-card)] px-3 text-sm font-medium text-[var(--ink-primary)] sm:hidden"
          >
            {menuOpen ? 'Close' : 'Menu'}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile menu"
          className="border-t border-[var(--border-hairline)] bg-[var(--bg-card)] px-4 py-3 sm:hidden"
        >
          <ul className="space-y-1">
            <li>
              <Link
                href="/"
                onClick={() => setMenuOpen(false)}
                className={`flex min-h-[48px] items-center rounded-md px-3 text-base ${
                  pathname === '/'
                    ? 'bg-[var(--accent-soft)] font-medium text-[var(--accent)]'
                    : 'text-[var(--ink-primary)] hover:bg-[var(--bg-muted)]'
                }`}
              >
                Home
              </Link>
            </li>
            {NAV_LINKS.map((item) => {
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className={`flex min-h-[48px] items-center rounded-md px-3 text-base ${
                      active
                        ? 'bg-[var(--accent-soft)] font-medium text-[var(--accent)]'
                        : 'text-[var(--ink-primary)] hover:bg-[var(--bg-muted)]'
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </header>
  );
}
