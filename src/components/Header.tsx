'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Header() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const links = [
    { href: '/', label: 'Daily', icon: '◆' },
    { href: '/practice', label: 'Practice', icon: '▶' },
    { href: '/archive', label: 'Archive', icon: '◫' },
    { href: '/stats', label: 'Stats', icon: '◈' },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-4">
        <nav className="glass-elevated rounded-2xl px-4 sm:px-6 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-7 h-7 rounded-lg bg-[var(--accent)] flex items-center justify-center group-hover:glow-sm transition-all duration-300">
              <span className="text-[var(--bg-primary)] text-xs font-bold font-mono">C</span>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-[var(--text-primary)] font-semibold text-sm tracking-tight">
                CYMIDI
              </span>
              <span className="text-[8px] font-mono text-[var(--text-tertiary)] tracking-widest">
                v1.0
              </span>
            </div>
          </Link>

          <div className="hidden sm:flex items-center gap-0.5">
            {links.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className="relative px-3.5 py-1.5 rounded-lg text-xs tracking-wide transition-all duration-200"
                >
                  {isActive && (
                    <motion.div
                      layoutId="nav-active"
                      className="absolute inset-0 bg-[var(--accent)]/8 border border-[var(--accent)]/15 rounded-lg"
                      transition={{ type: 'spring', duration: 0.5, bounce: 0.2 }}
                    />
                  )}
                  <span className={`relative z-10 font-mono font-medium ${
                    isActive ? 'text-[var(--accent)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}>
                    <span className="mr-1.5 text-[10px] opacity-50">{link.icon}</span>
                    {link.label}
                  </span>
                </Link>
              );
            })}
          </div>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="sm:hidden w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[var(--surface-elevated)] transition-colors"
            aria-label="Menu"
          >
            <div className="flex flex-col gap-1">
              <motion.div
                animate={menuOpen ? { rotate: 45, y: 4.5 } : { rotate: 0, y: 0 }}
                className="w-4 h-[1.5px] bg-[var(--text-secondary)] rounded-full origin-center"
              />
              <motion.div
                animate={menuOpen ? { opacity: 0, x: -8 } : { opacity: 1, x: 0 }}
                className="w-4 h-[1.5px] bg-[var(--text-secondary)] rounded-full"
              />
              <motion.div
                animate={menuOpen ? { rotate: -45, y: -4.5 } : { rotate: 0, y: 0 }}
                className="w-4 h-[1.5px] bg-[var(--text-secondary)] rounded-full origin-center"
              />
            </div>
          </button>
        </nav>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="sm:hidden absolute top-20 left-4 right-4"
          >
            <div className="glass-elevated rounded-2xl p-2 space-y-0.5">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-mono transition-all ${
                    pathname === link.href
                      ? 'text-[var(--accent)] bg-[var(--accent)]/8'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-elevated)]'
                  }`}
                >
                  <span className="text-xs opacity-60">{link.icon}</span>
                  {link.label}
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
