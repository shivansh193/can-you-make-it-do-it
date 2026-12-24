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
      <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center">
        <div className="text-[var(--accent)] font-mono animate-pulse">LOADING...</div>
      </div>
    );
  }

  const avgAttempts = stats.gamesWon > 0
    ? (stats.totalAttempts / stats.gamesWon).toFixed(1)
    : '—';

  const categoryProgress = Array.from(new Set(challenges.map(c => c.category))).map(cat => ({
    name: cat,
    total: challenges.filter(c => c.category === cat).length,
    learned: stats.techniquesLearned.includes(cat),
  }));

  const statCards = [
    { label: 'GAMES PLAYED', value: stats.gamesPlayed, color: 'var(--text-primary)' },
    { label: 'GAMES WON', value: stats.gamesWon, color: 'var(--accent)' },
    { label: 'CURRENT STREAK', value: stats.currentStreak, suffix: '🔥', color: 'var(--warning)' },
    { label: 'BEST STREAK', value: stats.bestStreak, color: 'var(--text-primary)' },
    { label: 'BEST SCORE', value: stats.bestScore === Infinity ? '—' : stats.bestScore, suffix: stats.bestScore !== Infinity ? ' att.' : '', color: 'var(--accent)' },
    { label: 'AVG ATTEMPTS', value: avgAttempts, color: 'var(--text-secondary)' },
  ];

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      <Header />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold font-mono text-[var(--text-primary)] mb-2">
          YOUR STATS
        </h1>
        <p className="text-sm text-[var(--text-secondary)] mb-8">
          Track your progress in AI security education.
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-8">
          {statCards.map((card, i) => (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-[var(--surface-elevated)] border border-[var(--border)] rounded-lg p-4"
            >
              <div className="text-[10px] font-mono text-[var(--text-tertiary)] mb-1">
                {card.label}
              </div>
              <div className="text-2xl font-bold font-mono tabular-nums" style={{ color: card.color }}>
                {card.value}{card.suffix || ''}
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mb-8">
          <h2 className="text-sm font-mono text-[var(--text-primary)] mb-4">
            TECHNIQUES LEARNED
          </h2>
          <div className="space-y-2">
            {categoryProgress.map((cat, i) => (
              <motion.div
                key={cat.name}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.05 }}
                className="flex items-center gap-3 p-3 bg-[var(--surface-elevated)] border border-[var(--border)] rounded-lg"
              >
                <div className={`w-8 h-8 rounded flex items-center justify-center text-sm ${
                  cat.learned
                    ? 'bg-[var(--accent)]/10 border border-[var(--accent)]/30'
                    : 'bg-[var(--bg-primary)] border border-[var(--border)]'
                }`}>
                  {cat.learned ? '✓' : '?'}
                </div>
                <div className="flex-1">
                  <div className={`text-sm font-mono ${cat.learned ? 'text-[var(--text-primary)]' : 'text-[var(--text-tertiary)]'}`}>
                    {cat.name}
                  </div>
                  <div className="text-[10px] font-mono text-[var(--text-tertiary)]">
                    {cat.total} challenge{cat.total !== 1 ? 's' : ''}
                  </div>
                </div>
                {cat.learned && (
                  <span className="text-xs font-mono text-[var(--accent)]">LEARNED</span>
                )}
              </motion.div>
            ))}
          </div>
        </div>

        {stats.gamesPlayed === 0 && (
          <div className="text-center py-8 bg-[var(--surface-elevated)] rounded-lg border border-[var(--border)]">
            <p className="text-[var(--text-tertiary)] font-mono text-sm mb-2">No games played yet</p>
            <a
              href="/"
              className="text-[var(--accent)] font-mono text-sm hover:underline"
            >
              START TODAY&apos;S CHALLENGE →
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
