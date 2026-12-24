'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Header() {
  const pathname = usePathname();

  const links = [
    { href: '/', label: 'Daily' },
    { href: '/practice', label: 'Practice' },
    { href: '/archive', label: 'Archive' },
    { href: '/stats', label: 'Stats' },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--bg)]">
      <div className="max-w-3xl mx-auto px-6 h-12 flex items-center justify-between">
        <Link href="/" className="font-display font-semibold text-sm tracking-tight text-[var(--text)]">
          cymidi
        </Link>

        <nav className="flex items-center gap-6">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`text-[13px] transition-colors ${
                pathname === link.href
                  ? 'text-[var(--text)]'
                  : 'text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]'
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
