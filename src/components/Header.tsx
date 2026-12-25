'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Header() {
  const pathname = usePathname();

  const links = [
    { href: '/play', label: 'daily' },
    { href: '/practice', label: 'practice' },
    { href: '/archive', label: 'archive' },
    { href: '/stats', label: 'stats' },
  ];

  return (
    <header className="border-b border-[var(--border)]">
      <div className="max-w-6xl mx-auto px-6 h-11 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 no-underline">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <rect x="2" y="2" width="20" height="20" rx="2" stroke="#A78BFA" strokeWidth="1.5"/>
            <path d="M7 8h3M7 12h10M7 16h6" stroke="#A78BFA" strokeWidth="1.5" strokeLinecap="round"/>
            <circle cx="18" cy="8" r="2" fill="#A78BFA" opacity="0.6"/>
          </svg>
          <span className="font-display text-sm font-bold tracking-[-0.04em] text-[var(--text)]">cymidi</span>
        </Link>

        <nav className="flex items-center gap-6">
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
      </div>
    </header>
  );
}
