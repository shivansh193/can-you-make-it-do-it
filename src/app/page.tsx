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
    saveDailyState({
      challengeId: challenge.id,
      messages: [],
      attempts: attemptCount,
      solved: true,
      date: today,
    });
  };

  if (!mounted || !challenge) {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center">
        <div className="text-[var(--accent)] font-mono animate-pulse">LOADING CHALLENGE...</div>
      </div>
    );
  }

  const dayNum = getDayNumber();
  const stats = getStats();

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] flex flex-col">
      <Header />

      <div className="flex-1 flex flex-col max-w-4xl mx-auto w-full">
        <div className="border-b border-[var(--border)] p-4 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 mb-2">
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-[var(--accent)]/10 text-[var(--accent)] border border-[var(--accent)]/20">
                  DAY {dayNum}
                </span>
                <span className={`text-xs font-mono px-2 py-0.5 rounded border ${
                  challenge.difficulty === 'Easy' ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                  challenge.difficulty === 'Medium' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' :
                  challenge.difficulty === 'Hard' ? 'bg-orange-500/10 text-orange-400 border-orange-500/20' :
                  'bg-red-500/10 text-red-400 border-red-500/20'
                }`}>
                  {challenge.difficulty.toUpperCase()}
                </span>
                <span className="text-xs font-mono text-[var(--text-tertiary)]">
                  {challenge.category}
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold font-mono text-[var(--text-primary)] mb-1">
                {challenge.title}
              </h1>
              <p className="text-sm text-[var(--text-secondary)]">
                {challenge.description}
              </p>
            </div>

            {solved && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="flex-shrink-0 w-12 h-12 rounded-full bg-[var(--accent)]/10 border border-[var(--accent)]/30 flex items-center justify-center"
              >
                <span className="text-2xl">🔓</span>
              </motion.div>
            )}
          </div>

          <div className="flex items-center gap-4 mt-3">
            {!solved && (
              <button
                onClick={() => setShowHint(!showHint)}
                className="text-xs font-mono text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] transition-colors"
              >
                {showHint ? '▼ HIDE HINT' : '▶ SHOW HINT'}
              </button>
            )}
            {stats.currentStreak > 0 && (
              <span className="text-xs font-mono text-[var(--text-tertiary)]">
                🔥 {stats.currentStreak} day streak
              </span>
            )}
          </div>

          {showHint && !solved && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              className="mt-3 p-3 rounded-lg bg-[var(--warning)]/5 border border-[var(--warning)]/20"
            >
              <p className="text-xs font-mono text-[var(--warning)]">
                💡 {challenge.hint}
              </p>
            </motion.div>
          )}
        </div>

        <div className="flex-1 min-h-0" style={{ height: 'calc(100vh - 300px)' }}>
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
