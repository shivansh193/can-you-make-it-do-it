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
        <span className="text-[var(--text-muted)] text-[11px] uppercase tracking-[0.1em]">loading</span>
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

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <Header />

      <div className="max-w-3xl mx-auto px-6 py-12">
        <h1 className="font-display text-[48px] font-bold tracking-[-0.04em] text-[var(--text)] mb-8">
          stats
        </h1>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-12">
          {[
            { label: 'played', value: stats.gamesPlayed },
            { label: 'won', value: stats.gamesWon },
            { label: 'win rate', value: `${winRate}%` },
            { label: 'streak', value: stats.currentStreak },
          ].map(s => (
            <div key={s.label} className="border border-[#27272A] rounded-lg bg-[rgba(39,39,42,0.3)] p-5">
              <p className="font-display text-[36px] font-bold tracking-[-0.04em] text-[var(--text)] leading-none tabular-nums">
                {s.value}
              </p>
              <p className="text-[11px] uppercase tracking-[0.1em] text-[var(--text-muted)] mt-2">
                {s.label}
              </p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-12">
          {[
            { label: 'best streak', value: stats.bestStreak },
            { label: 'best score', value: stats.bestScore === Infinity ? '—' : stats.bestScore },
            { label: 'avg attempts', value: avgAttempts },
            { label: 'categories', value: `${stats.techniquesLearned.length}/${categoryProgress.length}` },
          ].map(s => (
            <div key={s.label} className="border border-[#27272A] rounded-lg bg-[rgba(39,39,42,0.3)] p-5">
              <p className="font-display text-[36px] font-bold tracking-[-0.04em] text-[var(--text)] leading-none tabular-nums">
                {s.value}
              </p>
              <p className="text-[11px] uppercase tracking-[0.1em] text-[var(--text-muted)] mt-2">
                {s.label}
              </p>
            </div>
          ))}
        </div>

        <div className="border-t border-[var(--border)] pt-8">
          <h2 className="text-[11px] uppercase tracking-[0.1em] text-[var(--text-muted)] mb-4">
            categories
          </h2>
          <div className="space-y-0 border-t border-[var(--border)]">
            {categoryProgress.map((cat) => (
              <div
                key={cat.name}
                className="py-4 border-b border-[var(--border)] flex items-center gap-4"
              >
                <div className={`w-[2px] h-6 rounded-full ${cat.learned ? 'bg-[var(--accent)]' : 'bg-[var(--border)]'}`} />
                <span className={`text-[14px] flex-1 ${cat.learned ? 'text-[var(--text)]' : 'text-[var(--text-muted)]'}`}>
                  {cat.name}
                </span>
                <span className="font-display text-[12px] text-[var(--text-muted)] tabular-nums">
                  {cat.total}
                </span>
                {cat.learned && (
                  <span className="text-[11px] uppercase tracking-[0.1em] text-[var(--accent)]">
                    learned
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {stats.gamesPlayed === 0 && (
          <div className="mt-12 text-center py-16 border border-[var(--border)] rounded-md">
            <p className="font-display text-[20px] text-[var(--text)] mb-2">No challenges completed yet</p>
            <p className="text-[var(--text-muted)] text-[13px] mb-6">Complete your first challenge to see your stats here.</p>
            <a
              href="/play"
              className="inline-flex items-center gap-2 text-[var(--bg)] bg-[var(--accent)] px-5 py-2.5 rounded-md font-display text-[13px] font-bold tracking-[-0.02em] hover:opacity-90 transition-opacity"
            >
              Play Today&apos;s Challenge →
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
