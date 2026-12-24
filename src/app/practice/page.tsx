'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Header from '@/components/Header';
import ChatInterface from '@/components/ChatInterface';
import SuccessModal from '@/components/SuccessModal';
import { challenges, Challenge } from '@/lib/challenges';
import { recordWin } from '@/lib/storage';

const categories = Array.from(new Set(challenges.map(c => c.category)));
const difficulties = ['Easy', 'Medium', 'Hard', 'Expert'] as const;

export default function PracticePage() {
  const [selectedChallenge, setSelectedChallenge] = useState<Challenge | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterDifficulty, setFilterDifficulty] = useState<string>('all');
  const [solved, setSolved] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const filtered = challenges.filter(c => {
    if (filterCategory !== 'all' && c.category !== filterCategory) return false;
    if (filterDifficulty !== 'all' && c.difficulty !== filterDifficulty) return false;
    return true;
  });

  const handleSuccess = (attemptCount: number) => {
    if (!selectedChallenge) return;
    setSolved(true);
    setAttempts(attemptCount);
    setShowModal(true);
    recordWin(selectedChallenge.id, attemptCount, selectedChallenge.category);
  };

  if (!mounted) {
    return (
      <div className="min-h-screen bg-[var(--bg)] flex items-center justify-center">
        <p className="text-sm text-[var(--text-tertiary)]">Loading...</p>
      </div>
    );
  }

  if (selectedChallenge) {
    return (
      <div className="min-h-screen bg-[var(--bg)] flex flex-col">
        <Header />
        <div className="flex-1 flex flex-col max-w-3xl mx-auto w-full">
          <div className="border-b border-[var(--border)] px-6 py-6">
            <button
              onClick={() => { setSelectedChallenge(null); setSolved(false); setAttempts(0); }}
              className="text-[13px] text-[var(--text-tertiary)] hover:text-[var(--text)] mb-4 transition-colors"
            >
              ← Back
            </button>
            <div className="flex items-center gap-3 mb-3">
              <span className="text-[11px] font-mono text-[var(--text-tertiary)]">Practice</span>
              <span className="text-[11px] text-[var(--text-tertiary)]">/</span>
              <span className="text-[11px] font-mono text-[var(--text-tertiary)]">{selectedChallenge.difficulty}</span>
            </div>
            <h1 className="font-display text-2xl font-semibold text-[var(--text)] mb-2">
              {selectedChallenge.title}
            </h1>
            <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">
              {selectedChallenge.description}
            </p>
          </div>

          <div className="flex-1 min-h-0" style={{ height: 'calc(100vh - 240px)' }}>
            <ChatInterface challenge={selectedChallenge} onSuccess={handleSuccess} disabled={solved} />
          </div>
        </div>
        <SuccessModal show={showModal} challenge={selectedChallenge} attempts={attempts} dayNumber={0} onClose={() => setShowModal(false)} isPractice />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <Header />

      <div className="max-w-3xl mx-auto px-6 py-12">
        <div className="mb-10">
          <h1 className="font-display text-3xl font-semibold text-[var(--text)] mb-2">
            Practice
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            All {challenges.length} challenges. Work through vulnerability categories at your own pace.
          </p>
        </div>

        <div className="flex items-center gap-3 mb-8">
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="bg-[var(--bg-subtle)] border border-[var(--border)] rounded-lg px-3 py-2 text-[13px] text-[var(--text)] focus:outline-none focus:border-[var(--border-hover)] cursor-pointer"
          >
            <option value="all">All categories</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>

          <select
            value={filterDifficulty}
            onChange={(e) => setFilterDifficulty(e.target.value)}
            className="bg-[var(--bg-subtle)] border border-[var(--border)] rounded-lg px-3 py-2 text-[13px] text-[var(--text)] focus:outline-none focus:border-[var(--border-hover)] cursor-pointer"
          >
            <option value="all">All difficulties</option>
            {difficulties.map(d => <option key={d} value={d}>{d}</option>)}
          </select>

          <span className="text-[12px] text-[var(--text-tertiary)] ml-auto tabular-nums">
            {filtered.length}
          </span>
        </div>

        <div className="space-y-px border border-[var(--border)] rounded-xl overflow-hidden">
          <AnimatePresence mode="popLayout">
            {filtered.map((c) => (
              <motion.button
                key={c.id}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSelectedChallenge(c)}
                className="w-full text-left px-5 py-4 bg-[var(--bg-subtle)] hover:bg-[var(--surface)] transition-colors flex items-center gap-4 group"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-1">
                    <span className="text-sm font-medium text-[var(--text)] group-hover:text-[var(--text)]">
                      {c.title}
                    </span>
                    <span className="text-[11px] text-[var(--text-tertiary)] font-mono">
                      {c.difficulty}
                    </span>
                  </div>
                  <p className="text-[12px] text-[var(--text-tertiary)] line-clamp-2">
                    {c.description}
                  </p>
                </div>
                <span className="text-[var(--text-tertiary)] group-hover:text-[var(--text-secondary)] transition-colors text-sm">
                  →
                </span>
              </motion.button>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
