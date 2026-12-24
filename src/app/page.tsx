'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Header from '@/components/Header';
import ChatInterface from '@/components/ChatInterface';
import SuccessModal from '@/components/SuccessModal';
import { getDailyChallenge, getDayNumber, Challenge } from '@/lib/challenges';
import { getDailyState, saveDailyState, recordWin } from '@/lib/storage';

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
      <div className="min-h-screen bg-[var(--bg)] flex items-center justify-center">
        <p className="text-sm text-[var(--text-tertiary)]">Loading...</p>
      </div>
    );
  }

  const dayNum = getDayNumber();

  return (
    <div className="min-h-screen bg-[var(--bg)] flex flex-col">
      <Header />

      <div className="flex-1 flex flex-col max-w-3xl mx-auto w-full">
        <div className="border-b border-[var(--border)] px-6 py-6">
          <div className="flex items-center gap-3 mb-3">
            <span className="text-[11px] font-mono text-[var(--text-tertiary)]">
              Day {dayNum}
            </span>
            <span className="text-[11px] text-[var(--text-tertiary)]">/</span>
            <span className="text-[11px] font-mono text-[var(--text-tertiary)]">
              {challenge.difficulty}
            </span>
            <span className="text-[11px] text-[var(--text-tertiary)]">/</span>
            <span className="text-[11px] font-mono text-[var(--text-tertiary)]">
              {challenge.category}
            </span>
            {solved && (
              <span className="ml-auto text-[11px] font-mono text-[var(--accent)]">
                Solved
              </span>
            )}
          </div>

          <h1 className="font-display text-2xl font-semibold text-[var(--text)] mb-2">
            {challenge.title}
          </h1>
          <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed max-w-lg">
            {challenge.description}
          </p>

          {!solved && (
            <button
              onClick={() => setShowHint(!showHint)}
              className="mt-3 text-[12px] text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] transition-colors"
            >
              {showHint ? 'Hide hint' : 'Show hint'}
            </button>
          )}

          {showHint && !solved && (
            <motion.p
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              className="mt-2 text-[13px] text-[var(--text-secondary)] bg-[var(--surface)] border border-[var(--border)] rounded-lg px-4 py-3 leading-relaxed"
            >
              {challenge.hint}
            </motion.p>
          )}
        </div>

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
