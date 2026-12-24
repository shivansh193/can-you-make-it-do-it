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
        <Link href="/" className="font-display text-sm font-bold tracking-[-0.04em] text-[var(--text)]">
          cymidi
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
