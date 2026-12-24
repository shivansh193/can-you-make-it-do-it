'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Header from '@/components/Header';
import { getStats, GameStats } from '@/lib/storage';
import { challenges } from '@/lib/challenges';

export default function StatsPage() {
  const [stats, setStats] = useState<GameStats | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setStats(getStats());
  }, []);

  if (!mounted || !stats) {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center grain">
        <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 2, repeat: Infinity }} className="text-[var(--accent)] font-mono text-sm tracking-widest">
          LOADING...
        </motion.div>
      </div>
    );
  }

  const avgAttempts = stats.gamesWon > 0 ? (stats.totalAttempts / stats.gamesWon).toFixed(1) : '—';
  const winRate = stats.gamesPlayed > 0 ? Math.round((stats.gamesWon / stats.gamesPlayed) * 100) : 0;

  const categoryProgress = Array.from(new Set(challenges.map(c => c.category))).map(cat => ({
    name: cat,
    total: challenges.filter(c => c.category === cat).length,
    learned: stats.techniquesLearned.includes(cat),
  }));

  const statCards = [
    { label: 'Games Played', value: stats.gamesPlayed, accent: false },
    { label: 'Games Won', value: stats.gamesWon, accent: true },
    { label: 'Win Rate', value: `${winRate}%`, accent: false },
    { label: 'Current Streak', value: stats.currentStreak, suffix: ' 🔥', accent: true },
    { label: 'Best Streak', value: stats.bestStreak, accent: false },
    { label: 'Best Score', value: stats.bestScore === Infinity ? '—' : `${stats.bestScore} att.`, accent: true },
    { label: 'Avg Attempts', value: avgAttempts, accent: false },
    { label: 'Categories', value: `${stats.techniquesLearned.length}/${categoryProgress.length}`, accent: false },
  ];

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] grain scan-line">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[var(--accent)] opacity-[0.015] blur-[120px] rounded-full" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-[#00C9FF] opacity-[0.01] blur-[100px] rounded-full" />
      </div>

      <Header />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-24 pb-12">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)] mb-2">
            Your Stats
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Track your progress in AI security education.
          </p>
        </motion.div>

        {/* Stat cards grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-10">
          {statCards.map((card, i) => (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="glass rounded-2xl p-5 relative overflow-hidden"
            >
              {card.accent && (
                <div className="absolute top-0 right-0 w-16 h-16 bg-[var(--accent)] opacity-[0.03] blur-[30px] rounded-full" />
              )}
              <div className="relative">
                <div className="text-[10px] font-mono text-[var(--text-tertiary)] uppercase tracking-widest mb-2">
                  {card.label}
                </div>
                <div className={`text-2xl font-bold font-mono tabular-nums ${card.accent ? 'text-[var(--accent)] text-glow' : 'text-[var(--text-primary)]'}`}>
                  {card.value}{card.suffix || ''}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Techniques learned */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-4 tracking-tight">
            Vulnerability Categories
          </h2>
          <div className="space-y-2">
            {categoryProgress.map((cat, i) => (
              <motion.div
                key={cat.name}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + i * 0.04 }}
                className="glass rounded-xl p-4 flex items-center gap-4"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                  cat.learned
                    ? 'bg-[var(--accent)]/8 border border-[var(--accent)]/15 glow-sm'
                    : 'bg-[var(--surface-elevated)] border border-[var(--border)]'
                }`}>
                  {cat.learned ? (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  ) : (
                    <span className="text-xs text-[var(--text-tertiary)]">?</span>
                  )}
                </div>

                <div className="flex-1">
                  <div className={`text-sm font-medium ${cat.learned ? 'text-[var(--text-primary)]' : 'text-[var(--text-tertiary)]'}`}>
                    {cat.name}
                  </div>
                  <div className="text-[10px] font-mono text-[var(--text-tertiary)] tabular-nums">
                    {cat.total} challenge{cat.total !== 1 ? 's' : ''}
                  </div>
                </div>

                {cat.learned ? (
                  <span className="text-[10px] font-mono font-semibold text-[var(--accent)] tracking-widest px-2.5 py-1 rounded-md bg-[var(--accent)]/6 border border-[var(--accent)]/12">
                    LEARNED
                  </span>
                ) : (
                  <span className="text-[10px] font-mono text-[var(--text-tertiary)] tracking-widest">
                    LOCKED
                  </span>
                )}
              </motion.div>
            ))}
          </div>
        </motion.div>

        {stats.gamesPlayed === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="mt-10 text-center py-12 glass rounded-2xl"
          >
            <div className="text-3xl mb-3">🎯</div>
            <p className="text-[var(--text-secondary)] text-sm mb-4">No games played yet</p>
            <a
              href="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--accent)] text-[var(--bg-primary)] rounded-xl font-mono text-xs font-bold tracking-wider hover:bg-[var(--accent-hover)] transition-all glow-sm hover:glow-md"
            >
              START TODAY&apos;S CHALLENGE
              <span>→</span>
            </a>
          </motion.div>
        )}
      </div>
    </div>
  );
}
