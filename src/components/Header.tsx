'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Header() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const links = [
    { href: '/play', label: 'daily' },
    { href: '/practice', label: 'practice' },
    { href: '/archive', label: 'archive' },
    { href: '/stats', label: 'stats' },
  ];

  return (
    <header className="border-b border-[var(--border)] relative z-50">
      <div className="max-w-6xl mx-auto px-6 h-11 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 no-underline">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <rect x="2" y="2" width="20" height="20" rx="2" stroke="#A78BFA" strokeWidth="1.5"/>
            <path d="M7 8h3M7 12h10M7 16h6" stroke="#A78BFA" strokeWidth="1.5" strokeLinecap="round"/>
            <circle cx="18" cy="8" r="2" fill="#A78BFA" opacity="0.6"/>
          </svg>
          <span className="font-display text-sm font-bold tracking-[-0.04em] text-[var(--text)]">cymidi</span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden sm:flex items-center gap-6">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`text-[11px] uppercase tracking-[0.1em] transition-colors ${
                pathname === link.href
                  ? 'text-[var(--text)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Mobile hamburger */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="sm:hidden flex flex-col gap-[5px] p-1"
          aria-label="Toggle menu"
        >
          <span className={`block w-4 h-[1.5px] bg-[var(--text)] transition-all duration-200 ${menuOpen ? 'rotate-45 translate-y-[6.5px]' : ''}`} />
          <span className={`block w-4 h-[1.5px] bg-[var(--text)] transition-opacity duration-200 ${menuOpen ? 'opacity-0' : ''}`} />
          <span className={`block w-4 h-[1.5px] bg-[var(--text)] transition-all duration-200 ${menuOpen ? '-rotate-45 -translate-y-[6.5px]' : ''}`} />
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <nav className="sm:hidden border-t border-[var(--border)] bg-[var(--bg)]">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className={`block px-6 py-3 text-[11px] uppercase tracking-[0.1em] border-b border-[var(--border)] transition-colors ${
                pathname === link.href
                  ? 'text-[var(--text)] bg-[var(--surface)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface)]'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
