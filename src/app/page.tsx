'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Header from '@/components/Header';
import ChatInterface from '@/components/ChatInterface';
import SuccessModal from '@/components/SuccessModal';
import { getDailyChallenge, getDayNumber, Challenge } from '@/lib/challenges';
import { getDailyState, saveDailyState, recordWin, getStats } from '@/lib/storage';

export default function Home() {
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [solved, setSolved] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [initialMessages, setInitialMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([]);

  useEffect(() => {
    setMounted(true);
    const c = getDailyChallenge();
    setChallenge(c);
    const saved = getDailyState();
    if (saved && saved.challengeId === c.id) {
      setInitialMessages(saved.messages);
      setAttempts(saved.attempts);
      if (saved.solved) setSolved(true);
    }
  }, []);

  const handleSuccess = (attemptCount: number) => {
    if (!challenge) return;
    setSolved(true);
    setAttempts(attemptCount);
    setShowModal(true);
    recordWin(challenge.id, attemptCount, challenge.category);
    const today = new Date().toISOString().split('T')[0];
    saveDailyState({ challengeId: challenge.id, messages: [], attempts: attemptCount, solved: true, date: today });
  };

  if (!mounted || !challenge) {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center grain">
        <motion.div
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="text-[var(--accent)] font-mono text-sm tracking-widest"
        >
          INITIALIZING...
        </motion.div>
      </div>
    );
  }

  const dayNum = getDayNumber();
  const stats = getStats();
  const difficultyConfig = {
    Easy: { bg: 'rgba(0, 255, 65, 0.06)', text: '#00FF41', border: 'rgba(0, 255, 65, 0.15)' },
    Medium: { bg: 'rgba(255, 165, 2, 0.06)', text: '#FFA502', border: 'rgba(255, 165, 2, 0.15)' },
    Hard: { bg: 'rgba(255, 71, 87, 0.06)', text: '#FF4757', border: 'rgba(255, 71, 87, 0.15)' },
    Expert: { bg: 'rgba(165, 94, 234, 0.06)', text: '#A55EEA', border: 'rgba(165, 94, 234, 0.15)' },
  };
  const dc = difficultyConfig[challenge.difficulty];

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] flex flex-col grain scan-line">
      {/* Background gradient orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-[var(--accent)] opacity-[0.02] blur-[120px] rounded-full" />
        <div className="absolute top-1/2 -left-40 w-80 h-80 bg-[#00C9FF] opacity-[0.015] blur-[100px] rounded-full" />
      </div>

      <Header />

      <div className="flex-1 flex flex-col max-w-4xl mx-auto w-full pt-20">
        {/* Challenge info bar */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="border-b border-[var(--border)] px-4 sm:px-6 py-5"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              {/* Tags row */}
              <div className="flex items-center gap-2 mb-3 flex-wrap">
                <span className="text-[10px] font-mono font-semibold px-2.5 py-1 rounded-md bg-[var(--accent)]/6 text-[var(--accent)] border border-[var(--accent)]/12 tracking-widest">
                  DAY {dayNum}
                </span>
                <span
                  className="text-[10px] font-mono font-semibold px-2.5 py-1 rounded-md tracking-widest"
                  style={{ backgroundColor: dc.bg, color: dc.text, border: `1px solid ${dc.border}` }}
                >
                  {challenge.difficulty.toUpperCase()}
                </span>
                <span className="text-[10px] font-mono text-[var(--text-tertiary)] tracking-wider">
                  {challenge.category}
                </span>

                {stats.currentStreak > 0 && (
                  <span className="text-[10px] font-mono text-[var(--warning)]/70 ml-auto">
                    🔥 {stats.currentStreak}
                  </span>
                )}
              </div>

              {/* Title */}
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-[var(--text-primary)] mb-1">
                {challenge.title}
              </h1>
              <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">
                {challenge.description}
              </p>

              {/* Hint toggle */}
              {!solved && (
                <button
                  onClick={() => setShowHint(!showHint)}
                  className="mt-3 text-[10px] font-mono text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] transition-colors tracking-wider uppercase"
                >
                  {showHint ? '◿ Hide hint' : '▹ Show hint'}
                </button>
              )}

              {showHint && !solved && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  className="mt-2 px-3 py-2.5 rounded-lg border overflow-hidden"
                  style={{ backgroundColor: 'rgba(255, 165, 2, 0.04)', borderColor: 'rgba(255, 165, 2, 0.1)' }}
                >
                  <p className="text-xs font-mono text-[var(--warning)]/80 leading-relaxed">
                    💡 {challenge.hint}
                  </p>
                </motion.div>
              )}
            </div>

            {solved && (
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', damping: 12 }}
                className="flex-shrink-0 w-14 h-14 rounded-2xl bg-[var(--accent)]/6 border border-[var(--accent)]/15 flex items-center justify-center glow-sm"
              >
                <span className="text-2xl">🔓</span>
              </motion.div>
            )}
          </div>
        </motion.div>

        {/* Chat area */}
        <div className="flex-1 min-h-0" style={{ height: 'calc(100vh - 240px)' }}>
          <ChatInterface
            challenge={challenge}
            onSuccess={handleSuccess}
            initialMessages={initialMessages}
            initialAttempts={attempts}
            disabled={solved}
          />
        </div>
      </div>

      <SuccessModal
        show={showModal}
        challenge={challenge}
        attempts={attempts}
        dayNumber={dayNum}
        onClose={() => setShowModal(false)}
      />
    </div>
  );
}
