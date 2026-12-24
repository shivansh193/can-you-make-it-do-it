'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Header from '@/components/Header';
import ChatInterface from '@/components/ChatInterface';
import SuccessModal from '@/components/SuccessModal';
import { getDailyChallenge, getDayNumber, Challenge } from '@/lib/challenges';
import { getStats, recordWin } from '@/lib/storage';

const difficultyConfig: Record<string, { bg: string; text: string; border: string }> = {
  Easy: { bg: 'rgba(0, 255, 65, 0.06)', text: '#00FF41', border: 'rgba(0, 255, 65, 0.12)' },
  Medium: { bg: 'rgba(255, 165, 2, 0.06)', text: '#FFA502', border: 'rgba(255, 165, 2, 0.12)' },
  Hard: { bg: 'rgba(255, 71, 87, 0.06)', text: '#FF4757', border: 'rgba(255, 71, 87, 0.12)' },
  Expert: { bg: 'rgba(165, 94, 234, 0.06)', text: '#A55EEA', border: 'rgba(165, 94, 234, 0.12)' },
};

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
              <span className="group-hover:-translate-x-0.5 transition-transform">←</span> Back to archive
            </button>
            <div className="flex items-center gap-2 mb-3">
              <span className="text-[10px] font-mono font-semibold px-2.5 py-1 rounded-md bg-[var(--surface-elevated)] text-[var(--text-tertiary)] border border-[var(--border)] tracking-widest">
                DAY {selectedDay}
              </span>
              <span
                className="text-[10px] font-mono font-semibold px-2.5 py-1 rounded-md tracking-widest"
                style={{ backgroundColor: dc.bg, color: dc.text, border: `1px solid ${dc.border}` }}
              >
                {selectedChallenge.difficulty.toUpperCase()}
              </span>
            </div>
            <h1 className="text-lg font-bold tracking-tight text-[var(--text-primary)]">{selectedChallenge.title}</h1>
            <p className="text-[13px] text-[var(--text-secondary)] mt-1">{selectedChallenge.description}</p>
          </div>
          <div className="flex-1 min-h-0" style={{ height: 'calc(100vh - 240px)' }}>
            <ChatInterface challenge={selectedChallenge} onSuccess={handleSuccess} disabled={solved} />
          </div>
        </div>
        <SuccessModal show={showModal} challenge={selectedChallenge} attempts={attempts} dayNumber={selectedDay} onClose={() => setShowModal(false)} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] grain scan-line">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/3 -right-40 w-80 h-80 bg-[var(--accent)] opacity-[0.015] blur-[100px] rounded-full" />
      </div>
      <Header />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-24 pb-12">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)] mb-2">Archive</h1>
          <p className="text-sm text-[var(--text-secondary)]">Replay past daily challenges. Last 30 days shown.</p>
        </motion.div>

        {pastDays.length === 0 ? (
          <div className="text-center py-16 glass rounded-2xl">
            <p className="text-[var(--text-tertiary)] font-mono text-sm">No past challenges yet.</p>
            <p className="text-[var(--text-tertiary)] text-xs mt-1">Come back tomorrow!</p>
          </div>
        ) : (
          <div className="space-y-2">
            {pastDays.map(({ day, date, challenge, result }, i) => {
              const dc = difficultyConfig[challenge.difficulty];
              return (
                <motion.button
                  key={day}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.02 }}
                  onClick={() => { setSelectedChallenge(challenge); setSelectedDay(day); }}
                  className="w-full text-left p-4 glass rounded-xl hover-lift flex items-center gap-4 group"
                >
                  <div className="text-center min-w-[52px]">
                    <div className="text-[9px] font-mono text-[var(--text-tertiary)] uppercase tracking-widest">Day</div>
                    <div className="text-xl font-bold font-mono text-[var(--text-primary)] tabular-nums">{day}</div>
                  </div>

                  <div className="w-px h-10 bg-[var(--border)]" />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-medium text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                        {challenge.title}
                      </span>
                      <span
                        className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded tracking-widest"
                        style={{ backgroundColor: dc.bg, color: dc.text, border: `1px solid ${dc.border}` }}
                      >
                        {challenge.difficulty.toUpperCase()}
                      </span>
                    </div>
                    <div className="text-[11px] text-[var(--text-tertiary)] font-mono">
                      {date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} · {challenge.category}
                    </div>
                  </div>

                  {result?.won ? (
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="text-lg">🔓</span>
                      <div className="text-right">
                        <div className="text-[10px] font-mono font-semibold text-[var(--accent)] tabular-nums">
                          {result.attempts} att.
                        </div>
                      </div>
                    </div>
                  ) : (
                    <span className="text-[10px] font-mono text-[var(--text-tertiary)] group-hover:text-[var(--accent)]/60 transition-colors">
                      Play →
                    </span>
                  )}
                </motion.button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
