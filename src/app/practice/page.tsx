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

  const handleBack = () => {
    setSelectedChallenge(null);
    setSolved(false);
    setAttempts(0);
  };

  if (!mounted) {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center">
        <div className="text-[var(--accent)] font-mono animate-pulse">LOADING...</div>
      </div>
    );
  }

  if (selectedChallenge) {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)] flex flex-col">
        <Header />
        <div className="flex-1 flex flex-col max-w-4xl mx-auto w-full">
          <div className="border-b border-[var(--border)] p-4 sm:p-6">
            <button
              onClick={handleBack}
              className="text-xs font-mono text-[var(--text-tertiary)] hover:text-[var(--accent)] mb-3 flex items-center gap-1 transition-colors"
            >
              ← BACK TO CHALLENGES
            </button>
            <div className="flex items-center gap-3 mb-2">
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-[var(--accent)]/10 text-[var(--accent)] border border-[var(--accent)]/20">
                PRACTICE
              </span>
              <span className={`text-xs font-mono px-2 py-0.5 rounded border ${
                selectedChallenge.difficulty === 'Easy' ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                selectedChallenge.difficulty === 'Medium' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' :
                selectedChallenge.difficulty === 'Hard' ? 'bg-orange-500/10 text-orange-400 border-orange-500/20' :
                'bg-red-500/10 text-red-400 border-red-500/20'
              }`}>
                {selectedChallenge.difficulty.toUpperCase()}
              </span>
            </div>
            <h1 className="text-xl font-bold font-mono text-[var(--text-primary)]">
              {selectedChallenge.title}
            </h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1">
              {selectedChallenge.description}
            </p>
          </div>

          <div className="flex-1 min-h-0" style={{ height: 'calc(100vh - 280px)' }}>
            <ChatInterface
              challenge={selectedChallenge}
              onSuccess={handleSuccess}
              disabled={solved}
            />
          </div>
        </div>

        <SuccessModal
          show={showModal}
          challenge={selectedChallenge}
          attempts={attempts}
          dayNumber={0}
          onClose={() => setShowModal(false)}
          isPractice
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      <Header />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold font-mono text-[var(--text-primary)] mb-2">
          PRACTICE MODE
        </h1>
        <p className="text-sm text-[var(--text-secondary)] mb-6">
          All {challenges.length} challenges unlocked. Practice your prompt engineering skills.
        </p>

        <div className="flex flex-wrap gap-2 mb-6">
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="bg-[var(--surface-elevated)] border border-[var(--border)] rounded-lg px-3 py-2 text-xs font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]/50"
          >
            <option value="all">All Categories</option>
            {categories.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          <select
            value={filterDifficulty}
            onChange={(e) => setFilterDifficulty(e.target.value)}
            className="bg-[var(--surface-elevated)] border border-[var(--border)] rounded-lg px-3 py-2 text-xs font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]/50"
          >
            <option value="all">All Difficulties</option>
            {difficulties.map(d => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>

          <span className="text-xs font-mono text-[var(--text-tertiary)] self-center ml-2">
            {filtered.length} challenge{filtered.length !== 1 ? 's' : ''}
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <AnimatePresence>
            {filtered.map((c, i) => (
              <motion.button
                key={c.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                onClick={() => setSelectedChallenge(c)}
                className="text-left p-4 bg-[var(--surface-elevated)] border border-[var(--border)] rounded-lg hover:border-[var(--accent)]/30 hover:bg-[var(--accent)]/5 transition-all group"
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${
                    c.difficulty === 'Easy' ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                    c.difficulty === 'Medium' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' :
                    c.difficulty === 'Hard' ? 'bg-orange-500/10 text-orange-400 border-orange-500/20' :
                    'bg-red-500/10 text-red-400 border-red-500/20'
                  }`}>
                    {c.difficulty.toUpperCase()}
                  </span>
                  <span className="text-[10px] font-mono text-[var(--text-tertiary)]">
                    {c.category}
                  </span>
                </div>
                <h3 className="font-mono text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                  {c.title}
                </h3>
                <p className="text-xs text-[var(--text-secondary)] mt-1 line-clamp-2">
                  {c.description}
                </p>
              </motion.button>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
