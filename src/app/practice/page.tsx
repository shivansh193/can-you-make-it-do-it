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

const difficultyConfig: Record<string, { bg: string; text: string; border: string }> = {
  Easy: { bg: 'rgba(0, 255, 65, 0.06)', text: '#00FF41', border: 'rgba(0, 255, 65, 0.12)' },
  Medium: { bg: 'rgba(255, 165, 2, 0.06)', text: '#FFA502', border: 'rgba(255, 165, 2, 0.12)' },
  Hard: { bg: 'rgba(255, 71, 87, 0.06)', text: '#FF4757', border: 'rgba(255, 71, 87, 0.12)' },
  Expert: { bg: 'rgba(165, 94, 234, 0.06)', text: '#A55EEA', border: 'rgba(165, 94, 234, 0.12)' },
};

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
      <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center grain">
        <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 2, repeat: Infinity }} className="text-[var(--accent)] font-mono text-sm tracking-widest">
          LOADING...
        </motion.div>
      </div>
    );
  }

  if (selectedChallenge) {
    const dc = difficultyConfig[selectedChallenge.difficulty];
    return (
      <div className="min-h-screen bg-[var(--bg-primary)] flex flex-col grain scan-line">
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-[var(--accent)] opacity-[0.02] blur-[120px] rounded-full" />
        </div>
        <Header />
        <div className="flex-1 flex flex-col max-w-4xl mx-auto w-full pt-20">
          <div className="border-b border-[var(--border)] px-4 sm:px-6 py-5">
            <button
              onClick={() => { setSelectedChallenge(null); setSolved(false); setAttempts(0); }}
              className="text-[10px] font-mono text-[var(--text-tertiary)] hover:text-[var(--accent)] mb-4 flex items-center gap-1.5 transition-colors tracking-wider uppercase group"
            >
              <span className="group-hover:-translate-x-0.5 transition-transform">←</span> Back to challenges
            </button>
            <div className="flex items-center gap-2 mb-3">
              <span className="text-[10px] font-mono font-semibold px-2.5 py-1 rounded-md bg-[var(--surface-elevated)] text-[var(--text-secondary)] border border-[var(--border)] tracking-widest">
                PRACTICE
              </span>
              <span
                className="text-[10px] font-mono font-semibold px-2.5 py-1 rounded-md tracking-widest"
                style={{ backgroundColor: dc.bg, color: dc.text, border: `1px solid ${dc.border}` }}
              >
                {selectedChallenge.difficulty.toUpperCase()}
              </span>
            </div>
            <h1 className="text-lg sm:text-xl font-bold tracking-tight text-[var(--text-primary)] mb-1">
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
    <div className="min-h-screen bg-[var(--bg-primary)] grain scan-line">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-[#00C9FF] opacity-[0.015] blur-[120px] rounded-full" />
        <div className="absolute bottom-0 right-0 w-80 h-80 bg-[var(--accent)] opacity-[0.02] blur-[100px] rounded-full" />
      </div>

      <Header />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-24 pb-12">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)] mb-2">
            Practice Mode
          </h1>
          <p className="text-sm text-[var(--text-secondary)] max-w-lg">
            All {challenges.length} challenges unlocked. Master each vulnerability category at your own pace.
          </p>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="flex flex-wrap items-center gap-3 mb-8"
        >
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="glass rounded-lg px-3 py-2 text-xs font-mono text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]/20 cursor-pointer appearance-none bg-no-repeat bg-right pr-8"
            style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23484F58' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`, backgroundPosition: 'right 10px center' }}
          >
            <option value="all">All Categories</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>

          <select
            value={filterDifficulty}
            onChange={(e) => setFilterDifficulty(e.target.value)}
            className="glass rounded-lg px-3 py-2 text-xs font-mono text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]/20 cursor-pointer appearance-none bg-no-repeat bg-right pr-8"
            style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23484F58' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`, backgroundPosition: 'right 10px center' }}
          >
            <option value="all">All Difficulties</option>
            {difficulties.map(d => <option key={d} value={d}>{d}</option>)}
          </select>

          <span className="text-[10px] font-mono text-[var(--text-tertiary)] tracking-wider tabular-nums">
            {filtered.length} challenge{filtered.length !== 1 ? 's' : ''}
          </span>
        </motion.div>

        {/* Challenge grid */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filtered.map((c, i) => {
              const cdc = difficultyConfig[c.difficulty];
              return (
                <motion.button
                  key={c.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: i * 0.02, duration: 0.3 }}
                  onClick={() => setSelectedChallenge(c)}
                  className="text-left p-5 glass rounded-2xl hover-lift group relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-24 h-24 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-[60px]" style={{ backgroundColor: cdc.text }} />

                  <div className="relative">
                    <div className="flex items-center gap-2 mb-3">
                      <span
                        className="text-[9px] font-mono font-bold px-2 py-0.5 rounded-md tracking-widest"
                        style={{ backgroundColor: cdc.bg, color: cdc.text, border: `1px solid ${cdc.border}` }}
                      >
                        {c.difficulty.toUpperCase()}
                      </span>
                      <span className="text-[9px] font-mono text-[var(--text-tertiary)] tracking-wider">
                        {c.category}
                      </span>
                    </div>

                    <h3 className="font-semibold text-sm text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors duration-200 mb-1.5">
                      {c.title}
                    </h3>
                    <p className="text-[12px] text-[var(--text-tertiary)] leading-relaxed line-clamp-2">
                      {c.description}
                    </p>

                    <div className="mt-4 flex items-center gap-1.5 text-[10px] font-mono text-[var(--text-tertiary)] group-hover:text-[var(--accent)]/60 transition-colors">
                      <span>Start challenge</span>
                      <span className="group-hover:translate-x-0.5 transition-transform">→</span>
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
