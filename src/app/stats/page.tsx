'use client';

import { useState, useEffect } from 'react';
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
      <div className="min-h-screen bg-[var(--bg)] flex items-center justify-center">
        <p className="text-sm text-[var(--text-tertiary)]">Loading...</p>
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
    { label: 'Played', value: stats.gamesPlayed },
    { label: 'Won', value: stats.gamesWon },
    { label: 'Win rate', value: `${winRate}%` },
    { label: 'Streak', value: stats.currentStreak },
    { label: 'Best streak', value: stats.bestStreak },
    { label: 'Best score', value: stats.bestScore === Infinity ? '—' : stats.bestScore },
    { label: 'Avg attempts', value: avgAttempts },
    { label: 'Categories', value: `${stats.techniquesLearned.length}/${categoryProgress.length}` },
  ];

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <Header />

      <div className="max-w-3xl mx-auto px-6 py-12">
        <div className="mb-10">
          <h1 className="font-display text-3xl font-semibold text-[var(--text)] mb-2">Stats</h1>
          <p className="text-sm text-[var(--text-secondary)]">Your progress in AI security education.</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-[var(--border)] rounded-xl overflow-hidden mb-10">
          {statCards.map((card) => (
            <div key={card.label} className="bg-[var(--bg-subtle)] p-5">
              <div className="text-[11px] text-[var(--text-tertiary)] mb-1.5">
                {card.label}
              </div>
              <div className="text-xl font-display font-semibold text-[var(--text)] tabular-nums">
                {card.value}
              </div>
            </div>
          ))}
        </div>

        <div>
          <h2 className="text-sm font-medium text-[var(--text)] mb-4">
            Vulnerability categories
          </h2>
          <div className="border border-[var(--border)] rounded-xl overflow-hidden divide-y divide-[var(--border)]">
            {categoryProgress.map((cat) => (
              <div
                key={cat.name}
                className="px-5 py-4 bg-[var(--bg-subtle)] flex items-center gap-4"
              >
                <div className="flex-1">
                  <span className={`text-sm ${cat.learned ? 'text-[var(--text)]' : 'text-[var(--text-tertiary)]'}`}>
                    {cat.name}
                  </span>
                  <span className="text-[11px] text-[var(--text-tertiary)] ml-3 font-mono tabular-nums">
                    {cat.total}
                  </span>
                </div>

                {cat.learned ? (
                  <span className="text-[11px] font-mono text-[var(--accent)]">
                    Learned
                  </span>
                ) : (
                  <span className="text-[11px] text-[var(--text-tertiary)]">
                    Locked
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {stats.gamesPlayed === 0 && (
          <div className="mt-10 text-center py-12 border border-[var(--border)] rounded-xl">
            <p className="text-[var(--text-secondary)] text-sm mb-4">No games played yet.</p>
            <a
              href="/"
              className="inline-block px-5 py-2.5 bg-[var(--text)] text-[var(--bg)] rounded-lg text-[13px] font-medium hover:opacity-90 transition-opacity"
            >
              Start today&apos;s challenge
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
