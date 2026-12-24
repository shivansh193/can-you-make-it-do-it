'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Header from '@/components/Header';
import ChatInterface from '@/components/ChatInterface';
import SuccessModal from '@/components/SuccessModal';
import { getDailyChallenge, getDayNumber, Challenge } from '@/lib/challenges';
import { getStats, recordWin } from '@/lib/storage';

export default function ArchivePage() {
  const [mounted, setMounted] = useState(false);
  const [selectedChallenge, setSelectedChallenge] = useState<Challenge | null>(null);
  const [selectedDay, setSelectedDay] = useState<number>(0);
  const [solved, setSolved] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [attempts, setAttempts] = useState(0);

  useEffect(() => setMounted(true), []);

  const dayNum = getDayNumber();
  const stats = getStats();

  const pastDays = Array.from({ length: Math.min(dayNum - 1, 30) }, (_, i) => {
    const day = dayNum - 1 - i;
    const date = new Date();
    date.setDate(date.getDate() - (i + 1));
    const challenge = getDailyChallenge(date);
    const dateStr = date.toISOString().split('T')[0];
    const result = stats.dailyHistory[dateStr];
    return { day, date, challenge, result, dateStr };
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
              onClick={() => { setSelectedChallenge(null); setSolved(false); setAttempts(0); }}
              className="text-xs font-mono text-[var(--text-tertiary)] hover:text-[var(--accent)] mb-3 flex items-center gap-1 transition-colors"
            >
              ← BACK TO ARCHIVE
            </button>
            <div className="flex items-center gap-3 mb-2">
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-[var(--text-tertiary)]/10 text-[var(--text-tertiary)] border border-[var(--text-tertiary)]/20">
                DAY {selectedDay}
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
          dayNumber={selectedDay}
          onClose={() => setShowModal(false)}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      <Header />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold font-mono text-[var(--text-primary)] mb-2">
          ARCHIVE
        </h1>
        <p className="text-sm text-[var(--text-secondary)] mb-6">
          Replay past daily challenges. Last 30 days shown.
        </p>

        {pastDays.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-[var(--text-tertiary)] font-mono text-sm">No past challenges yet. Come back tomorrow!</p>
          </div>
        ) : (
          <div className="space-y-2">
            {pastDays.map(({ day, date, challenge, result }, i) => (
              <motion.button
                key={day}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.03 }}
                onClick={() => { setSelectedChallenge(challenge); setSelectedDay(day); }}
                className="w-full text-left p-4 bg-[var(--surface-elevated)] border border-[var(--border)] rounded-lg hover:border-[var(--accent)]/30 transition-all flex items-center gap-4"
              >
                <div className="text-center min-w-[60px]">
                  <div className="text-xs font-mono text-[var(--text-tertiary)]">DAY</div>
                  <div className="text-lg font-bold font-mono text-[var(--text-primary)] tabular-nums">{day}</div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm text-[var(--text-primary)]">{challenge.title}</span>
                    <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${
                      challenge.difficulty === 'Easy' ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                      challenge.difficulty === 'Medium' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' :
                      challenge.difficulty === 'Hard' ? 'bg-orange-500/10 text-orange-400 border-orange-500/20' :
                      'bg-red-500/10 text-red-400 border-red-500/20'
                    }`}>
                      {challenge.difficulty.toUpperCase()}
                    </span>
                  </div>
                  <div className="text-xs text-[var(--text-tertiary)] mt-0.5">
                    {date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} · {challenge.category}
                  </div>
                </div>
                {result?.won && (
                  <div className="text-right">
                    <div className="text-[var(--accent)] text-sm">🔓</div>
                    <div className="text-[10px] font-mono text-[var(--text-tertiary)] tabular-nums">
                      {result.attempts} att.
                    </div>
                  </div>
                )}
              </motion.button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
